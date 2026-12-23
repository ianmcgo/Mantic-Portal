import json, os, re, html, subprocess, urllib.parse
base = os.path.dirname(os.path.abspath(__file__))
API = 'https://www.manticgames.com/wp-json/wp/v2/'
def get(kind, q):
    u = API + kind + '?' + urllib.parse.urlencode({'search': q, 'per_page': 20, '_fields': 'link,title,source_url'})
    try:
        return json.loads(subprocess.run(['curl', '-s', '--max-time', '30', u], capture_output=True, text=True).stdout)
    except Exception:
        return []
STORE = 'https://www.manticgames.com/'
FIXED = [
    ('Warpath Sourcebook', STORE + 'warpath/books-warpath/warpath-sourcebook-digital/'),
    ('Warpath Firefight sourcebook', STORE + 'warpath/books-warpath/warpath-collection/'),
    ('Deadzone: Nexus Psi', STORE + 'deadzone/books/deadzone-nexus-psi/'),
    ('Deadzone Rulebook, second edition', STORE + 'deadzone/getting-started-deadzone/rulebook-2nd-edition-hardback/'),
    ('Deadzone Rulebook', STORE + 'deadzone/books/rulebook-tokens-pack/'),
    ('Deadzone army data and rules', STORE + 'deadzone/books/rulebook-tokens-pack/'),
    ('Firefight Rules', STORE + 'firefight/command-protocols-book-counters/'),
    ('Epic Warpath army data', STORE + 'epic-warpath/getting-started/rulebook-and-token-set/'),
    ('Armada Map Pack', STORE + 'armada/armada-map-pack/'),
    ('Armada: Seas Aflame (Mantic Games)', 'https://www.manticgames.com/armada/expansions/seas-aflame/'),
    ('Kings of War: The World of Pannithor (Mantic Games)', STORE + 'kings-of-war/books/'),
    ("Dungeon Saga: The Dwarf King's Quest Rulebook", STORE + 'dungeon-saga/dungeon-saga-dwarf-kings-quest/'),
    ('Dungeon Saga: The Path of the Righteous', STORE + 'dungeon-saga/dungeon-saga-path-of-the-righteous/'),
    ('Dungeon Saga Core Rules FAQ', STORE + 'dungeon-saga/dungeon-saga-faq-and-errata/'),
    ('Dungeon Saga Story Expansions FAQ', STORE + 'dungeon-saga/dungeon-saga-faq-and-errata/'),
    ("Dungeon Saga Adventurer's Companion FAQ", STORE + 'dungeon-saga/adventurers-companion-faq-digital-dungeon-saga/'),
    ('Mantic Companion', 'https://companion.manticgames.com/'),
    ('Halo: Flashpoint Rulebook', STORE + 'halo-flashpoint/getting-started/spartan-edition-updated/'),
    ('Halo: Flashpoint Index', 'https://haloflashpoint.com/the-app/my-collection/'),
    ('Warpath Universe Wiki lore', 'https://warpath-universe.fandom.com/wiki/Warpath_Universe_Wiki'),
]
def norm(s):
    s = html.unescape(s)
    return re.sub(r'[^a-z0-9]+', ' ', s.lower().replace('’', "'")).strip()
def load(n):
    return json.load(open(os.path.join(base, n), encoding='utf-8'))
refs = set()
def walk(x):
    if isinstance(x, dict):
        if isinstance(x.get('src'), list):
            refs.update(x['src'])
        for v in x.values():
            walk(v)
    elif isinstance(x, list):
        for v in x:
            walk(v)
for f in ['wiki_articles.json', 'wiki_entities.json', 'pannithor_wiki.json', 'halo_wiki.json']:
    walk(load(f))
pics = set()
for f in ['wiki_web_images.json', 'pannithor_images.json', 'halo_images.json']:
    for ims in load(f).values():
        for im in ims:
            if len(im) > 2 and im[2]:
                pics.add(im[2])
path = os.path.join(base, 'ref_links.json')
out = load('ref_links.json') if os.path.exists(path) else {}
miss = []
for r in sorted(refs):
    if r in out:
        continue
    m = re.match(r'Mantic Games (website|web store), "(.*)"$', r)
    if not m:
        continue
    kind = 'posts' if m.group(1) == 'website' else 'product'
    want = norm(m.group(2))
    hits = [h for h in get(kind, m.group(2)) if norm(h['title']['rendered']) == want]
    if not hits:
        q = re.sub(r'\(?DISCONTINUED\)?', '', m.group(2)).strip()
        hits = [h for h in get(kind, q) if norm(h['title']['rendered']) == want]
    if not hits:
        q = max(re.split(r'\s[–-]\s|: ', m.group(2)), key=len).strip(' ?!')
        hits = [h for h in get(kind, q) if norm(h['title']['rendered']) == want]
    if not hits and kind == 'posts':
        hits = [h for h in get('pages', m.group(2)) if norm(h['title']['rendered']) == want]
    if not hits:
        slug = re.sub(r'[^a-z0-9]+', '-', html.unescape(m.group(2)).lower().replace('’', '').replace("'", '')).strip('-')
        for k in (kind, 'pages'):
            u = API + k + '?' + urllib.parse.urlencode({'slug': slug, '_fields': 'link,title'})
            got = json.loads(subprocess.run(['curl', '-s', '--max-time', '30', u], capture_output=True, text=True).stdout or '[]')
            hits = [h for h in got if norm(h['title']['rendered']) == want]
            if hits:
                break
    if len(hits) >= 1:
        out[r] = hits[0]['link']
    else:
        miss.append(r)
for p in sorted(pics):
    if p in out or any(p.startswith(pre) for pre, _ in FIXED):
        continue
    fn = p.rsplit(' ', 1)[-1]
    full = re.sub(r'-\d+x\d+(\.\w+)$', r'\1', fn)
    stem = os.path.splitext(full)[0]
    hits = [h for h in get('media', stem) if h.get('source_url', '').rsplit('/', 1)[-1].lower() in (fn.lower(), full.lower())]
    if hits:
        out[p] = hits[0]['source_url']
    else:
        miss.append(p)
for r in sorted(refs | pics):
    for pre, url in FIXED:
        if r.startswith(pre):
            out[r] = url
            break
json.dump(out, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)
print(len(out), 'linked')
print('\n'.join(miss))
