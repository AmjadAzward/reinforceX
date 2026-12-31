from backend.bandits import Bandit, compare


def test_matched():
    c = Bandit(probabilities=[0, 1])
    data = compare(c)
    assert data == compare(c)
    for policy in data.values():
        assert sum(policy["pulls"]) == 500
        assert policy["reward"] == policy["pulls"][1]
        assert policy["curve"][-1][1] == policy["pulls"][0]
