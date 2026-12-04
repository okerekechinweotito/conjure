"""The report stage: render CONJURE_REPORT.md (design section 6, requirement 10).

The report heading uses the themed name; everything else is plain.
Rules checked by the Conjurer (checker "review") are never shown as passed.
"""

import json
from pathlib import Path

from . import gitops, ingredients
from .store import latest_findings, read_json

ROOT = Path(__file__).resolve().parents[1]

# The publishing checklist from docs/crew/apps/publishing.md, each item with the Pact rules
# that prove it. "ALL" means "no error findings at all"; an empty list means only a person can judge it.
CHECKLIST = [
    ("`app.json` passes validation", ["ALL"]),
    ("`name` is kebab-case, globally unique, descriptive", ["MAN-002"]),
    ("`version` follows semver", ["MAN-003"]),
    ("`displayName` and `description` are clear and concise", ["MAN-001"]),  # set from the plan you approved
    ("`author` is set", ["MAN-004"]),
    ("`tags` help with discovery", ["MAN-006"]),
    ("`permissions` are minimal", ["PERM-001", "PERM-002"]),
    ("UI bundle is built and committed (`ui/dist/`)", ["PKG-002"]),
    ("Agent JSON files are valid", ["AGENT-001"]),
    ("Skill `SKILL.md` files have proper front matter", ["SKILL-001"]),
    ("`README.md` explains what the app does and how to use it", ["DOC-002"]),
    ("`setup.onInstall`, if any, is tested on a clean machine", ["RUN-SH"]),  # bash -n in the smoke test
]
ICONS = {"pass": "✅", "fail": "❌", "warning": "⚠️", "not run": "⏸", "reviewed by the Conjurer": "👀", "not applicable": "–"}
MANUAL_TESTS = {
    "self-managed": "Start your own program and confirm it calls POST /api/apps/register and appears in Apps → Library.",
    "client-install": "Run the clientInstall.shell command on the target machine and confirm postInstall succeeds.",
    "native-launcher": "Click Open on the app in Apps → Library and confirm the native app launches.",
}


def load_rules():
    return json.loads((ROOT / "pact" / "rules.json").read_text())["rules"]


def rule_results(rules, findings, used_ingredients, ran):
    by_rule = {}
    for f in findings:
        by_rule.setdefault(f["rule"], []).append(f)
    out = []
    for r in rules:
        applies = "*" in r["appliesTo"] or bool(set(r["appliesTo"]) & set(used_ingredients))
        if r["checker"] == "review":
            result = "reviewed by the Conjurer" if applies else "not applicable"
        elif not ran:
            result = "not run"
        elif r["id"] in by_rule:
            result = "fail" if any(f["severity"] == "error" for f in by_rule[r["id"]]) else "warning"
        elif applies:
            result = "pass"
        else:
            result = "not applicable"
        out.append((r, result, by_rule.get(r["id"], [])))
    return out


def checklist(results, ran):
    """Tick each publishing item the Pact proved; leave judgement items for the owner."""
    by_id = {r["id"]: res for r, res, _ in results}
    any_error = any(res == "fail" for _, res, _ in results)
    out = []
    for text, ids in CHECKLIST:
        if not ids:
            out.append(f"- [ ] {text} (check this yourself)")
            continue
        if ids == ["ALL"]:
            states = ["fail" if any_error else ("pass" if ran else "not run")]
        else:
            states = [by_id.get(i, "not run") for i in ids]
        if all(s == "not applicable" for s in states):
            out.append(f"- [x] {text} (none in this app)")
        elif all(s in ("pass", "not applicable") for s in states):
            out.append(f"- [x] {text}")
        else:
            out.append(f"- [ ] {text} ({', '.join(sorted(set(states)))})")
    return out


def _md_escape(s):
    """One line for a table cell or list item: no line breaks, and pipes cannot split the cell."""
    return " ".join(str(s).split()).replace("|", "\\|")


