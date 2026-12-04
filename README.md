# Conjure

**Go from one idea to a working Kiro Crew app.**

Conjure is a Kiro Crew app that builds other Kiro Crew apps, the way Crew expects. Built for **Kiroween 2026**, category **Skeleton Crew**.

<!-- SCREENSHOT 1: Conjure open and empty (hero shot) -> docs/screenshots/01-conjure.png -->

▶️ **Demo video:** [watch on YouTube](https://www.youtube.com/) <!-- replace with your video link -->

---

## The problem

I wanted a block game in Kiro Crew, to play while my agents worked. So I asked my agent to build it.

It kept hitting bugs. It looped through the Crew docs. It guessed the folder layout, the `app.json`, the agent format, the permissions and the SDK hooks, and it got them wrong.

The idea was simple. The missing piece was **context**.

## The fix

What if every Crew app started with the right context from the very first prompt?

Conjure gives your agent three things before it writes a single line:

| | |
|---|---|
| 🦴 **The official scaffold** | Every app starts from `kirocrew app init` and Conjure's templates |
| 📜 **The real docs** | A local copy of the official Crew app docs, read before any code is written |
| ⚖️ **The Pact** | 61 rules taken from the Crew docs. Code checks every app against them. |

You describe the app. Conjure handles the Crew rules.

---

## What it does

### 1. Describe it

Type an idea, or pick a starter idea. Sharpen it with one click using Crew's own prompt optimizer. Pick the app parts yourself, or let Conjure decide.

<!-- SCREENSHOT 2: description box, starter ideas and part picker -> docs/screenshots/02-describe.png -->

### 2. Plan it

Before any file exists, you see the plan: features, parts, permissions and the icon idea. Ask for changes. **Nothing is built until you approve.**

<!-- SCREENSHOT 3: the plan card -> docs/screenshots/03-plan.png -->

### 3. Build, check, fix

The Conjurer agent writes the app. It has no shell. Then plain code takes over:

```
Generate -> Check (61 rules + a real UI build + a real backend start) -> Fix -> Check again
```

Every error goes back to the agent with its rule, file and reason, for up to 3 rounds. **The agent never grades its own work. An app that fails is never installed.** If errors are left, press **Fix again** for more rounds, or **Check again** to re-run the checks for free.

<!-- SCREENSHOT 4: the check stage, one error going back to the agent -> docs/screenshots/04-check.png -->

### 4. Report and install

The build report lists every rule and its result. The source is committed to git. Install with one click, then do one short trust step in Crew.

<!-- SCREENSHOT 5: the build report and install card -> docs/screenshots/05-report.png -->

### 5. Keep it

Every app lives in the Crypt. Change it and it updates in place. Rename it. Copy its full source to any folder. Or remove it.

<!-- SCREENSHOT 6: the Crypt with both apps -> docs/screenshots/06-crypt.png -->

**Every app Conjure builds gets:** a valid `app.json`, the right folder layout, only the permissions it needs, a backend that checks every request, a README, and its own icon drawn for what it does.

---

## Skeleton Crew: one foundation, two apps

The skeleton is Conjure's foundation: the official scaffold, `templates/`, the Pact and the Conjurer's skills. Both apps grew from it, from one typed prompt each.

| Folder | App | What it is |
|---|---|---|
| [`showcase/tetris-break/`](showcase/tetris-break) | Block game | A keyboard falling-block game on its own page, with levels, pause, sound, saved high scores and resume |
| [`showcase/sticky-board/`](showcase/sticky-board) | Sticky Board | A board of colored sticky notes: add, edit, move and resize, and everything saves on its own |

A game and a productivity tool, from the same skeleton.

<!-- SCREENSHOT 7: the block game running in Crew -> docs/screenshots/07-game.png -->
<!-- SCREENSHOT 8: Sticky Board running in Crew -> docs/screenshots/08-sticky-board.png -->

Each folder is a complete Crew app with its built UI, Python backend, README and build report.

---

## Best Kiro Crew App

**Repo:** [github.com/okerekechinweotito/conjure](https://github.com/okerekechinweotito/conjure). Conjure itself is the Kiro Crew app, at the root of this repo.

| Feature | What it does |
|---|---|
| Sidebar page | The builder: description box, starter ideas, part picker, stage track, past builds |
| Embedded chat | Each build runs in its own Crew chat session with the Conjurer agent, shown live beside the stages |
| The Conjurer | A custom Crew agent with skills for planning, writing and fixing apps |
| Prompt optimizer | Crew's own optimizer, behind the same sparkles button and shortcut as the chat box |
| Model picker | Pick the model that builds each app |
| Command Bar row | Start a new app from Cmd+K |
| Checker and live tests | 61 rules, a real UI build, a real backend start, all decided by code |
| Install hand-off | Install, update in place, and a clear owner step where Crew requires one |
| Docs library | A local copy of the Crew app docs, with one-click sync |

Every app part the Crew docs define can be built: pages, side panel tabs, composer chips, Command Bar rows, file menu actions, skills, agents, scheduled jobs, Python or Node backends, MCP servers and more.

The Spellbook holds three starter ideas. Picking one fills the form; it never starts a build.
  - **Haunted Ports**: a sidebar page showing which program holds each local port.
  - **Grave Serpent**: a Snake game in the chat side panel, to play while your agent works.
  - **Cobweb Sweeper**: one Cmd+K command that lists stale git branches and deletes only the ones you pick.

---

## Built with Kiro

| Kiro feature | How Conjure used it |
|---|---|
| **Spec** | `.kiro/specs/`: requirements, design and 36 tasks. Every change starts in the requirements. |
| **Steering** | 6 files. The app rules file is also the skill the Conjurer reads, so the repo and the agent follow one set of rules. |
| **Hooks** | 8 hooks, fired in Kiro IDE on save, in a Kiro CLI agent after each write, and in Kiro Crew after each agent write. They caught real mistakes. |
| **Custom agents** | The Conjurer (inside Conjure) and `conjure-dev` (Kiro CLI, for working on Conjure itself) |
| **Kiro Crew** | Conjure runs on it: chat sessions, embedded chat, prompt optimizer, model list and the Crew CLI |

<!-- SCREENSHOT 9: Kiro IDE with .kiro/specs, steering and hooks -> docs/screenshots/09-kiro.png -->

The full story is in [`KIRO.md`](KIRO.md).

---

## Install

Crew lets only the owner install third-party apps.

1. Clone this repo.
2. In Crew, open **Apps → Discover → Sources** (the gear) and choose **Install from a local directory**. Enter the path of your clone.
3. Open **Apps → Library**, enable **Conjure**, and accept the trust dialog.

If Conjure is not listed, reload the Library page with Cmd+Shift+R (Ctrl+Shift+R on Windows and Linux).

Needs Crew 0.12.0 or later, with `git`, `node`, `npm` and `python3` installed.

## Use

1. Open **Conjure** in the sidebar, or press Cmd+K and run **New Conjure app**.
2. Describe your app, or pick a starter idea. Press **Plan**.
3. Answer any questions in the chat, then approve the plan.
4. Watch the stages. When the checks pass, press **Install**.

## Permissions

| Field | Why |
|---|---|
| `permissions.api` | `/api/apps/conjure` gets the app token. `/api/chat` runs each build session. `/api/models` fills the model picker. `/api/optimizer/optimize` sharpens your prompt. |
| `permissions.sessionApproval` | Lets Conjure run its own build sessions in Trust mode. Crew never lets an app pick YOLO. |
| `permissions.storage` | Builds and generated apps live in Conjure's data folder |
| `permissions.network` | Docs sync downloads the Crew docs from kiro.dev |

Crew enforces `api` and `sessionApproval`. The other two are declarations.

**Risk:** in Trust mode, Crew does not limit where the Conjurer writes. Its skills keep it inside Conjure's data folder, and it has no shell. To approve every write yourself, switch the build chat to Normal.

---

## Development

```bash
python3 -m venv .venv && .venv/bin/pip install pytest pytest-aiohttp aiohttp
.venv/bin/python -m pytest              # backend, checker and scripts
cd ui && npm install && npm test -- --run && npm run build
python3 -m validator .                   # Conjure passes its own checker
```

## License

MIT, see [`LICENSE`](LICENSE).
