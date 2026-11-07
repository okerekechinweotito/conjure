import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))

import naming_check  # noqa: E402


def write(rel, text):
    p = ROOT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text)
    return p


def test_flags_themed_python_identifier():
    p = write("backend/_zz_naming_fixture.py", "def taste_app(x):\n    omen_text = 'Stage: Divine is fine in chat'\n    return omen_text\n")
    try:
        problems = naming_check.check([p])
    finally:
        p.unlink()
    assert len(problems) == 2 and "taste_app" in problems[0] and "omen_text" in problems[1]


def test_flags_themed_route_string():
    p = write("backend/_zz_naming_fixture2.py", "ROUTE = '/api/builds/banish'\n")
    try:
        assert naming_check.check([p])
    finally:
        p.unlink()


def test_flags_bare_themed_ui_string_but_not_comments_or_substrings():
    p = write("ui/src/_ZzFixture.tsx", "// Divine is fine in a comment\nconst x = Object.fromEntries([])\nexport const A = () => <b>The Crypt</b>\n")
    try:
        problems = naming_check.check([p])
    finally:
        p.unlink()
    assert len(problems) == 1 and "Crypt" in problems[0]


def test_repo_is_clean():
    assert naming_check.check(naming_check.targets([])) == []
