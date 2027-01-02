SR_ADV = [
    ("Blast (n)", "Each attack that hits causes n hits instead of one. Then roll to damage for every hit."),
    ("Brutal (n)", "When you test the Nerve of an enemy in Combat with units that have Brutal, add the highest n to the roll. It cannot be used together with Dread on the same unit: choose one."),
    ("Cloak of Death", "In the Movement Phase, after this unit has carried out its order, every enemy unit within 6\" takes 1 damage, with no Nerve test. A unit only suffers from one Cloak of Death per Turn."),
    ("Dread", "Enemy units within 6\" have -1 Nerve. Several sources do not add up. On the same unit you must choose between Dread and Brutal, and between Dread and Shattering."),
    ("Duellist (n)", "n extra attacks in Combat against an enemy Hero. If it fights several, all extra attacks go at one. No extra attacks if that Hero has Duellist too."),
    ("Elite", "Re-roll every natural 1 to hit. It may be limited to one phase, such as Elite (Ranged)."),
    ("Ensnare", "Combat attacks against its front are at an extra -1 to hit."),
    ("Fearless", "On a Nerve test it treats Wavering as Steady."),
    ("Frostbite", "If this attack causes any damage, the target is Frozen: -1 Speed until the end of its next Turn. A unit can only be Frozen once at a time, and Frozen does nothing to a unit with Speed 4 or less."),
    ("Height (n)", "The unit's height is n instead of the normal height of its type."),
    ("Indirect", "Cannot target units within 12\", but ignores the -1 for cover."),
    ("Lifeleech (n)", "After rolling to hit and damage in Combat, it regains 1 damage for each damage it caused, up to n."),
    ("Nimble", "One extra pivot of up to 90 degrees while carrying out a Charge! order."),
    ("Radiance of Life", "In the Movement Phase, after this unit has carried out its order, it and all friends within 6\" remove 1 damage. A unit only gains from one Radiance of Life per Turn."),
    ("Rallying", "Friends within 6\" have +1 Nerve. Several sources do not add up."),
    ("Regeneration (n)", "Once per Turn, just before carrying out its order, roll a die for each damage on it. Each n or more removes 1 damage."),
    ("Reload", "It can only use ranged attacks if it got a Halt! order in the Movement Phase before."),
    ("Retaliate!", "If it starts its Turn Engaged with two or more enemies, it has Crushing Strength (+1) in that Combat Phase on the attacks it makes against one of them. It can never Withdraw!"),
    ("Scout", "After set-up and before the first Turn, the unit may make one Advance! order. If both armies have Scouts, roll off: the winner decides who moves one first, then take turns. Only then roll for the first Turn."),
    ("Shambling", "It cannot move At the Double!, and only makes one pivot, not two, when it Advances!"),
    ("Shattering (n)", "If its ranged attacks damage a unit, add n to that unit's Nerve test at the end of the Ranged Phase. It cannot be used together with Dread on the same unit: choose one."),
    ("Slayer (n)", "n extra attacks against Large Infantry, Large Cavalry or Monsters. If it fights several of them, all extra attacks go at one."),
    ("Spellward", "Every spell aimed at it, by friend or enemy, is at -1 to hit. A natural 6 still hits."),
    ("Stealthy", "Enemy ranged attacks against it are at an extra -1 to hit."),
    ("Thunderous Charge (n)", "If it charged into this Combat this Turn, +n when rolling to damage, on top of Crushing Strength. Lost when the charge was Hindered."),
    ("Yielding", "Friends and enemies may ignore it when moving and shooting, as if it was not there, even when Engaged with it. They must still end their move clear of it. If your units Rout a Yielding unit in their front and a Forward! move then reaches another enemy, that is a successful charge. It is Hindered if the move crossed Difficult Terrain or an Obstacle."),
    ("Assassinate", "Its attacks against enemy Heroes have Blast (2 - Combat) and Crushing Strength (2)."),
    ("Battle Presence (rule)", "Other friendly units have the rule in brackets while they fight in the same Combat as this unit. If a Trait is named, only units with that Trait."),
    ("Mindthirst", "If this unit gets a Wavering or Rout result while an enemy with Inspiring or Very Inspiring is within 12\", also when Withdrawing, the Nerve test must be re-rolled. The second result stands."),
    ("Big Shield (n)", "+n Defence against attacks on its front facing, at range and in Combat. Without a number, its Defence there counts as 6+."),
    ("Command Affinity (order)", "+1 to the dice when it gives the named Command Order."),
    ("Command Projection (n)", "It may give Command Orders to units up to n\" away instead of 12\". Your General has Command Projection (15\")."),
    ("Command Specialist", "It rolls one more die when it gives a Command Order. Your General has it."),
    ("Deadly Blow", "Each natural 6 when rolling to damage causes 2 damage instead of 1. It may be limited to one phase."),
    ("Redeploy (n)", "After both armies are deployed and before Scouts move, it may take up to n friendly units, itself included, off the table and place them again in your deployment zone. Redeploy (Self) only works on the unit itself. (Our reading of reviews of this edition; check it against your book.)"),
    ("Strategist", "It may give two Command Orders in each of your Turns instead of one."),
    ("Sustained Attack", "Each natural 6 to hit counts as two hits. It may be limited to one phase, such as Sustained Attack (Ranged)."),
]

