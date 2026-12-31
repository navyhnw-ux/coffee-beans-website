"use client";
import { useEffect, useState } from "react";
import type { Bean } from "./catalog";
import useEmblaCarousel from "embla-carousel-react";
export default function Photos({ bean }: { bean: Bean }) {
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [ref, api] = useEmblaCarousel({
    loop: true,
    duration: reduce ? 0 : 25,
  });
  const [index, set] = useState(0);
  useEffect(() => {
    if (!api) return;
    const sync = () => set(api.selectedScrollSnap());
    api.on("select", sync);
    return () => {
      api.off("select", sync);
    };
  }, [api]);
  return (
    <div>
      <div
        ref={ref}
        className="overflow-hidden"
        role="region"
        tabIndex={0}
        aria-label="商品图片，左右方向键切换"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            if (e.key === "ArrowLeft") api?.scrollPrev();
            else api?.scrollNext();
          }
        }}
      >
        <div className="flex touch-pan-y">
          {bean.images.map((src, i) => (
            <img
              width={310}
              height={310}
              aria-hidden={index !== i}
              className="w-full shrink-0"
              key={src}
              src={src}
              alt={bean.name + ["包装", "熟豆", "杯测"][i]}
            />
          ))}
        </div>
      </div>
      {["包装", "熟豆", "杯测"].map((s, i) => (
        <button
          key={s}
          className="tab"
          aria-pressed={index === i}
          onClick={() => api?.scrollTo(i)}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
