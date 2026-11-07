"""Throwaway spike probe for design section 16 (task 1).

Usage: python3 scripts/spike_probe.py <out_dir>
Writes a tiny Crew app named ``conjure-probe`` into <out_dir>. When installed and
enabled, its backend records what an app backend may do (CLI subprocess, app
token, chat slot create/send, agent binding) into its data dir as probe.json.
"""

import json
import sys
from pathlib import Path

APP = "conjure-probe"

SERVER = r'''
import asyncio, hashlib, hmac, json, os, shutil, subprocess, time, traceback
from pathlib import Path
from aiohttp import web, ClientSession

APP = "conjure-probe"
ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
DATA.mkdir(exist_ok=True)
OUT = DATA / "probe.json"
RESULT = {"started": time.time(), "steps": {}}
SECRET = os.environ.get("KIROCREW_PROXY_SECRET", "")
ORIGIN = os.environ.get("KIROCREW_GATEWAY_ORIGIN", "")

def save():
    OUT.write_text(json.dumps(RESULT, indent=2, default=str))

def step(name, value):
    RESULT["steps"][name] = value
    save()

def verify(request, body):
    hdr = request.headers.get("X-KiroCrew-Proxy", "")
    if ":" not in hdr or not SECRET:
        return False, "no header or secret"
    ts, sig = hdr.split(":", 1)
    target = request.raw_path
    msg = f"{ts}:{request.method}:{target}:{hashlib.sha256(body or b'').hexdigest()}"
    exp = hmac.new(SECRET.encode(), msg.encode(), hashlib.sha256).hexdigest()
    return hmac.compare_digest(exp.encode(), sig.encode()), target

async def health(_):
    return web.json_response({"ok": True})

async def echo(request):
    body = await request.read()
    ok, target = verify(request, body)
    step("proxy_echo", {"verified": ok, "target": target, "headers": sorted(request.headers.keys())})
    return web.json_response({"verified": ok, "target": target})

async def probe():
    await asyncio.sleep(2)
    step("env_names", sorted(k for k in os.environ if k.startswith(("KIROCREW", "PORT", "PATH", "HOME"))))
    step("path", os.environ.get("PATH", ""))
    step("origin", ORIGIN)
    kc = shutil.which("kirocrew")
    step("which_kirocrew", kc)
    for args in (["app", "list"], ["app", "info", "conjure-probe"]):
        try:
            p = subprocess.run([kc or "kirocrew", *args], capture_output=True, text=True, timeout=60)
            step("cli_" + "_".join(args), {"rc": p.returncode, "out": p.stdout[-800:], "err": p.stderr[-800:]})
        except Exception as e:
            step("cli_" + "_".join(args), {"error": repr(e)})
    secret = (ROOT / ".app_secret").read_text().strip() if (ROOT / ".app_secret").exists() else ""
    step("app_secret_present", bool(secret))
    try:
        async with ClientSession() as s:
            r = await s.post(f"{ORIGIN}/api/apps/{APP}/token", headers={"X-App-Secret": secret})
            tok = (await r.json()).get("token", "")
            step("token", {"status": r.status, "got": bool(tok)})
            H = {"Authorization": f"Bearer {tok}"}
            r = await s.get(f"{ORIGIN}/api/chat/slots", headers=H)
            step("list_slots", {"status": r.status, "body": (await r.text())[:300]})
            r = await s.post(f"{ORIGIN}/api/chat/slots", headers=H, json={"name": "conjure-probe-1", "agent": "conjure-probe-agent", "title": "Conjure probe"})
            step("create_slot", {"status": r.status, "body": (await r.text())[:600]})
            msg = f"Use fs_write to create the file {DATA}/agent-ok.txt containing the word OK. Do nothing else."
            r = await s.post(f"{ORIGIN}/api/chat", headers=H, json={"slot": "conjure-probe-1", "message": msg, "agent": "conjure-probe-agent"})
            step("send_message", {"status": r.status, "body": (await r.text())[:600]})
            for i in range(60):
                await asyncio.sleep(5)
                if (DATA / "agent-ok.txt").exists():
                    step("agent_wrote_file", {"after_s": (i + 1) * 5})
                    break
            else:
                step("agent_wrote_file", False)
            r = await s.get(f"{ORIGIN}/api/chat/slots/conjure-probe-1", headers=H)
            step("slot_detail", {"status": r.status, "body": (await r.text())[:1500]})
    except Exception:
        step("gateway_error", traceback.format_exc()[-1500:])
    RESULT["done"] = True
    save()

async def on_start(app):
    app["probe"] = asyncio.create_task(probe())

app = web.Application()
app.router.add_get("/health", health)
app.router.add_route("*", "/api/echo", echo)
app.on_startup.append(on_start)
web.run_app(app, host="127.0.0.1", port=int(os.environ.get("PORT", "8799")))
'''


def main(out: str) -> None:
    root = Path(out) / APP
    (root / "backend").mkdir(parents=True, exist_ok=True)
    (root / "agents").mkdir(exist_ok=True)
    (root / "backend" / "server.py").write_text(SERVER)
    (root / "agents" / "probe.json").write_text(json.dumps({
        "name": "conjure-probe-agent",
        "description": "Spike probe agent",
        "prompt": "You are a probe. Do exactly what the message asks.",
        "tools": ["fs_read", "fs_write"],
        "allowedTools": ["fs_read"],
        "toolsSettings": {"fs_write": {"allowedPaths": [f"~/.kiro/crew/apps/{APP}/data/**"]}},
    }, indent=2))
    (root / "app.json").write_text(json.dumps({
        "name": APP, "version": "0.0.1", "displayName": "Conjure Probe",
        "description": "Throwaway spike probe for Conjure", "author": "conjure",
        "agents": ["agents/probe.json"],
        "backend": {"entryPoint": "backend/server.py", "type": "python", "port": "auto", "healthCheck": "/health"},
        "permissions": {"api": ["/api/chat", "/api/apps/conjure-probe"]},
    }, indent=2))
    (root / "README.md").write_text("Spike probe. Safe to uninstall.\n")
    print(root)


if __name__ == "__main__":
    main(sys.argv[1])
