import json, os

def s(t, p, l, h, img=None):
    d = {"m": "", "t": t, "p": "P" + str(p) if p else "", "l": l, "h": h}
    if img:
        d["img"] = img
    return d

def tbl(head, rows):
    return "<table><tr>" + "".join("<th>" + x + "</th>" for x in head) + "</tr>" + "".join("<tr>" + "".join("<td>" + c + "</td>" for c in r) + "</tr>" for r in rows) + "</table>"

def ul(items):
    return "<ul>" + "".join("<li>" + x + "</li>" for x in items) + "</ul>"

INTRO = [
    s("About these rules", "", 1, "<p>This is the first edition <b>Halo: Flashpoint rulebook (2024)</b>, rewritten in short form with every number and table kept. Page numbers point to that book.</p><p class=\"hint\">Mantic released Halo: Flashpoint 1.5 in September 2026. It gathers FAQ answers, adds keywords from later expansions and rebalances some unit cards. Those 1.5 changes are not in this reader.</p>"),
    s("What is Halo?", 3, 1, "<p>It is the year 2560. The Covenant, an alliance of alien races, nearly wiped out humanity before the war ended in 2552, and many human worlds were glassed. A new generation of Spartan super-soldiers now trains in the <b>War Games</b> arena, a simulator that pits teams of Spartans against almost any threat, including each other.</p>" + ul([
        "<b>Spartans</b>: cybernetically and biologically enhanced soldiers in Mjolnir powered armour. Few in number, but humanity's best defence.",
        "<b>UNSC</b>: the United Nations Space Command. Its Navy patrols between colonies and its Marines are the expeditionary force. Spartans work with the Office of Naval Intelligence (ONI).",
        "<b>Forerunners</b>: a vanished species who once ruled the galaxy and were worshipped by the Covenant.",
        "<b>Halo</b>: the Forerunners' network of ringworld weapons."])),
    s("Timeline", 3, 2, tbl(["Year", "Event"], [
        ["2080", "First Diaspora: workers and pioneers settle the Sol system while wars and pollution strain Earth's governments."],
        ["2160", "Interplanetary War: the new UNSC fights separatists on Earth, Mars and around Jupiter. The Unified Earth Government forms afterwards."],
        ["2291", "The Slipspace Drive is invented, making interstellar trips take weeks or months."],
        ["2362", "Domus Diaspora: the great colony fleets leave Sol. Reach, in Epsilon Eridani, becomes the first colony outside Sol."],
        ["2490", "Insurrection: the Outer Colonies push for independence, with years of brushfire war and terrorism."],
        ["2525", "Covenant War: contact with the colony Harvest is lost on 20 April 2525. Over two decades almost every Outer Colony falls."],
        ["2552", "End of the War: Earth is besieged until the Covenant splits into civil war."],
        ["2560", "New Threats: Covenant successor factions and rogue AIs rise; the Spartan ranks grow."]])),
    s("What you will need", 4, 1, "<p>Mantic sells ready-made Fireteams. Painting is optional but encouraged.</p>"),
    s("Bases", 4, 2, "<p>Each model comes with a round base, and the base counts as part of the model. The base decides where the model is for everything (movement, range and so on), even if parts of the model hang over the edge. Do not pose or convert models to gain an advantage. Spartan-sized models use <b>32mm</b> round bases.</p>"),
    s("Dice", 4, 2, "<p>Two kinds of dice are used:</p>" + ul([
        "<b>D8</b>: eight-sided dice for tests. Each die is read on its own (scores are never added). \"A die\" or \"3 dice\" always means d8s.",
        "<b>Command Dice</b>: six-sided dice with symbols, rolled each Round to give orders. The rules say clearly when a Command Die is meant."]) + "<p>Modifiers change how many dice you roll. Work out the total, then roll them all together.</p>"),
    s("Model stats", 5, 1, "<p>Each model's stats are on its <b>Profile Card</b>:</p>" + ul([
        "<b>1. Name</b> at the top.",
        "<b>2. Speed (SP)</b>: two numbers, cubes for an Advance and for a Sprint.",
        "<b>3. Ranged (RA)</b>: score this or more on a die for a success in a Ranged test (shooting, throwing grenades). 4+ means 4, 5, 6, 7 or 8.",
        "<b>4. Fight (FI)</b>: the score needed for a success in a Fight test (close combat in an Assault).",
        "<b>5. Survive (SV)</b>: the score needed for a success in a Survive test, made when attacked or otherwise in danger.",
        "<b>6. Armour (AR)</b>: a fixed value that stops Hits.",
        "<b>7. Health (HP)</b>: when the model has this many wounds or more, it is removed.",
        "<b>8. Keywords</b>: special skills (see Keywords).",
        "<b>9. Energy Shields</b>: how many shields the model has at the start and when it respawns.",
        "<b>10. Weapon Type</b>: the weapons the model carries. The <b>Pick up slot</b> holds one weapon picked up in the arena.",
        "<b>11. Weapon</b> name, <b>12. Range</b> in cubes (\"CC\" means close combat only), <b>13. Armour Piercing (AP)</b>, <b>14. Keywords</b> of the weapon.",
        "<b>15. Tokens</b>: put Wound Markers and Item Tokens here."]), "hf-card.jpg"),
    s("Dice tests", 6, 1, "<p>A test is written as: how many dice to roll, the target number (a stat of the model, or a fixed number) and, in brackets, how many successes are needed.</p>" + ul([
        "<b>(1), (2)...</b>: you need at least that many successes.",
        "<b>(X)</b>: both players roll and compare successes; whoever has more wins. The difference often matters too (for example the number of Hits)."]) + "<p><b>Example 1:</b> a 3 dice Ranged test (1): roll 3 dice, each die equal to or above the Ranged stat is a success, and 1 success is enough (for example to throw a grenade).</p><p><b>Example 2:</b> a 3 dice Fight test (X): roll 3 dice against your Fight stat while the opponent rolls a Survive test. If you score more successes, Hits are caused.</p><p><b>Important:</b> modifiers always add or remove dice. They never change the number you need to roll. If modifiers bring the dice to zero or less, you cannot roll and count as scoring zero successes. Headshots apply to every dice test.</p>"),
    s("Headshots", 6, 2, "<p>In every dice test (Fight, Ranged, Survive, Recon and so on), each <b>8</b> is a success and also gives you one extra die to roll. Extra 8s keep adding dice. These bonus dice are not modifiers, so you always get them, even when modifiers or rerolls are not allowed (for example the Frag test).</p><p>Headshots do not apply to a single die rolled to pick a random result from 1 to 8 (Scatter, Weapon Drop location).</p>"),
    s("Rerolls", 6, 2, "<p>When you may reroll dice, the new result stands even if it is worse. No die can be rerolled twice.</p>"),
    s("Blank stats", 6, 2, "<p>A model with \"-\" for a stat cannot take the action that uses it. If it must test that stat anyway, it rolls no dice and scores zero successes, whatever the modifiers.</p>"),
]

