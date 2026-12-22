import kowh_data as K


def s(t, p, l, h, img=None):
    d = {"m": "", "t": t, "p": "P" + str(p) if p else "", "l": l, "h": h}
    if img:
        d["img"] = img
    return d


def tbl(head, rows):
    return "<table><tr>" + "".join("<th>" + x + "</th>" for x in head) + "</tr>" + "".join("<tr>" + "".join("<td>" + str(c) + "</td>" for c in r) + "</tr>" for r in rows) + "</table>"


def ul(items):
    return "<ul>" + "".join("<li>" + x + "</li>" for x in items) + "</ul>"


def p(*t):
    return "".join("<p>" + x + "</p>" for x in t)


UNITS = [
    s("About these rules", "", 1, p("This is <b>Kings of War: Historical</b>, rewritten in short form with every number and table kept. Page numbers point to the book.")),
    s("Unit types", 6, 1, p("Every unit is one or more models of a single type. The size of the unit sets how many models it has and how they are ranked up. In brackets: models wide x ranks deep.") + tbl(["Type", "Troop", "Reg.", "Horde", "Legion"], [
        ["Infantry", "10 (5x2)", "20 (5x4)", "40 (10x4)", "60 (10x6)"],
        ["Cavalry", "5 (5x1)", "10 (5x2)", "20 (10x2)", "-"],
        ["Large Inf, Large Cav", "-", "3 (3x1)", "6 (3x2)", "12 (6x2)"]]) + ul([
        "<b>War Engine</b>: a single machine. Crew models are decoration and are ignored for ranges, movement and everything else.",
        "<b>Monster</b>: a single large creature. Mostly found among the Mythical units.",
        "<b>Hero</b>: a single model. The tag in brackets, such as Hero (Inf) or Hero (Cav), says which type it counts as for height and other rules. Buying a mount changes the type as its entry says."])),
    s("Base sizes", 7, 2, tbl(["Type", "Base per model"], [
        ["Infantry", "20mm square"], ["Large Infantry", "40mm square"], ["Cavalry", "25x50mm"], ["Large Cavalry", "50mm square (chariots 50x100mm)"], ["Monster, War Engine", "50mm square"], ["Hero", "the base of its type"]]) + p("Exceptions are noted in a unit's entry. If a big hero, monster or war engine does not fit, use the smallest base it does fit on.")),
    s("Alternative basing and scales", 33, 2, ul([
        "If your models are based for another game, use movement trays close to these sizes or agree a shared base standard with your opponent.",
        "Troop, Regiment, Horde and Legion are only game terms. Call your units whatever suits their history.",
        "The game is made for 28mm models. For other scales, change bases and table size, or measure in cm instead of inches. Example: 10mm models or smaller on a 3'x2' table, measured in cm."])),
    s("Front, flanks and rear", 7, 1, p("A unit has four facings: front, left flank, right flank and rear. Each has an arc, marked by lines drawn at 45 degrees from the corners of the unit.", "The <b>leader point</b> is the exact centre of the unit's front edge. Ranges and line of sight are taken from it.")),
    s("Arc of sight", 8, 1, p("A unit only sees things that are at least partly in its front arc. It is blind to its flanks and rear.")),
    s("Unit height", 8, 2, tbl(["Unit type", "Height"], [[a, b] for a, b in K.HEIGHTS]) + p("A hero has the height of its type: Hero (Inf) is 1, Hero (Cav) is 2. A unit's entry may give another height.")),
    s("Line of sight (LOS)", 8, 1, p("Draw a straight line from the leader point to any point of the target's base. It does not have to be the shortest line.") + ul([
        "If the line crosses no other unit or terrain, LOS is clear.",
        "If your unit or the target is taller than everything in the way, LOS is clear.",
        "If something in the way is as tall as or taller than both units, LOS is blocked.",
        "Not sure? Roll a die: on 4+ the unit can see, on 3 or less it cannot."])),
    s("Measuring and keeping your distance", 8, 1, p("You may measure anything at any time. The distance between two units is between the nearest points of their bases.", "Keep your units at least <b>1\"</b> from enemy units except when charging or regrouping, and never in base contact with friendly units.")),
    s("Unit stats", 9, 1, ul([
        "<b>Speed (Sp)</b>: how far the unit moves at the Advance, in inches.",
        "<b>Melee (Me)</b>: the score needed to hit in melee.",
        "<b>Ranged (Ra)</b>: the score needed to hit with ranged attacks. A \"-\" means none.",
        "<b>Defence (De)</b>: the score the enemy needs to damage the unit.",
        "<b>Attacks (Att)</b>: the number of dice rolled when attacking, both in melee and at range.",
        "<b>Nerve (Ne)</b>: two numbers, the Wavering limit and the Routing limit.",
        "<b>Points (Pts)</b>, and any <b>Special</b> rules and options."])),
]

