// Editorial path, never generated from temperature telemetry. Nodes indicate reading progress.
export function RoastLine({
  current,
  total,
  label,
}: {
  current: number;
  total: number;
  label: string;
}) {
  const progress = Math.min(1, Math.max(0, current / Math.max(1, total - 1)));
  const point = (t: number) => [
    8 + 584 * t,
    10 + 42 * (1 - Math.exp(-13 * t)) - 47 * Math.pow(t, 1.05),
  ];
  const [x, y] = point(progress);
  const path = Array.from({ length: 121 }, (_, i) =>
    point(i / 120).join(","),
  ).join(" ");
  return (
    <figure className="roastLine">
      <svg viewBox="0 0 600 64" fill="none" stroke="currentColor" aria-hidden>
        {Array.from({ length: 49 }, (_, i) => (
          <path
            key={i}
            opacity=".32"
            d={`M${8 + (i * 584) / 48} 64v-${i % 6 ? 3 : 8}`}
          />
        ))}
        <polyline points={path} strokeWidth="1.6" opacity=".3" />
        <polyline
          points={path}
          strokeWidth="2"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset={1 - progress}
        />
        {Array.from({ length: total }, (_, i) => {
          const [a, b] = point(i / (total - 1));
          return (
            <circle
              key={i}
              cx={a}
              cy={b}
              r="3"
              fill="currentColor"
              opacity={i <= current ? 1 : 0.5}
            />
          );
        })}
        <circle cx={x} cy={y} r="6" strokeWidth="1.4" />
      </svg>
      <figcaption>
        <span>{label}</span>
        <span>轨迹示意 · 非实测</span>
      </figcaption>
    </figure>
  );
}
