# ReinforceX

Learn. Adapt. Evolve.

Run CPU experiments locally, inspect tabular policies, and compare trained agents with random actions on paired evaluation seeds.

![Training Studio replay](docs/workstation.png)

## Run locally

Use uv with Python 3.12 and Node 24 or 25. Run these commands from the repository root in separate terminals.

```sh
uv sync --frozen --python 3.12
uv run uvicorn backend.main:app
```

```sh
cd frontend
npm ci
npm run build
npm start -- -H 127.0.0.1
```

Open [Training Studio](http://127.0.0.1:3000) or [interactive API docs](http://127.0.0.1:8000/docs). Use a single API process. Local results live in runs/<uuid>. The unverified Docker alternative is `docker compose up --build`. Stop native servers first.

## First experiment

1. Train the default GridWorld. The agent receives a step cost, goal reward or hazard penalty on each transition. Click a floor tile to cycle between wall, hazard and floor. Edit the text map to move the start or goal.
2. After evaluation, play the first episode or scrub the timeline. Switch between trained and random traces. Arrows show the greedy learned action. Hover for Q-values in up, right, down, left order on GridWorld. No arrow means all entries are zero or a tile obscures the arrow.
3. Select SARSA and train again. Compare evaluation means in history. Select any experiment to restore settings and download the report or checkpoint. A changed setting opens a new experiment.
4. For continuous actions choose Pendulum and SAC. Deep agents use two hidden layers of the selected width. Start with the preset learning rate. Short runs may perform poorly.

Q-learning updates the chosen value by learning rate times the difference between its target and current estimate. The target adds discounted maximum next value to reward. SARSA uses the sampled next action, Expected SARSA averages under the exploration policy, and Monte Carlo uses discounted returns from completed episodes. Exploration decays linearly for tabular agents. Time limits end Monte Carlo returns. TD learners bootstrap on truncations.

## Tests and comparisons

```sh
uv run python -m pytest -q
uv run python -m backend.benchmark --seeds 42 43 --rates 0.1 0.2 > sweep.jsonl
uv run python -m backend.benchmark --env Pendulum-v1 --algos TD3 SAC --steps 64
```

The CLI emits one JSON record per run. Compare equal actual step counts within a single task. SB3 can round requested steps up to rollout boundaries. The exported models contain policy parameters for inference. Only load trusted artifacts. Each training worker automatically reloads its own checkpoint before evaluation.

## Operations

Use only on a trusted local machine. Public hosting requires authenticated access, TLS, authorization for each artifact, job isolation and storage quotas before exposing any route. The current API has no user isolation. Keep both ports private. Interrupted processes may leave stale job states. Remove old experiment folders only when workers are idle.

See [implementation and validation](IMPLEMENTATION_STATUS.md) for scope. Original code uses MIT. Gymnasium environments and third-party packages retain their own licenses. Inspect installed metadata via `uv pip show gymnasium stable-baselines3 torch` and `npm query '*' --prefix frontend`.
