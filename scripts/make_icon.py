"""Draw Conjure's 512x512 line-ghost icons as transparent PNGs, stdlib only.

Crew paints a third-party app's sidebar and Library icon as a plain image (only built-in apps
get theme-tinted line glyphs), but it swaps in ``iconPathDark`` on dark themes. So Conjure ships
one dark line ghost for light themes (``icon.png``) and one light line ghost for dark themes
(``icon-dark.png``), both transparent so they sit on any background.

Usage: python3 scripts/make_icon.py [OUT_DIR]   (default ui/assets)
"""

import math
import struct
import sys
import zlib
from pathlib import Path

SIZE = 512
SS = 2  # supersampling factor
LIGHT_THEME_INK = (82, 82, 91)  # drawn on light themes; close to the sidebar's resting icon grey
DARK_THEME_INK = (161, 161, 170)  # drawn on dark themes; close to the sidebar's resting icon grey

LEFT, RIGHT, HEAD_Y, HEAD_R, HEM_Y, HEM_AMP = 106, 406, 210, 150, 410, 40
STROKE = 36
EYES = ((206, 214, 24), (306, 214, 24))


def in_ghost(x, y, inset=0):
    """A round head over a straight body with three scalloped bumps along the hem.

    ``inset`` shrinks every edge by that many pixels, so the outer shape minus the inset shape
    is an even outline.
    """
    left, right = LEFT + inset, RIGHT - inset
    if (x - 256) ** 2 + (y - HEAD_Y) ** 2 <= (HEAD_R - inset) ** 2:
        return True
    if left <= x <= right:
        bump = (right - left) / 3
        hem = HEM_Y - inset + HEM_AMP * math.sin(math.pi * (((x - left) % bump) / bump))
        return HEAD_Y <= y <= hem
    return False


def coverage():
    """Alpha (0-255) per pixel: the ghost's outline and two eyes, antialiased."""
    n = SIZE * SS
    scale = 1 / SS
    hits = bytearray(n * n)  # strength 0-255 per subsample
    for j in range(n):
        y = (j + 0.5) * scale
        row = j * n
        for i in range(n):
            x = (i + 0.5) * scale
            if in_ghost(x, y) and not in_ghost(x, y, STROKE):
                hits[row + i] = 255
    for ex, ey, er in EYES:
        for j in range(int((ey - er) * SS), int((ey + er) * SS) + 1):
            for i in range(int((ex - er) * SS), int((ex + er) * SS) + 1):
                if ((i + 0.5) * scale - ex) ** 2 + ((j + 0.5) * scale - ey) ** 2 <= er * er:
                    hits[j * n + i] = 255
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
