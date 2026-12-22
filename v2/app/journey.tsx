"use client";
import { Mast } from "./craft";
import { OperatingStory, Plans } from "./product-story";
import Link from "next/link";
import { RoastLine } from "./roast-line";
import { useState, useRef, useEffect } from "react";
const OS = dynamic(() => import("./demo"));
import { Sensory } from "./sensory";
import { usePublished, detail, type Section } from "./live";
import dynamic from "next/dynamic";
import { Header, Cover } from "./spread";
import type { Bean } from "./catalog";
const Photos = dynamic(() => import("./photos"));
const Lab = dynamic(() => import("./lab"));
const num = (n: number) => String(n).padStart(2, "0");
import { Info, Product, Compare } from "./product";
function Collection({ beans, edition }: { beans: Bean[]; edition: string }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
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
    if (dialog.current?.open) dialog.current.close();
    P((prev) => prev.flatMap((v) => beans.filter((x) => x.id === v.id)));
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
        disabled={!ready}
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
          disabled={!ready}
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
            <a className="open" href={detail(b.id)}>
              <img
                width={310}
                height={310}
                loading="lazy"
                fetchPriority="low"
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
              <button
                disabled={!ready}
                onClick={(e) => open(e.currentTarget, b)}
              >
                看三图
              </button>
              <button
                className="compare"
                aria-pressed={pair.includes(b)}
                disabled={!ready || (pair.length === 2 && !pair.includes(b))}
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
              ? detail(selected.id)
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
  const [id, set] = useState((beans[1] || beans[0]).id);
  const b = beans.find((x) => x.id === id) ?? beans[0];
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
        <img
          loading="lazy"
          fetchPriority="low"
          key={b.id}
          src={b.images[1]}
          alt={b.name}
        />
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
function Trace({ beans, data }: { beans: Bean[]; data?: Section }) {
  const [id, set] = useState("TB-01-P01"),
    [key, go] = useState("");
  const index = [1, 2, 5].find((n) => key === "TB-0" + n + "-P01");
  return (
    <section className="part editorial">
      <small>模拟追溯</small>
      <h2>{data?.title || "从一袋豆，回看一炉。"}</h2>
      <SectionBody data={data} />
      <RoastLine
        current={index ? 3 : 0}
        total={4}
        label={index ? "领料 · 烘焙 · 杯测 · 包装" : "从领料到包装"}
      />
      <p>仅展示模拟档案，不查询真实订单。示例 TB-01-P01</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(id.trim().toUpperCase());
        }}
      >
        <input
          required
          aria-label="模拟包装编号"
          value={id}
          onChange={(e) => {
            go("");
            set(e.target.value);
          }}
        />
        <button className="primary">查看档案 →</button>
      </form>
      <div aria-live="polite">
        {index ? (
          <>
            <h3>
              {beans[index].name} · {beans[index].origin}
            </h3>
            {[
              "领料　G-0" + index + "　700 g",
              "烘焙　TB-0" + index + "　出豆 600 g",
              "杯测　QC-0" + index + "　已放行",
              "包装　" + key,
            ].map((t) => (
              <p className="entry" key={t}>
                {t}
              </p>
            ))}
          </>
        ) : key ? (
          <p>未找到模拟编号，请检查输入。</p>
        ) : null}
      </div>
      <Link prefetch={false} href="/os/">
        亲手走一遍生产流程 ↗
      </Link>
    </section>
  );
}
function SectionBody({ data }: { data?: Section }) {
  return (
    <>
      {data?.description && <p>{data.description}</p>}
      {data?.image && (
        <img
          loading="lazy"
          referrerPolicy="no-referrer"
          alt="栏目配图"
          src={data.image}
        />
      )}
      {data?.entries?.map((item, k) => (
        <article className="entry" key={k}>
          <small>{num(k + 1)}</small>
          <div>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </div>
        </article>
      ))}
    </>
  );
}
function Notes({ trade, data }: { trade: boolean; data?: Section }) {
  const rows = trade
    ? [
        [
          "门店日常供豆",
          "告诉我们常用的咖啡机、磨豆机和菜单结构。意式浓缩、奶咖与手冲可以分别选样，先比较再确定供豆方向。",
        ],
        [
          "样品申请",
          "从豆单记下感兴趣的两款豆，附上收货城市和试样时间。样品规格、费用与寄送日期由工作室确认。",
        ],
        [
          "定制拼配与长期合作",
          "带上希望保留的风味、牛奶比例与预计月用量。双方确认样品后，再约定烘焙节奏、包装和交付计划。",
        ],
      ]
    : [
        [
          "为什么要等咖啡凉一点？",
          "把同一杯手冲分三次喝。热时先记香气，温时再比较入口的酸甜，放凉后留意吞咽后的余味。把三个词分开写，比给一杯咖啡打一个总分更容易复现。",
        ],
        [
          "听见第一声脆响",
          "豆子受热，内部压力上升，逐渐传来细微的爆裂声。打开实验室，把时间轴拉到一爆前后，观察豆温仍在上升时，升温速率怎样变化。",
        ],
        [
          "两支豆，怎样比较？",
          "把两支豆磨到相近粗细，使用相同的水、粉量和冲煮器具。先盖住名字，轮流小口品尝。第二轮交换顺序，看看第一次写下的感受是否还在。",
        ],
      ];
  return (
    <section className="part editorial">
      <small>{trade ? "WHOLESALE" : "JOURNAL"}</small>
      <h2>{data?.title || (trade ? "为店里选豆" : "工作室日志")}</h2>
      <SectionBody data={data} />
      {!data?.image && (
        <>
          <img
            src={trade ? "/roastery.webp" : "/cupping.webp"}
            alt="概念配图"
          />
          <small>概念配图 · 非工作室实拍</small>
        </>
      )}
      {!data?.entries?.length &&
        rows.map(([title, text], i) => (
          <article className="entry" key={title}>
            <small>0{i + 1}</small>
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
              <a
                href={
                  (trade
                    ? ["/coffee/", "#partner", "#partner"]
                    : ["/coffee/", "/roast-lab/", "/compare/"])[i]
                }
              >
                {
                  (trade
                    ? ["浏览豆单", "申请样品", "联系工作室"]
                    : ["浏览豆单", "烘焙实验室", "双豆对比"])[i]
                }{" "}
                ↗
              </a>
            </div>
          </article>
        ))}
    </section>
  );
}
function DeferredOS({
  beans,
  site,
}: {
  beans: Bean[];
  site: { title?: string; description?: string };
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, load] = useState(false);
  useEffect(() => {
    if (!window.IntersectionObserver || location.hash === "#os") {
      load(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          load(true);
          obs.disconnect();
        }
      },
      { rootMargin: "1100px" },
    );
    obs.observe(ref.current!);
    return () => obs.disconnect();
  }, []);
  return ready ? (
    <OS beans={beans} {...site} />
  ) : (
    <div ref={ref} id="os" style={{ minHeight: 860 }} />
  );
}
export default function Journey({
  edition: e,
  beans: initial,
  productId,
}: {
  edition: string;
  beans: Bean[];
  productId?: string;
}) {
  const home = ["studio", "a", "b", "c"].includes(e);
  const {
    rows: beans,
    site,
    loaded,
    offline,
  } = usePublished(initial, !["a", "b", "c"].includes(e));
  const c = site.contact;
  const [slug, selectSlug] = useState("");
  useEffect(() => {
    if (e === "bean")
      selectSlug(new URLSearchParams(location.search).get("id") || "");
  }, [e]);
  const product = beans.find((b) => b.id === (productId ?? slug));
  useEffect(() => {
    if (e === "bean" && product)
      document.title = product.name + " · 三兄弟咖啡";
  }, [product, e]);
  const singles = beans.filter((b) => b.kind === "单品");
  const waiting = (
    <section className="part" role="status">
      正在读取已发布豆单…
    </section>
  );
  const unavailable = (
    <section className="part">
      <p>当前暂无可展示的豆款。</p>
      <Link prefetch={false} href="/coffee/">
        返回豆单
      </Link>
    </section>
  );
  const simulation = initial;
  const nav = site.nav;

  return (
    <main className={e === "os" ? "studio c osProduct" : "studio c"}>
      {e === "os" ? (
        <div className="craft osHead">
          <Mast labels={nav} />
        </div>
      ) : (
        <Header page={e} labels={nav} />
      )}
      {offline && (
        <p role="status">
          暂时无法同步最新豆单，以下为档案资料，请联系工作室确认。
        </p>
      )}
      <div id="top" />
      {home && (
        <>
          <Cover flavor={nav?.flavor} {...site.home} />
          {singles.length > 0 && <Origin beans={singles} />}
        </>
      )}
      {(home || e === "roast-lab") && (
        <>
          <Lab title={site.lab?.title} />
          {site.lab && (
            <section className="part editorial">
              <SectionBody data={site.lab} />
            </section>
          )}
          <section className="part quality">
            <img
              width={1536}
              height={1024}
              src="/cupping.webp"
              srcSet="/cupping-768.webp 768w, /cupping.webp 1536w"
              sizes="(max-width:760px) 90vw, 44vw"
              loading="lazy"
              fetchPriority="low"
              alt="杯测示意"
            />
            <div>
              <small>04　/　QUALITY　·　杯测示意</small>
              <h2>回到杯里。</h2>
              <p>
                同一批豆，分杯研磨、注水、破渣。趁热闻香，降温后再辨认甜感和余韵。
              </p>
              <p>
                杯测记录与烘焙批次一一对应。复核通过再放行，包装上的批次信息串起从生豆到冲煮的记录。
              </p>
              <Link prefetch={false} href="/journal/">
                阅读工作室日志 ↗
              </Link>
            </div>
          </section>
        </>
      )}
      {(home || e === "coffee") &&
        (loaded ? <Collection beans={beans} edition={e} /> : waiting)}
      {(e === "bean" || e === "product") &&
        (!loaded ? (
          waiting
        ) : product ? (
          <Product key={product.id} bean={product} beans={beans} />
        ) : (
          unavailable
        ))}
      {e === "compare" &&
        (!loaded ? (
          waiting
        ) : beans.length >= 2 ? (
          <Compare key={beans.map((b) => b.id).join("-")} beans={beans} />
        ) : (
          <section className="part">需要两款在架咖啡豆才能对比。</section>
        ))}
      {e === "trace" && <Trace data={site.trace} beans={simulation} />}
      {(e === "wholesale" || e === "journal") && (
        <Notes data={site[e]} trade={e === "wholesale"} />
      )}
      {home ? (
        <DeferredOS beans={simulation} site={site.os} />
      ) : (
        e === "os" && (
          <>
            <OperatingStory />
            <OS beans={simulation} {...site.os} />
            <Plans />
          </>
        )
      )}
      {(home || e === "os") && site.os?.trialEnabled && (
        <div className="part">
          <a href="#partner">{nav?.trial || "咨询 Coffee OS 入驻"} ↗</a>
        </div>
      )}
      <footer id="partner" className="part">
        <div>
          {e !== "os" && <small>07　/　PARTNERSHIP</small>}
          <h2>{nav?.contact || "一起做一支咖啡。"}</h2>
          <p>商用供豆　 /　定制烘焙　 /　样品申请　 /　系统合作</p>
          <p>
            {c?.description || "微信联系工作室，请附豆款、冲煮方式和所需规格。"}
          </p>
          <div className="directory">
            {c?.email && <a href={"mailto:" + c.email}>{c.email}</a>}
            <Link prefetch={false} href="/wholesale/">
              商业合作 ↗
            </Link>
            <Link prefetch={false} href="/trace/">
              模拟溯源 ↗
            </Link>
            <Link prefetch={false} href="/">
              首页
            </Link>
            <a href="#top">回到顶部 ↑</a>
          </div>
        </div>
        <div className="codes">
          {[
            ["微信", "wechat", c?.wechatUrl],
            ["小红书", "xiaohongshu", c?.xiaohongshuUrl],
          ].map(([name, img, url]) => (
            <a key={img} href={url || "/" + img + "-qr.jpg"}>
              <img
                loading="lazy"
                fetchPriority="low"
                src={"/" + img + "-qr.jpg"}
                alt={name + "二维码"}
              />
              {name} ↗
            </a>
          ))}
        </div>
      </footer>
    </main>
  );
}
