# Tasks: Conjure

Work top to bottom. Each task ends with its verification passing and a commit whose message starts `task <n>:` (req 14.2). Python commands use `python3`; UI commands run in `ui/`. Paths are relative to the repo root.

- [x] 1. Spike: settle the open risks from design section 16
  - [x] 1.1 Write `scripts/spike_probe.py`, a throwaway app backend packaged under `$KIROCREW_SCRATCH/conjure-spike/` that, when enabled, tries in turn: `kirocrew app list` as a subprocess; the app-token exchange, `POST /api/chat/slots`, `POST /api/chat` and `GET /api/chat/slots/<slot>` (no `kirocrew-client`: it is not published), plus an agent `fs_write` under its data dir; and records every gateway path it called and every error to a JSON file in its data dir.
  - [x] 1.2 Install and enable the probe app with the Crew CLI, read the result file, then uninstall the probe app.
  - [x] 1.3 Write the answers to all four risks into design.md section 16 and into `.kiro/steering/tech.md` (created in task 2 if not yet present), including the exact `permissions.api` list and whether Summon/Banish run the CLI or fall back to manual commands.
  - Verify: the probe result file exists and each of the four risks has a written answer.
  - _Requirements: 11.2, 11.6, 11.7, 13.3, NFR Safety 6_

- [x] 2. Repo skeleton and steering
  - [x] 2.1 Add `LICENSE` (MIT), `.gitignore` (ignores `ui/node_modules/`, `__pycache__/`, `.venv/`, `.pytest_cache/`; does not ignore `.kiro/` or `ui/dist/`), `pytest.ini` with `testpaths = tests`.
  - [x] 2.2 Write `.kiro/steering/product.md`, `tech.md`, `structure.md`, `security.md`, `naming.md` with the front matter and rules in design section 12; each rule names a file, command or symbol.
  - [x] 2.3 Write `tests/test_spec_hygiene.py`: fails if any task in `tasks.md` lacks a `_Requirements:_` line, if `.gitignore` lists `.kiro`, or if a steering file lacks front matter.
  - Verify: `python3 -m pytest tests/test_spec_hygiene.py`.
  - _Requirements: 14.1, 14.4, 14.5, 19.3, 19.4_

- [x] 3. Hook infrastructure and run log
  - [x] 3.1 Write `scripts/hook_run.py <id> [--file PATH] [--event EVENT]`: looks up the hook's command in `scripts/hooks.json` (id, patterns, command), runs it, appends one line to `.kiro/hook-runs.jsonl` with `at`, `hook`, `event`, `file`, `result`, `ms` under `fcntl.flock`, prints a warning and keeps the command's exit code if logging fails.
  - [x] 3.2 Write `scripts/hook_dispatch.py`: reads a Kiro CLI `postToolUse` event JSON from stdin, extracts the written path, runs `hook_run.py` for every hook whose patterns match, with `--event postToolUse`.
  - [x] 3.3 Write `scripts/hook_report.py`: prints runs, last run, pass and fail per hook id in `scripts/hooks.json`, and "never fired" for zero runs.
  - [x] 3.4 Add the `spec-sync` hook: entry in `scripts/hooks.json`, `.kiro/hooks/spec-sync.kiro.hook`, and `.kiro/agents/conjure-dev.json` with the `postToolUse` hook on `fs_write` calling the dispatcher.
  - [x] 3.5 Tests in `tests/scripts/test_hooks.py`: log line has exactly the six fields; a failing command logs `fail`; an unstartable command logs `error`; a read-only log file still returns the command's exit code; dispatcher matches globs; report lists "never fired".
  - Verify: `python3 -m pytest tests/scripts/test_hooks.py` and `python3 scripts/hook_run.py spec-sync --event manual` appends a line.
  - _Requirements: 14.7, 14.8, 15.1, 15.2, 15.3, 15.4, 15.5_

