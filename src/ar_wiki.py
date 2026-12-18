import json
import os
import re
import sys

base = os.path.dirname(os.path.abspath(__file__))
W = 'Mantic Games website, "%s"'
S = 'Mantic Games web store, "%s"'
AD_SAIL = W % 'The Abyssal Dwarf Fleet Sets Sail'
AD_PRE = W % 'Tuesday Pre-Orders – Abyssal Dwarf Fleet & Fliers'
BAS = W % 'Armada Fleet Focus: Basileans'
DWF = W % 'Armada Fleet Focus: Dwarfs'
ELF = W % 'Thursday Fluff – Armada – The Elves'
ELG = W % 'A guide to the elf fleet in Kings of War: Armada'
GUIDE = W % 'Kings of War Armada: Faction Guide!'
FOA = W % 'Forces of the Abyss – Coming to Armada!'
TOP = W % 'Top Ten Ships No Captain Should Leave Port Without – Mantic Monday – Armada'
EOD = W % 'Armada Fleet Focus: Empire of Dust'
ORC = W % 'Armada Fleet Focus: Orcs'
ORT = W % 'Armada: Top tips for creating an orc fleet'
RB3 = 'Armada rulebook (Mantic Games), p. 3'
GHO = W % 'Ghosts and Pirates – New Ways To Play Armada – Seas Of Dread Supplement'
KOM = W % 'Kings of War Summer Campaign: Introduction to the Kingdoms of Men'
KFP = S % 'Armada: Kingdoms of Men Fleet Pack'
RB18 = 'Armada rulebook (Mantic Games), p. 18'
SAL = W % 'A guide to the Salamander fleet in Kings of War: Armada'
SST = S % 'Salamander Starter Fleet'
SBO = S % 'Salamander Booster Fleet'
SDR = S % 'Salamander Drake (DISCONTINUED)'
SFL = S % 'Salamander Fliers Pack (DISCONTINUED)'
SCB = S % 'Salamander Complete Fleet Bundle (DISCONTINUED)'
FAC_NAME = {'abyssal-dwarfs': 'Abyssal Dwarfs', 'basileans': 'Basileans', 'dwarfs': 'Dwarfs', 'elves': 'Elves', 'empire-of-dust': 'Empire of Dust', 'forces-of-the-abyss': 'Forces of the Abyss', 'ghost-fleets': 'Ghost Fleet', 'kingdoms-of-men': 'Kingdoms of Men', 'northern-alliance': 'Northern Alliance', 'orcs': 'Orcs', 'pirate-fleets': 'Pirate Fleet', 'ratkin': 'Ratkin', 'salamanders': 'Salamanders', 'sea-monsters': 'Sea Monsters', 'trident-realm': 'Trident Realm', 'varangur': 'Varangur', 'undead': 'Undead', 'twilight-kin': 'Twilight Kin'}
NAP = W % 'Northern Alliance and Varangur fleet preview'
NAS = W % 'Armada – Northern Alliance And Varangur – Same Same But Different?'
NAF = W % 'Friday Feature – Armada – Northern Alliance & Varangur – Pre Orders'
SOD = W % 'Friday Pre-Orders Coming Home To Port'
RAT = W % 'Armada Ratkin!'
RS = lambda n: S % ('Ratkin ' + n)
TKG = W % 'A guide to the Twilight Kin in Armada'
TS = lambda n: S % ('Twilight Kin ' + n)
US = lambda n: S % ('Undead ' + n)
YIP = W % 'The Year in Pannithor'
RMY = W % 'Ronnie’s Mid-Year Mantic Update!'
TRD = W % 'Not So Ship Shape – Trident Realm – Designer Notes'
TRC = W % 'Catch Of The Day – Trident Realm Pre-Orders'
TRS = lambda n: S % ('Trident Realm ' + n)
SMS = S % 'Armada Sea Monsters'
MORE = W % 'Even More New Ways To Play Armada!'


def comp(fid):
    return 'Mantic Companion, Armada list builder (%s)' % FAC_NAME[fid]


