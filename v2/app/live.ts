import { useEffect, useState } from "react";
import type { Bean } from "./catalog";
import { publicFields } from "./projection.mjs";
import ids from "./ids.json";

export type Section = {
  title?: string;
  description?: string;
  image?: string;
  entries?: { title: string; text: string }[];
};
type Site = Record<
  string,
  Section & {
    email?: string;
    wechatUrl?: string;
    xiaohongshuUrl?: string;
    heroImage?: string;
    heroVideo?: string;
    trialEnabled?: boolean;
    demoDescription?: string;
  }
> & { nav?: Record<string, string> };
type Override = Partial<Bean> & {
  listed?: boolean;
  packaging?: string;
  beans?: string;
  cupping?: string;
};
export const detail = (id: string) =>
  ids.includes(id)
    ? "/product/" + id + "/"
    : "/bean/?id=" + encodeURIComponent(id);

function merge(base: Bean[], changes: Record<string, Override>) {
  const rows: Bean[] = [];
  for (const id of [
    ...base.map((b) => b.id),
    ...Object.keys(changes).filter((k) => /^coffee-[a-z0-9-]+$/.test(k)),
  ]) {
    const b = base.find((b) => b.id === id);
    const item = changes[id] || {};
    if (item.listed === false) continue;
    if (
      !b &&
      !(item.name && item.kind && item.packaging && item.beans && item.cupping)
    )
      continue;
    rows.push({
      id,
      name: item.name ?? b?.name ?? id,
      kind: item.kind ?? b?.kind ?? "",
      origin: item.origin ?? b?.origin ?? "产区待确认",
      roast: item.roast ?? b?.roast ?? "",
      brew: item.brew ?? b?.brew ?? "",
      process: item.process ?? b?.process,
      notes: item.notes ?? b?.notes ?? [],
      spec: item.spec,
      price: item.price,
      archive: b?.archive,
      images: [
        item.packaging ?? b!.images[0],
        item.beans ?? b!.images[1],
        item.cupping ?? b!.images[2],
      ],
    });
  }
  return rows;
}
export function usePublished(base: Bean[], enabled: boolean) {
  const [state, set] = useState({
    rows: base,
    site: {} as Site,
    loaded: !enabled,
    offline: false,
  });
  useEffect(() => {
    if (!enabled) return;
    let disposed = false,
      busy = false;
    const apply = (payload: { site?: Site }) => {
      if (disposed) return;
      const next = {
        rows: merge(base, payload as Record<string, Override>),
        site: payload.site ?? ({} as Site),
        loaded: true,
        offline: false,
      };
      set((prev) =>
        JSON.stringify(prev) === JSON.stringify(next) ? prev : next,
      );
    };
    if (window.parent !== window && location.hash === "#draft") {
      const origins =
        location.hostname === "127.0.0.1"
          ? ["http://127.0.0.1:47301"]
          : [
              "https://cms.tbcoffeeos.com",
              "https://tbcoffee-website-v1-rc.vercel.app",
            ];
      function receive(e: MessageEvent) {
        if (
          e.source !== parent ||
          !origins.includes(e.origin) ||
          e.data?.type !== "atelier-preview"
        )
          return;
        apply(publicFields({ content: e.data.content }, ids) as unknown as {site?: Site});
      }
      window.addEventListener("message", receive);
      for (const origin of origins) parent.postMessage("atelier-ready", origin);
      return () => window.removeEventListener("message", receive);
    }
    async function refresh() {
      if (busy || document.hidden) return;
      busy = true;
      const c = new AbortController();
      const timer = setTimeout(() => c.abort(), 10000);
      try {
        const r = await fetch("/api/published", {
          credentials: "omit",
          cache: "no-store",
          redirect: "error",
          signal: c.signal,
        });
        if (!r.ok) throw Error();
        apply(await r.json());
      } catch {
        if (!disposed)
          set((prev) => ({ ...prev, loaded: true, offline: true }));
      } finally {
        clearTimeout(timer);
        busy = false;
      }
    }
    refresh();
    const interval = setInterval(refresh, 120000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      disposed = true;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [base, enabled]);
  return state;
}