- [x] 4. The Old Scrolls (docs library)
  - [x] 4.1 Write `scripts/sync_docs.py` with the page list from design section 10: temp-file download, replace only on non-empty success, update `docs/crew/SOURCES.json` with `path`, `url`, `fetchedAt`, `sha256`, print changed and failed pages.
  - [x] 4.2 Run it to create the initial copies under `docs/crew/` and commit them.
  - [x] 4.3 Tests in `tests/scripts/test_sync_docs.py` against a local fake HTTP server: unchanged page, changed page, failed page keeps old copy, empty body rejected.
  - Verify: `python3 -m pytest tests/scripts/test_sync_docs.py`; `docs/crew/SOURCES.json` lists 9 entries.
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 5. The Pact
  - [x] 5.1 Write `pact/rules.json` with every rule listed in req 7.2, using the id prefixes in design section 4, each citing a `docs/crew/` file and section and stating `appliesTo` and `auto`.
  - [x] 5.2 Tests in `tests/validator/test_pact.py`: ids unique and well-formed; severities valid; every `source` file exists; every `appliesTo` value is an ingredient id or `*`.
  - Verify: `python3 -m pytest tests/validator/test_pact.py`.
  - _Requirements: 7.1, 7.2, 6.6_

- [x] 6. Inquisitor core
  - [x] 6.1 Write `validator/pact.py` (load rules, registry mapping rule id to check function), `validator/__main__.py` (`python3 -m validator <dir> [--json] [--only]`, exit 0/1/2, findings sorted by rule then path), stdlib only, Python 3.9 syntax.
  - [x] 6.2 Write `validator/affected.py`: `python3 -m validator.affected <docs file>` prints the rules whose `source` is that file.
  - [x] 6.3 Add the `docs-changed` hook (`scripts/hooks.json` entry and `.kiro/hooks/docs-changed.kiro.hook`).
  - [x] 6.4 Tests in `tests/validator/test_core.py`: exit codes; JSON shape `{rule, severity, path, message}`; running twice gives identical bytes; `--only` filters; `affected` output; registry and Pact agree (every `auto: true` rule has a check, every check has a rule) — marked `xfail` until task 7 finishes, then strict.
  - Verify: `python3 -m pytest tests/validator/test_core.py`.
  - _Requirements: 7.3, 9.8, 9.9, NFR Reliability 2_

- [x] 7. Inquisitor checks (one module per area, each with a passing and a failing fixture app per rule under `tests/fixtures/`)
  - [x] 7.1 `checks/manifest.py`, `checks/paths.py`, `checks/crons.py`: required fields, kebab-case name, semver, path containment and no absolute or `..` paths, cron `every` xor `cron_expr`, boolean `enabled`.
  - [x] 7.2 `checks/ui.py`, `checks/contributes.py`: pages have `route` and `label`; panel tab, session control and file-menu limits and required fields; command `autoSend` needs `argument`; `hosts` only on URL arguments; file-menu items need a backend.
  - [x] 7.3 `checks/packaging.py`: host modules external in `vite.config.ts`; declared bundles present; no runtime file under `node_modules`, `.git`, `__pycache__`, `.venv`.
  - [x] 7.4 `checks/backend.py`, `checks/mcp.py`: HMAC verification present (Python and Node), no `0.0.0.0`, `backend.hooks` format `module.path:callable`, `type: "exec"` for binary launchers, MCP entries use `command`/`args`/`url`/`env`.
  - [x] 7.5 `checks/skills.py`, `checks/agents.py`: skill front matter `name` and `description`; agent JSON valid with `name`; SOP files exist.
  - [x] 7.6 `checks/permissions.py`, `checks/setup.py`, `checks/store.py`: used `/api/` literals covered by `permissions.api` (error) and unused prefixes (warning); `configSchema` is valid JSON Schema shape; at most 5 screenshots and 10 highlights; art files exist at declared paths.
  - [x] 7.7 `checks/files.py`: `README.md` present with the four required sections; secret patterns; placeholder patterns (`TODO`, `FIXME`, `lorem ipsum`, `sample-agent`, `sample-skill`).
  - [x] 7.8 Make the registry-agreement test from 6.4 strict; add a test that `kirocrew_client.AppManifest.validate()` (skipped if not installed) agrees with the manifest checks on every manifest fixture.
  - [x] 7.9 Add the `validate-on-save` hook (`scripts/hooks.json` entry and `.kiro/hooks/validate-on-save.kiro.hook`).
  - Verify: `python3 -m pytest tests/validator`.
  - _Requirements: 7.2, 9.1, 9.8, NFR Safety 1, NFR Safety 2, NFR Safety 3_

