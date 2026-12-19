import json, os, re

BASE = os.path.dirname(os.path.abspath(__file__))
HEAD = '## Seas Aflame lore'


def S(*p):
    return 'Armada: Seas Aflame (Mantic Games), ' + ('p. %s' % p[0] if len(p) == 1 else 'pp. %s-%s' % p)


NEW = [
    ('On Dread Tides', 'topic', '', ['air supremacy', 'air power'], [S(48, 50)],
     "The Seas Aflame background chapter opens with the war in the air. Wars across Pannithor are won or lost at sea, but no admiral now trusts to guns and seamanship alone: when the smoke parts, drakes and other fliers may already be diving on the fleet.\n\n"
     "## The first fliers\n\nThe elves were first. Millennia ago Aethmar, the Prince of Fathoms, loosed a flight of drakon riders on a dwarf fleet that still sailed in wooden hulls with open gundecks, and fire from above won the day. The shame drove the dwarfs to build their great ironclads, and it was centuries before they had fliers of their own. Ever since, from the assault on Therennia Adar to the endless skirmishes of the Infant Sea, fleets have sailed with flying squadrons. Often the two air wings cancel each other out; but when one can fall on isolated ships it is devastating, and few admirals now put to sea without some air cover.\n\n"
     "## Beasts of the air\n\nMost races start with beasts. Elf nobles ride drakons, smaller cousins of the dragons, in a bond of near-symbiotic trust matched only by the salamanders and their fiery scorchwings, which turn tarred rigging into kindling. The dwarfs at first built steam airships, which proved too slow against drakons and gryphons, so they caught and tamed the giant mountain ravens of Abkhazla and Halpi to fly beside their gunships. The orcs press the biggest slashers into service, carrying goblin-forged cages that drop dazed and furious Morax onto enemy decks.\n\n"
     "## Flying machines\n\nMen dreamed of flight by their own ingenuity. The inventors of Geneza, Primantor and Valentica tried hide wings and pedal-driven rotors, all failures, and goblins stole many designs and, ignoring natural law, alone made fast winged machines work. Men settled on the hot-air balloon; their aeronauts ride the winds as lookouts and bomb decks from above, guarded by squadrons of nimble fliers in the Successor Kingdoms. The Basileans rely on faith instead: the rare Sky Altar carries a blessed statue of one of the Ur-Elohi, crewed by Paladins, and is in truth a flying ship.\n\n"
     "## Countering fliers\n\nThe surest answer to fliers is fliers. But more and more captains carry missile troops, from Basilean crossbows to dwarf Ironwatch rifles, to drive attackers off, and the safest place from bombs is locked in a boarding action, where few admirals would risk hitting their own ship. The other answer, refined since ancient times, is magic (see Sorcery of the Seas)."),
    ('Sorcery of the Seas', 'topic', '', ['naval magic'], [S(50, 52)],
     "Wizards hurling spells from the tall aft-castle towers of warships are a recent sight, once unthinkable to anyone but the elves.\n\n"
     "## Elves and Ophidians\n\nThe first elves to cross the open sea did it with magic: bringing wind to their sails, parting cloud to steer by the stars and smiting their enemies. They gathered every scrap of sea-lore they could find, long before men built anything better than coracles. In the far south they met the Ophidians, a race of sorcerous men who wanted only knowledge and power. The Ophidians gave the elves lore \"worth a thousand kingdoms\", and the elves helped build their temple cities and taught them new magic. So the seeds of necromancy were sown, and death magic still thrives in Ophidia, to the elves' eternal shame.\n\n"
     "## Magic spreads\n\nPerhaps to restore the balance, the elves later taught magic to others, and the Empire of Primovantor rose to rival both the elves and Ophidia. Men kept that knowledge after Primovantor fell. Yet sailors feared spellcasters aboard, where one mishap could burn a ship to ash. Things changed as the elves summoned winds, the salamanders sent flocks of scorchwings, the dwarfs built ironclads, orcs unleashed goblin Wiz and God-speakers, Abyssal Dwarf ships carried infernal weapons and the Empire of Dust sailed on dark magic alone.\n\n"
     "## The magical arms race\n\nNow the richest admirals of the Kingdoms of Men, from Aprusa to Geneza, bid for the best wizards with gold, fine quarters and mage-towers on their flagships. Poor captains make do with hedge-wizards, much to the crew's annoyance. Basilea builds altars on its Dictator-class ships for high priests and war wizards. When mages clash at sea, sandbanks burst from the seabed, giant waves scatter battle lines, unnatural winds threaten masts and fireballs burn sails, and fliers try to hunt down the enemy casters.\n\n"
     "## A fleet that silences magic\n\nRumours speak of a fleet of unknown design in the east whose very presence makes spells fizzle and pains wizards. So far only half-mad explorers tell the tale."),
    ('Coastal Defences', 'topic', '', ['coastal fortifications', 'coastal forts'], [S(9), S(51, 52)],
     "As navies grow stronger, kingdoms fortify their coasts against invasion by sea. Old fortresses and keeps are refitted with naval cannon, and stone forts can safely keep a ready supply of red-hot shot, which makes them deadly to wooden ships. Naval architects such as Taramos of Geneza are in demand, and his squat round towers are spreading along the coasts of the Kingdoms of Men.\n\n"
     "Few can match the Imperial Dwarfs, whose batteries are sealed in thick rock and iron bands. Dolgarth is closed even to fliers, its iron-bound sea-gates opening only for loyal dwarf ships. In Basilea the sea-walls and toll-forts of the Golden Horn come close, and were vital in holding off Golloch's expansion.\n\n"
     "## In Armada\n\nSeas Aflame adds fortifications to the game: fortresses, land and sea forts, watchtowers and shore gun and mortar emplacements, bought for a fleet like ships. The rules are in the Coastal Defences chapter of the Armada rules reader."),
    ('Balance of Power', 'event', '', ['The Balance of Power'], [S(53, 55)],
     "The current events of Seas Aflame. A shadow is growing in the far corners of Pannithor, and fleets put to sea in numbers not seen since the struggles after the Great Flood. Since Halpi's Rift opened, peace seems a distant dream, though the fight over the Nexus of Power has brought a short pause.\n\n"
     "## In the north\n\nThe Varangur have been seen on the open sea, leaving the Frozen Sea for the first time, apparently stalking the expeditions of the Northern Alliance. Perhaps Korgaan wants whatever Talannar seeks; some say it is the source of a rising darkness on an island missing from every map. Northern Alliance warships range far across the Endless Sea, crewed by men, elves, dwarfs and trolls, and have already fought the elves. The Northern Alliance ship Vellelion nearly destroyed an elf squadron until a ghostly elf vessel flying the silver sun of High Warden Madriga appeared from the mist and drove it off. Madriga's tiny squadron then sailed north-west into uncharted seas without stopping to help its own kin.\n\n"
     "## In the Infant Sea\n\nThe salamanders are stretched thin by pirates, slavers and Ahmunite invasions, and their frigates have been seen sailing south through the Pass of Khoem, an act that suggests dire times. Meanwhile the Twilight Kin grow bolder, sending out large Butcher-class ships and Crone-cabals. Yet even their power is mysteriously waning, each ritual harder than the last, and they hunt for the source of this magical drain.\n\n"
     "## Ophidia\n\nThe Ophidians watch everything. A lone Free Dwarf steamship has limped home from the Far East and sailed unharmed into an Imperial Dwarf port; their spies east of Khyrathor have gone quiet and trade has slowed to a trickle; and some great shadow is dimming the magical leylines and blinding their divination. They also know of elf fleets far across the Endless Sea and of a dark force waking there, which they claim to control. The God-Kings have sent emissaries west, toward the new darkness, rather than east toward the power they themselves helped to raise."),
    ('Ophidia', 'place', '', ['Ophidians', 'Ophidian'], [S(50), S(54, 55)],
     "A southern realm of sorcerous men. When the first elves reached it they found a people already richer and more advanced than men in Mantica, who had learned the mystic arts from allies and thralls east of what is now the Sable Sea. They traded lore with the elves and learned magic in return, and death magic and dark sorcery have flourished there ever since.\n\n"
     "Its God-Kings and Magi rule through knowledge, with spies everywhere. They profit from other peoples' disasters and act only when their own power is threatened. In Seas Aflame they are alarmed by a shadow over the leylines and by a darkness rising beyond the Endless Sea, and have sent emissaries west. The Basilean escort in the book's opening story was carrying Ophidian riches to the Hegemon."),
    ('Madriga', 'person', 'Elves', ['High Warden Madriga', 'Madriga, High Warden of the Seas'], [S(53), S(60)],
     "High Warden of the Seas and legendary hero of the Sea Kindreds, whose device is a silver sun. Wave Dancer frigates are said to be her favourite ships. When the Northern Alliance warship Vellelion was about to destroy an elf squadron far out at sea, her ship appeared from magical mists and her small squadron routed it with uncanny speed and precise shooting. She then sailed north-west into uncharted waters without pausing to help the stricken elves, her eye fixed as always on some greater prize no one else understands."),
    ('Dictator-Captain Jakobe', 'person', 'Basileans', ['Jakobe'], [S(3)],
     "Captain of the Elohi-class Basilean warship Apollyon in the story that opens Seas Aflame. Escorting three merchantmen carrying Ophidian riches to the Hegemon, with six sloops, he was ambushed in a sorcerous mist by four small Twilight Kin ships, two-headed drakes that killed the Elohi guarding his ship, and a nightmare warship that boarded the Apollyon. He woke in chains on his own sterncastle, where a Twilight Kin noble told him they had come not for the cargo but for his soul."),
    ('Apollyon', 'vehicle', 'Basileans', [], [S(3)],
     "An Elohi-class Basilean warship with a heavenly beacon at its prow that bathed its crew in the blue light of their angelic guardians. Captained by Jakobe, it was taken by Twilight Kin raiders while escorting a treasure convoy."),
    ('Katrina von Specctra', 'person', 'Basileans', [], [S(4)],
     "Captain of the Basilean ship Hegemon's Wisdom. \"Take heart! The enemy sail beneath the shadow of monsters. We sail beneath the light of the Elohi.\" She is also a captain upgrade for the Basilean fleet in Armada."),
    ('A\'kurza', 'person', 'Salamanders', ['Akurza'], [S(72)],
     "A salamander arkosaur, captain of the Tyrant-class battle ship Raptor's Revenge. She hunted the orc pirates of Nargug's Wreckers for three weeks, then baited them by making her ship look stricken. She let the Winggits bomb her decks and the orc ship ram and board her, and only when Nargug himself swaggered aboard did she release six ranks of tyrants hidden behind her. She showed his head to the rest of his rabble fleet as three Komodon sloops appeared on the horizon to finish them."),
    ('Raptor\'s Revenge', 'vehicle', 'Salamanders', [], [S(72)],
     "A salamander Tyrant-class battle ship commanded by the arkosaur A'kurza, which destroyed Nargug's Wreckers."),
    ('Nargug the Noseless', 'person', 'Orcs', ['Nargug', "Nargug's Wreckers"], [S(72)],
     "An orc pirate whose crew, Nargug's Wreckers, had begun to draw a flotilla of barely seaworthy ships to his crossbones flag. That fame drew the salamanders: he boarded what looked like a stricken Tyrant-class ship and was cut down when its hidden tyrants charged."),
    ('Captain Aelfred', 'person', 'Northern Alliance', ['Aelfred'], [S(53), S(67)],
     "Captain of the Northern Alliance warship Vellelion. At the Battle of the Iceblood Strait, with his sails ablaze and his guns spent, he called his crew to the oars for ramming speed. Facing High Warden Madriga far out at sea, he broke off, judging his mission more important than risking his ship."),
    ('Vellelion', 'vehicle', 'Northern Alliance', [], [S(53)],
     "An infamous Northern Alliance warship under Captain Aelfred. It nearly destroyed an elf squadron before High Warden Madriga's ships drove it off."),
    ('Phobeus Darkheart', 'person', 'Twilight Kin', ['Vice Admiral Phobeus Darkheart'], [S(61)],
     "Vice Admiral of the Leith Warfleet of the Twilight Kin. \"I care not for their lives, their gold, or their ships. Victory is but a hollow shade unless I harvest their screams.\" He is also a captain upgrade for the Twilight Kin fleet in Armada."),
    ('Skaalk the Faceless', 'person', 'Varangur', ['Skaalk'], [S(67)],
     "A Frost-Mage of Varghold in the service of Korgaan. \"In Korgaan's name I smite thee! Go now to the bottom of the sea... I have no mercy to spare! My soul is ice.\""),
    ('Gorefang Bluejaw', 'person', 'Orcs', ['Gorfang BlueJaw', 'Gorfang Bluejaw'], [S(32)],
     "An orc Ripper Hulk captain who boasts of having the biggest slashers this side of Halpi: if the cannons fail, send in the Morax. Armada's Companion lists him as Gorfang BlueJaw, an orc captain upgrade."),
    ('\'Stonedog\' Flinteye', 'person', 'Dwarfs', ['Stonedog Flinteye', 'Flinteye'], [S(37)],
     "A dwarf sharpshooter who likes the drakes to fly low, so their riders can see him shoot the beast out from under them. He is also a dwarf captain upgrade in Armada."),
    ('Bilx Batwing', 'person', 'Orcs', [], [S(8)],
     "A goblin Winggit pilot. His reputed last words were that he wasn't scared of anything, shortly before a Mountain Drake swallowed his Winggit whole."),
    ('Gruk Goldtooth', 'person', 'Ogres', [], [S(38)],
     "An ogre mercenary: \"Flying's fer the birds. Dyin's fer the rabble. Winnin's fer the Ogres... Fer a price.\""),
    ('Bragg Grimspear', 'person', 'Dwarfs', [], [S(41)],
     "A dwarf Ravenmaster who captures giant ravens in the hills. The bigger and smarter the raven, he tells his rangers, the more dwarfs it keeps safe at sea."),
    ('Falk Vindikor', 'person', 'Kingdoms of Men', [], [S(38)],
     "Master Wizard aboard the Pride of Primantor, who draws the magic he senses in the western wind and the sea spray and turns it into fire."),
    ('Pride of Primantor', 'vehicle', 'Kingdoms of Men', [], [S(38)],
     "A Kingdoms of Men ship carrying the Master Wizard Falk Vindikor."),
    ('Sarya Amathene', 'person', 'Elves', [], [S(58)],
     "A Sea Kindred drakon rider: \"Up there, above the clouds, we fall into only two groups: the hunters, and the hunted.\""),
    ('Aethmar', 'person', 'Elves', ['Aethmar, the Prince of Fathoms', 'Prince of Fathoms'], [S(48)],
     "The Prince of Fathoms, an ancient elf commander who first unleashed drakon riders on a dwarf fleet, millennia ago, and won the battle from the air."),
    ('Taramos of Geneza', 'person', 'Kingdoms of Men', ['Taramos'], [S(51)],
     "A naval architect of Geneza whose squat, round coastal towers are spreading through the Kingdoms of Men."),
    ('Riardo Vinezzio', 'person', 'Kingdoms of Men', ['Vinezzio'], [S(49)],
     "One of the inventors of men who tried to build flying machines. Many of his designs were captured by goblins, who made them work."),
    ('Dolgarth', 'place', 'Dwarfs', [], [S(51)],
     "The great Imperial Dwarf port city. Its coastal batteries are sealed in rock and iron, it is said to be impenetrable even to fliers, and its massive iron-bound sea-gates open only for loyal dwarf ships."),
    ('Battle of the Iceblood Strait', 'event', 'Northern Alliance', ['Iceblood Strait'], [S(67)],
     "A northern sea battle where Captain Aelfred of the Northern Alliance, his sails burning and his cannon spent, ordered his crew to the oars and rammed the enemy."),
    ('Rimestone', 'item', 'Northern Alliance', ['Rimestones'], [S(68)],
     "A fossilised frostwyrm egg set into the keel of every northern Serpent warship, taken from a secret place in the Drake's End Mountains. The dragon figurehead draws on it to blast the enemy with icy breath."),
    ('Crucible of Flame', 'item', 'Salamanders', [], [S(64), S(66)],
     "A fire burning at the prow of salamander Drakes and Heralds, home to a greater fire elemental that an arkosaur can call out to smite the enemy."),
    ('Light of Kthorlaq', 'item', 'Salamanders', [], [S(66)],
     "Carried by salamander Warden squadrons, it draws on the primordial power of the Three Kings to throw a magical shield over them and nearby ships, as Kthorlaq shielded the salamanders from Winter."),
]

