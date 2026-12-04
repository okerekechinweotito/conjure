![Conjure Banner](docs/media/banner.png)

# Conjure

![Kiroween 2026](https://img.shields.io/badge/Kiroween-2026-3A834A) ![Category: Skeleton Crew](https://img.shields.io/badge/category-Skeleton%20Crew-3A834A) ![Built with Kiro IDE, CLI and Crew](https://img.shields.io/badge/built%20with-Kiro%20IDE%20%C2%B7%20CLI%20%C2%B7%20Crew-7B61FF) ![License: MIT](https://img.shields.io/badge/license-MIT-555555)

A Kiro Crew app that builds other Kiro Crew apps, the way Crew expects.

Conjure gives your agent the right **Kiro Crew context from the very first prompt**: the official app scaffold, a local copy of the Crew app docs, and **the Pact**, a rulebook of 61 rules drawn from those docs.

It removes the guesswork of building a Crew app: the folder layout, a valid `app.json`, the agent format, the permissions and the SDK hooks. You describe the app. Conjure plans it, writes it, **checks it with code**, fixes what fails, and helps you install it.

Want a **block game to play while your agents work**? A **sticky note board in your sidebar**? A **Cmd+K command that cleans up stale git branches**? Describe it once, and Conjure builds it right.

**61** rules · **6** build stages · **350+** tests · **0** errors when Conjure checks itself

▶️ **Demo video:** [Watch on YouTube](https://www.youtube.com/) <!-- replace with your video link -->

---
## The Skeleton

The **Skeleton Crew** category asks for one lean template that grows into very different apps. Conjure's skeleton is everything an app starts from, and everything it must pass:

| Part | Where | What it gives every app |
|---|---|---|
| 🦴 **Scaffold** | `kirocrew app init` + [`templates/`](templates) | The official folder layout, plus UI, backend and MCP starters |
| 📜 **Docs** | [`docs/crew/`](docs/crew) | The real Crew app docs, read before any code is written |
| ⚖️ **The Pact** | [`pact/rules.json`](pact/rules.json) | 61 rules, each citing where it comes from, all checked by code |
| 🧙 **Skills** | [`skills/`](skills) | How the Conjurer agent plans, writes and fixes an app |

**Lean:** one scaffold and one rulebook. **Flexible:** pages, side panel tabs, composer chips, Cmd+K commands, agents, backends and MCP servers all grow from it.

---
## Featured Applications Built With Conjure

Two very different apps from the same skeleton. Each started from one typed prompt, then grew with **Change this app**. Each one is a complete Crew app in its own folder.

### 1. Tetris Break (Block Game) 🧱

<table>
<tr>
<td align="center">

<img src="docs/media/tetris-break.png" height="320" alt="Tetris Break running in Kiro Crew" />

</td>
</tr>
<tr>
<td>

<strong>A keyboard falling-block game</strong> on its own sidebar page, to play while your agents work.

<ul>
<li><strong>← →</strong> -> Move</li>
<li><strong>↑ or X / Z</strong> -> Turn right / left</li>
<li><strong>Space</strong> -> Drop to the bottom</li>
<li><strong>P</strong> -> Pause</li>
<li><strong>M</strong> -> Sound on or off</li>
</ul>

A how-to-play guide, levels, sound and music, saved high scores, and a game that resumes where you stopped.

**Source ->** [`showcase/tetris-break/`](showcase/tetris-break) · **Try it ->** [Try the Featured Applications](#try-the-featured-applications)

</td>
</tr>
</table>

---

### 2. Sticky Board (Productivity Tool) 📝

<table>
<tr>
<td align="center">

<img src="docs/media/sticky-board.png" height="320" alt="Sticky Board running in Kiro Crew" />

</td>
</tr>
<tr>
<td>

<strong>A board of colored sticky notes</strong> on its own sidebar page.

<ul>
<li><strong>Add</strong> -> A new note in a random color</li>
<li><strong>Type</strong> -> Edit right on the note</li>
<li><strong>Drag</strong> -> Move it anywhere</li>
<li><strong>Corner</strong> -> Resize it</li>
</ul>

Everything saves on its own.

**Source ->** [`showcase/sticky-board/`](showcase/sticky-board) · **Try it ->** [Try the Featured Applications](#try-the-featured-applications)

</td>
</tr>
</table>

A game and a productivity tool, from the same skeleton.

---

# Get Started with Conjure

**Install Conjure → Try the two apps → Build your own → Keep and share it → Extend it with Kiro**

## Install Conjure in Kiro Crew

```bash
git clone https://github.com/okerekechinweotito/conjure.git
```

1. In Kiro Crew, open **Apps → Discover → Sources** (the gear) and choose **Install from a local directory**.
2. Enter the path of your clone.
3. Open **Apps → Library**, enable **Conjure**, and accept the trust dialog.

If Conjure is not listed, reload the Library with **Cmd+Shift+R** (Ctrl+Shift+R on Windows and Linux).

Needs Kiro Crew 0.12.0 or later (tested on 0.15), with `git`, `node`, `npm` and `python3` installed.

<details>
<summary>Prefer the terminal?</summary>

```bash
kirocrew app install /path/to/conjure
kirocrew app enable conjure
```

Crew refuses `kirocrew app enable` for an app you have not trusted yet. Trust it once in **Apps → Library**.

</details>

---
## Try the Featured Applications

Install each app the same way as Conjure, using its folder:

### 🧱 Tetris Break
```text
/path/to/conjure/showcase/tetris-break
```

### 📝 Sticky Board
```text
/path/to/conjure/showcase/sticky-board
```

Enable each one in **Apps → Library**, then open it from the sidebar.

---
## Use Conjure to Build Your First App

![Conjure, ready for a new app](docs/media/conjure-empty.png)

Open **Conjure** in the sidebar, or press **Cmd+K** and run **New Conjure app**. Describe your app, or pick a starter idea, then press **Plan**.

Conjure wears a Halloween costume: a blood moon, fog, bats, ghosts and lightning, with a **Spook** switch to turn them off. Every spooky name shows its plain name beside it, such as **Divine (Plan)**. The apps it builds use the standard Crew look.

### Example Prompt
```text
Build me a block game on its own page, with keyboard controls,
levels and saved high scores.
```

Every app goes through six stages:

| Stage | What happens |
|---|---|
| **Plan** | You see the features, parts and permissions before any file exists. Nothing is built until you approve. |
| **Generate** | The Conjurer agent writes the app from the official Crew scaffold. It has no shell. |
| **Check** | Code checks the app against the Pact, builds the UI and starts the backend for real |
| **Fix** | Every error goes back to the agent with its rule, file and reason, then everything is checked again |
| **Report** | A build report with every rule and its result. The source is saved in git. |
| **Install** | One click, then a short trust step in Crew |

**The plan, before any file exists:**

![The plan, waiting for approval](docs/media/plan.png)

**Every stage passed, the build report done, and Install ready:**

![Checks against the Pact passed, with the install card](docs/media/report.png)

**Installed in the Crew Library, each with its own icon:** Cobweb Sweeper, Sticky Board and Tetris Break were all built by Conjure.

![Apps built by Conjure in the Kiro Crew Library](docs/media/library.png)

**The agent never grades its own work. An app that fails is never installed.** If errors remain after 3 fix rounds, press **Fix again** for 3 more, or **Check again** to re-run the checks for free.

---
## Keep, Change and Share Your Apps

Every app you build stays in the **Crypt** (your past builds list), on the left of every screen above.

| Action | What it does |
|---|---|
| **Change this app** | Plan a change, then update the app in place |
| **Rename** | Change its name, and keep its data |
| **Copy source** | Copy the full source to any folder, to edit, push or publish |
| **Uninstall** | Remove it when you no longer need it |

---
## Leverage Kiro's Superpowers

Conjure was built with Kiro across three surfaces: **Kiro IDE** for the spec, steering and hooks on save, **Kiro CLI** for the `conjure-dev` agent, and **Kiro Crew**, where Conjure runs and most build sessions happened. You can use the same setup to extend it.

<img src="docs/media/kiro.png" height="520" alt="The .kiro folder: agents, hooks, specs and steering" />

### **Spec**
`.kiro/specs/` holds the requirements, design and 36 tasks, each tied to its requirements. Every change starts in the requirements, then the design, the tasks and the code. Late features such as **Fix again**, **Check again** and **Rename** each got a numbered requirement before any code was written.

### **Steering Docs**
Six files in `.kiro/steering/` guide product, tech, structure, security, naming and app rules. The app rules file does two jobs: it steers Kiro while building Conjure, and it is the skill the Conjurer reads when it builds your app. So the repo and the agent follow one set of rules.

### **Hooks**
Eight hooks in `.kiro/hooks/` check the work as it changes: validate on save, test on save, docs changed, spec sync, naming check, rule count, release check and spell sync. One dispatcher fires them in Kiro IDE on save, in Kiro CLI after each file `conjure-dev` writes, and in Kiro Crew through a `PostToolUse` hook (matcher `*write*`). Every run is logged in `.kiro/hook-runs.jsonl`. They caught real mistakes, such as docs with a stale rule count.

### **Custom Agents**
**The Conjurer** runs inside Conjure, with one skill per stage and no shell. **`conjure-dev`** runs in Kiro CLI with the steering loaded and the hooks wired in.

### **How Kiro Crew Surprised Us**
Building on Kiro Crew taught us things no doc said. Each one changed Conjure:

| Surprise | What we changed |
|---|---|
| Crew ignored the `Authorization` header on app calls | The app token now goes in `?token=` |
| Only the owner can install or uninstall an app, and Crew words that refusal more than one way | Conjure knows every wording, and turns each one into one clear step for the owner |
| A new app did not show in the Library until a reload | Conjure reloads Crew on the Library page for you |
| App backends start with a bare `PATH`, so `npm` was not found | Build steps now look in the Homebrew, nvm and Volta folders |
| `/apps/<name>/api/` in `permissions.api` matches nothing, because the page SDK keeps the slash | The checker now matches paths exactly the way the SDK does |
| Crew hooks have no file-save event | One dispatcher runs the same hooks from Kiro IDE on save, Kiro CLI after each write, and Crew after each agent write |

The full story, including what surprised us along the way, is in [`KIRO.md`](KIRO.md).

---

## What it does

Every Conjure feature at a glance:

| Feature | What it does |
|---|---|
| **Builder page** | Description box, starter ideas, part picker, stages and past builds, on one screen |
| **Build chat** | Each build runs in its own Crew chat with the Conjurer agent, shown live beside the stages |
| **Prompt optimizer** | Crew's own optimizer, behind the same sparkles button and Cmd+Shift+Enter shortcut |
| **Part picker** | Let Conjure decide, or pick parts yourself. Parts another part needs are added, with the reason. |
| **Model picker** | Pick the model that builds each app |
| **Cmd+K** | Start a new app with **New Conjure app** |
| **Checks** | The Pact, a real UI build, a real backend and MCP server start, and the icon |
| **Fix again / Check again** | More fix rounds, or a free re-check, when errors remain |
| **Install** | One click, update in place, and a clear owner step where Crew needs one |
| **Past builds** | Change, rename, copy the source of, or uninstall any app |
| **Docs library** | The local Crew docs, with one-click sync |

Conjure can build every app part the Crew docs define: dashboard pages, side panel tabs, composer chips, Command Bar rows, file menu actions, agents, skills, scheduled jobs, Python or Node backends and MCP servers.

**Every app gets:** a valid `app.json`, the right folder layout, only the permissions it needs, a backend that checks every request, a README, and its own icon.

The Spellbook holds three starter ideas. Picking one fills the form; it never starts a build.
  - **Haunted Ports**: a sidebar page showing which program holds each local port.
  - **Grave Serpent**: a Snake game in the chat side panel, to play while your agent works.
  - **Cobweb Sweeper**: one Cmd+K command that lists stale git branches and deletes only the ones you pick.

## Permissions

| Field | Why |
|---|---|
| `permissions.api` | `/api/apps/conjure` gets the app token. `/api/chat` runs each build session. `/api/models` fills the model picker. `/api/optimizer/optimize` sharpens your prompt. |
| `permissions.sessionApproval` | Runs Conjure's own build sessions in Trust mode. Crew never lets an app pick YOLO. |
| `permissions.storage` | Builds live in Conjure's data folder |
| `permissions.network` | Docs sync downloads the Crew docs from kiro.dev |

Crew enforces `api` and `sessionApproval`. The other two are declarations.

**Risk:** in Trust mode, Crew does not limit where the Conjurer writes. Its skills keep it inside Conjure's data folder, and it has no shell. To approve each write yourself, switch the build chat to Normal.

## Development

Conjure is tested like a product, and it must pass its own rules: the checker that judges your apps also runs on Conjure, and must report 0 errors.

### Project layout

| Folder | What it holds |
|---|---|
| `backend/` | The Python backend (aiohttp): build stages, Crew gateway calls, installs and docs sync |
| `validator/` | The checker for the Pact. Python standard library only, so it runs anywhere. |
| `pact/` | `rules.json`: 61 rules, each citing its source |
| `ui/` | The builder page in React, TypeScript and Vite. `ui/dist/` is the committed bundle. |
| `agents/`, `skills/` | The Conjurer agent, and the skills it reads at each stage |
| `templates/`, `spells/` | The files every app starts from, and the starter ideas |
| `docs/crew/` | The local copy of the Crew app docs |
| `showcase/` | The two featured apps |
| `scripts/` | Repo tools: docs sync, the hook runner and dispatcher, and release checks |
| `tests/` | Backend, checker and script tests |
| `.kiro/` | Spec, steering, hooks and the `conjure-dev` agent |

### Run the checks

Needs Python 3.9 or later, and Node 18 or later.

```bash
# Python tests: the build stages with a simulated agent, every checker rule, the scripts and hooks
python3 -m venv .venv && .venv/bin/pip install pytest pytest-aiohttp aiohttp
.venv/bin/python -m pytest

# UI tests, then rebuild the committed bundle
cd ui && npm install && npm test -- --run && npm run build && cd ..

# Conjure must pass its own checker, and every shipped change must bump the version
python3 -m validator .
python3 scripts/release_check.py
```

| Suite | What it proves |
|---|---|
| **Checker tests** | Every checker rule has a test that breaks it on purpose |
| **Stage tests** | Plan, generate, check, fix, report and install run end to end against a simulated Conjurer |
| **UI tests** | Each screen and state, plus a guard that every waiting button shows a spinner |
| **Hook tests** | Each repo hook catches the mistake it was written for |

### Work on Conjure with Kiro

Open the repo in **Kiro IDE**: the steering loads, and the hooks run on save. Or run `kiro-cli chat --agent conjure-dev`, and the same hooks run after each file the agent writes. `python3 scripts/hook_report.py` shows which hooks have run, and `python3 scripts/sync_docs.py` refreshes the local Crew docs.

## License

MIT, see [`LICENSE`](LICENSE).
