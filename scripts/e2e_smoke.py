"""End-to-end smoke test of an installed Conjure (task 25).

Usage: python3 scripts/e2e_smoke.py

1. Reads `kirocrew app list`; if Conjure is missing or disabled, tries to install and
   enable it from this repo. Crew refuses that from non-owner shells, so the script
   then prints the owner steps and exits 2.
2. Confirms `kirocrew app info conjure` reports it enabled.
3. Calls the backend through the gateway proxy at /apps/conjure/api/health, using the
   dashboard token from `kirocrew token` when one is printed.
4. Prints the page URL.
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


def token():
    _, out = crew("token")
    m = re.search(r"token=([A-Za-z0-9._\-]+)", out)
    return m.group(1) if m else None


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
    req = urllib.request.Request(f"{GATEWAY}/apps/conjure/api/health")
    t = token()
    if t:
        req.add_header("Authorization", f"Bearer {t}")
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            body = json.loads(r.read() or b"{}")
            ok = r.status == 200 and body.get("status") == "ok"
    except (urllib.error.URLError, ValueError) as exc:
        print(f"3. health through the gateway failed: {exc}")
        return 1
    print(f"3. health through the gateway: {'ok' if ok else 'unexpected answer'}")
    print(f"4. Open the page: {GATEWAY}/apps/conjure")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
