import os
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
import blackbg
from k4_img_basileans import OUT, flat, holes
from k4_img_dwarfs import biggest

P = 'kings-of-war-xirkaali-'
COMPANY = 'champions-xorxoi-warband-contents.webp'
SHUUGCH = P + 'witch-hunter-shuugch-isolated-front-right-facing.webp'
LION = 'kings-of-war-lionsnarl-cavalry-isolated-right-facing.webp'
BROTHERS = P + 'yan-brotherhood-and-chakrams-brotherhood-right-facing.webp'
PICS = {
    'matriarch': P + 'matriarch-isolated-right-facing.webp',
    'witch-hunter-shuugch': SHUUGCH,
    'khulan-kaiju-slayer': ('xirkaali-khulan.png', (70, 92, 680, 665)),
    'baidar-witch-eater': ('xirkaali-baidar.png', (165, 85, 745, 665)),
    'beastmaster': P + 'beastmaster-front-facing.webp',
    'lieh-lung': ('xirkaali-lieh-lung.png', (210, 85, 560, 680)),
    'siegemaster': P + 'siegemaster-isolated-front-facing.webp',
    'witch-hunter': P + 'witch-hunter-isolated-front-facing.webp',
    'xorxoi-prowlmaster': P + 'xorxoi-prowlmaster-front-facing-e1770202570188.webp',
    'yan-lieutenant': P + 'lieutenant-left-facing.webp',
    'lionsnarl-prideleader': (LION, (40, 270, 535, 740)),
    'brotherhood-of-yan': BROTHERS,
    'chakrams': P + 'yan-brotherhood-and-chakrams-chakrams-left-facing.webp',
    'warrior-pack': P + 'warrior-pack-or-spearwardens-front-right-facing.webp',
    'spearwardens': P + 'warrior-pack-or-spearwardens-front-facing.webp',
    'plainstalkers': P + 'plainstalkers-isolated-front-facing.webp',
    'witch-hunter-hounds': (SHUUGCH, (400, 300, 900, 760)),
    'yan-vayu-cavalry': 'xirkaali-yan-vayu-cavalry-brotherhood-isolated.webp',
    'yan-warrior-monks': (BROTHERS, (480, 300, 940, 740)),
    'wildfangs': P + 'wildfangs-isolated-front-facing.webp',
    'shaoquan-janissaries': 'xirkaali-shaoquan-janissaries-isolated-2.webp',
    'lionsnarl-cavalry': LION,
    'yan-kite-rider': 'xirkaali-kiterider-isolated-1.webp',
    'witch-cage': 'kings-of-war-witch-cage-isolated-front-facing.webp',
    'shaoquan': 'kings-of-war-shaoquan-isolated-right-facing.webp',
    'gokluu': 'kings-of-war-gokluu-isolated-left-facing.webp',
    'hwathca': P + 'yan-war-engine-rockets-front-facing.webp',
    'khon-bukhan-mortar': P + 'yan-war-engine-cannon-front-facing.webp',
    'the-striking-shadow-fists': (COMPANY, (55, 490, 530, 720)),
    'banner-of-the-broken-spear': (COMPANY, (0, 725, 600, 1000)),
    'bloodhunters': (COMPANY, (495, 410, 1020, 640)),
}
RENDER = ('lieh-lung',)
ASIS = ('khulan-kaiju-slayer', 'baidar-witch-eater')


def cream(im):
    a = np.asarray(im.convert('RGB')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (r > 70) & (r - b < r * 0.34) & (r - g < 24) & (g - r < 14)
    m = ndimage.binary_closing(ndimage.binary_opening(m, iterations=1), iterations=3)
    lab, n = ndimage.label(m)
    m = lab == 1 + np.argmax(ndimage.sum(m, lab, range(1, n + 1)))
    gaps, n = ndimage.label(~m)
    for i, s in enumerate(ndimage.sum(~m, gaps, range(1, n + 1)), 1):
        if s < 500:
            m[gaps == i] = True
    k = Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.9))
    return Image.composite(im.convert('RGB'), Image.new('RGB', im.size), k)


def main(src, only):
    for k, v in PICS.items():
        if only and k not in only:
            continue
        f, box = v if isinstance(v, tuple) else (v, None)
        im = Image.open(os.path.join(src, f))
        im = im.crop(box) if box else im
        if k in ASIS:
            im.convert('RGB').save(os.path.join(OUT, f'xirkaali-{k}.webp'), quality=82, method=6)
            continue
        if k in RENDER:
            im = cream(im)
        elif im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 250:
            im = flat(im)
        else:
            tmp = os.path.join(src, '_tmp.png')
            im.convert('RGB').save(tmp)
            blackbg.run(tmp, tmp)
            im = holes(Image.open(tmp).convert('RGB'))
        im = biggest(im)
        b = im.convert('L').point(lambda x: 255 if x > 24 else 0).getbbox()
        p = 14
        im = im.crop((max(0, b[0] - p), max(0, b[1] - p), min(im.width, b[2] + p), min(im.height, b[3] + p)))
        im.thumbnail((620, 620), Image.LANCZOS)
        im.save(os.path.join(OUT, f'xirkaali-{k}.webp'), quality=82, method=6)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
