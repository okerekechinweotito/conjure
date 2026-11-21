import datetime
import json
import os

import pytest

from backend import auth, docs
from backend.store import Store, write_json
from conftest import SECRET


async def test_health_is_open(make_client):
    c, _ = await make_client()
    r = await c.get("/health", sign=False)
    assert r.status == 200


async def test_unsigned_request_gets_401(make_client):
    c, _ = await make_client()
    r = await c.get("/api/ingredients", sign=False)
    assert r.status == 401


async def test_stale_signature_gets_401(make_client):
    c, _ = await make_client()
    old = auth.sign(SECRET, "GET", "/api/ingredients", b"", ts=1_000_000)
    r = await c.client.get("/api/ingredients", headers={auth.HEADER: old})
    assert r.status == 401


async def test_wrong_body_gets_401(make_client):
    c, _ = await make_client()
    sig = auth.sign(SECRET, "POST", "/api/docs/sync", b'{"a":1}')
    r = await c.client.post("/api/docs/sync", data=b'{"a":2}', headers={auth.HEADER: sig})
    assert r.status == 401


async def test_signed_ingredients_and_spells(make_client):
    c, _ = await make_client()
    r = await c.get("/api/ingredients")
    assert r.status == 200
    assert any(i["id"] == "mcp" for i in (await r.json())["ingredients"])
    spells = (await (await c.get("/api/spells")).json())["spells"]
    assert [s["id"] for s in spells] == ["haunted-ports", "grave-serpent", "cobweb-sweeper"]  # requirement 16.1 order


def test_query_string_is_signed():
    sig = auth.sign("k", "GET", "/api/x?a=1")
    assert auth.verify("k", "GET", "/api/x?a=1", b"", sig)
    assert not auth.verify("k", "GET", "/api/x?a=2", b"", sig)


def test_atomic_write_leaves_no_partial_file(tmp_path, monkeypatch):
    target = tmp_path / "b.json"
    write_json(target, {"ok": 1})

    def boom(*a, **k):
        raise OSError("disk full")

    monkeypatch.setattr(os, "replace", boom)
    with pytest.raises(OSError):
        write_json(target, {"ok": 2})
    assert json.loads(target.read_text()) == {"ok": 1}
    assert [p.name for p in tmp_path.iterdir()] == ["b.json"]


def _sources(tmp_path, days):
    when = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(days=days)
    d = tmp_path / "docs" / "crew"
    d.mkdir(parents=True)
    write_json(d / "SOURCES.json", {"pages": [{"path": "docs/crew/a.md", "url": "u", "sha256": "x",
                                               "fetchedAt": when.strftime("%Y-%m-%dT%H:%M:%SZ")}]})
    return tmp_path


def test_stale_after_30_days(tmp_path):
    assert docs.status(_sources(tmp_path / "a", 31))["stale"] is True
    assert docs.status(_sources(tmp_path / "b", 29))["stale"] is False


def test_store_index_and_history(tmp_path):
    s = Store(tmp_path)
    rec = {"id": s.new_build_id(), "appName": "x-app", "status": "running", "stage": "plan", "createdAt": "2026"}
    s.note(rec, "started")
    assert s.get(rec["id"])["history"][0]["note"] == "started"
    assert s.index()[0]["appName"] == "x-app"
    assert s.built_app_names() == {"x-app"}
    with pytest.raises(ValueError):
        s.build_dir("../etc")
