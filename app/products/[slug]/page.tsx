import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getProductBySlug,
  getCategoryById,
  getProductsByCategoryId,
} from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";
import { AboutUs } from "@/components/AboutUs";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "未找到" };
  return {
    title: `${product.name} | 咖啡豆`,
    description: product.intro ?? undefined,
  };
}

export async function generateStaticParams() {
  const { prisma } = await import("@/lib/prisma");
  const products = await prisma.product.findMany({
    where: { published: true },
    select: { slug: true },
  });
  return products.map((p) => ({ slug: p.slug }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const category = await getCategoryById(product.categoryId);
  const sameCategory = category
    ? (await getProductsByCategoryId(product.categoryId)).filter(
        (p) => p.slug !== slug
      )
    : [];

  return (
    <div className="animate-fade-in pb-24">
      <div className="mx-auto max-w-5xl px-4 pt-8">
        <Link
          href="/products"
          className="inline-flex items-center gap-1 text-sm text-roast/80 hover:text-espresso"
        >
          ← 返回豆单
        </Link>
      </div>

      <article className="mx-auto mt-8 max-w-5xl px-4 lg:mt-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-sand/20 shadow-lg ring-1 ring-sand/40">
            <Image
              src={product.image}
              alt={product.name}
              width={800}
              height={800}
              className="object-cover"
              priority
            />
          </div>
          <div>
            {category && (
              <p className="text-sm font-medium uppercase tracking-wider text-bark/80">
                {category.name}
              </p>
            )}
            <h1 className="mt-2 font-display text-fluid-2xl font-semibold tracking-tight text-espresso">
              {product.name}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-roast/90">
              {product.intro ?? ""}
            </p>
            <div className="mt-6 flex items-baseline gap-2">
              <span className="font-display text-2xl font-semibold text-bark">
                ¥{product.price}
              </span>
              <span className="text-roast/70">{product.spec}</span>
            </div>
            <dl className="mt-8 space-y-4 border-t border-sand/60 pt-8">
              <div>
                <dt className="text-sm font-medium text-roast/70">产地</dt>
                <dd className="mt-1 text-espresso">{product.origin}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-roast/70">风味</dt>
                <dd className="mt-2 flex flex-wrap gap-2">
                  {product.flavor.map((f) => (
                    <span
                      key={f}
                      className="rounded-full bg-sand/60 px-3 py-1 text-sm text-espresso"
                    >
                      {f}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </article>

      {sameCategory.length > 0 && (
        <section className="mx-auto mt-20 max-w-6xl px-4">
          <h2 className="font-display text-xl font-semibold text-espresso">
            同品类推荐
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sameCategory.slice(0, 3).map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* 关于我们与订购 #about-us */}
      <AboutUs />
    </div>
  );
}
