import html, json, os, re
from vg_data import inline

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(BASE, '..')
DIR = os.path.join(BASE, 'aow')
COL = {'R': ('red', '#c8231f', '#fff'), 'W': ('white', '#f1ede2', '#1a1a1a'), 'B': ('blue', '#2c55b8', '#fff'), 'K': ('black', '#17181a', '#fff'), 'Y': ('yellow', '#e6b81f', '#1a1a1a')}


def aow_data():
    d = json.load(open(os.path.join(DIR, 'data.json'), encoding='utf-8'))
    for c in d['chars']:
        c['img'] = 'images/aow/%s.webp' % c['img']
        if not os.path.exists(os.path.join(ROOT, c['img'])):
            raise SystemExit('aow: no picture ' + c['img'])
    d['walkers'] = ['images/aow/walker-%d.webp' % i for i in range(1, 18) if os.path.exists(os.path.join(ROOT, 'images/aow/walker-%d.webp' % i))]
    return d


def pool(s):
    return ''.join('<i class="aw-pip" style="--p:%s" title="%s die"></i>' % (COL[c][1], COL[c][0]) for c in s) or '-'


def face(c, f):
    t = {'S': '\u2b50', '': '&nbsp;'}.get(f, f)
    return '<i class="aw-face%s" style="background:%s;color:%s">%s</i>' % (' w' if c == 'Y' else '', COL[c][1], COL[c][2], t)


def table(head, rows):
    return '<div class="vg-tw"><table class="vg-t"><thead><tr>' + ''.join('<th>%s</th>' % h for h in head) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join('<td>%s</td>' % c for c in r) + '</tr>' for r in rows) + '</tbody></table></div>'


def special(key, d):
    e = lambda s: html.escape(s, quote=False)
    if key == 'DICE':
        return table(['Die', 'Faces'], [[COL[c][0].capitalize(), ''.join(face(c, f) for f in (fs[:5] if c == 'Y' else fs))] for c, fs in d['faces'].items()])
    if key == 'CHARS':
        return table(['', 'Survivor', 'Type', 'Points', 'Melee', 'Shoot', 'Defense', 'Nerve', 'Health'], [['<img class="aw-rt" src="%s" alt="" loading="lazy">' % c['img'], '<b>%s</b>' % e(c['n']), c['ty'], c['p'], pool(c['m']), pool(c['s']), pool(c['d']), c['nv'], c['h']] for c in d['chars']]) + ''.join('<p><b>%s, %s:</b> %s</p>' % (e(c['n']), e(n) + (' (Leader Ability)' if k else ''), e(t)) for c in d['chars'] for k, (n, t) in [(0, s) for s in c.get('sr', [])] + ([(1, c['ld'])] if c.get('ld') else []))
    if key == 'EQ':
        return table(['Card', 'Kind', 'Points', 'Text'], [['<b>%s</b>' % e(q['n']), e(q['k']), '?' if q.get('np') else q['p'], e((', '.join(q.get('kw', [])) + '. ' if q.get('kw') else '') + ('Range %d". ' % q['r'] if q.get('r') else '') + q['t'] + (' MAYHEM.' if q.get('loud') else ''))] for q in d['eq']])
    if key == 'SUP':
        return table(['Card', 'Kind', 'Text'], [['<b>%s</b>%s' % (e(q['n']), ' \u2605' if q.get('tut') else ''), e(q['k']), e(q['t'])] for q in d['sup']])
    if key == 'EV':
        return ''.join('<h5 class="aw-evh">%s%s%s</h5>' % (e(v['n']), ' \u2605' if v.get('tut') else '', ' <b>+%d Threat</b>' % v['up'] if v['up'] else '') + '<ul>' + ''.join('<li><b>%s:</b> %s</li>' % (e(a), e(t)) for a, t in v['L']) + '</ul>' for v in d['ev'])


def block(lines, d):
    out, ul, tb = [], [], []

    def flush():
        if ul:
            out.append('<ul>' + ''.join('<li>' + x + '</li>' for x in ul) + '</ul>')
            ul.clear()
        if tb:
            out.append(table(tb[0], tb[1:]))
            tb.clear()
    for l in lines:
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
            if not os.path.exists(os.path.join(ROOT, 'images/aow/rules/%s.webp' % n)):
                raise SystemExit('aow: no figure ' + n)
            out.append('<figure class="kow-fig"><img src="images/aow/rules/%s.webp" loading="lazy" alt="%s"><figcaption>%s</figcaption></figure>' % (n, html.escape(c), html.escape(c)))
        elif l.startswith('> '):
            out.append('<p class="k4-soon">' + inline(l[2:]) + '</p>')
        elif re.fullmatch('DICE|CHARS|EQ|SUP|EV', l):
            out.append(special(l, d))
        else:
            out.append('<p>' + inline(l) + '</p>')
    flush()
    return ''.join(out)


def aow_rules():
    d, chapters = aow_data(), []
    for l in open(os.path.join(DIR, 'rules.txt'), encoding='utf-8').read().split('\n'):
        if l.startswith('# '):
            chapters.append([l[2:], []])
        elif l.startswith('## '):
            t, _, p = l[3:].partition('|')
            chapters[-1][1].append([t, p, []])
        elif l.strip():
            chapters[-1][1][-1][2].append(l)
    return {'v': '', 'c': [{'t': t, 's': [{'m': '', 't': n, 'p': 'P' + p, 'l': 1, 'h': block(ls, d)} for n, p, ls in ss]} for t, ss in chapters]}
