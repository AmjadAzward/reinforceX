from .world import TABLE, NEURAL, make
import numpy as np


def evaluate(c, path, check=lambda: None):
    from .team import TEAM, run

    if c.env in TEAM:
        return run(c, path, check=check)
    result = {}
    if c.algo in TABLE:
        q = np.load(path / "model.npy")
        result["q"] = q.tolist()

        def predict(s):
            return int(q[s].argmax())
    elif c.algo in NEURAL:
        from .neural import Network, torch

        net = Network(c, make(c))
        net.load_state_dict(torch.load(path / "model.pt", weights_only=True))
        net.eval()

        @torch.no_grad()
        def predict(s):
            return net(net.features(s)).argmax().item()
    else:
        import stable_baselines3 as sb

        model = getattr(sb, c.algo).load(path / "model.zip", device="cpu")

        def predict(s):
            return model.predict(s, deterministic=True)[0]

    from .sim import RESOURCES

    labels = ["trained", "random"]
    if c.env in RESOURCES:
        labels += ["fixed", "heuristic"]
    for label in labels:
        env = make(c)
        scores = []
        for i in range(10):
            seed = c.seed + 100000 + i
            env.action_space.seed(seed)
            s, _ = env.reset(seed=seed)
            frames = [[np.asarray(s).tolist(), None, 0]]
            total = 0.0
            while True:
                check()
                a = predict(s) if label == "trained" else env.action_space.sample()
                if label == "fixed":
                    a = 2
                if label == "heuristic":
                    a = {
                        "Inventory": 4 if s[0] < c.demand else 0,
                        "Battery": 4 if np.sin((s[4] + 1) / 5) < 0 else 0,
                        "Queue": min(4, round(4 * (s[0] + c.demand) / c.capacity)),
                        "Traffic": 3 if s[0] > s[1] else 1,
                    }[c.env]
                s, r, end, limit, _ = env.step(a)
                total += r
                frames.append(
                    [np.asarray(s).tolist(), np.asarray(a).tolist(), float(r)]
                )
                if end or limit:
                    break
            if i == 0:
                result[label + "Replay"] = frames
            scores.append(float(total))
        result[label] = scores
        env.close()
    return result
