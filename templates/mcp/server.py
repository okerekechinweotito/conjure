"""$display_name MCP server: newline-delimited JSON-RPC 2.0 over stdio (standard library only).

Declared in app.json as {"mcpServers": {"$name": {"command": "python3", "args": ["mcp/server.py"]}}}.
Add a tool by decorating a function with @tool(name, description, input_schema).
"""

import json
import sys

PROTOCOL_VERSION = "2024-11-05"
TOOLS = {}


def tool(name, description, input_schema):
    def wrap(fn):
        TOOLS[name] = {"fn": fn, "description": description, "inputSchema": input_schema}
        return fn
    return wrap


@tool("ping", "Check that the $display_name tools are reachable.", {"type": "object", "properties": {}})
def ping(_args):
    return "pong"


def handle(msg):
    method = msg.get("method")
    if method == "initialize":
        return {
            "protocolVersion": PROTOCOL_VERSION,
            "capabilities": {"tools": {}},
            "serverInfo": {"name": "$name", "version": "1.0.0"},
        }
    if method == "tools/list":
        return {"tools": [{"name": n, "description": t["description"], "inputSchema": t["inputSchema"]} for n, t in TOOLS.items()]}
    if method == "tools/call":
        params = msg.get("params") or {}
        entry = TOOLS.get(params.get("name"))
        if entry is None:
            raise KeyError(f"unknown tool {params.get('name')}")
        text = entry["fn"](params.get("arguments") or {})
        return {"content": [{"type": "text", "text": str(text)}]}
    if method == "ping":
        return {}
    raise KeyError(f"unknown method {method}")


def main():
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            msg = json.loads(line)
        except ValueError:
            continue
        if "id" not in msg:
            continue  # notifications such as notifications/initialized need no reply
        try:
            reply = {"jsonrpc": "2.0", "id": msg["id"], "result": handle(msg)}
        except Exception as exc:  # report every tool failure to the client
            reply = {"jsonrpc": "2.0", "id": msg["id"], "error": {"code": -32601, "message": str(exc)}}
        sys.stdout.write(json.dumps(reply) + "\n")
        sys.stdout.flush()


if __name__ == "__main__":
    main()
