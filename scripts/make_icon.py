"""Draw Conjure's 512x512 store icon (a ghost in the palette) as a PNG, stdlib only.

Usage: python3 scripts/make_icon.py [OUT]   (default ui/assets/icon.png)
"""

import math
import struct
import sys
import zlib
from pathlib import Path

SIZE = 512
NIGHT, PUMPKIN, GHOST, BRUISE = (15, 13, 18), (255, 138, 43), (124, 255, 178), (180, 140, 242)

LEFT, RIGHT, HEAD_Y, HEAD_R, HEM_Y = 116, 396, 236, 140, 420
BUMP = (RIGHT - LEFT) / 3


def pixel(x, y):
    # sparkles
    for bx, by, r, c in ((410, 110, 20, PUMPKIN), (448, 168, 11, BRUISE), (92, 150, 13, BRUISE)):
        if (x - bx) ** 2 + (y - by) ** 2 <= r * r:
            return c
    # eyes and mouth first, so they sit on the body
    for ex, ey, r, c in ((212, 232, 24, NIGHT), (300, 232, 24, NIGHT), (256, 300, 15, PUMPKIN)):
        if (x - ex) ** 2 + (y - ey) ** 2 <= r * r:
            return c
    # body: a round head over a straight body with three scalloped bumps along the hem
    in_head = (x - 256) ** 2 + (y - HEAD_Y) ** 2 <= HEAD_R * HEAD_R
    in_body = False
    if LEFT <= x <= RIGHT:
        hem = HEM_Y + 38 * math.sin(math.pi * (((x - LEFT) % BUMP) / BUMP))
        in_body = HEAD_Y <= y <= hem
    return GHOST if (in_head or in_body) else NIGHT


def png(width, height, rows):
    raw = b"".join(b"\x00" + bytes(c for px in row for c in px) for row in rows)

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))


def main(out=None):
    out = Path(out or Path(__file__).resolve().parents[1] / "ui" / "assets" / "icon.png")
    rows = [[pixel(x, y) for x in range(SIZE)] for y in range(SIZE)]
    out.write_bytes(png(SIZE, SIZE, rows))
    print(out)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else None)
