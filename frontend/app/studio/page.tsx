"use client";
import { browserMode } from "../lab";
import { Download } from "../Download";
import { MoveControls } from "./MoveControls";
import { Inspector } from "./Inspector";
import { useState, useEffect } from "react";
import { Activity, Play, SlidersHorizontal, Scan, History } from "lucide-react";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { Scene, State } from "../Scene";
import { Config, Frame, Run, Registry, mean, api, rate, tab } from "../lab";
import { Setup } from "../Setup";
export default function Lab() {
  const [registry, register] = useState<Registry>(),
    [source, attach] = useState<string>(),
    [query, search] = useState(""),
    [speed, pace] = useState(240),
    [human, show] = useState<{
      frames: Frame[];
      done: boolean;
      total: number;
    }>(),
    [sending, send] = useState(false),
    [c, set] = useState<Config>(),
    [run, select] = useState<Run>(),
    [history, list] = useState<Run[]>([]),
    [err, error] = useState(""),
    [index, seek] = useState(0),
    [route, outline] = useState("none"),
    [heat, color] = useState(false),
    [episode, choose] = useState("trained/0"),
    [archive, load] = useState<{
      frames: Frame[];
      components: Record<string, number>[];
    }>(),
    [random, baseline] = useState(false),
    [playing, play] = useState(false);
  const busy = run && !["complete", "failed", "cancelled"].includes(run.status);
  const frames =
    archive?.frames ?? (random ? run?.randomReplay : run?.trainedReplay);
  const frame = frames?.[index];
  const path = "runs/" + run?.id;
  useEffect(() => {
    api("worlds")
      .then((x) => {
        register(x);
        const params = new URLSearchParams(location.search);
        const env = params.get("env") || x.defaults.env;
        const algo = params.get("algo") || x.options[env]?.[0];
        set(
          x.options[env]?.includes(algo)
            ? { ...x.defaults, env, algo, lr: rate(algo) }
            : x.defaults,
        );
        const id = params.get("id");
        if (id && /^[a-f0-9-]+$/.test(id))
          api("runs/" + id)
            .then((d) => {
              select(d);
              set({ ...x.defaults, ...d.config });
            })
            .catch((e) => error(String(e)));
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
    const timer =
      busy && browserMode
        ? setInterval(
            () =>
              api(path)
                .then((x) => {
                  if (alive) select(x);
                })
                .catch((e) => error(String(e))),
            100,
          )
        : undefined;
    const stream =
      busy && !browserMode
        ? new EventSource("/api/" + path + "/events")
        : undefined;
    if (stream) {
      stream.onmessage = (e) => {
        if (alive) select(JSON.parse(e.data));
      };
      stream.onerror = () =>
        api(path)
          .then((x) => {
            if (alive) select(x);
          })
          .catch((e) => error(String(e)));
    }
    return () => {
      alive = false;
      clearInterval(timer);
      stream?.close();
    };
  }, [busy, path]);
  useEffect(() => {
    if (!playing || !frames) return;
    const t = setInterval(() => seek((i) => (i + 1) % frames.length), speed);
    return () => clearInterval(t);
  }, [playing, frames, speed]);
  if (!c || !registry) return <main>{err || "Connecting to worker…"}</main>;
  function change(p: Partial<Config>) {
    set({ ...c!, ...p });
    show(undefined);
    baseline(false);
    choose("trained/0");
    load(undefined);
    color(false);
    select(undefined);
    seek(0);
    play(false);
    error("");
  }
  async function open(url: string, data?: unknown) {
    try {
      const x = await api(url, data);
      select(x);
      attach(undefined);
      set({ ...registry!.defaults, ...x.config });
      baseline(false);
      choose("trained/0");
      load(undefined);
      color(false);
      show(undefined);
      seek(0);
      play(false);
      error("");
    } catch (e) {
      error(String(e));
    }
  }
  async function move(actions: number[] | undefined) {
    if (!actions) {
      show(undefined);
      return;
    }
    send(true);
    try {
      const result = await api("play", {
        config: {
          ...c,
          algo: registry!.options[c!.env][0],
          parent: null,
          curriculum: [],
        },
        actions,
      });
      show(result);
      play(false);
    } catch (e) {
      error(String(e));
    } finally {
      send(false);
    }
  }
  async function loadEpisode(value: string) {
    play(false);
    try {
      const result = await api(path + "/episodes/" + value);
      load(result);
      choose(value);
      seek(0);
      baseline(!value.startsWith("trained/"));
    } catch (e) {
      error(String(e));
    }
  }
  const scores: Record<string, number[] | undefined> = {
    trained: run?.trained,
    random: run?.random,
    stress: run?.stress,
    fixed: run?.fixed,
    heuristic: run?.heuristic,
  };
  const missed = run?.trainedSummary?.successes.findIndex((x) => !x) ?? -1;
  const moves = human?.frames.slice(1).map((f) => Number(f[1])) || [];
  const observed = human?.frames.at(-1) || frame;
  const state = observed?.[0] ?? run?.state;
  const breakdown = (archive?.components ??
    (random ? run?.randomBreakdown : run?.trainedBreakdown))?.[index - 1];
  const team = registry.teams.includes(c.env);
  return (
    <main>
      <section>
        <div>
          <small>WORKSPACE &nbsp; / &nbsp; EXPERIMENTS</small>
          <h1>
            {c.env} <small> / {c.algo}</small>
          </h1>
        </div>
        {source && !busy ? (
          <div>
            <button onClick={() => attach(undefined)}>Detach</button>{" "}
            <button
              className="primary"
              onClick={() => open("runs/" + source + "/evaluate", c)}
            >
              Evaluate saved policy
            </button>
          </div>
        ) : busy ? (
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
      {source && (
        <p>
          Evaluation only · {source.slice(0, 8)}. Adjust the seed, task
          conditions or episode count while keeping the environment type,
          architecture and map dimensions unchanged.
        </p>
      )}
      {run?.evaluationOf && (
        <p>
          Evaluation of{" "}
          <a href={"/studio?id=" + run.evaluationOf}>
            {run.evaluationOf.slice(0, 8)}
          </a>{" "}
          · no training updates
        </p>
      )}
      {(err || run?.error) && <p role="alert">{err || run?.error}</p>}
      <article>
        <aside>
          <h3>
            <SlidersHorizontal />
            Configuration
          </h3>
          <fieldset disabled={!!busy}>
            <Setup c={c} registry={registry} change={change} />
          </fieldset>
        </aside>
        <div className="panel">
          <h3>
            <Activity />
            Environment{" "}
            {run?.visits && ["GridWorld", "FrozenLake-v1"].includes(c.env) && (
              <button onClick={() => color(!heat)}>
                {heat ? "Hide visits" : "Visit heatmap"}
              </button>
            )}{" "}
            <em>{run?.status || "Ready"}</em>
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
              course={c.course}
              obstacle={c.obstacle}
              trajectory={frames
                ?.slice(0, index + 1)
                .map((row) => row[0])
                .filter(Array.isArray)}
              trail={
                route === "shortest"
                  ? run?.shortest
                  : route === "taken"
                    ? frames?.slice(0, index + 1).map((f) => Number(f[0]))
                    : undefined
              }
              layout={c.layout}
              state={state}
              q={random || human ? undefined : run?.q}
              heat={heat ? run?.visits : undefined}
              edit={
                !busy &&
                !human &&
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
          {!busy &&
            (c.env === "GridWorld" ||
              registry.games.includes(c.env) ||
              registry.puzzles.includes(c.env) ||
              (browserMode &&
                ["FrozenLake-v1", "CliffWalking-v1"].includes(c.env))) && (
              <footer>
                {human ? (
                  <>
                    <MoveControls
                      env={c.env}
                      wait={registry.games.includes(c.env)}
                      moves={moves}
                      done={human.done}
                      sending={sending}
                      move={move}
                    />
                    <span>Human {human.total.toFixed(2)}</span>
                    {moves.length > 0 && c.env === "GridWorld" && (
                      <button
                        onClick={() =>
                          change({
                            algo: "Behavior cloning",
                            demo: moves,
                            parent: null,
                            curriculum: [],
                          })
                        }
                      >
                        Use demo
                      </button>
                    )}
                    <button disabled={sending} onClick={() => move(undefined)}>
                      Exit
                    </button>
                  </>
                ) : (
                  <button onClick={() => move([])}>Human play</button>
                )}
              </footer>
            )}
          {!human && run?.shortest && (
            <footer>
              <button
                onClick={() => outline(route === "taken" ? "none" : "taken")}
              >
                Episode path
              </button>
              <button
                onClick={() =>
                  outline(route === "shortest" ? "none" : "shortest")
                }
              >
                Shortest path · {run.shortest.length - 1} moves
              </button>
            </footer>
          )}
          {!human && frames ? (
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
                onClick={() =>
                  pace(speed === 240 ? 60 : speed === 60 ? 600 : 240)
                }
              >
                {speed === 240 ? "1×" : speed === 60 ? "4×" : "0.4×"}
              </button>
              {run?.archive ? (
                <>
                  <select
                    aria-label="Replay episode"
                    style={{ width: "auto", margin: 0 }}
                    value={episode}
                    onChange={(e) => loadEpisode(e.target.value)}
                  >
                    {[
                      "trained",
                      "random",
                      ...(run.stress ? ["stress"] : []),
                      ...(run.fixed ? ["fixed", "heuristic"] : []),
                    ].map((policy) => (
                      <optgroup key={policy} label={policy}>
                        {Array.from({ length: c.episodes }, (_, i) => (
                          <option key={i} value={policy + "/" + i}>
                            {policy} · {i + 1} ·{" "}
                            {scores[policy]?.[i]?.toFixed(2) ?? "—"}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  {run.trained?.length ? (
                    <>
                      <button
                        onClick={() =>
                          loadEpisode(
                            "trained/" +
                              run.trained!.indexOf(Math.max(...run.trained!)),
                          )
                        }
                      >
                        Best return
                      </button>
                      <button
                        onClick={() =>
                          loadEpisode(
                            "trained/" +
                              run.trained!.indexOf(Math.min(...run.trained!)),
                          )
                        }
                      >
                        Worst return
                      </button>
                      {missed >= 0 && (
                        <button
                          onClick={() => loadEpisode("trained/" + missed)}
                        >
                          First failure
                        </button>
                      )}
                    </>
                  ) : null}
                </>
              ) : (
                <button
                  onClick={() => {
                    baseline(!random);
                    seek(0);
                  }}
                >
                  {random ? "Random" : "Trained"} ⇄
                </button>
              )}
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
            Episodes: run?.returns?.length ?? 0,
            Seconds: run?.seconds?.toFixed(2),
            Updates: run?.updates,
            ...(frames && !human
              ? {
                  "Replay return": frames
                    .slice(0, index + 1)
                    .reduce((sum, f) => sum + f[2], 0)
                    .toFixed(2),
                }
              : {}),
            Observation: JSON.stringify(state),
            Action: JSON.stringify(observed ? observed[1] : run?.action),
            Reward: (observed?.[2] ?? run?.reward)?.toFixed(3),
          }).map(([k, v]) => (
            <label key={k}>
              {k}
              <code>{v ?? "—"}</code>
            </label>
          ))}
          {team && observed?.[3] && (
            <label>
              Agent rewards<code>{observed[3].join(" / ")}</code>
            </label>
          )}
          {!human && breakdown && (
            <details>
              <summary>Reward components</summary>
              {Object.entries(breakdown).map(([k, v]) => (
                <label key={k}>
                  {k}
                  <code>{v.toFixed(3)}</code>
                </label>
              ))}
            </details>
          )}
          <h3>
            {team ? "Player 0 · " : ""}Evaluation · mean of {c.episodes}
          </h3>
          <label>
            Trained<span>{mean(run?.trained)}</span>
          </label>
          <label>
            Random<code>{mean(run?.random)}</code>
          </label>
          {run?.trainedSummary && (
            <>
              <label>
                Sample SD<code>{run.trainedSummary.sd.toFixed(2)}</code>
              </label>
              {run.trainedSummary.successes.length > 0 && (
                <label>
                  Goals
                  <code>
                    {run.trainedSummary.successes.filter(Boolean).length} /{" "}
                    {c.episodes}
                  </code>
                </label>
              )}
            </>
          )}
          {run?.trainedAgents && (
            <label>
              Player 1
              <code>{mean(run.trainedAgents.map((row) => row[1]))}</code>
            </label>
          )}
          {run?.stress && (
            <label>
              Stress test<code>{mean(run.stress)}</code>
            </label>
          )}
          {run?.fixed && (
            <>
              <label>
                Fixed<code>{mean(run.fixed)}</code>
              </label>
              <label>
                Heuristic<code>{mean(run.heuristic)}</code>
              </label>
            </>
          )}
          {run?.trained && (
            <footer>
              {browserMode ? (
                <>
                  <Download path={path} model />
                  <Download path={path} />
                </>
              ) : (
                <>
                  <a href={"/api/" + path + "/model"}>↓ Model</a>
                  <a download="report.json" href={"/api/" + path}>
                    ↓ JSON
                  </a>
                  {["pdf", "html", "md", "csv", "training"].map((f) => (
                    <a
                      key={f}
                      download={
                        f === "training" ? "episodes.csv" : "evaluation." + f
                      }
                      href={"/api/" + path + "/export/" + f}
                    >
                      ↓ {f.toUpperCase()}
                    </a>
                  ))}
                </>
              )}
              {run.sha256 && (
                <button
                  onClick={() => {
                    attach(run.id);
                    change({ seed: c.seed + 1 });
                  }}
                >
                  Re-evaluate
                </button>
              )}
              {run.sha256 && (
                <>
                  <button
                    onClick={() =>
                      change({
                        parent: run.id,
                        ...(registry.planners.includes(c.algo) ||
                        c.algo === "Behavior cloning"
                          ? { algo: "Q-Learning", lr: 0.2 }
                          : {}),
                      })
                    }
                  >
                    Fine-tune
                  </button>
                  {tab.includes(c.algo) && run.step >= 2 && (
                    <a href={"/api/" + path + "/midpoint"}>Midpoint</a>
                  )}
                </>
              )}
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
          <input
            placeholder="Search runs"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {history.length ? (
            history
              .filter((x) =>
                [x.config.algo, x.config.env, x.id, x.status]
                  .join(" ")
                  .toLowerCase()
                  .includes(query.toLowerCase()),
              )
              .map((x) => (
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
      {run?.trained && <Inspector key={run.id} run={run} frames={frames} />}
      {run?.transitions && (
        <aside>
          <h3>Experience inspector · sampled training transitions</h3>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {[
                    "Step",
                    "State",
                    "Action",
                    "Reward",
                    "Next",
                    "Terminal",
                    "Limit",
                    "Before",
                    "After",
                    "Next ε",
                  ].map((x) => (
                    <th key={x}>{x}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {run.transitions.map((row) => (
                  <tr key={row[0]}>
                    {row.map((v, i) => (
                      <td key={i}>
                        {typeof v === "number"
                          ? Number(v.toFixed(4))
                          : String(v)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </aside>
      )}
      {run?.stages?.map((s) => (
        <p key={s.start}>
          Curriculum steps {s.start} to {s.stop} · {Math.round(100 * s.success)}
          % success
        </p>
      ))}
      {run?.loss?.length ? (
        <aside>
          <h3>Update loss</h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={run.loss.map(([step, loss]) => ({ step, loss }))}>
              <XAxis dataKey="step" />
              <YAxis />
              <Tooltip />
              <Line dataKey="loss" stroke="#a3e635" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </aside>
      ) : null}
      {run?.metrics && (
        <aside>
          <h3>Last recorded training metrics</h3>
          {Object.entries(run.metrics).map(([k, v]) => (
            <label key={k}>
              {k}
              <code>{v.toFixed(5)}</code>
            </label>
          ))}
        </aside>
      )}
    </main>
  );
}
