import numpy as np
import pytest

from backend.evaluate import evaluate
from backend.train import deep, tabular
from backend.world import TAB, TEAM, WORLDS, Config, make


@pytest.mark.parametrize("name", sorted(set(WORLDS) - set(TEAM)))
def test_env(name):
    env = make(Config(env=name, algo=WORLDS[name][0]))
    s, _ = env.reset(seed=42)
    assert env.observation_space.contains(s)
    assert len(env.step(env.action_space.sample())) == 5
    env.close()


def test_validation():
    for opts in [dict(layout="S#\n#G"), dict(steps=100001), dict(algo="SAC")]:
        with pytest.raises(ValueError):
            Config(**opts)


@pytest.mark.parametrize("algo", TAB)
def test_learning(tmp_path, algo):
    c = Config(layout="SG\n.X", goal=7, algo=algo, steps=1000)
    tabular(c, tmp_path, lambda *args: None)
    result = evaluate(c, tmp_path)
    assert result["trained"] == [7] * 10
    assert result["trainedReplay"] == [[0, None, 0], [1, 1, 7]]
    assert np.any(result["q"])


def test_ppo(tmp_path):
    c = Config(env="CartPole-v1", algo="PPO", steps=64, lr=0.0003)
    steps = []
    deep(c, tmp_path, lambda i, *args: steps.append(i))
    assert steps[-1] == 64
    assert len(evaluate(c, tmp_path)["trained"]) == 10