BATTLEFIELD = [
    s("The rules", 7, 1, "<p>Each player controls a <b>Fireteam</b> in a skirmish, playing a scenario that says how to win. <b>Friendly models</b> are the models in your Fireteam; <b>enemy models</b> are your opponent's.</p>"),
    s("Cubes and stacks", 8, 1, "<p>The battlefield is an <b>8 x 8 square grid</b> mat with buildings and scenery on it. Because scenery has height, the board is really made of cubes and stacks of cubes. A tower 2 cubes high has level 1 (the first cube of the stack) and level 2 (the second). Levels matter for movement, shooting and falling.</p><p>Line building edges up with the grid where you can. Mantic suggests that no 3 x 3 area of the grid is completely empty of scenery; even rubble or barricades help. Before the game, agree with your opponent the size of gaps, how many models fit on each piece and how any unusual terrain works. Some scenarios tell you how to set up the scenery.</p>", "hf-stack.jpg"),
    s("Positioning within a cube", 9, 2, "<p>A model can be placed anywhere, even over grid lines or the board edge, but the <b>centre of its base</b> decides which cube it is in. Models stand upright on their base; they only lie on their side when Pinned. The board edge acts as a solid wall, except when models respawn onto the board from a respawn point.</p>", "hf-position.jpg"),
    s("Cube capacity", 9, 2, "<p>A cube holds at most <b>2 models from one Fireteam</b>, so up to 4 models in total when both Fireteams are present.</p><p>When a model enters a cube with models already in it, others may only be moved if there is no other way to fit it in. Move friendly models before enemy ones, and only as little as needed. The owning player always places their own models, and no model can be pushed out of the cube this way.</p><p>Any number of Items, weapons and scenario objectives fit in a cube and do not count towards capacity. Half-cubes, platforms and walkways are covered under Movement (pp. 24-25).</p>"),
    s("Measuring range", 10, 1, "<p>Count cubes between the two models as in the diagram: never count the cube you start in, always count the target's cube. If the height difference is greater than the horizontal distance, use whichever of the two is greater. A target beyond the weapon's maximum Range cannot be shot.</p>", "hf-range.jpg"),
    s("Line of Sight (LOS)", 11, 1, "<p>Halo: Flashpoint uses true Line of Sight: look from the model's point of view and see whether it can see any part of the target.</p><p><b>What counts as the model:</b> only the parts within the width of its base, up to the top of the head or torso (whichever is higher). Weapons, aerials and arms sticking out sideways or above that point do not count. The base counts. LOS can be traced from and to any part inside that area, because in reality the fighter could lean or shift to get a view.</p>" + ul([
        "<b>Yes</b>, you can see some of the target: the Shoot action is allowed. Usually clutter hides part of it.",
        "<b>No</b>, you cannot see it at all: no LOS and no Shoot action."]) + "<p><b>Fairness:</b> if you are unsure whether the target can be seen, or whether Clear Shot applies, agree with your opponent. If you cannot agree, ask someone nearby or roll a die.</p>", "hf-los-parts.jpg"),
    s("Clear Shot example", 12, 2, "<p>Model A sees all of model B, so it gets the Clear Shot modifier. A only sees part of model C, so no Clear Shot. Model D sees all of B and is higher up, so it gets Clear Shot and High Ground. Model B can see D, but because of the wall and roof it is not a Clear Shot from B's angle.</p>", "hf-los-example.jpg"),
    s("LOS to a cube", 12, 2, "<p>Some rules need LOS to a cube rather than a model. Treat the target cube as a solid block and check whether the active model can see any corner, edge or side of it. Building panels that are part of the cube block LOS. For a grenade, you need to see part of the inside of the cube, over a barrier or through a window. For anything else that needs LOS, use these same rules.</p>"),
]

TURNS = [
    s("Rounds and turns", 13, 1, "<p>The game is played in <b>Rounds</b>. In each Round players take alternate <b>Turns</b>, each activating one model, until both Fireteams have activated. The scenario says how many Rounds to play or what ends the game.</p>"),
    s("Game sequence", 13, 2, "<ol><li>Set up the playing area.</li><li>Decide who takes the first Turn.</li><li>Play Rounds: (a) roll Command Dice, (b) take alternating Turns activating a model, (c) End Phase.</li><li>Decide the winner.</li></ol><p>Each Round starts by placing Items and Weapon Drops and both players rolling Command Dice. On your Turn, activate one model of your choice (the <b>active model</b>). When it finishes, mark it with an <b>Activation Token</b> and your opponent takes a Turn. Each model activates once per Round unless something (such as a Special Order) says otherwise.</p><p>Models can sometimes act outside their activation (forced movement, enemy actions, Special Orders); this does not change the Turn order or make them the active model. Otherwise inactive models do nothing.</p>"),
    s("Passing a turn", 13, 2, "<p>If you have fewer models left to activate than your opponent, you may Pass instead of activating. If all your models have activated you must Pass, and your opponent takes Turns one after another until all their models have activated.</p>"),
    s("The End Phase", 13, 2, "<p>When every model has activated: (1) check the scenario victory conditions; (2) if nobody has won, remove all Activation Markers and start a new Round by rolling Command Dice.</p><p><b>Who goes first next Round:</b> the player who finished activating their models first this Round.</p>"),
    s("Rolling Command Dice", 14, 1, "<p>At the start of each Round, before any Turn:</p><ol><li><b>Roll</b>: each player rolls <b>2 Command Dice</b>, plus extra dice from Tactician (n) models.</li><li><b>Reroll</b>: starting with the player who takes the first Turn, a player with Tactician models may reroll (n) Command Dice, all together, and must keep the new results.</li><li><b>Place</b>: put your dice beside the board, results showing, ready to spend this Round.</li></ol><p>You may spend any number of dice in a Turn; each is discarded when used. With Tactician models you may keep up to (n) unspent dice into the next Round; otherwise unspent dice are lost.</p><p><b>Example:</b> Sarah has a Tactician (1) model, so she rolls 3 dice in Round 1 and uses two. She keeps the third. In Round 2 she rolls only 2 dice (rerolling one if she likes) and adds the saved die.</p>"),
    s("Tactician (n)", 14, 2, "<p>While the Tactician model is on the board (not while waiting to respawn):</p>" + ul([
        "add (n) Command Dice to your roll at the start of the Round;",
        "you may make (n) rerolls at that time;",
        "at the end of the Round you may keep (n) unused Command Dice instead of rolling them again."]) + "<p>With several Tacticians on the board, add their (n) values together.</p>"),
    s("Using Command Dice", 15, 1, "<p>Spent dice are set aside until next Round. Advance, Shoot and Assault results give <b>free</b> actions that do not count towards the active model's limit of two short or one long action.</p>" + tbl(["Result", "What", "When"], [
        ["+1 Model", "Activate a second model that has no Activation Token.", "After your model finishes its activation, in your second or later Turn of the Round (not your first). At most 2 models per Turn. Or, in the End Phase, spend it to take the first Turn of the next Round from your opponent; if both players do this, whoever does it last goes first."],
        ["Dice Symbol", "Add 1 die to any Ranged, Fight or Survive test.", "When you make one of those tests, even in your opponent's Turn (for example a Survive test when shot). It is a modifier. Spend any number on one test, but decide before rolling; never after seeing the roll."],
        ["Advance", "The active model makes a free Advance of exactly one cube, whatever its Speed, following normal movement rules. Not for models with Speed \"-\".", "One per activation: before any action, after a short action or after a long action. Allowed even if the model already Advanced or Sprinted."],
        ["Shoot", "The active model makes a free Shoot action, whether the weapon's Shoot is short or long.", "One per activation, at the same times as Advance. Allowed even if the model already shot."],
        ["Assault", "The active model makes a free Assault against an enemy in the same cube.", "One per activation, at the same times. Allowed even if the model already made an Assault."],
        ["Special Order", "Use your Fireteam's Special Order (depends on faction or Fireteam). It does not count towards other action limits unless it says so, and may name the models it affects.", "One per activation, yours or your opponent's as the order requires. Available to every model in your Fireteam unless stated."]]) + "<p><b>Note:</b> a model may only use one of the Advance, Shoot and Assault results in its activation (a model that took a free Shoot cannot also take a free Advance).</p>"),
    s("Spartan Special Order: Snap Shot", 15, 2, "<p><b>When:</b> an enemy model enters a cube with one of your models using an Advance or Sprint, which would trigger a free Assault. Your opponent must say which of your models is attacked if there are several. Before the Assault, declare Snap Shot and discard the Command Die. Not allowed if another enemy model is already in the cube with your model, or if your model is Pinned.</p><p><b>What:</b> the attacked model makes a free Shoot action (short only) at the attacker with one of its equipped ranged weapons, using all of that weapon's keywords but without the Clear Shot, High Ground or Friendly Fire modifiers. Damage is applied normally. If the shot moves the attacker out of the cube (for example Knockback) or Pins it, the attacker's free Assault does not happen.</p>"),
]

