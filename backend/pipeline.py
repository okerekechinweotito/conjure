"""The build stage machine (design section 6).

Stages (plain names in code): plan -> generate -> check -> fix -> report -> install.
The UI shows them as Divine, Brew, Taste, Exorcise, Omen, Summon.

Only the Conjurer agent writes app files. This module decides every transition,
runs every check, and never trusts the agent's word for completion: it waits for
signal files the agent writes last, with a timeout.
"""

import asyncio
import json
import logging
import re
from pathlib import Path

from . import docs, ingredients, messages
from .schema_check import check_plan
from .store import latest_findings, read_json, utc_now, write_json

AGENT = "conjurer"
SESSION_MODE = "trust"  # the build session's approval mode; Crew refuses "yolo" from apps
logger = logging.getLogger("conjure.pipeline")
KEBAB = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*\Z")
ACTIVE = {"running"}
RESERVED_NAMES = {"conjure"}  # never build, replace or remove Conjure itself
# Crew answers 403 to a gateway path an update added until the owner approves it.
PERMISSION_HINT = ("Crew is holding back a Conjure permission. Open Apps → Library → Conjure, press "
                   "Approve new permissions, then try again.")


class PipelineError(Exception):
    def __init__(self, message, status=400, code="bad_request", **extra):
        super().__init__(message)
        self.status = status
        self.code = code
        self.extra = extra


