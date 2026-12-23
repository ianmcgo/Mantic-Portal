import re

V2, NP, V3 = 'Version 2', 'Nexus Psi (version 2)', 'Version 3'


def grid(red=(), blue=(), yellow=(), z=(), obj=(), label='Mission map'):
    s = 30
    o = [f'<svg viewBox="0 0 {s*8+2} {s*8+2}" role="img" aria-label="{label}" style="display:block;width:100%;max-width:300px;margin:0 auto 12px">', f'<rect x="1" y="1" width="{s*8}" height="{s*8}" fill="#cfd3d6"/>']
    for cells, col in ((red, '#c62f35'), (yellow, '#e6cf1c'), (blue, '#1d8fca')):
        for x, y in cells:
            o.append(f'<rect x="{1+x*s}" y="{1+y*s}" width="{s}" height="{s}" fill="{col}"/>')
    d = ''.join(f'M{1+i*s} 1v{s*8}M1 {1+i*s}h{s*8}' for i in range(9))
    o.append(f'<path d="{d}" stroke="#5b636a" stroke-width="1" fill="none"/>')
    for x, y, t in [(x, y, 'Z') for x, y in z] + list(obj):
        o.append(f'<text x="{1+x*s+s/2:g}" y="{1+y*s+s/2+6:g}" text-anchor="middle" font-family="Arial,sans-serif" font-size="17" font-weight="700" fill="#14181b">{t}</text>')
    return ''.join(o) + '</svg>'


def row(y, a=0, b=7):
    return [(x, y) for x in range(a, b + 1)]


def zs(**k):
    return [(x, int(r[1:])) for r, xs in k.items() for x in xs]


