"""Ask the owner to pick a folder with the system's own folder dialog (for "Copy source").

A browser page cannot hand back a real folder path, so the backend opens the native dialog on
the Crew host: AppleScript's ``choose folder`` on macOS, ``zenity`` or ``kdialog`` on Linux.
List arguments, a timeout, no shell. The dialog only returns a path; nothing is written here.
"""

import shutil
import subprocess
import sys
from pathlib import Path

TIMEOUT_S = 180


def _command():
    if sys.platform == "darwin" and shutil.which("osascript"):
        script = 'POSIX path of (choose folder with prompt "Copy the app source into this folder")'
        return ["osascript", "-e", script]
    if shutil.which("zenity"):
        return ["zenity", "--file-selection", "--directory", "--title=Copy the app source into this folder"]
    if shutil.which("kdialog"):
        return ["kdialog", "--getexistingdirectory", str(Path.home())]
    return None


def presets():
    """Common places, shown as one-click choices beside the dialog button."""
    home = Path.home()
    out = []
    for name in ("Desktop", "Documents", "Projects", "Developer", "code"):
        p = home / name
        if p.is_dir():
            out.append({"label": name, "path": str(p)})
    out.append({"label": "Home", "path": str(home)})
    return out


def pick(runner=subprocess.run):
    """Return {"path": ...}, {"cancelled": True}, or {"unsupported": True}."""
    argv = _command()
    if argv is None:
        return {"unsupported": True}
    try:
        proc = runner(argv, capture_output=True, text=True, timeout=TIMEOUT_S)
    except subprocess.TimeoutExpired:
        return {"cancelled": True}
    path = (proc.stdout or "").strip()
    if proc.returncode != 0 or not path:
        return {"cancelled": True}
    return {"path": path.rstrip("/") or "/"}
