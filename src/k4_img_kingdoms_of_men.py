import os
import sys
from PIL import Image
import blackbg
from k4_img_basileans import OUT, flat, holes
from k4_img_dwarfs import biggest

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'images')
HEROES = 'Dungeon-Adventures-Dungeon-Heroes-minis.jpg'
PICS = {
    'baron': '@vanguard/kom-leader-of-men.webp',
    'duke': 'va-basilean-sergeant-isolated.png',
    'agitator': ('@kowh/celts.webp', (0, 0, 118, 236)),
    'the-captain': '@kowh/general.webp',
    'duke-on-great-winged-beast': 'basilean-high-paladin-on-dragon-2026-isolated.webp',
    'army-standard-bearer': 'kings-of-war-xirkaali-lieutenant-left-facing.webp',
    'wizard': (HEROES, (0, 0, 288, 470)),
    'hero': '@kowh/hero.webp',
    'hero-on-winged-beast': 'halfling-general-on-winged-aralez-isolated.webp',
    'shield-wall': '@kowh/pavise.webp',
    'bowmen': ('@kowh/english-models.webp', (180, 0, 330, 240)),
    'militia-mob': '@kowh/fanatics.webp',
    'polearms': 'KoW-Basilean-Arbalest-Crew-isolated-right.png',
    'knights': '@kowh/templar.webp',
    'halfling-braves': '@vanguard/halflings-halfling-brave.webp',
    'fanatics': '@kowh/celts.webp',
    'foot-guard': '@pannithor/kb-anthonious.webp',
    'halfling-poachers': '@vanguard/halflings-poacher.webp',
    'dogs-of-war': '@kowh/landsknechts.webp',
    'light-cavalry': '@pannithor/kb-sergeant.webp',
    'chariots': '@kowh/boudicca.webp',
    'beast-knights': '@pannithor/kb-aralez-rider.webp',
    'assassin': 'MAGNILDE.jpeg',
    'shrine': 'Armada-Basilean-Sky-Altar-isolated.jpg',
    'giant': 'KOW-Giant.jpeg',
    'mammoth': 'northern-alliance-mammoth-isolated-1.webp',
    'ballista': '@kowh/bolt-thrower.webp',
    'halfling-volley-gun': ('kow4-halfling-war-engines-iso-2.webp', (240, 90, 850, 470)),
    'siege-artillery': '@kowh/stone-thrower.webp',
    'cannon': '@kowh/cannon.webp',
}


def main(src, only):
    for k, v in PICS.items():
        if only and k not in only:
            continue
        f, box = v if isinstance(v, tuple) else (v, None)
        own = f.startswith('@')
        im = Image.open(os.path.join(ROOT, f[1:]) if own else os.path.join(src, f))
        im = im.crop(box) if box else im
        clear = im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 250
        if clear:
            im = flat(im)
        elif own:
            im = im.convert('RGB')
        else:
            tmp = os.path.join(src, '_tmp.png')
            im.convert('RGB').save(tmp)
            blackbg.run(tmp, tmp)
            im = holes(Image.open(tmp).convert('RGB'))
        if not own or box:
            im = biggest(im)
            b = im.convert('L').point(lambda x: 255 if x > 24 else 0).getbbox()
            p = 14
            im = im.crop((max(0, b[0] - p), max(0, b[1] - p), min(im.width, b[2] + p), min(im.height, b[3] + p)))
        im.thumbnail((620, 620), Image.LANCZOS)
        im.save(os.path.join(OUT, f'kingdoms-of-men-{k}.webp'), quality=82, method=6)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
