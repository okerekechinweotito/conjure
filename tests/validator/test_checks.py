"""One passing app that exercises every validator rule, and one failing mutation per rule."""

import copy
import json
import struct
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from validator import validate  # noqa: E402
from validator.pact import load_rules  # noqa: E402

MANIFEST = {
    "name": "full-app", "version": "1.2.3", "displayName": "Full App", "description": "Uses every part",
    "author": "tester", "minKiroCrewVersion": "0.12.0", "tags": ["test"],
    "agents": ["agents/helper.json"], "skills": ["skills/helper"], "sops": ["sops/run.md"],
    "crons": [{"name": "tick", "every": 300, "message": "tick", "enabled": False}],
    "ui": {"entry": "dist/index.mjs", "pages": [{"route": "/apps/full-app", "label": "Full", "icon": "Package"}]},
    "contributes": {
        "commands": [{"id": "go", "title": "Go", "prompt": "Summarize {argument}", "autoSend": True,
                      "argument": {"kind": "url", "hosts": ["example.com"]}}],
        "panelTabs": [{"id": "p", "title": "P", "menuLabel": "Open P", "entry": "dist/panel.mjs"}],
        "sessionControls": [{"id": "s", "entryPoint": "dist/session.mjs"}],
        "fileMenuItems": [{"id": "f", "label": "F", "endpoint": "/api/apps/full-app/f", "surfaces": ["file-overflow"]}],
    },
    "backend": {"entryPoint": "backend/server.py", "type": "python", "port": "auto", "healthCheck": "/health",
                "hooks": {"on_startup": "backend.hooks:on_startup"}},
    "mcpServers": {"tools": {"command": "python3", "args": ["mcp/server.py"]}},
    "setup": {"onInstall": "echo ok", "configSchema": {"type": "object", "properties": {"token": {"type": "string"}}}},
    "dependencies": {"commands": ["python3"], "optionalCommands": ["git"]},
    "iconPath": "assets/icon.png", "heroImage": "assets/hero.svg", "screenshots": ["assets/shot.png"],
    "highlights": ["One"],
    "permissions": {"api": ["/api/status", "/api/chat"], "storage": True, "memory": "app-scoped"},
    "platform": {"os": ["macos", "linux"], "installMode": "server"},
    "lifecycle": "gateway", "resources": "gateway",
}

SERVER = """
import hashlib, hmac, os
from aiohttp import web, ClientSession
ORIGIN = os.environ.get("KIROCREW_GATEWAY_ORIGIN", "")
SECRET = os.environ.get("KIROCREW_PROXY_SECRET", "")
def verify(request, body):
    ts, sig = request.headers.get("X-KiroCrew-Proxy", ":").split(":", 1)
    msg = f"{ts}:{request.method}:{request.raw_path}:{hashlib.sha256(body).hexdigest()}"
    return hmac.compare_digest(hmac.new(SECRET.encode(), msg.encode(), hashlib.sha256).hexdigest(), sig)
async def health(_):
    return web.json_response({"ok": True})
async def chat(session):
    return await session.post(f"{ORIGIN}/api/chat", json={})
app = web.Application()
app.router.add_get("/health", health)
app.router.add_post("/api/f", health)
web.run_app(app, host="127.0.0.1", port=int(os.environ["PORT"]))
"""

GOOD_ICON = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">'
    '<rect width="24" height="24" rx="5.5" fill="#2F6FB5"/>'
    '<g fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round">'
    '<circle cx="12" cy="12" r="6"/><path d="M12 8v4l3 2"/><line x1="12" y1="3.5" x2="12" y2="5"/></g></svg>'
)


