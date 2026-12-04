"""PERM-*: permissions block and the gateway paths the code calls."""

import re

from ..pact import check
from .backend import backend_sources

LITERAL = re.compile(r"""["'`]([^"'`\s]*?/api/[A-Za-z0-9_\-/{}$.:*]*)""")
# Lines that define or match the app's own routes rather than call the gateway.
ROUTE_DEF = re.compile(
    r"add_(get|post|put|patch|delete|route)|router\.|app\.(get|post|put|patch|delete)\(|@routes?[.(]"
    r"|path\s*(==|!=|in\b)|\.startswith\(|ROUTES\[")
# The head before /api/ must be a single origin placeholder such as {self.origin} or ${base}.
ORIGIN_HEAD = re.compile(r"^\$?\{[^}]+\}\Z")
UI_SUFFIXES = {".ts", ".tsx", ".js", ".jsx", ".mjs"}
BOOL_FIELDS = ("storage", "cron", "network", "jobs")
LIST_FIELDS = ("api", "events", "mcpTools")


def _covers(prefix, path):
    """True when a declared prefix covers a used path; '*' segments in the path match any one segment."""
    pre = [s for s in prefix.rstrip("*").rstrip("/").split("/")]
    used = path.split("/")
    if len(used) < len(pre):
        return False
    return all(u == "*" or u == p for p, u in zip(pre, used))


def _placeholders(path):
    return re.sub(r"\$?\{[^}]*\}", "*", path.split("?")[0]).rstrip("/")


def _normalise(lit, app_name=""):
    """Return the gateway path in a literal, or None for other hosts.

    The app's own backend (``/apps/<name>/api/...``) is returned whole: the SDK's useAppApi checks
    those paths against permissions.api too. Placeholders such as {name} or ${id} become '*'.
    """
    idx = lit.find("/api/")
    head = lit[:idx]
    if "/apps/" in head:
        own = f"/apps/{app_name}" if app_name else None
        if own and head.endswith(own) and (head == own or ORIGIN_HEAD.match(head[: -len(own)])):
            return _placeholders(lit[len(head) - len(own):]) or None
        return None  # another app's backend: not this app's to call
    if head and not ORIGIN_HEAD.match(head):
        return None  # another host, such as the app under test on 127.0.0.1:<port>
    return _placeholders(lit[idx:]) or None


def _own(path, app_name):
    return bool(app_name) and path.startswith(f"/apps/{app_name}/api")


def used_paths(ctx, sdk_only=False):
    """Paths the code calls. With sdk_only, the app's own backend paths count only in files that use
    useAppApi: a plain fetch to the app's own backend needs no permissions.api entry."""
    found = {}
    name = ctx.get("name") if isinstance(ctx.get("name"), str) else ""
    ui = [f for f in ctx.text_files(UI_SUFFIXES, under=f"{ctx.ui_base()}/src" if ctx.ui_base() else "src")]
    for f in ui:
        text = ctx.read(f) or ""
        via_sdk = "useAppApi" in text
        for m in LITERAL.finditer(text):
            p = _normalise(m.group(1), name)
            if p and not (sdk_only and _own(p, name) and not via_sdk):
                found.setdefault(p, f)
    for f in backend_sources(ctx):
        for line in (ctx.read(f) or "").splitlines():
            if ROUTE_DEF.search(line) or line.lstrip().startswith(("#", "//", "*")):
                continue
            for m in LITERAL.finditer(line):
                p = _normalise(m.group(1))
                if p:
                    found.setdefault(p, f)
    return found


def _declared(ctx):
    api = (ctx.get("permissions") or {}).get("api") or []
    return [a for a in api if isinstance(a, str)]


def _seg_eq(want, got):
    return got == "*" or want == got


def sdk_covers(entry, path):
    """The page SDK's own match (useAppApi): '=x' exact; 'x/*' is x or below; 'x*' any prefix;
    otherwise x or below x/. A trailing slash is NOT stripped, so '/apps/a/api/' covers nothing."""
    n = entry.strip()
    if not n:
        return False
    used = path.split("/")
    if n.startswith("="):
        return n[1:] != "" and len(used) == len(n[1:].split("/")) and all(map(_seg_eq, n[1:].split("/"), used))
    if n.endswith("/*"):
        base = n[:-2].split("/")
    elif n.endswith("*"):
        base = n[:-1].split("/")
        if len(used) < len(base):
            return False
        return all(map(_seg_eq, base[:-1], used)) and (used[len(base) - 1] == "*" or used[len(base) - 1].startswith(base[-1]))
    else:
        base = n.split("/")
    return len(used) >= len(base) and all(_seg_eq(b, u) or b == "*" for b, u in zip(base, used))


@check("PERM-001")
def covered(ctx):
    declared = _declared(ctx)
    ui_base = ctx.ui_base() or ""
    for path, f in sorted(used_paths(ctx, sdk_only=True).items()):
        in_ui = bool(ui_base) and f.startswith(f"{ui_base}/") or f.startswith("src/")
        match = sdk_covers if in_ui else _covers
        if not any(match(d, path) for d in declared):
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
