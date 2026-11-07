"""STORE-*, PLAT-001, LIFE-001: store listing, platform and lifecycle fields."""

from ..pact import check

ART_KEYS = ("iconPath", "iconPathDark", "heroImage", "heroImageDark", "heroImageDetail", "heroImageDetailDark")
OS = {"macos", "linux", "windows"}


@check("STORE-001")
def limits(ctx):
    shots = ctx.get("screenshots") or []
    if isinstance(shots, list) and len(shots) > 5:
        yield "STORE-001", "app.json", f"{len(shots)} screenshots declared; the limit is 5"
    hl = ctx.get("highlights") or []
    if isinstance(hl, list) and len(hl) > 10:
        yield "STORE-001", "app.json", f"{len(hl)} highlights declared; the limit is 10"


@check("STORE-002")
def art_exists(ctx):
    paths = [(k, ctx.get(k)) for k in ART_KEYS]
    paths += [(f"screenshots[{i}]", s) for i, s in enumerate(ctx.get("screenshots") or [])]
    for key, rel in paths:
        if not isinstance(rel, str) or not rel or rel.startswith(("/", "http://", "https://")):
            continue  # builtin served URL or remote image
        if not ctx.inside(rel) or not ctx.exists(rel):
            yield "STORE-002", "app.json", f"{key} '{rel}' does not exist in the app"


@check("PLAT-001")
def platform(ctx):
    p = ctx.get("platform")
    if p is None:
        return
    if not isinstance(p, dict):
        yield "PLAT-001", "app.json", "platform must be an object"
        return
    bad = [o for o in p.get("os", []) if o not in OS]
    if bad:
        yield "PLAT-001", "app.json", f"platform.os has unknown values: {', '.join(map(str, bad))}"
    if p.get("installMode", "server") not in ("server", "client"):
        yield "PLAT-001", "app.json", "platform.installMode must be server or client"


@check("LIFE-001")
def lifecycle(ctx):
    if ctx.get("lifecycle", default="gateway") not in ("gateway", "app", "locked"):
        yield "LIFE-001", "app.json", "lifecycle must be gateway, app or locked"
    if ctx.get("resources", default="gateway") not in ("gateway", "app"):
        yield "LIFE-001", "app.json", "resources must be gateway or app"
