---
inclusion: always
name: product
description: What Conjure is and what it must never do
---

# Product rules

- Conjure is a Kiro Crew app that builds other Crew apps. The spec in `.kiro/specs/i-want-to-build-conjure/` is the source of truth; change `requirements.md` before changing behaviour.
- Only the Conjurer agent writes app code, and only under `~/.kiro/crew/apps/conjure/data/`. The backend writes only build output there: the scaffold and templates, the version bump, `assets/icon.png` and template heroes (`backend/art.py`), and the git commit. Pass/fail decisions come from `validator/` and `backend/smoke.py`, never from the agent.
- Conjure never installs, enables or uninstalls an app without the owner's explicit action. Crew refuses these from agent shells; see design.md section 16.
- Banish acts only on apps listed in Conjure's `builds.json`, never on `conjure` itself.
- Generated apps use the standard Crew look; only Conjure's own UI is Halloween-themed.
