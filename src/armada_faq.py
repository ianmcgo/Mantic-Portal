import json, os

BASE = os.path.dirname(os.path.abspath(__file__))
TAG = 'FAQ v1.1'


def sec(t, h, l=2):
    return {'m': '', 't': t, 'p': TAG, 'l': l, 'h': h}


def qa(rows):
    return ''.join(f'<p><b>{q}</b><br>{a}</p>' for q, a in rows)


def faq_chapter():
    return {'t': 'FAQ and Errata', 's': [
        sec('FAQ and Errata', '<p>Every change and answer in Mantic\'s Armada Errata &amp; FAQ, version 1.1 (June 2023), in short form. The rest of this rules section, the fleet builder texts and the Play AI already follow it. Where it differs from the printed book, this wins.</p>', 1),
        sec('Errata: main rulebook', '<p><b>Collisions, evading (p.20).</b> If the ship lacks the movement to clear the other ship in its current move step, it stops a few millimetres short, then turns the smallest amount that lets it clear the other ship with the movement left in that step, even past its normal turn limit. It then carries on with its activation.</p><p><b>Collisions, colliding (p.20).</b> After a collision the activating ship turns the smallest amount that lets it clear the other ship with its next move step, even past its normal turn limit. It moves no further in this move step.</p>'),
        sec('Errata: fleet special rules', '<p><b>Attrition (Twilight Kin).</b> A normal shooting attack from a weapon position does 1 extra damage for each other friendly ship with this rule within 6", as long as the attack itself did at least 1 damage. Add it after any multiplying (point blank, raking fire). It is not added to critical hit table results.</p><p><b>Kindred Bond (Elves).</b> +1 on every skill test the ship has to take while it is within 8" of one or more other friendly ships with Kindred Bond.</p>'),
        sec('Movement', qa([
            ['Does the extra 5 damage at full speed count when hitting terrain?', 'Yes.'],
            ['How do the full wind rules affect squadrons?', 'They do not. Squadrons act as normal: one move step with up to two turns to face any way.'],
            ['Which way may a ship turn when tacking?', 'Either way, the player chooses.']])),
        sec('Shooting', qa([
            ['Can a ship fire as she bears in a step where it evades a collision?', 'No, not in a move step where it evades or will have to evade. That includes being rammed or ramming, when a ship fails its evade test automatically.'],
            ['Is a natural 10 always a hit?', 'No. If the score needed is above 10 the shot cannot be taken at all. When a shot is possible, a hit on a natural 10 (9 or 10 for indirect weapons) is also a critical hit.'],
            ['Do point blank and raking fire multiply critical hit table damage?', 'No, only the damage from the weapons themselves.'],
            ['A small ship fires a broadside at a parallel extra large ship with nothing in the way. Is the target partially visible?', 'Yes, if less than half of its base is inside the fire arc.']])),
        sec('Boarding actions', qa([
            ['Does "Initiative for grappled ships" (p.34) replace normal initiative?', 'No. It only settles ships that would activate at the same time.'],
            ['How does raking fire work on grappled ships?', 'Look only at the target ship for point blank and raking. Total the damage without critical hit results, then split it evenly between every ship in the grapple.'],
            ['Must a ship that disengages move?', 'No. If it moves it can only go at steady speed. If it stays anchored, nudge the ships slightly apart to show they are no longer grappled.']])),
        sec('General', qa([
            ['Is a 6 on a skill test always a pass?', 'No. Some tests are simply impossible.'],
            ['What if two re-roll rules conflict, such as one letting you re-roll misses and an enemy one forcing you to re-roll hits?', 'They cancel out and the first roll stands.']])),
        sec('Full wind', qa([
            ['What if Becalmed cuts a ship\'s Movement to 0?', 'It becomes anchored. It can go up to steady in a later activation, unless it is becalmed again.'],
            ['In the diagram on p.39, why does ship C sail against the wind while ship D has it on the side?', 'Draw the wind\'s line to the ship. For ship C it falls in the front arc, so the ship is head to wind. For ship D it is in neither the front nor the rear arc, so the wind is on its side.']])),
        sec('Upgrades', qa([
            ['When can the Vial of Sacred Water be used?', 'Before the skill test to put out the fire is rolled, not after failing it.']])),
        sec('Scenarios', qa([
            ['Can the Kraken be raked?', 'No. It has no bow or stern.'],
            ['Can a ship fire as she bears at the Kraken?', 'Yes, it counts as an enemy target.'],
            ['Do CS bonuses and boarding rules (Ogres, Ironwatch, Morax, Fire-oil and so on) help when storming the Fort?', 'No. Only the base CS is used, attacking or defending, because it is not a boarding action.']])),
        sec('Fliers', qa([
            ['Can a flier with Hover move less than 4" and still turn?', 'No. It either hovers in place or moves at least 4" like any other flier.']])),
        sec('Fleets', qa([
            ['Can the Void Cage be used on squadrons and fliers?', 'Yes. It is not a grapple attempt, so their exemption does not apply.'],
            ['What is a "normal shooting attack" for Madriga\'s captain ability?', 'Shots from one of the ship\'s weapon positions, not counting magical upgrades. Extra guns from the Seas Aflame standard upgrades and the Master Gunner work with it; the Enchanted Bolt Thrower does not.']])),
    ]}


