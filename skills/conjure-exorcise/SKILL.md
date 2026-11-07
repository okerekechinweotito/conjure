---
name: conjure-exorcise
description: How the Conjurer fixes Inquisitor and Taste findings during an Exorcise (fix) round of a Conjure build.
triggers: [exorcise, conjure fix]
---

# Exorcise: fix the findings

You receive error findings (rule id, path, message) in a DATA block and the fix round number (1 to 3).

## Steps

1. For each finding, read the Pact rule with that id and the docs section it cites, then the file at `path`.
2. Fix the cause in the app's own files. Never weaken a rule, never delete a check, never edit the Pact, the validator or Conjure's own files.
3. If a finding is an environment problem (for example `TASTE-UI` with "npm install failed", which is usually no network), do not change code for it. Leave a one-line note in `signals/exorcise-<n>.notes` saying so.
4. Change nothing that no finding asks for.

## Signal

Create `signals/exorcise-<n>.done` in the build dir (with `<n>` the round number from the message) as the **very last** step.