class Pipeline:
    def __init__(self, root, store, gateway, cli, poll_s=2.0, stage_timeout_s=900):
        self.root = Path(root)
        self.store = store
        self.gateway = gateway
        self.cli = cli
        self.poll_s = poll_s
        self.stage_timeout_s = stage_timeout_s
        self.tasks = {}
        self._sends = {}

    # -- paths -------------------------------------------------------------
    def build_dir(self, build_id):
        return self.store.build_dir(build_id)

    def signals(self, build_id):
        return self.build_dir(build_id) / "signals"

    def paths(self, build):
        p = {
            "build dir": self.build_dir(build["id"]),
            "plan schema": self.root / "backend" / "schemas" / "plan.schema.json",
            "Old Scrolls (Crew docs)": self.root / "docs" / "crew",
            "house rules": self.root / "docs" / "house-rules.md",
            "Pact (rules)": self.root / "pact" / "rules.json",
            "templates": self.root / "templates",
            # The Conjurer has only file tools; some models do not get skills loaded for them, so
            # every stage message names the skill files to read.
            "skills": self.root / "skills",
        }
        if build.get("sourcePath"):
            p["app source dir"] = build["sourcePath"]
        return {k: str(v) for k, v in p.items()}

    # -- helpers -----------------------------------------------------------
    def busy(self):
        for entry in self.store.index():
            if entry.get("status") in ACTIVE:
                return entry
        return None

    def _spawn(self, build_id, coro):
        task = asyncio.ensure_future(self._guard(build_id, coro))
        self.tasks[build_id] = task
        return task

    async def _guard(self, build_id, coro):
        try:
            await coro
        except asyncio.CancelledError:
            raise
        except Exception as exc:  # any stage crash becomes a visible failed build
            logger.exception("build %s: stage crashed", build_id)
            reason = str(exc) or type(exc).__name__  # some errors (timeouts) have no message
            rec = self.store.get(build_id)
            if rec and rec.get("status") not in ("cancelled",):
                self.store.note(rec, f"Stage failed: {reason}", status="failed", failure=reason)
        rec = self.store.get(build_id)
        if rec and rec.get("status") == "failed" and not rec.get("reportPath") and self.on_report:
            await self.on_report(build_id)  # every failed build gets a report (req 10.1)

    def dispatch(self, build_id, message):
        """Send a stage message without waiting for the agent's turn to end.

        ``POST /api/chat`` stays open for the whole turn, so it runs as a background task;
        :meth:`wait_for` watches for the stage's signal file and re-raises a failed send.
        """
        rec = self.store.get(build_id)
        task = asyncio.ensure_future(self.gateway.send(rec["slotKey"], message))
        self._sends[build_id] = task
        return task

    async def turn_end(self, build_id, limit_s=120):
        """Wait, bounded, for the in-flight chat turn to end. Its errors are reported by wait_for."""
        send = self._sends.get(build_id)
        if send is None or send.done():
            return
        try:
            await asyncio.wait_for(asyncio.shield(send), limit_s)
        except (asyncio.TimeoutError, Exception):
            pass

    async def wait_for(self, build_id, *names, turn_end=False):
        """Wait until one of the signal paths exists. Returns its name, or None on timeout/cancel.

        With ``turn_end=True`` it also returns ``"turn_end"`` once the agent's turn has ended
        without writing any of them (it answered in chat instead).
        """
        deadline = asyncio.get_event_loop().time() + self.stage_timeout_s
        ended_polls = 0
        while True:
            rec = self.store.get(build_id) or {}
            if rec.get("status") == "cancelled":
                return None
            for n in names:
                if (self.build_dir(build_id) / n).exists():
                    return n
            send = self._sends.get(build_id)
            if send is not None and send.done() and not send.cancelled() and send.exception() is not None:
                raise send.exception()
            if turn_end and send is not None and send.done() and not send.cancelled():
                ended_polls += 1
                if ended_polls >= 2:  # one grace poll for a file written at the very end
                    return "turn_end"
            if asyncio.get_event_loop().time() >= deadline:
                return None
            await asyncio.sleep(self.poll_s)

    def _clear(self, build_id, *names):
        for n in names:
            p = self.build_dir(build_id) / n
            if p.exists():
                p.unlink()

    # -- start (plan) -----------------------------------------------------
    async def start(self, description, selections=None, spell_id=None, kind="new", base=None):
        running = self.busy()
        if running:
            raise PipelineError(f"The cauldron is busy building {running.get('appName') or running['id']}.",
                                409, "busy", running=running)
        if not isinstance(description, str) or not description.strip():
            if not (selections or {}).get("ingredients"):
                raise PipelineError("Write an incantation or pick at least one ingredient.", 400, "empty")
        sel = dict(selections or {})
        picked, added = ingredients.with_needs([i for i in sel.get("ingredients", []) if i in ingredients.BY_ID])
        sel["ingredients"] = picked
        build = {
            "id": self.store.new_build_id(), "kind": kind, "appName": (base or {}).get("appName"),
            "selections": sel, "autoAdded": added, "spellId": spell_id, "description": description or "",
            "stage": "plan", "status": "running", "fixRound": 0, "installed": bool((base or {}).get("installed")),
            "sourcePath": (base or {}).get("sourcePath"), "version": (base or {}).get("version"),
            "baseBuild": (base or {}).get("id"), "createdAt": utc_now(), "history": [],
            "docs": {"stale": docs.status(self.root)["stale"]},
        }
        build["slotKey"] = f"conjure-{build['id']}"
        self.signals(build["id"]).mkdir(parents=True, exist_ok=True)
        self.store.note(build, "Build started")
        try:
            await self.gateway.create_slot(build["slotKey"], AGENT, f"Conjure: {(description or 'new app')[:40]}")
        except Exception as exc:
            unreachable = getattr(exc, "code", "") == "no_gateway"
            self.store.note(build, f"Could not create the build session: {exc}", status="failed", failure=str(exc))
            if unreachable:
                raise PipelineError(f"Crew gateway is not reachable: {exc}", 503, "no_gateway", build=build)
            raise PipelineError(f"Could not create the build session. {exc}", 502, "session_refused", build=build)
        await self._trust_session(build)
        await self._apply_default_model(build)
        self._spawn(build["id"], self._plan(build["id"], messages.plan(build, self.paths(build), ingredients.INGREDIENTS)))
        return build

    # -- restart recovery --------------------------------------------------
    def recover(self):
        """Settle builds a restart left in "running": their background task died with the old process.

        A plan stage that already had a plan goes back to waiting for approval. Anything else is
        marked failed with "did not finish", which offers Try again.
        """
        fixed = []
        for entry in self.store.index():
            if entry.get("status") != "running":
                continue
            rec = self.store.get(entry["id"])
            if not rec or rec.get("status") != "running":
                continue
            if rec.get("stage") == "plan" and rec.get("plan"):
                write_json(self.build_dir(rec["id"]) / "plan.json", rec["plan"])
                self.store.note(rec, "Conjure restarted; the last plan is back for approval", status="waiting_user", questions=[])
            else:
                self.store.note(rec, "Conjure restarted while this build was running", status="failed",
                                failure="Conjure restarted, so the Conjurer did not finish this stage")
            fixed.append(rec["id"])
        return fixed

    # -- model -------------------------------------------------------------
    def settings(self):
        return read_json(self.store.data_dir / "settings.json", {}) or {}

    def _save_settings(self, **fields):
        s = self.settings()
        s.update(fields)
        write_json(self.store.data_dir / "settings.json", s)
        return s

    async def optimize(self, prompt):
        """Rewrite the description with Crew's prompt optimizer (requirement 3.8). Never starts a build."""
        if not isinstance(prompt, str) or not prompt.strip():
            raise PipelineError("Write something to optimize first.", 400, "empty")
        if len(prompt) > 20000:
            raise PipelineError("The description is too long to optimize.", 400, "too_long")
        try:
            out = await self.gateway.optimize(prompt.strip())
        except Exception as exc:
            status, code = getattr(exc, "status", None), getattr(exc, "code", "")
            if status == 403:
                why = PERMISSION_HINT
            elif code == "timeout":
                why = "Crew's optimizer took longer than 27 seconds. Try again in a moment."
            else:
                why = str(exc)
            raise PipelineError(f"Couldn't optimize the prompt. Your original text was restored. {why}"[:500],
                                502, "optimize_failed", gatewayStatus=status, gatewayCode=code)
        text = out.get("optimized") if isinstance(out, dict) else None
        changed = bool(isinstance(out, dict) and out.get("changed") and isinstance(text, str) and text.strip())
        return {"optimized": text if changed else prompt.strip(), "changed": changed}

    async def models(self):
        """The models Crew offers, as [{id, name}], plus Conjure's default for new builds."""
        try:
            raw = await self.gateway.list_models()
        except Exception as exc:  # signed out, or an older Crew: the picker shows Crew's default only
            out = {"models": [], "default": self.settings().get("model") or "", "error": str(exc)}
            if getattr(exc, "status", None) == 403:
                # Crew holds back a permission an update added until the owner approves it.
                out["hint"] = PERMISSION_HINT
            return out
        if isinstance(raw, dict):
            raw = raw.get("models") or raw.get("data") or []
        out = []
        for m in raw if isinstance(raw, list) else []:
            if isinstance(m, str):
                out.append({"id": m, "name": m})
            elif isinstance(m, dict):
                # Crew's GET /api/models rows are {"model_name", "display_name", "description"}.
                mid = m.get("model_name") or m.get("id") or m.get("model_id") or m.get("modelId") or m.get("value")
                if mid:
                    out.append({"id": str(mid), "name": str(m.get("name") or m.get("display_name") or m.get("label") or mid)})
        return {"models": out, "default": self.settings().get("model") or ""}

    def set_default_model(self, model):
        if not isinstance(model, str) or len(model) > 200:
            raise PipelineError("Pick a model from the list.", 400, "bad_model")
        return {"default": self._save_settings(model=model.strip()).get("model", "")}

    async def set_build_model(self, build_id, model):
        """Switch the build's session to ``model`` and remember it for new builds."""
        rec = self._get(build_id)
        if not isinstance(model, str) or not model.strip() or len(model) > 200:
            raise PipelineError("Pick a model from the list.", 400, "bad_model")
        try:
            await self.gateway.set_model(rec["slotKey"], model.strip())
        except Exception as exc:
            raise PipelineError(f"Crew did not switch the model: {exc}", 502, "model_refused")
        self.set_default_model(model)
        self.store.note(rec, f"Model set to {model.strip()}", model=model.strip())
        return {"build": self.store.get(build_id)}

    async def _apply_default_model(self, build):
        model = self.settings().get("model")
        if not model:
            return
        rec = self.store.get(build["id"])
        try:
            await self.gateway.set_model(build["slotKey"], model)
            self.store.note(rec, f"Model set to {model}", model=model)
        except Exception as exc:
            self.store.note(rec, f"Could not set model {model}, so the session uses Crew's default: {exc}")

    async def _trust_session(self, build):
        """Start the build session in Trust mode so the Conjurer's reads and writes are not
        stopped by approval prompts. If Crew or the owner's policy refuses, the build still runs
        in the normal mode and the history says why."""
        rec = self.store.get(build["id"])
        try:
            await self.gateway.set_mode(build["slotKey"], SESSION_MODE)
            self.store.note(rec, f"Session approval mode set to {SESSION_MODE}", sessionMode=SESSION_MODE)
        except Exception as exc:
            self.store.note(rec, f"Could not set {SESSION_MODE} mode, so tools will ask for approval: {exc}",
                            sessionMode="normal")

    async def _plan(self, build_id, message):
        rec = self.store.get(build_id)
        previous = rec.get("plan")  # kept so a reply answered only in chat still leaves a plan to approve
        self._clear(build_id, "plan.json", "signals/questions.json")
        self.dispatch(build_id, message)
        retried = False
        nudged = False
        while True:
            got = await self.wait_for(build_id, "plan.json", "signals/questions.json", turn_end=True)
            rec = self.store.get(build_id)
            if rec.get("status") == "cancelled":
                return
            if got == "turn_end":
                if not nudged:
                    nudged = True
                    self.dispatch(build_id, messages.plan_missing())
                    continue
                if previous:
                    write_json(self.build_dir(build_id) / "plan.json", previous)
                    self.store.note(rec, "The Conjurer answered in chat without changing the plan; the last plan is back for approval",
                                    status="waiting_user", plan=previous, questions=[])
                else:
                    self.store.note(rec, "The Conjurer ended its turn without writing a plan", status="failed",
                                    failure="The Conjurer did not finish planning: it wrote no plan.json")
                return
            if got is None:
                self.store.note(rec, "The Conjurer did not finish planning in time", status="failed",
                                failure="The Conjurer did not finish")
                return
            await self.turn_end(build_id)  # let the agent finish writing before reading its files
            if got == "signals/questions.json":
                q = read_json(self.build_dir(build_id) / got, {}).get("questions", [])[:3]
                self.store.note(rec, "The Conjurer has questions", status="waiting_user", questions=q)
                return
            plan = read_json(self.build_dir(build_id) / "plan.json")
            errors = ["plan.json is not valid JSON"] if plan is None else check_plan(plan)
            # A name clash with an existing source dir is decided at approval time (req 8.3).
            if errors and not retried:
                retried = True
                self._clear(build_id, "plan.json")
                self.dispatch(build_id, messages.schema_errors(errors))
                continue
            if errors:
                self.store.note(rec, "The plan does not match the schema", status="waiting_user", planErrors=errors, plan=None)
                return
            if rec.get("kind") == "change":
                plan["name"] = rec["appName"]
            self.store.note(rec, "Plan ready for approval", status="waiting_user", plan=plan, planErrors=[],
                            questions=[], appName=plan["name"])
            return

    async def reply(self, build_id, text):
        rec = self._get(build_id)
        if rec["status"] in ("running",):
            raise PipelineError("The Conjurer is still working; wait for it to finish.", 409, "running")
        if rec["stage"] != "plan" or rec["status"] != "waiting_user":
            raise PipelineError("Replies are only taken while planning.", 409, "wrong_stage")
        self.store.note(rec, "User replied", status="running", questions=[])
        self._spawn(build_id, self._plan(build_id, messages.user_reply(text)))
        return self.store.get(build_id)

    async def cancel(self, build_id):
        rec = self._get(build_id)
        if rec["status"] not in ("running", "waiting_user"):
            raise PipelineError("This build has already finished.", 409, "finished")
        for task in (self.tasks.pop(build_id, None), self._sends.pop(build_id, None)):
            if task and not task.done():
                task.cancel()
        try:
            await self.gateway.stop(rec["slotKey"])
        except Exception:
            pass  # the session may already be idle; the build is cancelled either way
        rec = self.store.get(build_id)
        self.store.note(rec, "Cancelled by the user; files kept", status="cancelled")
        if self.on_cancel:
            await self.on_cancel(build_id)
        return self.store.get(build_id)

    on_cancel = None  # set by the report stage to write a report for cancelled builds

    def _get(self, build_id):
        try:
            rec = self.store.get(build_id)
        except ValueError:
            rec = None
        if not rec:
            raise PipelineError("No such build.", 404, "not_found")
        return rec

    async def history(self, build_id, limit=50):
        rec = self._get(build_id)
        return await self.gateway.history(rec["slotKey"], limit)

    def view(self, build_id):
        rec = self._get(build_id)
        bdir = self.build_dir(build_id)
        findings = latest_findings(bdir, rec.get("fixRound", 0))
        report = None
        if rec.get("sourcePath") and (Path(rec["sourcePath"]) / "CONJURE_REPORT.md").exists():
            report = (Path(rec["sourcePath"]) / "CONJURE_REPORT.md").read_text()
        elif (bdir / "CONJURE_REPORT.md").exists():
            report = (bdir / "CONJURE_REPORT.md").read_text()
        from .install import view_extras
        from . import report as report_mod

        pact = None
        if report is not None:
            # The page polls every 2 s; rebuild the report only when the build or its findings change.
            key = (rec.get("updatedAt"), (findings or {}).get("round"), findings is not None and len(findings.get("findings", [])))
            cache = getattr(self, "_report_cache", None)
            if cache is None:
                cache = self._report_cache = {}
            hit = cache.get(build_id)
            if hit and hit[0] == key:
                report, pact = hit[1], hit[2]
            else:
                # Show the report in the current layout, even for builds reported by an older Conjure.
                try:
                    report = report_mod.text_for(self, rec)[0]
                except Exception:
                    pass  # keep the saved file
                used = [c["ingredient"] for c in (rec.get("plan") or {}).get("contributions", []) if c.get("label") != "not built"]
                rows = report_mod.rule_results(report_mod.load_rules(), (findings or {}).get("findings", []), used, findings is not None)
                pact = [{"id": r["id"], "result": res, "statement": r["statement"], "source": r["source"],
                         "findings": fs} for r, res, fs in rows]
                cache[build_id] = (key, report, pact)
        return {"build": rec, "findings": findings, "report": report, "pact": pact, **view_extras(rec)}

    # -- approve ------------------------------------------------------------
    async def approve(self, build_id, rename=None, as_new_version=False):
        rec = self._get(build_id)
        if rec["stage"] != "plan" or rec["status"] != "waiting_user" or not rec.get("plan"):
            raise PipelineError("There is no valid plan to approve yet.", 409, "no_plan")
        running = self.busy()
        if running and running["id"] != build_id:
            raise PipelineError(f"The cauldron is busy building {running.get('appName') or running['id']}.",
                                409, "busy", running=running)
        if rename:
            if rec["kind"] == "change":
                raise PipelineError("A change keeps the app's name; copy the source to start a new app.", 400, "bad_name")
            if not isinstance(rename, str) or not KEBAB.match(rename):
                raise PipelineError("A new name must be kebab-case.", 400, "bad_name")
            rec["plan"]["name"] = rename
        name = rec["plan"]["name"]
        if name in RESERVED_NAMES:
            raise PipelineError(f"{name} is a reserved name; pick another.", 409, "name_exists",
                                choices=["Pick a new name"])
        if rec["kind"] == "new" and self.store.app_dir(name).exists() and not as_new_version:
            raise PipelineError(f"An app named {name} already exists.", 409, "name_exists",
                                choices=["Pick a new name", "Make a new version of the existing app"])
        if rec["kind"] == "new" and as_new_version:
            prev = next((b for b in self.store.index() if b.get("appName") == name and b["id"] != build_id), None)
            rec["kind"] = "change"
            rec["baseBuild"] = prev["id"] if prev else None
            rec["plan"].setdefault("bump", "minor")
        rec["appName"] = name
        rec["sourcePath"] = str(self.store.app_dir(name))
        self.store.note(rec, "Plan approved", stage="generate", status="running")
        if self.on_approve:
            self._spawn(build_id, self.on_approve(build_id))
        return self.store.get(build_id)

    on_approve = None  # the generate stage (backend/stages.py)
    on_report = None  # the report stage (backend/report.py)
    check = None
    retry = None
    start_change = None
    rename = None
    copy_source = None
    install = None
    confirm_install = None
    uninstall = None
    confirm_uninstall = None
