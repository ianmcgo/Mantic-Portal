import base64, html, json, os

from armada_build_shapes import KEY, shape
from armada_faq import faq_chapter
from armada_solo import solo_chapter
from armada_tourn import add_roster, tourn_chapter


def map_svg(fs, label):
    body = ''.join(shape(f) for f in fs)
    return (f'<svg class="armap" xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 50 50" role="img" aria-label="{label}">'
            '<rect x="-1" y="-1" width="50" height="50" rx="1" fill="#1d6fa8"/><rect x="0" y="0" width="48" height="48" fill="#3fa9c9"/>'
            + body +
            '<path d="M45 37.5 l1 4 h-2z" fill="#fff"/><text x="45" y="45.5" fill="#fff" font-family="sans-serif" font-size="2.6" text-anchor="middle">N</text></svg>')


def key_svg():
    items = [['i', 3, 3, 4], ['s', 3, 9, -20], ['r', 3, 14], ['h', 3, 19.5]]
    labels = ''.join(f'<text x="8" y="{y+0.9}" fill="currentColor" font-family="sans-serif" font-size="2.4">{n}</text>' for (k, n), y in zip(KEY, [3, 9, 14, 19.5]))
    return '<svg class="armapkey" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 23" role="img" aria-label="Map key">' + ''.join(shape(f) for f in items) + labels + '</svg>'


def map_chapter(maps, scen):
    s = []
    s.append({'m': '', 't': 'Map Pack', 'p': '', 'l': 1, 'h': '<p>Eighteen suggested terrain layouts from the Armada Map Pack (v1.0). Not every map suits every scenario, so each one lists where it works best. Some maps are mirrored, giving both sides the same problem; others are lopsided, which can favour the player who wins the roll for deployment.</p><p>Keep terrain light. Too many rocks and islands turns a battle into an exercise in steering. Use whatever terrain you own; the layouts are only a guide. They are also handy for event organisers.</p><p class="hint">The maps here are redrawn for this app from the Map Pack layouts on a 48" × 48" sea, with north at the top. Positions are close but not exact.</p>'})
    s.append({'m': '', 't': 'Terrain sizes', 'p': '', 'l': 2, 'h': '<table><thead><tr><th>Piece</th><th>Suggested size</th></tr></thead><tbody>'
              '<tr><td>Extra large island</td><td>About 6" × 8", roughly rectangular (big games on 6\' × 4\' or larger)</td></tr>'
              '<tr><td>Large island</td><td>4" to 6", roughly square</td></tr>'
              '<tr><td>Small island</td><td>About 3", roughly square</td></tr>'
              '<tr><td>Rocks</td><td>1½" to 2", roughly round</td></tr>'
              '<tr><td>Sandbank</td><td>1½" × 3" to 4", roughly oval</td></tr>'
              '<tr><td>Harbour</td><td>About 4", roughly square</td></tr></tbody></table>'})
    s.append({'m': '', 't': 'Map key', 'p': '', 'l': 2, 'h': '<figure class="armapfig">' + key_svg() + '</figure>'})
    rows = ''
    for m in maps:
        cells = ''.join(f'<td>{"★★" if m["s"].get(str(i)) == 2 else "★" if m["s"].get(str(i)) else ""}</td>' for i in range(1, 11))
        rows += f'<tr><td>Map {m["n"]}</td>{cells}<td>{"Mirrored" if m["mirror"] else "Lopsided"}</td></tr>'
    s.append({'m': '', 't': 'Which map for which scenario', 'p': '', 'l': 2, 'h': '<p>★★ ideal, ★ suitable, blank not well suited. Scenario numbers follow the D10 scenario table.</p><div class="tblwrap"><table class="armtbl"><thead><tr><th>Map</th>' + ''.join(f'<th>{i}</th>' for i in range(1, 11)) + '<th>Terrain</th></tr></thead><tbody>' + rows + '</tbody></table></div><p class="hint">The Map Pack numbers its scenarios 1 to 10 without names; they follow the rulebook\'s D10 scenario table.</p>'})
    for m in maps:
        ideal = [scen[int(k) - 1] for k, v in m['s'].items() if v == 2]
        ok = [scen[int(k) - 1] for k, v in m['s'].items() if v == 1]
        txt = ''
        if ideal:
            txt += '<p><b>Ideal for:</b> ' + ', '.join(ideal) + '</p>'
        if ok:
            txt += '<p><b>Suits:</b> ' + ', '.join(ok) + '</p>'
        txt += '<p><b>Terrain:</b> ' + ('mirrored' if m['mirror'] else 'lopsided') + '</p>'
        if m['note']:
            txt += '<p>' + m['note'] + '</p>'
        s.append({'m': '', 't': f'Map {m["n"]}', 'p': '', 'l': 2, 'h': '<figure class="armapfig">' + map_svg(m['f'], f'Terrain layout for map {m["n"]}') + '</figure>' + txt})
    return {'t': 'Map Pack', 's': s}


