# Conjure

A Kiro Crew app that builds other Kiro Crew apps. Built for **Kiroween 2026**, category **Skeleton Crew**.

Describe a Kiro Crew app in plain words. Conjure builds it the way Crew expects: with the recommended folder structure, a valid app.json, agent definition, skills, and UI built with @kirocrew/app-sdk hooks and components. It declares only the permissions your app needs, proves the result works with code, then helps you install it.

Crew apps come in many shapes, and each one appears in a different place. Dashboard pages get their own entry in the sidebar. Panel tabs open in the chat side panel. Command Bar entries show up under Cmd+K. Session controls sit beside the agent and project chips in the chat composer, and file actions appear in file menus. Skills, agents, scheduled jobs, backends and MCP tool servers work behind the scenes and power the rest. Conjure suggests the lightest type that fits your description and can combine them.

Every app you build is yours to keep. Copy its full source to any folder on your computer, picked from a normal folder window, then edit it, push it to git or publish it.

## Skeleton Crew: one foundation, two apps

The skeleton is Conjure's foundation: the official `kirocrew app init` scaffold, the files in `templates/`, the Pact (61 rules from the Crew docs) and the Conjurer's skills. Every app starts from it and must pass it. Both showcase apps grew from that same foundation, from a typed prompt each:

| Folder | App | What it is |
|---|---|---|
| `showcase/tetris-break/` | Block game | A keyboard falling-block game on its own sidebar page, with levels, a pause button, sound, saved high scores and resume |
| `showcase/sticky-board/` | Sticky Board | A board of colored sticky notes on its own sidebar page: add, edit, move and resize notes, and everything saves on its own |

Each folder is a complete Crew app with its built UI (`ui/dist/`), its Python backend, a README and the build report Conjure wrote (`CONJURE_REPORT.md`). To try one, open **Apps → Discover → Sources** (the gear), choose **Install from a local directory**, enter the folder path, then enable the app in **Apps → Library** and accept the trust dialog.

## Why use Conjure

Any AI can write an `app.json`. Most get Crew's rules wrong in quiet ways: a path outside the app, a missing bundle, a backend that skips the proxy check, an agent told to call an API it has no tool for. Conjure is built so that cannot ship. Three things do the work:

| Part | Job |
|---|---|
| **The Pact** (`pact/rules.json`) | The rulebook: every Crew app-building rule, written as a check |
| **The Old Scrolls** (`docs/crew/`) | A local copy of the official Crew app docs, the only place the rules come from |
| **The recommended scaffold** (`kirocrew app init` + `templates/`) | Every app starts from Crew's own layout, not a blank page |

### The Pact: the rulebook every app must pass

The Pact is the heart of Conjure. It holds **61 rules**, and each one is a real Crew rule, taken from a named section of the Crew docs. Every rule is a concrete check, not advice: a required field, a naming format, a limit, a file that must exist, a server that must answer.

| Area | Rules | Examples |
|---|---|---|
| Manifest | `MAN-001`…`006` | name is kebab-case, version is `X.Y.Z`, author and tags set |
| Paths and packaging | `PATH-*`, `PKG-*` | every path is inside the app and exists; React and the SDK stay external; bundles are committed |
| UI, panels, controls | `UI-*`, `PANEL-*`, `SESS-*`, `FILE-*`, `CMD-*` | at most 8 panel tabs, 2 session controls, 10 file-menu items; file actions need a backend; `autoSend` only with an argument |
| Backends and hooks | `BE-*`, `HOOK-001`, `MCP-001` | verify the `X-KiroCrew-Proxy` signature, bind `127.0.0.1`, serve the health check |
| Agents and skills | `AGENT-*`, `SKILL-001` | `SKILL.md` front matter; an agent told to call `/api/` has a tool that can |
| Permissions | `PERM-*` | `permissions.api` lists exactly the paths the code calls, no more |
| Crons, setup, deps | `CRON-*`, `SETUP-*`, `DEP-001`, `LIFE-001`, `PLAT-001` | one of `every` or `cron_expr`; setup survives `set -euo pipefail` |
| Store and docs | `STORE-*`, `DOC-*` | art exists; README has What it does, Install, Use, Permissions |
| Safety | `SEC-001`, `SEC-002` | no secrets, no placeholders, no scaffold leftovers |
| Live runs | `RUN-UI`, `RUN-PY`, `RUN-NODE`, `RUN-BE`, `RUN-MCP`, `RUN-SH`, `RUN-DEP` | the UI builds, the backend starts and rejects an unsigned call, the MCP server lists its tools |

