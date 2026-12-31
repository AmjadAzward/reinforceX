"""Bounded grid and random selection using the isolated API worker."""

import argparse
import itertools
import json
import math
import os
import random
import statistics
import time
from pathlib import Path
from typing import Literal
from urllib.request import Request, urlopen

from pydantic import BaseModel, ConfigDict, Field, model_validator

from .world import Config


class Search(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    base: Config
    space: dict[str, list[float | int]]
    seeds: list[int] = Field(default=[41, 42], min_length=1, max_length=8)
    mode: Literal["grid", "random"] = "grid"
    objective: Literal["mean", "median", "goals"] = "mean"
    limit: int = Field(8, ge=1, le=32)
    stop_at: float | None = None

    @model_validator(mode="after")
    def validate(self):
        allowed = {
            "lr",
            "gamma",
            "batch",
            "width",
            "epsilon",
            "ppoClip",
            "entropy",
            "buffer",
            "tau",
            "exploreFraction",
            "targetInterval",
            "sacEntropy",
        }
        if (
            not self.space
            or set(self.space) - allowed
            or any(not choices for choices in self.space.values())
        ):
            raise ValueError("Invalid search dimensions")
        if len(set(self.seeds)) != len(self.seeds) or any(
            not 0 <= s <= 10000000 for s in self.seeds
        ):
            raise ValueError("Use distinct valid seeds")
        if self.objective == "goals" and self.base.env != "GridWorld":
            raise ValueError("Goal counts require GridWorld")
        if math.prod(map(len, self.space.values())) > 4096:
            raise ValueError("At most 4096 candidate settings")
        return self


def candidates(search):
    settings = list(itertools.product(*search.space.values()))
    if search.mode == "random":
        random.Random(search.base.seed).shuffle(settings)
    return [
        [
            Config.model_validate(
                {
                    **search.base.model_dump(),
                    **dict(zip(search.space, row)),
                    "seed": seed,
                }
            )
            for seed in search.seeds
        ]
        for row in settings[: search.limit]
    ]


def optimize(search, execute):
    for configs in candidates(search):
        scores = []
        ids = []
        for config in configs:
            trial = execute(config)
            ids.append(trial["id"])
            if search.objective == "goals":
                scores.append(statistics.mean(trial["trainedSummary"]["successes"]))
            elif search.objective == "mean":
                scores.append(statistics.mean(trial["trained"]))
            else:
                scores.append(statistics.median(trial["trained"]))
        score = statistics.mean(scores)
        yield dict(
            ids=ids,
            settings={k: getattr(configs[0], k) for k in search.space},
            scores=scores,
            score=score,
            seeds=search.seeds,
        )
        if search.stop_at is not None and score >= search.stop_at:
            break


def execute(config):
    base = "http://127.0.0.1:8000/api/runs"
    headers = {"Content-Type": "application/json"}
    if os.getenv("RX_TOKEN"):
        headers["Authorization"] = "Bearer " + os.environ["RX_TOKEN"]

    def request(url, body=None):
        with urlopen(Request(url, data=body, headers=headers), timeout=30) as stream:
            return json.load(stream)

    run = request(base, config.model_dump_json().encode())
    while run["status"] not in ("failed", "cancelled", "complete"):
        time.sleep(0.5)
        run = request(base + "/" + run["id"])
    if run["status"] != "complete":
        raise RuntimeError(run.get("error", run["status"]))
    return run


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", type=Path)
    spec = Search.model_validate_json(parser.parse_args().file.read_text())
    for row in optimize(spec, execute):
        print(json.dumps(row), flush=True)
