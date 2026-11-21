"""Conjure backend entry point (design section 7).

Crew starts this with PORT, KIROCREW_APP_NAME, KIROCREW_PROXY_SECRET and
KIROCREW_GATEWAY_ORIGIN set. It binds 127.0.0.1 only. Every route except
GET /health requires a valid X-KiroCrew-Proxy signature.
"""

import asyncio
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from aiohttp import web  # noqa: E402

from backend import auth, docs, ingredients, install, report, routes, stages  # noqa: E402
from backend.crew_cli import CrewCli  # noqa: E402
from backend.gateway import Gateway  # noqa: E402
from backend.pipeline import Pipeline  # noqa: E402
from backend.store import Store  # noqa: E402

from backend.context import APP_KEY, ctx  # noqa: E402  (one key shared by every module)


def default_data_dir():
    return Path(os.environ.get("CONJURE_DATA_DIR") or ROOT / "data")


async def health(_request):
    return web.json_response({"status": "ok", "app": "conjure"})


async def list_ingredients(_request):
    return web.json_response({"ingredients": ingredients.INGREDIENTS})


async def list_spells(request):
    root = ctx(request)["root"]
    spells = []
    for p in sorted((root / "spells").glob("*.json")):
        try:
            spells.append(json.loads(p.read_text()))
        except ValueError:
            continue
    # Each spell's "order" sets its place (requirement 16.1); showcase, then name, break ties.
    spells.sort(key=lambda s: (s.get("order", 99), not s.get("showcase"), s.get("name", "")))
    return web.json_response({"spells": spells})


async def docs_status(request):
    return web.json_response(docs.status(ctx(request)["root"]))


async def docs_sync(request):
    c = ctx(request)
    res = await asyncio.to_thread(docs.sync, c["root"], c.get("fetch"))
    return web.json_response(res)


def create_app(root=None, data_dir=None, secret=None, **services):
    """Build the aiohttp application. ``services`` may inject ``gateway``, ``cli``, ``fetch``."""
    root = Path(root or ROOT)
    secret = secret if secret is not None else os.environ.get("KIROCREW_PROXY_SECRET", "")
    app = web.Application(middlewares=[auth.middleware(secret)], client_max_size=2 * 1024 * 1024)
    store = Store(data_dir or default_data_dir())
    gw = services.get("gateway") or Gateway(app_root=root)
    cli = services.get("cli") or CrewCli(store.apps_dir, scaffold_root=store.builds_dir)
    pipe = Pipeline(root, store, gw, cli, poll_s=services.get("poll_s", 2.0),
                    stage_timeout_s=services.get("stage_timeout_s", 900))
    stages.wire(pipe, smoke_fn=services.get("smoke_fn"), validate_fn=services.get("validate_fn"),
                art_fn=services.get("art_fn"))
    report.wire(pipe)
    install.wire(pipe)
    pipe.recover()  # a fresh process owns no running build; settle what the last one left behind
    app[APP_KEY] = {"root": root, "store": store, "gateway": gw, "cli": cli, routes.PIPELINE_KEY: pipe,
                    **{k: v for k, v in services.items() if k not in ("gateway", "cli")}}
    routes.register(app)

    async def _resume(_app):
        pipe.resume_watches()  # keep watching for an Uninstall the owner may press while Conjure restarts

    app.on_startup.append(_resume)
    app.router.add_get("/health", health)
    app.router.add_get("/api/health", health)  # the same check, reachable through the gateway proxy
    app.router.add_get("/api/ingredients", list_ingredients)
    app.router.add_get("/api/spells", list_spells)
    app.router.add_get("/api/docs/status", docs_status)
    app.router.add_post("/api/docs/sync", docs_sync)
    for register in services.get("extra_routes", []):
        register(app)
    return app


def main():
    port = int(os.environ.get("PORT", "9100"))
    web.run_app(create_app(), host="127.0.0.1", port=port, print=None)


if __name__ == "__main__":
    main()
