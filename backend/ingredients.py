"""The ingredient table (design section 5): one row per app part Conjure can build.

Drives the part picker, the plan schema, scaffold flags and the check steps.
Standard library only.
"""

FULL = "full"
UNCHECKED = "unchecked"

INGREDIENTS = [
    {"id": "skill", "label": "Skill", "field": "skills", "needs": [], "scaffold": None,
     "checks": ["validator"], "level": FULL,
     "explain": "Instructions an agent loads when a message mentions its triggers."},
    {"id": "agent", "label": "Agent", "field": "agents", "needs": [], "scaffold": None,
     "checks": ["validator"], "level": FULL,
     "explain": "A named agent with its own prompt and tools, shown in the agent picker."},
    {"id": "sop", "label": "SOP", "field": "sops", "needs": [], "scaffold": None,
     "checks": ["validator"], "level": FULL,
     "explain": "A step-by-step procedure file an agent follows."},
    {"id": "cron", "label": "Scheduled job", "field": "crons", "needs": [], "scaffold": "--cron",
     "checks": ["validator"], "level": FULL,
     "explain": "Sends a message to an agent on a timer or cron schedule."},
    {"id": "command", "label": "Command Bar row", "field": "contributes.commands", "needs": [], "scaffold": None,
     "checks": ["validator"], "level": FULL,
     "explain": "A Cmd+K row that opens a chat seeded with a prompt."},
    {"id": "ui-page", "label": "Dashboard page", "field": "ui.pages", "needs": [], "scaffold": "--ui",
     "checks": ["validator", "ui-build"], "level": FULL,
     "explain": "A page with its own sidebar entry, built with React."},
    {"id": "panel-tab", "label": "Side-panel tab", "field": "contributes.panelTabs", "needs": [], "scaffold": "--ui",
     "checks": ["validator", "ui-build"], "level": FULL,
     "explain": "A tab in the chat side panel."},
    {"id": "session-control", "label": "Session control", "field": "contributes.sessionControls", "needs": [], "scaffold": "--ui",
     "checks": ["validator", "ui-build"], "level": FULL,
     "explain": "A small live control beside the chat composer (at most two)."},
    {"id": "file-menu", "label": "File-menu action", "field": "contributes.fileMenuItems", "needs": ["backend"], "scaffold": "--backend",
     "checks": ["validator", "backend-smoke"], "level": FULL,
     "explain": "A row in file and folder menus that posts the path to the app's backend."},
    {"id": "backend", "label": "Backend", "field": "backend", "needs": [], "scaffold": "--backend",
     "checks": ["validator", "compile", "backend-smoke"], "level": FULL,
     "explain": "An HTTP server Crew starts for the app, reached through the gateway."},
    {"id": "backend-hooks", "label": "In-gateway hooks", "field": "backend.hooks", "needs": [], "scaffold": None,
     "checks": ["validator", "compile"], "level": FULL,
     "explain": "Python functions that run inside the gateway on enable and disable."},
    {"id": "mcp", "label": "MCP server", "field": "mcpServers", "needs": [], "scaffold": None,
     "checks": ["validator", "compile", "mcp-smoke"], "level": FULL,
     "explain": "New tools agents can call."},
    {"id": "setup", "label": "Lifecycle scripts", "field": "setup", "needs": [], "scaffold": None,
     "checks": ["validator", "shell-syntax"], "level": FULL,
     "explain": "Shell commands run on install, update, enable or disable."},
    {"id": "config-schema", "label": "Settings form", "field": "setup.configSchema", "needs": [], "scaffold": None,
     "checks": ["validator"], "level": FULL,
     "explain": "A JSON Schema for the app's settings, such as an API key the user enters."},
    {"id": "dependencies", "label": "Required commands", "field": "dependencies", "needs": [], "scaffold": None,
     "checks": ["validator", "dependency-probe"], "level": FULL,
     "explain": "Command-line tools the app needs on the PATH."},
    {"id": "store-art", "label": "Store art", "field": "iconPath", "needs": [], "scaffold": None,
     "checks": ["validator"], "level": FULL,
     "explain": "Icon and hero images for the App Store listing."},
    {"id": "self-managed", "label": "Self-managed app", "field": "lifecycle", "needs": [], "scaffold": None,
     "checks": ["validator", "compile"], "level": UNCHECKED,
     "explain": "An outside program that registers itself with Crew.",
     "reason": "Your own program must start and register; Conjure cannot run it."},
    {"id": "client-install", "label": "Client install", "field": "platform.installMode", "needs": [], "scaffold": None,
     "checks": ["validator", "shell-syntax"], "level": UNCHECKED,
     "explain": "Install steps the user runs on their own machine.",
     "reason": "Crew only shows these steps; Conjure cannot run them on your machine."},
    {"id": "native-launcher", "label": "Native launcher", "field": "openCommand", "needs": [], "scaffold": None,
     "checks": ["validator"], "level": UNCHECKED,
     "explain": "A command that opens a desktop or Electron app.",
     "reason": "Conjure cannot build or open native programs."},
]

BY_ID = {i["id"]: i for i in INGREDIENTS}
UI_MODULES = {"ui-page", "panel-tab", "session-control"}


def ids(level=None):
    return [i["id"] for i in INGREDIENTS if level is None or i["level"] == level]


def with_needs(selected):
    """Return (all ingredient ids, {added_id: reason}) after adding what selected parts need."""
    out = list(dict.fromkeys(selected))
    added = {}
    changed = True
    while changed:
        changed = False
        for iid in list(out):
            for need in BY_ID.get(iid, {}).get("needs", []):
                if need not in out:
                    out.append(need)
                    added[need] = f"{BY_ID[iid]['label']} needs a {BY_ID[need]['label'].lower()}"
                    changed = True
    return out, added


def scaffold_flags(selected):
    flags = {BY_ID[i]["scaffold"] for i in selected if i in BY_ID and BY_ID[i]["scaffold"]}
    return sorted(flags)
