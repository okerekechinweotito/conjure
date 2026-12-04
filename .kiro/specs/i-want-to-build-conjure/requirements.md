# Requirements: Conjure

## Goal

Conjure is a Kiro Crew app that builds other Kiro Crew apps. It has its own entry in the Crew dashboard sidebar. Clicking it opens the Conjure builder view, where the user picks the parts their app needs and describes the app in a few sentences. Conjure turns that into a short build plan, generates the app from the official Crew app docs, checks the result against rules taken from those docs, fixes what fails, and reports anything it could not build. It then asks once and, on approval, installs and enables the app.

Conjure itself is built the Kiro way: its repo carries steering files, hooks and specs under `.kiro/`, and it ships a local copy of the Crew docs so its agents read the same source every time.

## Scope

Conjure can generate every contribution type the Crew app docs define:

| Contribution | Manifest field | Verification level |
|---|---|---|
| Skills | `skills` | Full: validator |
| Agents | `agents` | Full: validator |
| SOPs | `sops` | Full: validator |
| Crons | `crons` | Full: validator, registered on enable |
| Command Bar rows | `contributes.commands` | Full: validator, visible on enable |
| Dashboard UI pages | `ui.pages` | Full: validator, UI build, page loads after enable |
| Side-panel tabs | `contributes.panelTabs` | Full: validator, UI build |
| Session controls | `contributes.sessionControls` | Full: validator, UI build |
| File-menu actions | `contributes.fileMenuItems` | Full: validator, backend route exists |
| Backend process (Python or Node) | `backend` | Full: validator, starts and answers its health check |
| In-gateway backend hooks | `backend.hooks` | Full: validator, Python compiles |
| MCP server | `mcpServers` | Full: validator, server starts and lists its tools |
| Lifecycle scripts | `setup` | Full: validator, shell syntax check, `onInstall` / `onEnable` run for real during install |
| App config schema | `setup.configSchema` | Full: validator (valid JSON Schema) |
| Dependencies | `dependencies` | Full: validator, required commands probed |
| Store listing art | `iconPath`, `heroImage*`, `screenshots` | Full: generated SVG/PNG files exist at declared paths |
| Self-managed apps (Advanced) | `resources: "app"`, `lifecycle: "app"` | Unchecked: validator and registration code only; the user's own program must start and register |
| Client-install apps (Advanced) | `platform.installMode: "client"` | Unchecked: validator and shell syntax check only; Crew shows these steps for the user to run on their machine |
| Native or Electron launchers (Advanced) | `openCommand` | Unchecked: validator only; Conjure does not build native binaries |

A part is **Full** when Conjure builds it and runs it. A part is **Unchecked** when the working piece runs outside Crew, so Conjure can only check its files.

**Out of scope:** opening the pull request that lists an app in the public App Store registry. Conjure writes the registry entry and the publishing checklist; the user opens the PR.

## Glossary

- **Builder view**: the Conjure dashboard page reached from the sidebar.
- **Part picker**: the controls in the builder view where the user selects contribution types and options before writing a description.
- **Generated app**: the app source directory Conjure produces.
- **Docs library**: the local markdown copy of the Crew docs inside the Conjure repo.
- **Rulebook**: the list of checkable rules extracted from the docs library, each with a stable id and a source citation.
- **Validator**: the deterministic program that checks a generated app against the rulebook.
- **Build report**: the written summary of what was built, what was not, and why.

## Requirements

### 1. Open the builder view

**User story:** As a user, I want a Conjure icon in the Crew sidebar, so that I can open the builder in one click.

**Acceptance criteria:**

1. WHEN Conjure is enabled THE SYSTEM SHALL show a "Conjure" entry with an icon in the dashboard sidebar.
2. WHEN the user clicks the entry THE SYSTEM SHALL open the builder view.
3. THE builder view SHALL fit the page without page scrolling, in three panes: past builds with a "New app" button on the left, the current stage in the middle, and the build chat on the right. Each pane scrolls on its own when its content is long. The user SHALL be able to drag the bars between panes (or focus one and use the arrow keys) to change the left pane's width between 160 and 340 px and the chat's between 360 and 760 px; the middle pane keeps at least 420 px, the widths are remembered in the browser, and a double-click on a bar resets it.
3a. WHEN no build is open THE middle pane SHALL show the description box, a parts summary with an "Edit parts" button, the Spellbook as one-line chips, and the "Plan" button.
3b. WHEN a build is open THE middle pane SHALL show the stage track and only the card for the current stage: the plan while planning, findings while checking or fixing, and the install panel with the report (collapsed) once it passed.
4. THE SYSTEM SHALL also add a Command Bar row "New Conjure app" that opens the builder view.
5. THE builder view SHALL follow the active dashboard theme by using the `@kirocrew/app-sdk/ui` components and theme hook.

### 2. Pick parts before describing

**User story:** As a user, I want to choose which parts my app has before I type anything, so that Conjure builds what I expect.