TURN = [
    s("The turn", 10, 1, p("Roll a die. The winner chooses who goes first. That player takes a whole turn, then the other player does, and so on until the agreed time or turn limit.") + "<ol><li><b>Move phase</b></li><li><b>Shoot phase</b></li><li><b>Melee phase</b></li></ol>"),
    s("Dice", 10, 2, ul(["<b>D6</b>: a normal six-sided die.", "<b>D3</b>: a D6 halved, rounding up.", "<b>D6+1</b>: roll a D6 and add 1.", "<b>2D6</b>: roll two dice and add them."])),
    s("Re-rolls", 10, 2, p("The second result always stands, even if it is worse. You can never re-roll a re-roll.")),
]

MOVE = [
    s("Orders", 12, 1, p("In the Move phase give each of your units one order:") + tbl(["Order", "What the unit does"], [
        ["Halt", "Does not move."],
        ["Change Facing", "Pivots around its centre to face any direction."],
        ["Advance", "Moves straight forward up to its Speed. At any point it may make one pivot around its centre of up to 90 degrees."],
        ["Back", "Moves straight back up to half its Speed."],
        ["Sidestep", "Moves straight left or right up to half its Speed."],
        ["At the Double", "Moves straight forward up to double its Speed."],
        ["Charge", "Moves into contact with an enemy. See below."]])),
    s("Moving through units", 13, 1, ul([
        "<b>Friends</b>: you may move through them, except when charging. You cannot end on top of a unit or in base contact with a friend.",
        "<b>Enemies</b>: they block movement. Stay at least 1\" away unless charging or pivoting.",
        "<b>Pivoting</b>: a pivot can pass through friends, enemies, any terrain and the table edge. The unit must still end on the table, clear of blocking terrain, not touching friends and 1\" from enemies."])),
    s("Charge", 13, 1, p("A charge is the only way to move into contact with the enemy. Your unit can charge one enemy unit if:") + ul([
        "the target is at least partly in your unit's front arc;",
        "your unit can see it;",
        "the distance from your leader point to the closest point of the target's base is no more than <b>double your Speed</b>;",
        "there is room to physically reach the target."])),
    s("Moving chargers", 13, 2, p("Chargers move forward without measuring the distance covered and may pivot once, up to 90 degrees, at any point. They must take the shortest route, going around blocking terrain and all other units, but straight through difficult terrain and obstacles. Those do not slow a charge but make it hindered.", "On contact, line the unit up flush with the facing charged, then shuffle it sideways until its leader point is opposite the centre of the target, or as near as possible.")),
    s("Flank and rear charges", 14, 1, p("Which facing you charge depends on where your leader point is when the order is given: in the target's front arc you must charge the front, in a flank arc that flank, in the rear arc the rear.")),
    s("Proximity to enemies", 14, 2, p("If the charge also brings your unit into contact with an enemy it did not charge, nudge that enemy away so they no longer touch.")),
    s("Corner-to-corner charges", 14, 2, p("A charge that could only touch the target corner to corner is not allowed.")),
    s("Multiple charges", 14, 1, p("Several units may charge the same target if they all fit. Units charging the same facing share the space as equally as possible. If they do not all fit, some must be given a different order.", "Units charging the same facing cannot cross each other's path or swap places.")),
    s("Counter-charge", 15, 1, p("A unit charged in the previous turn may counter-charge one of the enemies that charged it. It needs neither LOS nor the enemy in its front arc.", "It pivots to face the target and moves forward into contact with the target's front, then aligns as normal. It cannot move through other units, though it can pivot through them if it ends clear. It may slide sideways to fit. If it cannot fit, it cannot counter-charge that unit. Otherwise all the charge rules apply.")),
]

