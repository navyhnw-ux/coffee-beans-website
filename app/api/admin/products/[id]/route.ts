import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth) return auth;
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true },
  });
  if (!product) return NextResponse.json({ error: "未找到" }, { status: 404 });
  return NextResponse.json({
    ...product,
    flavor: JSON.parse(product.flavor || "[]"),
  });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth) return auth;
  const { id } = await params;
  try {
    const body = await request.json();
    const {
      slug,
      name,
      intro,
      price,
      spec,
      origin,
      flavor,
      categoryId,
      image,
      sortOrder,
      published,
    } = body;
    const data: Record<string, unknown> = {};
    if (slug != null) data.slug = String(slug).trim().toLowerCase().replace(/\s+/g, "-");
    if (name != null) data.name = String(name);
    if (intro != null) data.intro = String(intro);
    if (price != null) data.price = Number(price);
    if (spec != null) data.spec = String(spec);
    if (origin != null) data.origin = String(origin);
    if (flavor != null) data.flavor = JSON.stringify(Array.isArray(flavor) ? flavor : []);
    if (categoryId != null) data.categoryId = String(categoryId);
    if (image != null) data.image = String(image);
    if (sortOrder != null) data.sortOrder = Number(sortOrder);
    if (published != null) data.published = Boolean(published);
    const product = await prisma.product.update({
      where: { id },
      data,
      include: { category: true },
    });
    return NextResponse.json({
      ...product,
      flavor: JSON.parse(product.flavor || "[]"),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "更新失败" }, { status: 500 });
  }
}

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth) return auth;
  const { id } = await params;
  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
