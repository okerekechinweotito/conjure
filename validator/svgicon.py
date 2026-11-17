"""Read a generated app's icon source (``assets/icon.svg``) and turn it into flat outlines.

Standard library only; runs on Python 3.9. The validator uses :func:`problems` to check the
format in ``docs/house-rules.md#app-icon``; ``backend/art.py`` uses :func:`load` and
:func:`outlines` to render the PNG and hero images. The format is a small, safe subset of SVG:
a 24-unit coloured tile plus line or filled shapes, no text, transforms, styles or links.
"""

import math
import re
import xml.etree.ElementTree as ET

ICON_SOURCE = "assets/icon.svg"
CONTAINERS = {"svg", "g"}
SHAPES = {"path", "circle", "ellipse", "rect", "line", "polyline", "polygon"}
IGNORED = {"title", "desc"}
PAINT_ATTRS = {
    "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "opacity",
    "fill-opacity", "stroke-opacity", "fill-rule", "color",
}
GEOMETRY_ATTRS = {"d", "cx", "cy", "r", "rx", "ry", "x", "y", "width", "height", "x1", "y1", "x2", "y2", "points"}
OTHER_ATTRS = {"xmlns", "viewBox", "version", "role", "aria-label", "aria-hidden", "id", "stroke-miterlimit"}
INHERITED = {"fill", "stroke", "stroke-width", "opacity", "fill-opacity", "stroke-opacity", "fill-rule", "color",
             "stroke-linecap", "stroke-linejoin"}
NAMED = {"white": (255, 255, 255), "black": (0, 0, 0)}
MIN_SHAPES = 3
MIN_CONTRAST = 3.0
MAX_BYTES = 64_000
MAX_DEPTH = 12  # nested <g> levels; an icon needs two or three
MAX_COORD = 1000.0  # coordinates past this are nonsense on a 24-unit canvas (and overflow the arc maths)
SVG_NS = "http://www.w3.org/2000/svg"
CURVE_STEPS = 16
_NUM = re.compile(r"[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?")
_TOKEN = re.compile(r"[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?")


class IconError(ValueError):
    """The icon source cannot be read at all."""


def _local(tag):
    return tag.rsplit("}", 1)[-1] if isinstance(tag, str) else ""


def _attr_name(name):
    """The plain attribute name; a namespaced one (``{ns}d``) keeps its namespace so it never passes as ``d``."""
    return name


def color(value, current=(0, 0, 0)):
    """``#rgb`` / ``#rrggbb`` / white / black / currentColor -> (r, g, b); none -> None.

    Raises ValueError for anything else.
    """
    v = (value or "").strip()
    low = v.lower()
    if low in ("none", "transparent"):
        return None
    if low == "currentcolor":
        return current
    if low in NAMED:
        return NAMED[low]
    if re.fullmatch(r"#[0-9a-fA-F]{3}", v):
        return tuple(int(c * 2, 16) for c in v[1:])
    if re.fullmatch(r"#[0-9a-fA-F]{6}", v):
        return tuple(int(v[i:i + 2], 16) for i in (1, 3, 5))
    raise ValueError(f"colour '{value}' is not #RRGGBB, white, black, none or currentColor")


def _num(value, default=0.0):
    if value is None or value == "":
        return default
    m = _NUM.fullmatch(value.strip().replace("px", ""))
    if not m:
        raise ValueError(f"'{value}' is not a number")
    v = float(m.group(0))
    if abs(v) > MAX_COORD:
        raise ValueError(f"'{value}' is far too large for a 24-unit icon")
    return v


def _opacity(value):
    o = _num(value, 1.0)
    return min(max(o, 0.0), 1.0)


