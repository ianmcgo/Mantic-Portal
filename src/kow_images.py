import io, os, subprocess, sys, tempfile
from PIL import Image
import pdfplumber

BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, '..', 'images', 'kow4')
DPI = 300
MAXW = 860

CROPS = [
    ('cover-battle', 3, (0, 0, 420, 595)),
    ('table', 5, (0, 338, 420, 594)),
    ('troops-hordes', 8, (28, 171, 386, 285)),
    ('trident-units', 8, (0, 372, 420, 594)),
    ('arcs', 10, (28, 154, 201, 276)),
    ('midpoints', 10, (28, 413, 201, 535)),
    ('los', 11, (218, 56, 390, 289)),
    ('goblins-ice', 12, (0, 262, 420, 594)),
    ('ogres-ice', 13, (0, 262, 420, 594)),
    ('orders', 14, (25, 407, 391, 563)),
    ('pivot', 15, (0, 368, 420, 585)),
    ('charge-arcs', 16, (25, 361, 200, 525)),
    ('corner', 17, (26, 153, 211, 388)),
    ('multi-1', 18, (213, 134, 386, 251)),
    ('multi-2', 18, (187, 312, 386, 479)),
    ('engaged', 19, (22, 193, 403, 361)),
    ('reform-1', 20, (28, 196, 201, 274)),
    ('reform-2', 20, (215, 261, 384, 529)),
    ('wrap-1', 21, (34, 164, 391, 280)),
    ('wrap-2', 21, (34, 406, 391, 523)),
    ('withdraw', 22, (213, 171, 386, 288)),
    ('charge-engaged', 23, (219, 57, 391, 173)),
    ('obstacle', 24, (252, 474, 348, 556)),
    ('goblins-snow', 25, (0, 420, 420, 575)),
    ('ranged', 27, (18, 285, 403, 515)),
    ('cover-1', 28, (28, 302, 201, 487)),
    ('cover-2', 28, (215, 124, 386, 388)),
    ('cover-3', 29, (54, 57, 180, 235)),
    ('cover-4', 29, (57, 368, 179, 542)),
    ('cover-5', 29, (251, 93, 364, 250)),
    ('cover-6', 29, (248, 307, 367, 465)),
    ('combat', 30, (0, 235, 420, 594)),
    ('split', 31, (51, 364, 190, 499)),
    ('example', 32, (66, 347, 175, 458)),
    ('combat-1', 34, (28, 233, 199, 406)),
    ('combat-2', 34, (215, 233, 386, 406)),
    ('war-engine', 35, (30, 306, 211, 470)),
    ('spell-tokens', 39, (42, 523, 188, 560)),
    ('deployment', 41, (220, 100, 392, 271)),
    ('token-damage', 27, (157, 186, 207, 243)),
    ('token-hindered', 16, (356, 362, 391, 397)),
    ('token-wavering', 33, (352, 157, 392, 198)),
    ('token-devastated', 33, (352, 373, 392, 414)),
    ('human-tribesmen', 9, (37, 346, 77, 402)),
    ('butcher-fleshripper', 9, (36, 454, 77, 498)),
    ('naiad-ensnarers', 8, (180, 416, 418, 497)),
    ('thuul', 8, (158, 478, 366, 561)),
]

UNITS = [
    ('type-chariot', 6, (206, 165, 382, 259)),
    ('type-infantry', 6, (22, 322, 207, 396)),
    ('type-large-infantry', 6, (214, 325, 390, 404)),
    ('type-cavalry', 6, (17, 434, 195, 542)),
    ('type-large-cavalry', 6, (225, 456, 378, 535)),
    ('type-war-engine', 7, (47, 179, 189, 268)),
    ('type-monster', 7, (228, 111, 379, 226)),
    ('type-hero-infantry', 7, (235, 315, 331, 412)),
    ('type-hero-monster', 7, (293, 276, 421, 456)),
    ('type-hero-spirit', 7, (232, 420, 337, 525)),
    ('type-hero-foot', 7, (309, 466, 421, 565)),
]

LORE = [
    ('pannithor-valley', 42, (0, 340, 420, 594)),
    ('good-harbour', 43, (0, 240, 420, 594)),
    ('nature-host', 44, (0, 235, 420, 594)),
    ('abyss-lava', 45, (0, 175, 420, 300)),
]


def render(pdf, n, tmp):
    stem = os.path.join(tmp, 'p%d' % n)
    if not os.path.exists(stem + '.png'):
        subprocess.run(['pdftoppm', '-r', str(DPI), '-f', str(n), '-l', str(n), '-png', '-singlefile', pdf, stem], check=True)
    return Image.open(stem + '.png').convert('RGB')


def cut(im, box):
    k = DPI / 72
    return im.crop(tuple(round(max(0, v) * k) for v in box))


def save(im, folder, name, w=MAXW):
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(os.path.join(folder, name + '.webp'), 'WEBP', quality=84)


def mask_for(page, box):
    best = None
    for im in page.images:
        b = (im['x0'], im['top'], im['x1'], im['bottom'])
        d = sum(abs(a - c) for a, c in zip(b, box))
        if im['stream'].attrs.get('SMask') is not None and (best is None or d < best[0]):
            best = (d, im, b)
    sm = best[1]['stream'].attrs['SMask'].resolve()
    w, h = sm.attrs['Width'], sm.attrs['Height']
    data = sm.get_data()
    if len(data) == w * h:
        m = Image.frombytes('L', (w, h), data)
    else:
        m = Image.open(io.BytesIO(data)).convert('L')
    return m, best[2]


def main(pdf):
    os.makedirs(OUT, exist_ok=True)
    lore = os.path.join(BASE, '..', 'images', 'pannithor')
    with tempfile.TemporaryDirectory() as tmp:
        for name, n, box in CROPS:
            save(cut(render(pdf, n, tmp), box), OUT, name)
        for name, n, box in LORE:
            save(cut(render(pdf, n, tmp), box), lore, 'kow4-' + name, 960)
        a, b = cut(render(pdf, 46, tmp), (27, 56, 420, 563)), cut(render(pdf, 47, tmp), (0, 56, 392, 563))
        sheet = Image.new('RGB', (a.width + b.width, a.height))
        sheet.paste(a, (0, 0))
        sheet.paste(b, (a.width, 0))
        save(sheet, lore, 'kow4-world-map', 1600)
        doc = pdfplumber.open(pdf)
        for name, n, box in UNITS:
            m, b = mask_for(doc.pages[n - 1], box)
            im = cut(render(pdf, n, tmp), b)
            m = m.resize(im.size, Image.LANCZOS)
            black = Image.composite(im, Image.new('RGB', im.size), m)
            bb = m.point(lambda v: 255 if v > 40 else 0).getbbox()
            save(black.crop(bb), OUT, name, 700)


if __name__ == '__main__':
    main(sys.argv[1])
