"""The icon format (validator/svgicon.py) and the renderer (backend/art.py), requirement 8.7."""

import json
import struct
import zlib

from backend import art
from validator import svgicon

GOOD = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">'
        '<rect width="24" height="24" rx="5.5" fill="#B5462F"/>'
        '<g fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'
        '<path d="M5 19 15 9"/><path d="M15 9l2.5-4.5L19 6l-4.5 2.5"/><circle cx="17" cy="17" r="2.5"/></g></svg>')
OTHER = GOOD.replace('<circle cx="17" cy="17" r="2.5"/>', '<rect x="14" y="14" width="5" height="5" rx="1"/>')


def make_app(base, name, icon=GOOD, manifest=None):
    root = base / name
    (root / "assets").mkdir(parents=True)
    if icon is not None:
        (root / "assets" / "icon.svg").write_text(icon)
    m = {"name": name, "displayName": name.title(), "description": "Sweeps old branches", "iconPath": "assets/icon.png"}
    m.update(manifest or {})
    (root / "app.json").write_text(json.dumps(m))
    return root


def pixel(png, x, y):
    """RGBA at (x, y) of a PNG this module wrote (one IDAT, filter 0 rows)."""
    idat = png[png.index(b"IDAT") + 4:png.index(b"IEND") - 8]
    raw = zlib.decompress(idat)
    stride = 512 * 4 + 1
    o = y * stride + 1 + x * 4
    return tuple(raw[o:o + 4])


def test_good_icon_has_no_problems():
    assert svgicon.problems(GOOD) == []


def test_format_problems():
    cases = {
        "text": GOOD.replace("<circle", '<text x="4" y="10">AB</text><circle'),
        "transform": GOOD.replace("<g ", '<g transform="rotate(10)" '),
        "image": GOOD.replace("<circle", '<image href="x.png"/><circle'),
        "no tile": GOOD.replace('<rect width="24" height="24" rx="5.5" fill="#B5462F"/>', ""),
        "too few": GOOD.replace('<path d="M5 19 15 9"/><path d="M15 9l2.5-4.5L19 6l-4.5 2.5"/>', ""),
        "grey": GOOD.replace("#B5462F", "#555555"),
        "low contrast": GOOD.replace("#FFFFFF", "#C0503A"),
        "viewBox": GOOD.replace('viewBox="0 0 24 24"', 'viewBox="0 0 48 48"'),
        "bad path": GOOD.replace('d="M5 19 15 9"', 'd="M5 19 X 9"'),
        "entities": '<!DOCTYPE svg [<!ENTITY a "b">]>' + GOOD,
        "not xml": "<svg",
        "huge": GOOD.replace("</g>", '<path d="M1 1"/>' * 6000 + "</g>"),
    }
    for label, text in cases.items():
        assert svgicon.problems(text), label


def test_render_writes_png_with_tile_and_transparent_corners(tmp_path):
    root = make_app(tmp_path, "cobweb")
    assert art.render(root, tmp_path) == []
    png = (root / "assets" / "icon.png").read_bytes()
    assert png[:8] == b"\x89PNG\r\n\x1a\n"
    assert struct.unpack(">II", png[16:24]) == (512, 512) and png[25] == 6
    assert pixel(png, 0, 0)[3] == 0  # rounded corner stays clear
    assert pixel(png, 256, 40)[:3] == (0xB5, 0x46, 0x2F)  # tile colour
    assert pixel(png, 320, 320)[:3] == (255, 255, 255)  # on the white stroke from (5,19) to (15,9)


def test_render_is_stable(tmp_path):
    root = make_app(tmp_path, "cobweb")
    art.render(root, tmp_path)
    first = (root / "assets" / "icon.png").stat().st_mtime_ns
    art.render(root, tmp_path)
    assert (root / "assets" / "icon.png").stat().st_mtime_ns == first  # unchanged bytes are not rewritten


def test_missing_source_is_a_finding(tmp_path):
    root = make_app(tmp_path, "cobweb", icon=None)
    assert [f["rule"] for f in art.render(root, tmp_path)] == ["STORE-005"]


def test_broken_source_renders_nothing(tmp_path):
    root = make_app(tmp_path, "cobweb", icon=GOOD.replace("#B5462F", "#555555"))
    assert art.render(root, tmp_path) == []  # STORE-004 reports it
    assert not (root / "assets" / "icon.png").exists()


def test_same_picture_as_another_app_fails(tmp_path):
    make_app(tmp_path, "first")
    second = make_app(tmp_path, "second", icon=GOOD.replace("#B5462F", "#2F6FB5"))  # only the colour differs
    found = art.render(second, tmp_path)
    assert any("first" in f["message"] for f in found)
    third = make_app(tmp_path, "third", icon=OTHER)
    assert art.render(third, tmp_path) == []


def test_wrong_icon_path_is_a_finding(tmp_path):
    root = make_app(tmp_path, "cobweb", manifest={"iconPath": "assets/icon.svg"})
    assert [f["path"] for f in art.render(root, tmp_path)] == ["app.json"]


def test_heroes_follow_the_icon_but_keep_a_hand_drawn_one(tmp_path):
    root = make_app(tmp_path, "cobweb", manifest={"displayName": 'Cob <"web">'})
    mine = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675"><rect width="1200" height="675"/></svg>'
    (root / "assets" / "hero-dark.svg").write_text(mine)
    art.render(root, tmp_path)
    light = (root / "assets" / "hero-light.svg").read_text()
    assert art.HERO_MARK in light and "#B5462F" in light and "$icon" not in light
    assert "Cob &lt;&quot;web&quot;&gt;" in light  # the name is escaped, not markup
    assert (root / "assets" / "hero-dark.svg").read_text() == mine


def test_old_initials_hero_is_replaced(tmp_path):
    root = make_app(tmp_path, "cobweb")
    old = '<svg><rect x="80" y="230" width="200" height="200" rx="44" fill="#1F2937"/><text>CW</text></svg>'
    (root / "assets" / "hero-light.svg").write_text(old)
    art.render(root, tmp_path)
    assert "<text>CW</text>" not in (root / "assets" / "hero-light.svg").read_text()


def test_never_writes_through_a_symlink(tmp_path):
    root = make_app(tmp_path / "apps", "cobweb")
    outside = tmp_path / "outside.png"
    outside.write_bytes(b"keep")
    (root / "assets" / "icon.png").symlink_to(outside)
    found = art.render(root, tmp_path / "apps")
    assert outside.read_bytes() == b"keep" and any(f["path"] == "assets/icon.png" for f in found)
