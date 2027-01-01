import os
import sys
from PIL import Image
import blackbg
from k4_img_basileans import OUT, flat, holes
from k4_img_dwarfs import biggest

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'images', 'pannithor')
PICS = {
    'lord': 'Elf-King-Golem.jpg',
    'madriga': 'y_madriga.png',
    'avatar-of-the-green-lady': 'nature-avatar-of-the-green-lady-isolated.webp',
    'dragon-kindred-lord': 'Elf-Dragon-Kindred-Lord.jpeg',
    'army-standard-bearer': 'Elf-Army-Standard-Bearer.jpeg',
    'mage': '6483.1.600.600.FFFFFF.0.jpeg',
    'prince': '1892.1.600.600.FFFFFF.0.jpeg',
    'master-hunter': 'Elf-Master-Hunter.jpeg',
    'drakon-lord': 'z_Elf-Lord-on-Drakon-isolated.png',
    'kindred-archers': 'Elf-Bowmen-Regiment.jpeg',
    'kindred-tallspears': 'y_Tallspear-isolated.png',
    'palace-guard': ('Palace-Guard-Command-Pack1.jpeg', (10, 480, 314, 920)),
    'critters': ('dungeon-adventures-critters-animals-28mm-pvc-contents.webp', (20, 60, 330, 330)),
    'stormwind-cavalry': ('Stormwind-Cavalry-Command-Pack1.jpeg', (0, 290, 360, 830)),
    'kindred-gladestalkers': 'y_Gladestalker-isolated.png',
    'forest-shamblers': 'va-forces-of-nature-forest-shambler.png',
    'air-elementals': 'KoW-Air-Elementals-Regiment-isolated_WEB.png',
    'silverbreeze-cavalry': 'Silverbreeze-Cavalry-e1784733269922.jpeg',
    'drakon-riders': 'KoW-Drakon-Riders-Regiment-2021-isolated_WEB.png',
    'tree-herder': 'Tree-Herder.jpeg',
    'bolt-thrower': 'Elf-Bolt-Thrower.jpeg',
    'dragon-breath': 'Elf-Dragon-Kindred-Lord1.jpeg',
}
WIPE = {'stormwind-cavalry': (309, 350, 360, 460)}
ART = {
    'archwraith': ('y_KOW-sylvan-kin.jpg', (225, 400, 935, 1183)),
    'nimue-waydancer': ('y_KOW-sylvan-kin.jpg', (0, 0, 590, 860)),
    'hunters-of-the-wild': ('z_Elf-Master-Hunter.png', None),
    'forest-warden': (os.path.join(HERE, 'kb-deeproot.webp'), None),
    'therennian-sea-guard': (os.path.join(HERE, 'kb-sea-guard.webp'), None),
}


def save(im, k):
    im.thumbnail((620, 620), Image.LANCZOS)
    im.save(os.path.join(OUT, f'elves-{k}.webp'), quality=82, method=6)


def main(src, only):
    for k, v in PICS.items():
        if only and k not in only:
            continue
        f, box = v if isinstance(v, tuple) else (v, None)
        im = Image.open(os.path.join(src, f))
        im = im.crop(box) if box else im
        if k in WIPE:
            im.paste((255, 255, 255), WIPE[k])
        if im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 250:
            im = flat(im)
        else:
            tmp = os.path.join(src, '_tmp.png')
            im.convert('RGB').save(tmp)
            blackbg.run(tmp, tmp)
            im = holes(Image.open(tmp).convert('RGB'))
        im = biggest(im)
        b = im.convert('L').point(lambda x: 255 if x > 24 else 0).getbbox()
        p = 14
        save(im.crop((max(0, b[0] - p), max(0, b[1] - p), min(im.width, b[2] + p), min(im.height, b[3] + p))), k)
    for k, (f, box) in ART.items():
        if only and k not in only:
            continue
        im = Image.open(os.path.join(src, f))
        im = im.crop(box) if box else im
        save(flat(im), k)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
