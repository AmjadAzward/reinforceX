import json
import multiprocessing
import os
import shutil
import threading
import time
from collections import deque
from contextlib import asynccontextmanager
from pathlib import Path
from uuid import UUID, uuid4

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse

from fastapi.middleware.cors import CORSMiddleware
from .access import Access
from .catalog import Catalog
from .jobs import save, work
from .puzzles import PUZZLES
from .play import Play, play
from .sim import CONTINUOUS, GAMES, RESOURCES
from .team import METHODS, TEAM
from .world import NEURAL, PLAN, TAB, TABLE, WORLDS, Config

finished = {"failed", "cancelled", "complete"}
queue = deque()


@asynccontextmanager
async def lifespan(app):
    global catalog
    catalog = Catalog(root)
    for file in root.glob("*/run.json"):
        d = read(file.parent)
        d.setdefault("created", file.stat().st_mtime)
        if d["status"] not in finished:
            d.update(status="failed", error="Server restarted during run")
            save(file, d)
        catalog.put(d)
    yield
    with lock:
        queue.clear()
        if worker and worker.is_alive():
            worker.terminate()
            worker.join(3)


app = FastAPI(title="ReinforceX", lifespan=lifespan)
app.add_middleware(Access)
if os.getenv("RX_ORIGINS"):
    app.add_middleware(
        CORSMiddleware,
        allow_origins=os.environ["RX_ORIGINS"].split(","),
        allow_methods=["GET", "POST", "DELETE"],
        allow_headers=["Content-Type", "Authorization"],
    )
root = Path(os.getenv("RX_ROOT", "runs"))
lock = threading.Lock()
worker = None


@app.post("/api/play")
def human(payload: Play):
    return play(payload)


@app.post("/api/validate")
def validate(config: Config):
    return config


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
        puzzles=PUZZLES,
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
    entries = catalog.history()
    for entry in entries:
        if entry["status"] not in finished:
            try:
                current = read(root / entry["id"])
                entry.update(
                    {
                        k: current[k]
                        for k in ["status", "step", "trained", "random", "seconds"]
                        if k in current
                    }
                )
            except (HTTPException, FileNotFoundError):
                pass
    return entries


def usage():
    total = 0
    for base, _, files in os.walk(root):
        for file in files:
            try:
                total += (Path(base) / file).stat().st_size
            except FileNotFoundError:
                pass
    return total


def storage_limit():
    return int(os.getenv("RX_STORAGE_MB", "4096")) * 1024**2


def advance():
    global worker
    if not queue:
        worker = None
        return
    folder = queue.popleft()
    worker = multiprocessing.get_context("spawn").Process(
        target=work, args=(folder,), daemon=True
    )
    worker.start()
    threading.Thread(target=monitor, args=(worker, folder), daemon=True).start()


def monitor(proc, folder):
    import psutil

    started = time.monotonic()
    reason = "Worker interrupted"
    last_storage_check = 0
    while proc.is_alive():
        try:
            if time.monotonic() - last_storage_check > 5:
                last_storage_check = time.monotonic()
                if usage() > storage_limit():
                    reason = "Workspace storage budget exceeded"
                    proc.terminate()
            if (
                time.monotonic() - started > 3600
                or psutil.Process(proc.pid).memory_info().rss
                > int(os.getenv("RX_RAM_MB", "2048")) * 1024**2
            ):
                reason = "Worker exceeded time or memory budget"
                proc.terminate()
        except (psutil.NoSuchProcess, FileNotFoundError):
            pass
        proc.join(0.5)
    with lock:
        if not folder.exists():
            advance()
            return
        d = read(folder)
        if d["status"] not in finished:
            d.update(status="failed", error=reason)
            save(folder / "run.json", d)
        catalog.put(d)
        advance()


@app.post("/api/runs")
def start(config: Config):
    return enqueue(config)


@app.post("/api/runs/{uid}/evaluate")
def reevaluate(uid: UUID, config: Config):
    return enqueue(config, str(uid))


