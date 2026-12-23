import json, os, re

from wiki_nexus import slugify, split

BASE = os.path.dirname(os.path.abspath(__file__))
SRC = {
    'R': 'DreadBall Second Edition Rulebook (Mantic Games, 2017)',
    'U': 'DreadBall Update (Mantic Games, 26 September 2021)',
    'V': 'DreadBall Martian Team and Red Planets Team Coach sheets (Mantic Games)',
    'H': 'Historic DreadBall Match 1: Neo-bots vs Yndij (Mantic Games)',
}
HEAD = '## From DreadBall'
RACE = {'trontek': '', 'sirens': '', 'chargers': 'meta-bots', 'lifers': '', 'nebulas': 'kalyshi', 'allstars': 'neo-bots', 'rejects': 'dreadball-xtreme', 'revenants': '', 'smackers': 'marauders', 'roses': 'hobgoblins'}
PAGE = {'logan': 'lucky-logan'}
PLAIN = {'drake', 'eclipse', 'blitz', 'gemini', 'crypt', 'veteran', 'enforcer', 'praetorian', 'pathfinder', 'asylum', 'raiden', 'phantasm', 'ludwig', 'hexan', 'kreed', 'grak', 'johndoe', 'barricade', 'spawn', 'thunder', 'joe', 'dozer', 'excavator', 'wildcard', 'buzzcut', 'firewall', 'reek'}
TITLE = {'drake': 'Drake (DreadBall)', 'eclipse': 'Eclipse (DreadBall)', 'enforcer': 'The Enforcer (DreadBall)', 'blitz': 'Blitz (DreadBall)', 'veteran': 'The Veteran (DreadBall)', 'pathfinder': 'The Pathfinder (DreadBall)', 'raiden': 'Raiden (DreadBall)', 'crypt': 'Crypt (DreadBall)'}
ALSO = {'bruteforce': ['Lydia Winger'], 'mystics': ['Pelgar Mystics'], 'davitz': ['Deadman Davitz'], 'veteran': ['James Syler'], 'nahuatl': ["Na'hautl"], 'trontek': ['29ers'], 'grubaugh': ['Shawn Grubaugh'], 'kaioh': ['Seth Kaioh'], 'brank': ['Boom-Fist'], 'slalaran': ['Big Slick'], 'redplanets': []}


def read(n):
    return open(os.path.join(BASE, 'dreadball', n), encoding='utf-8').read()


def pic(name, cap, src='R'):
    path = 'images/dreadball/' + name + '.webp'
    if not os.path.exists(os.path.join(BASE, '..', path)):
        raise SystemExit('no picture ' + path)
    return [path, cap, SRC[src]]


def teams():
    out = []
    for block in read('teams.txt').split('\n# '):
        ls = block.lstrip('# ').split('\n')
        i, name, race, _, wiki = (ls[0] + '|').split('|')[:5]
        t = {'id': i, 'name': name, 'race': race, 'wiki': RACE.get(i, wiki), 'P': [], 'T': []}
        for l in ls[1:]:
            k, _, v = l.partition('|')
            if k in 'PT' and k:
                t[k].append(v.split('|'))
            elif k in ('L', 'Y'):
                t[k] = v
        out.append(t)
    return out


def people():
    return [l.split('|') for l in read('people.txt').split('\n') if l]