ORDERS = {
    "Tenacity!": {"k": "tenacity", "t": "The unit may re-roll one failed die to hit in Combat this Turn, but not of an attack with Blast."},
    "Tactical Retreat!": {"k": "retreat", "t": "If the unit gets a Back! order it may move up to its full Speed, without pivoting. Not for a unit that carries a Loot counter."},
}

LIBRARY = [
    ["Alchemist's Curse", [[2, 40], [4, 50]]], ["Barkskin", [[5, 25]]], ["Bastion", [[2, 25], [3, 35]]], ["Blizzard", [[3, 40], [4, 50]]], ["Bloodboil", [[0, 30]]], ["Celestial Restoration", [[2, 25], [3, 35]]],
    ["Host Shadowbeast", [[5, 20], [8, 30]]], ["Martyr's Prayer", [[3, 15], [5, 25]]], ["Mind Fog", [[3, 15], [4, 20]]], ["Scorched Earth", [[2, 20], [3, 30]]], ["Veil of Shadows", [[3, 30], [4, 35]]], ["Wither and Perish", [[2, 25], [3, 35]]]]


def sp(n, r, k, t, **o):
    return dict({"n": n, "r": r, "k": k, "t": t}, **o)


SPELLS = [
    sp("Alchemist's Curse", 12, "mm", "Piercing (4). Add the target's Defence to the number of dice.", d=1, pi=4, acid=1),
    sp("Bane Chant", 12, "friend cc", "If any hit is scored, the unit has Crushing Strength (+1) for the rest of the Turn. Several castings do not add up."),
    sp("Barkskin", 12, "friend self cc", "Hits on the target's Defence instead of 4+. Each hit puts a Barkskin token on it. When it would take damage, it loses tokens first, one for each damage. Losing a token is not damage, so it causes no Nerve test. Tokens left at the start of the caster's next Turn are removed."),
    sp("Bastion", 12, "friend self cc", "If any hit is scored, the unit has +1 Nerve and Rallying until the start of its next Turn."),
    sp("Blizzard", 30, "mm", "Blast (D3), Frostbite, Piercing (1).", d=1, pi=1, bl="D3", fb=1),
    sp("Bloodboil", 12, "mm", "Piercing (1). Roll as many dice as the target has damage.", d=1, pi=1, blood=1),
    sp("Celestial Restoration", 36, "friend cc indirect", "Blast (D3). Every hit removes 1 damage from the target. The dice to hit can never be re-rolled.", bl="D3", noel=1),
    sp("Drain Life", 6, "cc", "Piercing (1). For each damage caused, remove 1 damage from the caster or from one friend within 6\" of the caster. Cast into a Combat it causes no Nerve test at the end of the Ranged Phase.", d=1, pi=1),
    sp("Enthral", 18, "", "Each hit pulls the enemy 1\" towards the caster's side: straight forward if the caster is in its front arc, sideways if in a flank arc, backward if in its rear arc. It stops just short of enemies, and at Blocking Terrain and friends. No effect on Speed 0."),
    sp("Fireball", 12, "mm", "Blast (D3), Shattering (1).", d=1, bl="D3", sh="1"),
    sp("Heal", 12, "friend self cc", "Remove 1 damage for each hit."),
    sp("Hex", 30, "", "If any hit is scored, the enemy is Hexed until the end of its next Turn: it takes 2 damage for each hit it scores with a spell, with no Nerve test."),
    sp("Host Shadowbeast", 12, "friend self cc", "Only on Hero/Inf and Hero/Cav, the caster included, even when Engaged. Until the start of the caster's next Turn the target has 1 extra attack in Combat for each hit. Roll these apart: they hit on 3+ with Crushing Strength (3), are never doubled or trebled, and nothing else changes them. Several castings do not add up."),
    sp("Icy Breath", 12, "mm", "Frostbite.", d=1, fb=1),
    sp("Life Awakening", 18, "terrain", "Forces of Nature only. The target is a piece of Difficult Terrain, not a unit. If any hit is scored, each friendly unit in or touching it gets one Barkskin token. For each hit, each enemy unit in or touching it takes one Piercing (2) hit, even if Engaged. These hits are never against its front. Engaged units take no Nerve test for this damage at the end of the Ranged Phase."),
    sp("Lightning Bolt", 24, "mm", "Piercing (1).", d=1, pi=1),
    sp("Maelstrom of Darkness", 18, "cc", "Twilight Kin only. Blast (D3), Piercing (1). Cast into a Combat it causes no Nerve test at the end of the Ranged Phase.", d=1, bl="D3", pi=1),
    sp("Martyr's Prayer", 12, "friend cc", "Each hit moves 1 damage from the target to the caster. The caster takes no Nerve test for it."),
    sp("Mind Fog", 36, "", "Shattering (D3). If any hit is scored, the target takes a Nerve test at the end of the Ranged Phase, damaged or not.", sh="D3"),
    sp("Scorched Earth", 18, "", "If any hit is scored, the target's charges in its next Turn are Hindered, and it cannot use Strider or Pathfinder in that Turn."),
    sp("Slime them!", 12, "mm", "Trident Realm of Neritica only. It does no damage. Until the end of the target's next Turn each hit gives it -1 Speed, to no less than 3, and it does not have Fly. It does not add up with Frostbite."),
    sp("Steppe Storm", 18, "cc", "Ogres only. If any hit is scored, the enemy re-rolls every natural 6 it rolls to hit with ranged attacks and in Combat, until the end of its next Turn. The second result stands."),
    sp("Surge", 12, "friend", "Only on units with Shambling. Each hit moves the unit 1\" straight forward, without Fly. It stops at friends and Blocking Terrain. Reaching an enemy counts as a successful charge on the facing it touches, Hindered if it crossed Difficult Terrain or an Obstacle. The charged unit then takes no Nerve test for damage from this Ranged Phase. If there is no room to line up, it stops without being Engaged. No effect on Speed 0, or on a unit that Withdrew this Turn."),
    sp("The Dark Pit", 12, "cc", "Forces of the Abyss only. No line of sight needed. If any hit is scored, place a 40mm marker within 12\" of the caster, clear of all units. It has Dread and Cloak of Death against enemies of the caster, and the Cloak works at once. Units move over it as open ground. Remove it at the start of the caster's next Turn."),
    sp("Veil of Shadows", 0, "self only", "If any hit is scored, the caster has Aura (Stealthy) until the start of its next Turn."),
    sp("Weakness", 24, "cc", "If any hit is scored, the enemy is at -1 to damage until the end of its next Turn. A natural 6 still damages. Several castings do not add up."),
    sp("Whispers of Wickedness", 24, "cc", "Forces of the Abyss only. If any hit is scored, every command die rolled for a Command Order to this enemy is at -1 until the start of the caster's next Turn."),
    sp("Wind Blast", 18, "", "Each hit pushes the enemy 1\" away from the caster's side: straight back if the caster is in its front arc, sideways if in a flank arc, forward if in its rear arc. It stops just short of enemies, and at Blocking Terrain and friends. No effect on Speed 0."),
    sp("Wither and Perish", 12, "cc", "Blast (D3). If any hit is scored, the target is also at -1 to damage until the end of its next Turn, not adding up with Weakness. Cast into a Combat it causes no Nerve test at the end of the Ranged Phase.", d=1, bl="D3"),
]
for _s in SPELLS:
    for _l in LIBRARY:
        if _l[0] == _s["n"]:
            _s["lib"] = _l[1]


