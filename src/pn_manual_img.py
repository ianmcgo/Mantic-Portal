import json, os, subprocess, sys, tempfile
from PIL import Image

BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, '..', 'images', 'pannithor')
OFFSET = {'A': 70, 'B': 45, 'F': 0}

PICS = [
    ('basileans', 'basileans-rb', 'Basilean fleet on the water', 'A', [9], (0.02, 0.02, 0.98, 0.98)),
    ('empire-of-dust', 'empire-of-dust-rb', 'Empire of Dust fleet', 'A', [15], (0.02, 0.02, 0.98, 0.98)),
    ('dwarfs', 'dwarfs-rb', 'Dwarf fleet', 'A', [19], (0.02, 0.02, 0.98, 0.98)),
    ('orcs', 'orcs-rb', 'Orc shipwright\'s plans for a war hulk', 'A', [12, 13], (0.02, 0.03, 0.98, 0.97)),
    ('black-tusk', 'black-tusk', 'Orc and Basilean ships clash', 'A', [24, 25], (0.02, 0.50, 0.98, 0.98)),
    ('naval-history-of-pannithor', 'naval-history-of-pannithor', 'A busy Pannithor harbour', 'A', [4, 5], (0.02, 0.02, 0.98, 0.98)),
    ('line-of-battle', 'line-of-battle', 'Fleets clash in line of battle', 'F', [11, 12], (0.02, 0.02, 0.98, 0.98)),
    ('assault-on-therennia-adar', 'assault-on-therennia-adar', 'Ships and airships attack an Elf city', 'B', [17, 18], (0.02, 0.02, 0.98, 0.98)),
    ('life-at-sea', 'life-at-sea', 'Boarding fight on a ship\'s deck', 'B', [11, 12], (0.02, 0.02, 0.98, 0.98)),
]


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
            bp = [n + OFFSET[key] for n in pages]
            src = 'Armada rulebook (Mantic Games), ' + ('p. ' + str(bp[0]) if len(bp) == 1 else f'pp. {bp[0]}-{bp[-1]}')
            entry = ['images/pannithor/' + name + '.webp', cap, src]
            cur = [e for e in imgs.get(slug, []) if e[0] != entry[0]]
            imgs[slug] = cur + [entry]
    json.dump(imgs, open(ip, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main({'A': sys.argv[1], 'B': sys.argv[2], 'F': sys.argv[3]})