def main():
    ep, ap, ip = (os.path.join(BASE, f) for f in ('wiki_entities.json', 'wiki_articles.json', 'wiki_images.json'))
    ents = [e for e in json.load(open(ep, encoding='utf-8')) if not e.get('db')]
    arts = json.load(open(ap, encoding='utf-8'))
    imgs = {k: [x for x in v if not x[0].startswith('images/dreadball/')] for k, v in json.load(open(ip, encoding='utf-8')).items()}
    by = {x['slug']: x for x in ents + arts}
    for x in by.values():
        x['text'] = re.sub(r'\n*' + HEAD + r'\n.*?(?=\n## From |\Z)', '', x.get('text') or '', flags=re.S).strip()
        x['src'] = [s for s in x['src'] if s not in SRC.values()]
        x.pop('dbp', None)
    by['goblins']['aliases'] = [a for a in by['goblins']['aliases'] if a not in ('Hobgoblin', 'Hobgoblins')]
    count = {'new': 0, 'add': 0}

    def new(title, kind, aliases, text, src, pics, plain=False, **kw):
        e = {'title': title, 'slug': slugify(title), 'kind': kind, 'aliases': [] if plain else [title] + [a for a in aliases if a != title], 'text': text, 'ew': None, 'dz': None, 'src': [SRC[k] for k in src], 'db': 1, **kw}
        if e['slug'] in by:
            raise SystemExit('exists: ' + e['slug'])
        by[e['slug']] = e
        ents.append(e)
        if pics:
            imgs[e['slug']] = pics
        count['new'] += 1
        return e

    def add(slug, text, src, pics):
        e = by[slug]
        if HEAD in e['text']:
            e['text'] += '\n\n' + text
        else:
            e['text'] = (e['text'] + '\n\n' + HEAD + '\n\n' + re.sub(r'^## ', '### ', text, flags=re.M)).strip()
            count['add'] += 1
        e['src'] += [SRC[k] for k in src if SRC[k] not in e['src']]
        if pics:
            imgs[slug] = imgs.get(slug, []) + pics

    T, P = teams(), people()
    tname = {t['id']: t['name'] for t in T}
    rosters = {'@teams': [], '@players': []}
    recs = []
    for rec in ('\n' + read('wiki.txt')).split('\n% ')[1:]:
        head, text = rec.split('\n', 1)
        recs.append(([x.strip() for x in head.split('|')], text.strip()))

    def written(p, text):
        sect = [k for k in rosters if k in text]
        for k in sect:
            text = text.replace(k, '').strip()
        pics = [pic(*x.split('~'), {'art-hm1': 'H', 'art-sph': 'U', 'art-lyd': 'U', 'redplan': 'V'}.get(x[:7], 'R')) for x in split(p[-1])]
        if p[0] == 'add':
            return add(p[1], text, split(p[2]), pics)
        if p[0] == 'set':
            by[p[1]]['text'] = ''
            add(p[1], text, split(p[2]), pics)
            by[p[1]]['text'] = text
            return
        e = new(p[1], p[2], split(p[3]), text, split(p[4]), pics)
        for k in sect:
            e['rosterT'] = 'The teams' if k == '@teams' else 'The players'
            e['roster'] = rosters[k]

    for p, text in recs:
        written(p, text)
    for t in T:
        cap = next((c for c in P if c[0] == 'C' and c[3] == t['id']), None)
        text = t['L'] + '\n\n## On the pitch\n\n' + t['Y']
        named = []
        for x in t['P']:
            n = f"{x[2]} ({x[1]})" if x[2] else x[1] + 's'
            if n not in named:
                named.append(n)
        if any(x[2] for x in t['P']):
            text += '\n\nIts players:\n' + '\n'.join('- ' + n for n in named)
        if cap:
            text += f"\n\n## Captain\n\n**{cap[2]}.** {cap[10]}"
        text += '\n\n[[dreadball]]'
        sk = 'V' if t['id'] == 'redplanets' else 'R'
        pics = [pic('team-' + t['id'], t['name'])] if os.path.exists(os.path.join(BASE, '..', 'images', 'dreadball', f"team-{t['id']}.webp")) else []
        poses = []
        for x in t['P']:
            n = 1
            while os.path.exists(os.path.join(BASE, '..', 'images', 'dreadball', f"{t['id']}-{x[0]}{n}.webp")):
                poses.append(pic(f"{t['id']}-{x[0]}{n}", (x[2] or x[1]) + (f' (pose {n})' if n > 1 else ''), sk))
                n += 1
        pics += poses
        slug = slugify(t['name'])
        if slug in by:
            add(slug, text, sk, pics)
        else:
            new(t['name'], 'group', ALSO.get(t['id'], []), text, sk, pics)
        rosters['@teams'].append([by[slug]['title'], t['race'], pics[0][0]])
        r = t['wiki']
        if r and r in by and r != slug and by[r].get('db') != 1:
            add(r, f"In DreadBall the best known {t['race']} side is the {t['name']}. {t['Y']}", sk, pics[:1])
    kinds = {'C': 'Captain', 'M': 'MVP'}
    for c in P:
        i, name = c[1], c[2]
        what = f"{c[4]}, captain of the {tname[c[3]]}" if c[0] == 'C' else ('Giant MVP' if c[3] else 'MVP') + ', ' + c[4]
        text = c[10] + '\n\n' + (f"{c[2]} plays as a {c[4]} and captains the {tname[c[3]]}." if c[0] == 'C' else f"{c[2]} plays as a {c[4]} and signs for any team as {'a giant MVP' if c[3] else 'an MVP'}.") + f" Special abilities: {', '.join(split(c[8]))}." + '\n\n[[dreadball]]'
        pics = [pic(i, name)] + ([pic('art-lydia', 'Lydia Winger in her loading suit', 'U')] if i == 'bruteforce' else [])
        if i in PAGE:
            add(PAGE[i], text, 'R', pics)
            slug = PAGE[i]
        else:
            slug = new(TITLE.get(i, name.replace('Shawn "Patient Zero" Grubaugh', "Shawn 'Patient Zero' Grubaugh")), 'person', ALSO.get(i, []), text, 'R', pics, i in PLAIN)['slug']
        by[slug]['dbp'] = i
        rosters['@players'].append([by[slug]['title'], what, pics[0][0]])
    add('gulab-rgh-tk', 'On the pitch he is called the Nameless Spawn. He is an enormous Orthoc who came to a terraforming conference as a delegate, where Pableau Ortiz saw a player in him.', 'R', [pic('spawn', 'The Nameless Spawn')])
    add('sphyr', '', 'U', [pic('art-sphyr', 'A Sphyr DreadBall player', 'U')])
    by['sphyr']['text'] = by['sphyr']['text'].strip()
    fixes = (('books', '- DreadBall Second Edition (2017).', '- DreadBall Second Edition (2017, with a free download rulebook and an Update dated 26 September 2021).'), ('miniatures', 'DreadBall teams and Star Saga sets are not listed here.', 'DreadBall teams and Star Saga sets are not listed here. The DreadBall models are on the DreadBall Teams and DreadBall Players pages.'))
    for slug, old, line in fixes:
        if line not in by[slug]['text']:
            by[slug]['text'] = by[slug]['text'].replace(old, line)
    names = {}
    for x in ents + arts:
        for a in {x['title'], *(x.get('aliases') or [])}:
            if names.setdefault(a.lower(), x['slug']) != x['slug']:
                print('shared name', a, names[a.lower()], x['slug'])
    for path, data in ((ep, ents), (ap, arts), (ip, {k: v for k, v in imgs.items() if v})):
        json.dump(data, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(count)


if __name__ == '__main__':
    main()
