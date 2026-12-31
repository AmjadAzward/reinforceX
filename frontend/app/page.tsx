"use client";
import { useState, useEffect } from "react";
import {
  Activity,
  Play,
  SlidersHorizontal,
  Scan,
  History,
  Boxes,
} from "lucide-react";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { Scene, State } from "./Scene";
type Config = {
  env: string;
  algo: string;
  layout: string;
  lr: number;
  steps: number;
  seed: number;
  width: number;
  epsilon: number;
  gamma: number;
  cost: number;
  hazard: number;
  goal: number;
};
type Frame = [State, State | null, number];
type Run = {
  config: Config;
  id: string;
  status: string;
  step: number;
  returns: number[];
  state?: State;
  action?: State;
  reward?: number;
  q?: number[][];
  trained?: number[];
  random?: number[];
  trainedReplay?: Frame[];
  randomReplay?: Frame[];
  error?: string;
};
const mean = (x?: number[]) =>
  x ? (x.reduce((a, b) => a + b, 0) / x.length).toFixed(2) : "—";
async function api(path: string, data?: unknown) {
  const r = await fetch(
    "/api/" + path,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : { cache: "no-store" },
  );
  const body = await r.json();
  if (!r.ok) throw Error(JSON.stringify(body.detail));
  return body;
}
export default function Lab() {
  const [worlds, setWorlds] = useState<Record<string, string[]>>({}),
    [c, set] = useState<Config>(),
    [run, select] = useState<Run>(),
    [history, list] = useState<Run[]>([]),
    [err, error] = useState(""),
    [index, seek] = useState(0),
    [random, baseline] = useState(false),
    [playing, play] = useState(false);
  const busy = run && !["complete", "failed", "cancelled"].includes(run.status);
  const frames = random ? run?.randomReplay : run?.trainedReplay;
  const frame = frames?.[index];
  const path = "runs/" + run?.id;
  useEffect(() => {
    api("worlds")
      .then((x) => {
        setWorlds(x.options);
        set(x.defaults);
      })
      .catch((e) => error(String(e)));
  }, []);
  useEffect(() => {
    let alive = true;
    api("runs")
      .then((x) => {
        if (alive) list(x);
      })
      .catch((e) => error(String(e)));
    const t = busy
      ? setInterval(
          () =>
            api(path)
              .then((x) => {
                if (alive) select(x);
              })
              .catch((e) => error(String(e))),
          300,
        )
      : undefined;
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [busy, path]);
  useEffect(() => {
    if (!playing || !frames) return;
    const t = setInterval(() => seek((i) => (i + 1) % frames.length), 240);
    return () => clearInterval(t);
  }, [playing, frames]);
  if (!c) return <main>{err || "Connecting to worker…"}</main>;
  function change(p: Partial<Config>) {
    set({ ...c!, ...p });
    select(undefined);
    seek(0);
    play(false);
    error("");
  }
  async function open(url: string, data?: unknown) {
    try {
      const x = await api(url, data);
      select(x);
      set(x.config);
      seek(0);
      play(false);
      error("");
    } catch (e) {
      error(String(e));
    }
  }
  const deep = ["PPO", "DQN", "A2C", "SAC", "TD3"].includes(c.algo);
  const fields = [
    "steps",
    "seed",
    "lr",
    "gamma",
    ...(deep ? ["width"] : []),
    ...(!deep || c.algo === "DQN" ? ["epsilon"] : []),
    ...(c.env === "GridWorld" ? ["goal", "cost", "hazard"] : []),
  ] as (keyof Config)[];
  const state = frame?.[0] ?? run?.state;
  return (
    <main>
      <header>
        <Boxes color="#a3e635" size={32} />
        <strong>
          Reinforce<span>X</span>
        </strong>
        <small> / &nbsp; Training Studio</small>
        <em>● &nbsp; CPU · LOCAL</em>
      </header>
      <section>
        <div>
          <small>WORKSPACE &nbsp; / &nbsp; EXPERIMENTS</small>
          <h1>
            {c.env} <small> / {c.algo}</small>
          </h1>
        </div>
        {busy ? (
          <div>
            <button
              onClick={() =>
                open(
                  path + (run.status === "paused" ? "/resume" : "/pause"),
                  {},
                )
              }
            >
              {run.status === "paused" ? "Resume" : "Pause"}
            </button>{" "}
            <button onClick={() => open(path + "/cancel", {})}>Cancel</button>
          </div>
        ) : (
          <button className="primary" onClick={() => open("runs", c)}>
            <Play size={16} /> Start training
          </button>
        )}
      </section>
      {(err || run?.error) && <p role="alert">{err || run?.error}</p>}
      <article>
        <aside>
          <h3>
            <SlidersHorizontal />
            Configuration
          </h3>
          <fieldset disabled={!!busy}>
            Environment
            <select
              value={c.env}
              onChange={(e) => {
                const env = e.target.value,
                  algo = worlds[env][0];
                change({ env, algo, lr: algo === "Q-Learning" ? 0.2 : 0.0003 });
              }}
            >
              {Object.keys(worlds).map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            Algorithm
            <select
              value={c.algo}
              onChange={(e) =>
                change({
                  algo: e.target.value,
                  lr: ["DQN", "A2C", "PPO", "SAC", "TD3"].includes(
                    e.target.value,
                  )
                    ? 0.0003
                    : 0.2,
                })
              }
            >
              {worlds[c.env].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            {fields.map((k) => (
              <label key={k}>
                {k === "lr" ? "Learning rate" : k}
                <input
                  type="number"
                  step="any"
                  value={c[k]}
                  onChange={(e) => change({ [k]: Number(e.target.value) })}
                />
              </label>
            ))}
            {c.env === "GridWorld" && (
              <details>
                <summary>Edit map</summary>
                <textarea
                  value={c.layout}
                  onChange={(e) => change({ layout: e.target.value })}
                />
                S start · G goal · # wall · X hazard · . floor
              </details>
            )}
          </fieldset>
        </aside>
        <div className="panel">
          <h3>
            <Activity />
            Environment <em>{run?.status || "Ready"}</em>
            <button
              title="Fullscreen"
              onClick={(e) =>
                e.currentTarget.parentElement?.parentElement?.requestFullscreen()
              }
            >
              <Scan />
            </button>
          </h3>
          <div className="stage">
            <Scene
              env={c.env}
              layout={c.layout}
              state={state}
              q={random ? undefined : run?.q}
              edit={
                !busy &&
                c.env === "GridWorld" &&
                /^([SGX.#]+\n)+[SGX.#]+$/.test(c.layout) &&
                c.layout
                  .split("\n")
                  .every((x) => x.length === c.layout.split("\n")[0].length)
                  ? (layout) => change({ layout })
                  : undefined
              }
            />
          </div>
          {frames ? (
            <footer>
              <button onClick={() => play(!playing)}>
                {playing ? "Pause" : "Replay"}
              </button>
              <input
                type="range"
                min={0}
                max={frames.length - 1}
                value={index}
                onChange={(e) => seek(+e.target.value)}
              />
              {index}/{frames.length - 1}
              <button
                onClick={() => {
                  baseline(!random);
                  seek(0);
                }}
              >
                {random ? "Random" : "Trained"} ⇄
              </button>
            </footer>
          ) : (
            <footer>
              {c.env === "GridWorld"
                ? "Click floor cells to cycle walls and hazards."
                : "Observation preview begins during training."}
            </footer>
          )}
        </div>
        <aside>
          <h3>
            <Scan />
            Agent inspector
          </h3>
          {Object.entries({
            Steps: run?.step ?? 0,
            Episodes: run?.returns.length ?? 0,
            Observation: JSON.stringify(state),
            Action: JSON.stringify(frame ? frame[1] : run?.action),
            Reward: (frame?.[2] ?? run?.reward)?.toFixed(3),
          }).map(([k, v]) => (
            <label key={k}>
              {k}
              <code>{v ?? "—"}</code>
            </label>
          ))}
          <h3>Evaluation · mean of 10</h3>
          <label>
            Trained<span>{mean(run?.trained)}</span>
          </label>
          <label>Random{mean(run?.random)}</label>
          {run?.trained && (
            <footer>
              <a href={"/api/" + path + "/model"}>↓ Model</a>
              <a download="report.json" href={"/api/" + path}>
                ↓ Report
              </a>
            </footer>
          )}
        </aside>
      </article>
      <article className="bottom">
        <aside>
          <h3>
            <Activity />
            Episode return
          </h3>
          {run?.returns.length ? (
            <ResponsiveContainer width="100%" height={190}>
              <LineChart
                data={run.returns.map((reward, i) => ({
                  episode: i + 1,
                  reward,
                }))}
              >
                <XAxis dataKey="episode" />
                <YAxis />
                <Tooltip contentStyle={{ background: "#121c25" }} />
                <Line
                  dataKey="reward"
                  stroke="#14b8a6"
                  isAnimationActive={false}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p>Completed episodes will appear here.</p>
          )}
        </aside>
        <aside>
          <h3>
            <History />
            Experiments · evaluation mean
          </h3>
          {history.length ? (
            history.map((x) => (
              <button
                className="row"
                disabled={!!busy}
                key={x.id}
                onClick={() => open("runs/" + x.id)}
              >
                {x.config.env} / {x.config.algo} · {x.step}
                <span>{x.trained ? mean(x.trained) : x.status}</span>
              </button>
            ))
          ) : (
            <p>No saved experiments yet.</p>
          )}
        </aside>
      </article>
    </main>
  );
}
