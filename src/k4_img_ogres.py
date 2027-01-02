import os
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import blackbg
from k4_img_basileans import OUT, flat, holes
from k4_img_dwarfs import biggest

COMPANY = 'kings-of-war-champions-arokamorra-company-contents.webp'
CHARIOTS = 'MGKWH306-KoW-Ogres-2022-Chariots-Regiment.jpg'
SET = 'vanguard-ogre-warband-set.png'
PICS = {
    'matriarch': 'Ogre-Matriarch-isolated.png',
    'warlord': ('ogrewarlnew.webp', (0, 0, 690, 1000)),
    'nomagarok': 'Ogre-Mega-Army6.jpeg',
    'grokagamok': 'PAL00421.jpg',
    'warlord-on-chariot': 'Ogre-Captain-Battle-Standard-Bearer-on-Chariot.jpeg',
    'the-big-deal': 'ogres-mammoth-isolated-1.webp',
    'paymaster': 'VAN-Ogre-Quartermaster-isolated.png',
    'ogre-warlock': 'PAL00211.jpg',
    'boomer-sergeant': 'Ogre-Boomer-Sergeant-isolated.png',
    'sergeant': 'ogre-sgt-3.webp',
    'berserker-bully': 'Ogre-Berserker-Bully-isolated.jpg',
    'arokamorra': 'kings-of-war-champions-arokamorra.webp',
    'red-goblins': 'KoW-Goblin-infantry-spitter-right-isolated_WEB.png',
    'warriors': ('KoW-Ogre-Warriors-Regiment-with-upgrades-isolated_WEB.png', (656, 280, 1000, 740)),
    'boomers': (SET, (640, 330, 960, 640)),
    'hunters': ('ogre-hunters-square-webp.webp', (660, 320, 980, 720)),
    'red-goblin-scouts': 'Goblin-Fleabag-Riders.jpeg',
    'red-goblin-scout-sniffs': 'Goblin-Fleabag-Rider-Sniff-Regiment.jpeg',
    'shooters': (SET, (565, 680, 940, 990)),
    'berserker-braves': '@vanguard/ogres-berserker-brave.webp',
    'boomer-chariots': CHARIOTS,
    'warrior-chariots': CHARIOTS,
    'siege-breakers': 'Ogre-Siege-Breaker.png',
    'red-goblin-biggit': 'Ogre-Red-Goblin-Biggit-e1453992155716.jpg',
    'crocodog-pack': '*kw-ogre-crocodogs.png',
    'red-goblin-blaster': 'Red-Goblin-Blaster1.jpg',
    'red-goblin-slasher': '=KoW-Goblin-Slasher-colour-shot_WEB.jpg',
    'giant': 'KOW-Giant.jpeg',
    'mammoth': 'ogres-mammoth-isolated-2.webp',
    'bruisers': (COMPANY, (20, 560, 514, 800)),
    'korroka-and-kurruka': (COMPANY, (230, 360, 700, 566)),
    'garomakak': (COMPANY, (536, 400, 960, 715)),
}
WIPE = {
    'boomers': [(630, 320), (697, 320), (697, 430), (630, 430)],
    'shooters': [(560, 675), (680, 675), (680, 735), (560, 735)],
    'bruisers': [(20, 500), (514, 500), (514, 556), (385, 578), (300, 566), (240, 546), (20, 536)],
    'korroka-and-kurruka': [(230, 360), (292, 360), (292, 420), (230, 420)],
    'garomakak': [(530, 395), (693, 395), (693, 532), (530, 554)],
}
WHITE = {'warlord-on-chariot', 'red-goblin-scouts', 'red-goblin-scout-sniffs', 'red-goblin-blaster'}


def nowhite(im):
    a = np.asarray(im).copy()
    lab, n = nd.label(a.min(2) > 225)
    sz = nd.sum(np.ones(lab.shape), lab, range(1, n + 1))
    a[nd.binary_dilation(np.isin(lab, np.where(sz > 12)[0] + 1), iterations=2)] = 0
    return Image.fromarray(a)


def main(src, only):
    for k, v in PICS.items():
        if only and k not in only:
            continue
        f, box = v if isinstance(v, tuple) else (v, None)
        raw, many = f[0] == '=', f[0] == '*'
        im = Image.open(os.path.join(OUT, '..', f[1:]) if f[0] == '@' else os.path.join(src, f.lstrip('=*')))
        if k in WIPE:
            clear = im.mode == 'RGBA'
            im = im if clear else im.convert('RGB')
            ImageDraw.Draw(im).polygon(WIPE[k], fill=(0, 0, 0, 0) if clear else (255, 255, 255))
        im = im.crop(box) if box else im
        if not raw:
            if im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 250:
                im = flat(im)
            else:
                tmp = os.path.join(src, '_tmp.png')
                im.convert('RGB').save(tmp)
                blackbg.run(tmp, tmp)
                im = holes(Image.open(tmp).convert('RGB'))
            im = im.convert('RGB') if many else biggest(im.convert('RGB'))
            im = nowhite(im) if k in WHITE else im
            b = im.convert('L').point(lambda x: 255 if x > 24 else 0).getbbox()
            p = 14
            im = im.crop((max(0, b[0] - p), max(0, b[1] - p), min(im.width, b[2] + p), min(im.height, b[3] + p)))
        im.thumbnail((620, 620), Image.LANCZOS)
        im.convert('RGB').save(os.path.join(OUT, f'ogres-{k}.webp'), quality=82, method=6)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