EDITS = [
    ('Dice and modifiers', 'A die can only ever be re-rolled once, and the second result stands even if it is worse.</p>',
     'A die can only ever be re-rolled once, and the second result stands even if it is worse. If one rule lets you re-roll and an opposing rule forces a re-roll of the same dice, they cancel out and the first roll stands (FAQ).</p>'),
    ('Initiative', 'the ship that started the grapple goes first.</p>',
     'the ship that started the grapple goes first. This only matters when they would otherwise act at the same time (FAQ).</p>'),
    ('4. Roll to hit', 'Every hit that showed a natural 10 is also a critical hit.</p>',
     'Every hit that showed a natural 10 is also a critical hit. If the modifiers mean a die would need more than 10, that shot cannot be taken, so a natural 10 is not an automatic hit (FAQ).</p>'),
    ('5. Apply damage', 'double the total damage (not for indirect weapons).</p>',
     'double the total damage (not for indirect weapons, and never the damage from the critical hit table).</p>'),
    ('Raking fire', 'is not multiplied by point blank or raking fire.</p>',
     'is not multiplied by point blank or raking fire.</p><p>If the target is grappled, only the target itself counts for point blank and raking. Work out the damage, then split it between the ships in the grapple (FAQ). The Kraken has no bow or stern and can never be raked.</p>'),
    ('Fire as she bears', 'You cannot fire as she bears in a step where the ship evades a collision.</p>',
     'You cannot fire as she bears in a step where the ship evades, or will have to evade, a collision, even if it fails the evade test automatically (FAQ).</p>'),
    ('Fire as she bears', 'after the enemy has finished its own shooting.', 'after the enemy has finished its own shooting, unless your ship had to evade in that same step.'),
    ('Ongoing boarding actions', 'On a pass the ship may move at steady speed.',
     'On a pass the ship may move, at steady speed only. It can also stay where it is, anchored: nudge the ships slightly apart to show the grapple is over (FAQ).'),
    ('Evading', 'turns the minimum needed to clear the other ship with its remaining movement (even past its normal turn angle), and continues its activation.',
     'turns the minimum needed to clear the other ship with the movement left in that move step (even past its normal turn angle), and continues its activation (errata).'),
    ('Colliding', 'The moving ship turns the minimum needed to clear the obstacle with its next move, even past its normal angle, and its activation ends.',
     'The moving ship turns the minimum needed to clear the obstacle with its next move step, even past its normal angle. It moves no further in this step (errata), and its activation ends.'),
    ('Roll for wind', 'Becalmed: all ships have -2 MOVEMENT this turn (minimum 0)',
     'Becalmed: all ships have -2 MOVEMENT this turn (minimum 0). A ship left with 0 becomes anchored and can go up to steady in a later activation (FAQ)'),
    ('Wind attitude', 'wind inside them is blowing into its bow or stern.', 'wind inside them is blowing into its bow or stern. Judge it by the line the wind travels along to reach the ship.'),
    ('Tacking', 'On a pass it turns just enough to get out of the wind (even past its normal angle) and carries on.',
     'On a pass it turns just enough to get out of the wind, to whichever side the player likes (even past its normal angle), and carries on.'),
    ('Oars and engines', '<p class="hint">Squadrons ignore the full wind rules altogether (from the v1.2 rules summary; the rulebook does not say).</p>',
     '<p>Squadrons ignore the full wind rules altogether and act as normal (FAQ).</p>'),
    ('Hover', 'turn it on the centre of its base to face any way, and its move step ends.</p>',
     'turn it on the centre of its base to face any way, and its move step ends. If it moves at all it must go at least 4" like any other flier (FAQ).</p>'),
    ('Seas Aflame magical upgrades', 'put out all fires on this ship and remove its Blaze markers.', 'put out all fires on this ship and remove its Blaze markers. Decide before rolling the skill test for the fire, not after failing it (FAQ).'),
    ('Capture the Kraken', 'It never catches fire, takes no critical hits,', 'Ships may fire as she bears at it, but it can never be raked (FAQ). It never catches fire, takes no critical hits,'),
    ('Capture the Fort', 'but no other modifiers count.', 'but no other modifiers count: only base CS is used, and CS bonuses and boarding rules (Ogres, Morax, Fire-oil and so on) do nothing (FAQ).'),
]

DESC = {
    'Attrition': 'A normal shooting attack from one of this ship\'s weapon positions does 1 extra damage for each other friendly ship with Attrition within 6", if the attack did at least 1 damage by itself. Added after point blank or raking multiplying, never to critical hit table results.',
    'Kindred Bond': '+1 on every skill test this ship has to take while it is within 8" of one or more other friendly ships with Kindred Bond.',
    'Vial of Sacred Water': 'Once per game, put out every fire on this ship: remove all its Blaze markers. Decide before rolling the skill test to fight the fire, not after failing it. 2 points.',
}


def main():
    p = os.path.join(BASE, 'armada_rules.json')
    r = json.load(open(p, encoding='utf-8'))
    for t, a, b in EDITS:
        S = [s for c in r['c'] for s in c['s'] if s['t'] == t and (a in s['h'] or b in s['h'])]
        assert S, (t, a)
        for s in S:
            if b not in s['h']:
                s['h'] = s['h'].replace(a, b)
    r['v'] = '1.2'
    json.dump(r, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    p = os.path.join(BASE, 'ar_desc.json')
    d = json.load(open(p, encoding='utf-8'))
    d['_src']['e'] = 'Armada FAQ & Errata v1.1'
    for k, v in DESC.items():
        d['items'][k] = [v, 'e']
    m = d['items']['Madriga']
    x = ' It applies to a normal shooting attack only: extra guns from standard upgrades and the Master Gunner count, magical upgrades such as the Enchanted Bolt Thrower do not (Armada FAQ v1.1).'
    if x not in m[0]:
        m[0] += x
    json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)


if __name__ == '__main__':
    main()
