# How Kiro was used to build Conjure

Conjure was built in Kiro Crew, with the Spec Builder app driving a spec-driven workflow and Kiro CLI as the agent backend. This file says what each Kiro feature did, and is plain about what was seen to run and what was not.

## Spec: Requirements → Design → Tasks

The spec lives in `.kiro/specs/i-want-to-build-conjure/`.

| Phase | File | What happened |
|---|---|---|
| Requirements | `requirements.md` | Started from a rough idea. Reviewed over several rounds: the sidebar builder page, "build every app part the docs define", "ask once then install", source location, the Locked Cupboard for parts Conjure cannot fully check, the Halloween naming, the hook log, Spellbook and Banish, and the Kiroween Skeleton Crew rules. 19 requirements plus non-functional ones. |
| Design | `design.md` | Split the system so the LLM only plans, writes and fixes, while plain code decides pass or fail and touches Crew. Section 16 records the spike findings. |
| Tasks | `tasks.md` | 26 ordered tasks, each citing its requirements and ending in a test command. Every commit starts `task <n>:`; `tests/test_spec_hygiene.py` fails if a task has no `_Requirements:_` line. |

The spec changed during the build, and each change went into the spec first:

- `kirocrew-client` is documented but not on PyPI, so Conjure verifies the proxy signature and calls the gateway with its own code (design section 16, task 10.1 and 11.2 text).
- The proxy header is `X-KiroCrew-Proxy`, not `X-Crew-Proxy` as the docs say (house rules, `BE-001`).
- Crew refuses `kirocrew app install|enable|uninstall` from any non-owner process, so install and uninstall became "try, then hand off to the owner and confirm" (tasks 16 and 18).
- The light-mode pumpkin colour failed the WCAG contrast test at 4.47:1 and was darkened (design section 11).

## Steering

Files in `.kiro/steering/`, each a short list of checkable rules:

| File | Inclusion | What it changed in practice |
|---|---|---|
| `product.md` | always | Kept every pass/fail decision and every Crew action in backend code; the agent has no shell |
| `tech.md` | always | Python 3.9 stdlib for `validator/` and `scripts/`, the exact test commands, the real proxy header |
| `structure.md` | always | Where each kind of file goes; tests mirror source folders |
| `security.md` | always | Every subprocess goes through `crew_cli.py`, `smoke.py` or `gitops.py`; deletes only through the contained uninstall path |
| `naming.md` | always | Themed names only in UI text, chat and docs. It forced a rename mid-build: `taste.py` → `smoke.py`, `omen.py` → `report.py`, `TASTE-*` → `RUN-*`, status `banished` → `removed`, and the UI components to plain names |
| `app-rules.md` | fileMatch `templates/**` | A symlink to `skills/conjure-app-rules/SKILL.md`, so the repo's steering and the running Conjurer agent read one file |

## Hooks

Eight hooks, listed in `scripts/hooks.json`. Each exists twice so it can fire in both tools: a Kiro IDE hook in `.kiro/hooks/*.kiro.hook`, and a Kiro CLI `postToolUse` hook in the `conjure-dev` agent (`.kiro/agents/conjure-dev.json`) that runs `scripts/hook_dispatch.py`. Both call `scripts/hook_run.py`, which appends one line per run to `.kiro/hook-runs.jsonl`.

| Hook | Fires on | Runs |
|---|---|---|
| `validate-on-save` | `**/app.json`, `templates/**` | the Inquisitor on the affected app, or the template test |
| `test-on-save` | `backend/`, `validator/`, `scripts/` Python, `ui/src/**` | that area's tests |
| `docs-changed` | `docs/crew/**`, `docs/house-rules.md` | lists the Pact rules that cite the file |
| `spec-sync` | `requirements.md`, `design.md` | reminds to update `tasks.md` |
| `naming-check` | `backend/**/*.py`, `ui/src/**` | `scripts/naming_check.py` |
| `pact-count` | `pact/rules.json`, `README.md`, `KIRO.md`, `app.json`, docs | every stated rule count must match `pact/rules.json` (the store copy said 58 after the Pact grew to 61) |
| `release-check` | `app.json`, `ui/dist/**` | the UI bundle is newer than `ui/src`, and the version is bumped when shipped files changed (a stale bundle or unchanged version made Sync look like it did nothing) |
| `spell-sync` | `spells/*.json`, `README.md`, `requirements.md` | the README and spec 16.1 name the Spellbook spells in its order (renames left old names behind) |

Hook report (`python3 scripts/hook_report.py --markdown`) at the time of writing:

| Hook | Runs | Last run | Pass | Fail |
|---|---|---|---|---|
| spec-sync | 1 | 2026-11-07T02:08:30Z | 1 | 0 |
| docs-changed | 1 | 2026-11-07T02:52:18Z | 1 | 0 |
| validate-on-save | 1 | 2026-11-07T02:52:18Z | 1 | 0 |
| test-on-save | 2 | 2026-11-07T02:52:24Z | 2 | 0 |
| naming-check | 2 | 2026-11-07T02:52:24Z | 2 | 0 |

## Planned, but not seen to run

- **No hook fired on its own during this build.** The work ran in a Crew chat with the default agent, not the `conjure-dev` agent, and not in Kiro IDE. Every logged run is `manual`, or a `postToolUse` event fed to the dispatcher by hand. The `naming-check` and `test-on-save` rules were still enforced, because the same scripts ran in the test suite after each task.
- **The spike ran and changed the code.** The probe app showed that the chat routes ignore an `Authorization` header (the token goes in `?token=`), that driving sessions needs the `permissions.sessionApproval` grant, and that app backends cannot find `kirocrew` on their PATH. All three are fixed. Because the probe's chat calls were refused, no agent turn ran, so agent binding and the agent's write limit are still unobserved.
- **Conjure installs and its backend runs** (task 25): `scripts/e2e_smoke.py` confirms it is enabled, `/health` answers 200 and unsigned requests get 401. A full build through the Sorcerer's Kitchen has not been run yet: it needs Conjure re-installed with the new `sessionApproval` grant.
- **The two showcase apps** are built later with the finished Conjure, outside this spec.
