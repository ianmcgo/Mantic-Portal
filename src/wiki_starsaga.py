import json, os, re

from wiki_nexus import slugify, split

BASE = os.path.dirname(os.path.abspath(__file__))
SRC = {
    'R': 'Star Saga Core Rulebook (Mantic Games, 2017)',
    'M': 'Mantic blog, "Star Saga Week – Meet the Mercenaries" (11 December 2017)',
    'A': 'Star Saga Kickstarter alpha rules, missions A, B and 1 (Mantic Games)',
    'T': 'Mantic blog, "12 Days of Christmas: Star Saga expands in 2018" (1 January 2018)',
    'X': 'Mantic blog, "12 Days of Christmas: Star Saga expands in 2018" (1 January 2018)',
    'U': 'Warpath Universe Wiki lore',
}
HEAD = '## From Star Saga'


def picture(spec):
    name, cap = spec.split('~')
    path = 'images/starsaga/' + (name[1:] if name[0] == '=' else 'rules/' + name) + '.webp'
    if not os.path.exists(os.path.join(BASE, '..', path)):
        raise SystemExit('no picture ' + path)
    return [path, cap, SRC['R']]


def main():
    ep, ap, ip = (os.path.join(BASE, f) for f in ('wiki_entities.json', 'wiki_articles.json', 'wiki_images.json'))
    ents = [e for e in json.load(open(ep, encoding='utf-8')) if not e.get('ss')]
    arts = json.load(open(ap, encoding='utf-8'))
    imgs = {k: [x for x in v if not x[0].startswith('images/starsaga/')] for k, v in json.load(open(ip, encoding='utf-8')).items()}
    by = {x['slug']: x for x in ents + arts}
    ours = {v for k, v in SRC.items() if k != 'U'}
    for x in by.values():
        x['text'] = re.sub(r'\n*' + HEAD + r'\n.*?(?=\n## From |\Z)', '', x.get('text') or '', flags=re.S).strip()
        x['src'] = [s for s in x['src'] if s not in ours]
    seen, new = set(), 0
    for rec in ('\n' + open(os.path.join(BASE, 'starsaga', 'wiki.txt'), encoding='utf-8').read()).split('\n% ')[1:]:
        head, text = rec.split('\n', 1)
        p = [x.strip() for x in head.split('|')]
        text = text.strip()
        if p[0] == 'new':
            e = {'title': p[1], 'slug': slugify(p[1]), 'kind': p[2], 'aliases': split(p[3]), 'text': text, 'ew': None, 'dz': None, 'src': [SRC[k] for k in p[4].split(';')], 'ss': 1}
            if e['slug'] in by:
                raise SystemExit('exists: ' + e['slug'])
            by[e['slug']] = e
            ents.append(e)
            new += 1
            pics = p[5]
        else:
            e = by[p[1]]
            e['text'] = (e['text'] + '\n\n' + HEAD + '\n\n' + re.sub(r'^## ', '### ', text, flags=re.M)).strip()
            for k in p[2].split(';'):
                if SRC[k] not in e['src']:
                    e['src'].append(SRC[k])
            pics = p[3]
        if e['slug'] in seen:
            raise SystemExit('twice: ' + e['slug'])
        seen.add(e['slug'])
        got = [picture(x) for x in split(pics)]
        if got:
            imgs[e['slug']] = imgs.get(e['slug'], []) + got
    names = {}
    for x in ents + arts:
        for a in {x['title'], *(x.get('aliases') or [])}:
            if names.setdefault(a.lower(), x['slug']) != x['slug']:
                print('shared name', a, names[a.lower()], x['slug'])
    for path, data in ((ep, ents), (ap, arts), (ip, {k: v for k, v in imgs.items() if v})):
        json.dump(data, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(new, 'new pages,', len(seen) - new, 'extended')


if __name__ == '__main__':
    main()
