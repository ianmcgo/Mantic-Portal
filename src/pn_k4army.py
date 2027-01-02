import json
import os
import re
import unicodedata

from kow4_data import k4_units

BASE = os.path.dirname(os.path.abspath(__file__))
HEAD = '## Kings of War 4th edition lore'
PIC = 'Kings of War 4th edition unit picture (Mantic Games)'


def slugify(t):
    t = unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode().lower().replace("'", '')
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-')


def read(n):
    return json.load(open(os.path.join(BASE, n), encoding='utf-8'))


def write(n, d):
    json.dump(d, open(os.path.join(BASE, n), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


def cut(text):
    i = text.find(HEAD)
    if i < 0:
        return text
    j = text.find('\n## ', i + len(HEAD))
    return (text[:i].rstrip() + ('\n\n' + text[j + 1:] if j >= 0 else '')).strip()


def put(a, text, src):
    i = a['text'].find(HEAD)
    if i < 0:
        a['text'] = (a['text'] + '\n\n' + HEAD + '\n\n' + text).strip()
    else:
        j = a['text'].find('\n## ', i + len(HEAD))
        j = len(a['text']) if j < 0 else j
        a['text'] = (a['text'][:j].rstrip() + '\n\n' + text + '\n' + a['text'][j:]).strip()
    fresh = [s for s in src if s not in a['src']]
    a['k4src'] = a.get('k4src', []) + fresh
    a['src'] = a['src'] + fresh


def same(path, img):
    a, b = os.path.join(BASE, '..', path), os.path.join(BASE, '..', 'images', 'kow4', img + '.webp')
    return os.path.exists(a) and open(a, 'rb').read() == open(b, 'rb').read()


def main():
    merged = k4_units()['units']
    d, im, links = read('pannithor_wiki.json'), read('pannithor_images.json'), read('ref_links.json')
    d['articles'] = [a for a in d['articles'] if not a.get('k4new')]
    for a in d['articles']:
        a['text'] = cut(a['text'])
        old = a.pop('k4src', [])
        a['src'] = [s for s in a['src'] if s not in old]
        a.pop('k4', None)
        a.pop('k4army', None)
    im = {k: [e for e in v if not (len(e) > 2 and (e[2] or '').startswith(PIC))] for k, v in im.items()}
    for f in sorted(os.listdir(os.path.join(BASE, 'kow4', 'wiki'))):
        if not f.endswith('.json'):
            continue
        army = f[:-5]
        w = read('kow4/wiki/' + f)
        by = {a['slug']: a for a in d['articles']}
        used = {x for a in d['articles'] for x in a.get('aliases') or []}
        for n in w['new']:
            s = slugify(n['title'])
            if s in by:
                raise SystemExit('page already exists: ' + s)
            a = {'title': n['title'], 'slug': s, 'kind': n['kind'], 'ew': None, 'dz': None, 'text': n['text'], 'src': n['src'], 'tag': '', 'aliases': [x for x in n['aliases'] if x not in used], 'k4new': 1}
            if n['kind'] == 'unit':
                a['fac'] = [w['faction']]
            d['articles'].append(a)
            by[s] = a
            for u in n['units']:
                w['units'][u] = s
        fac = by[w['faction']]
        fac['k4army'] = army
        put(fac, *w['section'])
        for s, (text, src) in w['add'].items():
            put(by[s], text, src)
        units = merged[army]
        for u in units:
            s = w['units'].get(u['id'])
            if not s:
                raise SystemExit(f'{army}: no wiki page for unit {u["id"]}')
            by[s].setdefault('k4', []).append([army, u['id']])
            if not any(x in by[s]['src'] for x in w['stats']):
                by[s]['src'] = by[s]['src'] + w['stats']
                by[s]['k4src'] = by[s].get('k4src', []) + w['stats']
            if u.get('img') and not any(same(e[0], u['img']) for e in im.get(s, [])):
                im.setdefault(s, []).append([f'images/kow4/{u["img"]}.webp', w.get('captions', {}).get(u['id'], u['name']), PIC + (', ' + w['credits'][u['id']] if u['id'] in w.get('credits', {}) else '')])
        extra = set(w['units']) - {u['id'] for u in units}
        if extra:
            raise SystemExit(f'{army}: wiki names unknown units {sorted(extra)}')
        links.update(w['links'])
    write('pannithor_wiki.json', d)
    write('pannithor_images.json', {k: v for k, v in im.items() if v})
    write('ref_links.json', dict(sorted(links.items())))


if __name__ == '__main__':
    main()