def art(n, p, t, only="", hero=0, **fx):
    o = {"n": n, "p": p, "t": t, "fx": fx}
    if only:
        o["only"] = only
    if hero:
        o["hero"] = 1
    return o


ARTS = [
    art("Blade of Slashing", 5, "Re-roll one failed die each time the unit rolls to hit in Combat.", add=["Blade of Slashing"]),
    art("Brew of Haste", 20, "+1 Speed.", sp=1),
    art("Mead of Madness", 15, "Wild Charge (+1).", add=["Wild Charge (+1)"]),
    art("Fire-Oil", 5, "Crushing Strength (+1) and Piercing (+1) against units with Regeneration.", add=["Crushing Strength (+1 vs Regeneration)", "Piercing (+1 vs Regeneration)"]),
    art("Healing Brew", 5, "Once per game, when it gets a movement order, roll a die: on 1-3 it regains 1 damage, on 4-6 it regains 2.", add=["Healing Brew"]),
    art("Liliana's Tear", 5, "Dread, Shattering and Brutal do not affect the unit.", add=["Liliana's Tear"]),
    art("Mace of Crushing", 5, "Re-roll one failed die each time the unit rolls to damage in Combat.", add=["Mace of Crushing"]),
    art("War-Bow of Kaba", 5, "Ranged attack: 24\", Att 1, hits on 4+, Piercing (1).", add=["War-Bow of Kaba: 24\", Att: 1, Sh: 4+, Piercing (1)"]),
    art("Dwarfen Ale", 10, "Headstrong.", add=["Headstrong"]),
    art("Hann's Sanguinary Scripture", 10, "Lifeleech (+1).", add=["Lifeleech (+1)"]),
    art("Aegis of the Elohi", 15, "Iron Resolve (+1).", add=["Iron Resolve (+1)"]),
    art("Chalice of Wrath", 25, "Retaliate!", add=["Retaliate!"]),
    art("Helm of Confidence", 15, "Inspiring, only for the unit itself.", add=["Inspiring (Self)"]),
    art("Orb of Towering Presence", 15, "+1 Unit Strength. Not for units with Individual or Fly.", "nif", add=["Orb of Towering Presence"]),
    art("Pipes of Terror", 15, "Brutal (+1).", add=["Brutal (+1)"]),
    art("Sir Jesse's Boots of Striding", 15, "Once per game, Pathfinder and Strider until the end of the Turn.", add=["Sir Jesse's Boots of Striding"]),
    art("Staying Stone", 15, "+1 Nerve.", nep=1),
    art("Hammer of Measured Force", 20, "In Combat it always damages on 4+, whatever the modifiers.", add=["Hammer of Measured Force"]),
    art("Sacred Horn", 20, "The range of the unit's Aura becomes 9\".", add=["Sacred Horn"]),
    art("Blessing of the Gods", 25, "Elite.", add=["Elite"]),
    art("Chant of Hate", 25, "Vicious.", add=["Vicious"]),
    art("The Scrying Gem", 25, "When your opponent starts to deploy, they must place D3+1 units instead of one.", add=["The Scrying Gem"]),
    art("Diadem of Dragonkind", 30, "The Fireball (4) spell, or +2 to the Fireball the unit already has.", spell=["Fireball", 4, 2]),
    art("Crystal Pendant of Retribution", 35, "When the unit is Routed, every unit touching it takes 2D6 hits with Piercing (3), with no Nerve test. Not for Individuals.", "ni", add=["Crystal Pendant of Retribution"]),
    art("Brew of Strength", 40, "Crushing Strength (+1).", add=["Crushing Strength (+1)"]),
    art("Brew of Sharpness", 45, "+1 to hit in Combat.", add=["Brew of Sharpness"]),
    art("Darklord's Onyx Ring", 5, "Once per game, Regeneration (4+), at the start of the first Turn the Hero has damage.", "ic", 1, add=["Darklord's Onyx Ring"]),
    art("Ej Periscope", 5, "Leaper.", "i", 1, add=["Leaper"]),
    art("Amulet of the Fireheart", 15, "Once per game, right after casting a spell, the Hero may cast a second, different one.", "", 1, add=["Amulet of the Fireheart"]),
    art("Axe of the Giant Slayer", 15, "Slayer (D3) in Combat.", "ic", 1, add=["Slayer (D3)"]),
    art("Crown of the Wizard King", 15, "+6\" range on the Hero's spells that target friends.", "", 1, add=["Crown of the Wizard King"]),
    art("Mournful Blade", 15, "Duellist (D3).", "ic", 1, add=["Duellist (D3)"]),
    art("Scythe of the Harvester", 15, "Rampage (D3) in Combat.", "ic", 1, add=["Rampage (D3)"]),
    art("Torc of Command", 15, "The Hero's Command Orders reach 18\" instead of 12\".", "", 1, add=["Torc of Command"]),
    art("Trickster's Wand", 15, "The Hex (2) spell.", "", 1, spell=["Hex", 2, 0]),
    art("Banner of Command", 20, "One more die when rolling for the Hero's Command Orders.", "", 1, add=["Banner of Command"]),
    art("Blade of the Beast Slayer", 20, "Crushing Strength (+1) against Large Infantry, Large Cavalry and Monsters.", "", 1, add=["Crushing Strength (+1 vs Large Infantry, Large Cavalry and Monsters)"]),
    art("Boots of the Seven Leagues", 20, "Scout.", "ic", 1, add=["Scout"]),
    art("Tome of Darkness", 20, "The Surge (5) spell, or +3 to the Surge the Hero already has.", "", 1, spell=["Surge", 5, 3]),
    art("Zephyr Crown", 20, "The Wind Blast (5) spell, or +3 to the Wind Blast the Hero already has.", "", 1, spell=["Wind Blast", 5, 3]),
    art("Shroud of the Saint", 25, "The Heal (3) spell, or +2 to the Heal the Hero already has.", "", 1, spell=["Heal", 3, 2]),
    art("Wings of Honeymaze", 25, "Fly, but -1 Defence, to no less than 2+.", "i", 1, add=["Fly"], dep=-1),
    art("The Boomstick", 30, "The Lightning Bolt (3) spell, or +2 to the Lightning Bolt the Hero already has.", "", 1, spell=["Lightning Bolt", 3, 2]),
    art("Inspiring Talisman", 30, "Inspiring.", "", 1, add=["Inspiring"]),
]
ONLY = {"": "", "i": "Infantry only", "ic": "Infantry and Cavalry only", "ni": "not for Individuals", "nif": "not for Individual or Fly"}


