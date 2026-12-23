import io, os, sys

import pymupdf
from PIL import Image, ImageFilter, ImageDraw

BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, '..', 'images', 'starsaga')
MODELS = {'dulinsky': 1986, 'alyse': 1994, 'devil': 1998, 'ogan': 2002, 'curby': 4834, 'wrath': 2010, 'monarch': 2014, 'koyner': 2018, 'x02a': 2022, 'graves': 2026, 'beast': 6490, 'marine': 2038, 'ranger': 2042, 'victim': 2046, 'tech': 4775, 'guard': 4779}
ART = {'ogan': 751, 'wrath': 5523, 'dulinsky': 773, 'koyner': 815, 'x02a': 829, 'graves': 833, 'guard': 839, 'victim': 853, 'ranger': 861, 'tech': 5495, 'devil': 5700, 'alyse': 3139, 'curby': 3557}
RULES = {'cover': 558, 'explosives': 747, 'flame': 1946, 'terminal': 5334, 'devil-photo': 5133, 'crew': 6012, 'scenery': 6314, 'minimap': 6318, 'dark-map': 6366, 'dark': 7904, 'alyse-face': 7836, 'plague-face': 6486, 'vidcap': 6547, 'vehicle': 6551, 'crew-dark': 3135, 'lineup': 3608, 'plague-photo': 4277, 'mercs-photo': 6740, 'denied': 4820, 'door': 4824, 'device': 4830}
SCENERY = {'table': 2050, 'table2': 2054, 'bench': 2058, 'term': 2062, 'term2': 2066, 'term3': 2070, 'cabinet': 2090, 'cabinet2': 2094, 'tank': 2098, 'locker': 2102, 'ddoor': 2106, 'sdoor': 2110}
TILES = {'tile-hall': 1886, 'tile-cross': 2034, 'tile-blood': 2134, 'tile-lab': 6482, 'tile-room': 4281, 'tile-x': 3612, 'tile-y': 3616}
COUNTERS = {'reinf': 1902, 'reinf-x': 1898, 'casualty': 1906, 'casualty0': 1910, 'xp': 1914, 'damage': 1922, 'lock1': 1926, 'denied': 1930, 'lock2': 1934, 'start': 1942, 'm-red': 1954, 'm-green': 1958, 'm-yellow': 1962, 'm-black': 1966, 'm-blue': 1970, 'm-white': 1974, 'crate': 2078, 'crate2': 2082, 'crate3': 2086, 'sentry': 6201, 'forcefield': 6197, 'dark': 6358, 'charge': 2130}
GEAR = {'medipack': 6205, 'adrenaline': 6203, 'visor': 6207, 'diffraction': 6193, 'shield': 6175, 'console': 6185, 'rifle': 5109}
CROPS = {'components': (3, 30, 37, 438, 230), 'mission-a': (5, 36, 45, 438, 519), 'facing': (7, 36, 300, 234, 446), 'diagonal': (7, 246, 188, 447, 394), 'los': (10, 242, 106, 443, 338), 'template': (9, 242, 499, 441, 673), 'ruler': (9, 31, 400, 235, 558), 'arcs': (27, 29, 417, 228, 592), 'cards': (19, 40, 326, 238, 606), 'dice': (3, 30, 38, 112, 89), 'mercs': (3, 44, 228, 291, 300), 'bosses': (3, 35, 348, 298, 427)}


MASKS = {}


def picture(doc, x):
    if not MASKS:
        MASKS.update({i[0]: i[1] for pg in doc for i in pg.get_images(full=True)})
    p = pymupdf.Pixmap(doc, x)
    if p.colorspace.n != 3:
        p = pymupdf.Pixmap(pymupdf.csRGB, p)
    if p.alpha:
        p = pymupdf.Pixmap(p, 0)
    im = Image.frombytes('RGB', (p.width, p.height), p.samples)
    sm = MASKS.get(x, 0)
    if sm:
        m = pymupdf.Pixmap(doc, sm)
        im.putalpha(Image.frombytes('L', (m.width, m.height), m.samples[::m.n]).resize(im.size))
    return im


def save(im, name, big=0, q=86):
    if im.mode == 'RGBA':
        im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
    if big and max(im.size) < big:
        k = min(3, big / max(im.size))
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 70, 2))
    if max(im.size) > 1100:
        im.thumbnail((1100, 1100), Image.LANCZOS)
    path = os.path.join(OUT, name + '.webp')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, quality=q, method=6)


def main(pdf):
    doc = pymupdf.open(pdf)
    for k, x in MODELS.items():
        save(picture(doc, x), k, 420)
    for k, x in ART.items():
        save(picture(doc, x), k + '-art', 420)
    for k, x in RULES.items():
        save(picture(doc, x), 'rules/' + k)
    for k, x in SCENERY.items():
        save(picture(doc, x), 'play/' + k, 260)
    for k, x in COUNTERS.items():
        save(picture(doc, x), 'play/' + k, 200)
    for k, x in GEAR.items():
        save(picture(doc, x), 'gear/' + k, 260)
    for k, x in TILES.items():
        save(picture(doc, x).convert('RGB'), 'play/' + k)
    for k, (n, *box) in CROPS.items():
        pm = doc[n - 1].get_pixmap(dpi=260, clip=pymupdf.Rect(*box))
        save(Image.open(io.BytesIO(pm.tobytes('png'))).convert('RGB'), 'rules/' + k)


main(sys.argv[1])
