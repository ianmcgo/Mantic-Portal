G = 'TG p.'


def sec(t, p, h, l=2):
    return {'m': '', 't': t, 'p': G + str(p) if p else '', 'l': l, 'h': h}


def tbl(head, rows):
    return '<div class="tblwrap"><table><thead><tr>' + ''.join(f'<th>{x}</th>' for x in head) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in r) + '</tr>' for r in rows) + '</tbody></table></div>'


STD = ['1-50', '51-100', '101-150', '151-200', '201-250']
KILL = ['1-20', '21-40', '41-60', '61-80', '81-100', '101-135', '136-175', '176-200', '201-225', '226-250']


def bands(label, rows):
    return tbl([label, 'Bonus TP'], [[r, i + 1] for i, r in enumerate(rows)])


SCEN = [
    (2, 'Capture the Kraken', 5, 'Symmetric', '<p><b>Winner:</b> most VP, counted as in the scenario. Only VP earned by damaging the Kraken count for the bonus below, not VP for enemy ships.</p>',
     bands('VP from the Kraken', ['1-9', '10-18', '19-27', '28-35', '36+']) + '<p class="hint">The guide prints 18 in two bands (10-18 and 18-27). This app counts 18 in the lower one.</p>'),
    (3, 'The Vortex', 5, 'Symmetric', '<p><b>Winner:</b> most VP at the end.</p>', bands('VP', ['1-10', '11-20', '21-30', '31-40', '41+'])),
    (4, 'X Marks the Spot', 6, 'Symmetric', '<p><b>Winner:</b> most VP, counted as in the scenario. Only VP from treasure on your surviving medium or larger ships count for the bonus.</p>',
     bands('VP from treasure', ['1-8', '9-17', '18-24', '25-32', '33+'])),
    (8, 'Flotsam and Jetsam', 6, 'Symmetric', '<p><b>Winner:</b> highest loot value. On a tie, drop the counters worth 0 and the player with fewer left wins.</p>', bands('Loot value', ['1', '2', '3', '4', '5+'])),
    (9, 'Treaty and Treachery', 7, 'Symmetric', '<p><b>Winner:</b> most VP, counted as in the scenario. Most of the score comes from damage, so it shares some of the drawbacks of a kill scenario.</p>', bands('VP', ['1-3', '4-6', '7-9', '10-13', '14+'])),
    (10, 'Plant the Flag', 8, 'Symmetric', '<p><b>Winner:</b> most terrain pieces captured. The bonus uses the VP your ships score at the pieces.</p>', bands('VP', ['1', '2', '3', '4', '5+'])),
    (1, 'Maritime Patrol', 9, 'Kill', '', ''),
    (6, 'A Storm is Brewing', 9, 'Kill', '', ''),
    (5, 'Hunt the Flagship', 10, 'Asymmetric', '<p><b>Winner:</b> the defender if the flagship escapes, the attacker if it surrenders or is destroyed. Neither by the end is a draw.</p>',
     bands('Attacker: damage on the flagship', ['1-15', '16-30', '31-45', '46-70', 'Over 70, or it is destroyed or surrenders'])
     + tbl(['Defender: turn the flagship reaches safety', 'Bonus TP'], [['Never', 0], ['8 or later', 1], ['7', 2], ['6', 3], ['5', 4], ['1-4', 5]])),
    (7, 'Attack Waves', 11, 'Asymmetric', '<p><b>Winner:</b> most VP, counted as in the scenario.</p>', bands('VP', ['1-2', '3-4', '5-6', '7-8', '9+'])),
]


