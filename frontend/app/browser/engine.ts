import type { Run, Frame } from "../lab";
import { random, world, teams, move } from "./world";
type Episode = {
  frames: Frame[];
  components: Record<string, number>[];
  win: boolean;
  scores: number[];
  parts: Record<string, number>;
};
export type Job = Run & {
  traces?: Record<string, Episode[]>;
  model?: number[][][];
};
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const best = (xs: number[]) => xs.indexOf(Math.max(...xs));
export async function train(run: Job) {
  const c = run.config,
    team = teams.includes(c.env),
    race = c.env === teams[1],
    clone = c.algo === "Behavior cloning",
    mc = c.algo === "Monte Carlo",
    rng = random(c.seed),
    start = performance.now();
  const layouts = [...c.curriculum, c.layout];
  let stage = 0,
    env = world(c, layouts[0]);
  const count = team ? 5 : 4;
  const table = () =>
    Array.from({ length: team ? 625 : env.size }, () =>
      Array<number>(count).fill(0),
    );
  const q = [table()];
  if (c.algo === "Independent Q") q.push(table());
  const visits = table();
  function episode(
    mode: "train" | "trained" | "random" | "stress",
    seed = 0,
  ): Episode {
    const learning = mode === "train",
      rand = learning ? rng : random(seed),
      dynamics = learning ? rng : random(seed + 1000000),
      corners = [0, 4, 20, 24];
    let cells = team
      ? [
          corners.splice(Math.floor(rand() * 4), 1)[0],
          corners[Math.floor(rand() * 3)],
        ]
      : [env.start];
    const state = () => (team ? cells : cells[0]);
    const rows = () =>
      cells.map((s, i) => q[i % q.length][team ? s * 25 + cells[1 - i] : s]);
    const frames: Frame[] = [[state(), null, 0]],
      components: Record<string, number>[] = [],
      parts: Record<string, number> = {},
      scores = cells.map(() => 0);
    const history: [number[], number, number][] = [];
    function choose(row: number[]) {
      const eps =
        mode === "random"
          ? 1
          : learning
            ? c.epsilon * (1 - run.step / c.steps)
            : mode === "stress"
              ? c.noise
              : 0;
      return rand() < eps ? Math.floor(rand() * count) : best(row);
    }
    let actions = rows().map(choose),
      win = false;
    const limit = team ? 50 : env.horizon;
    for (let i = 0; i < limit; i++) {
      const current = rows();
      if (learning && clone) actions = [c.demo[i]];
      if (learning && !team) visits[cells[0]][actions[0]]++;
      let rewards: number[], done: boolean, component: Record<string, number>;
      if (team) {
        cells = cells.map((s, j) => move(s, actions[j], 5, 5));
        const [a, b] = cells.map((x) => Number(x === 12)),
          r = a + b === 2 ? 10 : 0.1 * (a + b) - 0.15;
        rewards = race ? [a - b, b - a] : [r, r];
        done = race ? a + b > 0 : a + b === 2;
        win = race ? a > b : done;
        component = { reward: rewards[0] };
      } else {
        const t = env.step(cells[0], actions[0], dynamics);
        cells = [t.n];
        done = t.done;
        win = t.win;
        rewards = [t.r];
        component = t.parts;
      }
      done ||= i + 1 === limit;
      rewards.forEach((r, j) => (scores[j] += r));
      const next = rows(),
        following = next.map(choose);
      if (learning) {
        run.step++;
        run.state = state();
        run.action = team ? actions : actions[0];
        run.reward = rewards[0];
        current.forEach((row, j) => {
          const a = actions[j],
            r = rewards[j],
            n = next[j],
            eps = c.epsilon * (1 - run.step / c.steps);
          if (clone) {
            row[a]++;
            return;
          }
          if (mc) {
            history.push([row, a, r]);
            return;
          }
          const v =
            c.algo === "SARSA"
              ? n[following[j]]
              : c.algo === "Expected SARSA"
                ? (1 - eps) * Math.max(...n) + (eps * sum(n)) / count
                : Math.max(...n);
          row[a] += c.lr * (r + (done ? 0 : c.gamma * v) - row[a]);
        });
        if (
          (!clone && run.step >= c.steps) ||
          (clone && run.step >= c.demo.length)
        )
          break;
      } else {
        frames.push([
          state(),
          team ? actions : actions[0],
          rewards[0],
          team ? rewards : undefined,
        ]);
        components.push(component);
        for (const [k, v] of Object.entries(component))
          parts[k] = (parts[k] || 0) + v;
      }
      if (done) break;
      actions = following;
    }
    let g = 0;
    for (const [row, a, r] of history.reverse()) {
      g = r + c.gamma * g;
      row[a] += c.lr * (g - row[a]);
    }
    return { frames, components, parts, scores, win };
  }
  run.episodeSteps = [];
  run.episodeSeconds = [];
  let last = 0,
    wins: number[] = [];
  while (run.step < (clone ? c.demo.length : c.steps)) {
    if (run.step - last >= 500 || run.status === "paused") {
      last = run.step;
      do {
        await new Promise((resolve) => setTimeout(resolve, 10));
      } while (run.status === "paused");
    }
    if (run.status === "cancelled") return;
    const result = episode("train");
    run.returns.push(result.scores[0]);
    run.episodeSteps.push(run.step);
    run.episodeSeconds.push((performance.now() - start) / 1000);
    wins.push(+result.win);
    if (wins.length > 10) wins.shift();
    if (
      stage < layouts.length - 1 &&
      ((wins.length === 10 && sum(wins) / 10 >= c.threshold) ||
        run.step >= (c.steps * (stage + 1)) / layouts.length)
    ) {
      env = world(c, layouts[++stage]);
      wins = [];
    }
  }
  env = world(c);
  const evaluate = (mode: "trained" | "random" | "stress") =>
    Array.from({ length: c.episodes }, (_, i) =>
      episode(mode, c.seed + 100000 + i),
    );
  const trained = evaluate("trained"),
    baseline = evaluate("random");
  run.traces = { trained, random: baseline };
  if (c.noise && !team) {
    const stress = evaluate("stress");
    run.traces.stress = stress;
    run.stress = stress.map((e) => e.scores[0]);
  }
  run.archive = true;
  run.model = q;
  if (!team) {
    run.q = q[0];
    run.visits = visits;
    run.shortest = env.shortest;
  } else run.trainedAgents = trained.map((e) => e.scores);
  run.trained = trained.map((e) => e.scores[0]);
  run.random = baseline.map((e) => e.scores[0]);
  run.trainedReplay = trained[0].frames;
  run.randomReplay = baseline[0].frames;
  run.trainedBreakdown = trained[0].components;
  run.randomBreakdown = baseline[0].components;
  const avg = sum(run.trained) / c.episodes;
  run.trainedSummary = {
    sd: Math.sqrt(
      sum(run.trained.map((x) => (x - avg) ** 2)) / (c.episodes - 1),
    ),
    lengths: trained.map((e) => e.frames.length - 1),
    successes: trained.map((e) => e.win),
  };
  run.seconds = (performance.now() - start) / 1000;
}
export function bandits({
  seed,
  epsilon,
  probabilities: p,
}: {
  seed: number;
  epsilon: number;
  probabilities: number[];
}) {
  if (
    p.length < 2 ||
    p.length > 20 ||
    p.some((x) => !(x >= 0 && x <= 1)) ||
    !(epsilon >= 0 && epsilon <= 1)
  )
    throw Error("Use 2–20 probabilities and epsilon between zero and one");
  const draws = random(seed),
    outcomes = Array.from({ length: 500 }, () => p.map((x) => +(draws() < x)));
  return Object.fromEntries(
    ["Random", "Epsilon-greedy", "UCB", "Thompson"].map((name, m) => {
      const rng = random(seed + 1),
        pulls = p.map(() => 0),
        wins = [...pulls];
      function gamma(n: number) {
        let x = 0;
        for (let i = 0; i < n; i++) x -= Math.log(1 - rng());
        return x;
      }
      let reward = 0,
        regret = 0;
      const curve = outcomes.map((row, t) => {
        const a =
          !m || (m === 1 && rng() < epsilon)
            ? Math.floor(rng() * p.length)
            : best(
                pulls.map((n, i) => {
                  if (m === 3) {
                    const x = gamma(wins[i] + 1);
                    return x / (x + gamma(n - wins[i] + 1));
                  }
                  if (!n) return Infinity;
                  return (
                    wins[i] / n +
                    (m === 2 ? Math.sqrt((2 * Math.log(t + 1)) / n) : 0)
                  );
                }),
              );
        pulls[a]++;
        wins[a] += row[a];
        reward += row[a];
        regret += Math.max(...p) - p[a];
        return [t + 1, regret, reward];
      });
      return [name, { curve, reward, pulls }];
    }),
  );
}
