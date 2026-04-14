/**
 * 生成仅用于云数据库导入的 products 文件（批量修正 image 为绝对 URL）。
 *
 * 不会修改网页端代码/资源，也不会改本地 Prisma 数据库；
 * 只读取 miniapp/cloud-seed/products.json，输出新的 import 文件供云端导入。
 *
 * 用法：
 *   npm run build:cloud-image-import -- --prefix=https://your-cdn-or-site.com
 *
 * 输出：
 *   miniapp/cloud-seed/products.image-fixed.import.json （JSON Lines）
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

type ProductSeed = {
  id: string;
  slug: string;
  name: string;
  intro: string | null;
  price: number;
  spec: string;
  origin: string;
  flavor: string[];
  categoryId: string;
  image: string;
  sortOrder: number;
  published: boolean;
};

function getArg(name: string): string {
  const key = `--${name}=`;
  const hit = process.argv.find((a) => a.startsWith(key));
  return hit ? hit.slice(key.length).trim() : "";
}

function toJsonLines(rows: unknown[]): string {
  return rows.map((r) => JSON.stringify(r)).join("\n");
}

function withAbsoluteImage(img: string, prefix: string): string {
  const t = (img || "").trim();
  if (!t) return t;
  if (/^https?:\/\//i.test(t) || /^cloud:\/\//i.test(t)) return t;
  return `${prefix}${t.startsWith("/") ? t : `/${t}`}`;
}

function main() {
  const prefixRaw = getArg("prefix");
  const prefix = prefixRaw.replace(/\/+$/, "");
  if (!prefix || !/^https?:\/\//i.test(prefix)) {
    throw new Error("缺少 --prefix=https://...（必须是 http/https 绝对地址）");
  }

  const inFile = path.join(process.cwd(), "miniapp", "cloud-seed", "products.json");
  const outFile = path.join(
    process.cwd(),
    "miniapp",
    "cloud-seed",
    "products.image-fixed.import.json"
  );

  const raw = readFileSync(inFile, "utf8");
  const rows = JSON.parse(raw) as ProductSeed[];
  if (!Array.isArray(rows)) {
    throw new Error("products.json 格式异常：应为数组");
  }

  const fixed = rows.map((p) => ({
    ...p,
    image: withAbsoluteImage(p.image, prefix),
  }));

  writeFileSync(outFile, toJsonLines(fixed), "utf8");
  console.log("已生成：miniapp/cloud-seed/products.image-fixed.import.json");
  console.log("仅用于云数据库 products 集合导入，不影响网页端原文件。");
}

try {
  main();
} catch (e) {
  console.error(e);
  process.exit(1);
}