def embed_scen(r, base_dir):
    for c in r['c']:
        for s in c['s']:
            img = s.pop('img', None)
            alt = s.pop('alt', None) or 'Set-up map for ' + s['t']
            s.pop('sc', None)
            if img:
                with open(os.path.join(base_dir, 'maps', img), 'rb') as f:
                    uri = 'data:image/jpeg;base64,' + base64.b64encode(f.read()).decode('ascii')
                s['h'] = '<figure class="armscen"><img src="' + uri + '" alt="' + html.escape(alt) + '" loading="lazy"></figure>' + s['h']


SKIP = ('Crew', 'Wizard')


def keyword_chapter(r, base_dir):
    desc = json.load(open(os.path.join(base_dir, 'ar_desc.json'), encoding='utf-8'))
    srcs = desc['_src']
    s = [{'m': '', 't': 'Keywords', 'p': '', 'l': 1, 'h': '<p>Game terms from the Armada rulebook, then every special rule, upgrade, captain and magic item that has a known text, A to Z. Ship cards and the Mantic Companion hold the full card wording.</p>'}]
    s.append({'m': '', 't': 'Game terms', 'p': '', 'l': 1, 'h': ''})
    for n, t, p in r['g']:
        s.append({'m': '', 't': n, 'p': p, 'l': 2, 'h': '<p>' + html.escape(t) + '</p>'})
    s.append({'m': '', 't': 'Special rules and upgrades', 'p': '', 'l': 1, 'h': '<p>Names with no known text show only in the fleet builder.</p>'})
    for n in sorted(desc['items'], key=str.lower):
        if any(w in n for w in SKIP):
            continue
        t, k = desc['items'][n][0], desc['items'][n][1]
        s.append({'m': '', 't': n, 'p': '', 'l': 2, 'h': '<p>' + html.escape(t) + ' <span class="hint">(' + html.escape(srcs.get(k, '')) + ')</span></p>'})
    return {'t': 'Keywords', 's': s}