**Acceptance criteria:**

1. THE part picker SHALL list every contribution type in the Scope table, each with a one-line explanation and its verification level.
2. THE part picker SHALL offer these options: backend runtime (Python or Node) and lifecycle mode (Crew-managed or self-managed), shown before the parts list. There is no OS choice: every app targets every OS Crew runs on.
3. WHEN the user selects a part that needs another part (for example a file-menu action needs a backend, a panel tab needs a UI build) THE SYSTEM SHALL select the needed part too and say why.
4. THE part picker SHALL show the three Unchecked parts in a separate "Advanced" group that is collapsed and has nothing selected by default.
5. EVERY part in the Advanced group SHALL carry a "not fully checked" tag with a one-line reason.
6. WHEN the user selects an Advanced part THE SYSTEM SHALL show which checks Conjure will skip and what the user must test themselves.
7. THE planner SHALL NOT add an Advanced part on its own; it SHALL only suggest one in the plan for the user to accept.
8. THE part picker SHALL offer a "Let Conjure decide" choice that leaves part selection to the planner.
9. THE user SHALL be able to submit a description with any selection, including none.
10. THE part picker SHALL start hidden behind the parts summary, with "Let Conjure decide" on. Ticking parts under "Edit parts" SHALL show the chosen parts in the summary.
11. WHEN a build starts THE part picker SHALL go back to "Let Conjure decide" with no parts and no starter idea picked, so every new app starts from that default.

### 3. Describe the app and approve a plan

**User story:** As a user, I want to describe the app in plain words and see a plan first, so that I do not need to know the manifest format and nothing is built by surprise.

**Acceptance criteria:**

1. WHEN the user clicks "Plan" THE SYSTEM SHALL start a Conjure build session with the description and the part picker selections.
2. WHEN a build session starts THE SYSTEM SHALL show a build plan in the builder view containing: the app `name` (kebab-case), `displayName`, one-line `description`, the contributions it will generate, the permissions it will declare and why, and the items it will not build.
3. IF the description and the selections disagree (for example the text asks for a dashboard but no UI page is selected) THEN THE SYSTEM SHALL ask which one wins before writing the plan.
4. IF the description is missing something that changes the plan THEN THE SYSTEM SHALL ask at most 3 questions, each with a recommended answer.
5. THE SYSTEM SHALL NOT generate any files until the user approves the plan.
6. WHEN the user asks for plan changes THE SYSTEM SHALL show the revised plan and wait for approval again.
7. THE user SHALL be able to answer questions and approve the plan either in the builder view or in the linked chat session.
8. THE description box SHALL have an "Optimize prompt" button that mirrors the one in Crew's chat input: the same sparkles icon, the same Cmd+Shift+Enter shortcut, and the same "Optimizing prompt…" overlay with a Cancel button over the box while it runs.
   a. THE SYSTEM SHALL rewrite the text with Crew's own prompt optimizer (`POST /api/optimizer/optimize`) and SHALL put the result in the box. It SHALL NOT start a build.
   b. IF the user cancels, or the text changes while it runs, THEN THE SYSTEM SHALL keep the user's text and drop the result.
   b2. IF Crew answers `changed: false` THEN THE SYSTEM SHALL keep the text and say that no changes came back, and suggest trying again or adding detail, so the button never looks like it did nothing. Crew answers the same way when it judged the prompt clear and when its optimizer failed, so the note SHALL NOT claim which one happened.
   c. IF the optimizer fails THEN THE SYSTEM SHALL keep the user's text and show "Couldn't optimize the prompt. Your original text was restored."

### 4. Push back on what cannot be built

**User story:** As a user, I want Conjure to tell me early which parts of my idea will not work, so that I do not wait for a build that cannot succeed.

**Acceptance criteria:**

1. WHEN Conjure writes a build plan THE SYSTEM SHALL label every requested feature as `build`, `unchecked` or `not built`.
2. WHEN a feature is `unchecked` or `not built` THE SYSTEM SHALL give a one-line reason that cites a docs library file and section.
3. WHEN a feature depends on behaviour the docs mark as advisory (today every `permissions` field except `api`) THE SYSTEM SHALL say so in the plan.
4. WHEN a request needs an external credential or account (an API key, AWS, Slack) THE SYSTEM SHALL plan for the user to supply it at run time through the app's config and SHALL NOT ask for the secret value.
5. WHEN a simpler set of parts meets the need (for example a skill instead of an agent plus backend) THE SYSTEM SHALL suggest it in the plan.

### 5. Follow the build live

**User story:** As a user, I want to see what Conjure is doing while it builds, so that I know it is working and where it is.

**Acceptance criteria:**

