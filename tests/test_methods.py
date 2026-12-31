import pytest

from backend.evaluate import evaluate
from backend.train import train
from backend.world import NEURAL, PLAN, Config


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


@pytest.mark.parametrize("algo", ["PPO", "Double DQN", "Independent PPO", "Shared Q"])
def test_fine_tune(tmp_path, algo):
    import json

    from backend.jobs import save, work

    parent = "11111111-1111-1111-1111-111111111111"
    env = "Beacon race" if algo in ["Independent PPO", "Shared Q"] else "CartPole-v1"
    for uid in (parent, "child"):
        folder = tmp_path / uid
        folder.mkdir()
        p = folder / "run.json"
        config = Config(
            env=env,
            algo=algo,
            steps=64,
            lr=0.0003,
            parent=parent if uid == "child" else None,
            episodes=2,
        )
        save(p, dict(config=config.model_dump(), step=0, returns=[]))
        work(folder)
        d = json.loads(p.read_text())
        assert d["status"] == "complete", d.get("error")
        assert not list(folder.glob("parent.*"))
