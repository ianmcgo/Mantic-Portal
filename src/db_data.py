import html, json, os

from vg_data import block, inline, sec

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(BASE, '..')
DIR = os.path.join(BASE, 'dreadball')
IMG = 'images/dreadball/'
STATS = ['S', 'A', 'Sp', 'Sk', 'Ar']


def text(name):
    return open(os.path.join(DIR, name), encoding='utf-8').read()


def has(n):
    return os.path.exists(os.path.join(ROOT, IMG, n + '.webp'))


def abilities():
    return dict(l.split('|', 1) for l in text('abilities.txt').split('\n') if '|' in l)


def ab_list(s, known, who):
    out = [a.strip() for a in s.split(';') if a.strip()]
    for a in out:
        if a not in known:
            raise SystemExit('dreadball: no text for ability "%s" (%s)' % (a, who))
    return out


def pics(t, k):
    out, i = [], 1
    while has('%s-%s%d' % (t, k, i)):
        out.append('%s-%s%d' % (t, k, i))
        i += 1
    return out


def wiki_slugs():
    return {a['slug'] for n in ('wiki_articles.json', 'wiki_entities.json') for a in json.load(open(os.path.join(BASE, n), encoding='utf-8'))}


def team_slug(n):
    return n.lower().replace("'", '').replace(' ', '-')


def teams(ab):
    out, t = [], None
    known = wiki_slugs()
    for l in text('teams.txt').split('\n'):
        f = l.split('|')
        if l.startswith('# '):
            t = {'id': f[0][2:], 'n': f[1], 'r': f[2], 'c': f[3], 'w': f[4], 'p': [], 'v': []}
            t['img'] = 'team-' + t['id'] if has('team-' + t['id']) else ''
            out.append(t)
        elif f[0] == 'L':
            t['l'] = f[1]
        elif f[0] == 'Y':
            t['y'] = f[1]
        elif f[0] == 'P':
            t['p'].append({'k': f[1], 'role': f[2], 'n': f[3] or f[2], 'm': int(f[4]), 's': [int(c) for c in f[5]], 'c': int(f[6]), 'q': int(f[7]), 'a': ab_list(f[8], ab, t['n']), 'g': pics(t['id'], f[1])})
        elif f[0] == 'X':
            t['x'] = [int(c) for c in f[1:5]]
        elif f[0] == 'V':
            v = f[2].split(';')
            if len(v) != 6:
                raise SystemExit('dreadball: advancement table of %s has %d rows' % (t['n'], len(v)))
            t['v'].append([f[1], v])
        elif f[0] == 'T':
            t['t'] = [f[1], f[2]]
        elif f[0] == 'B':
            t['b'] = f[1]
    for t in out:
        t['w'] = next((w for w in (team_slug(t['n']), t['w']) if w in known), '')
        if t['p'] and not all(p['g'] for p in t['p']):
            raise SystemExit('dreadball: no picture for a Player of ' + t['n'])
    return out


def people(ab):
    out, known = [], {a['dbp']: a['slug'] for a in json.load(open(os.path.join(BASE, 'wiki_entities.json'), encoding='utf-8')) if a.get('dbp')}
    for l in text('people.txt').split('\n'):
        if not l:
            continue
        f = l.split('|')
        u = {'t': f[0], 'id': f[1], 'n': f[2], 'role': f[4], 'm': int(f[5]), 's': [int(c) for c in f[6]], 'c': int(f[7]), 'a': ab_list(f[8], ab, f[2]), 'pg': f[9], 'l': f[10], 'g': [f[1]] if has(f[1]) else []}
        if f[0] == 'C':
            u['team'] = f[3]
        elif f[3]:
            u['giant'] = 1
        if len(f) > 11:
            u['alt'] = [{'n': a[0], 'role': a[1], 'm': int(a[2]), 's': [int(c) for c in a[3]]} for a in (x.split(':') for x in f[11].split(','))]
        if u['id'] in known:
            u['w'] = known[u['id']]
        if not u['g']:
            raise SystemExit('dreadball: no picture for ' + f[2])
        out.append(u)
    return out


def parts(ab):
    out, b = {}, None
    for l in text('parts.txt').split('\n'):
        f = l.split('|')
        if l.startswith('# '):
            b = {'n': f[1], 'm': int(f[2]), 's': [int(c) for c in f[3]], 'c': int(f[4]), 'r': [], 'sl': [], 'ex': []}
            out[f[0][2:]] = b
        elif f[0] == 'R':
            b['r'].append({'k': f[1], 'n': f[2], 'c': int(f[3]), 'u': f[4]})
        elif f[0] == 'N':
            b['note'] = f[1]
        elif f[0] == 'S':
            b['sl'].append({'k': f[1], 'n': f[2], 'x': int(f[3].rstrip('!')), 'q': int(f[3].endswith('!')), 'o': []})
        elif f[0] == 'O':
            fx = [x for x in f[3].split(';') if x]
            for x in fx:
                if x not in STATS + ['Mv'] and x not in ab:
                    raise SystemExit('dreadball: unknown upgrade ' + x)
            o = {'k': f[1], 'n': f[2].rstrip('*'), 'e': fx, 'c': int(f[4])}
            if f[2].endswith('*'):
                o['st'] = 1
            if len(f) > 5:
                o['for'] = f[5]
            if has('part-' + f[1]):
                o['g'] = 'part-' + f[1]
            b['sl'][-1]['o'].append(o)
        elif f[0] == 'E':
            b['ex'].append({'k': f[1], 'g': f[2], 'o': [x.split(':') for x in f[3].split()]})
    return out


