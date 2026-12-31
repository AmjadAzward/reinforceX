import numpy as np
import pytest

from backend.planning import PLANNERS, solve
from backend.world import Config


@pytest.mark.parametrize("method", PLANNERS)
def test_known_goal(tmp_path, method):
    c = Config(layout="S.G\n.XX", gamma=0.9, steps=100).model_copy(
        update={"algo": method}
    )
    solve(c, tmp_path, lambda *_: None)
    q = np.load(tmp_path / "model.npy")
    assert q[0, 1] == pytest.approx(8.95)
    assert q[0].argmax() == 1


def test_multiple_goals(tmp_path):
    from backend.world import shortest

    c = Config(layout="GS.\n..G", algo="Value iteration", slip=0.2)
    assert shortest(c) == [1, 0]
    solve(c, tmp_path, lambda *_: None)
    assert np.load(tmp_path / "model.npy")[1].argmax() == 3
