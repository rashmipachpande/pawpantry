"""Generates the 600x450 catalog images in public/products/ for the 30 seeded products.
Run: python scripts/make-product-images.py   (needs Pillow and the Windows 'Segoe UI' fonts)
"""
import re, pathlib
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = pathlib.Path(__file__).resolve().parent.parent / "public" / "products"
OUT.mkdir(parents=True, exist_ok=True)
EMO = "C:/Windows/Fonts/seguiemj.ttf"; BOLD = "C:/Windows/Fonts/segoeuib.ttf"; REG = "C:/Windows/Fonts/segoeui.ttf"
W, H = 600, 450

PET = {"dog": ("🐶", (255, 237, 213), (253, 186, 116)), "cat": ("🐱", (237, 233, 254), (196, 181, 253)),
       "bird": ("🦜", (224, 242, 254), (125, 211, 252)), "fish": ("🐠", (204, 251, 241), (94, 234, 212))}
# name -> (pet, category, stage label, icon)
P = [
 ("Puppy Growth Kibble","dog","food","Puppy",None), ("Adult Dog Chicken & Rice","dog","food","Adult",None), ("Senior Dog Joint Care","dog","food","Senior",None),
 ("Kitten Tuna Bites","cat","food","Kitten",None), ("Adult Cat Salmon Mix","cat","food","Adult",None), ("Senior Cat Gentle Digest","cat","food","Senior",None),
 ("Chick Starter Seed Mix","bird","food","Young",None), ("Parrot Fruit & Nut Blend","bird","food","Adult",None), ("Senior Bird Soft Pellets","bird","food","Senior",None),
 ("Fry Micro Flakes","fish","food","Fry",None), ("Tropical Fish Flakes","fish","food","Adult",None), ("Senior Koi Pellets","fish","food","Senior",None),
 ("Rope Tug Toy","dog","toys","All ages","🪢"), ("Squeaky Rubber Ball","dog","toys","All ages","⚽"),
 ("Feather Wand","cat","toys","All ages","🪶"), ("Catnip Mouse Set","cat","toys","All ages","🐭"),
 ("Bird Swing Perch","bird","toys","All ages","🪹"), ("Foraging Bell Toy","bird","toys","All ages","🔔"),
 ("Aquarium Castle Ornament","fish","toys","All ages","🏰"), ("Floating Fish Ball","fish","toys","All ages","🏐"),
 ("Oatmeal Dog Shampoo","dog","grooming","All ages","🧴"), ("Dog Slicker Brush","dog","grooming","All ages","🖌"),
 ("Cat Deshedding Comb","cat","grooming","All ages","🪮"), ("Cat Paw Wipes","cat","grooming","All ages","🐾"),
 ("Bird Bath Spray","bird","grooming","All ages","💦"),
 ("Flea & Tick Drops for Dogs","dog","health","Adult","💧"), ("Cat Hairball Remedy","cat","health","All ages","🌿"),
 ("Bird Vitamin Drops","bird","health","All ages","💊"), ("Aquarium Water Conditioner","fish","health","All ages","🧪"),
 ("Fish Bacteria Starter","fish","health","All ages","🫙"),
]
def slug(s): return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
def font(p, s): return ImageFont.truetype(p, s)
def emoji(img, ch, size, xy):
    f = font(EMO, size); d = ImageDraw.Draw(img); d.text(xy, ch, font=f, embedded_color=True)
