import { useState } from "react";
import { Run, Frame } from "../lab";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
export function Inspector({ run, frames }: { run: Run; frames?: Frame[] }) {
  const [state, choose] = useState(0);
  const q = run.q;
  const series = frames?.slice(1).map(([obs, action, reward], i) => ({
    step: i + 1,
    reward,
    action: Array.isArray(action) ? action[0] : action,
    observation: Array.isArray(obs) ? obs[0] : obs,
  }));
  const [metric, select] = useState("reward");
  const buffer = run.bufferStats;
  return (
    <>
      <article className="bottom research">
        <aside>
          <h3>Replay signals · first dimension</h3>
          <footer>
            {["reward", "action", "observation"].map((x) => (
              <button key={x} onClick={() => select(x)}>
                {x}
              </button>
            ))}
          </footer>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={series}>
              <XAxis dataKey="step" />
              <YAxis />
              <Tooltip />
              <Line
                dot={false}
                stroke="#14b8a6"
                dataKey={metric}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </aside>
        <aside>
          <h3>Policy inspector</h3>
          {q && (
            <>
              <label>
                State
                <input
                  type="number"
                  value={state}
                  min={0}
                  max={q.length - 1}
                  onChange={(e) =>
                    choose(
                      Math.max(
                        0,
                        Math.min(q.length - 1, Math.trunc(+e.target.value)),
                      ),
                    )
                  }
                />
              </label>
              <p>
                {run.config.algo === "Behavior cloning"
                  ? "Empirical action frequencies"
                  : "Action values"}{" "}
                · greedy action {q[state].indexOf(Math.max(...q[state]))}
              </p>
              <ResponsiveContainer width="100%" height={154}>
                <BarChart
                  data={q[state].map((value, action) => ({ action, value }))}
                >
                  <XAxis dataKey="action" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#a3e635" />
                </BarChart>
              </ResponsiveContainer>
            </>
          )}
          {run.inspection && (
            <>
              <p>First trained evaluation observation</p>
              {Object.entries(run.inspection).map(([k, v]) => (
                <label key={k}>
                  {k}
                  <code>
                    {[v]
                      .flat()
                      .map((x) => x.toFixed(4))
                      .join(" / ")}
                  </code>
                </label>
              ))}
            </>
          )}
          {run.trainedAgents?.map(([a, b], i) => (
            <label key={i}>
              Episode {i + 1}
              <code>
                {a.toFixed(2)} / {b.toFixed(2)}
              </code>
            </label>
          ))}
          {!q && !run.inspection && !run.trainedAgents && (
            <p>This checkpoint predates policy summaries.</p>
          )}
        </aside>
      </article>
      {run.network && (
        <aside>
          <h3>
            Instantiated policy · {run.parameters?.toLocaleString()} trainable
            parameters
          </h3>
          {run.network.map((layer) => (
            <label key={layer.name}>
              {layer.name}
              <code>
                {layer.inputs} → {layer.outputs}
              </code>
            </label>
          ))}
        </aside>
      )}
      {buffer && (
        <aside>
          <h3>
            Experience replay · {buffer.size} / {buffer.capacity} slots
          </h3>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {[
                    "Slot",
                    "Observation",
                    "Action",
                    "Reward",
                    "Next observation",
                    "Terminal",
                    "Timeout",
                  ].map((k) => (
                    <th key={k}>{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {buffer.records.map((row) => (
                  <tr key={String(row[0])}>
                    {row.map((v, i) => (
                      <td key={i}>{JSON.stringify(v)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </aside>
      )}
    </>
  );
}
