"""Old Scrolls (docs library) status and sync for the backend."""

import datetime
import importlib.util
import sys
from pathlib import Path

from .store import read_json

STALE_DAYS = 30


def _parse(ts):
    return datetime.datetime.strptime(ts, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=datetime.timezone.utc)


def status(root, now=None):
    now = now or datetime.datetime.now(datetime.timezone.utc)
    pages = read_json(Path(root) / "docs" / "crew" / "SOURCES.json", {"pages": []})["pages"]
    out = []
    for p in pages:
        try:
            age = (now - _parse(p["fetchedAt"])).total_seconds() / 86400
        except (KeyError, ValueError):
            age = None
        out.append({"path": p.get("path"), "url": p.get("url"), "fetchedAt": p.get("fetchedAt"),
                    "ageDays": None if age is None else round(age, 1),
                    "stale": age is None or age > STALE_DAYS})
    return {"pages": out, "stale": any(p["stale"] for p in out) or not out, "staleDays": STALE_DAYS}


def _load_script(root, name):
    path = Path(root) / "scripts" / f"{name}.py"
    spec = importlib.util.spec_from_file_location(f"conjure_{name}", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def sync(root, fetch=None):
    """Run the docs sync in-process; return changed and failed pages plus affected rule ids."""
    root = Path(root)
    mod = _load_script(root, "sync_docs")
    res = mod.sync(docs_dir=root / "docs" / "crew", fetch=fetch)
    if str(root) not in sys.path:
        sys.path.insert(0, str(root))
    from validator.affected import affected

    res["affectedRules"] = {p: sorted(r["id"] for r in affected(p)) for p in res["changed"]}
    return res
