"use client";
import { useState, useRef, useEffect } from "react";
import OS from "./demo";
import { Sensory } from "./sensory";
import { usePublished } from "./live";
import dynamic from "next/dynamic";
import { Header, Cover } from "./spread";
import type { Bean } from "./catalog";
const Photos = dynamic(() => import("./photos"));
const Lab = dynamic(() => import("./lab"));
const num = (n: number) => String(n).padStart(2, "0");
import { Info, Product, Compare } from "./product";
function Collection({ beans, edition }: { beans: Bean[]; edition: string }) {
  const [kind, K] = useState(""),
    [flavor, F] = useState(""),
    [roast, R] = useState(""),
    [brew, B] = useState(""),
    [place, O] = useState(""),
    [method, M] = useState(""),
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
      (!place || place === b.origin) &&
      (!method || method === (b.process || "待确认")) &&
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
        {filter(
          "全部产区",
          beans.map((b) => b.origin),
          place,
          O,
        )}
        {filter(
          "处理法",
          beans.map((b) => b.process || "待确认"),
          method,
          M,
        )}
        <button
          id="reset-beans"
          onClick={() => {
            O("");
            M("");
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
      <div
        className="products"
        key={[kind, flavor, roast, brew, place, method].join("|")}
      >
        {show.map((b) => (
          <article key={b.id} id={b.id}>
            <a className="open" href={"/product/" + b.id + "/"}>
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
            </a>
            <div className="itemButtons">
              <button onClick={(e) => open(e.currentTarget, b)}>看三图</button>
              <button
                className="compare"
                aria-pressed={pair.includes(b)}
                disabled={pair.length === 2 && !pair.includes(b)}
                onClick={() =>
                  P(
                    pair.includes(b)
                      ? pair.filter((x) => x !== b)
                      : [...pair, b],
                  )
                }
              >
                {pair.includes(b) ? "− 移除" : "+ 对比"}
              </button>
            </div>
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
          style={{ marginRight: 16 }}
          href={
            selected
              ? "/product/" + selected.id + "/"
              : "/compare/?a=" + pair[0]?.id + "&b=" + pair[1]?.id
          }
        >
          {selected ? "独立详情" : "完整对比"} ↗
        </a>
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
export default function Journey({
  edition: e,
  beans: initial,
}: {
  edition: string;
  beans: Bean[];
}) {
  const beans = usePublished(initial, e === "studio");
  return (
    <main className="studio c">
      <Header page={e} />
      <div id="top" />
      <Cover />
      <Origin beans={beans} />
      <Lab />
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
      <Collection beans={beans} edition={e} />
      <OS beans={beans} />
      <footer id="partner" className="part">
        <div>
          <small>07　/　PARTNERSHIP</small>
          <h2>一起做一支咖啡。</h2>
          <p>商用供豆　 /　定制烘焙　 /　样品申请　 /　系统合作</p>
          <p>微信联系工作室，请附豆款、冲煮方式和所需规格。</p>
          <a href="#top">ONE BEAN, ONE JOURNEY　↑</a>
        </div>
        <img loading="lazy" src="/wechat-qr.jpg" alt="工作室微信二维码" />
      </footer>
    </main>
  );
}