ACTIONS = [
    s("Actions", 16, 1, "<p>An activated model may take <b>one long action</b> or <b>up to two different short actions</b>, or no action at all (just mark it as activated).</p><p><b>Restrictions:</b></p>" + ul([
        "Each type of action only once per Turn. Extra actions from Command Dice, keywords and so on do not count towards this, so they can repeat an action.",
        "A model that starts its activation Pinned must take Stand Up first.",
        "A model in the same cube as an enemy cannot Sprint or Shoot (unless a Special Order allows it)."]) + tbl(["Short actions", "Long actions"], [["Stand Up, Crouch, Auxiliary Action, Shoot, Advance", "Assault, Sprint"]])),
    s("Stand Up (short)", 16, 2, "<p>A Pinned model must take Stand Up as its first action if it acts at all. Its owner stands it anywhere in the same cube.</p><p>If it stands up in a cube with an enemy, that enemy may attack at once: the opposing player picks one of their models in the cube to make an Assault against it, with the bonus for a Pinned target, and the standing model rolls a Survive test. If both opposing models in the cube are Pinned, the Pinned enemy cannot fight and nothing happens.</p>"),
    s("Auxiliary Action (short)", 16, 2, "<p>Used by some scenarios, Special Orders and keywords, which say what it does. A model can take two different Auxiliary actions in a Turn, but not the same one twice.</p>"),
    s("Advance (short)", 17, 2, "<p>Move up to the first Speed value in cubes, or reposition within the current cube. Each step goes into an adjacent cube; diagonal steps are allowed. Full movement rules are on p. 21. Advance and Sprint are both <b>movement actions</b>. Scatter, Knockback and similar moves are forced movement (p. 26).</p>", "hf-advance.jpg"),
    s("Sprint (long)", 17, 2, "<p>Move up to the second Speed value in cubes, otherwise as an Advance. A model in the same cube as an enemy cannot Sprint.</p>"),
    s("Crouch (short)", 17, 2, "<p>The model may move within its cube and gets a <b>Crouch Marker</b>, kept until it moves (by a movement action or forced movement).</p>" + ul([
        "+1 die to Survive tests against an enemy Ranged test in a Shoot action (not against Frag, Falling or Slammed into Wall tests).",
        "+1 die to its own Ranged tests that allow modifiers."])),
    s("Shoot (short)", 18, 1, "<p>The model needs a Ranged weapon (one with a number for Range; R3 means 3 cubes). CC weapons are only for Assaults. No Shoot while in the same cube as an enemy (unless something like Snap Shot allows it).</p><p>A Shoot normally targets one model; others in the same or nearby cubes are unaffected unless a keyword says so (Explosive weapons target a cube). The target must be in Range and in LOS. With more than one weapon or fire mode, say which one before rolling. Some keywords make Shoot a long action (Long, Sniper Scope) or use a different test (Explosive, Grenade).</p>"),
    s("Ranged test", 18, 2, "<p>The shooter rolls a <b>3 dice Ranged test (X)</b> with these modifiers:</p>" + ul([
        "<b>Clear Shot, +2 dice</b>: a completely clear view of the whole target (the area defined on p. 11).",
        "<b>High Ground, +1 die</b>: you are on a higher level than the target.",
        "<b>Crouched, +1 die</b>: your model has a Crouch Token.",
        "<b>Friendly Fire, -2 dice</b>: any friendly models are in the target's cube."]) + "<p>At the same time the target rolls a <b>3 dice Survive test (X)</b>, +1 die if it is Crouched.</p>"),
    s("Shooting results", 18, 2, "<p><b>Ranged test wins:</b> the difference in successes is the number of <b>Hits</b> on the target (see Damage and Death). Keywords that need more successes than the Survive roll (such as Knockback) take effect.</p><p><b>Tie or Survive wins:</b> no Hits, the Shoot is over. Keywords that work whatever the dice say (such as Frag) still apply.</p><p><b>Example:</b> Louis's Spartan MK VII (Ranged 4+) shoots down at Martin's Spartan Brawler. 3 dice +1 High Ground = 4 dice: 4, 5, 6, 6 = 4 successes. The Brawler (Survive 5+) rolls 3, 4, 5 = 1 success. The Brawler takes 3 Hits.</p>"),
    s("Assault (long)", 19, 1, "<p>A model in the same cube as an enemy may fight it in close combat as a long action. An Assault is also a free action when a model moves into a cube containing an enemy: usually the moving model makes the Fight test and the model already there makes the Survive test (see Pinned for exceptions). Only weapons with Range \"CC\" can be used; with more than one, choose before rolling and use only that weapon's stats and keywords.</p>"),
    s("Assault roll", 19, 2, "<p>The attacker rolls a <b>3 dice Fight test (X)</b>:</p>" + ul([
        "+2 dice if this model triggered the Assault by moving into the cube;",
        "+1 die if another friendly model is in the same cube;",
        "+1 die if the opposing model is Injured;",
        "+1 die if the opposing model was Pinned at the start of this action."]) + "<p>The target rolls a <b>3 dice Survive test (X)</b>:</p>" + ul([
        "+1 die if another friendly model is in the same cube;",
        "+1 die if the opposing model is Injured."])),
    s("Assault results", 19, 2, "<p><b>Fight test wins:</b> the difference in successes is the number of Hits on the target; keywords such as Knockback apply. <b>Tie or Survive wins:</b> nothing happens.</p><p><b>Example:</b> Kelly's Spartan Brawler (Fight 3+) moves into a cube with Richard's Spartan Deadeye, which already has 1 wound. 3 dice +2 for moving in +1 for an Injured target = 6 dice: 1, 1, 3, 4, 5, 8, and the 8 gives a Headshot die that rolls 5. That is 5 successes. The Deadeye (Survive 5+) rolls 1, 2, 5 = 1 success. The Deadeye takes 4 Hits.</p>"),
    s("Damage and Death", 20, 1, "<p>A model is removed when its wounds equal or exceed its Health; it must respawn to come back. A model with wounds that is still alive is <b>Injured</b>.</p>"),
    s("Resolving Hits into wounds", 20, 2, "<ol><li><b>Energy Shields</b>: each Hit depletes one shield (flip the token to its depleted side) until the Hits are used up or the shields run out.</li><li><b>Armour</b>: remaining Hits are reduced by the target's Armour.</li><li><b>Armour Piercing</b>: the weapon's AP lowers the target's Armour for this attack only. AP against a model with no Armour does nothing extra.</li><li>Each Hit left over is <b>1 wound</b>. Show wounds with Wound Markers on the card or by the model.</li></ol><p><b>Shoot example:</b> the Brawler takes 3 Hits. Its 2 Energy Shields stop 2, leaving 1. Its Armour is 2. A BR75 Battle Rifle (AP 1) lowers that to 1, which still stops the last Hit, so no wound. A Bulldog (AP 2) would remove all its Armour and cause 1 wound.</p><p><b>Assault example:</b> the Deadeye takes 4 Hits from an M11 Combat Knife, which has Energy Shield Depleter (1): one of its 2 shields is depleted at once, and the other stops 1 Hit, leaving 3. The knife has AP 2, cancelling all 2 points of Armour, so 3 wounds are caused. With the earlier wound that makes 4, equal to its Health: the Deadeye is killed and must respawn in its next activation.</p>"),
]

