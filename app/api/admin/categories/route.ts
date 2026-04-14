import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

export async function GET() {
  const auth = await requireAdmin();
  if (auth) return auth;
  const list = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json(list);
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth) return auth;
  try {
    const body = await request.json();
    const { id, name, nameEn, sortOrder } = body;
    if (!id || !name || nameEn == null)
      return NextResponse.json({ error: "缺少 id / name / nameEn" }, { status: 400 });
    const slug = id.toLowerCase().replace(/\s+/g, "-");
    const cat = await prisma.category.create({
      data: {
        id: slug,
        name,
        nameEn: String(nameEn),
        sortOrder: Number(sortOrder) || 0,
      },
    });
    return NextResponse.json(cat);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "创建失败" }, { status: 500 });
  }
}
