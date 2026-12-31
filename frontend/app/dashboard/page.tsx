"use client";
import { Comparison } from "./Comparison";
import { browserMode } from "../lab";
import { Download } from "../Download";
import { useEffect, useState } from "react";
import { Run, api, mean } from "../lab";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
export default function Dashboard() {
  const [runs, set] = useState<Run[]>([]),
    [sys, system] = useState<Record<string, string | number | boolean>>({}),
    [axis, align] = useState("episode"),
    [smooth, toggleSmooth] = useState(false),
    [editing, edit] = useState<Run>(),
    [archived, toggle] = useState(false),
    [q, search] = useState(""),
    [err, fail] = useState(""),
    [selected, pick] = useState<Run[]>([]);
  async function refresh() {
    try {
      set(await api("runs"));
      system(await api("system"));
    } catch (e) {
      fail(String(e));
    }
  }
  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 4000);
    return () => clearInterval(t);
  }, []);
  async function action(fn: () => Promise<void>) {
    try {
      fail("");
      await fn();
      await refresh();
    } catch (e) {
      fail(String(e));
    }
  }
  const colors = ["#a3e635", "#14b8a6", "#38bdf8", "#fb7185"];
  return (
    <main>
      <section>
        <h1>Experiment dashboard</h1>
        <a className="primary" href="/studio">
          New experiment
        </a>
      </section>
      <div className="library">
        {Object.entries(sys).map(([key, value]) => (
          <div className="panel" key={key}>
            <small>{key}</small>
            <strong>{String(value)}</strong>
          </div>
        ))}
      </div>
      {err && <p role="alert">{err}</p>}
      {selected.length > 0 && (
        <aside>
          <Comparison runs={selected} />
          <h3>Episode returns · up to four runs</h3>
          <footer>
            <select
              aria-label="Chart alignment"
              value={axis}
              style={{ width: "auto" }}
              onChange={(e) => align(e.target.value)}
            >
              <option value="episode">Episode</option>
              <option value="steps">Training steps</option>
              <option value="seconds">Elapsed seconds</option>
            </select>
            <label>
              Overlay trailing 10-episode mean
              <input
                type="checkbox"
                checked={smooth}
                onChange={(e) => toggleSmooth(e.target.checked)}
              />
            </label>
          </footer>
          {axis !== "episode" && selected.some((r) => !r.episodeSteps) && (
            <p>
              Older runs without timing metadata appear only in episode view.
            </p>
          )}
          <ResponsiveContainer width="100%" height={240}>
            <LineChart>
              <XAxis
                dataKey="episode"
                type="number"
                domain={["dataMin", "dataMax"]}
              />
              <YAxis />
              <Tooltip />
              <Legend />
              {selected.flatMap((r, i) => {
                const stamps =
                  axis === "steps"
                    ? r.episodeSteps
                    : axis === "seconds"
                      ? r.episodeSeconds
                      : undefined;
                if (axis !== "episode" && !stamps) return [];
                const name = r.config.algo + " " + r.id.slice(0, 6);
                const data = r.returns.map((reward, j) => ({
                  episode: stamps?.[j] ?? j + 1,
                  reward,
                  average:
                    r.returns
                      .slice(Math.max(j - 9, 0), j + 1)
                      .reduce((a, b) => a + b, 0) / Math.min(j + 1, 10),
                }));
                return (smooth ? ["reward", "average"] : ["reward"]).map(
                  (key) => (
                    <Line
                      key={r.id + key}
                      name={name + " " + key}
                      data={data}
                      dataKey={key}
                      stroke={colors[i]}
                      strokeDasharray={key === "average" ? "5 3" : undefined}
                      dot={false}
                      isAnimationActive={false}
                    />
                  ),
                );
              })}
            </LineChart>
          </ResponsiveContainer>
          {selected.map((r) => (
            <details key={r.id}>
              <summary>
                {r.config.env} · {r.config.algo} · {r.id.slice(0, 6)} · mean{" "}
                {mean(r.trained)}
              </summary>
              <pre>{JSON.stringify(r.config, null, 2)}</pre>
            </details>
          ))}
          <p>
            Check reward definitions, tasks, seeds and budgets before comparing
            scores.
          </p>
        </aside>
      )}
      <section>
        <h2>Jobs and models</h2>
        <label>
          Archived
          <input
            type="checkbox"
            checked={archived}
            onChange={(e) => toggle(e.target.checked)}
          />
        </label>
        <input
          placeholder="Filter runs"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
      </section>
      {editing && (
        <aside>
          <h3>Edit experiment · {editing.id.slice(0, 8)}</h3>
          <form
            key={editing.id}
            onSubmit={(e) => {
              e.preventDefault();
              const values = new FormData(e.currentTarget);
              action(async () => {
                await api(
                  "runs/" + editing.id,
                  {
                    ...Object.fromEntries(values),
                    archived: values.has("archived"),
                  },
                  "PATCH",
                );
                edit(undefined);
              });
            }}
          >
            <fieldset>
              <label>
                Name
                <input
                  name="name"
                  maxLength={100}
                  defaultValue={editing.metadata?.name}
                />
              </label>
              <label>
                Tags
                <input
                  name="tags"
                  maxLength={200}
                  defaultValue={editing.metadata?.tags}
                />
              </label>
              Notes
              <textarea
                name="notes"
                maxLength={2000}
                defaultValue={editing.metadata?.notes}
              />
              <label>
                Archive
                <input
                  type="checkbox"
                  name="archived"
                  defaultChecked={editing.metadata?.archived}
                />
              </label>
              {editing.sha256 && (
                <p>
                  Model · {editing.modelBytes} bytes · SHA-256{" "}
                  <code>{editing.sha256}</code>
                </p>
              )}
              <button type="submit">Save details</button>{" "}
              <button type="button" onClick={() => edit(undefined)}>
                Close
              </button>
            </fieldset>
          </form>
        </aside>
      )}
      <aside>
        <table>
          <thead>
            <tr>
              {[
                "Compare",
                "Experiment",
                "Seed",
                "Steps",
                "Trained",
                "Random",
                "Status",
                "Manage",
              ].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {runs
              .filter((r) => !!r.metadata?.archived === archived)
              .filter((r) =>
                [
                  r.id,
                  r.metadata?.name,
                  r.metadata?.tags,
                  r.metadata?.notes,
                  r.config.env,
                  r.status,
                  r.config.algo,
                ]
                  .join(" ")
                  .toLowerCase()
                  .includes(q.toLowerCase()),
              )
              .map((r) => {
                const path = "runs/" + r.id,
                  checked = selected.some((x) => x.id === r.id),
                  active = !["complete", "failed", "cancelled"].includes(
                    r.status,
                  );
                return (
                  <tr key={r.id}>
                    <td>
                      <input
                        type="checkbox"
                        aria-label={"Compare " + r.id}
                        checked={checked}
                        disabled={
                          r.status !== "complete" ||
                          (!checked && selected.length >= 4)
                        }
                        onChange={() =>
                          action(async () => {
                            if (checked)
                              pick(selected.filter((x) => x.id !== r.id));
                            else pick([...selected, await api(path)]);
                          })
                        }
                      />
                    </td>
                    <td>
                      <a href={"/studio?id=" + r.id}>
                        {r.metadata?.name || r.config.env} · {r.config.algo} ·{" "}
                        {r.id.slice(0, 6)}
                      </a>
                    </td>
                    <td>{r.config.seed}</td>
                    <td>{r.step}</td>
                    <td>{mean(r.trained)}</td>
                    <td>{mean(r.random)}</td>
                    <td>{r.status}</td>
                    <td>
                      {!active && (
                        <button onClick={() => edit(r)}>Details</button>
                      )}{" "}
                      {r.trained &&
                        (browserMode ? (
                          <Download path={path} model />
                        ) : (
                          <a href={"/api/" + path + "/model"}>Model ↓ </a>
                        ))}
                      {active ? (
                        <button
                          onClick={() =>
                            action(() => api(path + "/cancel", {}))
                          }
                        >
                          Cancel
                        </button>
                      ) : (
                        <button
                          onClick={() =>
                            confirm(
                              "Delete this experiment and its saved weights?",
                            ) &&
                            action(async () => {
                              await api(path, {}, "DELETE");
                              pick(selected.filter((x) => x.id !== r.id));
                            })
                          }
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
        {!runs.length && (
          <p>Start a run in the studio to populate this table.</p>
        )}
      </aside>
    </main>
  );
}
