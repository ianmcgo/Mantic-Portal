import html, json, os

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(BASE, '..')


def load(name):
    return json.load(open(os.path.join(BASE, name), encoding='utf-8'))


def have(path):
    return path if os.path.exists(os.path.join(ROOT, path)) else ''


def kc_data():
    d = load('kc_units.json')
    known = {k.replace(' (n)', '') for k in d['gloss']}
    for c in d['companies']:
        c['ordersCard'] = 1 if have('images/champions/%s-orders-front.webp' % c['id']) else 0
        for i, o in enumerate(c['orders'], 1):
            o['icon'] = have('images/champions/%s-order-%d.webp' % (c['id'], i))
        for u in c['units']:
            u['img'] = have(u.pop('pic', '') or 'images/champions/%s.webp' % u['id'])
            u['card'] = 1 if have('images/champions/%s-front.webp' % u['id']) else 0
            for r in u['rules'] + [k for w in u.get('ranged', []) for k in w['k']]:
                if r.split(' (')[0] not in known:
                    raise SystemExit('kc_units.json: no gloss text for "%s" (%s)' % (r, u['name']))
    return d


def sec(t, h, l=1):
    return {'m': '', 't': t, 'p': '', 'l': l, 'h': h}


def kc_rules():
    e = lambda s: html.escape(s, quote=False)
    r, d = load('kc_rules.json'), load('kc_units.json')
    ready = [c for c in d['companies'] if c['units']]
    names = {}
    for c in ready:
        for u in c['units']:
            for x in u['rules'] + [k for w in u.get('ranged', []) for k in w['k']]:
                names.setdefault(x.split(' (')[0], []).append(u['name'] + (' (' + x.split(' (')[1] if ' (' in x else ''))
    r['c'].append({'t': 'Special Rules', 's': [sec(k, '<p>' + e(t) + '</p><p><b>Units:</b> ' + e(', '.join(names.get(k.replace(' (n)', ''), ['none yet']))) + '</p>') for k, t in sorted(d['gloss'].items())]})
    r['c'].append({'t': 'Champion Rules', 's': [sec(u['champ']['n'], '<p>' + e(u['champ']['t']) + '</p><p><b>Champion:</b> ' + e(u['name']) + '</p>') for c in ready for u in c['units'] if u.get('champ')]})
    r['c'].append({'t': 'Faction Orders', 's': [sec(c['name'], '<p>' + e(c['faction']) + '</p>' + ''.join('<p><b>' + e(o['n']) + ':</b> ' + e(o['t']) + '</p>' for o in c['orders'])) for c in ready]})
    r['g'] = []
    return r
