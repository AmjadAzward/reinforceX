# Contributing

Use a small branch per change and keep the application runnable. Install the frozen dependencies using the [quick start](README.md#quick-start).

1. For new environments, implement seeded reset and step, validate observation and action spaces, and test both termination and time limits. Register only compatible methods.
2. For new learners, state the update rule, checkpoint format and implementation source. Test on a known case and reload the saved model for evaluation. Keep training and evaluation RNG streams separate.
3. For new metrics, retain units, seed and collection method. Include raw scores when reporting averages. Label stochasticity, rounding, smoothing and missing observations.
4. Run `uv run python -m pytest -q`, then `npm ci && npm run build` inside frontend. Exercise `npm run e2e` with both servers running. Avoid committing generated models, databases, caches or local credentials.
5. Include screenshots of visible changes and note any remaining limitations in IMPLEMENTATION_STATUS.md.

The project uses MIT for original contributions. Document new dependency licenses. Follow [SECURITY.md](SECURITY.md) for private reports.
