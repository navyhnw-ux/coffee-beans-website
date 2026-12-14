import Link from "next/link";
import { getCategories, getProducts } from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";
import { AboutUs } from "@/components/AboutUs";

// Legacy shop data is read only when this route is requested.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);
  const featured = products.slice(0, 4);

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section
        className="relative flex min-h-[78vh] flex-col items-center justify-center overflow-hidden border-b border-sand/50 px-4 py-20"
        style={{
          backgroundImage: `url(/images/hero-bg.PNG)`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div
          className="absolute inset-0"
          style={{ backgroundColor: "rgba(0,0,0,0.55)" }}
          aria-hidden
        />
        <div className="relative z-10 mx-auto max-w-2xl text-center">
          <h1 className="font-display text-fluid-2xl font-semibold tracking-tight text-white sm:text-4xl">
            Three Brothers Coffee / Specialty Coffee
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-white/95">
            白天保持严谨克制，夜晚回归慢火烘焙。三个人的咖啡工作室，以绝对的专注为你呈现每一杯风味。
          </p>
          <Link
            href="/products"
            className="mt-10 inline-block rounded-full bg-white px-8 py-3.5 font-medium text-espresso transition hover:bg-cream"
          >
            浏览豆单
          </Link>
        </div>
      </section>

      {/* 品类入口 */}
      <section className="border-b border-sand/50 px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-display text-fluid-xl font-semibold text-espresso text-center">
            按烘焙度选择
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {categories.map((cat, i) => {
              const count = products.filter((p) => p.categoryId === cat.id).length;
              const slug = cat.id;
              return (
                <Link
                  key={cat.id}
                  href={`/products?category=${slug}`}
                  className="group relative overflow-hidden rounded-2xl border border-sand/50 bg-white p-6 shadow-sm transition hover:border-bark/30 hover:shadow-md"
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  <span className="text-2xl">
                    {slug === "light-roast" ? "🌿" : slug === "medium-roast" ? "🌰" : "☕"}
                  </span>
                  <h3 className="mt-2 font-display text-xl font-semibold text-espresso group-hover:text-bark">
                    {cat.name}
                  </h3>
                  <p className="mt-1 text-sm text-roast/70">{cat.nameEn}</p>
                  <p className="mt-2 text-sm text-roast/60">{count} 款</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 精选 4 款 */}
      <section className="px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-fluid-xl font-semibold text-espresso">
              精选推荐
            </h2>
            <Link
              href="/products"
              className="text-sm font-medium text-bark underline-offset-4 hover:underline"
            >
              查看全部 →
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product, i) => (
              <div
                key={product.slug}
                className="animate-slide-up opacity-0"
                style={{ animationDelay: `${0.1 * i}s` }}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 关于我们与订购 #about-us */}
      <AboutUs />
    </div>
  );
}
