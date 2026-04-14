import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { getAllReviews, approveReview, deleteReview } from "@/lib/reviews";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth) return auth;

  try {
    const approvedParam = request.nextUrl.searchParams.get("approved");
    const limitParam = request.nextUrl.searchParams.get("limit");
    const offsetParam = request.nextUrl.searchParams.get("offset");

    const result = await getAllReviews({
      approved: approvedParam === "true" ? true : approvedParam === "false" ? false : undefined,
      limit: limitParam ? parseInt(limitParam, 10) : 20,
      offset: offsetParam ? parseInt(offsetParam, 10) : 0,
    });

    return NextResponse.json(result);
  } catch (e) {
    console.error("[Admin Reviews GET]", e);
    return NextResponse.json({ error: "获取评论失败" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth) return auth;

  try {
    const body = await request.json();
    const { reviewId, action } = body;

    if (!reviewId) {
      return NextResponse.json({ error: "缺少评论ID" }, { status: 400 });
    }

    if (action === "approve") {
      await approveReview(reviewId);
      return NextResponse.json({ ok: true, message: "评论已审核通过" });
    }

    if (action === "delete") {
      await deleteReview(reviewId);
      return NextResponse.json({ ok: true, message: "评论已删除" });
    }

    return NextResponse.json({ error: "未知操作" }, { status: 400 });
  } catch (e) {
    console.error("[Admin Reviews PATCH]", e);
    return NextResponse.json({ error: "操作失败" }, { status: 500 });
  }
}
