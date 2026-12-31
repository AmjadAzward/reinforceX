"use client";
import { browserMode } from "../lab";
import { Bandits } from "./Bandits";
import { useState } from "react";
import { api } from "../lab";
export default function Learn() {
  const [values, set] = useState([0.2, 0.97, 0, -0.05, 5, 0.9]),
    [end, terminal] = useState(false),
    [response, show] = useState("");
  const [lr, gamma, prior, reward, next, eps] = values;
  const target = reward + (end ? 0 : gamma * next),
    delta = target - prior;
  return (
    <main>
      <section>
        <h1>Learning laboratory</h1>
        <a href="/studio">Open GridWorld →</a>
      </section>
      <article className="bottom research">
        <aside>
          <h3>One Q-learning update · calculator</h3>
          <fieldset>
            {[
              "Learning rate α",
              "Discount γ",
              "Current Q",
              "Reward",
              "Best next Q",
              "Exploration ε",
            ].map((name, i) => (
              <label key={name}>
                {name} · {values[i]}
                <input
                  type="range"
                  min={[0, 1, 5].includes(i) ? 0 : -10}
                  max={[0, 1, 5].includes(i) ? 1 : 10}
                  step={0.01}
                  value={values[i]}
                  onChange={(e) =>
                    set(values.map((x, j) => (i === j ? +e.target.value : x)))
                  }
                />
              </label>
            ))}
            <label>
              Terminal transition
              <input
                type="checkbox"
                checked={end}
                onChange={(e) => terminal(e.target.checked)}
              />
            </label>
            <label>
              Target · r + γ max Q′<code>{target.toFixed(4)}</code>
            </label>
            <label>
              TD error · target − Q<code>{delta.toFixed(4)}</code>
            </label>
            <label>
              New Q · Q + αδ<code>{(prior + lr * delta).toFixed(4)}</code>
            </label>
            <label>
              Greedy action probability
              <code>{((1 - eps + eps / 4) * 100).toFixed(2)}%</code>
            </label>
          </fieldset>
          <p>
            With four actions and deterministic tie breaking, random exploration
            can pick the greedy action too. At a terminal transition the future
            contribution vanishes.
          </p>
        </aside>
        <aside>
          <h3>Experiments to try</h3>
          <p>
            <a href="/studio">Inspect a policy.</a> Train GridWorld and hover
            over arrows for values ordered up, right, down and left. Compare the
            trace with the random replay. The table below the scene shows
            sampled updates.
          </p>
          <p>
            <a href="/benchmarks">Test incentives.</a> Train both reward
            definitions. Count goal arrivals. A policy can collect rewards
            without doing what you intended.
          </p>
          <p>
            <a href="/studio?env=GridWorld&algo=Behavior%20cloning">
              Teach by demonstration.
            </a>{" "}
            Use Human play, make several moves and select Use demo. Unvisited
            states have no examples. Errors can compound when a policy enters
            unfamiliar states.
          </p>
          <p>
            <a href="/studio?env=Team%20rendezvous">Train a team.</a> Both
            players must occupy the center together. Compare with Beacon race,
            where only one player can win. Equal or opposite rewards follow from
            the rules.
          </p>
          <p>
            Changing demands, dynamics or action noise can expose brittle
            policies. Try multiple training seeds. Simulated safety and success
            do not establish real-world readiness. Monitor CPU and memory while
            training.
          </p>
        </aside>
      </article>
      <Bandits />
      <aside>
        <h3>{browserMode ? "Browser data" : "API playground · local reads"}</h3>
        <footer>
          {["worlds", "runs", "system"].map((path) => (
            <button
              key={path}
              onClick={() =>
                api(path)
                  .then((x) => show(JSON.stringify(x, null, 2)))
                  .catch((e) => show(String(e)))
              }
            >
              {!browserMode && "GET /api/"}
              {path}
            </button>
          ))}
        </footer>
        <pre className="scroll">{response}</pre>
      </aside>
    </main>
  );
}
