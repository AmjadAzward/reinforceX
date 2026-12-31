"""Execute the CPU examples without launching the web service."""

import json
import statistics
import tempfile
from pathlib import Path

from backend.jobs import save, work
from backend.world import Config


def measure(config):
    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder)
        save(path / "run.json", dict(config=config.model_dump(), returns=[], step=0))
        work(path)
        d = json.loads((path / "run.json").read_text())
        if d["status"] != "complete":
            raise RuntimeError(d.get("error", d["status"]))
        return dict(
            config=d["config"],
            versions=d["versions"],
            steps=d["step"],
            elapsed=d["seconds"],
            completed=len(d["returns"]),
            trainingTotal=sum(d["returns"]),
            goals=sum(d["trainedSummary"]["successes"])
            if d.get("trainedSummary", {}).get("successes")
            else None,
            **{
                k: d[k]
                for k in ["trained", "random", "heuristic", "fixed", "trainedAgents"]
                if k in d
            },
            mean=statistics.mean(d["trained"]),
            baseline=statistics.mean(d["random"]),
        )


if __name__ == "__main__":
    for item in json.loads(Path(__file__).with_name("cpu.json").read_text()):
        print(json.dumps(measure(Config(**item))), flush=True)
