import numpy as np

from .world import NEURAL, TABLE, make


def evaluate(c, path, check=lambda: None):
    from .team import TEAM, run

    if c.env in TEAM:
        return run(c, path, check=check)
    from .tracking import episode

    result = {}
    if c.env == "GridWorld":
        from .world import shortest

        result["shortest"] = shortest(c)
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
    if c.noise:
        labels.append("stress")
    if c.env in RESOURCES:
        labels += ["fixed", "heuristic"]
    for label in labels:
        env = make(c)
        scores = []
        lengths = []
        successes = []
        noise = np.random.default_rng(c.seed + 200000)
        for i in range(c.episodes):
            seed = c.seed + 100000 + i
            env.action_space.seed(seed)
            s, _ = env.reset(seed=seed)
            if label == "trained" and i == 0 and c.algo not in TABLE:
                if c.algo in NEURAL:
                    with torch.no_grad():
                        vector = net.features(s)
                        hidden = net.encoder(vector)
                        output = net(vector)
                        result["inspection"] = {
                            "lastHiddenMean": hidden.mean().item(),
                            "lastHiddenSD": hidden.std().item(),
                        }
                        if c.algo == "REINFORCE":
                            result["inspection"]["probabilities"] = output.softmax(
                                0
                            ).tolist()
                        else:
                            result["inspection"]["Q"] = output.tolist()
                else:
                    from .inspect_policy import inspect

                    result["inspection"] = inspect(c, model, s)
            frames = [[np.asarray(s).tolist(), None, 0]]
            total = 0.0
            breakdown = []
            while True:
                check()
                a = (
                    predict(s)
                    if label == "trained"
                    or (label == "stress" and noise.random() >= c.noise)
                    else env.action_space.sample()
                )
                if label == "fixed":
                    a = 2
                if label == "heuristic":
                    a = {
                        "Inventory": 4 if s[0] < c.demand else 0,
                        "Battery": 4 if np.sin((s[4] + 1) / 5) < 0 else 0,
                        "Queue": min(4, round(4 * (s[0] + c.demand) / c.capacity)),
                        "Traffic": 3 if s[0] > s[1] else 1,
                    }[c.env]
                s, r, end, limit, info = env.step(a)
                breakdown.append(info.get("components", {"environment": float(r)}))
                total += r
                frames.append(
                    [np.asarray(s).tolist(), np.asarray(a).tolist(), float(r)]
                )
                if end or limit:
                    break
            episode(path, label, i, frames, breakdown)
            if i == 0:
                result[label + "Replay"] = frames
                result[label + "Breakdown"] = breakdown
            lengths.append(len(frames) - 1)
            if "goal" in info:
                successes.append(info["goal"])
            scores.append(float(total))
        result[label] = scores
        result[label + "Summary"] = dict(
            mean=float(np.mean(scores)),
            sd=float(np.std(scores, ddof=1)),
            median=float(np.median(scores)),
            lengths=lengths,
            successes=successes,
        )
        env.close()
    return result
