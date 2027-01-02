import os
import sys
from PIL import Image
import blackbg
from k4_img_basileans import OUT, flat, holes
from k4_img_dwarfs import biggest

REPO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'images')
MELEE = 'nature-feraun-tribal-warriors-melee-weapons-isolated.webp'
SLINGS = 'nature-feraun-tribal-warriors-slings-high-angle-isolated-troop.webp'
CHIEF = 'nature-feraun-tribal-chieftan-isolated.webp'
HERDER = 'Tree-Herder.jpeg'
PICS = {
    'gladewalker-druid': 'nature-gladewalker-druid-2026-isolated.webp',
    'chieftain': CHIEF,
    'avatar-of-the-green-lady': 'nature-avatar-of-the-green-lady-isolated.webp',
    'flaxhoof': 'Centaur-Chief.jpeg',
    'the-wiltfather': HERDER,
    'avatar-of-the-father': 'nature-avatar-of-the-father-isolated.webp',
    'druid': 'KoW-forces-of-Nature-Druid-2019.png',
    'tribal-songweaver': 'nature-feraun-tribal-songweaver-isolated.webp',
    'ydrin-thorncreeper': 'nature-champion-ydrin-thorncreeper-isolated-blog.webp',
    'forest-warden': '@kow4/elves-forest-warden.webp',
    'centaur-chief': 'nature-centaur-chief-2026-isolated.webp',
    'knight-champion': '=kow-brotherhood-green-lady.jpg',
    'tribal-warriors': MELEE,
    'tribal-hunters': SLINGS,
    'order-of-the-thorn': '@vanguard/brotherhood-foot-knight.webp',
    'critters': '*dungeon-adventures-critters-animals-28mm-pvc-contents.webp',
    'forest-shamblers': 'va-forces-of-nature-forest-shambler.png',
    'centaur-bray-striders': 'fon-centaurs-melee-blog.webp',
    'natures-knights': '@vanguard/brotherhood-mounted-knight.webp',
    'spirit-walkers': '=Tribal-Warrior.png',
    'grymbrocks': CHIEF,
    'air-elementals': 'KoW-Air-Elementals-Regiment-isolated_WEB.png',
    'earth-elementals': '@vanguard/nature-earth-elemental.webp',
    'fire-elementals': 'va-forces-of-nature-fire-elemental.png',
    'water-elementals': 'va-trident-realm-water-elemental.png',
    'centaur-bray-hunters': 'KoW-Forces-of-Nature-centaur-with-bow-isolated_WEB.png',
    'beast-of-nature': 'beast-of-nature-isolated-with-wings.webp',
    'guardian-brutes': 'nature-guardian-brutes-high-angle-isolated-rider.webp',
    'scorchwings': 'KoW-Scorchwings-regiment-isolated_WEB.png',
    'tree-herder': HERDER,
    'greater-air-elemental': 'KoW-Greater-Air-Elemental-isolated_WEB.png',
    'greater-fire-elemental': 'Greater-Fire-Elemental.jpeg',
    'greater-water-elemental': 'KoW_Greater-Water-Elemental-isolated-left.png',
    'greater-earth-elemental': 'kw-forces-of-nature-greater-earth-elemental.jpg',
    'great-totem': '=@pannithor/kb-herd-totem.webp',
    'the-swift-shots': SLINGS,
    'warriors-of-the-oak-and-ash': MELEE,
    'flaxhoofs-finest': 'centaur-regiment.webp',
}
CHORUS = ['greater-air-elemental', 'fire-elementals', 'water-elementals', 'greater-earth-elemental']


def save(im, k):
    im.thumbnail((620, 620), Image.LANCZOS)
    im.convert('RGB').save(os.path.join(OUT, f'forces-of-nature-{k}.webp'), quality=82, method=6)


def one(src, k, v):
    raw, many = v[0] == '=', v[0] == '*'
    v = v.lstrip('=*')
    im = Image.open(os.path.join(REPO, v[1:]) if v[0] == '@' else os.path.join(src, v))
    if k == 'critters':
        im = im.crop((0, int(im.height * .07), im.width, im.height))
    if k == 'knight-champion':
        im = im.crop((0, 0, im.width, int(im.height * .62)))
    if raw:
        save(im.convert('RGB'), k)
        return
    if im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 250:
        im = flat(im)
    elif v[0] != '@':
        tmp = os.path.join(src, '_tmp.png')
        im.convert('RGB').save(tmp)
        blackbg.run(tmp, tmp)
        im = holes(Image.open(tmp).convert('RGB'))
    im = im.convert('RGB') if many else biggest(im.convert('RGB'))
    b = im.convert('L').point(lambda x: 255 if x > 24 else 0).getbbox()
    p = 14
    save(im.crop((max(0, b[0] - p), max(0, b[1] - p), min(im.width, b[2] + p), min(im.height, b[3] + p))), k)


def chorus():
    im = Image.new('RGB', (620, 620))
    for i, k in enumerate(CHORUS):
        a = Image.open(os.path.join(OUT, f'forces-of-nature-{k}.webp'))
        a.thumbnail((300, 300), Image.LANCZOS)
        im.paste(a, (i % 2 * 310 + (310 - a.width) // 2, i // 2 * 310 + (310 - a.height) // 2))
    save(im, 'primal-chorus')


def main(src, only):
    for k, v in PICS.items():
        if not only or k in only:
            one(src, k, v)
    chorus()


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
