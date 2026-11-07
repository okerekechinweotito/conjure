"""PKG-001, PKG-002: UI build externals and committed bundles."""

import re

from ..pact import check
from .paths import declared_paths

HOST_MODULES = ("react", "react-dom", "react/jsx-runtime", "lucide-react")
SDK = re.compile(r"@kirocrew\\?/app-sdk")
CONFIGS = ("vite.config.ts", "vite.config.js", "vite.config.mjs")


@check("PKG-001")
def externals(ctx):
    if not ctx.has_ui_modules():
        return
    base = ctx.ui_base()
    cfg = next((f"{base}/{c}" if base else c for c in CONFIGS if ctx.exists(f"{base}/{c}" if base else c)), None)
    if cfg is None:
        yield "PKG-001", base or ".", "no vite.config found to mark host modules external"
        return
    text = ctx.read(cfg) or ""
    if "external" not in text:
        yield "PKG-001", cfg, "build has no external list"
        return
    for mod in HOST_MODULES:
        if not re.search(r"""['"]%s['"]""" % re.escape(mod), text):
            yield "PKG-001", cfg, f"'{mod}' is not marked external"
    if not SDK.search(text):
        yield "PKG-001", cfg, "'@kirocrew/app-sdk' is not marked external"


@check("PKG-002")
def bundles(ctx):
    for label, rel, base in declared_paths(ctx):
        if not (label.startswith("ui") or label.startswith("contributes")):
            continue
        full = f"{base}/{rel}" if base else rel
        if ctx.inside(full) and not ctx.exists(full):
            yield "PKG-002", full, f"{label} bundle is missing; build the UI and commit it"
