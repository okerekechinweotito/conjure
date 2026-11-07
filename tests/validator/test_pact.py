import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "backend"))

RULES = json.loads((ROOT / "pact" / "rules.json").read_text())["rules"]
INGREDIENTS = {
    "skill", "agent", "sop", "cron", "command", "ui-page", "panel-tab", "session-control",
    "file-menu", "backend", "backend-hooks", "mcp", "setup", "config-schema", "dependencies",
    "store-art", "self-managed", "client-install", "native-launcher",
}


def slugify(heading):
    s = re.sub(r"[^a-z0-9 -]", "", heading.lower().strip())
    return re.sub(r"-{2,}", "-", s.replace(" ", "-")).strip("-")


def anchors(path):
    return {slugify(m.group(1)) for m in re.finditer(r"^#{1,6}\s+(.+)$", path.read_text(), re.M)}


def test_ids_unique_and_well_formed():
    ids = [r["id"] for r in RULES]
    assert len(ids) == len(set(ids))
    assert all(re.match(r"^[A-Z]+-([0-9]{3}|[A-Z]+)$", i) for i in ids), ids


def test_fields_and_values():
    for r in RULES:
        assert set(r) == {"id", "statement", "severity", "source", "appliesTo", "checker", "auto"}, r["id"]
        assert r["severity"] in ("error", "warning")
        assert r["checker"] in ("validator", "taste", "review")
        assert r["auto"] == (r["checker"] != "review")
        assert r["statement"].strip()


def test_every_source_file_and_section_exists():
    for r in RULES:
        path, _, anchor = r["source"].partition("#")
        f = ROOT / path
        assert f.exists(), (r["id"], path)
        assert path.startswith(("docs/crew/", "docs/house-rules.md"))
        assert anchor in anchors(f), (r["id"], anchor)


def test_applies_to_known_ingredients():
    for r in RULES:
        for a in r["appliesTo"]:
            assert a == "*" or a in INGREDIENTS, (r["id"], a)


def test_required_coverage_from_requirement_7_2():
    ids = {r["id"] for r in RULES}
    needed = {"MAN-001", "MAN-002", "MAN-003", "PATH-001", "CRON-001", "CRON-002", "UI-001",
              "PANEL-001", "SESS-001", "FILE-001", "CMD-002", "CMD-003", "SKILL-001", "PKG-001",
              "PKG-002", "PKG-003", "BE-001", "HOOK-001", "BE-004", "PERM-001", "SETUP-002",
              "STORE-001", "DOC-001"}
    assert needed <= ids
