import json, os, subprocess, sys, tempfile
from PIL import Image

BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, '..', 'images', 'pannithor')
FULL = (0, 0, 1, 1)

PICS = [
    ('seas-aflame', 'seas-aflame-cover', 'Seas Aflame cover: a goblin Winggit over a sea battle', 'B', [1], FULL),
    ('seas-aflame', 'seas-aflame-fleets', 'Ships, fliers and a fort from the second wave on the tabletop', 'B', [5, 6], (0, 0.41, 1, 0.985)),
    ('basilean-phoenix', 'basilean-phoenix-sa', 'A Basilean Phoenix and a goblin Winggit clash above the Spartha coast', 'B', [8], (0, 0.62, 1, 0.93)),
    ('winggit', 'winggit-sa', 'A Basilean Phoenix and a goblin Winggit clash above the Spartha coast', 'B', [8], (0, 0.62, 1, 0.93)),
    ('coastal-defences', 'coastal-defences', 'Ships attack a coastal fortress in a storm', 'B', [11, 12], FULL),
    ('twilight-kin', 'twilight-kin-sa', 'Twilight Kin corsairs and orc pirates race to plunder a drifting Basilean convent-ship', 'B', [23], (0.08, 0.1, 0.93, 0.92)),
    ('dwarfs', 'dwarfs-sa', 'Dwarf marines brace against an Ahmunite bombardment', 'A', [2], (0.07, 0.5, 0.93, 0.92)),
    ('balance-of-power', 'balance-of-power', 'Red-sailed and white-sailed fleets clash among ice floes', 'A', [7, 8], FULL),
    ('twilight-kin', 'twilight-kin-cove', 'A Twilight Kin ship in a cliffside harbour', 'A', [21, 22], FULL),
    ('mantica', 'mantica-sa-map', 'Map of Pannithor from Seas Aflame', 'A', [23, 24], FULL),
    ('on-dread-tides', 'on-dread-tides', 'A gryphon rider fights a two-headed drake', 'A', [25], (0, 0.5, 1, 0.99)),
    ('sorcery-of-the-seas', 'sorcery-of-the-seas', 'Spells and cannon fire between warships', 'A', [29], (0, 0.47, 1, 0.99)),
    ('salamanders', 'salamanders-sa', 'Fan-sailed ships under a smoking volcano (line art)', 'A', [33, 34], FULL),
    ('winggit', 'winggit-sa-2', 'A goblin Winggit dives on a fleet', 'A', [48], FULL),
]


def book_page(key, n):
    if key == 'A':
        return n + 23
    return n - 1 if n <= 18 else n - 2


def page(pdf, n, tmp):
    stem = os.path.join(tmp, f'p{n}')
    subprocess.run(['pdftoppm', '-r', '150', '-f', str(n), '-l', str(n), '-png', '-singlefile', pdf, stem], check=True)
    return Image.open(stem + '.png').convert('RGB')


def main(pdfs):
    ip = os.path.join(BASE, 'pannithor_images.json')
    imgs = json.load(open(ip, encoding='utf-8'))
    with tempfile.TemporaryDirectory() as tmp:
        for slug, name, cap, key, pages, box in PICS:
            ims = [page(pdfs[key], n, tmp) for n in pages]
            w = sum(i.width for i in ims)
            h = max(i.height for i in ims)
            sheet = Image.new('RGB', (w, h))
            x = 0
            for i in ims:
                sheet.paste(i, (x, 0))
                x += i.width
            l, t, r, b = box
            sheet = sheet.crop((int(l * w), int(t * h), int(r * w), int(b * h)))
            lim = 960 if len(pages) > 1 else 720
            if sheet.width > lim:
                sheet = sheet.resize((lim, round(sheet.height * lim / sheet.width)), Image.LANCZOS)
            sheet.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=86)
            bp = [book_page(key, n) for n in pages]
            where = 'cover' if bp == [0] else ('p. ' + str(bp[0]) if len(bp) == 1 else f'pp. {bp[0]}-{bp[-1]}')
            entry = ['images/pannithor/' + name + '.webp', cap, 'Armada: Seas Aflame (Mantic Games), ' + where]
            cur = [e for e in imgs.get(slug, []) if e[0] != entry[0]]
            imgs[slug] = cur + [entry]
    json.dump(imgs, open(ip, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main({'A': sys.argv[1], 'B': sys.argv[2]})
