"""Hook: before Conjure is synced into Crew, the UI bundle is rebuilt and the version is bumped.

Usage: python3 scripts/release_check.py [changed-file]

Two mistakes kept costing a round trip during the build:
1. ui/src changed but ui/dist was not rebuilt, so Crew served the old page.
2. Shipped files changed but app.json kept its version, so Sync looked like a no-op.
It runs when app.json or the bundle is saved, the moment a release is being made.
Standard library only; runs on Python 3.9.
"""

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BUNDLE = "ui/dist/index.mjs"
# What Crew installs and runs. A change to any of these is a new version of Conjure.
SHIPPED = ("backend", "validator", "ui/dist", "agents", "skills", "spells", "templates", "pact", "docs/crew")
SLACK_S = 2.0  # a checkout writes files within a moment of each other


def _ui_sources(root):
    src = Path(root) / "ui" / "src"
    if not src.is_dir():
        return []
    return [p for p in src.rglob("*") if p.is_file() and ".test." not in p.name and "/test/" not in p.as_posix()]


def stale_bundle(root=ROOT):
    """Newer source files than the bundle, as relative paths (empty when fresh)."""
    root = Path(root)
    bundle = root / BUNDLE
    if not bundle.is_file():
        return []
    built = bundle.stat().st_mtime
    return sorted(p.relative_to(root).as_posix() for p in _ui_sources(root) if p.stat().st_mtime > built + SLACK_S)


def _git(root, *args):
    try:
        proc = subprocess.run(["git", "-C", str(root), *args], capture_output=True, text=True, timeout=30)
    except (OSError, subprocess.SubprocessError):
        return None
    return proc.stdout if proc.returncode == 0 else None


def unbumped(root=ROOT):
    """(version, changed shipped files) when files changed since HEAD but the version did not."""
    root = Path(root)
    head = _git(root, "show", "HEAD:app.json")
    changed = _git(root, "status", "--porcelain", "--", *SHIPPED)
    if head is None or changed is None:
        return None, []  # not a git checkout, or git is missing: nothing to compare
    now = json.loads((root / "app.json").read_text()).get("version")
    if json.loads(head).get("version") != now:
        return now, []
    files = sorted({line[3:].strip() for line in changed.splitlines() if line.strip()})
    return now, files


def main(argv=None):
    problems = 0
    old = stale_bundle()
    if old:
        problems += 1
        print(f"release-check: {BUNDLE} is older than {len(old)} UI source file(s), e.g. {old[0]}.")
        print("release-check: run `cd ui && npm run build`, then commit ui/dist.")
    version, files = unbumped()
    if files:
        problems += 1
        print(f"release-check: {len(files)} shipped file(s) changed since the last commit, e.g. {files[0]},")
        print(f"release-check: but app.json is still {version}. Bump the version so Sync picks it up.")
    if not problems:
        print("release-check: bundle is fresh and the version matches the changes")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
