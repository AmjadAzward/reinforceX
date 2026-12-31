import pytest
from backend.world import Config, NEURAL, PLAN
from backend.train import train
from backend.evaluate import evaluate


@pytest.mark.parametrize("a", NEURAL + PLAN + ("DDPG",))
def test_method(tmp_path, a):
    c = Config(
        algo=a,
        env="Pendulum-v1" if a == "DDPG" else "GridWorld",
        layout="SG\n.X",
        steps=80,
        lr=0.001,
        layers=[16, 8],
    )
    stats = train(c, tmp_path, lambda *_: None)
    if a not in PLAN:
        assert stats["updates"] > 0
    assert len(evaluate(c, tmp_path)["trained"]) == 10
