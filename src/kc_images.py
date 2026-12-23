import glob, io, json, os, subprocess, sys, tempfile
from PIL import Image

BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, '..', 'images', 'champions')
DPI = 240


def save(im, name, q=84):
    im.save(os.path.join(OUT, name + '.webp'), quality=q, method=6)


def photo(pdf, page, tmp):
    rows = subprocess.run(['pdfimages', '-list', '-f', str(page), '-l', str(page), pdf], capture_output=True, text=True, check=True).stdout.splitlines()[2:]
    rows = [r.split() for r in rows]
    best = None
    for a, b in zip(rows, rows[1:]):
        if a[2] == 'image' and b[2] == 'smask' and a[5] in ('rgb', 'icc') and int(a[3]) * int(a[4]) > 60000:
            best = best or (int(a[1]), int(b[1]))
    if not best:
        return None
    root = os.path.join(tmp, 'p%d' % page)
    subprocess.run(['pdfimages', '-png', '-f', str(page), '-l', str(page), pdf, root], check=True)
    im = Image.open('%s-%03d.png' % (root, best[0])).convert('RGB')
    mask = Image.open('%s-%03d.png' % (root, best[1])).convert('L')
    out = Image.new('RGB', im.size, 'black')
    out.paste(im, (0, 0), mask)
    box = mask.point(lambda v: 255 if v > 24 else 0).getbbox()
    return out.crop(box) if box else out


def main(pdf, cid):
    data = json.load(open(os.path.join(BASE, 'kc_units.json'), encoding='utf-8'))
    comp = next(c for c in data['companies'] if c['id'] == cid)
    os.makedirs(OUT, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['pdftoppm', '-r', str(DPI), '-png', pdf, os.path.join(tmp, 'c')], check=True)
        pages = [Image.open(f).convert('RGB') for f in sorted(glob.glob(os.path.join(tmp, 'c-*.png')))]
        names = [u['id'] for u in comp['units']] + [cid + '-orders']
        if len(pages) != 2 * len(names):
            raise SystemExit('expected %d pages (front and back per unit, then the orders), got %d' % (2 * len(names), len(pages)))
        for i, n in enumerate(names):
            save(pages[2 * i], n + '-front')
            save(pages[2 * i + 1], n + '-back')
            if i < len(comp['units']) and not comp['units'][i].get('pic'):
                ph = photo(pdf, 2 * i + 1, tmp)
                if ph:
                    save(ph, n)
                else:
                    print('no photo found on the card of', n)
        w, h = pages[-2].size
        for i, y in enumerate((0.366, 0.502, 0.634)):
            save(pages[-2].crop((round(w * .05), round(h * (y - .05)), round(w * .1), round(h * (y + .05)))), '%s-order-%d' % (cid, i + 1), 90)


if __name__ == '__main__':
    main(*sys.argv[1:3])
