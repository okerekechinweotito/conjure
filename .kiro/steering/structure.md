---
inclusion: always
name: structure
description: Where each kind of file lives in the Conjure repo
---

# Structure rules

- `app.json` at the repo root is Conjure's own manifest.
- `backend/` holds the Python backend; `backend/server.py` is the entry point.
- `validator/` is the Inquisitor; one check module per area under `validator/checks/`.
- `pact/rules.json` is the Pact; every rule cites a file and section under `docs/crew/` (Crew docs) or `docs/house-rules.md` (Conjure's own rules).
- `docs/crew/` holds the Old Scrolls, only written by `scripts/sync_docs.py`.
- `spells/*.json` is the Spellbook; `templates/` holds files Brew starts from.
- `agents/` and `skills/` are shipped to the Conjurer.
- `ui/src/` is the Sorcerer's Kitchen source; `ui/dist/` is the committed bundle.
- `scripts/` holds repo tooling; `scripts/hooks.json` lists every hook.
- Tests live in `tests/`, mirroring the source folder (`tests/validator/`, `tests/backend/`, `tests/scripts/`); fixture apps in `tests/fixtures/`.
