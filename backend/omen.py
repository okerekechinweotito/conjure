"""The report stage: render CONJURE_REPORT.md (design section 6, requirement 10).

The report heading uses the themed name; everything else is plain.
Rules checked by the Conjurer (checker "review") are never shown as passed.
"""

import json
from pathlib import Path

from . import gitops, ingredients
from .store import read_json

ROOT = Path(__file__).resolve().parents[1]

CHECKLIST = [
    "`app.json` passes validation",
    "`name` is kebab-case, globally unique, descriptive",
    "`version` follows semver",
    "`displayName` and `description` are clear and concise",
    "`author` is set",
    "`tags` help with discovery",
    "`permissions` are minimal",
    "UI bundle is built and committed (`ui/dist/`)",
    "Agent JSON files are valid",
    "Skill `SKILL.md` files have proper front matter",
    "`README.md` explains what the app does and how to use it",
    "`setup.onInstall`, if any, is tested on a clean machine",
]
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


def _md_escape(s):
    return str(s).replace("|", "\\|").replace("\n", " ")


def render(build, plan, findings, rules, ran=True, version="0.1.0"):
    plan = plan or {}
    name = plan.get("name") or build.get("appName") or "app"
    display = plan.get("displayName") or name
    contribs = plan.get("contributions", [])
    used = [c["ingredient"] for c in contribs if c.get("label") != "not built"]
    status = build.get("status")
    lines = [f"# The Omen: {display} build report", ""]
    lines += [f"- **App:** `{name}` version {version}", f"- **Result:** {status}",
              f"- **Build:** `{build['id']}`, fix rounds used: {build.get('fixRound', 0)} of 3", ""]
    if build.get("failure"):
        lines += [f"> Stopped: {build['failure']}", ""]

    lines += ["## What was built", "", "| Part | Plan label | Check level | What it does |", "|---|---|---|---|"]
    for c in contribs:
        ing = ingredients.BY_ID.get(c["ingredient"], {})
        level = "not fully checked" if ing.get("level") == ingredients.UNCHECKED else "fully checked"
        lines.append(f"| {_md_escape(ing.get('label', c['ingredient']))} | {c.get('label')} | {level} | {_md_escape(c.get('summary', ''))} |")
    lines.append("")

    not_built = [(c.get("summary") or c["ingredient"], c.get("reason") or "", c.get("docRef")) for c in contribs if c.get("label") == "not built"]
    not_built += [(n["feature"], n["reason"], n.get("docRef")) for n in plan.get("notBuilt", [])]
    lines += ["## Not built", ""]
    lines += [f"- **{_md_escape(f)}**: {_md_escape(r)}" + (f" (see `{d}`)" if d else "") for f, r, d in not_built] or ["Nothing was left out."]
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
    lines += ["## Differences from your request", ""]
    lines += [f"- {_md_escape(d)}" for d in diffs] or ["None: everything you asked for was built as asked."]
    lines.append("")

    actions = [f"Supply **{c['name']}** in {c['where']}." for c in plan.get("credentials", [])]
    actions += [f"{f['rule']} ({f['path']}): {f['message']}" for f in findings if f["severity"] == "warning"]
    adv = [p for p in plan.get("permissions", []) if p.get("advisory")]
    actions += [f"`permissions.{p['field']}` is advisory: Crew does not enforce it yet." for p in adv]
    lines += ["## What you need to do", ""]
    lines += [f"- {_md_escape(a)}" for a in actions] or ["Nothing."]
    lines.append("")

    lines += ["## Checks against the Pact", "", "| Rule | Result | Rule text | Source |", "|---|---|---|---|"]
    for r, result, fs in rule_results(rules, findings, used, ran):
        lines.append(f"| {r['id']} | {result} | {_md_escape(r['statement'])} | `{r['source']}` |")
        for f in fs:
            lines.append(f"|  | ↳ {f['severity']} | {_md_escape(f['path'])}: {_md_escape(f['message'])} | |")
    lines.append("")

    src = build.get("sourcePath") or f"~/.kiro/crew/apps/conjure/data/apps/{name}"
    lines += ["## Install", "",
              "Crew lets only you, the owner, install apps. In the dashboard: **Apps → Discover → Sources** (gear) → "
              f"**Install from a local directory** → `{src}`, then enable it in **Apps → Library** and accept the trust dialog.",
              "", "Or, in a terminal on the Crew host:", "", "```bash",
              f"kirocrew app install {src}", f"kirocrew app enable {name}", f"kirocrew app dev {name}   # optional: live reload", "```", ""]

    entry = {"name": name, "gitUrl": f"https://github.com/<you>/{name}", "branch": "main"}
    lines += ["## Publish to the App Store", "",
              "Push the app to its own git repo, then add this entry to `src/kiro_crew/apps/app-registry.json` in the Crew repo and open a pull request:",
              "", "```json", json.dumps([entry], indent=2), "```", "", "Checklist (from `docs/crew/apps/publishing.md`):", ""]
    lines += [f"- [ ] {c}" for c in CHECKLIST]
    lines.append("")
    return "\n".join(lines)


def wire(pipe):
    async def report(build_id):
        rec = pipe.store.get(build_id)
        bdir = pipe.build_dir(build_id)
        rnd = rec.get("fixRound", 0)
        f = read_json(bdir / f"findings-{rnd}.json")
        ran = f is not None
        src = Path(rec["sourcePath"]) if rec.get("sourcePath") else None
        manifest = read_json(src / "app.json", {}) if src else {}
        text = render(rec, rec.get("plan"), (f or {}).get("findings", []), load_rules(), ran, manifest.get("version", "0.1.0"))
        target = src if src and src.exists() else bdir
        (target / "CONJURE_REPORT.md").write_text(text)
        note = "Report written"
        if rec.get("status") == "passed" and src and src.exists():
            ok, out = gitops.commit_all(src, f"conjure: {rec['appName']} {manifest.get('version', '0.1.0')}")
            note += "; committed" if ok else f"; git commit failed: {out[-200:]}"
            rec = pipe.store.get(build_id)
            rec["version"] = manifest.get("version", "0.1.0")
        pipe.store.note(rec, note, stage="report", reportPath=str(target / "CONJURE_REPORT.md"))

    pipe.on_report = report
    pipe.on_cancel = report
    return pipe
