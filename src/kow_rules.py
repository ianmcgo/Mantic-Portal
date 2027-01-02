from kow_adv import ARTS, SPELLS, SR_ADV, chapters
from kow_siege import FORTS, siege
from kow4_data import missing


def s(t, p, l, *h):
    return {"m": "", "t": t, "p": "P" + str(p) if p else "", "l": l, "h": "".join(h)}


def cell(tag, x):
    x = str(x)
    return "<" + tag + (' class="nw"' if len(x) <= 5 else "") + ">" + x + "</" + tag + ">"


def tbl(head, rows):
    return '<table class="kow-t"><tr>' + "".join(cell("th", x) for x in head) + "</tr>" + "".join("<tr>" + "".join(cell("td", c) for c in r) + "</tr>" for r in rows) + "</table>"


def ul(*items):
    return "<ul>" + "".join("<li>" + x + "</li>" for x in items) + "</ul>"


def ol(*items):
    return "<ol>" + "".join("<li>" + x + "</li>" for x in items) + "</ol>"


def p(*t):
    return "".join("<p>" + x + "</p>" for x in t)


def pic(name, alt, cap=""):
    return '<figure class="kow-fig"><img src="images/kow4/' + name + '.webp" loading="lazy" alt="' + alt + '">' + ("<figcaption>" + cap + "</figcaption>" if cap else "") + "</figure>"


def faq(*t):
    return "".join('<p class="kow-faq"><b>FAQ v1.2:</b> ' + x + "</p>" for x in t)


BASES = [
    ["Infantry", "40x40", "100x40", "100x80", "200x80"],
    ["Infantry (Heavy)", "40x40", "125x50", "125x100", "250x100"],
    ["Large Infantry", "40x40", "120x40", "120x80", "240x80"],
    ["Large Infantry (Monstrous)", "50x50", "150x50", "150x100", "300x100"],
    ["Cavalry", "50x50", "125x50", "125x100", "250x100"],
    ["Large Cavalry", "50x50", "150x50", "150x100", "300x100"],
    ["Chariot", "50x100", "-", "150x100", "-"],
    ["Monster", "50x50", "-", "-", "-"],
    ["Monster (Titan)", "75x75", "-", "-", "-"],
    ["War Engine", "50x50", "-", "-", "-"]]

HEIGHTS = [["Infantry", 2], ["Large Infantry", 3], ["Cavalry", 3], ["Large Cavalry", 4], ["Chariot", 4], ["Monster", 5], ["War Engine", 2]]

START = [
    s("About these rules", "", 1, pic("cover-battle", "Two painted armies fighting on a beach"), p("These are the <b>Kings of War 4th edition</b> rules, rewritten in short form with every number and table kept. Page numbers point to the A5 mini rulebook.", "Mantic's <b>FAQ and Errata v1.2</b> (December 2026) is already worked in. Where it changes or explains a rule there is an FAQ note, and the last chapter holds the rest.", "The mini rulebook leaves out the advanced rules. All special rules, spells, artefacts, Command Orders, Unit Strength and the scenario basics were added from the rules summary of the Esoteric Order of Gamers (March 2026). Sections without a page number come from there.", "The army lists are being added one army at a time in the builder. Still missing: the other armies, and the scenarios themselves.")),
    s("What you need", 4, 1, ul("An opponent, and an army each (or the two halves of a starter box).", "About 15 six-sided dice in each of two colours. Spare dice can also show damage behind a unit.", "A ruler or tape measure in inches.", "A flat playing area: 3'x3' or 4'x4' is enough for a first game, <b>6'x4'</b> is standard."), pic("table", "A gaming table with units, dice and movement tools")),
    s("Dice", 5, 1, ul("<b>D6</b>: one six-sided die.", "<b>D3</b>: a D6 halved, rounding up.", "<b>D2</b>: a D6 divided by 3, rounding up.", "<b>D6+1</b>: roll a D6 and add 1.", "<b>2D6</b>: roll two dice and add them up.")),
    s("Modifiers", 5, 2, p("A modifier is added to or taken from each die. With -1, a roll of 5 counts as a 4. Modifiers add together unless a rule says otherwise, so two -1 modifiers make -2.")),
    s("Re-rolls", 5, 2, p("Roll the allowed dice again and keep the second result, even if it is worse. You can never re-roll a re-roll, whatever rules apply.")),
]