- [x] 8. Templates and the shared app-rules file
  - [x] 8.1 Write `templates/`: `ui/vite.config.ts` with the externals, `backend/python/server.py` (aiohttp, `127.0.0.1`, `$PORT`, `verify_proxy_request`, `/health`), `backend/node/server.mjs` (same with `verifyProxyRequest`), `mcp/server.py` (stdio JSON-RPC `initialize` and `tools/list`), `README.md.tmpl` with the four sections, `art/icon.svg`, `art/hero-light.svg`, `art/hero-dark.svg`.
  - [x] 8.2 Write `skills/conjure-app-rules/SKILL.md` with combined front matter (`name`, `description`, `inclusion: fileMatch`, `fileMatchPattern: "templates/**"`) and the app-writing rules; create `.kiro/steering/app-rules.md` as a relative symlink to it.
  - [x] 8.3 Tests in `tests/test_templates.py`: a fixture app assembled from every template passes `python3 -m validator` with zero errors; the steering symlink resolves inside the repo.
  - Verify: `python3 -m pytest tests/test_templates.py`.
  - _Requirements: 8.4, 8.5, 8.6, 8.7, 14.6, NFR Safety 3_

- [x] 9. The Spellbook
  - [x] 9.1 Write `backend/ingredients.py` with the table in design section 5 (id, field, needs, scaffold flag, Taste steps, level, one-line explanation, plain and themed labels).
  - [x] 9.2 Write at least 6 spells in `spells/*.json`, including `graveyard-shift` (agent, cron, command, skill) and `haunted-ledger` (UI page, Python backend, MCP server, skill), both `showcase: true`.
  - [x] 9.3 Tests in `tests/test_spells.py`: every spell has the required fields; ingredients are valid ids; together the spells cover every Full ingredient; no spell uses a Locked Cupboard ingredient.
  - Verify: `python3 -m pytest tests/test_spells.py`.
  - _Requirements: 16.1, 16.2, 16.3, 16.6, 19.1, 2.1_

- [x] 10. Backend foundation
  - [x] 10.1 Write `backend/server.py` (aiohttp on `127.0.0.1:$PORT`), `backend/auth.py` (`require_proxy` middleware using `verify_proxy_request`, `/health` exempt), `backend/store.py` (data dir, atomic `write_json`, per-build locks, `builds.json` index). No `requirements.txt`: `kirocrew-client` is not published (design section 16) and `aiohttp` comes with the gateway's interpreter.
  - [x] 10.2 Add routes `GET /health`, `GET /ingredients`, `GET /spells`, `GET /docs/status` (30-day stale flag from `SOURCES.json`), `POST /docs/sync` (runs `scripts/sync_docs.py`, returns changed pages and affected rules).
  - [x] 10.3 Add the `test-on-save` hook (`scripts/hooks.json` entry and `.kiro/hooks/test-on-save.kiro.hook`).
  - [x] 10.4 Tests in `tests/backend/test_foundation.py`: unsigned and stale requests get 401; `/health` open; atomic write leaves no partial file on a simulated crash; stale flag at 31 days, not at 29.
  - Verify: `python3 -m pytest tests/backend/test_foundation.py`.
  - _Requirements: 6.5, 2.1, NFR Safety 3, NFR Safety 6, NFR Reliability 1_

