"""Hook: the Spellbook, the README and the spec name the same spells in the same order.

Usage: python3 scripts/spell_sync.py [changed-file]

Spells were renamed and reordered several times (Epitaph, Pumpkin Snake, Grave Serpent),
and each time an old name or order stayed behind in the README or in requirement 16.1.
This reads spells/*.json (sorted by ``order``) and checks the README spell list and the
"in this order:" line of the spec against it. Standard library only; runs on Python 3.9.
"""

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SPEC = ".kiro/specs/i-want-to-build-conjure/requirements.md"
README_ITEM = re.compile(r"^\s+- \*\*([^*]+)\*\*:")
ORDER_LINE = re.compile(r"in this order: ((?:`[a-z0-9-]+`(?:, | and |,? and )?)+)")


def spells(root=ROOT):
    files = sorted((Path(root) / "spells").glob("*.json"))
    data = [json.loads(p.read_text()) for p in files]
    return sorted(data, key=lambda s: s.get("order", 999))


def readme_names(root=ROOT):
    """Spell names in the README list that follows the 'Spellbook holds' line."""
    lines = (Path(root) / "README.md").read_text().splitlines()
    out, inside = [], False
    for line in lines:
        if "Spellbook holds" in line:
            inside = True
            continue
        if inside:
            m = README_ITEM.match(line)
            if not m:
                break
            out.append(m.group(1).strip())
    return out


def spec_ids(root=ROOT):
    m = ORDER_LINE.search((Path(root) / SPEC).read_text())
    return re.findall(r"`([a-z0-9-]+)`", m.group(1)) if m else []


def problems(root=ROOT):
    book = spells(root)
    ids = [s["id"] for s in book]
    names = [s["name"] for s in book]
    out = []
    orders = [s.get("order") for s in book]
    if len(set(orders)) != len(orders):
        out.append(f"two spells share an order value: {orders}")
    got = readme_names(root)
    if got != names:
        out.append(f"README lists {got}; the Spellbook is {names}")
    got = spec_ids(root)
    if got != ids:
        out.append(f"{SPEC} says the order is {got}; the Spellbook is {ids}")
    return out


def main(argv=None):
    found = problems()
    for p in found:
        print(f"spell-sync: {p}")
    if not found:
        print("spell-sync: README and spec match the Spellbook")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
