from armada_build_shapes import shape

SRC = '<p class="hint">Based on the fan-written “Armada – Guide to Solo Gaming” (February 2021), reworded for this app. Numbers and tables are kept as written; the setup maps are redrawn on a 48" × 48" sea, north at the top, and positions are close but not exact.</p>'


def zone(x, y, w, h, label, fill='#f0a070'):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" fill-opacity=".85" stroke="#7a3d14" stroke-width=".3"/>'
            f'<text x="{x + w / 2}" y="{y + h / 2 + 0.8}" fill="#2a1406" font-family="sans-serif" font-size="2.2" text-anchor="middle">{label}</text>')


def corner(pts, label, lx, ly, fill):
    p = ' '.join(f'{a},{b}' for a, b in pts)
    return (f'<polygon points="{p}" fill="{fill}" fill-opacity=".9" stroke="#30343a" stroke-width=".3"/>'
            f'<text x="{lx}" y="{ly}" fill="#fff" font-family="sans-serif" font-size="2.2" text-anchor="middle">{label}</text>')


def pos(x, y, n):
    return (f'<circle cx="{x}" cy="{y}" r="1.5" fill="#fff" stroke="#30343a" stroke-width=".3"/>'
            f'<text x="{x}" y="{y + 0.8}" fill="#111" font-family="sans-serif" font-size="2" text-anchor="middle">{n}</text>')


def monster(x, y):
    return f'<rect x="{x - 1.5}" y="{y - 1.5}" width="3" height="3" rx=".6" fill="#b03a6a" stroke="#3a0d20" stroke-width=".3"/><circle cx="{x}" cy="{y}" r=".7" fill="#f6d"/>'


def ship(x, y, a):
    return f'<rect x="{x - 1.5}" y="{y - 0.6}" width="3" height="1.2" rx=".4" transform="rotate({a} {x} {y})" fill="#e8e2d0" stroke="#30343a" stroke-width=".3"/>'


def gun(x, y):
    return f'<rect x="{x - 0.6}" y="{y - 1.6}" width="1.2" height="1.6" fill="#30343a"/>'


def dim(x1, y1, x2, y2, t, tx, ty):
    return (f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#fff" stroke-width=".25" stroke-dasharray=".8 .5"/>'
            f'<text x="{tx}" y="{ty}" fill="#fff" font-family="sans-serif" font-size="2" text-anchor="middle">{t}</text>')


def board(inner, label):
    return ('<figure class="armapfig"><svg class="armap" xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 50 50" role="img" aria-label="' + label + '">'
            '<rect x="-1" y="-1" width="50" height="50" rx="1" fill="#1d6fa8"/><rect x="0" y="0" width="48" height="48" fill="#3fa9c9"/>'
            + inner +
            '<path d="M45 1.5 l1 4 h-2z" fill="#fff"/><text x="45" y="8.5" fill="#fff" font-family="sans-serif" font-size="2.6" text-anchor="middle">N</text></svg></figure>')


