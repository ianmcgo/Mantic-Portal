import json, os, re

from vg_data import factions, vg_data

BASE = os.path.dirname(os.path.abspath(__file__))
BOOK = 'Kings of War: Vanguard Free Rules 1.5 (Mantic Games)'
CARDS = 'Kings of War: Vanguard Warbands (Mantic Games)'
HEAD = '## Vanguard warband'
STORY = '## Stories from the free rules'
OPEN = '[[vanguard]]'


def slugify(t):
    return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')


def drop(text, head):
    return re.sub(r'\n\n' + re.escape(head) + r'\n\n.*?(?=\n\n## |\Z)', '', text, flags=re.S)


def place(text, head, body):
    text = drop(text, head)
    m = re.search(r'\n\n## (Ship card|Fleet list)', text)
    block = '\n\n' + head + '\n\n' + body
    return text[:m.start()] + block + text[m.start():] if m else text.rstrip() + block


def cite(a, line):
    a['src'] = [x for x in a.get('src') or [] if x != line] + [line]


def stories():
    out, on = [], False
    for l in open(os.path.join(BASE, 'vanguard', 'rules.txt'), encoding='utf-8').read().split('\n'):
        if l.startswith('# '):
            on = l == '# Stories'
        elif on and l.startswith('## '):
            out.append('### ' + l[3:].split('|')[0])
        elif on and l.strip() and l[0] != '!':
            out.append(l)
    return '\n\n'.join(out)


def join(n):
    return ', '.join(n[:-1]) + ' and ' + n[-1] if len(n) > 1 else n[0]


def main():
    p, ip = os.path.join(BASE, 'pannithor_wiki.json'), os.path.join(BASE, 'pannithor_images.json')
    d, imgs = json.load(open(p, encoding='utf-8')), json.load(open(ip, encoding='utf-8'))
    d['articles'] = [a for a in d['articles'] if not a.get('vg')]
    by = {a['slug']: a for a in d['articles']}
    for s in list(imgs):
        imgs[s] = [x for x in imgs[s] if not x[0].startswith('images/vanguard/')]
        if not imgs[s]:
            del imgs[s]
    data = vg_data()
    units, facs = data['units'], factions()
    uid = {u['id']: u for u in units}
    wiki = {f['id']: f['wiki'] for f in facs}
    people = [l.rstrip('\n').split('|') for l in open(os.path.join(BASE, 'vanguard', 'people.txt'), encoding='utf-8') if '|' in l]

    def pic(slug, u, cap=None):
        if u['img'] and not u.get('pn'):
            L = imgs.setdefault(slug, [])
            if all(x[0] != u['img'] for x in L):
                L.append([u['img'], cap or u['n'] + ', Vanguard model', CARDS])
                return 1
        return 0

    for f in facs:
        if not f['wiki']:
            continue
        a, us = by[f['wiki']], [u for u in units if u['f'] == f['id']]
        body = f['l'] + '\n\nIn Vanguard the warband can call on ' + join(sorted(u['n'] for u in us)) + '.\n\nIt has its own ways of fighting: ' + join([re.sub(r' \(.*', '', n) for n, _ in f['a']]) + '. Its spellcasters may learn ' + join([re.sub(r' \(.*', '', n) for n, _ in f['s']]) + '.\n\n' + OPEN if f['a'] and f['s'] else f['l'] + '\n\n' + OPEN
        a['text'] = place(a['text'], HEAD, body)
        cite(a, CARDS)
        n = 0
        for u in sorted(us, key=lambda u: ('Command' not in u['c'], u['c'][0] == 'Grunt')):
            if n < 4:
                n += pic(f['wiki'], u)
    names = {}
    for a in d['articles']:
        for t in [a['title']] + (a.get('aliases') or []):
            names.setdefault(t.lower(), a)
    hit = 0
    for u in units:
        a = names.get(u['n'].lower())
        if not a or a['kind'] in ('faction', 'game') or (a.get('fac') and wiki[u['f']] and wiki[u['f']] not in a['fac']) or len(imgs.get(a['slug'], [])) > 3:
            continue
        hit += pic(a['slug'], u)
    for i, t, body in people:
        s, u = slugify(t), uid[i]
        if s in by:
            raise SystemExit('page exists already: ' + s)
        art = {'title': t, 'slug': s, 'kind': 'unit' if 'Daughter' in t else 'person', 'ew': None, 'dz': None, 'text': body + (f"\n\nIn Kings of War: Vanguard {t.split(',')[0]} is a named mercenary worth {u['p']} points." if u['f'] == 'mercs' else f"\n\nIn Kings of War: Vanguard {t} is a named member of the warband, worth {u['p']} points.") + '\n\n' + OPEN, 'src': [CARDS], 'aliases': [t], 'vg': 1}
        if 'Daughter' in t:
            art['fac'] = [wiki[u['f']]]
        d['articles'].append(art)
        by[s] = art
        pic(s, u, t)
    g = by['kings-of-war-vanguard']
    g['text'] = drop(drop(drop(g['text'], STORY), '## Named characters'), '## Factions')
    g['text'] = g['text'].rstrip() + '\n\n' + STORY + '\n\n' + stories()
    stars = sorted({u['n'] for u in units if u.get('star')})
    g['text'] += '\n\n## Named characters\n\nA warband may have one of these: ' + join(stars) + '.'
    g['text'] += '\n\n## Factions\n\nThere are warbands for ' + join([by[f['wiki']]['title'] for f in facs if f['wiki']]) + '.\n\n' + OPEN
    cite(g, BOOK)
    cite(g, CARDS)
    for n, c in (('battle', 'Warbands meet in the streets'), ('diorama', 'Nightstalkers ambush the Sisterhood'), ('castle', 'Night over a fortress'), ('art-dwarf', 'A dwarf lord in battle')):
        imgs.setdefault(g['slug'], []).append([f'images/vanguard/rules/{n}.webp', c, BOOK])
    for s, n, c in (('nightstalkers', 'diorama', 'Nightstalkers ambush the Sisterhood'), ('goblins', 'photo-shoot', 'Goblins on mawbeasts'), ('basileans', 'art-high', 'A High Paladin'), ('northern-alliance', 'art-huscarl', 'A Huscarl')):
        imgs[s].append([f'images/vanguard/rules/{n}.webp', c, BOOK])
    json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(imgs, open(ip, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(people), 'pages', hit, 'pictures on unit pages', len(d['articles']), 'articles')


if __name__ == '__main__':
    main()