UNITS = [
    s("Unit types", 6, 1, p("A unit is one or more models fixed to a single unit base. Every unit has one of these types."),
      '<div class="kow-pics">' + "".join(pic(a, b, b) for a, b in [("type-infantry", "Infantry (Inf)"), ("type-large-infantry", "Large Infantry (Lrg Inf)"), ("type-cavalry", "Cavalry (Cav)"), ("type-large-cavalry", "Large Cavalry (Lrg Cav)"), ("type-chariot", "Chariots (Cht)"), ("type-war-engine", "War Engine (War Eng)"), ("type-monster", "Monster (Mon)"), ("type-hero-foot", "Hero (Hero/Inf)")]) + "</div>",
      tbl(["Type", "Models in a Regiment", "Regiment base (wide x deep)"], [["Infantry", 20, "100x80mm"], ["Large Infantry", 6, "120x80mm"], ["Cavalry", 10, "125x100mm"], ["Large Cavalry", 6, "150x100mm"], ["Chariots", 3, "150x100mm"]])),
    s("Every base size", 6, 2, p("Front width x depth, in mm. A unit's entry says if it uses something else."), tbl(["Type", "Single", "Troop", "Regiment", "Horde"], BASES), faq("Heavy Infantry, Monstrous Infantry and Titans only name bigger bases. A rule that affects Infantry also affects Heavy Infantry, Large Infantry includes Monstrous, and Monsters include Titans.")),
    s("War Engines and Monsters", 7, 2, ul("<b>War Engine</b>: a single machine on a 50mm square base. Crew are decoration and are ignored for ranges, movement and everything else.", "<b>Monster</b>: a single large creature or construct on a 50mm square base. Very large ones are <b>Titans</b> on 75mm square bases. Some use a 50x100mm chariot base and are listed as Mon/Cht.")),
    s("Heroes", 7, 2, p("A Hero is a single model. The tag after the slash says which type it counts as, which sets its base, height and some rules."), '<div class="kow-pics">' + pic("type-hero-infantry", "A hero on foot") + pic("type-hero-spirit", "A hero on a bigger base") + pic("type-hero-monster", "A winged monstrous hero") + "</div>",
      ul("Hero/Inf or Hero/Lrg Inf: 40mm square, or 50mm square for Monstrous Infantry.", "Hero/Cav or Hero/Lrg Cav: 50mm square.", "Hero/Cht: 50mm wide, 100mm deep.", "Hero/Mon: 50mm square. Hero/Titan: 75mm square.", "Hero/War Eng: 50mm square, if one ever appears."), p("Buying a mount changes the Hero's type to the one its entry gives.")),
    s("Troops, Regiments and Hordes", 8, 1, p("The <b>Regiment</b> is the normal size. A <b>Troop</b> has the same width and half the depth. A <b>Horde</b> is two Regiments side by side: twice the width, the same depth. Each size has its own stats."), pic("troops-hordes", "A Regiment split into two Troops, and two Regiments joined into a Horde"), pic("trident-units", "A Horde of Naiad Ensnarers, a Troop of Riverguard and a Regiment of Thuul", "A Horde of Naiad Ensnarers, a Troop of Riverguard and a Regiment of Thuul")),
    s("Scenic bases", 6, 2, p("Units may be modelled as small dioramas, and a few models fewer is fine, as long as the base looks full and your opponent can tell at a glance what the unit is.")),
    s("Stats", 9, 1, ul("<b>Type</b>: Infantry, Cavalry and so on.", "<b>Speed (Sp)</b>: how far it moves, in inches.", "<b>Melee (Me)</b>: the score needed to hit in Combat. \"-\" means no normal attacks.", "<b>Shooting (Sh)</b>: the score needed to hit with ranged attacks. \"-\" means none.", "<b>Defence (De)</b>: the score the enemy needs to damage it.", "<b>Attacks (Att)</b>: the dice it rolls, both at range and in Combat.", "<b>Nerve (Ne)</b>: how well it stands up to damage. In this edition it is a single number.", "<b>Points (Pts)</b>: its cost, sometimes also used for victory points.", "<b>Special Rules</b>: its equipment and rules.", "<b>Traits</b>: keywords with no effect of their own. Other rules look for them.")),
    s("Example units", 9, 2, p("The two stat lines printed in the mini rulebook."), '<div class="kow-pics">' + pic("human-tribesmen", "Human Tribesmen", "Human Tribesmen") + pic("butcher-fleshripper", "Butcher Fleshripper", "Butcher Fleshripper") + "</div>",
      tbl(["Unit", "Sp", "Me", "Sh", "De", "Att", "Ne", "Pts"], [["Human Tribesmen, Troop (AUX)", 5, "3+", "-", "5+", 10, "12+", 110], ["Human Tribesmen, Regiment", 5, "3+", "-", "5+", 12, "16+", 140], ["Human Tribesmen, Horde", 5, "3+", "-", "5+", 25, "23+", 230], ["Butcher Fleshripper", 6, "3+", "-", "5+", 6, "15+", 165]]),
      ul("<b>Human Tribesmen</b>: Infantry, Barbarian Trait. Crushing Strength (1), Wild Charge (1). Option: swap shields for two-handed weapons for free, which lowers De to 4+ and gives Crushing Strength (2).", "<b>Butcher Fleshripper</b>: Hero/Lrg Inf. Crushing Strength (2), Fearless, Mindthirst, Retaliate!, Stealthy.")),
]

ARCS = [
    s("Front, flanks and rear", 10, 1, p("A unit has four facings: front, left flank, right flank and rear. Lines drawn at 45 degrees from its corners split the table into four arcs, one per facing."), pic("arcs", "The four arcs around a unit"), p("The <b>centre-point</b> is where the unit's diagonals cross. It is used for pivoting and for cover. A facing's <b>mid-point</b> is the middle of that edge."), pic("midpoints", "The mid-point of each facing")),
    s("Arc of sight", 10, 1, p("A unit only sees things at least partly in its front arc. It is blind to its flanks and rear.")),
    s("Unit height", 10, 2, tbl(["Unit type", "Height"], HEIGHTS), p("A Hero has the height of its type, so a Hero/Inf is 2 and a Hero/Cav is 3. An entry may give another height, such as Height (1) for Orclings.")),
    s("Line of sight (LOS)", 11, 1, p("Draw a straight line from any point of your unit's front facing to any point of the target's base. The target must be at least partly in your front arc. Any line will do, not only the shortest."), ul("If the line crosses no other unit or terrain, LOS is clear.", "If your unit or the target is taller than everything in the way, LOS is clear.", "If something in the way is as tall as or taller than both units, LOS is blocked.", "Not sure? Roll a die: 4+ it can see, 3 or less it cannot."), pic("los", "Unit A looks at six other units", "Everything here is Height 2. A sees B, C and D. F is outside its front arc, E is hidden behind B and C, and the wood hides G. If A or E were taller than B or C, A could see E.")),
    s("Measuring", 12, 1, p("You may measure anything at any time. The distance between two units is between the nearest points of their bases."), p("Keep your units out of base contact with enemies you have not charged. If it cannot be avoided, make clear that they are not Engaged. Your own units may touch each other, but leave a small gap if two together could be mistaken for one bigger unit."), pic("goblins-ice", "Goblins facing Northern Alliance on the ice")),
]

ROUND = [
    s("Rounds and Turns", 13, 1, p("The game is played in Rounds. Each player takes one Turn in each Round. Roll a die to see who chooses who goes first. Whoever goes first in Round 1 goes first in every Round."), p("In your Turn you move, shoot and fight with your units through three phases, in this order:"), ol("<b>Movement Phase</b>", "<b>Ranged Phase</b>", "<b>Combat Phase</b>"), p("Only the player whose Turn it is strikes in Combat. The enemy strikes back in their own Turn."), pic("ogres-ice", "An army advances over the ice")),
]

