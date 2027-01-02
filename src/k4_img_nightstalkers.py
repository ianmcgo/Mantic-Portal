import os
import sys
from PIL import Image
import blackbg
from k4_img_basileans import OUT, flat, holes
from k4_img_dwarfs import biggest

REPO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'images')
START = 'NIghtstalker-Faction-Starter%s.jpeg'
PICS = {
    'the-dream-hunter': 'KoW-Diorama-Nightstalkers-Dream-Hunter-isolated_WEB.png',
    'esenyshra': '=@pannithor/nightstalkers.webp',
    'dread-fiend': 'KoW-Nightstalker-Dreadfiend-isolated_WEB.png',
    'void-lurker': 'KoW-Nightstalkers-Void-Lurker-front-isolated-WEB.webp',
    'portal-of-despair': 'KoW-Abyssal-Well-of-Souls-isolated_WEB.png',
    'horror': 'VAN_Nightstalkers-reshoot-Horror-isolated-WEB.webp',
    'reaper-souldrinker': '@vanguard/nightstalkers-reaper-souldrinker.webp',
    'shade': 'VAN_Nightstalkers-reshoot-Shade-isolated-WEB.webp',
    'banshee': 'VAN_Nightstalkers-reshoot-Banshee-left-isolated-WEB.webp',
    'butcher-fleshripper': 'MGKWV203-Butcher-Fleshripper_WEB.png',
    'the-voidtalon': 'kings-of-war-champions-void-talon-iso-nobg.webp',
    'scarecrows': START % 9,
    'reapers': START % 1,
    'doppelgangers': ('KoW-Nightstalker-Doppelganger-regiment-left-isolated-WEB-e1681984160675.webp', (0, 150, 322, 560)),
    'needle-fangs': '8432.1.600.600.FFFFFF.0.jpeg',
    'butchers': START % 7,
    'shadowhounds': START % 6,
    'blood-worms': 'KoW-Nightstalker-Scarecrows-isolated-WEB.webp',
    'tormentors': ('KoW-Nightstalker-Leaper-troop-left-isolated-WEB.webp', (1134, 80, 1418, 625)),
    'phantoms': 'va-nightstalkers-phantom-isolated.png',
    'ravagers': ('KoW-Nightstalker-Butcher-Screamers-regiment-left-isolated-WEB-e1681983615932.webp', (742, 0, 1270, 690)),
    'fiends': 'KoW-Nightstalker-Fiend-single-isolated_WEB.png',
    'soulflayers': 'KoW-Nightstalker-Soulflayer-single-isolated_WEB.png',
    'mind-screech': 'VAN_Nightstalkers-reshoot-Mind-Screech-left-isolated-WEB.webp',
    'shadow-hulk': '8429.1.600.600.FFFFFF.0.jpeg',
    'terror': 'KoW-Nightstalker-Terror-isolated_WEB.webp',
    'hammers-of-the-void': START % 8,
    'shadow-harvesters': START % 10,
    'the-bloody-mist': START % 2,
}


def save(im, k):
    im.thumbnail((620, 620), Image.LANCZOS)
    im.convert('RGB').save(os.path.join(OUT, f'nightstalkers-{k}.webp'), quality=82, method=6)


def soft(im, n=70):
    px = im.load()
    for y in range(im.height):
        for i in range(n):
            f = i / n
            for x in (i, im.width - 1 - i):
                px[x, y] = tuple(int(c * f) for c in px[x, y])
    return im


def one(src, k, v):
    v, box = v if isinstance(v, tuple) else (v, None)
    raw, v = v[0] == '=', v.lstrip('=')
    im = Image.open(os.path.join(REPO, v[1:]) if v[0] == '@' else os.path.join(src, v))
    if raw:
        return save(im, k)
    if box:
        im = im.convert('RGBA')
        im = soft(flat(im.crop(im.getbbox()).crop(box)).convert('RGB'))
    elif im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 250:
        im = flat(im)
    else:
        tmp = os.path.join(src, '_tmp.png')
        im.convert('RGB').save(tmp)
        blackbg.run(tmp, tmp)
        im = holes(Image.open(tmp).convert('RGB'))
    im = biggest(im.convert('RGB'))
    b = im.convert('L').point(lambda x: 255 if x > 24 else 0).getbbox()
    p = 14
    save(im.crop((max(0, b[0] - p), max(0, b[1] - p), min(im.width, b[2] + p), min(im.height, b[3] + p))), k)


def main(src, only):
    for k, v in PICS.items():
        if not only or k in only:
            one(src, k, v)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
