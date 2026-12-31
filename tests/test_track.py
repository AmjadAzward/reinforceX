import pytest

from backend.world import Config, make


def test_custom_road():
    c = Config(env="DriveLab", algo="PPO", course=[0] * 6, sensors=True, obstacle=8)
    env = make(c)
    obs, _ = env.reset(seed=42)
    assert obs[9] == 7
    for _ in range(20):
        obs, r, end, _, info = env.step([0, 1])
        assert sum(info["components"].values()) == pytest.approx(r)
        if end:
            break
    assert end and info["collision"] and not info["goal"]
    with pytest.raises(ValueError):
        Config(course=[1, 2])