def _md_plain(s):
    """Text from outside Conjure (an app's display name, an error) as one line with no markup."""
    s = " ".join(str(s).split())
    for ch in ("\\", "`", "*", "_", "[", "]", "<", ">", "|"):
        s = s.replace(ch, "\\" + ch)
    return s


def render(build, plan, findings, rules, ran=True, version="0.1.0"):
    plan = plan or {}
    name = plan.get("name") or build.get("appName") or "app"
    display = plan.get("displayName") or name
    contribs = plan.get("contributions", [])
    used = [c["ingredient"] for c in contribs if c.get("label") != "not built"]
    status = build.get("status")
    lines = [f"# The Omen: {_md_plain(display)} build report", ""]
    lines += [f"- **App:** `{name}` version {version}", f"- **Result:** {status}",
              f"- **Build:** `{build['id']}`, fix rounds used: {build.get('fixRound', 0)} of 3", ""]
    if build.get("failure"):
        lines += [f"> Stopped: {_md_plain(build['failure'])}", ""]

    results = rule_results(rules, findings, used, ran)
    # Install and publish only make sense for an app that passed its checks.
    shippable = status in ("passed", "installed")

    if shippable:
        src = build.get("sourcePath") or f"~/.kiro/crew/apps/conjure/data/apps/{name}"
        lines += ["## Install", "",
                  "Crew lets only you, the owner, install apps. In the dashboard: **Apps → Discover → Sources** (gear) → "
                  f"**Install from a local directory** → `{src}`, then enable it in **Apps → Library** and accept the trust dialog.",
                  "", "Or, in a terminal on the Crew host:", "", "```bash",
                  f"kirocrew app install {src}", f"kirocrew app enable {name}", f"kirocrew app dev {name}   # optional: live reload", "```", ""]

        entry = {"name": name, "gitUrl": f"https://github.com/<you>/{name}", "branch": "main"}
        lines += ["## Publish to the App Store", "",
                  "Push the app to its own git repo, then add this entry to `src/kiro_crew/apps/app-registry.json` in the Crew repo and open a pull request:",
                  "", "```json", json.dumps([entry], indent=2), "```", "",
                  "Checklist before you publish. Ticked items were proved by the Pact:", ""]
        lines += checklist(results, ran)
        lines.append("")

    if contribs:
        lines += ["## What was built", "", "| Part | Plan label | Check level | What it does |", "|---|---|---|---|"]
        for c in contribs:
            ing = ingredients.BY_ID.get(c["ingredient"], {})
            # ✅ fully checked; ⚠️ only its files are checked (Locked Cupboard part); ➖ not built.
            if c.get("label") == "not built":
                level = "➖ not built"
            elif ing.get("level") == ingredients.UNCHECKED:
                level = "⚠️ not fully checked"
            else:
                level = "✅ fully checked"
            lines.append(f"| {_md_escape(ing.get('label', c['ingredient']))} | {c.get('label')} | {level} | {_md_escape(c.get('summary', ''))} |")
        lines.append("")

    # The sections below appear only when they have something to say.
    not_built = [(c.get("summary") or c["ingredient"], c.get("reason") or "", c.get("docRef")) for c in contribs if c.get("label") == "not built"]
    not_built += [(n["feature"], n["reason"], n.get("docRef")) for n in plan.get("notBuilt", [])]
    if not_built:
        lines += ["## Not built", ""]
        lines += [f"- **{_md_escape(f)}**: {_md_escape(r)}" + (f" (see `{d}`)" if d else "") for f, r, d in not_built]
        lines.append("")

    unchecked = [c for c in contribs if ingredients.BY_ID.get(c["ingredient"], {}).get("level") == ingredients.UNCHECKED and c.get("label") != "not built"]
    if unchecked:
        lines += ["## Unchecked parts: test these yourself", "",
                  "These parts run outside Crew, so Conjure only checked their files. They are **not** counted as passed.", ""]
        for c in unchecked:
            ing = ingredients.BY_ID[c["ingredient"]]
            lines.append(f"- **{ing['label']}** (unchecked): {MANUAL_TESTS.get(c['ingredient'], 'Test it by hand.')}")
        lines.append("")

    diffs = [f"{c.get('summary') or c['ingredient']}: planned as **{c.get('label')}**" for c in contribs if c.get("label") != "build"]
    diffs += [f"{ingredients.BY_ID.get(k, {}).get('label', k)} was added: {v}" for k, v in (build.get("autoAdded") or {}).items()]
    if diffs:
        lines += ["## Differences from your request", ""]
        lines += [f"- {_md_escape(d)}" for d in diffs]
        lines.append("")

    actions = [f"Supply **{c['name']}** in {c['where']}." for c in plan.get("credentials", [])]
    actions += [f"{f['rule']} ({f['path']}): {f['message']}" for f in findings if f["severity"] == "warning"]
    adv = [p for p in plan.get("permissions", []) if p.get("advisory")]
    actions += [f"`permissions.{p['field']}` is advisory: Crew does not enforce it yet." for p in adv]
    if actions:
        lines += ["## What you need to do", ""]
        lines += [f"- {_md_escape(a)}" for a in actions]
        lines.append("")

    applicable = [x for x in results if x[1] != "not applicable"]
    # Failures first, then warnings, then the rest, so the rows that need you are on top.
    order = {"fail": 0, "warning": 1, "not run": 2, "reviewed by the Conjurer": 3, "pass": 4}
    applicable.sort(key=lambda x: order.get(x[1], 5))
    if applicable:
        lines += ["## Checks against the Pact", "", "| Rule | Result | Rule text | Source |", "|---|---|---|---|"]
        for r, result, fs in applicable:
            lines.append(f"| {r['id']} | {ICONS.get(result, '')} {result} | {_md_escape(r['statement'])} | `{r['source']}` |")
            for f in fs:
                lines.append(f"|  | ↳ {f['severity']} | {_md_escape(f['path'])}: {_md_escape(f['message'])} | |")
        skipped = len(results) - len(applicable)
        if skipped:
            lines += ["", f"{skipped} more rules do not apply to this app's parts."]
        lines.append("")
    return "\n".join(lines)


