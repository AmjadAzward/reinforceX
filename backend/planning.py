"""Exact Bellman backups for known finite transition models."""

import numpy as np

from .world import make

PLANNERS = ("Value iteration", "Policy iteration")


def solve(c, path, tick):
    env = make(c).unwrapped
    n, m = env.observation_space.n, env.action_space.n
    if c.env == "GridWorld":

        def transitions(s, a):
            outcomes = []
            for move in range(m):
                p = (1 - c.slip) * (move == a) + c.slip / m
                if p:
                    env.s = s
                    j, r, done, _, _ = env.move(move)
                    outcomes.append((p, j, r, done))
            return outcomes
    else:

        def transitions(s, a):
            return env.P[s][a]

    table = [[transitions(s, a) for a in range(m)] for s in range(n)]
    v = np.zeros(n)
    policy = np.zeros(n, dtype=int)

    def backup():
        return np.array(
            [
                [
                    sum(
                        p * (r + c.gamma * (not done) * v[j])
                        for p, j, r, done in outcomes
                    )
                    for outcomes in row
                ]
                for row in table
            ]
        )

    for i in range(min(c.steps, 1000)):
        if c.algo == "Policy iteration":
            matrix = np.eye(n)
            rewards = np.zeros(n)
            for j, a in enumerate(policy):
                for p, k, r, done in table[j][a]:
                    rewards[j] += p * r
                    if not done:
                        matrix[j, k] -= p * c.gamma
            v = np.linalg.solve(matrix, rewards)
            improved = backup().argmax(1)
            stable = np.array_equal(improved, policy)
            policy = improved
        else:
            new = backup().max(1)
            stable = np.max(abs(new - v)) < 1e-8
            v = new
        tick(i + 1, None, None, None, False)
        if stable:
            break
    np.save(path / "model.npy", backup())
    env.close()
