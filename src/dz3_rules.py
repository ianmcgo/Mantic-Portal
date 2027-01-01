import re
from dz2_rules import md

SETUP = '''
# About this chapter |
! The 3rd edition pages loaded so far have no set-up, items or scoring rules. This chapter and the keywords marked "2021 printing" come from a player-made summary of the 2021 rulebook, with Mantic's FAQ and Errata v1.2 (March 2023) worked in. The other version 3 chapters are from a later printing and win where the two differ.
# Set-up steps |
- Choose your Strike Teams, then agree on a scenario or roll for one.
- Place any terrain the scenario asks for, then take turns placing the rest. Line buildings up with the grid.
- Place the objectives the scenario shows.
- Place the item tokens.
- Roll the Recon test and deploy.
- Resolve Recon effects first, then Scout moves. Round 1 begins.
An objective or token always goes on the highest level of its stack, on or inside any scenery there.
# Placing items |
Shuffle the tokens face down. One player draws a token without looking, the other rolls two dice for its column and row. Put it there face down. A cube may hold more than one.
If it would land in a deployment zone, roll both dice again. Stop when **8 tokens** are on the board.
# Recon test |
Each player rolls a **5 dice test** against the Recon value of their Leader. The most successes wins. Roll again on a draw.
The winner looks up their result on the Recon table and chooses who is the starting player.
! The Recon table itself is not in the summary, so its effects are still missing here.
# Deployment |
The starting player picks a deployment zone, places all their models in it and has the Initiative for the first Turn. The opponent then deploys in their own zone.
- Vehicles, Bikes and Walkers deploy on the ground level.
- If your team does not fit because of cube capacity, widen your zone by as few cubes as you need. Your opponent may widen theirs by the same number.
- Aerial Deployment comes after both teams are placed, before Recon effects and Scout moves.
# Winning the game |
At the end of a Round, a player who has the VPs for the size of the game wins.
|Strike Team points|VPs to win
|100|12
|150|16
|200|20
|Each 50 more|+4
- If both reach the target in the same Round, the game is a draw.
- If nobody has reached it by the end of **Round 5**, the higher VP total wins.
- If nobody has won after 5 Rounds and one player has no models left in play, that player loses.
A scenario may change the number of Rounds or how VPs are earned.
'''

ITEMS = '''
# Carrying items |
A model carries **one item** at a time, and equipment it started with counts. A model that moves into or through a cube with an item and no enemy models may pick it up. This is not an action. An Advance spent moving around inside one cube can also pick up one item there.
- Turn the token face up when it is picked up. It stays face up from then on.
- The model may keep, drop or destroy it. If it already had an item, choose which one to keep.
- Dropped items stay in the cube. Destroyed items leave the game.
- You cannot pass items from one model to another.
- When a model dies it drops the items it picked up, face up. Equipment bought for it is lost.
- Vehicles, Walkers and models with Beast cannot use items.
# Items as weapons |
An item with a weapon profile is a weapon of its own. Its keywords are not added to the weapon the model already has, so in an Assault choose one or the other.
An item named in a model's own stat line follows its stat line and keywords, not the rules here. The model can still carry an item as well.
# The items |
- **Ammo (One-Use):** +1 die on a normal Shoot action.
- **Adrenaline Shot (One-Use):** Speed +1/+1 for this Round.
- **AP Ammo (One-Use):** +1 die on a normal Shoot action, and the weapon's AP goes up by 1, or becomes AP 1.
- **Booby Trap:** Explodes as Frag (3) in the cube of the model that reveals it.
- **Combat Blades (One-Use):** CC weapon for a normal Assault: Frenzy (1).
- **Frag Grenade (One-Use):** R3, Grenade, Frag (3).
- **Intel:** Swap it at once for the VPs the scenario gives.
- **Medi-Pack (One-Use):** With a Special Action the model gets back 1 HP. Not for Constructs, Vehicles or Walkers.
- **Shock Baton:** CC weapon for a normal Assault: Knockback, Under Control.
- **Smoke Grenade (One-Use):** R3, Grenade, Smoke.
- **Stimulants (One-Use):** +1 die on one Shoot or Assault action.
- **Stun Grenade (One-Use):** R3, Grenade, Stun. No damage, but every model in the cube is marked as Activated.
! The summary gives Stimulants for "a single Shoot or Ranged test", which names the same test twice. Shoot or Assault is a guess, based on the "Assault or Shoot action" wording of a similar special order in the errata.
'''

