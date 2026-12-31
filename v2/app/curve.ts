// Illustrative heat-up only. RoR is the analytic derivative of the same curve, per minute.
export const phases = [
  [0, "生豆", "观察生豆的青绿色与表面纹理。"],
  [90, "脱水", "水分逐渐散失，豆色开始变浅。"],
  [244, "转黄", "颜色由黄转褐，烘烤香气逐渐显现。"],
  [510, "一爆", "豆体膨胀，出现清脆的爆裂声。"],
  [545, "发展", "从一爆到出豆，观察颜色和升温速率。"],
  [660, "出豆", "结束加热，进入冷却与杯测环节。"],
] as const;
export const time = (t: number) =>
  String(Math.floor(t / 60)).padStart(2, "0") +
  ":" +
  String(t % 60).padStart(2, "0");
export function sample(t: number) {
  const decay = Math.exp(-t / 355);
  return {
    temp: 22 + 218 * (1 - decay),
    rate: ((218 * 60) / 355) * decay,
    stage: phases.filter(([start]) => start <= t).length - 1,
  };
}
