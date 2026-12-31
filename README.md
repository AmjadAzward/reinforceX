<p align="center">
  <img src="frontend/app/icon.svg" width="80" height="80" alt="">
</p>

<h1 align="center">ReinforceX</h1>

<p align="center">
  <strong>Learn. Adapt. Evolve.</strong><br>
  An interactive reinforcement learning lab for your CPU.
</p>

<p align="center">
  <a href="https://reinforcex.vercel.app">Launch live demo</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#first-experiment">First experiment</a> ·
  <a href="#environments-and-methods">Environments and methods</a> ·
  <a href="#python-and-cli">Python and CLI</a> ·
  <a href="#documentation">Documentation</a>
</p>

ReinforceX lets you design a task, train a policy and replay the decisions that produced its score. Change a reward, move an obstacle or add a second agent, then compare the results on the same evaluation seeds.

**[Try the browser edition](https://reinforcex.vercel.app/studio)** to train in eight environments with tabular methods, behavior cloning or multi-agent Q-learning. Keep the page open while training. Completed runs stay in this browser’s IndexedDB. Download models and reports before clearing site data. The local setup below includes the Python worker, deep learning methods and server-side exports.

Vercel builds `frontend` from `main`. To test the hosted edition locally, run `NEXT_PUBLIC_RX_BROWSER=1 npm run dev` inside `frontend` after installing dependencies. With Playwright Chromium installed, run `BROWSER_URL=http://localhost:3000 node tests/browser.cjs` from the same directory.

**Play and inspect a policy**

In the live studio, select **Human play** in GridWorld, a puzzle, FrozenLake or CliffWalking. Move with the arrow keys, WASD or the on-screen buttons. **Undo move** takes back one action and **Restart** resets the episode. In GridWorld, choose **Use demo** and start training to teach the agent from your moves.

After training, use **Best return** and **Worst return** to inspect the highest and lowest scoring trained episodes. **First failure** appears when evaluation records an unsuccessful episode. A high return can still be a failure if the reward encourages a detour.

Run `node tests/worlds.cjs` from `frontend` with Playwright Chromium installed to check the live environment and algorithm combinations. The test uses a fresh browser profile and accepts a `BROWSER_URL` override.

**Repeat and compare experiments**

1. In [Studio](https://reinforcex.vercel.app/studio), expand **Saved setups** and name your configuration. Load it later to restore the map, demonstration, seed and training settings in the same browser.
2. Change one setting, train again, then select up to four completed runs in the [dashboard](https://reinforcex.vercel.app/dashboard). **Settings that differ** highlights changes. Compare success rates, episode lengths and mean returns against random play.
3. Choose **Export episodes CSV** to download one row per evaluation episode across the selected runs. Empty fields indicate unavailable measurements.

**Why inspect the replay?** In one [recorded GridWorld experiment](docs/benchmarking.md), an agent earned 200 points and never reached the flag. It earned a point for every move, so finishing early cost it future rewards. You can reproduce that experiment in the browser.

![Training Studio showing a learned GridWorld policy, replay controls, reward settings and evaluation results](docs/workstation.png)

## Quick start

Clone the repository, then choose Docker Compose or a local installation. Both run on CPU. The default setup uses SQLite and stores experiments, replays and checkpoints in `runs/`.

```sh
git clone https://github.com/AmjadAzward/reinforceX.git
cd reinforceX
```

### Docker Compose

With Docker running, start both services from the repository root.

```sh
docker compose up --build -d
```

Open **[ReinforceX](http://127.0.0.1:3000)**. Use `docker compose logs -f` to follow startup and `docker compose down` to stop the services. Saved runs stay on the host.

### Local installation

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

> [!IMPORTANT]
> The default installation trusts everyone who can reach it. Keep it on loopback. Read the [deployment guide](docs/deployment.md) and [security notes](SECURITY.md) before allowing remote access.

## First experiment

**Can a higher score mean worse performance?** Train two agents to reach the same flag with different incentives.

1. Open [Benchmarks](http://127.0.0.1:3000/benchmarks), leave the budget at 5,000 steps and select **Train both incentives**. The CPU worker runs the two Q-learning jobs in sequence.
2. Open each trial in **Studio**. Look at **Goals**, then select **Replay** and **Episode path**. Expand **Reward components** to see what the agent earned at each move.
3. Open the [Dashboard](http://127.0.0.1:3000/dashboard) and select both runs. Compare the paths and goal counts. Each run uses a different scoring rule, so the returns alone cannot tell you which agent navigated better.

These are the [saved results](benchmarks/cpu.jsonl) for training seed 42, with ten separate evaluation episodes per policy.

| Reward rule | Mean evaluation return | Episodes reaching the flag |
|---|---:|---:|
| +1 per move, +1 at the flag | 200.00 | 0 of 10 |
| −0.05 per move, +10 at the flag | 9.35 | 10 of 10 |

The first policy used all 200 moves. The second reached the flag in 14 moves. On this deterministic map, repeated greedy rollouts follow the same path. The [five-seed comparison](docs/benchmarking.md#independent-training-seeds) shows how results vary when you train new models.

## Explore the lab

| Goal | Where to start |
|---|---|
| Build a custom task | In **Studio → Maze builder**, generate a seeded map or drag walls, traps and goals onto the grid. Validate and save it under **Experiment JSON**. |
| Inspect a decision | Turn on **Visit heatmap**, hover over a cell for its action values, then use **Policy inspector** to compare actions at that state. |
| Teach by demonstration | Use **Human play** in GridWorld, record several moves and select **Use demo** to train a behavior-cloning policy. |
| Train two agents | Choose **Team rendezvous** with **Independent Q**. Both players must reach the center together. Try **Beacon race** to see how competition changes their behavior. |
| Test a saved model | Open a completed run and select **Re-evaluate**. Change the seed or task conditions to test the same weights. **Fine-tune** starts a new learning run with those weights and a fresh optimizer. |
| Compare experiments | Select up to four runs in **Dashboard**. Align curves by episode, training step or time. Download weights, reports and raw scores from **Studio**. |
| Study exploration | In [Learn](http://127.0.0.1:3000/learn), compare four bandit strategies on matched outcomes or step through a Q-learning update. |

<p align="center">
  <img src="docs/team.png" width="49%" alt="Two agents in the cooperative rendezvous task">
  <img src="docs/dashboard.png" width="49%" alt="Dashboard comparing recorded experiment returns">
</p>

## Environments and methods

The [registry](backend/world.py) contains **28 environments** and **19 methods**. Studio filters the available methods to match the selected environment.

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
    UI[Next.js and React] <-->|REST and SSE| API[FastAPI]
    SDK[Python client and CLI] <--> API
    API <--> DB[(SQLite or PostgreSQL)]
    API --> Queue[Job queue]
    Queue --> Worker[CPU worker]
    Worker <--> Env[Gymnasium or PettingZoo]
    Worker --> Files[Checkpoints and recorded episodes]
    Files --> API
```

The API queues jobs for one worker process at a time. The worker trains the policy, saves its weights and reloads them for evaluation on fresh episodes. The browser samples live progress and plays back stored observations. You can close the tab while a job runs. Keep the backend running until the job finishes.

## Development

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

ReinforceX is released under the [MIT License](LICENSE). Third-party packages and environments retain their [respective licenses](docs/licenses.md).
