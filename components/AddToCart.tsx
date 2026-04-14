"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/Toast";

interface AddToCartProps {
  productId: string;
  productName: string;
}

export function AddToCart({ productId, productName }: AddToCartProps) {
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const handleAddToCart = async () => {
    setLoading(true);
    try {
      // Get cart ID from localStorage
      const cartId = localStorage.getItem("cartId");

      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cartId,
          productId,
          quantity: 1,
        }),
      });

      if (!response.ok) {
        throw new Error("添加失败");
      }

      const data = await response.json();

      // Save cart ID to localStorage
      localStorage.setItem("cartId", data.cart.id);

      showToast("success", `已将「${productName}」加入购物车`);
    } catch (error) {
      console.error(error);
      showToast("error", "添加到购物车失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleAddToCart}
      disabled={loading}
      className="w-full rounded-lg bg-espresso px-6 py-3 text-center font-medium text-white transition hover:bg-bark disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? "添加中..." : "加入购物车"}
    </button>
  );
}