def db_data():
    ab = abilities()
    t = teams(ab)
    d = {'ab': ab, 'teams': t, 'people': people(ab), 'parts': parts(ab)}
    for x in t:
        for _, v in x['v']:
            for r in v:
                for a in r.split(' or '):
                    if a not in ab and a not in ('Strength', 'Agility', 'Speed', 'Skill', 'Move', 'Choose', 'Remove Fragile'):
                        raise SystemExit('dreadball: unknown advancement ' + a)
    print('dreadball: %d teams, %d captains and MVPs, %d abilities' % (len(t), len(d['people']), len(ab)))
    return d


def cells():
    out = {}
    for c in range(-5, 6):
        r = -11 + abs(c) / 2
        while r <= 11 - abs(c) / 2:
            out[(c, r)] = ''
            r += 1
    for s in (1, -1):
        for zc, k, mid, bon, wing in ((3, 2.5, (3.5, 4.5, 5.5), 6.5, (4, 5)), (-3, 2.5, (3.5, 4.5, 5.5), 6.5, (4, 5)), (0, 6, (7, 8, 9), 10, (7.5, 8.5))):
            p = 3 if zc == 0 else 1
            out[(zc, s * k)] = 'k%d' % p
            for m in mid:
                out[(zc, s * m)] = 'z%d' % p
            for w in wing:
                out[(zc - 1, s * w)] = out[(zc + 1, s * w)] = 'z%d' % p
            out[(zc, s * bon)] = 'b%d' % p
        out[(4 * s, 9 * s)] = 'e'
    for (c, r) in list(out):
        if abs(r) < 1 and not out[(c, r)]:
            out[(c, r)] = 'm'
    out[(-5, -1.5)] = 'r'
    return out


def pitch():
    fill = {'': '#17303a', 'm': '#22525f', 'z1': '#7d5a1c', 'k1': '#e0a63a', 'b1': '#a9792a', 'z3': '#7c2a2a', 'k3': '#e2564f', 'b3': '#ab3a38', 'e': '#2c7a4a', 'r': '#6a4d9c'}
    lab = {'k1': '1', 'b1': '2', 'k3': '3', 'b3': '4', 'e': 'In', 'r': 'Ref'}
    q, h = 22, 2 * 22 * 0.866
    out = []
    for (c, r), t in sorted(cells().items(), key=lambda x: (x[0][1], x[0][0])):
        x, y = r * h, c * q * 1.5
        pts = ' '.join('%.1f,%.1f' % (x + a * h / 2 if b else x, y + d) for a, b, d in ((0, 0, -q), (1, 1, -q / 2), (1, 1, q / 2), (0, 0, q), (-1, 1, q / 2), (-1, 1, -q / 2)))
        out.append('<polygon points="%s" fill="%s"/>' % (pts, fill[t]))
        if t in lab:
            out.append('<text x="%.1f" y="%.1f">%s</text>' % (x, y + 5, lab[t]))
    w, hh = 11.6 * h, 5 * q * 1.5 + q + 4
    return '<figure class="kow-fig db-pitch"><svg viewBox="%.0f %.0f %.0f %.0f" role="img" aria-label="Diagram of the pitch">%s</svg><figcaption>The pitch lying on its side, with the Visiting half on the left. Bright hexes are Strike Hexes, and the numbers are the points for a Strike in that zone, or from that bonus hex.</figcaption></figure>' % (-w, -hh, 2 * w, 2 * hh, ''.join(out))


def db_block(ls):
    out, buf = [], []
    for l in ls + [None]:
        if l is None or l == 'PITCH' or l[:1] == '!':
            out.append(block(buf))
            buf = []
            if l == 'PITCH':
                out.append(pitch())
            elif l:
                n, _, c = l[1:].partition('|')
                out.append('<figure class="kow-fig"><img src="%s%s.webp" loading="lazy" alt="%s"><figcaption>%s</figcaption></figure>' % (IMG, n, html.escape(c), html.escape(c)))
        else:
            buf.append(l)
    return ''.join(out)


def db_rules():
    out, ab = [], abilities()
    for l in text('rules.txt').split('\n'):
        if l.startswith('# '):
            out.append([l[2:], []])
        elif l.startswith('## '):
            t, _, p = l[3:].partition('|')
            out[-1][1].append([t, p, []])
        elif l == 'ABILITIES':
            out.append(['Player Abilities', [[k, 'Teams', [v]] for k, v in ab.items()]])
        elif l.strip():
            out[-1][1][-1][2].append(l)
    return {'v': 'DreadBall Second Edition, free rulebook, with the Update of September 2021', 'c': [{'t': t, 's': [sec(s, db_block(ls), p) for s, p, ls in ss]} for t, ss in out], 'g': []}
