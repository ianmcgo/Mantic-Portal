import base64, os
from halo_rules import s, tbl, ul

VIP = "data:image/jpeg;base64," + base64.b64encode(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "maps", "hf-op-vip-markers.jpg"), "rb").read()).decode("ascii")

def op(t, p, l, h, img=None):
    d = s(t, p, l, h, img)
    d["p"] = "Season 1 kit p." + str(p) if p else ""
    return d

def mg(t, p, l, h, img=None):
    d = s(t, p, l, h, img)
    d["p"] = "Map guide p." + str(p) if p else ""
    return d

def scen(t, p, goal, rules, win, img, note=""):
    return op(t, p, 1, "<p><i>" + goal + "</i></p><h5>Scenario rules</h5>" + rules + "<h5>Victory conditions</h5>" + win + (("<p class=\"hint\">" + note + "</p>") if note else ""), img)

KILL = "Each enemy kill: <b>1 VP</b>."

TOURNAMENT = [
    op("Organised Play Season 1", 2, 1, "<p>How to run and play a Halo: Flashpoint tournament, rewritten in short form from Mantic's <b>Organised Play Season 1</b> kit guide. Organisers fill in their own event details, start times and scenarios, picked from the eight tournament scenarios in the next chapter.</p><p class=\"hint\">The kit guide came out after the 2024 rulebook. Where it changes something, it is only for tournament games.</p>", "hf-op-cover.jpg"),
    op("Event rules", 2, 1, ul([
        "Bring all your official Halo: Flashpoint miniatures, their stat cards, and every token, die and accessory you need.",
        "Build your Fireteam with the guidelines in the <b>War Games</b> expansion. The suggested size for competitive events is <b>200 points</b>.",
        "Playing with points needs a copy of War Games or a subscription to the Halo web app.",
        "Use the scenarios and maps from the kit guide.",
        "The <b>Recon Table is not used</b>. Each player rolls a D8; the higher roll chooses Red or Blue and goes first."]), "hf-op-team.jpg"),
    op("Schedule", 3, 1, "<p>Allow <b>90 minutes per round</b> for 200 point games. The guide's blank timetable has room for up to 2 days and 8 games.</p>"),
    op("Tournament Points", 3, 1, "<p>After each game a player scores Tournament Points (TP) equal to the <b>Victory Points</b> they made in the scenario, plus:</p>" + tbl(["Result", "Tournament Points"], [["Win", "+10"], ["Draw", "+5"], ["Loss", "+2"], ["Each Achievement unlocked", "+1, up to 10 per round"]]) + "<p>The player with the most TP after the last game wins the event.</p>"),
    op("Pairings and ties", 3, 1, "<p>Game 1 pairings are random. From Game 2 on, players are paired by their Tournament Points. Tell the tournament organiser (TO) your result as soon as your game is over.</p><p>Break ties in this order:</p><ol><li>Win and loss record</li><li>Number of Achievements unlocked</li><li>Dice off</li></ol>"),
    op("Rules questions and conduct", 4, 1, ul([
        "Games use the core rulebook plus Mantic's official FAQ and errata.",
        "It is fine to ask an opponent to show you a rule or a stat. Ask politely, and try to settle problems between yourselves first.",
        "If you cannot settle it quickly, call the TO or a judge. Judges are pointed out at the start of the day, and <b>a judge's ruling is final</b>.",
        "Organisers can act against unfair play or bad behaviour with a warning, a time or TP penalty, or a forced Time Out result. In extreme cases, such as cheating, heavy swearing, shouting or verbal abuse, a player can be removed from the event."])),
    op("Spectators", 4, 2, "<p>A player who is uncomfortable with people watching may ask them to step aside. A referee will then ask everyone around the table to move away.</p>"),
    op("Reporting results", 4, 2, "<p>Each round leaves time for a full game and for reporting. If a result comes in after the scheduled time, the organiser may take <b>2 TP</b> from <b>both</b> players.</p>"),
    op("Terrain and maps", 5, 1, "<p>Every tournament map fixes where the buildings go. Before the game, players take turns placing <b>scatter terrain</b> until the table is full, so each table looks different while the main layout stays the same.</p><p>Mantic's Halo: Flashpoint app can build lists, host tournaments and send results to the Global Rankings.</p>", "hf-op-table.jpg"),
    op("Achievements", 6, 1, "<p>Achievements are a second way to score. Each one can be unlocked <b>once per game</b>, and each is worth 1 TP. General and scenario Achievements count together towards the <b>cap of 10 per game</b>.</p>" + tbl(["Achievement", "How to unlock it"], [
        ["Double Kill", "Kill 2 models in one round."],
        ["Triple Kill", "Kill 3 models in one round."],
        ["Will of the Gods", "Have all your models destroyed in a game."],
        ["Juggernaut", "Fighting alone, survive a melee against 2 or more enemy models in the same cube."],
        ["Brutality", "Kill an enemy model with a close combat weapon."],
        ["Yard Sale", "Kill an enemy model that carries a pick up weapon and at least one Item."],
        ["Reversal", "Kill an enemy model that wounded you first."],
        ["Off The Rack", "Pick up a weapon and kill an enemy model with it in the same activation."],
        ["I'm Not Done Yet", "Survive any kind of attack with exactly 1 wound left on your profile."],
        ["Avenger", "Kill an enemy model that killed one of your models in its previous activation."],
        ["Slayer Spree", "Kill 4 enemy models without losing any of yours."],
        ["Parade Ready", "Play with fully painted miniatures."],
        ["Is There Anything Left?", "Kill an enemy model with more than double the damage needed."],
        ["Perfection", "Kill an enemy model with exactly the number of successes needed."]]), "hf-op-ach.jpg"),
    op("Scenario Achievements", 7, 1, "<p>These can only be unlocked in the scenario named.</p>" + tbl(["Scenario", "Achievement", "How to unlock it"], [
        ["VIP - OP", "Warden", "Kill an enemy VIP with your own VIP."],
        ["Extraction", "Clear Reception", "Complete 2 Extractions in a row without the opponent disarming."],
        ["Extraction", "Signal Block", "Disarm the opponent's Extraction device twice in a game."],
        ["King of the Hill", "Zone Ranger", "Replace the opponent's flag with yours twice in a game."],
        ["King of the Hill", "Defence", "Kill an enemy model that is in a hill you control."],
        ["Capture the Flag", "Running Laps", "Score the flag twice with the same model."],
        ["Capture the Flag", "Stick em!", "Kill an enemy model with the flag in an Assault."],
        ["Oddball Reloaded", "Fumble", "Make the enemy team drop the ball 3 times in a game."],
        ["Strongholds", "Always Rotating", "Score all 3 zones with the same model in a game."],
        ["Strongholds", "Monopoly", "Score all 3 zones in the same round."]]) + "<p class=\"hint\">The kit has no scenario called Capture the Flag or Oddball Reloaded. Those two sets most likely belong to Illusion and Husky Oddball. That match is a guess.</p>"),
]