TERRAIN = [
    s("Terrain", 16, 1, p("Agree before the game what each piece of terrain counts as, and its height.")),
    s("Terrain types", 17, 1, ul([
        "<b>Blocking terrain</b> (buildings, high walls, normally the table edge): units must go around it, but may pivot through it.",
        "<b>Difficult terrain</b> (woods, crop fields, rocky ground): the whole base counts. A unit moving At the Double treats it as blocking terrain.",
        "<b>Obstacles</b> (low walls, fences, hedges, no more than 1\" high): units cross them normally and may even end on them, but cannot cross them At the Double. Anything higher is blocking terrain.",
        "<b>Decorative terrain</b> (a lone tree or bush): ignored."])),
    s("Terrain and line of sight", 17, 1, ul([
        "As a guide, terrain has one level of height per inch of real height.",
        "Terrain blocks LOS to units behind it like a unit of the same height.",
        "Obstacles are height 1 for cover but never block LOS. Flat terrain such as rivers and ponds never blocks LOS.",
        "Difficult terrain does not block LOS to a unit that is partly inside it, only to units behind it."])),
    s("Hills", 17, 2, p("A unit with most of its base on a hill adds the hill's height to its own. A height 1 war engine on a height 2 hill is height 3.", "When charging, treat hills as difficult terrain unless your unit starts its move on that hill (page 23). This rule is not in the fantasy version of the game, so agree on it first if you play against a fantasy army.")),
]

SHOOT = [
    s("Shooting", 18, 1, p("Choose your units one at a time, pick a target for each and shoot. Any unit not given an order in the Move phase counts as having Halted.") + ul([
        "A unit with several ranged attacks, spells included, uses only one per turn.",
        "A unit that moved At the Double cannot shoot.",
        "Units in base contact with enemies cannot shoot or be shot at."])),
    s("Ranges", 18, 1, tbl(["Weapon", "Range"], [
        ["Bow, crossbow, arquebus", "24\""], ["Short bow, repeating crossbow, hand cannon", "18\""], ["Atlatl (thrown weapon)", "18\""], ["Pistol, thrown weapon (javelin, throwing axe)", "12\""], ["War Engine, unless noted", "48\""]])),
    s("Picking a target", 18, 2, p("The target must be at least partly in the unit's arc of sight, in LOS, and within range measured from the leader point.")),
    s("Rolling to hit", 19, 1, p("Roll dice equal to the unit's Attacks. Each die that scores the unit's Ranged value or more, after modifiers, hits.") + tbl(["Modifier", "When"], [
        ["-1 Moving", "The unit had any order other than Halt. Not for pistols, javelins and thrown weapons."],
        ["-1 Cover", "The target is in cover."]]) + p("A natural 1 always misses. If the modifiers mean you would need more than 6, you still hit on 6 but roll only half the Attacks, rounding down.")),
    s("Rolling to damage", 20, 1, p("Roll again for every hit. Each die that scores the target's Defence or more causes one point of damage. A 1 always fails. If modifiers push the score needed above 6, the target cannot be damaged.", "Put a damage marker by the unit for each point. Damage stays on the unit.")),
    s("Testing nerve after shooting", 20, 2, p("At the end of the Shoot phase, test the Nerve of every unit you damaged in it.")),
    s("Cover", 20, 1, p("Draw LOS from the shooter's leader point to the side of the target the shooter is facing. The target is in cover if:") + ul([
        "at least half of its base is in difficult terrain, or",
        "LOS to at least half of that facing passes over other units or terrain."]) + ul([
        "Ignore terrain the shooter is in or touching, unless the target is in or touching the same piece.",
        "A unit on a hill ignores units and terrain no higher than the hill, except difficult terrain holding half or more of the target's base.",
        "<b>Big targets</b>: anything three or more height levels smaller than the shooter or the target gives no cover.",
        "<b>Height 0 units</b> count as height 1 for cover but never block LOS.",
        "Not sure? Roll a die: on 4+ the target is not in cover, on 3 or less it is."])),
]

