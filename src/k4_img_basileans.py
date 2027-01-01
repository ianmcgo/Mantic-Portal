import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import blackbg

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'images', 'kow4')
PICS = {
    'abbess': 'va-basilean-abbess-isolated.png',
    'high-paladin': 'high-paladin-1.webp',
    'samacris-mother-of-phoenixes': 'Samacris-Mother-of-Phoenixes.jpeg',
    'jullius-dragon-of-heaven': 'jullius.jpeg',
    'gnaeus-sallustis': 'gnaeus-sallustis-2026.webp',
    'high-paladin-on-dragon': 'basilean-high-paladin-on-dragon-2026-isolated.webp',
    'bearer-of-the-holy-icon': 'va-basilean-veteran-sergeant-isolated.png',
    'war-priest': ('mgkwb204-kow-basilean-hero-pack-isolated-product-shot-copy.webp', (560, 590, 1060, 1060)),
    'alanis-sallustis': 'kings-of-war-champions-alanis-sallustis-iso-nobg.webp',
    'dictator': 'va-basilean-dictator-isolated.png',
    'aestelle': ('last-light-cover-sq-blog-image.webp', (100, 330, 800, 1030)),
    'ogre-palace-guard-captain': 'va-basilean-ogre-palace-guard-2-isolated.png',
    'ur-elohi': 'basilean-ur-elohi-2026-isolated.webp',
    'orion': ('last-light-cover-sq-blog-image.webp', (800, 180, 1480, 1120)),
    'men-at-arms': 'va-basilean-men-at-arms-spearman-1-isolated.png',
    'men-at-arms-crossbows': 'basilean-men-at-arms-2026-crossbow-troop-isolated.webp',
    'sisterhood-infantry': 'va-basilean-sisterhood-2-isolated.png',
    'paladin-foot-knights': 'foot-paladins-1.webp',
    'paladin-monster-slayers': 'paladin-monster-slayers-horde.webp',
    'gur-panthers': 'va-basilean-gur-panther-isolated.png',
    'sisterhood-scouts': 'va-basilean-sisterhood-scout-2-isolated.png',
    'ogre-palace-guard': 'va-basilean-ogre-palace-guard-1-isolated.png',
    'sisterhood-panther-lancers': 'Sisterhood-Panther-Lancer-Regiment.jpeg',
    'paladin-knights': 'basilean-paladin-knights-regiment-2025-isolated-clipped.webp',
    'order-of-the-abyssal-hunt': 'order-of-the-abyssal-hunt-horde.webp',
    'elohi': 'Elohi-Regiment.jpeg',
    'phoenix': 'KoW-Phoenix-right-isolated_WEB.png',
    'heavy-arbalest': 'kw-basilean-heavy-arbalest-1.png',
}
ART = {'aestelle', 'orion'}


def flat(im):
    im = im.convert('RGBA')
    bg = Image.new('RGBA', im.size, (0, 0, 0, 255))
    bg.alpha_composite(im)
    return bg.convert('RGB')


def holes(im, size=90):
    a = np.asarray(im).copy()
    lab, n = nd.label(a.min(2) >= 249)
    if n:
        sz = nd.sum(np.ones(lab.shape), lab, range(1, n + 1))
        core = np.isin(lab, np.where(sz > size)[0] + 1)
        near = nd.binary_dilation(core, iterations=3) & (a.min(2) > 150)
        a[near | core] = 0
    return Image.fromarray(a)


def main(src):
    for k, v in PICS.items():
        f, box = v if isinstance(v, tuple) else (v, None)
        im = Image.open(os.path.join(src, f))
        if box:
            im = im.crop(box)
        clear = im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 250
        if clear:
            im = flat(im)
        elif k not in ART:
            tmp = os.path.join(src, '_tmp.png')
            im.convert('RGB').save(tmp)
            blackbg.run(tmp, tmp)
            im = holes(Image.open(tmp).convert('RGB'))
        else:
            im = im.convert('RGB')
        if k not in ART:
            b = im.convert('L').point(lambda x: 255 if x > 24 else 0).getbbox()
            p = 14
            im = im.crop((max(0, b[0] - p), max(0, b[1] - p), min(im.width, b[2] + p), min(im.height, b[3] + p)))
        im.thumbnail((620, 620), Image.LANCZOS)
        im.save(os.path.join(OUT, f'basileans-{k}.webp'), quality=82, method=6)
    Image.open(os.path.join(OUT, '..', 'kowh', 'cannon.webp')).save(os.path.join(OUT, 'basileans-cannon.webp'), quality=90)


if __name__ == '__main__':
    main(sys.argv[1])
