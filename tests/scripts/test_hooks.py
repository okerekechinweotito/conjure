import json
import os
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))

import hook_dispatch  # noqa: E402
import hook_report  # noqa: E402
import hook_run  # noqa: E402
import hooklib  # noqa: E402


@pytest.fixture
def env(tmp_path):
    hooks = {
        "hooks": [
            {"id": "ok", "description": "", "patterns": ["src/**/*.py"], "command": ["python3", "-c", "pass"]},
            {"id": "bad", "description": "", "patterns": ["docs/**"], "command": ["python3", "-c", "raise SystemExit(3)"]},
            {"id": "missing", "description": "", "patterns": ["nope"], "command": ["/no/such/binary-xyz"]},
            {"id": "idle", "description": "", "patterns": ["never/**"], "command": ["python3", "-c", "pass"]},
        ]
    }
    hooks_file = tmp_path / "hooks.json"
    hooks_file.write_text(json.dumps(hooks))
    return {"root": tmp_path, "hooks": hooks_file, "log": tmp_path / "log.jsonl"}


def _lines(log):
    return [json.loads(l) for l in log.read_text().splitlines()]


def test_log_line_has_exactly_six_fields(env):
    code = hook_run.run("ok", "src/a.py", "manual", env["hooks"], env["log"], env["root"])
    assert code == 0
    [entry] = _lines(env["log"])
    assert set(entry) == {"at", "hook", "event", "file", "result", "ms"}
    assert entry["result"] == "pass" and entry["file"] == "src/a.py"
    assert entry["at"].endswith("Z")


def test_failing_command_logs_fail(env):
    assert hook_run.run("bad", None, "manual", env["hooks"], env["log"], env["root"]) == 3
    assert _lines(env["log"])[0]["result"] == "fail"


def test_unstartable_command_logs_error(env):
    assert hook_run.run("missing", None, "manual", env["hooks"], env["log"], env["root"]) == 1
    assert _lines(env["log"])[0]["result"] == "error"


def test_unwritable_log_keeps_exit_code(env, capsys):
    env["log"].write_text("")
    os.chmod(env["log"], 0o444)
    try:
        assert hook_run.run("bad", None, "manual", env["hooks"], env["log"], env["root"]) == 3
    finally:
        os.chmod(env["log"], 0o644)
    assert "could not write hook log" in capsys.readouterr().err


def test_dispatcher_matches_globs(env):
    seen = []
    event = {"tool_name": "fs_write", "tool_input": {"path": str(env["root"] / "src/pkg/mod.py")}}
    hook_dispatch.dispatch(event, env["hooks"], env["log"], env["root"], runner=lambda *a, **k: seen.append(a[0]))
    assert seen == ["ok"]


def test_dispatcher_ignores_paths_outside_repo(env, tmp_path_factory):
    other = tmp_path_factory.mktemp("other") / "src" / "x.py"
    ran = hook_dispatch.dispatch({"tool_input": {"path": str(other)}}, env["hooks"], env["log"], env["root"], runner=lambda *a, **k: None)
    assert ran == []


def test_glob_double_star_matches_zero_dirs():
    assert hooklib.glob_to_regex("**/app.json").match("app.json")
    assert hooklib.glob_to_regex("**/app.json").match("a/b/app.json")
    assert not hooklib.glob_to_regex("src/*.py").match("src/a/b.py")


def test_report_lists_never_fired(env):
    hook_run.run("ok", None, "manual", env["hooks"], env["log"], env["root"])
    stats = hook_report.summarise(env["hooks"], env["log"])
    text = hook_report.render(stats)
    assert stats["ok"]["runs"] == 1 and stats["ok"]["pass"] == 1
    assert "never fired" in text
    assert "| idle | 0 | never fired |" in hook_report.render(stats, markdown=True)


def test_repo_hook_files_reference_known_ids():
    ids = {h["id"] for h in hooklib.load_hooks()}
    for f in (ROOT / ".kiro" / "hooks").glob("*.kiro.hook"):
        cmd = json.loads(f.read_text())["then"]["command"]
        assert cmd.split()[2] in ids, f.name
