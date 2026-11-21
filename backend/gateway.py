"""Talk to the Crew gateway as the Conjure app (design section 7).

``kirocrew-client`` is not published, so this wraps the REST routes directly:
  POST /api/apps/<app>/token   exchange the app secret (X-App-Secret) for a token
  POST /api/chat/slots         create a chat session bound to an agent
  POST /api/chat               send a message into a session
  GET  /api/chat/slots/<slot>  read a session (history)
  POST /api/chat/slots/<slot>/stop  stop the running turn
  POST /api/optimizer/optimize rewrite a prompt (Crew's own prompt optimizer)
Acting on sessions needs ``permissions.sessionApproval: true`` in app.json, which the
owner consents to in the trust dialog. Without it the chat routes answer 403.
The token goes in the ``?token=`` query; an Authorization header is ignored.
"""

import asyncio
import json
import os
from pathlib import Path

import aiohttp

APP_NAME = "conjure"
# Crew ends a proxied app request after 30 s (apps/routes_proxy.py), and its optimizer gives up
# after 30 s itself; stop first so the page gets a reason instead of a bare proxy timeout.
OPTIMIZE_TIMEOUT_S = 27


class GatewayError(RuntimeError):
    def __init__(self, message, status=None, code=""):
        super().__init__(message)
        self.status = status
        self.code = code


class Gateway:
    def __init__(self, origin=None, app_name=APP_NAME, app_root=None, session=None):
        self.origin = (origin or os.environ.get("KIROCREW_GATEWAY_ORIGIN", "")).rstrip("/")
        self.app_name = app_name
        self.app_root = Path(app_root) if app_root else Path(__file__).resolve().parents[1]
        self._session = session
        self._token = None

    async def _http(self):
        if self._session is None:
            self._session = aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=30))
        return self._session

    async def close(self):
        if self._session is not None:
            await self._session.close()

    def _secret(self):
        # Crew now keeps each app's secret where no sandbox can read it and hands it to the
        # backend only as KIROCREW_PROXY_SECRET; the same secret is the X-App-Secret for the
        # token exchange. Older Crew versions left it in <app>/.app_secret instead.
        env = os.environ.get("KIROCREW_PROXY_SECRET", "").strip()
        if env:
            return env
        f = self.app_root / ".app_secret"
        return f.read_text().strip() if f.exists() else ""

    async def token(self, refresh=False):
        if self._token and not refresh:
            return self._token
        if not self.origin:
            raise GatewayError("Crew gateway is not reachable: no KIROCREW_GATEWAY_ORIGIN", code="no_gateway")
        secret = self._secret()
        if not secret:
            raise GatewayError("Crew gave Conjure no app secret (no KIROCREW_PROXY_SECRET). "
                               "Turn Conjure off and on in Apps → Library, then try again.", code="no_secret")
        s = await self._http()
        async with s.post(f"{self.origin}/api/apps/{self.app_name}/token", headers={"X-App-Secret": secret}) as r:
            try:
                data = json.loads(await r.text() or "{}")
            except ValueError:
                data = {}
            if r.status != 200 or not data.get("token"):
                raise GatewayError(data.get("error") or "token exchange failed", r.status, "token")
            self._token = data["token"]
            return self._token

    async def _call(self, method, path, body=None, retry=True, query=None, timeout=None):
        s = await self._http()
        # The chat routes read an app token from the ?token= query (or a cookie), never from an
        # Authorization header: the spike's Bearer calls were refused as "no token".
        params = {**(query or {}), "token": await self.token()}
        try:
            async with s.request(method, f"{self.origin}{path}", json=body, params=params, timeout=timeout) as r:
                # Some routes (POST /api/chat) answer with an empty or streamed body, not JSON.
                text = await r.text()
                try:
                    data = json.loads(text) if text.strip() else {}
                except ValueError:
                    data = {"text": text[:2000]}
                if r.status in (401, 403) and retry:
                    await self.token(refresh=True)
                    return await self._call(method, path, body, retry=False, query=query, timeout=timeout)
                if r.status >= 400:
                    err = (data or {}).get("error") if isinstance(data, dict) else str(data)
                    code = (data or {}).get("code", "") if isinstance(data, dict) else ""
                    raise GatewayError(f"Crew refused {method} {path}: {err or f'HTTP {r.status}'}"
                                       + (f" ({code})" if code else ""), r.status, code or "refused")
                return data
        except asyncio.TimeoutError as exc:
            raise GatewayError(f"Crew did not answer {method} {path} in time", code="timeout") from exc
        except aiohttp.ClientError as exc:
            raise GatewayError(f"Crew gateway is not reachable: {exc}", code="no_gateway") from exc

    async def create_slot(self, name, agent, title):
        # ``app_agent_owner`` is refused for app callers (owner-only, slot_create.py). The agent is
        # named by the DECLARED name in its spec ("conjurer"): Crew resolves agents by declared
        # name, not by the ``conjure--conjurer.json`` file stem (config/loader_snapshots.py).
        body = {"name": name, "agent": agent, "title": title}
        return await self._call("POST", "/api/chat/slots", body)

    async def set_mode(self, slot, mode):
        """Set one session's approval mode (``POST /api/chat/mode``). Needs ``sessionApproval``.

        Crew refuses ``yolo`` from apps and any mode the owner's policy forbids.
        """
        return await self._call("POST", "/api/chat/mode", {"mode": mode, "slot": slot})

    async def list_models(self):
        """The model list for the configured agent backend (``GET /api/models``)."""
        return await self._call("GET", "/api/models")

    async def set_model(self, slot, model):
        """Switch one session's model (``POST /api/chat/slots/<slot>/model``). Conjure owns the slot."""
        return await self._call("POST", f"/api/chat/slots/{slot}/model", {"model": model})

    async def send(self, slot, message):
        # POST /api/chat stays open until the agent's turn ends (minutes), so it gets no total
        # timeout; the pipeline runs it in the background and waits on signal files instead.
        no_total = aiohttp.ClientTimeout(total=None, sock_connect=10)
        return await self._call("POST", "/api/chat", {"slot": slot, "message": message}, timeout=no_total)

    async def history(self, slot, limit=50):
        return await self._call("GET", f"/api/chat/slots/{slot}", None, query={"limit": str(int(limit))})

    async def optimize(self, prompt, context=""):
        """Crew's prompt optimizer, the one behind the chat input's sparkles button.

        Returns {"optimized": str, "changed": bool}. It runs no tools; it only rewrites text.
        """
        return await self._call("POST", "/api/optimizer/optimize", {"prompt": prompt, "context": context},
                                timeout=aiohttp.ClientTimeout(total=OPTIMIZE_TIMEOUT_S))

    async def stop(self, slot):
        return await self._call("POST", f"/api/chat/slots/{slot}/stop", {})
