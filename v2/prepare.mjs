import { mkdir, cp, readFile } from "node:fs/promises";
const src = "../brand-preview/assets/";
await mkdir("public", { recursive: true });
const map = JSON.parse(
  await readFile("../brand-preview/bean-image-map.json", "utf8"),
).images;
const names = Object.values(map).flatMap(Object.values);
if (new Set(names).size !== 48 || names.some((n) => !/^[-\w]+\.webp$/.test(n)))
  throw Error("Invalid gallery");
for (const name of [
  ...names,
  "hero.webp",
  "logo.png",
  "wechat-qr.jpg",
  "story.webp",
  "v4/concept/roastery.webp",
  "v4/concept/hero-green.webp",
  "v4/craft/beans-macro.webp",
  "v4/craft/cupping.webp",
])
  await cp(src + name, "public/" + name.split("/").pop());
for (let i = 0; i < 6; i++)
  await cp(
    "../public/gallery/media/stage-" + i + ".webp",
    "public/stage-" + i + ".webp",
  );

await cp(
  src + "v4/concept/hero-green-mobile.webp",
  "public/hero-green-mobile.webp",
);
await cp(src + "xiaohongshu-qr.jpg", "public/xiaohongshu-qr.jpg");
// Derivatives of the approved masters only. Preserve the source geometry and colour.
import sharp from "sharp";
for (const [file, width, quality] of [
  ["hero-green", 1080, 80],
  ["cupping", 768, 76],
]) {
  await sharp("public/" + file + ".webp")
    .resize({ width, withoutEnlargement: true })
    .webp({ quality })
    .toFile("public/" + file + "-" + width + ".webp");
}
await sharp("public/logo.png")
  .resize({ width: 336, withoutEnlargement: true })
  .webp({ lossless: true })
  .toFile("public/mark.webp");
for (const asset of [
  "os-v1/web-curve.png",
  "os-v1/web-inventory.png",
  "os-v1/ipad-counter.png",
  "os-v1/ipad-quality.png",
  ...["floral","berry","nuts","caramel","chocolate","citrus"].map(id=>"v4/flavor/"+id+".webp"),
  "os-v1/wechat-trace.png",
  "v4/story/extraction.webp",
  "v4/story/green-beans.webp",
  "v4/story/cup.webp",
])
  await cp(src + asset, "public/" + asset.split("/").pop());

// Only ship the seven listed products. Keep full plates intact for reading,
// and extract text-free detail crops for the collection and flavour explorer.
const menu = JSON.parse(await readFile("app/menu.json", "utf8"));
await cp("media/studio-concept.webp", "public/studio-concept.webp");
for (const { productId } of menu) {
  if (!/^[a-z0-9_]+$/.test(productId)) throw Error("Invalid product ID");
  const src = "media/atelier/" + productId + "/";
  const dest = "public/atelier/" + productId + "/";
  await mkdir(dest, { recursive: true });
  for (const key of ["pack", "01", "02", "03", "04", "05", "06"]) {
    const file = key + ".webp";
    await cp(src + file, dest + file);
    const photo = sharp(src + file);
    if (key === "pack") {
      await photo.resize(540).webp({ quality: 85 }).toFile(dest + "small.webp");
      continue;
    }
    const { width, height } = await photo.metadata();
    if (width !== 1440 || height !== 1920) throw Error("Recheck photo crops: " + src + file);
    await photo.resize(144).webp({ quality: 75 }).toFile(dest + key + "-thumb.webp");
  }
  await sharp(src + "02.webp")
    .extract({ left: 560, top: 454, width: 776, height: 1180 })
    .webp({ quality: 83 }).toFile(dest + "flavour.webp");
  await sharp(src + "03.webp")
    .extract({ left: 116, top: 406, width: 1208, height: 1064 })
    .resize(880).webp({ quality: 83 }).toFile(dest + "beans.webp");
}