MELEE = [
    s("Melee", 22, 1, p("Each enemy unit you charged is one combat. Resolve them one at a time, in any order. Only the units whose turn it is strike.")),
    s("Striking", 22, 1, p("Roll dice equal to the charger's Attacks. <b>Double</b> them against a flank and <b>treble</b> them against the rear.")),
    s("Hitting the target", 22, 2, p("Works like shooting, but with the Melee value. Shooting modifiers do not apply. A 1 always misses, and if you would need more than 6 you hit on 6 with half the Attacks, rounding down.")),
    s("Hindered charges", 23, 1, p("If the charge went through or ended over difficult terrain or an obstacle, the unit is hindered and has <b>-1 to hit</b>. It only ever suffers this once per charge. A counter-charge is never hindered.", "Hills count as difficult terrain for a charge unless the unit started on that hill.")),
    s("Damage and nerve", 23, 2, p("Roll to damage and mark it as for shooting. If the combat caused at least one point of damage, test the target's Nerve straight away.")),
    s("Regroup", 24, 1, p("If the target was routed, each charger may do one of these:") + ul([
        "stay and pivot to face any direction;", "move straight forward <b>D6\"</b>, the full distance rolled;", "move straight back <b>D3\"</b>, the full distance rolled."]) + p("Terrain does not slow a regroup. The unit cannot move through other units. Then shuffle it the shortest way so it is 1\" from enemies and not touching friends.")),
    s("Target remains", 24, 1, p("If the target was not routed, move the chargers straight back 1\". If the gap cannot be made, move the enemies away instead.")),
    s("Disordered", 24, 1, p("A unit that took any damage in melee is Disordered until the end of its following turn. It cannot make ranged attacks, spells included.")),
]

NERVE = [
    s("When to test", 26, 1, p("At the end of the Move and Shoot phases, test every enemy you damaged in that phase. In the Melee phase, test at the end of each combat, after all the attacks in it.")),
    s("How to test", 26, 1, p("Roll <b>2D6</b> and add the damage on the unit and any other modifiers. Compare the total with its Nerve value.") + tbl(["Total", "Result"], [
        ["Routing limit or more", "Rout"], ["Between the two limits (Wavering limit or more)", "Wavering"], ["Below the Wavering limit", "Steady"]]) + p("<b>Example</b>: a unit with Nerve 11/13 and 3 damage is Steady on a roll of 7 or less, Wavering on 8 or 9 and routs on 10 or more.")),
    s("Results", 27, 1, ul([
        "<b>Steady</b>: no effect.",
        "<b>Wavering</b>: in its next Move phase the unit can only Halt, Change Facing or go Back. It is also Disordered.",
        "<b>Rout</b>: remove the unit."])),
    s("Exceptional results", 27, 1, ul([
        "<b>Double six</b>: a unit that is not routed is at least Wavering.",
        "<b>Double one</b>: the unit is always Steady, whatever the modifiers."])),
    s("Fearless", 27, 2, p("A unit with \"-\" for its Wavering limit, such as -/14, never wavers. It is Steady until it routs.")),
]

WARIND = [
    s("War Engines", 28, 1, ul([
        "They cannot move At the Double or Charge, and treat obstacles as blocking terrain.",
        "Units attacking one in melee always <b>treble</b> their Attacks, from any side.",
        "Their range is <b>48\"</b> unless noted.",
        "If the base is wider than 50mm, mark a 50mm width on the front. The arc of sight for shooting is taken from that."])),
    s("Individuals", 29, 1, ul([
        "<b>Line of sight</b>: an Individual may pivot to face any direction for free before it is given an order. It never blocks LOS or gives cover.",
        "<b>Move</b>: it has Nimble.",
        "<b>Shooting</b>: it may pivot for free before picking a target. Enemies have an extra <b>-1 to hit</b> when shooting at it.",
        "<b>Being charged</b>: the Individual turns to line up with the charger.",
        "<b>Attacks</b>: enemies never double or treble their Attacks against it, and it never doubles or trebles its own, except that it still trebles them against War Engines."])),
    s("Running over individuals", 29, 2, p("If an Individual is routed and the charger regroups forward D6\", it may touch another enemy. That counts as a successful charge and it attacks again at once. The fight is hindered if either move crossed an obstacle or difficult terrain. If the new enemy is also an Individual and routs, the charger can go on again, with no limit.")),
]

