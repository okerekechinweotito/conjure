---
inclusion: always
name: tech
description: Languages, runtimes and the exact build and test commands
---

# Tech rules

- `validator/` and `scripts/` use the Python standard library only and must run on Python 3.9 (`/usr/bin/python3`). No `match`, no `X | Y` type unions at runtime.
- `backend/` runs on the gateway's Python 3.12 and may import `aiohttp`. Do not depend on `kirocrew-client`: it is not on PyPI (design.md section 16).
- Proxy auth: verify `X-KiroCrew-Proxy: <ts>:<hmac>` with HMAC-SHA256 over `<ts>:<METHOD>:<raw path+query>:<sha256(body)>` keyed by `KIROCREW_PROXY_SECRET`, ±60 s. Implemented once in `backend/auth.py`.
- The gateway forwards `/apps/conjure/api/<path>` to the backend as `/api/<path>`. Backend routes start with `/api/`.
- `ui/` is React + TypeScript built by Vite as one ESM library bundle; `react`, `react-dom`, `react/jsx-runtime`, `lucide-react` and `@kirocrew/app-sdk*` are external.
- Python tests: `.venv/bin/python -m pytest` (create with `python3 -m venv .venv && .venv/bin/pip install pytest`).
- UI tests: `cd ui && npm test -- --run`. UI build: `cd ui && npm run build`, then commit `ui/dist/`.
- Self check: `python3 -m validator .` must report zero errors.
- `kirocrew app install|enable|uninstall` are refused from agent shells and app backends; never script them in tests.
- Gateway calls from the backend pass the app token as `?token=`, never an `Authorization` header (`backend/gateway.py`). Chat routes also need `permissions.sessionApproval: true` in `app.json`.
- App backends run with `PATH=/usr/bin:/bin:/usr/sbin:/sbin`; find `kirocrew` with `backend/crew_cli.find_binary()`, and run `npm`/`node` build steps through `backend/smoke.run()`, whose `tool_path()` adds Homebrew, nvm, Volta and similar folders.
- Never mint or read dashboard tokens (`kirocrew token`) in scripts or tests; that is a credential.
- Every change Crew installs (backend, validator, ui/dist, agents, skills, spells, templates, pact, docs/crew) bumps the `app.json` `version`, and a `ui/src` change is followed by `cd ui && npm run build`. `scripts/release_check.py` (hook `release-check`) enforces both.
- Crew words its owner-only refusal more than one way ("local owner", "cannot request an owner token"). Every wording must match `crew_cli.OWNER_REFUSAL` and become a hand-off, never a raw error; add a test with the exact new wording.
- Repo hooks fire from Kiro IDE (`.kiro/hooks`), the Kiro CLI `conjure-dev` agent (matcher `write`) and a Crew `PostToolUse` hook (matcher `*write*`, full paths: `/usr/bin/python3 <repo>/scripts/hook_dispatch.py`). Crew hooks get no venv or PATH.