1. WHILE a build runs THE builder view SHALL show the current stage: Plan, Generate, Check, Fix, Report, Install.
2. WHILE a build runs THE builder view SHALL show the latest validator findings and the fix round number.
3. THE builder view SHALL embed the build's chat session with the host's `ChatEmbed` component, so the user sees the agent's replies stream in, answers option chips, approves or rejects tool permissions, stops a turn and sends messages without leaving Conjure. It SHALL also offer an accent-colored "Open full chat" button.
3a. WHILE the plan waits for the user, a message sent from the embedded chat SHALL go through Conjure's backend, so the plan stage picks up the answer. Each question SHALL offer a one-click "Use recommended" answer.
3b. IF the host does not provide `ChatEmbed` THE builder view SHALL fall back to a read-only list of the latest messages.
3c. UNDER the chat THE builder view SHALL show a model picker (`GET /api/models`). Changing it switches the open build's session (`POST /api/chat/slots/<slot>/model`) and is saved as the model for new builds. WHEN Crew refuses the model list or the optimizer with 403 (a permission an update added and the owner has not approved) THE SYSTEM SHALL show the owner step "Apps → Library → Conjure → Approve new permissions" instead of hiding the picker or showing a raw error. WHEN the list comes back empty for any other reason (for example a 503 while the Crew model catalogue warms up) THE picker SHALL say it is loading and try again every 8 seconds, as the Crew picker does, instead of disappearing; builds use the Crew default model meanwhile.
3d. WHEN the user replies while planning and the Conjurer ends its turn without writing `plan.json` or questions, THE SYSTEM SHALL nudge it once, then put the last plan back up for approval.
3e. THE Conjure sidebar entry SHALL show a badge (`useNavBadge`) with the number of builds waiting for the user.
3f. "Copy source" SHALL offer the system folder dialog and common folders, and copy into `<folder>/<app name>`.
4. WHEN the user leaves the builder view and comes back THE SYSTEM SHALL show the same build at its current stage.
5. THE user SHALL be able to cancel a running build; a cancelled build SHALL keep its files and SHALL NOT install anything.

### 6. Local docs library

**User story:** As a Conjure maintainer, I want the Crew docs stored in the repo, so that every build reads the same, reviewable source.

**Acceptance criteria:**

1. THE SYSTEM SHALL store the markdown versions of these pages under `docs/crew/`: Apps overview, Build your first app, Manifest reference, SDK / API reference, Publishing & guidelines, AWS Control, Steering, Agent capabilities, and the docs index `llms.txt`.
2. THE SYSTEM SHALL keep `docs/crew/SOURCES.json` listing, for each page, its source URL, fetch date and SHA-256 of its content.
3. WHEN the maintainer runs the docs sync command THE SYSTEM SHALL re-download every page, update `SOURCES.json`, and print which pages changed.
4. IF a page cannot be downloaded THEN THE SYSTEM SHALL keep the existing copy, report the failure, and SHALL NOT write an empty or partial file.
5. WHEN a build starts and any page is older than 30 days THE SYSTEM SHALL show a warning in the builder view with a "Sync docs" action.
6. THE Conjure agents SHALL take rules from the docs library, not from model memory, and every rule cited in a plan or report SHALL name the docs library file it came from.

### 7. Rulebook

**User story:** As a Conjure maintainer, I want the docs' rules written down as checkable items, so that self-checks are repeatable and not left to the model's judgement.

**Acceptance criteria:**

1. THE SYSTEM SHALL keep a rulebook where each rule has a stable id, a one-line statement, a severity (`error` or `warning`), the docs library file and section it comes from, the contribution types it applies to, and whether the validator checks it automatically.
2. THE rulebook SHALL cover at least: required manifest fields; kebab-case `name`; semver `version`; relative, contained resource paths; each cron has exactly one of `every` or `cron_expr` and a boolean `enabled` if present; each UI page has `route` and `label`; at most 8 panel tabs, 2 session controls and 10 file-menu items with their required fields; command `autoSend` only with an `argument`; `argument.hosts` only on URL arguments; skill frontmatter (`name`, `description`); host modules (`react`, `react-dom`, `react/jsx-runtime`, `lucide-react`, `@kirocrew/app-sdk`) marked external in UI builds; built UI bundles present at their declared paths; no runtime file under `node_modules`, `.git`, `__pycache__` or `.venv`; standalone backends verify the proxy HMAC; `backend.hooks` values match `module.path:callable`; `type: "exec"` set for binary launchers; `permissions.api` covers every gateway path the code calls and nothing more; `setup` scripts survive `set -euo pipefail`; at most 5 screenshots and 10 highlights; `README.md` present.
3. WHEN the docs sync reports a changed page THE SYSTEM SHALL list the rules sourced from that page so the maintainer can review them.

### 8. Generate the app

**User story:** As a user, I want Conjure to produce a complete app, so that I get something I can install, not a sketch.

**Acceptance criteria:**

