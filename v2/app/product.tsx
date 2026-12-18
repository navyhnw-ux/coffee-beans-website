"use client";
import { detail } from "./live";
import Link from "next/link";
import { useState, useEffect } from "react";
import type { Bean } from "./catalog";
import { Sensory } from "./sensory";
import dynamic from "next/dynamic";
const Photos = dynamic(() => import("./photos"));
export function Info({ bean: b }: { bean: Bean }) {
  return (
    <div className="facts">
      <h3>{b.name}</h3>
      <p>{b.origin}</p>
      <p>历史风味　{b.notes.join("、") || "待确认"}</p>
      <p>烘焙　{b.roast || "待确认"}</p>
      <p>处理法　{b.process || "待确认"}</p>
      <p>冲煮　{b.brew || "待确认"}</p>
      <p>
        适合谁　
        {b.brew
          ? b.brew + "爱好者"
          : b.notes.length
            ? "偏爱" + b.notes.slice(0, 2).join("、") + "风味的人（历史档案）"
            : "暂无依据"}
      </p>
      <p>
        规格与售价　{b.spec}{" "}
        {b.price ? "¥" + (b.price / 100).toFixed(2) : "请咨询工作室"}
      </p>
    </div>
  );
}
export function Product({ bean: b, beans }: { bean: Bean; beans: Bean[] }) {
  const [copy, status] = useState("复制链接");
  const next = beans[(beans.indexOf(b) + 1) % beans.length];
  return (
    <section className="part product">
      <a href={"/coffee/#" + b.id}>← 返回豆单</a>
      <div className="productView">
        <Photos bean={b} />
        <div>
          <small>
            {b.kind}　 /　 {b.id.toUpperCase()}
          </small>
          <Info bean={b} />
          <p>
            冲煮建议　
            {b.brew
              ? "优先尝试" +
                b.brew +
                "。记录每次研磨与注水变化，比较冷却后的风味。"
              : "尚无已确认的冲煮方式，请向工作室索取当批建议。"}
          </p>
          <p>图片为示意，批次、海拔和供应以工作室确认为准。</p>
          <div className="productActions">
            <Link
              prefetch={false}
              className="primary"
              href="/wholesale/#partner"
            >
              咨询订购 ↗
            </Link>
            <a href={"/compare/?a=" + b.id}>选另一款对比</a>
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(location.href);
                  status("链接已复制");
                } catch {
                  status("请复制地址栏链接");
                }
              }}
            >
              {copy}
            </button>
          </div>
        </div>
      </div>
      <a className="nextBean" href={detail(next.id)}>
        下一款　{next.name}　→
      </a>
    </section>
  );
}
export function Compare({ beans }: { beans: Bean[] }) {
  const [keys, set] = useState([beans[0].id, beans[1].id]);
  useEffect(() => {
    const p = new URLSearchParams(location.search),
      a = beans.find((x) => x.id === p.get("a")) || beans[0],
      b =
        beans.find((x) => x.id === p.get("b") && x !== a) ||
        beans.find((x) => x !== a)!;
    set([a.id, b.id]);
  }, [beans]);
  const pair = keys.map((id) => beans.find((b) => b.id === id)!);
  return (
    <section className="part sideBy">
      <small>COFFEE　/　COMPARE</small>
      <h2>两支豆，并排看。</h2>
      <div className="duo">
        {pair.map((b, i) => (
          <div key={i}>
            <select
              aria-label={i ? "第二款" : "第一款"}
              value={b.id}
              onChange={(e) => {
                const next = keys.slice();
                next[i] = e.target.value;
                set(next);
                history.replaceState(
                  null,
                  "",
                  "?a=" + next[0] + "&b=" + next[1],
                );
              }}
            >
              {beans.map((x) => (
                <option key={x.id} value={x.id} disabled={x.id === keys[1 - i]}>
                  {x.name}
                </option>
              ))}
            </select>
            <a href={detail(b.id)}>
              <img
                src={b.images[0]}
                width="310"
                height="310"
                alt={b.name + "详情"}
              />
            </a>
            <Info bean={b} />
          </div>
        ))}
      </div>
      <Sensory pair={pair} />
      <Link prefetch={false} className="primary" href="/coffee/">
        回到豆单 →
      </Link>
    </section>
  );
}
