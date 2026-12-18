import json, os, re

BASE = os.path.dirname(os.path.abspath(__file__))
HEAD = '## Armada rulebook lore'


def R(*p):
    return 'Armada rulebook (Mantic Games), ' + ('p. %s' % p[0] if len(p) == 1 else 'pp. %s-%s' % p)


NEW = [
    ('Naval History of Pannithor', 'topic', '', ['naval history'], [R(58, 73)],
     "The Armada rulebook's background chapter, \"Seas of Fire and Blood\", tells the story of Pannithor's navies. A sailors' saying holds that battles are won on land but wars are decided at sea: without warships no nation could turn back invaders from over the water, protect its merchants or keep distant colonies alive.\n\n"
     "## The call of the oceans\n\nThe elves were the first to sail the open sea, singing living trees into sleek twin-hulled ships with great fin-shaped sails. Some old elves called the world Shalath'enir, \"between the seas\". The forebears of the Sea Kindreds sailed for knowledge rather than power, charting coasts and islands, founding colonies and helping the first Celestians build the Pass of Khoem. In Ophidia they paid a high price to use the river passages, and a trip arranged by the Ophidians brought them into a bloody clash with the salamanders in the bays of the Sable Sea before a truce was agreed.\n\n"
     "## The God War and the Time of Darkness\n\nThe God War wrecked whole fleets in storms and sorcery; only scraps of legend survive, of dwarf ships evacuating cities, demon-crewed warships capsized by the Nereticans, and Ahmunite bone-ships burned by the salamanders. When much of the dwarf race fell to the Abyss and fled to Tragar, the High Sea of Bari became a battlefield, and dwarf warships grew bigger, tougher and steam-driven. The Ophidians fortified the River Ophid and so controlled all trade between east and west, laying the foundations of the League of Infamy. Elf sea captains turned rivalrous and warlike, a sign of the split that would see the Twilight Kindred break away.\n\n"
     "## The Age of Expansion\n\nAfter a thousand years of darkness, men recovered fastest and built the first great merchant fleets: northern galleys, cogs, caravels, carracks, and dwarf-built galleons carrying marines. Pirates and privateers followed the wealth, so merchant ships began to carry mercenary marines, and ogres became the most prized of all. The Great Plague of 2325 spread from rats aboard merchant ships. Nations lined their coasts with towers and batteries. The elves struck back at the Twilight Kin and at the barbarians of Vieshlar, and the princes of Adaren built the first Stormcallers.\n\n"
     "## Ice and flood\n\nWinter froze the seas and trapped fleets in the ice. In the far north the Varangur kept fighting with their icebreaker dragonships. Winter's war broke the salamander empire, and Kthorlaq led the survivors west to three volcanic peaks north of Nyr-Ahmun, where she gave her life to shield them. When Valandor defeated Winter, the sudden thaw unleashed the Great Flood. Valandor walled Therennia Adar against the water but drowned saving what he could; his body lies atop the Tower of Walldeep.\n\n"
     "## A time of conflict\n\nThe Infant Sea now linked the great cities of the world: the Golden Horn, the Mouth of Leith, the Ophidian twin cities Hokh-oul and Hokh-tar. Sea trade became the main source of wealth, slave fleets of the Twilight Kin clashed with the salamanders, and pirate crews hid among the waterways of the Drowned Republic. In the thousand years since, Basilea has become the strongest naval power of men, Valentica and Geneza are rising, the Empire of Dust probes past the Straits of Madness, and the Free Dwarfs and Imperial Dwarfs eye each other across the water.\n\n"
     "## The flooding of the Abyss and the war for the oceans\n\nTwelve hundred years after Winter, the Wicked Ones broke out again. The Green Lady, channelling her power through the Thuul Arch-Mythicans of the Trident Realms, flooded the Abyss and stopped them. Possessed hulks have risen from the depths ever since, and the Nereticans guard their undersea kingdoms against demons. Today orcs, Imperial Dwarfs with their Dreadnoughts, the Varangur and Northern Alliance in the north, and the restless elf fleets of High Warden Madriga all fight for the oceans."),
    ('Line of Battle', 'topic', '', ['line of battle', 'ships of the line', 'ship of the line'], [R(68), R(73)],
     "The line of battle is the fighting method of the human navies. Heavy cannon were mounted low along both sides for stability, which left a ship's bow and stern weak: a raking shot down the length of the hull did terrible harm while the attacker faced only a few chase guns. So fleets formed long lines and traded broadsides as they passed. Battles fought like this were often indecisive; one small trade quarrel between Geneza and Primantor lasted nearly three days.\n\n"
     "The answer was to break the line. A big, tough ship such as the Basilean Dictator, with its reinforced prow, leads straight into the enemy broadsides, lets them cross its T, and if it survives slips through a gap in their line, raking one enemy's bow and another's stern at once. The ships behind follow and turn on the disordered enemy.\n\n"
     "Human fleets class their ships as ships of the line (several stacked gun decks; the biggest, such as the Basilean Dictator and Genezan Conqueror classes, carry over 700 crew and 80 or more guns), frigates, which do most of the fighting, and lighter sloops and brigs that hunt in packs, finish off cripples and pull sailors from the water."),
    ('Life at Sea', 'topic', '', [], [R(59)],
     "For the sailors of the Kingdoms of Men, Basilea and the merchant fleets of the Infant Sea, a ship is home for most of their lives, with only short spells ashore. Life aboard is cramped, dirty, hard and dangerous: swabbing decks, rowing the boats, working the sails and rigging aloft. Discipline is strict, and punishments run from latrine duty to irons or a flogging.\n\n"
     "Good captains know morale matters as much as order. Sailors get leisure hours for sea shanties, jigs, scrimshaw carving and plenty of rum, which with lemon and sugar also keeps scurvy away. Balanced well, this turns a crew into a close, well-drilled fighting unit."),
    ('Great Plague', 'event', '', ['Great Plagues', 'Time of Woe'], [R(60)],
     "In 2325 the Great Plagues swept Upper Mantica, striking men, elves and dwarfs alike. Victims wasted away, coughed blood and broke out in bluish welts before dying. The plagues lasted almost 12 years, the Time of Woe, and were blamed on mutated rats aboard merchant ships in the western ports: sea trade both opened up the world and brought it low. Only Ophidia, a hub of that trade, escaped, and the Ophidians have been distrusted ever since."),
    ('Boons of the Gods', 'item', '', ['God Boons'], [R(66)],
     "Artefacts thought lost for more than 500 years. One turned up in a thrice-warded chest aboard the privateer frigate Earnest Fate, captured by the dwarf Hunter Avalanche. When King Golloch heard, he secretly ordered the Warsmiths commanding his best ships to find any other Boons still out there."),
    ('Avalanche', 'vehicle', 'Dwarfs', [], [R(66)],
     "A dwarf Hunter. On its first voyage out of Dolgarth into the Infant Sea it met the privateer frigate Earnest Fate east of the Forsaken Isles. The Fate lowered its colours, then fled under full sail for the Drowned Republic; the dwarfs chased it at full steam, caught it near the Ruins of Vantoria, outgunned it and boarded it, finding one of the Boons of the Gods in the hold."),
    ('Earnest Fate', 'vehicle', '', [], [R(66)],
     "A privateer frigate crewed by mercenaries and laden with gold, said to have left the Ophidian port of Hokh-oul bound for the free city of Rimenese (which Rimenese denies). It was run down and boarded by the dwarf Hunter Avalanche near the Ruins of Vantoria, and found to be carrying one of the Boons of the Gods."),
    ('Falvalyr', 'person', 'Elves', [], [R(70)],
     "The finest sea captain of Adaren and in line to command the Sea Guard. He swore to kill a giant kraken seen off the Lihrian Coast, hunted it for three days into the Endless Sea, blinded it with his bolt throwers and slew it. Warriors of Medu'Syth then chased the elves home and attacked Therennia Adar by sea and land. To end the assault Falvalyr offered himself to the Thuul as a sacrifice in exchange for peace. He boarded a Naiad howdah, the Nereticans withdrew, and he was never seen again."),
    ('Assault on Therennia Adar', 'event', '', [], [R(70)],
     "An attack by the Nereticans of Medu'Syth, taking revenge for the kraken killed by the elf captain Falvalyr. Naiads on armoured conch howdahs rode sea serpents into the Bay of Adar, tentacles rose to smash elf ships, and Riverguard, Placoderms and Thuul broke into the outer walls. It ended when Falvalyr gave himself up to the Thuul in return for peace."),
    ('Jalgin Saltbeard', 'person', 'Dwarfs', ['Jalgin Thistledew', 'Jalgin'], [R(72)],
     "A dwarf Warsmith of the Thistledew clan, which served neither the Imperial nor the Free Dwarfs but guarded the great chainway linking them. He learned his trade aboard the GrimmStone Oath Forger and then commanded the RuneAxe Orcs' Bane against orc raiders, until the Abyssal Dwarfs cut the chainway and slaughtered his people.\n\nNow a privateer with letters of marque from the Golden Horn, the Free Dwarfs of Estacarr and even the Imperial Dwarfs of Dolgarth, he leads a crew of bitter veterans and berserkers who hate Tragar above all. \"The chains of fellowship forged by our kin are now broken. What now is left but blood, plunder, and vengeance?\""),
    ('Oath Forger', 'vehicle', 'Dwarfs', [], [R(72)],
     "A dwarf GrimmStone on which Jalgin Saltbeard served his apprenticeship."),
    ('Orman Akaon', 'person', 'Basileans', ['Akaon'], [R(68), R(76)],
     "High Admiral of the Brothermark and commander of the Basilean war fleet. From his flagship, Hegemon's Fury, he has won more battles than any Basilean naval commander before him. \"The surest means to peace is faith, and a powerful navy. But faith must be tested, and power must be proven.\""),
    ('Mhorgoth the Faceless', 'person', 'Undead', ['Mhorgoth'], [R(70)],
     "An infamous necromancer who destroyed the Free Dwarf city of Ironhold on the southern edge of Tragar, killing Dwarf Lord Thorrik Rockfist. He left by sea aboard the ghost hulk Howling Dread, while his undead fleet stayed behind to ravage the coasts of the Low Sea of Suan until the Basileans destroyed it."),
    ('Howling Dread', 'vehicle', 'Undead', [], [R(70)],
     "An immense undead hulk that seems to turn ghostly or solid at Mhorgoth the Faceless's will. Fighting a joint Free Dwarf and Basilean fleet, it sank three ships of the line and many brigs before, badly damaged, it simply vanished. It has been seen many times since, striking at the forces of good almost at random, and was last reported heading west across the Endless Sea, where rumour speaks of a darkness rising from a misty isle."),
    ('Cold Pillager', 'vehicle', 'Undead', [], [R(70)],
     "An undead bone-hulk of Mhorgoth's fleet. In a day-long duel with the Basilean Abbess-class Protector both ships were dismasted and drifted together burning; its skeleton crew boarded, only to be torn apart by ogre mercenaries hidden in the Protector's hold. The Cold Pillager was scuttled and lies off the Isle of Kurros."),
    ('Protector', 'vehicle', 'Basileans', [], [R(70)],
     "A Basilean Abbess-class warship. It fought the undead bone-hulk Cold Pillager all day until both were wrecked and tangled together; when the skeletons boarded, a half-company of ogre mercenaries waiting in its hold destroyed them."),
    ('Ironhold', 'place', 'Free Dwarfs', [], [R(70)],
     "A Free Dwarf city on the southern fringe of Tragar, destroyed by the necromancer Mhorgoth the Faceless; Dwarf Lord Thorrik Rockfist died in the attack. It is now haunted by revenants and wailing spirits."),
    ('Pass of Khoem', 'place', '', ['Khoem'], [R(58)],
     "A chain of canals, tunnels, locks and lakes through the mountains joining the River Ophid to Nun-Pevet and the Sandstone Sea, built long ago with the help of elves and the first Celestians. It still opens the south and east to trade."),
    ('Golden Horn', 'place', 'Basileans', ['City of the Golden Horn'], [R(65), R(68)],
     "The capital of Basilea and, since the Great Flood, a huge seaport joining the Infant Sea and the Low Sea of Suan, one of the strongest and busiest ports in Pannithor. Trade fleets come and go from its fortified sea walls, and its Toll Forts limit how many Free Dwarf ships may pass. Golloch the Conqueror once besieged it, but the Basilean fleet cut his supply lines and shelled his army from the bays until he gave up."),
    ('Drowned Republic', 'place', '', [], [R(65)],
     "Flooded lands of old Primovantor whose tangled waterways are almost impossible to patrol, a haunt of pirate crews of men, elves, dwarfs and ogres."),
    ('Vieshlar', 'place', 'Elves', ['Reclamation of Vieshlar'], [R(61)],
     "A land the elves lost to human barbarians and trolls. A fleet led by the princes Iansalor and Larongar burned the coastal camps and the Sea Guard of Adaren took it back. The hunt for the trolls lasted years and cost Iansalor his life at the ruins of Ej; Larongar returned a hero and was crowned king."),
    ('Larongar the Vengeful', 'person', 'Elves', ['Larongar'], [R(61)],
     "An elf prince of Adaren who reclaimed Vieshlar with his rival Iansalor and won the final battle in the ruins of Ej after Iansalor fell. He was crowned king and hoped the victory would return the elves to greatness."),
    ('Stormcaller', 'vehicle', 'Elves', ['Stormcallers'], [R(61)],
     "The first great elf warships built after the God War: triple-hulled, lateen-sailed, with a slender mage's tower at the stern. Nothing their size could match their speed and handling, and their mages could turn the winds and strike enemies with lightning, fog and squalls."),
    ('Black Tusk', 'vehicle', 'Orcs', [], [R(94)],
     "An orc Smasher with an iron gore's head on its prow, captained by Vurgug. In the rulebook story it rams a human sloop to pieces, then runs up on a three-decker, buries its tusk in the bow and sends its Morax over the fighting ramps."),
    ('Vurgug', 'person', 'Orcs', [], [R(94)],
     "An orc captain of the Smasher Black Tusk, who laughs like a maniac from the fighting platform over the ram and thinks a good scrap is the life."),
]

