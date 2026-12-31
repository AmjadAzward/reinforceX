import json, multiprocessing, threading
from pathlib import Path
from uuid import UUID, uuid4
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from .world import WORLDS, Config, TABLE, NEURAL, PLAN
from .team import METHODS, TEAM
from .sim import CONTINUOUS, GAMES, RESOURCES
from .jobs import save, work

app = FastAPI(title="ReinforceX")
root = Path("runs")
lock = threading.Lock()
worker = None


@app.get("/api/worlds")
def worlds():
    from importlib.metadata import version

    sources = {
        a: (
            "ReinforceX · NumPy " + version("numpy")
            if a in TABLE
            else "ReinforceX · PyTorch " + version("torch")
            if a in NEURAL
            else "Stable-Baselines3 " + version("stable-baselines3")
        )
        for methods in WORLDS.values()
        for a in methods
    }
    for method in METHODS:
        sources[method] = "ReinforceX · PettingZoo " + version("pettingzoo")
    return dict(
        games=GAMES,
        resources=RESOURCES,
        simulations=CONTINUOUS,
        teams=TEAM,
        options=WORLDS,
        defaults=Config(),
        sources=sources,
        planners=PLAN,
    )


def read(folder):
    p = folder / "run.json"
    if not p.exists():
        raise HTTPException(404, "Unknown experiment")
    return json.loads(p.read_text())


@app.get("/api/runs")
def history():
    return [
        {
            key: d[key]
            for key in ["id", "status", "config", "step", "trained", "random"]
            if key in d
        }
        for d in (
            read(p.parent)
            for p in sorted(
                root.glob("*/run.json"), key=lambda x: -x.parent.stat().st_mtime
            )
        )
    ]


@app.post("/api/runs")
def start(config: Config):
    global worker
    with lock:
        if worker and worker.is_alive():
            raise HTTPException(409, "Worker busy")
        uid = str(uuid4())
        folder = root / uid
        folder.mkdir(parents=True)
        data = dict(
            id=uid, status="queued", config=config.model_dump(), returns=[], step=0
        )
        save(folder / "run.json", data)
        worker = multiprocessing.get_context("spawn").Process(
            target=work, args=(folder,), daemon=True
        )
        worker.start()
        return data


@app.get("/api/runs/{uid}")
def report(uid: UUID):
    return read(root / str(uid))


@app.get("/api/runs/{uid}/model")
def download(uid: UUID):
    d = report(uid)
    if d["status"] != "complete":
        raise HTTPException(409, "No completed model")
    ext = (
        "npy"
        if d["config"]["algo"] in TABLE + METHODS[:2]
        else "pt"
        if d["config"]["algo"] in NEURAL + METHODS[2:]
        else "zip"
    )
    return FileResponse(root / str(uid) / ("model." + ext), filename=f"{uid}.{ext}")


@app.post("/api/runs/{uid}/{action}")
def control(uid: UUID, action: str):
    folder = root / str(uid)
    if report(uid)["status"] in ["complete", "cancelled", "failed"]:
        raise HTTPException(409, "Run finished")
    if action == "resume":
        (folder / "pause").unlink(missing_ok=True)
    elif action in ["cancel", "pause"]:
        (folder / action).touch()
    else:
        raise HTTPException(404, "Unknown command")
    return report(uid)