def load(text):
    """Parse the icon source. Returns (shapes, problems).

    Each shape is a dict: ``tag``, ``attrs`` (its own geometry), ``fill`` / ``stroke`` ((r, g, b)
    or None), ``fill_alpha`` / ``stroke_alpha`` (0-1), ``width`` (stroke width), ``evenodd``.
    Problems are one-line strings; any problem means the icon does not follow the format.
    Raises :class:`IconError` when the text is not a readable SVG.
    """
    if len(text.encode("utf-8", "replace")) > MAX_BYTES:
        raise IconError(f"{ICON_SOURCE} is larger than {MAX_BYTES // 1000} KB; an icon needs only a few shapes")
    if re.search(r"<!(DOCTYPE|ENTITY)", text, re.I):
        raise IconError(f"{ICON_SOURCE} declares a DOCTYPE or entities; remove them")
    try:
        root = ET.fromstring(text)
    except ET.ParseError as exc:
        raise IconError(f"{ICON_SOURCE} is not valid XML: {exc}")
    if _local(root.tag) != "svg" or root.tag not in ("svg", "{%s}svg" % SVG_NS):
        raise IconError(f"{ICON_SOURCE} must start with an <svg> element in the SVG namespace")
    problems = []
    vb = re.split(r"[\s,]+", (root.get("viewBox") or "").strip())
    try:
        if [float(_NUM.fullmatch(x).group(0)) for x in vb] != [0.0, 0.0, 24.0, 24.0]:
            raise ValueError
    except (ValueError, AttributeError):
        problems.append('the <svg> needs viewBox="0 0 24 24"')
    shapes = []
    seen_bad = set()

    def bad(msg):
        if msg not in seen_bad:
            seen_bad.add(msg)
            problems.append(msg)

    def walk(el, inherited, depth=0):
        if depth > MAX_DEPTH:
            bad(f"groups are nested more than {MAX_DEPTH} deep")
            return
        if isinstance(el.tag, str) and el.tag.startswith("{") and not el.tag.startswith("{%s}" % SVG_NS):
            bad(f"<{_local(el.tag)}> from another namespace is not allowed")
            return
        tag = _local(el.tag)
        if tag in IGNORED:
            return
        if tag == "text" or tag == "tspan":
            bad("it draws text; draw a picture of what the app does, not letters")
            return
        if tag not in CONTAINERS and tag not in SHAPES:
            bad(f"<{tag}> is not allowed; use only g, path, circle, ellipse, rect, line, polyline and polygon")
            return
        style = dict(inherited)
        own = {}
        for raw_name, value in el.attrib.items():
            name = _attr_name(raw_name)
            if name in PAINT_ATTRS:
                style[name] = value
            elif name in GEOMETRY_ATTRS and tag != "svg":
                own[name] = value
            elif name in OTHER_ATTRS or (tag == "svg" and name in ("width", "height")):
                continue
            else:
                bad(f"attribute '{name}' is not allowed (no transform, style, class or links)")
        if tag in CONTAINERS:
            for child in el:
                walk(child, style, depth + 1)
            return
        try:
            current = color(style.get("color", "black"))
            fill = color(style.get("fill", "black"), current)
            stroke = color(style.get("stroke", "none"), current)
            width = _num(style.get("stroke-width"), 1.0)
            base = _opacity(style.get("opacity"))
            shape = {
                "tag": tag, "attrs": own, "fill": fill, "stroke": stroke if width > 0 else None,
                "fill_alpha": base * _opacity(style.get("fill-opacity")),
                "stroke_alpha": base * _opacity(style.get("stroke-opacity")),
                "width": width, "evenodd": style.get("fill-rule", "nonzero").strip() == "evenodd",
            }
            shape["outlines"] = outlines(shape)
        except (ValueError, ArithmeticError) as exc:
            bad(f"<{tag}>: {exc}")
            return
        shapes.append(shape)

    walk(root, {})
    return shapes, problems


def _is_tile(shape):
    if shape["tag"] != "rect" or shape["fill"] is None:
        return False
    a = shape["attrs"]
    try:
        return (_num(a.get("x")) == 0 and _num(a.get("y")) == 0
                and _num(a.get("width")) == 24 and _num(a.get("height")) == 24)
    except ValueError:
        return False


