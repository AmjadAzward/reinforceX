# Installation and operations

Follow the [quick start](../README.md#quick-start). Use Python 3.12 and the committed uv and npm locks. The tested Mac uses Apple Silicon. Linux CI uses CPU-only PyTorch. No GPU, browser graphics acceleration, cloud credentials or external tracker is required. Intel macOS compatibility depends on upstream wheels. The locked installation has not been verified on Intel Macs.

## Local deployment

Run one Uvicorn process per workspace. A single spawned worker consumes jobs serially. Up to eight jobs can wait. Run state is written via atomic JSON replacement. An SQLAlchemy summary index uses SQLite by default. Alembic migrates the schema at startup. Reloading a server marks unfinished records failed. Use the saved configuration to retry. An interrupted optimizer does not resume automatically.

```sh
docker compose up --build -d
docker compose logs api
docker compose down
```

The default container network keeps the API internal. The web service publishes 127.0.0.1:3000. The Next.js rewrite uses API_URL at build time. The bind mount preserves runs between starts. Stop the service before backing up or restoring a workspace and its database together.

| Setting | Default and effect |
|---|---|
| RX_ROOT | runs, containing one folder per UUID and the local database |
| RX_DATABASE_URL | SQLite under RX_ROOT. Use a dedicated postgresql+psycopg connection URL for PostgreSQL |
| RX_RAM_MB | 2048, worker resident memory threshold |
| RX_STORAGE_MB | 4096, workspace file budget |
| RX_TOKEN | Optional bearer secret for all API and WebSocket requests |
| RX_HOSTED | Set to 1 to require a token at least 32 characters long |
| RX_ORIGINS | Comma-separated allowed HTTP origins |
| SITE_ORIGIN | Canonical web URL for social metadata, configured before building |
| API_URL | Backend base URL, default http://127.0.0.1:8000 |

Limits include a one-hour worker deadline, 100,000 requested steps, a 30,000-slot maximum buffer, 500 stored jobs and a 64 KiB HTTP write limit. Resource checks are periodic. Disk usage can exceed the budget between checks. Use OS or container limits when stronger isolation is needed. Headless jobs avoid rendering. Select Quick for a smaller network and budget. TensorBoard logging is opt-in. Run `uv run tensorboard --logdir runs --host 127.0.0.1` after logging a job.

## Hosted operation

Deploy one instance, database and artifact directory per trusted workspace. Keep Uvicorn, storage, the database and Next.js behind a private network boundary. Set RX_HOSTED and provision RX_TOKEN with a secret manager. Terminate TLS and authenticate users at the gateway before permitting web or API traffic. For the browser, the trusted gateway must attach the server-side bearer header to authorized API requests, including streams. Strip user-supplied authorization headers before injection. Disable proxy buffering for event streams. A browser session cannot fetch all protected resources with the default local configuration alone.

This repository does not provision DNS, identity providers, certificates or cloud hosts. The shared token authorizes the entire instance. Public anonymous training and mixed-trust tenancy are unsupported. See [security](../SECURITY.md).

## Troubleshooting

- If the browser cannot connect, check GET /api/worlds on both ports. Keep the API running during training. Rebuild the frontend if its API destination changed.
- If a job stays queued, inspect the dashboard for a paused worker. Resume or cancel it. Delete old exports only after saving any needed copies.
- If evaluation rejects a checkpoint, check environment identity, architecture, versions and the digest. Retrain from saved settings if the original artifact is unavailable.
- A low evaluation score can reflect inadequate experience. Check completed episodes, method update count, evaluation seeds and reward rules before increasing the budget.
