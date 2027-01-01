import os
import sys
from PIL import Image
import blackbg
from k4_img_basileans import OUT, flat, holes
from k4_img_dwarfs import biggest

PHARAOH = 'KW-EoD-ahmunite-pharaoh.jpg'
CHARIOT = ('empire-of-dust-chariot-regiment.webp', (0, 300, 545, 1180))
PICS = {
    'ahmunite-pharaoh': PHARAOH,
    'ahmunite-prince': PHARAOH,
    'sandbourne-wyrmrider-king': 'KoW-Empire-of-Dust-Sandborne-Wyrmrider-C-isolated.png',
    'ahmunite-pharaoh-on-chariot': CHARIOT,
    'ahmunite-prince-on-chariot': CHARIOT,
    'revenant-king-on-undead-winged-great-wyrm': 'Revenant-King-on-Undead-Wyrm.jpeg',
    'revenant-king-on-undead-great-wyrm': 'Revenant-King-on-Undead-Wyrm1.jpeg',
    'apaphys-champion-of-death': 'Vampire-Lord-on-Undead-Dragon2.jpeg',
    'army-standard-bearer': 'KoW-EoD-Army-Standard-Bearer-2022-isolated.png',
    'cursed-high-priest': 'KW-EoD-cursed-high-priest.jpg',
    'revenant-champion': 'KoW-EoD-Revenant-Champion-2022-isolated.png',
    'naphet-et-ahem': 'naphet-at-ahem-isolated.webp',
    'skeleton-archers': 'KoW-EoD-Skeleton-Archers-regiment-left-isolated-CLIPPED.jpg',
    'skeleton-warriors': 'KoW-EoD-Skeleton-Warriors-regiment-right-isolated-CLIPPED.jpg',
    'revenants': 'Empire-of-Dust-Revenant-Infantry-C.webp',
    'desert-swarm': ('KW-EoD-swarm-regiment-b.webp', (0, 0, 1200, 360)),
    'scavengers': 'EoD-Scavengers.jpg',
    'revenant-cavalry': 'KoW-EoD-Revenant-Cavalry-regiment-left-isolated.jpg',
    'mummies': 'Mummies-Troop2.jpeg',
    'enslaved-guardian-archers': 'Enslaved-Guardian-Regiment7.jpeg',
    'enslaved-guardians': 'Enslaved-Guardian-Regiment4.jpeg',
    'skeleton-archer-cavalry': '2236-skeleton-archer-cavalry.webp',
    'sandbourne-wyrm-riders': 'KoW-Empire-of-Dust-Sandborne-Wyrmriders-regiment-left-isolated.png',
    'revenant-chariots': 'empire-of-dust-chariot-regiment.webp',
    'giant-scarab': '3527-giant-scarab.webp',
    'idol-of-shobik': 'KoW-EoD-Idol-of-Shobik-right-isolated-painted_WEB.webp',
    'monolith': 'KoW-EoD-Monolith-transparent.webp',
    'undead-wyrm': 'Armada-EoD-Bone-Dragon-isolated_WEB.jpg',
    'bone-giant': 'KoW-EoD-Idol-of-Shobik-right-isolated-skull_WEB.webp',
    'balefire-catapult': 'empire-of-dust-kings-of-war-balefire-catapult-28mm-skeleton-tomb-kings.webp',
    'soul-snare': 'well.png',
    'eternal-sentinels': 'KoW-EoD-Skeleton-Phalanx-regiment-left-isolated-CLIPPED.jpg',
    'piercing-winds': 'KoW-EoD-Skeleton-Archers-regiment-left-isolated-CLIPPED.jpg',
    'the-thundering-storm': 'KoW-EoD-Revenant-Cavalry-regiment-left-isolated.jpg',
}


def main(src, only):
    for k, v in PICS.items():
        if only and k not in only:
            continue
        f, box = v if isinstance(v, tuple) else (v, None)
        im = Image.open(os.path.join(src, f))
        im = im.crop(box) if box else im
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
        im = im.crop((max(0, b[0] - p), max(0, b[1] - p), min(im.width, b[2] + p), min(im.height, b[3] + p)))
        im.thumbnail((620, 620), Image.LANCZOS)
        im.save(os.path.join(OUT, f'empire-of-dust-{k}.webp'), quality=82, method=6)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
