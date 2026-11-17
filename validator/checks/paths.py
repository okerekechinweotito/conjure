"""PATH-001, PATH-002, PKG-003: declared resource paths."""

import re

from ..context import EXCLUDED_DIRS
from ..pact import check

MODULE = re.compile(r"^[A-Za-z_]\w*(\.[A-Za-z_]\w*)+\Z")


def declared_paths(ctx):
    """Yield (label, rel_path, base) for every path-valued resource in the manifest.

    ``base`` is the directory the path is relative to ("" for the app root).
    """
    m = ctx.manifest or {}
    for key in ("agents", "skills", "sops"):
        for p in m.get(key) or []:
            yield key, p, ""
    ui = m.get("ui") or {}
    ub = ctx.ui_base()
    if ui.get("entry"):
        yield "ui.entry", ui["entry"], ub
    for i, page in enumerate(ui.get("pages") or []):
        if isinstance(page, dict) and page.get("entryPoint"):
            yield f"ui.pages[{i}].entryPoint", page["entryPoint"], ub
    c = m.get("contributes") or {}
    for i, t in enumerate(c.get("panelTabs") or []):
        if isinstance(t, dict) and t.get("entry"):
            yield f"contributes.panelTabs[{i}].entry", t["entry"], ub
    for i, s in enumerate(c.get("sessionControls") or []):
        if isinstance(s, dict) and s.get("entryPoint"):
            yield f"contributes.sessionControls[{i}].entryPoint", s["entryPoint"], ub
    be = m.get("backend")
    if isinstance(be, dict) and isinstance(be.get("entryPoint"), str) and be.get("entryPoint"):
        ep = be["entryPoint"]
        if MODULE.match(ep) and not ctx.exists(ep) and not ep.endswith((".py", ".js", ".mjs", ".cjs")):  # a dotted module
            yield "backend.entryPoint", ep.replace(".", "/") + ".py", ""
        else:
            yield "backend.entryPoint", ep, ""


def _join(base, rel):
    return f"{base}/{rel}" if base else rel


@check("PATH-001")
def contained(ctx):
    for label, rel, base in declared_paths(ctx):
        if not isinstance(rel, str) or not ctx.inside(rel) or ".." in rel.split("/") or not ctx.inside(_join(base, rel)):
            yield "PATH-001", "app.json", f"{label} '{rel}' must be a relative path inside the app"


@check("PATH-002")
def exists(ctx):
    for label, rel, base in declared_paths(ctx):
        if not isinstance(rel, str) or not ctx.inside(_join(base, rel)):
            continue  # PATH-001 reports it
        if label.startswith("ui") or label.startswith("contributes"):
            continue  # bundles are PKG-002
        full = _join(base, rel)
        if not ctx.exists(full) and not (label == "backend.entryPoint" and ctx.exists(full[:-3] + "/__init__.py")):
            yield "PATH-002", "app.json", f"{label} '{rel}' does not exist"


@check("PKG-003")
def not_excluded(ctx):
    for label, rel, base in declared_paths(ctx):
        if isinstance(rel, str) and set(_join(base, rel).split("/")) & EXCLUDED_DIRS:
            yield "PKG-003", "app.json", f"{label} '{rel}' lives under a directory Crew drops at install"
