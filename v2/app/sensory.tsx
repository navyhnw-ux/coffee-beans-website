import type { Bean } from "./catalog";
const dimensions = ["香气", "酸质", "甜感", "醇厚度", "余韵"] as const;
type Ratings = Partial<Record<(typeof dimensions)[number], number>>;
// Populate only from verified, comparable cupping sheets on the same ten-point scale.
const verified: Record<string, Ratings> = {};
export function Sensory({ pair }: { pair: Bean[] }) {
  return (
    <section className="sensory">
      <h3>五维杯测</h3>
      <table>
        <thead>
          <tr>
            <th scope="col">维度</th>
            {pair.map((b) => (
              <th key={b.id} scope="col">
                {b.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dimensions.map((label) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {pair.map((b) => {
                const score = verified[b.id]?.[label];
                return (
                  <td key={b.id}>
                    {score === undefined ? (
                      "暂无评分"
                    ) : (
                      <>
                        <meter
                          min={0}
                          max={10}
                          value={score}
                          aria-label={b.name + label}
                        />
                        {score}/10
                      </>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p>缺少同尺度的批次杯测记录，未评分项不计为零。</p>
    </section>
  );
}