ADD = {
    'basileans': ("Basilea has perhaps the finest navy of men. Its ships are brilliant white with golden prows dedicated to the Shining Ones; priests bless every cannonball, and the biggest ships are floating temples. Famous names include Wrath of Domivar, Kolosu's Glory and Hegemon's Fury. Basilean sailors excel at bringing their broadsides alongside or across an enemy's bow, and Basilea invented the tactic of breaking the enemy line. The navy was shaped by a disaster: during the failed purge of Tragar an Abyssal Dwarf fleet sank or took almost all the troop ships on the Low Sea of Suan, and only the first ships of the line, forerunners of the Abbess class, saved some 300 men. Since then Basilean shipwrights have thickened their hulls and added guns to match dwarf ironclads. The fleet is led by High Admiral Orman Akaon.", [R(68), R(76, 78)]),
    'orcs': ("The orc navy began when a Krudger watched two fleets blaze away at each other and said \"Yessssssss!\". Orcs cannot build or sail ships, so goblin Gadjits design them and goblin crews build them from whatever is to hand, following two rules: make them faster, make them kill more. An orc fleet looks like floating wreckage until its prows reveal saws, drills and huge rams. Their battle ships use one tactic, so they lean on smaller, specialised support ships.", [R(80, 84)]),
    'empire-of-dust': ("The Ahmunite war barges were raised from the depths by the High Priests, rebuilt from the polished bones of the Mighty Dead and crewed by silent, tireless dead. So far the salamanders, helped by the Imperial Dwarfs, have kept them in the Infant Sea and out of Upper Mantica, but their resources seem endless. Their fleets use wind, oars and sorcery, form lines of battle as in ancient times, and then use their nimble galleys to bring short-ranged weapons and magic to bear. Before battle the whole fleet stops, oars raised in salute to the fallen, before the drums start.", [R(86, 88)]),
    'dwarfs': ("Dwarf ships, the ironclads, are armoured, smoke-belching paddle steamers with the most accurate guns at sea. They are commanded not by sea captains but by Warsmiths, with apprentice Warsmiths as officers, and no two are quite alike because Warsmiths keep improving them. Not relying on the wind, dwarf battle ships fight on their own initiative rather than in a line. Once only Golloch's empire had a real navy, but the Free Dwarfs now rule the Low Sea of Carrog, raid into the Garric Gulf and, by treaty with Basilea, sail the Infant Sea, which enrages Golloch.", [R(90, 92)]),
    'dictator': ("The rulebook adds that a Dictator's three and a half gun decks can bring up to 100 cannon to bear in a broadside, and that when the smoke clears few foes are not driftwood.", [R(76)]),
    'basilean-abbess': ("Abbess-class ships are floating convents of the Sisterhood. Huge brass pipes in their aft chapels fill the air with sacred music. The sisters are fine sailors and feared marines with flails, glaives and bows, and an Abbess often boards rather than trading broadsides. Whole Orders of the Sisterhood sometimes go to war alone with fleets of Abbess-class ships and Gur Panthers.", [R(77)]),
    'basilean-elohi': ("Elohi-class ships are swift two-masted warships with a heavenly beacon on the prow whose blue flame burns as long as the Elohi fight with the fleet. Some are doubly blessed, their golden fittings humming with an aegis that turns aside cannonballs and even spells.", [R(77)]),
    'gur-panther': ("Between a frigate and a brig in size, the Gur Panther is a fast Sisterhood design that ties up enemy ships with hit-and-run attacks until an Abbess-class ship can come alongside, fire a broadside and board.", [R(78)]),
    'gunbrig': ("Gunbrigs are cheap conversions of small merchant ships with a big mortar fixed facing forward, mainly for lobbing shells over coastal forts; inaccurate, but feared by even the toughest crews. Gunbrigs shelled Golloch's army at the siege of the Golden Horn, which led the dwarfs to build the Thunderer.", [R(78), R(92)]),
    'basilean-sloop-squadron': ("Small lateen-sailed ships with one gun deck, mostly guarding the Golden Horn and hunting pirates along the coast; with a fleet they scout and escort.", [R(78)]),
    'ripper-hulk': ("Taller than most castles, a Ripper Hulk seems to float on willpower alone, moving under far too many tattered sails to the endless clank of mysterious gears. The fleet's top Krudger commands it. It heads for the biggest enemy it can reach and goes to work with goblin-cranked saws that can cut a three-decker in half, battering rams that dent dwarf ironclads, and a huge grappling arm that holds the victim while the Ax warriors board.", [R(80)]),
    'smasher': ("The rulebook story \"Smash!\" follows the Smasher Black Tusk under Vurgug, ramming a sloop and then a three-decker with its iron gore's head while troll-driven paddle wheels give it a run-up against the wind.", [R(81), R(94)]),
    'orc-hammerfist': ("The smallest orc battle ship, too light to ram, so the Gadjits fit it with huge mechanical flails and pneumatic battering rams instead. It is the ship of choice for the real thrill-seeking orc.", [R(81)]),
    'blood-runner': ("One of the most useful orc ships, with heavy broadsides and a huge drill on the prow for holing enemy hulls. It is captained by rare old orcs and crewed mostly by goblins, and mocked for not sticking around after crippling a foe, though without it the big orc ships would reach the enemy far less often.", [R(84)]),
    'bombboat': ("Designed by goblin Banggits around a huge, dangerous mortar, with one job: shoot the biggest target it can find. Orcs who love loud bangs volunteer, and are usually deaf after a battle or two.", [R(84)]),
    'orc-rabble-squadron': ("Small goblin sailing ships that work without orcs. They make a nuisance of themselves, then dart through gaps in the line to board ships already stuck in a fight using grapple harpoons, and leave to hunt again as soon as they win.", [R(84)]),
    'orc-maul': ("In the rulebook story \"Smash!\" the Ripper Hulk Maul trades cannon fire with three human battleships.", [R(94)]),
    'monolith': ("Monoliths carry part of the power of Nehkesharr in the temple of Shobik on the stern and the Jewels of Shobik set into the hull: where a Monolith sails, Nehkesharr lives. An Ahmunite prince captains it with a whole cabal of priests. In battle the priests work the Rituals of the Elements to call storms and lightning, while balefire catapults, enchanted ballista bolts and skeleton archers pound the enemy. Its crews accept no parley and give no mercy.", [R(86)]),
    'empire-of-dust-war-galley': ("War galleys once fought the salamander frigates for the Sandstone Sea. They sail under square rig and drop oars in battle to outmanoeuvre the foe. Their dead captains are as skilled and disciplined as in life, which enemies only realise when ballista bolts go through their hulls like papyrus.", [R(87)]),
    'khopeshii': ("Named for their blade-like outline, Khopeshii tie up enemy ships until the war galleys arrive. A cohort of Revenants waits on deck, and the prow drops as a boarding ramp.", [R(87)]),
    'dust-chaser': ("Single-masted galleys first built to patrol the southern River Ophid, now the mainstay of the fleet: numerous, well armed, quick and dependable support for the battle ships.", [R(88)]),
    'soul-hunter': ("Small ships carrying a spinning armillary set with Jewels of Shobik that imprisons a raging Djinn. Its field of power ages everything nearby: hulls rot, guns rust and men wither, and the souls of those who succumb feed the High Priests' spells.", [R(88)]),
    'empire-of-dust-slave-squadron': ("Flotillas of slave galleys at the front of the fleet. By the High Priests' rites the slave guardians are sacrificed in place of others: a shot meant for a war galley sinks a slave galley instead, or a fallen Revenant rises while a guardian dies. They accept it willingly, for it lets them rest at last.", [R(88)]),
    'dreadnought': ("The rulebook adds that Imperial Dwarfs have built Dreadnoughts at Dolgarth since retaking it, to rule the Infant Sea.", [R(72), R(90)]),
    'grimmstone': ("The standard dwarf battle ship, often mistaken for a frigate by captains who then regret it. It is the easiest ironclad for a newly promoted Warsmith to build and command. Its few guns fire fast and accurately from broadside sponsons, and fully enclosed gun decks behind rune-sealed hatches make it hard to board.", [R(91)]),
    'runeaxe': ("A RuneAxe is a GrimmStone hull that trades guns for crew space, with grapple launchers instead of the upper gun deck. It steams in, grapples through hulls and masts, drops boarding ramps disguised as gunport shields, and sends in Ironwatch Marines who clear the deck with rifles before closing with axes.", [R(91)]),
    'dwarf-fury': ("First named Fulgria's Fury, the Fury carries a giant flame belcher on its upper deck and fuel in triple-armoured tanks below. It sprays the target with oil and then lights it, so even the sea around burns. It is the bane of wooden ships and works against ironclads too.", [R(92)]),
    'dwarf-thunderer': ("The dwarfs' answer to the Basilean Gunbrigs that shelled them at the siege of the Golden Horn, as close to admitting a failure as dwarfs come. Gears, tray latches and rotating crank locks make its mortar the most accurate at sea.", [R(92)]),
    'dwarf-hunter': ("The lightest, fastest dwarf ship, named for hunting pirates and raiders along the coast. In battle it more often carries urgent messages and cargo between bigger ships, where its speed and armour make a safe relay.", [R(92)]),
    'orcs-bane': ("The rulebook tells its story: it was commanded by Jalgin Saltbeard to guard the dwarf chainway against orc raiders, and after the Abyssal Dwarfs cut the chainway it became his privateer ship, feared across every ocean.", [R(72)]),
    'hegemon-s-fury': ("Flagship of Orman Akaon, High Admiral of the Brothermark, who has won more battles from its deck than any other Basilean commander.", [R(68), R(76)]),
    'salamanders': ("The rulebook's history: in ancient times the salamander fleet was small but its ships were huge, scaled with drake hide and nearly fireproof, and it fought elf explorers in the Sable Sea until a truce. Their empire reached far east across the Sable Sea. Winter's war broke it, and Kthorlaq led the survivors to three volcanic peaks north of Nyr-Ahmun, where she gave her life to raise a shield over them. After the Flood they found themselves on islands overlooking the new Infant Sea and set out to rule it, fighting the Twilight Kin slave fleets and holding back the Empire of Dust.", [R(58), R(64, 65), R(67)]),
    'elves': ("The elves were Pannithor's first sailors, building living twin-hulled ships and charting the world for knowledge. After the God War their fleets turned to defending their coasts, and after the Twilight Kin's betrayal they struck back, reclaiming Vieshlar and building the Stormcallers. Today the Sea Kindreds roam far again under High Warden Madriga, searching for something no one else understands.", [R(58, 61), R(72)]),
    'twilight-kin': ("The rulebook says elf sea rivalries after the God War foreshadowed the Twilight Kindred's split. They murdered King Therinsor Leafblade and sacrificed his twin children to a Fiend of the Abyss at the Bloodshrine in the Wailing Spires. After the Flood their slave fleets began trading in earnest, which set them against the salamanders.", [R(60, 61), R(65)]),
    'northern-alliance': ("Northern Alliance longships sail from the fjords of the Iceblood Coast, coated in enchanted ice and rowed by Galley-Trolls, with crews of northmen, half-elves and ogres. They clash with the Successor Kingdoms and the Varangur, and like the elves of Therennia Adar they scour the Endless Sea for something; the Wicked Ones are now watching the Winterlands.", [R(72)]),
    'varangur': ("The Varangur built icebreaker dragonships long ago and kept fighting through Winter's war, cutting off her retreating forces, which later emboldened Korgaan to send them south. From the Frozen Sea they raid Barica, skirmish with the Northern Alliance and wage war on the Abyssals.", [R(64), R(72)]),
    'trident-realm': ("The Nereticans of the Trident Realms helped the Green Lady flood the Abyss, and the Wicked Ones have never forgiven them; they fight demons beneath the waves unseen by the land races. The Medu'Syth once attacked Therennia Adar to avenge a slain kraken.", [R(58), R(70, 71)]),
    'forces-of-the-abyss': ("Abyssal fleets are thought to be warships washed into the Abyss by the flood, or lost at the end of the war with Winter, fused with their crews into demonic things. They burst up from the depths like sea monsters before unfurling sail and firing brimstone.", [R(71)]),
    'undead': ("The rulebook's undead fleet is that of the necromancer Mhorgoth the Faceless: his hulk the Howling Dread, and the bone-hulks such as the Cold Pillager that raided the Low Sea of Suan until the Basileans destroyed them.", [R(70)]),
    'kingdoms-of-men': ("Of the new Kingdoms of Men, Valentica and Geneza are trying to become naval powers in the Infant Sea, slowed by their own politics and by pirates and smugglers from their own coasts. Geneza builds Conqueror-class ships of the line.", [R(67, 68)]),
    'ogres': ("Ogre mercenaries are the most prized marines at sea. Since merchant ships began carrying hired fighters against boarders, ogre bands have made fortunes; hidden in the hold of the Abbess-class Protector, a half-company of them destroyed the boarding skeletons of the Cold Pillager.", [R(60), R(70)]),
    'therennia-adar': ("Valandor raised its great walls against the Great Flood, and it is now usually called Walldeep. The Adaren Sea Guard became the Therennian Sea Guard, protectors of the city. Valandor's body lies atop the Tower of Walldeep. The Nereticans of Medu'Syth once broke into its outer defences.", [R(64, 65), R(70)]),
    'infant-sea': ("Born of the Great Flood, the Infant Sea joins the Golden Horn, the Mouth of Leith and the Ophidian twin cities Hokh-oul and Hokh-tar, and has become the richest and most fought-over water in Mantica.", [R(65)]),
    'golloch': ("Golloch besieged the Golden Horn but was driven off when the Basilean fleet cut his supply lines and shelled his army. When a dwarf Hunter found one of the Boons of the Gods, he secretly ordered his Warsmiths to find the rest.", [R(66), R(68, 69)]),
    'green-lady': ("Twelve hundred years after Winter, the Green Lady, nearly spent, channelled her power through the Thuul Arch-Mythicans to flood the Abyss and stop the Wicked Ones' great offensive.", [R(71)]),
    'god-war': ("At sea the God War wrecked whole fleets. Legends tell of dwarf ships evacuating cities, demon-crewed warships capsized by the Nereticans, and a Primovantan fleet fighting on into a maelstrom. It ended when Domivar used the Black Axe to create the Abyss.", [R(59)]),
    'straits-of-madness': ("Ghost ships haunt the Straits, and the salamanders, with help from the Imperial Dwarfs, have so far stopped every Empire of Dust attempt to pass them into Upper Mantica.", [R(67), R(86)]),
}

ALIAS = {'therennia-adar': ['Walldeep']}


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
