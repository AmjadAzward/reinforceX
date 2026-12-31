import { SavedSetups } from "./SavedSetups";
import { useState } from "react";
import { browserMode, api, Config, Registry, rate, maze, tab } from "./lab";
type Props = {
  c: Config;
  registry: Registry;
  change: (p: Partial<Config>) => void;
};
export function Setup({ c, registry: r, change }: Props) {
  const [size, resize] = useState(11),
    [message, notify] = useState("");
  const grid = c.env === "GridWorld",
    team = r.teams.includes(c.env),
    game = r.games.includes(c.env) || r.puzzles.includes(c.env),
    res = r.resources.includes(c.env),
    plan = r.planners.includes(c.algo),
    table = tab.includes(c.algo),
    clone = c.algo === "Behavior cloning",
    deep = !plan && !table && !clone && !team;
  const number = (k: keyof Config, label?: string) => (
    <label key={k}>
      {label || k}
      <input
        type="number"
        step="any"
        value={Number(c[k])}
        onChange={(e) => change({ [k]: Number(e.target.value) })}
      />
    </label>
  );
  return (
    <>
      Environment
      <select
        aria-label="Environment"
        value={c.env}
        onChange={(e) => {
          const env = e.target.value,
            algo = r.options[env][0];
          change({
            ...r.defaults,
            env,
            algo,
            lr: rate(algo),
            steps: c.steps,
            seed: c.seed,
          });
        }}
      >
        {Object.keys(r.options).map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      Algorithm
      <select
        aria-label="Algorithm"
        value={c.algo}
        onChange={(e) =>
          change({
            algo: e.target.value,
            lr: rate(e.target.value),
            parent: null,
            curriculum: [],
          })
        }
      >
        {r.options[c.env].map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      <small>{r.sources[c.algo]}</small>
      {!plan && !clone && (
        <details>
          <summary>Training presets</summary>
          {["Quick", "Balanced", "Research"].map((preset, i) => (
            <button
              key={preset}
              onClick={() =>
                change({
                  width: [16, 32, 64][i],
                  steps: [1024, 5000, 25000][i],
                  layers: [],
                  seed: 42,
                  lr: rate(c.algo),
                  batch: 32,
                  rollout: 32,
                })
              }
            >
              {preset}
            </button>
          ))}
          <button
            onClick={() =>
              change({
                ...r.defaults,
                env: c.env,
                algo: c.algo,
                lr: rate(c.algo),
              })
            }
          >
            Reset defaults
          </button>
        </details>
      )}
      {["DQN", "PPO", "SAC", "TD3", "DDPG"].includes(c.algo) && (
        <details>
          <summary>Optimization</summary>
          {c.algo === "PPO" ? (
            <>
              {number("rollout")}
              {number("batch")}
              {number("epochs")}
              {number("ppoClip", "Clip range")}
              {number("gae", "GAE λ")}
              {number("entropy")}
              {number("vf", "Value weight")}
              {number("gradNorm", "Gradient norm")}
            </>
          ) : (
            <>
              {number("initialSteps", "Learning starts")}
              {["SAC", "DQN"].includes(c.algo) && (
                <>
                  {number("frequency", "Train every")}
                  {number("gradients", "Gradient steps")}
                </>
              )}
              {c.algo === "DQN" ? (
                <>
                  {number("targetInterval", "Target interval")}
                  {number("epsilonEnd", "Final ε")}
                  {number("exploreFraction", "Explore fraction")}
                </>
              ) : (
                number("tau")
              )}
              {c.algo === "SAC" && (
                <>
                  {number("sacEntropy", "Entropy weight")}
                  {number("targetEntropy", "Target entropy")}
                  <small>Zero selects automatic entropy settings.</small>
                </>
              )}
            </>
          )}
        </details>
      )}
      <SavedSetups config={c} apply={change} />
      <details>
        <summary>Experiment JSON</summary>
        <a
          download="experiment.json"
          href={
            "data:application/json;charset=utf-8," +
            encodeURIComponent(JSON.stringify(c, null, 2))
          }
        >
          Download settings
        </a>
        <input
          style={{ width: "100%" }}
          type="file"
          accept=".json"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
              if (file.size > 65536) throw Error("Maximum size is 64 KiB");
              const config = await api(
                "validate",
                JSON.parse(await file.text()),
              );
              change(config);
              notify("Validated and imported");
            } catch (e) {
              notify(String(e));
            }
          }}
        />
        <button
          onClick={() =>
            api("validate", c)
              .then(() => notify("Configuration valid"))
              .catch((e) => notify(String(e)))
          }
        >
          Validate
        </button>
        <p>{message}</p>
      </details>
      {!clone && number("steps", plan ? "Max sweeps" : "Steps")}
      {number("seed")}
      {number("episodes", "Eval episodes")}
      {!plan && !clone && number("lr", "Learning rate")}
      {!clone && number("gamma")}
      {(table || c.algo.endsWith("DQN") || c.algo.endsWith(" Q")) &&
        number("epsilon")}
      {(deep || c.algo === "Independent PPO") && (
        <details>
          <summary>Architecture</summary>
          {number("width")}
          {deep && (
            <>
              Hidden layers (comma separated)
              <input
                key={JSON.stringify(c.layers)}
                placeholder="Default · two equal layers"
                defaultValue={c.layers.join(",")}
                onBlur={(e) =>
                  change({
                    layers: e.target.value
                      ? e.target.value.split(",").map(Number)
                      : [],
                  })
                }
              />
              <select
                value={c.activation}
                onChange={(e) => change({ activation: e.target.value })}
              >
                {["ReLU", "Tanh", "ELU"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              {[
                "DQN",
                "Double DQN",
                "Dueling DQN",
                "TD3",
                "SAC",
                "DDPG",
              ].includes(c.algo) && (
                <>
                  {number("batch")}
                  {number("buffer")}
                </>
              )}
            </>
          )}
        </details>
      )}
      {r.puzzles.includes(c.env) && (
        <>
          {number("slip", "Random move chance")}
          {number("collision")}
        </>
      )}
      {grid && (
        <details>
          <summary>Maze builder</summary>
          <label>
            Side length
            <select value={size} onChange={(e) => resize(+e.target.value)}>
              {[5, 7, 9, 11, 13, 15, 17, 19].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <p>Drag a tile onto the map</p>
          {["S", "G", "#", "X", "."].map((t) => (
            <span
              className="tile"
              key={t}
              draggable
              onDragStart={(e) => e.dataTransfer.setData("text/plain", t)}
            >
              {t}
            </span>
          ))}
          {number("slip", "Random move chance")}
          <button
            onClick={() =>
              change({ layout: maze(c.seed, size), curriculum: [] })
            }
          >
            Generate maze
          </button>
          <textarea
            value={c.layout}
            onChange={(e) => change({ layout: e.target.value })}
          />
          S start · G goal · # wall · X hazard · . floor
          {table && (
            <>
              <h4>Curriculum</h4>Enter same-size maps separated by a blank line.
              The final stage uses the main map.
              <textarea
                key={c.curriculum.join("|")}
                defaultValue={c.curriculum.join("\n\n")}
                onBlur={(e) =>
                  change({
                    curriculum: e.target.value
                      .trim()
                      .split(/\n\n+/)
                      .filter(Boolean),
                  })
                }
              />
              {number("threshold")}
            </>
          )}
        </details>
      )}
      {(grid || game || c.env === "DriveLab" || c.env.endsWith(" arm")) && (
        <details>
          <summary>Reward Studio</summary>
          {number("goal")}
          {number("cost")}
          {!c.env.endsWith(" arm") && number("hazard")}
          {grid && (
            <>
              {number("collision")}
              {number("shaping")}
              {number("scale")}
              {number("clip")}
              <small>
                Potential uses negative Manhattan distance. Divide by scale,
                then clip if positive.
              </small>
              <button onClick={() => change({ cost: 1, goal: 1 })}>
                Survival incentive
              </button>{" "}
              <button onClick={() => change({ cost: -0.05, goal: 10 })}>
                Goal incentive
              </button>
            </>
          )}
        </details>
      )}
      {res && (
        <>
          {number("capacity")}
          {number("demand")}
        </>
      )}
      {c.env === "DriveLab" && (
        <details open>
          <summary>Track editor</summary>
          <label>
            Ray sensors
            <input
              type="checkbox"
              checked={c.sensors}
              onChange={(e) => change({ sensors: e.target.checked })}
            />
          </label>
          {number("obstacle", "Obstacle at")}
          <small>Distance 1–95, or zero for no obstacle.</small>
          <button
            onClick={() =>
              change({ course: c.course.length ? [] : [0, 3, -3, 3, -3, 0] })
            }
          >
            {c.course.length ? "Use generated track" : "Edit checkpoints"}
          </button>
          {c.course.length
            ? c.course.map((x, i) => (
                <label key={i}>
                  {i * 20} · {x}
                  <input
                    type="range"
                    min={-10}
                    max={10}
                    value={x}
                    onChange={(e) =>
                      change({
                        course: c.course.map((v, j) =>
                          i === j ? +e.target.value : v,
                        ),
                      })
                    }
                  />
                </label>
              ))
            : number("bend")}
        </details>
      )}
      {(grid || game || res || r.simulations.includes(c.env)) &&
        number("horizon")}
      {!browserMode && (
        <label>
          TensorBoard
          <input
            type="checkbox"
            checked={c.tensorboard}
            onChange={(e) => change({ tensorboard: e.target.checked })}
          />
        </label>
      )}
      {!team && number("noise", "Stress probability")}
      {clone && (
        <small>
          {c.demo.length} recorded actions. Use human play to record a grid
          demonstration.
        </small>
      )}
      {c.parent && (
        <button onClick={() => change({ parent: null })}>
          Detach parent {c.parent.slice(0, 8)}
        </button>
      )}
    </>
  );
}
