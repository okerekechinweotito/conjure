"""Sticky Board backend: a Kiro Crew app backend (standard library only).

Crew starts this process with PORT, KIROCREW_APP_NAME and KIROCREW_PROXY_SECRET set,
and forwards /apps/locket/api/<path> here as /api/<path>. Every request except
/health must carry a valid X-KiroCrew-Proxy signature from the gateway.

Notes are saved as plain JSON in notes.json in the app data folder. The old
encrypted vault.json from Locket 0.1.x is never read, changed or removed.
"""

import hashlib
import hmac
import json
import os
import re
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get("PORT", "9100"))
APP_NAME = os.environ.get("KIROCREW_APP_NAME", "locket")
SECRET = os.environ.get("KIROCREW_PROXY_SECRET", "")
MAX_SKEW_S = 60


def verify_proxy(method, target, body, header, secret=SECRET, now=None):
    """Check X-KiroCrew-Proxy: <ts>:<hmac-sha256(secret, ts:METHOD:target:sha256(body))>."""
    if not secret or not header or ":" not in header:
        return False
    ts, sig = header.split(":", 1)
    try:
        if abs((now or time.time()) - int(ts)) > MAX_SKEW_S:
            return False
    except ValueError:
        return False
    msg = f"{ts}:{method}:{target}:{hashlib.sha256(body or b'').hexdigest()}"
    expected = hmac.new(secret.encode(), msg.encode(), hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected.encode(), sig.encode())


ROUTES = {}
ID_SUFFIX = "/<id>"


def route(method, path):
    """Register a handler. A path ending in /<id> also passes the id to the handler."""
    def wrap(fn):
        ROUTES[(method, path)] = fn
        return fn
    return wrap


def find_route(method, path):
    fn = ROUTES.get((method, path))
    if fn is not None:
        return fn, None
    for (m, p), pfn in ROUTES.items():
        if m != method or not p.endswith(ID_SUFFIX):
            continue
        base = p[: -len("<id>")]
        if path.startswith(base) and len(path) > len(base):
            return pfn, path[len(base):]
    return None, None


DATA_DIR = os.environ.get("KIROCREW_APP_DATA_DIR") or os.path.join(
    os.path.expanduser("~"), ".kiro", "crew", "app-data", APP_NAME
)
NOTES_FILE = os.path.join(DATA_DIR, "notes.json")
LOCK = threading.Lock()

FORMAT_VERSION = 1
MAX_BODY_BYTES = 1024 * 1024
MAX_NOTES = 2000
MAX_TITLE = 200
MAX_TEXT = 20000
COLORS = {"yellow", "blue", "green", "pink", "orange", "purple", "lavender", "white", "grey"}
ID_RE = re.compile(r"^[A-Za-z0-9_-]{1,64}$")


class BadRequest(Exception):
    pass


# ---------- validation ----------

def num_field(value, name, low, high):
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise BadRequest(f"{name} must be a number")
    if value != value or value < low or value > high:
        raise BadRequest(f"{name} is out of range")
    return round(float(value), 1)


def int_field(value, name, low, high):
    if isinstance(value, bool) or not isinstance(value, int) or value < low or value > high:
        raise BadRequest(f"{name} must be a whole number in range")
    return value


def text_field(value, name, limit):
    if not isinstance(value, str):
        raise BadRequest(f"{name} must be text")
    if len(value) > limit:
        raise BadRequest(f"{name} is longer than {limit} characters")
    return value


def clean_note(note, note_id):
    if not isinstance(note, dict):
        raise BadRequest("note must be an object")
    if note.get("id") != note_id:
        raise BadRequest("note id does not match the path")
    color = note.get("color")
    if color not in COLORS:
        raise BadRequest("color is invalid")
    return {
        "id": note_id,
        "title": text_field(note.get("title", ""), "title", MAX_TITLE),
        "body": text_field(note.get("body", ""), "body", MAX_TEXT),
        "color": color,
        "x": num_field(note.get("x"), "x", 0, 20000),
        "y": num_field(note.get("y"), "y", 0, 20000),
        "w": num_field(note.get("w"), "w", 180, 1600),
        "h": num_field(note.get("h"), "h", 140, 1600),
        "created": int_field(note.get("created"), "created", 0, 10**14),
        "updated": int_field(note.get("updated"), "updated", 0, 10**14),
    }


