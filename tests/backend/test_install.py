"""Install (task 16) and uninstall (task 18) with a scripted Crew CLI."""

import json
from pathlib import Path

from agent_sim import settle
from test_change import change_script
from test_generate_loop import GENERATED, plan_and_approve, scaffold, setup

OWNER = "gateway refused: The gateway could not verify this process as the local owner."
# What Crew printed in a real run (trimmed): permission warnings and log lines, then the refusal.
TRUST = (
    "Cannot restrict the data home /Users/me/.kiro/crew to owner-only; it may be readable by other users (Operation not permitted).\n"
    "05:07:18 WARNING kiro_crew.config.loader: Config: dashboard.browser_view_port no longer exist\n"
    "... applying enable for night-watch through the running gateway (may take up to 5 minutes)\n"
    "❌ gateway refused: blocked by execution policy: third-party app execution is disabled; trust this app alone "
    "from the dashboard's App Store (agent.apps_trusted). Toggle the app in the dashboard instead.\n"
)


class Crew:
    """A tiny fake of Crew's installed-app table behind the CLI."""

    def __init__(self, owner_only=False, enable_fails=False, preinstalled=None, needs_trust=False):
        self.apps = dict(preinstalled or {})
        self.versions = {}
        self.owner_only = owner_only
        self.enable_fails = enable_fails
        self.needs_trust = needs_trust

    def script(self):
        def lst(argv):
            rows = "".join(f"{n:20} {self.versions.get(n, '0.1.0')} {s:9} X\n" for n, s in self.apps.items())
            return 0, "NAME VERSION STATUS DISPLAY\n" + rows, ""

        def guarded(fn):
            def run(argv):
                return (1, "", OWNER) if self.owner_only else fn(argv)
            return run

        def install(argv):
            self.apps[Path(argv[3]).name] = "disabled"
            self.versions[Path(argv[3]).name] = json.loads((Path(argv[3]) / "app.json").read_text())["version"]
            return 0, "", ""

        def update(argv):
            self.versions[argv[3]] = json.loads((Path(argv[5]) / "app.json").read_text())["version"]
            return 0, "", ""

        def enable(argv):
            if self.enable_fails:
                return 1, "", "trust refused"
            if self.needs_trust:
                return 1, "", TRUST
            self.apps[argv[3]] = "enabled"
            return 0, "", ""

        def uninstall(argv):
            self.apps.pop(argv[3], None)
            return 0, "", ""

        return {"init": scaffold, "list": lst, "install": guarded(install), "enable": guarded(enable),
                "uninstall": guarded(uninstall), "update": guarded(update)}


async def passed(make_client, tmp_path, crew):
    c, gw, sim, cli, v = await setup(make_client, tmp_path, GENERATED, cli_script=crew.script())
    bid, _ = await plan_and_approve(c)
    view = await settle(c, bid, until=("passed", "failed"))
    assert view["build"]["status"] == "passed"
    return c, cli, bid, view


async def test_install_success_sets_installed(make_client, tmp_path):
    crew = Crew()
    c, cli, bid, _ = await passed(make_client, tmp_path, crew)
    r = await c.post(f"/api/builds/{bid}/install")
    body = await r.json()
    assert r.status == 200 and body["build"]["status"] == "installed" and body["build"]["installed"]
    assert crew.apps == {"night-watch": "enabled"}
    assert [x[1] for x in cli.calls if x[0] == "app"][-3:] == ["install", "enable", "list"]


async def test_name_clash_needs_replace_existing(make_client, tmp_path):
    crew = Crew(preinstalled={"night-watch": "enabled"})
    c, cli, bid, _ = await passed(make_client, tmp_path, crew)
    r = await c.post(f"/api/builds/{bid}/install")
    body = await r.json()
    assert r.status == 409 and body["code"] == "name_clash" and "permissions" in body
    assert not any(x[1] == "install" for x in cli.calls)
    r = await c.post(f"/api/builds/{bid}/install", {"replaceExisting": True})
    assert r.status == 200 and (await r.json())["build"]["status"] == "installed"


async def test_enable_failure_rolls_back(make_client, tmp_path):
    crew = Crew(enable_fails=True)
    c, cli, bid, view = await passed(make_client, tmp_path, crew)
    r = await c.post(f"/api/builds/{bid}/install")
    body = await r.json()
    assert r.status == 502 and body["code"] == "enable_failed" and body["commands"]
    assert crew.apps == {}  # rolled back
    assert Path(view["build"]["sourcePath"], "app.json").exists()  # source untouched


async def test_owner_only_hands_off_then_confirms(make_client, tmp_path):
    crew = Crew(owner_only=True)
    c, cli, bid, view = await passed(make_client, tmp_path, crew)
    r = await c.post(f"/api/builds/{bid}/install")
    body = await r.json()
    hand = body["handOff"]
    assert r.status == 200 and hand["mode"] == "manual" and hand["sourcePath"] == view["build"]["sourcePath"]
    assert hand["appStoreRoute"] == "/apps" and hand["commands"][0].startswith("kirocrew app install ")
    r = await c.post(f"/api/builds/{bid}/install/confirm")
    assert r.status == 409 and (await r.json())["code"] == "not_enabled"
    crew.apps["night-watch"] = "enabled"  # the owner installed it from the App Store
    r = await c.post(f"/api/builds/{bid}/install/confirm")
    assert r.status == 200 and (await r.json())["build"]["status"] == "installed"


