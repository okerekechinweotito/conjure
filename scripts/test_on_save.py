"""test-on-save hook body: run the tests for the area a saved file belongs to.

Usage: python3 scripts/test_on_save.py [FILE]
"""

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VENV_PY = ROOT / ".venv" / "bin" / "python"

AREAS = [
    ("backend/", ["-m", "pytest", "-q", "tests/backend", "tests/test_spells.py", "tests/test_templates.py"]),
    ("validator/", ["-m", "pytest", "-q", "tests/validator"]),
    ("scripts/", ["-m", "pytest", "-q", "tests/scripts"]),
]


def command_for(rel):
    if rel and rel.startswith("ui/src/"):
        return ["npm", "test", "--", "--run"], ROOT / "ui"
    py = str(VENV_PY if VENV_PY.exists() else sys.executable)
    for prefix, args in AREAS:
        if rel and rel.startswith(prefix):
            return [py, *args], ROOT
    return [py, "-m", "pytest", "-q"], ROOT


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    cmd, cwd = command_for(argv[0] if argv else None)
    return subprocess.run(cmd, cwd=str(cwd), timeout=600).returncode


if __name__ == "__main__":
    sys.exit(main())
