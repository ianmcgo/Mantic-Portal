import json
import os
import re

from vg_data import block, inline, sec

HERE = os.path.dirname(os.path.abspath(__file__))
DIR = os.path.join(HERE, 'firefight')
NAMES = {'asterians': 'Asterians', 'enforcers': 'Enforcers', 'forge-fathers': 'Forge Fathers', 'gcps': 'GCPS', 'marauders': 'Marauders', 'mazon-labs': 'Mazon Labs', 'nameless': 'Nameless', 'nightstalkers': 'Nightstalkers', 'plague': 'Plague', 'veer-myn': 'Veer-myn'}
TAG = {'': '', 'V': 'v2 summary', 'B': 'Beta 0.4', 'M': 'Mantic news', 'G': 'Guess', 'N': 'No text yet'}


def text(name):
    with open(os.path.join(DIR, name), encoding='utf-8') as f:
        return f.read()


def fig(name, cap=''):
    import html
    c = html.escape(cap)
    return '<figure class="kow-fig"><img src="images/firefight/rules/%s.webp" loading="lazy" alt="%s">%s</figure>' % (name, c, '<figcaption>' + c + '</figcaption>' if c else '')


def keywords():
    return [l.split('|', 2) for l in text('keywords.txt').split('\n') if l.strip()]


def command():
    return [l.split('|', 2) for l in text('command.txt').split('\n') if l.strip()]


def orders():
    out, cur = {}, None
    for l in text('orders.txt').split('\n'):
        if l.startswith('@'):
            cur = out.setdefault(l[1:].split('|')[0], [])
        elif l.strip():
            n, c, s, t = l.split('|', 3)
            cur.append({'n': n, 'c': int(c), 's': s, 't': t})
    return out


def base_order(s):
    return re.split(r'\s*[\[(:]', s.strip())[0].strip()


def ff_ref():
    return {'kw': {n: [s, inline(t)] for n, s, t in keywords()}, 'cmd': {n: [s, inline(t)] for n, s, t in command()}, 'ord': {f: [dict(o, t=inline(o['t'])) for o in v] for f, v in orders().items()}}


def chapters(name, units):
    out = []
    for l in text(name).split('\n'):
        if l.startswith('# '):
            out.append([l[2:], []])
        elif l.startswith('## '):
            t, _, p = l[3:].partition('|')
            out[-1][1].append([t, p, []])
        elif l == 'KEYWORDS':
            out[-1][1] = [['About keywords', '40', ['A keyword is a short name for a special rule. Keywords appear on units, on weapons and in Orders. A number in brackets is how strong it is.', '- **v2 summary:** from a January 2024 summary of the full version 2 rulebook (2023), in new words.', '- **Mantic news:** from Mantic\'s public posts about the newer book.', '- **Guess** or **No text yet:** the newer unit lists use this keyword, but there is no text for it yet.']]] + [[n, TAG[s] or '40', [t]] for n, s, t in keywords()]
        elif l == 'FACTIONORDERS':
            out[-1][1] = [['About these Orders', '13', ['The number in brackets is the cost in Command Points. The Command Protocols book has six rewritten Orders for each faction, but Mantic has not published them for free. These are the versions from the free rulebook and the beta rules.']]]
            for f, v in orders().items():
                p = 'Beta 0.4' if v and v[0]['s'] == 'B' else ('No text yet' if not v else {'enforcers': '44', 'marauders': '42'}[f])
                out[-1][1].append([NAMES[f], p, ['**%s (%d):** %s' % (o['n'], o['c'], o['t']) for o in v] or ['Mantic has not published this faction\'s Orders for free. The faction was added in a later book.']])
        elif l == 'CMDORDERS':
            known = {n: (s, t) for n, s, t in command()}
            by = {}
            for f, us in units.items():
                for u in us:
                    for o in re.split(r'(?<=\)),\s*', u.get('cmd') or ''):
                        if o.strip():
                            by.setdefault(f, []).append((o.strip().rstrip(':'), u['name']))
            out[-1][1] = [['About these Orders', '13', ['Costs and ranges come from the current unit lists. Effects come from the free rulebook, Mantic\'s posts or the beta rules. Where there is no text, only the name, range and cost are known.']]]
            for f, v in by.items():
                ls = []
                for o, u in v:
                    s, t = known.get(base_order(o), ('N', ''))
                    ls.append('**%s** (%s). %s' % (o, u, t or 'No free text found.'))
                out[-1][1].append([NAMES[f], 'Unit lists', ls])
        elif l.strip() and out[-1][1]:
            out[-1][1][-1][2].append(l)
    return [{'t': t, 's': [sec(s, block(ls, fig), p) for s, p, ls in ss]} for t, ss in out]


def ff_rules(old, units):
    miss = [c for c in old['c']]
    ch = chapters('rules.txt', units) + miss + chapters('extra.txt', units)
    names = [c['t'] for c in ch]
    ch.insert(names.index('Battle Missions') + 1, ch.pop(names.index('Beta Missions')))
    return {'v': 'Firefight version 2 (2023 rulebook, checked against a January 2024 summary). Orders and some missions are older, where marked', 'c': ch, 'g': []}