def png_bytes(width, height, colour_type=6):
    """Just enough of a PNG for the header check: signature and IHDR."""
    ihdr = struct.pack(">IIBBBBB", width, height, 8, colour_type, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + struct.pack(">I", 13) + b"IHDR" + ihdr + b"\0\0\0\0"


VITE = """export default { build: { rollupOptions: { external: ['react', 'react-dom', 'react/jsx-runtime', 'lucide-react', /^@kirocrew\\/app-sdk/] } } }"""

FILES = {
    "README.md": "# Full\n\n## What it does\nx\n\n## Install\nx\n\n## Use\nx\n\n## Permissions\nx\n",
    "agents/helper.json": json.dumps({"name": "helper", "description": "Helps", "prompt": "Help."}),
    "skills/helper/SKILL.md": "---\nname: helper\ndescription: Helps with things\n---\n\n# Helper\n",
    "sops/run.md": "# Run\n",
    "ui/vite.config.ts": VITE,
    "ui/src/App.tsx": "export const load = (api: any) => api.get('/api/status')\n",
    "ui/dist/index.mjs": "export function mount(){}\n",
    "ui/dist/panel.mjs": "export function mount(){}\n",
    "ui/dist/session.mjs": "export function mount(){}\n",
    "backend/server.py": SERVER,
    "backend/hooks.py": "def on_startup(ctx):\n    return None\n",
    "mcp/server.py": "print('mcp')\n",
    "assets/icon.png": png_bytes(512, 512),
    "assets/icon.svg": GOOD_ICON,
    "assets/hero.svg": "<svg/>",
    "assets/shot.png": "png",
}


def build(tmp_path, manifest, files):
    root = tmp_path / "app"
    root.mkdir()
    (root / "app.json").write_text(json.dumps(manifest))
    for rel, body in files.items():
        if body is None:
            continue
        p = root / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        if isinstance(body, bytes):
            p.write_bytes(body)
        else:
            p.write_text(body)
    return root


def test_full_app_has_no_findings(tmp_path):
    findings = validate(build(tmp_path, MANIFEST, FILES))
    assert findings == []


def m(**changes):
    def apply(man, files):
        for dotted, value in changes.items():
            node = man
            keys = dotted.split("__")
            for k in keys[:-1]:
                node = node[int(k)] if isinstance(node, list) else node[k]
            last = keys[-1]
            if value is DELETE:
                del node[last]
            elif isinstance(node, list):
                node[int(last)] = value
            else:
                node[last] = value
    return apply


def f(**changes):
    def apply(man, files):
        for rel, body in changes.items():
            files[rel.replace("__", "/").replace("_DOT_", ".")] = body
    return apply


DELETE = object()

CASES = [
    ("MAN-001", m(displayName="")),
    ("MAN-002", m(name="Full_App")),
    ("MAN-003", m(version="1.2")),
    ("MAN-004", m(author=DELETE)),
    ("MAN-005", m(minKiroCrewVersion=DELETE)),
    ("MAN-006", m(tags=[])),
    ("PATH-001", m(agents=["../outside.json"])),
    ("PATH-002", m(sops=["sops/missing.md"])),
    ("CRON-001", m(crons=[{"name": "t", "every": 5, "cron_expr": "* * * * *", "message": "x"}])),
    ("CRON-002", m(crons=[{"name": "t", "every": 5, "message": "x", "enabled": "no"}])),
    ("CRON-003", m(crons=[{"name": "t", "every": 5}])),
    ("UI-001", m(ui={"entry": "dist/index.mjs", "pages": [{"route": "/apps/x"}]})),
    ("UI-002", m(ui={"pages": [{"route": "/apps/x", "label": "X"}]})),
    ("CMD-001", m(contributes__commands=[{"id": "go", "title": "Go"}])),
    ("CMD-002", m(contributes__commands=[{"id": "go", "title": "Go", "prompt": "p", "autoSend": True}])),
    ("CMD-003", m(contributes__commands=[{"id": "go", "title": "Go", "prompt": "p", "argument": {"kind": "text", "hosts": ["a.com"]}}])),
    ("PANEL-001", m(contributes__panelTabs=[{"id": str(i), "title": "t", "menuLabel": "m", "entry": "dist/panel.mjs"} for i in range(9)])),
    ("PANEL-002", m(contributes__panelTabs=[{"id": "p", "title": "P", "entry": "dist/panel.mjs"}])),
    ("SESS-001", m(contributes__sessionControls=[{"id": str(i), "entryPoint": "dist/session.mjs"} for i in range(3)])),
    ("SESS-002", m(contributes__sessionControls=[{"id": "s"}])),
    ("FILE-001", m(contributes__fileMenuItems=[{"id": str(i), "label": "l", "endpoint": "/e", "surfaces": ["folder-row"]} for i in range(11)])),
    ("FILE-002", m(contributes__fileMenuItems=[{"id": "f", "label": "F", "endpoint": "/e", "surfaces": ["desktop"]}])),
    ("FILE-003", m(backend=DELETE)),
    ("PKG-001", f(ui__vite_DOT_config_DOT_ts="export default { build: { rollupOptions: { external: ['react'] } } }")),
    ("PKG-002", m(contributes__panelTabs=[{"id": "p", "title": "P", "menuLabel": "m", "entry": "dist/missing.mjs"}])),
    ("PKG-003", m(skills=["node_modules/helper"])),
    ("BE-001", f(backend__server_DOT_py=SERVER.replace("X-KiroCrew-Proxy", "X-Other").replace("hmac", "nothing"))),
    ("BE-002", f(backend__server_DOT_py=SERVER.replace("127.0.0.1", "0.0.0.0"))),
    ("BE-003", m(backend__healthCheck="/healthz")),
    ("BE-004", m(backend__type="ruby")),
    ("HOOK-001", m(backend__hooks={"on_startup": "backend/hooks.py"})),
    ("MCP-001", m(mcpServers={"tools": {"cmd": "python3"}})),
    ("SKILL-001", f(skills__helper__SKILL_DOT_md="---\nname: helper\n---\n")),
    ("AGENT-001", f(agents__helper_DOT_json="{not json")),
    ("AGENT-002", f(agents__helper_DOT_json=json.dumps({"name": "helper"}))),
    ("AGENT-003", f(agents__helper_DOT_json=json.dumps({"name": "helper", "description": "d", "tools": ["@kirocrew-core"],
                                                        "prompt": "Call GET /api/sessions and /api/crons, then summarise."}))),
    ("PERM-001", m(permissions={"api": ["/api/chat"]})),
    ("PERM-002", m(permissions={"api": ["/api/status", "/api/chat", "/api/crons"]})),
    ("PERM-003", m(permissions={"api": ["/api/status", "/api/chat"], "memory": "everything"})),
    ("SETUP-001", m(setup={"onInstall": ["echo", "ok"]})),
    ("SETUP-003", m(setup={"configSchema": "not a schema"})),
    ("DEP-001", m(dependencies={"commands": ["rm -rf /"]})),
    ("STORE-001", m(screenshots=["assets/shot.png"] * 6)),
    ("STORE-002", m(heroImage="assets/missing.svg")),
    ("STORE-003", f(assets__icon_DOT_png=png_bytes(64, 64))),
    ("STORE-004", f(assets__icon_DOT_svg=GOOD_ICON.replace("<circle", '<text x="4" y="16">AB</text><circle'))),
    ("PLAT-001", m(platform={"os": ["beos"]})),
    ("LIFE-001", m(lifecycle="forever")),
    ("DOC-001", f(README_DOT_md=None)),
    ("DOC-002", f(README_DOT_md="# Full\n\n## Install\nx\n")),
    ("SEC-001", f(backend__config_DOT_py="KEY = 'AKIA" + "ABCDEFGHIJKLMNOP'\n")),
    ("SEC-002", f(skills__helper__notes_DOT_md="TO" + "DO: finish\n")),
]


@pytest.mark.parametrize("rule,mutate", CASES, ids=[c[0] for c in CASES])
def test_rule_fails_on_its_mutation(tmp_path, rule, mutate):
    man, files = copy.deepcopy(MANIFEST), dict(FILES)
    mutate(man, files)
    root = build(tmp_path, man, files)
    if "README.md" not in files or files.get("README.md") is None:
        (root / "README.md").unlink(missing_ok=True)
    rules = {x["rule"] for x in validate(root)}
    assert rule in rules, (rule, sorted(rules))


def test_every_validator_rule_has_a_case():
    rules = load_rules()
    validator_rules = {rid for rid, r in rules.items() if r["checker"] == "validator"}
    assert validator_rules == {c[0] for c in CASES}


def test_matches_kirocrew_client_if_installed(tmp_path):
    client = pytest.importorskip("kirocrew_client")
    for i, (name, version) in enumerate((("full-app", "1.2.3"), ("Bad Name", "1.2"))):
        (tmp_path / str(i)).mkdir()
        manifest = dict(MANIFEST, name=name, version=version)
        ours = {x["rule"] for x in validate(build(tmp_path / str(i), manifest, FILES))} & {"MAN-002", "MAN-003"}
        theirs = client.AppManifest.from_dict(manifest).validate()
        assert bool(ours) == bool(theirs)


def _own_backend(tmp_path, api, via_sdk):
    files = dict(FILES)
    head = "import { useAppApi } from '@kirocrew/app-sdk'\n" if via_sdk else ""
    files["ui/src/notes.ts"] = head + "export const NOTES = '/apps/full-app/api/notes'\n"
    man = dict(MANIFEST, permissions=dict(MANIFEST.get("permissions") or {}, api=api))
    return {(x["rule"], x["message"]) for x in validate(build(tmp_path, man, files))}


def test_own_backend_path_via_sdk_counts_as_used(tmp_path):
    # useAppApi checks /apps/<name>/api/... against permissions.api, so declaring it is not unused.
    found = _own_backend(tmp_path, list(MANIFEST["permissions"]["api"]) + ["/apps/full-app/api/"], True)
    assert not any(r == "PERM-002" and "/apps/full-app" in msg for r, msg in found)


def test_own_backend_path_via_sdk_must_be_declared(tmp_path):
    found = _own_backend(tmp_path, list(MANIFEST["permissions"]["api"]), True)
    assert any(r == "PERM-001" and "/apps/full-app/api/notes" in msg for r, msg in found)


def test_trailing_slash_entry_does_not_cover_sdk_calls(tmp_path):
    # Crew refused Locket with "Declared: [/apps/locket/api/]": the SDK keeps the trailing slash.
    base = list(MANIFEST["permissions"]["api"])
    (tmp_path / "a").mkdir()
    (tmp_path / "b").mkdir()
    bad = _own_backend(tmp_path / "a", base + ["/apps/full-app/api/"], True)
    assert any(r == "PERM-001" and "/apps/full-app/api/notes" in msg for r, msg in bad)
    good = _own_backend(tmp_path / "b", base + ["/apps/full-app/api"], True)
    assert not any(r == "PERM-001" and "/apps/full-app" in msg for r, msg in good)


def test_sdk_covers_matches_the_page_sdk():
    from validator.checks.permissions import sdk_covers
    assert sdk_covers("/api/chat", "/api/chat") and sdk_covers("/api/chat", "/api/chat/slots")
    assert not sdk_covers("/api/chat", "/api/chatter") and not sdk_covers("/api/chat/", "/api/chat/slots")
    assert sdk_covers("/api/chat/*", "/api/chat") and sdk_covers("/api/ch*", "/api/chatter")
    assert sdk_covers("=/api/models", "/api/models") and not sdk_covers("=/api/models", "/api/models/x")


def test_own_backend_path_via_plain_fetch_needs_no_entry(tmp_path):
    found = _own_backend(tmp_path, list(MANIFEST["permissions"]["api"]), False)
    assert not any(r == "PERM-001" and "/apps/full-app" in msg for r, msg in found)


def test_sec_002_skips_conjure_report(tmp_path):
    # The report quotes an earlier finding ("placeholder 'sample-agent'"); it must not fail the next round.
    files = dict(FILES)
    files["CONJURE_REPORT.md"] = "| SEC-002 | app.json | placeholder 'sample-" + "agent' on line 9 |\n"
    assert "SEC-002" not in {x["rule"] for x in validate(build(tmp_path, MANIFEST, files))}


def test_agent_003_passes_with_an_http_capable_tool(tmp_path):
    files = dict(FILES)
    files["agents/helper.json"] = json.dumps({"name": "helper", "description": "d", "tools": ["@tools"],
                                              "prompt": "Call GET /api/status through your tools."})
    rules = {x["rule"] for x in validate(build(tmp_path, MANIFEST, files))}
    assert "AGENT-003" not in rules


def test_agent_003_ignores_prompts_without_api_paths(tmp_path):
    files = dict(FILES)
    files["agents/helper.json"] = json.dumps({"name": "helper", "description": "d", "tools": [],
                                              "prompt": "Summarise the user's day. See docs/api/guide for style."})
    assert "AGENT-003" not in {x["rule"] for x in validate(build(tmp_path, MANIFEST, files))}
