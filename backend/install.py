"""Install and uninstall stages (requirements 11 and 17).

Crew lets only the owner install, enable or uninstall apps; from a non-owner process
the CLI is refused ("owner_required"). Each action therefore:
  1. tries the allow-listed CLI;
  2. on owner_required, returns a manual hand-off (source path, App Store route,
     exact commands) and waits for the user to say "done";
  3. confirms the outcome with ``kirocrew app list`` before recording it.

A changed app that is already installed is updated in place (``kirocrew app update``, the
Library's Sync button), never uninstalled first.
"""

import asyncio
import shutil
import time
from pathlib import Path

from .crew_cli import short_error
from .pipeline import PipelineError
from .store import read_json

APP_STORE_ROUTE = "/apps"
LIBRARY_ROUTE = "/apps/library"
# The app's own page in the dashboard: where Crew's Uninstall button is (requirement 17.3a).
APP_PAGE_ROUTE = "/apps/detail/{name}"
WATCH_EVERY_S = 3.0
WATCH_FOR_S = 30 * 60
# The Library page does not always show a newly installed or synced app until it is reloaded.
REFRESH_STEP = "If it is not listed, reload the Library page with Cmd+Shift+R."
# Shown under the terminal commands: from a terminal, Crew refuses to enable an untrusted app.
POLICY_NOTE = ("From a terminal, `kirocrew app enable` is refused until you trust the app in the dashboard "
               "(\"third-party app execution is disabled\"). Trust it in Apps → Library instead. "
               "`kirocrew config set agent.apps_allow_third_party true` lifts this for every third-party app, "
               "so their code runs without asking.")


def _manifest(rec):
    return read_json(Path(rec["sourcePath"]) / "app.json", {}) if rec.get("sourcePath") else {}


def declared_permissions(rec):
    return _manifest(rec).get("permissions") or {}


def page_route(rec):
    pages = (_manifest(rec).get("ui") or {}).get("pages") or []
    return pages[0].get("route") if pages and isinstance(pages[0], dict) else None


