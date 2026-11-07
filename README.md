# Conjure

A Kiro Crew app that builds other Kiro Crew apps. Built for **Kiroween 2026**, category **Skeleton Crew**.

Describe a Kiro Crew app in plain words. Conjure builds it the way Crew expects: the recommended folder structure, a valid app.json, agents, skills and UI, the least permission the app needs, and @kirocrew/app-sdk hooks and components. It proves the result works with code, then helps you install it. Conjure suggests the lightest app type that fits and can combine types.

**How it works**

- **Describe.** Say what you want in a few sentences, or start from a Spellbook idea.
- **Build.** The agent starts from Crew's recommended structure and works from a local copy of the docs, not memory.
- **Check.** A separate checker and live smoke tests decide pass or fail. The agent never grades itself.
- **Fix.** Failures go back to the agent, up to three rounds. An app that still fails is reported, never installed.
- **Install.** You get a build report, then Conjure helps you install, change or remove the app.

**Features**

- **Docs, not memory:** a local copy of the manifest, SDK and publishing docs.
- **The Pact:** 58 concrete checks from those docs, like required fields and naming formats.
- **Knows the conventions:** manifest, agents, SKILL.md, crons, commands, panel tabs, session controls and hooks.
- **Crew-ready code:** SDK-based UI pages, and backends that verify the proxy signature and bind to 127.0.0.1.
- **Safe by design:** the build agent has no shell and writes only inside Conjure's data folder.

**Use cases**

- Dashboard pages get their own sidebar entry.
- Panel tabs open in the chat side panel.
- Command Bar entries show up under Cmd+K.
- Session controls sit beside the agent and project chips in the composer.
- File actions appear in file menus.
- Skills, agents, scheduled jobs, backends and MCP tool servers work behind the scenes.

Open the **Sorcerer's Kitchen** (the builder page) from the Crew sidebar. Pick the parts your app needs, describe it in a few sentences, and Conjure:

1. **Divine** (plan): shows what it will build, what it will not build and why, and the permissions the app will declare. Nothing is written until you approve.
2. **Brew** (generate): starts from the official `kirocrew app init` scaffold and Conjure's templates, then the Conjurer agent writes the app.
3. **Taste** (check): the Inquisitor (`python3 -m validator`) checks the app against the Pact, 58 rules taken from the Crew docs, then the app is built and started for a moment.
4. **Exorcise** (fix): the agent fixes error findings, up to 3 rounds.
5. **Omen** (report): writes `CONJURE_REPORT.md` with every rule's result, what was not built, and a ready App Store registry entry.
6. **Summon** (install): asks once, then installs and enables the app, or hands you the exact steps when Crew needs you, the owner, to do it.

| Themed name | Plain name |
|---|---|
| Sorcerer's Kitchen | Builder page |
| Ingredients | App parts |
| The Locked Cupboard | Advanced parts, not fully checked |
| Your Incantation | App description |
| The Spellbook | Starter ideas |
| The Crypt | Past builds |
| The Old Scrolls | Local copy of the Crew docs (`docs/crew/`) |
| The Pact | Rulebook (`pact/rules.json`) |
| The Inquisitor | Checker (`validator/`) |
| The Omen | Build report |
| The Conjurer | Build agent (`agents/conjurer.json`) |
| Banish | Uninstall |

## What it does

- Builds every app part the Crew docs define: skills, agents, SOPs, scheduled jobs, Command Bar rows, dashboard pages, side-panel tabs, session controls, file-menu actions, Python or Node backends, in-gateway hooks, MCP servers, lifecycle scripts, settings forms, required commands and store art.
- Self-managed apps, client installs and native launchers sit in the Locked Cupboard: Conjure writes and checks their files, but their programs run outside Crew, so the report marks them "unchecked" and lists what to test by hand.
- Two showcase spells in the Spellbook build the Skeleton Crew demo apps: **Graveyard Shift** (agent, scheduled job, Command Bar row) and **Haunted Ledger** (dashboard page, Python backend, MCP server).
- Change a built app later (the version is bumped by the plan), copy its source anywhere, or Banish it.

## Install

Crew lets only the owner install third-party apps.

1. Clone this repo.
2. In the Crew dashboard open **Apps → Discover → Sources** (the gear) and choose **Install from a local directory**, then enter the path of your clone.
3. Open **Apps → Library**, enable **Conjure**, and accept the trust dialog. Allow it to act on sessions: each build runs in its own chat session with the Conjurer agent.

From a terminal on the Crew host you can instead run:

```bash
kirocrew app install /path/to/conjure
kirocrew app enable conjure
```

Requires Crew 0.12.0 or later, plus `git`, `node`, `npm` and `python3` on the PATH.

## Use

Open **Sorcerer's Kitchen** in the sidebar, or press Cmd+K and run **New Conjure app**. Pick a spell or tick your own ingredients, write your incantation, and press **Divine (Plan)**. Approve the plan, watch the stages, read the Omen, then Summon the app.

Generated source lives in `~/.kiro/crew/apps/conjure/data/apps/<name>/`, a git repo per app. Installing copies it to `~/.kiro/crew/apps/<name>/` like every other Crew app.

## Permissions

| Field | Value | Why |
|---|---|---|
| `permissions.api` | `/api/apps/conjure`, `/api/chat` | Exchange the app secret for a token, and create, message and stop each build's chat session |
| `permissions.storage` | `true` | Build records and generated sources live in Conjure's app data folder (advisory today) |
| `permissions.network` | `true` | **Sync docs** downloads the Crew docs pages from kiro.dev (advisory today) |
| `permissions.sessionApproval` | `true` | Lets Conjure create and drive each build's chat session, and start that one session in **Trust** mode so the Conjurer's file reads and writes do not stop for approval. Crew enforces this one and asks you to consent in the trust dialog. Crew never lets an app pick YOLO, and Trust applies only to Conjure's own build sessions |

**Risk:** on the current agent backend Crew does not apply the Conjurer's `fs_write.allowedPaths` limit, so in Trust mode nothing in Crew stops it writing outside Conjure's data folder. Its skills keep it there, and it has no shell. To be asked before every write instead, switch the build chat to Normal in its approval picker.

Crew enforces `permissions.api` and `permissions.sessionApproval`; the others are declarations. The Conjurer agent has `fs_read` and `fs_write` only, with writes limited to Conjure's data folder. It has no shell: every build, check, install and delete is done by Conjure's backend code.

## Development

```bash
python3 -m venv .venv && .venv/bin/pip install pytest pytest-aiohttp aiohttp
.venv/bin/python -m pytest              # backend, checker, scripts
cd ui && npm install && npm test -- --run && npm run build
python3 -m validator .                   # Conjure must pass its own checker
python3 scripts/sync_docs.py             # refresh the Old Scrolls
python3 scripts/hook_report.py           # which repo hooks have fired
```

See `KIRO.md` for how specs, steering and hooks were used to build this repo.

## License

MIT, see `LICENSE`.