SPECIAL = [
    ("Advanced Deployment", 30, "Set this unit up after sides are chosen but before all other units, anywhere outside the enemy deployment zone and not within 3\" of an objective or loot counter. If both players have such units, the player who chose the side goes first."),
    ("Big Shield", 30, "Attacks from enemies in the unit's front arc, ranged and melee, treat its Defence as 6+."),
    ("Blast (n)", 30, "Each hit becomes the number of hits in brackets. A Blast (D6+3) hit causes four to nine hits. Then roll to damage for all of them."),
    ("Breath Attack (n)", 30, "A ranged attack with (n) dice, range 12\", always hitting on 4+ whatever the modifiers. Breath Attack (Att) uses the unit's Attacks."),
    ("Brutal", 30, "+1 to the total when testing the Nerve of an enemy in melee with one or more units with this rule."),
    ("Crushing Strength (n)", 30, "+(n) to damage rolls for all melee hits."),
    ("Devastating", 30, "If ranged attacks from units with this rule damaged the target, add +1 to its Nerve test at the end of the Shoot phase."),
    ("Dread", 30, "Enemy units within 6\" cannot benefit from Inspiring."),
    ("Elite", 30, "When rolling to hit, re-roll every natural 1."),
    ("Ensnare", 30, "Enemies attacking this unit's front in melee have an extra -1 to hit."),
    ("Foulkon (n)", 30, "Ranged attacks against this unit have -(n) to their damage rolls. A natural 6 always damages."),
    ("Fury", 30, "While Wavering, the unit may still counter-charge."),
    ("Headstrong", 31, "When the unit starts a turn Wavering, roll a die. On 4+ it is only Disordered instead."),
    ("Indirect Fire", 31, "No -1 to hit for cover, but it cannot shoot targets within 12\". It still needs to see the target."),
    ("Individual", 31, "See War Engines and Individuals."),
    ("Inspiring", 31, "If this unit or a friendly non-allied unit within 6\" is routed, the opponent must re-roll that Nerve test. The second result stands. Inspiring (a named unit) only works for itself and that unit."),
    ("Iron Resolve", 31, "If the unit is Steady after a Nerve test, it regains 1 point of damage."),
    ("Nimble", 31, "One extra pivot of up to 90 degrees during any move order, charges included, but not with Halt. No -1 to hit for moving and shooting."),
    ("Pathfinder", 31, "Treats difficult terrain as open and is not hindered for charging through it."),
    ("Phalanx", 31, "Units charging this unit's front cannot use Thunderous Charge."),
    ("Piercing (n)", 32, "+(n) to damage rolls for all ranged hits. With a negative value, such as slings with Piercing (-1), subtract it from the damage roll instead. A natural 6 always damages."),
    ("Rallying (n)", 32, "Friendly non-allied units within 6\" add (n) to both Nerve values. Several sources add up, to a maximum of +2. For Fearless units only the Routing value changes."),
    ("Reload!", 32, "The unit can only shoot if it was ordered to Halt that turn."),
    ("Skirmisher", 32, "A loose formation with the Individual rule, except that chargers line up with its facing as with a normal unit."),
    ("Stealthy", 32, "Enemies have an extra -1 to hit when shooting at this unit."),
    ("Strider", 32, "Never suffers the penalty for hindered charges."),
    ("Thunderous Charge (n)", 32, "+(n) to damage rolls for all melee hits, on top of Crushing Strength. Lost while Disordered and in hindered charges."),
    ("Vanguard", 32, "After set-up the unit may make one At the Double or Advance order. If both armies have such units, roll a die: the higher score decides who starts, then alternate."),
    ("Very Inspiring", 32, "Inspiring with a range of 9\". Anything that affects Inspiring affects this too."),
    ("Vicious", 32, "When rolling to damage, re-roll every natural 1."),
    ("Yellow Bellied", 32, "Before charging an enemy's front, roll a die. On a 1 the unit Halts instead. Not when charging a flank, rear, Individual or War Engine, or when counter-charging."),
]
MYTHIC_SPECIAL = [
    ("Fly", 113, "Moves over anything but cannot end on top of it. Charges are only hindered if the unit ends in or touching the terrain. It also has Nimble."),
    ("Lifeleech (n)", 112, "In melee the unit regains one point of damage for each point it causes, up to (n)."),
    ("Regeneration (n)", 112, "Each time the unit is given a move order, Halt included, first roll a die for each point of damage on it. Each (n) or more removes one point."),
    ("Shambling", 112, "Cannot be ordered At the Double, except for a Vanguard move."),
]


