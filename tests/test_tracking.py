import gzip
import json

import pytest
from tensorboard.backend.event_processing.event_accumulator import EventAccumulator

from backend.jobs import save, work


def test_tracking(tmp_path):
    p = tmp_path / "run.json"
    save(p, dict(config=dict(tensorboard=True, steps=1000), returns=[]))
    work(tmp_path)
    d = json.loads(p.read_text())
    assert d["status"] == "complete"
    for i, score in enumerate(d["trained"]):
        with gzip.open(tmp_path / f"trained-{i}.json.gz") as f:
            assert sum(row[2] for row in json.load(f)["frames"]) == pytest.approx(
                score, abs=1e-10
            )
    log = EventAccumulator(str(tmp_path / "events")).Reload()
    assert len(log.Scalars("episode/return")) == len(d["returns"])
