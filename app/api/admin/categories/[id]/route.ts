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
  const cat = await prisma.category.findUnique({ where: { id } });
  if (!cat) return NextResponse.json({ error: "未找到" }, { status: 404 });
  return NextResponse.json(cat);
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
    const { name, nameEn, sortOrder } = body;
    const cat = await prisma.category.update({
      where: { id },
      data: {
        ...(name != null && { name }),
        ...(nameEn != null && { nameEn }),
        ...(sortOrder != null && { sortOrder: Number(sortOrder) }),
      },
    });
    return NextResponse.json(cat);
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
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0)
    return NextResponse.json(
      { error: "该分类下还有商品，请先移动或删除商品" },
      { status: 400 }
    );
  await prisma.category.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
