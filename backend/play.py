"""Deterministic human trajectories. The server reconstructs every transition."""

import numpy as np
from fastapi import HTTPException
from pydantic import BaseModel, Field

from .puzzles import PUZZLES
from .sim import GAMES
from .world import Config, make


class Play(BaseModel):
    config: Config
    actions: list[int] = Field(default_factory=list, max_length=900)


def play(payload):
    c = payload.config
    if c.env not in GAMES + PUZZLES + ("GridWorld",):
        raise HTTPException(422, "Unsupported human environment")
    env = make(c)
    s, _ = env.reset(seed=c.seed + 100000)
    frames = [[np.asarray(s).tolist(), None, 0]]
    done = False
    total = 0.0
    for action in payload.actions:
        if done or not env.action_space.contains(action):
            raise HTTPException(422, "Invalid action or finished episode")
        s, r, end, limit, _ = env.step(action)
        total += r
        frames.append([np.asarray(s).tolist(), action, float(r)])
        done = end or limit
    env.close()
    return dict(frames=frames, total=total, done=done)


def clone(c, path, tick):
    trace = play(Play(config=c, actions=c.demo))["frames"]
    counts = np.zeros((len(c.layout.replace("\n", "")), 4))
    for i, (before, after) in enumerate(zip(trace, trace[1:]), 1):
        counts[before[0], after[1]] += 1
        tick(i, None, None, None, False)
    np.save(path / "model.npy", counts / counts.sum(1, keepdims=True).clip(min=1))
    return dict(examples=len(trace) - 1)
