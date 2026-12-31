"""Compare strategies against a matched matrix of Bernoulli outcomes."""

import numpy as np
from pydantic import BaseModel, Field, model_validator


class Bandit(BaseModel):
    probabilities: list[float] = Field(
        default=[0.2, 0.5, 0.7], min_length=2, max_length=10
    )
    steps: int = Field(500, ge=10, le=5000)
    seed: int = Field(42, ge=0, le=10000000)
    epsilon: float = Field(0.1, ge=0, le=1)

    @model_validator(mode="after")
    def validate(self):
        if any(not 0 <= p <= 1 for p in self.probabilities):
            raise ValueError("Probabilities must be between zero and one")
        return self


def compare(c: Bandit):
    p = np.array(c.probabilities)
    outcomes = np.random.default_rng(c.seed).random((c.steps, len(p))) < p
    results = {}
    for method in ["Random", "Epsilon greedy", "UCB", "Thompson"]:
        rng = np.random.default_rng(c.seed + 1)
        counts = np.zeros(len(p))
        rewards = np.zeros(len(p))
        regret = 0.0
        curve = []
        for t in range(c.steps):
            if method == "Random" or (
                method == "Epsilon greedy" and rng.random() < c.epsilon
            ):
                a = rng.integers(len(p))
            elif method == "Thompson":
                a = rng.beta(rewards + 1, counts - rewards + 1).argmax()
            elif method == "UCB" and t < len(p):
                a = t
            else:
                values = rewards / np.maximum(counts, 1)
                if method == "UCB":
                    values += np.sqrt(2 * np.log(t + 1) / counts)
                a = values.argmax()
            counts[a] += 1
            rewards[a] += outcomes[t, a]
            regret += p.max() - p[a]
            if t % max(1, c.steps // 250) == 0 or t + 1 == c.steps:
                curve.append([t + 1, float(regret), int(rewards.sum())])
        results[method] = dict(
            curve=curve, pulls=counts.tolist(), reward=int(rewards.sum())
        )
    return results
