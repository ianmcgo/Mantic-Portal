import json, os

BASE = os.path.dirname(os.path.abspath(__file__))
NOTE = 'From the second edition book Deadzone: Nexus Psi; not in the third edition lists.'
R2 = 'From the second edition Deadzone rulebook and Nexus Psi; not in the third edition lists.'


def unit(name, typ, stats, kw, orders, vp, pts, weapons):
    return {'name': name, 'type': typ, 'stats': dict(zip(['SP', 'RA', 'FI', 'SV', 'AR', 'HP', 'SZ', 'BASE'], stats)), 'keywords': kw, 'orders': orders,
            'vp': vp, 'pts': pts, 'weapons': [dict(zip(['name', 'range', 'ap', 'keywords'], w)) for w in weapons], 'opts': [], 'upg': [], 'np': 1}


ADD = {
    'enforcers': [
        unit('Recon Unit N32-19 (TAG Rifle)', 'Living Legend', ['1/2', '4+', '6+', '3+', '-', '2', '1', '25mm'], 'Recon(3+), Tactician(1), Recon Drone',
             'Rope-a-dope: spend an Army Special when an enemy enters a cube with one of your models that has not activated. That model moves one cube, needs no test to leave, and still counts as not activated. '
             'Recon Drone: add one Recon Drone to your deployment zone for free. ' + NOTE,
             3, 30, [('TAG Rifle', 'R6', '-', 'Tag, Holo Sight')]),
        unit('Recon Drone', 'Living Legend', ['2/3', '5+', '6+', '4+', '-', '2', '1', '25mm'], 'Scout, Beast, Construct',
             'Costs nothing, and may only be taken with Recon Unit N32-19. Non-Lethal: the weapon does no damage, but its other effects still work. ' + NOTE,
             0, 0, [('Electro Shock', 'CC', '-', 'Knockback'), ('Rangefinder', 'R10', '-', 'Tag, Non-Lethal')]),
    ],
    'the-plague': [
        unit('Plague Enforcer (Experimental Weapon)', 'Specialist', ['1/2', '5+', '5+', '5+', '1', '2', '1', '25mm'], 'Jump Pack', R2,
             2, 20, [('Experimental Weapon', 'R5', '-', 'Experimental')]),
    ],
}
IMG = {
    'enforcers': {'Recon Unit N32-19': 'recon-unit-n32-19', 'Enforcer Operative': 'enforcer', 'Pathfinder Infiltrator': 'pathfinder-specialist'},
    'the-plague': {'Doctor Gayle Simmonds': 'dr-gayle-simmonds', "Stage 2b 'Burster'": 'stage-2b-burster', "Stage 2a 'leaper'": 'stage-2a', 'Murderbirds': 'murderbirds'},
    'mazon-labs': {'Doctor Gayle Simmonds': 'dr-gayle-simmonds', 'Neuro-linked Chovar': 'chovar-psychic'},
    'rebs': {'Rebel Cell Leader': 'rebel-commander'},
}
tp, ip = os.path.join(BASE, 'dz_teams.json'), os.path.join(BASE, 'dz_images.json')
raw = open(tp, encoding='utf-8').read()
t = json.loads(raw)
for f, us in ADD.items():
    t['catalogue'][f] = [u for u in t['catalogue'][f] if not u.get('np')] + us
im = json.load(open(ip, encoding='utf-8'))
for f, m in IMG.items():
    for n, p in m.items():
        if n not in {u['name'].split(' (')[0] for u in t['catalogue'][f]}:
            raise SystemExit(n)
        if not os.path.exists(os.path.join(BASE, '..', 'images/units', p + '.webp')):
            raise SystemExit(p)
        im.setdefault(f, {})[n] = f'images/units/{p}.webp'
ind = 1 if '\n' in raw.strip() else None
json.dump(t, open(tp, 'w', encoding='utf-8'), ensure_ascii=False, indent=ind, separators=None if ind else (',', ':'))
json.dump(im, open(ip, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
