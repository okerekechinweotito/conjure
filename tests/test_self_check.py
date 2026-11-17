"""Conjure passes its own checker (requirement 13.2)."""

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_repo_has_zero_errors():
    proc = subprocess.run([sys.executable, "-m", "validator", str(ROOT), "--json"], cwd=str(ROOT), capture_output=True, text=True)
    errors = [f for f in json.loads(proc.stdout) if f["severity"] == "error"]
    assert errors == [] and proc.returncode == 0


def test_manifest_declares_page_command_backend_agent_and_skills():
    m = json.loads((ROOT / "app.json").read_text())
    page = m["ui"]["pages"][0]
    assert page["route"] == "/apps/conjure" and page["label"] == "Conjure"
    assert page["icon"] == "Skull" and "iconUrl" not in page
    # Crew shows a third-party icon as an image and swaps iconPathDark on dark themes
    assert m["iconPath"] == "ui/assets/icon.png" and m["iconPathDark"] == "ui/assets/icon-dark.png"
    assert (ROOT / m["iconPath"]).exists() and (ROOT / m["iconPathDark"]).exists()
    assert m["contributes"]["commands"][0]["title"] == "New Conjure app"
    assert m["backend"]["entryPoint"] == "backend/server.py"
    assert m["agents"] == ["agents/conjurer.json"] and len(m["skills"]) == 4
    assert (ROOT / "ui" / m["ui"]["entry"]).exists()


def test_bundle_keeps_host_modules_external():
    text = (ROOT / "ui" / "dist" / "index.mjs").read_text()
    for mod in ('"react"', '"react/jsx-runtime"', '"@kirocrew/app-sdk"'):
        assert f"from {mod}" in text, mod
    assert "react.production" not in text and "__SECRET_INTERNALS" not in text  # React itself is not bundled
