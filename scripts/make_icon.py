"""Draw Conjure's 512x512 store icon (a cauldron in the palette) as a PNG, stdlib only.

Usage: python3 scripts/make_icon.py [OUT]   (default ui/assets/icon.png)
"""

import struct
import sys
import zlib
from pathlib import Path

SIZE = 512
NIGHT, SURFACE, PUMPKIN, GHOST, BRUISE = (15, 13, 18), (28, 24, 34), (255, 138, 43), (124, 255, 178), (180, 140, 242)


def pixel(x, y):
    cx = SIZE / 2
    # bubbles
    for bx, by, r, c in ((210, 110, 34, GHOST), (290, 80, 22, BRUISE), (250, 150, 16, GHOST)):
        if (x - bx) ** 2 + (y - by) ** 2 <= r * r:
            return c
    # rim
    if 190 <= y <= 230 and 80 <= x <= 432:
        return PUMPKIN
    # bowl: lower half-ellipse with an orange outline
    if 230 <= y <= 440:
        dx, dy = (x - cx) / 176, (y - 230) / 210
        d = dx * dx + dy * dy
        if d <= 1:
            return PUMPKIN if d > 0.86 else SURFACE
    # legs
    if 420 <= y <= 470 and (150 <= x <= 180 or 332 <= x <= 362):
        return PUMPKIN
    return NIGHT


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
