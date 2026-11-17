"""STORE-003, STORE-004: the app icon is a real square PNG, and its source follows the icon format."""

import struct

from .. import svgicon
from ..pact import check

PNG_SIGNATURE = b"\x89PNG\r\n\x1a\n"
MIN_ICON_PX = 256
ALPHA_TYPES = {4, 6}  # greyscale + alpha, RGBA


def has_trns(data):
    """True when a PNG has a tRNS chunk (transparency for palette, grey or RGB images) before its pixels."""
    i = 8
    while i + 8 <= len(data):
        length = struct.unpack(">I", data[i:i + 4])[0]
        tag = data[i + 4:i + 8]
        if tag == b"tRNS":
            return True
        if tag in (b"IDAT", b"IEND"):
            return False
        i += 12 + length
    return False


def png_header(data):
    """(width, height, colour type) of a PNG, or None when ``data`` is not a PNG."""
    if len(data) < 26 or data[:8] != PNG_SIGNATURE or data[12:16] != b"IHDR":
        return None
    width, height = struct.unpack(">II", data[16:24])
    return width, height, data[25]


@check("STORE-003")
def icon_png(ctx):
    rel = ctx.get("iconPath")
    if not isinstance(rel, str) or not rel or rel.startswith(("/", "http://", "https://")):
        return
    if not ctx.inside(rel) or not (ctx.root / rel).is_file():
        return  # STORE-002 reports a missing file
    try:
        with open(ctx.root / rel, "rb") as fh:
            head = fh.read(65536)  # enough for the chunks before the pixel data
    except OSError:
        return
    info = png_header(head)
    if info is None:
        yield "STORE-003", rel, "iconPath must point at a PNG file"
        return
    width, height, kind = info
    if width != height or width < MIN_ICON_PX:
        yield "STORE-003", rel, f"the icon is {width}x{height}; it must be square and at least {MIN_ICON_PX}x{MIN_ICON_PX}"
    if kind not in ALPHA_TYPES and not has_trns(head):
        yield "STORE-003", rel, "the icon PNG has no transparency; save it with an alpha channel"


@check("STORE-004")
def icon_source(ctx):
    if not ctx.exists(svgicon.ICON_SOURCE):
        return  # only generated apps carry an icon source; Conjure's Taste step requires it
    text = ctx.read(svgicon.ICON_SOURCE)
    if text is None:
        yield "STORE-004", svgicon.ICON_SOURCE, "the icon source cannot be read or is too large"
        return
    for problem in svgicon.problems(text):
        yield "STORE-004", svgicon.ICON_SOURCE, problem
