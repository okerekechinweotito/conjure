import json
from pathlib import Path

from agent_sim import AgentSim, settle, write_plan, write_signal
from fakes import FakeCli, FakeGateway

ERR = {"rule": "MAN-002", "severity": "error", "path": "app.json", "message": "bad name"}


def scaffold(argv):
    name, out = argv[3], Path(argv[5])
    root = out / name
    (root / "agents").mkdir(parents=True)
    (root / "skills" / "sample-skill").mkdir(parents=True)
    (root / "app.json").write_text(json.dumps({"name": name, "version": "0.1.0"}))
    (root / "agents" / "sample-agent.json").write_text("{}")
    (root / "skills" / "sample-skill" / "SKILL.md").write_text("x")
    (root / "README.md").write_text("scaffold readme")
    return 0, "created", ""


def counting(results):
    calls = {"n": 0}

    def fn(src, *a):
        i = min(calls["n"], len(results) - 1)
        calls["n"] += 1
        return list(results[i])

    fn.calls = calls
    return fn


async def setup(make_client, tmp_path, script, validate_results=((),), smoke_results=((),), cli_script=None, timeout=2):
    data = tmp_path / "data"
    sim = AgentSim(data, script)
    gw = FakeGateway(on_send=sim)
    cli = FakeCli(data / "apps", cli_script or {"init": scaffold})
    cli.scaffold_root = (data / "builds").resolve()
    v, t = counting(validate_results), counting(smoke_results)
    # The icon renderer has its own tests (tests/backend/test_art.py); these tests drive the stage loop.
    c, app = await make_client(gateway=gw, cli=cli, poll_s=0.01, stage_timeout_s=timeout, validate_fn=v, smoke_fn=t,
                               art_fn=lambda src, apps_dir: [])
    return c, gw, sim, cli, v


async def plan_and_approve(c, **approve):
    r = await c.post("/api/builds", {"description": "digest", "selections": {"ingredients": ["agent"]}})
    bid = (await r.json())["build"]["id"]
    await settle(c, bid)
    r = await c.post(f"/api/builds/{bid}/approve", approve or {})
    return bid, r


GENERATED = {"Divine": write_plan(), "Brew": write_signal("generate.done")}


async def test_pass_on_round_zero(make_client, tmp_path):
    c, gw, sim, cli, v = await setup(make_client, tmp_path, GENERATED)
    bid, r = await plan_and_approve(c)
    assert r.status == 200
    view = await settle(c, bid, until=("passed", "failed"))
    b = view["build"]
    assert b["status"] == "passed" and b["stage"] == "report" and b["fixRound"] == 0
    src = Path(b["sourcePath"])
    assert (src / "app.json").exists() and (src / "README.md").read_text().startswith("# Night Watch")
    assert not (src / "agents" / "sample-agent.json").exists() and not (src / "skills" / "sample-skill").exists()
    assert (tmp_path / "data" / "builds" / bid / "scaffold" / "night-watch" / "agents" / "sample-agent.json").exists()
    assert cli.calls[0][:3] == ["app", "init", "night-watch"]
    assert view["findings"]["findings"] == []


async def test_errors_fixed_on_round_two(make_client, tmp_path):
    script = dict(GENERATED, **{"Exorcise": lambda bdir, m: write_signal(f"fix-{m.split('fix round ')[1][0]}.done")(bdir, m)})
    c, gw, sim, cli, v = await setup(make_client, tmp_path, script, validate_results=([ERR], [ERR], []))
    bid, _ = await plan_and_approve(c)
    view = await settle(c, bid, until=("passed", "failed"))
    assert view["build"]["status"] == "passed" and view["build"]["fixRound"] == 2
    assert sum("Exorcise" in m for m in sim.seen) == 2
    assert "~~~~ DATA: error findings" in [m for m in sim.seen if "Exorcise" in m][0]


async def test_errors_after_three_rounds_fail(make_client, tmp_path):
    script = dict(GENERATED, **{"Exorcise": lambda bdir, m: write_signal(f"fix-{m.split('fix round ')[1][0]}.done")(bdir, m)})
    c, gw, sim, cli, v = await setup(make_client, tmp_path, script, validate_results=([ERR],))
    bid, _ = await plan_and_approve(c)
    view = await settle(c, bid, until=("passed", "failed"))
    b = view["build"]
    assert b["status"] == "failed" and b["fixRound"] == 3 and b["stage"] == "report"
    assert v.calls["n"] == 4


