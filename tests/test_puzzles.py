import pytest

from backend.puzzles import PUZZLES
from backend.world import Config, make


@pytest.mark.parametrize(
    "game,actions",
    [
        (0, [1] * 4 + [3] * 2 + [2] * 4 + [1] * 2),
        (1, [1] * 4 + [2] * 4),
        (2, [1] * 4 + [3] * 4 + [2] * 4 + [1] * 4),
    ],
)
def test_solution(game, actions):
    env = make(Config(env=PUZZLES[game]))
    env.reset(seed=42)
    for a in actions:
        state, r, done, _, info = env.step(a)
    assert done and info["goal"] and r == 10
