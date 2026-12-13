#!/usr/bin/env python3
"""Draws the home-screen icons (PNG) for the phone page. Needs Pillow. Run once; output is committed."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "web-src" / "icons"
FONT_CANDIDATES = ["/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf",
                   "/System/Library/Fonts/SFNS.ttf", "/Library/Fonts/Arial Bold.ttf"]


def font(size):
    for f in FONT_CANDIDATES:
        if Path(f).exists():
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def draw(size, maskable=False):
    s = 1024
    img = Image.new("RGB", (s, s), "#0B1120")
    d = ImageDraw.Draw(img)
    for y in range(s):  # vertical gradient navy -> deep blue
        t = y / s
        d.line([(0, y), (s, y)], fill=(int(11 + 12 * t), int(17 + 30 * t), int(32 + 60 * t)))
    pad = 170 if maskable else 110
    d.rounded_rectangle([pad, pad + 40, s - pad, s - pad - 40], radius=90, outline="#F59E0B", width=26)
    f = font(330 if not maskable else 280)
    txt = "GP"
    w = d.textlength(txt, font=f)
    d.text(((s - w) / 2, s * 0.24 if not maskable else s * 0.28), txt, font=f, fill="#F59E0B")
    f2 = font(120 if not maskable else 100)
    t2 = "English"
    w2 = d.textlength(t2, font=f2)
    d.text(((s - w2) / 2, s * 0.62 if not maskable else s * 0.60), t2, font=f2, fill="#F8FAFC")
    return img.resize((size, size), Image.LANCZOS)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    draw(180).save(OUT / "apple-touch-icon.png", optimize=True)
    draw(192).save(OUT / "icon-192.png", optimize=True)
    draw(512).save(OUT / "icon-512.png", optimize=True)
    draw(512, maskable=True).save(OUT / "icon-maskable-512.png", optimize=True)
    print("icons written to", OUT)
