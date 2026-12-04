"""Tetris Break backend: a Kiro Crew app backend (standard library only).

Crew starts this process with PORT, KIROCREW_APP_NAME and KIROCREW_PROXY_SECRET set,
and forwards /apps/tetris-break/api/<path> here as /api/<path>. Every request except
/health must carry a valid X-KiroCrew-Proxy signature from the gateway.
"""

import hashlib
import hmac
import json
import os
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get("PORT", "9100"))
APP_NAME = os.environ.get("KIROCREW_APP_NAME", "tetris-break")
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


def route(method, path):
    def wrap(fn):
        ROUTES[(method, path)] = fn
        return fn
    return wrap


DATA_DIR = os.environ.get("KIROCREW_APP_DATA_DIR") or os.path.join(
    os.path.expanduser("~"), ".kiro", "crew", "app-data", APP_NAME
)
SCORES_FILE = os.path.join(DATA_DIR, "scores.json")
MAX_SCORES = 10
MAX_NAME = 12
LOCK = threading.Lock()


def load_scores():
    try:
        with open(SCORES_FILE, "r", encoding="utf-8") as fh:
            data = json.load(fh)
    except (OSError, ValueError):
        return []
    if not isinstance(data, list):
        return []
    clean = []
    for item in data:
        if isinstance(item, dict) and isinstance(item.get("score"), int):
            clean.append({
                "name": str(item.get("name", "Player"))[:MAX_NAME],
                "score": item["score"],
                "lines": int(item.get("lines", 0)) if isinstance(item.get("lines"), int) else 0,
                "level": int(item.get("level", 1)) if isinstance(item.get("level"), int) else 1,
            })
    clean.sort(key=lambda s: s["score"], reverse=True)
    return clean[:MAX_SCORES]


def save_scores(scores):
    os.makedirs(DATA_DIR, exist_ok=True)
    tmp = SCORES_FILE + ".tmp"
    with open(tmp, "w", encoding="utf-8") as fh:
        json.dump(scores, fh)
    os.replace(tmp, SCORES_FILE)


GAME_FILE = os.path.join(DATA_DIR, "game.json")
BOARD_ROWS = 20
BOARD_COLS = 10
PIECE_TYPES = ("I", "O", "T", "S", "Z", "J", "L")
MAX_GAME_BYTES = 20_000
MAX_COUNT = 100_000_000


def _is_int(value, low=0, high=MAX_COUNT):
    return isinstance(value, int) and not isinstance(value, bool) and low <= value <= high


def clean_game(data):
    """Return a safe copy of a saved game, or None when its shape is wrong."""
    if not isinstance(data, dict):
        return None
    board = data.get("board")
    if not isinstance(board, list) or len(board) != BOARD_ROWS:
        return None
    clean_board = []
    for row in board:
        if not isinstance(row, list) or len(row) != BOARD_COLS:
            return None
        if not all(cell is None or cell in PIECE_TYPES for cell in row):
            return None
        clean_board.append(list(row))
    piece = data.get("piece")
    clean_piece = None
    if piece is not None:
        if not isinstance(piece, dict) or piece.get("type") not in PIECE_TYPES:
            return None
        matrix = piece.get("m")
        if not isinstance(matrix, list) or not 2 <= len(matrix) <= 4:
            return None
        for row in matrix:
            if not isinstance(row, list) or len(row) != len(matrix):
                return None
            if not all(v in (0, 1) and not isinstance(v, bool) for v in row):
                return None
        if not (_is_int(piece.get("x"), -10, 20) and _is_int(piece.get("y"), -10, 30)):
            return None
        clean_piece = {
            "type": piece["type"],
            "m": [list(row) for row in matrix],
            "x": piece["x"],
            "y": piece["y"],
        }
    bag = data.get("bag")
    if not isinstance(bag, list) or len(bag) > 7 or not all(b in PIECE_TYPES for b in bag):
        return None
    if data.get("next") not in PIECE_TYPES:
        return None
    if not all(_is_int(data.get(k)) for k in ("score", "lines")):
        return None
    if not _is_int(data.get("level"), 1):
        return None
    return {
        "board": clean_board,
        "piece": clean_piece,
        "next": data["next"],
        "bag": list(bag),
        "score": data["score"],
        "lines": data["lines"],
        "level": data["level"],
    }


def load_game():
    try:
        with open(GAME_FILE, "r", encoding="utf-8") as fh:
            return clean_game(json.load(fh))
    except (OSError, ValueError):
        return None


@route("GET", "/api/game")
def get_game(_body):
    with LOCK:
        return 200, {"game": load_game()}


