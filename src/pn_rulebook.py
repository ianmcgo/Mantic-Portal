import json, os, re

BASE = os.path.dirname(os.path.abspath(__file__))
RB = 'Armada rulebook (Mantic Games)'
P3 = RB + ', p. 3'
P18 = RB + ', p. 18'
NERVE = RB + ', Nerve chapter'
BOARD = RB + ', Boarding Actions chapter'
TURN = RB + ', Movement chapter (Turning)'
REPAIR = RB + ', Repairs and Leaving the Battle'
FLEET = RB + ', Building a Fleet chapter'
HEAD = '## From the Armada rulebook'

NEW = [
    ('Abbess Petrynia', 'person', '', ['Petrynia'], [P3],
     "Abbess Petrynia is a Basilean commander of the Sisterhood who sails in the flagship Enduring Grace. In a story in the Armada rulebook she arrives too late to save a fort and the burning villages on the western coast of Keretia, raided by the orc pirate Uggikh of the Swift Skulls, and swears by the light of the Elohi to make the orcs pay.\n\n"
     "With three Gur Panthers in support she forms a line of battle against two orc Smashers and four smaller orc ships. Her orders: break their line, aim high and bring their rigging down, then take Uggikh's head. The Enduring Grace takes broadsides into her bows but holds, passes between the two Smashers and wrecks the orc sails and masts with disciplined fire, then aims low into their decks while the Gur Panthers hunt the trailing ship as a pack.\n\n"
     "She signals close action, grapples a Smasher and leads the Sisterhood warriors over the side with glaives. She duels the orc captain, hamstrings him and runs him through, only to learn he is not Uggikh at all: Uggikh has a new ship. Out of the smoke comes a Ripper Hulk, not seen in those waters for years, and Petrynia feels the Shining Ones abandon her. The story ends there."),
    ('Sister Horatia', 'person', '', [], [P3],
     "A Basilean sister serving aboard Abbess Petrynia's flagship, the Enduring Grace. She reports to the Abbess when the orc Smashers of Uggikh's fleet spot the Basilean line."),
    ('Uggikh of the Swift Skulls', 'person', '', ['Uggikh'], [P3],
     "Uggikh leads the Swift Skulls, an orc pirate flotilla raiding the Basilean coast. His orcs were driven from the foothills of Abkhazla by Golloch's dwarfs and took to piracy; so long as they stayed away from his holds, Golloch did not care, and Uggikh became Basilea's problem.\n\n"
     "His raiding fleet burned villages and a fort on the western coast of Keretia. When Abbess Petrynia boarded one of his Smashers and killed its captain, the dying orc laughed that he was not Uggikh: the real Uggikh had a new ship, a Ripper Hulk that then loomed out of the smoke over her flagship."),
    ('Swift Skulls', 'group', '', [], [P3],
     "The orc pirate band of Uggikh of the Swift Skulls. In the Armada rulebook story its fleet has at least two Smashers, four smaller ships with prows of flails, drills and whirling blades, goblin archers (Goblin Spitters) on the aftcastles, and a Ripper Hulk as Uggikh's new flagship."),
    ('Enduring Grace', 'vehicle', 'Basileans', [], [P3],
     "The Basilean flagship of Abbess Petrynia, with a gilded prow and a crew of disciplined sisters of the Sisterhood. In the Armada rulebook story she leads three Gur Panthers against Uggikh's orc pirates, breaks the orc line between two Smashers and boards one of them, before Uggikh's Ripper Hulk appears out of the smoke."),
    ('Smasher', 'vehicle', 'Orcs', ['Smashers', 'Orc Smasher'], [P3],
     "A big orc warship. Seen from a Basilean deck, Smashers are ugly piles of towers, siege engines, fighting platforms and sails, an insult to seafaring and far more dangerous than the sum of their parts. Uggikh of the Swift Skulls brought two to raid the coast of Keretia."),
    ('Ripper Hulk', 'vehicle', 'Orcs', ['Ripper Hulks'], [P3],
     "A huge black orc ship that looms like the shadow of a mountain, with fire blazing from two great eyes, tattered sails and hundreds of orcs aboard. A Basilean abbess judged that not even twenty ships could beat one. Uggikh of the Swift Skulls took one as his new flagship; none had been seen in those waters for many years."),
    ('Barrihon Ironmantle', 'person', '', ['Barrihon'], [P18],
     "Barrihon Ironmantle is a silver-bearded dwarf Warsmith of the Imperial Dwarf Navy. In an Armada rulebook story he faces an Empire of Dust flotilla of small bone-coloured galleys, scoffing that the Ahmunites are bringing antiques to war while knowing that their disciplined, tireless crews are nothing like mindless ghost ships.\n\n"
     "He sends his GrimmStones (among them the Thunderguard) and Furies forward in an arrowhead, with RuneAxes in reserve. His rifled shells and canister shot smash the galleys, and the Furies EmberHeart and Oakenbane burn a great war galley half to ash with their flame cannons. As the Hunter-class ironclads pick off the rest, he sends the three RuneAxes to board the prize he really wants: the Monolith Shobik's Wrath. Its queen, Sarib-Tia the Infinite, destroys the boarders with the Ritual of the Elements."),
    ('Sarib-Tia the Infinite', 'person', '', ['Sarib-Tia'], [P18],
     "Sarib-Tia the Infinite is a fabled Ahmunite princess of the Empire of Dust, merciless in life and in undeath and said to be nearly four thousand years old. She commands the Monolith Shobik's Wrath, scourge of the Carrick Gulf.\n\n"
     "When Barrihon Ironmantle's dwarf ironclads scattered her flotilla she watched unmoved, planning to have words with her captains once they were raised from the depths and their ships restored. As three RuneAxes came alongside to board, she ordered the Ritual of the Elements: her High Priests chanted, the jewels in the idol's eyes flickered, storm clouds gathered, and lightning struck the Jewels of Shobik. The Monolith blazed with energy that engulfed the RuneAxes, leaving them drifting with their engines dead and their crews turned to skeletons in their armour. Ships of metal, she said, may stop ballistas, but they will not protect the dwarfs from Shobik's Wrath."),
    ('Shobik\'s Wrath', 'vehicle', 'Empire of Dust', [], [P18],
     "A notorious Empire of Dust Monolith, scourge of the Carrick Gulf, commanded by Sarib-Tia the Infinite. It has at least 50 pairs of huge oars and a giant statue on its deck in gold and jade, with the skull face of a dagger-toothed creature of legend; great jewels are set in the idol's eyes. Its High Priests can work the Ritual of the Elements, calling lightning onto the Jewels of Shobik to blast boarders. Barrihon Ironmantle's attempt to capture it with three RuneAxes ended with their crews reduced to skeletons."),
    ('Monolith', 'vehicle', 'Empire of Dust', ['Monoliths', 'bone-hulk', 'bone-hulks'], [P18],
     "An Ahmunite bone-hulk, the name old dwarf sailors give the great flagships of the Empire of Dust. A Monolith hangs back from the fighting, driven by many pairs of huge oars, and carries a giant idol on its deck. The most famous is Shobik's Wrath."),
    ('Thunderguard', 'vehicle', 'Dwarfs', [], [P18],
     "A dwarf GrimmStone in Barrihon Ironmantle's fleet, whose crew had fought the undead before. In the battle against Sarib-Tia's flotilla it was hit by the carronades of an Ahmunite war galley, venting steam from burst pipes while its engineers fought to hold the pressure."),
    ('EmberHeart', 'vehicle', 'Dwarfs', ['Emberheart'], [P18],
     "A dwarf Fury in Barrihon Ironmantle's fleet. With its sister ship Oakenbane it flanked a great Ahmunite war galley and burned it half to ash with flame cannons, almost emptying their tanks."),
    ('Oakenbane', 'vehicle', 'Dwarfs', [], [P18],
     "A dwarf Fury in Barrihon Ironmantle's fleet. With its sister ship EmberHeart it flanked a great Ahmunite war galley and burned it half to ash with flame cannons."),
    ('Ritual of the Elements', 'item', '', [], [P18],
     "An Empire of Dust rite worked by the High Priests aboard a Monolith. As they chant, the jewels in the idol's eyes glow, storm clouds gather and the sea swells; lightning then strikes the Jewels of Shobik and the ship blazes with energy that can kill the crews of nearby ships outright. Sarib-Tia the Infinite used it against Barrihon Ironmantle's RuneAxes."),
    ('Ulberto', 'person', '', [], [NERVE],
     "Ulberto led a cannon crew on the gundeck of the Nyssian battleship Pegasus. In the Armada rulebook story his crew fired for nearly six minutes and won a hard fight against an elf ship, which was left listing and sinking. Moments later a dragon swept over the Pegasus and set it ablaze. The fire spread through the gundeck and rigging; Ulberto ordered his men to run, but as he climbed the ladder he saw the flames reach the powder kegs, the last thing he ever saw."),
    ('Pegasus', 'vehicle', '', [], [NERVE],
     "A Nyssian battleship. After beating an elf ship in a gunnery duel it was set on fire by a dragon and blew up when the flames reached its powder kegs, killing the cannon crew leader Ulberto among many others."),
    ('Kullbag the Berserk', 'person', '', ['Kullbag'], [BOARD],
     "An orc Krudger-Captain of the Gore. The Armada rulebook quotes him at the start of the Boarding Actions chapter, with a plain plan: jump aboard, cut the enemy to pieces, and if they kill you, kill them back."),
    ('The Gore', 'group', '', ['Gore'], [BOARD],
     "An orc crew or fleet led by Krudger-Captain Kullbag the Berserk."),
    ('Krugagark\'s Krushers', 'group', '', ['Krugagark', 'Krugagark’s Krushers'], [BOARD],
     "A band of ogre mercenaries. In an Armada rulebook story, three heavily laden merchant ships leaving the Serpent's Mouth were caught in a storm by seven Twilight Kin raiders with twin hulls and black, shark-fin sails. With the heavy guns shut for fear of flooding, the merchants were shot to pieces, then boarded from both sides by elves in black armour with crossbows, spears and nets, who were after the crews as slaves for the pits of Leith. The captain bellowed into the hold that he would pay double, and the Krushers burst out and killed every raider, scuttled their ships and threw the bodies into the sea. An ensign who survived tells the tale."),
    ('Serpent\'s Mouth', 'place', '', [], [BOARD],
     "A sea passage or harbour mouth. Merchant ships laden with riches were attacked by Twilight Kin raiders soon after leaving it, and were saved only by the ogres of Krugagark's Krushers."),
    ('Captain Lorenzo of Geneza', 'person', '', ['Lorenzo'], [BOARD],
     "A sea captain of Geneza, killed at the Third Battle of Tyris' Gate. His reported last words, quoted in the Armada rulebook, were \"Don't give up the ship!\""),
    ('Geneza', 'place', '', [], [BOARD],
     "Home of Captain Lorenzo of Geneza, who fell at the Third Battle of Tyris' Gate."),
    ('Third Battle of Tyris\' Gate', 'event', '', ['Tyris\' Gate', 'Tyris’ Gate'], [BOARD],
     "A sea battle at Tyris' Gate, where Captain Lorenzo of Geneza died crying \"Don't give up the ship!\" The name means there were at least two earlier battles there. Tyris is the Ice Kindred king whose frozen gate guards their land, so the gate may be his, but the rulebook does not say."),
    ('Altrisk Blackblood', 'person', '', ['Altrisk'], [REPAIR],
     "Captain of the Dark Harvest. The Armada rulebook quotes him beside the rules for leaving the battle: the sea is a cruel mistress, and anyone who tempts her wrath has already given up their life, so they may as well be put to good use."),
    ('Dark Harvest', 'vehicle', '', [], [REPAIR],
     "The ship of Captain Altrisk Blackblood."),
    ('Nala-Zhalar', 'person', '', ['Arch-Magi Nala-Zhalar', 'Nala-Zhalar of Amaa-khopet'], [FLEET],
     "Arch-Magi Nala-Zhalar of Amaa-khopet. The Armada rulebook quotes this boast at the start of Building a Fleet: with a thousand ships one could conquer a nation, but with one stroke of the quill one can conquer the world."),
    ('Amaa-khopet', 'place', '', [], [FLEET],
     "Home of Arch-Magi Nala-Zhalar."),
    ('Keretia', 'place', '', [], [P3],
     "A Basilean coastal land. Uggikh of the Swift Skulls' orc pirates burned the villages and a fort along its western coast, bringing Abbess Petrynia's fleet down on them. Spelling read from a photo of the rulebook."),
]

