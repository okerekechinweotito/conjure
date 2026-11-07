"""Load the Pact and keep the registry that maps rule ids to check functions."""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RULES_FILE = ROOT / "pact" / "rules.json"

# rule id -> check function. A function may serve several rule ids.
REGISTRY = {}


def load_rules(path=None):
    data = json.loads(Path(path or RULES_FILE).read_text())
    return {r["id"]: r for r in data["rules"]}


def check(*rule_ids):
    """Decorator: register a check function for one or more rule ids.

    The function receives an ``AppContext`` and yields ``(rule_id, path, message)``.
    """

    def wrap(fn):
        for rid in rule_ids:
            if rid in REGISTRY:
                raise ValueError(f"rule {rid} registered twice")
            REGISTRY[rid] = fn
        fn.rule_ids = rule_ids
        return fn

    return wrap


def slugify(heading):
    """Heading slug used in Pact ``source`` anchors."""
    s = re.sub(r"[^a-z0-9 -]", "", heading.lower().strip())
    return re.sub(r"-{2,}", "-", s.replace(" ", "-")).strip("-")
