"use client";
import { useState, useRef, useEffect } from "react";
import OS from "./demo";
import { Sensory } from "./sensory";
import { usePublished } from "./live";
import useEmblaCarousel from "embla-carousel-react";
import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import type { Bean } from "./catalog";
const num = (n: number) => String(n).padStart(2, "0");
const titles = ["生豆", "脱水", "转黄", "一爆", "发展", "出豆"];
const temps = [22, 102, 148, 192, 203, 210];
function Lab({ opening = false }: { opening?: boolean }) {
  const [seconds, set] = useState(396);
  const t = (seconds * 100) / 660;
  const stamp = num(Math.floor(seconds / 60)) + ":" + num(seconds % 60);
  const i = Math.min(4, Math.floor(t / 20)),
    stage = Math.round(t / 20),
    temp = Math.round(
      temps[i] + ((temps[i + 1] - temps[i]) * (t - i * 20)) / 20,
    );
  const path = temps
    .map((v, k) => (k ? "L" : "M") + k * 100 + " " + (225 - v))
    .join(" ");
  return (
    <section id="roast" className={"lab " + (opening ? "labHero" : "")}>
      <div className="sample">
        {titles.map(
          (n, k) =>
            Math.abs(t / 20 - k) < 1 && (
              <img
                key={n}
                width={512}
                height={512}
                src={"/stage-" + k + ".webp"}
                style={{ opacity: Math.max(0, 1 - Math.abs(t / 20 - k)) }}
                alt={stage === k ? n : ""}
                loading={opening ? "eager" : "lazy"}
              />
            ),
        )}
      </div>
      <div className="labTitle">
        <small>03　/　ROASTING　 ·　模拟曲线 · 非 HB P1 实测</small>
        {opening ? (
          <h1>
            The Roast
            <br />
            <i>Lab.</i>
          </h1>
        ) : (
          <h2>火候与时间</h2>
        )}
        <p>拖动时间轴，观察豆色与温度的变化。</p>
      </div>
      <div className="dial">
        <small>PHASE　{num(stage + 1)} / 06</small>
        <strong>{titles[stage]}</strong>
        <span>{temp}°C</span>
      </div>
      <div className="chart">
        <svg
          viewBox="0 0 500 220"
          preserveAspectRatio="none"
          aria-label="示意豆温曲线"
        >
          <path d={path} stroke="#ffffff55" />
          <path
            d={path}
            stroke="currentColor"
            style={{ clipPath: "inset(0 " + (100 - t) + "% 0 0)" }}
          />
          <circle cx={t * 5} cy={225 - temp} r="5" fill="currentColor" />
        </svg>
        <input
          type="range"
          aria-label="模拟烘焙时间"
          min={0}
          max={660}
          step={1}
          aria-valuetext={stamp + "，" + titles[stage] + "，" + temp + "摄氏度"}
          value={seconds}
          onChange={(e) => set(+e.target.value)}
        />
        <div className="spread">
          <small>00:00</small>
          <b>{stamp}</b>
          <small>11:00</small>
        </div>
      </div>
    </section>
  );
}
function Info({ bean: b }: { bean: Bean }) {
  return (
    <div className="facts">
      <h3>{b.name}</h3>
      <p>{b.origin}</p>
      <p>历史风味　{b.notes.join("、") || "待确认"}</p>
      <p>烘焙　{b.roast || "待确认"}</p>
      <p>冲煮　{b.brew || "待确认"}</p>
      <p>
        适合谁　
        {b.brew
          ? b.brew + "爱好者"
          : b.notes.length
            ? "偏爱" + b.notes.slice(0, 2).join("、") + "风味的人（历史档案）"
            : "暂无依据"}
      </p>
      <p>规格与售价　请咨询工作室</p>
    </div>
  );
}
function Photos({ bean }: { bean: Bean }) {
  const reduce = useReducedMotion();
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
function Collection({ beans, edition }: { beans: Bean[]; edition: string }) {
  const [kind, K] = useState(""),
    [flavor, F] = useState(""),
    [roast, R] = useState(""),
    [brew, B] = useState(""),
    [pair, P] = useState<Bean[]>([]),
    [selected, S] = useState<Bean | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  function open(button: HTMLButtonElement, bean: Bean | null) {
    trigger.current = button;
    S(bean);
    dialog.current?.showModal();
    dialog.current?.querySelector("button")?.focus();
  }
  useEffect(() => {
    P((prev) => prev.map((v) => beans.find((x) => x.id === v.id) ?? v));
    S((prev) => beans.find((v) => v.id === prev?.id) ?? null);
  }, [beans]);
  const show = beans.filter(
    (b) =>
      (!kind || kind === b.kind) &&
      (!flavor || b.notes.includes(flavor)) &&
      (!roast || b.roast === roast) &&
      (!brew || b.brew === brew),
  );
  function filter(
    title: string,
    options: string[],
    value: string,
    set: (s: string) => void,
  ) {
    return (
      <select
        aria-label={title}
        value={value}
        onChange={(e) => set(e.target.value)}
      >
        <option value="">{title}</option>
        {[...new Set(options.filter(Boolean))].map((n) => (
          <option key={n}>{n}</option>
        ))}
      </select>
    );
  }
  return (
    <section className="part list" id="beans">
      <small>05　/　THE COLLECTION</small>
      <h2>
        咖啡豆单 <sup>{num(show.length)}</sup>
      </h2>
      <p>风味取自历史档案。图片为示意，当前批次与供应请向工作室确认。</p>
      <div className="filters">
        {filter("全部豆类", ["单品", "拼配"], kind, K)}
        {filter(
          "历史风味",
          beans.flatMap((b) => b.notes),
          flavor,
          F,
        )}
        {filter(
          "烘焙度",
          beans.map((b) => b.roast),
          roast,
          R,
        )}
        {filter(
          "冲煮方式",
          beans.map((b) => b.brew),
          brew,
          B,
        )}
        <button
          id="reset-beans"
          onClick={() => {
            K("");
            F("");
            R("");
            B("");
          }}
        >
          重置
        </button>
      </div>
      {pair.length > 0 && (
        <div className="pair">
          <span>{pair.map((b) => b.name).join(" / ")}</span>
          <button
            disabled={pair.length !== 2}
            onClick={(e) => open(e.currentTarget, null)}
          >
            {pair.length === 2 ? "并排对比 ↗" : "再选一款"}
          </button>
          <button onClick={() => P([])}>清空</button>
        </div>
      )}
      {!show.length && <p>没有符合条件的档案，请调整筛选。</p>}
      <div className="products" key={[kind, flavor, roast, brew].join("|")}>
        {show.map((b) => (
          <article key={b.id} id={b.id}>
            <button className="open" onClick={(e) => open(e.currentTarget, b)}>
              <img
                width={310}
                height={310}
                loading="lazy"
                src={b.images[edition === "b" ? 1 : edition === "a" ? 2 : 0]}
                alt=""
              />
              <span>
                <small>
                  {num(beans.indexOf(b) + 1)}　/　{b.kind}
                </small>
                <strong>{b.name} ↗</strong>
                <p>{b.notes.join(" · ") || b.origin}</p>
              </span>
            </button>
            <button
              className="compare"
              aria-pressed={pair.includes(b)}
              disabled={pair.length === 2 && !pair.includes(b)}
              onClick={() =>
                P(pair.includes(b) ? pair.filter((x) => x !== b) : [...pair, b])
              }
            >
              {pair.includes(b) ? "− 移除" : "+ 对比"}
            </button>
          </article>
        ))}
      </div>
      <dialog
        aria-label={selected ? selected.name : "双豆对比"}
        ref={dialog}
        onClose={() => {
          if (document.activeElement === document.body)
            trigger.current?.focus({ preventScroll: true });
        }}
      >
        <button className="close" onClick={() => dialog.current?.close()}>
          关闭 ×
        </button>
        <div className="duo">
          {selected ? (
            <>
              <Photos key={selected.id} bean={selected} />
              <Info bean={selected} />
            </>
          ) : (
            pair.map((b) => (
              <div key={b.id}>
                <img src={b.images[0]} alt={b.name} />
                <Info bean={b} />
              </div>
            ))
          )}
        </div>
        {!selected && pair.length === 2 && <Sensory pair={pair} />}
        <a
          className="cta"
          href="#partner"
          onClick={() => dialog.current?.close()}
        >
          咨询规格与购买　↗
        </a>
      </dialog>
    </section>
  );
}
function Origin({ beans }: { beans: Bean[] }) {
  const [id, set] = useState(beans[1].id);
  const b = beans.find((x) => x.id === id) ?? beans[1];
  return (
    <section className="part origins" id="origin">
      <small>02　/　ORIGIN</small>
      <h2>风味从哪里来？</h2>
      <div className="places">
        {beans
          .filter((v) => v.kind === "单品")
          .map((v) => (
            <button key={v.id} aria-pressed={v === b} onClick={() => set(v.id)}>
              {v.name}
            </button>
          ))}
      </div>
      <div className="originPair">
        <img loading="lazy" key={b.id} src={b.images[1]} alt={b.name} />
        <div>
          <small>{b.id.toUpperCase()}</small>
          <h3>{b.origin}</h3>
          <p>历史风味　{b.notes.join("、") || "待确认"}</p>
          <p>处理法与海拔　待批次资料确认</p>
          <a
            href={"#" + b.id}
            onClick={() => document.getElementById("reset-beans")?.click()}
          >
            查看这支豆　↗
          </a>
        </div>
      </div>
    </section>
  );
}
function Opening({ edition, cover }: { edition: string; cover?: string }) {
  const a = edition === "a" || edition === "studio";
  const [shot, set] = useState(0);
  const [reveal, ready] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = () => ready(true);
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);
  return (
    <div className="track">
      <section className="opening">
        <div className="film">
          <img
            fetchPriority="high"
            className="first"
            width={1500}
            height={819}
            src={
              a
                ? cover || "/hero.webp"
                : ["/hero-green.webp", "/beans-macro.webp", "/cupping.webp"][
                    shot
                  ]
            }
            alt={a ? "杯测工作台" : "咖啡系列概念摄影"}
          />
          <img
            className="second"
            fetchPriority="low"
            width={1672}
            height={941}
            src={reveal ? "/roastery.webp" : undefined}
            aria-hidden={!reveal}
            alt={reveal ? "烘焙空间概念图" : ""}
          />
        </div>
        <div className="headline">
          <small>
            {a ? "01　 /　 THE STUDIO" : "01　 /　 THREE BROTHERS COFFEE"}
          </small>
          {a ? (
            <h1>
              One bean,
              <br />
              <i>one journey.</i>
            </h1>
          ) : (
            <h1>
              The
              <br />
              Collection<span>.</span>
            </h1>
          )}
          <p>
            {a ? "一颗豆的旅程，从一张杯测桌开始。" : "十款单品，六款拼配。"}
          </p>
          <a href={a ? "#origin" : "#beans"}>
            {a ? "走进工作室　↓" : "浏览全部豆款　↗"}
          </a>
        </div>
        {a ? (
          <small className="caption">01　/　07　　 CUPPING TABLE</small>
        ) : (
          <div className="shots">
            {["包装", "熟豆", "杯测"].map((v, i) => (
              <button key={v} aria-pressed={i === shot} onClick={() => set(i)}>
                {num(i + 1)}　{v}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
export default function Journey({
  edition: e,
  beans: initial,
  cover,
}: {
  edition: string;
  cover?: string;
  beans: Bean[];
}) {
  const beans = usePublished(initial, e === "studio");
  const reduced = useReducedMotion();
  useEffect(() => {
    if (
      reduced ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    let disposed = false,
      stop = () => {};
    async function setup() {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        if (e === "b")
          gsap.to(".sample", {
            scale: 1.16,
            yPercent: 9,
            scrollTrigger: {
              trigger: ".labHero",
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });

        if (e !== "b")
          gsap
            .timeline({
              scrollTrigger: {
                trigger: ".track",
                start: "top 76px",
                end: "bottom bottom",
                scrub: true,
              },
            })
            .to(".first", { scale: 1.12 }, 0)
            .to(".second", { opacity: 1 }, 0)
            .to(
              ".headline",
              { y: e !== "c" ? -36 : 0, opacity: e === "a" ? 0.28 : 1 },
              0,
            );
        gsap.utils.toArray<HTMLElement>(".part h2").forEach((el) =>
          gsap.from(el, {
            y: 36,
            scrollTrigger: {
              trigger: el,
              start: "top 98%",
              end: "top 65%",
              scrub: true,
            },
          }),
        );
      });
      stop = () => ctx.revert();
    }
    setup().catch(() => {});
    return () => {
      disposed = true;
      stop();
    };
  }, [e, reduced]);
  const collection = <Collection beans={beans} edition={e} />;
  return (
    <LazyMotion features={domAnimation}>
      <main className={e === "studio" ? "studio c" : e}>
        <header>
          <a className="brand" href="#top">
            <img
              width={1024}
              height={546}
              fetchPriority="low"
              src="/logo.png"
              alt="Three Brothers Coffee Roasters"
            />
            三兄弟咖啡
          </a>
          <nav>
            <a href="#origin">产地</a>
            <a href="#roast">烘焙</a>
            <a href="#os">Coffee OS</a>
          </nav>
          <aside>
            <a href="#beans">探索豆单</a>
            <a href="#partner">商业合作 ↗</a>
          </aside>
        </header>
        <div id="top" />
        {e === "b" ? <Lab opening /> : <Opening edition={e} cover={cover} />}
        {e === "c" && collection}
        <Origin beans={beans} />
        {e !== "b" && <Lab />}
        <section className="part quality">
          <img
            width={1536}
            height={1024}
            src="/cupping.webp"
            loading="lazy"
            alt="杯测示意"
          />
          <div>
            <small>04　/　QUALITY</small>
            <h2>回到杯里。</h2>
            <p>
              同一批豆，分杯研磨、注水、破渣。趁热闻香，降温后再辨认甜感和余韵。
            </p>
            <p>
              杯测记录与烘焙批次一一对应。复核通过再放行，包装上的批次信息串起从生豆到冲煮的记录。
            </p>
          </div>
        </section>
        {e !== "c" && collection}
        <OS />
        <footer id="partner" className="part">
          <div>
            <small>07　/　PARTNERSHIP</small>
            <h2>一起做一支咖啡。</h2>
            <p>商用供豆　 /　定制烘焙　 /　样品申请　 /　系统合作</p>
            <p>微信联系工作室，请附豆款、冲煮方式和所需规格。</p>
            <m.a whileHover={{ x: 5 }} href="#top">
              ONE BEAN, ONE JOURNEY　↑
            </m.a>
          </div>
          <img loading="lazy" src="/wechat-qr.jpg" alt="工作室微信二维码" />
        </footer>
      </main>
    </LazyMotion>
  );
}