SHIPS = {
    'abyssal-dwarfs': {
        'Hellfane': ('Hellfane', ['Hellfane-class'], "The Abyssal Dwarfs built the Hellfane to match the Dreadnoughts of their dwarf cousins in the Imperial fleet. Mantic calls it a floating blasphemy against the Shining Ones: a battleship driven by the suffering of captured souls and meant to terrify every crew that sees it.\n\nThe Hellfane kit also builds the Arbiter of Pain, a named variant of the same hull.", [S % 'Abyssal Dwarf Hellfane Battleship', AD_SAIL]),
        'Arbiter of Pain': ('Arbiter of Pain', ['The Arbiter of Pain'], "A named, one-of-a-kind variant of the Hellfane battleship, built from the same kit with different parts. Mantic's preview presented it as the choice for players who want their nautical doom served with a full ziggurat broadside. A fleet may only include one.", [AD_PRE, S % 'Abyssal Dwarf Hellfane Battleship']),
        'Angkor': ('Angkor', ['Angkor-class'], "A medium battleship of the Abyssal Dwarf fleet, part of both the starter and booster fleets. Like the rest of the fleet it is a steam-driven hull of steel and brass, covered in leering faces and armed with infernal weapons. It carries the fleet's Hellmortar, giving it an indirect gun at the bow.", [S % 'Abyssal Dwarf Starter Fleet', S % 'Abyssal Dwarf Booster Fleet']),
        'Infernox': ('Infernox', ['Infernox-class'], "A medium battleship of the Abyssal Dwarf starter fleet, built for close fighting: its Boarding Chains rule and short-ranged guns suit a captain who wants to drag the enemy alongside. Its hull follows the fleet's style of brass, iron and black smoke from tall funnels.", [S % 'Abyssal Dwarf Starter Fleet', AD_SAIL]),
        'Decimator': ('Decimator', ['Decimator-class'], "A medium support ship from the Abyssal Dwarf booster fleet. It carries a Dragon Fire Team and is crewed by slaves, like the other Abyssal Dwarf support ships, with close-range guns on every side.", [S % 'Abyssal Dwarf Booster Fleet']),
        'Katsuchan': ('Katsuchan', ['Katsuchan-class'], "A small support ship of the Abyssal Dwarf starter fleet. Its only weapons are two indirect guns at the bow, and its Overcharging Guns rule lets the crew push them harder. It is slave-crewed and steam-driven.", [S % 'Abyssal Dwarf Starter Fleet']),
        'Blacksoul': ('Blacksoul', ['Blacksoul-class'], "The smallest and cheapest Abyssal Dwarf ship, sold in pairs in the booster fleet. It is a fast, slave-crewed support ship with a single close-range broadside.", [S % 'Abyssal Dwarf Booster Fleet']),
        'Caged Gun Worm': ('Caged Gun Worm', ['Caged Gun Worms', 'Gun Worm', 'Gun-Worm'], "A strange fusion of a giant winged maggot and infernal machinery, flying above the steam-driven Abyssal Dwarf ships. Mantic first planned it as a dwarf flier, but the community asked for it to be saved for the Abyssal Dwarfs, and Mantic agreed.", [S % 'Abyssal Dwarf Fliers (DISCONTINUED)', AD_PRE]),
        'Gargoyle Swarm': ('Gargoyle Swarm', ['Gargoyle Swarms'], "Swarms of gargoyles follow Abyssal Dwarf fleets, waiting to snatch sailors from the water or straight off the decks. In Armada the Abyssal Dwarfs use the same gargoyle model as the Twilight Kin, and the Forces of the Abyss fleet can field the same swarm.", [S % 'Abyssal Dwarf Fliers (DISCONTINUED)', S % 'Twilight Kin Fliers Pack', comp('forces-of-the-abyss')]),
    },
    'basileans': {
        "Hegemon's Fury": ("Hegemon's Fury", ['Hegemon’s Fury'], "A famous named Dictator-class warship of the Basilean navy. Basilean crews take solemn pride in ship names such as Wrath of Domivar, Kolosu's Glory and Hegemon's Fury, and would rather fight to the last sailor than give such a ship up. The Dictator kit includes the parts and ship card for it.", [BAS, S % 'Basilean Dictator DISCONTINUED']),
        'Dictator': None,
        'Abbess': ('Basilean Abbess', ['Abbess-class'], "The warship of the Sisterhood: less a floating temple than a floating convent. Huge brass pipes in its aft chapels play hymns that drive everyone nearby to greater deeds. The Sisters are fine sailors and feared marines, armed with flails, glaives and bows, so an Abbess will often board an enemy rather than trade broadsides. Sometimes whole Sisterhood fleets of Abbess and Gur Panther ships sail to war on their own.\n\nOne experienced player picks the Abbess as the best ship in the Basilean navy: fast, tough, nimble thanks to its red turn template, and cheap for a large ship.", [BAS, S % 'Basilean Abbess', TOP]),
        'Elohi': ('Basilean Elohi', ['Elohi-class'], "A swift, twin-masted ship named after the winged Elohi. A blue flame burns in a beacon on its prow for as long as Elohi fight with the fleet, and only goes out when the last of them falls. Some Elohi ships are doubly blessed: their gold fittings hum with the power of the aegis and turn aside cannonballs and even spells.\n\nThe Elohi frigate is the subject of the Armada novel Pious.", [BAS, S % 'Basilean Elohi (DISCONTINUED)']),
        'Gur Panther': ('Gur Panther', ['Gur Panthers'], "A fast Sisterhood ship, between a frigate and a brig in size. Like the big cats it is named after, it harries larger prey with hit-and-run attacks until an Abbess can come alongside, fire a crippling broadside and send its Sisters across.", [S % 'Basilean Gur Panther (DISCONTINUED)', BAS]),
        'Gunbrig': ('Gunbrig', ['Gunbrigs'], "A small merchant ship refitted to carry a large forward-firing mortar, cheap and quick to convert. Gunbrigs mainly lob explosive shells over coastal forts, but the mortars also trouble large warships. During Golloch's siege of the Golden Horn, Gunbrigs pounded the dwarfs, and the dwarf Thunderer was built as the answer.", [S % 'Basilean Gunbrig (DISCONTINUED)', S % 'Dwarf Thunderer']),
        'Sloop Squadron': ('Basilean Sloop Squadron', ['Basilean sloops'], "Small lateen-rigged ships with a single gun deck and narrow hulls. Sloops mostly guard the great port of the Golden Horn and hunt pirates along the Hegemony's coasts. With a larger fleet they scout and escort. In Armada a squadron counts as one support ship.", [S % 'Basilean Sloop Squadrons']),
        'Sky Altar': ('Sky Altar', ['Sky Altars'], "A blessed flying altar that joins the Basilean fleet to spread the teachings of the Hegemony. In Armada it carries the Symbol of Hope rule.", [S % 'Basilean Fliers Pack']),
        'Phoenix': ('Basilean Phoenix', [], "The fiery Phoenix flies with Basilean fleets as an eternal flame of the Hegemony's faith. The same flier also serves the Salamanders.", [S % 'Basilean Fliers Pack', S % 'Salamander Fliers Pack (DISCONTINUED)']),
    },
    'dwarfs': {
        'Dreadnought': None,
        "Orcs' Bane": ("Orcs' Bane", ['Orcsbane'], "A unique named dwarf ironclad built from the RuneAxe kit (the kit instructions cover both). Unlike the RuneAxe it carries the Privateer rule, and only one may join a fleet.", [S % 'Dwarf Starter Fleet', S % 'Dwarf RuneAxe']),
        'GrimmStone': ('GrimmStone', ['GrimmStone-class', 'Grimmstone'], "The backbone of the dwarf fleet and its most standard design, simple enough for a newly promoted Warsmith to build and command. Inexperienced captains often mistake one for a frigate and regret it. It has few guns, but their rate of fire and the accuracy of its broadside sponsons let it match larger ships, and its enclosed, rune-sealed gun decks make it hard to board.", [DWF, S % 'Dwarf GrimmStone']),
        'RuneAxe': ('RuneAxe', ['RuneAxe-class', 'RuneAx'], "A boarding ship built on the GrimmStone hull, trading the upper gun deck for huge grapple launchers and room for more crew. It steams into the enemy, grapples it close, then drops ramps that look like gunport covers. Ironwatch Marines, the dwarfs' elite boarders, pour out of an armoured compartment, clear the deck with rifle fire and finish the job with axes.", [DWF, S % 'Dwarf RuneAxe']),
        'Fury': ('Dwarf Fury', ['Fury-class'], "One of the most feared ships of its size, because it plays on every sailor's worst fear: fire. Most of its upper deck is a giant flame belcher, with the fuel held below in triple-armoured tanks.", [S % 'Dwarf Fury']),
        'Thunderer': ('Dwarf Thunderer', ['Thunderer-class'], "The dwarf answer to the Basilean Gunbrig, and about as close as dwarfs come to admitting a mistake. During Golloch's siege of the Golden Horn, Gunbrigs shelled the dwarfs and they had nothing to reply with. Warsmiths took the human design, improved it and produced the Thunderer, which carries a large mortar at the bow.", [S % 'Dwarf Thunderer']),
        'Hunter': ('Dwarf Hunter', ['Hunter-class'], "The lightest and fastest dwarf ship, named for coastal patrols that chase down pirates and raiders. Without heavy guns it is only a nuisance to battleships, so in battle it more often carries urgent messages and cargo between larger ships, where its speed and armour make it a very safe courier.", [S % 'Dwarf Hunter']),
        'Giant Mountain Raven': ('Giant Mountain Raven', ['Giant Mountain Ravens', 'Noble Raven'], "Both Free and Imperial dwarf fleets have begun to field the giant ravens of Abkhazla and Halpi. Dwarfs raise them from hatchlings, or rangers catch and tame the best wild birds, and take them to war beside their gunships.", [S % 'Dwarf Fliers Pack (DISCONTINUED)']),
        'Airship': ('Dwarf Airship', ['Iron Dirigible'], "The old airships of the Imperial dwarf navy, still flown by admirals who are fond of them. The model is sold as the Iron Dirigible.", [S % 'Dwarf Fliers Pack (DISCONTINUED)']),
    },
    'elves': {
        'Valandor': None,
        'Leafblade': None,
        'Pride of Adar': ('Pride of Adar', [], "A unique named Leafblade, built from the Leafblade kit with extra parts. Only one may sail in a fleet.", [S % 'Elf Starter Fleet DISCONTINUED', ELG]),
        "Drakon's Fury": ("Drakon's Fury", ['Drakon’s Fury'], "A much-feared triple-hulled warship that fights like the drakons it is named after. Its crew steer straight into the enemy line while oversized bolt throwers fire huge quarrels charged with fire spells. Elves who serve aboard too long are said to grow almost wild, lost in the thrill of the hunt. In Armada its Fire of Retribution rule can set badly damaged targets ablaze.", [ELF, ELG]),
        'Wave Dancer': ('Wave Dancer', ['Wave Dancers'], "An elegant twin-hulled frigate, said to be the favourite ship of Madriga, High Warden of the Seas. Captains compete to command one and often turn down promotion to keep it. It balances speed and strength like a well-made duelling blade.", [ELF]),
        'Storm Chaser': ('Storm Chaser', ['Storm Chasers'], "A lightly armed catamaran where Sea Kindred captains prove themselves. Storm Chasers dart into battle like a sudden squall, circle the enemy and slip back out of range.", [ELF]),
        'Argus Squadron': ('Argus Squadron', ['Argus'], "The smallest elven ships and the best scouts in Pannithor. Their slim prows channel power from glowing magestones. Once in position, elven mages on bigger ships link minds with each Argus and give nearby gun crews uncanny farsight. In Armada a squadron counts as one support ship and can shift a nearby ship's critical hit rolls.", [ELF, ELG]),
        'Drakon Riders': ('Drakon Riders', ['Drakon Rider'], "Elven nobles who ride drakons, smaller cousins of the great dragons, bound to their riders by deep trust. Aethmar, the Prince of Fathoms, first loosed drakon riders on an unsuspecting dwarf fleet. Valandors carry eyries for them.", [S % 'Elf Fliers Pack', ELF]),
        'Cloudrunner': ('Cloudrunner', ['Cloudrunners'], "A rare elven flying craft that skims the air using magic and technology given to the elves by the Celestians. The elves seem unable to build new ones, so they use them sparingly. In Armada it is fast and nimble, turning after a short move.", [S % 'Elf Fliers Pack', ELG]),
    },
    'empire-of-dust': {
        "Shobik's Wrath": ("Shobik's Wrath", ["Shobik's Wrath"], "A notorious Empire of Dust Monolith, scourge of the Carrick Gulf, commanded by Sarib-Tia the Infinite. It has at least 50 pairs of huge oars and a giant statue on its deck in gold and jade, with the skull face of a dagger-toothed creature of legend; great jewels are set in the idol's eyes. Its High Priests can work the Ritual of the Elements, calling lightning onto the Jewels of Shobik to blast boarders. Barrihon Ironmantle's attempt to capture it with three RuneAxes ended with their crews reduced to skeletons.\n\nThe Monolith kit comes with an extra part and a second ship card to build it. Only one may join a fleet, and its Lightning Bolt reaches further than an ordinary Monolith's.", [RB18, S % 'Empire of Dust Monolith (DISCONTINUED)']),
        'Monolith': ('Monolith', ['Monoliths', 'bone-hulk', 'bone-hulks'], "An Ahmunite bone-hulk, the name old dwarf sailors give the great flagships of the Empire of Dust. Monoliths are the largest Ahmunite warships, and each carries a share of the power of Nehkesharr through the temple of Shobik raised on its stern and the Jewels of Shobik set into its hull. Mantic's own words are that wherever a Monolith sails, the necropolis-city lives on. An Ahmunite prince commands it, with a whole cabal of priests aboard.\n\nA Monolith hangs back from the fighting, driven by many pairs of huge oars, with a giant idol on its deck. The most famous is Shobik's Wrath.", [RB18, S % 'Empire of Dust Monolith (DISCONTINUED)']),
        'War Galley': ('Empire of Dust War Galley', ['War Galleys', 'War Galley'], "The War Galley crosses open water under square sails, then lowers its oars when battle starts so it can out-turn the enemy. Foes often take its crew for mindless revenants raised by some clumsy necromancer, and they are wrong: Ahmunite galley captains are as skilled and disciplined in death as they were in life, and their crews obey without question and never tire. The enemy usually learns this when the lines close and ballistae punch through their hulls as if they were papyrus.\n\nIt came in the Empire of Dust starter fleet and was later sold on its own.", [S % 'Empire of Dust War Galley', S % 'Empire of Dust Starter Fleet (DISCONTINUED)']),
        'Khopeshii': ('Khopeshii', [], "A fast sailing ship named for its curved, blade-like shape, after the khopesh sword. Its job is to tangle up enemy ships and hold them until the War Galleys can come up in support. A cohort of Revenants, the elite troops of the Empire of Dust, stands on deck, and once the ships meet the Khopeshii's prow becomes a boarding ramp for them to storm across.\n\nUnlike the rest of the fleet it is happy to stay grappled, and the Companion gives it Grappling Hooks for free. It came in both the starter and booster fleets.", [S % 'Empire of Dust Khopeshii', GUIDE, S % 'Empire of Dust Booster Fleet (DSICONTINUED)']),
        'Dust Chaser': ('Dust Chaser', ['Dust Chasers'], "A single-masted galley and the workhorse of the Ahmunite fleet. Dust Chasers are built in large numbers and carry a heavy armament for their size: quick, nimble and reliable ships that do best adding their guns to the fire of the main battle ships.", [S % 'Empire of Dust Dust Chaser', S % 'Empire of Dust Booster Fleet (DSICONTINUED)']),
        'Soul Hunter': ('Soul Hunter', ['Soul Hunters'], "Perhaps the strangest ships of the Ahmunite fleet. They are small enough to ignore, except for the energy crackling around them from Jewels of Shobik mounted in a spinning armillary. That device imprisons a furious djinn who wants souls to ease its torment. Its field of power ages everything nearby: planks rot, cannon rust and sailors grow weak and wrinkled. The souls of those who give in are torn out to fuel the High Priests' spells, so the Soul Hunters pass the curse of the dead Ahmunites on to the living. In Armada this is its Soul Thirst rule.", [S % 'Empire of Dust Soul Hunter', S % 'Empire of Dust Starter Fleet (DISCONTINUED)']),
        'Slave Squadron': ('Empire of Dust Slave Squadron', ['Slave Squadrons', 'slave-galleys', 'slave galleys'], "Flotillas of slave galleys lead the Empire of Dust fleet, their crews still labouring under Ahmunite whips even in death. The High Priests' rites let these slave guardians be sacrificed in place of others: a cannonball meant for a War Galley sinks a slave boat instead, or a fallen Revenant rises again while a guardian beside it drops dead. The guardians accept this willingly, since it finally lets them rest with their own gods. In Armada this is the Expendable rule.\n\nThe pack holds two squadrons of two boats each, and a squadron counts as one support ship.", [S % 'Empire of Dust Slave Squadrons', S % 'Empire of Dust Booster Fleet (DSICONTINUED)']),
        'Bone Dragon': ('Bone Dragon', ['Bone Dragons'], "A skeletal dragon on dry, leathery wings that flies with Empire of Dust fleets out of the scorched Wastes. Old sailors know the creak of its ancient bones as a warning that the curse of undeath is coming. In Armada it can hover and has the Lifeleech rule. The Undead fleet fields the same flier for the same points but without Lifeleech.", [S % 'Empire of Dust Fliers Pack (DISCONTINUED)', comp('undead')]),
        'Scavenger Flock': ('Scavenger Flock', ['Scavenger Flocks', 'Scavengers'], "A flock of carrion birds that follows the Empire of Dust out of the Wastes, the second model in the Empire of Dust fliers pack. In Armada it is a fast swarm.", [S % 'Empire of Dust Fliers Pack (DISCONTINUED)']),
    },
    'forces-of-the-abyss': {
        'Archfiend Throne Ship': ('Archfiend Throne Ship', ['Archfiend barge'], "The flagship of the Forces of the Abyss fleet: an extra large barge built around a throne for the Archfiend who rides it. Mantic's concept artist Noemi sketched the fleet first, and the Archfiend began as one of those early concepts before being refined into a finished design. Crew are usually too small to show on Armada models, but the Archfiend is plainly visible on its throne, axe in hand. In the Kings of War army, Archfiends are the favoured servants of the Wicked Ones and the only Abyssals able to speak with them directly.\n\nLike the rest of the fleet it is a digital model, released as a 3D printing file in the Mantic Vault.", [FOA, S % 'Forces of the Abyss Archfiend / Abyssal Fiend']),
        'Abyssal Hellhound': ('Abyssal Hellhound', ['Hellhound-class'], "A large battleship of the Forces of the Abyss fleet, and the only ship of the fleet limited to one per fleet. It shares its name with the Hellhounds of the Kings of War army, beasts that hunt the souls fallen into the Abyss and whose howls make the living fear for their souls. Its Red Mist rule is shared with the Abyssal Berserker.", [FOA, S % 'Forces of the Abyss Hellhounds Troop']),
        'Abyssal Berserker': ('Abyssal Berserker', ['Berserker-class'], "A large battleship of the Forces of the Abyss fleet, faster to turn than the other big Abyssal hulls (it uses the red turn template). It carries heavy guns on every side and, like the Hellhound, the Red Mist rule.", [FOA]),
        'Abyssal Guard': ('Abyssal Guard', ['Guard-class'], "The smallest main battle ship of the Forces of the Abyss fleet: a medium hull with a ram and heavy guns at the bow and broadsides.", [FOA]),
        'Tortured Souls': ('Tortured Souls', ['Tortured Souls ship'], "A medium support ship of the Forces of the Abyss fleet, driven by oars. In Kings of War, Tortured Souls are the damned who once thought they could bend the Abyss to their will; they march to war in unbreakable chains and die again and again for their Abyssal masters.", [FOA, S % 'Tortured Souls Troop']),
        'Abyssal Flamebearer': ('Abyssal Flamebearer', ['Flamebearer-class'], "A small support ship of the Forces of the Abyss fleet with close-range broadsides and the Acolytes of Ariagful rule. Flamebearers are the fire-throwing Lower Abyssals of Kings of War, the weakest creatures of the Abyss but still wicked, fast and vicious.", [FOA, S % 'Forces of the Abyss Lower Abyssals / Flamebearers Regiment']),
        'Nagarri Serpent': ('Nagarri Serpent', ['Nagarri Serpents'], "A tiny support unit of the Forces of the Abyss fleet with no guns and no turn template, and no room for upgrades. Its rules are Abyssal Regeneration, Oathbound Terrors and Reconstructing Wards. In Kings of War the Nagarri are part demon and part snake, thought to be fallen Archfiends scheming to regain their power.", [FOA, S % 'Forces of the Abyss Nagarri Regiment']),
        'Well of Souls': ('Well of Souls', [], "The flier of the Forces of the Abyss fleet, with the Hover and Soul Drain rules. In Kings of War the Well of Souls is a screaming void given form that tears across the battlefield as a wailing vortex, ripping out the souls of those in its path.", [FOA, S % 'Well of Souls / Soulsnare / Portal of Despair']),
    },
    'orcs': {
        'Maul': ('Orc Maul', ['Maul-class', 'Orc Mauls'], "A unique extra large orc battleship, limited to one per fleet. It shares its hull with the Ripper Hulk (Mantic's photo of the kit is titled Ripper Hulk / Maul) but carries a giant Grappling Arm and the Ensnared rule, so any ship it grabs is in deep trouble. Mantic's fleet tips call it a ship the enemy knows means a hard fight: with close-range broadsides and a huge Crew Strength it can cripple a ship in a single activation, and the tips pair it with the captain Yinn Greythunder.", [ORT, S % 'Orc Ripper Hulk']),
        'Ripper Hulk': ('Ripper Hulk', ['Ripper Hulks'], "The largest and most improbable orc ship, towering higher than most land fortresses and afloat, it seems, only through force of will. It moves under far too many tattered sails to a constant clanking of gears whose purpose nobody has worked out. The highest-ranking Krudger in the fleet commands it. In battle it heads slowly for the biggest, best-armoured enemy it can reach and sets to work with siege machinery: huge saws driven by goblin crank-wheels that can cut a three-decker in half, mechanical rams that dent even a dwarf ironclad, and a grappling arm that holds the prey while the crew board.\n\nSeen from a Basilean deck it looms like the shadow of a mountain, with fire blazing from two great eyes and hundreds of orcs aboard; a Basilean abbess judged that not even twenty ships could beat one. Uggikh of the Swift Skulls took one as his new flagship, the first seen in those waters for many years.", [ORC, S % 'Orc Ripper Hulk', RB3]),
        'Smasher': ('Smasher', ['Smashers', 'Orc Smasher'], "A large orc warship with one job: catch every breath of wind and ram full speed into the first enemy ship it reaches. Its bows are plated in thick armour and spikes, beaten into the face of some bad-tempered beast such as a gore or a slasher. Fragile ships are smashed to flotsam; sturdier ones end up impaled on the ram and facing a horde of Morax at close quarters.\n\nSeen from a Basilean deck, Smashers are ugly piles of towers, siege engines, fighting platforms and sails, far more dangerous than they look. Uggikh of the Swift Skulls brought two to raid the coast of Keretia.", [ORC, S % 'Orc Smasher', RB3]),
        'Hammerfist': ('Orc Hammerfist', ['Hammerfist', 'Hammerfists'], "The smallest orc battleship. It lacks the bulk to ram big warships properly, which does not stop the goblin Gadjits: they fit it with huge mechanical flails and pneumatic battering rams that do through ingenuity what a Smasher does with size and a fair wind. It is the ship for the true thrill-seeking orc, and Mantic's fleet tips call it a terror in boarding actions, able to take on even large enemy ships.", [ORC, S % 'Orc Hammerfist', ORT]),
        'Blood Runner': ('Blood Runner', ['Blood Runners', 'Bloodrunner'], "One of the most versatile orc ships, with heavy broadsides and a huge drill on the prow for holing enemy hulls. Old orcs who have outlived their prime captain them, with mostly goblin crews. Other orcs sneer because Blood Runners do not stay to finish what they start, but without them the lumbering orc battleships would reach the enemy far less often.", [S % 'Orc Blood Runner', S % 'Orc Booster Fleet (DISCONTINUED)']),
        'Bombboat': ('Bombboat', ['Bombboats', 'Bomb boat'], "A small ship designed by goblin Banggits around a huge and very dangerous mortar, whose only job is to fire at the biggest target in sight. Orcs who love things that go boom volunteer for it, and after a battle or two most of them are deaf. Mantic's fleet tips note it also carries close-range broadsides, so it can sail in rather than hang back.", [S % 'Orc Bombboat (DISCONTINUED)', ORT]),
        'Rabble Squadron': ('Orc Rabble Squadron', ['Rabble Squadrons', 'Rabble Sqn'], "A squadron of small goblin-crewed boats, each a single sail over a spiked prow, from the orc booster fleet. In Armada a squadron counts as one support ship, has no room for upgrades and carries the Rabble Rousing rule. Mantic's fleet tips have them helping out the bigger ships wherever they can.", [S % 'Orc Booster Fleet (DISCONTINUED)', ORT]),
        'Assault Slasher': ('Assault Slasher', ['Assault Slashers'], "Orc brute force in flying form: a winged slasher beast carrying a spiked crate full of Morax Commandos, which it simply drops onto an enemy deck. In Armada it has the Unbound Fury rule.", [S % 'Orc Fliers Pack (DISCONTINUED)']),
        'Winggit': ('Winggit', ['Winggits'], "A goblin flying machine from the orc fliers pack. Goblins love to swoop and dive in them, and they are surprisingly graceful. In Armada it carries Bombs and the Eye in the Sky rule.", [S % 'Orc Fliers Pack (DISCONTINUED)']),
    },
    'ghost-fleets': {
        'Wraith': ('Ghost Wraith', ['Wraith-class'], "The flagship of the Ghost Fleet list: an extra large ghost ship, limited to one per fleet, with the slow yellow turn template. Besides the Ethereal, Spectral Fire and Spectral Form rules that every ghost ship has, it carries Nightmare Visions. Mantic describes the ghost fleets as cursed crews that once sailed only by the light of a full moon, but since Halpi's Rift opened they come in whole flotillas led by great ghostly hulks like this one.", [GHO]),
        'Spectre': ('Ghost Spectre', ['Spectre-class'], "A large main battle ship of the Ghost Fleet, with heavy, light and close guns along its broadsides and the faster red turn template. It has the three rules shared by all ghost ships: Ethereal, Spectral Fire and Spectral Form.", [GHO]),
        'Phantom': ('Ghost Phantom', ['Phantom-class'], "The smallest main battle ship of the Ghost Fleet: a medium hull with light broadsides and a heavy bow gun. Alongside the shared ghost rules it has Soul Drain.", [GHO]),
        'Spirit': ('Ghost Spirit', ['Spirit-class'], "A medium support ship of the Ghost Fleet with heavy broadsides and a light bow gun. Alongside the shared ghost rules it has Tormented Souls.", [GHO]),
        'Wight': ('Ghost Wight', ['Wight-class'], "A small support ship of the Ghost Fleet that fires an indirect weapon from the bow as well as light broadsides. Alongside the shared ghost rules it has Hellfire and Brimstone.", [GHO]),
        'Shadow': ('Ghost Shadow', ['Shadow-class'], "The tiny ships of the Ghost Fleet, which sail as a squadron with a single close-range weapon and no room for upgrades. Alongside the shared ghost rules they have Soul Transference. Mantic's Seas of Dread preview speaks of flotillas of spectral sloops and brigs wailing with the cries of the damned around the bigger ghost ships.", [GHO]),
    },
    'kingdoms-of-men': {
        'The Royal Vanquisher': ('The Royal Vanquisher', ['Royal Vanquisher'], "The flagship of the Kingdoms of Men fleet: an extra large main battle ship, limited to one per fleet, with the slow yellow turn template. Its card has heavy, light and close guns on each broadside and heavy bow guns, and the Squadron Carrier rule. Mantic sells Kingdoms of Men ships only as 3D print files in the Mantic Vault.", [KFP]),
        'Conqueror': ('Kingdoms of Men Conqueror', ['Conqueror-class'], "The other extra large main battle ship of the Kingdoms of Men, with the strongest broadsides and the most structure points in the fleet, guns at bow and stern, the yellow turn template and the Solid Command rule. Mantic sells Kingdoms of Men ships only as 3D print files in the Mantic Vault.", [KFP]),
        'War Monger': ('Kingdoms of Men War Monger', ['War Monger-class'], "A large main battle ship of the Kingdoms of Men with full broadsides of heavy, light and close guns, a heavy bow gun and a light stern gun. It turns on the faster red template and has Solid Command.", [KFP]),
        'Instigator': ('Kingdoms of Men Instigator', ['Instigator-class'], "The smallest main battle ship of the Kingdoms of Men: a medium hull with mixed broadsides, a light bow gun, the red turn template and Solid Command. Human kingdoms field everything from pirates to merchant escorts, and a ship this size is the cheapest way to meet the fleet's need for a main battle ship.", [KFP, KOM]),
        'Frigate': ('Kingdoms of Men Frigate', ['Frigate-class'], "A medium support ship of the Kingdoms of Men with heavy and light broadsides and the yellow turn template. It has no special rules of its own.", [KFP]),
        'Brig': ('Kingdoms of Men Brig', ['Brig-class'], "A small support ship of the Kingdoms of Men with one heavy and one light gun on each broadside and the red turn template. It has no special rules of its own.", [KFP]),
        'Gunboat Squadron': ('Kingdoms of Men Gunboat Squadron', ['Gunboat Squadron', 'Gunboats'], "Tiny gunboats that sail as a squadron, each with a single light gun and no room for upgrades. They have the Spotter rule. The Successor Kingdoms learned gunpowder from their dwarf trading partners, and gunboats are the cheapest way to put it on the water.", [KFP, KOM]),
        'Gryphon (Beta)': ('Kingdoms of Men Gryphon', ['Gryphon (Beta)'], "A Beta flier for the Kingdoms of Men with the Ferocious Beast and Hover rules, shown in the Companion as Gyphon (Beta). In Kings of War the generals of the human kingdoms can ride flying beasts into battle.", [KFP, KOM]),
        'Air Balloon (Beta)': ('Kingdoms of Men Air Balloon', ['Air Balloon (Beta)', 'Air Balloon'], "A Beta flier for the Kingdoms of Men with the Bombs and Hover rules and the slow yellow turn template.", [KFP]),
    },
    'northern-alliance': {
        'Busse Warship': ('Busse', ['Busse Warship', 'Busse-class'], "The great longship of the northern clans, used by both the Northern Alliance and the Varangur. Legend says a mystic designed the first Busse after a dream sent by Korgaan, foreseeing a day when the clans would unite and need a ship big enough to carry a whole army across the Frozen Sea to conquer the south. That conquest never quite happened, but the promise of it kept the feuding clans at peace long enough to build the ship as the mystic described.\n\nIn Armada it is the standard extra large ship of both northern fleets. It carries a heavy broadside of heavy, close and indirect guns but no bow gun, so its captain has to work the ship side-on to the enemy. One experienced player said this ship alone made him start a Northern Alliance fleet. The Busse kit also builds the Valellion and the Varangur Reaper's Mask.", [S % 'Northern Alliance Busse', NAP, NAF, TOP]),
        'Valellion': ('Valellion', ['Vallelion', 'Vallellion'], "The Northern Alliance's own unique variant of the Busse, built from the same kit. Its indirect guns are moved to the bow, and it carries a detachment of Ice Kin Berserkers who make three more attacks when the ship wins a boarding action. Only one may join a fleet.", [NAP, S % 'Northern Alliance Busse', NAF]),
        'Serpent': ('Northern Alliance Serpent', ['Serpent-class'], "The large ship of the Northern Alliance starter fleet. Like the other big northern ships it has a broad open deck packed with warriors and a huge figurehead carved like a dragon or sea creature to frighten its enemies. In Armada it carries the Ice Blast rule.", [NAF, S % 'Northern Alliance Starter Fleet (DISCONTINUED)']),
        'Draakar': ('Draakar', ['Draakar-class', 'Drakkar'], "A medium battleship built for speed, with oars and a ram. It will not survive many broadsides, but once it grapples an enemy its warriors can beat other medium ships and sometimes even large ones.", [NAP, S % 'Northern Alliance Starter Fleet (DISCONTINUED)']),
        'Icebreaker': ('Northern Alliance Icebreaker', ['Icebreaker-class'], "A medium battleship from the Northern Alliance booster fleet, more heavily gunned than the Draakar with three heavy guns on each broadside, which makes it better at getting into raking positions. When things look desperate it can try to ram, using the skull-headed prow seen on the model.", [NAP, S % 'Northern Alliance Booster Fleet']),
        'Skeid': ('Skeid', ['Skeid-class', 'Skejd'], "A medium support ship from the booster fleet, of the same class as the Basilean Gur Panther. With oars and a navigator it can weave between terrain, even rocks, and outrun pursuers, then turn back towards the objectives while it makes repairs.", [TOP, S % 'Northern Alliance Booster Fleet']),
        'Snekkja': ('Snekkja', ['Snekkja-class'], "The small support ship of the Northern Alliance starter fleet: a light, single-masted longship with light oars.", [NAF, S % 'Northern Alliance Starter Fleet (DISCONTINUED)']),
        'Karvi Squadron': ('Karvi Squadron', ['Karvi', 'Karvi Squadrons'], "Squadrons of tiny longships that both northern fleets can field. Their close-range gun makes enemy ships keen to keep away, and their Trapper rule lets any friendly ship nearby grapple as if it had Grappling Hooks. A squadron counts as one support ship.", [NAP, S % 'Northern Alliance Booster Fleet']),
        'Chimera': ('Northern Alliance Chimera', ['Chimera', 'Chimeras'], "A spectacular monster made of dragon, goat and Frostfang, flying with the fleets of the Frozen Sea and the Iceblood Coast as a warning to anyone who sails there. In Armada its attacks are more likely than usual to cause extra damage.", [NAF, S % 'Northern Alliance Fliers Pack (DISCONTINUED)', NAP]),
        'Ice Elemental': ('Northern Alliance Ice Elemental', ['Ice Elementals'], "A majestic flier of living ice that joins Northern Alliance and Varangur fleets. It is sold with the Chimera in the Northern Alliance fliers pack.", [S % 'Northern Alliance Fliers Pack (DISCONTINUED)', NAF]),
    },
    'ratkin': {
        'The Tangle Nest': ('The Tangle Nest', ['Tangle Nest'], "One of the two great nest ships of the Ratkin fleet, limited to one per fleet: an extra large main battle ship on the slow yellow turn template. Its broadsides mix heavy, light and close guns with an indirect gun, and it carries a light stern battery and a close bow gun. Its Breeding Pits (2) and Swarm Crier rules echo the Ratkin warren on land, where new kin are bred in the pits and blind, bloated Swarm-Criers march with the pack preaching hate. Mantic sells Ratkin ships only as 3D print files in the Mantic Vault, with beta rules in the Companion.", [RAT, RS('Swarm Crier'), RS('Mutant Ratfiend')]),
        'The Burrows Nest': ('The Burrows Nest', ['Burrows Nest'], "The other extra large Ratkin nest ship, also limited to one per fleet and also on the yellow turn template. It trades the Tangle Nest's indirect gun and Swarm Crier for more close guns, two heavy bow guns and Ram (2), and has Breeding Pits (1).", [RAT]),
        'Furnace Breaker': ('Furnace Breaker', ['Furnace Breaker-class'], "A large Ratkin main battle ship built to close in: its only guns are close-range ones, three to each broadside and one at bow and stern. It has Engines and Volatile Alchemy, which fits the Ratkin habit of crewing half-understood war machines with crackpot engineers and \"volunteers\".", [RAT, RS('Death Engine')]),
        'Plague-Tide Hulk': ('Plague-Tide Hulk', ['Plague-Tide', 'Plague Tide Hulk'], "A large Ratkin main battle ship with the heaviest broadsides of the large hulls (heavy, light and close guns), close guns at bow and stern, the yellow turn template, Ram (1) and Vicious.", [RAT]),
        'Gnawclad Reaver': ('Gnawclad Reaver', ['Gnawclad Reavers'], "The smallest Ratkin main battle ship: a medium hull on the faster red template with a light and a close gun on each broadside and two light bow guns, plus Ram (1) and Vicious. It is the cheapest way to give a Ratkin fleet its main battle ships.", [RAT]),
        'Scrap Skirmisher': ('Scrap Skirmisher', ['Scrap Skirmishers'], "A medium Ratkin support ship on the red turn template, with heavy and light guns to the bow and sides, light stern guns, Engines and Blight Spewers. On land the Blight Spewer is a war engine that sprays a cloud of poison-coated blades.", [RAT, RS('Shredder / Blight Spewer')]),
        'Smoke Gnawer': ('Smoke Gnawer', ['Smoke Gnawers'], "A small Ratkin support ship with two light guns on each broadside, the yellow turn template and the Chemical Fumes rule.", [RAT]),
        'Swarm Runner': ('Swarm Runner', ['Swarm Runners'], "A small, fast Ratkin support ship on the red turn template, with light guns to the sides and bow and the Rat Pack rule.", [RAT]),
        'Boarding Skiff': ('Ratkin Boarding Skiff', ['Ratkin Boarding Skiffs'], "Tiny Ratkin boats that sail as a squadron with no guns and no room for upgrades, built only to swarm enemy ships. They have Unworthy, Vicious and Vermintide; on land the Vermintide is the swarm of starving rats that comes before a Ratkin raid.", [RAT, RS('Vermintide')]),
        'Gnawclad Skiff': ('Gnawclad Skiff', ['Gnawclad Skiffs'], "Tiny Ratkin boats that sail as a squadron, each with a single light gun firing in every direction and the Bloated and Unworthy rules. The Companion only allows them when the fleet's captain is a Ratkin Warlock, one of the sorcerers who draw their power from the Abyss.", [RAT, RS('Warlock')]),
        'Mutant Rat Spawn': ('Mutant Rat Spawn', ['Mutant Rat Spawns'], "A Ratkin flier with Hover and Marked for Death on the red turn template. Its name points to the mutant creatures bred in the Ratkin breeding pits, unstable experiments that are let loose on the enemy.", [RAT, RS('Mutant Ratfiend')]),
        'Ratkin Bomber Balloon': ('Ratkin Bomber Balloon', ['Bomber Balloon'], "A Ratkin flier with the Bombs rule and the slow yellow turn template.", [RAT]),
    },
    'undead': {
        'Baron of Bones': ('Baron of Bones', [], "The flagship of the Undead fleet, limited to one per fleet: an extra large main battle ship on the slow yellow turn template. Its broadsides carry heavy, light and close guns, with three close guns at the bow and one at the stern. Besides Ram (3) and Overrun it has Nightmare Visions, and like every Undead ship it is Unbreakable. Mantic released the Undead fleet in 2025 as 3D print files in the Mantic Vault rather than as boxed models.", [YIP, RMY]),
        'Giant Wreck': ('Giant Wreck', ['Giant Wrecks'], "An extra large Undead main battle ship on the yellow turn template, with the same broadsides and stern gun as the Baron of Bones but only a heavy and a light gun at the bow, and Ram (2). It has the most Structure Points in the fleet. The Companion gives it no rules beyond Ram and Unbreakable.", [YIP]),
        'Corpse Vessel': ('Corpse Vessel', ['Corpse Vessels'], "A large Undead main battle ship that pairs heavy, light and close broadsides with an indirect gun at the bow and a light stern gun. It has Bloated and Cadaverous Cargo (3) as well as Unbreakable. In Kings of War, zombies are the rotting corpses of the recently dead, raised by necromancy and driven only by the need to feed.", [US('Zombies Horde')]),
        'Revenant Assault Ship': ('Revenant Assault Ship', ['Revenant Assault Ships'], "The smallest Undead main battle ship: a medium hull on the faster red turn template with heavy, light and close broadside guns and a light bow gun. On land, Revenants are ancient heroes raised by a necromancer's power, the armoured elite of an undead army.", [US('Revenants')]),
        'Zombie Ship': ('Zombie Ship', ['Zombie Ships'], "A slow medium Undead support ship on the yellow turn template with a heavy and a light gun on each broadside and the Bloated rule. It is the cheapest ship in the fleet that can take upgrades.", [US('Zombies Horde')]),
        'Ghoul Ship': ('Ghoul Ship', ['Ghoul Ships'], "A small, fast Undead support ship on the red turn template with only close guns on its broadsides and the Overrun rule, built to get alongside. In Kings of War, ghouls are deranged cannibals and eaters of the dead who fight more like a pack of animals than a regiment.", [US('Ghouls Horde')]),
        'Giant Zombie Crab': ('Giant Zombie Crab', ['Giant Zombie Crabs', 'Zombie Crab'], "A tiny Undead support unit with no guns and no room for upgrades, on the red turn template. It is Bloated and Unbreakable and has Partially Submerged and Tidal Terror.", []),
        'Ghost Swarm': ('Ghost Swarm', ['Ghost Swarms'], "The faster of the two Undead fliers, on the red turn template, with two attacks and the Soul Funnelling rule. The fleet's other flier is the Bone Dragon, the same flier the Empire of Dust uses.", []),
    },
    'sea-monsters': {
        'Enraged Narwhal': ('Enraged Narwhal', ['Enraged Narwhals'], "The biggest creature in Mantic's Sea Monsters set: a huge narwhal with a gaping, tooth-lined mouth and a long spiral horn, and a temper to match its name. The model sits on a 125 mm base, longer than most warships. The Companion makes it an extra large sea monster with the Monstrous Horn and Ram (4) rules, so it is at its most dangerous when it drives that horn into a hull.", [SMS, SOD, comp('sea-monsters')]),
        'Sea Serpent': ('Sea Serpent', ['Sea Serpents'], "A long, armoured serpent that rises from the waves in great coils, with a crested, fanged head and a spined back. It is one of the four creatures in Mantic's Sea Monsters set. On its Companion profile it is a large sea monster with the Crushing Coils rule, fitting a beast that wraps itself around its prey.", [SMS, SOD, comp('sea-monsters')]),
        'Hydra': ('Sea Monster Hydra', ['Armada Hydra'], "A three-headed hydra rearing out of the sea, from Mantic's Sea Monsters set. On its Companion profile it is a medium sea monster with Acid Breath and Regeneration, so its heads can spit acid across a deck and its wounds close again.", [SMS, SOD, comp('sea-monsters')]),
        'Giant Merefolk': ('Giant Merefolk', ['Giant Merfolk', 'Merefolk'], "Merfolk perched on rocks, the smallest creatures in Mantic's Sea Monsters set, which comes with two of them. The Companion calls them Giant Merefolk and makes them a tiny sea monster with Bloodthirsty and Surprise Attack. Mantic's Seas of Dread preview names the creature in the Drifting Graveyard scenario a siren from this set, guarding the treasure in a ring of shipwrecks.", [SMS, SOD, MORE, comp('sea-monsters')]),
    },
    'trident-realm': {
        'Bull Leviathan': ('Bull Leviathan', ['Bull Leviathans'], "A male Leviathan, the great armoured whale of the Trident Realm, built from the same kit as the ordinary Leviathan with a long horn on its snout. It is limited to one per fleet and costs more than the cow, with more structure, nerve and crew, and a much heavier Ram (4) backed by its Bull Ram rule. Like the rest of the fleet it is a living creature rather than a ship: a howdah of guns rides on its armoured back, and it can sink below the waves with Fully Submerge.", [TRC, TRS('Leviathan (DISCONTINUED)')]),
        'Leviathan': ('Trident Realm Leviathan', ['Leviathan', 'Leviathans'], "Leviathans are rare and monstrous whales that the Neriticans of the Trident Realm have tamed for war. They are as big and as aggressive as the largest ships of the land-dwelling nations. Mantic's designers built the fleet from tamed sea creatures rather than ships, and the Leviathan shows the scale best: if the gigas and water elementals are the smallest units in the fleet, the whale is vast. The armour plates on its back match those of the realm's naiads and wyrms, so it reads as part of the realm rather than a wild beast. The kit also builds the Bull Leviathan.", [TRS('Leviathan (DISCONTINUED)'), TRC, TRD]),
        'Giant Squid': ('Trident Realm Giant Squid', ['Giant Squid', 'Giant Squids'], "A giant squid carrying an armoured howdah of guns, the large main battle ship of the Trident Realm starter fleet. Its Tentacles rule lets it drag at enemy ships. Mantic's designers sculpted every creature in the fleet as if it were rising suddenly out of the water to launch a surprise attack.", [TRS('Starter Fleet (DISCONTINUED)'), TRC, TRD]),
        'Gun Turtle': ('Gun Turtle', ['Gun Turtles'], "A giant sea turtle with huge guns mounted on its shell, the cheapest main battle ship of the Trident Realm and found in both the starter and booster fleets. Mantic's designers admit a turtle rising out of the sea to unload a dozen harpoons into an enemy ship is there for the rule of cool, and the store calls the gun turtles the reliable core of the fleet.", [TRS('Starter Fleet (DISCONTINUED)'), TRS('Booster Fleet'), TRD]),
        'Kyr-Angler': ('Kyr-Angler', ['Kyr-Angler Fish', 'Kyr Angler'], "A giant angler fish from the Trident Realm booster fleet. The glowing lure on its head is its Blinding Beacon, a natural gift it uses to dazzle enemy crews. It is the fastest of the fleet's larger creatures.", [TRS('Booster Fleet'), TRC]),
        'Knucker Chariot': ('Knucker Chariot', ['Knucker Chariots', 'Knucker'], "A chariot hauled through the waves by a great knucker, a sea wyrm the Neriticans also ride in Kings of War. In Armada it is a small support creature whose only weapons are two indirect guns at the front. It comes in the Trident Realm starter fleet.", [TRS('Starter Fleet (DISCONTINUED)'), TRC, TRD]),
        'Giant Giga': ('Giant Giga', ['Giant Gigas'], "A giant crab-like giga that follows the Trident Realm fleets to battle. It has no guns and no room for upgrades and fights with its Giant Claws. Mantic's designers point out that the giga, one of the familiar Kings of War creatures, is called giant here because the Armada scale is so much smaller, and it is still one of the smallest units in the fleet.", [TRS('Tidal Terrors Booster'), TRD]),
        'Greater Water Elemental': ('Greater Water Elemental', ['Greater Water Elementals'], "A towering wave of living water that joins the Trident Realm fleet and regenerates as it fights. With the Giant Giga it is one of the Tidal Terrors: ocean creatures drawn to the fleet that support the larger beasts and break up the enemy line. It has no guns and no room for upgrades.", [TRS('Tidal Terrors Booster'), TRD]),
        'Wyrm-Drawn Sloop Squadron': ('Wyrm-Drawn Sloop Squadron', ['Wyrm-Drawn Sloops', 'Wyrm-drawn sloop', 'Wyrm Drawn Sloops'], "Small sloops pulled by ocean wyrms, sold as a pair in the Trident Realm booster fleet. In Armada they sail as a squadron with a single indirect gun each and no room for upgrades. Their Ensnaring Nets cause havoc among enemy crews.", [TRS('Booster Fleet'), TRC]),
    },
    'varangur': {
        "Reaper's Mask": ("Reaper's Mask", ["Reapers Mask", "Varangur Reaper", "Reaper's Mask-class"], "The Varangur's own take on the Busse, built from the same kit with the Varangur upgrade parts, and limited to one per fleet. Its bow carries three close-range guns where the plain Busse has none, and it has a larger crew. Its Gaze of Korgaan rule makes life harder for any enemy ship that tries to Fire as she Bears at it, and like every Varangur ship it has Retribution.", [NAP, NAF, S % 'Northern Alliance Busse']),
        'Busse Warship': ('Varangur Busse', ['Varangur Busse Warship'], "The Busse is the standard extra large ship of both northern fleets; the Varangur version has the same guns, speed and points as the Northern Alliance one, but swaps Glide for the Varangur rule Retribution. Legend says the first Busse was designed by a mystic after a dream sent by Korgaan, the Varangur's own god. Its heavy broadside and lack of a bow gun mean it fights side-on.", [NAP, NAF, S % 'Northern Alliance Busse']),
        'Serpent': ('Varangur Serpent', ['Varangur Serpent-class'], "The large Varangur longship, the same kit and profile as the Northern Alliance Serpent but with Retribution in place of Glide. It keeps Ice Blast, and its broad open deck is where the Varangur pack their bloodthirsty warriors for boarding.", [NAS, NAP, S % 'Northern Alliance Starter Fleet (DISCONTINUED)']),
        'Draakar': ('Varangur Draakar', ['Varangur Drakkar'], "A fast medium Varangur battleship with oars and a ram, the same profile as the Northern Alliance Draakar but with Retribution. It is fragile under fire, but once grappled its raiders can beat other medium ships, and Retribution punishes anyone who does beat them.", [NAP, NAS]),
        'Icebreaker': ('Varangur Icebreaker', [], "A medium Varangur battleship with three heavy guns on each broadside and a skull-headed ramming prow (Ram 2). It matches the Northern Alliance Icebreaker except for Retribution in place of Glide.", [NAP, S % 'Northern Alliance Booster Fleet']),
        'Skeid': ('Varangur Skeid', [], "A medium Varangur support ship with oars and a navigator, so it can weave through terrain and outrun pursuers. Same profile as the Northern Alliance Skeid, with Retribution in place of Glide.", [TOP, S % 'Northern Alliance Booster Fleet']),
        'Snekkja': ('Varangur Snekkja', [], "A small, single-masted Varangur longship with light oars, matching the Northern Alliance Snekkja except for Retribution in place of Glide.", [NAF, S % 'Northern Alliance Starter Fleet (DISCONTINUED)']),
        'Karvi Squadron': ('Varangur Karvi Squadron', ['Varangur Karvi'], "A squadron of tiny Varangur longboats with a close-range gun. Trapper lets any friendly ship nearby grapple as if it had Grappling Hooks, and unlike the Northern Alliance squadron these also have Retribution. A squadron counts as one support ship.", [NAP, S % 'Northern Alliance Booster Fleet']),
    },
    'twilight-kin': {
        'Heart Seeker': ('Heart Seeker', ['Heartseeker', 'The Heart Seeker'], "The named ship of the Twilight Kin, and like the dwarf named ship it is only a Medium hull. Mantic's fleet guide calls it a sturdier Assassin: it gives up a little firepower for more Nerve and Structure Points, and a Top Ten ships list calls it an Assassin on steroids, losing one close bow gun for more crew strength and toughness. It is built from the alternate parts in the Assassin kit of the booster fleet, and a fleet may only include one.", [TKG, TOP, TS('Booster Fleet')]),
        'Butcher': ('Twilight Kin Butcher', ['Butcher-class', 'Twilight Kin Butchers'], "The most heavily armed Twilight Kin ship, named after the murderous creatures that lurk in the shadows of its decks. Its prow looks like the gaping maw of a nightmare beast that twists and gnashes as it closes on the enemy. The Twilight Kin took to the sea only recently, so they have no Extra Large ships; the Butcher is the larger and sturdier of their two Large ships. It is less agile than the rest of the fleet but carries a broadside of four close-range guns and the crew strength to finish what the guns start.", [TS('Butcher'), TKG]),
        'Soulbane': ('Soulbane', ['Soulbane-class'], "The second Large Twilight Kin ship, part of the starter fleet. It is meant to sail close to the rest of the fleet: its Ensnare rule helps nearby friendly ships grapple the enemy. It also has a decent broadside, good for catching ships that try to keep their distance from the boarders.", [TKG, TS('Starter Fleet (DISCONTINUED)')]),
        'Assassin': ('Assassin', ['Twilight Kin Assassin', 'Assassin-class'], "The workhorse of the Twilight Kin fleet. Its broadside guns are weak, but its bow carries a devastating armament, fired just before the crew launches a boarding action. In the fight its Decimate rule lets the assassins aboard pick off the enemy's leaders to cut the enemy ship's crew strength, and with Blade Dancers in the crew it can reroll some missed attacks. The booster fleet kit also builds the named Heart Seeker.", [TKG, TS('Booster Fleet')]),
        'Impaler': ('Twilight Kin Impaler', ['Impaler-class', 'Twilight Kin Impalers'], "A Twilight Kin support ship built for ramming, though it should not try it too often. When its ram is followed by a successful grapple test it can force an enemy ship to drop anchor. It comes in both the starter and booster fleets.", [TKG, TS('Booster Fleet'), TS('Starter Fleet (DISCONTINUED)')]),
        'Banshee': ('Twilight Kin Banshee', ['Banshee-class'], "A small support ship crewed by allies of the Twilight Kin, the Nightstalker Banshees. It has few Structure Points, but used at the right moment its Banshee's Wail subdues any enemy ship it is grappled with, making the fight much easier for the Assassins and Butchers that follow.", [TKG, TS('Starter Fleet (DISCONTINUED)')]),
        'Needlefangs Squadron': ('Needlefang Squadron', ['Needlefangs', 'Needlefang', 'Needlefangs Squadron'], "The smallest Twilight Kin ships, two tiny raiders to a squadron, with no room for upgrades. The booster fleet holds two squadrons. Mantic's store text says that as the Twilight Kin grow in power their ships look more and more like the leering Nightstalkers they are bound to.", [TS('Booster Fleet')]),
        'Gordrake': ('Gordrake', ['Gordrakes', 'Goredrake', 'Goredrakes'], "A many-headed winged beast ridden into battle by Blade Dancers, spreading terror among enemy crews. It flies with the Hover and Dual Perception rules. Mantic's store calls it a Goredrake; the Companion spells it Gordrake. It comes in the Twilight Kin Fliers Pack with a Gargoyle Swarm.", [TS('Fliers Pack')]),
    },
    'pirate-fleets': {
        'Vicious Cutthroat Squadron': ('Vicious Cutthroat Squadron', ['Vicious Cutthroats', 'Cutthroat Squadron'], "One of the few units only a Pirate Fleet can take: a squadron of tiny boats, each with a single light gun that fires in every direction and no room for upgrades. Its rules are Vicious Cutthroats and the Disharmony rule every pirate ship has. Mantic's Seas of Dread preview says pirates steal their ships from every nation, so any small boat model can stand in.", [GHO, SOD]),
        'Spotter Squadron': ('Pirate Spotter Squadron', ['Spotter Squadron', 'Spotter Squadrons'], "A Pirate Fleet squadron of tiny lookout boats with the same profile and single light gun as the Vicious Cutthroats, but the Spotters rule in place of Vicious Cutthroats. Like every pirate unit it has Disharmony.", [GHO]),
        'Great Wandering Albatross': ('Great Wandering Albatross', ['Wandering Albatross', 'Giant Albatross'], "A flier only pirates can take: a huge seabird with the fast red turn template, four attacks and the Vicious Curved Beak rule, plus the Disharmony rule of the pirate fleet.", [GHO]),
        'Flock of Giant Parrots': ('Flock of Giant Parrots', ['Giant Parrots', 'Pirate parrots'], "The cheapest pirate flier: a flock of giant parrots with one attack and the Pirate's Confidante rule, plus Disharmony.", [GHO]),
    },
    'salamanders': {
        "Kthorlaq's Shield": ("Kthorlaq's Shield", ['Kthorlaqs Shield', 'Kthorlaq’s Shield'], "A named extra large salamander battleship, limited to one per fleet. Mantic's photo shows a Drake-sized hull with a large orb raised at the stern. Besides Mastery of Flame, which every salamander ship has, it carries the Shield rule, whose full text the Companion keeps for subscribers. It was sold in the Salamander Complete Fleet bundle.", [SCB]),
        'Drake': ('Salamander Drake', ['Drake-class'], "The great battleship of the salamander navy. Its armoured hull seems to grow out of the sea, topped with coal-black gunports and towers so that it looks like a small floating volcano. The gun decks are crammed with heavy guns, and many Drakes carry a band of Corsairs whose firelocks pick off enemy officers and elite fighters in boarding actions. Scorchwings perch on its rocky aftcastle, waiting for the order to dive on the enemy in a burst of flame.", [SDR]),
        'Tyrant': ('Salamander Tyrant', ['Tyrant-class'], "The large battleship of the salamander starter fleet, with the faster red turn template and the Brutal rule. Mantic's fleet guide shows how flexible it is: one Tyrant fitted for boarding with Firebrand, Red Hot Shot, Grappling Hooks, Swivel Guns, Corsairs and Fire-oil, so any boarding action it wins sets the enemy alight, and a second fitted for gunnery with Red Hot Shot, a Master Gunner and the Ocarina of Korgaan to pick the wind.", [SST, SAL]),
        "J'Koor'uk": ("J'Koor'uk", ['J’Koor’uk', 'JKooruk', "J'Koor'uk-class"], "A medium salamander battleship found in both the starter and booster fleets, built in the same fanned-sail style as the larger ships. Mantic's fleet guide fits one with Red Hot Shot and the Clan Ensign, so it can give nearby ships a turn of better shooting.", [SST, SBO, SAL]),
        'Herald': ('Salamander Herald', ['Herald-class'], "A medium salamander support ship from the booster fleet, carrying a great fire brazier on its prow. Its Elemental Roar lets friendly ships within 6 inches add 1 to their movement for that activation, which Mantic's fleet guide pairs with the Ocarina of Korgaan so the whole fleet can use the wind.", [SBO, SAL]),
        'Komodon': ('Komodon', ['Komodon-class', 'Komodons'], "The small support ship of the salamander starter fleet, with the slow yellow turn template. It has no rule of its own beyond the fleet's Mastery of Flame.", [SST]),
        'Warden Squadron': ('Salamander Warden Squadron', ['Warden Squadron', 'Wardens'], "Tiny salamander boats from the booster fleet that sail as a squadron with no room for upgrades. Mantic's fleet guide says Wardens can cancel the effect of critical hits on nearby ships, so they are best kept close to the fleet's key ships; the Companion lists their rule as Blessing of the Three Kings.", [SBO, SAL]),
        'Scorchwing Flight': ('Scorchwing Flight', ['Scorchwing', 'Scorchwings'], "Flame-born fliers that ride with the salamander fleet as a fiery warning to the pirates of the Infant Sea, often perching on the aftcastles of Drakes until called down on the enemy. Mantic's fleet guide says they are hard to strike back at, which keeps them alive longer than most fliers.", [SFL, SDR, SAL]),
    },
}
SHARED = {'varangur': {'Chimera': 'Northern Alliance Chimera', 'Ice Elemental': 'Northern Alliance Ice Elemental'}}
EXISTING = {('basileans', 'Dictator'): 'dictator', ('dwarfs', 'Dreadnought'): 'dreadnought', ('elves', 'Valandor'): 'valandor', ('elves', 'Leafblade'): 'leafblade'}
PIRATE_HOME = {'Orcs': ['Ripper Hulk', 'Smasher', 'Hammerfist', 'Blood Runner', 'Bombboat'], 'Salamanders': ['Drake', 'Tyrant', "J'Koor'uk", 'Herald', 'Komodon'], 'Ratkin': ['Furnace Breaker', 'Plague-Tide Hulk', 'Gnawclad Reaver', 'Scrap Skirmisher', 'Smoke Gnawer', 'Swarm Runner']}
CAPTAIN_NOTE = {
    'salamanders': "Mantic's fleet guide calls Firebrand a strong boarding captain, bringing Swivel Guns, Grappling Hooks and Corsairs to his ship free and outside its upgrade limit, and Arhkblash Deelezo a fire specialist, with Red Hot Shot free and a second Blaze marker on any ship his shots set alight.",
    'orcs': "Mantic's orc fleet tips pair Yinn Greythunder with the Maul.",
    'pirate-fleets': "The Crimson Buccaneer cannot take Grappling Hooks. A pirate ship keeps its own guns and most of its own rules but loses its nation's fleet-wide rules and gains Disharmony.",
    'elves': "Madriga, High Warden of the Seas, is also a Kings of War character; aboard ship she lets one weapon position count its damage as if at point blank range.",
    'northern-alliance': "Skadi can call up icebergs around an enemy ship, which pairs well with the Busse's raking broadsides.",
    'undead': "The Vampire is the most expensive captain. In Kings of War the most powerful vampires become lords of the undead who lead Soul Reavers into battle, which the Soul Reavers Elite Guard fleet upgrade echoes; necromancers raise the dead from ancient tomes.",
    'ratkin': "The Birthing Daughter carries the will of the Brood Mother through the nest. Choosing the Ratkin Warlock also opens up Gnawclad Skiffs.",
    'trident-realm': "Eckter is also a Trident Realm hero in Kings of War, and Mantic's designers modelled the armour plates of the whole fleet on his, the naiads' and the wyrms'.",
    'varangur': "The Reaper's Mask is the Varangur's own extra large ship; their fliers are the same Chimera and Ice Elemental the Northern Alliance use.",
    'dwarfs': "Gruffydd Egilax, Berserker Lord, makes a dwarf fleet much stronger in boarding actions.",
}
WPN = {'H': 'Heavy', 'L': 'Light', 'C': 'Close', 'IDW': 'Indirect'}
ARC = [('front', 'Front'), ('broadside', 'Broadside'), ('rear', 'Rear'), ('all', 'Weapons')]
SIZE = {'T': 'Tiny', 'S': 'Small', 'M': 'Medium', 'L': 'Large', 'XL': 'Extra Large'}


