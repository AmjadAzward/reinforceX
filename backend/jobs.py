from .world import Config
from .tracking import tensorboard
from importlib.metadata import version
import hashlib
from .train import train
from .evaluate import evaluate
import json, time
import numpy as np


def save(p, data):
    tmp = p.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, allow_nan=False))
    tmp.replace(p)


def work(folder):
    p = folder / "run.json"
    data = json.loads(p.read_text())
    c = Config(**data["config"])
    start = time.monotonic()
    last = start
    total = 0.0

    def status(state):
        data.update(status=state, seconds=time.monotonic() - start)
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
        status("starting")
        data.update(train(c, folder, tick) or {})
        status("evaluating")
        data.update(evaluate(c, folder, check))
        data["archive"] = True
        artifact = next(folder.glob("model.*"))
        with artifact.open("rb") as stream:
            data["sha256"] = hashlib.file_digest(stream, "sha256").hexdigest()
        if c.tensorboard:
            tensorboard(folder, data)
        status("complete")
    except InterruptedError:
        status("cancelled")
    except Exception as exc:
        data["error"] = str(exc)
        status("failed")
