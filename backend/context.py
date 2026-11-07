"""The single place the aiohttp app key lives.

Crew launches ``backend/server.py`` as a script, so that file runs as ``__main__``
while ``routes.py`` imports ``backend.server``: two module copies, two keys. Keeping
the key here means every module shares one.
"""

from aiohttp import web

APP_KEY = web.AppKey("conjure", dict) if hasattr(web, "AppKey") else "conjure"


def ctx(request):
    return request.app[APP_KEY]
