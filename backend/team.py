"""Two simultaneous learners with egocentric observations."""

import numpy as np
from gymnasium.spaces import Discrete
from pettingzoo import ParallelEnv
from pettingzoo.utils.conversions import parallel_to_aec

TEAM = ("Team rendezvous", "Beacon race")
METHODS = ("Independent Q", "Shared Q", "Independent PPO")


class Arena(ParallelEnv):
    render_mode = None
    metadata = {"name": "beacons_v1", "is_parallelizable": True, "render_modes": []}
    possible_agents = ["player_0", "player_1"]

    def __init__(self, cooperate=True):
        self.cooperate = cooperate
        self.actions = {i: Discrete(5) for i in self.possible_agents}
        self.states = {i: Discrete(625) for i in self.possible_agents}

    def action_space(self, agent):
        return self.actions[agent]

    def observation_space(self, agent):
        return self.states[agent]

    def observe(self):
        return {
            i: np.int64(self.pos[k] * 25 + self.pos[1 - k])
            for k, i in enumerate(self.possible_agents)
        }

    def reset(self, seed=None, options=None):
        self.agents = self.possible_agents.copy()
        if seed is not None or not hasattr(self, "rng"):
            self.rng = np.random.default_rng(seed)
        self.pos = self.rng.choice([0, 4, 20, 24], size=2, replace=False).tolist()
        self.time = 0
        return self.observe(), {i: {} for i in self.agents}

    def step(self, actions):
        if not self.agents:
            return {}, {}, {}, {}, {}
        self.time += 1
        for k, i in enumerate(self.agents):
            y, x = divmod(self.pos[k], 5)
            dy, dx = [(-1, 0), (0, 1), (1, 0), (0, -1), (0, 0)][actions[i]]
            if 0 <= x + dx < 5 and 0 <= y + dy < 5:
                self.pos[k] += dy * 5 + dx
        hits = [p == 12 for p in self.pos]
        done = all(hits) if self.cooperate else any(hits)
        rewards = {
            i: (10.0 if done else 0.1 * sum(hits) - 0.15)
            if self.cooperate
            else float(hits[k] - hits[1 - k])
            for k, i in enumerate(self.agents)
        }
        term = {i: done for i in self.agents}
        trunc = {i: self.time >= 50 and not done for i in self.agents}
        if done or self.time >= 50:
            self.agents = []
        return (
            self.observe(),
            rewards,
            term,
            trunc,
            {i: {} for i in self.possible_agents},
        )


def aec(cooperate=True):
    return parallel_to_aec(Arena(cooperate))


def run(c, path, tick=None, check=lambda: None):
    env = Arena(c.env == TEAM[0])
    ids = env.possible_agents
    rng = np.random.default_rng(c.seed)
    ppo = c.algo == METHODS[2]
    location = path / ("model.pt" if ppo else "model.npy")
    if ppo:
        import torch
        from torch import nn

        torch.manual_seed(c.seed)
        torch.set_num_threads(1)
        nets = nn.ModuleList(
            [
                nn.Sequential(
                    nn.Embedding(625, c.width), nn.Tanh(), nn.Linear(c.width, 6)
                )
                for i in ids
            ]
        )
        optimizer = torch.optim.Adam(nets.parameters(), lr=c.lr)
        if not tick:
            nets.load_state_dict(torch.load(location, weights_only=True))
    else:
        q = (
            np.zeros((1 if c.algo == METHODS[1] else 2, 625, 5))
            if tick
            else np.load(location)
        )

    if tick and c.parent:
        if ppo:
            nets.load_state_dict(torch.load(path / "parent.pt", weights_only=True))
        else:
            q[:] = np.load(path / "parent.npy", allow_pickle=False)

    def episode(seed, offset, random=False):
        obs, _ = env.reset(seed=seed)
        scores = np.zeros(2)
        trace = [[env.pos.copy(), None, 0, [0, 0]]]
        samples = []
        while env.agents:
            check()
            acts = {}
            logs = []
            for k, i in enumerate(ids):
                if random:
                    act = rng.integers(5)
                elif ppo:
                    with torch.no_grad():
                        logits = nets[k](torch.tensor(obs[i]))[:5]
                        dist = torch.distributions.Categorical(logits=logits)
                        a = dist.sample() if tick else logits.argmax()
                        logs.append(dist.log_prob(a))
                        act = a.item()
                elif tick and rng.random() < c.epsilon * (1 - offset / c.steps):
                    act = rng.integers(5)
                else:
                    act = q[k % len(q), obs[i]].argmax()
                acts[i] = int(act)
            new, rewards, term, trunc, _ = env.step(acts)
            offset += 1
            values = list(rewards.values())
            scores += values
            trace.append([env.pos.copy(), list(acts.values()), values[0], values])
            if tick:
                if ppo:
                    samples.append(
                        (list(obs.values()), list(acts.values()), logs, values)
                    )
                else:
                    for k, i in enumerate(ids):
                        table = q[k % len(q)]
                        table[obs[i], acts[i]] += c.lr * (
                            rewards[i]
                            + c.gamma * (not term[i]) * table[new[i]].max()
                            - table[obs[i], acts[i]]
                        )
                tick(offset, *trace[-1][:3], not env.agents)
                if offset == c.steps:
                    break
            obs = new
        if tick and ppo:
            for k, net in enumerate(nets):
                states, actions, logs, rs = [
                    torch.tensor([row[j][k] for row in samples]) for j in range(4)
                ]
                returns = rs.clone()
                with torch.no_grad():
                    future = 0 if term[ids[k]] else net(torch.tensor(new[ids[k]]))[5]
                    for j in reversed(range(len(samples))):
                        future = returns[j] = rs[j] + c.gamma * future
                    advantages = returns - net(states)[:, 5]
                for _ in range(4):
                    output = net(states)
                    log = torch.distributions.Categorical(
                        logits=output[:, :5]
                    ).log_prob(actions)
                    ratio = (log - logs).exp()
                    surrogate = torch.minimum(
                        ratio * advantages, ratio.clamp(0.8, 1.2) * advantages
                    )
                    loss = (0.5 * (returns - output[:, 5]).square() - surrogate).mean()
                    optimizer.zero_grad()
                    loss.backward()
                    optimizer.step()
        return offset, scores.tolist(), trace

    if tick:
        offset = 0
        while offset < c.steps:
            offset, _, _ = episode(c.seed + offset, offset)
        if ppo:
            torch.save(nets.state_dict(), location)
        else:
            np.save(location, q)
        return {}
    result = {}
    for label in ["trained", "random"]:
        pairs = []
        for i in range(c.episodes):
            _, scores, trace = episode(c.seed + 100000 + i, 0, label == "random")
            from .tracking import episode as save_trace

            save_trace(path, label, i, trace, [])
            pairs.append(scores)
            if not i:
                result[label + "Replay"] = trace
        result[label] = [s[0] for s in pairs]
        result[label + "Agents"] = pairs
    return result
