"""Bounded summaries of the learned networks and actual replay data."""

import numpy as np


def replay(buffer, seed):
    if buffer is None:
        return {}
    n = buffer.size()
    indices = np.random.default_rng(seed).choice(n, min(n, 128), replace=False)

    def value(x):
        return np.asarray(x).tolist()

    records = []
    for i in indices:
        timeout = bool(buffer.timeouts[i, 0])
        records.append(
            [
                int(i),
                value(buffer.observations[i, 0]),
                value(buffer.actions[i, 0]),
                float(buffer.rewards[i, 0]),
                value(buffer.next_observations[i, 0]),
                bool(buffer.dones[i, 0]) and not timeout,
                timeout,
            ]
        )
    return dict(bufferStats=dict(size=n, capacity=buffer.buffer_size, records=records))


def inspect(c, model, s):
    import torch

    with torch.no_grad():
        x, _ = model.policy.obs_to_tensor(np.asarray(s))
        if c.algo == "DQN":
            return {"Q": model.q_net(x)[0].tolist()}
        if c.algo in ("PPO", "A2C"):
            dist = model.policy.get_distribution(x).distribution
            result = {
                "value": model.policy.predict_values(x).item(),
                "entropy": dist.entropy().sum().item(),
            }
            if hasattr(dist, "probs"):
                result["probabilities"] = dist.probs[0].tolist()
            else:
                result.update(
                    mean=dist.mean[0].tolist(), variance=dist.variance[0].tolist()
                )
            return result
        action = (
            model.actor(x, deterministic=True) if c.algo == "SAC" else model.actor(x)
        )
        return {
            "normalizedAction": action[0].tolist(),
            "critics": [v.item() for v in model.critic(x, action)],
        }
