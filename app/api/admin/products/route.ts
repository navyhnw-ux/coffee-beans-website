import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

export async function GET() {
  const auth = await requireAdmin();
  if (auth) return auth;
  const list = await prisma.product.findMany({
    orderBy: { sortOrder: "asc" },
    include: { category: true },
  });
  const rows = list.map((p) => ({
    ...p,
    flavor: JSON.parse(p.flavor || "[]") as string[],
    price: p.price,
  }));
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth) return auth;
  try {
    const body = await request.json();
    const { slug, name, intro, price, spec, origin, flavor, categoryId, image, sortOrder, published } = body;
    if (!slug || !name || !categoryId)
      return NextResponse.json({ error: "缺少 slug / name / categoryId" }, { status: 400 });
    const product = await prisma.product.create({
      data: {
        slug: String(slug).trim().toLowerCase().replace(/\s+/g, "-"),
        name: String(name),
        intro: intro != null ? String(intro) : null,
        price: Number(price) || 0,
        spec: String(spec || ""),
        origin: String(origin || ""),
        flavor: JSON.stringify(Array.isArray(flavor) ? flavor : []),
        categoryId: String(categoryId),
        image: String(image || ""),
        sortOrder: Number(sortOrder) || 0,
        published: published !== false,
      },
      include: { category: true },
    });
    return NextResponse.json({
      ...product,
      flavor: JSON.parse(product.flavor || "[]"),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "创建失败" }, { status: 500 });
  }
}
