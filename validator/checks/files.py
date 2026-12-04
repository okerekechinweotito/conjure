"""DOC-*, SEC-*: README, secrets and placeholders.

A file may opt out of SEC-002 with a line containing ``inquisitor-ignore: SEC-002``. Only the
validator's own pattern files may opt out of SEC-001: a generated app cannot hide a key that way.
"""

import re

from ..pact import check

# inquisitor-ignore: SEC-001
# inquisitor-ignore: SEC-002
SECTIONS = ("what it does", "install", "use", "permissions")
SECRET_PATTERNS = [
    re.compile(r"AKIA[0-9A-Z]{16}"),
    re.compile(r"xox[baprs]-[0-9A-Za-z-]{10,}"),
    re.compile(r"gh[pousr]_[A-Za-z0-9]{36}"),
    re.compile(r"github_pat_[A-Za-z0-9_]{40,}"),
    re.compile(r"\bsk-(?:[A-Za-z0-9]+-)*[A-Za-z0-9_-]{32,}"),
    re.compile(r"\bAIza[0-9A-Za-z_-]{35}"),
    re.compile("-----BEGIN " + r"(RSA |EC |OPENSSH |DSA )?" + "PRIVATE KEY-----"),
]
# Markers are matched in capitals only ("todo" as a word, such as a stage state, is fine).
PLACEHOLDERS = re.compile(r"\b(TODO|FIXME)\b|(?i:lorem ipsum|sample-agent|sample-skill)")
SKIP_PREFIXES = ("tests/", "docs/crew/", ".kiro/specs/")
REPORT_FILE = "CONJURE_REPORT.md"  # written by Conjure's report stage, not by the app author


def _scannable(ctx, rule):
    for rel in ctx.text_files():
        if rel.startswith(SKIP_PREFIXES) or rel.endswith("hook-runs.jsonl"):
            continue
        # Conjure's own build report quotes earlier findings ("placeholder 'sample-agent'"), so a
        # failed round's report must not fail the next round's placeholder check.
        if rule == "SEC-002" and rel == REPORT_FILE:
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


SECRET_OPT_OUT = ("validator/checks/files.py",)  # where the patterns themselves are written


def _all_text(ctx):
    """Every non-binary file under the size cap, whatever its suffix (a key can sit in .env or .pem)."""
    for rel in ctx.files():
        if rel.endswith("hook-runs.jsonl") or rel.startswith("docs/crew/"):
            continue
        text = ctx.read(rel)
        if text is None or "\x00" in text or (rel in SECRET_OPT_OUT and "inquisitor-ignore: SEC-001" in text):
            continue
        yield rel, text


@check("SEC-001")
def secrets(ctx):
    for rel, text in _all_text(ctx):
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
