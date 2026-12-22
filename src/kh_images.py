import json, os, subprocess, sys, tempfile, glob
import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'images', 'kowh')
OFFSET = [-1, 49, 98]

FULL = (0, 0, 1, 1)
PICS = {
    'spearmen': ('47.5', FULL), 'heavy-spearmen': ('33.0', FULL), 'warriors': ('61.2', (.08, .15, 1, 1)),
    'legion': ('39.0', (.22, .18, .9, .85)), 'celts': ('46.0', None), 'levy': ('29.0', (.1, .3, 1, 1)),
    'pikemen': ('73.3', FULL), 'heavy-pikemen': ('73.1', (0, 0, .62, .95)), 'bowmen': ('53.0', None),
    'crossbowman': ('106.0', None), 'slingers': ('111.0', (.5, .28, 1, .9)), 'handguns': ('56.1', (.12, .15, .62, .62)),
    'skirmishers': ('69.0', (.3, .6, 1, 1)), 'cavalry': ('54.0', FULL), 'knights': ('10.0', None),
    'light-cavalry': ('121.0', FULL), 'horse-archers': ('80:58,1056,846,1318', None), 'cataphracts': ('82.0', None),
    'dog': ('83.0', (.46, .15, .82, .85)), 'chariots-british': ('59.0', (0, .6, 1, 1)),
    'chariot-archers': ('66.0', (.15, .22, .85, .58)), 'chariots-chinese': ('65.0', FULL),
    'elephant': ('63.2', (.3, 0, 1, 1)), 'bolt-thrower': ('56.0', None), 'stone-thrower': ('28.1', None),
    'trebuchet': ('125.0', (0, .1, 1, 1)), 'cannon': ('56.1', (.38, .4, .92, .9)), 'general': ('123.1', None),
    'standard': ('7.1', None), 'hero': ('17.0', None),
    'fanatics': ('57:75,1060,850,1290', None), 'carnyx': ('60:58,985,420,1330', None), 'boudicca': ('61.0', None),
    'horde': ('83.1', (.3, .08, 1, 1)), 'celt-cavalry': ('61.1', FULL),
    'elephants': ('63.0', FULL), 'carthage-spears': ('63.1', FULL),
    'chu-ko-nu': ('65.1', FULL), 'chinese-cavalry': ('65.2', FULL), 'chinese-riders': ('64.0', None),
    'egypt-chariots': ('67.0', (0, .05, .72, .85)), 'egypt-chariot-archers': ('67.1', (0, 0, .55, .33)),
    'egypt-warriors': ('67.1', (.32, .33, 1, .78)), 'egypt-archers': ('66.0', (0, .42, 1, 1)),
    'ramesses': ('67.0', (.44, .4, 1, 1)), 'saracen-cavalry': ('36.0', None),
    'thebans': ('69.1', (.18, .28, 1, .92)), 'tarantines': ('69.1', (.18, 0, .74, .38)), 'epaminondas': ('68.1', None),
    'hoplites': ('23.0', FULL), 'rajputs': ('71.0', FULL), 'indian-chariots': ('71.1', FULL),
    'indian-archers': ('71.2', FULL), 'desert-cavalry': ('37.0', FULL),
    'companions': ('47.3', FULL), 'phalanx': ('73.0', FULL),
    'immortals': ('75.2', FULL), 'persian-archers': ('75.0', (0, .1, 1, .62)), 'persian-cavalry': ('75.1', FULL),
    'triarii': ('37.1', FULL), 'praetorian': ('77.3', None), 'first-cohort': ('77.0', (0, .25, 1, .95)),
    'caesar': ('77.2', None), 'legion-line': ('2.0', FULL), 'roman-archers': ('52.0', (.3, .15, 1, .55)),
    'spartans': ('79.0', FULL), 'krypteia': ('78.0', None), 'spartan-block': ('111.1', (.15, 0, 1, .7)),
    'scythian-cataphracts': ('81.0', FULL), 'sarmatians': ('81.1', FULL), 'steppe-riders': ('81.2', FULL),
    'dacians': ('83.1', FULL), 'spartacus': ('83.2', (.36, 0, .86, .85)), 'thracian-line': ('83.2', FULL),
    'steppe-archer': ('19.1', None), 'steppe-line': ('8.0', FULL),
    'housecarls': ('85.0', None), 'axemen': ('123.0', FULL),
    'frank-spears': ('87.0', FULL), 'frank-lancers': ('87.1', FULL),
    'norman-knights': ('88.0', None), 'norman-crossbows': ('89.1', (.12, .15, .9, .7)),
    'norman-infantry': ('89.2', (0, .35, 1, .9)), 'william': ('89.2', (.42, 0, .66, .56)),
    'polish-shooters': ('90.0', FULL), 'rus': ('124.0', FULL), 'rus-foot': ('124.0', (0, 0, .72, .62)), 'slav-cavalry': ('91.0', None),
    'huscarls': ('93.0', FULL), 'viking-berserkers': ('93.1', FULL), 'viking-line': ('93.2', FULL),
    'templars': ('95:75,722,830,1275', FULL), 'teutonic': ('95.0', FULL), 'templar': ('94.0', None), 'crusader-foot': ('11.1', FULL),
    'samurai': ('97.0', (.3, .25, .85, .95)), 'samurai-cavalry': ('97.2', FULL), 'samurai-general': ('97.1', (.3, .2, .85, .9)), 'teppo': ('12:75,1030,440,1330', None),
    'mongol-archers': ('99.2', FULL), 'mongol-lancers': ('99.0', FULL), 'mongol-skirmish': ('99.1', FULL),
    'genghis': ('99.1', (.42, .28, .74, 1)), 'byzantine-cavalry': ('50.0', FULL), 'byzantine-lancers': ('11.0', FULL),
    'janissary-archers': ('24:58,1030,846,1325', None), 'bombard': ('28.0', (.02, .14, .98, .98)),
    'longbowmen': ('105.0', (.3, .25, 1, .9)), 'english-line': ('105.0', FULL), 'men-at-arms': ('105.1', (.2, .42, 1, .95)), 'english-models': ('104.0', None),
    'english-archers': ('19.0', (.02, .2, .98, .72)),
    'french-knights': ('107.2', FULL), 'french-line': ('107.3', FULL), 'pavise': ('106.3', None),
    'landsknechts': ('108.0', FULL), 'winter-knights': ('57.0', FULL),
    'highlanders': ('26.0', FULL), 'wallace': ('26.0', (.12, .3, .66, 1)), 'late-pikes': ('31.0', FULL),
    'genoese': ('110.0', (0, .25, 1, 1)), 'cretans': ('73.0', (.38, .5, .75, 1)), 'peltasts': ('111.1', (0, .35, 1, 1)),
    'undead': ('112.0', FULL), 'gargoyle': ('113.0', FULL), 'ogres': ('114.0', (0, .55, .55, 1)),
    'sorcerer': ('118.0', (.3, .25, .68, .85)), 'druid': ('18:597,997,809,1299', None),
}
MASTER = {
    'Spearmen': 'spearmen', 'Heavy Spearmen': 'heavy-spearmen', 'Warriors': 'warriors', 'Heavy Warriors': 'legion',
    'Berserkers': 'celts', 'Levy': 'levy', 'Pikemen': 'pikemen', 'Heavy Pikemen': 'heavy-pikemen', 'Bowmen': 'bowmen',
    'Crossbowmen': 'crossbowman', 'Slingers': 'slingers', 'Hand Cannons': 'handguns', 'Skirmishers': 'skirmishers',
    'Cavalry': 'cavalry', 'Heavy Cavalry': 'knights', 'Light Cavalry': 'light-cavalry', 'Horse Archers': 'horse-archers',
    'Cataphracts': 'cataphracts', 'War Dogs': 'dog', 'Chariots': 'chariots-british', 'Chariot Archers': 'chariot-archers',
    'Heavy Chariots': 'chariots-chinese', 'War Elephants': 'elephant', 'Small Bolt Thrower': 'bolt-thrower',
    'Catapult': 'stone-thrower', 'Mangonel': 'stone-thrower', 'Trebuchet': 'trebuchet', 'Cannon': 'cannon',
    'General': 'general', 'Army Standard Bearer': 'standard', 'Hero': 'hero', 'Musician': 'carnyx',
    'Swiss Pikemen': 'late-pikes', 'Genoese Crossbowmen': 'genoese', 'Balearic Slingers': 'slingers', 'Rhodian Slingers': 'slingers',
    'Cretan Archers': 'cretans', 'Thracian Peltasts': 'peltasts', 'Numidian Cavalry': 'desert-cavalry',
    'Undead Warriors': 'undead', 'Huge Warriors': 'ogres', 'Winged Warriors': 'gargoyle', 'Evil Sorcerer': 'sorcerer', 'Wizard': 'druid',
}
THEME = {
    'barbarians': ('warriors', {'Fanatics': 'fanatics', 'Headhunters': 'fanatics', 'Harii': 'horde', 'Carnyx Blower': 'carnyx', 'Boudicca': 'boudicca', 'Cavalry': 'celt-cavalry', 'Light Cavalry': 'celt-cavalry'}),
    'carthaginians': ('elephants', {'Sacred Band of Carthage': 'carthage-spears', 'North African War Elephants': 'elephants', 'Hannibal Barca': 'elephant', 'Spearmen': 'carthage-spears', 'Light Cavalry': 'desert-cavalry'}),
    'chinese': ('chinese-cavalry', {'Chu-Ko-Nu': 'chu-ko-nu', 'Sun Tzu': 'chinese-riders', 'Cavalry': 'chinese-cavalry', 'Heavy Cavalry': 'chinese-cavalry', 'Chariots': 'chariots-chinese', 'General': 'chinese-riders', 'Hero': 'chinese-riders'}),
    'egyptians': ('egypt-chariots', {'Chariots': 'egypt-chariots', 'Chariot Archers': 'egypt-chariot-archers', 'Mamluks': 'saracen-cavalry', 'Braves of the King': 'egypt-warriors', 'Ramesses the Great': 'ramesses', 'Bowmen': 'egypt-archers', 'Warriors': 'egypt-warriors'}),
    'greeks': ('hoplites', {'Sacred Band of Thebes': 'thebans', 'Tarantine Cavalry': 'tarantines', 'Epaminondas': 'epaminondas', 'Spearmen': 'hoplites', 'General': 'epaminondas'}),
    'indian': ('rajputs', {'Rajput Warriors': 'rajputs', 'Super Heavy Chariots': 'indian-chariots', 'Indian War Elephants Horde': 'elephants', 'Bowmen': 'indian-archers', 'Cavalry': 'desert-cavalry', 'Light Cavalry': 'desert-cavalry', 'Heavy Chariots': 'indian-chariots'}),
    'macedonians': ('phalanx', {'Foot Companions': 'heavy-pikemen', 'Companion Cavalry': 'companions', 'Silver Shields': 'pikemen', 'Heavy Cavalry': 'companions'}),
    'persians': ('immortals', {'Immortals': 'immortals', 'Persian Elite Archers': 'persian-archers', 'Cavalry': 'persian-cavalry', 'Heavy Cavalry': 'persian-cavalry'}),
    'romans': ('first-cohort', {'Triarii': 'triarii', 'Praetorian Guard': 'praetorian', 'First Cohort': 'first-cohort', 'Praetorian Cavalry': 'cavalry', 'Gaius Julius Caesar': 'caesar', 'Warriors': 'legion-line', 'Bowmen': 'roman-archers', 'General': 'caesar'}),
    'spartans': ('spartans', {'Spartan Royal Guard': 'spartans', 'Krypteia': 'krypteia', 'Heavy Spearmen': 'spartan-block'}),
    'scythians': ('sarmatians', {'Scythian Foot Archers': 'bowmen', 'Scythian Horse Archers': 'horse-archers', 'Cataphracts': 'scythian-cataphracts', 'Light Cavalry': 'steppe-riders', 'Cavalry': 'steppe-riders'}),
    'thracians': ('thracian-line', {'Falxmen': 'dacians', 'Thracian Light Cavalry': 'steppe-riders', 'Spartacus': 'spartacus', 'Warriors': 'thracian-line'}),
    'huns': ('steppe-line', {'Hunnic Cavalry': 'steppe-archer', 'Horse Archers': 'steppe-archer', 'Cavalry': 'steppe-line'}),
    'anglo-saxons': ('axemen', {'Housecarl': 'housecarls', 'Anglo-Saxon Shieldwall': 'axemen'}),
    'franks': ('frank-spears', {'Frankish Spearmen': 'frank-spears', 'Frankish Lancers': 'frank-lancers', 'Cavalry': 'frank-lancers'}),
    'normans': ('norman-infantry', {'Norman Knights': 'norman-knights', 'William the Conqueror': 'william', 'Crossbowmen': 'norman-crossbows', 'Heavy Warriors': 'norman-infantry', 'Spearmen': 'norman-infantry', 'Heavy Spearmen': 'norman-infantry', 'Heavy Cavalry': 'norman-knights', 'Cavalry': 'norman-knights'}),
    'polish': ('polish-shooters', {'Druzhina': 'rus-foot', 'Crossbowmen': 'polish-shooters', 'Hand Cannons': 'polish-shooters'}),
    'slavs': ('rus', {'Ancient Slavs': 'rus-foot', 'Cavalry': 'slav-cavalry', 'Light Cavalry': 'slav-cavalry'}),
    'vikings': ('huscarls', {'Berserkers': 'viking-berserkers', 'Huscarls': 'huscarls', 'Warriors': 'viking-line', 'Heavy Warriors': 'viking-line'}),
    'crusaders': ('templars', {'Knights Templar': 'templars', 'Heavy Cavalry': 'teutonic', 'Spearmen': 'crusader-foot', 'Heavy Spearmen': 'crusader-foot', 'General': 'templar', 'Hero': 'templar'}),
    'japanese': ('samurai-cavalry', {'Samurai': 'samurai', 'Samurai Cavalry': 'samurai-cavalry', 'Hand Cannons': 'teppo', 'General': 'samurai-general'}),
    'mongols': ('mongol-lancers', {'Mongol Horse Archers': 'mongol-archers', 'Mongol Lancers': 'mongol-lancers', 'Mongol Skirmish Lancers': 'mongol-skirmish', 'Genghis Khan': 'genghis'}),
    'byzantines': ('byzantine-cavalry', {'Varangian Guard': 'axemen', 'Cavalry': 'byzantine-lancers', 'Heavy Cavalry': 'byzantine-lancers', 'Cataphracts': 'byzantine-cavalry'}),
    'ottomans': ('saracen-cavalry', {'Janissary Archers': 'janissary-archers', 'Bombard': 'bombard', 'Cavalry': 'saracen-cavalry', 'Light Cavalry': 'saracen-cavalry', 'Bowmen': 'janissary-archers'}),
    'aztecs': ('', {}),
    'conquistadors': ('handguns', {'Arquebusiers': 'handguns'}),
    'english': ('english-line', {'Longbowmen': 'longbowmen', 'Edward the Black Prince': 'english-models', 'Bowmen': 'english-archers', 'Heavy Warriors': 'men-at-arms'}),
    'french': ('french-knights', {'Chevaliers': 'french-knights', 'Pikemen': 'french-line', 'Heavy Warriors': 'pavise', 'Heavy Cavalry': 'french-knights'}),
    'holy-roman-empire': ('landsknechts', {'Landsknechts': 'landsknechts', 'Doppelsoldner': 'landsknechts', 'Heavy Cavalry': 'winter-knights'}),
    'scottish': ('highlanders', {'Highlanders': 'highlanders', 'Mons Meg': 'bombard', 'William Wallace': 'wallace', 'Pikemen': 'late-pikes'}),
}