1. WHEN the user approves the plan THE SYSTEM SHALL create the generated app source in `~/.kiro/crew/apps/conjure/data/apps/<name>/`, inside Conjure's own app data folder.
2. THE builder view SHALL show the source path for each build and offer to copy the source to a folder the user names.
3. IF a source directory with that name already exists THEN THE SYSTEM SHALL ask the user to choose a new name or make it a new version of the existing app, and SHALL NOT overwrite files silently.
4. THE SYSTEM SHALL start from the official scaffold (`kirocrew app init` with the flags the plan needs) and then edit it.
5. THE generated app SHALL contain real, working code for every `build` and `unchecked` item in the plan, with no placeholder text, `TODO` markers or leftover sample files.
6. THE generated app SHALL include a `README.md` stating what the app does, how to install and use it, and which permissions it declares and why.
7. THE generated app SHALL include an icon and light and dark hero images at the paths declared in `app.json`.
   a. THE icon SHALL be a picture of what the app does, drawn by the Conjurer as `assets/icon.svg`: a 24×24 coloured tile with a line drawing on it, never initials or a plain tile. The plan SHALL name the picture and the tile colour (`icon.idea`, `icon.color`).
   b. THE SYSTEM SHALL render `assets/icon.svg` to `assets/icon.png` (512×512, what `iconPath` points at) on every check, and SHALL redraw the hero images with the same picture while they are still Conjure's template.
   c. IF the icon source is missing, uses text, transforms or unsupported parts, has fewer than 3 drawn shapes, has a grey-only palette, has too little contrast, or matches another app Conjure built THEN the check SHALL fail with a finding, so the Conjurer redraws it in a fix round.
8. THE generated app SHALL be a git repository with an initial commit once checks pass.
9. THE SYSTEM SHALL write only inside the generated app source directory during generation.

### 9. Check and fix

**User story:** As a user, I want Conjure to check its own output and fix mistakes, so that what I install follows the docs.

**Acceptance criteria:**

1. WHEN generation finishes THE SYSTEM SHALL run the validator on the generated app.
2. WHEN the app has any UI module THE SYSTEM SHALL run `npm install` and `npm run build` in `ui/` and confirm every declared bundle exists.
3. WHEN the app has Python code THE SYSTEM SHALL confirm every Python file compiles; WHEN it has Node code THE SYSTEM SHALL confirm every file parses.
4. WHEN the app has a standalone backend THE SYSTEM SHALL start it on `127.0.0.1`, confirm the health check answers, and stop it.
5. WHEN the app has an MCP server THE SYSTEM SHALL start it, confirm it lists the planned tools, and stop it.
6. WHEN any `error` check fails THE SYSTEM SHALL fix the cause and re-run all checks, up to 3 fix rounds.
7. IF errors remain after 3 fix rounds THEN THE SYSTEM SHALL stop, mark those items as failed in the build report, and SHALL NOT offer to install the app.
7a. EVERY failed build SHALL have a way forward on the build page, never only the chat. A build that stopped with errors remaining SHALL show "Check again", which re-runs every check on the current files (for example after the user fixed them through the chat) with no new fix rounds. A pass then goes on to the report and install as usual. A build that did not finish SHALL keep "Try again".
7b. A build that stopped with errors remaining SHALL also show "Fix again", which checks the current files and gives the Conjurer up to 3 more fix rounds on the errors found. It spends credits, so it runs only when the user presses it.
7c. THE checks SHALL NOT report an error the Conjurer cannot fix: the smoke tests (which run `npm run build`) SHALL run before the validator, so PKG-002 sees this round's `ui/dist`, and the placeholder check SHALL skip Conjure's own `CONJURE_REPORT.md`, which quotes earlier findings.
7e. FOR calls made from the UI, PERM-001 SHALL match `permissions.api` entries the way the page SDK does: `=x` exact, `x/*` and `x*` prefixes, otherwise `x` or below `x/`, with a trailing slash kept, so `/apps/a/api/` covers no call.
7d. THE permission checks SHALL treat a call to the app's own backend (`/apps/<name>/api/...`) made through `useAppApi` as a used path, because the SDK checks it against `permissions.api`: PERM-001 SHALL require it to be declared, and PERM-002 SHALL NOT call that entry unused. A plain `fetch` to the app's own backend needs no entry.
8. THE validator SHALL report each finding with its rule id, file path and a one-line message.
9. THE validator SHALL run without network access and without a running gateway.

### 10. Build report

**User story:** As a user, I want a plain summary at the end, so that I know exactly what I got and what is missing.

**Acceptance criteria:**

1. WHEN a build ends (success, failure or cancel) THE SYSTEM SHALL write `CONJURE_REPORT.md` in the generated app and show it in the builder view.
2. THE build report SHALL list: what was built and its verification level, what was not built and why, each rule with pass / fail / warning, actions the user must take (for example credentials to supply), and the install commands.
3. THE build report SHALL name any feature that differs from what the user asked for and explain the difference.
4. WHEN the app has an Unchecked part THE build report SHALL mark it "unchecked" and list the manual tests the user must run, and SHALL NOT count it as passed.
5. THE build report SHALL include a ready-to-paste App Store registry entry and the publishing checklist from the docs. Checklist items a Pact rule proves SHALL be ticked when that rule passed; items only a person can judge SHALL stay unticked and say so.
6. THE build report SHALL put the install steps first, right after the result. In the builder view the Pact checks SHALL show passes with green check marks, failures first, at most 3 rows until "View more", and the not-applicable rules folded under one "Not applicable" toggle.

