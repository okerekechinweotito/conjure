import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from backend import auth  # noqa: E402
from backend.server import create_app  # noqa: E402

SECRET = "test-secret"


class Signed:
    """Wrap an aiohttp test client so every request carries a valid proxy signature."""

    def __init__(self, client):
        self.client = client

    async def request(self, method, path, json_body=None, sign=True):
        import json as _json

        body = _json.dumps(json_body).encode() if json_body is not None else b""
        headers = {"Content-Type": "application/json"} if json_body is not None else {}
        if sign:
            headers[auth.HEADER] = auth.sign(SECRET, method, path, body)
        return await self.client.request(method, path, data=body or None, headers=headers)

    async def get(self, path, **kw):
        return await self.request("GET", path, **kw)

    async def post(self, path, body=None, **kw):
        return await self.request("POST", path, json_body=body if body is not None else {}, **kw)


@pytest.fixture
def make_client(aiohttp_client, tmp_path):
    async def factory(root=ROOT, **services):
        app = create_app(root=root, data_dir=tmp_path / "data", secret=SECRET, **services)
        client = await aiohttp_client(app)
        return Signed(client), app

    return factory