def tourn_chapter(chapters):
    ci, sc = next((i, c) for i, c in enumerate(chapters) if c['t'] == 'Scenarios')
    where = {s['t']: i for i, s in enumerate(sc['s'])}
    s = [
        sec('Tournament Play', 1, '<p>From Mantic\'s Armada Tournament Organisers\' Guide (v1.0): how to prepare an event and how to score it in finer steps than win, draw or loss.</p>', 1),
        sec('Game size and time', 1, tbl(['Game', 'Table', 'Time'], [['250 points (standard)', '48" × 48"', '90 to 120 minutes, longer with new players'], ['150 points (learning, or little space)', '48" × 36"', 'Shorter']])
            + '<p>Leave extra time between rounds to reset terrain.</p><p><b>Chess clocks</b> can be used, but they fit Armada less well than Kings of War: ships of both sides take turns by initiative, the other player also acts (firing as she bears, answering boarding actions), and some scenarios have long end phases that belong to nobody, such as the gale in Plant the Flag.</p>'),
        sec('Full wind rules', 2, '<p>Decide before the event whether to use them. They add realism for a little more complexity, but can unbalance some scenarios, and fleets with oars and engines may do slightly better than fleets that rely on sails.</p>'),
        sec('Fleet building', 2, '<p>Organisers may tighten the normal fleet rules, loosen them (for example by allowing allied ships), or discourage builds that dominate locally.</p>'),
        sec('Choosing scenarios', 2, '<p>The ten rulebook scenarios fall into three kinds:</p>' + tbl(['Kind', 'Scenarios', 'For tournaments'], [
            ['Symmetric: both players have the same goals', '2, 3, 4, 8, 9, 10', 'Best choice'],
            ['Kill: only damage to enemy ships counts', '1, 6', 'Usable, but the winner is simply whoever did more damage'],
            ['Asymmetric: the players have different goals', '5, 7', 'Least suited, as one side may have a hidden edge. Playing twice with roles swapped fixes that if there is time. Better for story events.']])
            + '<p>Decide whether to announce scenarios in advance. If you do, players will tailor fleets to them; if not, they need a balanced fleet that can handle anything.</p>'),
        sec('Terrain', 3, '<p>Keep every table balanced so neither player gains much from the side they get. That is easy where the scenario sets the terrain and harder elsewhere. The Map Pack chapter has ready layouts and shows which scenarios each one suits.</p><p>Or give each table a set of pieces and let players place them in turn before rolling for sides or roles. Set some placement rules so the pieces do not all end up along the edges.</p>'),
        sec('Scoring', 4, '<p>A game is worth up to 25 tournament points (TP) to each player.</p>' + tbl(['Part', 'TP'], [['Win / draw / loss', '15 / 10 / 5'], ['Damage to the enemy fleet', 'Up to 5'], ['Scenario goals', 'Up to 5'], ['In kill scenarios (1 and 6), damage replaces the scenario part', 'Up to 10']])
            + '<p><b>Damage inflicted</b> is measured in fleet points: the full value of every enemy ship destroyed, sunk or surrendered, plus half the value (rounded down) of each enemy ship that has taken more than half of its starting SP.</p>'
            + '<p>The bands assume 250-point fleets; organisers may change them for other sizes. Because points can still be earned in a lost game, both players have a reason to fight to the end.</p><p>The Play AI shows this score at the end of every game.</p>', 1),
        sec('Damage bonus', 5, '<p>Used in every scenario except the two kill scenarios.</p>' + bands('Damage inflicted (points)', STD)),
        sec('Damage bonus, kill scenarios', 9, '<p>Maritime Patrol and A Storm is Brewing.</p>' + bands('Damage inflicted (points)', KILL)
            + '<p class="hint">For these two the guide says a player must lead by at least 250 points to win. In a 250-point game that means sinking everything without a loss. The rulebook asks for 10% of the fleet cost, 25 points at that size, so 250 is probably a misprint. The app keeps the rulebook\'s 10%.</p>'),
        sec('Scenario bonuses', 5, '<p>Winning gives 15 TP, a draw 10, a loss 5. Add the damage bonus above and the scenario bonus here.</p>', 1),
    ]
    for n, t, p, kind, win, table in SCEN:
        body = f'<p><b>{kind} scenario.</b></p>' + (win or '<p><b>Winner:</b> as in the scenario. There is no scenario bonus: use the damage bonus for kill scenarios.</p>') + table
        s.append(sec(f'{n}. {t}', p, body + f'<p><button class="tbtn" data-go="{ci}:{where[t]}">📖 Scenario and set-up map</button></p>'))
    return {'t': 'Tournament Play', 's': s}


ROSTER = {'m': '', 't': 'Campaign rosters', 'p': 'Roster', 'l': 2, 'h': '<p>Mantic\'s two campaign sheets, laid out for printing.</p><ul>'
          '<li><b>Grand Fleet:</b> every ship and flier with its type, cost, name, CEXP, crew level and damage level (Fit, Light, Heavy or Catastrophic), then spellcasters, upgrades held (standard or magical, cost each, quantity), the starting totals, Fleet Status and Campaign Gold.</li>'
          '<li><b>Battle Fleet:</b> the ships picked for one game with their name, upgrades, crew level, damage and cost, then spellcasters and the total.</li></ul>'
          '<p><button class="tbtn" data-arroster="grand">🖨 Print Grand Fleet roster</button> <button class="tbtn" data-arroster="battle">🖨 Print Battle Fleet roster</button></p>'}


def add_roster(chapters):
    c = next(c for c in chapters if c['t'] == 'Campaigns')
    i = next(i for i, s in enumerate(c['s']) if s['t'] == 'Selecting a Battle Fleet')
    c['s'].insert(i + 1, ROSTER)
