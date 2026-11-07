"""Taste: build and smoke-test a generated app (design section 9).

Every step returns findings shaped like the Inquisitor's, with TASTE-* rule ids.
Every process started here is stopped before the step returns.
"""

import json
import os
import shutil
import signal
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

SEVERITY = {"TASTE-DEP": "warning"}
UI_MODULE_KEYS = (("ui", "pages"), ("contributes", "panelTabs"), ("contributes", "sessionControls"))


def finding(rule, path, message):
    return {"rule": rule, "severity": SEVERITY.get(rule, "error"), "path": path, "message": message}


def _manifest(app):
    try:
        return json.loads((Path(app) / "app.json").read_text())
    except (OSError, ValueError):
        return {}


def _files(app, suffixes, skip=("node_modules", ".git", "__pycache__", ".venv", "dist")):
    app = Path(app)
    for p in sorted(app.rglob("*")):
        if p.is_file() and p.suffix in suffixes and not (set(p.relative_to(app).parts) & set(skip)):
            yield p


def run(argv, cwd, timeout):
    """Run a command with list arguments. Returns (code, output); code None on timeout."""
    try:
        proc = subprocess.run(argv, cwd=str(cwd), capture_output=True, text=True, timeout=timeout)
        return proc.returncode, (proc.stdout + proc.stderr)[-3000:]
    except subprocess.TimeoutExpired:
        return None, f"timed out after {timeout}s"
    except FileNotFoundError as exc:
        return 127, str(exc)


# -- steps ------------------------------------------------------------------

def ui_build(app, runner=run):
    m = _manifest(app)
    if not any((m.get(a) or {}).get(b) for a, b in UI_MODULE_KEYS):
        return []
    ui = Path(app) / "ui"
    if not (ui / "package.json").exists():
        return [finding("TASTE-UI", "ui/package.json", "UI modules are declared but ui/package.json is missing")]
    code, out = runner(["npm", "install", "--no-audit", "--no-fund"], ui, 600)
    if code != 0:
        return [finding("TASTE-UI", "ui", f"npm install failed (environment or dependency problem): {out[-400:]}")]
    code, out = runner(["npm", "run", "build"], ui, 600)
    if code != 0:
        return [finding("TASTE-UI", "ui", f"npm run build failed: {out[-600:]}")]
    bundles = []
    if (m.get("ui") or {}).get("entry"):
        bundles.append(m["ui"]["entry"])
    for a, b, key in (("ui", "pages", "entryPoint"), ("contributes", "panelTabs", "entry"), ("contributes", "sessionControls", "entryPoint")):
        for item in (m.get(a) or {}).get(b) or []:
            if isinstance(item, dict) and item.get(key):
                bundles.append(item[key])
    return [finding("TASTE-UI", f"ui/{b}", "build did not produce this bundle") for b in bundles if not (ui / b).exists()]


def python_compile(app):
    out = []
    for p in _files(app, {".py"}):
        try:
            compile(p.read_bytes(), str(p), "exec", dont_inherit=True)
        except (SyntaxError, ValueError) as exc:
            line = getattr(exc, "lineno", None)
            out.append(finding("TASTE-PY", p.relative_to(app).as_posix(), f"line {line}: {exc.msg if hasattr(exc, 'msg') else exc}"))
    return out


def node_parse(app, runner=run):
    m = _manifest(app)
    ep = (m.get("backend") or {}).get("entryPoint") or ""
    if not ep.endswith((".js", ".mjs", ".cjs")):
        return []
    out = []
    base = Path(app) / Path(ep).parent
    for p in _files(base, {".js", ".mjs", ".cjs"}):
        code, msg = runner(["node", "--check", str(p)], app, 60)
        if code != 0:
            out.append(finding("TASTE-NODE", p.relative_to(app).as_posix(), msg.strip()[-300:]))
    return out


def _free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def _get(url, timeout=2):
    try:
        with urllib.request.urlopen(url, timeout=timeout) as r:
            return r.status
    except urllib.error.HTTPError as exc:
        return exc.code
    except (urllib.error.URLError, OSError):
        return None


def _stop(proc):
    if proc.poll() is not None:
        return
    proc.send_signal(signal.SIGTERM)
    try:
        proc.wait(5)
    except subprocess.TimeoutExpired:
        proc.kill()
        proc.wait(5)


