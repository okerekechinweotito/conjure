# The Omen: Tetris Break build report

- **App:** `tetris-break` version 0.7.0
- **Result:** passed
- **Build:** `b-20261204004851-5c1b`, fix rounds used: 3 of 3

## Install

Crew lets only you, the owner, install apps. In the dashboard: **Apps → Discover → Sources** (gear) → **Install from a local directory** → `/path/to/conjure/showcase/tetris-break`, then enable it in **Apps → Library** and accept the trust dialog.

Or, in a terminal on the Crew host:

```bash
kirocrew app install /path/to/conjure/showcase/tetris-break
kirocrew app enable tetris-break
kirocrew app dev tetris-break   # optional: live reload
```

## Publish to the App Store

Push the app to its own git repo, then add this entry to `src/kiro_crew/apps/app-registry.json` in the Crew repo and open a pull request:

```json
[
  {
    "name": "tetris-break",
    "gitUrl": "https://github.com/<you>/tetris-break",
    "branch": "main"
  }
]
```

Checklist before you publish. Ticked items were proved by the Pact:

- [x] `app.json` passes validation
- [x] `name` is kebab-case, globally unique, descriptive
- [x] `version` follows semver
- [x] `displayName` and `description` are clear and concise
- [x] `author` is set
- [x] `tags` help with discovery
- [x] `permissions` are minimal
- [x] UI bundle is built and committed (`ui/dist/`)
- [x] Agent JSON files are valid (none in this app)
- [x] Skill `SKILL.md` files have proper front matter (none in this app)
- [x] `README.md` explains what the app does and how to use it
- [x] `setup.onInstall`, if any, is tested on a clean machine (none in this app)

## What was built

| Part | Plan label | Check level | What it does |
|---|---|---|---|
| Dashboard page | build | ✅ fully checked | Change the existing Tetris Break page. Replace the one-line key hint with a 'How to play' card in the side panel. It opens with the goal in one short line ('Fill a full row to clear it. Do not let the blocks reach the top.'). Then it lists each control on its own row: a key cap on the left and a plain meaning on the right. Rows: Left / Right arrow = move the piece sideways; Down arrow = drop faster (1 point a row); Up arrow or X = turn right; Z = turn left; Space = drop straight to the bottom (2 points a row); P or Esc = pause and resume; M = sound on or off; Enter = start or play again. A short note says the faint shadow shows where the piece will land and the Next box shows the piece that comes next. The idle 'Ready?' overlay gets one line pointing to the guide. Each on-screen button (Pause/Resume, Start/Restart, Sound, Music) gets a title tooltip that says what it does and its key. The guide fits beside the board with no page scroll; the high scores list gives up space first and the guide text uses the same size scale as the panel. Music now starts on by default for players who never changed it; a saved Music off choice is still respected. Rebuild ui/dist/index.mjs. |
| Backend | build | ✅ fully checked | Existing Python backend for high scores and the saved game. No change in this build. |
| Required commands | build | ✅ fully checked | Existing required command python3. No change in this build. |

## What you need to do

- `permissions.storage` is advisory: Crew does not enforce it yet.
- `permissions.network` is advisory: Crew does not enforce it yet.

## Checks against the Pact

