"""The only way the backend runs ``kirocrew`` (security steering).

Allow-listed verbs, list arguments (no shell), name and path checks, timeouts.
Crew refuses install/enable/uninstall from non-owner processes; that refusal is
reported as ``owner_required`` so callers fall back to showing manual commands.
"""

import asyncio
import json
import os
import re
import shutil
import subprocess
from pathlib import Path

KEBAB = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*\Z")
TIMEOUTS = {"init": 60, "install": 300, "enable": 60, "info": 60, "list": 60, "uninstall": 120, "dev": 60, "update": 300}
INIT_FLAGS = {"--ui", "--backend", "--cron"}
VERSION = re.compile(r"^v?\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?\Z")
# Crew lets only the owner install, enable, update or uninstall an app, and has said so in more
# than one way ("could not verify ... local owner", "An app backend cannot request an owner
# token. Press Uninstall on the app's page in the dashboard instead."). Any of them is a hand-off.
OWNER_REFUSAL = re.compile(
    r"local owner|owner token|only the owner|on the app's page in the dashboard", re.I)
# Crew blocks an untrusted third-party app from running until the owner trusts it in the dashboard.
TRUST_REFUSAL = re.compile(r"third-party app execution is disabled|apps_trusted|trust this app", re.I)
# Noise Crew prints before the real answer (permission warnings, log lines).
_NOISE = re.compile(r"^\s*(\d\d:\d\d:\d\d\s|Cannot restrict |\.\.\. applying |WARNING|INFO)", re.I)


def short_error(text, limit=300):
    """The line that says what went wrong, without Crew's warnings and log lines."""
    lines = [ln.strip() for ln in (text or "").splitlines() if ln.strip() and not _NOISE.match(ln)]
    pick = next((ln for ln in reversed(lines) if "refused" in ln.lower() or ln.startswith(("❌", "Error", "error"))), None)
    return (pick or (lines[-1] if lines else "")).lstrip("❌ ").strip()[:limit]


class CliError(ValueError):
    pass


def find_binary():
    """Locate kirocrew. App backends get PATH=/usr/bin:/bin:/usr/sbin:/sbin, so ``which`` fails there
    (spike finding); fall back to Crew's own bin dir and the interpreter's sibling script."""
    import sys

    candidates = [shutil.which("kirocrew")]
    home = os.environ.get("KIROCREW_HOME")
    if home:
        candidates.append(str(Path(home) / "kirocrew-bin" / "kirocrew"))
    candidates.append(str(Path.home() / ".kiro" / "crew" / "kirocrew-bin" / "kirocrew"))
    candidates.append(str(Path(sys.executable).parent / "kirocrew"))
    for c in candidates:
        if c and os.path.isfile(c) and os.access(c, os.X_OK):
            return c
    return "kirocrew"


class CliResult(dict):
    """{ok, code, verb, args, stdout, stderr, reason} where reason is '', 'timeout', 'owner_required',
    'trust_required' or 'not_found'."""

    @property
    def ok(self):
        return self["ok"]