async def test_install_refused_for_failed_build(make_client, tmp_path):
    crew = Crew()
    c, gw, sim, cli, v = await setup(make_client, tmp_path, GENERATED, cli_script={**crew.script(), "init": (1, "", "boom")})
    bid, _ = await plan_and_approve(c)
    await settle(c, bid, until=("failed",))
    r = await c.post(f"/api/builds/{bid}/install")
    assert r.status == 409
    assert not any(x[1] in ("install", "enable") for x in cli.calls)


async def test_uninstall_deletes_source_by_default_and_keeps_the_report(make_client, tmp_path):
    crew = Crew()
    c, cli, bid, view = await passed(make_client, tmp_path, crew)
    await c.post(f"/api/builds/{bid}/install")
    r = await c.post(f"/api/builds/{bid}/uninstall")
    body = await r.json()
    assert r.status == 200 and body["build"]["status"] == "removed" and crew.apps == {}
    assert not Path(view["build"]["sourcePath"]).exists()
    assert (tmp_path / "data" / "builds" / bid / "CONJURE_REPORT.md").exists()


async def test_uninstall_keeps_source_when_asked(make_client, tmp_path):
    crew = Crew()
    c, cli, bid, view = await passed(make_client, tmp_path, crew)
    r = await c.post(f"/api/builds/{bid}/uninstall", {"deleteSource": False})
    assert r.status == 200 and (Path(view["build"]["sourcePath"]) / "CONJURE_REPORT.md").exists()


async def test_uninstall_with_delete_source(make_client, tmp_path):
    crew = Crew()
    c, cli, bid, view = await passed(make_client, tmp_path, crew)
    r = await c.post(f"/api/builds/{bid}/uninstall", {"deleteSource": True})
    assert r.status == 200
    assert not Path(view["build"]["sourcePath"]).exists()
    assert (tmp_path / "data" / "builds" / bid / "CONJURE_REPORT.md").exists()


async def test_uninstall_refuses_conjure_and_unknown(make_client, tmp_path):
    crew = Crew()
    c, cli, bid, view = await passed(make_client, tmp_path, crew)
    store = tmp_path / "data"
    import json

    rec_file = store / "builds" / bid / "build.json"
    rec = json.loads(rec_file.read_text())
    rec["appName"] = "conjure"
    rec_file.write_text(json.dumps(rec))
    r = await c.post(f"/api/builds/{bid}/uninstall")
    assert r.status == 403
    r = await c.post("/api/builds/b-20990101000000-ffff/uninstall")
    assert r.status == 404


async def test_uninstall_failure_keeps_source(make_client, tmp_path):
    crew = Crew()
    c, cli, bid, view = await passed(make_client, tmp_path, crew)
    await c.post(f"/api/builds/{bid}/install")
    crew.owner_only = True
    r = await c.post(f"/api/builds/{bid}/uninstall", {"deleteSource": True})
    body = await r.json()
    assert body["handOff"]["verb"] == "uninstall" and body["handOff"]["commands"] == ["kirocrew app uninstall night-watch"]
    assert Path(view["build"]["sourcePath"]).exists()
    r = await c.post(f"/api/builds/{bid}/uninstall/confirm")
    assert r.status == 409 and Path(view["build"]["sourcePath"]).exists()


async def test_symlinked_source_is_never_deleted(make_client, tmp_path):
    crew = Crew()
    c, cli, bid, view = await passed(make_client, tmp_path, crew)
    src = Path(view["build"]["sourcePath"])
    outside = tmp_path / "outside"
    src.rename(outside)
    src.symlink_to(outside)
    r = await c.post(f"/api/builds/{bid}/uninstall", {"deleteSource": True})
    assert r.status == 409 and outside.exists()


async def test_uninstall_cancels_a_build_in_progress_first(make_client, tmp_path):
    # Requirement 17.8: banishing a build that is still waiting on its plan cancels it first.
    crew = Crew()
    c, gw, sim, cli, v = await setup(make_client, tmp_path, GENERATED, cli_script=crew.script())
    r = await c.post("/api/builds", {"description": "digest", "selections": {"ingredients": ["agent"]}})
    bid = (await r.json())["build"]["id"]
    view = await settle(c, bid)
    assert view["build"]["status"] == "waiting_user" and view["build"]["appName"] == "night-watch"
    r = await c.post(f"/api/builds/{bid}/uninstall")
    body = await r.json()
    assert r.status == 200 and body["build"]["status"] == "removed"
    assert any(h["status"] == "cancelled" for h in body["build"]["history"])
    r = await c.post(f"/api/builds/{bid}/approve")
    assert r.status == 409  # nothing left to approve


