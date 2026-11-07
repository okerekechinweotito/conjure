"""Test doubles for the gateway and the Crew CLI."""

from backend.crew_cli import CrewCli
from backend.gateway import GatewayError


class FakeGateway:
    """Records calls; ``on_send(slot, message)`` lets a test act as the Conjurer."""

    def __init__(self, on_send=None, fail=False):
        self.slots = {}
        self.sent = []
        self.on_send = on_send
        self.fail = fail

    async def create_slot(self, name, agent, title):
        if self.fail:
            raise GatewayError("Crew gateway is not reachable", code="no_gateway")
        self.slots[name] = {"agent": agent, "title": title, "messages": []}
        return {"slot": name}

    async def send(self, slot, message):
        self.sent.append((slot, message))
        self.slots.setdefault(slot, {"messages": []})["messages"].append({"role": "user", "content": message})
        if self.on_send:
            reply = self.on_send(slot, message)
            if reply:
                self.slots[slot]["messages"].append({"role": "assistant", "content": reply})
        return {"ok": True}

    async def history(self, slot, limit=50):
        return {"messages": self.slots.get(slot, {}).get("messages", [])[-limit:]}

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
        super().__init__(apps_dir, binary="kirocrew", runner=self._fake)

    def _fake(self, argv, timeout):
        verb = argv[2]
        self.calls.append(argv[1:])
        out = self.script.get(verb, (0, "", ""))
        return out(argv) if callable(out) else out
