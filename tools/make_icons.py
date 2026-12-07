"""Generates icons (16/32/48/128) from the same geometry as icons/icon.svg. Run: python tools/make_icons.py"""
from pathlib import Path
from PIL import Image, ImageDraw

C = (17, 120, 101)  # #117865
K = 16              # supersampling: 128 * 16
S = 128 * K


def line(d, x1, y1, x2, y2, w):
    r = w * K / 2
    d.line((x1 * K, y1 * K, x2 * K, y2 * K), fill=C, width=int(w * K))
    for x, y in ((x1, y1), (x2, y2)):
        d.ellipse((x * K - r, y * K - r, x * K + r, y * K + r), fill=C)


def box(d, x, y, w, h, rx, sw):
    d.rounded_rectangle((x * K, y * K, (x + w) * K, (y + h) * K), radius=rx * K, outline=C, width=int(sw * K))


img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
box(d, 14, 14, 100, 28, 8, 6)
line(d, 30, 28, 68, 28, 5)
box(d, 14, 54, 100, 60, 8, 6)
for y, x2 in ((70, 96), (84, 82), (98, 90)):
    line(d, 30, y, 30, y, 5)
    line(d, 44, y, x2, y, 5)

out = Path(__file__).resolve().parent.parent / "icons"
for size in (16, 32, 48, 128):
    img.resize((size, size), Image.LANCZOS).save(out / f"icon{size}.png")
print("ok")
