import type { Product } from "@/lib/data";

export function toAbsoluteImageUrl(image: string, origin: string): string {
  const t = (image ?? "").trim();
  if (!t) return t;
  if (/^https?:\/\//i.test(t)) return t;
  if (t.startsWith("//")) return `https:${t}`;
  const path = t.startsWith("/") ? t : `/${t}`;
  const base = origin.replace(/\/$/, "");
  return `${base}${path}`;
}

export type MpProductListItem = {
  id: string;
  slug: string;
  name: string;
  intro: string | null;
  price: number;
  flavor: string[];
  categoryId: string;
  image: string;
};

export function serializeProductListItem(
  product: Product,
  origin: string
): MpProductListItem {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    intro: product.intro,
    price: product.price,
    flavor: product.flavor,
    categoryId: product.categoryId,
    image: toAbsoluteImageUrl(product.image, origin),
  };
}

export type MpProductDetail = MpProductListItem & {
  spec: string;
  origin: string;
};

export function serializeProductDetail(
  product: Product,
  origin: string
): MpProductDetail {
  return {
    ...serializeProductListItem(product, origin),
    spec: product.spec,
    origin: product.origin,
  };
}
