import json
import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from validator import validate  # noqa: E402
from validator.affected import affected  # noqa: E402
from validator.pact import REGISTRY, load_rules  # noqa: E402

GOOD_MANIFEST = {
    "name": "tiny-app", "version": "1.0.0", "displayName": "Tiny", "description": "A tiny app",
    "author": "me", "minKiroCrewVersion": "0.12.0", "tags": ["x"],
}
README = "# Tiny\n\n## What it does\nx\n\n## Install\nx\n\n## Use\nx\n\n## Permissions\nNone.\n"


def make_app(tmp_path, manifest=None, files=None):
    root = tmp_path / "app"
    root.mkdir()
    (root / "app.json").write_text(json.dumps(manifest if manifest is not None else GOOD_MANIFEST))
    (root / "README.md").write_text(README)
    for rel, body in (files or {}).items():
        p = root / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(body)
    return root


def run_cli(*args):
    return subprocess.run([sys.executable, "-m", "validator", *args], cwd=str(ROOT), capture_output=True, text=True)


def test_exit_codes(tmp_path):
    good = make_app(tmp_path)
    assert run_cli(str(good)).returncode == 0
    (tmp_path / "b").mkdir()
    bad = make_app(tmp_path / "b", dict(GOOD_MANIFEST, name="Bad Name"))
    assert run_cli(str(bad)).returncode == 1
    assert run_cli(str(tmp_path / "nope")).returncode == 2


def test_json_shape(tmp_path):
    root = make_app(tmp_path, dict(GOOD_MANIFEST, version="1.0"))
    out = json.loads(run_cli(str(root), "--json").stdout)
    assert out and all(set(f) == {"rule", "severity", "path", "message"} for f in out)
    assert any(f["rule"] == "MAN-003" for f in out)


def test_missing_manifest(tmp_path):
    (tmp_path / "x").mkdir()
    [f] = validate(tmp_path / "x")
    assert f["rule"] == "MAN-001" and "missing" in f["message"]


def test_deterministic(tmp_path):
    root = make_app(tmp_path, {"name": "BAD", "version": "x"})
    a = run_cli(str(root), "--json").stdout
    b = run_cli(str(root), "--json").stdout
    assert a == b


def test_only_filters(tmp_path):
    root = make_app(tmp_path, {"name": "BAD", "version": "x"})
    rules = {f["rule"] for f in validate(root, only={"MAN-003"})}
    assert rules == {"MAN-003"}


def test_affected_lists_rules_for_a_doc():
    ids = {r["id"] for r in affected("docs/crew/apps/manifest.md")}
    assert "MAN-002" in ids and "DOC-002" not in ids
    proc = subprocess.run([sys.executable, "-m", "validator.affected", "docs/crew/apps/manifest.md"],
                          cwd=str(ROOT), capture_output=True, text=True)
    assert proc.returncode == 0 and "MAN-002" in proc.stdout


@pytest.mark.xfail(reason="checks land in task 7", strict=False)
def test_registry_and_pact_agree():
    rules = load_rules()
    validator_rules = {rid for rid, r in rules.items() if r["checker"] == "validator"}
    assert set(REGISTRY) <= validator_rules, set(REGISTRY) - validator_rules
    assert validator_rules == set(REGISTRY), sorted(validator_rules - set(REGISTRY))