def md(text):
    out, lst, tab = [], [], []

    def inl(t):
        t = t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
        return re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)

    def flush():
        if lst:
            out.append('<ul>' + ''.join(f'<li>{inl(x)}</li>' for x in lst) + '</ul>')
            lst.clear()
        if tab:
            h, *b = tab
            out.append('<div style="overflow-x:auto"><table><thead><tr>' + ''.join(f'<th>{inl(c)}</th>' for c in h) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td>{inl(c)}</td>' for c in r) + '</tr>' for r in b) + '</tbody></table></div>')
            tab.clear()
    for ln in text.strip().split('\n'):
        ln = ln.strip()
        if ln.startswith('- '):
            if tab:
                flush()
            lst.append(ln[2:])
        elif ln.startswith('|'):
            if lst:
                flush()
            tab.append([c.strip() for c in ln.strip('|').split('|')])
        else:
            flush()
            if ln.startswith('!'):
                out.append(f'<p class="srcnote">{inl(ln[1:].strip())}</p>')
            elif ln.startswith('['):
                out.append(MAPS[ln.strip('[]')])
            elif ln:
                out.append(f'<p>{inl(ln)}</p>')
    flush()
    return ''.join(out)


MAPS = {
    'patrol': grid(row(0, 0, 3), row(7, 4, 7), obj=[(7, 1, 1), (5, 3, 2), (2, 4, 2), (0, 6, 1)], label='Patrol map'),
    's1': grid((), row(3, 2, 5) + row(4, 2, 5), row(7), zs(r0=(0, 2, 5, 7), r2=(0, 7), r5=(0, 7), r6=(0, 7), r7=(1, 3, 4, 6)), label='First Contact map'),
    's2': grid((), row(7), [(2, 1), (5, 1), (1, 3), (6, 3)], zs(r0=(0, 3, 4, 7), r2=(1, 3, 4, 6), r4=(0, 2, 5, 7), r5=(3, 4)), label='Beacon of Hope map'),
    's3': grid((), row(7), row(0), zs(r0=(2, 5), r1=(2, 5), r2=(1, 6), r3=(2, 5), r4=(0, 7), r5=(1, 3, 4, 6)), label='Slip the Noose map'),
    's4': grid((), row(7), row(2, 3, 4) + row(3, 3, 4), zs(r0=(0, 2, 5, 7), r1=(1, 6), r2=(3, 4), r3=(1, 3, 4, 6), r4=(0, 2, 5, 7), r5=(3, 4)), label='Salvation map'),
    'p1': grid(row(0, 0, 1) + row(0, 6, 7) + row(1, 2, 5), row(7), row(0, 2, 5), label='Frontal Assault map'),
    'p2': grid(row(0, 0, 3) + [(0, 1)], row(7, 4, 7) + [(7, 6)], label='Decisive Action map'),
    'p3': grid(row(0), row(7), [(1, 2), (6, 2), (1, 5), (6, 5)], obj=[(1, 2, 2), (6, 2, 1), (1, 5, 1), (6, 5, 2)], label='A New Threat map'),
    'p4': grid(row(7), row(2, 3, 4) + row(3, 3, 4), obj=[(2, 1, 1), (5, 1, 1), (2, 4, 1), (5, 4, 1)], label='Message Received map'),
    'p5': grid(row(0, 0, 3) + [(0, 1), (0, 2), (0, 3)], row(5, 5, 7) + row(6, 5, 7) + row(7, 5, 7), label='Launch Code Accepted map'),
}

BOOK = {
'Setting Up and Winning': '''
# Steps to set up | 6
- Choose a mission. For a first game use Patrol.
- Select Strike Teams. Start with a ready-made team of 100 points.
- Set up the battlefield.
- Place objectives and items.
- Recon and deploy.
A "model" is the whole playing piece with its base, weapons and every other part of the sculpt, whatever it shows.
# Winning | 6
There are two ways to win:
- **Wipe out:** the enemy has no models left on the battlefield at the end of a Round.
- **Victory Points:** you have the VPs the mission asks for, or more, at the end of a Round.
If both sides pass the target in the same Round, the higher total wins. On a tie, play on until one side is at least 1 VP ahead at the end of a Round. The running VP totals are not secret.
# The battlefield | 7
The board is a grid of 8 by 8 squares with scenery on top. Scenery adds a third dimension, so the rules speak of cubes. Cubes on top of each other are a stack, and level 1 is the ground.
- Line up building edges with the grid where you can.
- Leave no area of 3 by 3 cubes without scenery.
- Many small buildings play better than a few large ones. Walkways may join them above the ground.
To be fair, let one player place the scenery and the other choose the side, or ask a third person to set it up.
# Objectives | 8
The mission shows where objectives go. They always lie on the highest level of the stack in that place.
# Items | 8
Shuffle the item counters face down. One player draws a counter without looking, the other rolls two dice for its column and row. Put it face down on the highest level of that stack. A cube may hold more than one item.
A counter that would land in a deployment zone is discarded. Stop after eight counters, the discarded ones included.
# Recon and deploy | 8
Both players roll a **5 dice Recon test (X)** against the Recon value of their Leader. Roll again on a draw.
The winner is the starting player: they choose a deployment zone, place all their models in it and have the Initiative for the first Turn. Then the opponent deploys. Models may start on any level, but Vehicles must start on level 1.
''',
'Dice Tests and Stat Lines': '''
# Dice tests | 9
Deadzone uses eight-sided dice. A test is written as a number of dice, a stat or target number, and the successes needed in brackets. "3 dice 4+ test (1)" means: roll 3 dice, each 4 or more is a success, and one success is enough.
An **(X)** means both players roll and the one with more successes wins. The difference often matters too.
# Rolling a test | 9
- Take the dice and apply every modifier. Modifiers change the **number of dice**, never the number you need.
- At zero dice or fewer you cannot roll and count zero successes.
- Each dice that equals or beats the number is a success.
- Each **8** is a success and lets you roll one extra dice. Another 8 gives another, and so on.
If an action lets you choose between stats, choose before rolling.
# Blank stats | 9
A model with "-" cannot choose an action that needs that stat. If it is forced to test it, it rolls no dice and scores zero successes.
# Reading a stat line | 13
- **Type:** Leader, Trooper, Specialist, Character or Vehicle.
- **Points:** the cost in your Strike Team. **VPs:** what the enemy earns for the kill.
- **Speed:** two numbers, the first for Move and the second for Sprint.
- **Armour:** taken off Damage. **Size:** how much Damage the model takes, how much room it needs and which gaps it fits through.
- **Shoot, Fight, Survive:** the number each dice needs. Modifiers never change it.
- **Weapons:** Range (R) in cubes, Armour Piercing (AP) and abilities. A weapon with Range RF only works in a Fight.
''',
'Rounds, Turns and Command Dice': '''
# The Round | 10
- Roll Command.
- Take Turns, one player after the other, until every model has been activated.
- End the Round.
# Rolling Command | 10
- Each player rolls 3 Command Dice, plus those from Tactician.
- Starting with the player who has the Initiative, each may re-roll any number of their dice **once**. The new results stand.
- A side with less than half of its Strike Team left on the battlefield loses this re-roll.
Set the results beside the board. Spend as many as you like during the Round. Unspent dice are lost at its end.
# Taking a Turn | 10
Choose a model that has not been activated this Round. It takes **one long action or up to two short actions** and gets an activation marker. You may also choose to do nothing with it, which still marks it.
You may **pass** only if you have fewer models left to activate than your opponent. When all your models are activated you must pass, and the opponent takes Turns until they are done.
Actions from Command Dice are free. They do not count towards the limit.
# What each result does | 11
|Result|What it does|When
|+1 Model|Activate a second model that has not acted yet.|After your model has finished. One per Turn.
|Dice|Add 1 dice to a Shoot, Fight or Survive test.|Any number, before the dice are rolled, also in the enemy Turn.
|Move|A free Move of one cube, whatever the Speed.|Before, between or after the actions of the active model.
|Shoot|A free Shoot action.|As for Move.
|Fight|A free Fight action.|As for Move.
|Splat|The special ability of your Leader.|One per activation, unless the ability says otherwise.
A model can have only **one** Move, Shoot or Fight result spent on it in an activation, but these may repeat an action it already took. The Leader's special can still be used after the Leader has died.
# End of the Round | 11
- Award VPs for objective cubes that hold models of one side only. Each cube counts once and can score every Round.
- See if somebody has won.
- Take off the activation markers and start a new Round.
The player who finished activating first has the Initiative in the next Round.
''',
'Moving': '''
# Actions | 16
|Action|Length
|Move|Short
|Sprint|Long
|Stand Up|Short
|Shoot|Short
|Fight|Long
|Special|Short
- A model takes each type of action only once in a Turn. Command Dice may add a repeat.
- A Pinned model must Stand Up first.
- A model that shares its cube with an unpinned enemy may only Fight or Move.
# Move and Sprint | 16-17
A **Move** goes up to the first Speed number in cubes, a **Sprint** up to the second. Diagonal steps are allowed. With a Move the model may also change its place inside its cube.
The centre of the base decides which cube a model is in. A Sprint is not allowed if the model starts in a cube with an enemy.
The board edge is a solid wall. A model may leave only if the mission allows it, and never comes back.
# Cube capacity | 17
Each side can have models worth **4 Size** in a cube, so a cube holds up to 8 in all. Models already there move over only if there is no other room, your own first and as little as possible. Nobody is ever pushed out of the cube.
# Moving into enemies | 17
A model that enters a cube with an enemy must Fight at once, as part of the move. With several enemies it chooses one. The Move ends after the Fight.
# Breaking away | 17
Before a model leaves a cube with enemies, the opponent chooses one of them to Fight it. The leaving model must roll Survive. If it is not killed or Pinned it goes on.
# Walls and gaps | 18
Trace the shortest straight route to the next cube. Each cube side on it must have room for the model. For a diagonal step there are several routes and only one has to be open.
|Gap|Open part of the cube side|Fits
|Blocked|None, a solid wall|Nobody
|Small|About 25%, a small window|Size 1
|Medium|About 50%, a large window|Size 1-2
|Large|About 75%, a large door|Size 1-3
# Up and down | 19
Cubes directly above and below, also diagonally, count as next to the model. To climb there must be scenery along the route that reaches the new cube. If in doubt allow the move, or settle it with a dice.
''',
'Shooting': '''
# Who can shoot | 20
The model needs a weapon with a Range number, and may not start its Turn in a cube with an enemy. It shoots at one model. You may not target your own models or a model in the same cube, unless an ability allows it.
# Range | 20
Count the cubes to the target as if all were on one level, then count the levels between them. The **higher** number is the range. Do not count your own cube.
# Line of sight | 20
Look from the eyes of the model. If it can see any part of the target, base and weapon included, it has line of sight.
# The Shoot action | 20
The shooter rolls a **3 dice Shoot test (X)**, the target a **3 dice Survive test (X)**.
- Draw, or more successes for the target: a miss.
- More successes for the shooter: the difference is the Potential Damage.
|Modifier|Dice
|Clear Shot: the whole target, base included, is in view|+2
|Friendly Fire: one of your models is in the target cube|-2
|High Ground: you are on a higher level|+1
|Firing for Effect with a Rapid Fire weapon|+1
# Firing for Effect | 21
Say so before rolling. The test is the same with the same modifiers. If the shooter wins, the target is Pinned and takes no Damage.
''',
'Fighting and Damage': '''
# Fight | 22
A model that starts its Turn with an enemy in its cube may Fight. A model that moves into such a cube, for any reason, Fights without it counting as an action. Choose one RF weapon before rolling.
The attacker rolls a **3 dice Fight test (X)**. The target chooses a **3 dice Fight test (X)** or a **3 dice Survive test (X)**.
- Draw, or more successes on Survive: no effect.
- More successes on Fight: the difference is Potential Damage on the loser. A target that fights back can hurt the attacker.
A model with Fight "-" cannot fight back. If it is forced to attack it scores zero successes.
|Modifier, for Fight and for Survive|Dice
|The model moved into the cube in this action|+1
|A friendly model is in the cube, however many|+1
|The opponent is Injured|+1
|The model is larger than its opponent|+1
|The opponent is Pinned|+1
# Special action | 23
A short action for whatever a mission or an ability asks for.
# Stand Up | 23
A Pinned model must take this first if it does anything. If an enemy is in the cube, the opponent chooses one to Fight it at once, and it must roll Survive.
# Damage | 24
- Take the AP of the attack off the Armour, not below 0.
- Take the rest of the Armour off the Potential Damage. What is left is the Actual Damage.
- Add it to the Damage the model already has.
|Total Damage|Result
|0|Undamaged
|1 up to the Size of the model|Injured
|More than its Size|Dead, remove it
Example: 2 Potential Damage on an unhurt Size 1 model with Armour 1 leaves 1, so it is Injured. With AP1 the Armour is gone and the model is Dead.
''',
'Pinned, Scatter and Falling': '''
# Pinned | 26
Lay the model down. Its first action must be Stand Up. If it is attacked in a Fight it stands up for free, but the attacker still gets +1 dice for a Pinned enemy.
# Scatter | 26
Agree which cube each number stands for, then roll one dice. The model or item goes one cube that way on the same level. The diagram in the book numbers the eight cubes around it: 1, 2, 3 on top, 4 and 5 at the sides, 6, 7, 8 below.
- With no floor there, it falls until it lands on something.
- With half a floor or a hole, roll a dice: on 5+ it lands, on 1-4 it falls past.
- Nothing scatters upwards. A solid wall bounces it back to its own cube.
- Items always fit. A model that does not fit stays where it was, or scatters again if it has already fallen.
# Slammed into walls | 27
A model thrown against a wall stays in its cube and rolls a **3 dice Survive test (X)** against **3 dice 5+ (X)** for the wall. If the wall wins, the model is Pinned and the difference is Potential Damage. Otherwise nothing happens.
# Falling | 27
A model that falls or jumps down **more than one cube** rolls a **3 dice Survive test (X)** against **3 dice 5+ (X)** for gravity, with +1 dice for each cube it falls. It is Pinned either way. If gravity wins, the difference is Potential Damage.
# Directly away | 27
Draw the line of sight from the attacker through the target into the next cube. If they share a cube, or if there is a choice, the attacker decides.
''',
'Abilities': '''
# How abilities work | 28
Some belong to the model, others to a weapon. An ability beats a core rule. When a model is gone its abilities are gone too. AP, Frenzy and Weight of Fire from several sources add up.
# Abilities A to E | 28-29
- **Agile:** after a Move or Sprint, go up or down one level for free.
- **APx:** ignores that many points of Armour.
- **Beast:** cannot pick up, carry or use items.
- **Blast:** no Damage. On a hit, everybody else in the cube is thrown one cube directly away from the target and Pinned, and the target is thrown one cube at random and Pinned. On a miss, all models in the cube are Pinned.
- **BOOM! (n):** when killed, or with a Special action, the model explodes as Frag (n) in its cube.
- **Construct:** never Pinned, though other effects still apply. Immune to some abilities.
- **Covering Fire:** +1 dice when Firing for Effect.
- **Deadeye:** +1 Range for ranged weapons.
- **Engineer:** defuses a Booby Trap it finds, which ends its activation. Some items need an Engineer.
- **Experimental:** roll a dice for each shot. 1-2 Blast, 3-4 Knockback, 5-6 Weight of Fire (2), 7 AP3, 8 the model gains BOOM! (1) and rolls again. Each further 8 raises BOOM! by 1.
# Abilities F to H | 29-30
- **Fire Control:** shoot two weapons with one Shoot action. Name both targets first.
- **Frag (n):** roll **n dice 4+ (X)** once. Every model in the cube rolls a 3 dice Survive test (X). Survivors are thrown one cube at random and Pinned, whatever the result.
- **Frenzy (n):** re-roll up to n failed Fight dice once.
- **Glide:** drops any number of levels unharmed. For each level it may also go one cube sideways.
- **Grenade:** choose a cube in range and roll a **3 dice Shoot test (1)** with no modifiers. If it fails, the Grenade scatters to the same or a lower level. Without line of sight, both cubes must be open to the sky.
- **Hammerfist Drop Armour:** starts off the table. A friend calls it in with a Special action. Put it in any empty cube, on the top level. It rolls **3 dice 4+ (X)** against 3 dice Survive for each model in the cubes around it. Losers are thrown one cube away and Pinned. It counts as activated, and has a Jump Pack from then on.
- **Heavy:** Shoot is a long action, and the carrier has -1 dice in a Fight.
- **Horde:** +1 dice in a Fight for each other friend with Horde in the cube, on top of the normal +1.
# Abilities I to N | 30-32
- **Indirect (n):** Shoot is a long action at a cube more than 2 cubes away. Both cubes must be open to the sky. Roll a **3 dice Shoot test**, needing (1) with line of sight to an enemy in the cube or (2) without, and no modifiers at all. If it fails, the shot scatters to the top of the stack. It then explodes like a Frag with n dice.
- **Invigorate:** a **3 dice Shoot test (2)** without modifiers on a friend takes its activation marker off.
- **It Burns!:** attacks every model in the cube, friends too. One roll for the attack, one Survive for each. Hit or miss, all of them are on fire. A burning model starts its activation with a free Special action: the fire rolls 3 dice 4+ (X), the model 3 dice Survive (X). The fire goes out. If it won, the model takes the difference at AP1 and its activation ends.
- **Knockback:** after a hit the target goes one cube directly away, or is slammed into a wall.
- **Life Support:** once a game, a model that is Injured but not killed becomes Undamaged at once.
- **Loader:** a Special action takes a Reload counter off a friend in the cube.
- **Logistics:** a Leader with it moves one item one cube before the first Turn, not into a deployment zone.
- **Medic:** a Special action takes one Damage off one living model in the cube, itself included.
- **Non-Combatant:** uses no weapon and must choose Survive in a Fight.
# Abilities O to S | 32-34
- **One-Use:** once a game.
- **Psychic:** a weapon that needs no line of sight. All else works as normal.
- **Rampage:** once Damaged, roll a dice each time it is activated. 1-2 the opponent controls it this Turn, 3-6 it acts as normal, 7-8 it acts as normal and first moves 1 cube for free.
- **Rapid Fire:** may Fire for Effect.
- **Remote:** acts only while a friendly Engineer is within 3 cubes.
- **Scavenger:** carries up to 3 items and never sets off a Booby Trap.
- **Scout:** one free Sprint after deployment, not into a cube with another model.
- **Shield Generator (n):** an Energy Shield (n) for every model in the cube, friend or foe.
- **Slow Reload:** after a shot, a Special action must clear the counter before it fires again.
- **Smokescreen:** once a game, at the start of your Turn, a Smoke Grenade effect in its own cube for free.
- **Sniper Scope:** +2 dice on Shoot. Does not combine with a Holo-Sight.
- **Solid:** never Pinned and never moved by weapon effects.
- **Strategist:** a Leader with it re-rolls one failed Recon dice.
- **Stun:** no Damage. Instead of Potential Damage the target is marked as activated.
- **Suppression:** after the shot every model in the target cube is Pinned, hit or not.
# Abilities T to Z | 34-35
- **Tactician (n):** +n Command Dice while the model is on the battlefield. Only one Tactician counts.
- **Tag:** a Special action marks an enemy. Tag rifles get +1 dice against it for the rest of the Round.
- **Teleport:** a Special action moves it up to 2 cubes, through anything. It Fights if it lands with an enemy.
- **Tough:** ignores 1 Potential Damage of each attack, before Armour.
- **Toxic:** any Actual Damage kills. Does not work on Constructs and Vehicles.
- **Toxic Smokescreen:** a Smokescreen that also makes every model in the smoke Vulnerable, unless it is immune to Toxic.
- **Vehicle:** changes level only on a ramp, has no items and is not moved by attacks. When destroyed it stays as terrain.
- **Volatile:** when the carrier is Damaged or saved by its Armour, roll a dice. On a 1 it is on fire and the weapon is lost for the game.
- **Vulnerable:** any Actual Damage kills it.
- **Weight of Fire (n):** re-roll up to n failed Shoot dice once.
''',
'Items': '''
# Picking up and carrying | 36
A model carries one item. If it moves into a cube with an item and no enemies, it may pick one up for free. A Move inside its own cube does the same. Turn the counter over: from now on it stays face up.
The model may keep, drop or destroy an item. If it had one already it chooses which to keep. A dead model drops the items that are counters. Its own equipment is gone.
As part of a Move, two friends in the same cube may swap items or hand one over. The other model may have acted already.
Only items marked (+) can be bought for a Strike Team.
# The items | 36-39
- **Ammo (+):** One-Use. +1 dice on a normal Shoot action.
- **AP Ammo (+):** One-Use. +1 dice and AP1 on a normal Shoot action.
- **Booby Trap:** a Frag (3) explosion in the cube of the model that turns it over.
- **Defender Shield (+):** +1 Armour for the carrier and for friendly Size 1 or 2 models in its cube. Only one counts.
- **Energy Shield (n) (+):** when the wearer takes Potential Damage, roll n dice. Each 6+ stops one. With more 1s than successes the shield breaks after this roll.
- **Frag Grenade (+):** One-Use, R3, Frag (3).
- **Holo-Sight (+):** +1 dice on Shoot. Not for Indirect or a Sniper Scope.
- **Intel:** swap it for 1 VP at once.
- **Jump Pack:** no harm and no Pin from falling. Moves up and down without a wall, over solid walls and over gaps one cube wide.
- **Medi-Pack (+):** One-Use. A Special action takes all Damage off one living model in the cube. Not with enemies there.
- **Mono-wheel Scout Bike:** the rider is a Vehicle with Speed 1-5.
- **Smoke Grenade (+):** One-Use, R3. The cube blocks line of sight through, into and out of it, but the cube itself can be seen. Shots through a cube next to smoke have -1 dice. At the end of each Round roll a dice: on 5-8 the smoke goes.
- **Stun Grenade (+):** One-Use, R3. Every model in the cube is marked as activated.
- **Thermal Mines (+):** One-Use, RF, AP3.
# Sentry Gun (+) | 38
Only an Engineer can set it up or pack it, with a Special action. It cannot move while it stands. It has Shoot 4+, Survive 5+, Armour 0, Size 1, Construct, Vulnerable and a Heavy Rifle: R8, Weight of Fire (1). It takes one Shoot action each Round and no Command Dice. If destroyed it turns into an item that cannot be used again in this game.
''',
'Building Strike Teams': '''
# Choosing models | 46
Agree on points, normally 100 to 300, and choose one faction.
- **Leader:** exactly one. The Leader sets your Recon value and your special Command Dice ability.
- **Troops:** as many as you like.
- **Specialists:** one for each Troop.
- **Vehicles:** one for every three Troops.
- **Character:** up to one mercenary that will work for your faction.
# Weapons | 46-47
Each model may buy one ranged and one melee upgrade from the groups in its profile, such as Light (Melee). (All) allows every group of that kind. The new weapon replaces the old one of the same kind, unless it is marked with an asterisk.
A model with a Fight stat and no melee weapon has a knife (RF). Hardpoint weapons never replace the standard weapons, and each fills one hardpoint.
Some weapons and items add to the VPs of the model.
# Items | 47
Each model carries one item. The points of the Strike Team limit how many you can buy:
|Rarity|100|150|200|250|300
|Common|2|3|4|5|6
|Rare|1|1|2|2|3
|Unique|1|1|1|1|1
# Characters in missions | 47
A Character counts as a Specialist for mission scoring, or as the Leader when it leads the Strike Team.
''',
'Campaigns': '''
# What you need | 98-100
A campaign links games. Each player has an **Army** worth **500 points**, **Stores** with items and a **roster sheet**. For each game you pick a Strike Team from your Army and Stores.
Build the Army like a Strike Team, but with any number of Leaders. Only one takes part in a game. To start you may buy one of each Rare item, up to 6 Common items and one of each Unique item. You can never own two of the same Unique item.
Resource Points (RP) buy models and gear. Write down total RP and unspent RP.
One player is the organiser. A first campaign works well with 4 to 8 games each. A win gives **3 Campaign Points**, a loss **1**. The most points win.
A d4 is a d8 halved and rounded up. A d88 is two d8, the first for tens and the second for units.
# Before a game | 101
Add up the ranks of each Strike Team. This is its Veteran Level. The lower side gets Underdog Dice. Each adds one dice to a Shoot, Fight or Survive test, with no more than one for each test.
|Difference|0-2|3-4|5-6|7-8|9-10|11-12|13-14|15-16|17-18|19+
|Underdog Dice|0|1|2|3|4|5|6|7|8|9
# Mercenaries | 101-102
You may hire one Character for a game. It costs points as normal and a fee in RP. It never joins the roster, and both sides may hire the same one.
|Points|1-10|11-16|16-20|21-25|26-30|31-40|41-50|51-60
|Fee in RP|2|3|4|5|6|8|10|12
! The book lists 16 points in two rows. Use 3 RP, the first row that fits. This is a guess.
# Forfeit | 102
At the start of your Turn, if at least 25% of your models are casualties, you may give up. You still earn RP for a loss, but none for objectives.
# After a game | 102
- Return items to the Stores. Used One-Use items are gone, One-Use weapons are reloaded.
- An emplaced Sentry Gun comes back only if the nearest model is yours and carries no item.
- Resolve casualties, then experience.
- Calculate RP.
- Explore.
- Recruit and resupply, then update the roster.
# Casualties | 102-103
Injured models recover. Roll for each model that was Dead:
|Roll|Result
|1|Dead for good.
|2|Roll again. 1-4: loses a random learned ability and 1 rank, or 3 XP if it has none. 5-8: Shoot gets worse by 1, a Permanent Injury.
|3|Roll again. 1-4: Survive gets worse by 1. 5-8: Fight gets worse by 1. Both are Permanent Injuries.
|4-7|Misses the next game.
|8|No lasting harm.
Each unhurt Medic in your Strike Team allows one re-roll, and so does each Medi-Pack you discard. The same Permanent Injury counts only once. Each one takes 1 off the rank.
# Experience | 103
Each of these gives a model 1 XP, once per game: taking part, scoring a kill, scoring VPs in another way, a commendation for one model you choose, and playing against a higher Veteran Level.
|Rank|1|2|3|4|5|6|7|8|9|10
|XP|2|5|9|14|20|27|35|44|54|65
A model gains only one rank at a time. For each new rank choose one:
- **Stat upgrade:** Shoot, Fight or Survive better by 1. Once for each stat and never better than 2+.
- **New ability** from a table of the model.
- **Veteran Dice:** once per game, +1 dice on a Shoot, Fight or Survive test.
# Ability tables | 104
|Ranged|Melee|Command|Specialist
|Loader|Toxic (RF weapons)|Tough|Medic
|Deadeye|Knockback|Tactician (+1)|Scavenger
|Weight of Fire (+1)|Frenzy (+1)|Strategist|Engineer
|Covering Fire|Solid|Logistics|Scout
Each ability can be learned once. A model learns only one of Engineer, Medic and Scavenger. Engineer and Medic also give Beast.
# Resource Points | 105
|Game size|Win|Loss|Bonus for any objective that is not a kill
|100|4|3|+3
|150|6|5|+3
|200|8|7|+3
# Exploring | 105
Roll a d88, even after a loss. The first dice is RP you gain. Then look up the whole number in the table. A surviving Scavenger may re-roll the first dice and a surviving Scout the second. Models with a new Permanent Injury do not help.
# Exploration table | 106-107
|d88|Find|Effect
|11|Vault|3 Ammo, 3 AP Ammo, 1 Frag Grenade, 1 Holo-Sight and 1d8 RP.
|12-13|Functioning Fabber Unit|1 Ammo, 1 Frag Grenade, 1 Smoke Grenade. With an Engineer also 1 AP Ammo.
|14-15|Data Cache|Roll 2d8, discard one, gain the other in RP.
|16-18|Wrecked APC|2 AP Ammo.
|21-23|Grim Cargo|1 Ammo and 1 Medi-Pack.
|24-26|Survival of the Fittest|1d4+1 RP.
|27-32|Chemist|1 Medi-Pack, or 2 with a Medic.
|33-36|Landing Pad (Strategic Asset)|1 extra RP after every game.
|37-42|Abandoned Store|1d4 RP.
|43-46|Field Hospital (Strategic Asset)|After each battle one Dead model counts as an 8 on the Casualty Table.
|47-52|Corpse|Roll a d8. 1-2: 2 RP. 3-4: Ammo. 5-6: AP Ammo. 7: Frag Grenade. 8: Holo-Sight.
|53-56|Fortified Outpost (Strategic Asset)|After each game, 2 Ammo buys 1 XP for a model with shooting skills.
|57-62|Civilian Survivor|Plague: roll a d8, 1-5 adds a Stage 3Z, 6-8 a Stage 3A. Veer-myn: one model gains 3 XP. Others: one model has Scout in the next game. Rebs may also buy a Rebel Trooper for 2 RP.
|63-66|Satellite Uplink Array (Strategic Asset)|One extra model has Scout in every game.
|67-72|Brush with Death|A random model gains 1 XP.
|73-75|Retreat!|One model rolls on the Casualty Table. Discard a Smoke Grenade to ignore this.
|76-78|Ambush!|One model rolls on the Casualty Table. Discard 2 Ammo to ignore this.
|81-83|Underground Access|2 extra models have Scout in the next game.
|84-85|Traffic Drone|You score 6 successes in your next Recon test.
|86-87|Dead End!|One model rolls on the Casualty Table. Discard a Frag Grenade to ignore this.
|88|It's a Trap!|One model rolls on the Casualty Table. Discard a Medi-Pack to ignore this.
# Strategic Assets | 108
An Army holds one at a time. If its owner loses a game, the winner may take the asset instead of rolling on the table. The organiser may allow only one of each in the campaign. Then re-roll if you find one that is taken.
# Recruit and resupply | 108
- Common items: any number. Rare: one in each phase. Unique: own one of each at most.
- Scrap an item for half its RP cost, rounded down.
- Recruit one model for its points in RP. Free recruits do not count. New models start at rank 0.
- Models added during a game, such as by Infection, join only if you pay for them. They do not count as your one recruit.
- With no Leader left you must buy one. If you cannot pay, you get the cheapest one for free.
''',
'Errata 1.2 that fits version 2': '''
# Which entries are used
FAQ and Errata 1.2 (March 2023) was written for the third edition. The entries below cover rules that are the same in version 2, so they are used here and in Play AI. The rest needs third edition rules.
- **Breaking away:** a Pinned enemy cannot attack a model that leaves its cube.
- **Stand Up:** a Pinned enemy in the cube cannot attack the model that stands up.
- **Pinned:** a Pinned model is not moved by choice or by a Leader special, only by forced movement.
- **Climbing:** a climbing move may pass through cubes without a floor, but must end on a floor or the model falls.
- **Falling:** the fall ends the movement. The height counts from the last floor the model stood on.
- **Grenades:** you need line of sight to the target cube, or both cubes open to the sky.
- **Invigorate:** targets one friend in range or in the same cube.
- **Knockback:** works whenever the attack wins, even if no Damage gets through.
- **Psychic:** smoke does not affect it.
- **Smoke:** the -1 dice also applies when the shooter or the target is in a cube next to the smoke.
- **Tactician:** counts only while the model is in play.
- **Rampage:** the opponent who controls the model may not spend Command Dice on it.
- **Command Dice:** a Shoot result works with weapons that need a long action.
- **Diagonal moves:** always cost one cube. Nothing on the straight route is touched.
- **Forced movement:** the owner places the model inside the new cube.
- **Order:** remove dead models first, then explosions, then traps, then Fights.
''',
}

NEXUS = {
'Zombies: Artificial Stupidity': '''
# How zombies act | 22
Use these rules for Stage 3Z zombies that belong to nobody. They take no Turns and are never marked as activated. They react after each activation of a Strike Team model. Use the **first** line that fits:
- The model used Shoot or Fight: every zombie within 4 cubes moves 1 cube towards it. Add 1 dice to the Noise Test.
- The model entered a new cube: every zombie that can now see it moves 1 cube towards it.
- The model took another action: add 1 dice to the Noise Test.
- The model did nothing: no effect.
A +1 Model result cancels the zombie reaction.
# How they move | 22-23
Zombies take the shortest way, also up and down. If two ways are equal they choose the clear one, not a dead end. A zombie that enters a cube with a Strike Team model Fights at once, against a random one if there are several. A zombie already in such a cube stays there.
A cube holds up to 4 of these zombies on top of its normal capacity. If the active model dies, the zombies that have not reacted yet do nothing.
# Noise Test | 23
At the end of each Round, before VPs are counted, the player with the Initiative rolls **3 dice 4+**, plus the dice added during the Round. 8s explode.
- All zombies activate.
- If the successes are more than the zombies in play, one new zombie appears for each success above that number.
# Activating zombies | 23-24
Starting with the Initiative, players take turns to activate one zombie each. Alone, it moves one cube towards the nearest Strike Team model. With a model in its cube it Fights. A Pinned zombie stands up. The player who activates it settles ties.
# New zombies | 24
Roll a d8 for the edge, seen from the player with the Initiative: 1-2 left, 3-4 far, 5-6 right, 7-8 near. Roll again for the cube along that edge, on level 1. Roll again if the zombie cannot join the battle from there. If it lands with a Strike Team model it Fights at once.
# Zombies in missions | 24
They count as enemies when you hold objectives. Killing them gives no VPs unless the mission says so.
In a normal game, place the items first. Then each player takes 4 zombies and they place one each in turn, outside the deployment zones. Place 8 more with dice, like items. Those that land in a deployment zone are discarded.
''',
'New Equipment and Units': '''
# Heavy Burst Laser | 10
For the Strider weapon lists of Enforcers, Rebs and Plague. 8 points, 1 VP, R10, Suppression, Weight of Fire (2), Walker (Automatic). Fills 2 hardpoints.
# GR95 model Strider | 10
For Enforcer Striders.
|Weapon|Points|VP|Range|Abilities|Group
|Strider Aggressor Shield|10|1|-|Walker Shield|Walker (Shield)
|Strider Grav-ram Spear|15|1|RF|AP2|Walker (Explosive)
|The same spear, launched|-|-|R4|AP2, Frag (3)|-
**Walker Shield:** +1 Armour.
# Murderbirds | 11
Plague Specialist, 19 points, 2 VPs. Speed 2-3, Shoot -, Fight 4+, Survive 5+, Armour 0, Size 2. Tough, Beast, Flight, Scout.
**Flight:** changes level without a wall or ramp and crosses gaps of any size on its level. It must end where the model can stand.
# Stage 2B Burster | 11
Plague Specialist, 11 points, 1 VP. Speed 1-2, Shoot -, Fight 5+, Survive 4+, Armour 1, Size 2. BOOM! (4). Campaign abilities: Melee.
''',
'Elite Army Lists': '''
# Using an elite list | 12-13
Choose models only from that list. The Character is your Leader, must be taken and counts as both Leader and Character. The normal limits for Specialists and Vehicles apply. A model may have another type here than in its normal list. The Strike Team still belongs to its faction.
In a campaign the Character joins the roster and never dies or takes a Permanent Injury. If the Casualty Table says so, you lose the RP for the win or loss instead. An elite list cannot hire Characters, and one other mercenary at most.
# Recon Unit N32-19 (Enforcers) | 16-17
30 points, 3 VPs. Speed 1-2, Shoot 4+, Fight 6+, Survive 3+, Armour 0, Size 1, Recon 3+. Tactician (1), Recon Drone. Tag Rifle: R6, Tag. Holo-Sight. Other Enforcer teams may hire N32-19 as a mercenary.
**Rope-a-dope:** spend a Splat when an enemy moves into a cube with one of your models that has not acted. Move that model one cube without a test. It stays unactivated.
**Recon Drone:** deploy a free Recon Drone with your team. It never joins the roster.
**Non-Lethal:** the weapon does no Damage, but its other effects work.
|Model|Points|Type|Speed|Shoot|Fight|Survive|Armour|Size|VPs|Weapons and abilities
|Recon Drone|-|T|2-3|5+|6+|4+|0|1|0|Electro Shock: RF, Knockback. Rangefinder: R10, Tag, Non-Lethal. Scout, Beast, Construct
|Pathfinder|15|T|1-2|4+|6+|4+|0|1|2|Tag Rifle: R6, Tag. Scout
|Pathfinder Specialist|15|S|1-2|4+|6+|4+|0|1|2|Tag Rifle: R6, Tag. Scout
|Assault Enforcer|14|S|1-2|5+|5+|4+|1|1|1|Pistol: R3. Wristblade: RF, AP1. Jump Pack
|Enforcer Engineer|14|S|1-2|5+|6+|4+|1|1|2|Laser Rifle: R6, Rapid Fire. Engineer, Jump Pack
|D.O.G. Drone|12|S|2-4|6+|-|6+|0|1|1|Burst Laser: R8, Weight of Fire (1), Suppression. Construct, Beast
|Enforcer Jetbike|24|V|1-5|4+|6+|4+|2|1|2|DB Laser Rifle: R6, Weight of Fire (1), Rapid Fire. Vehicle
# Items for N32-19 | 17
|Item|Points|Rarity
|Ammo|2|Common
|AP Ammo|4|Rare
|Defender Shield|5|Rare
|Frag Grenade|6|Common
|Medi-Pack|5|Common
|Sentry Gun|8|Rare
|Smoke Grenade|3|Common
|Thermal Mines|4|Rare
|Mono-wheel Scout Bike|12|Unique
Weapon groups: Pathfinder Small Arms, Recon. Pathfinder Specialist also Light (Sniper). Assault Enforcer Small Arms, Light (Melee). Engineer Small Arms. Jetbike Heavy (Automatic), Light (Explosive).
# Dr Simmonds (Plague) | 20-21
18 points, 2 VPs. Speed 2-3, Shoot 6+, Fight 5+, Survive 3+, Armour 0, Size 1, Recon 4+. Tough, Tactician (1), Medic. Rifle: R6, Rapid Fire. Other Plague teams may hire Dr Simmonds as a mercenary.
**Under the Knife:** spend a Splat on the active model, not a Vehicle. Until the end of the Round it gains one of these:
- **Claws:** an RF, AP2 weapon.
- **Adrenal Burst:** +1 to the first Speed number.
- **Grav-Pods:** Jump Pack and Glide.
|Model|Points|Type|Speed|Shoot|Fight|Survive|Armour|Size|VPs|Weapons and abilities
|Stage 3A|10|T|2-3|6+|5+|5+|0|1|1|Rifle: R6, Rapid Fire
|Stage 3Z Zombie|6|T|1-2|-|5+|6+|0|1|0|Horde, Vulnerable
|Stage 2A|16|S|1-2|-|4+|4+|1|2|2|Rampage
|Stage 3A Specialist|10|S|2-3|5+|6+|5+|0|1|1|Rifle: R6, Rapid Fire
|Plague Enforcer|20|S|1-2|5+|5+|5+|1|1|2|Experimental Weapon: R5, Experimental. Jump Pack
|Plague Teraton|24|S|1-2|-|4+|5+|1|3|3|Claws: RF, Knockback. Teleport, Tough
|Plague Strider|30|V|1-2|6+|4+|4+|3|4|3|Vehicle
# Items for Dr Simmonds | 21
|Item|Points|Rarity
|Ammo|2|Common
|AP Ammo|4|Rare
|Frag Grenade|6|Common
|Holo-Sight|8|Rare
|Medi-Pack|5|Common
|Smoke Grenade|3|Common
|Energy Shield (3)|12|Unique
Weapon groups: Stage 3A Small Arms. Stage 3A Specialist Small Arms, Light (All). Plague Enforcer Heavy (Automatic, Assault, Explosive). Plague Strider 2 hardpoints, Walker (All).
''',
'Running a Nexus Psi Campaign': '''
# The basics | 29-30
Use the campaign rules of version 2, or just play the missions with a new Strike Team each time. Agree at the start which exploration table everybody uses. Campaign Points go on the roster. The most points win.
Each mission lists forces, deployment, victory conditions and consequences for later missions. The optional **challenge** makes a mission one-sided on purpose.
On the maps blue and red are deployment zones, yellow cubes are explained in the mission and Z marks a zombie.
# Nexus Psi exploration table | 47-48
|d88|Find|Effect
|11|Shopping Centre|4d8 RP.
|12-13|Downed Freight Drone|Roll a dice. 1-2: 3 Ammo and 1 Frag Grenade. 3-4: 1 AP Ammo and 1 Holo-Sight. 5-6: 1 Energy Shield (3). 7-8: 2 Medi-Packs and 1 Smoke Grenade.
|14-15|Last Stand|2 Ammo and 1 Frag Grenade.
|16-18|Ambush|8 RP, but one model of your choice rolls on the Casualty Table. Discard a Medi-Pack to ignore the injury.
|21-23|Fifteen Minutes|1d8 RP.
|24-26|Corporation Bunker|1 Ammo and 1 Smoke Grenade.
|27-32|Friday Night Lights|1d8 RP for a signed DreadBall.
|33-36|Water Purifier (Strategic Asset)|Re-roll one Casualty Table result each game.
|37-42|Abandoned Mine Rig|You may send a model. Roll a dice: on 7-8 it rolls on the Casualty Table, otherwise gain that many RP.
|43-46|Distribution Centre (Strategic Asset)|2 extra RP after each game.
|47-52|Abandoned Hab-block|1d4 RP.
|53-56|Radio Station (Strategic Asset)|Re-roll one Recon dice each game.
|57-62|Survival Shelter|1d4+1 RP.
|63-66|Motor Pool (Strategic Asset)|Your first Vehicle needs only two Troops.
|67-72|Horde of 3Z|Turn back, or spend 1 Ammo and let one model roll on the Casualty Table to roll again on this table.
|73-75|Murderbird Nest|A random model rolls on the Casualty Table. Discard a Smoke Grenade to ignore this.
|76-78|Mazon Lab|1 Medi-Pack.
|81-83|Start-up Incubator|One model rolls on the Casualty Table. Discard a Frag Grenade to ignore this.
|84-85|Accutek Prototype|1d4 RP.
|86-87|Sub-licensing Strategies|1d8 RP.
|88|Rogue Aberration|One model rolls on the Casualty Table. If it survives it gains 5 XP.
''',
'Campaign: Survival of the Fittest': '''
# How it works | 32-33
Four missions for **one player** against zombies, played in order. Use the Artificial Stupidity rules. Win the last mission and you win the campaign.
- Build an Army of **300 points** without Vehicles. No mercenaries, except the Leader of an elite list.
- Put a zombie on the lowest cube it can reach in each stack marked Z.
- Do not make a Recon test.
- Models lost in a battle are gone for good.
- No RP, no recruits and no Strategic Assets. You may still roll on the exploration table for its other effects.
- If you lose a mission, go on to the next with the penalty shown.
# Mission 1: First Contact | 34
[s1]
Your outpost is cut off and must warn the others. Take up to 100 points and deploy in the blue zone.
**Hold Position:** nobody may leave the blue zone until the team has destroyed at least 4 zombies. After that, models may leave the board over the yellow edge.
**Victory:** the game ends when none of your models are left on the board. You win if at least one got away.
**Challenge:** destroy 8 zombies before you leave the zone.
**Win:** each survivor gains 1 XP. **Loss:** in the next mission you need 2 Troops for each Specialist.
# Mission 2: Beacon of Hope | 35
[s2]
Find a working terminal in the radio tower and send a message. Take up to 150 points and deploy in the blue zone.
Shuffle three 1 VP counters and one 3 VP counter and put one face down on the top level of each yellow cube.
**Call for Backup:** control the cube with the 3 VP counter at the end of a Round. Then take your team off the board through your own zone. You may leave earlier and give up. Those models survive but gain no experience, and the mission is lost.
**Victory:** you win if the message was sent.
**Challenge:** control the 3 VP cube at the end of 2 Rounds.
**Win:** each survivor gains 1 XP. **Loss:** the rule Are They Coming?! applies in Mission 4.
# Mission 3: Slip the Noose | 36
[s3]
Break through the ring. Your team is every model left in the Army with all it can carry. Items left behind are lost. If you have several Leaders, one leads. Deploy in the blue zone.
**Victory:** models may leave through the yellow cubes. You win if any get away. If the team is wiped out, the campaign ends in a loss.
**Challenge:** add 8 more zombies with the normal set-up rules.
**Win:** each survivor gains 1 XP.
# Mission 4: Salvation | 37
[s4]
The yellow cubes are a tower, the tallest thing on the board and 2 to 3 cubes high. Its top cubes are the landing pad. The team is chosen as in Mission 3 and deploys in the blue zone.
**Victory:** at the end of a Round with no zombies on the landing pad you may call the transport. On a 3+ it comes and saves the models on the pad. All others are lost.
**Are They Coming?!** If you lost Mission 2, the transport needs a 5+.
**Challenge:** 4 more zombies appear at the end of every Round.
Your level of victory is the points value of the models you saved.
''',
'Campaign: The Purge of Outpost H36': '''
# How it works | 38
Five missions for two players: Enforcers hunt Dr Urovic, the Plague wants to leave the planet. Other factions work too with some imagination. Build Armies with the campaign rules, elite lists included. The book suggests the Nexus Psi exploration table, and the zombie rules for more tension.
Enforcers use the blue zone and the Plague the red one. The winner of each mission earns **2 Campaign Points** and the loser **1**.
# Mission 1: Frontal Assault | 40
[p1]
Enforcers 200 points, Plague 175. The board is the main entrance of the Mazon facility, with barricades and cover.
- Enforcers earn the VP value of each of their models that leaves through a yellow cube. They need **12 VPs**.
- The Plague earns 3 VPs at the end of each Round, before you look for a winner. It needs **15 VPs**.
**Challenge:** the Plague has 200 points.
**If the Plague wins:** 2 extra successes in the Recon test of Mission 2. **If the Enforcers win:** up to two models move like Scouts at the start of Mission 2.
# Mission 2: Decisive Action | 41
[p2]
Both sides 175 points. The Plague gets a free Stage 1A, Dr Urovic, as its Leader.
**Victory:** first to **16 VPs** from kills. Dr Urovic is worth double, and the Enforcers must kill him to win.
**Challenge:** the Plague adds one Stage 2A and three Stage 3A without upgrades.
**If the Plague wins:** 25 more points in Mission 5. **If the Enforcers win:** 25 more points in Mission 4.
# Mission 3: A New Threat | 42
[p3]
Both sides 200 points. Put objectives in the yellow cubes with the values shown.
**Victory:** first to **20 VPs**. Enforcers score by holding objectives, and Intel is worth 3 VPs to them. The Plague scores by kills.
**Challenge:** shuffle the objectives and place them face down.
**If the Plague wins:** 1 more Command Dice each Round in Mission 4. **If the Enforcers win:** they need only 12 VPs in Mission 4.
# Mission 4: Message Received | 43
[p4]
Enforcers 200 points, Plague 225. Build a large broadcasting tower in the blue zone and put an objective in each marked cube. Their value does not matter.
**Victory:** Enforcers earn 3 VPs at the end of each Round and need **15 VPs**. The Plague destroys the tower and wins once it has controlled all four objectives, each at the end of at least one Round. Take an objective off the board when it has been held. They need not be held together.
**Challenge:** three objectives are enough.
**Next:** the winner has 25 more points in Mission 5.
! The book says "at the end of one of his turns". Rounds are used here because objectives are scored at the end of a Round. This is a guess.
# Mission 5: Launch Code Accepted | 44
[p5]
Both sides 250 points. The blue zone is a large landing pad, if possible at least one level up.
**Victory:** first to **20 VPs**. Both sides score by kills. At the end of each Round the Plague also earns 1 VP for each landing pad cube it controls, which means the top cube of each stack in the blue zone.
**Challenge:** both sides use all that is left of their Armies.
**The end:** the Plague wins the campaign if it wins Mission 5. It is a Major Victory with the most Campaign Points and a Minor Victory without. For the Enforcers the book says the same of Mission 2.
! The Enforcers' line in the book names Mission 2. It may be a misprint for Mission 5.
''',
}


def chapters(src, ed):
    out = []
    for t, body in src.items():
        ch = {'n': '', 't': t, 'e': ed, 's': []}
        for part in re.split(r'^# ', body, flags=re.M)[1:]:
            head, _, txt = part.partition('\n')
            name, _, pg = head.partition(' | ')
            ch['s'].append({'m': '', 't': name.strip(), 'p': 'P' + pg.strip() if pg else '', 'l': 1, 'h': md(txt)})
        out.append(ch)
    return out


def add(rules):
    old = rules['c']
    mi = next(c for c in old if c['t'] == 'Missions')
    mi['e'] = V2
    mi['s'].insert(2, {'m': '', 't': 'Patrol', 'p': 'P12', 'l': 1, 'h': md('''
[patrol]
The standard mission. Red and blue are the deployment zones, the numbers are objectives and their VPs. The first side with **12 VPs** at the end of a Round wins.
- Kill a model: its VP value.
- Hold an objective with the only models in the cube at the end of a Round: 1 or 2 VPs.
- Collect Intel: 1 VP for each.
''')})
    rest = [c for c in old if c is not mi]
    for c in rest:
        c['e'] = V3
    b = chapters(BOOK, V2)
    k = next(i for i, c in enumerate(b) if c['t'] == 'Building Strike Teams')
    rules['c'] = b[:k] + [mi] + b[k:] + chapters(NEXUS, NP) + rest
    return rules
