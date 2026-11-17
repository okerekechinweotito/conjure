import subprocess

import pytest

from backend.crew_cli import CliError, CrewCli
from fakes import FakeCli, FakeGateway


def test_disallowed_verbs_and_bad_names_refused(tmp_path):
    cli = CrewCli(tmp_path)
    with pytest.raises(CliError):
        cli.build_args("purge", "x")
    with pytest.raises(CliError):
        cli.build_args("enable", "Bad;rm")
    with pytest.raises(CliError):
        cli.build_args("init", "ok-name", tmp_path, ["--evil"])


def test_path_outside_apps_dir_refused(tmp_path):
    cli = CrewCli(tmp_path / "apps")
    (tmp_path / "apps").mkdir()
    with pytest.raises(CliError):
        cli.build_args("install", tmp_path / "elsewhere")
    with pytest.raises(CliError):
        cli.build_args("install", tmp_path / "apps" / ".." / "x")
    assert cli.build_args("install", tmp_path / "apps" / "my-app")[-1].endswith("/apps/my-app")


def test_init_flags_sorted_and_deduped(tmp_path):
    args = CrewCli(tmp_path).build_args("init", "my-app", tmp_path, ["--ui", "--cron", "--ui"])
    assert args == ["app", "init", "my-app", "--dir", str(tmp_path.resolve()), "--cron", "--ui"]


def test_timeout_returns_failure_not_exception(tmp_path):
    def slow(argv, timeout):
        raise subprocess.TimeoutExpired(argv, timeout)

    res = CrewCli(tmp_path, runner=slow).run_sync("list")
    assert res.ok is False and res["reason"] == "timeout"


def test_owner_refusal_is_recognised(tmp_path):
    msg = "gateway refused: The gateway could not verify this process as the local owner."
    cli = FakeCli(tmp_path, {"install": (1, "", msg)})
    res = cli.run_sync("install", tmp_path / "a-app")
    assert not res.ok and res["reason"] == "owner_required"
    assert cli.manual_commands("enable", "a-app") == "kirocrew app enable a-app"


def test_list_parsing(tmp_path):
    out = "NAME   VERSION  STATUS   DISPLAY NAME\nmy-app 0.1.0    enabled  My App\n"
    cli = CrewCli(tmp_path)
    assert cli.installed(out, "my-app") == "enabled"
    assert cli.installed(out, "other") is None
    assert cli.installed_version(out, "my-app") == "0.1.0"
    assert cli.installed_version("my-app enabled\n", "my-app") is None


def test_update_args_are_checked(tmp_path):
    cli = CrewCli(tmp_path / "apps")
    (tmp_path / "apps").mkdir()
    args = cli.build_args("update", "my-app", tmp_path / "apps" / "my-app")
    assert args[:4] == ["app", "update", "my-app", "--source"] and args[-1].endswith("/apps/my-app")
    with pytest.raises(CliError):
        cli.build_args("update", "my-app", tmp_path / "elsewhere")
    with pytest.raises(CliError):
        cli.build_args("update", "Bad;rm", tmp_path / "apps" / "x")


async def test_fake_gateway_records_and_replies():
    gw = FakeGateway(on_send=lambda slot, m: "ok")
    await gw.create_slot("s1", "conjurer", "t")
    await gw.send("s1", "hi")
    assert gw.sent == [("s1", "hi")]
    assert (await gw.history("s1"))["messages"][-1]["content"] == "ok"