MOVEMENT = [
    s("Moving into a cube with enemy models", 21, 1, "<p>A model that enters a cube containing an enemy, on purpose or not, must fight it at once. If the move was an Advance or Sprint, the move ends and a free Assault begins (not counted towards the action limit). The mover makes the Fight test, the enemy the Survive test. With several enemies in the cube, the mover chooses which to attack.</p>"),
    s("Breaking away", 21, 2, "<p>A model may leave a cube containing enemies with an Advance. Before it moves, the opponent picks one of their models in that cube to make a free Assault against it (the leaving model rolls Survive). If it is not killed or Pinned, it breaks away and carries on moving. If the chosen enemy is Pinned, it cannot fight, does nothing and stays Pinned.</p>"),
    s("Moving on the same level", 21, 2, "<p>Move to another cube on the same level along the shortest orthogonal path that is not completely blocked. Every cube face you pass through must have room for the model to go over, under or through. The smallest usable gap (such as a window) is about <b>50%</b> of the panel area. Agree what is possible with your opponent before the game.</p>", "hf-gap.jpg"),
    s("Diagonal moves", 22, 2, "<p>Check the shortest orthogonal route: forward then sideways, or sideways then forward. If either route has room at each face, the diagonal move is allowed; if neither does, it is not. The route is only checked for terrain: the model ignores enemies, Items and weapons in the cubes along the way and moves straight to the diagonal cube using 1 cube of movement.</p><p><b>Example:</b> a Spartan with Speed 1 can Advance into cube B through an open face, or into cube A through a gap, but not into cube C, whose route is blocked by a solid wall.</p>", "hf-move-a.jpg"),
    s("Diagonal example", 22, 2, "<p>The Spartan wants to move diagonally to cube A. Of the two equal routes, the red one is blocked by a wall but the green one is open, so the diagonal Advance is allowed.</p>", "hf-move-b.jpg"),
    s("Moving up and down levels", 23, 2, "<p>All cubes on the levels directly above and below are adjacent, and a column of cubes is a stack. Agree before the game whether terrain in the middle of a cube can be climbed (for example only pieces taller than half a cube). Fireteam members can climb without ladders, including diagonally up or down, using movement actions.</p><p>Moving up needs a full or partial wall to climb. Check the shortest orthogonal route as on the same level; moving straight up or down needs an open space, gap or hatch. There may be up to six routes to check (forward, sideways and up in any order). A diagonal move up still costs one cube and ignores enemies, Items and weapons on the route.</p><p><b>Climbing up:</b> straight up through a gap in the ceiling, use walls in the starting cube. Diagonally up, face the destination: a wall in front or to the left or right, in the cube where the route goes up, can be climbed; a wall only behind cannot.</p><p><b>Going down:</b> a model may jump down one level to a cube with a floor without penalty (this is not falling). To go down more than one level through floorless cubes it must climb down or it falls. Straight down, use walls in the cube moved into. Diagonally down, a wall behind or to the left or right, in the cube where the route goes down, can be used; a wall only in front cannot.</p><p><b>Example:</b> cubes A and B are both adjacent, but the route to B is blocked, so 1 cube of movement only reaches A; B would cost 2.</p>", "hf-move-up.jpg"),
    s("Obstacles and gaps", 24, 2, "<p><b>Obstacles:</b> a barrier up to half a cube high between two cubes can be crossed with no penalty.</p><p><b>Gaps in the floor:</b> a model climbing up, down or across may pass through floorless cubes, but must end the move in a cube with a floor or it falls. It may cross small gaps (holes, half-cube gaps) to reach a half-width walkway next door. A whole floorless cube between start and destination cannot be crossed directly; find a route with floors.</p><p><b>Example:</b> the Spartan moves diagonally down to cube A; at least one orthogonal route is clear, so the move is allowed.</p>", "hf-move-down.jpg"),
    s("Hatch", 24, 2, "<p>Before the game, any solid surface may be given the Hatch rule (a door, hatchway or portal). Models pass through it freely; it opens easily and closes after use, and always blocks LOS like the surface it is on. Mark it or agree it during setup.</p>"),
    s("Half-cubes", 24, 2, "<p>A cube with half a normal floor space or less holds half as many models: <b>1 per Fireteam</b>. A solid full-height wall with no gaps that splits a cube makes two half-cubes with that capacity; models on either side cannot interact (so they can move away from enemies on the other side freely), but all count as in the same cube for objectives. If the wall has any gap (a window, battle damage), the cube counts as one.</p>"),
    s("Walkways and balconies", 25, 2, "<p>Usually half-width tiles bridging gaps or sticking out over empty space. A cube containing one has half capacity. Other models may be shuffled normally to make room, but can never be forced off the walkway.</p>", "hf-walkway.jpg"),
    s("Platforms", 25, 2, "<p>Large raised floors such as big steps. Capacity is unchanged, and a model is in the cube where the centre of its base is, even if its head reaches into the cube above.</p>"),
]