async def test_untrusted_app_stays_installed_and_hands_off_the_trust_step(make_client, tmp_path):
    crew = Crew(needs_trust=True)
    c, cli, bid, _ = await passed(make_client, tmp_path, crew)
    r = await c.post(f"/api/builds/{bid}/install")
    body = await r.json()
    hand = body["handOff"]
    assert r.status == 200 and hand["enableOnly"] and hand["appStoreRoute"] == "/apps/library"
    assert crew.apps == {"night-watch": "disabled"}  # not rolled back
    assert not any(x[1] == "uninstall" for x in cli.calls)
    assert "apps_allow_third_party" in hand["policyNote"]
    # Leaving the page and coming back: the hand-off is still on the build.
    view = await (await c.get(f"/api/builds/{bid}")).json()
    assert view["build"]["handOff"]["enableOnly"] and view["build"]["status"] == "passed"
    crew.apps["night-watch"] = "enabled"  # the owner trusted and enabled it in the dashboard
    r = await c.post(f"/api/builds/{bid}/install/confirm")
    assert r.status == 200 and (await r.json())["build"]["status"] == "installed"


def test_short_error_drops_crew_noise():
    from backend.crew_cli import short_error

    msg = short_error(TRUST)
    assert msg.startswith("gateway refused: blocked by execution policy")
    assert "Cannot restrict" not in msg and "WARNING" not in msg


async def installed_then_changed(make_client, tmp_path, crew):
    """Build and install an app, then change it from the Crypt; return the passed change build."""
    c, gw, sim, cli, v = await setup(make_client, tmp_path, change_script("patch"), cli_script=crew.script())
    bid, _ = await plan_and_approve(c)
    await settle(c, bid, until=("passed", "failed"))
    assert (await c.post(f"/api/builds/{bid}/install")).status == 200
    r = await c.post(f"/api/builds/{bid}/change", {"description": "Add a weekend digest"})
    ch = (await r.json())["build"]["id"]
    await settle(c, ch)
    await c.post(f"/api/builds/{ch}/approve")
    view = await settle(c, ch, until=("passed", "failed"))
    assert view["build"]["status"] == "passed"
    return c, cli, ch


async def test_changed_app_is_updated_in_place_not_reinstalled(make_client, tmp_path):
    # Requirement 11.10: like Library → Sync, never uninstall first.
    crew = Crew()
    c, cli, ch = await installed_then_changed(make_client, tmp_path, crew)
    before = len(cli.calls)
    r = await c.post(f"/api/builds/{ch}/install")
    body = await r.json()
    assert r.status == 200 and body["build"]["status"] == "installed"
    verbs = [x[1] for x in cli.calls[before:]]
    assert "update" in verbs and "uninstall" not in verbs and "install" not in verbs
    assert crew.versions["night-watch"] == "0.1.1" and crew.apps["night-watch"] == "enabled"


async def test_refused_update_shows_the_sync_step_and_done_waits_for_the_new_version(make_client, tmp_path):
    crew = Crew()
    c, cli, ch = await installed_then_changed(make_client, tmp_path, crew)
    crew.owner_only = True
    r = await c.post(f"/api/builds/{ch}/install")
    hand = (await r.json())["handOff"]
    assert hand["sync"] and hand["appStoreRoute"] == "/apps/library"
    assert any("Sync" in s for s in hand["steps"])
    assert hand["commands"][0].startswith("kirocrew app update night-watch --source ")
    assert crew.apps["night-watch"] == "enabled"  # nothing was uninstalled
    # The app is still enabled at the old version, so Done must not pass yet.
    r = await c.post(f"/api/builds/{ch}/install/confirm")
    assert r.status == 409 and (await r.json())["code"] == "not_updated"
    crew.versions["night-watch"] = "0.1.1"  # the owner pressed Sync
    r = await c.post(f"/api/builds/{ch}/install/confirm")
    assert r.status == 200 and (await r.json())["build"]["status"] == "installed"


async def test_done_reads_crews_record_when_app_list_fails(make_client, tmp_path):
    # From an app backend `kirocrew app list` can stop on a PermissionError; that is not "not installed".
    crew = Crew(owner_only=True)
    c, cli, bid, view = await passed(make_client, tmp_path, crew)
    hand = (await (await c.post(f"/api/builds/{bid}/install")).json())["handOff"]
    assert any("Cmd+Shift+R" in s for s in hand["steps"])
    cli.crew_apps_dir = tmp_path / "crew-apps"
    cli.script["list"] = (1, "", "PermissionError: [Errno 1] Operation not permitted")
    r = await c.post(f"/api/builds/{bid}/install/confirm")
    body = await r.json()
    assert r.status == 409 and "Cmd+Shift+R" in body["error"]
    rec = cli.crew_apps_dir / "night-watch"
    rec.mkdir(parents=True)
    (rec / "installed.json").write_text(json.dumps({"name": "night-watch", "version": "0.1.0", "enabled": True}))
    r = await c.post(f"/api/builds/{bid}/install/confirm")
    assert r.status == 200 and (await r.json())["build"]["status"] == "installed"
