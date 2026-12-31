import numpy as np
import pytest
from backend.world import Config
from backend.planning import PLANNERS, solve


@pytest.mark.parametrize("method", PLANNERS)
def test_known_goal(tmp_path, method):
    c = Config(layout="S.G\n.XX", gamma=0.9, steps=100).model_copy(
        update={"algo": method}
    )
    solve(c, tmp_path, lambda *_: None)
    q = np.load(tmp_path / "model.npy")
    assert q[0, 1] == pytest.approx(8.95)
    assert q[0].argmax() == 1