def pages(pdfs, tmp):
    out = {}
    for i, pdf in enumerate(pdfs):
        subprocess.run(['pdfimages', '-j', pdf, f'{tmp}/{i}'], check=True)
        rows = subprocess.run(['pdfimages', '-list', pdf], capture_output=True, text=True, check=True).stdout.splitlines()[2:]
        for r in rows:
            q = r.split()
            k = int(q[0]) + OFFSET[i]
            if q[2] == 'image' and k not in out:
                out[k] = glob.glob(f'{tmp}/{i}-{int(q[1]):03d}.*')[0]
    return out


def cutout(im):
    a = np.asarray(im).astype(np.float32)
    s = [nd.uniform_filter(a[..., k], 3) for k in range(3)]
    warm = s[0] - s[2]
    bg = (s[0] > 168) & (s[1] > 140) & (warm > 8) & (warm < 75)
    grad = np.hypot(nd.sobel(s[1], 0), nd.sobel(s[1], 1)) / 4
    bg &= grad < 16
    lab, n = nd.label(bg)
    sz = nd.sum(bg, lab, range(1, n + 1))
    big = np.where(sz > bg.size * .0012)[0] + 1
    fg = ~np.isin(lab, big)
    fg = nd.binary_opening(fg, iterations=2)
    lab, n = nd.label(fg)
    if not n:
        return im
    sz = nd.sum(fg, lab, range(1, n + 1))
    ob = nd.find_objects(lab)
    keep = [i + 1 for i in range(n) if sz[i] > sz.max() * .12 and min(ob[i][0].stop - ob[i][0].start, ob[i][1].stop - ob[i][1].start) > 22]
    fg = np.isin(lab, keep)
    fg = nd.binary_erosion(fg, iterations=1)
    al = nd.gaussian_filter(fg.astype(np.float32), .8)
    ys, xs = np.where(fg)
    y0, y1, x0, x1 = max(0, ys.min() - 8), ys.max() + 8, max(0, xs.min() - 8), xs.max() + 8
    return Image.fromarray((a * al[..., None]).clip(0, 255).astype(np.uint8)).crop((x0, y0, min(x1, im.width), min(y1, im.height)))


