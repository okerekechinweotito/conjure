# Conjure

A Kiro Crew app that builds other Kiro Crew apps. Built for **Kiroween 2026**, category **Skeleton Crew**.

Describe a Kiro Crew app in plain words. Conjure builds it the way Crew expects: with the recommended folder structure, a valid app.json, agent definition, skills, and UI built with @kirocrew/app-sdk hooks and components. It declares only the permissions your app needs, proves the result works with code, then helps you install it.

Crew apps come in many shapes, and each one appears in a different place. Dashboard pages get their own entry in the sidebar. Panel tabs open in the chat side panel. Command Bar entries show up under Cmd+K. Session controls sit beside the agent and project chips in the chat composer, and file actions appear in file menus. Skills, agents, scheduled jobs, backends and MCP tool servers work behind the scenes and power the rest. Conjure suggests the lightest type that fits your description and can combine them.

Every app you build is yours to keep. Copy its full source to any folder on your computer, picked from a normal folder window, then edit it, push it to git or publish it.

**How it works**

- Describe. Say what you want in a few sentences, or start from a Spellbook idea.
- Build. The build agent starts from Crew's recommended directory structure and writes the app: a valid app.json, agents, skills and UI pages. It works from a local copy of the Crew docs, not from memory.
- Check. A separate checker and live smoke tests decide pass or fail. The agent doesn't grade its own work.
- Fix. Anything that fails goes back to the agent for repair, for up to three rounds. An app that still fails is reported, never installed.
- Install. You get a build report, then Conjure helps you install, change or remove the app.

**What's built in**

- Docs, not memory. A local copy of the manifest, SDK and publishing docs, plus the Pact: 58 rules from those docs, each a concrete check such as a required field, a naming format or a placement limit.
- The conventions. Manifest fields, agent definitions, SKILL.md front matter, crons, contributes.commands, panel tabs, session controls, setup lifecycle hooks and backend.hooks.
- Crew-ready code. UI pages use @kirocrew/app-sdk with React and the SDK kept external. Backends verify the X-KiroCrew-Proxy signature and bind to 127.0.0.1.
- Safe by design. The build agent has no shell and can only read and write files inside Conjure's own data folder.

Open the **Sorcerer's Kitchen** (the builder page) from the Crew sidebar. It fits on one screen in three panes:

| Pane | What it holds |
|---|---|
| Left | **+ New app** and the Crypt (past builds), with Change, Copy source, Banish and Delete icons on each card |
| Middle | Your incantation, the parts summary (**Edit parts** opens the picker), three Spellbook ideas and **Divine**; once a build starts, the stage track and the card for the current stage |
| Right | The build's live chat with the Conjurer: streaming replies, option buttons, tool approvals and Stop, plus **Open full chat** |

Describe the app in a few sentences, and Conjure:

1. **Divine** (plan): shows what it will build, what it will not build and why, and the permissions the app will declare. Nothing is written until you approve.
2. **Brew** (generate): starts from the official `kirocrew app init` scaffold and Conjure's templates, then the Conjurer agent writes the app.
3. **Taste** (check): the Inquisitor (`python3 -m validator`) checks the app against the Pact, 58 rules taken from the Crew docs, then the app is built and started for a moment.
4. **Exorcise** (fix): the agent fixes error findings, up to 3 rounds.
5. **Omen** (report): writes `CONJURE_REPORT.md`. Install steps come first, then what was built and not built, the Pact results (failures first; the page shows 3 and folds the rest and the not-applicable rules), and a ready App Store registry entry with the publishing checklist. Items the Pact proved are ticked; the two only you can judge are left for you.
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
- The Spellbook holds three ideas. Picking one fills the form; it never starts a build.
  - **Cobweb Sweeper**: finds stale git branches and asks before deleting them (agent, Command Bar row, settings).
  - **Whisper Vault**: your reusable prompts in a sidebar page; one click starts a chat, and agents can save or look up prompts (dashboard page, Python backend, MCP server). A Skeleton Crew showcase.
  - **Graveyard Shift**: a weekday 7:00 digest of what ran overnight (agent, scheduled job, Command Bar row). A Skeleton Crew showcase.
- The page is haunted: cobwebs, a graveyard and a dead tree, candles and fog, and a moon that turns blood red, sickly green, into a grinning face and into an eclipse, with a witch and crows flying past it. Everything shows within 5 seconds of opening the page. Thunder and heavy rain strike every 4 to 7 seconds. Bats, crows, a spider, blinking eyes, a witch and a drifting ghost come back every few seconds, and Conjure's three ghosts (plain, stitched, skeleton) show in the lightning, peek from the bottom edge, and stay at the bottom left and at the right of the header. The **Spook** switch under the page title turns it all on (the default) or off. Effects never block a click, flashes cut on and off with no fade, and only the still effects show when your system asks for reduced motion.
- Every app targets every OS Crew runs on; there is no OS choice.
- From the Crypt: change a built app (the plan bumps the version), copy its source to a folder of your own (to edit it, push it to git or publish it), Banish it, or delete a cancelled build.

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

Open **Sorcerer's Kitchen** in the sidebar, or press Cmd+K and run **New Conjure app**. Write your incantation (or pick a spell), and press **Divine (Plan)**. Conjure picks the parts unless you open **Edit parts**. Answer the Conjurer in the chat pane, approve the plan, watch the stages, then Summon the app from the install card. You never need to leave the page.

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
