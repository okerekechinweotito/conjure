"""BE-*, HOOK-001: backend process and in-gateway hooks."""

import re
from pathlib import PurePosixPath

from ..pact import check

TYPES = ("python", "asgi", "node", "exec", "")
HOOK_FORMAT = re.compile(r"^[A-Za-z_]\w*(\.[A-Za-z_]\w*)*:[A-Za-z_]\w*\Z")
CODE_SUFFIXES = {".py", ".js", ".mjs", ".cjs", ".ts"}


def backend_sources(ctx):
    """Code files of the standalone backend: the entry point's directory tree."""
    ep = (ctx.get("backend") or {}).get("entryPoint")
    if not isinstance(ep, str) or not ep:
        return []
    if "/" not in ep and not ctx.exists(ep) and not ep.endswith(tuple(CODE_SUFFIXES)):  # a dotted module
        ep = ep.replace(".", "/") + ".py"
    top = str(PurePosixPath(ep).parent)
    under = None if top in ("", ".") else top
    return [f for f in ctx.text_files(CODE_SUFFIXES, under=under) if under or f == ep]


def _texts(ctx):
    return {f: ctx.read(f) or "" for f in backend_sources(ctx)}


@check("BE-001")
def verifies_proxy(ctx):
    if not ctx.has_backend_process():
        return
    texts = _texts(ctx)
    blob = "\n".join(texts.values())
    uses_client = "verify_proxy_request" in blob or "verifyProxyRequest" in blob
    local = re.search(r"x-kirocrew-proxy", blob, re.I) and re.search(r"hmac|createHmac", blob)
    if not (uses_client or local):
        yield "BE-001", ctx.get("backend", "entryPoint"), "backend never verifies the X-KiroCrew-Proxy signature"


@check("BE-002")
def binds_localhost(ctx):
    if not ctx.has_backend_process():
        return
    texts = _texts(ctx)
    for f, t in sorted(texts.items()):
        if "0.0.0.0" in t or re.search(r"""host\s*=\s*(""|'')""", t):
            yield "BE-002", f, "backend binds all interfaces; bind 127.0.0.1"
    if texts and not any(("127.0.0.1" in t or "localhost" in t) for t in texts.values()):
        yield "BE-002", ctx.get("backend", "entryPoint"), "backend does not bind 127.0.0.1 explicitly"


@check("BE-003")
def health_route(ctx):
    if not ctx.has_backend_process():
        return
    path = (ctx.get("backend") or {}).get("healthCheck") or "/health"
    if not any(path in t for t in _texts(ctx).values()):
        yield "BE-003", ctx.get("backend", "entryPoint"), f"health check path '{path}' not found in backend code"


@check("BE-004")
def backend_type(ctx):
    be = ctx.get("backend")
    if not isinstance(be, dict):
        return
    t = be.get("type", "")
    if t not in TYPES:
        yield "BE-004", "app.json", f"backend.type '{t}' must be one of python, asgi, node, exec or empty"
    ep = be.get("entryPoint")
    if isinstance(ep, str) and ep and ctx.inside(ep) and ctx.exists(ep) and t != "exec":
        try:
            head = (ctx.root / ep).read_bytes()[:1024]
        except OSError:
            head = b""
        if b"\0" in head:
            yield "BE-004", "app.json", "backend entry point is a binary; set backend.type to exec"


@check("HOOK-001")
def hook_format(ctx):
    hooks = (ctx.get("backend") or {}).get("hooks") if isinstance(ctx.get("backend"), dict) else None
    if not isinstance(hooks, dict):
        return
    for key, value in sorted(hooks.items()):
        if not isinstance(value, str) or not HOOK_FORMAT.match(value):
            yield "HOOK-001", "app.json", f"backend.hooks.{key} '{value}' must look like module.path:callable"
