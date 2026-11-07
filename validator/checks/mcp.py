"""MCP-001: mcpServers entries."""

from ..pact import check

ALLOWED = {"command", "args", "url", "env"}


@check("MCP-001")
def servers(ctx):
    servers = ctx.get("mcpServers")
    if servers is None:
        return
    if not isinstance(servers, dict):
        yield "MCP-001", "app.json", "mcpServers must be an object of name -> server"
        return
    for name, entry in sorted(servers.items()):
        if not isinstance(entry, dict):
            yield "MCP-001", "app.json", f"mcpServers.{name} must be an object"
            continue
        extra = sorted(set(entry) - ALLOWED)
        if extra:
            yield "MCP-001", "app.json", f"mcpServers.{name} has unsupported keys: {', '.join(extra)}"
        if not entry.get("command") and not entry.get("url"):
            yield "MCP-001", "app.json", f"mcpServers.{name} needs a command or a url"
        if "args" in entry and not (isinstance(entry["args"], list) and all(isinstance(a, str) for a in entry["args"])):
            yield "MCP-001", "app.json", f"mcpServers.{name}.args must be a list of strings"
