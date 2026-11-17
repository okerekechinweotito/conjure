"""Read-only view of an app directory shared by every check."""

import json
import os
from pathlib import Path

EXCLUDED_DIRS = {"node_modules", ".git", "__pycache__", ".venv"}
TEXT_SUFFIXES = {
    ".py", ".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".json", ".md", ".txt", ".sh",
    ".toml", ".yaml", ".yml", ".html", ".css", ".svg", ".cfg", ".ini",
}
MAX_TEXT_BYTES = 1_000_000


class AppContext:
    def __init__(self, root):
        self.root = Path(root).resolve()
        self.manifest = None
        self.manifest_error = None
        mf = self.root / "app.json"
        if not mf.exists():
            self.manifest_error = "app.json is missing"
        else:
            try:
                data = json.loads(mf.read_text())
                if isinstance(data, dict):
                    self.manifest = data
                else:
                    self.manifest_error = "app.json is not a JSON object"
            except (ValueError, UnicodeDecodeError, RecursionError) as exc:
                self.manifest_error = f"app.json is not valid JSON: {exc}"
            except OSError as exc:
                self.manifest_error = f"app.json cannot be read: {exc}"
        self._files = None
        self._text_cache = {}

    # -- manifest helpers -------------------------------------------------
    def get(self, *keys, default=None):
        node = self.manifest or {}
        for k in keys:
            if not isinstance(node, dict) or k not in node:
                return default
            node = node[k]
        return node

    # -- file helpers -----------------------------------------------------
    def files(self):
        """Sorted POSIX paths of every file outside excluded dirs (symlinks not followed)."""
        if self._files is None:
            out = []
            for dirpath, dirnames, filenames in os.walk(self.root, followlinks=False):
                dirnames[:] = sorted(d for d in dirnames if d not in EXCLUDED_DIRS)
                for name in filenames:
                    full = Path(dirpath) / name
                    out.append(full.relative_to(self.root).as_posix())
            self._files = sorted(out)
        return self._files

    def text_files(self, suffixes=None, under=None):
        suffixes = suffixes or TEXT_SUFFIXES
        for rel in self.files():
            if under and not rel.startswith(under.rstrip("/") + "/"):
                continue
            if Path(rel).suffix.lower() in suffixes or Path(rel).name in ("Dockerfile",):
                yield rel

    def read(self, rel):
        if rel not in self._text_cache:
            p = self.root / rel
            try:
                if p.is_file() and p.stat().st_size <= MAX_TEXT_BYTES:
                    self._text_cache[rel] = p.read_text(errors="replace")
                else:
                    self._text_cache[rel] = None
            except OSError:
                self._text_cache[rel] = None
        return self._text_cache[rel]

    def exists(self, rel):
        return (self.root / rel).exists()

    def inside(self, rel):
        """True when ``rel`` is relative and resolves inside the app root."""
        if not isinstance(rel, str) or not rel or os.path.isabs(rel) or rel.startswith("~") or "\\" in rel:
            return False
        try:
            (self.root / rel).resolve().relative_to(self.root)
            return True
        except ValueError:
            return False

    def ui_base(self):
        """Directory UI bundle paths are relative to (``ui/`` when it exists)."""
        return "ui" if (self.root / "ui").is_dir() else ""

    def ui_path(self, rel):
        base = self.ui_base()
        return f"{base}/{rel}" if base else rel

    # -- what the app contains ---------------------------------------------
    def has_ui_modules(self):
        m = self.manifest or {}
        c = m.get("contributes") or {}
        return bool((m.get("ui") or {}).get("pages") or c.get("panelTabs") or c.get("sessionControls"))

    def has_backend_process(self):
        be = self.get("backend")
        return isinstance(be, dict) and bool(be.get("entryPoint"))
