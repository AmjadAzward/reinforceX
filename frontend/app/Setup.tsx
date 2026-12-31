import { Config, Registry, rate, maze, tab } from "./lab";
type Props = {
  c: Config;
  registry: Registry;
  change: (p: Partial<Config>) => void;
};
export function Setup({ c, registry: r, change }: Props) {
  const grid = c.env === "GridWorld",
    team = r.teams.includes(c.env),
    game = r.games.includes(c.env),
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
      {!clone && number("steps", plan ? "Max sweeps" : "Steps")}
      {number("seed")}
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
      {grid && (
        <details>
          <summary>Maze builder</summary>
          <button
            onClick={() => change({ layout: maze(c.seed), curriculum: [] })}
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
      {c.env === "DriveLab" && number("bend")}
      {(grid || game || res || r.simulations.includes(c.env)) &&
        number("horizon")}
      <label>
        TensorBoard
        <input
          type="checkbox"
          checked={c.tensorboard}
          onChange={(e) => change({ tensorboard: e.target.checked })}
        />
      </label>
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
