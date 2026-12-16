"""Generate the NEXUS app icons from the existing ✥ mark.

The reference design already uses a dark-blue eight-spoke asterisk on the
blue header. This script recreates that mark as PNG assets without adding any
new colours. It uses only the Python standard library.
"""

from __future__ import annotations

import math
import os
import struct
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")
WEB_ASSETS = os.path.join(ASSETS, "web")

BLUE = (0x78, 0xA8, 0xD6, 255)
DARK_BLUE = (0x17, 0x4D, 0x78, 255)


def hex_to_rgba(value: str) -> tuple[int, int, int, int]:
    value = value.lstrip("#")
    return (
        int(value[0:2], 16),
        int(value[2:4], 16),
        int(value[4:6], 16),
        255,
    )


def render_master(size: int, transparent: bool, radius_ratio: float) -> list[bytearray]:
    scale = 2
    n = size * scale
    center = n / 2.0
    radius = n * radius_ratio
    thickness = n * 0.052
    angles = [0.0, 45.0, 90.0, 135.0]
    vectors = [
        (math.cos(math.radians(angle)), math.sin(math.radians(angle)))
        for angle in angles
    ]
    background = (0, 0, 0, 0) if transparent else BLUE
    mark_rgb = DARK_BLUE[:3]
    rows: list[bytearray] = []

    for y in range(n):
        row = bytearray(n * 4)
        dy = y + 0.5 - center
        for x in range(n):
            dx = x + 0.5 - center
            inside = False

            for ux, uy in vectors:
                projection = dx * ux + dy * uy
                clamped = max(-radius, min(radius, projection))
                closest_x = clamped * ux
                closest_y = clamped * uy
                if math.hypot(dx - closest_x, dy - closest_y) <= thickness / 2:
                    inside = True
                    break

            offset = x * 4
            if transparent:
                row[offset : offset + 4] = bytes(
                    (*mark_rgb, 255 if inside else 0)
                )
            elif inside:
                row[offset : offset + 4] = bytes(DARK_BLUE)
            else:
                row[offset : offset + 4] = bytes(background)

        rows.append(row)

    # Box-filter down to the requested size for smooth edges.
    result: list[bytearray] = []
    inv = 1.0 / (scale * scale)
    for y in range(size):
        row = bytearray(size * 4)
        for x in range(size):
            r = g = b = a = 0
            for sy in range(scale):
                source = rows[y * scale + sy]
                for sx in range(scale):
                    offset = (x * scale + sx) * 4
                    r += source[offset]
                    g += source[offset + 1]
                    b += source[offset + 2]
                    a += source[offset + 3]
            offset = x * 4
            row[offset] = round(r * inv)
            row[offset + 1] = round(g * inv)
            row[offset + 2] = round(b * inv)
            row[offset + 3] = round(a * inv)
        result.append(row)

    return result


def write_png(path: str, rows: list[bytearray], size: int) -> None:
    raw = b"".join(b"\x00" + bytes(row) for row in rows)

    def chunk(kind: bytes, data: bytes) -> bytes:
        return (
            struct.pack(">I", len(data))
            + kind
            + data
            + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)
        )

    header = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    png = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", header)
        + chunk(b"IDAT", zlib.compress(raw, 9))
        + chunk(b"IEND", b"")
    )

    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as handle:
        handle.write(png)
    print(f"wrote {os.path.relpath(path, ROOT)} ({size}x{size})")


def main() -> None:
    os.makedirs(ASSETS, exist_ok=True)
    os.makedirs(WEB_ASSETS, exist_ok=True)

    opaque = render_master(1024, transparent=False, radius_ratio=0.34)
    transparent = render_master(1024, transparent=True, radius_ratio=0.28)

    write_png(os.path.join(ASSETS, "icon.png"), opaque, 1024)
    write_png(os.path.join(ASSETS, "adaptive-icon.png"), transparent, 1024)
    write_png(os.path.join(ASSETS, "splash-icon.png"), transparent, 1024)
    write_png(os.path.join(ASSETS, "favicon.png"), opaque, 64)
    write_png(os.path.join(WEB_ASSETS, "icon-192.png"), opaque, 192)
    write_png(os.path.join(WEB_ASSETS, "icon-512.png"), opaque, 512)
    write_png(os.path.join(WEB_ASSETS, "apple-touch-icon.png"), opaque, 180)


if __name__ == "__main__":
    main()
