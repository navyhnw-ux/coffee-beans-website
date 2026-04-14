"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  spec: string;
  categoryId: string;
  category?: { name: string };
  published: boolean;
};

export default function AdminProductsPage() {
  const [list, setList] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/products")
      .then((r) => r.json())
      .then((data) => {
        setList(Array.isArray(data) ? data : []);
      })
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id: string, name: string) {
    if (!confirm(`确定删除「${name}」？`)) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) setList((prev) => prev.filter((p) => p.id !== id));
    else alert((await res.json()).error || "删除失败");
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-espresso">
          豆单管理
        </h1>
        <Link
          href="/admin/products/new"
          className="rounded-lg bg-espresso px-4 py-2 text-sm font-medium text-cream hover:bg-roast"
        >
          新增商品
        </Link>
      </div>
      {loading ? (
        <p className="mt-6 text-roast/70">加载中…</p>
      ) : list.length === 0 ? (
        <p className="mt-6 text-roast/70">暂无商品，点击「新增商品」添加</p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-sand/50 bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-sand/50 bg-sand/20">
                <th className="px-4 py-3 font-medium text-espresso">名称</th>
                <th className="px-4 py-3 font-medium text-espresso">分类</th>
                <th className="px-4 py-3 font-medium text-espresso">价格</th>
                <th className="px-4 py-3 font-medium text-espresso">状态</th>
                <th className="px-4 py-3 font-medium text-espresso">操作</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id} className="border-b border-sand/30">
                  <td className="px-4 py-3">{p.name}</td>
                  <td className="px-4 py-3 text-roast/80">{p.category?.name ?? p.categoryId}</td>
                  <td className="px-4 py-3">¥{p.price}</td>
                  <td className="px-4 py-3">{p.published ? "上架" : "下架"}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/products/${p.id}/edit`}
                      className="text-bark hover:underline"
                    >
                      编辑
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id, p.name)}
                      className="ml-4 text-red-600 hover:underline"
                    >
                      删除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
