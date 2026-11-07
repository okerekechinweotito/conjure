"""Run one repo hook and append a line to .kiro/hook-runs.jsonl.

Usage: python3 scripts/hook_run.py <hook-id> [--file PATH] [--event EVENT]

Every hook (Kiro IDE ``.kiro/hooks/*.kiro.hook`` and the Kiro CLI dev agent's
``postToolUse`` hook) goes through this wrapper, so one log proves which hooks
fired. Only metadata is logged: no output, file contents or environment.
"""

import argparse
import datetime
import fcntl
import json
import subprocess
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hooklib  # noqa: E402

EVENTS = ("fileEdited", "postToolUse", "manual")


def build_command(hook, file_rel):
    cmd = []
    for part in hook["command"]:
        if part == "python3":
            part = sys.executable
        if "{file}" in part:
            if not file_rel:
                continue
            part = part.replace("{file}", file_rel)
        cmd.append(part)
    return cmd


def append_log(entry, log_file):
    """Append one JSON line under an exclusive lock. Returns True on success."""
    try:
        log_file.parent.mkdir(parents=True, exist_ok=True)
        with open(log_file, "a") as fh:
            fcntl.flock(fh, fcntl.LOCK_EX)
            try:
                fh.write(json.dumps(entry, sort_keys=True) + "\n")
            finally:
                fcntl.flock(fh, fcntl.LOCK_UN)
        return True
    except OSError as exc:
        print(f"hook_run: warning: could not write hook log: {exc}", file=sys.stderr)
        return False


def run(hook_id, file_path=None, event="manual", hooks_file=None, log_file=None, root=None):
    root = Path(root or hooklib.ROOT)
    log_file = Path(log_file or hooklib.LOG_FILE)
    hook = hooklib.find_hook(hook_id, hooks_file)
    if hook is None:
        print(f"hook_run: unknown hook id {hook_id!r}", file=sys.stderr)
        return 2
    file_rel = hooklib.relative_to_root(file_path, root) if file_path else None
    started = time.monotonic()
    try:
        proc = subprocess.run(build_command(hook, file_rel), cwd=str(root), timeout=600)
        code = proc.returncode
        result = "pass" if code == 0 else "fail"
    except (OSError, subprocess.SubprocessError) as exc:
        print(f"hook_run: could not run hook {hook_id}: {exc}", file=sys.stderr)
        code, result = 1, "error"
    entry = {
        "at": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "hook": hook_id,
        "event": event,
        "file": file_rel,
        "result": result,
        "ms": int((time.monotonic() - started) * 1000),
    }
    append_log(entry, log_file)
    return code


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("hook_id")
    ap.add_argument("--file")
    ap.add_argument("--event", default="manual", choices=EVENTS)
    args = ap.parse_args(argv)
    return run(args.hook_id, args.file, args.event)


if __name__ == "__main__":
    sys.exit(main())
