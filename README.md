<div align="center">

<a href="https://reinforcex.vercel.app"><img src="docs/assets/banner.svg" alt="ReinforceX · Learn. Adapt. Evolve." width="100%" /></a>

[**Live demo**](https://reinforcex.vercel.app) · [Quick start](#quick-start) · [First experiment](#first-experiment) · [Workspace gallery](#workspace-gallery) · [Compare two runs](#compare-two-runs) · [Python and CLI](#python-and-cli) · [Documentation](#documentation)

[![Next.js 16](https://img.shields.io/badge/Next.js-16-101c25?style=for-the-badge&logo=nextdotjs&logoColor=white)](frontend/app)
[![TypeScript 7](https://img.shields.io/badge/TypeScript-7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](frontend/package.json)
[![Python 3.12](https://img.shields.io/badge/Python-3.12-3776AB?style=for-the-badge&logo=python&logoColor=white)](pyproject.toml)
[![FastAPI](https://img.shields.io/badge/FastAPI-087A72?style=for-the-badge&logo=fastapi&logoColor=white)](backend/main.py)

[![PyTorch](https://img.shields.io/badge/PyTorch-B63C25?style=for-the-badge&logo=pytorch&logoColor=white)](backend/neural.py)
[![Gymnasium](https://img.shields.io/badge/Gymnasium-146A66?style=for-the-badge)](backend/world.py)
[![Stable-Baselines3](https://img.shields.io/badge/Stable--Baselines3-365479?style=for-the-badge)](backend/train.py)
[![MIT license](https://img.shields.io/badge/License-MIT-4D7022?style=for-the-badge)](LICENSE)

</div>

# ReinforceX

**ReinforceX** is a reinforcement learning lab by [Amjad Azward](https://github.com/AmjadAzward). Design a task, train an agent and replay its decisions one move at a time.

How can an agent earn **200 points without ever reaching the flag**? In the [first experiment](#first-experiment), you’ll change what the agent earns per move and see how that changes its route. You can run it in your browser without installing anything.

[![GridWorld in Studio with policy arrows, replay controls and evaluation results](docs/workstation.png)](docs/workstation.png)

## Quick start

| | [Browser edition](https://reinforcex.vercel.app/studio) | [Local installation](#local-installation) |
|---|---|---|
| Start | Open Studio and select **Start training** | Run Docker Compose or start both services below |
| Tasks | 8 environments and 29 environment–method combinations | [28 environments and 19 methods](#environments-and-methods), including deep learning |
| Training | Keep the page open while the experiment runs | The Python worker continues after you close the tab |
| Storage | IndexedDB in the current browser | SQLite by default, with checkpoints and replays in `runs/` |
| Tools | Saved setups, replays, comparisons, JSON and CSV downloads | Python SDK, CLI, model re-evaluation, fine-tuning and server reports |

> [!TIP]
> Download browser models and reports before clearing site data. Opening the site on another device starts a separate experiment history.

### Local installation

Cloning the private repository requires GitHub access. Both setup options run on CPU.

```sh
git clone https://github.com/AmjadAzward/reinforceX.git
cd reinforceX
```

#### Docker Compose

With Docker running, start both services from the repository root.

```sh
docker compose up --build -d
```

Open **[ReinforceX](http://127.0.0.1:3000)**. Use `docker compose logs -f` to follow startup and `docker compose down` to stop the services. Saved runs stay on the host.

<details>
<summary><strong>Run FastAPI and Next.js directly</strong></summary>


Use [uv](https://docs.astral.sh/uv/), Python 3.12 and Node.js 24 or 25 with npm. Open two terminals in the cloned repository.

**Terminal 1 · FastAPI and training worker**

```sh
uv sync --frozen --python 3.12
uv run uvicorn backend.main:app --host 127.0.0.1
```

**Terminal 2 · Next.js**

```sh
cd frontend
npm ci
npm run build
npm start -- -H 127.0.0.1
```

Open the [training studio](http://127.0.0.1:3000/studio) or [interactive API reference](http://127.0.0.1:8000/docs). For frontend development, use `npm run dev -- -H 127.0.0.1` in place of the build and start commands.

</details>

> [!IMPORTANT]
> The default installation trusts everyone who can reach it. Keep it on loopback. Read the [deployment guide](docs/deployment.md) and [security notes](SECURITY.md) before allowing remote access.

## First experiment

Train two agents to reach the same flag. Both use the same map and seed. One earns a point per move. The other pays a small cost for each move.

Use the live links below or follow the same steps in your [local lab](http://127.0.0.1:3000).

1. Open [Benchmarks](https://reinforcex.vercel.app/benchmarks), leave the budget at 5,000 steps and select **Train both incentives**. Wait for both Q-learning trials to finish.
2. Open each trial in **Studio**. Check how often the agent reached the goal, then select **Replay** and **Episode path**. Expand **Reward components** to see what the agent earned at each move.
3. Open the [Dashboard](https://reinforcex.vercel.app/dashboard) and select both runs. Compare success rates and mean episode lengths. Each run uses a different scoring rule, so the returns alone cannot tell you which agent navigated better.

After training, use **Best return** and **Worst return** to inspect the highest and lowest scoring trained episodes. **First failure** appears when evaluation records an unsuccessful episode. A high return can still be a failure if the reward encourages a detour.

## Explore the lab

| Goal | Where to start |
|---|---|
| Build a custom task | In **Studio → Maze builder**, generate a seeded map or drag walls, traps and goals onto the grid. Validate and save it under **Experiment JSON**. |
| Inspect a decision | Turn on **Visit heatmap**, hover over a cell for its action values, then use **Policy inspector** to compare actions at that state. |
| Teach by demonstration | Use **Human play** in GridWorld, record several moves and select **Use demo** to train a behavior-cloning policy. |
| Train two agents | Choose **Team rendezvous** with **Independent Q**. Both players must reach the center together. Try **Beacon race** to see how competition changes their behavior. |
| Test a saved model locally | Open a completed run and select **Re-evaluate**. Change the seed or task conditions to test the same weights. **Fine-tune** starts a new learning run with those weights and a fresh optimizer. |
| Compare experiments | Select up to four runs in **Dashboard**. Align curves by episode, training step or time. Download weights, reports and raw scores from **Studio**. |
| Study exploration | In [Learn](https://reinforcex.vercel.app/learn), compare four bandit strategies on matched outcomes or step through a Q-learning update. |

In the live studio, select **Human play** in GridWorld, a puzzle, FrozenLake or CliffWalking. Move with the arrow keys, WASD or the on-screen buttons. **Undo move** takes back one action and **Restart** resets the episode. In GridWorld, choose **Use demo** and start training to teach the agent from your moves.

## Workspace gallery

Select a screenshot to see it at full size.

| **Local task library** | **Team rendezvous** |
|---|---|
| [![Home screen with a GridWorld preview and environment library](docs/home.png)](docs/home.png) | [![Two agents approaching the center tile in Team rendezvous](docs/team.png)](docs/team.png) |
| Choose a task to see which methods support it. | Watch the two agents try to reach the center together. |
| **Training history** | **Browser comparison** |
| [![Local dashboard with an episode return curve](docs/dashboard.png)](docs/dashboard.png) | [![Live dashboard showing different step costs, goal rewards and success rates](docs/assets/comparison.png)](docs/assets/comparison.png) |
| Inspect how returns changed during training. | See which rewards changed and how often each policy reached the flag. |

## Compare two runs

The [recorded CPU benchmark](benchmarks/cpu.jsonl) used training seed 42, with ten separate evaluation episodes per policy.

| Reward rule | Mean evaluation return | Episodes reaching the flag |
|---|---:|---:|
| +1 per move, +1 at the flag | 200.00 | 0 of 10 |
| −0.05 per move, +10 at the flag | 9.35 | 10 of 10 |

The first policy used all 200 moves. The second reached the flag in 14 moves. On this deterministic map, repeated greedy rollouts follow the same path. The [five-seed comparison](docs/benchmarking.md#independent-training-seeds) shows how results vary when you train new models.

### Compare your own experiments

1. In [Studio](https://reinforcex.vercel.app/studio), expand **Saved setups** and name your configuration. Load it later to restore the map, demonstration, seed and training settings in the same browser.
2. Change one setting, train again, then select up to four completed runs in the [dashboard](https://reinforcex.vercel.app/dashboard). **Settings that differ** highlights changes. Compare success rates, episode lengths and mean returns against random play.
3. Choose **Export episodes CSV** to download one row per evaluation episode across the selected runs. Empty fields indicate unavailable measurements.

## Environments and methods

The [browser edition](frontend/app/browser/world.ts) includes GridWorld, FrozenLake, CliffWalking, Key and door, Moving barrier, Collect gems, Team rendezvous and Beacon race. It supports tabular control, behavior cloning and multi-agent Q-learning.

The local [registry](backend/world.py) contains **28 environments** and **19 methods**. Studio filters the available methods to match the selected environment.

| Environment family | Tasks |
|---|---|
| Grids and puzzles | GridWorld, FrozenLake, Taxi, CliffWalking, Key and door, Moving barrier, Collect gems |
| Classic control | CartPole, Acrobot, Pendulum, MountainCar, MountainCarContinuous |
| Driving and robotics | DriveLab, Reach arm, Push arm |
| Games | Snake, Volley, Brick field, Glider, Treasure, Dodge, Platforms |
| Resource management | Inventory, Queue, Battery, Traffic |
| Multiple agents | Team rendezvous, Beacon race |

| Implementation | Methods |
|---|---|
| [NumPy tabular control](backend/train.py) | Q-learning, SARSA, Expected SARSA, Monte Carlo |
| [Finite-model planning](backend/planning.py) | Value iteration, policy iteration |
| [Stable-Baselines3](backend/train.py) | DQN, PPO, A2C, SAC, TD3, DDPG |
| [PyTorch teaching implementations](backend/neural.py) | Double DQN, Dueling DQN, REINFORCE |
| [PettingZoo training](backend/team.py) | Independent Q, Shared Q, Independent PPO |
| [Supervised imitation](backend/play.py) | Behavior cloning |

The [method guide](docs/algorithms.md) explains the update rules, action spaces and checkpoint formats. The driving, arm and resource tasks use simplified simulations for learning and experimentation.

## Python and CLI

With the native API running, use the [standalone client](sdk/) to submit a job, wait for evaluation and compare its returns with a random policy. From the repository root, run the example without installing the training stack into your client environment.

```sh
uv run --no-project --with ./sdk python - <<'PY'
from statistics import mean
from reinforcex import ReinforceXClient

client = ReinforceXClient()
job = client.train(env="GridWorld", algo="Q-Learning", steps=5000, seed=42)
run = client.wait(job["id"])
if run["status"] != "complete":
    raise RuntimeError(run.get("error", run["status"]))

print("Trained policy", round(mean(run["trained"]), 2))
print("Random policy", round(mean(run["random"]), 2))
PY
```

To use the command line, install the client once.

```sh
uv tool install ./sdk
reinforcex environments list
reinforcex train --env CartPole-v1 --algo PPO --lr 0.0003 --steps 512
reinforcex jobs list
```

For **headless benchmarks**, run the following from the repository root with the Python dependencies installed. Neither command needs a running web server.

```sh
# Run the 12 CPU examples
uv run python -m experiments.run

# Repeat four tabular methods on five training seeds
uv run python -m backend.benchmark --seeds 41 42 43 44 45 --steps 5000
```

Compare your output with the [CPU results](benchmarks/cpu.jsonl) and [repeated runs](benchmarks/repeated.jsonl). Short runs check whether training works. They may score below random actions.

## Architecture

```mermaid
flowchart LR
    UI[Next.js and React] -->|Browser edition| Engine[TypeScript training]
    Engine <--> IDB[(IndexedDB)]
    UI <-->|Local REST and SSE| API[FastAPI]
    SDK[Python client and CLI] <--> API
    API <--> DB[(SQLite or PostgreSQL)]
    API --> Queue[Job queue]
    Queue --> Worker[CPU worker]
    Worker <--> Env[Gymnasium or PettingZoo]
    Worker --> Files[Checkpoints and recorded episodes]
    Files --> API
```

In the local installation, the API queues jobs for one worker process at a time. The worker trains the policy, saves its weights and reloads them for evaluation on fresh episodes. The browser samples live progress and plays back stored observations. You can close the tab while a job runs. Keep the backend running until the job finishes.

## Development

### Browser checks

Vercel builds `frontend` from `main`. From the repository root, run these checks against the live site in fresh Chromium profiles.

```sh
cd frontend
npm ci
npx playwright install chromium --only-shell
node tests/browser.cjs
node tests/worlds.cjs
```

To test the browser edition locally, run `NEXT_PUBLIC_RX_BROWSER=1 npm run dev` in `frontend`. In a second terminal in that directory, prefix each test command with `BROWSER_URL=http://localhost:3000`.

### Python and full-stack checks

Run the Python tests from the repository root.

```sh
uv run python -m pytest -q
```

With both services running, run the Chromium checks. They create local experiments.

```sh
cd frontend
npx playwright install chromium --only-shell
npm run e2e
```

See the [contribution guide](CONTRIBUTING.md) for adding environments and learners. GitHub Actions runs [application checks](.github/workflows/check.yml) and a separate [Compose smoke test](.github/workflows/containers.yml).

## Documentation

| Guide | Covers |
|---|---|
| [Laboratory guide](docs/laboratory.md) | Maze design, reward shaping, human play, transfer and replay |
| [Algorithms](docs/algorithms.md) | Learning rules, implementation sources and assumptions |
| [Benchmarks](docs/benchmarking.md) | Evaluation protocol, random baselines and variation across seeds |
| [API, SDK and CLI](docs/api-reference.md) | Endpoints, model downloads and hyperparameter search |
| [Deployment](docs/deployment.md) | Hardware, resource limits, PostgreSQL, TensorBoard and troubleshooting |
| [Implementation status](IMPLEMENTATION_STATUS.md) | Tested workflows, known limitations and remaining work |

## License

Copyright © 2026 ReinforceX contributors. ReinforceX is released under the [MIT License](LICENSE). Third-party packages and environments retain their [respective licenses](docs/licenses.md).
