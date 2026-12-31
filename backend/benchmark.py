"""Run a matched budget sweep with python -m backend.benchmark."""

import argparse
import itertools
import json
import statistics
import tempfile
from pathlib import Path

from .evaluate import evaluate
from .train import train
from .world import TAB, Config


def benchmark(config):
    with tempfile.TemporaryDirectory() as d:
        path = Path(d)
        steps = 0
        rewards = []

        def record(i, s, a, r, done):
            nonlocal steps
            steps = i
            if r is not None:
                rewards.append(float(r))

        train(config, path, record)
        data = evaluate(config, path)
        return dict(
            config=config.model_dump(),
            steps=steps,
            interactions=len(rewards),
            training_reward=sum(rewards) if rewards else None,
            **{k: data[k] for k in ("trained", "random")},
            mean=statistics.mean(data["trained"]),
            baseline=statistics.mean(data["random"]),
        )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--env", default="GridWorld")
    parser.add_argument("--steps", type=int, default=5000)
    parser.add_argument("--algos", nargs="+", default=list(TAB))
    parser.add_argument("--seeds", type=int, nargs="+", default=[42])
    parser.add_argument("--rates", type=float, nargs="+", default=[None])
    args = parser.parse_args()
    for algo, seed, lr in itertools.product(args.algos, args.seeds, args.rates):
        config = Config(
            env=args.env,
            steps=args.steps,
            algo=algo,
            seed=seed,
            lr=lr if lr is not None else (0.2 if algo in TAB else 0.0003),
        )
        print(json.dumps(benchmark(config)), flush=True)
