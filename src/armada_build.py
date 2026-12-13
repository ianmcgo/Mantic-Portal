import json, os

from armada_build_shapes import KEY, shape
from armada_solo import solo_chapter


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
    s.append({'m': '', 't': 'Which map for which scenario', 'p': '', 'l': 2, 'h': '<p>★★ ideal, ★ suitable, blank not well suited. Scenario numbers follow the D10 scenario table.</p><div class="tblwrap"><table class="armtbl"><thead><tr><th>Map</th>' + ''.join(f'<th>{i}</th>' for i in range(1, 11)) + '<th>Terrain</th></tr></thead><tbody>' + rows + '</tbody></table></div><p class="hint">The Map Pack numbers its scenarios 1 to 10 without names. The names in Scenarios are assumed to use the same order.</p>'})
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


def armada_rules(base_dir):
    r = json.load(open(os.path.join(base_dir, 'armada_rules.json'), encoding='utf-8'))
    maps = json.load(open(os.path.join(base_dir, 'armada_maps.json'), encoding='utf-8'))
    r['c'].append(map_chapter(maps, r['scen']))
    r['c'].append(solo_chapter())
    return r
