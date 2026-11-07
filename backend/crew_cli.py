"""The only way the backend runs ``kirocrew`` (security steering).

Allow-listed verbs, list arguments (no shell), name and path checks, timeouts.
Crew refuses install/enable/uninstall from non-owner processes; that refusal is
reported as ``owner_required`` so callers fall back to showing manual commands.
"""

import asyncio
import os
import re
import shutil
import subprocess
from pathlib import Path

KEBAB = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
TIMEOUTS = {"init": 60, "install": 300, "enable": 60, "info": 60, "list": 60, "uninstall": 120, "dev": 60}
INIT_FLAGS = {"--ui", "--backend", "--cron"}
OWNER_REFUSAL = re.compile(r"could not verify this process as the local owner|local owner", re.I)


class CliError(ValueError):
    pass


class CliResult(dict):
    """{ok, code, verb, args, stdout, stderr, reason} where reason is '', 'timeout', 'owner_required' or 'not_found'."""

    @property
    def ok(self):
        return self["ok"]


class CrewCli:
    def __init__(self, apps_dir, binary=None, runner=None):
        self.apps_dir = Path(apps_dir).resolve()
        self.binary = binary or shutil.which("kirocrew") or "kirocrew"
        self._runner = runner or self._subprocess

    # -- validation -------------------------------------------------------
    def _name(self, name):
        if not isinstance(name, str) or not KEBAB.match(name):
            raise CliError(f"app name {name!r} is not kebab-case")
        return name

    def _path(self, path):
        p = Path(path).resolve()
        if p != self.apps_dir and self.apps_dir not in p.parents:
            raise CliError(f"path {path} is outside {self.apps_dir}")
        return str(p)

    def build_args(self, verb, *args):
        if verb == "list":
            return ["app", "list"]
        if verb in ("info", "enable", "uninstall"):
            return ["app", verb, self._name(args[0])]
        if verb == "dev":
            return ["app", "dev", self._name(args[0])]
        if verb == "install":
            return ["app", "install", self._path(args[0])]
        if verb == "init":
            name, out_dir, flags = args[0], args[1], list(args[2] if len(args) > 2 else [])
            bad = [f for f in flags if f not in INIT_FLAGS]
            if bad:
                raise CliError(f"unsupported init flags: {bad}")
            return ["app", "init", self._name(name), "--dir", self._path(out_dir), *sorted(set(flags))]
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
