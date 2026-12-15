import { useEffect, useState } from "react";
import type { Bean } from "./catalog";
// Merge every publication against the original, so clearing an override restores V1.
export function usePublished(base: Bean[], enabled: boolean) {
  const [site, update] = useState<
    Record<
      string,
      {
        title?: string;
        description?: string;
        email?: string;
        wechatUrl?: string;
        xiaohongshuUrl?: string;
      }
    >
  >({});
  const [rows, set] = useState(base);
  useEffect(() => {
    if (!enabled) return;
    let inFlight = false;
    const controller = new AbortController();
    async function refresh() {
      if (inFlight || document.hidden) return;
      inFlight = true;
      try {
        const r = await fetch("/api/published", {
          signal: controller.signal,
          credentials: "omit",
          cache: "no-store",
          redirect: "error",
        });
        if (!r.ok) return;
        const payload = await r.json();
        update(payload.site ?? {});
        const changes: Record<
          string,
          Pick<Partial<Bean>, "name" | "notes">
        > = payload;
        const next = base.map((b) => ({
          ...b,
          name: changes[b.id]?.name ?? b.name,
          notes: changes[b.id]?.notes ?? b.notes,
        }));
        set((prev) =>
          JSON.stringify(prev) === JSON.stringify(next) ? prev : next,
        );
      } catch {
        /* Keep last known good published data on timeout. */
      } finally {
        inFlight = false;
      }
    }
    const delay = window.setTimeout(refresh, 1500);
    const timer = window.setInterval(refresh, 120000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      clearTimeout(delay);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [base, enabled]);
  return { rows, site };
}
