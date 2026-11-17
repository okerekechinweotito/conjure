"""Render a generated app's icon source into its store art (requirement 8.7, house rule "App icon").

The Conjurer draws ``assets/icon.svg`` (a 24-unit coloured tile with a picture on it). On every
check this module, standard library only and no subprocesses:

1. reads and checks the source with ``validator/svgicon.py``;
2. renders it to ``assets/icon.png`` (512x512 RGBA, transparent outside the tile);
3. redraws ``assets/hero-light.svg`` and ``assets/hero-dark.svg`` with the same picture while
   they are still Conjure's template (a hero the Conjurer drew itself is left alone);
4. reports a STORE-005 finding when the source is missing or when another app Conjure built
   already has the same picture.

Like ``ui/dist`` from ``npm run build``, these files are build output derived from what the
Conjurer wrote; this module never invents the picture.
"""

import math
import re
import struct
import sys
import zlib
from pathlib import Path
from xml.sax.saxutils import escape, quoteattr

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from validator import svgicon  # noqa: E402

SIZE = 512
SS = 3  # supersamples per pixel side
N = SIZE * SS
SCALE = N / 24
ICON_PNG = "assets/icon.png"
HEROES = {"assets/hero-light.svg": "hero-light.svg", "assets/hero-dark.svg": "hero-dark.svg"}
HERO_MARK = "conjure:hero-template"
# Conjure's older hero template: an initials box at this exact spot.
OLD_HERO_BOX = '<rect x="80" y="230" width="200" height="200" rx="44"'
JOIN_SIDES = 20
QUOTE = {'"': "&quot;"}


def finding(path, message):
    return {"rule": "STORE-005", "severity": "error", "path": path, "message": message}


# -- rasterizing --------------------------------------------------------------
def _fill(mask, polys, evenodd=False):
    """Set to 1 every sample inside ``polys`` (sample-space points), by the given fill rule."""
    edges = []
    ymin, ymax = N, -1
    for pts in polys:
        n = len(pts)
        if n < 3:
            continue
        for k in range(n):
            x0, y0 = pts[k]
            x1, y1 = pts[(k + 1) % n]
            if y0 == y1:
                continue
            edges.append((x0, y0, x1, y1, 1 if y1 > y0 else -1))
            ymin = min(ymin, y0, y1)
            ymax = max(ymax, y0, y1)
    if not edges:
        return
    j0 = max(0, int(math.floor(ymin)))
    j1 = min(N - 1, int(math.ceil(ymax)))
    for j in range(j0, j1 + 1):
        y = j + 0.5
        hits = []
        for x0, y0, x1, y1, d in edges:
            if (y0 <= y < y1) or (y1 <= y < y0):
                hits.append((x0 + (y - y0) * (x1 - x0) / (y1 - y0), d))
        if len(hits) < 2:
            continue
        hits.sort()
        row = j * N
        wind = 0
        for idx in range(len(hits) - 1):
            x, d = hits[idx]
            wind = wind + 1 if evenodd else wind + d
            inside = (wind % 2 == 1) if evenodd else wind != 0
            if not inside:
                continue
            a = max(0, int(math.ceil(x - 0.5)))
            b = min(N, int(math.ceil(hits[idx + 1][0] - 0.5)))
            if b > a:
                mask[row + a:row + b] = b"\x01" * (b - a)


def _circle(cx, cy, r, sides=JOIN_SIDES):
    return [(cx + r * math.cos(2 * math.pi * i / sides), cy + r * math.sin(2 * math.pi * i / sides))
            for i in range(sides)]