ADD = {
    'basileans': ("Abbess Petrynia of the Sisterhood sails in the gilded flagship Enduring Grace with Gur Panthers in support. After orc pirates under Uggikh of the Swift Skulls burned the western coast of Keretia, her disciplined sisters broke the orc line, shot away their rigging and boarded a Smasher with glaives, before Uggikh's Ripper Hulk appeared.", P3),
    'orcs': ("Orcs driven from the foothills of Abkhazla by Golloch's dwarfs turned pirate, among them Uggikh of the Swift Skulls with his Smashers, smaller ships with prows of flails, drills and whirling blades, and Goblin Spitters loosing bows from the aftcastles. Uggikh's new flagship is a Ripper Hulk, a black mountain of a ship with fire in its two great eyes.\n\nKullbag the Berserk, Krudger-Captain of the Gore, sums up orc boarding tactics: \"Jump aboard! Cut 'em to pieces! If they kill you, kill 'em back!\"", [P3, BOARD]),
    'dwarfs': ("The Imperial Dwarf Navy is known for grim efficiency and legendary gunnery. Warsmith Barrihon Ironmantle led GrimmStones (including the Thunderguard), the Furies EmberHeart and Oakenbane, RuneAxes and Hunter-class ironclads against an Empire of Dust flotilla, and lost three RuneAxes trying to board the Monolith Shobik's Wrath.", P18),
    'empire-of-dust': ("Ahmunite crews are disciplined and tireless, pulling together like ants, nothing like mindless ghost ships. Their fleets mix small bone-coloured galleys, war galleys packed with ancient carronades and enchanted ballistas, and great Monoliths such as Shobik's Wrath of Sarib-Tia the Infinite, whose High Priests can call down the Ritual of the Elements. Arch-Magi Nala-Zhalar of Amaa-khopet is quoted in the rulebook boasting that one stroke of the quill can conquer the world.", [P18, FLEET]),
    'twilight-kin': ("Twilight Kin raiders sail in packs of twin-hulled ships with black sails jagged like shark fins, striking out of storms. Their boarders wear black armour and use crossbows, spears and nets to take prisoners as slaves for the pits of Leith. One such raid was wiped out by the ogres of Krugagark's Krushers hidden in a merchant's hold.", BOARD),
    'salamanders': ("A Salamander proverb quoted in the Armada rulebook: \"Fight not in anger, or it shall dictate all you do. Fight instead like the sea, implacable, mysterious, and undefeatable.\" The rulebook also shows a Salamander pirate emblem: a grinning salamander head in a tricorn hat and eyepatch over crossed cutlasses and an anchor.", TURN),
    'golloch': ("Golloch's dwarfs drove orcs out of the foothills of Abkhazla. Golloch did not care that they took to piracy instead, as long as they kept away from his holds.", P3),
    'ogres': ("Ogre mercenaries are a hidden weapon at sea. Krugagark's Krushers, hired by a merchant captain for double pay, burst from the hold and killed a whole Twilight Kin boarding force.", BOARD),
    'garric-gulf': ("The Armada rulebook names the Monolith Shobik's Wrath as the scourge of the \"Carrick Gulf\", which is taken here to be the same place.", P18),
}
ALIAS = {'garric-gulf': ['Carrick Gulf'], 'abercarri-empire': ['Imperial Dwarf Navy']}
IMG = {'salamanders': ['images/pannithor/salamander-pirate-emblem.webp', 'Salamander pirate emblem', TURN]}


