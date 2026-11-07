"""validate-on-save hook body.

Usage: python3 scripts/validate_on_save.py [FILE]

- A file under templates/ re-checks the app assembled from every template
  (tests/test_templates.py).
- Any other file validates the nearest enclosing directory with an app.json.
- No file validates the repo root (Conjure's own manifest).
"""

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def app_root_for(rel):
    p = (ROOT / rel).resolve()
    for parent in [p] + list(p.parents):
        if parent == ROOT.parent:
            break
        if (parent / "app.json").is_file():
            return parent
    return ROOT


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    rel = argv[0] if argv else None
    if rel and rel.startswith("templates/"):
        cmd = [sys.executable, "-m", "pytest", "-q", "tests/test_templates.py"]
    else:
        target = app_root_for(rel) if rel else ROOT
        cmd = [sys.executable, "-m", "validator", str(target)]
    return subprocess.run(cmd, cwd=str(ROOT), timeout=300).returncode


if __name__ == "__main__":
    sys.exit(main())