KEYS = {
'Aerial Deployment': 'This model may start off the board. After both teams are deployed, but before Recon effects and Scout moves, place it on the highest level of any stack, at least 2 cubes from the nearest enemy, not on an objective and not in the enemy deployment zone. If both sides have such models, take turns, starting with the player with Initiative.',
'Agile': 'When this model takes an Advance or Sprint action it may also move 1 level up or down in the same stack, following the normal movement rules.',
'Armour Piercing / AP (N)': "Attacks reduce the target's Armour by (n), to a minimum of 0. AP is cumulative: add the (n) values from every source.",
'Auxiliary Weapon': 'This weapon can be taken in addition to another weapon choice.',
'Beast': 'This model cannot pick up, carry or use items or equipment, and cannot use control panels. It can still claim objectives.',
'Bike': 'A Bike is a type of Vehicle and follows those rules, but it can be Pinned.',
'Blast': 'This weapon does no damage. Every model in the target cube is thrown 1 cube in a random direction and is then Pinned.',
'BOOM! (N)': 'When this model is killed it explodes. It may also choose to explode with a Special Action, even with enemies in its cube. Resolve a Frag (n) explosion in its cube and remove the model. The explosion comes before any other effect of the kill.',
'Charged': 'As part of an Advance (not a Sprint), this model may move 1 extra cube and gains Frenzy (1) until the end of its activation. It must then roll a 3 dice Survive test (2). If it fails it loses 1 HP, and Armour and keywords do not prevent this. If that kills it, your opponent scores the VPs.',
'Cloaking Device': 'Shoot actions against any model in the same cube as this model, or in a cube adjacent to it, have -1 die. This does not add up with Smoke or other Cloaking Devices. Clear Shot still applies, for a total of +1. Always active, even if it is only on a weapon line.',
'Combat Team Training': 'While this model is in play, your Strike Team may re-roll Command Dice even if fewer than half of its models are left.',
'Comm-Link': 'With a Special Action this model places a marker in a cube it can see. Indirect weapons treat that cube as if it were in Line of Sight. It must still be in range and a valid target.',
'Communications Relay': 'You get one free +1 Model Command Dice result each Round. It cannot be re-rolled, and you lose it from the next Round on if this model is killed.',
'Companion': 'In Assault actions this model always counts as having a friendly model in its cube. If the keyword is on a weapon, that weapon must be in use.',
'Construct': 'This model is artificial. It is never Pinned and is immune to some keywords, such as Toxic. Other effects of an attack that would Pin it, such as Blast, still apply.',
'Dance of Death': 'Special Order. After the active model performs an Assault action it makes a 1 cube move, without a Break Away test if it leaves enemies. Once per activation, and the model may not also use an Advance Command Die.',
'Feral Rush': 'Special Order. Choose a friendly model that is not Pinned, within 3 cubes of the active model, and move it 1 cube towards the active model. If that starts an Assault, the moved model has Frenzy (1) for it. It is not marked as Activated by this.',
'Frag (N)': 'Roll (n) dice, 4+ (X), once for the explosion. Nothing can add dice to this roll. Every model in the cube rolls a 3 dice Survive test (X) against it. If the Frag has more successes, the model loses HP equal to the difference. Whatever the result, all surviving models are thrown 1 cube in a random direction and are then Pinned.',
'Frenzy (N)': 'This model may re-roll (n) dice when making Fight tests. Frenzy is cumulative.',
'Gas Cloud': 'The 2021 name for Smokescreen and Defence Cloud: a One-Use cloud placed in the cube of the model at the beginning or end of its activation, even with enemies there. It stays when the model moves on. Gas Cloud (Smoke) works as Smoke, Gas Cloud (Toxic (n)) as Toxic Smoke (n).',
'Grenade': 'Thrown with a Shoot action at a cube in range. If you cannot draw Line of Sight to the cube, both the thrower and the cube must be visible from directly above. Roll a 3 dice Ranged test (1) with no modifiers or re-rolls. If it fails, the grenade scatters onto the same or a lower level, or bounces back off a wall into the target cube. Types: Frag (n), Smoke, Stun (no damage, every model in the cube is marked as Activated), Toxic Smoke (n), and Shield Generator (n), which stays in the cube for the rest of the game.',
'Hacker': 'Used with special missions and interactive scenery. A model with Hacker that finds an Intel item gains extra VPs, as the scenario says.',
'Headstrong': 'If this model is Pinned at the start of its activation, roll a die. On a 5+ it Stands Up for free and then carries on with its activation as normal.',
'Heavy': 'A Shoot action with this weapon is a long action. A Shoot result on a Command Die still fires it.',
'Holo-Sight': 'This model has +1 die on Shoot actions. It does not work with Indirect, Explosive, It Burns! or Sniper Scope weapons.',
'Honourable': 'This model may not target a Pinned model with an Assault or Shoot action, and does not make the free Assault when an enemy leaves its cube. Friendly models without this keyword still can.',
'Horde': 'In an Assault this model gets the normal bonus for a friendly model in the cube, and +1 die more for each other friendly model there that also has Horde.',
'Indirect (N)': 'Shoot is a long action. Choose a cube in range and more than 2 cubes away. If the model can see an enemy in that cube, roll a 3 dice Ranged test (1). If not, both the model and the cube must be visible from directly above, and the test is a 3 dice Ranged test (2). No modifiers or re-rolls. If it fails, the shot scatters onto the highest level of the next stack, or misses completely if it leaves the board.',
'Ink Sac': 'Once per game this model may place a Smoke marker in its cube at the beginning or end of its activation. When it is killed, place a Smoke marker in its cube.',
'Invigorate': 'Targets one friendly model within range, or in the same cube. Roll a 3 dice Ranged test (2) with no modifiers or re-rolls. If it succeeds, take the Activation marker off the target. A model can benefit from this once per Round.',
'It Burns!': 'Choose one visible model and roll a 3 dice Ranged test (X) with no modifiers or re-rolls. Every model in its cube, friends too, rolls a 3 dice Survive test (X) against that one roll. Hit or miss, all of them are on fire (one marker each at most). A burning model starts its activation with a free Special Action: the fire rolls 3 dice, 4+ (X), against a 3 dice Survive test (X). The fire then goes out. If the fire had more successes, the model loses the difference in HP (AP 0, Armour counts) and its activation ends. Newer stat lines print a number, as in It Burns! (3). Its rule is not in our sources. A guess: it is the number of dice rolled.',
'Jump Pack': 'No damage and no Pin from falling. This model moves up and down levels without a wall, over solid walls one cube high for a single cube of movement, and over gaps in the floor up to 1 cube wide.',
'Knockback': "If this weapon or model rolls more successes than the target in a Shoot or Fight test, the target is moved 1 cube directly away on the same level, whether or not it lost HP. If a wall is in the way it is slammed into it. In an Assault the player of the model with Knockback chooses the direction. The target's own player positions it in the new cube.",
'Life Drain': 'A Psychic attack on an enemy in range. For each HP it loses, up to what was needed to kill it, a friendly model within 2 cubes of the attacker gets back 1 HP. No effect on Vehicles or Constructs.',
'Life Support': 'One-Use. When this model loses HP but is not killed, all its damage is removed at once.',
'Medic': 'With a Special Action this model removes all damage from one friendly model in its cube, itself included. Friendly models also gain Resilient (1). Not for Vehicles, Walkers or Constructs. Always active, even if it is only on a weapon line. The summary does not say how far the Resilient (1) reaches. The same cube is a guess.',
'One-Use': 'This keyword, item or weapon can be used only once per game.',
'Prey': 'If this weapon scores a success in a Shoot or Assault action (not Blaze Away), put a Prey marker on the target. Friendly models have +1 die in Fight tests against a model with a Prey marker. This is not cumulative.',
'Psychic': 'A Psychic attack is a weapon used in Ranged tests like any other, with the normal modifiers, but it does not need Line of Sight and ignores the Smoke modifier.',
'Rampage': 'While this model is Injured, roll a die each time you activate it. 1-2: the opponent controls it this Turn and may attack your own models with it. It counts for no side, so nobody gets the friendly model bonus from it, and cube capacity does not stop it. The opponent cannot spend Command Dice on it. 3-6: act as normal. 7-8: act as normal, and first move 1 cube for free, or Stand Up for free if Pinned.',
'Recon (N+)': "The Leader's value for the 5 dice Recon test before the game.",
'Remote': 'You can only take this model if your team has a friendly model with Engineer. It deploys and activates like any other model.',
'Thermal Mines': 'When bought as equipment: a One-Use CC weapon with AP 3 for a normal Assault. If they are in the stat line, use that line instead.',
'Thunder Strike': 'Special Order. A model with a Forge Hammer, Heavy Forge Hammer or Heavy Heat Hammer makes one R2, Explosive, Frag (2) attack as a free action during its activation. Not for an Iron Ancestor.',
'Trip Mine': 'One-Use, used with a normal Shoot action: R4, Grenade, Trap (Frag (3)).',
}

