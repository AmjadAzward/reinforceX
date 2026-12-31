import { Run, Config, mean } from "../lab";

function exportEpisodes(runs: Run[]) {
  const rows = [
    [
      "run_id",
      "environment",
      "algorithm",
      "seed",
      "training_steps",
      "episode",
      "trained_return",
      "random_return",
      "stress_return",
      "trained_length",
      "trained_success",
    ],
  ];
  for (const r of runs) {
    r.trained?.forEach((reward, i) =>
      rows.push(
        [
          r.id,
          r.config.env,
          r.config.algo,
          r.config.seed,
          r.step,
          i + 1,
          reward,
          r.random?.[i],
          r.stress?.[i],
          r.trainedSummary?.lengths[i],
          r.trainedSummary?.successes[i],
        ].map((v) => String(v ?? "")),
      ),
    );
  }
  const csv = rows
    .map((row) => row.map((x) => '"' + x.replaceAll('"', '""') + '"').join(","))
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "evaluation-episodes.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Comparison({ runs }: { runs: Run[] }) {
  const keys = Object.keys(runs[0].config) as (keyof Config)[];
  const changed = keys.filter(
    (k) => new Set(runs.map((r) => JSON.stringify(r.config[k]))).size > 1,
  );
  return (
    <>
      <footer>
        <h3>Evaluation results</h3>
        <button onClick={() => exportEpisodes(runs)}>
          Export episodes CSV
        </button>
      </footer>
      <div className="scroll">
        <table aria-label="Evaluation results">
          <thead>
            <tr>
              {[
                "Run",
                "Trained",
                "Random",
                "Gain over random",
                "Success",
                "Mean length",
                "Sample SD",
              ].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {runs.map((r) => {
              const stats = r.trainedSummary;
              const gain =
                r.trained?.length && r.random?.length === r.trained.length
                  ? mean(r.trained.map((x, i) => x - r.random![i]))
                  : "—";
              return (
                <tr key={r.id}>
                  <th scope="row">
                    {r.config.algo} · {r.id.slice(0, 6)}
                  </th>
                  <td>{mean(r.trained)}</td>
                  <td>{mean(r.random)}</td>
                  <td>{gain}</td>
                  <td>
                    {stats?.successes.length
                      ? (
                          (100 * stats.successes.filter(Boolean).length) /
                          stats.successes.length
                        ).toFixed(1) + "%"
                      : "—"}
                  </td>
                  <td>{mean(stats?.lengths)}</td>
                  <td>{stats?.sd?.toFixed(2) ?? "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {runs.length > 1 && (
        <details open>
          <summary>Settings that differ ({changed.length})</summary>
          {changed.length ? (
            <div className="scroll">
              <table aria-label="Settings that differ">
                <thead>
                  <tr>
                    <th>Setting</th>
                    {runs.map((r) => (
                      <th key={r.id}>{r.id.slice(0, 6)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {changed.map((k) => (
                    <tr key={k}>
                      <th scope="row">{k}</th>
                      {runs.map((r) => (
                        <td
                          key={r.id}
                          style={{ whiteSpace: "pre-wrap", minWidth: 110 }}
                        >
                          {typeof r.config[k] === "string"
                            ? String(r.config[k])
                            : (JSON.stringify(r.config[k]) ?? "—")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>All settings match.</p>
          )}
        </details>
      )}
    </>
  );
}
