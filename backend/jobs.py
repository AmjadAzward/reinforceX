import hashlib
import json
import time
from importlib.metadata import version

import numpy as np

from .evaluate import evaluate
from .tracking import tensorboard
from .train import train
from .world import Config


def save(p, data):
    tmp = p.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, allow_nan=False))
    tmp.replace(p)


def work(folder):
    p = folder / "run.json"
    data = json.loads(p.read_text())
    c = Config(**data["config"])
    data.update(episodeSteps=[], episodeSeconds=[])
    start = time.monotonic()
    last = start
    total = 0.0

    def status(state):
        data.update(
            heartbeat=time.time(), status=state, seconds=time.monotonic() - start
        )
        save(p, data)

    def check():
        while (folder / "pause").exists() and not (folder / "cancel").exists():
            status("paused")
            time.sleep(0.15)
        if (folder / "cancel").exists():
            raise InterruptedError
        if time.monotonic() - start > 3600:
            raise TimeoutError("One hour limit")

    def tick(i, s, a, r, done):
        nonlocal total, last
        check()
        if r is None:
            data["step"] = i
            return
        total += float(r)
        if done:
            data["episodeSteps"].append(i)
            data["episodeSeconds"].append(round(time.monotonic() - start, 5))
            data["returns"].append(total)
            total = 0.0
        if time.monotonic() - last > 0.08 or i >= c.steps:
            data.update(
                step=i,
                state=np.asarray(s).tolist(),
                action=np.asarray(a).tolist(),
                reward=float(r),
            )
            status("training")
            last = time.monotonic()

    try:
        data["versions"] = {
            k: version(k)
            for k in ("gymnasium", "stable-baselines3", "numpy", "torch", "pettingzoo")
        }
        import os
        import shutil

        data.update(started=time.time(), worker=os.getpid(), device="cpu")
        status("starting")
        if "evaluationOf" in data or c.parent:
            source = folder.parent / (data.get("evaluationOf") or c.parent)
            old = json.loads((source / "run.json").read_text())
            if old.get("versions") != data["versions"]:
                raise ValueError("Checkpoint package versions differ")
            artifact = next(source.glob("model.*"))
            destination = folder / (
                artifact.name if "evaluationOf" in data else "parent" + artifact.suffix
            )
            shutil.copyfile(artifact, destination)
            with destination.open("rb") as stream:
                if hashlib.file_digest(stream, "sha256").hexdigest() != old.get(
                    "sha256"
                ):
                    raise ValueError("Checkpoint integrity check failed")
        if "evaluationOf" not in data:
            data.update(train(c, folder, tick) or {})
        status("evaluating")
        data.update(evaluate(c, folder, check))
        data["archive"] = True
        artifact = next(folder.glob("model.*"))
        with artifact.open("rb") as stream:
            data["sha256"] = hashlib.file_digest(stream, "sha256").hexdigest()
        if c.tensorboard:
            tensorboard(folder, data)
        data.update(
            ended=time.time(),
            modelBytes=artifact.stat().st_size,
            format=artifact.suffix,
        )
        status("complete")
    except InterruptedError:
        status("cancelled")
    except Exception as exc:
        data = json.loads(p.read_text())
        data["error"] = str(exc)
        status("failed")
    finally:
        for file in folder.glob("parent.*"):
            file.unlink(missing_ok=True)
