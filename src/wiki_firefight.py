import json, os, re, sys

from wiki_nexus import BASE, pages, slugify, split

BOOK = 'Warpath: Firefight Rulebook, first edition (Mantic Games)'
FREE = 'Firefight Free Rules, second edition (Mantic Games, 2022)'
HEAD = '## From the Warpath: Firefight rulebook'
LISTS = {'B': BOOK, 'R': BOOK, 'F': FREE}


def sources(spec):
    got = {}
    for part in spec.split(';'):
        k, p = part.split()
        a, _, b = p.partition('-')
        got.setdefault(LISTS[k], []).append((int(a), int(b or a)))
    return [f'{k}, {pages(v)}' for k, v in got.items()]


def records():
    head, body = None, []
    for line in open(os.path.join(BASE, 'firefight', 'wiki.txt'), encoding='utf-8').read().split('\n') + ['% end']:
        if line.startswith('% '):
            if head:
                yield head, '\n'.join(body).strip()
            head, body = line[2:], []
        else:
            body.append(line)


def pictures(src):
    from PIL import Image
    out = {}
    for line in open(os.path.join(BASE, 'firefight', 'wiki_pictures.txt'), encoding='utf-8'):
        if not line.strip():
            continue
        name, key, pg, cap, slugs = line.strip().split('|')
        path = f'images/firefight/{name}.webp'
        if src:
            im = Image.open(os.path.join(src, key + '.png')).convert('RGB')
            im.thumbnail((1000, 1000), Image.LANCZOS)
            im.save(os.path.join(BASE, '..', path), quality=80, method=6)
        for s in slugs.split(', '):
            out.setdefault(s, []).append([path, cap, sources(pg)[0]])
    return out


def main(src):
    ep, ap, ip = (os.path.join(BASE, f) for f in ('wiki_entities.json', 'wiki_articles.json', 'wiki_images.json'))
    ents = [e for e in json.load(open(ep, encoding='utf-8')) if not e.get('ffb')]
    arts = json.load(open(ap, encoding='utf-8'))
    imgs = {k: [x for x in v if not x[0].startswith('images/firefight/ff-')] for k, v in json.load(open(ip, encoding='utf-8')).items()}
    by = {x['slug']: x for x in ents + arts}
    facs = {x['slug'] for x in arts if x['kind'] == 'faction'}
    for x in by.values():
        x['text'] = re.sub(r'\n*' + re.escape(HEAD) + r'\n.*?(?=\n## |\Z)', '', x.get('text') or '', flags=re.S).strip()
        x['src'] = [s for s in x['src'] if not s.startswith((BOOK, FREE))]
    names = {a.lower(): x['slug'] for x in ents for a in [x['title']] + (x.get('aliases') or [])}
    new = 0
    seen = set()
    for head, text in records():
        p = [x.strip() for x in head.split('|')]
        if p[0] == 'new':
            slug = slugify(p[1])
            if slug in by:
                raise SystemExit('exists: ' + slug)
            opt = dict((a.strip(), b.strip()) for a, b in (x.split(':', 1) for x in p[4:]))
            e = {'title': p[1], 'slug': slug, 'kind': p[2], 'aliases': split(opt.get('alias', '')), 'text': text, 'ew': None, 'dz': None, 'src': sources(p[3]), 'ffb': 1}
            if 'fac' in opt:
                e['fac'] = split(opt['fac'])
                if set(e['fac']) - facs:
                    raise SystemExit(slug + ': no faction')
            for a in e['aliases']:
                if names.setdefault(a.lower(), slug) != slug:
                    print('shared name', a, names[a.lower()], slug)
            by[slug] = e
            ents.append(e)
            new += 1
        else:
            e = by[p[1]]
            if p[1] in seen:
                raise SystemExit('twice: ' + p[1])
            seen.add(p[1])
            e['text'] = (e['text'] + '\n\n' + HEAD + '\n\n' + text).strip()
            e['src'] += sources(p[2])
    n = 0
    for s, v in pictures(src).items():
        if s not in by:
            raise SystemExit('no page ' + s)
        have = imgs.setdefault(s, [])
        have.extend(v)
        n += len(v)
        if not by[s]['src']:
            raise SystemExit('no source ' + s)
    imgs = {k: v for k, v in imgs.items() if v}
    for path, data in ((ep, ents), (ap, arts), (ip, imgs)):
        json.dump(data, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(new, 'new pages,', len(seen), 'extended,', n, 'picture places')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '')
