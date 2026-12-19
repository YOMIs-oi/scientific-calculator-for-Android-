from PIL import Image, ImageDraw, ImageFilter
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'icons')
os.makedirs(OUT, exist_ok=True)

S = 2048
BG_TOP = (33, 36, 43)
BG_BOTTOM = (15, 17, 21)
CREAM = (246, 238, 223, 255)
INK = (25, 27, 31, 255)
RED = (218, 55, 45, 255)
RED_DARK = (143, 27, 25, 255)


def P(v):
    return round(v * 2)


def mask_round(box, radius):
    m = Image.new('L', (S, S), 0)
    ImageDraw.Draw(m).rounded_rectangle([P(box[0]), P(box[1]), P(box[2]), P(box[3])], radius=P(radius), fill=255)
    return m


img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
for y in range(S):
    t = y / (S - 1)
    c = tuple(round(BG_TOP[i] * (1 - t) + BG_BOTTOM[i] * t) for i in range(3)) + (255,)
    d.line([(0, y), (S, y)], fill=c)

# One continuous key outline.
BOX = (130, 100, 894, 924)
R = 112
full_mask = mask_round(BOX, R)
red_region = Image.new('L', (S, S), 255)
red_region_mask = Image.new('L', (S, S), 0)
rd = ImageDraw.Draw(red_region_mask)
rd.rectangle([P(130), P(514), P(894), P(924)], fill=255)
red_mask = Image.composite(red_region, Image.new('L', (S, S), 0), full_mask)
red_mask = Image.composite(red_region_mask, Image.new('L', (S, S), 0), red_mask)

# Soft shadow below the whole key.
shadow = Image.new('RGBA', (S, S), (0, 0, 0, 0))
ImageDraw.Draw(shadow).rounded_rectangle([P(130), P(112), P(894), P(938)], radius=P(R), fill=(0, 0, 0, 140))
img = Image.alpha_composite(img, shadow.filter(ImageFilter.GaussianBlur(P(20))))
d = ImageDraw.Draw(img)

# Bottom lip, then one continuous body (cream top + red bottom).
d.rounded_rectangle([P(130), P(112), P(894), P(938)], radius=P(R), fill=RED_DARK)
d.rounded_rectangle([P(130), P(100), P(894), P(926)], radius=P(R), fill=CREAM)
img.paste(RED, (0, 0), red_mask)
d = ImageDraw.Draw(img)

# Gentle opaque highlight on the upper edge of the single key.
d.rounded_rectangle([P(164), P(126), P(860), P(178)], radius=P(28), fill=(253, 247, 234, 255))

# √ on the upper cream half.
root_pts = [(235, 335), (335, 405), (455, 195), (775, 195)]
root_w = 38
d.line([(P(x), P(y)) for x, y in root_pts], fill=INK, width=P(root_w), joint='curve')
for x, y in root_pts:
    d.ellipse([P(x - root_w / 2), P(y - root_w / 2), P(x + root_w / 2), P(y + root_w / 2)], fill=INK)

# = on the lower red half.
for y in (662, 766):
    d.rounded_rectangle([P(350), P(y), P(674), P(y + 56)], radius=P(28), fill=CREAM)

# Subtle opaque highlight on the red half.
d.rounded_rectangle([P(160), P(548), P(864), P(592)], radius=P(24), fill=(232, 74, 63, 255))

# 1024 master plus PWA/launcher sizes.
img.resize((1024, 1024), Image.LANCZOS).save(os.path.join(OUT, 'icon-1024.png'))
for size in (512, 192):
    img.resize((size, size), Image.LANCZOS).save(os.path.join(OUT, f'icon-{size}.png'))
    print('wrote', os.path.join(OUT, f'icon-{size}.png'))
