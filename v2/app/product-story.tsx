"use client";
import { useReady } from "./use-ready";
import { useState, useRef } from "react";
import { RoastLine } from "./roast-line";
import "./product-story.css";

const stages = [
  [
    "生豆入库",
    "Web",
    "web-inventory",
    "入库时记录产地、批次与重量。领料时沿用同一批号，核对生豆余量。",
    "生熟豆库存",
  ],
  [
    "烘焙",
    "Web",
    "web-curve",
    "将领料批次关联到一锅烘焙，回看温度曲线和关键节点。",
    "烘焙记录",
  ],
  [
    "杯测",
    "iPad",
    "ipad-quality",
    "对照烘焙记录填写杯测结果。确认放行后，熟豆才进入可包装库存。",
    "杯测品控",
  ],
  [
    "包装",
    "Web",
    "web-inventory",
    "按规格从熟豆库存分装，成品批次保留与原烘焙记录的关联。",
    "生熟豆库存",
  ],
  [
    "称重",
    "iPad",
    "ipad-counter",
    "选择批次、规格和重量，核对可售余量。演示可手动输入，无需外设。",
    "称重销售台",
  ],
  [
    "订单",
    "微信小程序 · iPad",
    "ipad-counter",
    "顾客下单后预留库存。工作室接单、发货后扣减，取消则释放预留。",
    "门店销售台",
  ],
  [
    "批次溯源",
    "微信小程序",
    "wechat-trace",
    "从一袋咖啡追溯包装批次和烘焙记录，查看面向消费者的批次信息。",
    "消费者溯源",
  ],
];
const plans = [
  ["Free", "探索版", 0, 0, 1, 1],
  ["Lite", "个人版", 39, 398, 1, 1],
  ["Pro", "专业版", 99, 998, 5, 1],
  ["Business", "商业版", 299, 2998, 15, 3],
] as const;
export function OperatingStory() {
  const ready = useReady();
  const [step, select] = useState(1);
  const [name, platform, file, description, screen] = stages[step];
  const modal = useRef<HTMLDialogElement>(null);
  return (
    <section className="osStory">
      <div className="osIntro">
        <div>
          <h1>Coffee OS</h1>
          <h2>
            一批咖啡，
            <br />
            从生豆到订单。
          </h2>
          <p>
            在 Web 安排生产，在 iPad
            称重接单，让顾客用微信小程序查看这袋豆子的来历。
          </p>
          <div className="osGo">
            <a href="#os">体验三端协作 ↓</a>
            <a href="#plans">会员方案</a>
          </div>
        </div>
        <figure data-portrait={file === "wechat-trace"}>
          <button
            onClick={() => modal.current?.showModal()}
            aria-label="查看界面原图"
            disabled={!ready}
          >
            <img
              key={file}
              src={"/" + file + ".png"}
              alt={screen + "测试界面"}
            />
          </button>
          <figcaption>
            {screen} · 测试环境实屏 <span>查看原图 ↗</span>
          </figcaption>
        </figure>
      </div>
      {!ready && (
        <span role="status" style={{ position: "absolute" }}>
          演示加载中…
        </span>
      )}
      <div className="osSteps" aria-label="批次流程">
        {stages.map(([stage], i) => (
          <button
            key={stage}
            disabled={!ready}
            aria-pressed={step === i}
            onClick={() => select(i)}
          >
            {stage}
          </button>
        ))}
      </div>
      <div className="osRead">
        <div aria-live="polite">
          <h3>
            {platform}　·　{name}
          </h3>
          <p>{description}</p>
        </div>
        <RoastLine current={step} total={stages.length} label={name} />
      </div>
      <dialog ref={modal} aria-label={screen}>
        <button onClick={() => modal.current?.close()}>关闭 ×</button>
        <img src={"/" + file + ".png"} alt={screen + "测试界面"} />
      </dialog>
    </section>
  );
}
export function Plans() {
  return (
    <section id="plans" className="osPlans">
      <h2>选择适合工作室的方案</h2>
      <div>
        {plans.map(([name, cn, monthly, yearly, members, studios]) => (
          <article key={name}>
            <h3>
              {name} {name === "Pro" && <span>推荐</span>}
            </h3>
            <p>
              {cn} · {members} 名成员 · {studios} 个工作室
            </p>
            <strong>{monthly ? "¥" + monthly + " / 月" : "免费"}</strong>
            {!!yearly && <p>¥{yearly} / 年</p>}
          </article>
        ))}
      </div>
      <p>
        以上为 Coffee OS 方案标价。可用周期与开通方式以系统内为准，本站不收款。
      </p>
      <div className="osGo">
        <a href="https://app.tbcoffeeos.com/pricing">查看官方会员方案 ↗</a>
        <a href="/#partner">咨询合作 →</a>
      </div>
    </section>
  );
}