def maps():
    m1 = (''.join(shape(f) for f in [['r', 17, 19], ['s', 13, 27, -30], ['s', 34, 26, 30], ['r', 27, 34]])
          + ''.join(monster(x, 12) for x in (12, 24, 36))
          + dim(24, 0, 24, 10.5, '12"', 26, 6) + dim(13.5, 12, 22.5, 12, '12"', 18, 10.6)
          + zone(12, 40, 24, 8, 'Player deployment'))
    convoy = [(7, 5, 35), (11.5, 4.5, 35), (10.5, 10.5, 35), (15, 9.5, 35), (17.5, 14.5, 35)]
    m2 = (corner([(0, 0), (11, 0), (0, 11)], 'Harbour', 4.3, 3.2, '#8d8f93')
          + corner([(48, 48), (39, 48), (48, 39)], 'Ocean', 45, 46.5, '#0c4c7a')
          + ''.join(shape(f) for f in [['i', 10, 19, 6], ['i', 19, 30, 6], ['s', 30, 12, 20], ['s', 40, 18, 60], ['s', 33, 36, -20], ['r', 37, 27], ['r', 27, 44], ['r', 42, 33]])
          + ''.join(ship(x, y, a) for x, y, a in convoy)
          + '<line x1="9" y1="9" x2="39" y2="39" stroke="#fff" stroke-width=".25" stroke-dasharray="1 .8"/><text x="27" y="25" fill="#fff" font-family="sans-serif" font-size="1.9" text-anchor="middle" transform="rotate(45 27 25)">No terrain on this line</text>'
          + zone(0, 30, 8, 18, '', '#f0a070') + '<text x="4" y="39" fill="#2a1406" font-family="sans-serif" font-size="2.1" text-anchor="middle" transform="rotate(-90 4 39)">Player deployment</text>')
    rows = [(5, 18, 3), (6, 24, 3), (7, 30, 3), (1, 15, 8.5), (2, 21, 8.5), (3, 27, 8.5), (4, 33, 8.5), (8, 18, 14), (9, 24, 14), (0, 30, 14)]
    m3 = (''.join(shape(f) for f in [['i', 24, 30, 5], ['s', 9, 9, -50], ['s', 40, 14, 20], ['s', 5, 36, -50], ['r', 2, 16], ['r', 45, 31]])
          + ''.join(pos(x, y, n) for n, x, y in rows)
          + dim(24, 15.5, 24, 27.5, '14"', 26.2, 22) + dim(36, 8.5, 36, 14, '6"', 38, 12)
          + zone(12, 40, 24, 8, 'Player deployment'))
    p2 = [(5, 6, 3), (1, 14, 3), (4, 33, 3), (6, 41, 3), (2, 21, 8.5), (3, 27, 8.5), (7, 4, 11), (8, 10, 11), (9, 38, 11), (0, 44, 11)]
    m4 = ('<rect x="18" y="0" width="12" height="6" fill="#8d8f93" stroke="#30343a" stroke-width=".3"/><text x="24" y="3.8" fill="#fff" font-family="sans-serif" font-size="2.2" text-anchor="middle">Harbour</text>'
          + ''.join(shape(f) for f in [['i', 24, 22, 6], ['s', 14, 12, -40], ['s', 33, 13, 40], ['s', 5, 30, -60], ['s', 41, 26, -50], ['r', 9, 24], ['r', 42, 31]])
          + gun(14, 12) + gun(33, 13)
          + ''.join(pos(x, y, n) for n, x, y in p2)
          + zone(12, 30, 24, 6, 'Player deployment') + dim(40, 36, 40, 48, '12"', 42.5, 43))
    return (board(m1, 'Set-up map for Slay the Monsters'), board(m2, 'Set-up map for Raid the Convoy'),
            board(m3, 'Set-up map for After the Storm'), board(m4, 'Set-up map for Surprise the Enemy'))


def tbl(head, rows):
    return '<div class="tblwrap"><table class="armtbl"><thead><tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows) + '</tbody></table></div>'


def ul(items):
    return '<ul>' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>'


def ol(items):
    return '<ol>' + ''.join(f'<li>{i}</li>' for i in items) + '</ol>'


TARGETS = ol(['The nearest non-surrendered player ship of medium size or bigger inside its leading arc and within 20".',
              'The nearest non-surrendered player ship of medium size or bigger outside its leading arc and within 10".',
              'The nearest non-surrendered player ship of medium size or bigger inside its leading arc, more than 20" away.',
              'The nearest non-surrendered player ship of medium size or bigger outside its leading arc, more than 10" away.'])

FLEET_HEAD = ['Ship', 'Size', 'Side', 'Front', 'Rear', 'Turn', 'M', 'SP', 'CS', 'Nv', 'Pts', 'Rules and upgrades']


