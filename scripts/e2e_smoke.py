"""End-to-end smoke test of an installed Conjure (task 25).

Usage: python3 scripts/e2e_smoke.py

1. Reads `kirocrew app list`; if Conjure is missing or disabled, tries to install and
   enable it from this repo. Crew refuses that from non-owner shells, so the script
   then prints the owner steps and exits 2.
2. Confirms `kirocrew app info conjure` reports it enabled.
3. Finds the running backend process, then checks /health answers 200 and an
   unsigned /api/builds is refused with 401. (No dashboard token is minted: that is
   a credential and agents may not create one.)
4. Prints the page URL to open in the dashboard.
Exit 0 when every step passes.
"""

import json
import re
import shutil
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GATEWAY = "http://127.0.0.1:5476"
OWNER = re.compile(r"local owner", re.I)


def crew(*args, timeout=120):
    exe = shutil.which("kirocrew") or "kirocrew"
    p = subprocess.run([exe, *args], capture_output=True, text=True, timeout=timeout)
    return p.returncode, p.stdout + p.stderr


def status():
    _, out = crew("app", "list")
    for line in out.splitlines():
        cols = line.split()
        if cols and cols[0] == "conjure":
            return cols[2] if len(cols) > 2 else "installed"
    return None


def owner_steps():
    print("Crew needs you, the owner, to do this step:")
    print(f"  Apps → Discover → Sources (gear) → Install from a local directory → {ROOT}")
    print("  Then Apps → Library → enable Conjure and accept the trust dialog. Re-run this script.")


def main():
    state = status()
    print(f"1. Conjure in app list: {state or 'not installed'}")
    if state != "enabled":
        if state is None:
            code, out = crew("app", "install", str(ROOT), timeout=300)
            if code != 0:
                print("   install refused:", out.strip().splitlines()[-1] if out.strip() else code)
                if OWNER.search(out):
                    owner_steps()
                    return 2
                return 1
        code, out = crew("app", "enable", "conjure")
        if code != 0:
            print("   enable refused:", out.strip().splitlines()[-1] if out.strip() else code)
            if OWNER.search(out):
                owner_steps()
                return 2
            return 1
    code, out = crew("app", "info", "conjure")
    enabled = code == 0 and re.search(r"enabled", out, re.I)
    print(f"2. kirocrew app info: {'enabled' if enabled else 'NOT enabled'}")
    if not enabled:
        return 1
    port = backend_port()
    if not port:
        print("3. backend process not found (is Conjure enabled?)")
        return 1
    health = get(f"http://127.0.0.1:{port}/health")
    unsigned = get(f"http://127.0.0.1:{port}/api/builds")
    ok = health == 200 and unsigned == 401
    print(f"3. backend on 127.0.0.1:{port}: /health -> {health}, unsigned /api/builds -> {unsigned}")
    print(f"4. Open the page in the dashboard: {GATEWAY}/apps/conjure")
    return 0 if ok else 1


def backend_port():
    pids = subprocess.run(["pgrep", "-f", "apps/conjure/backend/server.py"], capture_output=True, text=True).stdout.split()
    for pid in pids:
        out = subprocess.run(["lsof", "-nP", "-a", "-p", pid, "-iTCP", "-sTCP:LISTEN"], capture_output=True, text=True).stdout
        m = re.search(r"127\.0\.0\.1:(\d+) \(LISTEN\)", out)
        if m:
            return int(m.group(1))
    return None


def get(url):
    try:
        with urllib.request.urlopen(url, timeout=5) as r:
            return r.status
    except urllib.error.HTTPError as exc:
        return exc.code
    except (urllib.error.URLError, OSError):
        return None


if __name__ == "__main__":
    sys.exit(main())
