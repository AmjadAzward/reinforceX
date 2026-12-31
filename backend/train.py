import numpy as np
from .world import make


def tabular(c, path, tick):
    env = make(c)
    rng = np.random.default_rng(c.seed)
    q = np.zeros((env.observation_space.n, env.action_space.n))
    s, _ = env.reset(seed=c.seed)
    episode = []

    def choose(s):
        return int(rng.integers(q.shape[1]) if rng.random() < eps else q[s].argmax())

    eps = c.epsilon
    a = choose(s)
    for i in range(1, c.steps + 1):
        n, r, end, limit, _ = env.step(a)
        eps = c.epsilon * (1 - i / c.steps)
        b = choose(n)
        if c.algo == "Monte Carlo":
            episode.append((s, a, r))
            if end or limit:
                value = 0.0
                for state, act, reward in reversed(episode):
                    value = reward + c.gamma * value
                    q[state, act] += c.lr * (value - q[state, act])
                episode.clear()
        else:
            target = q[n].max()
            if c.algo == "SARSA":
                target = q[n, b]
            if c.algo == "Expected SARSA":
                target = (1 - eps) * target + eps * q[n].mean()
            q[s, a] += c.lr * (r + c.gamma * (0 if end else target) - q[s, a])
        tick(i, n, a, r, end or limit)
        if end or limit:
            s, _ = env.reset()
            a = choose(s)
        else:
            s, a = n, b
    np.save(path / "model.npy", q)
    env.close()
