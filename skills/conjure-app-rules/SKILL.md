---
name: conjure-app-rules
description: The rules every Kiro Crew app Conjure writes must follow. Read before writing or fixing any file of a generated app.
inclusion: fileMatch
fileMatchPattern: "templates/**"
---

# Rules for writing a Crew app

This file is both the Conjurer's skill and the repo's `app-rules` steering file (`.kiro/steering/app-rules.md` links here). The full checkable list is the Pact, `pact/rules.json`; each rule cites the docs section it comes from.

## Manifest (`app.json`)

- `name` is kebab-case and unique; `version` is `X.Y.Z`; `displayName`, `description`, `author`, `tags` and `minKiroCrewVersion: "0.12.0"` are set.
- Every path (`agents`, `skills`, `sops`, `ui.entry`, page `entryPoint`, `backend.entryPoint`) is relative and inside the app. UI paths are relative to `ui/`.
- Each cron has `name`, `message` and exactly one of `every` (seconds) or `cron_expr`. A cron that needs user setup first ships `"enabled": false`.
- Commands set `autoSend` only with an `argument`; `argument.hosts` only on a `url` argument.
- At most 8 panel tabs, 2 session controls, 10 file-menu items. File-menu items need a backend.
- `permissions.api` lists exactly the gateway paths the code calls. Every other `permissions` field is advisory today; say so in the README.

## UI

- Start from `templates/ui/vite.config.ts`. `react`, `react-dom`, `react/jsx-runtime`, `lucide-react` and `@kirocrew/app-sdk` stay external; never add them as dependencies to bundle.
- Use `@kirocrew/app-sdk` hooks (`useAppApi`, `useTheme`, `useNavigate`, `useNotify`) and `@kirocrew/app-sdk/ui` components so the page follows the dashboard theme.
- Add one Vite entry per declared UI module; the built files in `ui/dist/` are committed.

## Backend

- Start from `templates/backend/python/server.py` or `templates/backend/node/server.mjs`.
- Bind `127.0.0.1` on `$PORT`. Serve `GET /health` without auth. Verify `X-KiroCrew-Proxy` on every other route and answer 401 when it fails.
- Routes start with `/api/`: the gateway forwards `/apps/<name>/api/<path>` as `/api/<path>`.
- Do not depend on `kirocrew-client`; it is not published.

## MCP server

- Start from `templates/mcp/server.py`. Declare it as `{"command": "python3", "args": ["mcp/server.py"]}`. Register each tool with `@tool(...)` and give it a JSON Schema.

## Skills and agents

- `skills/<name>/SKILL.md` starts with front matter holding `name` and `description` (and optional `triggers`).
- `agents/<name>.json` has `name`, `description`, `prompt` and only the tools it needs.
- An agent can only do what its tools allow. Never tell an agent to call `/api/...` unless it has a tool that makes HTTP requests (one of the app's own MCP servers, as `@<server>`). Use Crew's tools instead: `@kirocrew-core` has `list_sessions`, `get_chat_session`, `search_chat_history`, `send_message`; `@kirocrew-cron` has `cron_list` (the calling session's own jobs), `cron_add`, `cron_trigger`. Name the tools in the prompt and list the servers in `tools` (rule `AGENT-003`).
- Declare `permissions.api` only for paths your backend or UI code calls; an agent using MCP tools needs none.
- `useAppApi` checks every path against `permissions.api`, the app's own backend too. A page that calls `/apps/<name>/api/...` through `useAppApi` must declare `/apps/<name>/api` with no trailing slash: the SDK reads `/apps/<name>/api/` as covering nothing (rules `PERM-001`, `PERM-002`). Simpler: call the app's own backend with a plain same-origin `fetch`, which needs no entry.

## Always

- Each app gets its own icon: draw `assets/icon.svg` (a coloured 24×24 tile with a picture of what the app does, no text) to the format in `docs/house-rules.md#app-icon`. Conjure renders it to `assets/icon.png`, which `iconPath` points at.
- No secrets in files: read keys from app config (`setup.configSchema`) or the environment.
- No placeholder words or scaffold leftovers (`sample-agent`, `sample-skill`). <!-- inquisitor-ignore: SEC-002 -->
- `README.md` has the sections What it does, Install, Use, Permissions.
- Generated apps use the standard Crew look, never Conjure's Halloween theme.
