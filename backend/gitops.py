"""The only git calls the backend makes: init, add and commit inside a generated app.

Identity is passed per command (-c user.name/user.email); global git config is never changed.
"""

import subprocess
from pathlib import Path

IDENTITY = ["-c", "user.name=Conjure", "-c", "user.email=conjure@localhost"]


def _git(src, *args, timeout=60):
    proc = subprocess.run(["git", *IDENTITY, *args], cwd=str(src), capture_output=True, text=True, timeout=timeout)
    return proc.returncode, (proc.stdout + proc.stderr).strip()


def commit_all(src, message):
    """Initialise the repo if needed and commit everything. Returns (ok, output)."""
    src = Path(src)
    if not (src / ".git").exists():
        code, out = _git(src, "init", "-q")
        if code != 0:
            return False, out
    code, out = _git(src, "add", "-A")
    if code != 0:
        return False, out
    code, out = _git(src, "commit", "-q", "-m", message)
    if code != 0 and "nothing to commit" in out:
        return True, "nothing to commit"
    return code == 0, out
