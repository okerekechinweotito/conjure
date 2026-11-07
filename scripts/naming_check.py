"""naming-check hook body: enforce the naming steering (.kiro/steering/naming.md).

Usage: python3 scripts/naming_check.py [FILE ...]   (no file: check all of backend/ and ui/src/)

- backend/*.py: no themed word in identifiers (functions, classes, arguments,
  assigned names, attributes) or in /api/ route strings. Chat text, comments and
  docstrings may use themed names.
- ui/src/** (except names.ts, ThemedLabel.tsx and tests): themed names never appear
  as literal text; they are shown only through ThemedLabel, which adds the plain name.
Exit 1 when anything is flagged.
"""

import ast
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
THEMED_WORDS = ["divine", "brew", "taste", "exorcise", "omen", "summon", "banish", "incantation",
                "inquisitor", "crypt", "cupboard", "scrolls", "sorcerer", "spellbook", "kitchen"]
# A themed word as a whole word or camelCase/snake_case part: not glued to lowercase letters
# on either side ("fromEntries" is not "omen", "tasteFn" and "OmenView" are).
WORD = re.compile(r"(?<![a-z])((?i:" + "|".join(THEMED_WORDS) + r"))(?![a-z])")
UI_ALLOWED = {"names.ts", "ThemedLabel.tsx"}


def _identifiers(tree):
    for node in ast.walk(tree):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            yield node.lineno, node.name
            for a in node.args.args + node.args.kwonlyargs if not isinstance(node, ast.ClassDef) else []:
                yield a.lineno, a.arg
        elif isinstance(node, ast.Name) and isinstance(node.ctx, ast.Store):
            yield node.lineno, node.id
        elif isinstance(node, ast.Attribute) and isinstance(node.ctx, ast.Store):
            yield node.lineno, node.attr
        elif isinstance(node, ast.Constant) and isinstance(node.value, str) and node.value.startswith("/api/"):
            yield node.lineno, node.value


def check_python(path):
    try:
        tree = ast.parse(path.read_text(), str(path))
    except SyntaxError:
        return []
    out = []
    for line, ident in _identifiers(tree):
        m = WORD.search(ident)
        if m:
            out.append(f"{path.relative_to(ROOT)}:{line}: identifier '{ident}' uses themed word '{m.group(1)}'; use the plain name")
    return out


def check_ui(path):
    if path.name in UI_ALLOWED or ".test." in path.name or "/test/" in path.as_posix():
        return []
    out = []
    in_block = False
    for i, line in enumerate(path.read_text().splitlines(), 1):
        code = line
        if in_block:
            if "*/" not in code:
                continue
            code, in_block = code.split("*/", 1)[1], False
        if "/*" in code and "*/" not in code:
            code, in_block = code.split("/*", 1)[0], True
        code = re.sub(r"//.*$", "", code)
        m = WORD.search(code)
        if m:
            out.append(f"{path.relative_to(ROOT)}:{i}: themed word '{m.group(1)}' in UI code; show it through ThemedLabel (names.ts)")
    return out


def targets(args):
    if args:
        return [ROOT / a for a in args]
    return sorted((ROOT / "backend").rglob("*.py")) + sorted(p for p in (ROOT / "ui" / "src").rglob("*") if p.suffix in (".ts", ".tsx"))


def check(paths):
    problems = []
    for p in paths:
        p = Path(p)
        if not p.is_file():
            continue
        rel = p.resolve().relative_to(ROOT).as_posix()
        if rel.startswith("backend/") and p.suffix == ".py":
            problems += check_python(p.resolve())
        elif rel.startswith("ui/src/") and p.suffix in (".ts", ".tsx"):
            problems += check_ui(p.resolve())
    return problems


def main(argv=None):
    problems = check(targets(sys.argv[1:] if argv is None else argv))
    for line in problems:
        print(line)
    print(f"naming-check: {len(problems)} problem(s)")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
