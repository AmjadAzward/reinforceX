import pytest
from pettingzoo.test import parallel_api_test, api_test
from backend.team import Arena, aec, run, METHODS, TEAM
from backend.world import Config


def test_interfaces():
    parallel_api_test(Arena(), num_cycles=100)
    api_test(aec(), num_cycles=100)


@pytest.mark.parametrize("method", METHODS)
@pytest.mark.parametrize("world", TEAM)
def test_agents(tmp_path, method, world):
    c = Config(steps=100, lr=0.001).model_copy(update=dict(algo=method, env=world))
    run(c, tmp_path, lambda *_: None)
    scores = run(c, tmp_path)["trainedAgents"]
    assert len(scores) == 10
    assert all(a == (b if world == TEAM[0] else -b) for a, b in scores)
