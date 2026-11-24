"""The pact-count, release-check and spell-sync hooks catch the drift they were built for."""

import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))

import pact_count  # noqa: E402
import release_check  # noqa: E402
import spell_sync  # noqa: E402


def test_repo_is_clean_for_all_three():
    assert pact_count.stale()[1] == []
    assert spell_sync.problems() == []
    assert release_check.stale_bundle() == []


def _pact_repo(tmp_path, n, readme):
    (tmp_path / "pact").mkdir()
    (tmp_path / "pact" / "rules.json").write_text(json.dumps({"rules": [{"id": str(i)} for i in range(n)]}))
    (tmp_path / "README.md").write_text(readme)
    (tmp_path / "app.json").write_text(json.dumps({"description": "a rulebook of 61 automated checks"}))
    return tmp_path


def test_pact_count_finds_every_stale_number(tmp_path):
    root = _pact_repo(tmp_path, 61, "It holds **58 rules**.\n| Rules | 58 |\nthe Pact: 61 rules\n3 rules apply\n")
    want, bad = pact_count.stale(root)
    assert want == 61 and [(f, line) for f, line, _ in bad] == [("README.md", 1), ("README.md", 2)]


def test_pact_count_reads_the_store_copy(tmp_path):
    root = _pact_repo(tmp_path, 62, "")
    assert pact_count.stale(root)[1] == [("app.json", 1, 61)]


def test_release_check_sees_a_stale_bundle(tmp_path):
    (tmp_path / "ui" / "src" / "test").mkdir(parents=True)
    (tmp_path / "ui" / "dist").mkdir(parents=True)
    bundle = tmp_path / "ui" / "dist" / "index.mjs"
    bundle.write_text("x")
    old = time.time() - 100
    os.utime(bundle, (old, old))
    (tmp_path / "ui" / "src" / "App.test.tsx").write_text("t")  # tests never need a rebuild
    (tmp_path / "ui" / "src" / "test" / "fetch.ts").write_text("t")
    assert release_check.stale_bundle(tmp_path) == []
    (tmp_path / "ui" / "src" / "App.tsx").write_text("new")
    assert release_check.stale_bundle(tmp_path) == ["ui/src/App.tsx"]


def test_release_check_wants_a_version_bump(tmp_path):
    if not shutil.which("git"):
        return
    run = lambda *a: subprocess.run(["git", "-C", str(tmp_path), *a], check=True, capture_output=True)  # noqa: E731
    run("init", "-q")
    run("config", "user.email", "t@t")
    run("config", "user.name", "t")
    (tmp_path / "app.json").write_text(json.dumps({"version": "1.0.0"}))
    (tmp_path / "backend").mkdir()
    (tmp_path / "backend" / "server.py").write_text("a")
    run("add", "-A")
    run("commit", "-qm", "base")
    assert release_check.unbumped(tmp_path)[1] == []
    (tmp_path / "backend" / "server.py").write_text("b")
    assert release_check.unbumped(tmp_path) == ("1.0.0", ["backend/server.py"])
    (tmp_path / "app.json").write_text(json.dumps({"version": "1.0.1"}))
    assert release_check.unbumped(tmp_path)[1] == []


def _spell_repo(tmp_path, readme_names, spec_order):
    (tmp_path / "spells").mkdir()
    for i, (sid, name) in enumerate((("a-one", "A One"), ("b-two", "B Two")), 1):
        (tmp_path / "spells" / f"{sid}.json").write_text(json.dumps({"id": sid, "name": name, "order": i}))
    items = "".join(f"  - **{n}**: x\n" for n in readme_names)
    (tmp_path / "README.md").write_text(f"- The Spellbook holds two ideas.\n{items}- next\n")
    spec = tmp_path / spell_sync.SPEC
    spec.parent.mkdir(parents=True)
    spec.write_text("1. Show 2 spells, in this order: " + " and ".join(f"`{s}`" for s in spec_order) + ".\n")
    return tmp_path


def test_spell_sync_accepts_a_matching_book(tmp_path):
    assert spell_sync.problems(_spell_repo(tmp_path, ["A One", "B Two"], ["a-one", "b-two"])) == []


def test_spell_sync_catches_a_stale_name_and_order(tmp_path):
    found = spell_sync.problems(_spell_repo(tmp_path, ["A One", "Old Name"], ["b-two", "a-one"]))
    assert len(found) == 2 and "Old Name" in found[0] and "b-two" in found[1]
