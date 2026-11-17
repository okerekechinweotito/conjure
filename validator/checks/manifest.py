"""MAN-*: identity fields of app.json."""

import re

from ..pact import check

KEBAB = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*\Z")
SEMVER = re.compile(r"^\d+\.\d+\.\d+\Z")
REQUIRED = ("name", "version", "displayName", "description")


@check("MAN-001")
def required_fields(ctx):
    for key in REQUIRED:
        v = ctx.get(key)
        if not isinstance(v, str) or not v.strip():
            yield "MAN-001", "app.json", f"required field '{key}' is missing or empty"


@check("MAN-002")
def kebab_name(ctx):
    v = ctx.get("name")
    if isinstance(v, str) and v and not KEBAB.match(v):
        yield "MAN-002", "app.json", f"name '{v}' is not kebab-case"


@check("MAN-003")
def semver(ctx):
    v = ctx.get("version")
    if isinstance(v, str) and v and not SEMVER.match(v):
        yield "MAN-003", "app.json", f"version '{v}' is not semver X.Y.Z"


@check("MAN-004", "MAN-005", "MAN-006")
def recommended(ctx):
    if not ctx.get("author"):
        yield "MAN-004", "app.json", "author is not set"
    if not ctx.get("minKiroCrewVersion"):
        yield "MAN-005", "app.json", "minKiroCrewVersion is not set"
    if not ctx.get("tags"):
        yield "MAN-006", "app.json", "tags are not set"
