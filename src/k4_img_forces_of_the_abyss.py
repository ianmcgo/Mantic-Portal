import os
import sys
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import numpy as np
import blackbg
from k4_img_basileans import OUT, flat, holes
from k4_img_dwarfs import biggest

DENIZENS = 'Dungeon-Adventures-Denizens-of-the-Abyss-minis.jpg'
PICS = {
    'abyssal-warlord': 'Abyssal-Champion1.jpeg',
    'mauti-bu-su': 'MAU.jpeg',
    'basusu-the-vile': 'Basusu-the-Vile.jpeg',
    'teynne': 'teynne-1.webp',
    'archfiend': 'Archfiend-of-the-Abyss.jpeg',
    'lord-of-lies': 'lordoflies-2.webp',
    'harbinger': 'va-abyssal-flamebearer-isolated.png',
    'efreet': 'Efreet1.jpeg',
    'seductress': 'va-abyssal-succubus-seductress-isolated.png',
    'the-bloody-cardinal': 'kings-of-war-champions-bloody-cardinal-iso-nobg.webp',
    'warlock': 'va-abyssal-Warlock-isolated.png',
    'despoiler': 'va-abyssal-despoiler-isolated.png',
    'hellequin-blood-masque': 'va-abyssal-hellequin-2-isolated.png',
    'lower-abyssals': (DENIZENS, (552, 88, 832, 352)),
    'flame-bearers': (DENIZENS, (215, 365, 455, 680)),
    'succubi': (DENIZENS, (8, 120, 277, 412)),
    'gargoyles': 'va-abyssal-gargoyle-isolated.png',
    'imps': 'abyss-imps.webp',
    'hellhounds': 'KW-forces-of-the-abyss-hellhound-a-1.jpg',
    'abyssal-guard': 'va-abyssal-guard-2-isolated.png',
    'tortured-souls': (DENIZENS, (20, 580, 300, 892)),
    'berserkers': 'berseker-solo.webp',
    'abyssal-horsemen': 'va-abyssal-hellequin-1-isolated.png',
    'nagarri': 'nagarri-solo.webp',
    'molochs': (DENIZENS, (655, 290, 1110, 912)),
    'chroneas': 'Abyssal-Chroneas.jpeg',
    'the-well-of-souls': 'KoW-Abyssal-Well-of-Souls-isolated_WEB.png',
    'abyssal-fiend': 'Archfiend-of-the-Abyss.jpeg',
}

POLY = {
    'flame-bearers': [(215, 440), (300, 365), (322, 368), (326, 380), (340, 380), (344, 368), (351, 368), (353, 395), (430, 450), (452, 600), (449, 637), (425, 642), (410, 655), (408, 680), (236, 680), (239, 640), (225, 530)],
    'tortured-souls': [(20, 600), (170, 580), (232, 640), (238, 676), (280, 680), (300, 800), (300, 892), (20, 892)],
    'molochs': [(655, 850), (700, 800), (790, 770), (790, 700), (718, 695), (718, 651), (748, 645), (775, 590), (812, 560), (808, 510), (835, 500), (850, 430), (930, 430), (925, 370), (960, 299), (1000, 299), (1110, 480), (1110, 912), (655, 912)],
}


def inside(im, poly, box):
    m = Image.new('L', im.size, 0)
    ImageDraw.Draw(m).polygon([(x - box[0], y - box[1]) for x, y in poly], fill=255)
    return Image.composite(im.convert('RGB'), Image.new('RGB', im.size, (255, 255, 255)), m)


def single(im):
    a = np.array(im)
    lab, n = nd.label(a.max(2) > 40)
    a[~nd.binary_fill_holes(nd.binary_dilation(lab == 1 + int(np.argmax(nd.sum(np.ones(lab.shape), lab, range(1, n + 1)))), iterations=3))] = 0
    return Image.fromarray(a)


def main(src, only):
    for k, v in PICS.items():
        if only and k not in only:
            continue
        f, box = v if isinstance(v, tuple) else (v, None)
        im = Image.open(os.path.join(src, f))
        im = im.crop(box) if box else im
        im = inside(im, POLY[k], box) if k in POLY else im
        if im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 250:
            im = flat(im)
        else:
            tmp = os.path.join(src, '_tmp.png')
            im.convert('RGB').save(tmp)
            blackbg.run(tmp, tmp)
            im = holes(Image.open(tmp).convert('RGB'))
        im = single(biggest(im)) if k == 'imps' or k in POLY else biggest(im)
        b = im.convert('L').point(lambda x: 255 if x > 24 else 0).getbbox()
        p = 14
        im = im.crop((max(0, b[0] - p), max(0, b[1] - p), min(im.width, b[2] + p), min(im.height, b[3] + p)))
        im.thumbnail((620, 620), Image.LANCZOS)
        im.save(os.path.join(OUT, f'forces-of-the-abyss-{k}.webp'), quality=82, method=6)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