ADD = {
    'elves': ("Seas Aflame says the elves learned modern shipbuilding from the Celestians and explored much of the world before other races left their coasts, seeking knowledge rather than power. Their ships have barely changed in millennia. In the groves behind Therennia Adar shipwrights sing living trees into curved twin hulls; every ship is a gilded work of art, unique rather than uniform. Lateen sails carry them fast in light winds, and their mages keep the weather in their favour. Their main weapons are bolt throwers with enchanted ammunition that can pierce a dwarf ironclad, though bigger ships also carry slender cannon whose magical firepowder goes off with a pop, not a bang, and hits as hard as any human gun. Elf fleets rely on speed, manoeuvre and hit-and-run tactics, and their support ships are a planned part of the battle, never an afterthought.", [S(58, 60)]),
    'twilight-kin': ("Seas Aflame calls the Twilight Kin the tyrants of the Infant Sea. Exiled to the land for ages, they reached the ocean only when the Great Flood opened their home at the Mouth of Leith, and they knew the Sea Kindreds would make building a big fleet slow. They began with small pirate and slaver squadrons, which set them against the newly arrived salamanders, who meet slavers with a quick and fiery death. Through dark rites and pacts they have grown stronger, raiding as far as the Ice Blood Coast and the Vieshan Gulf. Their ships grow ever more like the Nightstalkers they are bound to, and their big warships hide in a shroud of darkness that warps the sight and sanity of anyone who looks at them. In the opening story of the book their raiders and two-headed drakes take a Basilean warship, not for its cargo but for its captain's soul.", [S(3), S(61, 63)]),
    'salamanders': ("Seas Aflame says only the salamanders rival the elves at sea. When the first elves passed Ophidia into the east, they found an empire of reptilian peoples with warships and deep sea-lore, who gave the newcomers their first real taste of naval war. Today the navy is small but elite, with big, powerful ships and well-drilled crews, often led by arkosaurs; many salamanders are spawned already knowing how to sail. Their ships have barely changed in millennia, built against old foes such as the Xirkaali Empire, and protected from flame by drake-pelts and dragonscale. They call themselves guardians of the Three Kings, police the Infant Sea against Twilight Kin slavers and Ahmunite bone-fleets, and pirates flee their fanned sails. Recently they have bought heavy cannon from the Imperial Dwarfs, though the book warns that the two peoples' ambitions will clash. They were the first to class their ships strictly, and every ship of a class is identical; even their support ships are too valuable to throw away.", [S(64, 66), S(72)]),
    'northern-alliance': ("Seas Aflame: the northern fleets share designs that have served for centuries, fast ships that trade heavy guns for agility and boarding gear. Much of the Northern Alliance's fighting is done by Icekin, dwarfs, snow trolls and ogre mercenaries, and they make up for light broadsides with dwarf-forged guns and great harpoons charged with ice magic. Their battle ships are armoured in enchanted ice. To outsiders they look just like the Varangur, but the two are bitter rivals who most often fight on the Frozen Sea. Northern Alliance warships now range across the Endless Sea at Talannar's command.", [S(53), S(67, 70)]),
    'varangur': ("Seas Aflame: tales of dragon-headed Varangur longships and their berserkers, razing ports in Korgaan's name, are told in every northern dockside tavern. They pack their decks with bloodthirsty warriors, fire cannon plundered from beaten foes with each shot cursed by their mystics, and see the Northern Alliance as pretenders who betrayed Korgaan's ways. Lately they have left the Frozen Sea for the open ocean for the first time, apparently stalking Northern Alliance expeditions.", [S(53), S(67)]),
    'valandor': ("Seas Aflame: developed from the Stormcaller trimarans with which the elves first conquered half the oceans, the triple-hulled, lateen-sailed Valandor is far faster and nimbler than its size suggests, its gilded hull thrice-warded against firepowder. Its stern carries a Hall of Battle, often holding a troop of Therennian Sea Guard, slender mage-towers and even a drakon eyrie. Only the finest admirals command one, with hand-picked crews who fight together like a single living thing. It is the pride of the Sea Kindreds.", [S(58)]),
    'leafblade': ("Seas Aflame: the only single-hulled elf warship, shaped like a leaf of the moonwillow, the sacred tree of Therennia Adar. Its crews are sworn to the Green Lady and live an almost monastic life aboard, often for months or years. The nearest thing the elves have to a workhorse, it can outrun human and orc ships or trade broadsides with dwarf ironclads.", [S(59)]),
    'drakon-s-fury': ("Seas Aflame: triple-hulled warships that fight like the drakons they are named for, charging into the heart of the enemy line while oversized bolt throwers fire quarrels enchanted with fire spells. Elves who serve too long aboard are said to turn almost bestial, lost in the thrill of the hunt.", [S(59)]),
    'wave-dancer': ("Seas Aflame: elegant twin-hulled frigates, said to be High Warden Madriga's favourites. They balance speed and strength perfectly, and captains are reluctant to be promoted off them.", [S(60)]),
    'storm-chaser': ("Seas Aflame: lightly armed catamarans where Sea Kindred captains learn their trade, darting in like a squall, sailing rings round the enemy and slipping out of range again.", [S(60)]),
    'argus-squadron': ("Seas Aflame: the finest scouts in Pannithor and the smallest elf ships. Their prows hold glowing magestones; once in position, mages on bigger ships commune with them and pass uncanny farsight to nearby gun crews.", [S(60)]),
    'twilight-kin-butcher': ("Seas Aflame: the most heavily armed Twilight Kin ship, named for the murderous creatures on its decks. Its prow is a gaping maw that writhes as it closes, gargoyles swarm its parapets, and it carries only huge carronades. It closes fast, shreds hulls at short range and then grapples, the hull itself seeming to twist open new boarding hatches to release the cutthroats inside.", [S(61)]),
    'soulbane': ("Seas Aflame: usually seen with a Butcher, the Soulbane is the surgical blade to the Butcher's bludgeon, emerging from its shadow-shroud to pound enemies with heavy guns and cursed bolts. Summoner-Crones in its coven-towers hex the strongest enemy ships to a crawl for the Butchers, then it withdraws to do it again.", [S(62)]),
    'assassin': ("Seas Aflame: the fastest Twilight Kin warship, built to strike from behind. Using bigger ships as cover, it manoeuvres directly ahead of or behind its prey and rakes it with its prow guns; its light broadsides are rarely used.", [S(62)]),
    'twilight-kin-impaler': ("Seas Aflame: low, sleek ramships with jagged reinforced prows for holing enemy ships so the fleet can finish them off. Their captains are the most sadistic of their race, feeding on the screams of the drowning.", [S(63)]),
    'twilight-kin-banshee': ("Seas Aflame: a sloop of war whose nightmarish prow lets out a wave of sound that stirs the deepest ancestral fears, leaving enemy crews too shaken to work.", [S(63)]),
    'needlefang-squadron': ("Seas Aflame: tiny ships that flit around the bloodiest fighting like Khopacati piranha. Magic bound in their hulls absorbs power from dying enemies and passes it to nearby Twilight Kin guns.", [S(63)]),
    'salamander-drake': ("Seas Aflame: enormous battle ships like floating volcanoes, with armoured hulls, coal-black gunports and towers. Corsairs in the crew pick off enemy leaders with firelocks in boarding actions, scorchwings perch on the aft-castles, and a Crucible of Flame burns at the prow until an arkosaur calls out the fire elemental inside. Their weakness is poor manoeuvrability, but the salamanders refuse to change them, and so far their faith has held.", [S(64)]),
    'salamander-tyrant': ("Seas Aflame: usually the largest ships on the Infant Sea, a smaller and nimbler Drake named for the tyrant boarding party housed in its armoured compartments. Tyrants were once nearly extinct but grow in number with each spawning; their brutality gives even ogre mercenaries pause.", [S(65), S(72)]),
    'j-koor-uk': ("Seas Aflame: the most common salamander ship, solid and versatile, with balanced lines and many guns. It holds the line of battle with disciplined seamanship and gunnery, softening the enemy for the decisive assault.", [S(65)]),
    'salamander-herald': ("Seas Aflame: powerful frigates, the smallest ships with a Crucible of Flame. Their arkosaurs divine where to strike and point the fleet at the enemy's weak spot with gouts of flame, and the elementals' energy seems to speed the whole fleet.", [S(66)]),
    'komodon': ("Seas Aflame: gunboat sloops with prows shaped like the beasts they are named for, firing explosive shot that arcs over fort walls and big ships. They are almost sacred to the salamanders, embodying the eruptions of the Three Kings.", [S(66), S(72)]),
    'salamander-warden-squadron': ("Seas Aflame: small squadrons carrying the Light of Kthorlaq, which shields them and nearby ships as Kthorlaq shielded the salamanders from Winter.", [S(66)]),
    'busse': ("Seas Aflame: the first Busse was designed by a mystic who dreamed, at Korgaan's prompting, of a longship big enough to carry an army across the Frozen Sea. The clans built it, but it was so unwieldy that smaller ships had to tow it through the ice; still, its dragon prow emerging from the mist sent several border forts running. Busses now trade agility for firepower: heavy cannon, and fore and aft decks for catapults that wreck coastal forts. Their warriors shelter under a shield of enchanted ice woven over the ribcages of giant leviathans.", [S(68)]),
    'varangur-busse': ("Seas Aflame tells the Busse's origin in a Korgaan-sent dream (see the Busse page); Varangur mystics call down Korgaan's wrath from their decks.", [S(68)]),
    'northern-alliance-serpent': ("Seas Aflame: the pride of the northern fleets, big enough to trade blows with a Basilean battle ship yet fast enough to break a line and board. Broad, shallow-drafted and low, they are agile and hard to hit. In each keel sits a Rimestone, a fossilised frostwyrm egg, which lets the dragon figurehead breathe ice on the enemy.", [S(68)]),
    'varangur-serpent': ("Seas Aflame describes the Serpent as shared by the northern fleets: shallow-drafted, low and fast, with a Rimestone in the keel powering the icy breath of its figurehead.", [S(68)]),
    'northern-alliance-icebreaker': ("Seas Aflame: war-galleys with rams of ensorcelled ice that smash channels through the frozen sea for the fleet. They let the Northern Alliance break out of its icebound home and cut through the Crystal Sea as Talannar sends squadrons north, and in battle their rams hole or cripple enemies for boarding.", [S(69)]),
    'varangur-icebreaker': ("Seas Aflame describes the northern Icebreaker as a war-galley with a ram of ensorcelled ice, cutting channels through the Frozen Sea and holing enemy ships.", [S(69)]),
    'draakar': ("Seas Aflame: the largest oared ship of the north and for centuries the peak of shipbuilding on the Frozen Sea and the Iceblood Coast, built only to get alongside and board. Its oars are now pulled by a few galley-trolls, leaving room for more warriors.", [S(69)]),
    'varangur-draakar': ("Seas Aflame describes the Draakar as the classic northern raider, rowed by galley-trolls and packed with boarders.", [S(69)]),
    'skeid': ("Seas Aflame: frigate-sized, wolf-headed longships, among the nimblest of their class. They are named after the Shadowhunter of Norj legend, a great black wolf that stole villagers and vanished like smoke, and dart between rocks, floes and enemy ships to deliver their payload.", [S(70)]),
    'varangur-skeid': ("Seas Aflame describes the Skeid wolfship, named for the Shadowhunter of Norj legend, as one of the nimblest ships of its size.", [S(70)]),
    'snekkja': ("Seas Aflame: oared sloops used as bomb vessels, with mortars on the foredeck for shelling forts and battle lines. In Nordgared society they are often crewed by old or wounded sailors too frail for Draakar raids who still long to fight.", [S(70)]),
    'varangur-snekkja': ("Seas Aflame describes the Snekkja as an oared mortar sloop, often crewed by veterans too old for the raids.", [S(70)]),
    'karvi-squadron': ("Seas Aflame (which spells it Kaavi): light whale-hunting boats that hunt in packs between the big ships, picking off stragglers and tangling much larger ships with barbed spear-launchers so the Skeids and Draakars can board.", [S(70)]),
    'varangur-karvi-squadron': ("Seas Aflame (spelled Kaavi there): whale-hunters that slow enemy ships with barbed spears for the boarders.", [S(70)]),
    'drakon-riders': ("Seas Aflame: elf nobles ride drakons, smaller cousins of the dragons, in a bond of trust that is almost symbiotic. Aethmar, the Prince of Fathoms, first loosed them on a dwarf fleet millennia ago.", [S(48, 49)]),
    'scorchwing-flight': ("Seas Aflame: fiery elemental fliers that strike fear into sailors, whose wooden ships and tarred rigging are matchwood to them. Arkosaurs direct whole flocks of them, and they perch on the aft-castles of Drakes awaiting the call.", [S(49), S(51), S(64)]),
    'giant-mountain-raven': ("Seas Aflame: after their airships proved too slow, the dwarfs tamed the giant mountain ravens of Abkhazla and Halpi, raising them from hatchlings or having rangers catch the best wild birds.", [S(49), S(41)]),
    'dwarf-airship': ("Seas Aflame: the dwarfs built many steam airships, but drakons and gryphons out-flew them, and despite their bomb loads they were often useless; the dwarfs turned to giant ravens instead.", [S(49)]),
    'kingdoms-of-men-gryphon': ("Seas Aflame: navies of the Kingdoms of Men favour small, nimble fliers, perhaps inspired by elf drakon riders. In the Successor Kingdoms noble warriors on them guard the slow bombing balloons.", [S(50)]),
    'kingdoms-of-men-air-balloon': ("Seas Aflame: after centuries of failed flying machines, men settled on the hot-air balloon. Its aeronauts ride the winds as lookouts and drift over the battle dropping bombs on enemy decks, guarded by mounted fliers.", [S(49, 50)]),
    'sky-altar': ("Seas Aflame: a glowing sign of divine power carrying a blessed statue of one of the Ur-Elohi, crewed by Paladins. These rare altars are in effect flying ships.", [S(50)]),
    'assault-slasher': ("Seas Aflame: the orcs press their biggest, meanest slashers into service as flying transports carrying goblin-forged cages that drop dazed and very angry Morax onto enemy decks, before the slasher turns on enemy fliers.", [S(49)]),
    'winggit': ("Seas Aflame: goblins alone mastered fast winged flying machines, partly from designs stolen from men, through gleeful disregard for natural law. The book's cover shows one over a sea battle.", [S(49)]),
    'basilean-elohi': ("In the story that opens Seas Aflame, Elohi circle the warship Apollyon like a halo before two-headed drakes kill them one by one, and the ship's holy beacon dims with each loss.", [S(3)]),
    'halpis-rift': ("Seas Aflame: Halpi's Rift, the Nexus of Power, was uncovered by the Abyssal Dwarf Dravak Dalken deep in the Halpi Mountains. It burst out in a torrent of magic that wasted the land for leagues and threw a many-coloured beam into the sky seen across Mantica. It multiplies spellcasters' power at a terrible cost, cracking the veil between worlds. Talannar and the Northern Alliance are gathering unlikely allies to cap it, but it has also woken a secret Talannar kept in the north, and drawn the gaze of a hungry new threat far to the east.", [S(55)]),
    'talannar': ("Seas Aflame: Talannar is gathering a council of the most powerful leaders of Pannithor to drive back the darkness and cap Halpi's Rift. His ships scour the Endless Sea, and the Nexus has woken a secret he long kept in the north.", [S(53), S(55)]),
    'frozen-sea': ("Seas Aflame: a desolate ocean, frozen solid in places and a maze of jagged bergs elsewhere, long the hunting ground of the Varangur and where they most often fight the Northern Alliance. Icebreakers cut channels through it.", [S(67), S(69)]),
    'golden-horn': ("Seas Aflame: its fabled sea-walls and toll-forts almost rival Dolgarth for firepower, and were vital in holding off Golloch.", [S(51)]),
    'mantica': ("Seas Aflame includes a two-page map of Pannithor showing the seas where Armada is fought.", [S(46, 47)]),
}