@route("PUT", "/api/game")
def put_game(body):
    if len(body) > MAX_GAME_BYTES:
        return 400, {"error": "saved game is too large"}
    try:
        data = json.loads(body.decode("utf-8") or "{}")
    except ValueError:
        return 400, {"error": "invalid JSON"}
    game = clean_game(data.get("game") if isinstance(data, dict) else None)
    if game is None:
        return 400, {"error": "invalid saved game"}
    with LOCK:
        try:
            os.makedirs(DATA_DIR, exist_ok=True)
            tmp = GAME_FILE + ".tmp"
            with open(tmp, "w", encoding="utf-8") as fh:
                json.dump(game, fh)
            os.replace(tmp, GAME_FILE)
        except OSError:
            return 500, {"error": "could not save the game"}
    return 200, {"saved": True}


@route("DELETE", "/api/game")
def delete_game(_body):
    with LOCK:
        try:
            os.remove(GAME_FILE)
        except FileNotFoundError:
            pass
        except OSError:
            return 500, {"error": "could not clear the saved game"}
    return 200, {"game": None}


@route("GET", "/api/status")
def status(_body):
    return 200, {"app": APP_NAME, "ok": True}


@route("GET", "/api/scores")
def get_scores(_body):
    with LOCK:
        return 200, {"scores": load_scores()}


def _whole(value):
    """Return value as a whole number in range, accepting numbers sent as text, else None."""
    if isinstance(value, bool):
        return None
    if isinstance(value, float) and value.is_integer():
        value = int(value)
    elif isinstance(value, str) and value.strip().isdigit():
        value = int(value.strip())
    if isinstance(value, int) and 0 <= value <= MAX_COUNT:
        return value
    return None


@route("POST", "/api/scores")
def post_score(body):
    if not body:
        return 400, {"error": "the score arrived empty"}
    try:
        data = json.loads(body.decode("utf-8"))
    except (UnicodeDecodeError, ValueError):
        return 400, {"error": "the score was not valid JSON"}
    if not isinstance(data, dict):
        return 400, {"error": "the score must be a JSON object"}
    score = _whole(data.get("score"))
    lines = _whole(data.get("lines", 0))
    level = _whole(data.get("level", 1))
    for label, value in (("score", score), ("lines", lines), ("level", level)):
        if value is None:
            return 400, {"error": f"{label} must be a whole number from 0 to {MAX_COUNT}"}
    name = str(data.get("name") or "Player").strip()[:MAX_NAME] or "Player"
    with LOCK:
        scores = load_scores()
        scores.append({"name": name, "score": score, "lines": lines, "level": level})
        scores.sort(key=lambda s: s["score"], reverse=True)
        scores = scores[:MAX_SCORES]
        try:
            save_scores(scores)
        except OSError as exc:
            return 500, {"error": f"could not write the scores file ({exc.strerror or 'disk error'})"}
    return 200, {"scores": scores}


MAX_BODY = 1_000_000


class Handler(BaseHTTPRequestHandler):
    def _read_body(self):
        """Read the request body, sized by Content-Length or sent in chunks.

        The gateway may forward a POST or PUT body with Transfer-Encoding: chunked and no
        Content-Length. Reading only Content-Length then sees an empty body, the signature
        check fails and every save is refused, so chunked bodies are read here too.
        """
        if "chunked" in (self.headers.get("Transfer-Encoding") or "").lower():
            parts, total = [], 0
            while True:
                line = self.rfile.readline(65537)
                size = int(line.split(b";", 1)[0].strip() or b"0", 16)
                if size == 0:
                    while self.rfile.readline(65537) not in (b"\r\n", b"\n", b""):
                        pass
                    break
                total += size
                if total > MAX_BODY:
                    raise ValueError("body too large")
                parts.append(self.rfile.read(size))
                self.rfile.readline(65537)
            return b"".join(parts)
        length = int(self.headers.get("Content-Length") or 0)
        if length < 0 or length > MAX_BODY:
            raise ValueError("bad body length")
        return self.rfile.read(length) if length else b""

    def _handle(self):
        try:
            body = self._read_body()
        except ValueError:
            self.close_connection = True
            return self._json(400, {"error": "the request body could not be read"})
        path = self.path.split("?", 1)[0]
        if self.command == "GET" and path == "/health":
            return self._json(200, {"status": "ok", "app": APP_NAME})
        if not verify_proxy(self.command, self.path, body, self.headers.get("X-KiroCrew-Proxy", "")):
            return self._json(401, {"error": "unsigned request"})
        fn = ROUTES.get((self.command, path))
        if fn is None:
            return self._json(404, {"error": "not found"})
        code, data = fn(body)
        return self._json(code, data)

    do_GET = do_POST = do_PUT = do_PATCH = do_DELETE = _handle

    def _json(self, code, data):
        raw = json.dumps(data).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def log_message(self, *args):
        pass


class Server(ThreadingHTTPServer):
    # Let a second copy fail its bind on Windows instead of sharing the port.
    allow_reuse_address = not sys.platform.startswith("win")


if __name__ == "__main__":
    print(f"{APP_NAME} backend on 127.0.0.1:{PORT}")
    Server(("127.0.0.1", PORT), Handler).serve_forever()
