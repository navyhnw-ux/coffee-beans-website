"use client";

import { useRouter, useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { ProductForm } from "@/components/admin/ProductForm";

type Category = { id: string; name: string };
type Product = {
  id: string;
  slug: string;
  name: string;
  intro: string | null;
  price: number;
  spec: string;
  origin: string;
  flavor: string[];
  categoryId: string;
  image: string;
  sortOrder: number;
  published: boolean;
};

export default function AdminProductEditPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/admin/products/${id}`).then((r) => r.json()),
      fetch("/api/admin/categories").then((r) => r.json()),
    ])
      .then(([p, cats]) => {
        setProduct(p.id ? p : null);
        setCategories(Array.isArray(cats) ? cats : []);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSubmit(values: Record<string, unknown>) {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "PUT",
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

  if (loading) return <p className="text-roast/70">加载中…</p>;
  if (!product) return <p className="text-roast/70">未找到该商品</p>;

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-espresso">
        编辑：{product.name}
      </h1>
      <ProductForm
        categories={categories}
        initial={product}
        onSubmit={handleSubmit}
        onCancel={() => router.push("/admin/products")}
      />
    </div>
  );
}
