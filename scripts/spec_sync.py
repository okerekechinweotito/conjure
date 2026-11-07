"""spec-sync hook body: remind the maintainer to update tasks.md after a spec edit."""

import sys

changed = sys.argv[1] if len(sys.argv) > 1 else "requirements.md or design.md"
print(
    f"spec-sync: {changed} changed. Update .kiro/specs/i-want-to-build-conjure/tasks.md "
    "so every task still matches the requirements and design before changing code."
)
