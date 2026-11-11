import json
import shutil
import string
import subprocess
from pathlib import Path

import pytest

from backend import smoke

ROOT = Path(__file__).resolve().parents[2]
TEMPLATES = ROOT / "templates"


def app_with(tmp_path, manifest, files):
    root = tmp_path / "app"
    root.mkdir()
    (root / "app.json").write_text(json.dumps(manifest))
    for rel, body in files.items():
        p = root / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(body)
    return root


def rendered(src):
    return string.Template((TEMPLATES / src).read_text()).safe_substitute(name="t-app", display_name="T App")


BACKEND = {"backend": {"entryPoint": "backend/server.py", "type": "python", "healthCheck": "/health"}}
OPEN_SERVER = """
import os
from http.server import BaseHTTPRequestHandler, HTTPServer
class H(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200); self.end_headers(); self.wfile.write(b"{}")
    def log_message(self, *a): pass
HTTPServer(("127.0.0.1", int(os.environ["PORT"])), H).serve_forever()
"""


def test_good_backend_passes(tmp_path):
    app = app_with(tmp_path, BACKEND, {"backend/server.py": rendered("backend/python/server.py")})
    assert smoke.backend_smoke(app) == []


def test_backend_without_auth_fails(tmp_path):
    app = app_with(tmp_path, BACKEND, {"backend/server.py": OPEN_SERVER})
    [f] = smoke.backend_smoke(app)
    assert f["rule"] == "RUN-BE" and "expected 401" in f["message"]


def test_crashing_backend_fails_and_is_reported(tmp_path):
    app = app_with(tmp_path, BACKEND, {"backend/server.py": "raise SystemExit(4)\n"})
    [f] = smoke.backend_smoke(app)
    assert "exited with code 4" in f["message"]


def test_backend_that_never_answers_is_stopped(tmp_path):
    app = app_with(tmp_path, BACKEND, {"backend/server.py": "import time\ntime.sleep(60)\n"})
    [f] = smoke.backend_smoke(app, wait_s=1)
    assert "did not answer" in f["message"]
    out = subprocess.run(["pgrep", "-f", str(app / "backend")], capture_output=True, text=True).stdout
    assert out.strip() == ""


@pytest.mark.skipif(not shutil.which("node"), reason="node not installed")
def test_good_node_backend_passes(tmp_path):
    man = {"backend": {"entryPoint": "backend/server.mjs", "type": "node"}}
    app = app_with(tmp_path, man, {"backend/server.mjs": rendered("backend/node/server.mjs")})
    assert smoke.node_parse(app) == []
    assert smoke.backend_smoke(app) == []


def test_node_parse_error(tmp_path):
    if not shutil.which("node"):
        pytest.skip("node not installed")
    app = app_with(tmp_path, {"backend": {"entryPoint": "backend/server.mjs"}}, {"backend/server.mjs": "export const = 1\n"})
    assert smoke.node_parse(app)[0]["rule"] == "RUN-NODE"


def test_python_compile(tmp_path):
    app = app_with(tmp_path, {}, {"a.py": "x = 1\n", "b/c.py": "def (:\n", "ui/node_modules/z.py": "def (:\n"})
    [f] = smoke.python_compile(app)
    assert f["rule"] == "RUN-PY" and f["path"] == "b/c.py"


def test_mcp_smoke_good_and_missing_tool(tmp_path):
    man = {"mcpServers": {"t": {"command": "python3", "args": ["mcp/server.py"]}}}
    app = app_with(tmp_path, man, {"mcp/server.py": rendered("mcp/server.py")})
    assert smoke.mcp_smoke(app, ["ping"]) == []
    [f] = smoke.mcp_smoke(app, ["ping", "add_expense"])
    assert "add_expense" in f["message"]


def test_mcp_smoke_silent_server(tmp_path):
    man = {"mcpServers": {"t": {"command": "python3", "args": ["s.py"]}}}
    app = app_with(tmp_path, man, {"s.py": "import sys\nsys.stdin.read()\n"})
    [f] = smoke.mcp_smoke(app)
    assert "did not answer" in f["message"]


def test_shell_syntax(tmp_path):
    man = {"setup": {"onInstall": "echo ok", "onEnable": "if then fi"}}
    app = app_with(tmp_path, man, {})
    [f] = smoke.shell_syntax(app)
    assert f["path"] == "setup.onEnable"


def test_dependency_probe_is_a_warning(tmp_path):
    app = app_with(tmp_path, {"dependencies": {"commands": ["python3", "no-such-cmd-xyz"]}}, {})
    [f] = smoke.dependency_probe(app)
    assert f["severity"] == "warning" and "no-such-cmd-xyz" in f["message"]


def test_ui_build_uses_runner_and_checks_bundles(tmp_path):
    man = {"ui": {"entry": "dist/index.mjs", "pages": [{"route": "/x", "label": "X"}]}}
    app = app_with(tmp_path, man, {"ui/package.json": "{}"})
    calls = []

    def fake(argv, cwd, timeout):
        calls.append(argv[:2])
        return 0, ""

    [f] = smoke.ui_build(app, runner=fake)
    assert calls == [["npm", "install"], ["npm", "run"]] and "did not produce" in f["message"]
    (app / "ui" / "dist").mkdir()
    (app / "ui" / "dist" / "index.mjs").write_text("x")
    assert smoke.ui_build(app, runner=fake) == []
    assert smoke.ui_build(app, runner=lambda a, c, t: (1, "ENOTFOUND registry"))[0]["message"].startswith("npm install failed")


def test_tool_path_finds_node_outside_the_backend_path(tmp_path):
    # Crew gives app backends PATH=/usr/bin:/bin:/usr/sbin:/sbin, so npm from nvm or Homebrew is missing.
    from backend import smoke

    for v in ("v18.12.1", "v22.3.0", "v20.19.5"):
        b = tmp_path / ".nvm" / "versions" / "node" / v / "bin"
        b.mkdir(parents=True)
        (b / "node").write_text("")
    (tmp_path / ".volta" / "bin").mkdir(parents=True)
    path = smoke.tool_path("/usr/bin:/bin", home=tmp_path).split(":")
    assert path[:2] == ["/usr/bin", "/bin"]  # the given PATH stays first
    nvm = [p for p in path if ".nvm" in p]
    assert nvm[0].endswith("v22.3.0/bin") and nvm[-1].endswith("v18.12.1/bin")  # newest first
    assert str(tmp_path / ".volta" / "bin") in path
    assert str(tmp_path / ".bun" / "bin") not in path  # only folders that exist
