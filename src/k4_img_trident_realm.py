import os
import shutil
import sys
from PIL import Image
import blackbg
from k4_img_basileans import OUT, flat, holes
from k4_img_dwarfs import biggest
from k4_img_goblins import top

ID = 'trident-realm-of-neritica'
BOX = 'championsaxeltricklebrookwarbandcontentsmockup.webp'
SAWS = 'trident-realm-placoderms-regiment-colour-shot.webp'
ART = {'placoderm-razorswords', 'placoderm-razorsword-defenders'}
TOP = {'naiad-centurion', 'naiad-envoy', 'depth-horrors', 'crokker-and-springer', 'crokkers-guard', 'medusas-spear'}
WIPE = {
    'crokker-and-springer': (0, 0, 76, 27),
    'riverguard-dambusters': (335, 80, 405, 185),
    'treeleaper-dambusters': (0, 290, 24, 420),
}
SAME = {
    'water-elementals': 'forces-of-nature-water-elementals.webp',
    'greater-water-elemental': 'forces-of-nature-greater-water-elemental.webp',
}
PICS = {
    'naiad-centurion': ('kow4-trident-realm-hero-pack-iso.webp', (40, 130, 530, 470)),
    'eckter': 'va-trident-realm-Placoderm-Defender.png',
    'depth-horror-eternal': 'Trident-Realm-Depth-Horror-Eternal-left-isolated_WEB.png',
    'pond-warden': 'trident-realm-dambuster-pondwarden-sentinel.webp',
    'naiad-wyrmrider-centurion': 'Naiad-Wyrmrider-Centurion.jpeg',
    'trident-king': 'trident-king-chariot-front-view-isolated-clipped-square.webp',
    'naiad-envoy': ('Naiad-Centurion-or-Envoy.jpeg', (370, 140, 600, 480)),
    'thuul-aquamage': 'Thuul-Mythican.jpeg',
    'placoderm-tidewarden': 'placoderm.jpg',
    'siren': 'Trident-Realm-Siren-isolated_WEB.png',
    'axel-tricklebrook': 'champions-tridentrealmchampionaxeltricklebrookisolatedtransparentweb.webp',
    'riverguard-dambuster-sentinel': 'va-trident-realm-riverguard-dambuster.png',
    'naiad-ensnarers': 'Naiad-Regiment3.jpeg',
    'riverguard': ('trident-realm-riverguard-regiment.webp', (10, 90, 420, 470)),
    'placoderm-defenders': ('kings-of-war-trident-realm-placoderms-regiment-with-spears-isolated-clipped.webp', (225, 330, 610, 700)),
    'placoderm-razorswords': (SAWS, (290, 375, 535, 845)),
    'tidal-swarm': 'trident-realm-tidal-swarm.webp',
    'depth-horrors': ('kings-of-war-trident-realm-depth-horrors-unit-front-isolated-clipped.webp', (362, 285, 655, 735)),
    'naiad-heartpiercers': 'KW-trident-realm-naiad-heart-piercer.jpg',
    'thuul': 'Thuul-Troop3.jpeg',
    'placoderm-razorsword-defenders': (SAWS, (840, 430, 1078, 800)),
    'gigas': 'Gigas-Regiment3.jpeg',
    'naiad-wyrmriders': 'KW-forces-of-nature-naiad-wyrmriders-a.jpg',
    'riverguard-dambusters': ('trident-realm-riverguard-dambuster-regiment-e1712662881156.webp', (25, 20, 430, 530)),
    'treeleaper-dambusters': ('trident-realm-riverguard-dambuster-regiment-ranged-e1713374239372.webp', (568, 0, 1000, 531)),
    'riverguard-sentinel': 'Riverguard-Sentinel.png',
    'riverguard-arbalest': 'trident-realm-dambuster-arbalest.webp',
    'knucker': 'Trident-Realm-Knucker-isolated_WEB.png',
    'coral-giant': 'trident-realm-coral-giant-isolated-front.webp',
    'kraken': 'kow-trident-realm-kraken-isolated.webp',
    'leviathans-bane': 'Leviathans-Bane.jpeg',
    'crokker-and-springer': (BOX, (150, 390, 460, 742)),
    'crokkers-guard': (BOX, (45, 738, 545, 975)),
    'medusas-spear': (BOX, (435, 420, 1000, 660)),
}


def main(src, only):
    for k, v in SAME.items():
        if not only or k in only:
            shutil.copy(os.path.join(OUT, v), os.path.join(OUT, f'{ID}-{k}.webp'))
    for k, v in PICS.items():
        if only and k not in only:
            continue
        f, box = v if isinstance(v, tuple) else (v, None)
        im = Image.open(os.path.join(src, f))
        im = im.crop(box) if box else im
        if k in ART:
            im = im.convert('RGB')
        else:
            if im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 250:
                im = flat(im)
            else:
                tmp = os.path.join(src, '_tmp.png')
                im.convert('RGB').save(tmp)
                blackbg.run(tmp, tmp)
                im = holes(Image.open(tmp).convert('RGB'))
            if k in WIPE:
                im.paste((0, 0, 0), WIPE[k])
            im = top(biggest(im)) if k in TOP else biggest(im)
            b = im.convert('L').point(lambda x: 255 if x > 24 else 0).getbbox()
            p = 14
            im = im.crop((max(0, b[0] - p), max(0, b[1] - p), min(im.width, b[2] + p), min(im.height, b[3] + p)))
        im.thumbnail((620, 620), Image.LANCZOS)
        im.save(os.path.join(OUT, f'{ID}-{k}.webp'), quality=82, method=6)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