def _stroke(mask, pts, closed, half):
    """Round-cap, round-join stroke as a union of segment quads and vertex discs."""
    if closed and pts[0] != pts[-1]:
        pts = pts + [pts[0]]
    # drop repeated points
    clean = [pts[0]]
    for p in pts[1:]:
        if abs(p[0] - clean[-1][0]) > 1e-6 or abs(p[1] - clean[-1][1]) > 1e-6:
            clean.append(p)
    if len(clean) == 1:
        _fill(mask, [_circle(clean[0][0], clean[0][1], half)])
        return
    for (x0, y0), (x1, y1) in zip(clean, clean[1:]):
        dx, dy = x1 - x0, y1 - y0
        length = math.hypot(dx, dy)
        nx, ny = -dy / length * half, dx / length * half
        _fill(mask, [[(x0 + nx, y0 + ny), (x1 + nx, y1 + ny), (x1 - nx, y1 - ny), (x0 - nx, y0 - ny)]])
    for x, y in clean:
        _fill(mask, [_circle(x, y, half)])


def _coverage(mask):
    """Per-pixel coverage 0-255 from the supersampled mask (as one bytes object, SIZE*SIZE)."""
    table = bytes(min(255, round(c * 255 / (SS * SS))) for c in range(256))
    out = bytearray()
    for y in range(SIZE):
        total = 0
        for sy in range(SS):
            row = mask[(y * SS + sy) * N:(y * SS + sy + 1) * N]
            for sx in range(SS):
                # every byte is 0 or 1 and the sum stays below 256, so big-int adds never carry
                total += int.from_bytes(bytes(row[sx::SS]), "big")
        out += total.to_bytes(SIZE, "big").translate(table)
    return bytes(out)


def _layers(shapes):
    """(rgb, alpha, coverage) paint layers in drawing order; same-paint neighbours share a layer."""
    layers = []
    current = None
    for s in shapes:
        paints = []
        if s["fill"] is not None and s["fill_alpha"] > 0:
            paints.append(("fill", s["fill"], s["fill_alpha"]))
        if s["stroke"] is not None and s["stroke_alpha"] > 0:
            paints.append(("stroke", s["stroke"], s["stroke_alpha"]))
        for kind, rgb, alpha in paints:
            if current is None or current[0] != rgb or current[1] != alpha:
                current = [rgb, alpha, bytearray(N * N)]
                layers.append(current)
            mask = current[2]
            scaled = [([(x * SCALE, y * SCALE) for x, y in pts], closed) for pts, closed in s["outlines"]]
            if kind == "fill":
                _fill(mask, [pts for pts, _ in scaled], s["evenodd"])
            else:
                half = s["width"] * SCALE / 2
                for pts, closed in scaled:
                    _stroke(mask, pts, closed, half)
    return [(rgb, alpha, _coverage(mask)) for rgb, alpha, mask in layers]


def render_png(shapes):
    """512x512 RGBA PNG bytes of the icon."""
    layers = _layers(shapes)
    pixels = bytearray(SIZE * SIZE * 4)
    for rgb, alpha, cov in layers:
        r, g, b = rgb
        for i, c in enumerate(cov):
            if not c:
                continue
            a = c / 255 * alpha
            o = i * 4
            da = pixels[o + 3] / 255
            out_a = a + da * (1 - a)
            if out_a <= 0:
                continue
            keep = da * (1 - a)
            pixels[o] = round((r * a + pixels[o] * keep) / out_a)
            pixels[o + 1] = round((g * a + pixels[o + 1] * keep) / out_a)
            pixels[o + 2] = round((b * a + pixels[o + 2] * keep) / out_a)
            pixels[o + 3] = round(out_a * 255)
    stride = SIZE * 4
    raw = b"".join(b"\x00" + bytes(pixels[y * stride:(y + 1) * stride]) for y in range(SIZE))

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", SIZE, SIZE, 8, 6, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))


# -- hero ---------------------------------------------------------------------
def inner_markup(text):
    """The icon's drawing as clean SVG (only allowed elements and attributes), for embedding."""
    import xml.etree.ElementTree as ET

    root = ET.fromstring(text)
    allowed = svgicon.PAINT_ATTRS | svgicon.GEOMETRY_ATTRS

    def out(el):
        tag = svgicon._local(el.tag)
        if tag not in svgicon.SHAPES and tag != "g":
            return ""
        attrs = "".join(f" {svgicon._attr_name(k)}={quoteattr(v)}" for k, v in el.attrib.items()
                        if svgicon._attr_name(k) in allowed)
        kids = "".join(out(c) for c in el)
        return f"<{tag}{attrs}>{kids}</{tag}>" if kids else f"<{tag}{attrs}/>"

    paint = "".join(f" {k}={quoteattr(v)}" for k, v in root.attrib.items() if svgicon._attr_name(k) in svgicon.PAINT_ATTRS)
    body = "".join(out(c) for c in root)
    return f"<g{paint}>{body}</g>" if paint else body


