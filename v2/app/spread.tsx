"use client";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
const links = [
  ["coffee", "咖啡豆单"],
  ["roast-lab", "烘焙实验室"],
  ["os", "Coffee OS"],
  ["journal", "工作室日志"],
  ["trace", "批次溯源"],
  ["compare", "风味对比"],
  ["wholesale", "商业合作"],
];
export function Header({
  page,
  labels,
}: {
  page: string;
  labels?: Record<string, string>;
}) {
  const menu = useRef<HTMLDialogElement>(null);
  const link = ([url, label]: string[]) => (
    <a
      key={url}
      aria-current={page === url ? "page" : undefined}
      href={"/" + url + "/"}
    >
      {labels?.[url] || label}
    </a>
  );
  return (
    <header className="mast">
      <Link prefetch={false} className="brand" href="/">
        <img
          width="1024"
          height="546"
          src="/mark.webp"
          alt="Three Brothers Coffee Roasters"
        />
        <span>
          三兄弟咖啡<small>THREE BROTHERS COFFEE</small>
        </span>
      </Link>
      <nav>{links.slice(0, 4).map(link)}</nav>
      <aside>
        <Link prefetch={false} className="shortlink" href="/coffee/">
          豆单
        </Link>
        <Link prefetch={false} href="/wholesale/">
          {labels?.wholesale || (
            <>
              <span className="longlink">商业</span>合作
            </>
          )}{" "}
          ↗
        </Link>
        <button aria-label="打开导航" onClick={() => menu.current?.showModal()}>
          <i />
          <i />
        </button>
      </aside>
      <dialog
        onClick={(e) => {
          if ((e.target as Element).closest("a")) menu.current?.close();
        }}
        className="navlist"
        ref={menu}
      >
        <button onClick={() => menu.current?.close()}>关闭　×</button>
        <Link prefetch={false} href="/">
          {labels?.home || "品牌首页"}
        </Link>
        {links.map(link)}
      </dialog>
    </header>
  );
}
const images = [
  ["hero-green", "包装设计示意", "THE COLLECTION"],
  ["hero", "杯测过程示意", "CUPPING"],
  ["roastery", "空间概念图", "THE STUDIO"],
];
export function Cover({
  title,
  description,
  heroImage,
  flavor,
}: {
  title?: string;
  description?: string;
  heroImage?: string;
  flavor?: string;
}) {
  const [n, set] = useState(0);
  const [file, caption, en] = images[n];
  const el = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = el.current;
    if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    function update() {
      frame = 0;
      node?.style.setProperty(
        "--z",
        String(1 + Math.min(1, scrollY / innerHeight) * 0.07),
      );
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  return (
    <section ref={el} className="spread3">
      <div className="intro">
        <small>THREE BROTHERS　 /　 COFFEE ROASTERS</small>
        <h1>
          {title || (
            <>
              三兄弟咖啡
              <br />
              烘焙工作室
            </>
          )}
        </h1>
        <em>One bean, one journey.</em>
        <p>
          {description ||
            "选一支豆，沿着产地、烘焙与杯测的线索，读懂杯中的风味。"}
        </p>
        <div>
          <Link prefetch={false} className="primary" href="/coffee/">
            探索豆单　↗
          </Link>
          <a href="#origin">{flavor || "从产地开始"}　↓</a>
        </div>
      </div>
      <figure>
        <picture key={file}>
          {n === 0 && !heroImage && (
            <source
              media="(min-width:761px) and (max-width:1600px)"
              srcSet="/hero-green-1080.webp"
            />
          )}
          {n === 0 && !heroImage && (
            <source
              media="(max-width: 760px)"
              srcSet="/hero-green-mobile.webp"
            />
          )}
          <img
            width="1536"
            height="1024"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            src={n === 0 && heroImage ? heroImage : "/" + file + ".webp"}
            alt={caption}
          />
        </picture>
        <figcaption>
          <small aria-live="polite">
            0{n + 1}　/　03　 ·　{en}　{caption}
          </small>
          <div>
            <button aria-label="上一幅" onClick={() => set((n + 2) % 3)}>
              ←
            </button>
            <button aria-label="下一幅" onClick={() => set((n + 1) % 3)}>
              →
            </button>
          </div>
        </figcaption>
      </figure>
    </section>
  );
}
