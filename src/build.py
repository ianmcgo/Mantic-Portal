import json, os, sys

data = json.load(open('data.min.json'))
if os.path.exists('images.json'):
    imgs = json.load(open('images.json'))
    notes = json.load(open('image_notes.json')) if os.path.exists('image_notes.json') else {}
    n = 0
    for f in data['factions']:
        for u in f['units']:
            url = imgs.get(f['id'], {}).get(u['id'])
            if url and url.startswith(('https://www.manticgames.com/', 'https://vault.manticgames.com/', 'https://assets.myminifactory.com/')):
                u['img'] = url
                note = notes.get(f['id'], {}).get(u['id'])
                if note:
                    u['imgNote'] = note
                n += 1
    print('images attached:', n)
html = open('app.html').read()
html = html.replace('__DATA__', json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
rules = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rules.json')))
html = html.replace('__RULES__', json.dumps(rules, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
base_dir = os.path.dirname(os.path.abspath(__file__))
import base64
def embed_maps(rules):
    for ch in rules['c']:
        for sec in ch['s']:
            if sec.get('img'):
                with open(os.path.join(base_dir, 'maps', sec['img']), 'rb') as f:
                    uri = 'data:image/jpeg;base64,' + base64.b64encode(f.read()).decode('ascii')
                sec['h'] = '<figure class="dzmap"><img src="' + uri + '" alt="Battlefield map for ' + sec['t'].replace('"', '') + '"></figure>' + sec['h']
                del sec['img']
    return rules
dz_rules = embed_maps(json.load(open(os.path.join(base_dir, 'deadzone_rules.json'))))
html = html.replace('__DZRULES__', json.dumps(dz_rules, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
ff_rules = embed_maps(json.load(open(os.path.join(base_dir, 'firefight_rules.json'), encoding='utf-8')))
ff_units = json.load(open(os.path.join(base_dir, 'ff_units.json'), encoding='utf-8'))
ff_imgs = json.load(open(os.path.join(base_dir, 'ff_images.json'), encoding='utf-8'))
for fid, units in ff_units.items():
    for u in units:
        if ff_imgs.get(fid, {}).get(u['name']):
            u['img'] = ff_imgs[fid][u['name']]
html = html.replace('__FFUNITS__', json.dumps(ff_units, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
ar_units = json.load(open(os.path.join(base_dir, 'ar_units.json'), encoding='utf-8'))
ar_imgs = json.load(open(os.path.join(base_dir, 'ar_images.json'), encoding='utf-8'))
AR_BORROW = ('pirate-fleets',)
import ar_cutout
print('armada card cutouts made:', ar_cutout.ensure(base_dir, ar_imgs))
ar_cut = {}
ar_borrow = {}
for fid, fimgs in ar_imgs.items():
    if fid not in AR_BORROW:
        for n, ent in fimgs.items():
            ar_borrow.setdefault(n, ent)
for fid, units in ar_units.items():
    for u in units:
        u.pop('pic', None)
        u.pop('shop', None)
        ent = ar_borrow.get(u['name']) if fid in AR_BORROW else None
        ent = ent or ar_imgs.get(fid, {}).get(u['name'])
        if ent:
            u['img'] = ent[0]
            u['cut'] = ar_cutout.card_path(u['img'])
            ar_cut[(fid, u['name'])] = u['cut']
html = html.replace('__ARUNITS__', json.dumps(ar_units, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
ar_desc = json.load(open(os.path.join(base_dir, 'ar_desc.json'), encoding='utf-8'))
arcard_js = open(os.path.join(base_dir, 'ar_card.js'), encoding='utf-8').read().replace('__ARDESC__', json.dumps(ar_desc, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
arcard_css = open(os.path.join(base_dir, 'ar_card.css'), encoding='utf-8').read()
html = html.replace('__ARCARD_JS__', arcard_js).replace('__ARCARD_CSS__', arcard_css)
html = html.replace('__PLAY_CORE_JS__', open(os.path.join(base_dir, 'play_core.js'), encoding='utf-8').read())
html = html.replace('__ARMADA_PLAY_CSS__', open(os.path.join(base_dir, 'armada_play.css'), encoding='utf-8').read()).replace('__ARMADA_PLAY_JS__', open(os.path.join(base_dir, 'armada_play.js'), encoding='utf-8').read())
html = html.replace('__ARMAPS__', json.dumps(json.load(open(os.path.join(base_dir, 'armada_maps.json'), encoding='utf-8')), separators=(',', ':')))
html = html.replace('__SKIRMISH_CSS__', open(os.path.join(base_dir, 'skirmish.css'), encoding='utf-8').read()).replace('__SKIRMISH_JS__', open(os.path.join(base_dir, 'skirmish.js'), encoding='utf-8').read())
from armada_build import armada_rules
html = html.replace('__ARRULES__', json.dumps(armada_rules(base_dir), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
from halo_rules import halo_rules
hf_units = json.load(open(os.path.join(base_dir, 'hf_units.json'), encoding='utf-8'))
for us in hf_units['units'].values():
    for u in us:
        u.pop('shop', None)
html = html.replace('__HFUNITS__', json.dumps(hf_units, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
html = html.replace('__HFRULES__', json.dumps(embed_maps(halo_rules()), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
html = html.replace('__FFRULES__', json.dumps(ff_rules, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
dz_teams = json.load(open(os.path.join(base_dir, 'dz_teams.json'), encoding='utf-8'))
dz_imgs = json.load(open(os.path.join(base_dir, 'dz_images.json'), encoding='utf-8'))
n_dz = 0
for fid, units in dz_teams.get('catalogue', {}).items():
    for u in units:
        url = dz_imgs.get(fid, {}).get(u['name'].split(' (')[0])
        if url and url.startswith(('https://', 'images/')):
            u['img'] = url
            n_dz += 1
print('deadzone images attached:', n_dz)
dz_dice = json.load(open(os.path.join(base_dir, 'dz_dice.json'), encoding='utf-8'))
def dz_dice_uri(rel):
    with open(os.path.join(base_dir, '..', 'images', 'dice', rel), 'rb') as f:
        return 'data:image/png;base64,' + base64.b64encode(f.read()).decode('ascii')
for fc in dz_dice['faces']:
    fc['img'] = dz_dice_uri(fc['img'])
for fid, fs in dz_dice['factions'].items():
    fs['img'] = {k: dz_dice_uri(v) for k, v in fs.get('img', {}).items()}
html = html.replace('__DZDICE__', json.dumps(dz_dice, ensure_ascii=False, separators=(',', ':')))
html = html.replace('__DZTEAMS__', json.dumps(dz_teams, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
import datetime
ver = json.load(open(os.path.join(base_dir, 'version.json')))
stamp = datetime.datetime.now(datetime.timezone.utc).strftime('%d %b %Y %H:%M UTC')
html = html.replace('__VERSION__', 'v' + ver['v'] + ' · ' + stamp)
vcheck = open(os.path.join(base_dir, 'vcheck.html'), encoding='utf-8').read().replace('__VNUM__', ver['v'])
html = html.replace('</body>\n</html>', vcheck + '</body>\n</html>')
out = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
open(out, 'w', encoding='utf-8').write(html)
print(out, len(html), 'bytes')

def js(v):
    return json.dumps(v, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
def build_wiki(out_name, articles, images, cfg, wdata, wdz, wgloss):
    missing_src = [x['slug'] for x in articles if not x.get('src')]
    if missing_src:
        raise SystemExit(out_name + ' pages without src: ' + ', '.join(missing_src))
    w = open(os.path.join(base_dir, 'wiki.tpl.html'), encoding='utf-8').read()
    w = w.replace('__WIKI_NAME__', cfg['name']).replace('__WIKI_DESC__', cfg['desc'])
    w = w.replace('__WIKI_CFG__', js(cfg))
    w = w.replace('__ARCARD_JS__', arcard_js).replace('__ARCARD_CSS__', arcard_css)
    w = w.replace('__DATA__', js(wdata))
    w = w.replace('__DZTEAMS__', js(wdz))
    w = w.replace('__DZGLOSS__', js(wgloss))
    w = w.replace('__WIKI_ARTICLES__', js(articles))
    w = w.replace('__WIKI_IMAGES__', js(images))
    w = w.replace('__REF_LINKS__', js(load('ref_links.json')))
    path = os.path.join(os.path.dirname(os.path.abspath(out)), out_name)
    w = w.replace('</body>', vcheck + '</body>', 1) if w.count('</body>') == 1 else w
    open(path, 'w', encoding='utf-8').write(w)
    print(path, len(w), 'bytes')
def load(name):
    return json.load(open(os.path.join(base_dir, name), encoding='utf-8'))
wp_articles = load('wiki_articles.json') + load('wiki_entities.json')
build_wiki('wiki.html', wp_articles, load('wiki_images.json'),
           {'id': 'warpath', 'name': 'Warpath Wiki', 'desc': 'One wiki for the Warpath universe: lore, factions and rules for Epic Warpath, Deadzone and the other Mantic sci-fi games.',
            'games': ['Warpath', 'Epic Warpath', 'Deadzone', 'Firefight', 'Star Saga', 'DreadBall']},
           data, {'factions': dz_teams['factions'], 'catalogue': dz_teams['catalogue']}, dz_rules['g'])
pn = load('pannithor_wiki.json')
for a in pn['articles']:
    c = a.get('card')
    if c and c.get('fac'):
        cut = ar_cut.get((c['fac'].lower().replace(' ', '-'), c['name']))
        if cut:
            c['cut'] = cut
build_wiki('pannithor.html', pn['articles'], load('pannithor_images.json'),
           pn['cfg'], {'factions': [], 'glossary': [], 'stratagems': []}, {}, [])
hw = load('halo_wiki.json')
build_wiki('halo.html', hw['articles'], load('halo_images.json'),
           hw['cfg'], {'factions': [], 'glossary': [], 'stratagems': []}, {}, [])