ADDITIONAL = [
    s("Pinned", 26, 1, "<p>Some keywords (Frag, Rapid Fire) and rules (Falling) Pin a model. Put a Pinned Token by it or lay it down where it stands (it cannot be moved within the cube). If the active model becomes Pinned, its activation ends.</p>" + ul([
        "A model that starts its activation Pinned must take Stand Up first; its owner places it upright anywhere in the cube and removes the token.",
        "While Pinned it cannot be moved by choice, take actions other than Stand Up, or use things like Special Orders. Only forced movement (such as Knockback) moves it.",
        "If attacked in an Assault, it stands up automatically as a free action and rolls its Survive test; the attacker gets +1 die for a Pinned enemy.",
        "If forced movement (Falling, Frag) puts a Pinned or newly Pinned model into a cube with enemies, a free Assault happens: the enemy makes the Fight test and the moved model stands up and rolls Survive. The opposing player chooses which enemy fights. If the only enemy there is also Pinned, nobody fights and both stay Pinned.",
        "A Pinned model can never make a Fight test."])),
    s("Respawn", 26, 1, "<p>When a model is killed, remove it and its Wound Markers. If it was the active model, mark it as activated. Keep any Activation Marker with it so you know whether it has activated this Round.</p><p>It can return the next time you activate it: place it beside one of your Respawn Markers. Its first action must be an Advance onto the board, with the first cube being the level 1 cube right next to the Respawn Marker (no diagonal entry). Then continue the Turn as normal. Respawned models have full health, full Energy Shields (n) from their profile, and One-Use and Two-Uses weapons on their profile are reset.</p>", "hf-respawn.jpg"),
    s("Forced movement", 26, 1, "<p>Advance, Sprint and moves from keywords (such as Evade), Auxiliary actions and Special Orders are voluntary movement. Moves the model does not choose, such as Falling, Knockback or the Scatter from Frag, are <b>forced movement</b>.</p>" + ul([
        "The model's own player places it in the new cube, not the player causing the move.",
        "Entering a cube with an enemy triggers a free Assault, with the moved model making the Fight roll (unless it is Pinned; see Pinned).",
        "Terrain affects it like normal movement: solid walls block it (see Slammed into walls), open space and big enough gaps allow it. A Hatch cannot be used. If the destination has no floor, the model falls.",
        "A model cannot be forced up into a floorless cube on a higher level and then fall."])),
    s("Slammed into walls", 27, 2, "<p>If forced movement is blocked by a wall, the model stays in its cube but may be hurt. The opponent rolls a <b>4 dice 4+ test (X)</b> for the wall; the model rolls a <b>3 dice Survive test (X)</b>.</p><p><b>Wall wins:</b> the model is Pinned and takes Hits equal to the difference (the wall has no AP). <b>Model wins or tie:</b> no effect.</p>"),
    s("Falling", 27, 2, "<p>A model that ends any movement in a floorless cube, or goes down more than one level through floorless cubes without climbing, falls straight down until it reaches a floor (see Scatter for partial floors). Measure from the last floor it stood on, then the opponent rolls for Gravity:</p>" + tbl(["Fall height", "Gravity test dice"], [["1 cube", "No test"], ["2 cubes", "4 dice"], ["3 cubes", "5 dice"], ["4+ cubes", "6 dice"]]) + "<p>Gravity rolls that many dice needing 4+ (X); the model rolls a <b>3 dice Survive test (X)</b>. Falling from level 3 to level 1 is 2 cubes, so 4 dice.</p><p><b>Gravity wins:</b> the model is Pinned and takes Hits equal to the difference (no AP). <b>Model wins or tie:</b> Pinned but unhurt.</p><p>The move that caused the fall cannot continue afterwards (no moving on after landing), but a model that is not Pinned may then take other actions as normal.</p>"),
    s("Scatter", 28, 2, "<p>Explosions and other effects can move a model or object into a random adjacent cube (this is forced movement). Roll a single die (no Headshots) and use the diagram; agree first which cubes match which numbers. Scatter is always on the same level; if the new cube has no floor, the model falls until it lands.</p>" + ul([
        "<b>Half-width floor</b> (such as a walkway): roll a die. 1-4 it misses and keeps falling; 5-8 it lands on it (no Headshots). Nothing ever scatters upward.",
        "<b>Blocked</b> by solid walls or the board edge: it stays in the original cube. Falling or blocked objects may take damage (p. 20).",
        "<b>Cube full</b>: it stays in the original cube (same level) or scatters again from where it is (if it has already fallen).",
        "Objects such as a badly thrown grenade or a dropped objective scatter the same way; capacity does not matter for them."]), "hf-scatter.jpg"),
    s("Which effect comes first?", 28, 2, ul([
        "Dead models are removed first.",
        "Explosions come before everything else: with Frag, roll damage for every model in the cube, then Scatter each model, then resolve any Assaults caused by scattering into enemies, and so on.",
        "When breaking away, everything from the Assault (death, Pinning, Knockback) happens before the model makes its Advance from wherever it now is.",
        "If one model's move moves others, resolve each move (such as falling) first, then any Assaults from entering enemy cubes, but only if the models are still in the same cube.",
        "If both models in an Assault moved into the cube in this movement action (rare), both must fight and both get the +1 die for moving into the cube.",
        "Effects of an enemy Shoot (death, explosions, Pinning, Knockback) happen before Evade moves."])),
]

KW = [
    ("Acrobatic", "In scenarios where kills count towards victory (such as Slayer), each enemy this model kills counts as <b>2 kills</b>."),
    ("Active Camouflage", "While this model's Energy Shields are fully charged, ranged attacks against it get none of the Clear Shot +2, High Ground +1 or Crouched +1 modifiers."),
    ("Blast", "Before this weapon's damage and other effects are resolved, every model in all cubes next to the explosion (in every direction) has 1 Energy Shield depleted."),
    ("Continuous Fire", "Gets Weight of Fire (2) on its Ranged test. At the end of the Shoot action the user makes a 3 dice Survive test (2); if it fails, it takes 1 wound, which Armour and Energy Shields cannot stop. If this kills the model, the opponent gets the kill."),
    ("Energy Shield (n)", "The model starts with (n) charged shields. When it takes Hits from losing an opposed test, it depletes one shield per Hit until the Hits are gone or the shields are; only then do Armour and AP apply (see p. 20). With several shield sources, all are used before Armour. At the start of each Round, every model with this keyword recharges 1 depleted shield, up to (n): flip one token back to blue."),
    ("Energy Shield Barrier (n)", "A stationary version of Energy Shield. Place it in a cube with (n) shield tokens. It protects every model in that cube, friend or foe, but only against Ranged attacks (an Assault is already inside the barrier). When several shields apply, remove the barrier's first, then the model's own. The barrier is removed when all its shields are gone and it never recharges."),
    ("Energy Shield Depleter, ESD (n)", "When a model takes Hits from a Shoot or Assault with this weapon, deplete (n) of its Energy Shields straight away, then resolve the Hits against the remaining shields and Armour as normal. A barrier protecting the target is depleted first, then the model's own shields."),
    ("Evade", "When an unpinned model with Evade is shot but not killed, Pinned or moved by force, it may make an immediate 1 cube Advance. This can trigger an Assault as normal."),
    ("Explosive", "Always comes with another keyword that sets the damage (such as Frag (n)). Shoot at a cube in LOS; you need not see a model in it. Roll a 3 dice Ranged test (1) with no modifiers or rerolls. Success: the target cube is hit. Failure: Scatter (p. 28) to find which neighbouring cube on the same level is hit. The enemy does not roll against this test, though there may be a damage roll later. Explosives do not bounce off walls; they hit the cube the Scatter roll shows, and miss completely if that is off the board."),
    ("Fast Transition", "With a Shoot action this model can fire two ranged weapons it carries, at the same or different targets. Declare both targets before rolling, then resolve one weapon fully before the other. A Shoot Command Die result gives only one extra shot with one weapon. It cannot fire the same weapon twice in one action, and cannot be used with a long Shoot action."),
    ("Fearless", "This model can never be Pinned, whatever the cause. Other effects of the attack, such as Frag Hits, still apply."),
    ("Firing Platform (n)", "+(n) dice when making a Shoot action with this weapon."),
    ("Flight", "May pass through cubes with no walls or floors and change levels without climbing. It must end its move somewhere it can actually stand on the table. If it falls, it takes no damage and is not Pinned."),
    ("Frag (n)", "After rolling to hit with an Explosive or Grenade weapon, roll an (n) dice 4+ test (X) for the blast, with no modifiers or rerolls (Frag (5) rolls 5 dice). Every model in the target cube, friend and foe, rolls its own 3 dice Survive test (X) against that one roll. Tie or more Survive successes: no Hits. More Frag successes: the difference is the number of Hits (p. 20). Whatever happens, every surviving model in the cube is thrown one cube in a random direction (Scatter, p. 28) and then Pinned."),
    ("Grenade", "Always comes with another keyword that sets the damage. Thrown with a Shoot action at a cube in range. Without LOS to the cube, the thrower and the cube must both be visible from directly above (the grenade is lobbed over). Roll a 3 dice Ranged test (1), no modifiers or rerolls: success lands it in the target cube, failure means it Scatters. The enemy does not roll against this test. A grenade that would scatter through a solid wall or the board edge bounces back and stays in the target cube. Range, AP and keywords come from the weapon profile or Item."),
    ("Horde", "In close combat this model gets the normal friendly model bonus plus +1 die for each other friendly model with Horde in the same cube."),
    ("Implosion (n)", "Like Frag (n), but without throwing models away: after rolling to hit with an Explosive or Grenade weapon, roll an (n) dice 4+ test (X), no modifiers or rerolls. Each model in the cube, friend or foe, rolls a 3 dice Survive test (X). Tie or more Survive successes: no Hits. More Implosion successes: the difference is the number of Hits."),
    ("Imposing", "+1 die to Fight and Survive tests in an Assault."),
    ("Jump Pack", "Takes no damage and is not Pinned by Falling. It can also move up or down levels without climbing, jump over solid full-height walls on the same level for one cube of movement, and jump gaps in the floor up to one cube wide if it has the movement for it."),
    ("Knockback", "When the attacker's Ranged or Fight test scores more successes than the target (even if no wounds are caused), the target is pushed into a neighbouring cube on the same level after the attack is resolved, directly away from the attacker. In an Assault (same cube) the attacker picks any neighbouring cube on the same level. For a shot, extend the line of sight from attacker through target into the next cube beyond; if unclear, roll to decide. See Forced movement for what follows."),
    ("Lethal (n)", "A model that suffers wounds from this weapon (after shields and Armour) takes (n) extra wounds in total, not per wound. Several Lethal values on one attack add together."),
    ("Life Support", "If the model is wounded but not killed, it is immediately healed to undamaged, automatically and with no action. Always One-Use. It cannot bring back a model killed outright."),
    ("Long", "A normal Shoot with this weapon is a long action. A Blaze Away with a Rapid Fire weapon is still short."),
    ("Lunge", "This weapon is used with a Shoot action, but only gets the Clear Shot and High Ground modifiers, and the test uses the model's Fight stat instead of Ranged."),
    ("Medic", "This model may take an Auxiliary action to remove 1 Wound Marker from a friendly model in the same cube."),
    ("One-Use", "This Item or weapon can be used once."),
    ("Optics", "+1 die to Shoot actions with this weapon, and Headshots happen on 7 and 8. It does not work with a Rapid Fire Blaze Away."),
    ("Pack Mule", "This model can carry up to 3 Items, 2 picked-up weapons and 2 scenario objects (such as Power Seeds)."),
    ("Rapid Fire", "Fire normally, or <b>Blaze Away</b> with a Shoot action to Pin rather than wound. Declare it, then follow the normal Shoot rules (LOS, range and so on), but neither side gets Crouch bonuses and Optics does nothing. The shooter rolls a 4 dice Ranged test (X); the target a 3 dice Survive test (X) (Armour and AP do not matter, as no damage is done). If the shooter wins, the target has 1 Energy Shield depleted and is Pinned. Otherwise nothing happens."),
    ("Scout", "After deployment and before Round 1, this model may make a free one-cube Advance. If both sides have Scouts, the player taking the first Turn moves all theirs first. It may not enter a cube with an enemy, but may pick up Items, weapons and scenario objects. A Scout also keeps its Crouch Token when it Advances."),
    ("Smash (n)", "+(n) dice on Fight tests."),
    ("Sniper Scope", "Choose before rolling: a normal short Shoot (no bonus), or a long Shoot that gets +2 dice on the Ranged test and Headshots on 7 and 8."),
    ("Stealthy", "When this model is shot with the Clear Shot modifier, the shooter only gets +1 die for it."),
    ("Sticky", "If the Ranged test to throw this Grenade scores 2 or more successes, all the Energy Shields of 1 model in the target cube, chosen by the thrower and in the thrower's LOS, are depleted."),
    ("Stoic", "This model can never be Pinned (other effects of the attack, such as Frag Hits, still apply) and can never take the Crouch action."),
    ("Support Weapon", "A model carrying this weapon cannot Sprint, throw grenades or make Fight tests in an Assault. It can Advance, but only with Speed 1."),
    ("Suppression", "As well as causing Hits and wounds normally, this weapon Pins every model, from either side, in the target model's cube."),
    ("Tactician (n)", "While on the board: +(n) Command Dice when rolling at the start of the Round, (n) rerolls at that time, and up to (n) unused dice kept at the end of the Round. Several Tacticians add their values together (see p. 14)."),
    ("Two-Uses", "This Item or weapon can be used twice."),
    ("Unstoppable", "When this model triggers an Assault by moving into a cube, it gets +3 dice on the Fight test instead of +2."),
    ("Weight of Fire (n)", "May reroll (n) dice on Ranged tests. Several sources add together."),
]

