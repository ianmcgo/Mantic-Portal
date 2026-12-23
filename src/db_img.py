import glob, os, re, subprocess, sys, tempfile
from PIL import Image

BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, '..', 'images', 'dreadball')

FIGS = {
    'trontek': (37, 'g6 g1 j3 j2 s4 s5'), 'smackers': (39, 'g2 g3 j1 j5 j6 j4'), 'delvers': (41, 'g1 g2 j3 j6 s5 s4'),
    'stealers': (43, 'g1 g6 s3 s2 s5 s4'), 'sirens': (45, 'g1 j6 j4 j3 s5 s2'), 'mystics': (47, 's4 s1 s3 s6 s2 s5'),
    'chargers': (49, 'g4 g3 j5 j6 s1 s2'), 'chiefs': (51, 'g3 j6 j1 j4 s5 s2'), 'avalanchers': (53, 'g1 g3 g6 j5 j4 j2'),
    'kolossals': (55, 'j1 j3 j4 j5 j6 j7 j8 j2'), 'ancients': (57, 'g1 g2 u3 u6 s4 s5'), 'starhawks': (59, 'g1 j2 j3 s5 s6 s4'),
    'rebs': (61, 'g3 a2 j1 s4'), 'oceanics': (63, 'g2 j3 s1 s4'), 'roses': (65, 'g4 j1 j2 s3'),
    'rockslides': (67, 'g3 g4 j2 s1'), 'lifers': (69, 'g2 j1 j3 s4 s5'), 'nebulas': (71, 'j2 j1 s3 s4'),
    'ghosts': (73, 'g1 j2 s3 s4'), 'shards': (75, 'g1 g4 g5 j3 j2'), 'philosophers': (77, 'j1 j2 j3 j4'),
    'wanderers': (79, 'g1 j5 j3 j4 s2'), 'allstars': (81, 'g2 g1 j3 s4 s5'), 'treesharks': (83, 'g2 j1 j3 s4 s5'),
    'tectonics': (85, 'g1 g3 j5 j2 j4'), 'revenants': (87, 'u5 g4 j6 a1 s2 k3'), 'kryptics': (90, 'g4 g3 j6 j1 s2 s5'),
    'brutes': (95, 'g20 g21 j24 j22 s23 s19'), 'rejects': (97, 'g2 a3 j4 b5 c8 c9 s6 d7 e1'),
}
PEOPLE = {98: 'logan joe', 99: 'gorim reek', 100: 'wildcard meekel', 101: 'firewall ludwig', 102: 'kal riller', 103: 'johndoe mellisandra', 104: 'galdo irsala', 105: 'graggot excavator', 106: 'brickbat kailasa', 107: 'phantasm crypt', 108: 'mzei kryphos', 109: 'romeo nahuatl', 110: 'raiden burke', 111: 'davitz bruteforce'}
PHOTOS = {'smackers': 38, 'delvers': 40, 'stealers': 42, 'sirens': 44, 'mystics': 46, 'chargers': 48, 'chiefs': 50, 'avalanchers': 52, 'kolossals': 54, 'ancients': 56, 'starhawks': 58, 'rebs': 60, 'oceanics': 62, 'rockslides': 66, 'lifers': 68, 'nebulas': 70, 'ghosts': 72, 'shards': 74, 'philosophers': 76, 'wanderers': 78, 'allstars': 80, 'treesharks': 82, 'tectonics': 84, 'revenants': 86, 'kryptics': 88, 'brutes': 92, 'rejects': 96}
PARTS = {94: 'mono quadlegs birdlegs quadwheels armoured', 95: {1: 'bodya', 2: 'aircannon', 3: 'hammer', 4: 'hand', 5: 'launcher', 6: 'wrecking', 7: 'claw', 8: 'ram', 9: 'glove', 10: 'grab', 11: 'crane', 12: 'bodyb', 13: 'quadeye', 14: 'bodyc', 15: 'radar', 16: 'bodyd', 17: 'slim', 18: 'tank'}}


def cuts(pdf, a, b):
    tmp = tempfile.mkdtemp()
    subprocess.run(['pdfimages', '-png', '-p', '-f', str(a), '-l', str(b), pdf, tmp + '/i'], check=True)
    fs, out, raw, i = sorted(glob.glob(tmp + '/i-*.png')), {}, {}, 0
    while i < len(fs):
        p = int(re.search(r'i-(\d+)-\d+\.png', fs[i])[1])
        im = Image.open(fs[i])
        if im.mode != 'L':
            raw.setdefault(p, []).append(im.convert('RGB'))
        if i + 1 < len(fs) and im.mode == 'RGB':
            m = Image.open(fs[i + 1])
            if m.mode == 'L' and m.size == im.size and max(im.size) > 100:
                im = im.convert('RGB')
                im.putalpha(m)
                bb = m.point(lambda v: 255 if v > 20 else 0).getbbox()
                out.setdefault(p, []).append(im.crop(bb) if bb else im)
                i += 2
                continue
        i += 1
    return out, raw


def save(im, name, box=300, q=82):
    im.thumbnail((box, box))
    im.save(os.path.join(OUT, name + '.webp'), quality=q, method=6)


def main(book, martian):
    os.makedirs(OUT, exist_ok=True)
    c, raw = cuts(book, 36, 131)
    for t, (p, s) in FIGS.items():
        n = {}
        for x in s.split():
            n[x[0]] = n.get(x[0], 0) + 1
            save(c[p][int(x[1:]) - 1], '%s-%s%d' % (t, x[0], n[x[0]]))
    for p, s in PEOPLE.items():
        for k, x in enumerate(s.split()):
            save(c[p][k], x)
    for p, s in MVPS.items():
        for k, x in s.items():
            save(c[p][k - 1], x)
    for t, p in PHOTOS.items():
        save(max(raw[p], key=lambda i: i.width * i.height), 'team-' + t, 900, 78)
    for p, s in PARTS.items():
        for k, x in (s.items() if isinstance(s, dict) else enumerate(s.split(), 1)):
            save(c[p][k - 1], 'part-' + x, 160)
    m, _ = cuts(martian, 2, 2)
    for k, x in zip((1, 0, 2, 3), 'g1 j1 j2 s1'.split()):
        save(m[2][k], 'redplanets-' + x)


MVPS = {112: 'asylum buzzcut', 113: 'enforcer grak', 114: 'lyra nightshade', 115: 'number88 praetorian', 116: 'rico schnorkel', 117: 'wyn yurik', 118: 'alphasimian barricade', 119: 'bigmech dozer', 120: 'spawn synechdoche', 121: '- brank skarathron', 122: 'karadon', 123: 'alokhan blitz', 124: 'eclipse ekoo', 125: 'gemini hexan', 126: 'kreed slalaran', 127: 'orabb1 drake', 128: 'jnotheen pathfinder', 129: 'ragnarok kaioh', 130: 'grubaugh thunder', 131: 'veteran ateo'}
MVPS = {p: {k: x for k, x in enumerate(s.split(), 1) if x != '-'} for p, s in MVPS.items()}

if __name__ == '__main__':
    main(*sys.argv[1:3])
