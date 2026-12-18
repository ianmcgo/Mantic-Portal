import os, sys, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = 'armada-card'
MAXW = 480


def cutout(src, dst):
    im = Image.open(src).convert('RGB')
    if im.width > MAXW or im.height > MAXW:
        im.thumbnail((MAXW, MAXW), Image.LANCZOS)
    a = np.asarray(im).astype(np.int16)
    dark = (a.sum(2) <= 30).astype(np.uint8) * 255
    m = Image.fromarray(dark).copy()
    w, h = m.size
    border = [(x, 0) for x in range(w)] + [(x, h - 1) for x in range(w)] + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]
    for p in border:
        if m.getpixel(p) == 255:
            ImageDraw.floodfill(m, p, 128)
    zero = (a.sum(2) <= 6).astype(np.uint8) * 255
    core = np.asarray(Image.fromarray(zero).filter(ImageFilter.MinFilter(5))) > 0
    mz = Image.fromarray(zero).copy()
    while True:
        left = np.argwhere(core & (np.asarray(mz) == 255))
        if not len(left):
            break
        y, x = left[0].tolist()
        ImageDraw.floodfill(mz, (x, y), 128)
    bg = (np.asarray(m) == 128) | (np.asarray(mz) == 128)
    ring = (np.asarray(Image.fromarray(bg.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(5))) > 0) & ~bg
    alpha = np.full(bg.shape, 255, np.uint8)
    alpha[bg] = 0
    lum = a.max(2)
    alpha[ring] = np.clip(lum[ring] * 4, 0, 255).astype(np.uint8)
    rgba = np.dstack([a.astype(np.uint8), alpha])
    out = Image.fromarray(rgba)
    box = out.getbbox()
    if box:
        out = out.crop(box)
    out.save(dst, 'WEBP', quality=84, method=6)


def card_path(path):
    return 'images/' + OUT + '/' + os.path.basename(path)


def ensure(base_dir, ar_imgs):
    root = os.path.join(base_dir, '..')
    os.makedirs(os.path.join(root, 'images', OUT), exist_ok=True)
    made = 0
    for fac in ar_imgs.values():
        for ent in fac.values():
            src = os.path.join(root, ent[0])
            dst = os.path.join(root, card_path(ent[0]))
            if os.path.exists(src) and not os.path.exists(dst):
                cutout(src, dst)
                made += 1
    return made


if __name__ == '__main__':
    b = os.path.dirname(os.path.abspath(__file__))
    print('cutouts made:', ensure(b, json.load(open(os.path.join(b, 'ar_images.json'), encoding='utf-8'))))
