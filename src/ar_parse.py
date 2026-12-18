import json
import re
import sys

from bs4 import BeautifulSoup
from bs4.element import NavigableString, TemplateString


CAP_EXCL = {149: ['upgrade_147'], 150: ['upgrade_2', 'upgrade_7', 'upgrade_148'], 167: ['upgrade_2'], 175: ['upgrade_174']}
PLUS = {'upgrade_10': 2, 'upgrade_152': 1, 'upgrade_168': 1}
PLUS_UNIT = {'upgrade_2': (6, (90, 26, 35))}


def txt(el):
    return re.sub(r'\s+', ' ', el.get_text(' ', types=(NavigableString, TemplateString))).strip()


def weapons(el):
    out = []
    for b in el.find_all('b'):
        t = re.sub(r'\s+', ' ', b.get_text(types=(NavigableString, TemplateString))).strip()
        if re.match(r'^\d+ [A-Z]+$', t):
            out.append(t)
    return out


def direct_cells(tr):
    return tr.find_all('td', recursive=False)


def parse_unit(div):
    uid = int(re.search(r'arm_unit_listing_(\d+)', ' '.join(div['class'])).group(1))
    title = div.find(class_='arm_unit_title')
    h4 = title.find('h4')
    name = txt(h4 if h4 else title.find(class_='arm_unit_name'))
    mx = None
    m = re.search(r'\s*\[(\d+)\]$', name)
    if m:
        mx = int(m.group(1))
        name = name[:m.start()].strip()
    tds = title.find_all('td')
    head = txt(tds[1] if len(tds) > 1 else title.find(class_='arm_unit_type'))
    m = re.match(r'(.*?)\s*\((\w+)\)\s*\[(\d+)\+\]', head)
    utype, size, pts = m.group(1), m.group(2), int(m.group(3))
    form = div.find('form')
    st = form.find('table')
    ths = [txt(t) for t in st.find_all('th')]
    tds = st.find_all('tr')[1].find_all('td', recursive=False)
    stats = {}
    special = []
    for h, d in zip(ths, tds):
        if h == 'Special':
            special = [txt(x) for x in d.find_all('span')]
        else:
            stats[h] = txt(d)
    sq = utype.endswith(' Sq')
    if sq:
        utype = utype[:-3]
    u = {'id': uid, 'name': name, 'type': utype, 'size': size, 'pts': pts, 'stats': stats, 'special': special}
    if mx:
        u['max'] = mx
    if sq:
        u['sq'] = 1
    grid = form.find('table', class_='width-100')
    rows = grid.find_all('tr', recursive=False) or grid.find('tbody').find_all('tr', recursive=False)
    img = grid.find('img', src=re.compile(r'_files/(?!armada-|heavy|light|close|indirect)'))
    if not img:
        img = grid.find('img', class_='arm_unit_image')
    if img:
        u['pic'] = img['src'].split('_files/')[-1].rsplit('/', 1)[-1]
    turn = grid.find('img', src=re.compile('armada-turn-'))
    if turn:
        u['turn'] = re.search(r'armada-turn-(\w+)', turn['src']).group(1)
    arcs = {}
    if len(rows) >= 3:
        c0 = direct_cells(rows[0])
        c1 = direct_cells(rows[1])
        c2 = direct_cells(rows[2])
        arcs['broadside'] = weapons(c0[1]) if len(c0) > 1 else []
        bottom = weapons(c2[1]) if len(c2) > 1 else []
        if bottom != arcs['broadside']:
            arcs['broadside2'] = bottom
        arcs['rear'] = weapons(c1[0])
        arcs['front'] = weapons(c1[2]) if len(c1) > 2 else []
    else:
        allw = weapons(grid)
        if allw:
            arcs['all'] = allw
    u['arcs'] = {k: v for k, v in arcs.items() if v}
    up = form.find(class_='arm_unit_upgrades_list')
    ups = []
    limit = None
    if up:
        for cb in up.find_all('input', class_='arm_upgrade_cb'):
            nm = cb['name']
            sp = cb.find_next_sibling('span')
            label = txt(sp)
            star = label.startswith('*')
            label = re.sub(r'\s*\[\+\d+\]$', '', label.lstrip('* ').strip())
            limit = int(cb.get('data-upgrade-limit'))
            e = {'k': nm, 'n': label, 'p': int(cb['data-points'])}
            if star:
                e['fac'] = 1
            plus = PLUS.get(nm, 0)
            if nm in PLUS_UNIT and (cb.get('data-army') == str(PLUS_UNIT[nm][0]) or uid in PLUS_UNIT[nm][1]):
                plus = 1
            if plus:
                e['plus'] = plus
            ups.append(e)
    sels = {}
    if up:
        for sel in form.find_all('select'):
            kind = sel['name']
            if sel.get('data-upgrade-limit'):
                limit = int(sel['data-upgrade-limit'])
            opts = []
            for o in sel.find_all('option'):
                if o.get('value') == '0' and kind != 'crew_type':
                    continue
                t = txt(o)
                t = re.sub(r'\s*\[\+\d+\]$', '', t)
                e = {'v': int(o['value']), 'n': t, 'p': int(o.get('data-points', 0))}
                if kind == 'captain_upgrade' and e['v'] in CAP_EXCL:
                    e['x'] = CAP_EXCL[e['v']]
                opts.append(e)
            sels[kind] = opts
    if sels:
        u['crew'] = 'crew_type' in sels
        for k, short in (('captain_upgrade', 'cap'), ('magical_upgrade', 'mag'), ('wizard_upgrade', 'wiz')):
            if sels.get(k):
                u[short] = sels[k]
    if ups:
        u['ups'] = ups
    if limit is not None:
        u['limit'] = limit
    shop = form.find('a', class_='arm_shop_link_button')
    if shop:
        u['shop'] = shop['href']
    return u


def main(src, out, fac):
    soup = BeautifulSoup(open(src, encoding='utf-8', errors='replace').read(), 'lxml')
    left = soup.find(class_='arm_list_ed_left')
    units = [parse_unit(d) for d in left.find_all('div', class_='arm_unit_listing', recursive=True)
             if re.search(r'arm_unit_listing_\d+', ' '.join(d['class']))]
    try:
        data = json.load(open(out, encoding='utf-8'))
    except FileNotFoundError:
        data = {}
    data[fac] = units
    json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(fac, len(units))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3])
