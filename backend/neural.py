"""Small CPU teaching implementations for finite action spaces."""

from collections import deque

import gymnasium as gym
import numpy as np
import torch
from torch import nn

from .world import make

CUSTOM = ("REINFORCE", "Double DQN", "Dueling DQN")


class Network(nn.Module):
    def __init__(self, c, env):
        super().__init__()
        self.space = env.observation_space
        size = gym.spaces.flatdim(self.space)
        layers = []
        for w in c.layers or [c.width, c.width]:
            layers.extend([nn.Linear(size, w), getattr(nn, c.activation)()])
            size = w
        self.encoder = nn.Sequential(*layers)
        self.actions = nn.Linear(size, int(env.action_space.n))
        self.value = nn.Linear(size, 1) if c.algo == "Dueling DQN" else None

    def features(self, s):
        return torch.as_tensor(gym.spaces.flatten(self.space, s), dtype=torch.float32)

    def forward(self, x):
        z = self.encoder(x)
        out = self.actions(z)
        if self.value is not None:
            out = self.value(z) + out - out.mean(-1, keepdim=True)
        return out


def neural(c, path, tick):
    torch.set_num_threads(1)
    torch.manual_seed(c.seed)
    rng = np.random.default_rng(c.seed)
    env = make(c)
    net = Network(c, env)
    if c.parent:
        net.load_state_dict(torch.load(path / "parent.pt", weights_only=True))
    target = Network(c, env)
    target.load_state_dict(net.state_dict())
    opt = torch.optim.Adam(net.parameters(), lr=c.lr)
    s, _ = env.reset(seed=c.seed)
    records = deque(maxlen=128)
    replay = deque(maxlen=c.buffer)
    policy = c.algo == "REINFORCE"
    trajectory = []
    losses = []
    for i in range(1, c.steps + 1):
        x = net.features(s)
        with torch.no_grad():
            if policy:
                a = torch.distributions.Categorical(logits=net(x)).sample().item()
            elif rng.random() < c.epsilon * (1 - i / c.steps):
                a = int(rng.integers(env.action_space.n))
            else:
                a = net(x).argmax().item()
        n, r, end, limit, _ = env.step(a)
        loss = None
        if policy:
            trajectory.append((x, a, r))
            if end or limit:
                returns = []
                g = 0.0
                for _, _, reward in reversed(trajectory):
                    g = reward + c.gamma * g
                    returns.append(g)
                states, actions, _ = zip(*trajectory)
                dist = torch.distributions.Categorical(logits=net(torch.stack(states)))
                factors = torch.tensor(
                    [c.gamma**k * v for k, v in enumerate(reversed(returns))]
                )
                loss = -(dist.log_prob(torch.tensor(actions)) * factors).sum()
                trajectory.clear()
        else:
            records.append(
                [
                    (i - 1) % c.buffer,
                    np.asarray(s).tolist(),
                    int(a),
                    float(r),
                    np.asarray(n).tolist(),
                    bool(end),
                    bool(limit),
                ]
            )
            replay.append((x, a, float(r), net.features(n), float(end)))
            if len(replay) >= c.batch and i % 4 == 0:
                batch = [
                    replay[j]
                    for j in rng.choice(len(replay), size=c.batch, replace=False)
                ]
                states, acts, rewards, nexts, dones = zip(*batch)
                nexts = torch.stack(nexts)
                with torch.no_grad():
                    values = target(nexts)
                    selector = net(nexts) if c.algo == "Double DQN" else values
                    best = values.gather(1, selector.argmax(1, keepdim=True)).flatten()
                    y = (
                        torch.tensor(rewards)
                        + c.gamma * (1 - torch.tensor(dones)) * best
                    )
                prediction = net(torch.stack(states))[torch.arange(c.batch), list(acts)]
                loss = nn.functional.smooth_l1_loss(prediction, y)
            if i % 100 == 0:
                target.load_state_dict(net.state_dict())
        if loss is not None:
            opt.zero_grad()
            loss.backward()
            nn.utils.clip_grad_norm_(net.parameters(), 5)
            opt.step()
            losses.append([i, loss.item()])
        tick(i, n, a, r, end or limit)
        s = env.reset()[0] if end or limit else n
    torch.save(net.state_dict(), path / "model.pt")
    env.close()
    summary = (
        {}
        if policy
        else dict(
            bufferStats=dict(
                size=len(replay), capacity=c.buffer, records=list(records)[-c.buffer :]
            )
        )
    )
    return dict(
        parameters=sum(p.numel() for p in net.parameters()),
        network=[
            dict(name=name, inputs=m.in_features, outputs=m.out_features)
            for name, m in net.named_modules()
            if isinstance(m, nn.Linear)
        ],
        **summary,
        loss=losses[-1000:],
        updates=len(losses),
    )
