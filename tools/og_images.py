"""Make the 1200x630 Open Graph image for each project page.

Same look as assets/img/og-card.png: white top, dark olive title,
light green band with name and site address, project picture on the right.

Usage: python tools/og_images.py <PlusJakartaSans[wght].ttf>
The font is Plus Jakarta Sans from Google Fonts (OFL), not kept in the repo.
Writes assets/img/og/<page>.jpg; each page names its image in front matter.
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

FONT = sys.argv[1]
OUT = "assets/img/og"
W, H = 1200, 630
INK, ACCENT, BAND, RING = "#22281a", "#3f7731", "#eff7ed", "#d3eacd"

PROJECTS = [
    # page, title, topics, picture
    ("haze-removal", "Single Image Haze Removal", "Python · Computer Vision", "haze.webp"),
    ("rice-pests", "Rice Pest Detection", "PyTorch · YOLO", "rice-pests.webp"),
    ("twitteranalysis", "Twitter Post Automation", "Python · Gemini · GitHub Actions", "twitter.webp"),
    ("spinning-rings", "Reading spin of packed rings", "Python · OpenCV", "rings/card.webp"),
    ("passport-photo", "Passport Photo", "Android · ML Kit", "passport-photo.webp"),
    ("chart-finder", "Chart Finder", "Android · Java", "chart-finder.webp"),
]


def font(size, weight):
    f = ImageFont.truetype(FONT, size)
    f.set_variation_by_axes([weight])
    return f


def wrap(draw, text, f, width):
    lines, line = [], ""
    for word in text.split():
        trial = (line + " " + word).strip()
        if draw.textlength(trial, font=f) <= width or not line:
            line = trial
        else:
            lines.append(line)
            line = word
    return lines + [line]


def rounded(im, radius):
    mask = Image.new("L", im.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, *im.size], radius, fill=255)
    return mask


os.makedirs(OUT, exist_ok=True)
for page, title, topics, picture in PROJECTS:
    card = Image.new("RGB", (W, H), "white")
    d = ImageDraw.Draw(card)
    d.rectangle([0, 480, W, H], fill=BAND)

    # Picture on the right, in a soft green frame like the profile arch.
    pic = Image.open(f"assets/img/project/{picture}").convert("RGB")
    pw, ph = 470, round(470 * pic.height / pic.width)
    pic = pic.resize((pw, ph), Image.LANCZOS)
    px, py = W - 70 - pw, (480 - ph) // 2 + 10
    frame = Image.new("RGB", (pw + 28, ph + 28), RING)
    card.paste(frame, (px - 14, py - 14), rounded(frame, 34))
    card.paste(pic, (px, py), rounded(pic, 22))

    # Chip, then the title as large as fits in three lines.
    chip = font(22, 700)
    cw = d.textlength("Project", font=chip)
    d.rounded_rectangle([70, 70, 70 + cw + 48, 116], 23, fill=BAND)
    d.text((94, 93), "Project", font=chip, fill="#284c1f", anchor="lm")
    text_w = px - 14 - 70 - 40
    for size in (64, 58, 52, 46):
        tf = font(size, 800)
        lines = wrap(d, title, tf, text_w)
        if len(lines) <= 3:
            break
    y = 150
    for i, line in enumerate(lines):
        d.text((70, y), line, font=tf, fill=ACCENT if i == len(lines) - 1 else INK)
        y += round(size * 1.12)

    d.text((70, 555), "Shivaye Modi  ·  " + topics, font=font(26, 700), fill=INK, anchor="lm")
    d.text((W - 70, 555), "shivayemodi.github.io", font=font(24, 600), fill=ACCENT, anchor="rm")
    card.save(f"{OUT}/{page}.jpg", "JPEG", quality=86, optimize=True)
    print(f"{OUT}/{page}.jpg")