def special():
    return [s("Special rules", 30, 1, p("Each special rule is an exception to the normal rules. These are the common ones. Rules found on a single unit are given in the army builder with that unit."))] + [s(a, b, 2, p(c)) for a, b, c in SPECIAL]


def rot(v):
    return "+" + str(v)


FORCE = [
    s("Picking a force", 34, 1, p("Agree a points total, such as 2,000. Add the cost of every unit and option. You may spend less than the total but not a single point more. An army still counts as the agreed size for scenarios.")),
    s("Army selection", 34, 1, ul([
        "<b>Troops</b>: up to 2 for each Regiment and up to 4 for each Horde.",
        "<b>Regiments</b>: any number. Each one unlocks 1 War Engine <b>or</b> 1 Monster <b>or</b> 1 Hero.",
        "<b>Hordes</b>: any number. Each one unlocks up to 1 War Engine <b>and</b> 1 Hero <b>and</b> 1 Monster.",
        "<b>Legions</b>: count as Hordes."])),
    s("Irregular units", 34, 1, p("A unit marked with an asterisk, such as Levy*, is irregular. Whatever its size it counts as a Troop for army selection: it unlocks nothing and must itself be unlocked by a regular Regiment, Horde or Legion.")),
    s("Hero (Mon)", 34, 2, p("A Hero of the Monster type counts as a Hero, so a Horde can unlock one as well as a Monster.")),
    s("Living Legends", 35, 1, p("A unit marked [1] can only be taken once. Any other number in brackets is the most you can take of that unit.")),
    s("Master list and Themes", 35, 1, p("You can build an army straight from the Master list, or use a Theme. A Theme limits which Master list units you can take and adds units of its own. Its era is only a guide, and any army can fight any other.", "With your opponent's agreement you can bend a Theme, for example to add Pikemen to a Thracian army.")),
    s("Smaller games", 35, 2, p("In games below around <b>750 points</b>, consider allowing any number of Troops.")),
    s("Playing against fantasy armies", 36, 2, p("The lists can be used against the fantasy Kings of War lists. They are close, not perfectly balanced. Agree first whether the hill rule in this book is used.")),
    s("Mercenaries", 110, 1, ul(K.MERC_RULES)),
    s("Mythical units", 112, 1, ul(K.MYTHIC_RULES)),
] + [s(a, b, 2, p(c)) for a, b, c in MYTHIC_SPECIAL]

WHO = {'shooters': 'Infantry with a ranged attack only', 'inftr': 'Infantry Troops and Regiments only', 'hero': 'Heroes only', 'cav': 'Cavalry only'}
VET = [
    s("Veteran Abilities", 38, 1, p("A unit may have one ability, and its cost is added to the unit.") + ul([
        "Each ability can be taken once per army.",
        "War Engines and Monsters cannot take one. A Hero (Mon) can.",
        "Units with a number in brackets, such as [1], cannot take one.",
        "Tell your opponent which units have abilities as you deploy them."])),
    s("Ability list", 38, 1, tbl(["Ability", "Pts", "Effect"], [["<b>" + n + "</b>", rot(c), t + (" <i>" + WHO[w] + ".</i>" if w else "")] for n, c, t, w in K.VETERAN])),
]

