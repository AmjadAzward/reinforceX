import { useState } from "react";
import {
  Line,
  LineChart,
  Legend,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { api } from "../lab";
import katex from "katex";
import "katex/dist/katex.min.css";
const topics = [
  [
    "Markov decision process",
    "The state summarizes what matters for the next transition. A policy maps that state to an action distribution. The environment responds with a reward and a new state.",
    "s_{t+1} \\sim P(\\cdot\\mid s_t,a_t)",
  ],
  [
    "Discounted return",
    "Monte Carlo control estimates action values from complete sampled returns. Here γ discounts later rewards.",
    "G_t=\\sum_{k=0}^{T-t-1}\\gamma^k r_{t+k+1}",
  ],
  [
    "Bellman equation",
    "State value averages action values under the policy. Action value includes the reward for choosing an action and the discounted value of its successor.",
    "V^\\pi(s)=\\sum_a\\pi(a|s)Q^\\pi(s,a)",
  ],
  [
    "Temporal difference learning",
    "Q-learning uses a greedy bootstrap. Set the bootstrap to zero when the transition terminates.",
    "Q\\gets Q+\\alpha(r+\\gamma\\max_{a'}Q(s',a')-Q)",
  ],
  [
    "Policy gradients",
    "REINFORCE increases the log probability of actions in proportion to sampled returns. Actor-critic methods use a learned baseline to estimate the advantage.",
    "A^\\pi(s,a)=Q^\\pi(s,a)-V^\\pi(s)",
  ],
  [
    "Experience replay",
    "DQN reuses sampled transitions and estimates future values with a lagged target network. The samples need not come from the current greedy policy.",
    "y=r+\\gamma(1-d)\\max_{a'}Q_{\\mathrm{target}}(s',a')",
  ],
  [
    "PPO clipping",
    "The probability ratio ρ compares the updated policy with the collection policy. PPO clips the surrogate objective to limit incentives for large changes.",
    "\\min(\\rho A,\\operatorname{clip}(\\rho,1-\\epsilon,1+\\epsilon)A)",
  ],
  [
    "Maximum entropy",
    "Soft actor-critic balances expected reward and policy entropy. Entropy can encourage exploration without ensuring good coverage.",
    "\\mathbb E[r+\\alpha\\mathcal H(\\pi(\\cdot|s))]",
  ],
];
type Result = Record<
  string,
  { curve: number[][]; reward: number; pulls: number[] }
>;
export function Bandits() {
  const [prob, input] = useState("0.2,0.5,0.7"),
    [seed, set] = useState(42),
    [results, show] = useState<Result>(),
    [err, fail] = useState(""),
    [epsilon, explore] = useState(0.1);
  return (
    <>
      <aside>
        <h3>Explore versus exploit · Bernoulli bandits</h3>
        <fieldset>
          <label>
            Arm probabilities
            <input value={prob} onChange={(e) => input(e.target.value)} />
          </label>
          <label>
            Seed
            <input
              type="number"
              value={seed}
              onChange={(e) => set(+e.target.value)}
            />
          </label>
          <label>
            ε
            <input
              type="number"
              value={epsilon}
              min={0}
              max={1}
              step={0.05}
              onChange={(e) => explore(+e.target.value)}
            />
          </label>
          <button
            className="primary"
            onClick={() => {
              fail("");
              show(undefined);
              api("bandits", {
                seed,
                epsilon,
                probabilities: prob.split(",").map(Number),
              })
                .then(show)
                .catch((e) => fail(String(e)));
            }}
          >
            Compare 500 pulls
          </button>
          {err && <p role="alert">{err}</p>}
          <p>
            Every strategy sees the same potential reward for each arm at each
            time. Cumulative pseudo-regret sums the expected reward missed by
            choosing a lower-probability arm.
          </p>
          {results && (
            <>
              <ResponsiveContainer width="100%" height={270}>
                <LineChart>
                  <XAxis type="number" dataKey="pull" domain={[1, 500]} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  {Object.entries(results).map(([name, r], i) => (
                    <Line
                      key={name}
                      name={name}
                      data={r.curve.map(([pull, regret]) => ({ pull, regret }))}
                      dataKey="regret"
                      dot={false}
                      stroke={["#38bdf8", "#fb7185", "#14b8a6", "#a3e635"][i]}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
              {Object.entries(results).map(([name, r]) => (
                <label key={name}>
                  {name}
                  <code>
                    {r.reward} rewards · pulls {r.pulls.join(" / ")}
                  </code>
                </label>
              ))}
            </>
          )}
        </fieldset>
      </aside>
      <aside>
        <h3>Equations and assumptions</h3>
        {topics.map(([title, explanation, formula]) => (
          <details key={title}>
            <summary>{title}</summary>
            <p>{explanation}</p>
            <div
              className="scroll"
              dangerouslySetInnerHTML={{
                __html: katex.renderToString(formula, { displayMode: true }),
              }}
            />
          </details>
        ))}
      </aside>
    </>
  );
}
