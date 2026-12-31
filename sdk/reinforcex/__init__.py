"""Standard library client for the ReinforceX service."""

import argparse
import json
import os
import time
from pathlib import Path
from urllib.request import Request, urlopen
from uuid import UUID


class ReinforceXClient:
    def __init__(self, base_url="http://127.0.0.1:8000", token=None):
        self.url = base_url.rstrip("/") + "/api/"
        self.headers = {"Content-Type": "application/json"}
        if token:
            self.headers["Authorization"] = "Bearer " + token

    def request(self, path, data=None, binary=False):
        req = Request(
            self.url + path,
            headers=self.headers,
            data=None if data is None else json.dumps(data).encode(),
        )
        with urlopen(req, timeout=30) as r:
            return r.read() if binary else json.load(r)

    def environments(self):
        return self.request("worlds")

    def train(self, **config):
        return self.request("runs", config)

    def jobs(self):
        return self.request("runs")

    def status(self, uid):
        return self.request("runs/" + str(UUID(uid)))

    def control(self, uid, action):
        if action not in ("pause", "cancel", "resume"):
            raise ValueError(action)
        return self.request(f"runs/{UUID(uid)}/{action}", {})

    def wait(self, uid, timeout=3700):
        deadline = time.monotonic() + timeout
        while time.monotonic() < deadline:
            d = self.status(uid)
            if d["status"] in ("complete", "cancelled", "failed"):
                return d
            time.sleep(0.5)
        raise TimeoutError(uid)

    def download(self, uid, fmt="pdf"):
        if fmt not in ("pdf", "csv", "training", "model"):
            raise ValueError(fmt)
        return self.request(
            f"runs/{UUID(uid)}/" + ("model" if fmt == "model" else "export/" + fmt),
            binary=True,
        )

    def benchmark(self, configs):
        return [self.wait(self.train(**config)["id"]) for config in configs]


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--url", default="http://127.0.0.1:8000")
    sub = p.add_subparsers(dest="cmd", required=True)
    for name in ["environments", "algorithms", "models"]:
        sub.add_parser(name).add_argument("action", choices=["list"])
    job = sub.add_parser("jobs")
    job.add_argument("action", choices=["list", "status", "pause", "resume", "cancel"])
    job.add_argument("id", nargs="?")
    train = sub.add_parser("train")
    train.add_argument("--env", default="GridWorld")
    train.add_argument("--algo", default="Q-Learning")
    train.add_argument("--steps", type=int, default=5000)
    train.add_argument("--seed", type=int, default=42)
    train.add_argument("--lr", type=float)
    sub.add_parser("benchmark").add_argument("file", type=Path)
    for name in ["replay", "evaluate", "report", "model"]:
        cmd = sub.add_parser(name)
        cmd.add_argument("id")
        if name in ("report", "model"):
            cmd.add_argument("output", type=Path)
    args = p.parse_args()
    client = ReinforceXClient(args.url, os.getenv("RX_TOKEN"))
    if args.cmd == "train":
        lr = (
            args.lr
            if args.lr is not None
            else (
                0.2
                if args.algo
                in (
                    "Q-Learning",
                    "SARSA",
                    "Expected SARSA",
                    "Monte Carlo",
                    "Independent Q",
                    "Shared Q",
                )
                else 0.0003
            )
        )
        result = client.train(
            env=args.env, algo=args.algo, steps=args.steps, seed=args.seed, lr=lr
        )
    elif args.cmd == "jobs":
        if args.action != "list" and not args.id:
            p.error("Supply a run ID")
        result = (
            client.jobs()
            if args.action == "list"
            else client.status(args.id)
            if args.action == "status"
            else client.control(args.id, args.action)
        )
    elif args.cmd == "benchmark":
        result = client.benchmark(json.loads(args.file.read_text()))
    elif args.cmd == "models":
        result = [r for r in client.jobs() if r["status"] == "complete"]
    elif args.cmd in ("report", "model"):
        data = client.download(args.id, "model" if args.cmd == "model" else "pdf")
        with args.output.open("xb") as out:
            out.write(data)
        return
    elif args.cmd in ("replay", "evaluate"):
        run = client.status(args.id)
        if run["status"] != "complete":
            p.error("Evaluation has not completed")
        result = (
            run["trainedReplay"]
            if args.cmd == "replay"
            else {k: run[k] for k in ("trained", "random")}
        )
    else:
        result = client.environments()[
            "options" if args.cmd == "environments" else "sources"
        ]
    print(json.dumps(result, indent=2))
