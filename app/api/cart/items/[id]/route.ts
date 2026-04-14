import { NextResponse } from "next/server";
import {
  updateCartItem,
  removeFromCart,
  calculateCartTotal,
  getCartItemCount,
} from "@/lib/cart";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: productId } = await params;
    const body = await request.json();
    const { cartId, quantity } = body;

    if (!cartId) {
      return NextResponse.json({ error: "缺少购物车ID" }, { status: 400 });
    }

    if (typeof quantity !== "number" || quantity < 0) {
      return NextResponse.json({ error: "数量无效" }, { status: 400 });
    }

    const cart = await updateCartItem(cartId, productId, quantity);

    return NextResponse.json({
      cart: {
        id: cart.id,
        items: cart.items,
        total: calculateCartTotal(cart),
        itemCount: getCartItemCount(cart),
      },
    });
  } catch (e) {
    console.error("[CartItem PUT]", e);
    return NextResponse.json({ error: "更新购物车失败" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: productId } = await params;
    const url = new URL(request.url);
    const cartId = url.searchParams.get("cartId");

    if (!cartId) {
      return NextResponse.json({ error: "缺少购物车ID" }, { status: 400 });
    }

    const cart = await removeFromCart(cartId, productId);

    return NextResponse.json({
      cart: {
        id: cart.id,
        items: cart.items,
        total: calculateCartTotal(cart),
        itemCount: getCartItemCount(cart),
      },
    });
  } catch (e) {
    console.error("[CartItem DELETE]", e);
    return NextResponse.json({ error: "从购物车移除失败" }, { status: 500 });
  }
}
