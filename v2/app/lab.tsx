"use client";
import { useState } from "react";
const num = (n: number) => String(n).padStart(2, "0");
const titles = ["生豆", "脱水", "转黄", "一爆", "发展", "出豆"];
const temps = [22, 102, 148, 192, 203, 210];
export default function Lab({ opening = false }: { opening?: boolean }) {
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
