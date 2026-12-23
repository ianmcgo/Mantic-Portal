import json, os

from pn_vanguard import cite, drop, place

BASE = os.path.dirname(os.path.abspath(__file__))
HEAD = '## Dungeon Saga'
PIC = 'images/dungeonsaga/'
SRC = {
    'RB': 'Dungeon Saga: The Dwarf King\'s Quest Rulebook (Mantic Games)',
    'FQ': 'Dungeon Saga Core Rules FAQ and Errata v1.1 (Mantic Games)',
    'XF': 'Dungeon Saga Story Expansions FAQ and Errata v1.0 (Mantic Games)',
    'CF': 'Dungeon Saga Adventurer\'s Companion FAQ (Mantic Games)',
    'PR': 'Dungeon Saga: The Path of the Righteous (Mantic Games)',
    'HC': 'Dungeon Saga Hero cards, Ibrahim and Venetia (Mantic Games)',
    'OR': 'Mantic Games web store, "Dungeon Saga Origins: Core Game"',
}


def records():
    for part in open(os.path.join(BASE, 'dungeonsaga', 'wiki.txt'), encoding='utf-8').read().split('\n@'):
        head, body = part.lstrip('@').split('\n', 1)
        yield head.split('|'), body.strip()


def main():
    p, ip = os.path.join(BASE, 'pannithor_wiki.json'), os.path.join(BASE, 'pannithor_images.json')
    d, imgs = json.load(open(p, encoding='utf-8')), json.load(open(ip, encoding='utf-8'))
    d['articles'] = [a for a in d['articles'] if not a.get('ds')]
    by = {a['slug']: a for a in d['articles']}
    for a in d['articles']:
        a['text'] = drop(a['text'], HEAD)
        if a.get('src'):
            a['src'] = [x for x in a['src'] if x not in SRC.values()]
    for s in list(imgs):
        imgs[s] = [x for x in imgs[s] if not x[0].startswith(PIC)]
        if not imgs[s]:
            del imgs[s]
    names = {t.lower() for a in d['articles'] for t in [a['title']] + (a.get('aliases') or [])}
    new = more = 0
    for h, body in records():
        if h[0] == 'new':
            title, slug, kind, al, src, pics = h[1:7]
            clash = slug in by or [t for t in [title] + al.split(';') if t.lower() in names]
            if clash:
                raise SystemExit('page exists already: ' + title)
            a = {'title': title, 'slug': slug, 'kind': kind, 'ew': None, 'dz': None, 'text': body, 'src': [], 'aliases': al.split(';'), 'ds': 1}
            if len(h) > 7:
                a['fac'] = h[7].split(',')
            d['articles'].append(a)
            by[slug] = a
            new += 1
        else:
            slug, src, pics = h[1:4]
            a = by[slug]
            a['text'] = place(a['text'], HEAD, body)
            more += 1
        for k in src.split(','):
            cite(a, SRC[k])
        for x in filter(None, pics.split(';')):
            n, cap = x.split(':', 1)
            if not os.path.exists(os.path.join(BASE, '..', PIC, n + '.webp')):
                raise SystemExit('no picture ' + n)
            imgs.setdefault(slug, []).append([PIC + n + '.webp', cap, SRC['HC' if n in ('ibrahim', 'art-ibrahim', 'art-venetia', 'card-ibrahim', 'card-venetia') else 'PR' if n in ('r-map', 'hegemon-guard') else 'RB']])
    c = d['cfg']
    if 'Dungeon Saga' not in c['games']:
        c['games'].append('Dungeon Saga')
    c['home']['gameNotes']['Dungeon Saga'] = 'Dungeon crawls: the Heroes of Dolgarth against Mortibris'
    json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(imgs, open(ip, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(new, 'pages', more, 'pages extended', len(d['articles']), 'articles')


if __name__ == '__main__':
    main()
