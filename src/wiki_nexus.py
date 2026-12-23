import glob, json, os, re

BASE = os.path.dirname(os.path.abspath(__file__))
NEXUS = 'Deadzone: Nexus Psi (Mantic Games, 2016)'
RULES = 'Deadzone Rulebook, second edition (Mantic Games, 2016)'
HEADS = {'N': '## From Deadzone: Nexus Psi', 'R': '## From the second edition Deadzone rulebook'}
BOOK_OLD = '- Deadzone: Nexus Psi campaign book.'
BOOK_NEW = '- Deadzone: Nexus Psi (second edition supplement, 2016: new units, two elite army lists, zombie rules, a solo campaign and a two-player campaign). Mantic also sells an earlier digital Nexus Psi supplement.'
LEAD = {'N': 'Deadzone: Nexus Psi: ', 'R': 'Second edition Deadzone rulebook: '}


def slugify(t):
    return re.sub(r'[^a-z0-9]+', '-', t.lower().replace("'", '')).strip('-')


def records():
    for f in sorted(glob.glob(os.path.join(BASE, 'nexuspsi', '*.txt'))):
        head, body = None, []
        for line in open(f, encoding='utf-8').read().split('\n') + ['% end']:
            if line.startswith('% '):
                if head:
                    yield head, '\n'.join(body).strip()
                head, body = line[2:], []
            else:
                body.append(line)


def pages(nums):
    out = []
    for a, b in nums:
        out.append(f'{a}-{b}' if b != a else str(a))
    return ('pp. ' if len(out) > 1 or '-' in out[0] else 'p. ') + ', '.join(out)


def sources(spec):
    got = {}
    for part in spec.split(';'):
        k, p = part.split()
        a, _, b = p.partition('-')
        got.setdefault(k, []).append((int(a), int(b or a)))
    return [f'{NEXUS if k == "N" else RULES}, {pages(v)}' for k, v in got.items()]


def strip(text):
    for k in 'NR':
        text = re.sub(r'\n*' + re.escape(HEADS[k]) + r'\n.*?(?=\n## |\Z)', '', text, flags=re.S)
        text = re.sub(r'(?:^|\n\n)' + re.escape(LEAD[k]) + r'.*?(?=\n\n## |\Z)', '', text, flags=re.S)
    return text.strip()


def split(v):
    return [x.strip() for x in v.split(';') if x.strip() and x.strip() != '-']


def main():
    ep, ap = os.path.join(BASE, 'wiki_entities.json'), os.path.join(BASE, 'wiki_articles.json')
    ents = [e for e in json.load(open(ep, encoding='utf-8')) if not e.get('np')]
    arts = json.load(open(ap, encoding='utf-8'))
    by = {x['slug']: x for x in ents + arts}
    facs = {x['slug'] for x in arts if x['kind'] == 'faction'}
    cat = {u['name'].split(' (')[0] for l in json.load(open(os.path.join(BASE, 'dz_teams.json'), encoding='utf-8'))['catalogue'].values() for u in l}
    seen = set()
    new = 0
    for x in by.values():
        x['text'] = strip(x.get('text') or '')
        x['src'] = [s for s in x['src'] if not s.startswith((NEXUS, RULES))]
        if x['kind'] != 'faction':
            x.pop('fac', None)
        x.pop('dzu', None)
    for head, text in records():
        p = [x.strip() for x in head.split('|')]
        opt = dict((a.strip(), b.strip()) for a, b in (x.split(':', 1) for x in p[3:]))
        src = sources(opt['src'])
        kind = 'N' if opt['src'].startswith('N') else 'R'
        if p[0] == 'new':
            e = {'title': p[1], 'slug': slugify(p[1]), 'kind': p[2], 'aliases': [], 'text': text, 'ew': None, 'dz': None, 'src': src, 'np': 1}
            if e['slug'] in by:
                raise SystemExit('exists: ' + e['slug'])
            by[e['slug']] = e
            ents.append(e)
            new += 1
        else:
            e = by[p[1]]
            if p[1] in seen:
                raise SystemExit('twice: ' + p[1])
            e['text'] = (e['text'] + '\n\n' + (HEADS[kind] + '\n\n' if p[2] == 'h' else LEAD[kind]) + text).strip()
            e['src'] += src
            if 'title' in opt:
                e['title'] = opt['title']
        seen.add(e['slug'])
        if 'alias' in opt:
            e['aliases'] = split(opt['alias'])
        for k in ('fac', 'dzu', 'weapons'):
            if k in opt:
                e[k] = split(opt[k])
        for f in e.get('fac', []):
            if f not in facs:
                raise SystemExit(f'{e["slug"]}: no faction {f}')
        for u in e.get('dzu', []):
            if u not in cat:
                raise SystemExit(f'{e["slug"]}: no Deadzone unit {u}')
    b = by['books']
    b['text'] = b['text'].replace(BOOK_OLD, BOOK_NEW)
    names = {}
    for x in ents:
        for a in x.get('aliases') or []:
            if names.setdefault(a.lower(), x['slug']) != x['slug']:
                print('shared name', a, names[a.lower()], x['slug'])
    for path, data in ((ep, ents), (ap, arts)):
        json.dump(data, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(new, 'new pages,', len(seen) - new, 'extended')


if __name__ == '__main__':
    main()
