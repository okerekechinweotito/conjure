"""Every template, assembled into one app, passes the Inquisitor with zero errors."""

import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from backend import art, templating  # noqa: E402
from validator import validate  # noqa: E402

ICON = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">'
        '<rect width="24" height="24" rx="5.5" fill="#7A3FB0"/>'
        '<g fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'
        '<path d="M6 18 18 6"/><path d="M14 6h4v4"/><circle cx="8" cy="8" r="2"/></g></svg>')
ALL = ["skill", "agent", "ui-page", "backend", "mcp", "store-art"]


def assemble_app(tmp_path, runtime="python"):
    root = tmp_path / "templ-app"
    root.mkdir()
    variables = templating.default_vars("templ-app", "Templ App", "An app built from every template", str(root))
    written = templating.assemble(root, ALL, variables, runtime=runtime)
    entry = "backend/server.py" if runtime == "python" else "backend/server.mjs"
    manifest = {
        "name": "templ-app", "version": "0.1.0", "displayName": "Templ App",
        "description": "An app built from every template", "author": "conjure",
        "minKiroCrewVersion": "0.12.0", "tags": ["test"],
        "iconPath": "assets/icon.png", "heroImage": "assets/hero-light.svg", "heroImageDark": "assets/hero-dark.svg",
        "ui": {"entry": "dist/index.mjs", "pages": [{"route": "/apps/templ-app", "label": "Templ", "icon": "Package"}]},
        "backend": {"entryPoint": entry, "type": runtime, "port": "auto", "healthCheck": "/health"},
        "mcpServers": {"templ-app": {"command": "python3", "args": ["mcp/server.py"]}},
        "permissions": {"api": []},
    }
    (root / "app.json").write_text(json.dumps(manifest))
    (root / "ui" / "dist").mkdir(parents=True)
    (root / "ui" / "dist" / "index.mjs").write_text("export function mount(){}\n")
    (root / "assets" / "icon.svg").write_text(ICON)  # the Conjurer draws this; art.py renders the PNG
    assert art.render(root, tmp_path / "no-other-apps") == []
    return root, written


def test_python_template_app_has_zero_errors(tmp_path):
    root, written = assemble_app(tmp_path)
    assert "backend/server.py" in written and "mcp/server.py" in written
    errors = [f for f in validate(root) if f["severity"] == "error"]
    assert errors == []


def test_node_template_app_has_zero_errors(tmp_path):
    root, written = assemble_app(tmp_path, runtime="node")
    assert "backend/server.mjs" in written and "backend/server.py" not in written
    errors = [f for f in validate(root) if f["severity"] == "error"]
    assert errors == []


def test_rendering_fills_names_and_keeps_js_expressions(tmp_path):
    root, _ = assemble_app(tmp_path, runtime="node")
    js = (root / "backend" / "server.mjs").read_text()
    assert "'templ-app'" in js and "${APP_NAME}" in js and "$name" not in js
    readme = (root / "README.md").read_text()
    assert "# Templ App" in readme and "$" not in readme.replace("```bash", "")


def test_python_backend_template_verifies_signatures():
    sys.path.insert(0, str(ROOT / "templates" / "backend" / "python"))
    import hashlib
    import hmac
    import importlib
    import time

    server = importlib.import_module("server")
    ts = str(int(time.time()))
    body = b"{}"
    msg = f"{ts}:POST:/api/x?y=1:{hashlib.sha256(body).hexdigest()}"
    sig = hmac.new(b"s3", msg.encode(), hashlib.sha256).hexdigest()
    assert server.verify_proxy("POST", "/api/x?y=1", body, f"{ts}:{sig}", secret="s3")
    assert not server.verify_proxy("POST", "/api/x?y=1", b"{1}", f"{ts}:{sig}", secret="s3")
    assert not server.verify_proxy("POST", "/api/x?y=1", body, f"{int(ts) - 120}:{sig}", secret="s3")
    assert not server.verify_proxy("POST", "/api/x", body, "", secret="s3")


def test_mcp_template_lists_tools():
    proc = subprocess.run(
        [sys.executable, str(ROOT / "templates" / "mcp" / "server.py")],
        input='{"jsonrpc":"2.0","id":1,"method":"initialize"}\n{"jsonrpc":"2.0","method":"notifications/initialized"}\n{"jsonrpc":"2.0","id":2,"method":"tools/list"}\n',
        capture_output=True, text=True, timeout=10,
    )
    replies = [json.loads(l) for l in proc.stdout.splitlines()]
    assert [r["id"] for r in replies] == [1, 2]
    assert [t["name"] for t in replies[1]["result"]["tools"]] == ["ping"]


def test_app_rules_steering_links_to_skill():
    link = ROOT / ".kiro" / "steering" / "app-rules.md"
    assert link.is_symlink()
    target = link.resolve()
    assert target == (ROOT / "skills" / "conjure-app-rules" / "SKILL.md").resolve()
    assert ROOT in target.parents
    assert not os.path.isabs(os.readlink(link))
