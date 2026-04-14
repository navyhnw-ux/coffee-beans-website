import { Suspense } from "react";
import {
  getCategories,
  getProducts,
  getProductsByCategoryId,
  getCategoryById,
} from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";
import { CategoryNav } from "@/components/CategoryNav";
import { AboutUs } from "@/components/AboutUs";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const [categories, allProducts] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);
  const categoryInfo = category ? await getCategoryById(category) : null;
  const list =
    category && categoryInfo
      ? await getProductsByCategoryId(category)
      : allProducts;

  return (
    <div className="animate-fade-in pb-20 pt-8">
      <div className="mx-auto max-w-6xl px-4 text-center">
        <h1 className="font-display text-fluid-2xl font-semibold text-espresso">
          {categoryInfo ? categoryInfo.name : "全部豆单"}
        </h1>
        {categoryInfo && (
          <p className="mt-2 text-roast/80">{categoryInfo.nameEn}</p>
        )}
      </div>
      <div className="mx-auto max-w-6xl px-4 pt-8">
        <Suspense fallback={<div className="flex justify-center gap-2 py-4"><span className="rounded-full bg-sand/40 px-4 py-2 text-sm text-transparent">全部</span></div>}>
          <CategoryNav categories={categories} />
        </Suspense>
        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
          {list.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </div>

      {/* 关于我们与订购 #about-us */}
      <AboutUs />
    </div>
  );
}