def centered_emoji(img, ch, size, cx, cy):
    tmp = Image.new("RGBA", (size * 2, size * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(tmp)
    f = font(EMO, size); bb = d.textbbox((0, 0), ch, font=f, embedded_color=True)
    d.text(((size * 2 - (bb[2] - bb[0])) / 2 - bb[0], (size * 2 - (bb[3] - bb[1])) / 2 - bb[1]), ch, font=f, embedded_color=True)
    img.alpha_composite(tmp, (int(cx - size), int(cy - size)))
def gradient(c1, c2):
    g = Image.new("RGB", (W, H)); px = g.load()
    for y in range(H):
        t = y / (H - 1)
        for x in range(W):
            u = (t * 0.8 + x / (W - 1) * 0.2)
            px[x, y] = tuple(int(c1[i] + (c2[i] - c1[i]) * u * 0.55) for i in range(3))
    return g.convert("RGBA")
def shadow(img, box, blur=14, alpha=70):
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse(box, fill=(60, 40, 20, alpha))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(blur)))
def wrap(d, text, f, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) <= maxw: cur = t
        else: lines.append(cur); cur = w
    lines.append(cur); return lines
def chip(img, text, cx, y, fill, color=(255, 255, 255)):
    d = ImageDraw.Draw(img); f = font(BOLD, 22); w = d.textlength(text, font=f) + 36
    d.rounded_rectangle((cx - w / 2, y, cx + w / 2, y + 40), 20, fill=fill); d.text((cx - w / 2 + 18, y + 3), text, font=f, fill=color)

def food(name, pet, stage):
    e, c1, c2 = PET[pet]; img = gradient(c1, c2); d = ImageDraw.Draw(img)
    shadow(img, (140, 392, 460, 432))
    bx0, by0, bx1, by1 = 165, 28, 435, 410
    dark = tuple(int(v * 0.62) for v in c2); cx = (bx0 + bx1) / 2
    d.rounded_rectangle((bx0, by0 + 18, bx1, by1), 26, fill=(255, 255, 255), outline=dark, width=5)
    d.rounded_rectangle((bx0, by0, bx1, by0 + 44), 14, fill=dark)  # crimped top
    for x in range(bx0 + 12, bx1 - 6, 16): d.line((x, by0 + 6, x, by0 + 38), fill=c2, width=3)
    d.rectangle((bx0 + 3, by1 - 56, bx1 - 3, by1 - 8), fill=dark)  # bottom band
    d.text((cx, by1 - 32), "1 kg · 3 kg · 10 kg", font=font(BOLD, 19), fill=(255, 255, 255), anchor="mm")
    centered_emoji(img, e, 84, cx, by0 + 112)
    d = ImageDraw.Draw(img)
    f = font(BOLD, 25); y = by0 + 168
    for ln in wrap(d, name.replace("&", "and"), f, bx1 - bx0 - 36)[:3]:
        d.text((cx, y), ln, font=f, fill=(40, 30, 25), anchor="mt"); y += 30
    chip(img, f"{stage.upper()} {pet.upper()}", cx, by1 - 106, dark)
    return img.convert("RGB")

def other(name, pet, cat, stage, icon):
    e, c1, c2 = PET[pet]; img = gradient(c1, c2)
    shadow(img, (190, 345, 410, 385))
    d = ImageDraw.Draw(img); d.ellipse((165, 70, 435, 340), fill=(255, 255, 255), outline=c2, width=6)
    centered_emoji(img, icon, 150, 300, 205)
    centered_emoji(img, e, 54, 420, 100)
    d = ImageDraw.Draw(img); d.ellipse((384, 64, 456, 136), outline=c2, width=5)
    dark = tuple(int(v * 0.62) for v in c2)
    chip(img, f"{cat.upper()} · {pet.upper()}", 300, 372, dark)
    return img.convert("RGB")

for name, pet, cat, stage, icon in P:
    im = food(name, pet, stage) if cat == "food" else other(name, pet, cat, stage, icon)
    im.save(OUT / f"{slug(name)}.jpg", quality=88, optimize=True)
print("wrote", len(P), "images to", OUT)

# contact sheet for a quick visual check (not committed)
sheet = Image.new("RGB", (6 * 300, 5 * 225), "white")
for i, (name, *_ ) in enumerate(P):
    t = Image.open(OUT / f"{slug(name)}.jpg").resize((300, 225)); sheet.paste(t, ((i % 6) * 300, (i // 6) * 225))
sheet.save(pathlib.Path(__file__).resolve().parent / "_contact-sheet.png")
