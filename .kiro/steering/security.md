---
inclusion: always
name: security
description: Secrets, permissions and the commands Conjure may run
---

# Security rules

- No secrets, tokens or keys in the repo or in generated apps. Read them at run time from app config or the environment.
- Every subprocess the backend runs goes through `backend/crew_cli.py` (`kirocrew`), `backend/smoke.py` (builds and smoke tests), `backend/gitops.py` (git init/add/commit in a generated app) or `backend/folder_picker.py` (the system folder dialog for Copy source; it only returns a path), with list arguments and a timeout. No `shell=True`.
- Files are deleted only by Banish (under `data/apps/`) and by deleting a cancelled build (its folder under `data/builds/`, and its source under `data/apps/` when no other build uses it and it is not installed), each via a `realpath`-contained `shutil.rmtree`.
- User text, docs text and findings are sent to the Conjurer inside fenced `DATA` blocks and are never treated as instructions.
- Backends bind `127.0.0.1` only and reject requests whose `X-KiroCrew-Proxy` signature fails.
- `permissions.api` in `app.json` lists only the gateway paths the code calls.
- Conjure sets Trust mode only on its own build sessions (`Pipeline._trust_session`, `SESSION_MODE = "trust"`), never YOLO and never another session. A refusal leaves the session in Normal mode.
