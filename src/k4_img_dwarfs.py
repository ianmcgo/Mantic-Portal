import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import blackbg
from k4_img_basileans import OUT, flat, holes

PICS = {
    'berserker-lord': 'Berserker-Lord.jpeg',
    'lord': 'Dwarf-King.jpeg',
    'banick-kholearm': '15-Points-Jzik-Gearlund-Dwarf-Priest.jpeg',
    'faber-ironheart': 'va-dwarf-Steel-Juggernaut-isolated.png',
    'lord-on-large-beast': 'KW-Dwarf-Brock-rider-Command-e1488195054620.jpg',
    'berserker-lord-on-giant-brock': 'Berserker-Lord-on-Brock.jpeg',
    'army-standard-bearer': 'Dwarf-Army-Standard-Bearer.jpeg',
    'stone-priest': 'KW-dwarf-stone-priest-b.jpg',
    'flame-priest': 'va-dwarf-flame-priest-isolated.png',
    'captain': 'Dwarf-King-with-Axe.jpeg',
    'warsmith': 'Dwarf-Mega-Army8.jpeg',
    'ironclad': 'VAN_Dwarf-Reinforcements-Ironclad-with-axe-isolated_WEB.png',
    'ironwatch-crossbows': 'VAN_Dwarf-Ironwatch-crossbow-isolated_WEB.png',
    'bulwarkers': 'bulwarker-Regiment.jpeg',
    'shieldbreakers': 'shieldbreakers-isolated.png',
    'mastiff-packs': 'mastiff.jpg',
    'ironguard': 'Dwarf-Ironguard-Troop.jpeg',
    'berserkers': 'Dwarf-Berserker-Troop.jpeg',
    'rangers': 'Dwarf-Ranger-Regiment-isolated.png',
    'earth-elementals': 'Earth-Elemental-Regiment.jpeg',
    'berserker-brock-riders': 'brock-riders-isolated.jpg',
    'ironwatch-sappers': 'Mantic-Dwarf-Ironwatch.jpg',
    'sharpshooters': 'Sharpshooter-Regiment.jpeg',
    'veteran-juggernauts': 'va-dwarf-Steel-Juggernaut-isolated.png',
    'stoneclaw-riders': 'KoW-Northern-Alliance-Frostclaw-Rider-with-ice-bomb-isolated.webp',
    'steel-juggernaut': 'va-dwarf-Steel-Juggernaut-isolated.png',
    'steel-behemoth': 'Steel-Behemoth2.jpeg',
    'greater-earth-elemental': 'kw-forces-of-nature-greater-earth-elemental.jpg',
    'jarrun-bombard': 'Jarrun-Bombard.jpeg',
    'ironbelcher-organ-gun': 'Ironbelcher-Canoon1.jpeg',
    'ironbelcher-cannon': 'Ironbelcher-Canoon.jpeg',
    'flame-belcher': 'Flame-Belcher.jpeg',
    'battle-driller': 'Dwarf-Engineer-with-Drill-nowebex.png',
}
WIPE = {'banick-kholearm': (0, 0, 290, 150)}
CROP = {'lord-on-large-beast': (395, 20, 665, 700)}


def biggest(im):
    a = np.asarray(im).copy()
    lab, n = nd.label(nd.binary_dilation(a.max(2) > 26, iterations=2))
    sz = nd.sum(np.ones(lab.shape), lab, range(1, n + 1))
    a[~np.isin(lab, np.where(sz > sz.max() * 0.02)[0] + 1)] = 0
    return Image.fromarray(a)


def main(src):
    for k, f in PICS.items():
        im = Image.open(os.path.join(src, f))
        if k in WIPE:
            im = im.convert('RGB')
            im.paste((255, 255, 255), WIPE[k])
        if k in CROP:
            im = im.crop(CROP[k])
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
        im.save(os.path.join(OUT, f'dwarfs-{k}.webp'), quality=82, method=6)


if __name__ == '__main__':
    main(sys.argv[1])
