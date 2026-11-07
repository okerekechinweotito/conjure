"""$display_name backend: a Kiro Crew app backend (standard library only).

Crew starts this process with PORT, KIROCREW_APP_NAME and KIROCREW_PROXY_SECRET set,
and forwards /apps/$name/api/<path> here as /api/<path>. Every request except
/health must carry a valid X-KiroCrew-Proxy signature from the gateway.
"""

import hashlib
import hmac
import json
import os
import sys
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get("PORT", "9100"))
APP_NAME = os.environ.get("KIROCREW_APP_NAME", "$name")
SECRET = os.environ.get("KIROCREW_PROXY_SECRET", "")
MAX_SKEW_S = 60


def verify_proxy(method, target, body, header, secret=SECRET, now=None):
    """Check X-KiroCrew-Proxy: <ts>:<hmac-sha256(secret, ts:METHOD:target:sha256(body))>."""
    if not secret or not header or ":" not in header:
        return False
    ts, sig = header.split(":", 1)
    try:
        if abs((now or time.time()) - int(ts)) > MAX_SKEW_S:
            return False
    except ValueError:
        return False
    msg = f"{ts}:{method}:{target}:{hashlib.sha256(body or b'').hexdigest()}"
    expected = hmac.new(secret.encode(), msg.encode(), hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected.encode(), sig.encode())


ROUTES = {}


def route(method, path):
    def wrap(fn):
        ROUTES[(method, path)] = fn
        return fn
    return wrap


@route("GET", "/api/status")
def status(_body):
    return 200, {"app": APP_NAME, "ok": True}


class Handler(BaseHTTPRequestHandler):
    def _handle(self):
        length = int(self.headers.get("Content-Length") or 0)
        body = self.rfile.read(length) if length else b""
        path = self.path.split("?", 1)[0]
        if self.command == "GET" and path == "/health":
            return self._json(200, {"status": "ok", "app": APP_NAME})
        if not verify_proxy(self.command, self.path, body, self.headers.get("X-KiroCrew-Proxy", "")):
            return self._json(401, {"error": "unsigned request"})
        fn = ROUTES.get((self.command, path))
        if fn is None:
            return self._json(404, {"error": "not found"})
        code, data = fn(body)
        return self._json(code, data)

    do_GET = do_POST = do_PUT = do_PATCH = do_DELETE = _handle

    def _json(self, code, data):
        raw = json.dumps(data).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def log_message(self, *args):
        pass


class Server(ThreadingHTTPServer):
    # Let a second copy fail its bind on Windows instead of sharing the port.
    allow_reuse_address = not sys.platform.startswith("win")


if __name__ == "__main__":
    print(f"{APP_NAME} backend on 127.0.0.1:{PORT}")
    Server(("127.0.0.1", PORT), Handler).serve_forever()
