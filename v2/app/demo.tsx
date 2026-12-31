"use client";
import { useReady } from "./use-ready";
import { useState, useEffect, useReducer } from "react";
import { snapshot, transition, type Action, type Phase } from "./batch";
import { Graph } from "./lab";
import type { Bean } from "./catalog";
const steps: Phase[] = [
  "pending",
  "released",
  "packed",
  "reserved",
  "accepted",
  "shipped",
];
const next: Action[] = ["release", "pack", "order", "accept", "ship"];
const names = ["Web 生产", "iPad 门店", "微信小程序"];
const screens = [0, 1, 2, 1, 1, 2];
const labels = [
  "杯测放行",
  "称重包装",
  "顾客下单",
  "门店接单",
  "结算发货",
  "批次追溯",
];
const order: Record<Phase, string> = {
  pending: "等待放行",
  released: "等待包装",
  packed: "可以下单",
  reserved: "待商家确认",
  accepted: "备货中",
  shipped: "已发货",
  cancelled: "已取消",
};
const menu = ["生产概况", "生豆库存", "烘焙批次", "烘焙曲线", "杯测与放行", "配方称量", "经营分析"];
export default function OS({
  beans,
  title,
  description,
  demoDescription,
}: {
  beans: Bean[];
  title?: string;
  description?: string;
  demoDescription?: string;
}) {
  const [phase, send] = useReducer(transition, "pending");
  const [device, view] = useState(0),
    [auto, play] = useState(false),
    [tab, panel] = useState(0);
  const ready = useReady();
  const [dose,setDose]=useState("18");
  const [index, choose] = useState(1),
    [grams, size] = useState<100 | 150 | 200>(200),
    [weight, weigh] = useState("600");
  const [phone, screen] = useState(0);
  const [serial, setSerial] = useState(1);
  const i = steps.indexOf(phase),
    target = i < 0 ? 2 : screens[i],
    done = i < 0 || i === 5;
  const valid =
    Number.isInteger(+weight) &&
    +weight >= grams &&
    +weight <= 600 &&
    +weight % grams === 0;
  const s = snapshot(phase, grams, valid ? +weight : 600, serial);
  const b = beans[index],
    options = [1, 2, 5];
  function focus(k: number) {
    view(k);
    play(false);
  }
  function reset() {
    setSerial((n) => n + 1);
    send("reset");
    view(0);
    choose(1);
    size(200);
    weigh("600");
    panel(0);
    screen(0);
    play(false);
  }
  function act(action: Action) {
    play(false);
    send(action);
  }
  useEffect(() => {
    view(target);
    screen(phase === "shipped" ? 3 : phase === "packed" ? 0 : 2);
    if (done) play(false);
  }, [phase, target, done]);
  useEffect(() => {
    if (!auto || done || !valid) return;
    const pause = () => {
      if (document.hidden) play(false);
    };
    const timer = setTimeout(() => {
      if (!document.hidden) send(next[i]);
    }, 3000);
    document.addEventListener("visibilitychange", pause);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [auto, i, done, valid]);
  const select = (k: number) => {
    if (i > 1 || i < 0) return;
    if (index !== k) {
      setSerial((n) => n + 1);
      send("reset");
      view(0);
      panel(4);
      choose(k);
    }
    play(false);
  };
  const action = (
    <button className="oper" onClick={() => act("release")}>
      杯测通过 · 放行批次
    </button>
  );
  const photo = (
    <img
      src={b.images[0]}
      width="115"
      height="115"
      alt={b.name}
      loading="lazy"
    />
  );
  return (
    <section id="os" className="part showcase" aria-busy={!ready}>
      {!ready && (
        <p role="status" style={{ position: "absolute" }}>
          正在连接演示控件…
        </p>
      )}
      <fieldset disabled={!ready} style={{ minWidth: 0 }}>
        <small>隔离演示 · 不写入实际库存，不产生支付</small>
        <h2>{title || "一炉豆，三端接力。"}</h2>
        <p>
          {description ||
            "从放行到发货，跟随同一批咖啡豆，查看生产、库存和订单如何变动。"}
        </p>
        {demoDescription && <p>{demoDescription}</p>}
        <div className="toolbar">
          <div>
            {names.map((n, k) => (
              <button
                key={n}
                aria-pressed={k === device}
                onClick={() => focus(k)}
              >
                {n}
              </button>
            ))}
          </div>
          <div>
            <button
              className="oper"
              onClick={() => {
                if (done) reset();
                else view(target);
                if (!valid && !done) {
                  play(false);
                  view(1);
                  return;
                }
                play(!auto);
              }}
            >
              {auto ? "Ⅱ 暂停" : done ? "▶ 重新演示" : "▶ 自动演示"}
            </button>
            <button onClick={reset}>重置</button>
          </div>
        </div>
        <div
          className="playground"
          onPointerDown={() => play(false)}
          onKeyDown={() => play(false)}
        >
          <div className="ledger">
            <small>{s.batch}　/　模拟批次</small>
            <ol>
              {labels.map((n, k) => (
                <li
                  key={n}
                  className={
                    i === k
                      ? "now"
                      : i > k || (phase === "cancelled" && k < 3)
                        ? "past"
                        : ""
                  }
                >
                  0{k + 1}　{n}
                </li>
              ))}
            </ol>
            <p className="status" aria-live="polite">
              {order[phase]} · {b.name}
            </p>
            <div className="stock">
              {["在库", "预留", "可售"].map((n, k) => (
                <div key={n}>
                  {n}
                  <b>{[s.onHand, s.reserved, s.available][k]}</b>
                </div>
              ))}
            </div>
            {device !== target && (
              <button className="oper" onClick={() => focus(target)}>
                回到{names[target]} →
              </button>
            )}
          </div>
          {device === 0 && (
            <div className="screen webos">
              <div className="bar">
                Three Brothers OS <span>工作室　 /　 生产</span>
              </div>
              <div className="desktop">
                <div className="rail">
                  {menu.map((n, k) => (
                    <button
                      key={n}
                      aria-pressed={tab === k}
                      onClick={() => panel(k)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <div className="console">
                  <small>
                    {menu[tab]}　/　{s.batch}
                  </small>
                  <h3>{b.name}</h3>
                  {tab===5 ? (
                    <div className="osMeasure">
                      <label>单杯粉量（克）<input inputMode="decimal" value={dose} onChange={e=>setDose(e.target.value)}/></label>
                      <output>{/^\d+(\.\d{1,2})?$/.test(dose)&&+dose>=1&&+dose<=600?"本锅 600 g 可制作 "+Math.floor(600/+dose)+" 杯":"请输入 1 至 600 克，最多两位小数"}</output>
                      <p>按演示批次出豆量估算，未扣除磨豆损耗。</p>
                    </div>
                  ) : tab===6 ? (
                    <div className="osMeasure" aria-live="polite">
                      <p>批次出库 {s.dispatched * grams} g</p>
                      <p>成品在库 {s.onHand * grams} g，其中预留 {s.reserved * grams} g</p>
                      <p>散装余量 {s.bulk} g</p>
                      <p>发货时扣减实物库存，取消订单只释放预留。</p>
                    </div>
                  ) : tab === 1 ? (
                    <>
                      <p>
                        生豆批号　G-0{index}　 /　{b.origin}
                      </p>
                      <h3>余量 4.30 kg</h3>
                      <p>期初 5.00 kg　 −　领料 0.70 kg</p>
                    </>
                  ) : (
                    <>
                      <div className="totals">
                        <span>
                          投豆<b>700 g</b>
                        </span>
                        <span>
                          出豆<b>600 g</b>
                        </span>
                        <span>
                          熟豆余量<b>{s.bulk} g</b>
                        </span>
                      </div>
                      {tab === 2 ? (
                        <p>批次 {s.batch}　 /　下豆 11:00　 /　失重 14.3%</p>
                      ) : tab === 4 ? (
                        <p>
                          杯测记录 QC-0{index}　·　
                          {s.released ? "已放行" : "待复核"}
                          <br />
                          放行后允许本批次称重包装。
                        </p>
                      ) : (
                        <div className="plot">
                          <small>豆温　 /　 RoR　　 11:00</small>
                          <Graph />
                        </div>
                      )}
                    </>
                  )}
                  <div className="decision">
                    <span>
                      QC-0{index}　{s.released ? "已放行" : "待审核"}
                    </span>
                    {!s.released ? (
                      action
                    ) : (
                      <button onClick={() => focus(1)}>查看门店 →</button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
          {device === 1 && (
            <div className="screen pad">
              <div className="bar">
                三兄弟咖啡 <span>门店工作台　·　手动模式</span>
              </div>
              <div className="counter">
                <section>
                  <b>商品选择</b>
                  {i === 1 && <p>换豆需重新放行</p>}
                  {options.map((k) => (
                    <button
                      key={k}
                      disabled={i !== 1}
                      aria-pressed={index === k}
                      onClick={() => select(k)}
                    >
                      <img
                        width="54"
                        height="54"
                        loading="lazy"
                        src={beans[k].images[0]}
                        alt=""
                      />
                      {beans[k].name}
                    </button>
                  ))}
                </section>
                <section>
                  <b>称重与规格</b>
                  <label>
                    净重 / g
                    <input
                      aria-label="包装净重克数"
                      type="number"
                      min={grams}
                      max={600}
                      step={grams}
                      value={weight}
                      disabled={i !== 1}
                      onChange={(e) => weigh(e.target.value)}
                    />
                  </label>
                  <div className="sizes">
                    {([100, 150, 200] as const).map((g) => (
                      <button
                        key={g}
                        disabled={i !== 1}
                        aria-pressed={g === grams}
                        onClick={() => size(g)}
                      >
                        {g}g
                      </button>
                    ))}
                  </div>
                  <p>
                    {valid
                      ? +weight / grams + " 袋 · " + grams + " g / 袋"
                      : "请输入整袋重量，最多 600 g"}
                  </p>
                  {i === 1 && (
                    <button
                      className="oper"
                      disabled={!valid}
                      onClick={() => act("pack")}
                    >
                      包装入库
                    </button>
                  )}
                </section>
                <section>
                  <b>订单与结算</b>
                  <p>{s.order || "暂无订单"}</p>
                  <strong>{order[phase]}</strong>
                  <p>
                    {b.name}　{s.order ? "× 1" : ""}
                  </p>
                  <p>可售 {s.available} 袋</p>
                  {i === 3 && (
                    <button className="oper" onClick={() => act("accept")}>
                      门店接单
                    </button>
                  )}
                  {i === 4 && (
                    <>
                      <button className="oper" onClick={() => act("ship")}>
                        模拟结算并发货
                      </button>
                      <button onClick={() => act("cancel")}>取消订单</button>
                    </>
                  )}
                  {i === 5 && <p>出库 1 袋 · 模拟结算完成</p>}
                </section>
              </div>
            </div>
          )}
          {device === 2 && (
            <div className="mobileScene">
              <div className="phone">
                <div className="bar">
                  三兄弟咖啡 <span>•••　◉</span>
                </div>
                <div className="shop">
                  {phone === 0 && (
                    <>
                      <small>今日豆单 · 模拟</small>
                      <button onClick={() => screen(1)}>
                        {photo}
                        <strong>{b.name}　↗</strong>
                      </button>
                      <p>{s.available} 袋可选</p>
                    </>
                  )}
                  {phone === 1 && (
                    <>
                      {photo}
                      <b>{b.name}</b>
                      <p>
                        {b.origin} · {grams}g
                      </p>
                      <p>{b.notes.join(" / ") || "风味待确认"}</p>
                      {i === 2 ? (
                        <button className="oper" onClick={() => act("order")}>
                          模拟下单 · 1 袋
                        </button>
                      ) : (
                        <p>{order[phase]}</p>
                      )}
                    </>
                  )}
                  {phone === 2 && (
                    <>
                      <small>{s.order || "暂无订单"}</small>
                      <h3>{order[phase]}</h3>
                      {s.order && (
                        <p>
                          {b.name} · {grams}g × 1
                        </p>
                      )}
                      {i === 3 && (
                        <button onClick={() => act("cancel")}>取消订单</button>
                      )}
                    </>
                  )}
                  {phone === 3 && (
                    <>
                      <small>批次溯源</small>
                      <h3>{s.parcel || "待包装"}</h3>
                      {s.parcel && (
                        <ol>
                          <li>产地　{b.origin}</li>
                          <li>烘焙　{s.batch}</li>
                          <li>杯测　已放行</li>
                          <li>包装　{grams} g</li>
                          <li>发货　{s.dispatched ? "已发货" : "未发货"}</li>
                        </ol>
                      )}
                    </>
                  )}
                </div>
                <div className="phoneNav">
                  {["豆单", "详情", "订单", "溯源"].map((n, k) => (
                    <button
                      key={n}
                      aria-pressed={phone === k}
                      onClick={() => screen(k)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <small>WECHAT　/　顾客视角</small>
                <h3>{order[phase]}</h3>
                <p>
                  {i === 2
                    ? "点开豆单，再选择模拟下单。"
                    : "从底部导航查看订单或批次记录。"}
                </p>
              </div>
            </div>
          )}
        </div>
        <div className="trail">
          <small>批次链路</small>　{s.trace}　·　已发货 {s.dispatched} 袋
        </div>
      </fieldset>
    </section>
  );
}
