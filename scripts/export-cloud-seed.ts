/**
 * 从本地 Prisma 库导出云开发可导入的数据（categories / products / admins）
 *
 * 用法：npm run export:cloud-seed
 * 输出：
 * - miniapp/cloud-seed/*.json（数组格式，便于检查）
 * - miniapp/cloud-seed/*.import.json（JSON Lines 内容 + .json 后缀，微信云开发可直接选择）
 * - miniapp/cloud-seed/*.jsonl（JSON Lines 备份）
 * 已在 .gitignore，勿提交含真实哈希的文件
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function toJsonLines(rows: unknown[]): string {
  return rows.map((row) => JSON.stringify(row)).join("\n");
}

async function main() {
  const outDir = path.join(process.cwd(), "miniapp", "cloud-seed");
  mkdirSync(outDir, { recursive: true });

  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
  });
  const products = await prisma.product.findMany({
    orderBy: { sortOrder: "asc" },
  });
  const admins = await prisma.admin.findMany({
    select: { email: true, passwordHash: true },
  });

  const catJson = categories.map((c) => ({
    id: c.id,
    name: c.name,
    nameEn: c.nameEn,
    sortOrder: c.sortOrder,
  }));

  const prodJson = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    intro: p.intro,
    price: p.price,
    spec: p.spec,
    origin: p.origin,
    flavor: JSON.parse(p.flavor || "[]") as string[],
    categoryId: p.categoryId,
    image: p.image,
    sortOrder: p.sortOrder,
    published: p.published,
  }));

  writeFileSync(
    path.join(outDir, "categories.json"),
    JSON.stringify(catJson, null, 2),
    "utf8"
  );
  writeFileSync(
    path.join(outDir, "categories.import.json"),
    toJsonLines(catJson),
    "utf8"
  );
  writeFileSync(path.join(outDir, "categories.jsonl"), toJsonLines(catJson), "utf8");
  writeFileSync(
    path.join(outDir, "products.json"),
    JSON.stringify(prodJson, null, 2),
    "utf8"
  );
  writeFileSync(
    path.join(outDir, "products.import.json"),
    toJsonLines(prodJson),
    "utf8"
  );
  writeFileSync(path.join(outDir, "products.jsonl"), toJsonLines(prodJson), "utf8");
  writeFileSync(
    path.join(outDir, "admins.json"),
    JSON.stringify(admins, null, 2),
    "utf8"
  );
  writeFileSync(
    path.join(outDir, "admins.import.json"),
    toJsonLines(admins),
    "utf8"
  );
  writeFileSync(path.join(outDir, "admins.jsonl"), toJsonLines(admins), "utf8");

  console.log(
    "已写入 miniapp/cloud-seed/{categories,products,admins}.{json,import.json,jsonl}"
  );
  console.log(
    "请在微信云开发控制台 → 数据库 → 对应集合 → 导入（优先选 *.import.json，格式选 JSON Lines）"
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