MOVE = [
    s("Orders", 14, 1, p("In your Movement Phase, give each of your units one order, in any order you like."), tbl(["Order", "What the unit does"], [
        ["Halt!", "Does not move. Gives +1 to hit with ranged attacks. Engaged units may also Halt!"],
        ["Change Facing!", "Stays in place and pivots around its centre-point to face any way."],
        ["Back!", "Moves straight back up to half its Speed, with one pivot of up to 90 degrees at any point."],
        ["Sidestep!", "Moves straight left or right up to half its Speed, with one pivot of up to 90 degrees at any point."],
        ["Advance!", "Moves straight forward up to its Speed, with up to two pivots of up to 90 degrees each at any point."],
        ["At the Double!", "Moves straight forward up to double its Speed, with one pivot of up to 90 degrees at any point. No ranged attacks this Turn."],
        ["Charge!", "Moves into contact with an enemy it can see, within double its Speed. See below."],
        ["Reform! / Withdraw!", "Only for Engaged units. See below."]]), pic("orders", "Change Facing, Advance and the other moves")),
    s("Moving through units", 15, 1, ul("<b>Friends</b>: units can move through friends, except when charging, but may not end on top of one.", "<b>Enemies</b>: enemy units block movement.", "<b>Charging units</b> treat friends as Blocking Terrain, except friends charging the same target at the same time."), faq("A unit moving through a friend (not charging) may even start a pivot while on top of it, as long as the whole move ends clear.")),
    s("Pivoting", 15, 2, p("While pivoting around its centre a unit may pass through friends, enemies, any terrain and even the table edge. It must end the pivot, and the whole move, clear of units and Blocking Terrain and fully on the table."), pic("pivot", "Riverguard pivot through another unit")),
    s("Charge!", 16, 1, p("A charge is normally the only way to move into contact with the enemy. A unit may charge one enemy unit if:"), ul("it can see the target;", "the target is within <b>double its Speed</b>;", "it has room to move into contact as described below;", "there are not already two friendly units Engaged with that facing of the target;", "it is not Engaged itself."), pic("charge-arcs", "Which facing a charge hits")),
    s("Moving the charger", 16, 2, ol("Check LOS to the target.", "Check the range to the target.", "Move the charger into contact. It moves forward as far as it needs, with one pivot of up to 90 degrees at any point, around Blocking Terrain and other units.", "Align it flush with the facing it charged.", "Slide it sideways until its front mid-point is opposite the mid-point of that facing, or as close as possible."), p("The units are now <b>Engaged</b>. If the unit cannot get there, give it a different order instead."), faq("Only the pivot can pass through friends that are not charging, enemies and Blocking Terrain, and it must end clear before the charge goes on.", "The final slide cannot pass through Blocking Terrain or units.")),
    s("Front, flank or rear charge", 16, 2, p("The charge hits the facing whose arc holds the charger's <b>front mid-point</b> at the start. If it is too close to call, roll a die to decide.")),
    s("Terrain and Hindered charges", 16, 2, p("A charge may cross Difficult Terrain and Obstacles. This does not slow it, but the unit is <b>Hindered</b> in the next Combat. You may use the pivot to avoid the terrain."), pic("token-hindered", "The Hindered token")),
    s("Corner-to-corner contact", 17, 2, p("Touching only corner to corner is not a legal charge."), pic("corner", "A charge that would only touch a corner")),
    s("Multiple charges", 18, 1, p("Several units may charge the same enemy together, up to <b>two per facing</b>. Give all the orders at once, then move them one at a time. While they move, they ignore each other but not other friends."), ul("Two units on one facing are slid so that they cover as much of it as possible, as centrally as possible.", "Both must make proper contact, not corner to corner.", "They keep their places: the unit that started on the left ends on the left.", "If they do not all fit, the ones left over get a different order."), pic("multi-1", "Two units charge one facing", "The two chargers are placed so that the distances A and B are as equal as possible."), pic("multi-2", "Four units charge, but only three fit", "All four cannot fit, so the player picks solution 1 or 2."), faq("If a unit turns out not to fit and gets another order, it blocks the others. Measure first.", "If neither charger is clearly to one side, the charging player chooses the sides.")),
    s("Engaged units", 19, 1, p("Units stay Engaged, in base contact, until one side is Routed or Withdraws. In your Movement Phase an Engaged unit may only <b>Halt!</b>, <b>Reform!</b> or <b>Withdraw!</b> Engaged units cannot use ranged attacks and cannot be shot at, unless a rule says so."), pic("engaged", "A Combat with several units", "One big Combat. When B1 is Routed it splits into two.")),
    s("Reform!", 20, 1, p("For a unit Engaged on only one of its facings. Place it with its front mid-point against the mid-point of the enemy's facing, or as close as possible. Against two enemies, cover both as equally as you can."), ul("It is never Hindered by this move.", "It cannot touch new enemies or lose contact with the ones it fights.", "If its front does not fit without overlapping a unit or Blocking Terrain, it cannot Reform!", "It can be part of a multiple charge, to make room for a friend."), pic("reform-1", "A unit centres itself on the enemy"), pic("reform-2", "A unit covers two enemies")),
    s("Wrap-around", 21, 2, p("A unit Engaged with a single enemy, <b>on its own front facing only</b>, may Reform! into another facing of that enemy if its front mid-point is not in contact with it. It moves into the facing whose arc holds its front mid-point: place it there and slide it as central as possible. Picking it up and turning it ignores anything in the way, but the final position must be clear, and its front mid-point must touch the new facing."), pic("wrap-1", "Unit B reforms into the flank"), pic("wrap-2", "Two units wrap around unit C"), faq("Errata: the words \"on its own front facing\" were added to this rule.")),
    s("Withdraw!", 22, 1, p("For a unit Engaged on only one of its facings. It takes a <b>Nerve test</b>. If it fails, it is Routed. If it passes, it turns to face the enemy and moves <b>2D6\"</b> straight back. Difficult Terrain and Obstacles do not matter."), ul("Touching an enemy unit: Routed.", "Touching Blocking Terrain: it stops and is Wavering.", "It moves through friends. If it would end on one, it goes on until it is clear, then stops and is Wavering. If there is no room beyond, the friends count as Blocking Terrain.", "If the first turn would end in an enemy or Blocking Terrain, it cannot Withdraw!", "It may still shoot this Turn, unless it is Wavering."), pic("withdraw", "Units withdraw 8 and 6 inches", "B passes, rolls 8 and moves 8\". A rolls 6 but moves further to clear its friend C."), faq("Passing right through a friend does not make the unit Wavering, only having to go further does. A Fearless unit is Wavering then too.", "The turn works like a Reform!, so a chariot base can do it if it fits.", "Iron Resolve works on a passed Withdraw! test. A unit Routed by the test counts as destroyed in Combat.")),
    s("Charging an Engaged enemy", 23, 2, p("You may charge an enemy that one of your units already fights, even on the same facing, with no more than two of your units per facing. A friend that was told to Halt! counts as Blocking Terrain and stays where it is, and the units are not slid to share the facing. If it Reforms! instead, both slide as in a multiple charge."), pic("charge-engaged", "Unit A charges in while unit B reforms")),
]