def _grey(rgb):
    return max(rgb) - min(rgb) < 24


def luminance(rgb):
    def ch(c):
        c = c / 255
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4

    r, g, b = (ch(c) for c in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a, b):
    la, lb = sorted((luminance(a), luminance(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def problems(text):
    """Every way ``text`` breaks the icon format (empty list when it follows it)."""
    try:
        shapes, out = load(text)
    except IconError as exc:
        return [str(exc)]
    if not shapes or not _is_tile(shapes[0]):
        out.append('the first shape must be the tile: <rect width="24" height="24" rx="5.5" fill="#RRGGBB"/>')
        return out
    tile, glyph = shapes[0], shapes[1:]
    if len(glyph) < MIN_SHAPES:
        out.append(f"the picture has {len(glyph)} shape(s) on the tile; draw at least {MIN_SHAPES}")
    colours = [tile["fill"]] + [c for s in glyph for c in (s["fill"], s["stroke"]) if c is not None]
    if all(_grey(c) for c in colours):
        out.append("the icon is only grey, black or white; give the tile or the picture a real colour")
    if tile["fill_alpha"] < 0.9:
        out.append("the tile must be solid (no opacity), so the icon looks the same on every background")
    clear = sum(1 for s in glyph if any(c is not None and a >= 0.5 and contrast(c, tile["fill"]) >= MIN_CONTRAST
                                        for c, a in ((s["stroke"], s["stroke_alpha"]), (s["fill"], s["fill_alpha"]))))
    if glyph and clear < min(MIN_SHAPES, len(glyph)):
        out.append(f"only {clear} shape(s) stand out from the tile; use a colour with {MIN_CONTRAST:g}:1 contrast")
    if glyph and all(not s["outlines"] for s in glyph):
        out.append("the shapes have no size, so nothing would be drawn")
    return out


def signature(shapes):
    """The picture's geometry without colours or the tile, for spotting two apps with one icon."""
    parts = []
    for s in shapes[1:] if shapes and _is_tile(shapes[0]) else shapes:
        pts = [(round(x, 1), round(y, 1)) for poly, _ in s["outlines"] for x, y in poly]
        parts.append(s["tag"] + ":" + ";".join(f"{x:g},{y:g}" for x, y in pts))
    return "|".join(sorted(parts))


# -- geometry -------------------------------------------------------------
def _ellipse(cx, cy, rx, ry, steps=48):
    return [(cx + rx * math.cos(2 * math.pi * i / steps), cy + ry * math.sin(2 * math.pi * i / steps))
            for i in range(steps)]


def _points(value):
    if re.sub(r"[\s,]", "", value or "") != "".join(_NUM.findall(value or "")):
        raise ValueError("points has characters that are not numbers")
    nums = [_num(n) for n in _NUM.findall(value or "")]
    if len(nums) % 2:
        raise ValueError("points needs x,y pairs")
    return list(zip(nums[0::2], nums[1::2]))


def _rect(a):
    x, y, w, h = _num(a.get("x")), _num(a.get("y")), _num(a.get("width")), _num(a.get("height"))
    if w <= 0 or h <= 0:
        return []
    rx = a.get("rx")
    ry = a.get("ry")
    rx_v = _num(rx) if rx is not None else (_num(ry) if ry is not None else 0.0)
    ry_v = _num(ry) if ry is not None else rx_v
    rx_v, ry_v = min(max(rx_v, 0), w / 2), min(max(ry_v, 0), h / 2)
    if rx_v == 0 or ry_v == 0:
        return [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
    pts = []
    corners = ((x + w - rx_v, y + ry_v, -90), (x + w - rx_v, y + h - ry_v, 0),
               (x + rx_v, y + h - ry_v, 90), (x + rx_v, y + ry_v, 180))
    for cx, cy, start in corners:
        for i in range(9):
            t = math.radians(start + 90 * i / 8)
            pts.append((cx + rx_v * math.cos(t), cy + ry_v * math.sin(t)))
    return pts


def _arc(x1, y1, rx, ry, phi_deg, large, sweep, x2, y2):
    """Points along an SVG elliptical arc (endpoint form), excluding the start point."""
    if rx == 0 or ry == 0 or (x1 == x2 and y1 == y2):
        return [(x2, y2)]
    rx, ry = abs(rx), abs(ry)
    phi = math.radians(phi_deg)
    cp, sp = math.cos(phi), math.sin(phi)
    dx, dy = (x1 - x2) / 2, (y1 - y2) / 2
    x1p, y1p = cp * dx + sp * dy, -sp * dx + cp * dy
    lam = (x1p ** 2) / (rx ** 2) + (y1p ** 2) / (ry ** 2)
    if lam > 1:
        rx, ry = rx * math.sqrt(lam), ry * math.sqrt(lam)
    num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p
    den = rx * rx * y1p * y1p + ry * ry * x1p * x1p
    coef = math.sqrt(max(num / den, 0)) if den else 0
    if large == sweep:
        coef = -coef
    cxp, cyp = coef * rx * y1p / ry, -coef * ry * x1p / rx
    cx = cp * cxp - sp * cyp + (x1 + x2) / 2
    cy = sp * cxp + cp * cyp + (y1 + y2) / 2

    def ang(ux, uy, vx, vy):
        a = math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)
        return a

    t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry)
    dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry)
    if not sweep and dt > 0:
        dt -= 2 * math.pi
    elif sweep and dt < 0:
        dt += 2 * math.pi
    steps = max(4, int(abs(dt) / (math.pi / 18)) + 1)
    out = []
    for i in range(1, steps + 1):
        t = t1 + dt * i / steps
        out.append((cx + rx * math.cos(t) * cp - ry * math.sin(t) * sp,
                    cy + rx * math.cos(t) * sp + ry * math.sin(t) * cp))
    out[-1] = (x2, y2)
    return out


def _tokens(d):
    """Split path data into commands and numbers. After an arc command the two flags are single
    0/1 characters that may touch the next number (``a2 2 0 012 2`` is valid, minified SVG)."""
    out = []
    i, n = 0, len(d)
    cmd, argn = None, 0
    while i < n:
        ch = d[i]
        if ch in " \t\r\n,":
            i += 1
            continue
        if ch.isalpha():
            if ch not in "MmLlHhVvCcSsQqTtAaZz":
                raise ValueError("path data has characters that are not commands or numbers")
            out.append(ch)
            cmd, argn = ch, 0
            i += 1
            continue
        if cmd in ("A", "a") and argn % 7 in (3, 4):
            if ch not in "01":
                raise ValueError("arc flags must be 0 or 1")
            out.append(ch)
            argn += 1
            i += 1
            continue
        m = _NUM.match(d, i)
        if not m:
            raise ValueError("path data has characters that are not commands or numbers")
        if abs(float(m.group(0))) > MAX_COORD:
            raise ValueError(f"'{m.group(0)}' is far too large for a 24-unit icon")
        out.append(m.group(0))
        argn += 1
        i = m.end()
    return out


def _path(d):
    """SVG path data -> list of (points, closed) subpaths."""
    tokens = _tokens(d or "")
    subs = []
    pts = []
    x = y = sx = sy = 0.0
    last_c = last_q = None
    i = 0
    cmd = None

    def nums(n):
        nonlocal i
        vals = tokens[i:i + n]
        if len(vals) < n or any(v.isalpha() for v in vals):
            raise ValueError("path data ends in the middle of a command")
        i += n
        return [float(v) for v in vals]

    def flush(closed):
        nonlocal pts
        if len(pts) > 1:
            subs.append((pts, closed))
        pts = []

    while i < len(tokens):
        t = tokens[i]
        if t.isalpha():
            if cmd is None and t not in "Mm":
                raise ValueError("path data must start with M")
            cmd = t
            i += 1
            if cmd in "Zz":
                flush(True)
                x, y = sx, sy
                last_c = last_q = None
                continue
        elif cmd is None:
            raise ValueError("path data must start with M")
        elif cmd in "Zz":
            raise ValueError("a number follows Z without a command")
        rel = cmd.islower()
        c = cmd.upper()
        ox, oy = (x, y) if rel else (0.0, 0.0)
        if c == "M":
            px, py = nums(2)
            flush(False)
            x, y = ox + px, oy + py
            sx, sy = x, y
            pts = [(x, y)]
            cmd = "l" if rel else "L"  # extra pairs after M are line-tos
            last_c = last_q = None
            continue
        if not pts:
            pts = [(x, y)]
        if c == "L":
            px, py = nums(2)
            x, y = ox + px, oy + py
            pts.append((x, y))
            last_c = last_q = None
        elif c == "H":
            (px,) = nums(1)
            x = ox + px
            pts.append((x, y))
            last_c = last_q = None
        elif c == "V":
            (py,) = nums(1)
            y = oy + py
            pts.append((x, y))
            last_c = last_q = None
        elif c in "CS":
            if c == "C":
                x1, y1, x2, y2, px, py = nums(6)
                x1, y1 = ox + x1, oy + y1
            else:
                x2, y2, px, py = nums(4)
                x1, y1 = (2 * x - last_c[0], 2 * y - last_c[1]) if last_c else (x, y)
            x2, y2, px, py = ox + x2, oy + y2, ox + px, oy + py
            for k in range(1, CURVE_STEPS + 1):
                t = k / CURVE_STEPS
                u = 1 - t
                pts.append((u ** 3 * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t ** 3 * px,
                            u ** 3 * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t ** 3 * py))
            last_c, last_q = (x2, y2), None
            x, y = px, py
        elif c in "QT":
            if c == "Q":
                x1, y1, px, py = nums(4)
                x1, y1 = ox + x1, oy + y1
            else:
                px, py = nums(2)
                x1, y1 = (2 * x - last_q[0], 2 * y - last_q[1]) if last_q else (x, y)
            px, py = ox + px, oy + py
            for k in range(1, CURVE_STEPS + 1):
                t = k / CURVE_STEPS
                u = 1 - t
                pts.append((u * u * x + 2 * u * t * x1 + t * t * px, u * u * y + 2 * u * t * y1 + t * t * py))
            last_q, last_c = (x1, y1), None
            x, y = px, py
        elif c == "A":
            rx, ry, rot, large, sweep, px, py = nums(7)
            if large not in (0.0, 1.0) or sweep not in (0.0, 1.0):
                raise ValueError("arc flags must be 0 or 1")
            px, py = ox + px, oy + py
            pts.extend(_arc(x, y, rx, ry, rot, bool(large), bool(sweep), px, py))
            x, y = px, py
            last_c = last_q = None
    flush(False)
    return subs


def outlines(shape):
    """A shape's geometry as (points, closed) polylines in the 24-unit space."""
    tag, a = shape["tag"], shape["attrs"]
    if tag == "path":
        return _path(a.get("d"))
    if tag == "circle":
        r = _num(a.get("r"))
        return [(_ellipse(_num(a.get("cx")), _num(a.get("cy")), r, r), True)] if r > 0 else []
    if tag == "ellipse":
        rx, ry = _num(a.get("rx")), _num(a.get("ry"))
        return [(_ellipse(_num(a.get("cx")), _num(a.get("cy")), rx, ry), True)] if rx > 0 and ry > 0 else []
    if tag == "rect":
        pts = _rect(a)
        return [(pts, True)] if pts else []
    if tag == "line":
        return [([(_num(a.get("x1")), _num(a.get("y1"))), (_num(a.get("x2")), _num(a.get("y2")))], False)]
    if tag in ("polyline", "polygon"):
        pts = _points(a.get("points"))
        return [(pts, tag == "polygon")] if len(pts) > 1 else []
    return []
