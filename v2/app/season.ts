import type { Bean } from "./catalog";
import notes from "./atelier.json";
import source from "./menu.json";

// Stable OS identity → archive slug and approved display name. Never pair by array order.
const editions = [
  ["rock_blend_1", "rock-blend-1", "岩石拼配 1"],
  ["rock_blend_2", "rock-blend-2", "岩石拼配 2"],
  ["spark_blend", "spark-blend", "星火拼配"],
  ["kitano_blend", "kitano", "北野拼配"],
  ["ethiopia_sidama", "sidamo", "埃塞西达摩"],
  ["ethiopia_yirgacheffe", "yirgacheffe", "埃塞耶加雪菲"],
  ["blind_box", "blind-box", "风味盲盒"],
];
const menu = editions.map(([id]) => {
  const matches = source.filter((item) => item.productId === id);
  if (matches.length !== 1) throw Error("Ambiguous seasonal product: " + id);
  return matches[0];
});
export const keys = editions.map((row) => row[1]);
const titles = editions.map((row) => row[2]);
export const money = (n: number) => "¥" + (n / 100).toFixed(2);
export function season(base: Bean[]) {
  return menu.map((m, i) => {
    const b = base.find((x) => x.id === keys[i]);
    return {
      id: keys[i],
      name: titles[i],
      kind: b?.kind ?? (i === 6 ? "组合" : "拼配"),
      origin: b?.origin ?? "",
      notes: notes[m.productId as keyof typeof notes],
      roast: m.bakeLevel || "随机组合",
      brew: b?.brew ?? "",
      process: b?.process,
      images: ["pack", "beans", "flavour"].map(
        (key) => "/atelier/" + m.productId + "/" + key + ".webp",
      ),
      archive: b?.images ??
        (i === 3
          ? ["/beans-macro.webp", "/stage-4.webp", "/cupping.webp"]
          : ["/hero.webp", "/stage-3.webp", "/stage-5.webp"]),
    };
  });
}
export function withMenu(rows: Bean[]) {
  return rows.flatMap((row) => {
    const i = keys.indexOf(row.id);
    return i < 0
      ? []
      : [{ ...row, menu: menu[i], index: i, url: "/product/" + row.id + "/" }];
  });
}
export type Coffee = ReturnType<typeof withMenu>[number];
export type Bag = Record<string, number>;
export function selected(items: Coffee[], bag: Bag) {
  return items.flatMap((item) =>
    item.menu.skus.flatMap((sku) => {
      const qty = bag[sku.skuId];
      return Number.isInteger(qty) && qty > 0 && qty <= 99
        ? [{ item, sku, qty }]
        : [];
    }),
  );
}