- [x] 11. Crew CLI and gateway wrappers
  - [x] 11.1 Write `backend/crew_cli.py`: `run(verb, *args)` with the allow-list, list-form arguments, kebab-case name check, path containment under `data/apps`, per-verb timeouts, result recorded for build history.
  - [x] 11.2 Write `backend/gateway.py`: a direct REST wrapper (no `kirocrew-client`) for app-token exchange, `create_slot`, `send`, `history` and `stop`, using the gateway routes read from source (`/api/apps/<app>/token`, `/api/chat/slots`, `/api/chat`, `/api/chat/slots/<slot>`, `/api/chat/slots/<slot>/stop`); turn completion is detected by polling history plus signal files rather than a WebSocket; plus `FakeGateway` and `FakeCli` in `tests/backend/fakes.py`. Live confirmation of these routes is part of task 1.
  - [x] 11.3 Tests in `tests/backend/test_wrappers.py`: disallowed verbs and bad names refused; path outside `data/apps` refused; timeout returns a failure, not an exception.
  - Verify: `python3 -m pytest tests/backend/test_wrappers.py`.
  - _Requirements: 11.2, 11.8, 17.5, NFR Safety 4_

- [x] 12. Taste steps
  - [x] 12.1 Write `backend/smoke.py` with every step and timeout in design section 9 (UI build, Python compile, Node parse, backend smoke with unsigned-request 401 check, MCP smoke, `bash -n`, dependency probe), producing `RUN-*` findings.
  - [x] 12.2 Add `tests/fixtures/taste/` with a tiny good and bad backend and MCP server; tests in `tests/backend/test_taste.py` for each step's pass and fail, and that started processes are always stopped.
  - Verify: `python3 -m pytest tests/backend/test_taste.py`.
  - _Requirements: 9.2, 9.3, 9.4, 9.5_

- [x] 13. Pipeline: Divine
  - [x] 13.1 Write `backend/schemas/plan.schema.json` and a stdlib schema checker for it.
  - [x] 13.2 Write `backend/pipeline.py` start of the stage machine: `POST /builds` (409 when the global build lock is held), docs staleness warning, slot creation with agent `conjurer`, seed message with selections, incantation in a `DATA` block and absolute paths; wait on `chat_done`; validate `plan.json`, send schema errors back once.
  - [x] 13.3 Add routes `GET /builds`, `GET /builds/<id>`, `GET|POST /builds/<id>/messages`, `POST /builds/<id>/approve`, `POST /builds/<id>/cancel`.
  - [x] 13.4 Tests in `tests/backend/test_divine.py` with fakes: busy returns 409; incantation is fenced; invalid plan gets one retry then `waiting_user`; approve without a valid plan refused; cancel keeps files and sets `cancelled`.
  - Verify: `python3 -m pytest tests/backend/test_divine.py`.
  - _Requirements: 3.1, 3.2, 3.5, 3.6, 3.7, 4.1, 4.2, 4.3, 4.4, 5.4, 5.5, NFR Safety 5_

- [x] 14. Pipeline: Brew, Taste, Exorcise
  - [x] 14.1 Brew: refuse when `data/apps/<name>` exists and return the choice (new name or change build); run `kirocrew app init` with flags from the ingredients; drop unneeded sample files; copy templates; send the Brew message; wait for `chat_done` plus `signals/generate.done`.
  - [x] 14.2 Taste and Exorcise loop: run the Inquisitor and Taste, write `findings-<round>.json`, send error findings for up to 3 rounds, wait for `signals/fix-<n>.done`, set `failed` after round 3; 15-minute agent stage timeout; `POST /builds/<id>/retry`.
  - [x] 14.3 Tests in `tests/backend/test_brew_loop.py`: existing dir is never overwritten; pass on round 0 goes to Omen; errors fixed on round 2 pass; errors after round 3 set `failed` and hide Summon; timeout sets `failed` with reason; retry re-sends the stage message.
  - Verify: `python3 -m pytest tests/backend/test_brew_loop.py`.
  - _Requirements: 5.1, 5.2, 8.1, 8.3, 8.4, 8.9, 9.1, 9.6, 9.7_