async def test_existing_source_dir_never_overwritten(make_client, tmp_path):
    c, gw, sim, cli, v = await setup(make_client, tmp_path, GENERATED)
    existing = tmp_path / "data" / "apps" / "night-watch"
    existing.mkdir(parents=True)
    (existing / "mine.txt").write_text("keep")
    bid, r = await plan_and_approve(c)
    body = await r.json()
    assert r.status == 409 and body["code"] == "name_exists" and len(body["choices"]) == 2
    assert (existing / "mine.txt").read_text() == "keep" and cli.calls == []
    r = await c.post(f"/api/builds/{bid}/approve", {"rename": "night-watch-two"})
    assert r.status == 200
    view = await settle(c, bid, until=("passed", "failed"))
    assert view["build"]["appName"] == "night-watch-two"


async def test_scaffold_failure_fails_build(make_client, tmp_path):
    c, gw, sim, cli, v = await setup(make_client, tmp_path, GENERATED, cli_script={"init": (1, "", "boom")})
    bid, _ = await plan_and_approve(c)
    view = await settle(c, bid, until=("passed", "failed"))
    assert view["build"]["status"] == "failed" and "scaffold" in view["build"]["failure"]


async def test_timeout_then_retry(make_client, tmp_path):
    state = {"answer": False}

    def maybe_done(bdir, m):
        if state["answer"]:
            write_signal("generate.done")(bdir, m)

    c, gw, sim, cli, v = await setup(make_client, tmp_path, {"Divine": write_plan(), "Brew": maybe_done}, timeout=0.2)
    gw.turn_s = 1  # the Conjurer is still working when the stage times out
    bid, _ = await plan_and_approve(c)
    view = await settle(c, bid, until=("failed",))
    assert "did not finish" in view["build"]["failure"] and view["build"]["stage"] == "generate"
    state["answer"] = True
    r = await c.post(f"/api/builds/{bid}/retry")
    assert r.status == 200
    view = await settle(c, bid, until=("passed",))
    assert sum("Brew" in m for m in sim.seen) == 2


async def test_retry_refused_for_non_timeout(make_client, tmp_path):
    c, gw, sim, cli, v = await setup(make_client, tmp_path, GENERATED, cli_script={"init": (1, "", "boom")})
    bid, _ = await plan_and_approve(c)
    await settle(c, bid, until=("failed",))
    r = await c.post(f"/api/builds/{bid}/retry")
    assert r.status == 409


async def test_fix_turn_without_signal_checks_again(make_client, tmp_path):
    # The Conjurer says it cannot fix an environment problem and ends its turn without fix-1.done.
    # Conjure checks again instead of waiting out the stage timeout; the checker now passes.
    script = dict(GENERATED, **{"Exorcise": lambda bdir, m: None})
    c, gw, sim, cli, v = await setup(make_client, tmp_path, script, validate_results=([ERR], []), timeout=30)
    bid, _ = await plan_and_approve(c)
    view = await settle(c, bid, until=("passed", "failed"))
    assert view["build"]["status"] == "passed" and view["build"]["fixRound"] == 1
    assert any("without signals/fix-1.done" in h["note"] for h in view["build"]["history"])


async def test_messages_name_the_skill_files(make_client, tmp_path):
    c, gw, sim, cli, v = await setup(make_client, tmp_path, GENERATED)
    bid, _ = await plan_and_approve(c)
    await settle(c, bid, until=("passed", "failed"))
    divine = [m for m in sim.seen if "Divine" in m][0]
    assert "/skills/conjure-plan/SKILL.md" in divine and "/skills/conjure-app-rules/SKILL.md" in divine


