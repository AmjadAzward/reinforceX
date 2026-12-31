import pytest
from fastapi.testclient import TestClient

from backend import main
from backend.access import Access


def test_hosted(monkeypatch, tmp_path):
    monkeypatch.setattr(main.app, "middleware_stack", None)
    monkeypatch.setenv("RX_HOSTED", "1")
    monkeypatch.delenv("RX_TOKEN", raising=False)
    with pytest.raises(RuntimeError):
        Access(main.app)
    monkeypatch.setenv("RX_TOKEN", "x" * 40)
    monkeypatch.setattr(main, "root", tmp_path)
    with TestClient(Access(main.app)) as api:
        assert api.get("/api/runs").status_code == 401
        api.headers["Authorization"] = "Bearer " + "x" * 40
        assert api.get("/api/runs").is_success
        assert api.post("/api/runs", json={"x": "z" * 70000}).status_code == 413
        assert (
            api.post(
                "/api/runs", json={}, headers={"Sec-Fetch-Site": "cross-site"}
            ).status_code
            == 403
        )
