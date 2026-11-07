"""Shared helpers for the repo hooks: hook list, glob matching, log path.

Standard library only; runs on Python 3.9.
"""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HOOKS_FILE = ROOT / "scripts" / "hooks.json"
LOG_FILE = ROOT / ".kiro" / "hook-runs.jsonl"


def load_hooks(path=None):
    """Return the list of hook dicts: {id, description, patterns, command}."""
    data = json.loads(Path(path or HOOKS_FILE).read_text())
    return data["hooks"]


def find_hook(hook_id, path=None):
    for hook in load_hooks(path):
        if hook["id"] == hook_id:
            return hook
    return None


def glob_to_regex(pattern):
    """Translate a glob with ``**`` support into an anchored regex.

    ``**/`` matches zero or more directories, ``**`` matches anything,
    ``*`` matches within one path segment, ``?`` one non-slash character.
    """
    i, out = 0, []
    while i < len(pattern):
        if pattern.startswith("**/", i):
            out.append("(?:.*/)?")
            i += 3
        elif pattern.startswith("**", i):
            out.append(".*")
            i += 2
        elif pattern[i] == "*":
            out.append("[^/]*")
            i += 1
        elif pattern[i] == "?":
            out.append("[^/]")
            i += 1
        else:
            out.append(re.escape(pattern[i]))
            i += 1
    return re.compile("^" + "".join(out) + "$")


def relative_to_root(file_path, root=None):
    """Return a POSIX path relative to the repo root, or None if outside it."""
    root = Path(root or ROOT).resolve()
    p = Path(file_path)
    if not p.is_absolute():
        p = root / p
    try:
        return p.resolve().relative_to(root).as_posix()
    except ValueError:
        return None


def matches(hook, rel_path):
    return any(glob_to_regex(pat).match(rel_path) for pat in hook["patterns"])
