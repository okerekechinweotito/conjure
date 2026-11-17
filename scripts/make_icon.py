"""Draw Conjure's 512x512 line-skull icons as transparent PNGs, stdlib only.

Crew paints a third-party app's sidebar and Library icon as a plain image (only built-in apps
get theme-tinted line glyphs), but it swaps in ``iconPathDark`` on dark themes. So Conjure ships
one dark line skull for light themes (``icon.png``) and one light line skull for dark themes
(``icon-dark.png``), both transparent so they sit on any background. A skull, not a ghost:
Crew's built-in Crew Companion already uses a ghost.

Usage: python3 scripts/make_icon.py [OUT_DIR]   (default ui/assets)
"""

import struct
import sys
import zlib
from pathlib import Path

SIZE = 512
SS = 2  # supersampling factor
LIGHT_THEME_INK = (82, 82, 91)  # drawn on light themes; close to the sidebar's resting icon grey
DARK_THEME_INK = (161, 161, 170)  # drawn on dark themes; close to the sidebar's resting icon grey

STROKE = 36
# Round cranium over a rounded jaw block, like the 24-unit Skull glyph scaled by 22.
HEAD_X, HEAD_Y, HEAD_R = 256, 234, 176
JAW_LEFT, JAW_RIGHT, JAW_TOP, JAW_BOTTOM, JAW_CORNER = 146, 366, 234, 454, 22
EYES = ((190, 245, 42), (322, 245, 42))
NOSE = (256, 298, 340, 20)  # apex x, apex y, base y, half base width
TEETH = ((219, 380, 420), (293, 380, 420))  # centre x, top y, bottom y


def in_rounded_rect(x, y, left, right, top, bottom, corner):
    if not (left <= x <= right and top <= y <= bottom):
        return False
    cx = min(max(x, left + corner), right - corner)
    cy = min(max(y, top + corner), bottom - corner)
    return (x - cx) ** 2 + (y - cy) ** 2 <= corner * corner


def in_skull(x, y, inset=0):
    """The cranium circle joined to the jaw block.

    ``inset`` shrinks every edge by that many pixels, so the outer shape minus the inset shape
    is an even outline.
    """
    if (x - HEAD_X) ** 2 + (y - HEAD_Y) ** 2 <= (HEAD_R - inset) ** 2:
        return True
    corner = max(JAW_CORNER - inset, 0)
    return in_rounded_rect(x, y, JAW_LEFT + inset, JAW_RIGHT - inset, JAW_TOP, JAW_BOTTOM - inset, corner)


def in_face(x, y):
    """Filled eyes, nose and the two tooth lines."""
    for ex, ey, er in EYES:
        if (x - ex) ** 2 + (y - ey) ** 2 <= er * er:
            return True
    nx, ny, nb, nw = NOSE
    if ny <= y <= nb and abs(x - nx) <= nw * (y - ny) / (nb - ny):
        return True
    for tx, top, bottom in TEETH:
        if top <= y <= bottom and abs(x - tx) <= STROKE / 2:
            return True
    return False


def coverage():
    """Alpha (0-255) per pixel: the skull's outline and face, antialiased."""
    n = SIZE * SS
    scale = 1 / SS
    hits = bytearray(n * n)  # strength 0-255 per subsample
    for j in range(n):
        y = (j + 0.5) * scale
        row = j * n
        for i in range(n):
            x = (i + 0.5) * scale
            if (in_skull(x, y) and not in_skull(x, y, STROKE)) or in_face(x, y):
                hits[row + i] = 255
    alpha = []
    for y in range(SIZE):
        row = []
        for x in range(SIZE):
            total = 0
            for sy in range(SS):
                base = (y * SS + sy) * n + x * SS
                total += sum(hits[base:base + SS])
            row.append(total // (SS * SS))
        alpha.append(row)
    return alpha


def png_rgba(alpha, ink):
    raw = b"".join(b"\x00" + b"".join(bytes((*ink, a)) for a in row) for row in alpha)

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", SIZE, SIZE, 8, 6, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))


def main(out_dir=None):
    out_dir = Path(out_dir or Path(__file__).resolve().parents[1] / "ui" / "assets")
    alpha = coverage()
    for name, ink in (("icon.png", LIGHT_THEME_INK), ("icon-dark.png", DARK_THEME_INK)):
        (out_dir / name).write_bytes(png_rgba(alpha, ink))
        print(out_dir / name)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else None)