TERRAIN = [
    s("Setting the terrain", 24, 1, p("Before picking table sides, agree what each piece counts as and how high it is. A numbered token on each piece helps. Use little terrain in your first games.")),
    s("Terrain types", 24, 1, tbl(["Type", "Examples", "Movement"], [
        ["Open Ground", "The table itself", "No effect"],
        ["Blocking Terrain", "Buildings, high walls, the table edge", "Cannot be crossed, go around it. Pivots may pass through it."],
        ["Difficult Terrain", "Woods, fields, rocks, scree, ponds", "Counts as Blocking Terrain At the Double! Charges through it are Hindered."],
        ["Obstacle", "Low walls, fences, hedges, no more than 1\" thick and high", "Crossed freely, and units may stop on it. Counts as Blocking Terrain At the Double! Charges over it are Hindered."],
        ["Hill", "Rises in the ground", "No effect on movement. Matters for LOS."],
        ["Decorative", "Lone trees, bushes, animals", "Ignored. Move it out of the way when needed."]]), faq("A flying unit still needs Pathfinder to move At the Double! into or out of Difficult Terrain.")),
    s("Fighting across obstacles", 24, 2, p("Units may stand on an obstacle. If you would rather put the models on either side of it, that is fine as long as both players agree where the units really are."), pic("obstacle", "Two units fight over a wall")),
    s("Terrain height", 25, 1, tbl(["Height", "Terrain"], [[0, "Rivers, ponds, lakes and other flat Difficult Terrain"], [1, "Low crops, scree, all Obstacles"], [2, "Corn, bushes, boulders, high walls, palisades"], [3, "Hills"], [5, "High hills"], [8, "Woods and buildings"]]), p("For anything else, use one height level per full inch: a 2\" wall is Height 2.")),
    s("Terrain and line of sight", 25, 1, ul("Terrain blocks LOS to what is behind it, like a unit of the same height.", "A unit partly inside an area of terrain can be seen where it is inside, and can see out from the part of its front that is inside.", "So areas of terrain block LOS to units behind them, not to units in them.")),
    s("Hills", 25, 2, p("A unit stands on a hill when its <b>centre-point</b> is on it. It then adds the hill's height to its own: a Height 2 war engine on a Height 3 hill is Height 5."), pic("goblins-snow", "Units on a snowy hill")),
]

RANGED = [
    s("The Ranged Phase", 26, 1, p("After moving, pick your units one at a time, choose a target and shoot. A unit that got no order counts as having Halted. A unit with several ranged attacks or spells uses only one per Turn."), pic("ranged", "Goblins and trolls trade shots")),
    s("Who can shoot", 26, 1, p("A unit with a ranged weapon or spell can use it unless it:"), ul("moved At the Double!;", "is Engaged;", "is Wavering."), p("The target must be in sight, within the weapon's range and not Engaged.")),
    s("Ranged weapons", 26, 2, p("A weapon is listed with its name and range, sometimes with its own Attacks, Shooting value or special rules, which apply only to that weapon. Otherwise use the unit's own Att and Sh."), ul("Bows: 24\"", "Heavy Crossbows: 36\", Piercing (2), Reload", "Flame Belcher: 12\", Att: 10, Piercing (1)")),
    s("Rolling to hit", 26, 1, p("Roll dice equal to the unit's Attacks. Each die that scores its Shooting value or more, after modifiers, hits."), tbl(["Modifier", "When"], [["+1", "Aiming: the unit got a Halt! order this Turn"], ["-1", "The target is in cover"], ["-1", "The target is an Individual"]]), ul("A natural 1 always misses.", "If it would need more than 6, it hits on 6 but rolls only <b>half</b> its Attacks, rounding down.")),
    s("Rolling to damage", 27, 1, p("Roll the hits again. Each die that scores the target's Defence or more causes 1 damage. A natural 1 always fails and a natural 6 always damages."), p("Put the damage next to the unit. It adds up during the game."), pic("token-damage", "Damage tokens")),
    s("Nerve after shooting", 27, 2, p("At the end of the Ranged Phase, test the Nerve of every unit you damaged in that phase.")),
    s("Cover", 28, 1, p("Draw a line from the <b>mid-point of the shooter's front</b> to the target's facing that this point is in. The target is in cover if either is true:"), ul("you cannot see at least half of that facing without crossing other units or terrain;", "its centre-point is inside Difficult Terrain that gives cover, unless the target is three or more levels taller than it."), p("Cover is never more than -1, however many things give it. Not sure? The shooter rolls a die: on 4+ there is no cover."), pic("cover-1", "Examples of cover", "The shooter is Height 2. D and E are in the open. A is more than half hidden, B1 and B2 stand in the wood, and C is seen over a Height 2 unit.")),
    s("What does not give cover", 28, 2, ul("Units and terrain three or more levels lower than the shooter or the target. Height 1 never covers a Height 4 unit.", "The hill a unit stands on.", "Difficult Terrain the shooter's centre-point is in, unless the target's centre-point is in the same piece.", "Obstacles the shooter's front is touching."), '<div class="kow-pics">' + pic("cover-2", "A giant and infantry behind a wall", "The infantry is in cover, the giant is not.") + pic("cover-3", "Shooting from a hill", "From the hill (2+3) A is in the open, B is behind A, C stands in the wood.") + pic("cover-4", "Shooting out of a wood", "A and B are not in cover, C is.") + pic("cover-5", "Shooting over a wall", "B touches the wall and ignores it. A does not.") + pic("cover-6", "Several kinds of cover", "Several kinds of cover, still only -1.") + "</div>"),
]

