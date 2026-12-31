import time

from fastapi.testclient import TestClient

from backend import main


def test_queue(tmp_path, monkeypatch):
    monkeypatch.setattr(main, "root", tmp_path)
    with TestClient(main.app) as api:
        first = api.post("/api/runs", json={"steps": 500}).json()["id"]
        second = api.post("/api/runs", json={}).json()["id"]
        assert api.post(f"/api/runs/{second}/cancel").json()["status"] == "cancelled"
        for _ in range(100):
            if main.worker is None:
                break
            time.sleep(0.1)
        assert api.get(f"/api/runs/{first}").json()["status"] == "complete"
        base = f"/api/runs/{first}"
        assert api.get(base + "/export/pdf").content.startswith(b"%PDF")
        for ext in ("md", "html"):
            assert first in api.get(base + "/export/" + ext).text
        assert len(api.get(base + "/export/csv").text.splitlines()) == 11
        assert api.get(base + "/events").text.startswith("data: ")
        with api.websocket_connect(base + "/ws") as socket:
            assert socket.receive_json()["status"] == "complete"
        assert len(api.get("/api/runs").json()) == 2
        assert api.delete(f"/api/runs/{second}").is_success
        assert api.get(f"/api/runs/{second}").status_code == 404


def test_revaluation(tmp_path, monkeypatch):
    monkeypatch.setattr(main, "root", tmp_path)

    def wait():
        for _ in range(200):
            if main.worker is None:
                return
            time.sleep(0.05)
        raise TimeoutError

    with TestClient(main.app) as api:
        config = dict(steps=500, episodes=3)
        uid = api.post("/api/runs", json=config).json()["id"]
        wait()
        path = "/api/runs/" + uid
        assert (
            api.patch(path, json={"name": "source"}).json()["metadata"]["name"]
            == "source"
        )
        child = api.post(path + "/evaluate", json=dict(config, seed=1234)).json()["id"]
        wait()
        result = api.get("/api/runs/" + child).json()
        assert result["step"] == 0 and len(result["trained"]) == 3
        assert result["sha256"] == api.get(path).json()["sha256"]
        assert api.post(path + "/evaluate", json={"env": "Taxi-v4"}).status_code == 422


def test_storage_limit(tmp_path, monkeypatch):
    monkeypatch.setattr(main, "root", tmp_path)
    monkeypatch.setenv("RX_STORAGE_MB", "1")
    with TestClient(main.app) as api:
        nested = tmp_path / "trial" / "events"
        nested.mkdir(parents=True)
        (nested / "history").write_bytes(bytes(1024 * 1024))
        assert api.post("/api/runs", json={}).status_code == 507
