"use client";
import { useReady } from "./use-ready";
import { useEffect, useState, useRef } from "react";
import { RoastLine } from "./roast-line";
import type { usePublished } from "./live";
import { sample, time, phases } from "./curve";
import { snapshot, transition, type Phase } from "./batch";
type Props = { site: ReturnType<typeof usePublished>["site"] };
const steps = [
  [
    "生豆甄选",
    "先看颜色与均匀度，再闻干香。挑出瑕疵豆，记录每批生豆的起点。",
    "stage-0",
  ],
  [
    "小批量烘焙",
    "从转黄到一爆，听豆身开裂，记录温度与时间。出豆后及时降温。",
    "story",
  ],
  [
    "杯测品控",
    "同样的研磨度和水温，逐杯破渣。待温度下降，再比较香气、甜感与余韵。",
    "cupping-768",
  ],
  [
    "风味呈现",
    "最后回到杯子。调整研磨与粉水比，找到适合这批豆子的冲煮方式。",
    "stage-5",
  ],
];
export function Process() {
  const [index, set] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = list.current!;
    const listener = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting)
            set(Number(entry.target.getAttribute("data-i")));
      },
      { rootMargin: "-30% 0px -40% 0px" },
    );
    for (const b of box.children) listener.observe(b);
    return () => listener.disconnect();
  }, []);
  return (
    <div className="ccSection" id="process">
      <h2>一颗豆子的旅程</h2>
      <div className="ccProcess">
        <div className="ccTrack">
          <img
            key={index}
            loading="lazy"
            src={"/" + steps[index][2] + ".webp"}
            alt={steps[index][0]}
          />
          <RoastLine
            current={index}
            total={steps.length}
            label={steps[index][0]}
          />
        </div>
        <div ref={list}>
          {steps.map(([title, text], i) => (
            <button
              data-i={i}
              key={title}
              onClick={() => set(i)}
              aria-pressed={index === i}
            >
              <h3>{title}</h3>
              <p>{text}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
const modules = [
  ["烘焙曲线", "web-curve"],
  ["生熟豆库存", "web-inventory"],
  ["iPad 称重结算", "ipad-counter"],
  ["批次溯源", "wechat-trace"],
];
const status = {
  pending: "等待杯测",
  released: "已放行",
  packed: "已包装",
  reserved: "已预留",
  accepted: "已接单",
  shipped: "已出库",
  cancelled: "已取消",
};
export function System({ site }: Props) {
  const ready = useReady();
  const [page, set] = useState(0),
    [t, tick] = useState(510),
    [grams, weigh] = useState<100 | 150 | 200>(200),
    [phase, change] = useState<Phase>("pending"),
    [id, serial] = useState(1);
  const zoom = useRef<HTMLDialogElement>(null);
  const s = snapshot(phase, grams, 600, id);
  const record = sample(t);
  const chain = [
    "pending",
    "released",
    "packed",
    "reserved",
    "accepted",
  ] as const;
  const next = chain.findIndex((p) => p === phase);
  const [label, file] = modules[page];
  return (
    <div className="ccSection ccOS" id="system">
      <div className="ccHeading">
        <h2>{site.os?.title || "Coffee OS"}</h2>
        <a className="ccLink" href="https://app.tbcoffeeos.com/pricing">
          查看会员方案 ↗
        </a>
      </div>
      <p>{site.os?.description || "从一条烘焙曲线，到一袋咖啡的去向。"}</p>
      <div className="ccModules">
        {modules.map(([name], i) => (
          <button
            disabled={!ready}
            key={name}
            aria-pressed={page === i}
            onClick={() => set(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="ccScreen">
        <button
          className="ccDisplay"
          onClick={() => zoom.current?.showModal()}
          aria-label="放大界面记录"
        >
          <img
            loading="lazy"
            key={file}
            src={"/" + file + ".png"}
            alt={label + "测试版实屏"}
          />
          <span>放大实屏 ↗</span>
        </button>
        <div className="ccControls">
          <small>演示批次　{s.batch}</small>
          <h3>{label}</h3>
          {page !== 0 && (
            <RoastLine
              current={next < 0 ? (phase === "shipped" ? 5 : 2) : next}
              total={6}
              label={status[phase]}
            />
          )}
          {page === 0 ? (
            <>
              <strong>{record.temp.toFixed(1)} °C</strong>
              <p>
                {time(t)}　{phases[record.stage][1]} · RoR{" "}
                {record.rate.toFixed(1)} °C/min
              </p>
              <svg viewBox="0 0 330 110" width="100%" aria-hidden>
                <polyline
                  points={Array.from({ length: 67 }, (_, i) =>
                    [i * 5, 110 - sample(i * 10).temp / 2].join(","),
                  ).join(" ")}
                  fill="none"
                  stroke="#c7dfcf"
                  strokeWidth="2"
                />
                <circle
                  cx={t / 2}
                  cy={110 - record.temp / 2}
                  r="5"
                  fill="white"
                />
              </svg>
              <input
                aria-label="烘焙时间"
                type="range"
                value={t}
                min={0}
                max={660}
                onChange={(e) => tick(+e.target.value)}
              />
            </>
          ) : (
            <>
              {page === 1 && (
                <>
                  <p>生豆领用 750 g　 /　出炉 600 g</p>
                  <strong>散装 {s.bulk} g</strong>
                </>
              )}
              {page === 2 && (
                <label>
                  每袋重量　
                  <select
                    disabled={next < 0 || next > 1}
                    value={grams}
                    onChange={(e) => weigh(+e.target.value as typeof grams)}
                  >
                    {[100, 150, 200].map((g) => (
                      <option key={g} value={g}>
                        {g} g
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {page === 3 && <p>{s.trace}</p>}
              <p aria-live="polite">
                {status[phase]} · 可售 {s.available} 袋 · 预留 {s.reserved} 袋 ·
                发货 {s.dispatched} 袋
              </p>
              {next >= 0 && (
                <button
                  className="ccCTA"
                  onClick={() =>
                    change(
                      transition(
                        phase,
                        (
                          [
                            "release",
                            "pack",
                            "order",
                            "accept",
                            "ship",
                          ] as const
                        )[next],
                      ),
                    )
                  }
                >
                  {
                    [
                      "杯测放行",
                      "称重包装",
                      "模拟下单",
                      "确认接单",
                      "模拟结算出库",
                    ][next]
                  }{" "}
                  →
                </button>
              )}
              {s.reserved > 0 && (
                <button onClick={() => change(transition(phase, "cancel"))}>
                  取消订单
                </button>
              )}
              <button
                onClick={() => {
                  change("pending");
                  serial(id + 1);
                }}
              >
                重置批次
              </button>
            </>
          )}
          <p className="ccNote">
            {site.os?.demoDescription || "操作仅用于演示，不写入工作室库存。"}
          </p>
        </div>
      </div>
      <div className="ccLinks">
        <a href="https://app.tbcoffeeos.com">了解系统 ↗</a>
        <a href="/os/">体验完整演示 →</a>
      </div>
      <dialog ref={zoom}>
        <button onClick={() => zoom.current?.close()}>关闭 ×</button>
        <img loading="lazy" src={"/" + file + ".png"} alt={label} />
      </dialog>
    </div>
  );
}
export function Studio({ site }: Props) {
  const [g, dose] = useState("18"),
    [ratio, water] = useState("15");
  const valid =
    Number(g) > 0 &&
    Number(g) <= 500 &&
    Number(ratio) >= 1 &&
    Number(ratio) <= 30;
  const c = site.contact,
    st = site.studio,
    j = site.journal;
  return (
    <>
      <div className="ccSection ccStudio" id="studio">
        <div>
          <h2>{st?.title || "咖啡工作室"}</h2>
          <p>
            {st?.description ||
              "一张杯测长桌，一台烘焙机。让自然光落在工作台上，也让每一次试验留下记录。"}
          </p>
          {st?.entries?.map((e, i) => (
            <p key={i}>
              <b>{e.title}　</b>
              {e.text}
            </p>
          ))}
        </div>
        <figure>
          <img
            loading="lazy"
            src={st?.image || "/studio-concept.webp"}
            alt="咖啡工作室空间示意"
            onError={(e) => { e.currentTarget.srcset = ""; if (!e.currentTarget.src.endsWith("/roastery.webp")) e.currentTarget.src = "/roastery.webp"; }}
          />
          <figcaption>{"空间概念与筹备记录 · 不代表门店已营业"}</figcaption>
        </figure>
      </div>
      <div className="ccSection" id="journal">
        <h2>{j?.title || "咖啡笔记与工具"}</h2>
        <div className="ccTools">
          <div>
            <h3>手冲粉水比</h3>
            <div>
              <label>
                咖啡粉 (g)
                <input
                  type="number"
                  min="0.1"
                  max="500"
                  step="0.1"
                  value={g}
                  onChange={(e) => dose(e.target.value)}
                />
              </label>
              <label>
                比例 1 :{" "}
                <input
                  type="number"
                  min="1"
                  max="30"
                  step="0.1"
                  value={ratio}
                  onChange={(e) => water(e.target.value)}
                />
              </label>
            </div>
            <output>
              {valid
                ? "用水 " + (+g * +ratio).toFixed(1) + " g"
                : "请输入 0–500 g 正数和 1–30 的比例"}
            </output>
          </div>
          <div>
            {j?.description && <p>{j.description}</p>}
            {j?.entries?.map((e, i) => (
              <details key={i}>
                <summary>{e.title}</summary>
                <p>{e.text}</p>
              </details>
            ))}
            <a href="/roast-lab/">烘焙实验室 · 观察转黄与一爆 ↗</a>
            <a href="/journal/">阅读工作室日志 ↗</a>
            <a href="/archive/">浏览咖啡档案 ↗</a>
          </div>
        </div>
      </div>
      <div className="ccSection ccPartners" id="partner">
        <div>
          <h2>{site.wholesale?.title || "一起做一支咖啡。"}</h2>
          <p>
            {c?.description ||
              "商业供豆、定制烘焙与 Coffee OS 合作，请联系工作室。"}
          </p>
          <div className="ccEnquiries">
            {[
              ["咖啡店供豆", "门店的意式配方、常用冲煮方式和预计月用量，能帮助我们一起筛选试饮豆。", "/coffee/", "浏览本季豆单"],
              ["定制烘焙", "请告诉我们理想的风味、包装规格和交付时间，方便沟通样品与批次安排。", "/wholesale/", "了解供豆合作"],
              ["Coffee OS 合作", "可先体验同一批咖啡从生产、称重到接单的过程，再与工作室沟通人员分工和设备需求。", "/os/", "体验三端协作"]
            ].map(([title,copy,href,link])=>(
              <details key={title}><summary>{title}</summary><p>{copy}</p><a href={href}>{link}</a></details>
            ))}
          </div>
          <div className="ccLinks">
            <a href="/wholesale/">商业合作 ↗</a>
            {c?.email && <a href={"mailto:" + c.email}>{c.email}</a>}
            {c?.wechatUrl && <a href={c.wechatUrl}>微信 ↗</a>}
            {c?.xiaohongshuUrl && <a href={c.xiaohongshuUrl}>小红书 ↗</a>}
          </div>
        </div>
        <a href="/wechat-qr.jpg">
          <img
            loading="lazy"
            width="140"
            src="/wechat-qr.jpg"
            alt="工作室微信二维码"
          />
          微信联系工作室 ↗
        </a>
      </div>
    </>
  );
}