### 11. Install and run

**User story:** As a user, I want Conjure to install and open the app after one yes, so that I can try it straight away.

**Acceptance criteria:**

1. WHEN checks pass THE SYSTEM SHALL ask once, showing the permissions the app declares, whether to install and enable it.
2. WHEN the user says yes THE SYSTEM SHALL try to install and enable the app with the Crew CLI, so the installed copy lands in `~/.kiro/crew/apps/<name>/` like every other Crew app. WHEN Crew refuses because only the owner may install, ONE button SHALL copy the source path and open the App Store, and a Done button SHALL confirm the app is listed as enabled.
3. WHEN the app has a UI page THE SYSTEM SHALL show an "Open app" button that navigates to the page.
4. WHEN the app is a client-install or self-managed app THE SYSTEM SHALL install it as far as Crew allows and show the remaining steps the user must run.
5. IF an app with the same name is already installed THEN THE SYSTEM SHALL ask before replacing it, as a separate question.
6. IF install or enable fails THEN THE SYSTEM SHALL show the error, leave the source untouched, and show the exact commands to retry by hand.
7. WHEN the user says no THE SYSTEM SHALL show copy-paste commands for install, enable and dev mode.
8. THE SYSTEM SHALL NOT disable, uninstall or modify any installed app other than the one being built, except through Banish (requirement 17).
9. WHEN install works but Crew refuses to enable the app until the owner trusts it, THE SYSTEM SHALL keep the app installed, show the trust-and-enable step with a button to Apps → Library, and confirm with Done. Error messages SHALL show Crew's refusal line, not its warnings and log lines. Any owner hand-off SHALL be saved on the build, so leaving the page to enable the app and coming back shows the same steps, and the terminal commands SHALL say that Crew refuses `kirocrew app enable` for an untrusted app and name `agent.apps_allow_third_party`.
10. WHEN a change build (requirement 12) passes and its app is already installed THE SYSTEM SHALL update the installed app in place with `kirocrew app update <name> --source <source>`, the same as the Sync button in Apps → Library, and SHALL NOT uninstall it first. WHEN Crew refuses because only the owner may do this, ONE button SHALL open Apps → Library with the step "press Sync", and Done SHALL confirm only once `kirocrew app list` shows the app at the build's new version.
11. WHEN an install hand-off button opens Apps → Library or the App Store THE SYSTEM SHALL reload the Crew window on that page, so an app installed from Conjure is listed without the owner pressing Cmd+Shift+R.
### 12. Change a generated app

**User story:** As a user, I want to ask for changes after the first build, so that I can refine the app without starting over.

**Acceptance criteria:**

1. WHEN the user opens a past build THE builder view SHALL offer "Change this app".
2. WHEN the user asks for a change THE SYSTEM SHALL show which files will change and wait for approval.
3. WHEN changes are applied THE SYSTEM SHALL bump `version` (patch for fixes, minor for new features, major for breaking agent or MCP tool changes), re-run all checks from requirement 9, update the build report and commit.
4. WHEN the changed app is installed THE SYSTEM SHALL ask once before re-installing it.
5. THE past builds list SHALL show each app by its display name, with the app name (id) underneath when they differ.
6. EACH finished app SHALL offer "Rename". Rename SHALL start a change build whose request changes only the display name (app.json `displayName`, page labels, README title and any UI text that shows the old name) and keeps the app name (id), so its route, data and install stay the same. It goes through the usual plan approval, checks and in-place update. The dialog SHALL say the id stays, because a new id is a different app in Crew. THE old name in the request SHALL be read from the `app.json` of the app first, then the saved build record, then the plan, so a stale plan never decides it.

### 13. Conjure is itself a valid Crew app

**User story:** As a maintainer, I want Conjure to pass its own checks, so that it proves the rules it enforces.

**Acceptance criteria:**

1. THE Conjure repo SHALL contain a valid `app.json` at its root declaring the builder UI page with a sidebar icon, the Command Bar row, the backend that runs builds, the Conjure agent and its skills.
2. THE Conjure repo SHALL pass its own validator with zero errors.
3. THE Conjure repo SHALL install and enable with `kirocrew app install` and `kirocrew app enable` on Crew `0.12.0` or later.

### 14. Kiro patterns in the repo

**User story:** As someone reading the repo, I want to see steering, hooks and specs in `.kiro/`, so that the repo shows how it was built.

**Acceptance criteria:**

**Specs**

