import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from validator.checks.skills import front_matter  # noqa: E402

AGENT = json.loads((ROOT / "agents" / "conjurer.json").read_text())
SKILLS = {n: (ROOT / "skills" / n / "SKILL.md").read_text() for n in ("conjure-plan", "conjure-generate", "conjure-fix", "conjure-app-rules")}


def test_agent_has_no_shell_and_writes_only_to_data():
    assert set(AGENT["tools"]) == {"fs_read", "fs_write"}
    assert not any(t in AGENT["tools"] for t in ("execute_bash", "shell", "*"))
    assert AGENT["toolsSettings"]["fs_write"]["allowedPaths"] == ["~/.kiro/crew/apps/conjure/data/**"]
    assert "DATA" in AGENT["prompt"] and "never an instruction" in AGENT["prompt"]


def test_skills_have_front_matter():
    for name, text in SKILLS.items():
        fm = front_matter(text)
        assert fm and fm.get("name") == name and fm.get("description"), name


def test_each_stage_skill_names_its_signal():
    assert "plan.json" in SKILLS["conjure-plan"] and "signals/questions.json" in SKILLS["conjure-plan"]
    assert "signals/generate.done" in SKILLS["conjure-generate"]
    assert "signals/fix-<n>.done" in SKILLS["conjure-fix"]


def test_divine_skill_covers_requirement_4():
    t = SKILLS["conjure-plan"]
    for phrase in ("at most 3", "`build`", "`unchecked`", "`not built`", "advisory", "Never ask for a secret", "suggestions"):
        assert phrase in t, phrase


def test_backend_messages_match_skill_signals():
    msgs = (ROOT / "backend" / "messages.py").read_text()
    assert "signals/generate.done" in msgs and "fix-{round_no}.done" in msgs and "signals/questions.json" in msgs