- [x] 15. Omen (build report)
  - [x] 15.1 Write `backend/report.py`: render `CONJURE_REPORT.md` with built items and levels, not-built items and reasons, every Pact rule as pass/fail/warning/reviewed-by-Conjurer, unchecked parts with their manual tests, differences from the request, user actions, install commands, a registry entry and the publishing checklist.
  - [x] 15.2 On pass: `git init`, `git add -A`, `git commit -m "conjure: <name> <version>"` in the source dir. Report is also written on failure and cancel.
  - [x] 15.3 Tests in `tests/backend/test_omen.py`: unchecked parts never shown as passed; failed and cancelled builds still get a report; registry entry `name` matches `app.json`.
  - Verify: `python3 -m pytest tests/backend/test_omen.py`.
  - _Requirements: 8.8, 10.1, 10.2, 10.3, 10.4, 10.5_

- [x] 16. Summon (install and enable)
  - [x] 16.1 `POST /builds/<id>/install {replaceExisting}` in `backend/install.py`: refuse unless the build passed; detect a name clash with `kirocrew app list` and require `replaceExisting`; try install and enable with the CLI; on enable failure uninstall to avoid a half-installed app; when Crew answers "owner only" (design section 16), return a hand-off with the source path, the App Store route and the exact commands, and confirm with `POST /builds/<id>/install/confirm`, which reads `kirocrew app list` before recording `installed`.
  - [x] 16.2 Tests in `tests/backend/test_install.py`: clash without `replaceExisting` refused; success sets `installed`; enable failure rolls back; failure leaves source untouched; never calls the CLI for an app not in this build.
  - Verify: `python3 -m pytest tests/backend/test_install.py`.
  - _Requirements: 11.1, 11.2, 11.4, 11.5, 11.6, 11.7, 11.8, NFR Reliability 1_

- [x] 17. Change a generated app and copy source
  - [x] 17.1 `POST /builds/<id>/change`: new build with `kind: "change"` on the existing source; Divine plan lists files to change and a `bump`; Change message replaces Brew; Omen bumps `version` and commits; Summon re-installs after one yes.
  - [x] 17.2 `POST /builds/<id>/copy {target}`: refuses an existing target, copies the source tree.
  - [x] 17.3 Tests in `tests/backend/test_change.py`: patch, minor and major bumps; checks re-run; copy refuses existing target.
  - Verify: `python3 -m pytest tests/backend/test_change.py`.
  - _Requirements: 12.1, 12.2, 12.3, 12.4, 8.2_

- [x] 18. Banish
  - [x] 18.1 `POST /builds/<id>/uninstall {deleteSource}` in `backend/install.py` (plain route name; the UI shows Banish): refuse names not in `builds.json` and `conjure`; uninstall via the CLI or hand off to the owner and confirm with `POST /builds/<id>/uninstall/confirm`; keep the source while the app is still listed; delete the source only when `deleteSource`, never through a symlink and only directly under `data/apps/`; keep the report beside the build record; set `banished`.
  - [x] 18.2 Tests in `tests/backend/test_install.py`: refuses `conjure` and unknown apps; uninstall failure keeps source; symlink pointing outside `data/apps` is refused; `deleteSource: false` keeps source and report.
  - Verify: `python3 -m pytest tests/backend/test_install.py`.
  - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5, 17.6, 17.7_

- [x] 19. The Conjurer agent and skills
  - [x] 19.1 Write `agents/conjurer.json` per design section 8, adjusted to the task 1 answers on slot binding and `allowedPaths`.
  - [x] 19.2 Write `skills/conjure-plan/SKILL.md`, `skills/conjure-generate/SKILL.md`, `skills/conjure-fix/SKILL.md` with the procedures in design section 8, the DATA-block rule, the 3-question limit, the build/unchecked/not built labels, the advisory-permission note, the credentials rule, and the signal files written last.
  - [x] 19.3 Tests in `tests/test_agent_assets.py`: the agent has no shell tool; skills pass the Inquisitor's skill checks; each skill names the signal file it writes.
  - Verify: `python3 -m pytest tests/test_agent_assets.py`.
  - _Requirements: 3.3, 3.4, 4.1, 4.2, 4.3, 4.4, 4.5, 6.6, 8.5, 8.9, NFR Safety 5_

