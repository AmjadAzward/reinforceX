import pytest

from backend.search import Search, candidates
from backend.world import Config


def test_bounded():
    s = Search(base=Config(), mode="random", space={"lr": [0.01, 0.03, 0.05]}, limit=2)
    assert len(candidates(s)) == 2
    assert candidates(s) == candidates(s)
    with pytest.raises(ValueError):
        Search(base=Config(), space={"steps": [1]})
    with pytest.raises(ValueError):
        candidates(Search(base=Config(), space={"gamma": [1.1]}))