def text_for(pipe, rec):
    """Render the report for a build record from its current files (also used to show old builds in the new layout)."""
    bdir = pipe.build_dir(rec["id"])
    f = latest_findings(bdir, rec.get("fixRound", 0))
    src = Path(rec["sourcePath"]) if rec.get("sourcePath") else None
    manifest = read_json(src / "app.json", {}) if src and (src / "app.json").exists() else {}
    version = manifest.get("version") or rec.get("version") or "0.1.0"
    return render(rec, rec.get("plan"), (f or {}).get("findings", []), load_rules(), f is not None, version), manifest


def wire(pipe):
    async def report(build_id):
        rec = pipe.store.get(build_id)
        bdir = pipe.build_dir(build_id)
        src = Path(rec["sourcePath"]) if rec.get("sourcePath") else None
        text, manifest = text_for(pipe, rec)
        target = src if src and src.exists() else bdir
        (target / "CONJURE_REPORT.md").write_text(text)
        note = "Report written"
        if rec.get("status") == "passed" and src and src.exists():
            ok, out = gitops.commit_all(src, f"conjure: {rec['appName']} {manifest.get('version', '0.1.0')}")
            note += "; committed" if ok else f"; git commit failed: {out[-200:]}"
            rec = pipe.store.get(build_id)
            rec["version"] = manifest.get("version", "0.1.0")
        if isinstance(manifest.get("displayName"), str) and manifest["displayName"].strip():
            rec["displayName"] = manifest["displayName"].strip()[:80]  # what the past builds list shows
        pipe.store.note(rec, note, reportPath=str(target / "CONJURE_REPORT.md"))

    pipe.on_report = report
    pipe.on_cancel = report
    return pipe
