"use client";
import { useState, useEffect, useRef, useMemo } from "react";
import type { Bean } from "./catalog";
import { usePublished } from "./live";
import "./craft.css";
import "./edition.css";
import { useRetail, useRetailSet, stockFor, stockText } from "./retail";
import { Cover, Plates } from "./plates";
import { families, matchesFamily, menuKind } from "./flavour";
import { RoastLine } from "./roast-line";

const chapters = [
  ["本季豆单", "/coffee/"],
  ["烘焙工艺", "/#process"],
  ["风味探索", "/#flavour"],
  ["Coffee OS", "/os/"],
  ["工作室", "/#studio"],
  ["笔记与工具", "/#journal"],
  ["商务合作", "/#partner"],
];
export function Arrow({ angle = 0 }: { angle?: number }) {
  return (
    <svg
      aria-hidden
      width="22"
      height="22"
      viewBox="0 0 24 24"
      style={{ transform: "rotate(" + angle + "deg)" }}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
    >
      <path d="M2 12h19m-7-7 7 7-7 7" />
    </svg>
  );
}
export function Mast({
  count,
  open,
  labels,
}: {
  count?: number;
  open?: () => void;
  labels?: Record<string, string>;
}) {
  const [show, toggle] = useState(false);
  return (
    <div
      className="ccMast"
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false);
      }}
    >
      <a className="ccLogo" href="/">
        <img src="/mark.webp" alt="三兄弟咖啡" width="112" height="60" />
        <span>
          THREE BROTHERS<b>COFFEE &amp; CRAFT</b>
        </span>
      </a>
      <nav aria-label="章节" data-show={show}>
        {chapters.map(([label, href], i) => (
          <a key={href} href={href} onClick={() => toggle(false)}>
            {labels?.[
              [
                "coffee",
                "roast-lab",
                "flavor",
                "os",
                "studio",
                "journal",
                "wholesale",
              ][i]
            ] || label}
          </a>
        ))}
      </nav>
      {open ? (
        <button
          className="ccBag"
          onClick={() => {
            toggle(false);
            open();
          }}
        >
          <svg
            width="22"
            height="23"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden
          >
            <path d="M4 7h16l1 15H3L4 7ZM8 9V6a4 4 0 1 1 8 0v3" />
          </svg>{" "}
          <span>购物袋</span> ({count})
        </button>
      ) : (
        <a className="ccBag" href="#plans">
          会员方案
        </a>
      )}
      <button
        className="ccMenu"
        aria-label={show ? "关闭菜单" : "展开菜单"}
        aria-expanded={show}
        onClick={() => toggle(!show)}
      >
        <svg
          width="26"
          height="26"
          viewBox="0 0 26 26"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden
        >
          <path d={show ? "M4 4L22 22M4 22L22 4" : "M1 9H25M1 17H25"} />
        </svg>
      </button>
    </div>
  );
}
type Site = ReturnType<typeof usePublished>["site"];
function Hero({ home }: { home: Site["home"] }) {
  const [frame, set] = useState(0),
    [play, allow] = useState(false);
  const [error, fail] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const [paused, pause] = useState(false);
  const frames = [
    [home?.heroImage || "/story.webp", "烘焙现场", "ROASTING"],
    ["/beans-macro.webp", "熟豆细节", "TEXTURE"],
    ["/hero.webp", "杯测记录", "CUPPING"],
  ];
  const movie = play && frame === 0 && home?.heroVideo && !error;
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function change() {
      const n = navigator as Navigator & {
        connection?: { saveData: boolean };
        deviceMemory?: number;
      };
      allow(
        !(media.matches || n.connection?.saveData || (n.deviceMemory ?? 8) < 4),
      );
    }
    change();
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  return (
    <div className="ccHero">
      <div className="ccFilm" data-frame={frame}>
        {movie ? (
          <video
            ref={video}
            key={home.heroVideo}
            poster={frames[0][0]}
            src={home.heroVideo}
            autoPlay
            muted
            playsInline
            loop
            onError={() => fail(true)}
            onPause={() => pause(true)}
            onPlay={() => pause(false)}
          />
        ) : (
          <img
            fetchPriority="high"
            key={frame}
            src={frames[frame][0]}
            alt={frames[frame][1]}
            onError={(e) => {
              if (!e.currentTarget.src.endsWith("/story.webp"))
                e.currentTarget.src = "/story.webp";
            }}
          />
        )}
        {movie && (
          <button
            onClick={() =>
              paused ? video.current?.play() : video.current?.pause()
            }
          >
            {paused ? "播放" : "暂停"}
          </button>
        )}
      </div>
      <div className="ccIntro">

        <h1 className={home?.title ? "custom" : ""}>
          {home?.title || (
            <>
              关于咖啡，
              <br />
              我们始终保持<span>探索。</span>
            </>
          )}
        </h1>
        <p>{home?.description || "An ongoing exploration of coffee."}</p>
        <a className="ccCTA" href="#collection">
          探索本季豆单 <Arrow angle={90} />
        </a>
      </div>
      <div className="ccBottom">
        <div className="ccIndex" role="group" aria-label="现场影像">
          {["烘焙","熟豆","杯测"].map((name,i)=>(
            <button key={name} aria-pressed={frame===i} onClick={()=>set(i)}>{name}</button>
          ))}
        </div>
        <div className="ccCapture" aria-live="polite">
          <i />
          {frames[frame][1]}
        </div>
        <div className="ccTurn">
          <button aria-label="上一张" onClick={() => set((frame + 2) % 3)}>
            <Arrow angle={180} />
          </button>
          <button aria-label="下一张" onClick={() => set((frame + 1) % 3)}>
            <Arrow />
          </button>
        </div>
      </div>
    </div>
  );
}
import {
  keys,
  season,
  withMenu,
  money,
  selected,
  type Coffee,
  type Bag,
} from "./season";
import { Process, System, Studio } from "./features";
function Heading({ title, link }: { title: string; link?: string }) {
  return (
    <div className="ccHeading">
      <div>
        <h2>{title}</h2>
      </div>
      {link && (
        <a className="ccLink" href={link}>
          完整豆单 <Arrow />
        </a>
      )}
    </div>
  );
}
function Work({ item: b }: { item: Coffee }) {
  return (
    <a className="ccWork" id={b.id} href={b.url}>
      <div className="ccPicture" data-coffee={b.id}>
        <Cover bean={b} describe />
        <Cover bean={b} slot={1} />
      </div>
      <div className="ccCaption">
        <div>
          <h3>{b.name}</h3>
        </div>
        <Arrow angle={-45} />
      </div>
      <div className="ccDesc">
        <span>
          {b.index === 6 ? "18g × 4 包" : b.roast}
          {b.notes.slice(0, 2).map((note, i) => (
            <span className="ccWord" key={i}>
              {i === 0 ? "　" : "、"}
              {note}
            </span>
          ))}
        </span>
        <strong>
          {money(b.menu.skus[0].priceMinor)}
          {b.index !== 6 && " 起"}
        </strong>
      </div>
    </a>
  );
}
const facets = ["产地", "处理法", "烘焙度", "风味倾向", "冲煮方式"];
function attributes(b: Bean) {
  return [[b.origin], [b.process || ""], [b.roast], b.notes, [b.brew]].map(
    (row) => row.filter((x) => x && !x.includes("待确认")),
  );
}
function Explorer({ beans, list = false }: { beans: Bean[]; list?: boolean }) {
  const [filters, filter] = useState(facets.map(() => "")),
    [pair, set] = useState<string[]>([]);
  const [kind, chooseKind] = useState("");
  const kinds = [...new Set(beans.map(menuKind).filter(Boolean))];
  const selectedKind = kinds.includes(kind) ? kind : "";
  const [pro, mode] = useState(list),
    [group, groupBy] = useState("");
  function clear() {
    filter(facets.map(() => ""));
    groupBy("");
    chooseKind("");
  }
  const matching = beans
    .filter((b) => !selectedKind || menuKind(b) === selectedKind)
    .filter((b) => matchesFamily(b.notes, group))
    .filter((b) => list || filters.some(Boolean) || b.notes.length > 0)
    .filter((b) => filters.every((f, i) => !f || attributes(b)[i].includes(f)));
  const historical = matching.filter((b) => !keys.includes(b.id)).length;
  const compare = pair.flatMap((id) => beans.filter((b) => b.id === id));
  const paired = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (compare.length === 2) paired.current?.showModal();
    else paired.current?.close();
  }, [compare.length]);
  const words = [...new Set(matching.flatMap((b) => b.notes))];
  return (
    <div className={list ? "ccList" : "ccSection"} id="flavour">
      {list ? (
        <div className="ccHeading">
          <h1>本季豆单</h1>
          <a className="ccLink" href="/archive/">
            历史档案 <Arrow angle={-45} />
          </a>
        </div>
      ) : (
        <Heading title="风味探索" />
      )}
      {!list && (
        <div className="ccModes">
          {["感官探索", "专业选豆"].map((n, i) => (
            <button
              key={n}
              aria-pressed={pro === !!i}
              onClick={() => {
                if (pro !== !!i) {
                  mode(!!i);
                  clear();
                }
              }}
            >
              {n}
            </button>
          ))}
        </div>
      )}
      {list && kinds.length > 1 && (
        <div className="ccKinds" role="group" aria-label="咖啡类型">
          {["", ...kinds].map((value) => (
            <button
              key={value}
              aria-pressed={selectedKind === value}
              onClick={() => chooseKind(value)}
            >
              {value || "全部"}
            </button>
          ))}
        </div>
      )}
      {!pro ? (
        <div className="ccFamilies">
          {families.map((f) => (
            <button
              key={f.id}
              aria-pressed={group === f.id}
              disabled={!beans.some((b) => matchesFamily(b.notes, f.id))}
              onClick={() => groupBy(group === f.id ? "" : f.id)}
            >
              <img loading="lazy" src={"/" + f.id + ".webp"} alt="" />
              <span>{f.name}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="ccFilters">
          {facets.map((label, i) => {
            const options = [
              ...new Set(beans.flatMap((b) => attributes(b)[i])),
            ];
            return (
              <select
                key={label}
                aria-label={label}
                disabled={!options.length}
                value={filters[i]}
                onChange={(e) =>
                  filter(filters.map((v, k) => (k === i ? e.target.value : v)))
                }
              >
                <option value="">
                  {label}
                  {!options.length ? " · 待补录" : ""}
                </option>
                {options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            );
          })}
          <button onClick={clear}>清除筛选</button>
        </div>
      )}
      <div className="ccResults" aria-live="polite">
        <span>
          {group && families.find((f) => f.id === group)?.name + " · "}共{" "}
          {matching.length} 款{!list && historical > 0 && "（含历史档案 " + historical + " 款）"}
        </span>
        {!pro && <button onClick={clear}>清除筛选</button>}
        {!list && pro && (
          <div key={words.join("|")}>
            {words.length
              ? words.map((word) => (
                  <button
                    key={word}
                    aria-pressed={filters[3] === word}
                    onClick={() =>
                      filter(
                        filters.map((f, i) =>
                          i === 3 ? (f === word ? "" : word) : f,
                        ),
                      )
                    }
                  >
                    {word}
                  </button>
                ))
              : "暂无对应风味记录"}
          </div>
        )}
      </div>
      <div className="ccChoice" aria-live="polite">
        {compare.length === 0 ? (
          "选择两款咖啡，比较风味与烘焙度。"
        ) : (
          <>
            <span>
              {compare.length === 1
                ? "已选 " + compare[0].name + " · 再选一款"
                : compare.map((bean) => bean.name).join(" 与 ")}
            </span>
            {compare.length === 2 && (
              <button onClick={() => paired.current?.showModal()}>
                查看对比
              </button>
            )}
            <button onClick={() => set([])}>清空</button>
          </>
        )}
      </div>
      <dialog ref={paired} className="ccCompare" aria-label="两款咖啡对比">
        <button onClick={() => paired.current?.close()}>关闭</button>
        <button onClick={() => set([])}>清空对比 ×</button>
        <table>
          <thead>
            <tr>
              <th>对比</th>
              {compare.map((b) => (
                <th scope="col" key={b.id}>
                  <Cover bean={b} />
                  <a className="ccCompareLink" href={"/product/" + b.id + "/"} aria-label={"查看" + b.name + "详情"}>
                    {b.name}
                  </a>
                  <button type="button" onClick={() => set(compare.filter((item) => item.id !== b.id).map((item) => item.id))}
                    aria-label={"移除" + b.name}>换一款</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {facets.map((label, i) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {compare.map((b) => (
                  <td key={b.id}>{attributes(b)[i].join("、") || "未记录"}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </dialog>
      {matching.length === 0 && <p>没有符合条件的咖啡，请调整筛选条件。</p>}
      <div className={list ? "ccGrid" : "ccRows"} data-sensory={!pro}>
        {matching.map((b) => {
          const active = compare.includes(b);
          return (
            <div key={b.id}>
              {list ? (
                <Work item={b as Coffee} />
              ) : (
                <a href={"/product/" + b.id + "/"}>
                  <Cover bean={b} slot={!pro && b.archive ? 2 : 0} />
                  <strong>{b.name}{!keys.includes(b.id)&&<small className="ccArchive">历史档案</small>}</strong>
                  <span>{b.roast || "烘焙度未记录"}</span>
                  <span>{b.notes.join("、") || "风味待补录"}</span>
                </a>
              )}
              <button
                aria-pressed={active}
                aria-label={(active ? "取消对比" : "对比") + b.name}
                disabled={!active && compare.length === 2}
                onClick={() =>
                  set(
                    active
                      ? pair.filter((id) => id !== b.id)
                      : [...compare.map((v) => v.id), b.id],
                  )
                }
              >
                {active ? "取消对比" : "＋ 对比"}
              </button>
            </div>
          );
        })}
      </div>
      <p className="ccNote">
        {list
          ? "包装图展示 227 g 袋装或 18 g × 4 盲盒。其他规格见商品详情。"
          : pro
            ? "按包装和杯测记录筛选，未记录的项目不参与匹配。"
            : "风味词来自本季包装和历年杯测档案，同一款咖啡可归入多类。"}{" "}
      </p>
    </div>
  );
}
function Detail({ item: b, add }: { item: Coffee; add: (id: string) => void }) {
  const [stage, selectStage] = useState(1);
  const [pos, choose] = useState(0);
  const data = useRetail("id=" + b.menu.productId);
  const sku = b.menu.skus[pos], stock = stockFor(data, sku.skuId);
  if (data.catalogStatus === "unlisted")
    return <p role="status">本款已下架。<a href="/coffee/">返回豆单</a></p>;
  return (
    <div className="ccDetail">
      <div className="ccMobileProduct">
        <h1>{b.name}</h1>
        <span>{sku.name} · {money(sku.priceMinor)}</span>
      </div>
      <Plates key={b.menu.productId} item={b} remote={data.images} />
      <div>
        <a className="ccLink" href="/coffee/">
          <Arrow angle={180} /> 本季豆单
        </a>
        <h1 className="ccDesktopName">{b.name}</h1>
        <dl className="ccFacts">
          {[["产地",b.origin],["处理法",b.process],["烘焙度",b.roast],["风味",b.notes.join("、")],["冲煮",b.brew]].map(([label,value])=>
            value && !value.includes("待确认") ? <div key={label}><dt>{label}</dt><dd>{value}</dd></div> : null
          )}
        </dl>
        {b.menu.description ? <p>{b.menu.description}</p> : !b.notes.length && <p>本批次杯测笔记待补录。</p>}
        <div className="ccMoney" aria-live="polite">
          {money(sku.priceMinor)} <small>/ {sku.unitLabel}</small>
        </div>
        <div className="ccSpecs">
          {b.menu.skus.map((s, i) => (
            <button
              key={s.skuId}
              aria-pressed={i === pos}
              onClick={() => choose(i)}
            >
              {s.name}
              {b.index === 6 ? " 包" : ""}
            </button>
          ))}
        </div>
        <p role="status">
          清单零售价 ·{" "}
          {stockText(stock)}
          {data.catalogStatus === "unavailable" && " · 实时目录暂不可用"}
        </p>
        <button
          className="ccCTA"
          disabled={stock === "out_of_stock" || stock === "unlisted"}
          onClick={() => add(sku.skuId)}
        >
          加入购物袋 <Arrow />
        </button>
        <p className="ccNote">
          仅保存选购清单，不占用库存。下单前请先确认供应。
        </p>
        <details className="ccRoute" open>
          <summary>从产地到杯中</summary>
          <div>
            {["产地", "烘焙", "杯测", "冲煮"].map((name, i) => (
              <button
                key={name}
                aria-pressed={stage === i}
                onClick={() => selectStage(i)}
              >
                {name}
              </button>
            ))}
          </div>
          <RoastLine
            current={stage}
            total={4}
            label={
              [b.origin, b.roast, b.notes.join("、"), b.brew][stage] ||
              "本批次资料待补录"
            }
          />
        </details>
        <details open>
          <summary>冲煮建议与适合人群</summary>
          <p>
            {b.index === 6
              ? "适合想一次对比四种风味的人。分包独立冲煮，保持相同粉水比。"
              : b.roast.includes("深")
                ? "喜欢浓郁口感，可从意式浓缩或加奶开始。"
                : "喜欢辨别香气，可先用手冲，在不同温度下品尝。"}{" "}
            <a href="/#journal">计算用水量 ↗</a>
          </p>
        </details>
        <details>
          <summary>批次溯源</summary>
          <p>
            请用微信扫描包装上的批次码查询对应记录。{" "}
            <a href="/trace/">查看溯源说明 ↗</a>
          </p>
        </details>
      </div>
    </div>
  );
}
const stockQuery = (item: Coffee) => "id=" + item.menu.productId + "&view=stock";
const storage = "coffee-craft:bag:1";
export default function Craft({
  base,
  view = "home",
}: {
  base: Bean[];
  view?: string;
}) {
  const initial = useMemo(
    () => [...season(base), ...base.filter((b) => !keys.includes(b.id))],
    [base],
  );
  const { site, rows, loaded, offline } = usePublished(initial, true);
  const { listed } = useRetail(view === "home" || view === "list" ? "view=listing" : "");
  const listedItems = withMenu(rows);
  const items = listedItems.filter((item) => !listed || listed.includes(item.menu.productId)),
    product = items.find((x) => x.id === view);
  const [opened, setOpened] = useState(false);
  const [bag, set] = useState<Bag>({}),
    [copied, copy] = useState(""),
    [local, stored] = useState(true);
  const drawer = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem(storage) || "{}");
      if (data && typeof data === "object") set(data);
    } catch {
      stored(false);
    }
  }, []);
  const saved = withMenu(initial)
    .map((item) => listedItems.find((row) => row.id === item.id) ?? item)
    .filter((item) => selected([item], bag).length > 0);
  const checks = useRetailSet(opened ? saved.map(stockQuery) : []);
  const lines = selected(saved, bag).map((line) => {
    const removed = loaded && !items.some((row) => row.id === line.item.id);
    const data = checks[stockQuery(line.item)];
    const stock = removed ? "unlisted" : stockFor(data ?? {}, line.sku.skuId);
    const blocked = stock === "unlisted" || stock === "out_of_stock";
    return { ...line, stock, blocked, pending: !removed && !data };
  });
  const count = lines.reduce((sum, x) => sum + x.qty, 0);
  const eligible = lines.filter(x => !x.blocked);
  const checking = !loaded || lines.some(x => x.pending);
  function change(id: string, n: number) {
    const next = { ...bag, [id]: Math.max(0, Math.min(99, n)) };
    set(next);
    copy("");
    try {
      localStorage.setItem(storage, JSON.stringify(next));
    } catch {
      stored(false);
    }
  }
  function openBag() {
    setOpened(true);
    copy("");
    drawer.current?.showModal();
  }
  const summary = eligible
    .map((x) => x.item.name + " " + x.sku.name + " × " + x.qty)
    .join("\n");
  useEffect(() => copy(""), [summary]);
  return (
    <div className="craft">
      <Mast
        labels={site.nav}
        count={count}
        open={openBag}
      />
      {view === "home" ? (
        <>
          <Hero home={site.home} />
          <div className="ccSection ccCollection" id="collection">
            <Heading title="本季咖啡作品集" link="/coffee/" />
            <div className="ccPortfolio" aria-busy={!loaded}>
              {items.length === 0 && <p>本季豆单更新中</p>}
              {items.map((b) => (
                <Work item={b} key={b.id} />
              ))}
            </div>
            <p className="ccNote">
              袋装图示为 227 g，盲盒为 18 g × 4。价格与规格见豆单。
            </p>
          </div>
          <Process />
          <Explorer beans={rows.filter((b) => !b.id.startsWith("coffee-") && (!keys.includes(b.id) || items.some((item) => item.id === b.id)))} />
          <System site={site} />
          <Studio site={site} />
        </>
      ) : view === "list" ? (
        <Explorer beans={items} list />
      ) : !loaded ? (
        <p>读取本季豆单…</p>
      ) : product ? (
        <Detail
          item={product}
          add={(id) => {
            change(id, (lines.find((x) => x.sku.skuId === id)?.qty || 0) + 1);
            openBag();
          }}
        />
      ) : (
        <p>
          本款已下架。<a href="/coffee/">返回豆单</a>
        </p>
      )}
      {offline && (
        <p role="status">当前显示离线档案，商品供应请向工作室确认。</p>
      )}
      <div className="ccEnd">
        <span>THREE BROTHERS — COFFEE &amp; CRAFT</span>
        <a href="/#partner">商务合作 ↗</a>
        <a href="#">回到顶部 ↑</a>
      </div>
      <dialog ref={drawer} onClose={() => setOpened(false)} className="ccDrawer" aria-label="购物袋">
        <button onClick={() => drawer.current?.close()}>关闭 ×</button>
        <h2>购物袋 ({count})</h2>
        {lines.map(({ item, sku, qty, stock, blocked }) => {
          const label = item.name + " · " + sku.name;
          return (
            <div className="ccLine" key={sku.skuId} data-blocked={blocked}>
              {stock === "unlisted" ? <span>{label}</span> : <a href={item.url}>{label}</a>}
              <div role="status">{stockText(stock)}</div>
              <div>
                <button aria-label="减少" onClick={() => change(sku.skuId, qty - 1)}>−</button>
                {qty}
                <button aria-label="增加" disabled={blocked || qty === 99}
                  onClick={() => change(sku.skuId, qty + 1)}>＋</button>
                {!blocked && <strong>{money(qty * sku.priceMinor)}</strong>}
              </div>
              {blocked && <button onClick={() => change(sku.skuId, 0)}>移出清单</button>}
            </div>
          );
        })}
        {count === 0 ? (
          <a href="/coffee/">还没有选择咖啡，去看豆单 ↗</a>
        ) : checking ? (
          <p role="status">正在核对库存…</p>
        ) : !eligible.length ? (
          <>
            <p>暂无可选购商品</p>
            <a className="ccLink" href="/coffee/">返回豆单 ↗</a>
            <a className="ccLink" href="/#partner" onClick={() => drawer.current?.close()}>咨询补货 ↗</a>
          </>
        ) : (
          <>
            <p>
              清单参考小计　
              {money(eligible.reduce((n, x) => n + x.qty * x.sku.priceMinor, 0))}
            </p>
            {eligible.length !== lines.length && <p>小计和复制的清单已排除售罄、下架商品。</p>}
            <p>暂不在线结算。请将清单发给工作室，确认库存与下单方式。</p>
            <button
              className="ccCTA"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(summary);
                  copy("清单已复制");
                } catch {
                  copy("请手动复制清单");
                }
              }}
            >
              复制选购清单
            </button>
            <p role="status">{copied}</p>
            {copied.startsWith("请") && <textarea readOnly value={summary} />}
            <a
              className="ccLink"
              href="/#partner"
              onClick={() => drawer.current?.close()}
            >
              咨询下单 <Arrow />
            </a>
          </>
        )}
        {!local && <p>浏览器不允许保存，刷新后清单可能丢失。</p>}
      </dialog>
    </div>
  );
}
