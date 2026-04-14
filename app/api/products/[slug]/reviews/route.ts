import { NextRequest, NextResponse } from "next/server";
import { getProductReviews, createReview } from "@/lib/reviews";
import { reviewSchema } from "@/lib/validations";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    // Get product ID from slug
    const { prisma } = await import("@/lib/prisma");
    const product = await prisma.product.findFirst({
      where: { slug, published: true },
      select: { id: true },
    });

    if (!product) {
      return NextResponse.json({ error: "商品不存在" }, { status: 404 });
    }

    const limitParam = request.nextUrl.searchParams.get("limit");
    const offsetParam = request.nextUrl.searchParams.get("offset");

    const result = await getProductReviews(product.id, {
      limit: limitParam ? parseInt(limitParam, 10) : 10,
      offset: offsetParam ? parseInt(offsetParam, 10) : 0,
    });

    return NextResponse.json(result);
  } catch (e) {
    console.error("[Reviews GET]", e);
    return NextResponse.json({ error: "获取评论失败" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    // Get product ID from slug
    const { prisma } = await import("@/lib/prisma");
    const product = await prisma.product.findFirst({
      where: { slug, published: true },
      select: { id: true },
    });

    if (!product) {
      return NextResponse.json({ error: "商品不存在" }, { status: 404 });
    }

    const body = await request.json();

    // Validate input
    const parseResult = reviewSchema.safeParse({
      ...body,
      productId: product.id,
    });

    if (!parseResult.success) {
      return NextResponse.json(
        { error: parseResult.error.issues[0]?.message || "输入格式错误" },
        { status: 400 }
      );
    }

    const review = await createReview(parseResult.data);

    return NextResponse.json({
      ok: true,
      message: "评论已提交，等待审核",
      review,
    });
  } catch (e) {
    console.error("[Reviews POST]", e);
    return NextResponse.json({ error: "提交评论失败" }, { status: 500 });
  }
}
