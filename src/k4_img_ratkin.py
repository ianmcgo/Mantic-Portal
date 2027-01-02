import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import blackbg
from k4_img_basileans import OUT, flat, holes
from k4_img_dwarfs import biggest

REPO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'images')
PICS = {
    'war-chief': 'VAN-Ratkin-War-Chief-isolated_WEB.png',
    'brood-mother': 'KoW-Ratkin-Brood-Mother-isolated_WEB.png',
    'mother-cryza': 'brood-mother.png',
    'scudku-zluk': 'kow-ratkin-demonspawn.png',
    'warlock': 'VAN-Ratkin-Warlock-isolated_WEB.png',
    'swarm-crier': 'swarm-crier.jpg',
    'birthing-daughter': 'VAN-Ratkin-Birthing-Daughter-isolated_WEB.png',
    'twitch-keenear': 'KoW-Twitch-Keenear-Halpi-ratkin-hero-isolated_WEB.png',
    'brute-enforcer': 'VAN-Ratkin-Brute-Enforcer-isolated_WEB.png',
    'warriors': '@vanguard/ratkin-ratkin-warrior.webp',
    'shock-troops': '@vanguard/ratkin-shock-trooper.webp',
    'wretches': 'VAN-Abyssal-Dwarf-Ratkin-Slave-A-isolated_WEB.png',
    'vermintide': 'van-ratkin-vermintide-swarms.png',
    'nightmares': 'KoW-Ratkin-Nightmare.png',
    'scurriers': '@vanguard/ratkin-scurrier.webp',
    'hackpaws': '@vanguard/ratkin-hackpaw.webp',
    'tunnel-runners': 'Single-Tunnel-Runner.jpeg',
    'clawshots': '*KoW-Ratkin-Clawshots-troop-isolated_WEB.png',
    'master-scurrier': 'VAN-Ratkin-Master-Scurrier-isolated_WEB.png',
    'night-terror': 'KoW-Ratkin-Terror-isolated_WEB.png',
    'death-engine-spewer': 'KoW-Ratkin-Death-Engine-Spewer-with-rattle-cannons-isolated_WEB.png',
    'tangle': 'Veermyn-Tangle.jpeg',
    'mutant-rat-fiend': 'KoW-Ratkin-Mutant-Ratfiend-front-isolated_WEB.png',
    'blight-spewer': 'KoW-Ratkin-Blight-Spewer-War-Engine-isolated_WEB.png',
    'shredder': 'KoW-Ratkin-Shredder-War-Engine-isolated_WEB.png',
}


def one(src, k, v):
    many, v = v[0] == '*', v.lstrip('*')
    im = Image.open(os.path.join(REPO, v[1:]) if v[0] == '@' else os.path.join(src, v))
    if k == 'vermintide':
        a = np.array(im)
        m = nd.label(a[..., 3] > 128)[0]
        a[m != np.bincount(m.ravel())[1:].argmax() + 1] = 0
        im = Image.fromarray(a)
    if im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 250:
        im = flat(im)
    elif v[0] != '@':
        tmp = os.path.join(src, '_tmp.png')
        im.convert('RGB').save(tmp)
        blackbg.run(tmp, tmp)
        im = holes(Image.open(tmp).convert('RGB'))
    im = im.convert('RGB') if many or v[0] == '@' else biggest(im.convert('RGB'))
    b = im.convert('L').point(lambda x: 255 if x > 24 else 0).getbbox()
    p = 14
    im = im.crop((max(0, b[0] - p), max(0, b[1] - p), min(im.width, b[2] + p), min(im.height, b[3] + p)))
    im.thumbnail((620, 620), Image.LANCZOS)
    im.convert('RGB').save(os.path.join(OUT, f'ratkin-{k}.webp'), quality=82, method=6)


def main(src, only):
    for k, v in PICS.items():
        if not only or k in only:
            one(src, k, v)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
