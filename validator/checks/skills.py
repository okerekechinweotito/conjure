"""SKILL-001, AGENT-001, AGENT-002, AGENT-003: skills and agent definitions."""

import json
import re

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


API_IN_PROMPT = re.compile(r"(?<![\w/])/api/[A-Za-z0-9_\-/{}]+")
HTTP_BUILTINS = {"web_fetch", "fetch", "http_request", "execute_bash", "shell", "*"}


@check("AGENT-003")
def agent_can_call_its_apis(ctx):
    """An agent told to call /api/... paths needs a tool that can make HTTP requests."""
    servers = ctx.get("mcpServers")
    own_servers = {f"@{name}" for name in servers} if isinstance(servers, dict) else set()
    for rel in ctx.get("agents") or []:
        if not isinstance(rel, str) or not ctx.inside(rel) or not ctx.exists(rel):
            continue
        try:
            data = json.loads(ctx.read(rel) or "")
        except (ValueError, RecursionError):
            continue  # AGENT-001 reports it
        if not isinstance(data, dict):
            continue
        paths = sorted(set(API_IN_PROMPT.findall(str(data.get("prompt") or ""))))
        if not paths:
            continue
        raw = data.get("tools") or []
        tools = {raw} if isinstance(raw, str) else {t for t in raw if isinstance(t, str)} if isinstance(raw, list) else set()
        # "@srv" and "@srv/tool" both name the app's own server
        if {t.split("/", 1)[0] for t in tools} & (HTTP_BUILTINS | own_servers):
            continue
        yield ("AGENT-003", rel,
               f"prompt tells the agent to call {', '.join(paths[:3])} but none of its tools can make HTTP requests; "
               "use Crew's tools (@kirocrew-core list_sessions, @kirocrew-cron cron_list) or give it an MCP server")


@check("AGENT-001", "AGENT-002")
def agents(ctx):
    for rel in ctx.get("agents") or []:
        if not isinstance(rel, str) or not ctx.inside(rel) or not ctx.exists(rel):
            continue
        try:
            data = json.loads(ctx.read(rel) or "")
        except (ValueError, RecursionError) as exc:
            yield "AGENT-001", rel, f"agent file is not valid JSON: {str(exc)[:200]}"
            continue
        if not isinstance(data, dict) or not isinstance(data.get("name"), str) or not data["name"].strip():
            yield "AGENT-001", rel, "agent has no name"
            continue
        if not data.get("description"):
            yield "AGENT-002", rel, "agent has no description"
