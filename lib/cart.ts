import { prisma } from "@/lib/prisma";
import type { Product } from "./data";

export interface CartWithItems {
  id: string;
  items: Array<{
    id: string;
    productId: string;
    quantity: number;
    product: {
      id: string;
      name: string;
      price: number;
      image: string;
      slug: string;
    };
  }>;
}

/**
 * Get or create a cart by ID
 */
export async function getOrCreateCart(cartId?: string): Promise<CartWithItems> {
  if (cartId) {
    const existing = await prisma.cart.findUnique({
      where: { id: cartId },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
                image: true,
                slug: true,
              },
            },
          },
        },
      },
    });
    if (existing) {
      return {
        ...existing,
        items: existing.items.map((item) => ({
          ...item,
          product: {
            ...item.product,
            price: Number(item.product.price),
          },
        })),
      };
    }
  }

  // Create new cart
  const cart = await prisma.cart.create({
    data: {},
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              price: true,
              image: true,
              slug: true,
            },
          },
        },
      },
    },
  });

  return {
    ...cart,
    items: cart.items.map((item) => ({
      ...item,
      product: {
        ...item.product,
        price: Number(item.product.price),
      },
    })),
  };
}

/**
 * Add item to cart
 */
export async function addToCart(
  cartId: string,
  productId: string,
  quantity: number = 1
): Promise<CartWithItems> {
  // Check if product exists
  const product = await prisma.product.findUnique({
    where: { id: productId },
  });
  if (!product) {
    throw new Error("Product not found");
  }

  // Upsert cart item
  await prisma.cartItem.upsert({
    where: {
      cartId_productId: { cartId, productId },
    },
    create: {
      cartId,
      productId,
      quantity,
    },
    update: {
      quantity: { increment: quantity },
    },
  });

  return getOrCreateCart(cartId);
}

/**
 * Update cart item quantity
 */
export async function updateCartItem(
  cartId: string,
  productId: string,
  quantity: number
): Promise<CartWithItems> {
  if (quantity <= 0) {
    await prisma.cartItem.delete({
      where: {
        cartId_productId: { cartId, productId },
      },
    });
  } else {
    await prisma.cartItem.update({
      where: {
        cartId_productId: { cartId, productId },
      },
      data: { quantity },
    });
  }

  return getOrCreateCart(cartId);
}

/**
 * Remove item from cart
 */
export async function removeFromCart(
  cartId: string,
  productId: string
): Promise<CartWithItems> {
  await prisma.cartItem.delete({
    where: {
      cartId_productId: { cartId, productId },
    },
  });

  return getOrCreateCart(cartId);
}

/**
 * Clear all items from cart
 */
export async function clearCart(cartId: string): Promise<void> {
  await prisma.cartItem.deleteMany({
    where: { cartId },
  });
}

/**
 * Calculate cart total
 */
export function calculateCartTotal(cart: CartWithItems): number {
  return cart.items.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );
}

/**
 * Get cart item count
 */
export function getCartItemCount(cart: CartWithItems): number {
  return cart.items.reduce((count, item) => count + item.quantity, 0);
}
