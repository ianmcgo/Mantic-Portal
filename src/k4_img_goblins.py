import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import blackbg
from k4_img_basileans import OUT, flat, holes
from k4_img_dwarfs import biggest

BOX = 'kings-of-war-champions-grunk-blackclaw-box-contents.webp'
CHARIOT = 'KoW-Goblin-Chariot-Regiment-2022-right-isolated_WEB.png'
ART = {'groany-snark', 'goblin-slasher'}
PICS = {
    'king': 'Goblin-Heroes3.jpeg',
    'groany-snark': ('groany.jpg', (180, 30, 835, 620)),
    'grupp-longnail': 'KoW-Grupp-Longnail-Halpi-goblin-hero-isolated_WEB.png',
    'kuzlo-and-madfall': 'VAN_Kuzlo-and-Madfall-isolated.png',
    'king-on-chariot': CHARIOT,
    'caelbog': 'giant-2.jpg',
    'wiz': 'Goblin-Heroes2.jpeg',
    'flaggit': 'Goblin-Heroes1.jpeg',
    'biggit': 'Ogre-Red-Goblin-Biggit-e1453992155716.jpg',
    'stinggit': 'VAN_goblin-stinggit-isolated.jpg',
    'troll-bruiser': 'Troll-Bruiser.jpeg',
    'grunk-blackclaw': 'kings-of-war-champions-grunk-blackclaw-iso-nobg.webp',
    'rabble': 'KoW-Goblin-infantry-rabble-left-isolated_WEB.png',
    'spitters': 'KoW-Goblin-infantry-spitter-right-isolated_WEB.png',
    'sharpsticks': 'KoW-Goblin-infantry-sharpstick-right-isolated_WEB.png',
    'luggit-gang': 'KoW-Goblin-Luggits-troop-isolated_WEB.jpg',
    'fleabag-riders': 'Goblin-Fleabag-Riders.jpeg',
    'trolls': ('troll-three-isolated.jpg', (0, 300, 418, 740)),
    'mawbeast-pack': 'KoW-Goblin-infantry-mawbeast-left-isolated_WEB.png',
    'fleabag-rider-sniffs': 'Goblin-Fleabag-Rider-Sniff-Regiment.jpeg',
    'fleabag-chariots': CHARIOT,
    'mincer-mob': 'KoW-Goblin-Mincer-2022-right-isolated_WEB.png',
    'banggit': 'va-goblin-banggit-1.png',
    'winggit': 'va-goblin-winggit-based.png',
    'goblin-blaster': 'Red-Goblin-Blaster1.jpg',
    'goblin-slasher': ('KoW-Goblin-Slasher-colour-shot_WEB.jpg', (115, 160, 1000, 925)),
    'giant': 'KOW-Giant.jpeg',
    'sharpstick-thrower': 'Sharpstick-Thrower1.jpeg',
    'big-rocks-thrower': 'Big-Rocks-Thrower1.jpeg',
    'mawpup-launcher': 'va-goblin-mawpup-launcher-1-e1732879918123.png',
    'war-trombone': 'Goblin-War-Trombone.jpeg',
    'grunks-grinder': (BOX, (60, 440, 519, 692)),
    'grunks-jabbers': (BOX, (519, 470, 975, 752)),
    'grunks-stabbers': (BOX, (0, 692, 490, 970)),
}


def top(im):
    a = np.asarray(im).copy()
    lab, n = nd.label(nd.binary_dilation(a.max(2) > 26, iterations=2))
    a[lab != nd.sum(np.ones(lab.shape), lab, range(1, n + 1)).argmax() + 1] = 0
    return Image.fromarray(a)


def main(src, only):
    for k, v in PICS.items():
        if only and k not in only:
            continue
        f, box = v if isinstance(v, tuple) else (v, None)
        im = Image.open(os.path.join(src, f))
        im = im.crop(box) if box else im
        if k in ART:
            im = im.convert('RGB')
            im.thumbnail((620, 620), Image.LANCZOS)
            im.save(os.path.join(OUT, f'goblins-{k}.webp'), quality=82, method=6)
            continue
        if im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 250:
            im = flat(im)
        else:
            tmp = os.path.join(src, '_tmp.png')
            im.convert('RGB').save(tmp)
            blackbg.run(tmp, tmp)
            im = holes(Image.open(tmp).convert('RGB'))
        im = biggest(im)
        if k.startswith('grunks-'):
            im = top(im)
        b = im.convert('L').point(lambda x: 255 if x > 24 else 0).getbbox()
        p = 14
        im = im.crop((max(0, b[0] - p), max(0, b[1] - p), min(im.width, b[2] + p), min(im.height, b[3] + p)))
        im.thumbnail((620, 620), Image.LANCZOS)
        im.save(os.path.join(OUT, f'goblins-{k}.webp'), quality=82, method=6)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