def keywords():
    pages = {"Acrobatic": 29, "Active Camouflage": 29, "Blast": 29, "Continuous Fire": 29, "Energy Shield (n)": 29, "Energy Shield Barrier (n)": 29,
             "Energy Shield Depleter, ESD (n)": 30, "Evade": 30, "Explosive": 30, "Fast Transition": 30, "Fearless": 30, "Firing Platform (n)": 30, "Flight": 30, "Frag (n)": 30,
             "Grenade": 31, "Horde": 31, "Implosion (n)": 31, "Imposing": 31, "Jump Pack": 31, "Knockback": 31, "Lethal (n)": 31,
             "Life Support": 32, "Long": 32, "Lunge": 32, "Medic": 32, "One-Use": 32, "Optics": 32, "Pack Mule": 32, "Rapid Fire": 32, "Scout": 32, "Smash (n)": 32}
    out = [s("Keywords", 29, 1, "<p>Keywords are the skills and abilities of models and weapons. Weapon keywords only apply to attacks with that weapon. Where a keyword disagrees with a core rule, the keyword wins. Keywords of a model that has been removed (such as Tactician) cannot be used until it respawns.</p>")]
    for n, t in KW:
        out.append(s(n, pages.get(n, 33), 2, "<p>" + t + "</p>"))
    return out

