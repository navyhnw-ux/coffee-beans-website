import { NextResponse } from "next/server";
import { getOrCreateCart, calculateCartTotal, getCartItemCount } from "@/lib/cart";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const cartId = url.searchParams.get("cartId") || undefined;

    const cart = await getOrCreateCart(cartId);

    return NextResponse.json({
      cart: {
        id: cart.id,
        items: cart.items,
        total: calculateCartTotal(cart),
        itemCount: getCartItemCount(cart),
      },
    });
  } catch (e) {
    console.error("[Cart GET]", e);
    return NextResponse.json({ error: "获取购物车失败" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { cartId, productId, quantity = 1 } = body;

    if (!productId) {
      return NextResponse.json({ error: "缺少商品ID" }, { status: 400 });
    }

    const { addToCart, calculateCartTotal, getCartItemCount } = await import("@/lib/cart");
    const cart = await addToCart(cartId, productId, quantity);

    return NextResponse.json({
      cart: {
        id: cart.id,
        items: cart.items,
        total: calculateCartTotal(cart),
        itemCount: getCartItemCount(cart),
      },
    });
  } catch (e) {
    console.error("[Cart POST]", e);
    return NextResponse.json({ error: "添加到购物车失败" }, { status: 500 });
  }
}
