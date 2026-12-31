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
        assert len(api.get("/api/runs").json()) == 2
        assert api.delete(f"/api/runs/{second}").is_success
        assert api.get(f"/api/runs/{second}").status_code == 404