MORE = {
'Spending Command Dice': '''
You may spend any number of dice in a Turn, but one model can have only **one** Advance, Shoot or Assault result spent on it in an activation. You may spend one +1 Model result per Turn.
''',
'Advance': '''
This free Advance is **1 cube** only, whatever the model's Speed.
''',
'Half-Cubes': '''
If a Size 3 or 4 model cannot fit in an adjacent half-cube to Assault a model there, and could have done so in a full cube, it may still enter and Assault. It gets no bonus for being larger, and must go back to the cube it came from straight after, as a free action.
Models can only be placed on a walkway or balcony if there is room, and nobody can be forced off to make room. A platform with a raised floor keeps its full capacity, but models that cannot climb cannot get onto it.
''',
'Smoke': '''
The -1 die also applies if the shooter or the target is in a cube adjacent to a Smoke-filled cube (Errata v1.2).
''',
}

DIFF = '''
# Where the 2021 printing differs |
The version 3 chapters here come from a later printing than the 2021 rulebook. These rules changed. If you play from the 2021 book with FAQ and Errata v1.2, use the part marked 2021.
- **Scout.** 2021: a free Sprint. Here: a free Advance of one cube.
- **Stand Up next to an enemy.** 2021: one unpinned enemy Assaults at once, and the model must roll Survive. Here: nothing else happens.
- **First Turn of a Round.** 2021: no such limit in the summary. Here: each player's first Turn is one activation only.
- **Pinned by forced movement into an enemy cube.** 2021: the model stands up and rolls Survive. If the enemy is Pinned too, both stand up and do not fight. Here: an Assault starts only if an enemy there wants it.
- **Explosive.** 2021: hits the target cube automatically. Here: needs a 3 dice Ranged test (1), and scatters if it fails.
- **Teleport.** 2021: Special Action, short. Here: long action.
- **Stun on a weapon.** 2021: no damage, only the Activated marker. Here: damage as normal and the marker.
- **Engineer.** 2021: defuses a trap and its activation ends. Here: may choose to defuse it, and can repair Vehicles, Walkers and Constructs.
- **Trap.** 2021: set off by an enemy, if its owner wants. Here: set off by any model.
- **Trap fired into a cube.** 2021: no modifiers. Here: High Ground and Smoke count.
- **Firing Platform.** 2021: only on a Vehicle. Here: on any model.
- **Flight.** 2021: no damage and no Pin from falling. Here: not mentioned.
'''