| Rule | Result | Rule text | Source |
|---|---|---|---|
| MAN-001 | ✅ pass | Required fields name, version, displayName and description are non-empty strings | `docs/crew/apps/manifest.md#required-fields` |
| MAN-002 | ✅ pass | name is kebab-case (^[a-z0-9]+(?:-[a-z0-9]+)*$) | `docs/crew/apps/manifest.md#validation-rules` |
| MAN-003 | ✅ pass | version is semver X.Y.Z | `docs/crew/apps/manifest.md#validation-rules` |
| MAN-004 | ✅ pass | author is set | `docs/crew/apps/publishing.md#checklist` |
| MAN-005 | ✅ pass | minKiroCrewVersion is set | `docs/crew/apps/manifest.md#recommended-fields` |
| MAN-006 | ✅ pass | tags are set for discovery | `docs/crew/apps/publishing.md#checklist` |
| PATH-001 | ✅ pass | Paths in agents, skills, sops, ui.entry, ui.pages[].entryPoint and backend.entryPoint are relative and stay inside the app root | `docs/crew/apps/manifest.md#validation-rules` |
| PATH-002 | ✅ pass | Every declared resource path exists | `docs/crew/apps/manifest.md#resources` |
| UI-001 | ✅ pass | Each UI page has route and label | `docs/crew/apps/manifest.md#validation-rules` |
| UI-002 | ✅ pass | Each UI page has a bundle: ui.entry or its own entryPoint | `docs/crew/apps/manifest.md#ui` |
| PKG-001 | ✅ pass | The UI build marks react, react-dom, react/jsx-runtime, lucide-react and @kirocrew/app-sdk as external | `docs/crew/apps/build-first-app.md#6-build-the-ui` |
| PKG-002 | ✅ pass | Every declared UI bundle exists and is committed | `docs/crew/apps/publishing.md#checklist` |
| PKG-003 | ✅ pass | No declared runtime path lives under node_modules, .git, __pycache__ or .venv | `docs/crew/apps/publishing.md#what-gets-copied-at-install-time` |
| BE-001 | ✅ pass | A standalone backend verifies the X-KiroCrew-Proxy signature | `docs/house-rules.md#proxy-header` |
| BE-002 | ✅ pass | A standalone backend binds 127.0.0.1 only | `docs/house-rules.md#localhost-binding` |
| BE-003 | ✅ pass | The backend serves its declared healthCheck path | `docs/crew/apps/manifest.md#backend` |
| BE-004 | ✅ pass | backend.type is python, asgi, node, exec or empty; a binary launcher declares exec | `docs/crew/apps/manifest.md#backend` |
| PERM-001 | ✅ pass | permissions.api covers every gateway /api/ path the code calls | `docs/crew/apps/manifest.md#permissions` |
| PERM-002 | ✅ pass | Every declared permissions.api prefix is used by the code | `docs/crew/apps/publishing.md#checklist` |
| PERM-003 | ✅ pass | permissions.memory is empty, app-scoped or shared, and boolean fields are booleans | `docs/crew/apps/manifest.md#permissions` |
| DEP-001 | ✅ pass | dependencies.commands and optionalCommands are lists of command names; managedBy is gateway or app | `docs/crew/apps/manifest.md#dependencies` |
| STORE-003 | ✅ pass | The icon is a square PNG of at least 256x256 with transparency | `docs/crew/apps/publishing.md#image-assets` |
| STORE-004 | ✅ pass | The icon source assets/icon.svg follows the app icon format: a coloured tile and a picture of at least 3 shapes, no text | `docs/house-rules.md#app-icon` |
| STORE-005 | ✅ pass | The icon source exists, renders to assets/icon.png, and differs from every other app Conjure built | `docs/house-rules.md#app-icon` |
| PLAT-001 | ✅ pass | platform.os values are macos, linux or windows and installMode is server or client | `docs/crew/apps/manifest.md#platform` |
| LIFE-001 | ✅ pass | lifecycle is gateway, app or locked and resources is gateway or app | `docs/crew/apps/manifest.md#lifecycle-resource-management` |
| DOC-001 | ✅ pass | README.md is present | `docs/crew/apps/publishing.md#checklist` |
| DOC-002 | ✅ pass | README.md has the sections What it does, Install, Use and Permissions | `docs/house-rules.md#readme` |
| SEC-001 | ✅ pass | No secrets, tokens or private keys in any file | `docs/house-rules.md#secrets` |
| SEC-002 | ✅ pass | No placeholders: to-do or fix-me markers, dummy filler text, or the scaffold sample agent and skill | `docs/house-rules.md#placeholders` |
| RUN-UI | ✅ pass | npm install and npm run build succeed in ui/ and produce every declared bundle | `docs/crew/apps/build-first-app.md#6-build-the-ui` |
| RUN-PY | ✅ pass | Every Python file compiles | `docs/crew/apps/build-first-app.md#adding-a-backend` |
| RUN-NODE | ✅ pass | Every Node backend file parses | `docs/crew/apps/build-first-app.md#adding-a-backend` |
| RUN-BE | ✅ pass | The backend starts, answers its health check, and rejects an unsigned request | `docs/crew/apps/build-first-app.md#adding-a-backend` |
| RUN-DEP | ✅ pass | Every dependencies.commands entry is on PATH | `docs/crew/apps/manifest.md#dependencies` |

26 more rules do not apply to this app's parts.
