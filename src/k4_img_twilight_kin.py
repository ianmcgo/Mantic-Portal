import os
import sys
from PIL import Image
import blackbg
from k4_img_basileans import OUT, flat, holes
from k4_img_dwarfs import biggest

HEROES = 'MGKWV201-Twilight-Kin-Heroes_WEB.webp'
COMPANY = 'kings-of-war-champions-latheal-voidheart-company-isolated.webp'
SKIFF = 'KoW-Twilight-Kin-Void-Skiff-with-corsairs-isolated-web.webp'
REAPERS = 'Reapers.webp'
TOUCHED = 'voidtouched.webp'
PICS = {
    'crone-hag': (HEROES, (425, 40, 960, 480)),
    'avranthian': 'twilight-kin-avranthian-isolated.webp',
    'void-captain': 'KoW-Twilight-Kin-Corsair-Captain-front-isolated-1_WEB.png',
    'impaler-soulbane': 'KoW-Twilight-Kin-Soulbane-right-isolated-1_WEB.png',
    'impaler-soulbane-on-nightmare': 'mikayel-updated-webp.webp',
    'mikayel-lord-of-nightmares': 'mikayel-updated-webp.webp',
    'navigator': (HEROES, (40, 0, 360, 560)),
    'summoner-crone': 'twilight-kin-summoner-crone-isolated.webp',
    'latheal-voidheart': 'kings-of-war-champions-latheal-voidheart-iso-nobg.webp',
    'navigator-on-void-skiff': SKIFF,
    'corsair-voidwalkers': 'KoW-Twilight-Kin-Corsair-Troop-left-isolated-1_WEB.png',
    'corsair-fleetwardens': 'MGKWV301-Corsairs-Regiment_1_WEB.webp',
    'corsair-wranglers': 'MGKWV305-Voidwranglers_WEB.webp',
    'voidtouched-weavers': (TOUCHED, (670, 500, 1015, 1060)),
    'nightmares-creepers': (TOUCHED, (30, 645, 390, 1060)),
    'bound-butchers': 'butcher1.webp',
    'bound-reapers': (REAPERS, (0, 0, 552, 482)),
    'bound-phantoms': 'KoW-Nightstalker-Phantoms-isolated_WEB.png',
    'voidtouched-mutants': (TOUCHED, (630, 60, 1040, 510)),
    'bound-ravagers': 'butcher3.webp',
    'impalers': 'KoW-Twilight-Kin-Impaler-regiment-B-isolated-1_CLIPPED_WEB.png',
    'corsair-void-skiffs': SKIFF,
    'impaler-berserkers': ('tk-impaler-voidblights-blog-image.webp', (0, 60, 297, 433)),
    'bound-soulflayers': 'c-2974-bound-soulflayers.webp',
    'twilight-assassin': 'twilight-kin-assassin-isolated.webp',
    'xursia': 'twilight-kin-xursia-isolated.webp',
    'bound-butcher-fleshripper': 'butcher-fleshripper.webp',
    'bound-mind-screech': 'VAN_Nightstalkers-reshoot-Mind-Screech-left-isolated-WEB.webp',
    'goredrake': 'Goredrake-isolated.webp',
    'void-shard': 'twilight-kin-voidshard-isolated-1.webp',
    'bound-terror': 'KoW-Nightstalker-Terror-isolated_WEB.webp',
    'bound-voidlurker': 'KoW-Nightstalkers-Void-Lurker-front-isolated-WEB.webp',
    'skiff-reel': SKIFF,
    'captain-grimdance': (COMPANY, (45, 395, 455, 745)),
    'the-rejects': (COMPANY, (55, 740, 520, 945)),
    'the-void-sisters': (COMPANY, (465, 405, 975, 705)),
}

CLEAR = {
    'captain-grimdance': ((0, 0, 155, 30), (0, 0, 0, 0)),
    'bound-reapers': ((480, 295, 552, 482), (255, 255, 255, 255)),
    'voidtouched-weavers': ((308, 470, 345, 560), (255, 255, 255, 255)),
}


def main(src, only):
    for k, v in PICS.items():
        if only and k not in only:
            continue
        f, box = v if isinstance(v, tuple) else (v, None)
        im = Image.open(os.path.join(src, f))
        im = im.crop(box) if box else im
        if k in CLEAR:
            im = im.convert('RGBA')
            im.paste(CLEAR[k][1], CLEAR[k][0])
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
        im.save(os.path.join(OUT, f'twilight-kin-{k}.webp'), quality=82, method=6)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
