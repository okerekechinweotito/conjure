"""Generate, check and fix stages (design section 6), wired onto the pipeline.

generate (Brew): scaffold with ``kirocrew app init`` into the build dir, copy it
  into the app source dir without the scaffold's sample files, lay down the
  templates, then ask the Conjurer to write the app and wait for generate.done.
check (Taste): render the icon (art.py), Inquisitor + Taste; write findings-<round>.json.
fix (Exorcise): send error findings, wait for fix-<n>.done, check again.
After at most 3 fix rounds the build passes or fails and moves to report.
"""

import asyncio
import re
import shutil
import sys
from pathlib import Path

from . import art, ingredients, messages, smoke, templating
from .store import latest_findings, read_json, utc_now, write_json

MAX_FIX_ROUNDS = 3
# The scaffold's sample files, never copied into a generated app. inquisitor-ignore: SEC-002
SCAFFOLD_SAMPLES = {"agents/sample-agent.json", "skills/sample-skill"}


def _validate(source):
    root = str(Path(__file__).resolve().parents[1])
    if root not in sys.path:
        sys.path.insert(0, root)
    from validator import validate

    return validate(source)


def planned_tools(plan):
    tools = []
    for c in (plan or {}).get("contributions", []):
        if c.get("ingredient") == "mcp" and c.get("label") != "not built":
            tools += c.get("tools") or []
    return tools


def _copy_scaffold(scaffold, dest):
    """Copy the scaffold into dest, skipping its sample files. Never overwrites."""
    for p in sorted(scaffold.rglob("*")):
        rel = p.relative_to(scaffold).as_posix()
        if any(rel == s or rel.startswith(s + "/") for s in SCAFFOLD_SAMPLES) or p.is_symlink():
            continue
        target = dest / rel
        if p.is_dir():
            target.mkdir(parents=True, exist_ok=True)
        elif not target.exists():
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(p, target)


