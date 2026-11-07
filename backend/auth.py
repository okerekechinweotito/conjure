"""Gateway proxy authentication (design section 7, tech steering).

Crew signs every proxied request with ``X-KiroCrew-Proxy: <ts>:<hmac>``, an
HMAC-SHA256 keyed by the app secret over ``<ts>:<METHOD>:<raw path+query>:<sha256(body)>``.
``kirocrew-client`` is not published, so verification lives here.
"""

import hashlib
import hmac
import time

from aiohttp import web

HEADER = "X-KiroCrew-Proxy"
MAX_SKEW_S = 60
OPEN_PATHS = {("GET", "/health")}


def sign(secret, method, target, body=b"", ts=None):
    ts = str(int(ts if ts is not None else time.time()))
    msg = f"{ts}:{method}:{target}:{hashlib.sha256(body or b'').hexdigest()}"
    return f"{ts}:{hmac.new(secret.encode(), msg.encode(), hashlib.sha256).hexdigest()}"


def verify(secret, method, target, body, header, now=None):
    if not secret or not header or ":" not in header:
        return False
    ts, sig = header.split(":", 1)
    try:
        if abs((now if now is not None else time.time()) - int(ts)) > MAX_SKEW_S:
            return False
    except ValueError:
        return False
    expected = sign(secret, method, target, body, ts).split(":", 1)[1]
    return hmac.compare_digest(expected.encode(), sig.encode())


def middleware(secret):
    @web.middleware
    async def require_proxy(request, handler):
        if (request.method, request.path) in OPEN_PATHS:
            return await handler(request)
        body = await request.read()
        if not verify(secret, request.method, request.raw_path, body, request.headers.get(HEADER, "")):
            return web.json_response({"error": "unsigned request", "code": "unauthorized"}, status=401)
        return await handler(request)

    return require_proxy
