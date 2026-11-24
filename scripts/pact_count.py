"""Hook: every place that says how many rules the Pact holds must say the real number.

Usage: python3 scripts/pact_count.py [changed-file]

The Pact grew from 58 to 61 rules and the README, store copy and docs kept saying 58.
This counts the rules in pact/rules.json and checks each "<N> rules", "<N> automated
checks" and "| Rules | <N> |" in the files people read. Exit 1 lists every stale number.
Standard library only; runs on Python 3.9.
"""

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RULES_FILE = ROOT / "pact" / "rules.json"
# Files that state the rule count to a reader. The spec keeps history, so it is left out.
READ_FILES = ("README.md", "KIRO.md", "docs/house-rules.md", "docs/demo-script.md")
COUNT = re.compile(r"\b(\d{2,3})(\*\*)?\s+(?:of Crew's app-building\s+)?(rules|automated checks)\b")
TABLE = re.compile(r"\|\s*Rules\s*\|\s*(\d+)\s*\|")


def rule_count(root=ROOT):
    return len(json.loads((Path(root) / "pact" / "rules.json").read_text())["rules"])


def _texts(root):
    root = Path(root)
    for rel in READ_FILES:
        p = root / rel
        if p.is_file():
            yield rel, p.read_text(errors="replace")
    manifest = root / "app.json"
    if manifest.is_file():
        m = json.loads(manifest.read_text())
        parts = [m.get("description") or ""] + list(m.get("highlights") or []) + list(m.get("configuration") or [])
        yield "app.json", "\n".join(str(p) for p in parts)
    ui = root / "ui" / "src"
    if ui.is_dir():
        for p in sorted(ui.rglob("*.ts*")):
            if ".test." not in p.name and "/test/" not in p.as_posix():
                yield p.relative_to(root).as_posix(), p.read_text(errors="replace")


def stale(root=ROOT):
    """[(file, line, number found)] for every count that is not the real one."""
    want = rule_count(root)
    out = []
    for rel, text in _texts(root):
        for n, line in enumerate(text.splitlines(), 1):
            for m in list(COUNT.finditer(line)) + list(TABLE.finditer(line)):
                if int(m.group(1)) != want:
                    out.append((rel, n, int(m.group(1))))
    return want, out


def main(argv=None):
    want, bad = stale()
    if not bad:
        print(f"pact-count: every mention says {want} rules")
        return 0
    for rel, line, found in bad:
        print(f"pact-count: {rel}:{line} says {found}; the Pact holds {want} rules")
    return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