# ---------- storage ----------

def load_board():
    try:
        with open(NOTES_FILE, "r", encoding="utf-8") as fh:
            data = json.load(fh)
    except FileNotFoundError:
        return {"format": FORMAT_VERSION, "notes": {}}
    except (OSError, ValueError):
        # A damaged file is kept on disk untouched; the page sees a read error.
        raise RuntimeError("the notes file could not be read")
    if not isinstance(data, dict) or not isinstance(data.get("notes"), dict):
        raise RuntimeError("the notes file has an unknown format")
    return data


def save_board(board):
    os.makedirs(DATA_DIR, exist_ok=True)
    tmp = f"{NOTES_FILE}.{os.getpid()}.{threading.get_ident()}.tmp"
    raw = json.dumps(board, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    flags = os.O_WRONLY | os.O_CREAT | os.O_TRUNC | getattr(os, "O_BINARY", 0)
    fd = os.open(tmp, flags, 0o600)
    try:
        with os.fdopen(fd, "wb") as fh:
            fh.write(raw)
            fh.flush()
            os.fsync(fh.fileno())
        os.replace(tmp, NOTES_FILE)
    except BaseException:
        try:
            os.remove(tmp)
        except OSError:
            pass
        raise


# ---------- routes ----------

def parse(body):
    if not body:
        raise BadRequest("request body is empty")
    try:
        return json.loads(body.decode("utf-8"))
    except (ValueError, UnicodeDecodeError):
        raise BadRequest("request body is not JSON")


def check_id(note_id):
    if not ID_RE.match(note_id):
        raise BadRequest("note id is invalid")


@route("GET", "/api/notes")
def list_notes(_body):
    with LOCK:
        board = load_board()
    notes = [n for n in board["notes"].values() if isinstance(n, dict)]
    notes.sort(key=lambda n: n.get("created", 0))
    return 200, {"notes": notes}


@route("PUT", "/api/notes/<id>")
def put_note(body, note_id):
    check_id(note_id)
    note = clean_note(parse(body), note_id)
    with LOCK:
        board = load_board()
        if note_id not in board["notes"] and len(board["notes"]) >= MAX_NOTES:
            return 409, {"error": "the board is full (2000 notes)"}
        board["notes"][note_id] = note
        save_board(board)
    return 200, {"note": note}


@route("DELETE", "/api/notes/<id>")
def delete_note(_body, note_id):
    check_id(note_id)
    with LOCK:
        board = load_board()
        existed = board["notes"].pop(note_id, None) is not None
        if existed:
            save_board(board)
    return 200, {"deleted": existed}


class Handler(BaseHTTPRequestHandler):
    def _handle(self):
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            return self._json(400, {"error": "bad Content-Length"})
        if length < 0 or length > MAX_BODY_BYTES:
            return self._json(413, {"error": "request is too large"})
        body = self.rfile.read(length) if length else b""
        path = self.path.split("?", 1)[0]
        if self.command == "GET" and path == "/health":
            return self._json(200, {"status": "ok", "app": APP_NAME})
        if not verify_proxy(self.command, self.path, body, self.headers.get("X-KiroCrew-Proxy", "")):
            return self._json(401, {"error": "unsigned request"})
        try:
            fn, item_id = find_route(self.command, path)
            if fn is None:
                return self._json(404, {"error": "not found"})
            code, data = fn(body) if item_id is None else fn(body, item_id)
            return self._json(code, data)
        except BadRequest as exc:
            return self._json(400, {"error": str(exc)})
        except RuntimeError as exc:
            return self._json(500, {"error": str(exc)})
        except OSError:
            return self._json(500, {"error": "the notes file could not be saved"})

    do_GET = do_POST = do_PUT = do_PATCH = do_DELETE = _handle

    def _json(self, code, data):
        raw = json.dumps(data).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def log_message(self, *args):
        # Never log requests: note text stays out of logs.
        pass


class Server(ThreadingHTTPServer):
    # Let a second copy fail its bind on Windows instead of sharing the port.
    allow_reuse_address = not sys.platform.startswith("win")
    daemon_threads = True


if __name__ == "__main__":
    print(f"{APP_NAME} backend on 127.0.0.1:{PORT}")
    Server(("127.0.0.1", PORT), Handler).serve_forever()
