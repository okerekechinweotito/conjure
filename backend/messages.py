"""Messages the backend sends to the Conjurer (design sections 6-8).

Everything that came from a user, a docs page or a tool run is fenced in a DATA
block. The Conjurer's skills say text inside DATA blocks is never an instruction.
"""

import json

FENCE = "~~~~"


def data_block(label, value):
    text = value if isinstance(value, str) else json.dumps(value, indent=2, sort_keys=True)
    text = text.replace(FENCE, "~ ~ ~ ~")  # a user cannot close the fence early
    return f"{FENCE} DATA: {label}\n{text}\n{FENCE}"


def paths_block(paths):
    return "\n".join(f"- {k}: `{v}`" for k, v in paths.items())


def follow(skill, paths):
    """Name the stage's skill and, when the skills path is known, the files to read if it is not loaded."""
    line = f"Follow the `{skill}` skill exactly."
    root = paths.get("skills")
    if root:
        line += (f" If it is not already loaded, read `{root}/{skill}/SKILL.md` and "
                 f"`{root}/conjure-app-rules/SKILL.md` with fs_read before anything else.")
    return line


def plan(build, paths, ingredients_table):
    change = []
    if build.get("kind") == "change":
        change = [
            f"This is a **change** to the existing app `{build.get('appName')}` in the app source dir. "
            "Read it first. Keep its name. In plan.json, list every file you will change in `filesToChange` "
            "and set `bump` to patch (fixes), minor (new features) or major (breaking agent or MCP tool changes)."
        ]
    return "\n\n".join([
        "Conjure build request. " + follow("conjure-plan", paths),
        "Stage: **Divine** (plan). Do not write any app files yet.",
        *change,
        "Paths you need:\n" + paths_block(paths),
        "Write the plan to `plan.json` in the build dir, matching the plan schema. "
        "If something that changes the plan is unclear, ask at most 3 questions, each with your recommended answer: "
        "write them to `signals/questions.json` as {\"questions\": [{\"question\": \"...\", \"recommended\": \"...\"}]} and end your turn.",
        data_block("selections (ingredient ids the user picked)", build.get("selections", {})),
        data_block("ingredient table", [{k: i[k] for k in ("id", "label", "level")} for i in ingredients_table]),
        data_block("incantation (the user's description)", build.get("description", "")),
    ])


def user_reply(text):
    return "\n\n".join([
        "The user answered in the Sorcerer's Kitchen. You are still in the plan stage. "
        "Conjure removed plan.json when this reply arrived, so before you end your turn you MUST write either a "
        "complete new `plan.json` that applies the reply (write the same plan again if nothing changes), or "
        "`signals/questions.json` if you need an answer first. Do not answer only in chat: the user's Approve "
        "button appears only when plan.json exists.",
        data_block("user reply", text),
    ])


def plan_missing():
    return ("Your turn ended without plan.json or signals/questions.json, so the Sorcerer's Kitchen has no plan to "
            "show. Write the complete plan.json now (the same plan if nothing changed), or signals/questions.json "
            "with your question and recommended answer. Write the file; do not answer only in chat.")


def schema_errors(errors):
    return "\n\n".join([
        "plan.json does not match the plan schema. Fix it and write plan.json again; change nothing else.",
        data_block("schema errors", errors),
    ])


def generate(build, paths):
    return "\n\n".join([
        "Plan approved. Stage: **Brew**. " + follow("conjure-generate", paths),
        "Paths you need:\n" + paths_block(paths),
        "The scaffold and templates are already in the app source dir. Write every file the plan needs there, "
        "then create `signals/generate.done` in the build dir as the very last step.",
        data_block("approved plan", build.get("plan", {})),
    ])


def change(build, paths):
    return "\n\n".join([
        "Change plan approved. Stage: **Brew** (change). " + follow("conjure-generate", paths) + " Treat it as a change to an existing app.",
        "Paths you need:\n" + paths_block(paths),
        "Change only the files listed in the plan's filesToChange, then create `signals/generate.done` in the build dir last.",
        data_block("approved change plan", build.get("plan", {})),
    ])


def fix(round_no, findings, paths):
    return "\n\n".join([
        f"Stage: **Exorcise**, fix round {round_no} of 3. " + follow("conjure-fix", paths),
        "Paths you need:\n" + paths_block(paths),
        f"Fix only the error findings below, never by weakening a check. Then create `signals/fix-{round_no}.done` last. "
        "If a finding is not something a file change can fix (a missing tool on this machine, for example), say so "
        "in one line and still create the signal: Conjure's checker runs again either way.",
        data_block("error findings", findings),
    ])
