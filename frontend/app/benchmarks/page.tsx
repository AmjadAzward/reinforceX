"use client";
import { useState } from "react";
import { api, tab } from "../lab";
export default function Benchmarks() {
  const [methods, set] = useState(tab.slice(0, 2)),
    [steps, budget] = useState(5000),
    [seeds, seed] = useState("42,43"),
    [rates, rate] = useState("0.2"),
    [error, fail] = useState(""),
    [sending, send] = useState(false),
    [ids, list] = useState<string[]>([]);
  async function submit(proxy = false) {
    send(true);
    fail("");
    list([]);
    try {
      const configs = proxy
        ? [
            { algo: tab[0], steps, cost: 1, goal: 1, seed: 42, noise: 0.2 },
            {
              algo: tab[0],
              steps,
              cost: -0.05,
              goal: 10,
              seed: 42,
              noise: 0.2,
            },
          ]
        : methods.flatMap((algo) =>
            seeds
              .split(",")
              .map(Number)
              .flatMap((seed) =>
                rates
                  .split(",")
                  .map(Number)
                  .map((lr) => ({ algo, steps, seed, lr })),
              ),
          );
      if (!configs.length || configs.length > 8)
        throw Error("Choose between one and eight trials.");
      for (const c of configs) {
        const r = await api("runs", c);
        list((current) => [...current, r.id]);
      }
    } catch (e) {
      fail(String(e));
    } finally {
      send(false);
    }
  }
  return (
    <main>
      <section>
        <h1>GridWorld benchmarks</h1>
        <a href="/dashboard">Compare results →</a>
      </section>
      <article className="bottom research">
        <aside>
          <h3>Matched training budgets</h3>
          <fieldset disabled={sending}>
            {tab.map((x) => (
              <label key={x}>
                {x}
                <input
                  type="checkbox"
                  checked={methods.includes(x)}
                  onChange={() =>
                    set(
                      methods.includes(x)
                        ? methods.filter((a) => a !== x)
                        : [...methods, x],
                    )
                  }
                />
              </label>
            ))}
            <label>
              Steps per trial
              <input
                type="number"
                value={steps}
                onChange={(e) => budget(+e.target.value)}
              />
            </label>
            <label>
              Seeds
              <input value={seeds} onChange={(e) => seed(e.target.value)} />
            </label>
            <label>
              Learning rates
              <input value={rates} onChange={(e) => rate(e.target.value)} />
            </label>
            <p>
              Separate values with commas. The worker runs one job at a time.
              Reserve new seeds for final testing after tuning.
            </p>
            <button className="primary" onClick={() => submit()}>
              Queue sweep
            </button>
          </fieldset>
        </aside>
        <aside>
          <h3>Reward hacking experiment</h3>
          <p>
            The objective is to reach the flag. Give the agent one point for
            every step and one at the flag. Compare this with a step cost of
            0.05 and ten points for reaching the flag.
          </p>
          <p>
            Both policies use Q-learning and seed 42. Inspect goal counts and
            replays in the studio. Their reward scales differ, so a larger
            return alone cannot establish success.
          </p>
          <footer>
            <button disabled={sending} onClick={() => submit(true)}>
              Train both incentives
            </button>
          </footer>
        </aside>
      </article>
      {error && <p role="alert">{error}</p>}
      {ids.map((id, i) => (
        <a key={id} className="row" href={"/studio?id=" + id}>
          Trial {i + 1} · {id}
        </a>
      ))}
    </main>
  );
}