COMBAT = [
    s("The Combat Phase", 30, 1, p("All units Engaged with each other form one Combat. Resolve the Combats one by one in the order you like. Only your own units attack in your Turn."), pic("combat", "Two armies crash together"), faq("In a Combat with several units, first share out <b>all</b> attacks of all your units. Then roll to hit and damage unit by unit, and test Nerve at the end.")),
    s("Attacks", 31, 1, p("Roll dice equal to the unit's Attacks."), tbl(["Target attacked in the", "Attacks"], [["Front", "x1"], ["Flank", "x2"], ["Rear", "x3"]]), p("A unit fighting several enemies splits its Attacks between them as it likes. Do this before rolling, and apply doubling and other effects to each part. Roll random Attacks (such as D6) before splitting."), pic("split", "One unit fights two enemies", "12 Attacks: 4 go at B, 8 at A. A is hit in the flank, so those become 16."), faq("Extra attacks that only work against some unit types, such as Rampage or Slayer, can only go at units of those types.")),
    s("Rolling to hit", 31, 1, p("As for shooting, but with the Melee value and this modifier:"), tbl(["Modifier", "When"], [["-1", "The unit's charge was Hindered"]]), ul("A natural 1 always misses.", "If it would need more than 6, it hits on 6 but rolls only half its Attacks, rounding down.")),
    s("Hindered charges", 31, 2, p("A charge is Hindered if any part of the move, including pivoting, aligning and sliding, went through or ended on Difficult Terrain or an Obstacle. It is never more than -1. A Reform! is never Hindered.")),
    s("Damage and Nerve", 32, 1, p("Damage is rolled as for shooting. At the end of each Combat, test the Nerve of every enemy you damaged in it.")),
    s("If the enemy holds", 32, 2, p("If any enemy your unit fights is still there, they stay Engaged.")),
    s("If all enemies are Routed", 32, 1, p("A unit that is no longer Engaged may stay, or get one of these orders. Give all the orders first, then carry them out."), tbl(["Order", "Move"], [["Hold!", "Stay and pivot to face any way."], ["Fall Back!", "Straight back D3\"."], ["Sideways!", "Straight left or right D3\"."], ["Forward!", "Straight forward D6\"."]]), p("The three moves must go the full distance rolled. They ignore Difficult Terrain and Obstacles, treat friends as Blocking Terrain, and stop before touching an enemy.")),
    s("Worked example", 32, 2, pic("example", "The blue unit charged the red one over a wall"), p("Blue (Att 12, Me 4+) charges red (De 4+, Ne 12+) over a wall, so it is Hindered. Red already has 1 damage."), ul("Blue rolls 12 dice at -1, so it needs 5s. Four hit.", "Those four need 4+ to damage. Three do, and red now has 4 damage.", "Blue rolls 2D6 for red's Nerve: 5, plus 4 damage, is 9. That is under 12, so red is Steady and both stay Engaged.")),
]

NERVE = [
    s("When to test", 33, 1, ul("At the end of your Movement and Ranged Phases: every enemy you damaged in that phase.", "At the end of each Combat: every enemy you damaged in it.")),
    s("How to test", 33, 1, p("Roll <b>2D6</b>, add the damage on the unit and any modifiers, and compare the total with its Nerve."), ul("<b>Lower</b>: Steady, nothing happens.", "<b>Equal or higher</b>: failed. After ranged attacks the unit is <b>Wavering</b>, after Combat it is <b>Routed</b>."), p("Example: Nerve 13+ with 3 damage. A roll of 9 or less passes, 10 or more fails.")),
    s("Wavering", 33, 1, pic("token-wavering", "The Wavering token"), p("Until the end of its next Turn the unit can only Halt!, Change Facing! or go Back!, and it cannot use ranged attacks. A unit that starts Wavering in its own Turn loses it at the end of that Turn.")),
    s("Routed", 33, 1, p("The unit is destroyed. Remove it.")),
    s("Devastated units", 33, 1, pic("token-devastated", "The Devastated token"), p("When a unit's damage is <b>higher than its Nerve</b> it is Devastated."), ul("Its Attacks are halved, rounding down, including ranged attacks and the (n) of Magical Missiles.", "Any Wavering result becomes a Rout, also in the very test that follows the damage.", "If healing brings the damage back to its Nerve or less, it is no longer Devastated.")),
    s("Double 1 and double 6", 34, 1, ul("<b>Double 1, Hold Your Ground!</b> The test is passed whatever the modifiers.", "<b>Double 6, We Are Doomed!</b> If the unit passes anyway: after a ranged attack it is Wavering; in Combat or on a Withdraw! test it takes <b>D6 more damage</b>, with no extra Nerve test."), faq("Inspiring does not re-roll We Are Doomed! from Combat. It may re-roll one from ranged attacks. The same goes for Mindthirst.")),
    s("Example of a multiple Combat", 34, 2, '<div class="kow-pics">' + pic("combat-1", "Two red units fight two blue units", "Red A must attack blue A. Red B splits its attacks, and those on blue A are doubled for the flank.") + pic("combat-2", "Blue A is Routed", "Blue A is Routed. Red A is free and rolls to Fall Back!, moving 2\". Red B is still Engaged.") + "</div>"),
]

OTHER = [
    s("War Engines", 35, 1, pic("war-engine", "A war engine"), ul("They cannot move At the Double! or Charge!", "While moving they treat Obstacles as Blocking Terrain, unless they have Yielding.", "Their range is 48\" unless their entry says otherwise.", "All Combat attacks against them count as attacks in the <b>rear</b> (x3).")),
    s("Individuals", 35, 1, pic("type-hero-foot", "A lone hero"), ul("Unless Engaged, they may pivot to face any way for free before getting an order.", "Shooting at them is at an extra <b>-1</b> to hit.", "They do not double or treble their own attacks in the flank or rear, except against War Engines (still x3). Enemies still double and treble against them.", "A unit that is not an Individual, Engaged only with Individuals, passes its Withdraw! test automatically.")),
]

