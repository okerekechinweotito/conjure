"""Test doubles for the gateway and the Crew CLI."""

from pathlib import Path

from backend.crew_cli import CrewCli
from backend.gateway import GatewayError


class FakeGateway:
    """Records calls; ``on_send(slot, message)`` lets a test act as the Conjurer.

    ``turn_s`` keeps each send open that long after on_send runs, like Crew's POST /api/chat,
    which answers only when the agent's turn ends. ``send_error`` makes every send fail.
    """

    def __init__(self, on_send=None, fail=False, turn_s=0.0, send_error=None):
        self.slots = {}
        self.sent = []
        self.on_send = on_send
        self.fail = fail
        self.turn_s = turn_s
        self.send_error = send_error

    async def optimize(self, prompt, context=""):
        self.optimized = getattr(self, "optimized", []) + [prompt]
        if self.fail:
            raise GatewayError("Crew gateway is not reachable", code="no_gateway")
        return {"optimized": f"Better: {prompt}", "changed": True}

    async def create_slot(self, name, agent, title):
        if self.fail:
            raise GatewayError("Crew gateway is not reachable", code="no_gateway")
        self.slots[name] = {"agent": agent, "title": title, "messages": []}
        return {"slot": name}

    async def send(self, slot, message):
        self.sent.append((slot, message))
        self.slots.setdefault(slot, {"messages": []})["messages"].append({"role": "user", "content": message})
        if self.send_error:
            raise self.send_error
        if self.on_send:
            reply = self.on_send(slot, message)
            if reply:
                self.slots[slot]["messages"].append({"role": "assistant", "content": reply})
        if self.turn_s:
            import asyncio

            await asyncio.sleep(self.turn_s)
        return {"ok": True}

    async def history(self, slot, limit=50):
        return {"messages": self.slots.get(slot, {}).get("messages", [])[-limit:]}

    modes = None
    mode_error = None

    async def list_models(self):
        return [{"id": "auto", "name": "Auto"}, {"id": "claude-opus", "name": "Claude Opus"}]

    async def set_model(self, slot, model):
        self.models_set = (getattr(self, "models_set", None) or []) + [(slot, model)]
        return {"ok": True}

    async def set_mode(self, slot, mode):
        if self.mode_error:
            raise self.mode_error
        self.modes = (self.modes or []) + [(slot, mode)]
        return {"ok": True}

    async def stop(self, slot):
        self.sent.append((slot, "/stop"))
        return {"ok": True}

    async def close(self):
        pass


class FakeCli(CrewCli):
    """A CrewCli whose subprocess is a scripted table: verb -> (code, stdout, stderr) or callable."""

    def __init__(self, apps_dir, script=None):
        self.calls = []
        self.script = script or {}
        super().__init__(apps_dir, binary="kirocrew", runner=self._fake,
                         crew_apps_dir=Path(apps_dir).parent / "crew-apps")  # never the real Crew home

    def _fake(self, argv, timeout):
        verb = argv[2]
        self.calls.append(argv[1:])
        out = self.script.get(verb, (0, "", ""))
        return out(argv) if callable(out) else out
