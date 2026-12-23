import html, json, os, re

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(BASE, '..')
DIR = os.path.join(BASE, 'vanguard')
STATS = ['Sp', 'Me', 'Ra', 'Ar', 'Ne', 'Wn', 'H']


def text(name):
    return open(os.path.join(DIR, name), encoding='utf-8').read()


def pairs(name):
    out = {}
    for l in text(name).split('\n'):
        if '|' in l:
            k, v = l.split('|', 1)
            out[k.strip()] = v.strip()
    return out


def factions():
    out, f = [], None
    for l in text('factions.txt').split('\n'):
        if l.startswith('# '):
            i, n, c, w = l[2:].split('|')
            f = {'id': i, 'n': n, 'color': c, 'wiki': w.strip(), 'l': '', 'a': [], 's': []}
            out.append(f)
        elif l.startswith('L|'):
            f['l'] = l[2:]
        elif l[:2] in ('A|', 'S|'):
            _, n, t = l.split('|', 2)
            f['a' if l[0] == 'A' else 's'].append([n, t])
    return out


def vg_data():
    units = json.loads(text('units.json'))
    ab, sr, sp, fac = pairs('abilities.txt'), pairs('specials.txt'), pairs('spells.txt'), factions()
    known = {re.sub(r' \(.*', '', k) for k in sr}
    spells = {re.sub(r' \(.*', '', k) for k in sp} | {re.sub(r' \(.*', '', n) for f in fac for n, _ in f['s']} | {re.sub(r' \(.*', '', k) for k in ab}
    pics = {}
    for l in text('pics.txt').split('\n'):
        if l and l[0] != '#':
            a = l.split('|')
            pics[a[0]] = (a[1], a[2] if len(a) > 2 else '')
    names, wiki = {}, {f['id']: f['wiki'] for f in fac}
    for a in json.load(open(os.path.join(BASE, 'pannithor_wiki.json'), encoding='utf-8'))['articles']:
        if a['kind'] not in ('faction', 'game'):
            for t in [a['title']] + (a.get('aliases') or []):
                names.setdefault(t.lower(), a)
    fids = {f['id'] for f in fac}
    missing = set()
    for u in units:
        if u['f'] not in fids:
            raise SystemExit('vanguard/units.json: unknown faction ' + u['f'])
        for a in u.get('ab', []):
            if a not in ab:
                raise SystemExit('vanguard: no text for ability "%s" (%s)' % (a, u['n']))
        for k in u['k'] + [k for w in u.get('w', []) for k in w['k']]:
            if re.sub(r' \(.*', '', k) not in known:
                raise SystemExit('vanguard: no text for rule "%s" (%s)' % (k, u['n']))
        missing |= {s[0] for s in u.get('sp', []) if s[0] not in spells}
        src, note = pics.get(u['id'], ('', ''))
        pic = src[2:] if src.startswith('u:') else u['id']
        path = 'images/vanguard/%s.webp' % pic
        u['img'] = path if os.path.exists(os.path.join(ROOT, path)) else ''
        a = names.get(u['n'].lower())
        if a and not (a.get('fac') and wiki[u['f']] and wiki[u['f']] not in a['fac']):
            u['w0'] = a['slug']
        if note:
            u['pn'] = note
    print('vanguard: %d units, %d without a picture; spells without text: %s' % (len(units), sum(not u['img'] for u in units), ', '.join(sorted(missing))))
    return {'fac': fac, 'units': units, 'ab': ab, 'sr': sr, 'sp': sp}


def sec(t, h, p='', l=1):
    return {'m': '', 't': t, 'p': 'P' + p if p[:1].isdigit() else p, 'l': l, 'h': h}


def fig(name, cap=''):
    c = html.escape(cap)
    return '<figure class="kow-fig"><img src="images/vanguard/rules/%s.webp" loading="lazy" alt="%s">%s</figure>' % (name, c, '<figcaption>' + c + '</figcaption>' if c else '')


def inline(s):
    s = html.escape(s.replace('\\*', '\u2217'), quote=False)
    return re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)