def spell_rows():
    out = []
    for x in SPELLS:
        k = x["k"]
        tags = ["Self"] if k == "self only" else [str(x["r"]) + '"'] + [v for t, v in (("mm", "Magical Missile"), ("friend", "Friendly"), ("self", "Self"), ("cc", "CC"), ("indirect", "Indirect"), ("terrain", "Difficult Terrain")) if t in k.split()]
        out.append([x["n"], ", ".join(tags), x["t"]])
    return out


def chapters(s, p, ul, ol, tbl):
    lib = [[n, ", ".join((f"({a}) " if a else "") + f"+{b}" for a, b in c)] for n, c in LIBRARY]
    arts = lambda h: [[a["n"], a["p"], a["t"] + (" <i>" + ONLY[a["only"]] + ".</i>" if a.get("only") in ("i", "ic") else "")] for a in sorted([a for a in ARTS if bool(a.get("hero")) == h], key=lambda a: (a["p"], a["n"]))]
    magic = [
        s("Spells", "", 1, tbl(["Spell", "Range", "Effect"], spell_rows())),
        s("Arcane library", "", 1, p("A unit with the <b>Spellcaster</b> Trait may buy spells from this list as well as those in its own entry. Each is unique [U]: one of each in an army. The number of dice is in brackets, followed by the points."), tbl(["Spell", "Dice and points"], lib)),
        s("Magical artefacts", 40, 1, p("A unit may carry one artefact, paid for with points when you pick your army. Each artefact can only be taken once in an army."), ul("War Engines, Monsters and unique [U] units cannot carry one. Hero/Mon units can.", "Common artefacts are for any other unit, Heroic ones for Heroes only.", "Ranged attacks and spells from an artefact do not gain the unit's own special rules.", "If an artefact only helps some attacks and the unit fights several enemies, share out the attacks first, then say which enemy it is used on.", "Tell your opponent who carries what when you deploy, unless you both agree to keep artefacts hidden.")),
        s("Common artefacts", "", 1, tbl(["Artefact", "Pts", "Effect"], arts(False))),
        s("Heroic artefacts", "", 1, tbl(["Artefact", "Pts", "Effect"], arts(True))),
    ]
    command = [
        s("Giving Command Orders", "", 1, p("Each army list starts with its own Command Orders, which only that army can use. In your Movement Phase every Commander (Champion or Warlord) may try to give <b>one</b> Command Order, at any point, to a friendly unit within <b>12\"</b> that is not a Commander itself. It does not need to see it, and the unit's state does not matter."), p("Roll <b>2D6</b>, or <b>3D6</b> for a Warlord. If any single die scores the order's target number or more, it works."), ul("A unit can only be given one successful Command Order per Turn.", "The effect lasts for its phase or until the end of that Turn, unless it says otherwise.", "An order that adds a ranged attack only helps a unit that is able to make one.")),
        s("Your General", "", 1, p("Your General is the Warlord you choose to lead the army. That Warlord rolls <b>one die more</b> and may give orders to units within <b>15\"</b>."), p("<b>Command Affinity</b> adds 1 to the dice for one named order, and a <b>Strategist</b> may give two orders per Turn.")),
        s("Orders any army has", "", 1, tbl(["Order", "Needs", "Effect"], [[n, {"Tenacity!": "3+", "Tactical Retreat!": "4+"}[n], o["t"]] for n, o in ORDERS.items()]), p("The other Command Orders belong to one army. The builder shows them on the army's page and in the Summary tab.")),
    ]
    scen = [
        s("Three kinds of game", "", 1, ul("<b>Standard game</b>: the simple one in Playing a Game, good for learning.", "<b>Battle scenarios</b>: varied games for competitive play, set up as below.", "<b>Narrative scenarios</b>: games that tell a story.")),
        s("Game sizes", "", 1, tbl(["Size", "Points", "Table", "Also"], [["Ambush", "1,000 or less", "3'x3' or 4'x4'", "No Warlords or Titans. Auxiliary units count as Core. Units limited to [0] become [1]."], ["Standard", "1,001 to 2,999", "6'x4'", ""], ["Legendary", "3,000 or more", "8'x4' or larger", ""]])),
        s("Setting up a battle scenario", "", 1, ol("Agree the points and which advanced rules to use, and pick armies.", "Choose the table. On another size than 6'x4', use fewer objectives.", "Place terrain, or roll a D6 for one of the rulebook's layouts (rulebook page 65, not in the app). A 6'x4' table wants 8 to 12 pieces. Buildings are about 7\"x6\", 6\"x5\" or 8\"x5\". Agree the height and type of each piece.", "Pick or roll the deployment zones: <b>1-2</b> long edges, <b>3-4</b> short edges, <b>5-6</b> corners (rulebook page 66).", "Pick or roll a scenario and place its markers.", "Roll off. The winner picks a zone and places one unit, then take turns until all units are down.", "Roll off again. The winner chooses who has the first Turn.", "Play six Turns each, then roll for a seventh as usual. You may agree another length before you start.")),
        s("Unit Strength", "", 1, p("Many scenarios ask who is stronger in an area."), tbl(["Unit", "Unit Strength"], [["Troop", 1], ["Regiment", 2], ["Horde", 4], ["Monster, Hero/Mon, Mon/Cht", 2], ["War Engine", 1], ["Champion", 1], ["Warlord", 2]]), ul("A Devastated or Wavering unit has half its Unit Strength, rounding down, but at least 1.", "Units with more than 0 are scoring units, those with 0 are not, unless the scenario says otherwise.")),
        s("Objective markers", "", 1, ul("40mm round markers, at least 12\" apart and 3\" from Blocking Terrain. They block neither movement nor LOS.", "At the end of the game you control one if you have a scoring unit within 3\" and the enemy has none. If both do, the higher total Unit Strength within 3\" wins. On a tie it is worth nothing.", "One unit can control several.", "If Blocking Terrain is in the way in the middle of the table, put the marker on the centre line as near the middle as you can, 3\" from the terrain.")),
        s("Loot counters", "", 1, ul("40mm round counters, placed like objective markers.", "From Round 2, a scoring unit that ends a phase of its own Turn on or touching a counter may pick it up, if no enemy touches it. Counters fully in your own deployment zone can be picked up from Round 1. Scout moves do not count.", "While carrying, Speed is 5 at most, and Fly and Wild Charge cannot be used. Wind Blast, Enthral and Surge cannot target the unit.", "It may drop the counters on its own footprint before moving. A unit that Withdraws! drops them.", "If it is Routed in Combat, the enemy shares the counters out among the units touching it. If it is Routed otherwise, they drop where it stood.", "Units that do not score cannot carry them, but standing on one stops the enemy taking it."), '<p class="kow-faq"><b>FAQ v1.2:</b> the limits for Rounds 1 and 2 and dropping on a Withdraw! come from the errata. Individuals may carry Loot, but may then only Halt! or Change Facing!</p>'),
        s("Bluff counters", "", 2, p("40mm markers placed face down and controlled like objective markers. Each player has two worth 0, two worth 1 and one worth 2, and may look at their own at any time.")),
        s("Victory points", "", 1, p("Most scenarios give victory points for objectives. The player with the most at the end wins, and a tie is a draw.")),
        s("Timed games", "", 2, p("Agree the number of Turns and the time for each player, and use a chess clock. For 2,000 points, six Turns and <b>50 minutes each</b> is a good measure."), ul("The clock also runs while you deploy. It stops for the first Turn roll.", "If your time runs out you roll no more dice and give no more orders. Combats still open stay as they are, and your opponent plays on. Or agree that running out of time loses the game at once.", "With a simple stopwatch, allow about 2 minutes per Turn for every 500 points, and about 30 seconds to place each unit.")),
    ]
    return magic, command, scen
