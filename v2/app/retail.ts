import { useEffect, useState } from "react";

export type Retail = {
  catalogStatus?: "available" | "unavailable" | "unlisted";
  skuState?: Record<string, string>;
  images?: string[];
  listed?: string[];
};

export function stockFor(data: Retail, sku: string) {
  if (data.catalogStatus === "unlisted") return "unlisted";
  if (data.catalogStatus === "unavailable" && data.skuState?.[sku] === "in_stock") return "unknown";
  return data.skuState?.[sku] ?? "unknown";
}

export function stockText(stock: string) {
  if (stock === "in_stock") return "有库存";
  if (stock === "out_of_stock") return "已售罄";
  if (stock === "unlisted") return "已下架";
  return "库存待确认";
}

async function read(query: string, signal: AbortSignal): Promise<Retail> {
  try {
    const r = await fetch("/api/retail?" + query, {
      signal, cache: "no-store", credentials: "omit", redirect: "error",
    });
    if (r.ok) {
      const data = await r.json();
      if (data && typeof data === "object") return data;
    }
  } catch {}
  return { catalogStatus: "unavailable" };
}

type Responses = Record<string, Retail>;

// Query keys contain only the fixed view and menu identifiers. Read each product once.
export function useRetailSet(queries: string[]) {
  const key = queries.join("|");
  const [snapshot, set] = useState<{ key: string; data: Responses }>();
  useEffect(() => {
    if (!key) {
      set(undefined);
      return;
    }
    const urls = key.split("|");
    let pending: AbortController | undefined;
    let disposed = false;
    async function refresh() {
      if (document.hidden || pending || disposed) return;
      const controller = new AbortController();
      pending = controller;
      const timer = setTimeout(() => controller.abort(), 8500);
      const results = await Promise.all(urls.map(q => read(q, controller.signal)));
      clearTimeout(timer);
      pending = undefined;
      if (disposed) return;
      set((prev) => {
        const data: Responses = {};
        urls.forEach((q, i) => {
          const old = prev?.data[q];
          const next = results[i];
          if (next.catalogStatus === "unavailable" && old) {
            // An outage cannot undo a confirmed removal or assert positive stock.
            const blocked = Object.entries(old.skuState ?? {}).filter(
              ([, value]) => value === "unlisted" || value === "out_of_stock",
            );
            data[q] = old.catalogStatus === "unlisted" ? old :
              { ...next, listed: old.listed, skuState: Object.fromEntries(blocked) };
          } else {
            data[q] = next;
          }
        });
        return { key, data };
      });
    }
    refresh();
    const tick = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("online", refresh);
    return () => {
      disposed = true;
      pending?.abort();
      clearInterval(tick);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("online", refresh);
    };
  }, [key]);
  return snapshot?.key === key ? snapshot.data : {};
}

export function useRetail(query: string): Retail {
  return useRetailSet(query ? [query] : [])[query] ?? {};
}