def secs(txt):
    out = []
    for part in re.split(r'^# ', txt.strip(), flags=re.M)[1:]:
        head, _, body = part.partition('\n')
        out.append({'m': '', 't': head.split('|')[0].strip(), 'p': '', 'l': 1, 'h': md(body)})
    return out


def add(rules):
    c = rules['c']
    at = lambda t: next(i for i, x in enumerate(c) if x['t'] == t)
    kw, g = c[at('Keywords')], {n.split(' (')[0].lower(): (n, t) for n, t in rules['g']}
    for n in KEYS:
        if n.split(' (')[0].lower() in g:
            raise SystemExit('dz3_rules.py: keyword already in deadzone_rules.json: ' + n)
    left = dict(MORE)
    for ch in c:
        if ch['t'] in ('Command Dice', 'Partial Cubes', 'Keywords'):
            for s in ch['s']:
                if s['t'] in left:
                    s['h'] += md(left.pop(s['t']))
    if left:
        raise SystemExit('dz3_rules.py: section not found: ' + ', '.join(left))
    for e in rules['g']:
        if e[0] == 'Smoke':
            e[1] += ' ' + MORE['Smoke'].strip()
    head, rest = kw['s'][0], kw['s'][1:]
    head['h'] = md('''
Entries with a page number are from the rulebook. Entries marked **2021 printing** fill the gaps from a player-made summary of the 2021 book and Mantic's FAQ and Errata v1.2. Tap a keyword anywhere in the app for its popup.
These keywords are **always active** on a model, even if they are only on a weapon line: Cloaking Device, Combat Team Training, Communications Relay, Defender Shield, Engineer, Hacker, Medic, Shield Generator, Tactician and Under Control. Any other keyword on a weapon line works only while that weapon is in use, and only one weapon is in use at a time.
Order of damage: Energy Shield first, then Armour and AP, then Dismantle, Tough and Toxic together.
''')
    rest += [{'m': '', 't': n, 'p': '2021 printing', 'l': 2, 'h': '<p>' + t + '</p>'} for n, t in KEYS.items()]
    kw['s'] = [head] + sorted(rest, key=lambda s: s['t'].lower())
    rules['g'] = sorted(rules['g'] + [[n, t] for n, t in KEYS.items()], key=lambda e: e[0].lower())
    c.insert(at('Battlefield'), {'n': '', 't': 'Setup, Recon and Victory', 's': secs(SETUP)})
    c.insert(at('Scenarios'), {'n': '', 't': 'Items and Equipment', 's': secs(ITEMS)})
    c.append({'n': '', 't': 'Changes Between Printings', 's': secs(DIFF)})
    return rules
