import html, json, os

from vg_data import block, inline, sec

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(BASE, '..')
DIR = os.path.join(BASE, 'starsaga')


def text(name):
    return open(os.path.join(DIR, name), encoding='utf-8').read()


def need(path):
    if not os.path.exists(os.path.join(ROOT, path)):
        raise SystemExit('starsaga: no picture ' + path)
    return path


def ss_data():
    d = json.loads(text('units.json'))
    pages = {a['slug'] for f in ('wiki_articles.json', 'wiki_entities.json') for a in json.load(open(os.path.join(BASE, f), encoding='utf-8'))}
    for u in d['units']:
        if u.get('wiki') not in pages:
            u.pop('wiki', None)
        u['img'] = need('images/starsaga/%s.webp' % u.get('img', u['id']))
        art = 'images/starsaga/%s-art.webp' % u['id']
        if os.path.exists(os.path.join(ROOT, art)):
            u['art'] = art
    for g in d['gear']:
        p = 'images/starsaga/gear/%s.webp' % g['id']
        if os.path.exists(os.path.join(ROOT, p)):
            g['img'] = p
    return d


def fig(name, cap=''):
    c = html.escape(cap)
    return '<figure class="kow-fig"><img src="%s" loading="lazy" alt="%s">%s</figure>' % (need('images/starsaga/rules/%s.webp' % name), c, '<figcaption>' + c + '</figcaption>' if c else '')


def cards(kind, d):
    none = 'Named in the rulebook, but the card is not printed.'
    if kind == 'SKILLS':
        rows = [(s['n'], s['a'] + (', %d credits' % s['c'] if s['c'] else ''), s['t'] or none) for s in d['skills']]
    elif kind == 'GEAR':
        rows = [(g['n'], g['k'] + (', %d credits' % g['c'] if g['c'] else ''), g['t']) for g in d['gear']]
    else:
        rows = [(n['n'], ('Level %d, Reinforce %d' % (n['l'], n['r'])) if n['r'] is not None else n['l'], n['t']) for n in d['nexus']]
    return ''.join('<p><b>%s</b> <i>(%s)</i><br>%s</p>' % (inline(a), inline(b), inline(c)) for a, b, c in rows)


def ss_rules():
    d, chapters = ss_data(), []
    for l in text('rules.txt').split('\n'):
        if l.startswith('# '):
            chapters.append([l[2:], []])
        elif l.startswith('## '):
            t, _, p = l[3:].partition('|')
            chapters[-1][1].append([t, p, []])
        elif l.strip():
            chapters[-1][1][-1][2].append(l)
    out = []
    for t, ss in chapters:
        out.append({'t': t, 's': [sec(s, cards(ls[0], d) if ls[0] in ('SKILLS', 'GEAR', 'NEXUS') else block(ls, fig), p) for s, p, ls in ss]})
    return {'v': 'Star Saga Core Rulebook, 1st edition (2017)', 'c': out, 'g': []}
