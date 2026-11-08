import json
import re
import subprocess
from pathlib import Path

from agent_sim import GOOD_PLAN, settle, write_plan, write_signal
from backend import report
from test_generate_loop import GENERATED, plan_and_approve, setup

RULES = report.load_rules()
BUILD = {"id": "b-1", "status": "passed", "fixRound": 0, "appName": "night-watch", "sourcePath": "/x/night-watch"}


def test_unchecked_parts_never_shown_as_passed():
    plan = dict(GOOD_PLAN, contributions=GOOD_PLAN["contributions"] + [
        {"ingredient": "self-managed", "label": "unchecked", "summary": "desktop helper"}])
    text = report.render(BUILD, plan, [], RULES)
    assert "## Unchecked parts: test these yourself" in text
    assert "**Self-managed app** (unchecked)" in text
    assert "not fully checked" in text
    rows = [l for l in text.splitlines() if l.startswith("| SETUP-002 ")]
    assert all("pass" not in r for r in rows)


def test_failed_rule_and_finding_rows():
    f = [{"rule": "MAN-002", "severity": "error", "path": "app.json", "message": "bad name"}]
    text = report.render(dict(BUILD, status="failed", failure="1 error(s) remain"), GOOD_PLAN, f, RULES)
    assert re.search(r"^\| MAN-002 \| ❌ fail \|", text, re.M)
    assert "↳ error | app.json: bad name" in text
    assert "> Stopped: 1 error(s) remain" in text


def test_not_run_when_checks_never_ran():
    text = report.render(dict(BUILD, status="cancelled"), GOOD_PLAN, [], RULES, ran=False)
    assert re.search(r"^\| MAN-001 \| ⏸ not run \|", text, re.M)


def test_registry_entry_matches_app_name():
    text = report.render(BUILD, GOOD_PLAN, [], RULES)
    entry = json.loads(text.split("```json\n", 1)[1].split("```", 1)[0])
    assert entry[0]["name"] == "night-watch" and set(entry[0]) == {"name", "gitUrl", "branch"}
    assert "- [x] `permissions` are minimal" in text
    assert "- [ ]" not in text  # a passing build leaves no empty boxes
    assert text.index("## Install") < text.index("## What was built") < text.index("## Checks against the Pact")
    assert "| MAN-001 | ✅ pass |" in text and "| CRON-001 |" not in text


def test_differences_and_actions():
    plan = dict(GOOD_PLAN, credentials=[{"name": "SLACK_TOKEN", "where": "app settings"}],
                notBuilt=[{"feature": "Slack delivery", "reason": "needs your token"}],
                permissions=[{"field": "network", "value": True, "why": "fetch feeds", "advisory": True}])
    text = report.render(dict(BUILD, autoAdded={"backend": "File-menu action needs a backend"}), plan, [], RULES)
    assert "Supply **SLACK_TOKEN** in app settings." in text
    assert "**Slack delivery**: needs your token" in text
    assert "Backend was added: File-menu action needs a backend" in text
    assert "`permissions.network` is advisory" in text


async def test_passed_build_writes_report_and_commits(make_client, tmp_path):
    c, gw, sim, cli, v = await setup(make_client, tmp_path, GENERATED)
    bid, _ = await plan_and_approve(c)
    view = await settle(c, bid, until=("passed", "failed"))
    src = Path(view["build"]["sourcePath"])
    for _ in range(100):
        view = (await (await c.get(f"/api/builds/{bid}")).json())
        if view["report"]:
            break
    assert view["report"].startswith("# The Omen: Night Watch build report")
    log = subprocess.run(["git", "log", "--oneline"], cwd=src, capture_output=True, text=True).stdout
    assert "conjure: night-watch 0.1.0" in log


async def test_failed_and_cancelled_builds_still_get_reports(make_client, tmp_path):
    c, gw, sim, cli, v = await setup(make_client, tmp_path, GENERATED, cli_script={"init": (1, "", "boom")})
    bid, _ = await plan_and_approve(c)
    await settle(c, bid, until=("failed",))
    for _ in range(100):
        view = await (await c.get(f"/api/builds/{bid}")).json()
        if view["report"]:
            break
    assert view["report"] and "> Stopped: scaffold failed" in view["report"]
    r = await c.post("/api/builds", {"description": "again", "selections": {"ingredients": ["agent"]}})
    other = (await r.json())["build"]["id"]
    await settle(c, other)
    await c.post(f"/api/builds/{other}/cancel")
    view = await (await c.get(f"/api/builds/{other}")).json()
    assert view["build"]["status"] == "cancelled" and view["report"] and "not run" in view["report"]


def test_order_and_empty_sections_hidden():
    text = report.render(BUILD, GOOD_PLAN, [], RULES)
    heads = [l for l in text.splitlines() if l.startswith("## ")]
    assert heads[:3] == ["## Install", "## Publish to the App Store", "## What was built"]
    assert heads[-1] == "## Checks against the Pact"
    assert "## Not built" not in text and "## Differences from your request" not in text


def test_failed_or_cancelled_build_has_no_install_or_publish():
    for status in ("failed", "cancelled"):
        text = report.render(dict(BUILD, status=status), GOOD_PLAN, [], RULES, ran=status == "failed")
        assert "## Install" not in text and "## Publish to the App Store" not in text
