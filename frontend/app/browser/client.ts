import { get, set, del, values, createStore } from "idb-keyval";
import { config, play, registry } from "./world";
import { train, bandits, Job } from "./engine";
import type { Config, Run } from "../lab";
const store = createStore("reinforceX", "runs"),
  active = new Map<string, Job>();
function snapshot({ traces, model, ...run }: Job) {
  return structuredClone(run);
}
async function execute(job: Job) {
  try {
    await train(job);
    const status = job.status === "cancelled" ? "cancelled" : "complete";
    await set(job.id, { ...job, status }, store);
    job.status = status;
    active.delete(job.id);
  } catch (e) {
    job.status = "failed";
    job.error = String(e);
  }
}
export async function browserApi(path: string, data: unknown, method: string) {
  if (path === "worlds") return registry;
  if (path === "system")
    return {
      runtime: "Browser",
      storage: "IndexedDB",
      training: [...active.values()].filter((r) => r.status === "training")
        .length,
    };
  if (path === "validate") return config(data as Config);
  if (path === "bandits") return bandits(data as Parameters<typeof bandits>[0]);
  if (path === "play") {
    const x = data as { config: Config; actions: number[] };
    return play(config({ ...x.config, algo: "Q-Learning" }), x.actions);
  }
  if (path === "runs") {
    if (!data)
      return [...active.values(), ...(await values<Job>(store)).reverse()].map(
        ({ id, config, status, step, trained, random, metadata, seconds }) => ({
          id,
          config,
          status,
          step,
          trained,
          random,
          metadata,
          seconds,
          returns: [],
        }),
      );
    const job: Job = {
      id: crypto.randomUUID(),
      config: config(data as Config),
      step: 0,
      returns: [],
      status: "training",
    };
    active.set(job.id, job);
    const task = execute(job);
    if (location.pathname === "/benchmarks") await task;
    return snapshot(job);
  }
  const [, id, action, policy, index] = path.split("/");
  const job = active.get(id) ?? (await get<Job>(id, store));
  if (!job) throw Error("This run is unavailable in this browser");
  if (method === "DELETE") {
    active.delete(id);
    return del(id, store);
  }
  if (method === "PATCH") {
    job.metadata = data as Run["metadata"];
    await set(id, job, store);
  }
  if (action === "episodes") return job.traces?.[policy][Number(index)];
  if (action === "model") return { config: job.config, tables: job.model };
  if (active.has(id)) {
    if (action === "pause") job.status = "paused";
    if (action === "resume") job.status = "training";
    if (action === "cancel") job.status = "cancelled";
  }
  return snapshot(job);
}
