#!/usr/bin/env python3
"""Fail if a full-face dial needle is not on its kilogram mark."""
import math
import struct
import sys
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIAL = ROOT / "assets" / "objects" / "v2"


def read_png(path):
    data = path.read_bytes()
    pos = 8
    width = height = None
    color = None
    idat = b""
    while pos < len(data):
        ln = struct.unpack(">I", data[pos:pos + 4])[0]
        typ = data[pos + 4:pos + 8]
        chunk = data[pos + 8:pos + 8 + ln]
        pos += 12 + ln
        if typ == b"IHDR":
            width, height = struct.unpack(">II", chunk[:8])
            color = chunk[9]
        elif typ == b"IDAT":
            idat += chunk
        elif typ == b"IEND":
            break
    raw = zlib.decompress(idat)
    bpp = 4 if color == 6 else 3
    stride = width * bpp
    rows = []
    i = 0
    prev = bytearray(stride)
    for _y in range(height):
        filt = raw[i]
        i += 1
        row = bytearray(raw[i:i + stride])
        i += stride
        if filt == 1:
            for x in range(stride):
                left = row[x - bpp] if x >= bpp else 0
                row[x] = (row[x] + left) & 255
        elif filt == 2:
            for x in range(stride):
                row[x] = (row[x] + prev[x]) & 255
        elif filt == 3:
            for x in range(stride):
                left = row[x - bpp] if x >= bpp else 0
                row[x] = (row[x] + ((left + prev[x]) // 2)) & 255
        elif filt == 4:
            for x in range(stride):
                a = row[x - bpp] if x >= bpp else 0
                b = prev[x]
                c = prev[x - bpp] if x >= bpp else 0
                p = a + b - c
                pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                pr = a if pa <= pb and pa <= pc else (b if pb <= pc else c)
                row[x] = (row[x] + pr) & 255
        elif filt != 0:
            raise SystemExit("bad png filter %s in %s" % (filt, path.name))
        rows.append(row)
        prev = row
    return width, height, bpp, rows


def tip_angle(path):
    width, height, bpp, rows = read_png(path)
    cx = width / 2
    cy = height / 2
    pts = []
    for y in range(height):
        row = rows[y]
        for x in range(width):
            r, g, b = row[x * bpp], row[x * bpp + 1], row[x * bpp + 2]
            if r > 210 and 60 < g < 160 and b < 90 and r > g + 50:
                pts.append((x + 0.5, y + 0.5))
    if not pts:
        raise SystemExit("no needle pixels in %s" % path.name)
    pts.sort(key=lambda p: (p[0] - cx) ** 2 + (p[1] - cy) ** 2)
    tip = pts[int(len(pts) * 0.85):]
    ax = sum(p[0] for p in tip) / len(tip)
    ay = sum(p[1] for p in tip) / len(tip)
    return math.degrees(math.atan2(ax - cx, -(ay - cy))) % 360


def main():
    failed = False
    for kg in (0, 1, 2, 3):
        path = DIAL / ("dial-fullface-%dkg.png" % kg)
        angle = tip_angle(path)
        expect = kg * 60
        delta = min(abs(angle - expect), 360 - abs(angle - expect))
        print("%s tip %.2f deg, expect %d, delta %.2f" % (path.name, angle, expect, delta))
        if delta > 3:
            failed = True
            print("FAIL", path.name)
    level4 = (ROOT / "js" / "level4.js").read_text()
    dial = (ROOT / "js" / "dial.js").read_text()
    if "dial-exact" in level4 or "dial-exact" in dial:
        print("FAIL quiz dial map must use full-face png only")
        failed = True
    if "dial-fullface-" not in dial or "kg.png" not in dial:
        print("FAIL dial map is not the full-face png")
        failed = True
    if failed:
        sys.exit(1)
    print("dial needles match 0, 1, 2, 3 kg")


if __name__ == "__main__":
    main()
