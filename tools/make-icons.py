"""Generate the Home Screen icons (run: python3 tools/make-icons.py). Needs Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "icons"
OUT.mkdir(exist_ok=True)
EMOJI_FONT = "/System/Library/Fonts/Apple Color Emoji.ttc"


def base(size, pad_ratio):
    img = Image.new("RGBA", (size, size), (91, 75, 214, 255))
    d = ImageDraw.Draw(img)
    # soft diagonal highlight
    for i in range(size):
        a = int(70 * (1 - i / size))
        d.line([(0, i), (size, i)], fill=(139, 120, 240, a))
    try:
        f = ImageFont.truetype(EMOJI_FONT, 160)  # Apple Color Emoji only renders at fixed sizes
        glyph = Image.new("RGBA", (200, 200), (0, 0, 0, 0))
        ImageDraw.Draw(glyph).text((100, 100), "🦘", font=f, embedded_color=True, anchor="mm")
        inner = int(size * (1 - 2 * pad_ratio))
        glyph = glyph.resize((inner, inner), Image.LANCZOS)
        img.alpha_composite(glyph, (int(size * pad_ratio), int(size * pad_ratio * 1.1)))
    except OSError:
        f = ImageFont.load_default()
        d.text((size / 2, size / 2), "KQ", fill="white", anchor="mm", font=f)
    return img


for size, name, pad in [(180, "icon-180.png", 0.12), (192, "icon-192.png", 0.12), (512, "icon-512.png", 0.12), (512, "icon-512-maskable.png", 0.22)]:
    base(size, pad).convert("RGB").save(OUT / name, optimize=True)
    print("wrote", OUT / name)
