import defaults from "./defaults.json";
import type { Config, Frame, Registry } from "../lab";
import { tab } from "../lab";

const puzzles = ["Key and door", "Moving barrier", "Collect gems"];
export const teams = ["Team rendezvous", "Beacon race"];
const methods = ["Independent Q", "Shared Q"];
const clone = "Behavior cloning";
export const registry: Registry = {
  defaults,
  puzzles,
  teams,
  games: [],
  resources: [],
  simulations: [],
  planners: [],
  options: {
    GridWorld: [...tab, clone],
    "FrozenLake-v1": tab,
    "CliffWalking-v1": tab,
    ...Object.fromEntries(puzzles.map((x) => [x, tab])),
    ...Object.fromEntries(teams.map((x) => [x, methods])),
  },
  sources: Object.fromEntries(
    [...tab, ...methods, clone].map((a) => [
      a,
      "ReinforceX · Browser · TypeScript",
    ]),
  ),
};
export function random(seed: number) {
  let n = seed | 0;
  return () => {
    n = (n + 0x6d2b79f5) | 0;
    let x = Math.imul(n ^ (n >>> 15), 1 | n);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
const bounds: Partial<Record<keyof Config, [number, number, boolean?]>> = {
  steps: [1, 100000, true],
  seed: [0, 1e7, true],
  horizon: [10, 900, true],
  episodes: [2, 50, true],
  lr: [1e-10, 1],
  gamma: [0, 1],
  epsilon: [0, 1],
  slip: [0, 1],
  noise: [0, 1],
  threshold: [0, 1],
  goal: [-100, 100],
  hazard: [-100, 100],
  cost: [-10, 10],
  collision: [-100, 100],
  shaping: [-10, 10],
  scale: [0.01, 100],
  clip: [0, 1000],
};
function validateMap(layout: string) {
  if (typeof layout !== "string" || layout.length > 420)
    throw Error("Invalid map size");
  const rows = layout.split("\n"),
    w = rows[0].length;
  if (
    rows.length < 2 ||
    rows.length > 20 ||
    w < 2 ||
    w > 20 ||
    rows.some((r) => r.length !== w || /[^SGX.#]/.test(r)) ||
    layout.split("S").length !== 2 ||
    !shortest(layout)
  )
    throw Error("Use a rectangular map with one start and a reachable goal");
  return [rows.length, w].join("x");
}
export function config(raw: Partial<Config>): Config {
  const c = { ...defaults, ...raw };
  if (
    !Object.hasOwn(registry.options, c.env) ||
    !registry.options[c.env].includes(c.algo)
  )
    throw Error("Select a browser-supported environment and method");
  for (const [k, [lo, hi, int]] of Object.entries(bounds)) {
    const v = c[k as keyof Config];
    if (
      typeof v !== "number" ||
      !Number.isFinite(v) ||
      v < lo ||
      v > hi ||
      (int && !Number.isInteger(v))
    )
      throw Error(
        k +
          " must be " +
          (int ? "an integer " : "") +
          "between " +
          lo +
          " and " +
          hi,
      );
  }
  const size = validateMap(c.layout);
  if (
    !Array.isArray(c.curriculum) ||
    c.curriculum.length > 5 ||
    c.curriculum.some((x) => validateMap(x) !== size) ||
    (c.curriculum.length && (!tab.includes(c.algo) || c.env !== "GridWorld"))
  )
    throw Error("Use at most five same-size GridWorld curriculum stages");
  if (
    !Array.isArray(c.demo) ||
    c.demo.length > 900 ||
    c.demo.some((a) => !Number.isInteger(a) || a < 0 || a > 3) ||
    (c.algo === clone && !c.demo.length)
  )
    throw Error("Record a grid demonstration first");
  if (JSON.stringify(c).length > 65536) throw Error("Configuration too large");
  return c;
}
export function move(cell: number, a: number, w: number, h: number) {
  const x = (cell % w) + [0, 1, 0, -1, 0][a],
    y = Math.floor(cell / w) + [-1, 0, 1, 0, 0][a];
  return x >= 0 && x < w && y >= 0 && y < h ? y * w + x : cell;
}
function shortest(layout: string) {
  const tiles = layout.replaceAll("\n", ""),
    w = layout.split("\n")[0].length,
    start = tiles.indexOf("S");
  const paths = new Map([[start, [start]]]);
  for (const [s, path] of paths) {
    if (tiles[s] === "G") return path;
    for (let a = 0; a < 4; a++) {
      const n = move(s, a, w, tiles.length / w);
      if (!paths.has(n) && !"#X".includes(tiles[n])) paths.set(n, [...path, n]);
    }
  }
}
export function world(c: Config, layout = c.layout) {
  const puzzle = puzzles.indexOf(c.env),
    lake = c.env === "FrozenLake-v1",
    cliff = c.env === "CliffWalking-v1";
  if (lake) layout = "S...\n.X.X\n...X\nX..G";
  if (cliff) layout = "............\n............\n............\nSXXXXXXXXXXG";
  const tiles = layout.replaceAll("\n", ""),
    w = layout.split("\n")[0].length;
  const goals = Array.from(tiles, (_, i) => i).filter((i) => tiles[i] === "G");
  const distances = Array.from(tiles, (_, i) =>
    Math.min(
      ...goals.map(
        (j) =>
          Math.abs((i % w) - (j % w)) +
          Math.abs(Math.floor(i / w) - Math.floor(j / w)),
      ),
    ),
  );
  const start = puzzle >= 0 ? 0 : tiles.indexOf("S");
  function step(s: number, action: number, rng: () => number) {
    let a = action;
    // FrozenLake uses left, down, right, up. Convert to the grid order
    // before choosing the intended direction or either perpendicular slip.
    if (lake) a = (3 - action + 3 + Math.floor(rng() * 3)) % 4;
    else if (!cliff && c.slip && rng() < c.slip) a = Math.floor(rng() * 4);
    if (puzzle >= 0) {
      const cell = s % 25,
        old = Math.floor(s / 25);
      let phase = old,
        n = move(cell, a, 5, 5),
        danger = false,
        item = 0;
      if (puzzle === 0) {
        if (Math.floor(n / 5) === 2 && (n !== 12 || !phase)) n = cell;
        if (n === 4 && !phase) phase = item = 1;
      } else if (puzzle === 1) {
        phase = (phase + 1) % 4;
        danger = n === 10 + phase || n === 10 + old;
      } else {
        if (n === 4) phase |= 1;
        if (n === 20) phase |= 2;
        item = Number(phase !== old);
      }
      const win = n === 24 && (puzzle !== 2 || phase === 3),
        done = win || danger;
      const parts = {
        item,
        goal: win ? c.goal : 0,
        hazard: danger ? c.hazard : 0,
        step: done ? 0 : c.cost,
        collision: n === cell ? c.collision : 0,
      };
      return {
        n: n + phase * 25,
        done,
        win,
        r: Object.values(parts).reduce((a, b) => a + b, 0),
        parts,
      };
    }
    let n = move(s, a, w, tiles.length / w);
    if (tiles[n] === "#") n = s;
    const win = tiles[n] === "G",
      danger = tiles[n] === "X",
      done = win || (danger && !cliff);
    if (lake || cliff) {
      const r = lake ? Number(win) : danger ? -100 : -1;
      return {
        n: cliff && danger ? start : n,
        done,
        win,
        r,
        parts: { environment: r },
      };
    }
    const parts = {
      goal: win ? c.goal : 0,
      hazard: danger ? c.hazard : 0,
      collision: n === s ? c.collision : 0,
      step: done ? 0 : c.cost,
      potential:
        c.shaping * (distances[s] - (done ? 0 : c.gamma * distances[n])),
      rescaling: 0,
    };
    const raw = Object.values(parts).reduce((a, b) => a + b, 0);
    const r = c.clip
      ? Math.min(c.clip, Math.max(-c.clip, raw / c.scale))
      : raw / c.scale;
    parts.rescaling = r - raw;
    return { n, done, win, r, parts };
  }
  return {
    start,
    step,
    size: puzzle === 0 ? 50 : puzzle >= 0 ? 100 : tiles.length,
    shortest: c.env === "GridWorld" ? shortest(layout) : undefined,
    horizon: lake ? 100 : c.horizon,
  };
}
export function play(c: Config, actions: number[]) {
  const env = world(c),
    rng = random(c.seed + 100000);
  let s = env.start,
    total = 0,
    done = false;
  const frames: Frame[] = [[s, null, 0]];
  for (const a of actions) {
    if (done || !Number.isInteger(a) || a < 0 || a > 3)
      throw Error("Invalid move or finished episode");
    const t = env.step(s, a, rng);
    s = t.n;
    total += t.r;
    done = t.done || frames.length >= env.horizon;
    frames.push([s, a, t.r]);
  }
  return { frames, total, done };
}
