"""Run backend/server.py the way Crew does (as a script) and call every route family.

Regression: running as a script loaded server.py twice (as __main__ and backend.server),
so the build routes looked up a different app key and every POST /api/builds was a 500.
"""

import json
import os
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from backend import auth  # noqa: E402

SECRET = "launch-secret"


def _port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def _call(port, method, path, body=None):
    raw = json.dumps(body).encode() if body is not None else b""
    req = urllib.request.Request(f"http://127.0.0.1:{port}{path}", data=raw or None, method=method)
    req.add_header(auth.HEADER, auth.sign(SECRET, method, path, raw))
    if raw:
        req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=5) as r:
            return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as exc:
        return exc.code, json.loads(exc.read() or b"{}")


def test_script_launch_serves_every_route_family(tmp_path):
    port = _port()
    env = dict(os.environ, PORT=str(port), KIROCREW_PROXY_SECRET=SECRET, CONJURE_DATA_DIR=str(tmp_path),
               KIROCREW_GATEWAY_ORIGIN="")
    proc = subprocess.Popen([sys.executable, str(ROOT / "backend" / "server.py")], cwd=str(tmp_path), env=env,
                            stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    try:
        for _ in range(100):
            try:
                urllib.request.urlopen(f"http://127.0.0.1:{port}/health", timeout=1)
                break
            except OSError:
                time.sleep(0.1)
        assert _call(port, "GET", "/api/ingredients")[0] == 200
        assert _call(port, "GET", "/api/builds") == (200, {"builds": []})
        status, body = _call(port, "POST", "/api/builds", {"description": "A digest agent", "selections": {"ingredients": ["agent"]}})
        # No gateway in this test: the build must fail cleanly with 503, never a 500.
        assert status == 503 and body["code"] == "no_gateway", (status, body)
    finally:
        proc.terminate()
        proc.wait(5)
    assert b"Traceback" not in proc.stderr.read()