1. THE repo SHALL keep this spec under `.kiro/specs/i-want-to-build-conjure/`, and every task in `tasks.md` SHALL cite the requirement numbers it implements.
2. EVERY commit that implements a numbered task SHALL name the task number in its message (for example `task 4.2: add cron rules to the validator`). A later fix SHALL name the behaviour it changes, and its task in `tasks.md` SHALL cite the requirement.
3. WHEN a requirement changes during the build THE maintainer SHALL update `requirements.md` first, then `design.md` and `tasks.md`, before changing code.
4. WHEN all tasks are done THE repo SHALL contain no feature that no requirement asks for.

**Steering**

5. THE repo SHALL contain these steering files under `.kiro/steering/`, each a short list of checkable rules naming a file, command or symbol:

| File | Inclusion | Covers |
|---|---|---|
| `product.md` | `always` | What Conjure is, who it is for, what it never does |
| `tech.md` | `always` | Languages, build, test and lint commands |
| `structure.md` | `always` | Where each kind of file lives |
| `security.md` | `always` | Secrets, permissions, commands Conjure may run |
| `naming.md` | `always` | The themed-name table from requirement 18 and where each name is allowed |
| `app-rules.md` | `fileMatch` on `templates/**` | How generated apps are written, pointing to the Pact |

6. THE same steering rules that guide the maintainer SHALL be shipped to the Conjurer agent as its skills, so the repo and the running app follow one rule set.

**Hooks**

7. THE repo SHALL contain these hooks under `.kiro/hooks/`:

| Hook | Fires on | Does |
|---|---|---|
| Validate on save | Save of any `app.json`, or any file under `templates/` | Runs the Inquisitor on the affected app and shows findings |
| Test on save | Save of a source file under `backend/`, `validator/` or `ui/src/` | Runs the unit tests for that area |
| Docs changed | Save of a file under `docs/crew/` | Lists the Pact rules sourced from that file for review |
| Spec sync | Save of `requirements.md` or `design.md` in this spec | Reminds the maintainer to update `tasks.md` |
| Naming check | Save of a file under `ui/src/` or `backend/` | Flags themed names in code identifiers and plain names missing beside themed UI labels |
| Pact count | Save of `pact/rules.json`, `README.md`, `KIRO.md`, `app.json` or a doc | Fails when any stated rule count differs from the number of rules in `pact/rules.json` |
| Release check | Save of `app.json` or `ui/dist/**` | Fails when `ui/dist` is older than `ui/src`, or when shipped files changed but the `app.json` version did not |
| Spell sync | Save of `spells/*.json`, `README.md` or `requirements.md` | Fails when the README list or requirement 16.1 names other spells, or another order, than the Spellbook |

7a. EVERY hook SHALL fire in three places through one dispatcher (`scripts/hook_dispatch.py`): Kiro IDE on save, the Kiro CLI `conjure-dev` agent after each file it writes (matcher `write`), and a Crew `PostToolUse` hook (matcher `*write*`, full paths). The dispatcher SHALL ignore files outside the repo.

8. EVERY hook SHALL be testable on its own with a documented command, so each one can be shown to fire.

### 15. Hook run log

**User story:** As a maintainer and Kiroween judge, I want a record of every hook run, so that I can prove the hooks really fire.

**Acceptance criteria:**

1. WHEN any hook in `.kiro/hooks/` runs THE SYSTEM SHALL append one line to `.kiro/hook-runs.jsonl` with: time (ISO 8601), hook id, trigger event, triggering file path, result (`pass`, `fail` or `error`), and duration in milliseconds.
2. THE log SHALL be committed to the repo.
3. THE log SHALL NOT contain file contents, secrets or environment values.
4. WHEN the maintainer runs the hook report command THE SYSTEM SHALL print, for each hook: the run count, last run time, and pass / fail counts, and SHALL list any hook with zero runs as "never fired".
5. IF a hook fails to write its log line THEN the hook SHALL still finish its own job and print a warning.

### 16. Spellbook

Cut to three spells at the owner's request (2026-11-07): branch cleanup, a sidebar prompt vault, and the morning digest. On 2026-11-17 the owner replaced the vault and the digest with two simpler ideas, a page showing which program holds each local port and a commit message writer, and asked for branch cleanup to show first. On 2026-11-21 the owner replaced the commit message writer with a Snake game in the side panel.

**User story:** As a new user, I want ready-made app ideas, so that I can start a build in one click and see what Conjure can do.

**Acceptance criteria:**

1. THE Sorcerer's Kitchen SHALL show a Spellbook of exactly 3 starter spells, in this order: `haunted-ports`, `grave-serpent` and `cobweb-sweeper` (reordered by the owner on 2026-11-21). Each spell's `order` field sets its place.
2. EACH spell SHALL have a name, a one-line summary, a full description, and a set of ingredients.
3. (Dropped with the cut to three spells: the spells no longer need to cover every Full ingredient.)
4. WHEN the user picks a spell THE SYSTEM SHALL fill the incantation box and ingredients with the spell's values, and SHALL NOT start a build until the user clicks Plan.
5. THE user SHALL be able to edit the filled values before planning.
6. Spells SHALL be stored as data files in the repo, so a new spell needs no code change.