SR = [
    ("Aura (n)", 37, "Gives the rule or bonus in brackets to the unit and all friends within 6\". It may be limited to a named unit or Trait, or have a longer range. Auras of the same type do not add up. Combat and ranged rules count if the unit is in the Aura when it attacks, and extra attacks are added before doubling for flank or rear. Movement rules count if it is in the Aura when it starts to move."),
    ("Crushing Strength (n)", 37, "+n when rolling to damage in Combat."),
    ("Feint", 37, "Withdraws! without a Nerve test. If it is not Wavering afterwards, it may then Change Facing!"),
    ("Fly", 37, "On any order but Withdraw!, it moves and pivots over anything, as long as it ends clear of units and Blocking Terrain. Its charge is only Hindered if it starts or ends in or touching Difficult Terrain or an Obstacle."),
    ("Headstrong", 37, "If it starts its Turn Wavering, roll a die before giving it an order: on 4+ it is no longer Wavering."),
    ("Individual", 35, "May pivot for free before its order unless Engaged. Shooting at it is at an extra -1. Its own attacks are not doubled or trebled in the flank or rear, except against War Engines. Other units Engaged only with Individuals Withdraw! without a test."),
    ("Inspiring", 37, "If this unit or a friend within 6\" gets a Wavering or Rout result, also when Withdrawing, that Nerve test must be re-rolled. The second result stands. It may be limited to certain units."),
    ("Iron Resolve (n)", 37, "When it is Steady after a Nerve test, it regains n damage, to a maximum of 3."),
    ("Leaper", 38, "Counts as 1 Height taller when drawing line of sight from it."),
    ("Pathfinder", 38, "May move At the Double! through Difficult Terrain as if it were open."),
    ("Phalanx", 38, "Cavalry, Large Cavalry and units with Fly that charge its front are Hindered."),
    ("Piercing (n)", 38, "+n when rolling to damage with ranged attacks."),
    ("Rampage (n)", 38, "n extra attacks against Infantry, Heavy Infantry, Cavalry or War Engines. If it fights several of them, all extra attacks go at one."),
    ("Strider", 38, "Its charges are never Hindered by Difficult Terrain or Obstacles."),
    ("Very Inspiring", 38, "Inspiring with a range of 9\". Rules that affect Inspiring affect this too."),
    ("Vicious", 38, "Re-roll natural 1s to damage. It may be limited to one phase, such as Vicious (Combat)."),
    ("Wild Charge (n)", 38, "+n\" to its charge range, after doubling its Speed. If n is a die roll, roll after giving the order. If the target is then out of range, give the unit another order, but not a charge at someone else."),
]
SR = sorted(SR + [(n, "", x) for n, x in SR_ADV], key=lambda x: x[0].lower())
MISSING = missing()


def special():
    out = [
        s("How special rules work", 36, 1, ul("A rule may be limited to a phase or to certain targets, such as Elite (Ranged) or Vicious (Combat - Monsters only).", "Having the same rule twice does nothing extra. With two different (n) values, choose which one to use.", "A bonus written (+n) adds to the value the unit has, or gives the rule at that value if it does not have it."), faq("A rule for \"friendly units\" does not include the unit itself, unless it says so as Aura does.", "Rules such as Brutal (2) and Brutal (+1) add up to Brutal (3).")),
        s("Traits", 36, 2, p("Traits are keywords. They do nothing on their own, but other rules, spells and orders may only work on units with a certain Trait."))]
    out += [s(n, pg, 2, p(t)) for n, pg, t in SR]
    out.append(s("Rules still missing", "", 1, p("The mini rulebook and the army lists name <b>" + "</b>, <b>".join(MISSING) + "</b>, but none of the sources the app has explains them.")))
    return out


MAGIC_A, COMMAND, SCEN = chapters(s, p, ul, ol, tbl)
MAGIC = [
    s("Casting spells", 39, 1, p("Spells are ranged attacks and follow the same rules, with these differences. A unit casts only one spell, or makes one other ranged attack, each Turn."), ul("Roll the number of dice in the spell's (n), not the caster's Attacks.", "Spells hit on <b>4+</b> and ignore every to-hit modifier, cover included.", "A <b>Magical Missile</b> also hits on 4+, but modifiers do apply.", "A Devastated caster halves the (n) of its Magical Missiles.", "<b>Friendly</b> spells only target friends, and the caster itself only if <b>Self</b> is listed.", "Units in Combat cannot be targeted, unless the spell has <b>CC</b> (Combat Casting).", "<b>[U]</b> marks a unique spell: only one in an army."), pic("spell-tokens", "Spell tokens"), faq("Spellward affects every spell, Magical Missiles too.")),
]

ARMY = [
    s("Choosing an army", 40, 1, p("Agree a points limit, such as 2,000. Pick a faction and choose units from its army list without going over. Units come in five categories: Core, Auxiliary, Specialist, Support and Commander (Champions and Warlords).")),
    s("Army structure", "", 1, p("Since the <b>Arrogance</b> book (December 2026) the whole army follows one table. There are no Battalions any more."), tbl(["Category", "How many"], [["Core", "2 or more"], ["Auxiliary", "1 per Core unit"], ["Specialist", "1 per Core unit"], ["Support", "1 per 2 Core or Specialist units"], ["Commander", "1 or more, 1 per 2 Core or Specialist units"], ["Warlord", "1 per full 1,000 points. It also counts as a Commander."]])),
    s("Limits in square brackets", "", 1, tbl(["Limit", "Meaning"], [["[R]", "One per 1,000 points, or part of it. A 2,000 point army may have two."], ["[U]", "Once in the whole army. Unique units cannot carry an artefact."], ["[0]", "Not allowed, unless your General or another rule changes the limit."]]), p("How [0] works is read from the army lists, where some Generals turn it into [U] or [R].")),
    s("Your General", "", 1, p("If the army has Warlords, one of them is the <b>General</b>. The General rolls one more command die, gives Command Orders up to 15\" away, and brings the <b>General's Influence</b> written in its entry, such as an Aura or other limits for some units. Other Warlords do not get this.")),
    s("Formations", "", 1, p("A formation is a small group of units that comes with one Commander for a set price. It is unique and counts as the number of choices its entry says. Its units keep their own stats and act on their own in the game. In the army builder, formations stand at the top of Add Units.")),
    s("Themes", "", 2, p("Some units, mostly Commanders, change the category of another unit, so you can build a themed army. The builder does this for you.")),
    s("Battalions, the older rule", 40, 2, p("The 4th edition rulebook built armies from Battalions: 2 or more Core, 1 Auxiliary per Core, up to 4 Specialist (1 per Core), up to 4 Support and 1 to 4 Commanders (each 1 per 2 Core or Specialist), with one Warlord. A next Battalion needed 4 Core units in every earlier one. Arrogance replaced this.")),
]