def wtxt(ws):
    return ', '.join('%s %s' % (w.split()[0], WPN.get(w.split()[1], w.split()[1])) for w in ws)


CARD_KEYS = ('name', 'type', 'sq', 'size', 'pts', 'stats', 'special', 'turn', 'max', 'limit', 'arcs')
COLORS = {'abyssal-dwarfs': '#e2603c', 'basileans': '#e8d08a', 'dwarfs': '#d6a23c', 'elves': '#6fcf8e', 'empire-of-dust': '#d9c27a', 'forces-of-the-abyss': '#d6463a', 'ghost-fleets': '#8fd6c8', 'kingdoms-of-men': '#7aa6e0', 'northern-alliance': '#9cc8ea', 'orcs': '#8fc04a', 'pirate-fleets': '#c9a06a', 'ratkin': '#b39a6e', 'salamanders': '#f08a3c', 'sea-monsters': '#4fb0c6', 'trident-realm': '#4fc6b0', 'varangur': '#c06a8a', 'undead': '#9aa5b5', 'twilight-kin': '#a77fe0'}


def card(u):
    return "## Ship card\n\nThe ship card as the Mantic Companion list builder gives it. Below it is what each special rule does, where Mantic's free pages say.\n\n[[shipcard]]"


def fleet_section(fid, units, titles, home=None):
    groups = {}
    for u in units:
        groups.setdefault(u['type'], []).append(u)
    out = ['## Fleet list']
    if fid == 'sea-monsters':
        out.append('The monsters and their profiles from the Mantic Companion list builder. They cost no points, carry no guns and take no captains or upgrades; they join a game through Random Events, scenarios or just for fun.')
    elif home:
        out.append('Ships, fliers and points from the Mantic Companion list builder. A Pirate Fleet can take almost any ship from the other fleets, shown with the fleet it comes from, plus a few units of its own. Fortifications are shared by every fleet; pirates have no generic ships.')
    else:
        out.append('Ships, fliers and points from the Mantic Companion list builder. Fortifications and generic ships are shared by every fleet.')
    for t in ('Main Battle Ship', 'Support Ship', 'Flier', 'Sea Monster'):
        if t not in groups:
            continue
        out.append('### %ss' % t)
        out.append('\n'.join('- **%s** (%s%s%s): %d pts%s' % (titles.get(u['name'], u['name']), (home or {}).get(u['name'], '') + ', ' if (home or {}).get(u['name']) else '', SIZE.get(u['size'], u['size']), ' squadron' if u.get('sq') else '', u['pts'], ', limit %d' % u['max'] if u.get('max') else '') for u in groups[t]))
    first = units[0]
    if first.get('cap'):
        out.append('### Captains')
        out.append('\n'.join('- **%s**: +%d pts' % (c['n'], c['p']) for c in first['cap']) + ('\n\n' + CAPTAIN_NOTE[fid] if fid in CAPTAIN_NOTE else ''))
    fu = [x for x in first.get('ups', []) if x.get('fac')]
    if fu:
        out.append('### Fleet upgrades')
        out.append('\n'.join('- **%s**: +%d pts' % (x['n'], x['p']) for x in fu))
    sp = sorted({re.sub(r'\(\d+\)$', '', s).strip() for u in units if u['type'] in ('Main Battle Ship', 'Support Ship', 'Sea Monster') for s in u['special']})
    if sp:
        out.append('### Special rules')
        out.append(('Rules that appear on these monsters: ' if fid == 'sea-monsters' else 'Rules that appear on this fleet\'s ships: ') + ', '.join(sp) + '. The Companion only shows their full text to subscribers, so it is not repeated here.')
    return '\n\n'.join(out)


