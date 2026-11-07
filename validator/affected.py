"""python3 -m validator.affected <docs file>

Print the Pact rules whose source is the given docs file, so a changed docs page
can be reviewed against the rules taken from it.
"""

import sys

from .pact import ROOT, load_rules


def affected(doc_path, rules_file=None):
    p = doc_path.replace("\\", "/")
    try:
        from pathlib import Path

        p = Path(p).resolve().relative_to(ROOT).as_posix() if Path(p).is_absolute() else p
    except ValueError:
        pass
    return [r for r in load_rules(rules_file).values() if r["source"].split("#", 1)[0] == p]


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    if not argv:
        # No file named (for example a Kiro IDE hook that passes no path): summarise all sources.
        counts = {}
        for r in load_rules().values():
            src = r["source"].split("#", 1)[0]
            counts[src] = counts.get(src, 0) + 1
        print("Pact rules per docs file (re-check any you changed):")
        for src in sorted(counts):
            print(f"  {counts[src]:3}  {src}")
        return 0
    if len(argv) != 1:
        print("usage: python3 -m validator.affected [<docs file>]", file=sys.stderr)
        return 2
    rules = sorted(affected(argv[0]), key=lambda r: r["id"])
    if not rules:
        print(f"No Pact rules cite {argv[0]}.")
        return 0
    print(f"Review these Pact rules, sourced from {argv[0]}:")
    for r in rules:
        print(f"  {r['id']:10} {r['statement']}  ({r['source']})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
