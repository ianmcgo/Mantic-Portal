import os
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import blackbg
from k4_img_basileans import OUT, flat, holes
from k4_img_dwarfs import biggest

VG = os.path.join(OUT, '..', 'vanguard')
BOOK = os.path.join(OUT, '..', 'pannithor')
HEROES = 'mgkwhf204-halfling-hero-pack-isolated-copy.webp'
BOX = 'kings-of-war-champions-taran-bligh-company-contents.webp'
PICS = {
    'mama-beata': ('dungeon-adventures-halflings-5e-dnd-28mm-colour-shot.webp', (40, 270, 300, 640)),
    'muster-captain': (HEROES, (540, 0, 1080, 600)),
    'feast-master': 'MGKWHF202-Halfling-Feastmaster.png',
    'aeron-cadwallader': (HEROES, (0, 0, 545, 500)),
    'muster-captain-on-winged-aralez': 'halfling-general-on-winged-aralez-isolated.webp',
    'sauceror': 'MGKWHF202-Halfling-Sauceror.png',
    'engineer': 'KoW-Halfling-Engineer-right-isolated-CLIPPED_WEB.jpg',
    'sergeant': 'halflings-sergeant-on-foot-isolated.webp',
    'greedy-guts': 'MGKWHF202-Halfling-Greedyguts.png',
    'ally-mcsween': ('Ally-1.jpg', (190, 50, 720, 740)),
    'gunnery-sergeant-on-troll': 'halfling-forest-troll-gunnery-sergeant-isolated-2.webp',
    'taran-bligh': 'kings-of-war-champions-taran-bligh.webp',
    'braves': 'v:halflings-halfling-brave.webp',
    'halfling-rifles': 'v:halflings-halfling-rifle.webp',
    'stalwarts': 'b:kb-stalwart.webp',
    'spearspikes': 'KoW-Halflings-Spear-Infantry-regiment-right-isolated-CLIPPED_WEB.jpg',
    'wild-lancers': 'v:halflings-wild-runner.webp',
    'poachers': 'v:halflings-poacher.webp',
    'ej-grenadiers': 'KoW-Halfling-Ej-Grenadier-C-front-isolated_WEB.png',
    'forest-trolls': 'v:halflings-forest-troll.webp',
    'forest-troll-gunners': ('Forest-Troll-Gunners-Isolated-2.webp', (60, 0, 470, 1000)),
    'wild-runners': 'KoW-Halflings-Ranged-Cavalry-regiment-right-isolated-CLIPPED_WEB.png',
    'juggers': 'b:kb-jugger.webp',
    'aeronauts': 'halfling-aeronauts-isolated.webp',
    'ej-drakon-rider': 'kow4-ej-drakon-rider-2.webp',
    'harvester': 'Halfling-Harvester.webp',
    'iron-beast': 'KoW-Halfling-Iron-Beast-left-isolated-CLIPPED_WEB.jpg',
    'howitzer': 'KoW-Halfling-Artillery-Mortar-isolated_WEB.png',
    'volley-gun': 'KoW-Halfling-Artillery-Howitzer-isolated_WEB.png',
    'swamp-belcher': 'halfling-swamp-belcherand-crew-isolated-2.webp',
    'hetronburg-braves': (BOX, (125, 440, 520, 635)),
    'hetronburg-lancers': (BOX, (535, 455, 975, 690)),
    'hetronburg-rifles': (BOX, (228, 627, 664, 815)),
}
WHITE = {
    'hetronburg-lancers': [[(530, 645), (690, 652), (690, 720), (530, 720)]],
    'hetronburg-rifles': [[(190, 757), (240, 757), (420, 788), (420, 840), (190, 840)], [(555, 600), (700, 600), (700, 644), (555, 644)], [(592, 785), (680, 740), (680, 830), (578, 815)]],
}
CHEF = [(0, 480), (60, 480), (200, 480), (235, 290), (245, 200), (330, 155), (462, 165), (470, 250), (560, 268), (612, 283), (655, 312), (720, 335), (735, 400), (655, 412), (600, 388), (530, 388), (550, 470), (600, 560), (620, 605), (565, 660), (540, 720), (515, 800), (515, 860), (492, 910), (490, 1012), (40, 925), (40, 830), (180, 760), (350, 680), (200, 705), (0, 680)]
HAT = [(246, 262), (250, 225), (285, 192), (300, 176), (345, 163), (400, 166), (442, 180), (457, 206), (450, 225), (432, 240), (442, 268), (405, 266), (320, 290), (266, 292), (250, 280)]
ART = {'ally-mcsween'}


def chef(im):
    im = im.convert('RGB').resize((780, 1110), Image.LANCZOS)
    keep, hat = (Image.new('L', im.size, 0) for _ in range(2))
    ImageDraw.Draw(keep).polygon(CHEF, fill=255)
    ImageDraw.Draw(hat).polygon(HAT, fill=255)
    a = np.array(im)
    lit = (a.min(2) > 232) & ~(np.array(hat) > 0)
    lab, n = nd.label(lit | ~(np.array(keep) > 0))
    big = np.isin(lab, [i for i in range(1, n + 1) if (lab == i).sum() > 150])
    a[nd.binary_dilation(big, iterations=2)] = 0
    return Image.fromarray(a)


def main(src, only):
    for k, v in PICS.items():
        if only and k not in only:
            continue
        f, box = v if isinstance(v, tuple) else (v, None)
        path = os.path.join(VG, f[2:]) if f[:2] == 'v:' else os.path.join(BOOK, f[2:]) if f[:2] == 'b:' else os.path.join(src, f)
        im = Image.open(path)
        if k in WHITE:
            im = im.convert('RGB')
            for q in WHITE[k]:
                ImageDraw.Draw(im).polygon(q, fill=(255, 255, 255))
        im = im.crop(box) if box else im
        if im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 250:
            im = flat(im)
        elif k == 'mama-beata':
            im = chef(im)
        elif k in ART or f[:2] == 'b:':
            im = im.convert('RGB')
        else:
            tmp = os.path.join(src, '_tmp.png')
            im.convert('RGB').save(tmp)
            blackbg.run(tmp, tmp)
            im = holes(Image.open(tmp).convert('RGB'))
        if k not in ART:
            if k != 'swamp-belcher':
                im = biggest(im)
            b = im.convert('L').point(lambda x: 255 if x > 24 else 0).getbbox()
            p = 14
            im = im.crop((max(0, b[0] - p), max(0, b[1] - p), min(im.width, b[2] + p), min(im.height, b[3] + p)))
        im.thumbnail((620, 620), Image.LANCZOS)
        im.save(os.path.join(OUT, f'halflings-{k}.webp'), quality=82, method=6)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
