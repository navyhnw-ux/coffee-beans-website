import { readFileSync } from "node:fs";
import flavors from "../../brand-preview/gallery-flavors.json";
import map from "../../brand-preview/bean-image-map.json";
export type Bean = {
  id: string;
  name: string;
  origin: string;
  notes: string[];
  kind: string;
  roast: string;
  brew: string;
  process?: string;
  spec?: string;
  price?: number;
  images: string[];
  archive?: string[];
};
export function catalog(): Bean[] {
  const html = readFileSync("../brand-preview/coffee.html", "utf8");
  const js = readFileSync("../brand-preview/preview.js", "utf8")
    .split("const confirmedCuppingFacets = {")[1]
    .split("};")[0];
  return flavors.map(({ id, name, notes }) => {
    const section = html
      .split('<article id="' + id + '"')[1]
      .split("</article>")[0];
    const kind = section.includes('data-bean-kind="single"') ? "单品" : "拼配";
    const origin = section.match(/data-origin="([^"]+)"/)![1];
    const line =
      js.split("\n").find((l) =>
        l
          .replaceAll('"', "")
          .trim()
          .startsWith(id + ":"),
      ) || "";
    const row = map.images[id as keyof typeof map.images];
    return {
      id,
      name,
      notes,
      kind,
      origin,
      roast: line.match(/roast: "([^"]+)"/)?.[1] || "",
      brew: line.match(/brew: "([^"]+)"/)?.[1] || "",
      images: [row.packaging, row.beans, row.cupping].map((n) => "/" + n),
    };
  });
}

// Build-time only. Never forward credentials, arbitrary URLs or additional CMS fields.
export async function publishedCatalog() {
  const beans = catalog();
  if (
    beans.length !== 16 ||
    beans.filter((b) => b.kind === "单品").length !== 10 ||
    new Set(beans.flatMap((b) => b.images)).size !== 48
  )
    throw Error("Catalogue mismatch");
  if (process.env.WEBSITE_PUBLIC_SNAPSHOT !== "1") return beans;
  const response = await fetch(
    "https://tbcoffee-website-v1-rc.vercel.app/api/cms/published",
    {
      redirect: "error",
      cache: "force-cache",
      signal: AbortSignal.timeout(8000),
    },
  );
  if (!response.ok) throw Error("Public snapshot unavailable");
  const fields = (await response.json()).content?.beans;
  return beans.map((b) => {
    const item = fields?.[b.id];
    const short = (x: unknown): x is string =>
      typeof x === "string" && x.trim().length > 0 && x.length <= 100;
    return {
      ...b,
      name: short(item?.name) ? item.name : b.name,
      notes:
        Array.isArray(item?.notes) &&
        item.notes.length <= 12 &&
        item.notes.every(short)
          ? item.notes
          : b.notes,
    };
  });
}
