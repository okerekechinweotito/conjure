"""Taste: build and smoke-test a generated app (design section 9).

Every step returns findings shaped like the Inquisitor's, with RUN-* rule ids.
Every process started here is stopped before the step returns.
"""

import json
import os
import shutil
import signal
import socket
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path

SEVERITY = {"RUN-DEP": "warning"}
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


def _nvm_bins(home):
    """Each nvm Node's bin dir, newest version first."""
    root = home / ".nvm" / "versions" / "node"
    try:
        dirs = [d for d in root.iterdir() if (d / "bin" / "node").exists()]
    except OSError:
        return []

    def key(d):
        try:
            return tuple(int(x) for x in d.name.lstrip("v").split("."))
        except ValueError:
            return (0,)

    return [str(d / "bin") for d in sorted(dirs, key=key, reverse=True)]


def tool_path(base=None, home=None):
    """PATH for build steps. Crew starts app backends with PATH=/usr/bin:/bin:/usr/sbin:/sbin, so
    npm and node (Homebrew, nvm, Volta, ...) are missing. Keep the given PATH first, then add the
    usual install places that exist on this machine."""
    home = Path(home) if home else Path.home()
    parts = [p for p in (base if base is not None else os.environ.get("PATH", "")).split(os.pathsep) if p]
    extra = ["/opt/homebrew/bin", "/usr/local/bin", str(home / ".volta" / "bin"), str(home / ".bun" / "bin"),
             str(home / ".local" / "bin"), *_nvm_bins(home), str(home / ".local" / "share" / "fnm" / "aliases" / "default" / "bin")]
    for d in extra:
        if d not in parts and os.path.isdir(d):
            parts.append(d)
    return os.pathsep.join(parts)


def tool_env(**extra):
    """The process env with tool_path() as PATH. An app's own PATH (MCP ``env``) goes first."""
    env = dict(os.environ)
    env.update({str(k): str(v) for k, v in extra.items() if v is not None})
    env["PATH"] = tool_path(env.get("PATH"))
    return env


def _kill_group(proc):
    """Stop ``proc`` and everything it started (npm -> node -> esbuild), not only the direct child."""
    if proc.poll() is not None:
        return
    for sig, wait in ((signal.SIGTERM, 5), (signal.SIGKILL, 5)):
        try:
            os.killpg(proc.pid, sig)
        except (ProcessLookupError, PermissionError, OSError):
            proc.send_signal(sig)
        try:
            proc.wait(wait)
            return
        except subprocess.TimeoutExpired:
            continue