- [x] 20. UI foundation and theme
  - [x] 20.1 Create `ui/package.json`, `ui/vite.config.ts` (ESM library build, externals), `ui/tsconfig.json`, Vitest + Testing Library setup, and an SDK module mock for tests.
  - [x] 20.2 Write `ui/src/theme.css` with the tokens in design section 11 scoped to `.conjure[data-mode]`, the `cj-bubble` keyframes and the reduced-motion override; write `ui/src/ThemedLabel.tsx`.
  - [x] 20.3 Write `scripts/naming_check.py` and add the `naming-check` hook (`scripts/hooks.json` entry and `.kiro/hooks/naming-check.kiro.hook`).
  - [x] 20.4 Tests: `ui/src/theme.test.ts` checks WCAG contrast for every text/background pair and no gradients; `ThemedLabel` always renders the plain name; `tests/scripts/test_naming_check.py` flags a themed identifier and a bare themed UI string.
  - Verify: `cd ui && npm install && npm test -- --run` and `python3 -m pytest tests/scripts/test_naming_check.py`.
  - _Requirements: 18.2, 18.3, 18.4, 18.5, 18.6, 18.7, 14.7_

- [x] 21. UI: Kitchen, Spellbook, Ingredients, Incantation
  - [x] 21.1 Write `BuilderPage.tsx` (one-screen layout from design section 11, docs-stale banner with Sync), `StarterIdeas.tsx`, `Ingredients.tsx` (needs auto-select with reason, options for runtime, OS and lifecycle, "Let Conjure decide"), `AdvancedParts.tsx` (collapsed, nothing selected, "not fully checked" tags, skipped-checks notice), `DescriptionBox.tsx` with the Divine (Plan) button.
  - [x] 21.2 Tests: spell fills incantation and ingredients without calling `POST /builds`; selecting `file-menu` selects `backend` and shows why; Locked Cupboard starts closed with nothing ticked; submit allowed with no selection; busy (409) shows the running build's name.
  - Verify: `cd ui && npm test -- --run`.
  - _Requirements: 1.3, 1.5, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 6.5, 16.4, 16.5_

- [x] 22. UI: live build view
  - [x] 22.1 Write `StageTrack.tsx` (six stages, bubble only while running), `PlanCard.tsx` (labels, reasons with doc refs, permissions with advisory notes, Approve and Ask for changes), `ChatThread.tsx` (history and reply box), `Findings.tsx` (rule, path, message, fix round), `ReportView.tsx` (`MarkdownRenderer`), `InstallPanel.tsx` (one question with permissions, clash question, owner hand-off with Copy path, Open the App Store and Done, Open app via `useNavigate`, manual commands on failure or no), all composed in `BuildView.tsx`.
  - [x] 22.2 Poll `GET /builds/<id>` every 2 s while open and unfinished; reopening the page restores the current build.
  - [x] 22.3 Tests: stages render for each status; Summon hidden when `failed`; clash shows a separate question; Open app navigates to the page route; polling stops when done.
  - Verify: `cd ui && npm test -- --run`.
  - _Requirements: 3.2, 3.5, 3.6, 3.7, 5.1, 5.2, 5.3, 5.4, 5.5, 9.7, 10.1, 11.1, 11.3, 11.5, 11.6, 11.7_