def main():
    wiki = json.load(open(os.path.join(base, 'pannithor_wiki.json'), encoding='utf-8'))
    imgs = json.load(open(os.path.join(base, 'pannithor_images.json'), encoding='utf-8'))
    units = json.load(open(os.path.join(base, 'ar_units.json'), encoding='utf-8'))
    arimg = json.load(open(os.path.join(base, 'ar_images.json'), encoding='utf-8'))
    arts = wiki['articles']
    by = {a['slug']: a for a in arts}
    order = [a['slug'] for a in arts]
    alltitles = {}
    home = {}
    for fid, ships in SHIPS.items():
        for name, spec in ships.items():
            alltitles.setdefault(name, by[EXISTING[(fid, name)]]['title'] if spec is None else spec[0])
        if fid != 'pirate-fleets':
            for u in units.get(fid, []):
                if u['type'] != 'Fortification':
                    home.setdefault(u['name'], FAC_NAME[fid])
    for f, names in PIRATE_HOME.items():
        for n in names:
            home.setdefault(n, f)
    for fid, ships in SHIPS.items():
        titles = {}
        for name, spec in ships.items():
            titles[name] = by[EXISTING[(fid, name)]]['title'] if spec is None else spec[0]
        titles.update(SHARED.get(fid, {}))
        hm = None
        if fid == 'pirate-fleets':
            titles = dict(alltitles, **titles)
            hm = home
        fa = by[fid]
        fa['text'] = re.sub(r'\n\n## Fleet list.*$', '', fa['text'], flags=re.S) + '\n\n' + fleet_section(fid, units[fid], titles, hm)
        if comp(fid) not in fa['src']:
            fa['src'].append(comp(fid))
        for u in units[fid]:
            if u['name'] not in ships:
                continue
            spec = ships[u['name']]
            if spec is None:
                a = by[EXISTING[(fid, u['name'])]]
                a['text'] = re.sub(r'\n\n## Ship card.*$', '', a['text'], flags=re.S)
                a.pop('card', None)
                extra = {'dictator': (BAS, "\n\nThe Dictator is the largest and most powerful kind of ship in any human navy, and very rare. It has four masts but is heavy and slow; its inverted bow, copied from Ophidian river ships, protects it from raking fire and helps it through rough water. Commanders signal the fleet from towers on its high aftcastle. With three and a half gun decks it fires broadsides of more than 30 cannon in a rolling sequence, and its crews are among the most disciplined in the fleet. The kit also builds the named ship Hegemon's Fury."),
                         'dreadnought': (DWF, "\n\nA Dreadnought is a clan hold afloat, home to engineers, gunners and apprentice Warsmiths with their families and belongings. It can stay at sea for months, resupplied by smaller ships, repaired by its own crew and ready for any war. In battle it steams straight at the enemy line while shot rings off its armour and its turrets turn on the foe; the first ones were mistaken for sea monsters."),
                         'valandor': (ELG, "\n\nIt is crewed by the Legends of Adar, so a veteran crew is included in its cost, and it is the only extra large elven ship."),
                         'leafblade': (ELF, " If the elves have a workhorse, it is the Leafblade: it can outrun human and orc ships or trade broadsides with dwarf ironclads, and its crews often live aboard for months or years. The same kit builds the named ship Pride of Adar.")}
                src, add = extra[a['slug']]
                base_text = a['text'].split('\n\n')[0]
                if add.strip()[:20] not in base_text:
                    a['text'] = base_text + add
                if src not in a['src']:
                    a['src'].append(src)
            else:
                title, aliases, lore, srcs = spec
                slug = re.sub(r'[^a-z0-9]+', '-', title.lower()).strip('-')
                if slug in by and by[slug].get('kind') != 'vehicle':
                    slug = slug + '-ship'
                a = by.get(slug) or {'title': title, 'slug': slug, 'kind': 'vehicle', 'ew': None, 'dz': None, 'text': '', 'src': [], 'tag': '', 'aliases': []}
                a.update({'title': title, 'aliases': aliases, 'text': lore, 'src': list(srcs), 'tag': FAC_NAME[fid]})
                if slug not in by:
                    by[slug] = a
                    arts.append(a)
            a['text'] = a['text'] + '\n\n' + card(u)
            a['card'] = dict({k: u[k] for k in CARD_KEYS if k in u}, fac=FAC_NAME[fid], c=COLORS[fid])
            if comp(fid) not in a['src']:
                a['src'].append(comp(fid))
            pe = arimg.get(fid, {}).get(u['name'])
            if pe:
                p = pe[0]
                cap = '%s (%s)' % (a['title'], FAC_NAME[fid])
                entry = [p, cap, (pe[2] if len(pe) > 2 else 'Mantic Games website (manticgames.com)') + ', picture ' + pe[1]]
                cur = [e for e in imgs.get(a['slug'], []) if e[0] != p]
                imgs[a['slug']] = cur + [entry] if cur else [entry]
    json.dump(wiki, open(os.path.join(base, 'pannithor_wiki.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(imgs, open(os.path.join(base, 'pannithor_images.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(arts), 'articles')


if __name__ == '__main__':
    main()
