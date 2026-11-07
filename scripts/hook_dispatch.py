"""Kiro CLI postToolUse hook: map a written file to the repo hooks that should run.

Reads the hook event JSON on stdin, takes the written path from ``tool_input``,
and runs ``hook_run.py`` for each hook in scripts/hooks.json whose patterns match.
Always exits 0 so a hook failure never blocks the agent; results are in the log.
"""

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hook_run  # noqa: E402
import hooklib  # noqa: E402

PATH_KEYS = ("path", "file_path", "filePath", "target")


def written_paths(event):
    tool_input = event.get("tool_input") or event.get("toolInput") or {}
    if isinstance(tool_input, str):
        try:
            tool_input = json.loads(tool_input)
        except ValueError:
            return []
    paths = []
    for key in PATH_KEYS:
        value = tool_input.get(key)
        if isinstance(value, str):
            paths.append(value)
    for value in tool_input.get("paths") or []:
        if isinstance(value, str):
            paths.append(value)
    return paths


def dispatch(event, hooks_file=None, log_file=None, root=None, runner=None):
    """Return a list of (hook_id, rel_path) that were run."""
    runner = runner or hook_run.run
    ran = []
    for raw in written_paths(event):
        rel = hooklib.relative_to_root(raw, root)
        if rel is None:
            continue
        for hook in hooklib.load_hooks(hooks_file):
            if hooklib.matches(hook, rel):
                runner(hook["id"], rel, "postToolUse", hooks_file=hooks_file, log_file=log_file, root=root)
                ran.append((hook["id"], rel))
    return ran


def main():
    try:
        event = json.loads(sys.stdin.read() or "{}")
    except ValueError:
        return 0
    dispatch(event)
    return 0


if __name__ == "__main__":
    sys.exit(main())