SCENARIOS = [
    op("Using these scenarios", 5, 1, "<p>Eight scenarios for competitive play, each with its own map. On the maps, <b>W</b> is a Weapon Drop, <b>R</b> is a Respawn Point in its team's colour, and the red and blue areas are the deployment zones. The Map Generator can load each layout and add scatter terrain to it.</p>"),
    scen("Illusion", 8, "Slip through the unseen and steal the enemy Flag.",
         "<p>Take the enemy Flag from their base and bring it to your own tower.</p>" + ul([
             "Pick up the enemy-coloured Flag by moving into, through or out of its cube when no enemy model is in that cube. You cannot touch your own Flag.",
             "The Flag is carried like a weapon: drop any other pickup weapon while you carry it. The carrier cannot Shoot.",
             "If the carrier is killed, the Flag drops and Scatters.",
             "Once a Flag is brought to the right tower it respawns in the enemy base, ready for the next try."]) + tbl(["Weapon", "Range", "AP", "Keywords"], [["Flag", "CC", "-", "Smash (1)"]]) + "<p>The <b>yellow area</b> gives <b>Active Camouflage</b> to any model that starts its activation there or moves into it. The model loses it if it Sprints, Shoots, Assaults an enemy or leaves the area.</p>",
         "<p>Up to <b>8 rounds</b>, or until a player has <b>20 VP</b>.</p>" + ul(["Enemy Flag moved into your Flag Tower: <b>5 VP</b>.", KILL]), "hf-op-illusion.jpg"),
    scen("Husky Oddball", 9, "The Oddball, only far more lethal.",
         ul(["Pick up the Oddball by moving into, within, out of or through its cube when no enemy model is there.",
             "The carrier cannot fire ranged weapons, use Items or Sprint. If it picked the ball up during a Sprint, it stops there.",
             "The carrier may use the profile below in a Fight test."]) + tbl(["Name", "Range", "AP", "Keywords"], [["Oddball", "CC", "2", "ESD (1), Lethal (1)"]]) + ul([
             "If the carrier is killed, the ball drops and Scatters. If it was killed in an Assault, the enemy model that fought it takes the ball instead.",
             "A ball that Scatters off the board goes back to its starting cube."]) + "<p><b>Changes from the normal Oddball:</b></p>" + ul([
             "From Round 2 on, the Oddball respawns after the <b>first activation of every round</b>: take it from whoever holds it and put it back on its starting cube.",
             "Forced Movement and Pinning do not make a model drop the ball. Only a successful <b>Rapid Fire</b> or <b>Suppression</b> does, even against a model that cannot be Pinned."]),
         "<p>Up to <b>6 rounds</b>, or until a player has <b>20 VP</b>.</p>" + ul(["Oddball kills an enemy model in an Assault: <b>4 VP</b>.", "You hold the ball at the end of an enemy model's activation: <b>1 VP</b>."]), "hf-op-oddball.jpg"),
    scen("Husky Extraction", 10, "Secure the assets before your opponent claims them.",
         ul(["At the start of Round 1, after rolling Command Dice, roll a D8 for the first Extraction Site (the <b>ES</b> cubes on the map: 1-2, 3-4, 5-6 or 7-8) and put the extraction device there.",
             "<b>Arm</b> it with an Auxiliary action by a model in that cube, with no enemy model in the cube. Mark it with a token of your colour.",
             "<b>Disarm</b> an enemy device the same way, which removes their token.",
             "Arming and disarming are different Auxiliary actions, so one model can do both in one activation.",
             "The team whose colour is on the device at the end of the round wins that round.",
             "At the start of each later round, roll a D8 to move the device to a different site. Reroll if it is the current one."]),
         "<p><b>8 rounds</b>, or until a player has <b>18 VP</b>.</p>" + ul(["Site secured at the end of the round: <b>4 VP</b>.", "Disarming a site: <b>2 VP</b> at once.", KILL]), "hf-op-extraction.jpg"),
    scen("Husky Strongholds", 11, "Fight over three fixed points on the map.",
         "<p>At the end of each round, score the VP shown on each VP Marker if you have a model in its cube and the enemy has none. The markers are worth <b>2, 3 and 4 VP</b> and cannot be picked up or moved.</p>",
         "<p>Up to <b>8 rounds</b>, or until a player has <b>20 VP</b>.</p>" + ul([KILL]), "hf-op-strongholds.jpg"),
    scen("Headhunter OP", 12, "Make kills, collect the skulls and carry them to a Deposit Zone.",
         ul(["Every model that dies, for any reason, drops one Skull in the cube it died in.",
             "Skulls are picked up like other scenario objectives, but a model can take <b>any number</b> of them. You can only pick up <b>enemy</b> Skulls.",
             "Ranged attacks against a model carrying <b>2 or more</b> Skulls get <b>+1 die</b>.",
             "When a carrier enters or passes through a cube with a <b>Deposit Zone (DZ)</b>, it deposits all its enemy Skulls."]),
         "<p>Up to <b>8 rounds</b>, or until a player has <b>20 VP</b>.</p>" + ul(["Each Skull deposited: <b>2 VP</b>."]), "hf-op-headhunter.jpg", "The guide gives no points for the kill itself in this scenario."),
    scen("Husky King of the Hill", 13, "Race to control each hill in turn.",
         ul(["The central tower is two containers side by side with a third turned across the top of them.",
             "Each zone is 2 x 2 cubes, including every level above it. <b>One zone is active each round</b>. In Round 1 it is always zone A.",
             "At the start of each later round, roll a D8 for a different zone:"]) + tbl(["D8", "Active zone"], [["1-2", "B"], ["3-4", "C"], ["5-6", "D"], ["7-8", "E"]]) + ul([
             "If you roll the zone that is already active, zone A becomes active instead.",
             "Capture the zone with a <b>free Auxiliary action</b> by any of your models in it, as long as no enemy model is in the zone. Plant your flag and remove any other flag there.",
             "At the end of the round, the player whose flag is in the active zone scores it. Then take the flag off the board."]),
         "<p>Up to <b>8 rounds</b>, or until a player has <b>20 VP</b>.</p>" + ul(["Each hill captured: <b>4 VP</b>.", KILL]), "hf-op-koth.jpg"),
    scen("VIP - OP", 14, "Protect your Very Important Person at any cost.",
         ul(["Put Weapon Drop Markers on W and Respawn Markers on R. The starting player picks the red or blue zone and its Respawn Markers.",
             "At the start of Round 1, each player picks one of their own models <b>at random</b> as the VIP and marks it with a VIP Marker.",
             "The VIP has <b>+2 Health</b>.",
             "If your VIP is killed, your next model to respawn becomes the new VIP."]) + "<figure class=\"dzmap\"><img src=\"" + VIP + "\" alt=\"Red and blue VIP Markers\"></figure>",
         "<p><b>8 rounds</b>, or until a player has <b>20 VP</b>.</p>" + ul(["Enemy VIP killed for any reason: <b>4 VP</b>.", "Other models are worth nothing."]), "hf-op-vip.jpg"),
    scen("Husky Siege", 15, "Take the strategic asset before the enemy does.",
         ul(["Roll a D8 to spawn a Flag in the yellow area at the start of the game, and again each time a new one is needed. A new Flag spawns whenever a team scores, and there is never more than one on the map.",
             "Carry the Flag to your own scoring cube (the flag icon in your colour).",
             "Flags can be stolen like a pick up weapon: kill the carrier in an Assault and you may take it. If the carrier is killed by a ranged attack, the Flag Scatters from that cube.",
             "The carrier can Advance or Sprint, but cannot use a ranged weapon.",
             "The carrier may drop the Flag at the end of its activation. Being Pinned or suffering Forced Movement does not make it drop the Flag."]),
         "<p><b>8 rounds</b>, or until a player has <b>20 VP</b>.</p>" + ul(["Each Flag brought to your zone: <b>6 VP</b>.", KILL]), "hf-op-siege.jpg", "Mantic's map marks the two spawn cubes 1-4 and 5-6, but the roll is a D8. Reading the second one as 5-8 is a guess that uses every result."),
]

