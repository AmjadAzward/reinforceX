import numpy as np
from .world import make, TAB, PLAN, NEURAL


def train(c, path, tick):
    from .team import TEAM, run

    if c.algo == "Behavior cloning":
        from .play import clone

        return clone(c, path, tick)
    if c.env in TEAM:
        return run(c, path, tick)
    if c.algo in PLAN:
        from .planning import solve

        return solve(c, path, tick)
    if c.algo in NEURAL:
        from .neural import neural

        return neural(c, path, tick)
    return (tabular if c.algo in TAB else deep)(c, path, tick)


def tabular(c, path, tick):
    stages = c.curriculum + [c.layout]
    stage = 0
    outcomes = []
    history = []
    stage_start = 0
    env = make(c.model_copy(update={"layout": stages[stage]}))
    rng = np.random.default_rng(c.seed)
    q = np.zeros((env.observation_space.n, env.action_space.n))
    if c.parent:
        old = np.load(path.parent / c.parent / "model.npy", allow_pickle=False)
        if old.shape != q.shape or not np.isfinite(old).all():
            raise ValueError("Incompatible or invalid Q-table")
        q[:] = old
    visits = np.zeros_like(q, dtype=int)
    sample = []
    s, _ = env.reset(seed=c.seed)
    episode = []

    def choose(s):
        return int(rng.integers(q.shape[1]) if rng.random() < eps else q[s].argmax())

    eps = c.epsilon
    a = choose(s)
    for i in range(1, c.steps + 1):
        n, r, end, limit, info = env.step(a)
        visits[s, a] += 1
        before = float(q[s, a])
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
        if i <= 50 or i % max(1, c.steps // 250) == 0:
            sample.append(
                [
                    i,
                    int(s),
                    int(a),
                    float(r),
                    int(n),
                    bool(end),
                    bool(limit),
                    before,
                    float(q[s, a]),
                    eps,
                ]
            )
        if i == c.steps // 2:
            np.save(path / "midpoint.npy", q)
        tick(i, n, a, r, end or limit)
        if end or limit:
            outcomes.append(int(info.get("goal", False)))
            if stage < len(stages) - 1 and (
                (len(outcomes) >= 10 and np.mean(outcomes[-10:]) >= c.threshold)
                or i >= c.steps * (stage + 1) // len(stages)
            ):
                history.append(
                    dict(
                        stage=stage,
                        start=stage_start,
                        stop=i,
                        success=float(np.mean(outcomes)),
                    )
                )
                outcomes = []
                stage += 1
                stage_start = i
                env.close()
                env = make(c.model_copy(update={"layout": stages[stage]}))
            s, _ = env.reset()
            a = choose(s)
        else:
            s, a = n, b
    np.save(path / "model.npy", q)
    env.close()
    return dict(
        visits=visits.tolist(), transitions=sample, stages=history, finalStage=stage
    )


def deep(c, path, tick):
    import torch
    import stable_baselines3 as sb
    from stable_baselines3.common.callbacks import BaseCallback

    torch.set_num_threads(1)

    class Observe(BaseCallback):
        def _on_step(self):
            x = self.locals
            tick(
                self.num_timesteps,
                x["infos"][0].get("terminal_observation", x["new_obs"][0]),
                x.get("clipped_actions", x["actions"])[0],
                x["rewards"][0],
                x["dones"][0],
            )
            return True

    opts = {
        "PPO": dict(n_steps=32, batch_size=32, n_epochs=4),
        "A2C": dict(n_steps=5),
    }.get(
        c.algo, dict(buffer_size=c.buffer, batch_size=c.batch, learning_starts=c.batch)
    )
    if c.algo == "DQN":
        opts.update(exploration_initial_eps=c.epsilon)
    agent = getattr(sb, c.algo)(
        "MlpPolicy",
        make(c),
        device="cpu",
        seed=c.seed,
        learning_rate=c.lr,
        gamma=c.gamma,
        policy_kwargs=dict(
            net_arch=c.layers or [c.width, c.width],
            activation_fn=getattr(torch.nn, c.activation),
        ),
        **opts,
    )
    agent.learn(c.steps, callback=Observe())
    agent.save(path / "model.zip")
    from .inspect_policy import replay

    summary = replay(getattr(agent, "replay_buffer", None), c.seed)
    agent.get_env().close()
    return dict(
        **summary,
        updates=agent._n_updates,
        metrics={
            k: float(v)
            for k, v in agent.logger.name_to_value.items()
            if k.startswith("train/") and isinstance(v, (float, int, np.number))
        },
    )