SETUP = [
    s("Scenario setup", 34, 1, "<p>Every game is a scenario with its own objectives and win conditions. The mat and its scenery are the arena, called \"the board\". The usual steps are below; a scenario may change them.</p>"),
    s("Prepare your Fireteam", 34, 2, "<p>Use the default Fireteam from the box (one of each profile), or build your own with the Advanced Fireteam-building rules (p. 46).</p>"),
    s("Select a scenario", 34, 2, "<p>Slayer is the default. Agree another, or roll a die:</p>" + tbl(["D8", "Scenario"], [["Default", "Slayer"], ["1-2", "Oddball"], ["3-4", "Capture the Flag"], ["5-6", "Strongholds"], ["7-8", "Stockpile"]])),
    s("Set up the battlefield", 34, 2, "<p>Place buildings and terrain as both players agree, using the guidance on p. 8. The scenario says where Objectives, respawn points and Weapon Drops go and how scoring works.</p>"),
    s("Place scenario objects", 34, 2, "<p>Put scenario markers (VP objectives, Power Seeds, the Oddball and so on) where the map shows. If that spot has a building, the marker goes on the top level of the stack.</p>"),
    s("Place Items", 34, 2, "<p>Shuffle the Item Tokens face down. Take one at a time without looking and roll 2 dice for a grid position (one for the column, one for the row). Place it face down there, on the top level if there is a building. A cube can hold several Items. If a roll lands in either deployment zone, reroll both dice. Place <b>8</b> Item Tokens in all; the rest go face down to form the spare pile.</p><p><b>Item replenishment:</b> from Round 2, at the start of each Round, place 1 more Item from the spare pile the same way.</p>"),
    s("Place Weapon Drop Markers", 35, 2, "<p>The scenario map shows 4 Weapon Drop locations. Shuffle the 4 Weapon Drop Markers (numbered 1-2, 3-4, 5-6 and 7-8) face down, place one on each location, then turn them over. On a building, use the top level.</p>"),
    s("Weapon token sets", 35, 2, "<p>Boxes and expansions add weapon tokens with matching weapon profile cards. Before each game choose <b>10</b> weapon tokens from your collection, picked or random, and have their 10 cards ready.</p>"),
    s("Weapon Drop replenishment", 35, 2, "<p>Shuffle the Weapon Tokens face down. At the start of every Round, draw one and roll a d8 for which Weapon Drop Marker gets it, placing it face up in that cube. If that marker already has a weapon, reroll until an empty one comes up; if all four are full, the new weapon replaces the one on the rolled marker. The rest form a spare pile.</p>"),
    s("Who goes first", 35, 2, "<p>Both players roll a die; the higher roll is the starting player (reroll ties). The starting player chooses a deployment zone and deploys there as the map shows, then the opponent deploys. Scout moves come after deployment. The starting player takes the first Turn in Round 1.</p>"),
    s("Start and winning", 35, 2, "<p>Roll for the Round 1 Weapon Drop, then start taking Turns. The game ends when a player meets the scenario's victory conditions, or after the scenario's maximum number of Rounds if it has one. A player with no models on the board has not lost: their models respawn.</p>"),
    s("Items and Weapon Drops", 36, 1, "<p>A model can carry up to <b>2 Items</b> plus one extra weapon in its <b>Pick up slot</b>. When it moves into, within, through or out of a cube with an Item or weapon using Advance, Sprint or Crouch, it may pick it up for free, but only if no enemy is in the cube. Each such action can pick up one Item, one weapon and one scenario object.</p>"),
    s("Items", 36, 2, "<p>Items start face down. Picking one up lets you turn it over; once revealed it stays face up even if dropped, unless stated. With several Items in a cube, choose one per eligible action.</p><p>You may keep, drop or destroy a picked-up Item. With 2 already, choose which to keep and drop or destroy the third. Dropped Items stay face up in the cube. Destroyed Items go back into the spare pile, which is shuffled face down. Items cannot be passed between models. A model that dies leaves its Items face up in its cube.</p>"),
    s("Weapons", 36, 2, "<p>A picked-up weapon's profile card goes in the model's Pick up slot, with its token beside the card. A new weapon replaces the old one, whose token is left in the cube. A model can drop its picked-up weapon for free: token in its cube, card back to the supply.</p>" + ul([
        "Killed in an Assault: the attacker may take the weapon into its own Pick up slot (with the token) or drop it.",
        "Killed any other way: the card goes back to the supply and the token goes on one of your respawn points.",
        "When a model respawns it may enter with a weapon in its Pick up slot chosen from the tokens on that Respawn Marker.",
        "One-Use and Two-Uses weapons: once used up, the card goes back to the supply and the token to the spare pile, which is then shuffled face down."])),
    s("Item types", 37, 2, "<p><b>Type I</b> Items work all the time while carried. <b>Type II</b> are used by the active model as a free action. <b>Type III</b> can only be used with a Shoot test by the active model (no free action). Once an Item's effect ends, return it face down to the spare pile and shuffle.</p>" + tbl(["Item", "Effect"], [
        ["Active Camouflage (II)", "Enemies cannot draw LOS to this model until it is killed or takes a Sprint, Shoot or Assault action. One-Use."],
        ["Drop Wall (II)", "Place an Energy Shield Barrier (2) in the holder's cube. One-Use."],
        ["Explosive Ammo (III)", "Use with a ranged weapon for +1 die and Lethal (1) on one Ranged test. Not with Explosive, Grenade or Lunge weapons. One-Use."],
        ["Fragmentation Grenade (III)", "Standard high-explosive grenade: R3, AP1, Frag (5), Grenade, One-Use."],
        ["Grappleshot (II)", "A free one-cube Advance, on top of other Advance or Sprint actions this Turn; or pick up an Item or Weapon Token in LOS in an adjacent cube. One-Use."],
        ["Hardlight Shield (I)", "+1 Armour while carried. Returned to the supply when the carrier next gets a Wound Token."],
        ["Health Pack (I)", "The carrier has Life Support. Return to the spare pile when it triggers."],
        ["Overshield (II)", "Adds 1 to the model's Energy Shield until that shield is used or depleted. It is used before the model's own shields. One-Use."],
        ["Plasma Grenade (III)", "R3, AP2, Frag (4), Grenade, Lethal (1), One-Use, Sticky."],
        ["Quantum Translocator (II)", "Use just before an Advance or Sprint. Until the end of that activation the model may be put back in the cube where it was used: picked up and placed, with no breakaway attack and no movement through cubes. If an enemy is in that cube, an Assault is triggered. Returned to the supply at the end of the activation. One-Use."],
        ["Shroud Screen (II)", "Place the token in the holder's cube or an adjacent cube in LOS. It blocks LOS into, out of and through that cube for the rest of the Round; the cube itself can still be targeted (for example by Explosive weapons). One-Use."],
        ["Threat Sensor (II)", "For the rest of the Round, your models can make ranged attacks on enemy models without LOS (through walls and terrain). One-Use."],
        ["Thruster (II)", "+1 Speed for one Advance or Sprint made with the model's normal actions. Use it before the move starts. One-Use."]])),
]

def scen(t, p, goal, setup, rules, win, img):
    h = "<p><i>" + goal + "</i></p><h5>Scenario setup</h5>" + ul(setup)
    if rules:
        h += "<h5>Scenario rules</h5>" + rules
    h += "<h5>Victory conditions</h5>" + win
    return s(t, p, 1, h, img)

STD = ["Place Weapon Drop Markers in the cubes marked W.", "Place Respawn Markers at the spots marked R.", "The starting player picks the red or blue deployment zone (and the Respawn Markers of that colour)."]

