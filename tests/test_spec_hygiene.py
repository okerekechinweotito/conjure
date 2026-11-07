"""Repo hygiene: spec tasks cite requirements, .kiro is committed, steering has front matter."""

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SPEC = ROOT / ".kiro" / "specs" / "i-want-to-build-conjure"


def _top_level_tasks():
    text = (SPEC / "tasks.md").read_text()
    blocks = re.split(r"\n(?=- \[[ x]\] \d+\. )", text)
    return [b for b in blocks if re.match(r"- \[[ x]\] \d+\. ", b)]


def test_every_task_cites_requirements():
    tasks = _top_level_tasks()
    assert tasks, "no tasks found"
    missing = [t.splitlines()[0] for t in tasks if "_Requirements:" not in t]
    assert not missing, missing


def test_gitignore_does_not_ignore_kiro():
    lines = [l.strip() for l in (ROOT / ".gitignore").read_text().splitlines()]
    assert not any(l.rstrip("/") in (".kiro", "/.kiro", ".kiro/*") for l in lines)
    assert not any(l.rstrip("/") in ("ui/dist", "dist") for l in lines)


def test_steering_files_have_front_matter():
    files = sorted((ROOT / ".kiro" / "steering").glob("*.md"))
    assert files
    for f in files:
        text = f.read_text()
        assert text.startswith("---\n"), f.name
        head = text.split("---", 2)[1]
        assert "inclusion:" in head, f.name
        assert "name:" in head and "description:" in head, f.name


def test_license_is_mit():
    assert (ROOT / "LICENSE").read_text().startswith("MIT License")


def test_readme_names_category_and_showcase_spells():
    text = (ROOT / "README.md").read_text()
    assert "Skeleton Crew" in text and "Graveyard Shift" in text and "Haunted Ledger" in text


def test_kiro_md_has_hook_report_and_unseen_list():
    text = (ROOT / "KIRO.md").read_text()
    assert "| Hook | Runs | Last run | Pass | Fail |" in text
    assert "## Planned, but not seen to run" in text


def test_demo_script_is_under_three_minutes():
    rows = [l for l in (ROOT / "docs" / "demo-script.md").read_text().splitlines() if re.match(r"^\| \d+ \|", l)]
    seconds = [int(l.split("|")[3].strip()) for l in rows]
    assert len(rows) >= 8 and sum(seconds) < 180
