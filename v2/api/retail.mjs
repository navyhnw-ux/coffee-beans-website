// Fixed-origin public reads. Never forward browser identity, query parameters or private SKU fields.
import menu from "../app/menu.json" with { type: "json" };
export function project(item, data, manifest) {
  const product = data?.ok === true ? data.value?.product : null;
  const skuState = {};
  if (product?.productId === item.productId && Array.isArray(product.skus)) {
    for (const s of item.skus) {
      const matches = product.skus.filter((r) => r?.skuId === s.skuId);
      const r = matches[0];
      if (
        matches.length === 1 &&
        r.netWeightGrams === s.netWeightGrams &&
        r.unitLabel === s.unitLabel &&
        r.priceKind === "official" &&
        (r.minOrderQty === undefined || r.minOrderQty === s.minOrderQty) &&
        r.priceText === "¥" + (s.priceMinor / 100).toFixed(2) &&
        ["in_stock", "out_of_stock"].includes(r.availability)
      )
        skuState[s.skuId] = r.availability;
    }
  }
  let images = [];
  if (
    manifest?.ok === true &&
    manifest.value?.version === 1 &&
    Array.isArray(manifest.value.products)
  ) {
    const matches = manifest.value.products.filter(
      (p) => p?.productId === item.productId,
    );
    const set = matches.length === 1 ? matches[0].images : null;
    if (
      Array.isArray(set) &&
      set.length === 6 &&
      set.every(
        (r, i) =>
          r?.position === i + 1 &&
          r.assetKey === item.productId + "/0" + (i + 1) + ".webp" &&
          typeof r.url === "string" &&
          /^https:\/\/[a-z0-9.-]+\/[a-zA-Z0-9_/-]+\.webp$/.test(r.url) &&
          r.url.endsWith("/" + r.assetKey) &&
          r.url.slice(0, -r.assetKey.length) ===
            set[0].url.slice(0, -set[0].assetKey.length),
      )
    )
      images = set.map((r) => r.url);
  }
  return { skuState, images };
}
// Only a complete, unfiltered public response is authoritative for listings.
// A timeout, a truncated page or a different gateway must not empty the site.
export function listing(data) {
  const value = data?.ok === true ? data.value : null;
  const rows = value?.items;
  if (!Array.isArray(rows) || value.nextCursor !== null ||
      value.menuLabel !== "售价清单" || rows.some((row) =>
        typeof row?.productId !== "string" || !row.productId ||
        row.priceKind !== "official" ||
        !["in_stock", "out_of_stock"].includes(row.availability)) ||
      new Set(rows.map(row => row.productId)).size !== rows.length)
    return { catalogStatus: "unavailable" };
  const ids = new Set(rows.map(row => row.productId));
  return { catalogStatus: "available",
    listed: menu.filter(m => ids.has(m.productId)).map(m => m.productId) };
}
const unlisted = Symbol("unlisted");
async function read(path) {
  try {
    const response = await fetch(
      "https://app.tbcoffeeos.com/api/mp/v1/catalog/" + path,
      {
        signal: AbortSignal.timeout(4200),
        redirect: "error",
        cache: "no-store",
      },
    );
    if (response.ok) return await response.json();
    if (response.status === 404 && path.startsWith("products/")) {
      const body = await response.json();
      if (body?.ok === false && body.error?.code === "NOT_FOUND" &&
          body.error?.message === "商品未上架") return unlisted;
    }
  } catch {}
}
export default async function retail(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).end();
  if (req.query.view === "listing" && req.query.id === undefined)
    return res.status(200).json(listing(await read("products?limit=50")));
  const item = menu.find((m) => m.productId === req.query.id);
  if (!item) return res.status(404).end();
  const [product, media] = await Promise.all([
    read("products/" + item.productId),
    req.query.view === "stock" ? undefined : read("media"),
  ]);
  const result = project(item, product, media);
  if (product === unlisted)
    return res.status(200).json({ ...result, catalogStatus: "unlisted" });
  const value = product?.ok === true ? product.value?.product : null;
  const known = value?.productId === item.productId &&
    Array.isArray(value.skus) && value.skus.length > 0 &&
    value.skus.every(row => item.skus.some(s => row?.skuId === s.skuId)) &&
    new Set(value.skus.map(row => row.skuId)).size === value.skus.length;
  if (!known || Object.keys(result.skuState).length === 0)
    return res.status(200).json({ ...result, skuState: {}, catalogStatus: "unavailable" });
  for (const sku of item.skus) {
    if (!value.skus.some(row => row.skuId === sku.skuId))
      result.skuState[sku.skuId] = "unlisted";
  }
  return res.status(200).json({ ...result, catalogStatus: "available" });
}