SCENARIOS = [
    s("Playing your first game", 38, 1, "<p>The back of the game mat has a small <b>5 x 5</b> training arena. Each player takes two Spartans: Player 1 the Spartan Brawler (B) and Spartan Zvezda (Z), Player 2 the Spartan MK VII (M) and Spartan Deadeye (D). The map shows where models and scenery go, and the mat has quick rules reminders. Ignore Items and weapon pick-ups.</p><p>Player 1 activates first, then players alternate until every model has activated once. Each new Round starts with the player who did not take the last activation of the previous Round (keep alternating). The first player to kill both enemy models wins. <b>No Respawns</b> in this scenario. Swap sides afterwards to try the other weapons.</p><p>For your first few full games, start with <b>4 Items</b> instead of 8.</p>", "hf-first-game.jpg"),
    s("Scenarios", 39, 1, "<p>Once you know the basics, the full arena adds Weapon Drops, Items and Respawns. Five scenarios follow.</p>"),
    scen("Slayer", 39, "Slay the enemy team: kill as many enemy models as you can.", STD, "",
         "<p>Before the game agree how many kills to play to (for example 4 for a short game, 8 for a medium game, 12 for a long one). Every model that dies for any reason, including falling or other accidents, gives the opposing player a kill. The first player to reach the agreed number wins immediately.</p>", "hf-slayer.jpg"),
    scen("Oddball", 40, "Find the flaming skull and keep hold of it as long as possible.", STD + ["Place the Oddball Marker in the cube marked O."],
         "<p>A model picks up the Oddball by moving into, within, out of or through its cube when no enemy is there. While carrying it, the model cannot fire ranged weapons, use Items or Sprint; if it picked the ball up during a Sprint it stops moving. In a Fight test it may use this profile:</p>" + tbl(["Name", "Range", "AP", "Keywords"], [["Oddball", "CC", "2", "ESD (1), Lethal (1)"]]) + "<p>The Oddball is dropped if the carrier is killed (unless killed in an Assault, when the enemy that fought takes it), moved by force (Knockback, Frag) or Pinned. A dropped Oddball Scatters; if it scatters off the board, put it back on its starting spot.</p>",
         "<p>1 point to the side holding the ball at the end of each enemy model's activation. 1 point when the Oddball kills an enemy model in an Assault. The first player to <b>11 points</b> wins at once. Otherwise, after <b>Round 6</b> the player with the most points wins; equal points is a tie, or play on until the next point if both agree.</p>", "hf-oddball.jpg"),
    scen("Capture the Flag", 41, "Steal the enemy flag from their base and bring it home, while guarding your own.", STD + ["Place the Flag Markers in the cubes marked F, on level 1.", "Move terrain if needed so both Flag cubes are equally easy to reach."],
         "<p>The enemy-coloured Flag is picked up by moving into, through or out of its cube when no enemy is in that cube. It is carried like an Item, so the carrier can hold only one other Item. If the carrier is killed, the Flag drops and Scatters. You cannot interact with your own Flag.</p><p>Carry the enemy Flag into the cube next to any of your Respawn Markers (the ones with a flag icon on the map) to score 1 point; the Flag then goes straight back to its start.</p>",
         "<p>The first player to <b>3 points</b> wins at once. Otherwise, after <b>8 Rounds</b> the player with most points wins; a tie stays a tie, or play on to the next point if both agree.</p>", "hf-ctf.jpg"),
    scen("Strongholds", 42, "Hold three fixed areas of the map to earn points.", STD + ["Place 3 Victory Point Objective Markers, chosen at random from the 1, 2, 3 and 4 VP markers, in the cubes marked O."],
         "<p>At the end of each Round, score each VP Marker's value if you have a model in its cube and the enemy has none. VP markers cannot be picked up or moved.</p>",
         "<p>The game ends at the end of a Round in which a player has at least <b>double the total VP on the board</b> (with markers worth 1, 2 and 3 VP, that is 12 VP), and that player wins. If both reach it in the same Round it is a tie, even if one has more. Otherwise, after <b>Round 6</b> the player with most VP wins (or keep playing until someone reaches the threshold, if both agree).</p>", "hf-strongholds.jpg"),
    scen("Stockpile", 43, "Collect Power Seeds from the middle of the map and bank them at your base.", ["Place Weapon Drop Markers in the cubes marked W.", "Place Respawn Markers at the spots marked R.", "The starting player picks the red or blue deployment zone (and its Respawn Markers).", "Place a Power Seed Marker in every cube marked S.", "Place the Power Seed Stations in the cubes marked PS."],
         "<p>Pick up a Power Seed by moving into, within, through or out of its cube when no enemy is there. A model carries at most 1. While carrying it, the model cannot Sprint or Shoot; if it picked it up during a Sprint it stops moving.</p>" + ul([
             "<b>Throw</b> (Auxiliary action): pick a cube at Range 2 and roll a 3 dice Ranged test (2), no modifiers or rerolls. Success lands it there; failure means it Scatters from the target cube.",
             "<b>Put down</b>: during its activation the carrier may drop it in its cube for free.",
             "<b>Dropped</b> if the carrier is killed (unless in an Assault, when the enemy that fought takes it if it has none), moved by force or Pinned. It Scatters from the cube the model was in. Off the board, it returns to its starting spot (pick at random among empty start spots if unsure).",
             "<b>Deposited</b> automatically when the carrier moves into or through your own Power Seed Station, or it is thrown into that cube. Seeds can be taken from the enemy's Station and carried off; then they no longer count as deposited. Stations cannot be picked up or moved."]),
         "<p>A player with <b>5 Power Seeds</b> in their Station at any moment wins at once. Otherwise, after <b>8 Rounds</b> the player with more Seeds in their Station wins; equal numbers is a tie.</p>", "hf-stockpile.jpg"),
]

ADVANCED = [
    s("Advanced scenario setup", 44, 1, "<p>Instead of a simple roll-off, use a <b>Recon test</b> to decide who goes first, with small bonuses for scouting the arena.</p>"),
    s("Recon test", 44, 2, "<p>Both players roll a <b>5 dice Recon test (X)</b>; each die of <b>5+</b> is a success. Reroll if tied. The winner uses the Recon Table, then decides who is the starting player. The starting player chooses a deployment zone, deploys anywhere in it and takes the first Turn of Round 1; then the opponent deploys.</p><p>If cube capacity stops you fitting your whole Fireteam in your zone, you may extend the zone by the fewest cubes needed; your opponent may extend theirs by the same number.</p><p><b>Order:</b></p><ol><li>Recon test</li><li>Recon effects rolled (winner, then loser)</li><li>Deployment</li><li>Recon effects carried out (winner, then loser)</li><li>Scout moves</li><li>Round 1 begins</li></ol>"),
    s("Recon table", 45, 2, "<p>The winner rolls dice equal to the difference in successes, up to a maximum of <b>2</b>, and applies each result (if both dice match, reroll one until they differ). The loser rolls 1 die on the loser table.</p>" + tbl(["d8", "Winner effects"], [
        ["1", "Secretly look at 3 Item Tokens, then put them back face down in their cubes."],
        ["2", "Draw a random face-down Weapon Token, look at it and place it in a Weapon Drop cube of your choice."],
        ["3", "Place an extra random Item Token face down in a cube of your choice (not in a deployment zone)."],
        ["4", "Give one of your models a Fragmentation Grenade Item."],
        ["5", "2 friendly models may each make a one-cube Advance. They are not marked as activated and may not enter an enemy-occupied cube."],
        ["6", "Choose one cube: every model in it becomes Pinned."],
        ["7", "Two friendly models may take a Crouch action. They are not marked as activated."],
        ["8", "Choose one cube: it gets an Energy Shield Barrier (2) for the first Round. It cannot be moved."]]) + tbl(["d8", "Loser effects"], [
        ["1-2", "Secretly look at 1 Item Token, then put it back face down."],
        ["3-4", "1 friendly model may make a one-cube Advance. It is not marked as activated and may not enter an enemy-occupied cube."],
        ["5-6", "1 friendly model may take a Crouch action. It is not marked as activated."],
        ["7-8", "Give one of your models an Explosive Ammo Item."]])),
    s("Advanced Fireteam building", 46, 1, "<p>Boxed sets usually hold a ready-made Fireteam, or enough for two matching teams. The default is that each player takes one of each model with its profile card (for example 1 Spartan MK VII, 1 Spartan Deadeye, 1 Spartan Brawler and 1 Spartan Zvezda).</p>"),
    s("Drafting", 46, 2, "<p>Good when both players use the same faction, especially with several sets. After deciding the starting player, lay out all the available profile cards. The player who is <b>not</b> starting picks one card, then the starting player picks one, and so on until each has <b>4</b>. Then carry on with scenario setup.</p>"),
    s("Factions and free picks", 46, 2, "<p>Fireteams are not meant to mix factions. If players use different factions, each picks 4 models from their own faction. Players may also agree to pick any 4 models (for example 2 Spartan Brawlers and 2 Spartan Zvezdas) instead of the default team.</p>"),
    s("Legends", 46, 2, "<p>Any profile card with <b>Legend</b> in its name (such as \"Master Chief, Spartan Legend\"):</p>" + ul([
        "only one model of that name per Fireteam (both players may take the same Legend; one of them has hired a good impostor);",
        "it takes the place of <b>2 models</b> in your Fireteam (against 4 normal Spartans you could field Master Chief and 2 normal Spartans). In a draft, after you pick a Legend your opponent makes 2 picks before your next one."])),
    s("Bigger or smaller games", 46, 2, "<p>With a large collection you may agree to use more or fewer than 4 models each. Both players must use the same number of models, with Legends counting as 2.</p>"),
]

def halo_rules():
    return {"v": "Halo: Flashpoint Rulebook (2024)", "g": [], "c": [
        {"t": "Introduction", "s": INTRO},
        {"t": "Battlefield and Line of Sight", "s": BATTLEFIELD},
        {"t": "Rounds and Command Dice", "s": TURNS},
        {"t": "Actions and Damage", "s": ACTIONS},
        {"t": "Movement", "s": MOVEMENT},
        {"t": "Additional Rules", "s": ADDITIONAL},
        {"t": "Keywords", "s": keywords()},
        {"t": "Scenario Setup and Items", "s": SETUP},
        {"t": "Scenarios", "s": SCENARIOS},
        {"t": "Advanced Rules", "s": ADVANCED}]}

if __name__ == "__main__":
    r = halo_rules()
    print(sum(len(c["s"]) for c in r["c"]), "sections")
