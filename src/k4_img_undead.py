import os
import sys
from PIL import Image, ImageDraw
import blackbg
from k4_img_basileans import OUT, flat, holes
from k4_img_dwarfs import biggest

VG = 'VAN-Undead-{}-isolated_WEB.png'
PICS = {
    'ziunok-iceblood': VG.format('Arkosaur-Necromancer'),
    'vampire-lord': 'Vampire-Lord.jpeg',
    'barrow-wight': VG.format('Barrow-Wight'),
    'lady-ilona': 'lady-ilona.jpg',
    'vampire-lord-on-undead-pegasus': 'Vampire-on-Undead-Pegasus.jpeg',
    'revenant-king-on-undead-winged-giant-wyrm': 'Revenant-King-on-Undead-Wyrm.jpeg',
    'revenant-king-on-undead-giant-wyrm': 'Revenant-King-on-Undead-Wyrm1.jpeg',
    'vampire-lord-on-undead-dragon': 'Vampire-Lord-on-Undead-Dragon.jpeg',
    'necromancer': 'Necromancer.jpeg',
    'army-standard-bearer': 'Undead-Army-Standard-Bearer.jpeg',
    'crypt-gouger': VG.format('Crypt-Gouger'),
    'revenant-king': 'Revenant-King.jpeg',
    'lykanis': 'Lykanis.jpeg',
    'skeleton-archers': VG.format('Skeleton-Archer'),
    'skeleton-warriors': VG.format('Skeleton-with-hammer'),
    'zombies': VG.format('Zombie-A'),
    'ghouls': VG.format('Ghoul-with-claw'),
    'revenants': 'Revenant-Regiment.jpeg',
    'revenant-cavalry': ('Revenant-Cavalry1.jpeg', (757, 240, 925, 765)),
    'wraiths': 'Wraiths-Troop1.jpeg',
    'soul-reaver-infantry': 'Soul-Reaver-Infantry-Troop1.jpeg',
    'zombie-trolls': ('Zombie-Troll-Regiment.jpeg', (85, 325, 396, 672)),
    'werewolves': 'Werewolves-Regiment1.jpeg',
    'wights': ('Wights-Regiment.jpeg', (325, 220, 610, 745)),
    'soul-reaver-cavalry': ('Soul-Reaver-Cavalry-Troop.jpeg', (100, 170, 276, 705)),
    'goreblight': VG.format('Goreblight'),
    'balefire-catapult': 'Balefire-Catapult.jpeg',
}
WIPE = {
    'wights': [(300, 380, 366, 760)],
    'zombie-trolls': [(366, 585, 400, 675), (364, 320, 400, 482)],
    'soul-reaver-cavalry': [(243, 600, 280, 710)],
}


def main(src, only):
    for k, v in PICS.items():
        if only and k not in only:
            continue
        f, box = v if isinstance(v, tuple) else (v, None)
        im = Image.open(os.path.join(src, f))
        if im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 250:
            im = flat(im)
        else:
            im = im.convert('RGB')
            for q in WIPE.get(k, []):
                ImageDraw.Draw(im).rectangle(q, fill=(255, 255, 255))
            im = im.crop(box) if box else im
            tmp = os.path.join(src, '_tmp.png')
            im.save(tmp)
            blackbg.run(tmp, tmp)
            im = holes(Image.open(tmp).convert('RGB'))
        im = biggest(im)
        b = im.convert('L').point(lambda x: 255 if x > 24 else 0).getbbox()
        p = 14
        im = im.crop((max(0, b[0] - p), max(0, b[1] - p), min(im.width, b[2] + p), min(im.height, b[3] + p)))
        im.thumbnail((620, 620), Image.LANCZOS)
        im.save(os.path.join(OUT, f'undead-{k}.webp'), quality=82, method=6)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
