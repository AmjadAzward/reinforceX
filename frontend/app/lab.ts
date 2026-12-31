import type { State } from "./Scene";
export type Config = {
  env: string;
  algo: string;
  layout: string;
  lr: number;
  rollout: number;
  epochs: number;
  ppoClip: number;
  gae: number;
  entropy: number;
  vf: number;
  gradNorm: number;
  tau: number;
  initialSteps: number;
  frequency: number;
  gradients: number;
  targetInterval: number;
  epsilonEnd: number;
  exploreFraction: number;
  sacEntropy: number;
  targetEntropy: number;
  episodes: number;
  tensorboard: boolean;
  steps: number;
  seed: number;
  width: number;
  epsilon: number;
  gamma: number;
  cost: number;
  hazard: number;
  goal: number;
  horizon: number;
  sensors: boolean;
  course: number[];
  obstacle: number;
  bend: number;
  demand: number;
  capacity: number;
  collision: number;
  shaping: number;
  scale: number;
  clip: number;
  noise: number;
  slip: number;
  activation: string;
  layers: number[];
  batch: number;
  buffer: number;
  demo: number[];
  parent: string | null;
  curriculum: string[];
  threshold: number;
};
export type Frame = [State, State | null, number, number[]?];
export type Run = {
  config: Config;
  id: string;
  status: string;
  step: number;
  returns: number[];
  episodeSteps?: number[];
  episodeSeconds?: number[];
  state?: State;
  action?: State;
  reward?: number;
  q?: number[][];
  metadata?: { name: string; notes: string; tags: string; archived: boolean };
  sha256?: string;
  modelBytes?: number;
  evaluationOf?: string;
  parameters?: number;
  network?: { name: string; inputs: number; outputs: number }[];
  archive?: boolean;
  inspection?: Record<string, number | number[]>;
  bufferStats?: { size: number; capacity: number; records: unknown[][] };
  trained?: number[];
  random?: number[];
  trainedReplay?: Frame[];
  randomReplay?: Frame[];
  error?: string;
  seconds?: number;
  updates?: number;
  trainedAgents?: number[][];
  trainedBreakdown?: Record<string, number>[];
  randomBreakdown?: Record<string, number>[];
  trainedSummary?: { sd: number; successes: boolean[]; lengths: number[] };
  fixed?: number[];
  heuristic?: number[];
  stress?: number[];
  shortest?: number[];
  visits?: number[][];
  transitions?: number[][];
  loss?: number[][];
  metrics?: Record<string, number>;
  stages?: { start: number; stop: number; success: number }[];
};
export type Registry = {
  defaults: Config;
  options: Record<string, string[]>;
  sources: Record<string, string>;
  games: string[];
  puzzles: string[];
  teams: string[];
  resources: string[];
  simulations: string[];
  planners: string[];
};
export const tab = ["Q-Learning", "SARSA", "Expected SARSA", "Monte Carlo"];
export const rate = (a: string) =>
  tab.includes(a) || a.endsWith(" Q") ? 0.2 : 0.0003;
export const mean = (x?: number[]) =>
  x?.length ? (x.reduce((a, b) => a + b, 0) / x.length).toFixed(2) : "—";
export const browserMode = process.env.NEXT_PUBLIC_RX_BROWSER === "1";
export async function api(path: string, data?: unknown, method = "POST") {
  if (browserMode)
    return (await import("./browser/client")).browserApi(
      path,
      data,
      method,
    ) as Promise<any>;
  const r = await fetch(
    "/api/" + path,
    data
      ? {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : { cache: "no-store" },
  );
  if (!r.ok) {
    const x = await r.json().catch(() => ({ detail: r.statusText }));
    throw Error(
      Array.isArray(x.detail)
        ? x.detail.map((e: { msg: string }) => e.msg).join(", ")
        : x.detail,
    );
  }
  return r.json();
}
export function maze(seed: number, size = 11) {
  let n = seed;
  const cells = Array.from({ length: size }, () =>
    Array<string>(size).fill("#"),
  );
  const stack = [[0, 0]];
  cells[0][0] = ".";
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const choices = [
      [2, 0],
      [-2, 0],
      [0, 2],
      [0, -2],
    ].filter(([dx, dy]) => cells[y + dy]?.[x + dx] === "#");
    if (!choices.length) {
      stack.pop();
      continue;
    }
    n = (Math.imul(1664525, n) + 1013904223) >>> 0;
    const [dx, dy] = choices[n % choices.length];
    cells[y + dy / 2][x + dx / 2] = cells[y + dy][x + dx] = ".";
    stack.push([x + dx, y + dy]);
  }
  cells[0][0] = "S";
  cells[size - 1][size - 1] = "G";
  return cells.map((r) => r.join("")).join("\n");
}
