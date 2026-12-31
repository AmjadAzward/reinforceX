import pytest

from backend.evaluate import evaluate
from backend.play import Play, play
from backend.train import train
from backend.world import Config


def test_demo(tmp_path):
    c = Config(layout="S.G\n..X", algo="Behavior cloning", demo=[1, 1])
    assert play(Play(config=c, actions=c.demo))["done"]
    train(c, tmp_path, lambda *_: None)
    assert evaluate(c, tmp_path)["trained"] == [9.95] * 10


def test_transfer(tmp_path):
    uid = "11111111-1111-1111-1111-111111111111"
    (tmp_path / uid).mkdir()
    c = Config(layout="SG\n.X", curriculum=["SG\n.."], steps=1000)
    assert train(c, tmp_path / uid, lambda *_: None)["finalStage"] == 1
    (tmp_path / "child").mkdir()
    import shutil

    shutil.copyfile(tmp_path / uid / "model.npy", tmp_path / "child" / "parent.npy")
    train(c.model_copy(update={"parent": uid}), tmp_path / "child", lambda *_: None)
    assert evaluate(c, tmp_path / "child")["trained"] == [10] * 10
    with pytest.raises(ValueError):
        Config(curriculum=["SG\n.X"])