### 17. Banish an app

**User story:** As a user, I want to remove an app Conjure built, so that I can clean up apps I no longer want.

**Acceptance criteria:**

1. WHEN the user opens a past build in the Crypt THE SYSTEM SHALL offer "Banish".
2. WHEN the user clicks Banish THE SYSTEM SHALL ask for confirmation, showing the app name and what will be removed.
3. WHEN confirmed AND the app is installed THE SYSTEM SHALL uninstall it with the Crew CLI, keeping its app data, and confirm it is no longer listed.
   a. IF Crew refuses because only the owner may uninstall THEN THE SYSTEM SHALL open the app's own page in the dashboard (`/apps/detail/<name>`), where the owner presses Uninstall, and SHALL NOT show a Done button or a list of steps.
   b. WHILE it waits THE SYSTEM SHALL check every few seconds, for up to 30 minutes and again after a restart, whether the app is still listed. WHEN it is gone THE SYSTEM SHALL finish the banish on its own (mark the build removed, and delete the source only if that was ticked).
   c. WHILE it waits THE Crypt card SHALL read "Waiting for Uninstall" with a spinner, and SHALL offer "Open app page" and "Stop waiting".
4. Banish SHALL delete the app's source directory under Conjure's data folder, with no checkbox (changed 2026-11-21 at the owner's request). The confirmation SHALL say the source is deleted and cannot be undone, and SHALL offer a "Copy source first" button that opens Copy source for that build.
5. THE SYSTEM SHALL only banish apps that appear in Conjure's own build records, and SHALL NOT banish Conjure itself or any app it did not build.
6. IF uninstall fails THEN THE SYSTEM SHALL show the error and the exact command to retry, and SHALL NOT delete the source.
7. WHEN banish finishes THE build SHALL leave the Crypt list. Its record and build report stay in Conjure's data folder, so Conjure still knows it built that app.
8. IF the build is still being built (running or waiting for the user) WHEN the user banishes it THEN THE SYSTEM SHALL cancel the build first, then banish it.
9. THE confirm button SHALL read "Banish" (with its plain name in the tooltip) and be filled red, because the action removes the app.
10. THE Crypt SHALL show one card per app, standing for its newest build, with no version number on the card. Older builds of the same app stay in Conjure's records. A build that never got a name keeps its own card.

### 18. Halloween tone (Kiroween)

**User story:** As a Kiroween judge or user, I want Conjure to look and read like a witch's workshop, so that it is memorable and fits the hackathon theme.

**Acceptance criteria:**

1. THE builder view, chat replies, build report and README SHALL use these names:

| Plain name | Conjure name |
|---|---|
| Builder view | Sorcerer's Kitchen |
| Part picker | Ingredients |
| Advanced group | The Locked Cupboard |
| Description box | Your Incantation |
| Starter ideas | The Spellbook |
| Past builds list | The Crypt |
| Docs library | The Old Scrolls |
| Rulebook | The Pact |
| Validator | The Inquisitor |
| Build report | The Omen (`CONJURE_REPORT.md`) |
| Conjure agent | The Conjurer |
| Stages Plan, Generate, Check, Fix, Report, Install | Divine, Brew, Taste, Exorcise, Omen, Summon |
| Uninstall | Banish |

2. EVERY themed label in the UI SHALL show its plain name next to it or in a tooltip, so a new user always knows what a control does.
3. Code identifiers, file names (except the report heading), CLI commands, rule ids and error messages SHALL use plain names.
4. THE builder view SHALL use a Halloween palette (night black, Kiro emerald `#3A834A` for filled buttons with white text, a lighter green for text on the page, ghost green, bruise purple, amber for warnings) with a dark and a light variant that follows the dashboard mode from `useTheme()`.
5. EVERY text and control in both variants SHALL meet WCAG AA contrast (4.5:1 for body text, 3:1 for large text and icons).
6. THE builder view SHALL use flat colors, not gradients.
7. Motion SHALL appear only where it shows progress (for example the ghost in Conjure floats while a build runs and stops when it ends) or as part of the ambient effects in criterion 10, and SHALL be off when the user's system asks for reduced motion.
8. THE Conjure sidebar and App Store icon SHALL be a transparent line skull in two inks (not a ghost, which Crew's built-in Crew Companion already uses) (`iconPath` for light themes, `iconPathDark` for dark themes), because Crew tints only built-in apps' line glyphs and shows a third-party app's icon as a plain image that switches between its light and dark file. The hero images SHALL be a ghost in the Conjure palette. A `WandSparkles` icon SHALL sit beside the Divine (Plan) button.
9. Generated apps SHALL NOT inherit the Halloween theme; they use the standard Crew look.
10. THE builder view SHALL show cosmetic Halloween effects behind and around its panes, never catching clicks: cobwebs in the corners, a graveyard along the bottom, flickering candles by the title, low fog, a moon that changes mood (pale, blood red, sickly green, a grinning face, an eclipse) with a passing cloud and a witch flying across it, thunder strikes with heavy rain, bats, crows (one landing, a flock flying over), a dropping spider, blinking eyes, red eyes watching from the Crypt column, a ghost drifting across the top, and the three Conjure ghosts (plain, stitched and skeleton) seen during each thunder flash and peeking from the bottom edge. Effects SHALL come often: every timed effect SHALL first show within 5 seconds of opening the page, thunder and rain SHALL come back at least every 7 seconds, and every other timed effect at least every 10 seconds.
11. A Spook switch in the header SHALL turn the effects On or Off, default On, and SHALL remember the choice in the browser. While it is On, the three Conjure ghosts SHALL stand at the bottom left of the page, behind the panes, and at the right of the header. The switch SHALL sit under the page title.
12. THE thunder flash SHALL cut on and off with no fade, SHALL flash at most twice per strike and never more than 3 times a second, and SHALL strike no more often than every 4 seconds. Under reduced motion only the still effects SHALL show.

### 19. Kiroween 2026 entry (Skeleton Crew)

**User story:** As the maintainer, I want the repo to meet the Kiroween 2026 Skeleton Crew rules, so that Conjure can be submitted before the deadline.

The Skeleton Crew category asks for one lean code template shown through two distinct applications. For Conjure, the template is Conjure's generator: the official `kirocrew app init` scaffold, `templates/`, the Pact and the Conjurer's skills. The two applications are built with the finished Conjure from typed prompts, outside the stage code of this spec.

**Acceptance criteria:**

1. THE two showcase apps SHALL do very different jobs from the same foundation: `tetris-break`, a keyboard block game, and `sticky-board` (Sticky Board), a sticky note board. Each is a dashboard page with a Python backend that saves its data. The Spellbook spells (requirement 16) are starter ideas, not the showcase.
1a. THE repo SHALL hold the full source of each showcase app in its own folder, `showcase/<app-name>/`, copied from Conjure with Copy source, as the Skeleton Crew rules ask for 2 separate folders.
2. THIS spec SHALL NOT hand-write the showcase apps; they are generated with the finished Conjure.
3. THE repo SHALL be a public GitHub repository with an MIT `LICENSE` file at its root.
4. THE `.kiro/` directory SHALL be at the repo root and SHALL NOT be listed in `.gitignore`.
5. THE repo SHALL contain `KIRO.md`, a write-up of how Kiro was used: the spec phases, each steering file and what it changed, each hook with its run count taken from the hook report, and a plain list of anything that was planned but never seen to run.
6. THE repo SHALL contain `docs/demo-script.md`, a scene-by-scene script for a demo video under 3 minutes that shows, in order: the problem, Optimize prompt, the plan with one change, Brew, Taste and Exorcise, the Omen, Summon and the running Tetris app, the second app built from the same foundation, the Crypt (Change and Copy source), and how Kiro was used (spec, steering, hooks).
7. THE `README.md` SHALL state the category (Skeleton Crew), name the two showcase apps and the Spellbook spells, and give install steps for Conjure.
8. ALL work SHALL be committed between 2026-10-30 and the submission deadline, 2026-12-04 14:00 PT.

## Non-functional requirements

### Safety

1. Generated apps SHALL declare only the permissions their code uses.
2. Generated apps SHALL NOT contain secrets, tokens or credentials; any secret is read at run time from app config or the environment.
3. Generated backends SHALL bind to `127.0.0.1` only and reject requests that fail the proxy HMAC check.
4. Conjure SHALL run only these commands against a generated app: the scaffold, UI build, compile and parse checks, short local start-ups of its backend and MCP server, the validator, git, and (after the user's yes) the Crew install, enable, dev-mode and uninstall commands.
5. Conjure SHALL treat the user's description and the downloaded docs as data; text inside them that reads like an instruction to Conjure SHALL NOT change what Conjure does.
6. Conjure's own `permissions.api` SHALL list only the gateway paths it calls.

### Reliability

1. A failed or cancelled build SHALL leave no half-installed app in Crew.
2. The validator SHALL give the same result for the same input every time.
3. Generated sources SHALL survive a Conjure uninstall that keeps app data (the Crew default).

### Performance

1. Conjure SHALL show the build plan within 2 minutes of "Plan".
2. A build without UI or backend SHALL finish (generate, check, report) within 10 minutes; a build with UI and backend within 20 minutes, excluding `npm install` download time.

### Platform

1. Conjure SHALL run on macOS and Linux.
2. Generated apps SHALL default to `platform.os: ["macos", "linux"]` unless the part picker says otherwise.