MAPGUIDE = [
    mg("Making your own maps", 2, 1, "<p>From Mantic's <b>Map Generator</b> guide (2026), rewritten in short form. Use it to make a new layout for any game, or a different one for each round of a tournament. The standard tournament maps are still the most balanced choice.</p><p>The Map Generator on the Halo: Flashpoint home page follows these rules for you.</p>", "hf-mg-cover.jpg"),
    mg("Large Buildings", 2, 2, "<p>Containers, bases, towers and the other big pieces.</p>", "hf-mg-large.jpg"),
    mg("Small Buildings", 3, 2, "<p>One-cube buildings and the L-shaped wall sections.</p>", "hf-mg-small.jpg"),
    mg("Scatter Terrain", 3, 2, "<p>Barricades, crates, signs, steps, bridges and other small pieces.</p>", "hf-mg-scatter.jpg"),
    mg("Setting up a battlefield", 4, 1, "<p>Each player rolls a D8. The winner places the first piece, then players take turns. Place all of one kind before starting the next:</p><ol><li>Large Buildings</li><li>Small Buildings</li><li>Scatter Terrain</li></ol>"),
    mg("Placement limits", 4, 1, "<p>The board is divided into four <b>4 x 4 Segments</b>, shown light and dark in the picture.</p>" + ul([
        "Up to <b>2 Large Buildings</b> per Segment.",
        "Keep at least <b>1 clear cube</b> between Large Buildings in the same Segment. A building may reach into another Segment if it keeps that gap there too.",
        "Up to <b>2 Small Buildings</b> per Segment.",
        "Small Buildings may stand on top of Large Buildings, but must be at least <b>1 clear cube from every board edge</b>.",
        "Any amount of Scatter, but only <b>1 piece per cube</b>. It can go on any level.",
        "Line buildings up with whole cubes where you can.",
        "Buildings cannot go on <b>Respawn Points</b>, which must stay clear."]), "hf-mg-seg.jpg"),
    mg("Example map 1", 5, 2, "<p>The Large Buildings are spread out and none is within 1 cube of another. No Small Building is within 1 cube of the edge, and every Respawn Point is clear. It uses one of every terrain pack released so far, plus the plastic pieces.</p>", "hf-mg-ex1.jpg"),
    mg("Example map 2", 6, 2, "<p>Two Large Buildings touch, which is allowed because they are in different Segments. L-shaped walls stand on top of them. Building across Segments and stacking Small Buildings lets you make bigger and taller structures.</p>", "hf-mg-ex2.jpg"),
]

def chapters():
    return [{"t": "Tournament Play", "s": TOURNAMENT}, {"t": "Tournament Scenarios", "s": SCENARIOS}, {"t": "Map Generator Guide", "s": MAPGUIDE}]
