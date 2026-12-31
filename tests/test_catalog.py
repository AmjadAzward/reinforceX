from backend.catalog import Catalog


def test_roundtrip(tmp_path):
    db = Catalog(tmp_path)
    db.put(dict(id="test", status="complete", config={"name": "O'Brien"}))
    second = Catalog(tmp_path)
    assert any(
        x["id"] == "test" and x["config"]["name"] == "O'Brien" for x in second.history()
    )
    second.remove("test")
    assert all(x["id"] != "test" for x in db.history())