GAME = [
    s("Set up the table", 41, 1, p("Games of 2,000 points are played on 6'x4'. For the starter armies use 3'x3' or 4'x4'. Place about 6 pieces of terrain in a small game and 8 to 12 on 6'x4', or let a third person do it, and agree the type and height of each.")),
    s("Deployment", 41, 1, p("Roll off. The winner picks a long table edge and places one unit on that side, <b>more than 12\" from the centre line</b>. The other player does the same on the other side. Take turns until every unit is down."), pic("deployment", "Deployment zones on both sides of the table")),
    s("First Turn", 41, 1, p("Roll off again. The winner takes the first Turn or gives it away.")),
    s("Length of the game", 41, 1, p("Each player takes <b>six</b> Turns. At the end of Round 6 the player who went second rolls a die: on 1-3 the game ends, on 4-6 play one more Round. You may also agree another number of Turns or a time limit.")),
    s("Winning", 41, 1, p("<b>Starter game</b> (mini rulebook): the player with the most units left on the table wins. If it is a tie and only one player still has their Hero, that player wins. Otherwise it is a draw.", "<b>Standard game</b> (full rules): add up the points of the enemy units you Routed. You win if you are ahead by at least <b>10%</b> of the size of the game, such as 200 points in a 2,000 point game. Otherwise it is a draw. Play uses this one.")),
]