def slug(t):
    return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')


def main():
    p = os.path.join(BASE, 'pannithor_wiki.json')
    d = json.load(open(p, encoding='utf-8'))
    by = {a['slug']: a for a in d['articles']}
    for title, kind, tag, aliases, src, text in NEW:
        s = slug(title)
        a = by.get(s)
        if not a:
            a = {'title': title, 'slug': s, 'kind': kind, 'ew': None, 'dz': None, 'text': '', 'src': [], 'tag': tag, 'aliases': []}
            d['articles'].append(a)
            by[s] = a
        a.update({'title': title, 'kind': kind, 'tag': tag, 'text': text, 'aliases': aliases or [title]})
        for x in src:
            if x not in a['src']:
                a['src'].append(x)
    for s, (txt, src) in ADD.items():
        a = by[s]
        a['text'] = re.sub(r'\n\n' + re.escape(HEAD) + r'\n\n.*?(?=\n\n## |\Z)', '', a['text'], flags=re.S)
        a['text'] = a['text'].rstrip() + '\n\n' + HEAD + '\n\n' + txt
        for x in (src if isinstance(src, list) else [src]):
            if x not in a['src']:
                a['src'].append(x)
    for s, al in ALIAS.items():
        a = by[s]
        a['aliases'] = (a.get('aliases') or []) + [x for x in al if x not in (a.get('aliases') or [])]
    json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    ip = os.path.join(BASE, 'pannithor_images.json')
    im = json.load(open(ip, encoding='utf-8'))
    for s, e in IMG.items():
        cur = [x for x in im.get(s, []) if x[0] != e[0]]
        im[s] = cur + [e]
    json.dump(im, open(ip, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(d['articles']), 'articles')


main()