TEN = "<b>10%</b> of the total cost of the armies"
SCEN = [
    s("1. Prepare your forces", 40, 1, p("Both players pick armies to the agreed points.")),
    s("2. Choose a gaming area", 40, 1, ul(["Standard table: <b>6' x 4'</b>.", "Add 3' of width for every 1,000 points over 2,000.", "For 1,500 points or fewer use a smaller table, such as 4' x 4'."])),
    s("3. Determine the scenario", 40, 1, tbl(["D6", "Scenario Chart 1"], [["1", "Kill!"], ["2", "Invade!"], ["3", "Dominate!"], ["4", "Pillage!"], ["5", "Loot!"], ["6", "Roll on Scenario Chart 2"]]) + tbl(["D6", "Scenario Chart 2"], [["1-2", "Kill and Pillage!"], ["3-4", "Hilltop Defence"], ["5-6", "Forest Ambush"]])),
    s("4. Place terrain", 40, 1, p("Lay out a believable battlefield together, or ask a neutral person to do it. Agree what every piece counts as.")),
    s("5. Set-up", 40, 1, p("After rolling the scenario and placing any objectives or loot, both players roll a die. The higher score picks a long table edge and places one unit on that side, more than <b>12\"</b> from the middle line. The opponent does the same on the other side. Alternate until every unit is placed.")),
    s("6. Who goes first?", 40, 1, p("Both players roll a die. The higher score chooses who takes the first turn.")),
    s("7. Duration", 40, 1, p("The game lasts until each player has had <b>six turns</b>. Then roll a die: on 1-3 the game ends, on 4-6 both players take one extra turn. You can also agree another number of turns, a time limit or a Timed Game.")),
    s("Scenario 1: Kill!", 41, 1, p("Your score is the points cost of all the enemy units you routed. You win if your score beats your opponent's by at least " + TEN + ", so 200 points in a 2,000 point game. Otherwise it is a draw.")),
    s("Scenario 2: Invade!", 41, 1, p("Your score is the cost of all your units that are entirely in the opponent's half of the table. You win by at least " + TEN + ". Otherwise it is a draw.")),
    s("Scenario 3: Dominate!", 41, 1, p("Your score is the cost of all your units that are entirely within <b>12\"</b> of the centre of the table. You win by at least " + TEN + ". Otherwise it is a draw.")),
    s("Scenario 4: Pillage!", 42, 1, p("<b>Set-up</b>: before set-up, place <b>D3+4</b> objective markers (25mm round bases). Both players roll a die. The higher score places one anywhere, then players take turns. Markers must be more than 12\" apart and not in blocking terrain.", "<b>Objective</b>: you control a marker if you have a unit within 3\" of it at the end and no enemy unit is within 3\". One unit can control any number. Ignore Individuals. Control more markers than your opponent to win. Otherwise it is a draw.")),
    s("Scenario 5: Loot!", 42, 1, p("<b>Set-up</b>: before set-up, place 3 loot counters: one in the exact centre, then each player places one on the centre line at least 12\" from the others. Roll off to see who places first. None can be in blocking terrain.") + p("<b>Carrying loot</b>:") + ul([
        "A unit that ends a phase of its own turn (not a Vanguard move) on or touching a counter picks it up, unless an enemy is touching it too.",
        "A carrier's Speed drops to 5 if it was higher, and Wind Blast and Surge cannot target it.",
        "It may drop its counters in base contact at the start of any move.",
        "It may leave the table by touching its own table edge. It cannot return, but its loot is safe.",
        "If a carrier is routed, put its counters within its footprint. If it was destroyed in melee, the opponent shares them among the units touching it.",
        "Individuals cannot carry loot, but while one stands on a counter the enemy cannot pick it up."]) + p("<b>Objective</b>: one point per counter held by your units, including those that left the table. The higher score wins. Otherwise it is a draw.")),
    s("Scenario 6: Kill and Pillage!", 43, 1, p("<b>Set-up</b>: place objective markers as in Pillage!", "<b>Objective</b>: score as in Kill!, and add 10% of the total cost of the armies for each objective you control as in Pillage! In a 2,000 point game each objective is worth 200 points.")),
    s("Scenario 7: Hilltop Defence", 44, 1, p("<b>Forces</b>: before picking armies both players roll a die. The winner chooses to attack or defend. The defender has <b>75%</b> of the attacker's points, so 1,500 against 2,000.", "<b>Terrain</b>: one third of the table is a height 2 hill, as shown. No other hills. Other terrain as normal.", "<b>Set-up</b>: the attacker places first, then alternate as normal in the areas shown. The attacker cannot set up within 12\" of the defender's area. Neither side can use Vanguard.", "<b>First turn</b>: the defender.", "<b>Duration</b>: five turns each. Then roll a die: on 4-6 both play one extra turn.", "<b>Objective</b>: score the cost of the enemy units you routed. The attacker wins with at least 10% of the attacking army's total more than the defender. Otherwise the defender wins."), "kh-hilltop.jpg"),
    s("Scenario 8: Forest Ambush", 45, 1, p("<b>Forces</b>: before picking armies both players roll a die. The winner chooses to attack or defend. The attacker has <b>75%</b> of the defender's points.", "<b>Terrain</b>: a wide road lined with trees. At least 50% of the road on both sides should be covered by trees. The rest as normal.", "<b>Set-up</b>: the defender places first, then alternate. All the defender's units are on the road facing the same long table edge. The attacker must alternate between the two sides of the road and cannot set up within 12\" of the defender's area. Neither side can use Vanguard.", "<b>First turn</b>: the attacker.", "<b>Duration</b>: five turns each. Then roll a die: on 4-6 both play one extra turn.", "<b>Objective</b>: score the cost of the enemy units you routed. The attacker wins with at least 10% of the defending army's total more than the defender. Otherwise the defender wins."), "kh-forest.jpg"),
]

