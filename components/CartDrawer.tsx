"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useToast } from "@/components/ui/Toast";

interface CartItem {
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
}

interface Cart {
  id: string;
  items: CartItem[];
  total: number;
  itemCount: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const fetchCart = useCallback(async () => {
    try {
      const cartId = localStorage.getItem("cartId");
      const url = cartId ? `/api/cart?cartId=${cartId}` : "/api/cart";
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setCart(data.cart);
        if (data.cart.id) {
          localStorage.setItem("cartId", data.cart.id);
        }
      }
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchCart();
    }
  }, [isOpen, fetchCart]);

  const updateQuantity = async (productId: string, quantity: number) => {
    if (!cart) return;
    setLoading(true);
    try {
      const response = await fetch(`/api/cart/items/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cartId: cart.id, quantity }),
      });
      if (response.ok) {
        const data = await response.json();
        setCart(data.cart);
      }
    } catch (error) {
      console.error(error);
      showToast("error", "更新失败");
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (productId: string) => {
    if (!cart) return;
    setLoading(true);
    try {
      const response = await fetch(
        `/api/cart/items/${productId}?cartId=${cart.id}`,
        { method: "DELETE" }
      );
      if (response.ok) {
        const data = await response.json();
        setCart(data.cart);
        showToast("success", "已从购物车移除");
      }
    } catch (error) {
      console.error(error);
      showToast("error", "移除失败");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-xl z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-lg font-display font-semibold text-espresso">
            购物车 ({cart?.itemCount || 0})
          </h2>
          <button
            onClick={onClose}
            className="text-roast hover:text-espresso transition"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {!cart || cart.items.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-roast">购物车是空的</p>
              <button
                onClick={onClose}
                className="mt-4 text-espresso underline hover:no-underline"
              >
                继续选购
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 border-b pb-4"
                >
                  <Link
                    href={`/products/${item.product.slug}`}
                    onClick={onClose}
                    className="shrink-0"
                  >
                    <div className="relative h-20 w-20 overflow-hidden rounded-lg bg-sand/20">
                      <Image
                        src={item.product.image}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/products/${item.product.slug}`}
                      onClick={onClose}
                      className="font-medium text-espresso hover:underline line-clamp-1"
                    >
                      {item.product.name}
                    </Link>
                    <p className="mt-1 text-sm text-roast">
                      ¥{item.product.price}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        disabled={loading}
                        className="h-7 w-7 rounded border border-sand/60 text-roast hover:bg-sand/20 disabled:opacity-50"
                      >
                        -
                      </button>
                      <span className="w-8 text-center text-sm">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        disabled={loading}
                        className="h-7 w-7 rounded border border-sand/60 text-roast hover:bg-sand/20 disabled:opacity-50"
                      >
                        +
                      </button>
                      <button
                        onClick={() => removeItem(item.productId)}
                        disabled={loading}
                        className="ml-auto text-xs text-red-500 hover:underline"
                      >
                        移除
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart && cart.items.length > 0 && (
          <div className="border-t px-6 py-4 space-y-4">
            <div className="flex justify-between text-lg font-display">
              <span className="text-roast">合计</span>
              <span className="font-semibold text-espresso">
                ¥{cart.total.toFixed(2)}
              </span>
            </div>
            <button
              className="w-full rounded-lg bg-espresso py-3 text-center font-medium text-white hover:bg-bark transition"
            >
              去结算
            </button>
          </div>
        )}
      </div>
    </>
  );
}
