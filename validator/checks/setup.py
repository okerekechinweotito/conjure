"""SETUP-001, SETUP-003, DEP-001: lifecycle scripts, config schema, dependencies."""

import re

from ..pact import check

SCRIPT_KEYS = ("onInstall", "onUninstall", "onUpdate", "onEnable", "onDisable")
COMMAND = re.compile(r"^[A-Za-z0-9_.+-]+\Z")


@check("SETUP-001", "SETUP-003")
def setup(ctx):
    s = ctx.get("setup")
    if s is None:
        return
    if not isinstance(s, dict):
        yield "SETUP-001", "app.json", "setup must be an object"
        return
    for k in SCRIPT_KEYS:
        if k in s and not isinstance(s[k], str):
            yield "SETUP-001", "app.json", f"setup.{k} must be a shell command string"
    if "configSchema" in s:
        cs = s["configSchema"]
        if not isinstance(cs, dict):
            yield "SETUP-003", "app.json", "setup.configSchema must be a JSON Schema object"
        elif cs and not ("type" in cs or "properties" in cs or "$schema" in cs):
            yield "SETUP-003", "app.json", "setup.configSchema has no type or properties"
        elif isinstance(cs.get("properties"), dict) and not all(isinstance(v, dict) for v in cs["properties"].values()):
            yield "SETUP-003", "app.json", "every setup.configSchema property must be a schema object"


@check("DEP-001")
def dependencies(ctx):
    d = ctx.get("dependencies")
    if d is None:
        return
    if not isinstance(d, dict):
        yield "DEP-001", "app.json", "dependencies must be an object"
        return
    if d.get("managedBy", "gateway") not in ("gateway", "app"):
        yield "DEP-001", "app.json", "dependencies.managedBy must be gateway or app"
    for k in ("commands", "optionalCommands"):
        v = d.get(k, [])
        if not isinstance(v, list) or not all(isinstance(x, str) and COMMAND.match(x) for x in v):
            yield "DEP-001", "app.json", f"dependencies.{k} must be a list of command names"
