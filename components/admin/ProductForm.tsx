"use client";

import { useState } from "react";
import Image from "next/image";

type Category = { id: string; name: string };
type ProductInitial = {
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

export function ProductForm({
  categories,
  initial,
  onSubmit,
  onCancel,
}: {
  categories: Category[];
  initial?: ProductInitial;
  onSubmit: (v: Record<string, unknown>) => Promise<void>;
  onCancel: () => void;
}) {
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [name, setName] = useState(initial?.name ?? "");
  const [intro, setIntro] = useState(initial?.intro ?? "");
  const [price, setPrice] = useState(String(initial?.price ?? ""));
  const [spec, setSpec] = useState(initial?.spec ?? "200g/袋");
  const [origin, setOrigin] = useState(initial?.origin ?? "");
  const [flavor, setFlavor] = useState(initial?.flavor?.join("、") ?? "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? categories[0]?.id ?? "");
  const [image, setImage] = useState(initial?.image ?? "");
  const [sortOrder, setSortOrder] = useState(String(initial?.sortOrder ?? "0"));
  const [published, setPublished] = useState(initial?.published ?? true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "上传失败");
      setImage(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "上传失败");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const flavorArr = flavor
        .split(/[、,，]/)
        .map((s) => s.trim())
        .filter(Boolean);
      await onSubmit({
        slug: slug.trim() || undefined,
        name: name.trim(),
        intro: intro.trim() || null,
        price: Number(price) || 0,
        spec: spec.trim(),
        origin: origin.trim(),
        flavor: flavorArr,
        categoryId: categoryId || undefined,
        image: image.trim(),
        sortOrder: Number(sortOrder) || 0,
        published,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 max-w-2xl space-y-4">
      <div>
        <label className="block text-sm font-medium text-roast/80">Slug（URL 用英文）</label>
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="mt-1 w-full rounded-lg border border-sand/60 px-3 py-2 focus:border-bark focus:outline-none focus:ring-1 focus:ring-bark"
          placeholder="yirgacheffe"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-roast/80">名称 *</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 w-full rounded-lg border border-sand/60 px-3 py-2 focus:border-bark focus:outline-none focus:ring-1 focus:ring-bark"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-roast/80">简介</label>
        <textarea
          value={intro}
          onChange={(e) => setIntro(e.target.value)}
          rows={2}
          className="mt-1 w-full rounded-lg border border-sand/60 px-3 py-2 focus:border-bark focus:outline-none focus:ring-1 focus:ring-bark"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-roast/80">价格 *</label>
          <input
            type="number"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="mt-1 w-full rounded-lg border border-sand/60 px-3 py-2 focus:border-bark focus:outline-none focus:ring-1 focus:ring-bark"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-roast/80">规格</label>
          <input
            value={spec}
            onChange={(e) => setSpec(e.target.value)}
            className="mt-1 w-full rounded-lg border border-sand/60 px-3 py-2 focus:border-bark focus:outline-none focus:ring-1 focus:ring-bark"
            placeholder="200g/袋"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-roast/80">产地</label>
        <input
          value={origin}
          onChange={(e) => setOrigin(e.target.value)}
          className="mt-1 w-full rounded-lg border border-sand/60 px-3 py-2 focus:border-bark focus:outline-none focus:ring-1 focus:ring-bark"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-roast/80">风味（用顿号或逗号分隔）</label>
        <input
          value={flavor}
          onChange={(e) => setFlavor(e.target.value)}
          className="mt-1 w-full rounded-lg border border-sand/60 px-3 py-2 focus:border-bark focus:outline-none focus:ring-1 focus:ring-bark"
          placeholder="茉莉花、柠檬、伯爵红茶"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-roast/80">分类 *</label>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="mt-1 w-full rounded-lg border border-sand/60 px-3 py-2 focus:border-bark focus:outline-none focus:ring-1 focus:ring-bark"
          required
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-roast/80">图片</label>
        <div className="mt-1 flex gap-2">
          <input
            type="text"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            className="flex-1 rounded-lg border border-sand/60 px-3 py-2 focus:border-bark focus:outline-none focus:ring-1 focus:ring-bark"
            placeholder="图片 URL 或上传"
          />
          <label className="flex cursor-pointer items-center rounded-lg border border-sand/60 px-3 py-2 text-sm text-roast/90 hover:bg-sand/20">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
              disabled={uploading}
            />
            {uploading ? "上传中…" : "上传"}
          </label>
        </div>
        {image && (
          <span className="relative mt-2 inline-block h-24 w-24 overflow-hidden rounded object-cover">
            <Image
              src={image}
              alt="预览"
              width={96}
              height={96}
              className="object-cover"
              unoptimized={image.startsWith("http")}
            />
          </span>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium text-roast/80">排序（数字越小越靠前）</label>
        <input
          type="number"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="mt-1 w-full max-w-[120px] rounded-lg border border-sand/60 px-3 py-2 focus:border-bark focus:outline-none focus:ring-1 focus:ring-bark"
        />
      </div>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="published"
          checked={published}
          onChange={(e) => setPublished(e.target.checked)}
          className="rounded border-sand/60 text-bark focus:ring-bark"
        />
        <label htmlFor="published" className="text-sm text-roast/80">上架展示</label>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-espresso px-4 py-2 text-sm font-medium text-cream hover:bg-roast disabled:opacity-60"
        >
          {saving ? "保存中…" : "保存"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-sand/60 px-4 py-2 text-sm text-roast/90 hover:bg-sand/20"
        >
          取消
        </button>
      </div>
    </form>
  );
}
