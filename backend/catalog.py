"""Small SQL index for experiment metadata. Traces and weights stay on disk."""

import json
import os
from pathlib import Path

from alembic import command
from alembic.config import Config
from sqlalchemy import Column, MetaData, String, Table, create_engine, delete, select
from sqlalchemy.pool import NullPool

metadata = MetaData()
runs = Table(
    "experiments",
    metadata,
    Column("id", String(36), primary_key=True),
    Column("record", String, nullable=False),
)
keys = (
    "id",
    "status",
    "config",
    "step",
    "trained",
    "random",
    "seconds",
    "created",
    "evaluationOf",
    "metadata",
    "sha256",
    "modelBytes",
    "error",
)


class Catalog:
    def __init__(self, root):
        root.mkdir(exist_ok=True, parents=True)
        self.engine = create_engine(
            os.getenv("RX_DATABASE_URL", f"sqlite:///{root}/catalog.db"),
            poolclass=NullPool,
        )
        config = Config()
        config.set_main_option(
            "script_location", str(Path(__file__).parent / "migrations")
        )
        with self.engine.begin() as db:
            config.attributes["connection"] = db
            command.upgrade(config, "head")

    def put(self, data):
        summary = {k: data[k] for k in keys if k in data}
        with self.engine.begin() as db:
            db.execute(delete(runs).where(runs.c.id == data["id"]))
            db.execute(runs.insert().values(id=data["id"], record=json.dumps(summary)))

    def history(self):
        with self.engine.connect() as db:
            return sorted(
                [json.loads(row) for row in db.scalars(select(runs.c.record))],
                key=lambda item: item.get("created", 0),
                reverse=True,
            )

    def remove(self, uid):
        with self.engine.begin() as db:
            db.execute(delete(runs).where(runs.c.id == uid))
