"""CMD-*, PANEL-*, SESS-*, FILE-*: contributions to host surfaces."""

from ..pact import check

SURFACES = {"file-overflow", "tree-context", "folder-row"}


def _items(ctx, key):
    items = (ctx.get("contributes") or {}).get(key) or []
    return items if isinstance(items, list) else []


def _missing(item, keys):
    return [k for k in keys if not isinstance(item.get(k), str) or not item[k].strip()]


@check("CMD-001", "CMD-002", "CMD-003")
def commands(ctx):
    for i, c in enumerate(_items(ctx, "commands")):
        if not isinstance(c, dict):
            yield "CMD-001", "app.json", f"contributes.commands[{i}] must be an object"
            continue
        for k in _missing(c, ("id", "title", "prompt")):
            yield "CMD-001", "app.json", f"contributes.commands[{i}] is missing {k}"
        arg = c.get("argument")
        if c.get("autoSend") and not isinstance(arg, dict):
            yield "CMD-002", "app.json", f"contributes.commands[{i}] sets autoSend without an argument"
        if isinstance(arg, dict):
            if arg.get("kind") not in ("text", "url"):
                yield "CMD-003", "app.json", f"contributes.commands[{i}].argument.kind must be text or url"
            if "hosts" in arg and arg.get("kind") != "url":
                yield "CMD-003", "app.json", f"contributes.commands[{i}].argument.hosts is only valid on a url argument"


@check("PANEL-001", "PANEL-002")
def panel_tabs(ctx):
    tabs = _items(ctx, "panelTabs")
    if len(tabs) > 8:
        yield "PANEL-001", "app.json", f"{len(tabs)} panel tabs declared; the limit is 8"
    for i, t in enumerate(tabs):
        for k in _missing(t if isinstance(t, dict) else {}, ("id", "title", "menuLabel", "entry")):
            yield "PANEL-002", "app.json", f"contributes.panelTabs[{i}] is missing {k}"


@check("SESS-001", "SESS-002")
def session_controls(ctx):
    items = _items(ctx, "sessionControls")
    if len(items) > 2:
        yield "SESS-001", "app.json", f"{len(items)} session controls declared; the limit is 2"
    for i, s in enumerate(items):
        for k in _missing(s if isinstance(s, dict) else {}, ("id", "entryPoint")):
            yield "SESS-002", "app.json", f"contributes.sessionControls[{i}] is missing {k}"


@check("FILE-001", "FILE-002", "FILE-003")
def file_menu(ctx):
    items = _items(ctx, "fileMenuItems")
    if len(items) > 10:
        yield "FILE-001", "app.json", f"{len(items)} file-menu items declared; the limit is 10"
    for i, f in enumerate(items):
        f = f if isinstance(f, dict) else {}
        for k in _missing(f, ("id", "label", "endpoint")):
            yield "FILE-002", "app.json", f"contributes.fileMenuItems[{i}] is missing {k}"
        surfaces = f.get("surfaces") or []
        if not any(s in SURFACES for s in surfaces):
            yield "FILE-002", "app.json", f"contributes.fileMenuItems[{i}] needs a surface: one of {', '.join(sorted(SURFACES))}"
    if items and not (ctx.has_backend_process() or (ctx.get("backend") or {}).get("hooks")):
        yield "FILE-003", "app.json", "file-menu items need a backend to serve their endpoints"
