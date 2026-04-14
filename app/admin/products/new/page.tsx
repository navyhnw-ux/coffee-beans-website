"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { ProductForm } from "@/components/admin/ProductForm";

type Category = { id: string; name: string };

export default function AdminProductNewPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => setCategories([]));
  }, []);

  async function handleSubmit(values: Record<string, unknown>) {
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "保存失败");
    }
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-espresso">
        新增商品
      </h1>
      <ProductForm
        categories={categories}
        onSubmit={handleSubmit}
        onCancel={() => router.push("/admin/products")}
      />
    </div>
  );
}
