import json, os, re

base = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(base)
arts = json.load(open(os.path.join(base, 'wiki_articles.json'), encoding='utf-8')) + json.load(open(os.path.join(base, 'wiki_entities.json'), encoding='utf-8'))
FAC_KEYS = {'the-plague': ['plague', 'the-plague'], 'the-nameless': ['nameless'], 'mercs': []}
SKIP = {('lancer', 'sphyr-lancer.webp')}
EXTRA = {'mercs': ['images/units/blaine.webp', 'images/units/wrath.webp', 'images/units/the-survivor.webp']}
PINNED = {'forge-father-militia': 'images/units/militia.webp'}
BLAINE = {'images/units/blaine.webp', 'images/units/blaine-on-jetbike.webp'}

def norm(s):
    s = s.lower().replace('’', "'")
    s = re.sub(r'^the ', '', s)
    s = re.sub(r'\(beta\)', '', s)
    s = re.sub(r'[^a-z0-9]+', ' ', s).strip()
    return re.sub(r's\b', '', s)

def nice(p):
    return os.path.basename(p)[:-5].replace('ff-', '').replace('-', ' ').title().replace(' S ', "'s ")

caps, by_fac, alln, fcap = {}, {}, {}, {}
for f in ['ff_images.json', 'dz_images.json']:
    for fac, m in json.load(open(os.path.join(base, f), encoding='utf-8')).items():
        if fac.startswith('_'):
            continue
        for n, p in m.items():
            if not p.startswith('images/') or not os.path.exists(os.path.join(root, p)):
                continue
            n = n.replace(' (BETA)', '').replace('Warmonger Blaine - Legendary Mercenary', 'Warmonger Blaine')
            caps.setdefault(p, n)
            alln.setdefault(p, set()).add(n)
            fcap.setdefault((fac, p), n)
            if p not in BLAINE:
                by_fac.setdefault(fac, [])
                if p not in by_fac[fac]:
                    by_fac[fac].append(p)
for d in ['images/units', 'images/ff']:
    for fn in sorted(os.listdir(os.path.join(root, d))):
        caps.setdefault(d + '/' + fn, nice(fn))
names = {}
for p, c in caps.items():
    for n in alln.get(p, set()) | {c, os.path.basename(p)[:-5].replace('ff-', '').replace('-', ' ')}:
        names.setdefault(norm(n), set()).add(p)

out = {}
for a in arts:
    s = a['slug']
    if a['kind'] == 'faction':
        pics = []
        for k in FAC_KEYS.get(s, [s]):
            pics += [p for p in by_fac.get(k, []) if p not in pics]
        pics += [p for p in EXTRA.get(s, []) if p not in pics]
    elif a['kind'] in ('game', 'topic'):
        continue
    else:
        cand = [norm(c) for c in [a['title']] + a.get('aliases', []) + a.get('units', [])]
        exact = set()
        for c in cand:
            exact |= names.get(c, set())
        pics = [p for p in sorted(exact) if (s, os.path.basename(p)) not in SKIP]
        if not pics:
            long = [c for c in cand if len(c) >= 4]
            pics = sorted(p for p, c in caps.items() if any(' ' + x + ' ' in ' ' + norm(n) + ' ' for x in long for n in alln.get(p, set()) | {c, os.path.basename(p)[:-5].replace('-', ' ')}))
        pics = [p for p in pics if (s, os.path.basename(p)) not in SKIP]
    if pics:
        keys = FAC_KEYS.get(s, [s]) if a['kind'] == 'faction' else []
        out[s] = [[p, next((fcap[(k, p)] for k in keys if (k, p) in fcap), caps[p])] for p in pics]
for s, p in PINNED.items():
    out[s] = [[p, caps[p]]]
web = json.load(open(os.path.join(base, 'wiki_web_images.json'), encoding='utf-8'))
slugs = {a['slug'] for a in arts}
for s, ims in web.items():
    if s not in slugs:
        raise SystemExit('wiki_web_images.json: no page ' + s)
    have = out.setdefault(s, [])
    for path, cap, fn in ims:
        if not os.path.exists(os.path.join(root, path)):
            raise SystemExit('missing ' + path)
        have.append([path, cap, 'Mantic Games website (manticgames.com), picture ' + fn])
for s, ims in json.load(open(os.path.join(base, 'wiki_book_images.json'), encoding='utf-8')).items():
    if s not in slugs:
        raise SystemExit('wiki_book_images.json: no page ' + s)
    first = [list(i[:3]) for i in ims if i[3]]
    rest = [list(i[:3]) for i in ims if not i[3]]
    mine = {i[0] for i in ims}
    out[s] = first + [i for i in out.get(s, []) if i[0] not in mine] + rest
json.dump(out, open(os.path.join(base, 'wiki_images.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out), 'pages with pictures,', sum(len(v) for v in out.values()), 'pictures')
for k, v in out.items():
    print(k, [x[1] for x in v])
