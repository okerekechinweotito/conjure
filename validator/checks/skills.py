"""SKILL-001, AGENT-001, AGENT-002: skills and agent definitions."""

import json

from ..pact import check


def front_matter(text):
    """Parse the leading ``---`` block as flat ``key: value`` pairs (YAML subset)."""
    if not text or not text.startswith("---"):
        return None
    parts = text.split("\n")
    out = {}
    for line in parts[1:]:
        if line.strip() == "---":
            return out
        if ":" in line and not line.startswith((" ", "\t", "-")):
            k, _, v = line.partition(":")
            out[k.strip()] = v.strip().strip("'\"")
    return None


@check("SKILL-001")
def skills(ctx):
    for rel in ctx.get("skills") or []:
        if not isinstance(rel, str) or not ctx.inside(rel):
            continue
        md = f"{rel.rstrip('/')}/SKILL.md"
        if not ctx.exists(md):
            yield "SKILL-001", md, "SKILL.md is missing"
            continue
        fm = front_matter(ctx.read(md))
        if fm is None:
            yield "SKILL-001", md, "SKILL.md has no front matter block"
            continue
        for k in ("name", "description"):
            if not fm.get(k):
                yield "SKILL-001", md, f"front matter is missing {k}"


@check("AGENT-001", "AGENT-002")
def agents(ctx):
    for rel in ctx.get("agents") or []:
        if not isinstance(rel, str) or not ctx.inside(rel) or not ctx.exists(rel):
            continue
        try:
            data = json.loads(ctx.read(rel) or "")
        except ValueError as exc:
            yield "AGENT-001", rel, f"agent file is not valid JSON: {exc}"
            continue
        if not isinstance(data, dict) or not isinstance(data.get("name"), str) or not data["name"].strip():
            yield "AGENT-001", rel, "agent has no name"
            continue
        if not data.get("description"):
            yield "AGENT-002", rel, "agent has no description"