TOKENS = [('activated', 'Activated', 'The model has acted this Round.'), ('fatigued', 'Fatigued', 'It may take only one short action next time.'), ('braced', 'Braced', 'Ar is 1 better against attacks from the front.'), ('knocked', 'Knocked-down', 'It must Stand Up first. Every attack comes from the rear.'), ('act-fat', 'Activated and Fatigued', 'One token for both. It cannot Retaliate.'), ('act-brace', 'Activated and Braced', 'One token for both.'), ('all', 'Activated, Fatigued and Braced', 'One token for all three.'), ('w1', 'Wounds', 'Numbers 1 to 4, for wounds the model has suffered.'), ('spell', 'Spell effect', 'A lasting spell or ability. The sheet does not name this token, so its use here is a guess.')]


def block(lines, fg=fig):
    out, ul, tb = [], [], []

    def flush():
        if ul:
            out.append('<ul>' + ''.join('<li>' + x + '</li>' for x in ul) + '</ul>')
            ul.clear()
        if tb:
            out.append('<div class="vg-tw"><table class="vg-t"><thead><tr>' + ''.join('<th>' + c + '</th>' for c in tb[0]) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join('<td>' + c + '</td>' for c in r) + '</tr>' for r in tb[1:]) + '</tbody></table></div>')
            tb.clear()
    for l in lines:
        if not l.strip():
            continue
        if l.startswith('- '):
            if tb:
                flush()
            ul.append(inline(l[2:]))
            continue
        if l.startswith('|'):
            if ul:
                flush()
            tb.append([inline(c) for c in l.strip().strip('|').split('|')])
            continue
        flush()
        if l.startswith('!'):
            n, _, c = l[1:].partition('|')
            out.append(fg(n, c))
        elif l.startswith('> '):
            out.append('<p class="k4-soon">' + inline(l[2:]) + '</p>')
        elif l == 'TOKENS':
            out.append('<p>Tokens show what state a model is in. Some show two or three states at once, to keep the table tidy.</p><div class="vg-toks">' + ''.join('<div><img src="images/vanguard/rules/tok-%s.webp" alt="" loading="lazy"><p><b>%s</b>%s</p></div>' % (k, n, t) for k, n, t in TOKENS) + '</div>')
        else:
            out.append('<p>' + inline(l) + '</p>')
    flush()
    return ''.join(out)


def vg_rules():
    chapters, sections = [], None
    for l in text('rules.txt').split('\n'):
        if l.startswith('# '):
            chapters.append([l[2:], []])
        elif l.startswith('## '):
            t, _, p = l[3:].partition('|')
            chapters[-1][1].append([t, p, []])
        elif l.strip() and chapters[-1][1]:
            chapters[-1][1][-1][2].append(l)
        elif l == 'SPECIALS':
            chapters[-1][1] = [[k, '33', [v]] for k, v in pairs('specials.txt').items()]
    out = []
    for t, ss in chapters:
        items = []
        for s, p, ls in ss:
            if ls == ['SPELLS']:
                items += [sec(k, block([v]), '37') for k, v in pairs('spells.txt').items()]
            else:
                items.append(sec(s, block(ls), p))
        out.append({'t': t, 's': items})
    fac = []
    for f in factions():
        if f['a'] or f['s']:
            h = '<p>' + inline(f['l']) + '</p><h4>Warband rules</h4>' + ''.join('<p><b>%s:</b> %s</p>' % (inline(n), inline(t)) for n, t in f['a']) + '<h4>Faction spells</h4><p>Any Spellcaster of the faction may learn these, in a campaign or a single game if both players agree.</p>' + ''.join('<p><b>%s:</b> %s</p>' % (inline(n), inline(t)) for n, t in f['s'])
            fac.append(sec(f['n'], h, 'Warbands'))
    names = [c['t'] for c in out]
    out.insert(names.index('Scenarios'), {'t': 'Factions', 's': fac})
    return {'v': 'Vanguard Free Rules 1.5 and FAQ v1.3', 'c': out, 'g': []}
