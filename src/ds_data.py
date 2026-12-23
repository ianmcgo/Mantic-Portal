import html, json, os

from vg_data import block, inline, sec

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(BASE, '..')
IMG = 'images/dungeonsaga/%s.webp'
VER = 'Dungeon Saga core rulebook with Core Rules FAQ and Errata v1.1 (June 2017)'
COUNTERS = [('c-wound', 'Wound', 'Covers a heart on the Hero card.'), ('c-bones', 'Pile of Bones', 'All that is left of a Skeleton or Dwarf Revenant, until it is raised.'), ('c-hero-green', 'Hero counter', 'Four colours. Flip it when the Hero has had a Turn.'), ('c-star', 'Experience', 'Used with the Adventurer\'s Companion.'), ('c-lock-3', 'Mundane lock', 'The Combat Dice and Armour of a door or chest, from 2 to 5.'), ('c-ward-2', 'Magical ward', 'How strong the ward still is.'), ('c-weak-spot', 'Weak spot', 'We matched this picture to the name by elimination.'), ('c-cave-in', 'Cave-in', 'A blocked passage.'), ('c-spell-1', 'Spell effect', 'Marks a lasting spell.'), ('c-power', 'You Are In My Power', 'Marks a victim of the spell.'), ('c-heart', 'Banshee Heart', 'Fragments of Elshara\'s heart.')]
FURNITURE = [('f-crypt', 'Dwarf Crypt'), ('f-throne', 'Dwarf Throne'), ('f-chest', 'Chest'), ('f-barrel', 'Barrel'), ('f-lectern', 'Lectern'), ('f-book', 'Book'), ('f-table', 'Table'), ('f-weapon-rack', 'Weapon Rack'), ('f-well', 'Well'), ('f-cabinet', 'Sorcerer\'s Cabinet'), ('f-bookcase', 'Bookcase'), ('f-door', 'Single Door'), ('f-double-door', 'Double Door')]
LEVELS = [('Orlaf', 1, ''), ('Rordin', 1, ''), ('Madriga', 2, ''), ('Danor', 2, 'Pyromancy, Geomancy, Petty Magic: Crystallise, Flamebolt, Break Ward, Burn, Feet of Stone'), ('Ragran', 1, ''), ('Semential', 2, 'Aeromancy, Petty Magic: Crystallise, Break Ward, Push, Cancel Magic, Tornado'), ('Arianya', 2, ''), ('Venetia', 1, 'Divinity, Petty Magic: Healing, Transfusion, Steady Recovery, Break Ward'), ('Guraf', 1, ''), ('Hrrath', 1, ''), ('Thesilar', 1, ''), ('Kapoka', 1, 'Druidism, Petty Magic: Coat of Thorns, Root, Omniscience, Protection, Break Ward'), ('Ibrahim', 1, 'Divinity: Healing, Steady Recovery'), ('Tharn', 1, ''), ('Ally', 2, ''), ('Brellin', 2, 'Sorcery, Hydromancy, Petty Magic: Crystallise, Break Ward, Tortured Steps, Death Surge, Slippery When Wet')]
PIC = {'venetia': 'art-venetia', 'josef': 'hegemon-guard', 'yohan': 'hegemon-guard'}


def load(name):
    return json.load(open(os.path.join(BASE, name), encoding='utf-8'))


def have(name):
    return IMG % name if os.path.exists(os.path.join(ROOT, IMG % name)) else ''


def ds_data():
    d = load('ds_units.json')
    slugs = {a['slug'] for a in load('pannithor_wiki.json')['articles']}
    for u in d['units']:
        for a in u['ab']:
            if a not in d['abilities']:
                raise SystemExit('ds_units.json: no text for "%s" (%s)' % (a, u['n']))
        u['img'] = have(PIC.get(u['id'], u['id']))
        u['card'] = have('card-' + u['id'])
        if u['wiki'] not in slugs:
            u['wiki'] = ''
    return d


def fig(name, cap):
    c = html.escape(cap)
    return '<figure class="kow-fig ds-fig"><img src="%s" loading="lazy" alt="%s"><figcaption>%s</figcaption></figure>' % (IMG % name, c, c)


def grid(rows):
    return '<div class="vg-toks ds-toks">' + ''.join('<div><img src="%s" alt="" loading="lazy"><p><b>%s</b>%s</p></div>' % (IMG % r[0], inline(r[1]), inline(r[2]) if len(r) > 2 else '') for r in rows) + '</div>'


def table(rows):
    return block(['| ' + ' | '.join(str(c) for c in r) + ' |' for r in rows])


def dice(u):
    return '%d%s' % (u['cd'], ', %d shooting' % u['sh'] if u.get('sh') else '')


def ds_rules():
    d = ds_data()
    U = d['units']
    minions = [u for u in U if u['k'] == 'minion']
    who = lambda a: ', '.join(u['n'] for u in U if a in u['ab'])
    made = {
        'COUNTERS': grid(COUNTERS), 'FURNITURE': grid(FURNITURE),
        'CARDS': ''.join('<p><b>%s</b> (%s, %s): %s <small>%s.</small></p>' % (inline(c['n']), c['k'], inline(c['s']), inline(c['t']), inline(c['src'])) for c in d['cards']),
        'LEVELS': table([('Hero', 'Level', 'Magic')] + [(n, l, m + ('. 2 Power 1 Energy Crystals' if m and n != 'Ibrahim' else '')) for n, l, m in LEVELS]),
        'STATS': table([('Model', 'Move', 'Combat Dice', 'Armour', 'Hearts', 'Abilities')] + [(u['n'], u['mv'], dice(u), u['ar'], '%d white, %d red' % tuple(u['h']) if u.get('h') and sum(u['h']) else '-', ', '.join(u['ab']) or '-') for u in U]),
    }
    chapters = []
    for l in open(os.path.join(BASE, 'dungeonsaga', 'rules.txt'), encoding='utf-8').read().split('\n'):
        if l.startswith('# '):
            chapters.append({'t': l[2:], 's': []})
        elif l.startswith('## '):
            t, _, p = l[3:].partition('|')
            chapters[-1]['s'].append([t, p, []])
        elif l == 'DAMAGE':
            chapters[-1]['s'][-1][2] += ['| ' + ' | '.join([u['n']] + d['damage'][u['dmg']]) + ' |' for u in minions]
        elif l.strip():
            chapters[-1]['s'][-1][2].append(l)
    for c in chapters:
        out = []
        for t, p, ls in c['s']:
            if ls == ['ABILITIES']:
                out += [sec(a, '<p>' + inline(x) + '</p><p><b>Models:</b> ' + inline(who(a)) + '</p>') for a, x in sorted(d['abilities'].items())]
            elif ls == ['FEATS']:
                out += [sec(u['feat'][0], '<p>' + inline(u['feat'][1]) + '</p><p><b>Hero:</b> ' + inline(u['n']) + '. Once per game.</p>') for u in U if u.get('feat')]
            else:
                h, run = '', []
                for l in ls + [None]:
                    if l is None or l in made:
                        h += block(run, fig)
                        run = []
                        h += made.get(l, '')
                    else:
                        run.append(l)
                out.append(sec(t, h, p if not p or p[0].isdigit() else p))
        c['s'] = out
    return {'v': VER, 'c': chapters, 'g': []}