def wire(pipe):
    cli = pipe.cli

    async def listed_status(name):
        """(status, result) for ``name``; result["installedVersion"] holds the installed version."""
        res = await cli.run("list")
        if not res.ok:
            # `app list` can fail from an app backend (a PermissionError under Crew's protected
            # records). Fall back to Crew's own installed.json rather than report "not installed".
            state, version = cli.installed_record(name)
            res["installedVersion"] = version
            return state, res
        res["installedVersion"] = cli.installed_version(res["stdout"], name)
        return cli.installed(res["stdout"], name), res

    def manual(rec, steps, verb):
        src = rec["sourcePath"]
        name = rec["appName"]
        cmds = [cli.manual_commands("install", src), cli.manual_commands("enable", name)] if verb == "install" \
            else [cli.manual_commands("uninstall", name)]
        return {"mode": "manual", "verb": verb, "sourcePath": src, "appStoreRoute": APP_STORE_ROUTE,
                "steps": steps, "commands": cmds}

    async def install(build_id, replace_existing=False):
        rec = pipe._get(build_id)
        if rec.get("status") not in ("passed", "installed") or rec.get("stage") not in ("report", "install"):
            raise PipelineError("Only a build that passed its checks can be installed.", 409, "not_installable")
        name = rec["appName"]
        if name == "conjure":
            raise PipelineError("Conjure never installs over itself.", 403, "not_ours")
        state, res = await listed_status(name)
        if state == "unknown":
            raise PipelineError(f"Crew's record for {name} cannot be read, so Conjure cannot tell whether it is "
                                "installed. Nothing was changed.", 409, "state_unknown")
        own_reinstall = rec.get("kind") == "change" and rec.get("installed")
        if state and not replace_existing and not own_reinstall:
            raise PipelineError(f"An app named {name} is already installed.", 409, "name_clash",
                                installedStatus=state, permissions=declared_permissions(rec))
        if state and own_reinstall:
            return await _update(build_id)
        if state and replace_existing:
            gone = await cli.run("uninstall", name)
            if not gone.ok:
                return _hand_off(rec, "install", gone)
        res = await cli.run("install", rec["sourcePath"])
        if not res.ok:
            return _hand_off(rec, "install", res)
        en = await cli.run("enable", name)
        if not en.ok and en.get("reason") == "trust_required":
            # Installed fine; Crew wants the owner to trust this third-party app before it runs. Keep it
            # installed (disabled) and hand off the one step only the owner can do. The hand-off is saved
            # on the build, so it is still there after the user leaves the page to enable the app.
            hand = dict(
                manual(pipe.store.get(build_id), [
                    f"Open Apps → Library and find {name}. {REFRESH_STEP}",
                    "Turn it on, and choose Trust in the prompt Crew shows.",
                    "Come back and press Done.",
                ], "install"), enableOnly=True, appStoreRoute=LIBRARY_ROUTE,
                commands=[cli.manual_commands("enable", name)], policyNote=POLICY_NOTE)
            pipe.store.note(pipe.store.get(build_id), "Installed; Crew needs the owner to trust and enable it",
                            awaiting="install", handOff=hand)
            return {"build": pipe.store.get(build_id), "handOff": hand}
        if not en.ok:
            back = await cli.run("uninstall", name)  # never leave a half-installed app (NFR reliability 1)
            why = short_error(en.get("stderr") or en.get("stdout")) or en.get("reason")
            if not back.ok:
                pipe.store.note(pipe.store.get(build_id), f"Enable failed and the rollback was refused: {why}")
                if "owner_required" in (en.get("reason"), back.get("reason")):
                    return _hand_off(rec, "install", {"reason": "owner_required"})
                raise PipelineError(f"Enable failed, and {name} could not be rolled back, so it is still installed "
                                    f"but off: {why}", 502, "enable_failed",
                                    commands=[cli.manual_commands("uninstall", name)])
            pipe.store.note(pipe.store.get(build_id), f"Enable failed, install rolled back: {why}")
            if en.get("reason") == "owner_required":
                return _hand_off(rec, "install", en)
            raise PipelineError(f"Enable failed and the install was rolled back: {why}",
                                502, "enable_failed", commands=manual(rec, [], "install")["commands"])
        return await _confirm_installed(build_id)

    async def _update(build_id):
        """A changed app that is already installed: update it in place, like Library → Sync (requirement 11.10)."""
        rec = pipe.store.get(build_id)
        name, src = rec["appName"], rec["sourcePath"]
        res = await cli.run("update", name, src)
        if res.ok:
            return await _confirm_installed(build_id)
        if res.get("reason") not in ("owner_required", "trust_required"):
            why = short_error(res.get("stderr") or res.get("stdout")) or res.get("reason")
            raise PipelineError(f"kirocrew app update failed: {why}", 502, "update_failed",
                                commands=[cli.manual_commands("update", name, src)])
        hand = dict(manual(rec, [
            f"Open Apps → Library and find {name}. {REFRESH_STEP}",
            "Press Sync on it. Crew reloads the app from its folder; no uninstall is needed.",
            "Come back and press Done.",
        ], "install"), sync=True, appStoreRoute=LIBRARY_ROUTE, commands=[cli.manual_commands("update", name, src)])
        pipe.store.note(rec, "Crew needs the owner to Sync the changed app; showing the step", awaiting="install",
                        handOff=hand)
        return {"build": pipe.store.get(build_id), "handOff": hand}

    def _hand_off(rec, verb, res):
        rec = pipe.store.get(rec["id"])
        if res.get("reason") != "owner_required":
            raise PipelineError(f"kirocrew app {verb} failed: {short_error(res.get('stderr') or res.get('stdout')) or res.get('reason')}", 502,
                                f"{verb}_failed", commands=manual(rec, [], verb)["commands"])
        steps = (["Open Apps → Discover → Sources (the gear) and choose Install from a local directory.",
                  "Paste the source path, install, then enable the app in Apps → Library and accept the trust dialog. "
                  + REFRESH_STEP,
                  "Come back and press Done."] if verb == "install" else
                 ["Open Apps → Library, open the app's ⋯ menu and choose Uninstall (keep data).",
                  "Come back and press Done."])
        pipe.store.note(rec, f"Crew needs the owner to {verb}; showing the steps", awaiting=verb)
        hand = manual(rec, steps, verb)
        if verb == "install":
            hand["policyNote"] = POLICY_NOTE
        pipe.store.note(pipe.store.get(rec["id"]), "Hand-off saved", handOff=hand)
        return {"build": pipe.store.get(rec["id"]), "handOff": hand}

    async def _confirm_installed(build_id):
        rec = pipe.store.get(build_id)
        state, res = await listed_status(rec["appName"])
        if state != "enabled":
            raise PipelineError(f"{rec['appName']} is not listed as enabled yet (status: {state or 'not installed'}). "
                                "If you just installed it, reload Apps → Library (Cmd+Shift+R), turn it on, then press Done.",
                                409, "not_enabled", commands=manual(rec, [], "install")["commands"])
        if rec.get("kind") == "change":
            # A changed app is enabled before and after Sync, so "enabled" alone proves nothing.
            want = str(_manifest(rec).get("version") or "").lstrip("v")
            have = str(res.get("installedVersion") or "").lstrip("v")
            if want and not have:
                raise PipelineError(f"Crew does not show which version of {rec['appName']} is installed, so Conjure cannot "
                                    f"confirm {want} landed. Press Sync in Apps → Library, then Done.", 409, "not_updated",
                                    commands=[cli.manual_commands("update", rec["appName"], rec["sourcePath"])])
            if want and have != want:
                raise PipelineError(f"{rec['appName']} is still at {have}; this build is {want}. Press Sync in Apps → Library, then Done.",
                                    409, "not_updated", commands=[cli.manual_commands("update", rec["appName"], rec["sourcePath"])])
        pipe.store.note(rec, "Installed and enabled", stage="install", status="installed", installed=True, awaiting=None,
                        handOff=None)
        return {"build": pipe.store.get(build_id), "pageRoute": page_route(rec)}

    async def confirm_install(build_id):
        pipe._get(build_id)
        return await _confirm_installed(build_id)

    async def uninstall(build_id, delete_source=False):
        rec = pipe._get(build_id)
        name = rec.get("appName")
        if not name or name == "conjure" or name not in pipe.store.built_app_names():
            raise PipelineError("Conjure only removes apps it built.", 403, "not_ours")
        # A build still in progress is cancelled first (requirement 17.8), so no stage keeps
        # writing files or talking to the Conjurer after the app is gone.
        if rec.get("status") in ("running", "waiting_user"):
            await pipe.cancel(build_id)
            rec = pipe.store.get(build_id)
        state, _ = await listed_status(name)
        if state:
            res = await cli.run("uninstall", name)
            if not res.ok:
                if res.get("reason") != "owner_required":
                    _hand_off(rec, "uninstall", res)  # raises with Crew's real error and the retry command
                # Only the owner can press Uninstall. Open the app's page for them and watch for it to go.
                route = APP_PAGE_ROUTE.format(name=name)
                hand = {"mode": "watch", "verb": "uninstall", "appPageRoute": route, "libraryRoute": LIBRARY_ROUTE,
                        "commands": [cli.manual_commands("uninstall", name)]}
                pipe.store.note(pipe.store.get(build_id), "Opened the app's page; waiting for the owner to press Uninstall",
                                awaiting="uninstall", pendingDeleteSource=bool(delete_source), handOff=hand,
                                watchUntil=time.time() + WATCH_FOR_S)
                watch(build_id)
                return {"build": pipe.store.get(build_id), "handOff": hand}
        return await _finish_uninstall(build_id, delete_source)

    async def confirm_uninstall(build_id):
        rec = pipe._get(build_id)
        return await _finish_uninstall(build_id, bool(rec.get("pendingDeleteSource")))

    async def stop_waiting(build_id):
        """The owner changed their mind: stop watching and leave the app and its build as they were."""
        rec = pipe._get(build_id)
        if rec.get("awaiting") == "uninstall":
            pipe.store.note(rec, "Stopped waiting for Uninstall", awaiting=None, pendingDeleteSource=None,
                            handOff=None, watchUntil=None)
        task = watchers.pop(build_id, None)
        if task:
            task.cancel()
        return {"build": pipe.store.get(build_id)}

    watchers = {}

    def watch(build_id):
        """Check every few seconds whether the owner has uninstalled the app, then finish on our own."""
        old = watchers.get(build_id)
        if old and not old.done():
            return
        watchers[build_id] = asyncio.ensure_future(_watch(build_id))

    async def _watch(build_id):
        while True:
            await asyncio.sleep(pipe.watch_every_s)
            rec = pipe.store.get(build_id)
            if not rec or rec.get("awaiting") != "uninstall":
                break
            if time.time() > (rec.get("watchUntil") or 0):
                pipe.store.note(rec, "Stopped waiting for Uninstall after 30 minutes", awaiting=None,
                                pendingDeleteSource=None, handOff=None, watchUntil=None)
                break
            state, _ = await listed_status(rec["appName"])
            if state is None:  # gone ("unknown" keeps waiting: never finish on a record we cannot read)
                try:
                    await _finish_uninstall(build_id, bool(rec.get("pendingDeleteSource")))
                except PipelineError as exc:
                    pipe.store.note(pipe.store.get(build_id), f"Uninstall seen, but cleanup failed: {exc}",
                                    awaiting=None, handOff=None, watchUntil=None)
                break
        watchers.pop(build_id, None)

    def resume_watches():
        """After a restart, keep watching builds that were waiting for the owner's Uninstall."""
        for entry in pipe.store.index():
            if entry.get("awaiting") == "uninstall":
                watch(entry["id"])

    async def _finish_uninstall(build_id, delete_source):
        rec = pipe.store.get(build_id)
        state, _ = await listed_status(rec["appName"])
        if state:  # "unknown" included: never delete a source Conjure cannot prove is uninstalled
            raise PipelineError(f"{rec['appName']} is still installed; the source was kept.", 409, "still_installed",
                                commands=[cli.manual_commands("uninstall", rec["appName"])])
        deleted = False
        if delete_source and rec.get("sourcePath"):
            deleted = _delete_source(rec)
        pipe.store.note(rec, "Removed" + (" and source deleted" if deleted else ""), status="removed",
                        installed=False, awaiting=None, pendingDeleteSource=None, sourceDeleted=deleted, handOff=None,
                        watchUntil=None)
        for entry in pipe.store.index():  # every build of this app now describes an app that is gone
            if entry["id"] == build_id or entry.get("appName") != rec["appName"]:
                continue
            other = pipe.store.get(entry["id"]) or {}  # the full record: older index rows lack "installed"
            if other.get("installed") or other.get("status") == "installed" or other.get("awaiting") == "uninstall":
                pipe.store.note(other, f"{rec['appName']} was removed from another build",
                                status="removed" if other.get("status") in ("installed", "passed") else other.get("status"),
                                installed=False, awaiting=None, handOff=None, pendingDeleteSource=None,
                                watchUntil=None, sourceDeleted=deleted or None)
        return {"build": pipe.store.get(build_id)}

    def _delete_source(rec):
        apps_root = pipe.store.apps_dir.resolve()
        target = Path(rec["sourcePath"])
        if target.is_symlink():
            raise PipelineError("The source path is a link; nothing was deleted.", 409, "symlink")
        real = target.resolve()
        if real.parent != apps_root or real.name != rec["appName"]:
            raise PipelineError("The source is outside Conjure's apps folder; nothing was deleted.", 409, "outside")
        if not real.exists():
            return False
        report = real / "CONJURE_REPORT.md"
        bdir = pipe.build_dir(rec["id"])
        if report.exists() and bdir.is_dir():  # keep the report beside the build record
            shutil.copy2(report, bdir / "CONJURE_REPORT.md")
        shutil.rmtree(real)
        return True

    async def delete_build(build_id):
        """Delete a cancelled build: its record, its build folder, and its source if no other build uses it."""
        rec = pipe._get(build_id)
        if rec.get("status") != "cancelled":
            raise PipelineError("Only cancelled builds can be deleted.", 409, "not_cancelled")
        # Check the build folder first, so a refusal leaves everything (source included) as it was.
        builds_root = (pipe.store.data_dir / "builds").resolve()
        bdir = pipe.build_dir(build_id)
        if bdir.is_symlink():
            raise PipelineError("The build folder is a link; nothing was deleted.", 409, "symlink")
        real = bdir.resolve()
        if real.parent != builds_root or real.name != build_id:
            raise PipelineError("The build folder is outside Conjure's builds folder; nothing was deleted.", 409, "outside")
        name = rec.get("appName")
        others = [b for b in pipe.store.index() if b["id"] != build_id and b.get("appName") == name]
        if name and name != "conjure" and not others and rec.get("sourcePath"):
            state, _ = await listed_status(name)
            if not state:  # None only: "unknown" keeps the source
                try:
                    _delete_source(rec)
                except PipelineError:
                    pass  # a source outside the apps folder is left alone
        pipe.store.forget(build_id)
        if real.exists():
            shutil.rmtree(real)
        return {"deleted": build_id}

    pipe.delete_build = delete_build
    pipe.install = install
    pipe.confirm_install = confirm_install
    pipe.uninstall = uninstall
    pipe.confirm_uninstall = confirm_uninstall
    pipe.stop_waiting = stop_waiting
    pipe.resume_watches = resume_watches
    pipe.watch_every_s = WATCH_EVERY_S
    return pipe


def view_extras(rec):
    """Fields the UI's install panel needs: what the app declares and where its page is."""
    return {"permissions": declared_permissions(rec), "pageRoute": page_route(rec),
            "manifestName": _manifest(rec).get("name")} if rec.get("sourcePath") else {}
