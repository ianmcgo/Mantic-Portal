import os, sys
from PIL import Image

X, UP = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'images', 'dungeonsaga')

CUT = {
    'orlaf': 'a_04_058', 'madriga': 'a_04_060', 'danor': 'a_04_062', 'rordin': 'a_04_064', 'skeleton-warrior-scythe': 'a_04_066', 'skeleton-warrior': 'a_04_068',
    'skeleton-archer': 'a_04_070', 'dwarf-revenant': 'a_04_072', 'ghost': 'a_04_074', 'zombie': 'a_04_076', 'zombie-sword': 'a_04_078', 'armoured-zombie': 'a_04_080',
    'hoggar': 'a_04_082', 'mortibris': 'a_04_084', 'grund': 'a_04_086', 'elshara': 'a_04_088', 'zombie-troll': 'a_04_090', 'ibrahim': 'm_01_008', 'hegemon-guard': 'm_03_013',
    'f-bookcase': 'a_04_011', 'f-cabinet': 'a_04_013', 'f-weapon-rack': 'a_04_015', 'f-table': 'a_04_017', 'f-crypt': 'a_04_019', 'f-throne': 'a_04_021', 'f-well': 'a_04_023', 'f-lectern': 'a_04_025', 'f-book': 'a_04_027',
    'f-chest': 'a_04_029', 'f-chest-2': 'a_04_031', 'f-barrel': 'a_04_033', 'f-double-door': 'a_04_035', 'f-door': 'a_04_037', 'f-door-2': 'a_04_039', 'f-door-3': 'a_04_041', 'f-portcullis': 'a_04_043',
    'c-cave-in': 'a_05_016', 'c-lock-2': 'a_05_019', 'c-lock-3': 'a_05_022', 'c-lock-4': 'a_05_025', 'c-lock-5': 'a_05_028', 'c-ward-1': 'a_05_046', 'c-ward-2': 'a_05_049',
    'c-hero-green': 'a_05_052', 'c-hero-red': 'a_05_055', 'c-hero-yellow': 'a_05_058', 'c-hero-teal': 'a_05_061', 'c-star': 'a_05_064', 'c-bones': 'a_05_067', 'c-weak-spot': 'a_05_073', 'c-wound': 'a_05_070', 'c-heart': 'a_05_076',
    'c-spell-1': 'a_05_031', 'c-spell-2': 'a_05_034', 'c-spell-3': 'a_05_037', 'c-spell-4': 'a_05_040', 'c-power': 'a_05_043',
    'die-hero': 'a_05_103', 'die-overlord': 'a_05_106', 'k-ability': 'a_05_109', 'k-spell': 'a_05_112', 'k-overlord': 'a_05_115', 'k-item': 'a_05_118',
    's-move': 'm_03_006', 's-combat': 'm_03_008', 's-armour': 'm_03_010', 'i-hammer': 'b_03_005', 'i-book': 'b_04_022', 'i-potion': 'b_06_020', 'i-swords': 'b_06_022', 'i-key': 'b_08_054', 'i-fan': 'b_08_049',
    's-nosight': 'b_07_024', 's-sight': 'b_07_026', 'logo': 'a_01_007', 'roll-1': 'b_02_027', 'roll-2': 'b_03_029', 'roll-3': 'b_03_031', 'hearts': 'm_03_004',
}
ART = {
    'a-cover': 'a_01_002', 'a-temple': 'a_02_004', 'a-ambush': 'a_07_004', 'a-reaper': 'a_09_003', 'a-mortibris': 'a_10_003', 'a-villains': 'a_11_014', 'a-heroes': 'b_01_003', 'a-shade': 'b_02_003',
    'a-hall': 'b_05_014', 'a-battle': 'b_09_003', 'a-horde': 'b_10_003', 'a-quest-book': 'a_04_056', 'a-rulebook': 'a_04_053',
    'r-arcs': 'a_12_008', 'r-diagonal': 'a_12_021', 'r-breakaway': 'b_01_017', 'r-fight': 'b_02_011', 'r-damage': 'b_03_027', 'r-sight': 'b_04_008', 'r-range': 'b_04_013', 'r-wound': 'b_06_008', 'r-bones': 'b_06_012', 'r-injured': 'b_06_016',
    'r-large-arcs': 'b_10_011', 'r-large-1': 'b_10_016', 'r-large-2': 'b_10_020', 'r-large-3': 'b_10_024', 'r-panel': 'a_05_079', 'r-map': 'm_02_002', 'r-burn': 'b_08_024',
    'card-orlaf': 'a_05_081', 'card-rordin': 'a_05_083', 'card-madriga': 'a_05_085', 'card-danor': 'a_05_088', 'card-mortibris': 'a_05_091', 'card-elshara': 'a_05_094', 'card-grund': 'a_05_097', 'card-hoggar': 'a_05_100',
}


def save(im, name, side, q=82):
    im.thumbnail((side, side))
    im.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=q, method=6)


for n, f in CUT.items():
    im = Image.open(os.path.join(X, f + '.png')).convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
    save(im, n, 700 if n == 'logo' else 520 if n == 'hegemon-guard' else 130 if n[:2] == 's-' else 420)
for n, f in ART.items():
    im = Image.open(os.path.join(X, f + '.png')).convert('RGBA')
    bg = Image.new('RGBA', im.size, (12, 12, 16, 255))
    bg.alpha_composite(im)
    save((bg.crop(im.getbbox()) if n == 'r-map' else bg).convert('RGB'), n, 1600 if n == 'r-map' else 1100 if n[0] == 'a' else 760)
for n, f, box in (('ibrahim', '26140bdf-ibrahim-6tlbdk.jpg', (.07, .15, .345, .755)), ('venetia', '692a7ab1-venetia-u9hqqb.jpg', (.063, .19, .345, .77))):
    im = Image.open(os.path.join(UP, f)).convert('RGB')
    w, h = im.size
    save(im.crop((round(w * .02), round(h * .03), round(w * .98), round(h * .97))), 'card-' + n, 1100)
    save(im.crop(tuple(round(v * s) for v, s in zip(box, (w, h, w, h)))), 'art-' + n, 520)
