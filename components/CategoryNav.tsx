"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Category } from "@/lib/data";

const categoryLabels: Record<string, string> = {
  "light-roast": "🌿 浅烘焙",
  "medium-roast": "🌰 中烘焙",
  "dark-blend": "☕ 深烘/拼配",
};

export function CategoryNav({ categories }: { categories: Category[] }) {
  const searchParams = useSearchParams();
  const current = searchParams.get("category") ?? "all";

  return (
    <nav className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
      <Link
        href="/products"
        className={`rounded-full px-4 py-2 text-sm font-medium transition ${
          current === "all"
            ? "bg-espresso text-cream"
            : "bg-white text-roast/90 ring-1 ring-sand/60 hover:ring-bark/40"
        }`}
      >
        全部
      </Link>
      {categories.map((cat) => (
        <Link
          key={cat.id}
          href={`/products?category=${cat.id}`}
          className={`rounded-full px-4 py-2 text-sm font-medium transition ${
            current === cat.id
              ? "bg-espresso text-cream"
              : "bg-white text-roast/90 ring-1 ring-sand/60 hover:ring-bark/40"
          }`}
        >
          {categoryLabels[cat.id] ?? cat.name}
        </Link>
      ))}
    </nav>
  );
}
