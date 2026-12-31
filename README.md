# ReinforceX

**Learn. Adapt. Evolve.**

Explore how actions, rewards and environment rules influence learned behavior. Run experiments locally, replay individual decisions, inspect value estimates and compare policies on matched seeds. The lab includes 28 environment choices and 19 methods spanning reinforcement learning, planning and imitation.

![Production training studio with a learned GridWorld policy](docs/workstation.png)

## Quick start

Use Git, uv, Python 3.12 and Node 24 or 25 with npm. A GPU is unnecessary. Start two terminals at the repository root.

```sh
uv sync --frozen --python 3.12
uv run uvicorn backend.main:app --host 127.0.0.1
```

```sh
cd frontend
npm ci
npm run build
npm start -- -H 127.0.0.1
```

Open the [lab](http://127.0.0.1:3000), [studio](http://127.0.0.1:3000/studio) or [FastAPI playground](http://127.0.0.1:8000/docs). For containers, stop both processes and run `docker compose up --build`. Compose publishes the web port on loopback and keeps models under `runs/`. See [deployment and hardware](docs/deployment.md).

## First experiment

1. Keep GridWorld and Q-Learning selected. Start training. The agent takes 5,000 actions with a decaying exploration probability. A short CPU job can finish between two screen updates.
2. Choose Replay. Follow the visited states using Episode path. Compare their sequence with Shortest path, which counts unobstructed moves without random slips. Select another trained or random episode. Reward components describe the transition into the displayed state.
3. Turn on Visit heatmap. Hover over cells for the four action values in up, right, down, left order. Choose a state in Policy inspector to inspect the values numerically.
4. Open Maze builder, select a side length and generate a seeded layout. Drag a goal or trap into the map. Validate and download the settings under Experiment JSON. Use Human play to test the map.
5. Under Reward Studio switch to Survival incentive. Train again and inspect the goal count. The [reward study](http://127.0.0.1:3000/benchmarks) queues both definitions. Compare goal arrivals across them, since the scales differ.
6. Open the [dashboard](http://127.0.0.1:3000/dashboard). Select up to four jobs to compare episode curves. Use Details to name, tag or archive a result. Download weights and reports or open the experiment to re-evaluate a saved local run with different seeds. Only checkpoints with recorded digests and matching software versions support re-evaluation.
7. For two learners, choose Team rendezvous with Independent Q. Both players must reach the center together. Compare with Beacon race, where simultaneous arrivals tie. The summary score refers to player 0. The inspector shows both players.

![Two learned policies in the cooperative arena](docs/team.png)

## What runs where

```mermaid
flowchart LR
  Web[Next.js and React] -->|REST and SSE| API[FastAPI]
  Client[Python SDK and CLI] --> API
  API --> DB[(SQLite or PostgreSQL)]
  API --> Queue[Bounded queue]
  Queue --> Worker[Spawned CPU process]
  Worker --> Sim[Gymnasium or PettingZoo]
  Sim --> Worker
  Worker --> Files[Local snapshots, replays and weights]
  Files --> API
```

- **Environments** include custom mazes, key and door puzzles, gem collection, moving barriers, FrozenLake, Taxi, CliffWalking, CartPole, Acrobot, both MountainCar tasks, Pendulum, seven games, simulated driving, two robot-arm tasks, four resource tasks and two multi-agent arenas.
- **Learning** includes Q-learning, SARSA, Expected SARSA, Monte Carlo, DQN, Double DQN, Dueling DQN, REINFORCE, A2C, PPO, DDPG, SAC, TD3, Independent Q, Shared Q and Independent PPO. Two finite-model planners and supervised behavior cloning use separate update rules. See [method guide](docs/algorithms.md).
- **Tracking** uses SQLAlchemy, Alembic, local artifacts, optional TensorBoard events and streamed snapshots. React and Recharts display observed traces. KaTeX renders the teaching equations. [API, SDK and CLI](docs/api-reference.md) covers integration.
- **Evaluation** reloads model weights in the worker and runs fresh episodes on matching seeds. Realized returns can be poor. Review [measured outcomes](docs/benchmarking.md) and [coverage and limitations](IMPLEMENTATION_STATUS.md).

## Run checks

```sh
uv run python -m pytest -q
uv run python -m experiments.run
uv run python -m backend.benchmark --seeds 42 43 --rates 0.1 0.2
```

With both servers running, use the following browser test. It creates local experiments.

```sh
cd frontend
npx playwright install chromium --only-shell
npm run e2e
```

## Project guide

- [Training, rewards and environment tutorials](docs/laboratory.md)
- [Methods and implementation sources](docs/algorithms.md)
- [Benchmark methodology and results](docs/benchmarking.md)
- [Installation, operations and troubleshooting](docs/deployment.md)
- [Reference API and client](docs/api-reference.md)
- [Contribution guide](CONTRIBUTING.md), [security](SECURITY.md) and [roadmap](IMPLEMENTATION_STATUS.md)

Original project code is under the [MIT license](LICENSE). See [dependency notices](docs/licenses.md). These experiments are educational simulations. Do not connect the policies to vehicles, physical robots or operational infrastructure.
