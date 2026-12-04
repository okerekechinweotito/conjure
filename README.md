![Conjure Banner](docs/media/banner.png)

# Conjure

A Kiro Crew app that builds other Kiro Crew apps, the way Crew expects.

Conjure gives your agent the right **Kiro Crew context from the very first prompt**: the official app scaffold, a local copy of the Crew app docs, and **the Pact**, 61 rules taken from those docs.

It removes the guesswork of building a Crew app: the folder layout, a valid `app.json`, the agent format, the permissions and the SDK hooks. You describe the app. Conjure plans it, writes it, **checks it with code**, fixes what fails, and helps you install it.

Want a **block game to play while your agents work**? A **sticky note board in your sidebar**? A **Cmd+K command that cleans up stale git branches**? Describe it once, and Conjure builds it right.

▶️ **Demo video:** [Watch on YouTube](https://www.youtube.com/) <!-- replace with your video link -->

---
## Featured Applications Built With Conjure

Both apps grew from the same foundation, from one typed prompt each. Each one is a complete Crew app in its own folder.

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

Levels, sound effects, saved high scores, and a game that resumes where you stopped.

**Source ->** [`showcase/tetris-break/`](showcase/tetris-break) · **Try it ->** [Test the Featured Applications](#2-test-the-featured-applications)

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

**Source ->** [`showcase/sticky-board/`](showcase/sticky-board) · **Try it ->** [Test the Featured Applications](#2-test-the-featured-applications)

</td>
</tr>
</table>

A game and a productivity tool, from the same skeleton.

---

# Get Started with Conjure

## Install

### 1. Install Conjure in Kiro Crew

```bash
git clone https://github.com/okerekechinweotito/conjure.git
```

1. In Kiro Crew, open **Apps → Discover → Sources** (the gear) and choose **Install from a local directory**.
2. Enter the path of your clone.
3. Open **Apps → Library**, enable **Conjure**, and accept the trust dialog.

If Conjure is not listed, reload the Library with **Cmd+Shift+R** (Ctrl+Shift+R on Windows and Linux).

Needs Kiro Crew 0.12.0 or later, with `git`, `node`, `npm` and `python3` installed.

---
### 2. Test the Featured Applications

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
## 3. Build Your First App

![Conjure, ready for a new app](docs/media/conjure-empty.png)

Open **Conjure** in the sidebar, or press **Cmd+K** and run **New Conjure app**. Describe your app, or pick a starter idea, then press **Plan**.

### Example Prompt
```text
Build me a block game on its own page, with keyboard controls,
levels and saved high scores.
```

Every app goes through six steps:

| Step | What happens |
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

**The agent never grades its own work. An app that fails is never installed.** If errors remain, press **Fix again** for more rounds, or **Check again** to re-run the checks for free.

That's all it takes!

---
## 4. Keep, Change and Share Your Apps

Every app you build stays in the **Crypt** (your past builds list), on the left of every screen above.

| Action | What it does |
|---|---|
| **Change this app** | Plan a change, then update the app in place |
| **Rename** | Change its name, and keep its data |
| **Copy source** | Copy the full source to any folder, to edit, push or publish |
| **Uninstall** | Remove it when you no longer need it |

---
## 5. Leverage Kiro's Superpowers

Conjure was built with Kiro across **Kiro IDE**, **Kiro CLI** and **Kiro Crew**.

<img src="docs/media/kiro.png" height="520" alt="The .kiro folder: agents, hooks, specs and steering" />

### **Spec**
`.kiro/specs/` holds the requirements, design and 36 tasks. Every change starts in the requirements, then the design, then the tasks, then the code.

### **Steering Docs**
Six files in `.kiro/steering/` guide product, tech, structure, security, naming and app rules. The app rules file does two jobs: it steers Kiro while building Conjure, and it is the skill the Conjurer reads when it builds your app.

### **Hooks**
Eight hooks in `.kiro/hooks/` run checks as the code changes. They fire in Kiro IDE on save, in the Kiro CLI `conjure-dev` agent after each write, and in Kiro Crew after each agent write. They caught real mistakes, such as docs with a stale rule count.

### **Custom Agents**
**The Conjurer** runs inside Conjure and builds your apps. **`conjure-dev`** runs in Kiro CLI and works on Conjure itself.

The full story is in [`KIRO.md`](KIRO.md).

---

## What it does

Conjure can build every app part the Crew docs define:

| Where it shows | Parts |
|---|---|
| Sidebar | Dashboard pages |
| Chat | Side panel tabs, composer chips, file menu actions |
| Cmd+K | Command Bar rows |
| Behind the scenes | Agents, skills, scheduled jobs, Python or Node backends, MCP servers |

**Every app gets:** a valid `app.json`, the right folder layout, only the permissions it needs, a backend that checks every request, a README, and its own icon.

The Spellbook holds three starter ideas. Picking one fills the form; it never starts a build.
  - **Haunted Ports**: a sidebar page showing which program holds each local port.
  - **Grave Serpent**: a Snake game in the chat side panel, to play while your agent works.
  - **Cobweb Sweeper**: one Cmd+K command that lists stale git branches and deletes only the ones you pick.

## Use

1. Open **Conjure** in the sidebar.
2. Describe your app, or pick a starter idea. Press **Plan**.
3. Approve the plan.
4. When the checks pass, press **Install**.

## Permissions

| Field | Why |
|---|---|
| `permissions.api` | `/api/apps/conjure` gets the app token. `/api/chat` runs each build session. `/api/models` fills the model picker. `/api/optimizer/optimize` sharpens your prompt. |
| `permissions.sessionApproval` | Runs Conjure's own build sessions in Trust mode. Crew never lets an app pick YOLO. |
| `permissions.storage` | Builds live in Conjure's data folder |
| `permissions.network` | Docs sync downloads the Crew docs from kiro.dev |

**Risk:** in Trust mode, Crew does not limit where the Conjurer writes. Its skills keep it inside Conjure's data folder, and it has no shell.

## Development

```bash
python3 -m venv .venv && .venv/bin/pip install pytest pytest-aiohttp aiohttp
.venv/bin/python -m pytest
cd ui && npm install && npm test -- --run && npm run build
python3 -m validator .
```

## License

MIT, see [`LICENSE`](LICENSE).
