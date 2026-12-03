"""Build routes (design section 7). The gateway forwards /apps/conjure/api/<path> as /api/<path>."""

import asyncio

from aiohttp import web

from . import folder_picker
from .pipeline import PipelineError

PIPELINE_KEY = "pipeline"


def _pipe(request):
    from .context import ctx

    return ctx(request)[PIPELINE_KEY]


async def _body(request):
    raw = await request.read()  # cached by the auth middleware's read
    if not raw:
        return {}
    try:
        data = await request.json()
    except ValueError:
        raise PipelineError("Body must be JSON.", 400, "bad_json")
    return data if isinstance(data, dict) else {}


def _handle(fn):
    async def wrapped(request):
        try:
            return web.json_response(await fn(request))
        except PipelineError as exc:
            return web.json_response({"error": str(exc), "code": exc.code, **exc.extra}, status=exc.status)

    return wrapped


@_handle
async def list_builds(request):
    pipe = _pipe(request)
    out = []
    for b in pipe.store.index():
        if not b.get("displayName") and b.get("appName"):
            # Builds recorded before the index carried a display name: read it from the plan.
            try:
                plan = pipe.store.get(b["id"]).get("plan") or {}
            except Exception:  # a missing or broken record keeps the id as its name
                plan = {}
            if isinstance(plan.get("displayName"), str):
                b = {**b, "displayName": plan["displayName"]}
        out.append(b)
    return {"builds": out}


@_handle
async def start_build(request):
    b = await _body(request)
    sel = b.get("selections") or {}
    if not isinstance(sel, dict) or not isinstance(sel.get("ingredients", []), list) \
            or not all(isinstance(i, str) for i in sel.get("ingredients", [])):
        raise PipelineError("selections must be an object with a list of ingredient ids.", 400, "bad_selections")
    build = await _pipe(request).start(b.get("description", ""), sel, b.get("spellId"))
    return {"build": build}


@_handle
async def get_build(request):
    return _pipe(request).view(request.match_info["id"])


@_handle
async def get_messages(request):
    try:
        limit = int(request.query.get("limit", "50") or 50)
    except ValueError:
        raise PipelineError("limit must be a number.", 400, "bad_limit")
    return await _pipe(request).history(request.match_info["id"], max(1, min(limit, 200)))


@_handle
async def post_message(request):
    b = await _body(request)
    text = b.get("text")
    if not isinstance(text, str) or not text.strip():
        raise PipelineError("Write a reply first.", 400, "empty")
    return {"build": await _pipe(request).reply(request.match_info["id"], text[:16000])}


@_handle
async def approve(request):
    b = await _body(request)
    return {"build": await _pipe(request).approve(request.match_info["id"], b.get("rename"), bool(b.get("asNewVersion")))}


@_handle
async def cancel(request):
    return {"build": await _pipe(request).cancel(request.match_info["id"])}


@_handle
async def change(request):
    b = await _body(request)
    text = b.get("description")
    if not isinstance(text, str) or not text.strip():
        raise PipelineError("Describe the change first.", 400, "empty")
    return {"build": await _pipe(request).start_change(request.match_info["id"], text[:16000])}


@_handle
async def rename(request):
    b = await _body(request)
    return {"build": await _pipe(request).rename(request.match_info["id"], b.get("displayName"))}


@_handle
async def copy(request):
    b = await _body(request)
    return _pipe(request).copy_source(request.match_info["id"], b.get("target"))


@_handle
async def install(request):
    b = await _body(request)
    return await _pipe(request).install(request.match_info["id"], bool(b.get("replaceExisting")))


@_handle
async def confirm_install(request):
    return await _pipe(request).confirm_install(request.match_info["id"])


@_handle
async def uninstall(request):
    b = await _body(request)
    # Banish deletes the source unless a caller says otherwise (requirement 17.4).
    return await _pipe(request).uninstall(request.match_info["id"], b.get("deleteSource", True) is not False)


@_handle
async def stop_waiting(request):
    return await _pipe(request).stop_waiting(request.match_info["id"])


@_handle
async def confirm_uninstall(request):
    return await _pipe(request).confirm_uninstall(request.match_info["id"])


@_handle
async def optimize(request):
    b = await _body(request)
    return await _pipe(request).optimize(b.get("prompt"))


@_handle
async def list_models(request):
    return await _pipe(request).models()


@_handle
async def set_default_model(request):
    b = await _body(request)
    return _pipe(request).set_default_model(b.get("model", ""))


@_handle
async def set_build_model(request):
    b = await _body(request)
    return await _pipe(request).set_build_model(request.match_info["id"], b.get("model"))


@_handle
async def folder_presets(request):
    return {"presets": folder_picker.presets()}


@_handle
async def pick_folder(request):
    """Open the folder dialog in the background and answer at once.

    Crew's proxy ends any backend request after 30 s, and a person can take longer than that
    to pick a folder, so the page polls GET /api/folders/pick for the answer.
    """
    pipe = _pipe(request)
    job = getattr(pipe, "_folder_job", None)
    if job is None or job.done():
        pipe._folder_job = asyncio.ensure_future(asyncio.to_thread(folder_picker.pick))
    return {"pending": True}


@_handle
async def pick_folder_result(request):
    job = getattr(_pipe(request), "_folder_job", None)
    if job is None:
        return {"cancelled": True}
    if not job.done():
        return {"pending": True}
    try:
        return job.result()
    except Exception as exc:
        raise PipelineError(f"Could not open the folder dialog: {exc}", 500, "picker_failed")


@_handle
async def delete_build(request):
    return await _pipe(request).delete_build(request.match_info["id"])


@_handle
async def retry(request):
    b = await _body(request)
    return {"build": await _pipe(request).retry(request.match_info["id"], fix_again=b.get("fix") is True)}


def register(app):
    r = app.router
    r.add_get("/api/builds", list_builds)
    r.add_post("/api/builds", start_build)
    r.add_get("/api/builds/{id}", get_build)
    r.add_get("/api/builds/{id}/messages", get_messages)
    r.add_post("/api/builds/{id}/messages", post_message)
    r.add_post("/api/builds/{id}/approve", approve)
    r.add_post("/api/builds/{id}/cancel", cancel)
    r.add_post("/api/builds/{id}/retry", retry)
    r.add_post("/api/builds/{id}/delete", delete_build)
    r.add_post("/api/builds/{id}/model", set_build_model)
    r.add_get("/api/models", list_models)
    r.add_post("/api/optimize", optimize)
    r.add_post("/api/settings/model", set_default_model)
    r.add_get("/api/folders/presets", folder_presets)
    r.add_post("/api/folders/pick", pick_folder)
    r.add_get("/api/folders/pick", pick_folder_result)
    r.add_post("/api/builds/{id}/change", change)
    r.add_post("/api/builds/{id}/rename", rename)
    r.add_post("/api/builds/{id}/copy", copy)
    r.add_post("/api/builds/{id}/install", install)
    r.add_post("/api/builds/{id}/install/confirm", confirm_install)
    r.add_post("/api/builds/{id}/uninstall", uninstall)
    r.add_post("/api/builds/{id}/uninstall/confirm", confirm_uninstall)
    r.add_post("/api/builds/{id}/uninstall/stop", stop_waiting)
