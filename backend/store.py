"""Build records in Conjure's app data folder (design section 4).

Layout under the data dir:
  builds.json                  index of builds
  builds/<id>/build.json       full record
  builds/<id>/plan.json        written by the Conjurer
  builds/<id>/findings-<n>.json
  builds/<id>/signals/         stage-done markers written by the Conjurer
  apps/<name>/                 generated app source
"""

import asyncio
import datetime
import json
import os
import secrets
import tempfile
from pathlib import Path


def utc_now():
    return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def write_json(path, obj):
    """Write JSON atomically: temp file in the same dir, fsync, then os.replace."""
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=str(path.parent), prefix=f".{path.name}.", suffix=".tmp")
    try:
        with os.fdopen(fd, "w") as fh:
            json.dump(obj, fh, indent=2, sort_keys=True)
            fh.write("\n")
            fh.flush()
            os.fsync(fh.fileno())
        os.replace(tmp, path)
    except BaseException:
        if os.path.exists(tmp):
            os.unlink(tmp)
        raise


def read_json(path, default=None):
    try:
        return json.loads(Path(path).read_text())
    except (OSError, ValueError):
        return default


INDEX_FIELDS = ("id", "appName", "displayName", "kind", "status", "stage", "createdAt", "updatedAt", "version",
                "installed", "awaiting")


class Store:
    def __init__(self, data_dir):
        self.data_dir = Path(data_dir)
        self.builds_dir = self.data_dir / "builds"
        self.apps_dir = self.data_dir / "apps"
        self._locks = {}
        self.build_lock = asyncio.Lock()  # one running build at a time (design section 6)

    # -- ids and paths ----------------------------------------------------
    @staticmethod
    def new_build_id():
        stamp = datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%d%H%M%S")
        return f"b-{stamp}-{secrets.token_hex(2)}"

    def build_dir(self, build_id):
        if not build_id.startswith("b-") or "/" in build_id or ".." in build_id:
            raise ValueError("bad build id")
        return self.builds_dir / build_id

    def app_dir(self, name):
        return self.apps_dir / name

    def lock(self, build_id):
        return self._locks.setdefault(build_id, asyncio.Lock())

    # -- records ----------------------------------------------------------
    def index(self):
        return read_json(self.data_dir / "builds.json", {"builds": []})["builds"]

    def get(self, build_id):
        try:
            return read_json(self.build_dir(build_id) / "build.json")
        except ValueError:
            return None

    def save(self, record):
        record["updatedAt"] = utc_now()
        write_json(self.build_dir(record["id"]) / "build.json", record)
        entries = [b for b in self.index() if b["id"] != record["id"]]
        entries.append({k: record.get(k) for k in INDEX_FIELDS})
        entries.sort(key=lambda b: b.get("createdAt") or "", reverse=True)
        write_json(self.data_dir / "builds.json", {"builds": entries})
        return record

    def note(self, record, note, **fields):
        """Apply field changes and append a history entry, then save."""
        record.update(fields)
        record.setdefault("history", []).append(
            {"at": utc_now(), "stage": record.get("stage"), "status": record.get("status"), "note": note}
        )
        return self.save(record)

    def forget(self, build_id):
        """Drop a build from builds.json. The caller removes its folder."""
        entries = [b for b in self.index() if b["id"] != build_id]
        write_json(self.data_dir / "builds.json", {"builds": entries})

    def built_app_names(self):
        return {b["appName"] for b in self.index() if b.get("appName")}


def latest_findings(build_dir, upto):
    """The newest findings-<n>.json at or below round ``upto``, or None.

    A fix round sets fixRound before its check writes findings-<round>.json, so a round that
    timed out or was cancelled has no file of its own; show the round before it.
    """
    for n in range(int(upto or 0), -1, -1):
        f = read_json(Path(build_dir) / f"findings-{n}.json")
        if f is not None:
            return f
    return None