| Fact | Number |
|---|---|
| Rules | 61 |
| Checked by the Inquisitor (`validator/`) | 50 |
| Checked by running the app | 7 |
| Left for a person to judge | 1 |
| Errors (block install) | 50 |
| Warnings | 8 |
| From `manifest.md` / `build-first-app.md` / `publishing.md` / house rules | 37 / 8 / 7 / 6 |

How the Pact is enforced:

1. **Code decides, not the agent.** The Inquisitor and the live smoke tests grade every build. The Conjurer never marks its own work as passed.
2. **Every rule cites its source.** Each rule names the docs file and section it comes from, so any result can be traced back to Crew's own words.
3. **Fail means fix.** Error findings go back to the Conjurer for automatic repair. An app that still fails is reported and **never installed**.
4. **Nothing is hidden.** The Omen lists every rule's result: fails first, then passes, then the rules that do not apply.
5. **Conjure obeys it too.** `python3 -m validator .` runs the Pact on Conjure itself and must report zero errors.

### The Old Scrolls: the Crew docs, built in

The Conjurer works from a local copy of the official Crew app docs, never from memory. The Pact is written from the same copy.

| File | What it covers |
|---|---|
| `docs/crew/apps/manifest.md` | every `app.json` field |
| `docs/crew/apps/build-first-app.md` | folder layout, UI page, backend |
| `docs/crew/apps/sdk.md` | `@kirocrew/app-sdk` hooks and components |
| `docs/crew/apps/publishing.md` | the App Store checklist |
| `docs/crew/apps.md`, `capabilities.md` | what apps can do |
| `docs/house-rules.md` | Conjure's own rules (secrets, placeholders, `127.0.0.1`, proxy header) |

`docs/crew/SOURCES.json` records each page's URL, fetch time and SHA-256. **Sync docs** in the page (or `python3 scripts/sync_docs.py`) fetches fresh copies, and the page warns when they are old.

### The recommended scaffold

Every new app starts from Crew's official `kirocrew app init` scaffold, then Conjure lays down its templates on top. The scaffold's sample agent and skill are removed, and the Pact fails any that are left.

| Template | Gives the app |
|---|---|
| `templates/manifest.json` | a valid `app.json` base |
| `templates/ui/vite.config.ts` | one ESM bundle with React, `lucide-react` and the SDK kept external |
| `templates/backend/python/server.py`, `templates/backend/node/server.mjs` | `127.0.0.1` on `$PORT`, `/health`, and the proxy signature check |
| `templates/mcp/server.py` | an MCP server with typed tools |
| `templates/README.md.tmpl` | the four README sections Crew asks for |
| `templates/art/` | light/dark hero art; each app draws its own `assets/icon.svg`, which `backend/art.py` renders to `icon.png` |

## Sources: every rule comes from Kiro

Conjure invents no rules. Every Pact rule traces back to Kiro's own Crew docs, or to one of a few house rules that are written down in the repo.

How a rule gets into the Pact:

```
kiro.dev/docs/crew  ->  scripts/sync_docs.py  ->  docs/crew/ + SOURCES.json  ->  pact/rules.json  ->  validator/
the official docs       downloads and hashes      the local copy                each rule cites      checks each app
                                                                                a file#section
```

### The official pages