def quick_chapter():
    def sec(t, h, l=2):
        return {'m': '', 't': t, 'p': '', 'l': l, 'h': h}
    def tab(head, rows):
        return '<table><thead><tr>' + ''.join('<th>%s</th>' % x for x in head) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join('<td>%s</td>' % x for x in r) + '</tr>' for r in rows) + '</tbody></table>'
    def ul(*x):
        return '<ul>' + ''.join('<li>%s</li>' % i for i in x) + '</ul>'
    return {'t': 'Quick Reference', 's': [
        sec('Quick Reference', '<p>The numbers you look up most, on one page. Each topic has its full rules in its own chapter.</p>', 1),
        sec('The turn', '<ol><li><b>Wind</b>, from turn 2: 2D6. 2-4 one point clockwise, 5-9 no change, 10-12 one point anti-clockwise.</li><li><b>Magic</b>, if a fleet has a spellcaster.</li><li><b>Initiative</b>: nearest the wind first. Level ships: better crew, then the ship that started the grapple, then at random.</li><li><b>Activations</b>: move, shoot, board.</li><li><b>End phase</b>: clear markers, check for the end of the game, bring ships back to the table last.</li></ol>'),
        sec('Skill test', tab(['Crew', 'D6 needed'], [['Inexperienced', '6'], ['Regular', '5+'], ['Veteran', '4+']]) + '<p>A natural 1 always fails. Any die is re-rolled once at most.</p>'),
        sec('Skill test modifiers', tab(['Test', 'Modifier'], [['Evade a ship', '+1, and +2 more if two or more sizes smaller'], ['Cross a sandbank', '+2 if medium or smaller'], ['Fight a fire with all hands', '+2 (no speed change, turn, shooting, repair or grapple)'], ['Nerve test after losing a boarding action', '-1'], ['Disengage while crippled', '-1']])),
        sec('Speed', tab(['Speed', 'Move steps'], [['Anchored', '0, one turn allowed'], ['Steady', '1'], ['Battle', '2, the most when crippled'], ['Full', '3']]) + '<p>Change by one level a turn. One turn after each step: yellow 30°, red 45°. Steady to anchored still makes one step.</p>'),
        sec('To hit: 6+ on a D10', tab(['Situation', 'Modifier'], [['Within 3" (point blank)', '+2'], ['Over 10" (not indirect)', '-1'], ['Veteran / inexperienced shooter', '+1 / -1'], ['Shooter or target anchored or grounded', '+1'], ['Shooter at full speed', '-1'], ['Target at full speed', '-1'], ['Target tiny / small', '-2 / -1'], ['Target large or extra large', '+1'], ['Target partially visible', '-1'], ['Indirect weapon', '-2'], ['Fire as she bears', '-2'], ['Shooter rolled to evade this activation', '-1']]) + '<p>A natural 1 misses. A hit on a natural 10 is critical (9 or 10 for indirect weapons).</p>'),
        sec('Damage', tab(['Weapon', 'Damage', 'Point blank'], [['Heavy (H)', '2', '4'], ['Light (L)', '1', '2'], ['Close quarter (C)', '3', '6'], ['Indirect (IDW)', 'D6', 'D6']]) + ul('Bow rake: +1 for each hit, added after point blank doubling.', 'Stern rake: double damage, treble at point blank.', 'Indirect miss: drifts D6+2 inches.')),
        sec('Critical hits', tab(['2D6', 'Extra damage'], [['2-3', 'D6+2 and one speed lower (D3 more if already stopped)'], ['4-5', 'D6+2'], ['6-8', 'D3+1'], ['9-10', 'D6+2'], ['11-12', 'D6+4 and the ship catches fire']])),
        sec('Fire', tab(['Ship size', 'Damage on a failed test'], [['Tiny, small', 'D3'], ['Medium', 'D6'], ['Large, extra large', 'D10']]) + '<p>Catching fire does D3 at once. A natural 1 on the test explodes the ship: D10 to every other ship within 4". With all hands on the fire a 1 does not explode.</p>'),
        sec('Crippled and surrendered', ul('Crippled when damage is above NERVE: battle speed at most, half the weapons and half the CREW STRENGTH, rounding up.', 'Nerve test when it activates within 10" of a visible enemy of medium size or larger, and after losing a boarding action. Fail: it surrenders.', 'Surrendered: no activations, but it still evades, fights fires and defends itself when boarded, at -1.')),
        sec('Repairs', '<p>D6, +2 for a veteran crew, +2 if large or extra large. No shooting, grappling or boarding that activation. Not while burning or after firing as she bears.</p>'),
        sec('Boarding', ul('Grapple within 3" with a skill test, neither ship at full speed.', 'Each side rolls a D10 for each point of CREW STRENGTH: 6+ does 2 damage, a natural 10 does 4.', 'More ships and more total CREW STRENGTH in a multiple grapple: +1 to hit.', 'Later activations: fight on, or disengage with a skill test.')),
        sec('Collisions', ul('Both ships roll to evade; one pass is enough.', 'Damage dealt: D10, plus a D10 for each size bigger than the other ship. +5 if the moving ship is at full speed. Tiny ships deal half.', 'Land and rocks: a D10 for each point of size (tiny 1 to extra large 5). Rocks cannot be evaded.', 'Then both ships drop one speed level, or take D3 if already stopped, and the moving ship is done.')),
        sec('Sandbanks', '<p>Failed test: D3 damage at steady speed, 2D3 at battle speed, 3D3 at full speed. Large and extra large ships run aground.</p>'),
    ]}


def armada_rules(base_dir):
    r = json.load(open(os.path.join(base_dir, 'armada_rules.json'), encoding='utf-8'))
    embed_scen(r, base_dir)
    add_roster(r['c'])
    r['c'].append(faq_chapter())
    r['c'].append(tourn_chapter(r['c']))
    r['c'].append(keyword_chapter(r, base_dir))
    maps = json.load(open(os.path.join(base_dir, 'armada_maps.json'), encoding='utf-8'))
    r['c'].append(map_chapter(maps, r['scen']))
    r['c'].append(solo_chapter())
    r['c'].insert(1, quick_chapter())
    return r