ALIAS = {'karvi-squadron': ['Kaavi Squadron', 'Kaavi']}


def slug(t):
    return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')


def place(text, sec):
    text = re.sub(r'\n\n' + re.escape(HEAD) + r'\n\n.*?(?=\n\n## |\Z)', '', text, flags=re.S)
    m = re.search(r'\n\n## (Ship card|Fleet list)', text)
    block = '\n\n' + HEAD + '\n\n' + sec
    if m:
        return text[:m.start()] + block + text[m.start():]
    return text.rstrip() + block


def main():
    p = os.path.join(BASE, 'pannithor_wiki.json')
    d = json.load(open(p, encoding='utf-8'))
    by = {a['slug']: a for a in d['articles']}
    for title, kind, tag, aliases, src, text in NEW:
        s = slug(title)
        a = by.get(s)
        if a and a.get('kind') != kind:
            s = s + '-' + kind
            a = by.get(s)
        if not a:
            a = {'title': title, 'slug': s, 'kind': kind, 'ew': None, 'dz': None, 'text': '', 'src': [], 'tag': tag, 'aliases': []}
            d['articles'].append(a)
            by[s] = a
        a.update({'title': title, 'kind': kind, 'tag': tag, 'text': text, 'aliases': list(dict.fromkeys([title] + aliases))})
        for x in src:
            if x not in a['src']:
                a['src'].append(x)
    for s, (txt, src) in ADD.items():
        a = by[s]
        a['text'] = place(a['text'], txt)
        for x in src:
            if x not in a['src']:
                a['src'].append(x)
    for s, al in ALIAS.items():
        a = by[s]
        a['aliases'] = (a.get('aliases') or []) + [x for x in al if x not in (a.get('aliases') or [])]
    json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(d['articles']), 'articles')


if __name__ == '__main__':
    main()
