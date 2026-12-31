"use client";
import { useState, useEffect } from "react";
import { sample, time, phases } from "./curve";
// Separate scales: BT 0–250°C; RoR 0–40°C/min.
const y = (value: number, rate: boolean) =>
  227 - (value * 200) / (rate ? 40 : 250);
const plot = (rate: boolean) =>
  Array.from({ length: 45 }, (_, i) => {
    const v = sample(i * 15);
    return (
      (i ? "L" : "M") +
      i * 15 +
      " " +
      y(rate ? v.rate : v.temp, rate).toFixed(1)
    );
  }).join("");
const curves = [plot(false), plot(true)];
export function Graph({ seconds = 660 }: { seconds?: number }) {
  const v = sample(seconds);
  return (
    <svg
      role="img"
      aria-label="模拟豆温，左轴0至250摄氏度；升温速率，右轴0至40摄氏度每分钟"
      viewBox="0 0 660 235"
      preserveAspectRatio="none"
    >
      {[27, 77, 127, 177, 227].map((y) => (
        <path key={y} d={"M0 " + y + "H660"} stroke="#918678" opacity=".35" />
      ))}
      <text x="8" y="18" fill="#f89e59" fontSize="12">
        BT 0–250°C
      </text>
      <text x="652" y="18" textAnchor="end" fill="#7db6aa" fontSize="12">
        RoR 0–40°C/min
      </text>
      <path d="M510 0V227" stroke="#b99d7b" strokeDasharray="4 7" />
      {curves.map((d, i) => (
        <g key={d} color={i ? "#7db6aa" : "#f89e59"}>
          <path d={d} opacity=".33" stroke="currentColor" />
          <path
            d={d}
            stroke="currentColor"
            style={{ clipPath: "inset(0 " + (100 - seconds / 6.6) + "% 0 0)" }}
          />
          <circle
            cx={seconds}
            cy={y(i ? v.rate : v.temp, Boolean(i))}
            r="4"
            fill="currentColor"
          />
        </g>
      ))}
    </svg>
  );
}
export default function Lab({ title }: { title?: string }) {
  const [sec, set] = useState(510),
    [run, play] = useState(false);
  useEffect(() => {
    if (!run) return;
    const timer = setInterval(() => set((t) => Math.min(660, t + 2)), 65);
    const pause = () => {
      if (document.hidden) play(false);
    };
    document.addEventListener("visibilitychange", pause);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [run]);
  useEffect(() => {
    if (sec === 660) play(false);
  }, [sec]);
  const { stage, temp, rate } = sample(sec);
  const go = (t: number) => {
    play(false);
    set(t);
  };
  return (
    <section id="roast" className="lab kiln">
      <div className="sample">
        <img
          key={stage}
          width="512"
          height="512"
          src={"/stage-" + stage + ".webp"}
          alt={phases[stage][1] + "示意"}
          loading="lazy"
        />
      </div>
      <div className="labTitle">
        <small>03　/　ROAST LAB　·　模拟演示</small>
        <h2>{title || "烘焙实验室"}</h2>
        <p>曲线为模拟数据，不作生产建议。</p>
        <p>一爆 08:30　 /　发展 {time(Math.max(0, sec - 510))}</p>
      </div>
      <div className="dial">
        <small>0{stage + 1} / 06</small>
        <strong>{phases[stage][1]}</strong>
        <p>{phases[stage][2]}</p>
      </div>
      <div className="chart">
        <div className="legend">
          <button
            onClick={() => {
              if (sec === 660) set(0);
              play(!run);
            }}
          >
            {run ? "Ⅱ 暂停" : sec === 660 ? "↺ 重播" : "▶ 播放"}
          </button>
          <b>{time(sec)}</b>
          <span>豆温 {temp.toFixed(1)}°C</span>
          <span>RoR {rate.toFixed(1)}°C/min</span>
        </div>
        <Graph seconds={sec} />
        <input
          type="range"
          aria-label="模拟烘焙时间"
          min="0"
          max="660"
          value={sec}
          aria-valuetext={
            time(sec) + " " + phases[stage][1] + " " + temp.toFixed(1) + "°C"
          }
          onChange={(e) => go(+e.target.value)}
        />
        <div className="spread">
          {phases.map(([t, label], i) => (
            <button key={t} aria-pressed={stage === i} onClick={() => go(t)}>
              {label}
              <small>{time(t)}</small>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
