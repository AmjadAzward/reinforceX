# API, Python client and CLI

Run the API with `uv run uvicorn backend.main:app`. The [interactive schema](http://127.0.0.1:8000/docs) describes the request types. In the table, replace ID with the UUID returned by POST. All paths start with /api.

| Method and path | Result |
|---|---|
| GET /worlds | Compatible methods, source labels and configuration defaults |
| POST /validate | Validated configuration with defaults |
| POST /runs | New training job from a configuration |
| GET /runs | Experiment summaries |
| GET /runs/ID | Configuration, training returns and evaluation report |
| PATCH /runs/ID | Replace name, notes, tags and archived flag on a finished run |
| DELETE /runs/ID | Remove the record, traces and weights |
| POST /runs/ID/pause, /resume or /cancel | Request a worker state change |
| POST /runs/ID/evaluate | Evaluate a compatible stored checkpoint under a new configuration |
| GET /runs/ID/model or /midpoint | Native final weights or available midpoint Q-table |
| GET /runs/ID/export/FORMAT | pdf, html, md, csv or training (episode return CSV) |
| GET /runs/ID/episodes/POLICY/INDEX | Stored frames and components for a zero-based evaluation index |
| GET /runs/ID/events | Server-sent JSON snapshots until terminal status |
| WS /runs/ID/ws | WebSocket snapshots |
| GET /system | CPU sample, available RAM, queue and storage budgets |
| POST /play | Reconstruct a human action sequence with config and actions |
| POST /bandits | Compare matched Bernoulli outcomes |

```sh
curl -fsS http://127.0.0.1:8000/api/runs \
  -H 'Content-Type: application/json' \
  -d '{"env":"CartPole-v1","algo":"PPO","steps":512,"lr":0.0003}'
```

For hosted access supply a bearer credential over an authenticated connection. In the studio, errors include invalid method combinations, unreachable maps and incompatible parent models. Use the machine-readable schema to check limits. Live snapshots are sampled and can skip short-lived states.

## Python client

The SDK installs independently of the training environment. From the repository root, install it in a separate Python environment with `python -m pip install ./sdk`. For just the command line, run `uv tool install ./sdk`.

```python
from reinforcex import ReinforceXClient
client = ReinforceXClient()
job = client.train(env="GridWorld", algo="Q-Learning", steps=5000)
run = client.wait(job["id"])
print(run["status"], run.get("trained"))
```

```sh
reinforcex environments list
reinforcex algorithms list
reinforcex train --env GridWorld --algo Q-Learning --steps 5000
reinforcex jobs list
reinforcex models list
```

Set ID to a completed job UUID. The CLI reads its recorded evaluation and first trained replay. Download commands require a new destination file.

```sh
reinforcex jobs status "$ID"
reinforcex evaluate "$ID"
reinforcex replay "$ID"
reinforcex report "$ID" evaluation.pdf
reinforcex model "$ID" table.npy
reinforcex benchmark experiments/cpu.json
```

The model filename above assumes tabular learning. Use .zip for native SB3 and .pt for PyTorch state dictionaries.

## Search

Run `uv run python -m backend.search experiments/search.json` with the local API active. Set mode to grid or random. A candidate contains one value per dimension, evaluated across the same seed set. The output lists each run ID, settings, per-seed objectives and their mean. Use goals for GridWorld or mean or median for returns. Optional stop_at ends the search after an entire seed group meets the objective. The worker is serial. Limits are 32 candidate groups, eight seeds per group and 4,096 combinations before selection. Only vary parameters used by the chosen method. Reserve independent evaluation seeds for reporting the selected model.
