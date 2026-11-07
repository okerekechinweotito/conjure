"""Summarise .kiro/hook-runs.jsonl per hook, listing hooks that never fired.

Usage: python3 scripts/hook_report.py [--markdown]
"""

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hooklib  # noqa: E402


def summarise(hooks_file=None, log_file=None):
    ids = [h["id"] for h in hooklib.load_hooks(hooks_file)]
    stats = {i: {"runs": 0, "last": None, "pass": 0, "fail": 0, "error": 0} for i in ids}
    log_file = Path(log_file or hooklib.LOG_FILE)
    if log_file.exists():
        for line in log_file.read_text().splitlines():
            try:
                entry = json.loads(line)
            except ValueError:
                continue
            s = stats.get(entry.get("hook"))
            if s is None:
                continue
            s["runs"] += 1
            s["last"] = max(s["last"] or "", entry.get("at", ""))
            if entry.get("result") in ("pass", "fail", "error"):
                s[entry["result"]] += 1
    return stats


def render(stats, markdown=False):
    rows = []
    for hook_id, s in stats.items():
        last = s["last"] or "never fired"
        rows.append((hook_id, str(s["runs"]), last, str(s["pass"]), str(s["fail"] + s["error"])))
    header = ("Hook", "Runs", "Last run", "Pass", "Fail")
    if markdown:
        lines = ["| " + " | ".join(header) + " |", "|" + "---|" * len(header)]
        lines += ["| " + " | ".join(r) + " |" for r in rows]
        return "\n".join(lines)
    widths = [max(len(x) for x in col) for col in zip(header, *rows)]
    fmt = "  ".join("{:<%d}" % w for w in widths)
    return "\n".join(fmt.format(*r) for r in [header] + rows)


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--markdown", action="store_true")
    args = ap.parse_args(argv)
    print(render(summarise(), args.markdown))
    return 0


if __name__ == "__main__":
    sys.exit(main())