- [x] 23. UI: the Crypt, Change and Banish
  - [x] 23.1 Write `PastBuilds.tsx` (name, status, version, Open, Change, Copy source, Banish) and `UninstallDialog.tsx` (app name, what will be removed, "Also delete the source" unticked, owner hand-off; replaced in task 33: the source is deleted by default, with Copy source first), plus `index.tsx` composing the page. Removed builds have status `removed`, shown as Banished (Removed).
  - [x] 23.2 Tests: Banish asks before acting; "delete source" unticked by default (later: deleted by default, task 33); removed builds show "Banished (Removed)"; Change opens a change build.
  - Verify: `cd ui && npm test -- --run`.
  - _Requirements: 1.3, 8.2, 12.1, 17.1, 17.2, 17.4, 17.7_

- [x] 24. Conjure's own manifest, art and bundle
  - [x] 24.1 Write `ui/assets/icon.png` (512×512, a ghost, later a skull drawn by `scripts/make_icon.py` with a dark-theme variant; the sidebar shows `iconPath`, since only built-in apps get named line icons), `ui/assets/hero-light.svg`, `ui/assets/hero-dark.svg` in the palette.
  - [x] 24.2 Write `app.json` per design section 3 with `permissions.api` from task 1; build `ui/dist/index.mjs` and commit it.
  - [x] 24.3 Add `tests/test_self_check.py`: `python3 -m validator .` returns zero errors on the repo.
  - Verify: `cd ui && npm run build`, `python3 -m pytest tests/test_self_check.py`.
  - _Requirements: 1.1, 1.2, 1.4, 13.1, 13.2, 18.8_

- [x] 25. Install Conjure and smoke-test it
  - [x] 25.1 Write `scripts/e2e_smoke.py`: installs and enables Conjure from the repo with the Crew CLI, checks `kirocrew app info conjure` shows enabled, calls `/apps/conjure/api/health` through the gateway, and prints the page URL.
  - [x] 25.2 Run it, then run the full suites.
  - Verify: `python3 scripts/e2e_smoke.py`, `python3 -m pytest`, `cd ui && npm test -- --run`.
  - _Requirements: 13.3, 1.1, 1.4_

- [x] 26. README, KIRO.md and demo script
  - [x] 26.1 Write `README.md`: what Conjure does, Skeleton Crew category, the two showcase spells, install steps, permissions and why, the themed-name table with plain names.
  - [x] 26.2 Write `KIRO.md`: spec phases, each steering file and what it changed, the output of `python3 scripts/hook_report.py`, and a plain list of anything planned but never seen to run.
  - [x] 26.3 Write `docs/demo-script.md` with the scenes in req 19.6, each with a target length, totalling under 3 minutes.
  - [x] 26.4 Extend `tests/test_spec_hygiene.py`: README names the category and both spells; `KIRO.md` contains a hook report table; the demo script's scene lengths sum to under 180 seconds.
  - Verify: `python3 -m pytest tests/test_spec_hygiene.py`.
  - _Requirements: 19.5, 19.6, 19.7, 19.8, 18.1_

## Added after the first build

Each task below changed `requirements.md` first, then `design.md` section 17, then code.

- [x] 27. Each generated app draws its own icon
  - [x] 27.1 Plan fields `icon.idea` and `icon.color`; skills tell the Conjurer to draw `assets/icon.svg` and never write `icon.png`.
  - [x] 27.2 Write `validator/svgicon.py` and `validator/checks/icon.py` (`STORE-003`, `STORE-004`), and `backend/art.py` (render, heroes, `STORE-005`), run before the validator in Taste.
  - [x] 27.3 Tests: `tests/backend/test_art.py`, new cases in `tests/validator/test_checks.py`.
  - Verify: `.venv/bin/python -m pytest tests/backend/test_art.py tests/validator`.
  - _Requirements: 8.7, 8.7a, 8.7b, 8.7c_

- [x] 28. Update a changed Crypt app in place
  - [x] 28.1 `crew_cli.py` allows `app update <name> --source <dir>`; `install.py` updates a changed, installed app instead of uninstalling it; Done waits for the new version.
  - Verify: `.venv/bin/python -m pytest tests/backend/test_install.py`.
  - _Requirements: 11.10_

