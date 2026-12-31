import pytest

from backend.evaluate import evaluate
from backend.train import train
from backend.world import Config


@pytest.mark.parametrize(
    "algo", ["A2C", "PPO", "DQN", "TD3", "SAC", "DDPG", "Double DQN", "Dueling DQN"]
)
def test_inspector(tmp_path, algo):
    c = Config(
        env="Pendulum-v1" if algo in ("SAC", "TD3", "DDPG") else "CartPole-v1",
        steps=80,
        algo=algo,
        buffer=64,
        lr=0.0003,
    )
    stats = train(c, tmp_path, lambda *_: None)
    if algo not in ["A2C", "PPO"]:
        assert stats["bufferStats"]["size"] == 64
        assert len(stats["bufferStats"]["records"]) == 64
    assert evaluate(c, tmp_path)["inspection"]
