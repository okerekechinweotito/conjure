import json
import sys
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))

import sync_docs  # noqa: E402


@pytest.fixture
def server():
    pages = {"/a.md": b"# A\n", "/b.md": b"# B\n", "/empty.md": b"   "}

    class H(BaseHTTPRequestHandler):
        def do_GET(self):
            body = pages.get(self.path)
            if body is None:
                self.send_response(500)
                self.end_headers()
                return
            self.send_response(200)
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, *a):
            pass

    httpd = HTTPServer(("127.0.0.1", 0), H)
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    base = f"http://127.0.0.1:{httpd.server_address[1]}"
    yield base, pages
    httpd.shutdown()


def test_first_sync_writes_pages_and_sources(server, tmp_path):
    base, _ = server
    res = sync_docs.sync([("a.md", base + "/a.md"), ("x/b.md", base + "/b.md")], tmp_path)
    assert sorted(res["changed"]) == ["docs/crew/a.md", "docs/crew/x/b.md"]
    assert (tmp_path / "x" / "b.md").read_bytes() == b"# B\n"
    sources = json.loads((tmp_path / "SOURCES.json").read_text())["pages"]
    assert {s["path"] for s in sources} == {"docs/crew/a.md", "docs/crew/x/b.md"}
    assert all(len(s["sha256"]) == 64 and s["fetchedAt"].endswith("Z") for s in sources)


def test_unchanged_then_changed(server, tmp_path):
    base, pages = server
    plist = [("a.md", base + "/a.md")]
    sync_docs.sync(plist, tmp_path)
    assert sync_docs.sync(plist, tmp_path)["unchanged"] == ["docs/crew/a.md"]
    pages["/a.md"] = b"# A v2\n"
    assert sync_docs.sync(plist, tmp_path)["changed"] == ["docs/crew/a.md"]
    assert (tmp_path / "a.md").read_bytes() == b"# A v2\n"


def test_failed_page_keeps_old_copy(server, tmp_path):
    base, pages = server
    sync_docs.sync([("a.md", base + "/a.md")], tmp_path)
    old = json.loads((tmp_path / "SOURCES.json").read_text())
    del pages["/a.md"]
    res = sync_docs.sync([("a.md", base + "/a.md")], tmp_path)
    assert res["failed"][0]["path"] == "docs/crew/a.md"
    assert (tmp_path / "a.md").read_bytes() == b"# A\n"
    assert json.loads((tmp_path / "SOURCES.json").read_text()) == old


def test_empty_body_rejected(server, tmp_path):
    base, _ = server
    res = sync_docs.sync([("e.md", base + "/empty.md")], tmp_path)
    assert res["failed"] and not (tmp_path / "e.md").exists()


def test_repo_page_list_has_nine_entries():
    assert len(sync_docs.PAGES) == 9