def wire(pipe, smoke_fn=None, validate_fn=None, art_fn=None):
    smoke_fn = smoke_fn or smoke.run_all
    validate_fn = validate_fn or _validate
    art_fn = art_fn or art.render

    async def generate(build_id):
        rec = pipe.store.get(build_id)
        plan = rec["plan"]
        name = plan["name"]
        dest = Path(rec["sourcePath"])
        if rec["kind"] == "new":
            if dest.exists():
                pipe.store.note(rec, f"Source dir {dest} already exists; nothing was overwritten",
                                status="failed", failure="source dir exists")
                return
            scaffold_parent = pipe.build_dir(build_id) / "scaffold"
            scaffold_parent.mkdir(parents=True, exist_ok=True)
            sel = [c["ingredient"] for c in plan["contributions"] if c.get("label") != "not built"]
            res = await pipe.cli.run("init", name, scaffold_parent, ingredients.scaffold_flags(sel))
            rec = pipe.store.get(build_id)
            rec.setdefault("cli", []).append({k: res.get(k) for k in ("verb", "args", "ok", "code", "reason", "stderr")})
            if not res.ok or not (scaffold_parent / name / "app.json").exists():
                pipe.store.note(rec, f"kirocrew app init failed: {res.get('stderr') or res.get('reason')}",
                                status="failed", failure="scaffold failed")
                return
            dest.mkdir(parents=True)
            _copy_scaffold(scaffold_parent / name, dest)
            runtime = (rec.get("selections") or {}).get("backendRuntime", "python")
            variables = templating.default_vars(name, plan["displayName"], plan["description"], str(dest))
            written = templating.assemble(dest, sel, variables, runtime=runtime, overwrite=True)
            pipe.store.note(rec, f"Scaffold and {len(written)} template file(s) laid down")
            msg = messages.generate(rec, pipe.paths(rec))
        else:
            msg = messages.change(rec, pipe.paths(rec))
        pipe._clear(build_id, "signals/generate.done")
        pipe.dispatch(build_id, msg)
        got = await pipe.wait_for(build_id, "signals/generate.done", turn_end=True)
        rec = pipe.store.get(build_id)
        if rec["status"] == "cancelled":
            return
        if got is None:
            pipe.store.note(rec, "The Conjurer did not finish writing the app in time", status="failed",
                            failure="The Conjurer did not finish")
            return
        if got == "turn_end":
            pipe.store.note(rec, "The Conjurer ended its turn without signals/generate.done; checking what it wrote")
        bump_version(rec)
        pipe.store.note(rec, "App files written", stage="check")
        await check(build_id)

    def bump_version(rec):
        """For a change build, bump app.json's version once, by the plan's bump kind."""
        if rec.get("kind") != "change" or rec.get("bumpedTo"):
            return
        mf = Path(rec["sourcePath"]) / "app.json"
        data = read_json(mf)
        if not isinstance(data, dict):
            pipe.store.note(rec, "app.json is missing or not valid JSON; the version was not bumped")
            return  # MAN-* findings name the problem; never replace the manifest with a bare version
        old = str(data.get("version") or "0.1.0")
        data["version"] = bump(old, (rec.get("plan") or {}).get("bump", "patch"))
        write_json(mf, data)
        rec["bumpedTo"] = data["version"]
        rec["version"] = data["version"]
        pipe.store.note(rec, f"Version {old} -> {data['version']}")

    async def check(build_id):
        rec = pipe.store.get(build_id)
        src = rec["sourcePath"]
        # Render the icon first, so the validator sees the PNG and heroes made from this round's source.
        found = await asyncio.to_thread(art_fn, src, str(pipe.store.apps_dir))
        # Smoke tests first: they run `npm run build`, so the validator then sees this round's
        # ui/dist. Validating first reported PKG-002 "bundle is missing" every round, an error
        # the Conjurer cannot fix because it has no shell to build with.
        found += await asyncio.to_thread(smoke_fn, src, planned_tools(rec.get("plan")))
        found += await asyncio.to_thread(validate_fn, src)
        found = sorted({(f["rule"], f["path"], f["message"]): f for f in found}.values(),
                       key=lambda f: (f["rule"], f["path"], f["message"]))
        rnd = rec.get("fixRound", 0)
        write_json(pipe.build_dir(build_id) / f"findings-{rnd}.json", {"round": rnd, "at": utc_now(), "findings": found})
        errors = [f for f in found if f["severity"] == "error"]
        rec = pipe.store.get(build_id)
        if rec["status"] == "cancelled":
            return
        if not errors:
            pipe.store.note(rec, f"All checks passed (round {rnd})", stage="report", status="passed")
            if pipe.on_report:
                await pipe.on_report(build_id)
            return
        if rnd >= rec.get("fixLimit", MAX_FIX_ROUNDS):
            pipe.store.note(rec, f"{len(errors)} error(s) remain after {rnd} fix rounds",
                            stage="report", status="failed", failure=f"{len(errors)} error(s) remain")
            if pipe.on_report:
                await pipe.on_report(build_id)
            return
        await fix(build_id, rnd + 1, errors)

    async def fix(build_id, rnd, errors):
        rec = pipe.store.get(build_id)
        pipe.store.note(rec, f"Fix round {rnd}: {len(errors)} error(s)", stage="fix", fixRound=rnd)
        sig = f"signals/fix-{rnd}.done"
        pipe._clear(build_id, sig)
        pipe.dispatch(build_id, messages.fix(rnd, errors, pipe.paths(rec)))
        # The signal only says "I'm done"; the checker decides pass or fail. If the Conjurer ends its
        # turn without the signal (for example it says it cannot fix an environment problem), check
        # again instead of waiting the whole stage timeout. Each round still counts toward the limit.
        got = await pipe.wait_for(build_id, sig, turn_end=True)
        rec = pipe.store.get(build_id)
        if rec["status"] == "cancelled":
            return
        if got is None:
            pipe.store.note(rec, "The Conjurer did not finish fixing in time", status="failed",
                            failure="The Conjurer did not finish")
            return
        if got == "turn_end":
            pipe.store.note(rec, f"The Conjurer ended fix round {rnd} without {sig}; checking again")
        pipe.store.note(rec, f"Fix round {rnd} done", stage="check")
        await check(build_id)

    async def retry(build_id, fix_again=False):
        rec = pipe._get(build_id)
        why = rec.get("failure") or ""
        unfinished = "did not finish" in why
        if rec["status"] != "failed" or not (unfinished or "error(s) remain" in why):
            from .pipeline import PipelineError

            raise PipelineError("Only a build that did not finish, or stopped with errors left, can be tried again.",
                                409, "not_retryable")
        running = pipe.busy()
        if running and running["id"] != build_id:
            from .pipeline import PipelineError

            raise PipelineError(f"The cauldron is busy building {running.get('appName') or running['id']}.",
                                409, "busy", running=running)
        if not unfinished and fix_again:
            # The owner asked for more: up to MAX_FIX_ROUNDS more rounds, starting with a fresh check
            # so the Conjurer is sent this moment's errors, not a stale list (req 9.7b).
            limit = rec.get("fixRound", 0) + MAX_FIX_ROUNDS
            pipe.store.note(rec, f"Fixing again: up to {MAX_FIX_ROUNDS} more rounds", status="running",
                            stage="check", failure=None, reportPath=None, fixLimit=limit)
            pipe._spawn(build_id, check(build_id))
            return pipe.store.get(build_id)
        if not unfinished:
            # Errors remained after the last fix round: check the current files again (the user may
            # have fixed them through the chat). No new fix round, so no new Conjurer turn (req 9.7a).
            pipe.store.note(rec, "Checking the current files again", status="running", stage="check",
                            failure=None, reportPath=None)
            pipe._spawn(build_id, check(build_id))
            return pipe.store.get(build_id)
        pipe.store.note(rec, "Retrying the current stage", status="running", failure=None, reportPath=None)
        if rec["stage"] == "plan":
            coro = pipe._plan(build_id, messages.plan(rec, pipe.paths(rec), ingredients.INGREDIENTS))
        elif rec["stage"] == "generate":
            coro = _resend_generate(build_id)
        elif rec["stage"] == "fix":
            last = latest_findings(pipe.build_dir(build_id), rec["fixRound"] - 1) or {"findings": []}
            errs = [f for f in last["findings"] if f["severity"] == "error"]
            coro = fix(build_id, rec["fixRound"], errs)
        else:
            coro = check(build_id)
        pipe._spawn(build_id, coro)
        return pipe.store.get(build_id)

    async def _resend_generate(build_id):
        rec = pipe.store.get(build_id)
        if Path(rec["sourcePath"]).exists():
            msg = messages.generate(rec, pipe.paths(rec)) if rec["kind"] == "new" else messages.change(rec, pipe.paths(rec))
            pipe._clear(build_id, "signals/generate.done")  # a late signal from the timed-out turn must not pass this one
            pipe.dispatch(build_id, msg)
            got = await pipe.wait_for(build_id, "signals/generate.done", turn_end=True)
            rec = pipe.store.get(build_id)
            if got is None:
                pipe.store.note(rec, "The Conjurer did not finish writing the app in time", status="failed",
                                failure="The Conjurer did not finish")
                return
            bump_version(rec)
            pipe.store.note(rec, "App files written", stage="check")
            await check(build_id)
        else:
            await generate(build_id)

    async def start_change(build_id, description):
        base = pipe._get(build_id)
        if base.get("status") not in ("passed", "installed") or not base.get("sourcePath") or not Path(base["sourcePath"]).exists():
            from .pipeline import PipelineError

            raise PipelineError("Only a finished build whose source still exists can be changed.", 409, "not_changeable")
        return await pipe.start(description, base.get("selections"), None, kind="change", base=base)

    async def rename(build_id, display_name):
        """Rename = a change build that changes only the display name (requirement 12.6)."""
        from .pipeline import PipelineError

        if not isinstance(display_name, str) or not display_name.strip():
            raise PipelineError("Type the new name first.", 400, "empty")
        new = " ".join(display_name.split())
        if len(new) > 60 or any(c in new for c in "\"`<>{}"):
            raise PipelineError("Use a name of up to 60 characters, without quotes or brackets.", 400, "bad_name")
        base = pipe._get(build_id)
        # The app's own app.json says what it is called now; a change plan can be stale (req 12.6).
        src = base.get("sourcePath")
        manifest = read_json(Path(src) / "app.json", {}) if src else {}
        if not isinstance(manifest, dict):
            manifest = {}
        names = (manifest.get("displayName"), base.get("displayName"),
                 (base.get("plan") or {}).get("displayName"), base.get("appName"))
        old = next((n.strip() for n in names if isinstance(n, str) and n.strip()), "")
        if new == old:
            raise PipelineError(f"The app is already called {new}.", 400, "same_name")
        text = (f"Rename this app. Its new display name is: {new}. Its old display name is: {old}.\n"
                f"Change only the display name: app.json displayName, the label of every ui page, the README "
                f"title, and any heading or text in the UI or agents that shows the old display name.\n"
                f"Keep the app name (id) {base.get('appName')} exactly as it is, so its route, data and install "
                f"stay the same. Change nothing else. This is a patch version bump.")
        return await start_change(build_id, text)

    def copy_source(build_id, target):
        from .pipeline import PipelineError

        rec = pipe._get(build_id)
        src = Path(rec.get("sourcePath") or "")
        if not src.is_dir():
            raise PipelineError("This build has no source to copy.", 409, "no_source")
        if not isinstance(target, str) or not target.strip():
            raise PipelineError("Name a folder to copy to.", 400, "no_target")
        dest = Path(target).expanduser()
        if not dest.is_absolute():
            raise PipelineError("Use an absolute folder path.", 400, "relative_target")
        # An empty folder (for example one just made in the folder dialog) is filled in place.
        # A folder with files is never touched; the user gets a free name to use instead.
        empty_dir = dest.is_dir() and not dest.is_symlink() and not any(dest.iterdir())
        if dest.exists() and not empty_dir:
            n = 2
            while Path(f"{dest}-{n}").exists():
                n += 1
            raise PipelineError(f"{dest} already has files in it.", 409, "target_exists", suggestion=f"{dest}-{n}")
        if not dest.parent.is_dir():
            raise PipelineError(f"{dest.parent} does not exist.", 400, "no_parent")
        shutil.copytree(src, dest, symlinks=True, dirs_exist_ok=empty_dir,
                        ignore=shutil.ignore_patterns("node_modules", "__pycache__", ".venv"))
        pipe.store.note(rec, f"Source copied to {dest}")
        return {"copiedTo": str(dest)}

    pipe.on_approve = generate
    pipe.check = check
    pipe.retry = retry
    pipe.start_change = start_change
    pipe.rename = rename
    pipe.copy_source = copy_source
    return pipe


def bump(version, kind):
    """Next X.Y.Z. A pre-release or build suffix is dropped; an unreadable version starts at 0.1.0."""
    core = re.match(r"v?(\d+)\.(\d+)\.(\d+)", str(version or ""))
    major, minor, patch = (int(x) for x in core.groups()) if core else (0, 1, 0)
    if kind == "major":
        return f"{major + 1}.0.0"
    if kind == "minor":
        return f"{major}.{minor + 1}.0"
    return f"{major}.{minor}.{patch + 1}"
