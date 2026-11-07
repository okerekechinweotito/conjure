"""DOC-*, SEC-*: README, secrets and placeholders.

A file may opt out of one rule with a line containing ``inquisitor-ignore: <RULE>``
(used by the files that define these very patterns).
"""

import re

from ..pact import check

# inquisitor-ignore: SEC-001
# inquisitor-ignore: SEC-002
SECTIONS = ("what it does", "install", "use", "permissions")
SECRET_PATTERNS = [
    re.compile(r"AKIA[0-9A-Z]{16}"),
    re.compile(r"xox[baprs]-[0-9A-Za-z-]{10,}"),
    re.compile(r"ghp_[A-Za-z0-9]{36}"),
    re.compile(r"\bsk-[A-Za-z0-9]{32,}"),
    re.compile("-----BEGIN " + r"(RSA |EC |OPENSSH |DSA )?" + "PRIVATE KEY-----"),
]
# Markers are matched in capitals only ("todo" as a word, such as a stage state, is fine).
PLACEHOLDERS = re.compile(r"\b(TODO|FIXME)\b|(?i:lorem ipsum|sample-agent|sample-skill)")
SKIP_PREFIXES = ("tests/", "docs/crew/", ".kiro/specs/")


def _scannable(ctx, rule):
    for rel in ctx.text_files():
        if rel.startswith(SKIP_PREFIXES) or rel.endswith("hook-runs.jsonl"):
            continue
        text = ctx.read(rel)
        if text is None or f"inquisitor-ignore: {rule}" in text:
            continue
        yield rel, text


@check("DOC-001", "DOC-002")
def readme(ctx):
    if not ctx.exists("README.md"):
        yield "DOC-001", "README.md", "README.md is missing"
        return
    heads = {h.strip().lower() for h in re.findall(r"^#{1,6}\s+(.+)$", ctx.read("README.md") or "", re.M)}
    for s in SECTIONS:
        if not any(h == s or h.startswith(s + " ") for h in heads):
            yield "DOC-002", "README.md", f"README.md has no '{s.capitalize()}' section"


@check("SEC-001")
def secrets(ctx):
    for rel, text in _scannable(ctx, "SEC-001"):
        for pat in SECRET_PATTERNS:
            if pat.search(text):
                yield "SEC-001", rel, "file contains what looks like a secret or private key"
                break


@check("SEC-002")
def placeholders(ctx):
    for rel, text in _scannable(ctx, "SEC-002"):
        if "/dist/" in f"/{rel}":
            continue  # built bundles may carry library comments
        m = PLACEHOLDERS.search(text)
        if m:
            line = text.count("\n", 0, m.start()) + 1
            yield "SEC-002", rel, f"placeholder '{m.group(0)}' on line {line}"
