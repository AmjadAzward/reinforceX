"""Keep bulky episode data out of live progress updates."""

import gzip
import json
import time
from pathlib import Path


def episode(path: Path, label: str, index: int, frames, components):
    with gzip.open(path / f"{label}-{index}.json.gz", "wt", compresslevel=2) as f:
        json.dump(dict(frames=frames, components=components), f, allow_nan=False)


def tensorboard(folder, data):
    from tensorboard.compat.proto.event_pb2 import Event
    from tensorboard.compat.proto.summary_pb2 import Summary
    from tensorboard.summary.writer.event_file_writer import EventFileWriter

    writer = EventFileWriter(str(folder / "events"))

    def scalar(tag, step, value):
        writer.add_event(
            Event(
                wall_time=time.time(),
                step=step,
                summary=Summary(
                    value=[Summary.Value(tag=tag, simple_value=float(value))]
                ),
            )
        )

    try:
        for i, r in enumerate(data["returns"]):
            scalar("episode/return", i + 1, r)
        for i, v in data.get("loss", []):
            scalar("train/loss", i, v)
        for key in ("random", "trained", "stress", "fixed", "heuristic"):
            for i, v in enumerate(data.get(key, [])):
                scalar("evaluation/" + key, i + 1, v)
    finally:
        writer.close()
