"""Small previews for lists, chips and the Gallery:  python tools/thumbs.py
Writes assets/thumb/<name>.webp (longest side 420px) for every picture in assets/art that has none or is newer,
and the opening painting's web sizes. Needs Pillow; the site itself needs nothing. Originals are never touched."""
import os, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
ART, OUT = os.path.join(ROOT, "assets", "art"), os.path.join(ROOT, "assets", "thumb")
os.makedirs(OUT, exist_ok=True)
def rgb(im):
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA"); bg = Image.new("RGBA", im.size, (16, 12, 24, 255)); im = Image.alpha_composite(bg, im)
    return im.convert("RGB")
def one(f):
    src, dst = os.path.join(ART, f), os.path.join(OUT, os.path.splitext(f)[0] + ".webp")
    if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src): return 0
    with Image.open(src) as im:
        im = rgb(im); im.thumbnail((420, 420), Image.LANCZOS); im.save(dst, "WEBP", quality=76, method=4)
    return 1
files = sorted(f for f in os.listdir(ART) if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp")))
stems = {}
for f in files: stems.setdefault(os.path.splitext(f)[0], []).append(f)
clash = {k: v for k, v in stems.items() if len(v) > 1}
if clash: print("same name, two files:", clash); sys.exit(1)
with ThreadPoolExecutor(4) as ex: n = sum(ex.map(one, files))
hero = os.path.join(ROOT, "assets", "hero-creation.png")
if os.path.exists(hero):
    with Image.open(hero) as im:
        im = rgb(im)
        for w in (1920, 960): im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(os.path.join(ROOT, "assets", f"hero-creation-{w}.webp"), "WEBP", quality=82, method=5)
        im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS).save(os.path.join(ROOT, "assets", "hero-creation-share.jpg"), "JPEG", quality=84)
size = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
print(f"{n} made, {len(files)} pictures, previews total {size/1e6:.1f} MB")