def _safe_target(src, rel):
    """``src/rel`` when writing it stays inside the app (no symlinked file or folder on the way)."""
    target = src / rel
    probe = target
    while probe != src:
        if probe.is_symlink():
            return None
        probe = probe.parent
    return target


def _template_owned(text):
    return text is not None and (HERO_MARK in text or OLD_HERO_BOX in text)


def write_heroes(src, text, display_name, tagline, templates_dir=None):
    """Redraw template-owned hero images with the icon. Returns the paths rewritten."""
    import string

    templates_dir = Path(templates_dir or ROOT / "templates") / "art"
    icon = inner_markup(text)
    written = []
    for rel, template in HEROES.items():
        target = _safe_target(src, rel)
        if target is None:
            continue
        current = target.read_text(errors="replace") if target.is_file() else None
        if current is not None and not _template_owned(current):
            continue  # the Conjurer drew this hero itself
        body = string.Template((templates_dir / template).read_text()).safe_substitute(
            display_name=escape(display_name, QUOTE), tagline=escape(tagline, QUOTE), icon=icon)
        if body != current:
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(body)
            written.append(rel)
    return written


# -- the whole step -------------------------------------------------------------
def other_signatures(apps_dir, name):
    """{app name: picture signature} for every other app under ``apps_dir`` with an icon source."""
    out = {}
    base = Path(apps_dir)
    if not base.is_dir():
        return out
    for d in sorted(base.iterdir()):
        if d.name == name or not d.is_dir() or d.is_symlink():
            continue
        p = d / svgicon.ICON_SOURCE
        try:
            shapes, problems = svgicon.load(p.read_text(errors="replace"))
        except (OSError, svgicon.IconError):
            continue
        if not problems and shapes:
            out[d.name] = svgicon.signature(shapes)
    return out


def _tagline(description):
    d = " ".join((description or "").split())
    if len(d) <= 60:
        return d
    cut = d[:60].rsplit(" ", 1)[0]
    return cut.rstrip(",;:") + "…"


def render(source, apps_dir=None):
    """Render the icon and heroes for the app at ``source``. Returns STORE-005 findings."""
    import json

    src = Path(source)
    path = src / svgicon.ICON_SOURCE
    if not path.is_file():
        return [finding(svgicon.ICON_SOURCE, "the icon source is missing; draw a picture of what the app does "
                                             "(see docs/house-rules.md#app-icon)")]
    text = path.read_text(errors="replace")
    try:
        shapes, problems = svgicon.load(text)
    except svgicon.IconError:
        return []  # STORE-004 (validator) reports why
    if problems or svgicon.problems(text):
        return []  # STORE-004 names each problem; nothing is rendered from a broken source
    try:
        manifest = json.loads((src / "app.json").read_text())
    except (OSError, ValueError):
        manifest = {}
    name = manifest.get("name") or src.name
    found = []
    mine = svgicon.signature(shapes)
    for other, sig in other_signatures(apps_dir or src.parent, name).items():
        if sig == mine:
            found.append(finding(svgicon.ICON_SOURCE, f"the icon is the same picture as {other}'s; draw one for this app"))
    png = render_png(shapes)
    target = _safe_target(src, ICON_PNG)
    if target is None:
        return found + [finding(ICON_PNG, "assets/icon.png or assets/ is a symlink; make it a plain file")]
    if not target.is_file() or target.read_bytes() != png:
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(png)
    if manifest.get("iconPath") != ICON_PNG:
        found.append(finding("app.json", f"iconPath must be {ICON_PNG}, the file Conjure renders from the icon source"))
    write_heroes(src, text, str(manifest.get("displayName") or name), _tagline(manifest.get("description")))
    return found
