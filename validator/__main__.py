"""python3 -m validator <app_dir> [--json] [--only RULE,...]

Exit 0 when there are no error findings, 1 when there are, 2 on bad input.
"""

import argparse
import json
import sys
from pathlib import Path

from .core import has_errors, validate


def main(argv=None):
    ap = argparse.ArgumentParser(prog="python3 -m validator", description="Check a Crew app against the Pact.")
    ap.add_argument("app_dir")
    ap.add_argument("--json", action="store_true", help="print findings as JSON")
    ap.add_argument("--only", help="comma-separated rule ids to report")
    args = ap.parse_args(argv)
    root = Path(args.app_dir)
    if not root.is_dir():
        print(f"validator: {args.app_dir} is not a directory", file=sys.stderr)
        return 2
    only = set(args.only.split(",")) if args.only else None
    findings = validate(root, only)
    if args.json:
        print(json.dumps(findings, indent=2, sort_keys=True))
    else:
        for f in findings:
            print(f"{f['severity'].upper():7} {f['rule']:10} {f['path']}: {f['message']}")
        errors = sum(1 for f in findings if f["severity"] == "error")
        warnings = len(findings) - errors
        print(f"{errors} error(s), {warnings} warning(s)")
    return 1 if has_errors(findings) else 0


if __name__ == "__main__":
    sys.exit(main())
