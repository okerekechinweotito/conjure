---
inclusion: always
name: naming
description: Themed names and where each may appear
---

# Naming rules

| Plain name | Themed name |
|---|---|
| Builder view | Sorcerer's Kitchen |
| Part picker | Ingredients |
| Advanced group | The Locked Cupboard |
| Description box | Your Incantation |
| Starter ideas | The Spellbook |
| Past builds list | The Crypt |
| Docs library | The Old Scrolls |
| Rulebook | The Pact |
| Validator | The Inquisitor |
| Build report | The Omen |
| Conjure agent | The Conjurer |
| Plan, Generate, Check, Fix, Report, Install | Divine, Brew, Taste, Exorcise, Omen, Summon |
| Uninstall | Banish |

- Themed names appear only in UI strings, chat replies, `README.md`, `KIRO.md` and the report heading.
- In `ui/src/`, a themed name is shown only through `ThemedLabel`, which also shows the plain name.
- Code identifiers, file names, CLI commands, rule ids and error messages use plain names (`validator`, `build_report`, `stage = "check"`).
- `scripts/naming_check.py` enforces the two rules above.
- Established names that stay: the `pact/` and `spells/` folders, `validator/pact.py`, and the agent id `conjurer`. They were fixed in the design before this rule; renaming them would churn every reference for no reader benefit.
