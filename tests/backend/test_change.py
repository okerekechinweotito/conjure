import json
from pathlib import Path

import pytest

from agent_sim import GOOD_PLAN, settle, write_plan, write_signal
from backend.stages import bump
from test_generate_loop import GENERATED, plan_and_approve, setup


def change_script(kind):
    plan = dict(GOOD_PLAN, name="ignored-name", bump=kind, filesToChange=["agents/digest.json"])

    def divine(bdir, msg):
        write_plan(plan if "**change**" in msg else GOOD_PLAN)(bdir, msg)

    return {"Divine": divine, "Brew": write_signal("generate.done")}


async def passed_build(c):
    bid, _ = await plan_and_approve(c)
    view = await settle(c, bid, until=("passed", "failed"))
    assert view["build"]["status"] == "passed"
    return view["build"]


@pytest.mark.parametrize("kind,expected", [("patch", "0.1.1"), ("minor", "0.2.0"), ("major", "1.0.0")])
async def test_change_bumps_version_and_rechecks(make_client, tmp_path, kind, expected):
    c, gw, sim, cli, v = await setup(make_client, tmp_path, change_script(kind))
    base = await passed_build(c)
    checks_before = v.calls["n"]
    r = await c.post(f"/api/builds/{base['id']}/change", {"description": "Add a weekend digest"})
    assert r.status == 200
    ch = (await r.json())["build"]
    assert ch["kind"] == "change" and ch["appName"] == "night-watch"
    view = await settle(c, ch["id"])
    assert view["build"]["plan"]["name"] == "night-watch" and view["build"]["plan"]["filesToChange"]
    assert any("**change**" in m for m in sim.seen)
    r = await c.post(f"/api/builds/{ch['id']}/approve")
    assert r.status == 200
    view = await settle(c, ch["id"], until=("passed", "failed"))
    assert view["build"]["status"] == "passed"
    assert json.loads((Path(base["sourcePath"]) / "app.json").read_text())["version"] == expected
    assert v.calls["n"] == checks_before + 1
    assert len(cli.calls) == 1  # no second scaffold for a change build


async def test_change_refused_for_unfinished_build(make_client, tmp_path):
    c, gw, sim, cli, v = await setup(make_client, tmp_path, {"Divine": write_plan()})
    r = await c.post("/api/builds", {"description": "x", "selections": {"ingredients": ["agent"]}})
    bid = (await r.json())["build"]["id"]
    await settle(c, bid)
    r = await c.post(f"/api/builds/{bid}/change", {"description": "more"})
    assert r.status == 409


async def test_copy_refuses_existing_target_and_copies(make_client, tmp_path):
    c, gw, sim, cli, v = await setup(make_client, tmp_path, GENERATED)
    base = await passed_build(c)
    taken = tmp_path / "taken"
    taken.mkdir()
    (taken / "mine.txt").write_text("keep me")
    r = await c.post(f"/api/builds/{base['id']}/copy", {"target": str(taken)})
    assert r.status == 409 and (await r.json())["suggestion"] == f"{taken}-2"
    assert (taken / "mine.txt").read_text() == "keep me"
    empty = tmp_path / "empty"
    empty.mkdir()
    r = await c.post(f"/api/builds/{base['id']}/copy", {"target": str(empty)})
    assert r.status == 200 and (empty / "app.json").exists()  # an empty folder is filled in place
    r = await c.post(f"/api/builds/{base['id']}/copy", {"target": "relative/dir"})
    assert r.status == 400
    dest = tmp_path / "my-copy"
    r = await c.post(f"/api/builds/{base['id']}/copy", {"target": str(dest)})
    assert r.status == 200 and (dest / "app.json").exists()


def test_bump():
    assert bump("1.2.3", "patch") == "1.2.4"
    assert bump("1.2.3", "minor") == "1.3.0"
    assert bump("1.2.3", "major") == "2.0.0"
    assert bump("junk", "patch") == "0.1.1"