class CrewCli:
    def __init__(self, apps_dir, binary=None, runner=None, scaffold_root=None, crew_apps_dir=None):
        self.apps_dir = Path(apps_dir).resolve()
        # Where Crew keeps installed apps and their installed.json records (read only).
        home = os.environ.get("KIROCREW_HOME")
        self.crew_apps_dir = Path(crew_apps_dir) if crew_apps_dir else (
            Path(home) / "apps" if home else Path.home() / ".kiro" / "crew" / "apps")
        # init may also write under the builds dir, where Brew keeps the raw scaffold.
        self.scaffold_root = Path(scaffold_root).resolve() if scaffold_root else self.apps_dir
        self.binary = binary or find_binary()
        self._runner = runner or self._subprocess

    # -- validation -------------------------------------------------------
    def _name(self, name):
        if not isinstance(name, str) or not KEBAB.match(name):
            raise CliError(f"app name {name!r} is not kebab-case")
        return name

    def _path(self, path, roots=None):
        p = Path(path).resolve()
        for root in roots or (self.apps_dir,):
            if p == root or root in p.parents:
                return str(p)
        raise CliError(f"path {path} is outside {', '.join(str(r) for r in roots or (self.apps_dir,))}")

    def build_args(self, verb, *args):
        if verb == "list":
            return ["app", "list"]
        if verb in ("info", "enable", "uninstall"):
            return ["app", verb, self._name(args[0])]
        if verb == "dev":
            return ["app", "dev", self._name(args[0])]
        if verb == "install":
            return ["app", "install", self._path(args[0])]
        if verb == "update":
            # In place, like the Sync button in Apps → Library; the source must be one Conjure built.
            return ["app", "update", self._name(args[0]), "--source", self._path(args[1])]
        if verb == "init":
            name, out_dir, flags = args[0], args[1], list(args[2] if len(args) > 2 else [])
            bad = [f for f in flags if f not in INIT_FLAGS]
            if bad:
                raise CliError(f"unsupported init flags: {bad}")
            out = self._path(out_dir, (self.apps_dir, self.scaffold_root))
            return ["app", "init", self._name(name), "--dir", out, *sorted(set(flags))]
        raise CliError(f"verb {verb!r} is not allowed")

    # -- running ----------------------------------------------------------
    def _subprocess(self, argv, timeout):
        proc = subprocess.run(argv, capture_output=True, text=True, timeout=timeout, env=dict(os.environ, NONINTERACTIVE="1"))
        return proc.returncode, proc.stdout, proc.stderr

    def run_sync(self, verb, *args):
        argv = [self.binary, *self.build_args(verb, *args)]
        base = {"verb": verb, "args": argv[1:]}
        try:
            code, out, err = self._runner(argv, TIMEOUTS[verb])
        except subprocess.TimeoutExpired:
            return CliResult(base, ok=False, code=None, stdout="", stderr="", reason="timeout")
        except FileNotFoundError:
            return CliResult(base, ok=False, code=None, stdout="", stderr="kirocrew not found", reason="not_found")
        reason = ""
        if code != 0 and OWNER_REFUSAL.search((out or "") + (err or "")):
            reason = "owner_required"
        elif code != 0 and TRUST_REFUSAL.search((out or "") + (err or "")):
            reason = "trust_required"
        return CliResult(base, ok=code == 0, code=code, stdout=(out or "")[-4000:], stderr=(err or "")[-4000:], reason=reason)

    async def run(self, verb, *args):
        return await asyncio.to_thread(self.run_sync, verb, *args)

    def manual_commands(self, verb, *args):
        """Commands the owner can paste in a terminal on the Crew host."""
        return "kirocrew " + " ".join(self.build_args(verb, *args))

    def installed(self, list_output, name):
        """Parse ``kirocrew app list`` output: return the status column for ``name`` or None."""
        for line in list_output.splitlines():
            cols = line.split()
            if cols and cols[0] == name:
                return cols[2] if len(cols) > 2 else "installed"
        return None

    def installed_record(self, name):
        """Crew's installed.json for ``name`` as (status, version), or (None, None) when it is absent.

        A file that exists but cannot be read gives ("unknown", None): callers must not treat
        that as "not installed" (it could delete the source of an installed app).

        Used only when ``kirocrew app list`` itself fails: from an app backend it can stop on a
        PermissionError under Crew's protected records, which must not read as "not installed".
        """
        f = self.crew_apps_dir / self._name(name) / "installed.json"
        if not f.exists():
            return None, None
        try:
            rec = json.loads(f.read_text())
        except (OSError, ValueError):
            return "unknown", None
        if not isinstance(rec, dict) or rec.get("name") != name:
            return None, None
        return ("enabled" if rec.get("enabled") else "disabled"), rec.get("version")

    def installed_version(self, list_output, name):
        """The VERSION column of ``kirocrew app list`` for ``name``, or None when it is missing."""
        for line in list_output.splitlines():
            cols = line.split()
            if len(cols) > 1 and cols[0] == name and VERSION.match(cols[1]):
                return cols[1]
        return None