def enqueue(config, source=None):
    with lock:
        if usage() >= storage_limit() or shutil.disk_usage(root).free < 256 * 1024**2:
            raise HTTPException(507, "Release local storage before training")
        if len(queue) >= 8 or len(catalog.history()) >= 500:
            raise HTTPException(429, "Queue or local history limit reached")
        if source:
            d = read(root / source)
            old = Config(**d["config"])
            if (
                not d.get("sha256")
                or d["status"] != "complete"
                or any(
                    getattr(config, key) != getattr(old, key)
                    for key in ("env", "algo", "width", "layers", "activation")
                )
                or (
                    config.env == "GridWorld"
                    and [len(row) for row in config.layout.splitlines()]
                    != [len(row) for row in old.layout.splitlines()]
                )
            ):
                raise HTTPException(422, "Incompatible evaluation model")
        if config.parent and not source:
            previous = read(root / config.parent)
            old = Config(**previous["config"])
            if (
                previous["status"] != "complete"
                or old.env != config.env
                or not previous.get("sha256")
                or (config.algo in TAB and old.algo not in TABLE)
                or (
                    config.algo not in TAB
                    and any(
                        getattr(config, k) != getattr(old, k)
                        for k in ("algo", "layers", "width", "activation")
                    )
                )
                or (
                    old.env == "GridWorld"
                    and [len(r) for r in old.layout.splitlines()]
                    != [len(r) for r in config.layout.splitlines()]
                )
            ):
                raise HTTPException(422, "Incompatible source model")
        uid = str(uuid4())
        folder = root / uid
        folder.mkdir(parents=True)
        data = dict(
            id=uid,
            created=time.time(),
            status="queued",
            config=config.model_dump(),
            returns=[],
            step=0,
        )
        if source:
            data["evaluationOf"] = source
        save(folder / "run.json", data)
        catalog.put(data)
        queue.append(folder)
        if worker is None:
            advance()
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
    with lock:
        if action == "cancel" and folder in queue:
            queue.remove(folder)
            d = read(folder)
            d["status"] = "cancelled"
            save(folder / "run.json", d)
            catalog.put(d)
            return d
    if action == "resume":
        (folder / "pause").unlink(missing_ok=True)
    elif action in ["cancel", "pause"]:
        (folder / action).touch()
    else:
        raise HTTPException(404, "Unknown command")
    return report(uid)


@app.delete("/api/runs/{uid}")
def remove(uid: UUID):
    with lock:
        if report(uid)["status"] not in finished or any(
            read(f)["config"].get("parent") == str(uid) for f in queue
        ):
            raise HTTPException(409, "Run is in use")
        if any(
            (r["config"].get("parent") == str(uid) or r.get("evaluationOf") == str(uid))
            and r["status"] not in finished
            for r in catalog.history()
        ):
            raise HTTPException(409, "Active transfer")
        shutil.rmtree(root / str(uid))
        catalog.remove(str(uid))
        return {"deleted": str(uid)}


import asyncio

from fastapi import WebSocket, WebSocketDisconnect
from fastapi.responses import StreamingResponse

from .reports import export


@app.get("/api/runs/{uid}/export/{fmt}")
def reports(uid: UUID, fmt: str):
    d = report(uid)
    if d["status"] != "complete":
        raise HTTPException(409, "Incomplete run")
    return export(d, fmt)


@app.get("/api/runs/{uid}/midpoint")
def midpoint(uid: UUID):
    p = root / str(uid) / "midpoint.npy"
    if not p.exists() or report(uid)["status"] != "complete":
        raise HTTPException(404, "No midpoint table")
    return FileResponse(p, filename=f"{uid}-midpoint.npy")


async def changes(uid):
    previous = None
    while True:
        snapshot = await asyncio.to_thread(report, uid)
        if snapshot != previous:
            yield snapshot
            previous = snapshot
        if snapshot["status"] in finished:
            return
        await asyncio.sleep(0.25)


@app.get("/api/runs/{uid}/events")
def events(uid: UUID):
    report(uid)

    async def stream():
        async for data in changes(uid):
            yield "data: " + json.dumps(data) + "\n\n"

    return StreamingResponse(
        stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"},
    )


@app.websocket("/api/runs/{uid}/ws")
async def socket(ws: WebSocket, uid: UUID):
    if not (root / str(uid) / "run.json").exists():
        await ws.close(code=1008)
        return
    await ws.accept()
    try:
        async for data in changes(uid):
            await ws.send_json(data)
        await ws.close()
    except WebSocketDisconnect:
        pass


@app.get("/api/system")
def system():
    import psutil

    return dict(
        cpu=psutil.cpu_percent(),
        availableMB=round(psutil.virtual_memory().available / 1024**2),
        queue=len(queue),
        active=worker is not None,
        limitMB=int(os.getenv("RX_RAM_MB", "2048")),
        storageLimitMB=storage_limit() // 1024**2,
        diskMB=round(shutil.disk_usage(root).free / 1024**2),
    )


@app.get("/api/runs/{uid}/episodes/{policy}/{index}")
def replay(uid: UUID, policy: str, index: int):
    import gzip

    if (
        policy not in ("trained", "random", "fixed", "heuristic", "stress")
        or not 0 <= index < 50
    ):
        raise HTTPException(404, "Invalid episode")
    p = root / str(uid) / f"{policy}-{index}.json.gz"
    if not p.is_file() or report(uid)["status"] != "complete":
        raise HTTPException(404, "Episode unavailable")
    with gzip.open(p, "rt") as stream:
        return json.load(stream)


from .bandits import Bandit, compare


@app.post("/api/bandits")
def bandits(config: Bandit):
    return compare(config)


from pydantic import BaseModel, Field


class Metadata(BaseModel):
    name: str = Field("", max_length=100)
    notes: str = Field("", max_length=2000)
    tags: str = Field("", max_length=200)
    archived: bool = False


@app.patch("/api/runs/{uid}")
def annotate(uid: UUID, body: Metadata):
    with lock:
        data = report(uid)
        if data["status"] not in finished:
            raise HTTPException(409, "Run is active")
        data["metadata"] = body.model_dump()
        save(root / str(uid) / "run.json", data)
        catalog.put(data)
        return data
