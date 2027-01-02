import os
import sys
from PIL import Image
import blackbg
from k4_img_basileans import OUT, flat, holes
from k4_img_dwarfs import biggest

REPO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'images')
N = 'KoW-Northern-Alliance-'
PICS = {
    'lord': '@vanguard/varangur-chieftain.webp',
    'magnilde-of-the-fallen': 'MAGNILDE.jpeg',
    'serakina': '=@pannithor/kb-ice-queen.webp',
    'clarion': 'KoW-Diorama-Northern-Alliance-Clarion-isolated_WEB.webp',
    'lord-on-frostfang': N + 'Thegn-on-Frostfang-isolated_WEB.png',
    'hrimm-legendary-ice-giant': N + 'Frost-Giant-isolated_WEB.png',
    'lord-on-chimera': 'Lord-on-Chimera-iso_WEB.jpg',
    'skald': N + 'Skald-isolated_WEB.webp',
    'ice-queen': 'va-northern-alliance-Ice-Queen-isolated.png',
    'thegn': 'THEGN.jpeg',
    'jorden-talensen': 'kings-of-war-champions-jorden-talensen-iso-nobg.webp',
    'ice-kin-master-hunter': 'mantic_NA_IceKinHunter_f.png',
    'ice-blade': 'VAN-Northern-Alliance-Ice-Blade-isolated_WEB.jpg',
    'snow-troll-prime': N + 'Snow-Troll-Prime-isolated_WEB.png',
    'frostclaw-champion': N + 'Frostclaw-Rider-with-ice-bomb-isolated.webp',
    'dwarf-clan-warriors': 'VAN-Northern-Alliance-Dwarf-Reinforcements-Clansman-A-isolated_WEB.png',
    'ice-naiads': 'ICE-NAIAD.jpeg',
    'human-tribesmen': '@vanguard/varangur-clansman.webp',
    'pack-hunters': ('=' + N + 'Pack-Hunters-Regiment-colour-shot_WEB.jpg', (130, 200, 1060, 800)),
    'half-elf-berserkers': N + 'Half-Elf-Berserkers-2023-troop-left-isolated-CLIPPED.webp',
    'snow-foxes': N + 'Snow-Foxes-isolated_WEB.png',
    'ice-kin-hunters': N + 'Ice-Kin-Hunters-2023-troop-left-isolated-CLIPPED.webp',
    'hearthguard': 'huscarl.jpeg',
    'ice-elementals': N + 'Ice-Elementals-Regiment-isolated_WEB.jpg',
    'snow-trolls': N + 'Snow-Troll-Regiment-isolated_WEB.png',
    'tundra-wolves': N + 'Tundra-Wolves-Troop-isolated_WEB.png',
    'hearthguard-thunderers': ('=KoW-Varangur.jpg', (270, 60, 830, 796)),
    'fallen': '=@pannithor/kb-varangur-warrior.webp',
    'frostclaw-riders': N + 'Frostclaw-Rider-with-spear-isolated.webp',
    'frostfang-cavalry': N + 'Frostfang-Cavalry-regiment-isolated_WEB.jpg',
    'cavern-dweller': 'Cavern-Dweller-isolated_WEB.png',
    'frost-giant': N + 'Frost-Giant-isolated_WEB.png',
    'mammoth': 'northern-alliance-mammoth-isolated-1.webp',
    'ice-kin-bolt-thrower': N + 'Ice-Kin-Bolt-Thrower-isolated_WEB.jpg',
    'brock-brockersen': N + 'Frostclaw-Rider-with-spear-isolated.webp',
    'wolfpack-hunters': N + 'Clansmen-with-spears-Troop-isolated_WEB.png',
    'wolfpack-warriors': N + 'Clansmen-upgrade-regiment-isolated_WEB.png',
}


def save(im, k):
    im.thumbnail((620, 620), Image.LANCZOS)
    im.convert('RGB').save(os.path.join(OUT, f'northern-alliance-{k}.webp'), quality=82, method=6)


def one(src, k, v):
    v, box = v if isinstance(v, tuple) else (v, None)
    raw = v[0] == '='
    v = v.lstrip('=')
    im = Image.open(os.path.join(REPO, v[1:]) if v[0] == '@' else os.path.join(src, v))
    im = im.crop(box) if box else im
    if raw:
        save(im.convert('RGB'), k)
        return
    if im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 250:
        im = flat(im)
    elif v[0] != '@':
        tmp = os.path.join(src, f'_tmp_{k}.png')
        im.convert('RGB').save(tmp)
        blackbg.run(tmp, tmp)
        im = holes(Image.open(tmp).convert('RGB'))
        os.remove(tmp)
    im.thumbnail((1400, 1400), Image.LANCZOS)
    im = biggest(im.convert('RGB'))
    b = im.convert('L').point(lambda x: 255 if x > 24 else 0).getbbox()
    p = 14
    im = im.crop((max(0, b[0] - p), max(0, b[1] - p), min(im.width, b[2] + p), min(im.height, b[3] + p)))
    if max(im.size) < 300:
        im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    save(im, k)


def main(src, only):
    for k, v in PICS.items():
        if not only or k in only:
            one(src, k, v)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
