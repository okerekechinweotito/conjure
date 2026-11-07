import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from backend import ingredients  # noqa: E402

SPELLS = [json.loads(p.read_text()) for p in sorted((ROOT / "spells").glob("*.json"))]


def test_at_least_six_spells_with_required_fields():
    assert len(SPELLS) >= 6
    for s in SPELLS:
        assert {"id", "name", "summary", "description", "ingredients", "options", "showcase"} <= set(s), s.get("id")
        assert s["name"].strip() and s["summary"].strip() and len(s["description"]) > 40


def test_ingredients_are_valid_ids_and_needs_are_met():
    for s in SPELLS:
        for i in s["ingredients"]:
            assert i in ingredients.BY_ID, (s["id"], i)
        full, added = ingredients.with_needs(s["ingredients"])
        assert not added, (s["id"], added)


def test_spells_cover_every_full_ingredient():
    used = {i for s in SPELLS for i in s["ingredients"]}
    assert set(ingredients.ids(ingredients.FULL)) <= used, set(ingredients.ids(ingredients.FULL)) - used


def test_no_spell_uses_a_locked_cupboard_ingredient():
    unchecked = set(ingredients.ids(ingredients.UNCHECKED))
    assert not any(set(s["ingredients"]) & unchecked for s in SPELLS)


def test_showcase_spells():
    by_id = {s["id"]: s for s in SPELLS}
    assert set(by_id["graveyard-shift"]["ingredients"]) >= {"agent", "cron", "command"}
    assert set(by_id["haunted-ledger"]["ingredients"]) >= {"ui-page", "backend", "mcp"}
    assert by_id["graveyard-shift"]["showcase"] and by_id["haunted-ledger"]["showcase"]


def test_needs_add_backend_for_file_menu():
    full, added = ingredients.with_needs(["file-menu"])
    assert "backend" in full and "backend" in added
    assert ingredients.scaffold_flags(["ui-page", "cron", "backend"]) == ["--backend", "--cron", "--ui"]