async def test_check_again_after_errors_remain(make_client, tmp_path):
    # Errors remain after 3 fix rounds; the user fixes the files through the chat and presses
    # Check again. Conjure re-runs the checks only, with no new Conjurer turn (requirement 9.7a).
    script = dict(GENERATED, **{"Exorcise": lambda bdir, m: write_signal(f"fix-{m.split('fix round ')[1][0]}.done")(bdir, m)})
    c, gw, sim, cli, v = await setup(make_client, tmp_path, script, validate_results=([ERR], [ERR], [ERR], [ERR], []))
    bid, _ = await plan_and_approve(c)
    view = await settle(c, bid, until=("passed", "failed"))
    assert view["build"]["status"] == "failed" and "error(s) remain" in view["build"]["failure"]
    turns = len(sim.seen)
    r = await c.post(f"/api/builds/{bid}/retry")
    assert r.status == 200
    view = await settle(c, bid, until=("passed", "failed"))
    assert view["build"]["status"] == "passed" and len(sim.seen) == turns


async def test_fix_again_gives_more_rounds(make_client, tmp_path):
    # Errors remain after 3 rounds; Fix again checks and sends the Conjurer a 4th round (req 9.7b).
    script = dict(GENERATED, **{"Exorcise": lambda bdir, m: write_signal(f"fix-{m.split('fix round ')[1][0]}.done")(bdir, m)})
    c, gw, sim, cli, v = await setup(make_client, tmp_path, script,
                                     validate_results=([ERR], [ERR], [ERR], [ERR], [ERR], []))
    bid, _ = await plan_and_approve(c)
    view = await settle(c, bid, until=("passed", "failed"))
    assert view["build"]["status"] == "failed"
    fixes = sum("fix round" in m for m in sim.seen)
    r = await c.post(f"/api/builds/{bid}/retry", {"fix": True})
    assert r.status == 200
    view = await settle(c, bid, until=("passed", "failed"))
    assert view["build"]["status"] == "passed" and view["build"]["fixRound"] == 4
    assert sum("fix round" in m for m in sim.seen) == fixes + 1


async def test_smoke_runs_before_the_validator(make_client, tmp_path):
    # npm run build (smoke) must make ui/dist before PKG-002 looks for it (req 9.7c).
    order = []
    data = tmp_path / "data"
    sim = AgentSim(data, GENERATED)
    cli = FakeCli(data / "apps", {"init": scaffold})
    cli.scaffold_root = (data / "builds").resolve()
    c, app = await make_client(gateway=FakeGateway(on_send=sim), cli=cli, poll_s=0.01, stage_timeout_s=2,
                               validate_fn=lambda src: order.append("validate") or [],
                               smoke_fn=lambda src, tools: order.append("smoke") or [],
                               art_fn=lambda src, apps_dir: [])
    bid, _ = await plan_and_approve(c)
    await settle(c, bid, until=("passed", "failed"))
    assert order == ["smoke", "validate"]


async def test_rename_starts_a_display_name_change(make_client, tmp_path):
    # Rename keeps the id and asks the Conjurer to change only the display name (req 12.6).
    c, gw, sim, cli, v = await setup(make_client, tmp_path, GENERATED)
    bid, _ = await plan_and_approve(c)
    await settle(c, bid, until=("passed",))
    listed = (await (await c.get("/api/builds")).json())["builds"]
    assert listed[0]["displayName"]  # shown in the past builds list
    assert (await c.post(f"/api/builds/{bid}/rename", {"displayName": "  "})).status == 400
    r = await c.post(f"/api/builds/{bid}/rename", {"displayName": "Sticky Board"})
    assert r.status == 200
    new = (await r.json())["build"]
    assert new["kind"] == "change" and new["appName"] == "night-watch"
    assert "Sticky Board" in new["description"] and "night-watch exactly as it is" in new["description"]


async def test_rename_reads_the_old_name_from_app_json(make_client, tmp_path):
    # The plan says "Night Watch", but the app was renamed since: app.json decides (req 12.6).
    c, gw, sim, cli, v = await setup(make_client, tmp_path, GENERATED)
    bid, _ = await plan_and_approve(c)
    view = await settle(c, bid, until=("passed",))
    mf = Path(view["build"]["sourcePath"]) / "app.json"
    data = json.loads(mf.read_text())
    data["displayName"] = "Owl Post"
    mf.write_text(json.dumps(data))
    r = await c.post(f"/api/builds/{bid}/rename", {"displayName": "Owl Post"})
    assert r.status == 400 and (await r.json())["code"] == "same_name"
    r = await c.post(f"/api/builds/{bid}/rename", {"displayName": "Barn Owl"})
    assert r.status == 200
    assert "Its old display name is: Owl Post." in (await r.json())["build"]["description"]