BASEFAQ = [
    s("What this chapter holds", "", 1, p("From Mantic's <b>FAQ and Errata v1.2</b> (11 December 2026). Answers about rules in the mini rulebook are already in the chapters above. Here are the answers about rules from the full books, and the corrections to units, kept for when those units are added.")),
    s("Command Orders", "", 2, ul("A Command Order can be issued at any point of a unit's move, but not in the middle of a pivot. This goes for the unit giving it and the unit getting it.", "Each commander may issue its order at its own moment in the phase.", "\"Units charging this Turn only\" covers a unit about to charge, charging or that has already charged this Turn, so a Combat bonus still counts in the Combat Phase.")),
    s("Yielding units", "", 2, ul("Routing every enemy except a Yielding one still lets a unit make a post-combat order. It must end clear of the Yielding unit.", "A withdrawing unit may ignore an enemy Yielding Hero if it moves completely past it. If it would end on top of it, it is Routed.", "A unit that Halted! and Routed a Yielding unit in its flank or rear may move Forward!, but cannot charge another unit with that move. The Yielding unit must have been in its front.", "When charging through a Yielding Hero only the final position must be clear.", "If Forward! starts a new Combat, a new Nerve test is taken. Units that already attacked this Turn do not attack again.")),
    s("Special rules and spells", "", 2, ul("<b>Regeneration</b> is rolled right after giving the order, so before a Withdraw! test.", "<b>Mindthirst</b> and <b>Dread</b> work on Withdraw! tests.", "<b>Crystal Pendant of Retribution</b> goes off when the unit is Routed by a Withdraw! test. The player whose Turn it is rolls. It also works together with Last Breath.", "<b>Host Shadowbeast</b> may be cast on the caster itself, if it is one of the listed types.", "<b>Chain Lightning</b> has a first and a second target only. The jump comes from the first target's centre-point.", "<b>Seed of Distrust</b>: a unit loses Strider from the moment it comes within range, but keeps any extra movement.", "A <b>flying charge</b> only needs its final position to be clear.", "<b>La'theal</b> cannot use Crone Leech on herself.", "<b>Objective Markers</b> are checked at the end of the game unless the scenario says otherwise.")),
    s("Unit corrections: Arrogance", "", 1, tbl(["Unit or rule", "Page", "Correction"], [
        ["Dragon Fire Team", 164, "Has the [R] limit"], ["High Paladin on Dragon", 168, "General's Influence Command Projection is 18\", not 15\""], ["Berserker Lord on Giant Brock", 172, "General's Influence: Regiments of Berserker Brock Riders in this army are Core"], ["Air Elementals", 174, "Has the [R] limit"], ["Master Hunter", 175, "Gains Inspiring"],
        ["Abyssal Warlord", 186, "Command Projection (15\") replaces Demonic Will, 170 points, General's Influence Command Projection (18\")"], ["Mau'ti-bu-su", 186, "Whispers of Wickedness costs +10 points"], ["Mawbeast Packs", 189, "Height 2"], ["Sergeant", 194, "Seasoned Stalwarts gives Me 3+"], ["KoM Mammoth", 198, "Type is Titan, not Mon/Cht"], ["The Captain", 199, "Remove \"[U] Dogs of War companies instead have the [R] limitation\""],
        ["For Talannar!", 204, "Correct name of the Command Order"], ["Ogres Paymaster", 209, "The chariot option loses Nimble"], ["Krudger", 213, "General's Influence gives Command Affinity (Skull Pole)"], ["Ember Sprites", 217, "Have the Swarm Trait"], ["Clan Lord on Fire Drake", 218, "The Lord of Thunder is Aura (Brutal (+1) - Rhinosaur Cavalry only)"], ["Trawling", 220, "Target number is 4+"], ["Crokker's Guard", 221, "Sh is -"],
        ["Fear the Darkness", 224, "Gives Dread and Mindthirst until the start of the unit's next Turn"], ["Maelstrom of Darkness", 224, "18\", CC, Blast (D3), Piercing (1)"], ["Crone Hag", 226, "\"Bound Reapers Regiments are Core\" belongs to General's Influence"], ["Corsair Wranglers", 227, "Gain the Cronebound Trait"], ["Bound Butchers", 227, "Core, with the [R] limit"], ["Twilight Assassin", 227, "Loses Feint"], ["Voidtouched Mutants and Weavers", 227, "Have the Voidtouched Trait"], ["Void Captain", 228, "The Void Skiff option has Sh 4+"],
        ["Revenants", 230, "New free option: Crushing Strength (1) and De 4+"], ["Lionsnarl Prideleader", 233, "Type is Hero/Lrg Cav"], ["Witch Hunter", 234, "The mount changes the type to Hero/Lrg Cav"]])),
    s("Full rulebook corrections", "", 1, p("Arrogance replaces some of these, such as the Yielding rule."), tbl(["Rule or unit", "Page", "Correction"], [
        ["Wrap-around", 23, "Only for a unit Engaged with a single enemy, on its own front facing"], ["Yielding", 47, "If a unit Routs a Yielding unit in its front and its Forward! move reaches another enemy, that is a successful charge against the facing its move started in, if possible, otherwise the facing it touches"], ["Terrain key", 65, "Flat Difficult Terrain is the pond (Height 0), Difficult Terrain is the crop field"], ["Unit Strength", 67, "A different value is listed as Unit Strength (n)"],
        ["Loot Counters", 68, "Speed drops to 5 while carrying (unless already lower), and Wind Blast, Enthral and Surge cannot move the unit. From Round 2 a unit ending a phase of its own Turn on or touching a counter may pick it up if no enemy touches it. Counters fully in your own Deployment Zone from Round 1. A unit that Withdraws! drops them. Individuals may carry them, but may then only Halt! or Change Facing!"],
        ["Protect and Raze", 69, "Last point says Objective Markers"], ["Bulldog", 73, "Scores like Push (page 71)"], ["The Hellfane", 93, "Rampage (6 - Combat)"], ["Steel Juggernaut", 108, "Hero/Lrg Inf, Unit Strength (1)"], ["Mage", 117, "Bane Chant (2) +20, Heal (4) +20, Hex (3) +15, Lightning Bolt (5) +30, Mind Fog (2) +15, Surge (8) +30, Wind Blast (6) +20"],
        ["Archfiend, Lord of Lies", 142, "Iron Resolve (1)"], ["Goblin Blaster", 148, "Blast (D6 - Combat)"], ["Mawpup Launcher", 149, "May target a friend with the Green Horde Trait, even if Engaged. Any hit gives it Vicious (Combat) until the end of the Turn instead of damage"], ["Grupp Longnail", 151, "Blast (D3 - Combat)"], ["Voidlurker", 166, "Hero/Titan"], ["Half Elf Berserkers", 171, "Troops and Regiments have Iron Resolve (1)"], ["Clarion", 176, "Aura (Iron Resolve (+1))"], ["Red Goblin Blaster", 182, "Blast (D6 - Combat)"],
        ["Thonaar", 194, "Is an Individual"], ["Scudku-Z'Luk", 203, "No Spellcaster Trait"], ["Wranglers", 206, "Heavy Infantry"], ["Voidtouched Weavers", 206, "Core"], ["Bound Phantoms", 207, "Heavy Infantry"], ["The Terror", 208, "Has the Cronebound Trait"], ["La'theal Voidheart", 210, "50mm base"], ["Captain on Void Skiff", 211, "Has Fly"], ["Mikayel", 211, "Iron Resolve (1)"]])),
    s("Invasion and Fracture corrections", "", 1, tbl(["Unit or rule", "Page", "Correction"], [
        ["Wild Lancers, Juggers, Wild Runners", "97-99", "Troops and Regiments have Iron Resolve (1)"], ["Feastmaster", 102, "Throwing Cleavers: 12\", Piercing (1)"], ["Muster Captain on Winged Aralez", 102, "Iron Resolve (1)"], ["Ylatar", 120, "Aura (Iron Resolve (+1))"], ["Riverguard option", 131, "Swap two-handed weapons for Javelins (12\", Sh 4+, Piercing (1)), losing Crushing Strength (1), for +50/+60 points"],
        ["Tidal Swarm", 132, "Sp 5, Me 5+, Sh -, De 2+, Att 12, Ne 12+, Height (1), Scout"], ["Naiad Envoy", 135, "100 points"], ["Naiad Centurion", 136, "Has Inspiring"], ["Green Rage (Fracture, Orcs)", 166, "The Command Order keeps the wording of the Rulebook"]])),
]


def kow_rules():
    return {"v": "Kings of War, 4th edition", "g": [], "c": [
        {"t": "Getting Started", "s": START},
        {"t": "Units", "s": UNITS},
        {"t": "Arcs and Line of Sight", "s": ARCS},
        {"t": "Rounds and Turns", "s": ROUND},
        {"t": "Movement Phase", "s": MOVE},
        {"t": "Terrain", "s": TERRAIN},
        {"t": "Ranged Phase", "s": RANGED},
        {"t": "Combat Phase", "s": COMBAT},
        {"t": "Nerve", "s": NERVE},
        {"t": "War Engines and Individuals", "s": OTHER},
        {"t": "Special Rules", "s": special()},
        {"t": "Magic", "s": MAGIC + MAGIC_A},
        {"t": "Command Orders", "s": COMMAND},
        {"t": "Army Building", "s": ARMY},
        {"t": "Playing a Game", "s": GAME},
        {"t": "Scenarios and Objectives", "s": SCEN},
        {"t": "Siege (Beta)", "s": siege(s, p, ul, ol, tbl, pic)},
        {"t": "FAQ and Errata v1.2", "s": BASEFAQ}]}


if __name__ == "__main__":
    import os, re, json
    r = kow_rules()
    used = set(re.findall(r"images/kow4/([\w-]+)\.webp", json.dumps(r)))
    have = {f[:-5] for f in os.listdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "images", "kow4"))}
    print(sum(len(c["s"]) for c in r["c"]), "sections, missing pictures", used - have, "unused", have - used)