def _communicate(argv, cwd, timeout, env, stdin=None):
    """(code, stdout, stderr) of a command in its own process group; code None on timeout."""
    proc = subprocess.Popen(argv, cwd=str(cwd), env=env, text=True, start_new_session=True,
                            stdin=subprocess.PIPE if stdin is not None else subprocess.DEVNULL,
                            stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    try:
        out, err = proc.communicate(stdin, timeout=timeout)
        return proc.returncode, out, err
    except subprocess.TimeoutExpired:
        _kill_group(proc)
        proc.communicate()
        return None, "", ""


def run(argv, cwd, timeout):
    """Run a command with list arguments. Returns (code, output); code None on timeout."""
    try:
        env = tool_env()
        exe = shutil.which(argv[0], path=env["PATH"]) or argv[0]
        code, out, err = _communicate([exe, *argv[1:]], cwd, timeout, env)
        if code is None:
            return None, f"timed out after {timeout}s"
        return code, (out + err)[-3000:]
    except FileNotFoundError as exc:
        return 127, str(exc)


# -- steps ------------------------------------------------------------------

def ui_build(app, runner=run):
    m = _manifest(app)
    if not any((m.get(a) or {}).get(b) for a, b in UI_MODULE_KEYS):
        return []
    ui = Path(app) / "ui"
    if not (ui / "package.json").exists():
        return [finding("RUN-UI", "ui/package.json", "UI modules are declared but ui/package.json is missing")]
    code, out = runner(["npm", "install", "--no-audit", "--no-fund"], ui, 600)
    if code != 0:
        return [finding("RUN-UI", "ui", f"npm install failed (environment or dependency problem): {out[-400:]}")]
    code, out = runner(["npm", "run", "build"], ui, 600)
    if code != 0:
        return [finding("RUN-UI", "ui", f"npm run build failed: {out[-600:]}")]
    bundles = []
    if (m.get("ui") or {}).get("entry"):
        bundles.append(m["ui"]["entry"])
    for a, b, key in (("ui", "pages", "entryPoint"), ("contributes", "panelTabs", "entry"), ("contributes", "sessionControls", "entryPoint")):
        for item in (m.get(a) or {}).get(b) or []:
            if isinstance(item, dict) and item.get(key):
                bundles.append(item[key])
    return [finding("RUN-UI", f"ui/{b}", "build did not produce this bundle") for b in bundles if not (ui / b).exists()]


def python_compile(app):
    out = []
    for p in _files(app, {".py"}):
        try:
            compile(p.read_bytes(), str(p), "exec", dont_inherit=True)
        except (SyntaxError, ValueError) as exc:
            line = getattr(exc, "lineno", None)
            out.append(finding("RUN-PY", p.relative_to(app).as_posix(), f"line {line}: {exc.msg if hasattr(exc, 'msg') else exc}"))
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
            out.append(finding("RUN-NODE", p.relative_to(app).as_posix(), msg.strip()[-300:]))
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
    _kill_group(proc)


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
    env = tool_env(PORT=str(port), KIROCREW_APP_NAME=m.get("name", "app"),
                   KIROCREW_PROXY_SECRET="conjure-smoke-secret", NODE_ENV="production")
    argv = [shutil.which(argv[0], path=env["PATH"]) or argv[0], *argv[1:]]
    health = be.get("healthCheck") or "/health"
    # stderr goes to a file: an unread pipe fills at about 64 KB and blocks a chatty backend.
    errlog = tempfile.TemporaryFile()
    try:
        proc = subprocess.Popen(argv, cwd=str(app), env=env, stdout=subprocess.DEVNULL, stderr=errlog,
                                start_new_session=True)
    except OSError as exc:
        errlog.close()
        return [finding("RUN-BE", ep, f"backend could not start: {exc}")]
    try:
        deadline = time.monotonic() + wait_s
        status = None
        while time.monotonic() < deadline:
            if proc.poll() is not None:
                errlog.seek(0)
                err = errlog.read().decode(errors="replace")[-400:]
                return [finding("RUN-BE", ep, f"backend exited with code {proc.returncode}: {err}")]
            status = _get(f"http://127.0.0.1:{port}{health}")
            if status == 200:
                break
            time.sleep(0.3)
        if status != 200:
            return [finding("RUN-BE", ep, f"health check {health} did not answer 200 within {wait_s}s")]
        unsigned = _get(f"http://127.0.0.1:{port}/api/conjure-smoke-probe")
        if unsigned != 401:
            return [finding("RUN-BE", ep, f"an unsigned request got {unsigned}, expected 401")]
        return []
    finally:
        _stop(proc)
        errlog.close()


def mcp_smoke(app, planned_tools=None, timeout=30):
    servers = _manifest(app).get("mcpServers") or {}
    if not isinstance(servers, dict):
        return []  # MCP-001 reports the shape
    out = []
    listed = {}  # server -> tool names; planned tools are checked against all servers together
    for name, entry in sorted(servers.items()):
        if not isinstance(entry, dict) or not entry.get("command"):
            continue  # url servers are not started locally
        cmd = entry["command"]
        argv = [sys.executable if cmd in ("python3", "python") else cmd, *entry.get("args", [])]
        msgs = [
            {"jsonrpc": "2.0", "id": 1, "method": "initialize",
             "params": {"protocolVersion": "2024-11-05", "capabilities": {}, "clientInfo": {"name": "conjure-smoke", "version": "1"}}},
            {"jsonrpc": "2.0", "method": "notifications/initialized"},
            {"jsonrpc": "2.0", "id": 2, "method": "tools/list"},
        ]
        stdin = "".join(json.dumps(x) + "\n" for x in msgs)
        extra = entry.get("env") if isinstance(entry.get("env"), dict) else {}
        env = tool_env(**extra)
        args = entry.get("args") if isinstance(entry.get("args"), list) else []
        argv = [shutil.which(argv[0], path=env["PATH"]) or argv[0], *[str(a) for a in args]]
        try:
            code, stdout, _ = _communicate(argv, app, timeout, env, stdin=stdin)
        except OSError as exc:
            out.append(finding("RUN-MCP", f"mcpServers.{name}", f"server could not start: {exc}"))
            continue
        if code is None:
            out.append(finding("RUN-MCP", f"mcpServers.{name}", f"no reply within {timeout}s after stdin closed"))
            continue
        replies = {}
        for line in stdout.splitlines():
            try:
                msg = json.loads(line)
            except ValueError:
                continue
            if isinstance(msg, dict) and "id" in msg:  # logs and notifications on stdout are skipped
                replies[msg["id"]] = msg
        if 1 not in replies or 2 not in replies:
            out.append(finding("RUN-MCP", f"mcpServers.{name}", "server did not answer initialize and tools/list"))
            continue
        result = replies[2].get("result")
        raw = result.get("tools") if isinstance(result, dict) else None
        listed[name] = {t.get("name") for t in raw if isinstance(t, dict)} if isinstance(raw, list) else set()
    if listed:
        missing = sorted(set(planned_tools or []) - set().union(*listed.values()))
        if missing:
            where = "mcpServers." + (next(iter(listed)) if len(listed) == 1 else "*")
            out.append(finding("RUN-MCP", where, f"planned tools missing: {', '.join(missing)}"))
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
            out.append(finding("RUN-SH", label, msg.strip()[-300:] or "bash -n failed"))
    return out


def dependency_probe(app):
    cmds = (_manifest(app).get("dependencies") or {}).get("commands") or []
    path = tool_path()
    return [finding("RUN-DEP", "app.json", f"required command '{c}' is not on PATH") for c in cmds if not shutil.which(c, path=path)]


def run_all(app, planned_tools=None, runner=run):
    """Run every Taste step in order. UI build first so later steps see built files."""
    findings = []
    findings += ui_build(app, runner)
    findings += python_compile(app)
    findings += node_parse(app, runner)
    if not any(f["rule"] == "RUN-PY" for f in findings):
        findings += backend_smoke(app)
        findings += mcp_smoke(app, planned_tools)
    findings += shell_syntax(app, runner)
    findings += dependency_probe(app)
    return sorted(findings, key=lambda f: (f["rule"], f["path"], f["message"]))
