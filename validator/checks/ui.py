"""UI-*: dashboard pages."""

from ..pact import check


@check("UI-001", "UI-002")
def pages(ctx):
    ui = ctx.get("ui") or {}
    for i, page in enumerate(ui.get("pages") or []):
        if not isinstance(page, dict):
            yield "UI-001", "app.json", f"ui.pages[{i}] must be an object"
            continue
        for k in ("route", "label"):
            if not isinstance(page.get(k), str) or not page[k].strip():
                yield "UI-001", "app.json", f"ui.pages[{i}] is missing {k}"
        if not page.get("entryPoint") and not ui.get("entry"):
            yield "UI-002", "app.json", f"ui.pages[{i}] has no bundle: set ui.entry or its entryPoint"