def main(pdfs):
    boxes = json.load(open(os.path.join(HERE, 'kh_boxes.json')))
    os.makedirs(OUT, exist_ok=True)
    used = set(MASTER.values()) | {x for b, m in THEME.values() for x in [b, *m.values()] if x}
    with tempfile.TemporaryDirectory() as tmp:
        pg = pages(pdfs, tmp)
        for name in sorted(used):
            ref, rel = PICS[name]
            if ':' in ref:
                p, b = ref.split(':')
                box = [int(x) for x in b.split(',')]
            else:
                p = ref.split('.')[0]
                box = list(boxes[ref])
                if rel is None:
                    box = [max(58, box[0] - 25), max(70, box[1] - 45), min(846, box[2] + 25), min(1325, box[3] + 12)]
            im = Image.open(pg[int(p)]).convert('RGB').crop(box)
            if rel is None:
                im = cutout(im)
            else:
                w, h = im.size
                im = im.crop((int(rel[0] * w) + 5, int(rel[1] * h) + 5, int(rel[2] * w) - 5, int(rel[3] * h) - 5))
            im.save(os.path.join(OUT, name + '.webp'), quality=84, method=5)
    for f in glob.glob(os.path.join(OUT, '*.webp')):
        if os.path.basename(f)[:-5] not in used:
            os.remove(f)
    json.dump({'': MASTER, **{k: dict(m, **({'*': b} if b else {})) for k, (b, m) in THEME.items()}}, open(os.path.join(HERE, 'kh_images.json'), 'w'), indent=1)
    print(len(used), 'pictures')


if __name__ == '__main__':
    main(sys.argv[1:4])
