import os
import sys
from PIL import Image
import blackbg
from k4_img_basileans import OUT, flat, holes
from k4_img_dwarfs import biggest

REPO = os.path.join(OUT, '..')
PICS = {
    'clan-lord': 'KoW-Salamander-Clan-Lord-isolated_WEB.png',
    'firebrand': '@vanguard/salamanders-firebrand.webp',
    'ylatar': '@vanguard/nature-salamander-veteran.webp',
    'hraath-flamespitter': '@vanguard/salamanders-veteran.webp',
    'clan-lord-on-fire-drake': ('=KoW-Salamanders-Clan-Lord-on-Fire-Drake-colour-shot_WEB.jpg', (90, 130, 1420, 1260)),
    'rakwas': ('=rakwas-store-listing.webp', (60, 100, 690, 690)),
    'herald': ('Salamander-Ceremonial-Guard.jpg', (1130, 0, 1660, 1190)),
    'mage-priest': 'KoW-Arkosaur-Mage-Priest-isolated_WEB.png',
    'battle-captain': 'KoW-Salamander-Battle-Captain-isolated-CLIPPED.jpg',
    'ghekkotah-clutch-warden': '@vanguard/salamanders-ghekkotah-clutch-warden.webp',
    'artakl': 'PAL00789.jpg',
    'zakke': '@pannithor/z-akke.webp',
    'ghekkotah-skylord': 'KoW-Gekkotah-Skylord-on-Scorchwing-isolated_WEB.png',
    'ghekkotah-warriors': ('=ghekkotah.webp', (40, 210, 780, 660)),
    'salamander-unblooded': '@vanguard/salamanders-unblooded.webp',
    'salamander-primes': '@vanguard/salamanders-prime.webp',
    'ember-sprites': ('=ember-sprites.webp', (30, 300, 790, 660)),
    'kaisenor-lancers': ('=kaisenor-lancers.webp', (20, 160, 780, 660)),
    'ghekkotah-hunters': '@pannithor/kb-ghekkotah.webp',
    'corsairs': '@vanguard/salamanders-corsair.webp',
    'ceremonial-guard': '@vanguard/salamanders-ceremonial-guard.webp',
    'ancients': ('=KoW-Salamanders-Rhinosaur-Cavalry-colour-shot_WEB.jpg', (130, 60, 900, 560)),
    'fire-elementals': '@kow4/forces-of-nature-fire-elementals.webp',
    'tyrants': 'VAN-Salamander-Tyrant-left-isolated.png',
    'scorchwings': '@kow4/forces-of-nature-scorchwings.webp',
    'rhinosaur-cavalry': 'KoW-Salamanders-Rhinosaur-Cavalry-regiment-isolated_WEB.png',
    'lekelidon': 'KoW-Salamander-Lekelidon-isolated_WEB.png',
    'komodon': ('=komodon.webp', (30, 90, 770, 680)),
    'greater-fire-elemental': '@kow4/forces-of-nature-greater-fire-elemental.webp',
    'phoenix': 'KoW-Phoenix-right-isolated_WEB.png',
    'fire-drake': ('=KoW-Salamanders-Clan-Lord-on-Fire-Drake-colour-shot_WEB.jpg', (620, 560, 1420, 1260)),
    'ghekkotah-slasher': ('=KoW-Salamanders-Gekkotah-Slasher-colour-shot-square-crop_WEB.jpg', (20, 180, 1480, 1360)),
    'haelthorn-salamanders': '@champions/haelthorn-salamanders.webp',
    'jandrixs-scouts': '@champions/jandrixs-scouts.webp',
    'valths-lancers': '@champions/valths-lancers.webp',
}


def main(src, only):
    for k, v in PICS.items():
        if only and k not in only:
            continue
        f, box = v if isinstance(v, tuple) else (v, None)
        raw = f[0] in '=@'
        im = Image.open(os.path.join(REPO, f[1:]) if f[0] == '@' else os.path.join(src, f.lstrip('=')))
        im = im.crop(box) if box else im
        if im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 250:
            im = flat(im)
        elif raw:
            im = im.convert('RGB')
        else:
            tmp = os.path.join(src, '_tmp.png')
            im.convert('RGB').save(tmp)
            blackbg.run(tmp, tmp)
            im = holes(Image.open(tmp).convert('RGB'))
        if not raw:
            im = biggest(im)
            b = im.convert('L').point(lambda x: 255 if x > 24 else 0).getbbox()
            p = 14
            im = im.crop((max(0, b[0] - p), max(0, b[1] - p), min(im.width, b[2] + p), min(im.height, b[3] + p)))
        im.thumbnail((620, 620), Image.LANCZOS)
        im.save(os.path.join(OUT, f'salamanders-{k}.webp'), quality=82, method=6)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
