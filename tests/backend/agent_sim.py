"""A scripted stand-in for the Conjurer: reacts to stage messages by writing files."""

import asyncio
import json
from pathlib import Path

GOOD_PLAN = {
    "name": "night-watch",
    "displayName": "Night Watch",
    "description": "Posts a morning digest",
    "contributions": [{"ingredient": "agent", "label": "build", "summary": "digest agent", "reason": None, "docRef": None}],
    "permissions": [],
    "notBuilt": [],
}


class AgentSim:
    """``script`` maps a stage keyword to a callable(build_dir, message) run on each matching send."""

    def __init__(self, data_dir, script):
        self.data_dir = Path(data_dir)
        self.script = script
        self.seen = []

    def build_dir(self, slot):
        return self.data_dir / "builds" / slot[len("conjure-"):]

    def __call__(self, slot, message):
        self.seen.append(message)
        for key, fn in self.script.items():
            if key in message:
                fn(self.build_dir(slot), message)
                break
        return "done"


def write_plan(plan=None):
    def fn(bdir, _msg):
        (bdir / "plan.json").write_text(json.dumps(plan or GOOD_PLAN))
    return fn


def write_signal(name):
    def fn(bdir, _msg):
        (bdir / "signals").mkdir(exist_ok=True)
        (bdir / "signals" / name).write_text("ok")
    return fn


async def settle(client, build_id, until=("waiting_user", "failed", "cancelled", "passed", "installed"), timeout=5):
    deadline = asyncio.get_event_loop().time() + timeout
    while True:
        r = await client.get(f"/api/builds/{build_id}")
        view = await r.json()
        if view["build"]["status"] in until:
            return view
        if asyncio.get_event_loop().time() > deadline:
            raise AssertionError(f"build stuck at {view['build']['stage']}/{view['build']['status']}")
        await asyncio.sleep(0.02)
