import os
import shutil
import sys
from PIL import Image
import blackbg
from k4_img_basileans import OUT, flat, holes
from k4_img_dwarfs import biggest

ROOT = os.path.join(OUT, '..')
PICS = {
    'krudger': 'orc-krudger-2024-isolated.webp',
    'stormbringer': 'kw-riftforged-orc-stormbringer-on-manticore.jpg',
    'vohdler': 'Riftforged-Thunderseer-B-isolated.jpg',
    'stormbringer-on-helstrike-manticore': 'Riftforged-Orc-Helstrike-Manticore-A-isolated.jpg',
    'krudger-on-winged-slasher': 'KoW_Orc-Krudger-on-Winged-Slasher-isolated-left.png',
    'stormbringer-on-winged-slasher': 'riftforged-orc-stormbringer-on-slasher.webp',
    'flagger': 'flagger-orc.webp',
    'godspeaker': 'Orc-Godspeaker1.jpeg',
    'riftforger': 'Riftforged-Orc-Riftforger.jpg',
    'krusher': 'Orc-Krudger.jpeg',
    'storm-caller': 'KoW-Riftforged-Orc-Stormcaller-left-isolated.jpg',
    'greatax': ('orc-greatax-horde.webp', (0, 440, 1000, 1000)),
    'skulks': 'Web-Only-Orc-Skulks-nowebex.jpg',
    'riftforged-legionaries': 'Riftforged-Orc-with-shield-H-isolated.jpg',
    'morax': '3102.1.600.600.FFFFFF.0.jpeg',
    'gore-riders': 'Gore-Rider-Regiment.jpeg',
    'reborn-legionaries': 'Riftforged-Orc-with-hammer-A-isolated.jpg',
    'thunderseers': ('KoW-Riftforged-Thunderseers-regiment-left-isolated.jpg', (306, 170, 594, 660)),
    'orc-chariots': 'KoW-Orc-Chariot-Regiment-2022-left-isolated.png',
    'fight-wagons': 'KoW-Orc-Fight-Wagon-2022-left-isolated.png',
    'helstrikers': 'Riftforged-Orc-Helstrike-Manticore-D-isolated.jpg',
    'ambarox': 'KoW-Riftforged-Ambarox-right-isolated.jpg',
    'war-drum': 'wardrum.jpg',
    'stormslayer': 'Riftforged-Stormslayer-left-isolated.jpg',
    'stormforged-shrine': 'Riftforged-Shrine-Front.jpg',
    'storm-giant': 'kow-riftforged-orc-storm-giant.webp',
}
COPY = {'trolls': 'kow4/goblins-trolls.webp', 'tundra-wolves': 'kow4/northern-alliance-tundra-wolves.webp', 'thonaar': 'pannithor/kb-rift-rider.webp'}
RAW = {'orclings': ('Orc-Krudger-on-Gore-with-Orcling-large-Mantic-Games.jpg', (200, 340, 445, 520))}


WIPE = {'krusher': [(0, 390, 265, 510)], 'thunderseers': [(0, 150, 42, 335)]}


def wipe(im, k):
    for x0, y0, x1, y1 in WIPE.get(k, []):
        r = im.crop((x0, y0, x1, y1)).convert('RGB')
        r.putdata([(0, 0, 0) if k != 'krusher' or (min(p) > 120 and max(p) - min(p) < 45) else p for p in r.getdata()])
        im.paste(r, (x0, y0))
    return im


def save(im, k):
    im.thumbnail((620, 620), Image.LANCZOS)
    im = wipe(im, k)
    im.save(os.path.join(OUT, f'orcs-{k}.webp'), quality=82, method=6)


def trim(im):
    b = im.convert('L').point(lambda x: 255 if x > 24 else 0).getbbox()
    p = 14
    return im.crop((max(0, b[0] - p), max(0, b[1] - p), min(im.width, b[2] + p), min(im.height, b[3] + p)))


def main(src, only):
    for k, v in PICS.items():
        if only and k not in only:
            continue
        f, box = v if isinstance(v, tuple) else (v, None)
        im = Image.open(os.path.join(src, f))
        if im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 250:
            im = flat(im)
        else:
            im = im.convert('RGB')
            im = im.crop(box) if box else im
            tmp = os.path.join(src, '_tmp.png')
            im.save(tmp)
            blackbg.run(tmp, tmp)
            im = holes(Image.open(tmp).convert('RGB'))
        save(trim(biggest(im)), k)
    if only:
        return
    for k, f in COPY.items():
        shutil.copy(os.path.join(ROOT, f), os.path.join(OUT, f'orcs-{k}.webp'))
    for k, (f, box) in RAW.items():
        save(Image.open(os.path.join(src, f)).convert('RGB').crop(box), k)
    save(trim(flat(Image.open(os.path.join(ROOT, 'vanguard', 'orcs-ax.webp'))).crop((0, 0, 356, 384))), 'ax')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
