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
  } catch {}
}
export default async function retail(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).end();
  const item = menu.find((m) => m.productId === req.query.id);
  if (!item) return res.status(404).end();
  const [product, media] = await Promise.all([
    read("products/" + item.productId),
    read("media"),
  ]);
  const result = project(item, product, media);
  return res
    .status(200)
    .json({
      ...result,
      catalogStatus: product?.ok === true ? "available" : "unavailable",
    });
}