- [x] 29. Optimize prompt in the description box
  - [x] 29.1 `gateway.optimize`, `Pipeline.optimize`, route `POST /api/optimize`, `permissions.api` gains `/api/optimizer/optimize`.
  - [x] 29.2 `DescriptionBox.tsx`: sparkles button, Cmd+Shift+Enter, overlay with Cancel; errors name the cause.
  - Verify: `.venv/bin/python -m pytest tests/backend/test_edge_cases.py -k optimize`, `cd ui && npm test -- --run`.
  - _Requirements: 3.8, 3.8a, 3.8b, 3.8c_

- [x] 30. Bug hunt: backend, validator and UI hardening
  - [x] 30.1 Fixes listed in design section 17, "Hardening from the bug hunt".
  - [x] 30.2 Tests: `tests/backend/test_edge_cases.py`, `ui/src/edgeCases.test.tsx`.
  - Verify: `.venv/bin/python -m pytest`, `cd ui && npm test -- --run`, `python3 -m validator .`.
  - _Requirements: NFR Safety, NFR Reliability, 13.1_

- [x] 31. Recognise every Crew owner-only refusal
  - [x] 31.1 `OWNER_REFUSAL` matches "local owner" and "cannot request an owner token".
  - Verify: `.venv/bin/python -m pytest tests/backend/test_edge_cases.py -k refusal`.
  - _Requirements: 11.2, 17.6_

- [x] 32. Banish opens the app page and watches
  - [x] 32.1 Watcher in `install.py`, route `/uninstall/stop`, resume on startup; the Crypt shows Waiting for Uninstall, Open app page and Stop waiting.
  - Verify: `.venv/bin/python -m pytest tests/backend/test_edge_cases.py -k "banish or waiting"`.
  - _Requirements: 17.3a, 17.3b, 17.3c_

- [x] 33. Banish deletes the source by default
  - [x] 33.1 No checkbox; Copy source first opens Copy source; other builds of the app are marked removed from their full records.
  - Verify: `.venv/bin/python -m pytest tests/backend/test_install.py`, `cd ui && npm test -- --run`.
  - _Requirements: 17.4, 17.7_

- [x] 34. One card per app in the Crypt
  - [x] 34.1 `collapseByApp` in `PastBuilds.tsx`; no version on the card.
  - Verify: `cd ui && npm test -- --run`.
  - _Requirements: 17.10_

- [x] 35. Three more repo hooks
  - [x] 35.1 `scripts/pact_count.py`, `scripts/release_check.py`, `scripts/spell_sync.py`, wired into `scripts/hooks.json` and `.kiro/hooks/`.
  - [x] 35.2 Tests: `tests/scripts/test_release_hooks.py`.
  - Verify: `.venv/bin/python -m pytest tests/scripts`, `python3 scripts/hook_report.py`.
  - _Requirements: 14.7, 14.7a, 14.8, 15.1_

- [ ] 36. Skeleton Crew submission
  - [x] 36.1 Build `tetris-break` and `sticky-board` (Sticky Board) with Conjure; copy each into `showcase/<app-name>/`, without `.git` or `node_modules`, with install paths pointing at the repo folder.
  - [x] 36.2 Make the GitHub repo public after a secret scan of the history.
  - [ ] 36.3 Record the demo video from `docs/demo-script.md`.
  - Verify: `ls showcase`, `gh repo view okerekechinweotito/conjure --json visibility`.
  - _Requirements: 19.1, 19.1a, 19.3, 19.6_


- [x] 37. Final fixes before submission
  - [x] 37.1 The model picker says it is loading and tries again every 8 seconds while the Crew model list is not ready.
  - [x] 37.2 The optimizer note says no changes came back, which is true for a clear prompt and for an optimizer failure.
  - [x] 37.3 Rename reads the old name from the `app.json` of the app first.
  - Verify: `.venv/bin/python -m pytest`, `cd ui && npm test -- --run`.
  - _Requirements: 3.3c, 3.8, 12.6_
