"use client";
import { useReducer } from "react";
import { transition, transitions, snapshot, type Action } from "./batch";
const labels = {
  release: "放行批次",
  pack: "包装入库",
  order: "下单一袋",
  accept: "门店接单",
  ship: "确认发货",
  cancel: "取消订单",
  reset: "重置演示",
};
const states = {
  pending: "待杯测放行",
  released: "待包装",
  packed: "可下单",
  reserved: "待接单",
  accepted: "备货中",
  shipped: "已发货",
  cancelled: "已取消",
};
export default function OS() {
  const [phase, dispatch] = useReducer(transition, "pending");
  const s = snapshot(phase);
  function actions(...keys: Action[]) {
    return keys
      .filter((k) => Object.hasOwn(transitions[phase], k))
      .map((k) => (
        <button key={k} onClick={() => dispatch(k)}>
          {labels[k]} ↗
        </button>
      ));
  }
  return (
    <section className="part os" id="os">
      <small>06　/　COFFEE OS　 ·　独立模拟</small>
      <h2>从一炉豆，到一张订单。</h2>
      <p className="status" aria-live="polite">
        批次 {s.batch}　 /　{states[phase]}　·　可售 {s.available} 袋
      </p>
      <div className="devices">
        <div className={phase === "pending" ? "active" : ""}>
          <small>01　WEB　 /　 生产</small>
          <strong>{s.released ? "已放行" : "待放行"}</strong>
          <p>熟豆余量　{s.bulk} g</p>
          <p>已包装　{s.packaged} × 200 g</p>
          {actions("release")}
        </div>
        <div
          className={
            ["released", "reserved", "accepted"].includes(phase) ? "active" : ""
          }
        >
          <small>02　iPad　 /　 门店</small>
          <strong>在库 {s.onHand} 袋</strong>
          <p>
            预留 {s.reserved}　 /　已发货 {s.dispatched}
          </p>
          <p>{s.parcel || "等待包装批号"}</p>
          {actions("pack", "accept", "ship")}
        </div>
        <div className={phase === "packed" ? "active" : ""}>
          <small>03　小程序　 /　 顾客</small>
          <strong>
            {s.order ? states[phase] : s.packaged ? "可购买" : "未上架"}
          </strong>
          <p>
            订单数　{s.order ? 1 : 0}　/　{s.order || "未下单"}
          </p>
          <p>{s.order ? "订单规格　200 g × 1" : "单袋规格　200 g"}</p>
          {actions("order", "cancel")}
        </div>
      </div>
      <div className="trace">
        <div>
          <small>批次追溯　/　{s.parcel ? "模拟码已关联" : "待生成"}</small>
          <p>{s.trace}</p>
        </div>
        <button onClick={() => dispatch("reset")}>↺ 重置演示</button>
      </div>
    </section>
  );
}