def backend_smoke(app, wait_s=20):
    m = _manifest(app)
    be = m.get("backend") or {}
    ep = be.get("entryPoint")
    if not ep:
        return []
    if ep.endswith((".js", ".mjs", ".cjs")) or be.get("type") == "node":
        argv = ["node", ep]
    elif ep.endswith(".py"):
        argv = [sys.executable, ep]
    else:
        argv = [sys.executable, "-m", ep]
    port = _free_port()
    env = dict(os.environ, PORT=str(port), KIROCREW_APP_NAME=m.get("name", "app"),
               KIROCREW_PROXY_SECRET="conjure-taste-secret", NODE_ENV="production")
    health = be.get("healthCheck") or "/health"
    try:
        proc = subprocess.Popen(argv, cwd=str(app), env=env, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    except OSError as exc:
        return [finding("TASTE-BE", ep, f"backend could not start: {exc}")]
    try:
        deadline = time.monotonic() + wait_s
        status = None
        while time.monotonic() < deadline:
            if proc.poll() is not None:
                err = proc.stderr.read().decode(errors="replace")[-400:] if proc.stderr else ""
                return [finding("TASTE-BE", ep, f"backend exited with code {proc.returncode}: {err}")]
            status = _get(f"http://127.0.0.1:{port}{health}")
            if status == 200:
                break
            time.sleep(0.3)
        if status != 200:
            return [finding("TASTE-BE", ep, f"health check {health} did not answer 200 within {wait_s}s")]
        unsigned = _get(f"http://127.0.0.1:{port}/api/conjure-taste-probe")
        if unsigned != 401:
            return [finding("TASTE-BE", ep, f"an unsigned request got {unsigned}, expected 401")]
        return []
    finally:
        _stop(proc)


def mcp_smoke(app, planned_tools=None, timeout=30):
    servers = _manifest(app).get("mcpServers") or {}
    out = []
    for name, entry in sorted(servers.items()):
        if not isinstance(entry, dict) or not entry.get("command"):
            continue  # url servers are not started locally
        cmd = entry["command"]
        argv = [sys.executable if cmd in ("python3", "python") else cmd, *entry.get("args", [])]
        msgs = [
            {"jsonrpc": "2.0", "id": 1, "method": "initialize",
             "params": {"protocolVersion": "2024-11-05", "capabilities": {}, "clientInfo": {"name": "conjure-taste", "version": "1"}}},
            {"jsonrpc": "2.0", "method": "notifications/initialized"},
            {"jsonrpc": "2.0", "id": 2, "method": "tools/list"},
        ]
        stdin = "".join(json.dumps(x) + "\n" for x in msgs)
        try:
            proc = subprocess.run(argv, cwd=str(app), input=stdin, capture_output=True, text=True, timeout=timeout,
                                  env=dict(os.environ, **(entry.get("env") or {})))
        except subprocess.TimeoutExpired:
            out.append(finding("TASTE-MCP", f"mcpServers.{name}", f"no reply within {timeout}s after stdin closed"))
            continue
        except OSError as exc:
            out.append(finding("TASTE-MCP", f"mcpServers.{name}", f"server could not start: {exc}"))
            continue
        replies = {}
        for line in proc.stdout.splitlines():
            try:
                msg = json.loads(line)
                replies[msg.get("id")] = msg
            except ValueError:
                continue
        tools = [t.get("name") for t in ((replies.get(2) or {}).get("result") or {}).get("tools", [])]
        if 1 not in replies or 2 not in replies:
            out.append(finding("TASTE-MCP", f"mcpServers.{name}", "server did not answer initialize and tools/list"))
            continue
        missing = sorted(set(planned_tools or []) - set(tools))
        if missing:
            out.append(finding("TASTE-MCP", f"mcpServers.{name}", f"planned tools missing: {', '.join(missing)}"))
    return out


def shell_syntax(app, runner=run):
    m = _manifest(app)
    scripts = [(f"setup.{k}", v) for k, v in sorted((m.get("setup") or {}).items()) if k.startswith("on") and isinstance(v, str) and v]
    ci = ((m.get("platform") or {}).get("clientInstall") or {})
    scripts += [(f"platform.clientInstall.{k}", v) for k, v in sorted(ci.items()) if isinstance(v, str) and v]
    out = []
    for label, script in scripts:
        code, msg = runner(["bash", "-n", "-c", script], app, 10)
        if code != 0:
            out.append(finding("TASTE-SH", label, msg.strip()[-300:] or "bash -n failed"))
    return out


def dependency_probe(app):
    cmds = (_manifest(app).get("dependencies") or {}).get("commands") or []
    return [finding("TASTE-DEP", "app.json", f"required command '{c}' is not on PATH") for c in cmds if not shutil.which(c)]


def run_all(app, planned_tools=None, runner=run):
    """Run every Taste step in order. UI build first so later steps see built files."""
    findings = []
    findings += ui_build(app, runner)
    findings += python_compile(app)
    findings += node_parse(app, runner)
    if not any(f["rule"] == "TASTE-PY" for f in findings):
        findings += backend_smoke(app)
        findings += mcp_smoke(app, planned_tools)
    findings += shell_syntax(app, runner)
    findings += dependency_probe(app)
    return sorted(findings, key=lambda f: (f["rule"], f["path"], f["message"]))
