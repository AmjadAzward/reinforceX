"use client";
import { useState, useEffect } from "react";
import { Scene } from "./Scene";
import { browserMode, api, Registry, Run, mean } from "./lab";
export default function Home() {
  const [registry, set] = useState<Registry>(),
    [run, show] = useState<Run>(),
    [i, seek] = useState(0),
    [error, fail] = useState("");
  const active =
    run && !["complete", "failed", "cancelled"].includes(run.status);
  useEffect(() => {
    api("worlds")
      .then(set)
      .catch((e) => fail(String(e)));
  }, []);
  useEffect(() => {
    if (!active) return;
    const t = setInterval(
      () =>
        api("runs/" + run.id)
          .then(show)
          .catch((e) => fail(String(e))),
      400,
    );
    return () => clearInterval(t);
  }, [active, run?.id]);
  useEffect(() => {
    const n = run?.trainedReplay?.length;
    if (!n) return;
    const t = setInterval(() => seek((x) => (x + 1) % n), 300);
    return () => clearInterval(t);
  }, [run]);
  const layout = registry?.defaults.layout;
  return (
    <main>
      <div className="hero">
        <div>
          <small>REINFORCEMENT LEARNING LABORATORY</small>
          <h1>
            Learn. Adapt.
            <br />
            <span>Evolve.</span>
          </h1>
          <p>
            Build an environment, design the rewards and watch a policy learn.
            Run reproducible experiments on your CPU.
          </p>
          <a className="primary" href="/studio">
            Open training studio →
          </a>{" "}
          <a href="/learn">Read the guide</a>
        </div>
        <div className="panel">
          <h3>
            GridWorld <em>{run?.status || "Q-Learning"}</em>
          </h3>
          <div className="stage">
            {layout && (
              <Scene
                layout={layout}
                env="GridWorld"
                q={run?.q}
                state={run?.trainedReplay?.[i]?.[0] ?? run?.state}
              />
            )}
          </div>
          <footer>
            {run?.trained ? (
              <a href={"/studio?id=" + run.id}>
                Evaluation mean {mean(run.trained)} · Inspect run →
              </a>
            ) : (
              <button
                disabled={!!active || !registry}
                onClick={() =>
                  api("runs", {})
                    .then(show)
                    .catch((e) => fail(String(e)))
                }
              >
                {active
                  ? "Training…"
                  : browserMode
                    ? "Train 5,000 steps in browser"
                    : "Train 5,000 steps on the server"}
              </button>
            )}
          </footer>
        </div>
      </div>
      {(error || run?.error) && <p role="alert">{error || run?.error}</p>}
      <section>
        <h2>Environment library</h2>
        <small>{Object.keys(registry?.options || {}).length} TASKS</small>
      </section>
      <div className="library">
        {registry &&
          Object.entries(registry.options).map(([env, methods]) => (
            <a
              className="panel"
              key={env}
              href={"/studio?env=" + encodeURIComponent(env)}
            >
              <strong>{env} ↗</strong>
              <small>{methods.join(" · ")}</small>
            </a>
          ))}
      </div>
      <footer>
        {browserMode ? (
          "ReinforceX · Browser edition · MIT"
        ) : (
          <>
            MIT · Gymnasium · PettingZoo · PyTorch · Stable-Baselines3{" "}
            <a href="https://github.com/AmjadAzward/reinforceX">GitHub</a>
          </>
        )}
      </footer>
    </main>
  );
}
