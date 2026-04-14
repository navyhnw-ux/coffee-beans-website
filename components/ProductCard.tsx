import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/data";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-sand/40 transition-all duration-300 hover:shadow-lg hover:ring-bark/30"
    >
      <div className="aspect-square overflow-hidden bg-sand/20">
        <Image
          src={product.image}
          alt={product.name}
          width={800}
          height={800}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-5">
        <p className="font-display text-lg font-semibold text-espresso transition group-hover:text-bark">
          {product.name}
        </p>
        <p className="mt-1 line-clamp-2 text-sm text-roast/80">{product.intro ?? ""}</p>
        {product.flavor.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {product.flavor.slice(0, 3).map((f) => (
              <span
                key={f}
                className="rounded-full bg-sand/50 px-2.5 py-0.5 text-xs text-roast/80"
              >
                {f}
              </span>
            ))}
          </div>
        )}
        <p className="mt-3 font-display text-base font-medium text-bark">
          ¥{product.price}
          <span className="ml-1 text-sm font-body font-normal text-roast/70">
            / {product.spec}
          </span>
        </p>
      </div>
    </Link>
  );
}