| Local copy | Official page | Rules taken from it |
|---|---|---|
| `docs/crew/apps/manifest.md` | [kiro.dev/docs/crew/apps/manifest.md](https://kiro.dev/docs/crew/apps/manifest.md) | 37 |
| `docs/crew/apps/build-first-app.md` | [kiro.dev/docs/crew/apps/build-first-app.md](https://kiro.dev/docs/crew/apps/build-first-app.md) | 8 |
| `docs/crew/apps/publishing.md` | [kiro.dev/docs/crew/apps/publishing.md](https://kiro.dev/docs/crew/apps/publishing.md) | 7 |
| `docs/crew/apps/sdk.md` | [kiro.dev/docs/crew/apps/sdk.md](https://kiro.dev/docs/crew/apps/sdk.md) | read by the agent |
| `docs/crew/apps.md` | [kiro.dev/docs/crew/apps.md](https://kiro.dev/docs/crew/apps.md) | read by the agent |
| `docs/crew/apps/aws-control.md` | [kiro.dev/docs/crew/apps/aws-control.md](https://kiro.dev/docs/crew/apps/aws-control.md) | read by the agent |
| `docs/crew/capabilities.md` | [kiro.dev/docs/crew/capabilities.md](https://kiro.dev/docs/crew/capabilities.md) | read by the agent |
| `docs/crew/capabilities/steering.md` | [kiro.dev/docs/crew/capabilities/steering.md](https://kiro.dev/docs/crew/capabilities/steering.md) | read by the agent |
| `docs/crew/llms.txt` | [kiro.dev/llms.txt](https://kiro.dev/llms.txt) | the docs index |

`docs/crew/SOURCES.json` records each page's URL, the time it was fetched and its SHA-256, so anyone can check the copy matches kiro.dev. Only `scripts/sync_docs.py` writes to `docs/crew/`. A page that fails to download keeps its old copy. When a page changes, the script lists the Pact rules that cite it, so they get reviewed.

### How rules were chosen

1. **Only rules the docs state.** A rule is added only when a docs section says an app must, must not, or may at most do something: required fields, name and version formats, limits (8 panel tabs, 2 session controls, 10 file-menu items, 5 screenshots, 10 highlights), allowed values, and files that must exist.
2. **One rule, one cited section.** Each rule's `source` names a file and heading, for example `docs/crew/apps/manifest.md#contributespaneltabs`. The sections cited most are `manifest.md#validation-rules` (7 rules), `publishing.md#checklist` (5) and `manifest.md#setup` (4).
3. **The docs set the severity.** What the docs require is an `error` and blocks install. What they recommend, such as `tags` or store art, is a `warning`.
4. **Written as a check.** Each rule says who checks it: `validator` (the Inquisitor reads the files), `run` (the app is built and started), or `review` (a person must judge it).
5. **Tests keep it honest.** `tests/validator/test_pact.py` fails if a rule cites a file or section that does not exist, if an id repeats, or if a rule applies to an unknown app part.

### The house rules

Six rules come from `docs/house-rules.md` instead of the Crew docs. Each fills a gap where the docs are silent or out of date, and each is written down with its reason:

| House rule | Why |
|---|---|
| `#secrets` | no keys or tokens in generated files |
| `#placeholders` | no to-do markers or scaffold leftovers |
| `#localhost-binding` | backends bind `127.0.0.1` only |
| `#proxy-header` | the real header is `X-KiroCrew-Proxy`; the docs say `X-Crew-Proxy`, and `kirocrew-client` is not on PyPI |
| `#agent-tools` | an agent can only call `/api/` paths if it has a tool that makes HTTP requests |
| `#readme` | README has What it does, Install, Use, Permissions |

**How it works**

- Describe. Say what you want in a few sentences, or start from a Spellbook idea.
- Build. The build agent starts from Crew's recommended directory structure and writes the app: a valid app.json, agents, skills and UI pages. It works from a local copy of the Crew docs, not from memory.
- Check. A separate checker and live smoke tests decide pass or fail. The agent doesn't grade its own work.
- Fix. Anything that fails goes back to the agent for automatic repair. An app that still fails is reported, never installed.
- Install. You get a build report, then Conjure helps you install, change or remove the app.
- Change. Even after a build is complete, you can change or add features to the app from the Crypt.

**What's built in**

- Docs, not memory. A local copy of the manifest, SDK and publishing docs, plus the Pact: 61 rules from those docs, each a concrete check such as a required field, a naming format or a placement limit.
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
3. **Taste** (check): the Inquisitor (`python3 -m validator`) checks the app against the Pact, 61 rules taken from the Crew docs, then the app is built and started for a moment.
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
  - **Haunted Ports**: a sidebar page showing which program holds each local port, read-only, and agents can ask for a free port (dashboard page, Python backend, MCP server). A Skeleton Crew showcase.
  - **Grave Serpent**: a Snake game in the chat side panel, to play while your agent works: eat to grow, Slow, Normal or Fast speed, a top-10 high score board per speed, and it resumes where you left off; keyboard only, no backend and no agent (side-panel tab). A Skeleton Crew showcase.
  - **Cobweb Sweeper**: one Cmd+K command sweeps the project you're working in: it lists merged or stale git branches and deletes only the ones you pick, never by force. Nothing to set up (agent, Command Bar row). Shown last.
- The page is haunted: cobwebs, a graveyard and a dead tree, candles and fog, and a moon that turns blood red, sickly green, into a grinning face and into an eclipse, with a witch and crows flying past it. Everything shows within 5 seconds of opening the page. Thunder and heavy rain strike every 4 to 7 seconds. Bats, crows, a spider, blinking eyes, a witch and a drifting ghost come back every few seconds, and Conjure's three ghosts (plain, stitched, skeleton) show in the lightning, peek from the bottom edge, and stay at the bottom left and at the right of the header. The **Spook** switch under the page title turns it all on (the default) or off. Effects never block a click, flashes cut on and off with no fade, and only the still effects show when your system asks for reduced motion.
- Every app targets every OS Crew runs on; there is no OS choice.
- From the Crypt: change a built app (the plan bumps the version), copy its source to a folder of your own (to edit it, push it to git or publish it), Banish it, or delete a cancelled build.
- A changed app that is already installed is updated in place, the same as **Sync** in Apps → Library. Conjure never uninstalls it first. When Crew wants you, the owner, to do it, Conjure shows one step: open the Library and press **Sync**. **Done** then waits until Crew lists the new version.
- Banish an installed app: Crew lets only you uninstall apps, so Conjure opens the app's page in the dashboard. Press **Uninstall** there. Conjure watches, and the Crypt card turns to Removed on its own; there is no Done to press. **Stop waiting** on the card keeps the app.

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

From a terminal, Crew refuses `kirocrew app enable` for an app you have not trusted yet ("third-party app execution is disabled"). Trust it once in **Apps → Library** instead. `kirocrew config set agent.apps_allow_third_party true` lifts this for every third-party app, so their code runs without asking.

Requires Crew 0.12.0 or later, plus `git`, `node`, `npm` and `python3` on the PATH.

## Use

Open **Sorcerer's Kitchen** in the sidebar, or press Cmd+K and run **New Conjure app**. Write your incantation (or pick a spell), and press **Divine (Plan)**. Conjure picks the parts unless you open **Edit parts**. Answer the Conjurer in the chat pane, approve the plan, watch the stages, then Summon the app from the install card. You never need to leave the page.

Generated source lives in `~/.kiro/crew/apps/conjure/data/apps/<name>/`, a git repo per app. Installing copies it to `~/.kiro/crew/apps/<name>/` like every other Crew app.

## Permissions

| Field | Value | Why |
|---|---|---|
| `permissions.api` | `/api/apps/conjure`, `/api/chat`, `/api/models` | Exchange the app secret for a token; create, message and stop each build's chat session; list models for the model picker |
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