TIMED = [
    s("Chess clocks", 46, 1, p("Agree the number of turns and the time per player. For 2,000 points the book suggests <b>six turns each and 45 minutes per player</b>. The clock also runs while you set up, switching after each unit. Stop both clocks to roll for the first turn.", "If you run out of time in your turn, the game ends at once and your whole army routs. In games with objectives, such as Pillage!, your opponent may first keep moving for the turns that are left.")),
    s("Other timers", 46, 1, p("With a stopwatch or egg timer, allow about <b>two minutes per 500 points</b> for each turn, so 8 minutes at 2,000 points, and 30 seconds per unit for set-up. If time runs out, your turn ends. Melees not yet fought are cancelled and those chargers move back 1\".")),
    s("Be nice", 46, 2, p("Stop the clock for interruptions and rules checks. The opponent should remove the units you destroy at the start of their own turn.")),
]

MAGIC = [
    s("Magical spells", 118, 1, p("Only some Mythical units cast spells. Spells are ranged attacks and follow the shooting rules, except:") + ul([
        "Roll the number of dice in brackets, not the unit's Attacks.",
        "They always hit on <b>4+</b> and ignore all to-hit modifiers. Re-rolls, such as from Elite, still apply.",
        "A spell for friendly units only cannot target the caster or allied units.",
        "A unit makes one ranged attack per turn, so it casts one spell per turn however many it has."])),
    s("Spell list", 119, 1, tbl(["Spell", "Range", "Effect"], [["<b>" + a + "</b>", b, c] for a, b, c in K.SPELLS])),
]


def kowh_rules():
    return {"v": "Kings of War: Historical", "g": [], "c": [
        {"t": "Units", "s": UNITS},
        {"t": "The Turn", "s": TURN},
        {"t": "Move", "s": MOVE},
        {"t": "Terrain", "s": TERRAIN},
        {"t": "Shoot", "s": SHOOT},
        {"t": "Melee", "s": MELEE},
        {"t": "Nerve", "s": NERVE},
        {"t": "War Engines and Individuals", "s": WARIND},
        {"t": "Special Rules", "s": special()},
        {"t": "Picking a Force", "s": FORCE},
        {"t": "Veteran Abilities", "s": VET},
        {"t": "Game Scenarios", "s": SCEN},
        {"t": "Timed Games", "s": TIMED},
        {"t": "Magical Spells", "s": MAGIC}]}


if __name__ == "__main__":
    r = kowh_rules()
    print(sum(len(c["s"]) for c in r["c"]), "sections")
