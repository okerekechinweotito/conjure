"""The gateway wrapper sends the app token the way Crew reads it (spike finding)."""

from aiohttp import web
import pytest

from backend.gateway import Gateway, GatewayError


@pytest.fixture(autouse=True)
def proxy_secret(monkeypatch):
    # Crew hands every app backend its secret in this variable; tests that need another value override it.
    monkeypatch.setenv("KIROCREW_PROXY_SECRET", "s3cret")


seen_bodies = []


async def fake_crew(aiohttp_server, seen):
    async def token(request):
        seen.append(("token", request.headers.get("X-App-Secret")))
        return web.json_response({"token": "app-tok"})

    async def any_route(request):
        if request.path == "/api/chat/slots" and request.method == "POST":
            body = await request.json()
            seen_bodies.append(body)
        seen.append((request.method, request.path, request.query.get("token"), request.query.get("limit"),
                     "Authorization" in request.headers))
        if request.query.get("token") != "app-tok":
            return web.json_response({"error": "Forbidden", "code": "forbidden"}, status=403)
        return web.json_response({"ok": True})

    app = web.Application()
    app.router.add_post("/api/apps/conjure/token", token)
    app.router.add_route("*", "/api/chat", any_route)
    app.router.add_route("*", "/api/chat/slots", any_route)
    app.router.add_route("*", "/api/chat/slots/{slot}", any_route)
    app.router.add_route("*", "/api/chat/slots/{slot}/stop", any_route)
    return await aiohttp_server(app)


async def test_token_goes_in_query_not_header(aiohttp_server, tmp_path, monkeypatch):
    monkeypatch.delenv("KIROCREW_PROXY_SECRET", raising=False)
    seen = []
    server = await fake_crew(aiohttp_server, seen)
    (tmp_path / ".app_secret").write_text("s3cret\n")
    gw = Gateway(origin=str(server.make_url("")), app_root=tmp_path)
    await gw.create_slot("conjure-b-1", "conjurer", "t")
    await gw.send("conjure-b-1", "hi")
    await gw.history("conjure-b-1", 20)
    await gw.stop("conjure-b-1")
    await gw.close()
    assert seen[0] == ("token", "s3cret")
    calls = seen[1:]
    assert [c[1] for c in calls] == ["/api/chat/slots", "/api/chat", "/api/chat/slots/conjure-b-1", "/api/chat/slots/conjure-b-1/stop"]
    assert all(c[2] == "app-tok" and c[4] is False for c in calls)
    assert calls[2][3] == "20"
    body = seen_bodies[-1]
    assert body["agent"] == "conjurer" and "app_agent_owner" not in body


async def test_forbidden_raises_after_one_refresh(aiohttp_server, tmp_path):
    seen = []
    app = web.Application()

    async def token(request):
        seen.append("token")
        return web.json_response({"token": "app-tok"})

    async def refuse(request):
        seen.append("call")
        return web.json_response({"error": "Forbidden", "code": "forbidden"}, status=403)

    app.router.add_post("/api/apps/conjure/token", token)
    app.router.add_post("/api/chat/slots", refuse)
    server = await aiohttp_server(app)
    gw = Gateway(origin=str(server.make_url("")), app_root=tmp_path)
    try:
        await gw.create_slot("x", "conjurer", "t")
        raise AssertionError("expected GatewayError")
    except GatewayError as exc:
        assert exc.status == 403 and "Crew refused POST /api/chat/slots" in str(exc) and exc.code == "forbidden"
    finally:
        await gw.close()
    assert seen == ["token", "call", "token", "call"]


async def test_empty_and_streamed_replies_are_not_errors(aiohttp_server, tmp_path):
    app = web.Application()

    async def token(request):
        return web.json_response({"token": "app-tok"})

    async def chat(request):
        return web.Response(status=202, text="")  # POST /api/chat may answer with no JSON body

    async def stream(request):
        return web.Response(status=200, text="data: hello\n\n", content_type="text/event-stream")

    app.router.add_post("/api/apps/conjure/token", token)
    app.router.add_post("/api/chat", chat)
    app.router.add_get("/api/chat/slots/s", stream)
    server = await aiohttp_server(app)
    gw = Gateway(origin=str(server.make_url("")), app_root=tmp_path)
    try:
        assert await gw.send("s", "hi") == {}
        assert (await gw.history("s"))["text"].startswith("data: hello")
    finally:
        await gw.close()


async def test_secret_comes_from_the_env_crew_hands_the_backend(aiohttp_server, tmp_path, monkeypatch):
    # Crew no longer writes <app>/.app_secret; the backend gets the secret only as KIROCREW_PROXY_SECRET.
    monkeypatch.setenv("KIROCREW_PROXY_SECRET", "from-env")
    seen = []
    server = await fake_crew(aiohttp_server, seen)
    gw = Gateway(origin=str(server.make_url("")), app_root=tmp_path)
    await gw.create_slot("conjure-b-2", "conjurer", "t")
    await gw.close()
    assert seen[0] == ("token", "from-env")


async def test_no_secret_is_a_clear_error_not_an_empty_header(tmp_path, monkeypatch):
    monkeypatch.delenv("KIROCREW_PROXY_SECRET", raising=False)
    gw = Gateway(origin="http://127.0.0.1:9", app_root=tmp_path)
    try:
        await gw.token()
        raise AssertionError("expected GatewayError")
    except GatewayError as e:
        assert e.code == "no_secret" and "KIROCREW_PROXY_SECRET" in str(e)
    finally:
        await gw.close()