def solo_chapter():
    m1, m2, m3, m4 = maps()
    s = []
    add = lambda t, l, h: s.append({'m': '', 't': t, 'p': '', 'l': l, 'h': h})
    add('Solo Play', 1, '<p>Rules for playing Armada on your own against a fleet that the rules move for you. Solo play is no substitute for a real opponent, but it is a good way to learn the rules, try out fleets and practise tactics.</p>'
        + ul(['<b>Part 1</b> has two stand-alone solo scenarios with their own objectives: Slay the Monsters and Raid the Convoy.',
              '<b>Part 2</b> has general rules that run enemy ships in any “kill” game, two kill scenarios and three ready-made enemy fleets. A quick reference of the enemy activation is at the end.'])
        + '<p>Scenarios are written for 250 points on a 4\' × 4\' table, with notes for 150-point games on smaller tables and ideas for making each one harder.</p>'
        + '<p>The enemy is limited and fairly predictable, so it would be easy to build a fleet to beat one scenario. For a fairer test, build your fleet first and then pick the scenario at random. Learning to exploit the enemy\'s fixed behaviour wins solo games but can build bad habits for games against real players.</p>' + SRC)
    add('Solo terms', 2, tbl(['Term', 'Meaning'], [['Player', 'You, the live person playing.'], ['Enemy', 'The fleet run by these rules.'], ['Closest', 'Nearest in a straight line.'], ['Target', 'The player ship an enemy ship has picked to move towards.'], ['Leading arc', 'Everything in front of a line drawn sideways along the back edge of the model\'s base.']]))

    add('Solo scenario 1: Slay the Monsters', 1, '<p>Sea monsters are attacking the shipping lanes and your fleet has been sent to kill them. Rival admirals are watching: lose too many ships and they will make the most of it.</p>' + m1
        + '<p><b>Set up:</b> the player deploys along the south edge in a zone 8" deep and 24" wide, 12" in from each side edge. Three sea monsters on 75 mm square bases go 12" apart and 12" from the north edge. Add a few sandbars and rocks.</p>'
        + '<p><b>Wind:</b> roll a D6. 1-3: the wind starts from the west. 4-6: from the east.</p>')
    add('Monster profile', 2, tbl(['Size', 'Turn', 'M', 'SP', 'CS (equivalent)', 'Nv', 'Pts', 'Weapon', 'Special'], [['XL', 'Red', '4', '105', '9', '80', '85', 'Breath weapon', 'Responsive (counts as oars); counts as a regular crew']])
        + '<p><b>Breath weapon:</b> fires at targets in the monster\'s leading arc, range 10", 4 D10 hitting on 6+ with normal shooting modifiers. Damage 3 at normal range, 6 at point blank. Never gets raking fire. A critical hit also puts a blaze marker on the target.</p>')
    add('How the monsters act', 2, '<p>When the first monster activates each turn it picks a target and heads for it at battle speed, using this order:</p>' + TARGETS
        + '<p>If every player ship of medium size or bigger is sunk or has surrendered, monsters pick small and tiny ships the same way. The second and third monsters to activate skip ships already targeted this turn, unless that ship has not surrendered and is in their arc within 10" (then they target it too). If every medium or bigger ship is already targeted, a monster may share a target.</p>'
        + ul(['<b>Movement:</b> battle speed unless forced slower. Monsters wade over sandbars and through shallows by islands and shores without steering round them when heading for a target or fleeing, but take D3 damage for each move step spent in shallows or on a sandbar. They cannot cross islands or rocks, steer round them, other monsters and enemy ships, and always pass evade tests for terrain and other monsters.',
              '<b>Shooting:</b> after each move step, if a player ship is in the leading arc and in range, the monster breathes on the closest one of any size. If there is a target after the first move step it must shoot then, even if a better one might appear after the second. Once per turn only, and never as she bears.',
              '<b>Collisions:</b> if a monster and a player ship collide after both fail to evade, work out damage normally; the monster then grapples automatically and a boarding action is fought, even if that ship was not its target. Its activation ends.',
              '<b>Ramming:</b> if its move takes it into a player ship it rams, automatically failing its own evade test. The player ship may try to evade but without the usual +1. Work out collision damage treating the monster as XL and add 2 to the damage it deals. It then grapples automatically and boards. Its activation ends.',
              '<b>Grapple:</b> a monster that did not ram but ends its move within 3" of a player ship tries to grapple it and fights a boarding action.',
              '<b>Fire:</b> a flaming attack that would place a blaze marker on a monster instead deals D6 damage (not D3). The monster puts the fire out automatically at the start of its next activation by ducking under, with no other effect.',
              '<b>Fleeing:</b> once a monster\'s damage passes its Nv it never surrenders; it flees straight for the north edge, avoiding ships and terrain where it can. A grappled monster must disengage first; if it fails it keeps repelling boarders and counts as devastated. A fleeing monster still breathes on player ships in its arc.']))
    add('Winning Slay the Monsters', 2, '<p>At the end, add up the points of monsters and ships sunk or surrendered. Anything fleeing or devastated but not surrendered counts half. You win if you kill at least 2 monsters and your fleet lost fewer points than the monsters.</p>'
        + '<p><b>Harder:</b> any of these.</p>' + ul(['Monsters test skill as veterans.', 'Faster monsters.', 'Longer breath weapon range.', 'More breath dice or more crew strength.', 'Random deployment: before each ship deploys roll a D6. 1-2 deployment area 1, 3-4 area 2, 5-6 area 3.'])
        + '<p><b>150 points:</b> use a 3\' × 4\' table and only 2 monsters, each worth 75 points, with 3 D10 breath and crew strength 8. You win if you kill at least one monster and lose fewer points than the monsters inflict.</p>')

    add('Solo scenario 2: Raid the Convoy', 1, '<p>The annual treasure fleet is gathering offshore under heavy escort, but the last merchantmen are still picking their way out of a shallow harbour where the big galleons cannot follow, guarded only by marines and boarding nets. Your fleet has slipped through the shallows overnight to hide behind an island. The lookout\'s signal flashes: the merchantmen are leaving. Time to strike.</p>' + m2
        + '<p><b>Set up:</b> five merchantmen (medium ships; card bases are fine if you lack models) form up leaving the harbour in the north-west corner as shown, about 3" apart along the column and 2" between files. The player deploys in a zone 8" deep and 18" long on the southern part of the west edge. No XL ships: the water is too shallow. Put 2 islands in the western half and some rocks and sandbars in the eastern half, more towards the south, but nothing on the straight line from harbour to ocean.</p>'
        + '<p>The convoy starts at battle speed. Player ships start anchored and may go up to steady speed in their first turn.</p><p><b>Wind:</b> starts from the south.</p>')
    add('Merchantman profile', 2, tbl(['Ship', 'Size', 'Side', 'Front', 'Rear', 'Turn', 'M', 'SP', 'CS', 'Nv', 'Pts', 'Rules'], [['Merchantman', 'M', '1H, 1C', '1L', '1L', 'Yellow', '3*', '48', '5', '36', '50', 'Oars, Boarding nets, regular crew']])
        + '<p>* Move is 3", or 4" in a turn when the wind changed direction.</p><p><b>Random upgrades:</b> roll a D6 for each merchantman, or once for the whole convoy if time is short.</p>'
        + tbl(['D6', 'Upgrade'], [['1', 'Sturdy construction: +10 SP and +5 Nv.'], ['2', 'Veteran crew.'], ['3', 'Extra cannon: side armament becomes 2H, 1C.'], ['4', 'Extra crew: CS 6 instead of 5.'], ['5', 'Blessing of the Gods: may re-roll its first Nv test to see if it surrenders; the second result stands.'], ['6', 'Reinforced deck: never suffers crushing blows in boarding actions.']]))
    add('How the merchantmen act', 2, ul(['Battle speed unless forced slower, heading as directly as possible for the open ocean and steering round terrain, other convoy ships and player ships.',
                                          'After each move step, if a player ship is in arc and range it shoots at the closest one of any size. If there is a target after the first move step it must shoot then.',
                                          'During its own activation it fires as she bears at a player ship within point blank range, unless that ship will still be at point blank range at the end of the move step, when it waits. Never gets raking fire.',
                                          'During a player ship\'s activation, a merchantman that has not yet activated fires as she bears at any player ship that comes within 3".',
                                          'Merchantmen never start a grapple or boarding action and never shoot at grappled ships.']))
    add('Winning Raid the Convoy', 2, '<p>Each merchantman carries treasure worth 100 points. You capture it if the ship surrenders after being boarded, or is boarded after surrendering to gunfire. A merchantman sunk before it is boarded loses its treasure. A merchantman that gets wholly into the marked ocean corner is under the galleons\' guns: it cannot be shot or boarded, will not surrender, puts out any fires and keeps its treasure.</p><p>You win if you capture treasure worth 300 points or more.</p>'
        + '<p><b>Harder:</b> any of these.</p>' + ul(['Roll twice on the upgrade table for each merchantman.', 'Faster merchantmen.', 'More firepower or crew strength.', 'A hidden fanatic: when a merchantman surrenders or sinks, roll a D10. On a 1 it explodes, dealing 2D10+6 damage to every ship within 3". There is only one fanatic, so stop rolling after one explosion.', 'Profit test: the raid cost 200 points and the sponsors want at least 100 profit. At the end, subtract the points of your lost ships from the treasure taken; you win if the result is over 100.'])
        + '<p><b>150 points:</b> keep the 4\' × 4\' table, use 3 merchantmen, and win with 200 points of treasure.</p>')

    add('Enemy fleet rules for kill scenarios', 1, '<p>These rules run each enemy ship when it activates in any scenario where the aim is to sink the other fleet. They are used by the two kill scenarios below and the suggested enemy fleets.</p>')
    add('Enemy activation', 2, ol(['A surrendered ship does nothing.', 'A grappled ship fights its boarding action and its activation ends.',
                                    'A burning ship checks for player ships of medium size or bigger within 18". If none, it fights the fire (unless it has a fired marker). If there are some, roll a D10: 1-3 it fights the fire (unless it has a fired marker), 4-10 it ignores the flames.',
                                    'It moves at battle speed, or full speed if no player ship is within 24", unless the rules force it slower. Pick a target as below and head for it.',
                                    'During move steps it fires as she bears (see below).',
                                    'After each move step, if a player ship is in arc and range, it picks a ship to shoot from each fire arc (see below). If it can shoot in a move step it must. Each arc fires only once per turn.',
                                    'It evades or risks collisions under the normal rules, but automatically passes skill tests to avoid other enemy ships in the first 2 turns.',
                                    'After its last move step it turns to get the most out of its shooting.',
                                    'If it ends within 3" of a player ship, it decides whether to grapple using the boarding quotient.'])
        + '<p>Enemy ships steer round terrain where they can, and medium or bigger ships avoid shallows where they can.</p>')
    add('Choosing a target', 2, '<p>The first enemy ship to activate each turn picks a target in this order:</p>' + TARGETS
        + '<p>If every player ship of medium size or bigger is sunk or has surrendered, use the same order for small and tiny ships. Later ships skip player ships already targeted this turn by an enemy ship of medium size or bigger, unless that ship has not surrendered and is in their arc within 10" (then they target it too). A player ship grappled with an enemy ship always counts as targeted. If every medium or bigger player ship is already targeted, a ship may share a target.</p>')
    add('Fire as she bears', 2, '<p>During its move steps, an enemy ship fires as she bears if either:</p>' + ul(['a player ship is within point blank range, unless the same ship will still be at point blank range at the end of the move step (then it waits); or', 'it can get raking fire from a broadside, unless it will still get raking fire on the same ship at the end of the move step (then it waits).'])
        + '<p>During a player ship\'s activation, an enemy ship fires as she bears at any player ship that comes within 3".</p>')
    add('Picking a ship to shoot', 2, '<p>Regular and inexperienced crews shoot the closest ship in range, ignoring squadrons unless nothing else is in range and arc. A veteran crew takes a skill test: if it passes, it picks by the list below; if it fails, it picks like a regular crew. Enemy ships never shoot at ships grappled together.</p>'
        + tbl(['Priority', 'Target'], [['1', 'Closest medium or bigger ship at point blank range with raking fire.'], ['2', 'Closest medium or bigger ship at point blank range without raking fire.'], ['3', 'Most damaged medium or bigger ship within 10" in clear line of sight.'], ['4', 'Most damaged medium or bigger ship within 10" in partial line of sight.'], ['5', 'Most damaged medium or bigger ship within this arc\'s maximum range in clear line of sight.'], ['6', 'Most damaged medium or bigger ship within this arc\'s maximum range in partial line of sight.'], ['7', 'Most damaged small ship within this arc\'s maximum range.'], ['8', 'Most damaged squadron within this arc\'s maximum range.']]))
    add('Boarding quotient', 2, '<p>An enemy ship ending within 3" of a player ship works out its boarding quotient (B). The higher it is, the better its chance in a boarding action:</p>'
        + '<p><b>B = (enemy CS ÷ player CS) × (player damage left to reach Nv ÷ enemy damage left to reach Nv) × (enemy crew level ÷ player crew level)</b></p>'
        + '<p>Use crew strength after modifiers. Crew levels count as veteran 10, regular 9, inexperienced 8.</p>'
        + '<p><b>Example:</b> a large enemy ship, regular crew, CS 7, is 25 damage from its Nv. The player\'s medium orc ship has a veteran crew with CS 4 raised to 6 by an upgrade and is 28 damage from its Nv. B = 7/6 × 28/25 × 9/10, about 1.18: fair odds.</p>'
        + '<p>Then roll a D10:</p>' + tbl(['Boarding quotient', 'Grapple on a D10 of'], [['Under 0.95', 'Never'], ['0.95 to 1.05', '10'], ['1.05 to 1.20', '8-10'], ['1.21 to 1.75', '6-10'], ['1.76 or more', 'Always']]))

    add('Kill scenario 1: After the Storm', 1, '<p>A storm has raged for a day and separated two fleets that were already fighting. As it clears, the enemy turns out to be closer than anyone thought.</p>' + m3
        + '<p><b>Set up:</b> the player deploys first, in a zone 24" wide and 8" deep in the middle of the south edge, with an island about 8" north of it. Choose an enemy fleet. Roll a D6: 1-3 the enemy ships face south-west and the wind blows from the south-west; 4-6 they face south-east and the wind blows from the south-east. Deploy the enemy one ship at a time: pick a ship and roll a D10 for its numbered position. The positions are three rows about 6" apart, the nearest row about 14" north of the island.</p>'
        + '<p class="hint">Guess: if a position is already taken, roll again.</p>'
        + '<p><b>Victory:</b> 8 turns. Each side scores the points (with upgrades) of enemy ships sunk or surrendered. Ships that left the table in the last turn, or have lost more than half their starting SP, count half. A side that leads by at least 10% of the two fleets\' total cost wins; otherwise it is a draw.</p>')
    add('Kill scenario 2: Surprise the Enemy', 1, '<p>Your fleet has crept up on the enemy harbour unseen while they enjoy the spoils of their last voyage. The wind has turned gusty, but that shouldn\'t trouble you much... should it?</p>' + m4
        + '<p><b>Set up:</b> the player deploys first, in a zone 24" wide and 6" deep, 12" from the south edge, with an island north of it. Choose an enemy fleet. Deploy it one ship at a time by D10 position: the 2 most expensive ships go first and must take positions 1-4; the rest go at random in positions 5-10 (0 is 10). All enemy ships start anchored.</p>'
        + '<p class="hint">Guess: reroll a position that is taken or outside the allowed range.</p>'
        + '<p><b>Wind:</b> roll a D6. 1-3 from the west, 4-6 from the east.</p>'
        + '<p><b>Gusts:</b> in the end phase of turn 2 and every turn after, each ship that is not anchored or grappled takes a skill test, in initiative order. A ship that fails is blown 4" straight downwind without changing facing. Resolve collisions as normal with no evade roll; the ship does not turn or move on after the damage, even if it did not go the full 4".</p>'
        + '<p><b>Harbour batteries:</b> the two sandbars by the harbour mouth each carry 1 H weapon with a regular crew. They activate in the end phase after the gusts, can see all round, and shoot the closest player ship. They can be shot like a ship but not grappled or boarded; once their damage passes Nv 16 they are silenced for the rest of the game. They are worth no points.</p>'
        + '<p><b>Victory:</b> as After the Storm.</p>')
    add('Harder enemies', 2, ul(['Make the enemy less predictable: +1" speed for enemy ships in every turn the wind changes direction.', 'Raise the crew level of ships that are not already veteran.', 'Give the enemy ships more upgrades.']))

    add('Suggested enemy fleets', 1, '<p>Three ready-made enemy fleets for the kill scenarios. Turn: Y yellow, R red. * marks a value already changed by an upgrade.</p>')
    add('Fleet 1: Raiders of the Sea', 2, '<p><b>Fleet rule:</b> medium or bigger ships may re-roll failed skill tests when checking whether they surrender.</p>' + tbl(FLEET_HEAD, [
        ['Castigator', 'XL', '4H, 3C', '2H', '1H', 'Y', '3', '100', '9', '75', '106', 'Veteran crew, Grappling hooks'],
        ['Conquistador 1', 'M', '2H, 1C', '1L', '1L', 'R', '5', '35', '5', '27', '42', 'Veteran crew, Boarding nets'],
        ['Conquistador 2', 'M', '2H, 1C', '1L', '1L', 'R', '5', '35', '5', '27', '42', 'Veteran crew, Boarding nets'],
        ['Chancer', 'M', '2C', '1C', '1C', 'Y', '6', '28', '3', '21', '22', 'Veteran crew, Boarding nets'],
        ['Corruscator', 'S', '1H, 1L', '-', '-', 'R', '5', '16', '2', '12', '14', 'Oars'],
        ['Squadron 1', 'T', '-', '1C', '-', '-', '7', '12', '1', '9', '8', ''],
        ['Squadron 2', 'T', '-', '1C', '-', '-', '7', '12', '1', '9', '8', ''],
        ['Squadron 3', 'T', '-', '1C', '-', '-', '7', '12', '1', '9', '8', '']]))
    add('Fleet 2: Scourge of the Oceans', 2, '<p><b>Fleet rule:</b> before rolling attack dice in any boarding action (including repelling boarders), each enemy ship takes a skill test; if it fails it is at a further -1 to hit for that boarding action.</p>' + tbl(FLEET_HEAD, [
        ['Polaris 1', 'L', '2H, 1C, 1IDW', '1H', '1L', 'Y', '4', '70', '5', '63', '70', 'Veteran crew, Oars; critical hits also set the target ablaze'],
        ['Polaris 2', 'L', '2H, 1C, 1IDW', '1H', '1L', 'Y', '4', '80*', '5', '68*', '70', 'Veteran crew, Oars, Sturdy construction'],
        ['Polaris 3', 'L', '2H, 1C, 1IDW', '1H', '1L', 'Y', '4', '70', '5', '63', '70', 'Veteran crew, Oars, Crystal Keel of Retribution'],
        ['Poseidon', 'S', '1H', '1IDW', '-', 'R', '4', '28', '2', '22', '12', 'Oars'],
        ['Squadron 1', 'T', '1C', '-', '-', '-', '7', '12', '1', '9', '9', ''],
        ['Squadron 2', 'T', '1C', '-', '-', '-', '7', '12', '1', '9', '9', '']]))
    add('Fleet 3: Terror of the Waves', 2, '<p><b>Fleet rule:</b> medium or bigger ships add 0.1 to their boarding quotient. Crews get +1 to hit in all boarding actions and may re-roll the skill test when trying to grapple.</p>' + tbl(FLEET_HEAD, [
        ['Ironfist 1', 'L', '3H, 2C', '1H', '1L', 'R', '4', '74', '9*', '55', '75', 'Veteran crew, Grappling hooks, +2 CS'],
        ['Ironfist 2', 'L', '3H, 2C', '1H', '1L', 'R', '4', '74', '7', '55', '75', 'Veteran crew, Grappling hooks, Swivel guns'],
        ['Ironfist 3', 'L', '3H, 2C', '1H', '1L', 'R', '4', '84*', '7', '60*', '75', 'Veteran crew, Grappling hooks, Sturdy construction'],
        ['Nadger 1', 'S', '2C', '1IDW', '1L', 'Y', '3', '18', '2', '13', '12', ''],
        ['Nadger 2', 'S', '2C', '1IDW', '1L', 'Y', '3', '18', '2', '13', '12', '']]))
    return {'t': 'Solo Play', 's': s}
