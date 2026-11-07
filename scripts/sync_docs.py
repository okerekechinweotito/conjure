"""Download the Crew docs into docs/crew/ and record them in SOURCES.json.

Usage: python3 scripts/sync_docs.py [--quiet]

A page replaces its local copy only when the download succeeds and is non-empty;
a failed page keeps the old copy. Prints changed and failed pages, then the Pact
rules sourced from each changed page.
"""

import argparse
import datetime
import hashlib
import json
import os
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs" / "crew"

PAGES = [
    ("apps.md", "https://kiro.dev/docs/crew/apps.md"),
    ("apps/build-first-app.md", "https://kiro.dev/docs/crew/apps/build-first-app.md"),
    ("apps/manifest.md", "https://kiro.dev/docs/crew/apps/manifest.md"),
    ("apps/sdk.md", "https://kiro.dev/docs/crew/apps/sdk.md"),
    ("apps/publishing.md", "https://kiro.dev/docs/crew/apps/publishing.md"),
    ("apps/aws-control.md", "https://kiro.dev/docs/crew/apps/aws-control.md"),
    ("capabilities.md", "https://kiro.dev/docs/crew/capabilities.md"),
    ("capabilities/steering.md", "https://kiro.dev/docs/crew/capabilities/steering.md"),
    ("llms.txt", "https://kiro.dev/llms.txt"),
]


def default_fetch(url, timeout=10):
    req = urllib.request.Request(url, headers={"User-Agent": "conjure-docs-sync/1"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        if resp.status != 200:
            raise OSError(f"HTTP {resp.status}")
        return resp.read()


def _now():
    return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def _atomic_write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=str(path.parent), prefix=".sync-")
    try:
        with os.fdopen(fd, "wb") as fh:
            fh.write(data)
            fh.flush()
            os.fsync(fh.fileno())
        os.replace(tmp, path)
    except BaseException:
        if os.path.exists(tmp):
            os.unlink(tmp)
        raise


def load_sources(docs_dir=None):
    f = Path(docs_dir or DOCS) / "SOURCES.json"
    if not f.exists():
        return {}
    return {e["path"]: e for e in json.loads(f.read_text())["pages"]}


def sync(pages=None, docs_dir=None, fetch=None):
    """Return {"changed": [...], "failed": [{path, error}], "unchanged": [...]}."""
    pages = pages or PAGES
    docs_dir = Path(docs_dir or DOCS)
    fetch = fetch or default_fetch
    sources = load_sources(docs_dir)
    result = {"changed": [], "failed": [], "unchanged": []}
    for rel, url in pages:
        rel_path = f"docs/crew/{rel}"
        try:
            body = fetch(url)
            if not body or not body.strip():
                raise OSError("empty body")
        except Exception as exc:  # network errors of every kind keep the old copy
            result["failed"].append({"path": rel_path, "error": str(exc)})
            continue
        digest = hashlib.sha256(body).hexdigest()
        old = sources.get(rel_path)
        target = docs_dir / rel
        if old and old.get("sha256") == digest and target.exists():
            result["unchanged"].append(rel_path)
        else:
            _atomic_write(target, body)
            result["changed"].append(rel_path)
        sources[rel_path] = {"path": rel_path, "url": url, "fetchedAt": _now(), "sha256": digest}
    ordered = [sources[p] for p in sorted(sources)]
    _atomic_write(docs_dir / "SOURCES.json", (json.dumps({"pages": ordered}, indent=2) + "\n").encode())
    return result


def affected_rules(rel_path):
    """Pact rules sourced from a docs file, via the validator (empty if unavailable)."""
    if not (ROOT / "validator" / "affected.py").exists():
        return ""
    proc = subprocess.run(
        [sys.executable, "-m", "validator.affected", rel_path],
        cwd=str(ROOT), capture_output=True, text=True, timeout=60,
    )
    return proc.stdout.strip()


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--quiet", action="store_true")
    args = ap.parse_args(argv)
    res = sync()
    for p in res["changed"]:
        print(f"changed: {p}")
        rules = affected_rules(p)
        if rules and not args.quiet:
            print(rules)
    for f in res["failed"]:
        print(f"failed:  {f['path']} ({f['error']}) - kept the old copy")
    if not args.quiet:
        print(f"unchanged: {len(res['unchanged'])}")
    return 1 if res["failed"] else 0


if __name__ == "__main__":
    sys.exit(main())
