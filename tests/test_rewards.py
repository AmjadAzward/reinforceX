from backend.evaluate import evaluate
from backend.train import train
from backend.world import Config, make


def test_reward(tmp_path):
    c = Config(layout="SG\n..", collision=-4, clip=2, noise=1, steps=500)
    env = make(c)
    env.reset()
    assert env.step(0)[1] == -2
    train(c, tmp_path, lambda *_: None)
    result = evaluate(c, tmp_path)
    assert result["stress"] == result["random"]
    assert all(result["trainedSummary"]["successes"])
    for frame, parts in zip(result["trainedReplay"][1:], result["trainedBreakdown"]):
        assert frame[2] == sum(parts.values())
