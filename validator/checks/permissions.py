"""PERM-*: permissions block and the gateway paths the code calls."""

import re

from ..pact import check
from .backend import backend_sources

LITERAL = re.compile(r"""["'`]([^"'`\s]*?/api/[A-Za-z0-9_\-/{}.:*]*)""")
ROUTE_DEF = re.compile(r"add_(get|post|put|patch|delete|route)|router\.|app\.(get|post|put|patch|delete)\(|@routes\.")
UI_SUFFIXES = {".ts", ".tsx", ".js", ".jsx", ".mjs"}
BOOL_FIELDS = ("storage", "cron", "network", "jobs")
LIST_FIELDS = ("api", "events", "mcpTools")


def _covers(prefix, path):
    p = prefix.rstrip("*").rstrip("/")
    return path == p or path.startswith(p + "/") or path.startswith(p + "?")


def _normalise(lit):
    """Return the gateway path in a literal, or None for the app's own backend or external URLs."""
    idx = lit.find("/api/")
    head = lit[:idx]
    if head.startswith("/apps/") or "/apps/" in head:
        return None  # the app's own backend through the proxy
    if head and not (head.endswith("}") or head.startswith("http://127.0.0.1") or head.startswith("http://localhost")):
        return None  # some other host
    path = lit[idx:].split("?")[0]
    path = re.sub(r"\$?\{[^}]*\}.*$", "", path).rstrip("/")
    return path or None


def used_paths(ctx):
    found = {}
    ui = [f for f in ctx.text_files(UI_SUFFIXES, under=f"{ctx.ui_base()}/src" if ctx.ui_base() else "src")]
    for f in ui:
        for m in LITERAL.finditer(ctx.read(f) or ""):
            p = _normalise(m.group(1))
            if p:
                found.setdefault(p, f)
    for f in backend_sources(ctx):
        for line in (ctx.read(f) or "").splitlines():
            if ROUTE_DEF.search(line):
                continue
            for m in LITERAL.finditer(line):
                lit = m.group(1)
                if not lit.startswith("/api/"):  # backend calls go to an origin, never a bare path
                    p = _normalise(lit)
                    if p:
                        found.setdefault(p, f)
    return found


def _declared(ctx):
    api = (ctx.get("permissions") or {}).get("api") or []
    return [a for a in api if isinstance(a, str)]


@check("PERM-001")
def covered(ctx):
    declared = _declared(ctx)
    for path, f in sorted(used_paths(ctx).items()):
        if not any(_covers(d, path) for d in declared):
            yield "PERM-001", f, f"code calls {path} but permissions.api does not cover it"


@check("PERM-002")
def unused(ctx):
    used = used_paths(ctx)
    for d in _declared(ctx):
        if not any(_covers(d, p) for p in used):
            yield "PERM-002", "app.json", f"permissions.api declares {d} but no code calls it"


@check("PERM-003")
def shape(ctx):
    perms = ctx.get("permissions")
    if perms is None:
        return
    if not isinstance(perms, dict):
        yield "PERM-003", "app.json", "permissions must be an object"
        return
    mem = perms.get("memory", "")
    if mem not in ("", "app-scoped", "shared"):
        yield "PERM-003", "app.json", f"permissions.memory '{mem}' must be '', app-scoped or shared"
    for k in BOOL_FIELDS:
        if k in perms and not isinstance(perms[k], bool):
            yield "PERM-003", "app.json", f"permissions.{k} must be true or false"
    for k in LIST_FIELDS:
        if k in perms and not (isinstance(perms[k], list) and all(isinstance(x, str) for x in perms[k])):
            yield "PERM-003", "app.json", f"permissions.{k} must be a list of strings"
