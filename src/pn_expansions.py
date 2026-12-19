import json, os, re

BASE = os.path.dirname(os.path.abspath(__file__))
W = 'Mantic Games website, "%s"'
S = 'Mantic Games web store, "%s"'
FIVE = W % 'Five reasons all Armada players need the new Seas Aflame supplement!'
HORIZ = W % 'Expanding Your Horizons – Armada – Mantic Monday'
FEST = W % 'Mantic-Fest Recap – Armada'
GHO = W % 'Ghosts and Pirates – New Ways To Play Armada – Seas Of Dread Supplement'
BATTEN = W % 'Batten Down The Hatches, An Ocean Of Great Bounty Is Heading To Armada'
MORE = W % 'Even More New Ways To Play Armada!'
PRE = W % 'Friday Pre-Orders Coming Home To Port'
TASTER = W % 'Armada Taster Set – Pre-order Now!'
TWO = W % 'New To Armada – Two Player Set – Learn The Lore'
FREE = W % 'Learn Armada With These Free Rules'
ESS = W % 'Armada Essentials Box – An Ocean Of Value'
XM21 = W % 'Christmas Blogs: Armada in 2021'
XM22 = W % 'Christmas Blogs: Armada in 2022'
FOA = W % 'Forces of the Abyss – Coming to Armada!'
RAT = W % 'Armada Ratkin!'
VAULT = W % 'What’s Next For The Vault?'
SAMARIK = W % 'The Siege of Samarik: Play Games, Write History'
NA = W % 'Northern Alliance and Varangur fleet preview'
TRC = W % 'Catch Of The Day – Trident Realm Pre-Orders'
ADP = W % 'Tuesday Pre-Orders – Abyssal Dwarf Fleet & Fliers'
S_SA = S % 'Armada: Seas Aflame (DISCONTINUED)'
S_SD = S % 'Armada: Seas of Dread'
S_MD = S % 'Armada Magic Deck (DISCONTINUED)'
S_2P = S % 'Armada: 2-Player Starter Set (DISCONTINUED)'
S_LB = S % 'Armada Launch Bundle – DISCONTINUED'
S_TS = S % 'Armada Taster Set (DISCONTINUED)'
S_EB = S % 'Armada: Essentials Bundle (DISCONTINUED)'
S_FT = S % 'Armada Scenery Pack – Fantasy Terrain'
S_FO = S % 'Armada Scenery Pack – Fortifications (DISCONTINUED)'
S_RB = S % 'Armada: Rulebook Digital'
S_RO = S % 'Armada: Seas Aflame Fleet Roster'
S_CARDS = S % 'Armada Fleet and Magic Cards PDF Download'
S_HS = S % 'High Seas Bundle – DISCONTINUED'
S_BUN = S % 'Seas of Dread, Terrain and Sea Monsters Bundle'
RULEBOOK = 'Armada rulebook (Mantic Games)'
MAPPACK = 'Armada Map Pack (v1.0)'
PIC = 'Mantic Games website (manticgames.com), picture '

PAGES = [
    ('Armada expansions', 'armada-expansions', ['Armada releases', 'Armada supplements'], [HORIZ, FEST, XM21, XM22, TASTER, BATTEN, PRE, FOA, RAT, SAMARIK, NA, TRC, ADP, VAULT],
     """Since its launch in November 2020, Armada has grown through two supplement books, a magic deck, fliers, extra large ships, scenery, sea monsters and a long line of new fleets. This page lists them in the order they arrived; each book and set has its own page.

## Supplement books

- **Seas Aflame** (July 2021): fliers, coastal fortifications, 13 new upgrades, 10 scenarios, campaign rules and the background of the second wave of fleets.
- **Seas of Dread** (June 2023): FAQ and errata, sea monsters, interactive terrain, multi-player games, new game modes, 10 scenarios, and the Ghost Fleets and Pirate Fleets.

## Rules add-ons

- **Armada Magic Deck** (July 2021): spellcasters, a Magic Phase and a deck of spell cards.
- **Armada Map Pack**: a free download of eighteen suggested terrain layouts.
- Fleet and magic cards for ten fleets were later sold together as one PDF download.

## Starter sets and bundles

- **Armada Two-Player Starter Set** (launch, 2020): Basileans against orcs, with the 96-page **Armada Rulebook**.
- **Armada Taster Set** (August 2022): one ship a side and a small mat.
- **Armada Essentials Box** (2023): the rulebook and accessories without any ships.

## Timeline

- **November 2020:** Armada launches with the rulebook, the Two-Player Starter Set and the Basilean and orc fleets, followed by the dwarfs and the Empire of Dust. The first print run of books and tokens sold out in about a week, and the starter set was restocked in February 2021.
- **Early 2021:** MDF ship card trays (web exclusives, singly or in fours) and a free sample of Mark Barber's Armada novel Pious, published by Winged Hussar.
- **May 2021:** extra large ships for the four launch fleets: the Basilean Dictator, orc Ripper Hulk, dwarf Dreadnought and Empire of Dust Monolith. From then on, new fleets launched with their extra large ship where it suited them.
- **July 2021:** the second wave begins with the Twilight Kin, the Seas Aflame supplement, the Magic Deck and fliers, two for every existing fleet.
- **By the end of 2021:** the elves and Kingdoms of Men had joined, making seven fleets.
- **Early 2022:** the Salamanders, and two new dwarf fliers (an armoured raven and a zeppelin) that replaced the unpopular gun worm design.
- **May 2022:** the Northern Alliance and Varangur fleets, built from the same kits.
- **August 2022:** the Armada Taster Set, and the Armada Ocean Deluxe Gaming Mat (120 x 120 cm neoprene with wind rose markings).
- **February to March 2023:** the Trident Realm fleet, the Armada Essentials Box and a free How to Play rules download with a video.
- **June 2023:** Seas of Dread with the Fantasy Terrain and Fortifications **Armada Scenery Packs** and the resin Sea Monsters set.
- **July 2023:** the Abyssal Dwarf fleet and fliers. The Mantic Vault, Mantic's 3D printing library, began supporting the Essentials Box with print files.
- **2024 onward:** digital fleets for 3D printing in the Vault, with rules in the Mantic Companion: the Forces of the Abyss (revealed November 2024, rules in December 2024), the Undead and the Ratkin (2026, beta rules written by Polish community organiser Maciej Kulesza).
- **August 2026:** Armada games counted towards the Siege of Samarik global campaign alongside Kings of War and Champions.

## In this portal

All eighteen fleets are in the Armada fleet builder, with ship cards, a dice roller and a play-against-the-computer mode. The rules reader has the core rules, the ten rulebook scenarios, the Map Pack layouts and a solo play chapter. The supplements' own rules (fliers, fortifications, campaigns, sea monster rules, interactive terrain and the extra scenarios) are not in the portal, because no copy of either book has been provided."""),
    ('Armada Rulebook', 'armada-rulebook', ['Armada core rulebook', 'Armada: The Game of Epic Naval Warfare'], [RULEBOOK, S_RB, S_2P, FIVE],
     """The Armada rulebook is the 96-page core book for Armada, Mantic's game of fantasy naval battles. It came out in November 2020, first in the Two-Player Starter Set and then on its own, in print and as a digital edition. A Spanish edition was also sold.

## Contents

- **Game components and core rules:** the turn, movement, collisions, shooting, damage, boarding actions and additional rules.
- **Terrain and weather**, and the optional **Full Wind Rules**.
- **Building a fleet.**
- **Ten scenarios.**
- **Background:** the naval history of Pannithor.
- **Fleet chapters** for the four launch fleets: Basileans, orcs, Empire of Dust and dwarfs.
- **Reference sheets.**

## Credits

Game design is by Matt Gilbert, based on Gabrio Tolentino's rules for Warlord Games' Black Seas. The background and fiction are by Mark Latham.

## Later books

Seas Aflame (2021) and Seas of Dread (2023) build on the rulebook and need it to play. The Armada Taster Set and the Armada Essentials Box both include it.

## In this portal

The rules reader in the Armada builder has the rulebook's rules in new words, with page references, its ten scenarios and their maps."""),
    ('Seas Aflame', 'seas-aflame', ['Armada: Seas Aflame'], [FIVE, HORIZ, FEST, S_SA, S_RO, S_HS, 'Armada: Seas Aflame (Mantic Games), pp. 2-72'],
     """Seas Aflame is the first supplement book for Armada, a 72-page softback released in July 2021 alongside the Twilight Kin fleet and the first fliers. It needs the Armada Rulebook to play. Its cover shows fliers over a sea battle. It was also sold as a digital edition and in the High Seas Bundle with the neoprene ocean mat, and is now discontinued in print.

## What is in it

- **Fliers:** how flying units move and attack, so a fleet can add things like an orc slasher carrying a cage of angry orcs or a dragon made only of bones. Every fleet released so far was given two fliers from July 2021.
- **Coastal fortifications:** a piece of scenery can become a fortification that shoots at enemy ships, with rules for placing it and upgrades only forts can take. They suit scenarios where one fleet defends a key location.
- **13 new upgrades** (9 standard and 4 magical) plus 7 upgrades only fortifications can take, among them ogre mercenaries for a ship's crew (3 points), a Crow's Nest that helps a ship choose its targets (1 point), and new magical upgrades such as the Scrying Gem and the Vial of Sacred Water.
- **10 new scenarios**, from blockading a coastal settlement to a battle among ghost ships, including The Hunt for Dread Orctober.
- **Campaign rules:** each player keeps a Grand Fleet that changes over a series of linked games. Ships are chosen from it for each scenario, earn gold to spend on new upgrades, gain crew experience, and may carry damage into later battles. Mantic later sold Grand Fleet Roster and Battle Fleet Roster PDFs for tracking a campaign.
- **Background:** more naval history of Pannithor and the fleets of the second wave: elves, Twilight Kin, Salamanders, Northern Alliance and Varangur.

## In this portal

The Armada rules reader now holds the book's rules in new words with page references marked "SA": the Fliers, Coastal Defences and Campaigns chapters, the 13 new upgrades and 7 fortification upgrades in Building a Fleet and the Keywords, and the ten scenarios with their set-up maps and the combined D6 then D10 scenario table. The fleet builder lists every fleet's fliers and fortifications, shows the upgrade texts, and checks the book's fleet rules: fliers and fortifications count as support ships, no more fliers than Support Ships, and fortifications at most half the points. The Armada dice roller has a Flier tab for hit-and-run attacks and dogfights, and its Scenario roll can use either book or both.

## Background

The book's background chapter, "On Dread Tides", has its own pages in this wiki: On Dread Tides (fliers at sea), Sorcery of the Seas, Coastal Defences and Balance of Power (the state of the world in the book), plus Ophidia, new people such as High Warden Madriga, Dictator-Captain Jakobe and the salamander arkosaur A'kurza, and "Seas Aflame lore" sections on the elf, Twilight Kin, salamander, Northern Alliance and Varangur fleet and ship pages.

## Game size

The book suggests raising games to 275 or 300 points when using fliers, fortifications and magic together."""),
    ('Seas of Dread', 'seas-of-dread', ['Armada: Seas of Dread'], [GHO, MORE, PRE, BATTEN, S_SD, S_BUN],
     """Seas of Dread is the second supplement book for Armada, a softback that went on pre-order on 28 April 2023 and shipped from 5 June 2023. It needs the Armada Rulebook to play, and was also sold digitally and in a bundle with both Armada Scenery Packs and the Sea Monsters set.

## What is in it

- **FAQ and errata** for the earlier books.
- **Trident Realm background.**
- **Sea Monsters:** creatures that join a game through random events, scenarios or just for fun, with a resin set released at the same time.
- **Interactive terrain:** rules that bring the Fantasy Terrain scenery pack to life, such as volcanoes and magical sandbanks.
- **Multi-player games** for three or more fleets.
- **New game modes** and **10 new scenarios.**
- **Ghost Fleets and Pirate Fleets**, two fleets that can be built from any Mantic ship models.
- A large clue to the next fleet, which turned out to be the Abyssal Dwarfs in July 2023.

## Multi-player games and alliances

Games with three or more fleets use the normal rules with a few changes. If everyone agrees beforehand, players can form teams called alliances. Allied ships count as friendly for visibility, shooting and nerve tests, so firing at a grappled allied ship needs a skill test, but fleet rules and upgrades that help friendly ships do not help allies. An alliance scores objectives and victory points together. Allies may also agree to share deployment zones, keeping the number of ships in each zone as even as possible.

## Random events

A table of events rolled on a D66 (one D6 for tens, then one for units) brings the wonders and dangers of Pannithor's seas into a game.

## New game modes

Optional twists, best tried one or two at a time:

- **Night Fighting:** ships more than 14 inches apart cannot see each other, unless the target is on fire. Every skill test except nerve tests takes a -1 modifier.
- **Intense Winds of Change:** at the start of each turn roll 2D6. On 2 the wind rose moves two steps clockwise, on 3 to 5 one step clockwise, on 6 to 8 it stays, on 9 to 11 it moves one step anticlockwise and on 12 two steps anticlockwise. The wind can come from any of the four table edges or four corners.

## Scenarios

Several of the ten scenarios use the new scenery. In Volcano, fleets risk an active volcano's waters for an ancient artefact of great power. In Drifting Graveyard, a ring of shipwrecks around a small island is said to hide treasure and a terrible guardian: a siren from the Sea Monsters set.

## Ghost Fleets and Pirate Fleets

Ghost Fleets are crews cursed by dark arts, sailing by full moon to repeat the duties they had in life. Since Halpi's Rift opened they have become far more common, often whole flotillas led by a ghostly hulk. Pirates steal their ships, since almost no shipyard will build for them. Both fleets may use ship models from any other Mantic fleet, use the generic and magical upgrades plus upgrades of their own (such as Fury of the Damned for the ghosts) and have fitting fleet rules, such as the pirates' Jolly Roger.

## In this portal

The Ghost Fleet, Pirate Fleet and Sea Monsters are in the fleet builder from the Mantic Companion. The book's terrain, random event table and scenario rules are not in the portal."""),
    ('Armada Magic Deck', 'armada-magic-deck', ['Magic Deck'], [S_MD, HORIZ, XM22, S_CARDS],
     """The Armada Magic Deck is an optional rules set released in July 2021. A fleet can hire spellcasters to put wind in its sails, duel enemy wizards, hurl fireballs into enemy bows and counter the other side's sorcery, played in a new Magic Phase.

## Contents

- 54 spell cards and five spell book cards
- An eight-page rules booklet
- MDF upgrade counters

The physical deck is discontinued. In 2025 Mantic sold the magic cards, with the fleet cards for ten fleets, as one PDF download.

## In this portal

The Armada rules reader has a Magic chapter in new words, and the fleet builder lets a fleet hire a spellcaster."""),
    ('Armada Map Pack', 'armada-map-pack', ['Map Pack'], [MAPPACK],
     """The Armada Map Pack (version 1.0) is a free eight-page download of eighteen suggested terrain layouts for Armada. Mantic suggests not using too much terrain, or games turn into steering around rocks rather than fighting. The maps are also meant to help event organisers.

## Terrain sizes

- Extra large islands: about 6 by 8 inches, for big games on 6 by 4 foot tables or larger
- Large islands: 4 to 6 inches across, roughly square
- Small islands: about 3 inches, roughly square
- Rocks: 1.5 to 2 inches, roughly round
- Sandbanks: about 1.5 by 3 to 4 inches, roughly oval
- Harbours: about 4 inches, roughly square

## Choosing a map

Some maps are mirrored so both players face the same problems; others are lopsided, so the player who picks the deployment area may gain an edge. A table at the end rates every map against every scenario as ideal, suitable or not well suited.

## In this portal

All eighteen layouts are redrawn in the Armada rules reader, with the scenario table."""),
    ('Armada Two-Player Starter Set', 'armada-two-player-starter-set', ['Armada 2-Player Starter Set', 'Armada Launch Bundle'], [S_2P, TWO, FREE, XM21, S_LB],
     """The Two-Player Starter Set launched Armada in 2020: a Basilean fleet against an orc fleet, with everything two players need to start. It sold out quickly, was restocked in February 2021 and is now discontinued.

## Contents

- **Resin Basilean fleet:** two Elohi, a Gur Panther and a Gunbrig
- **Resin orc fleet:** two Hammerfists, a Bomb Boat and a Blood Runner
- The 96-page Armada Rulebook with ten scenarios, background and advanced rules
- Eight bases, eight ship cards and five fleet reference cards
- 14 Basilean and orc MDF upgrade tokens
- Game dice
- A paper gaming mat of about 3 by 4 feet

The Armada Launch Bundle added more ships to the set: a third Elohi, a second Gur Panther, an Abbess and two Sloop Squadrons for the Basileans, and a third Hammerfist, a second Blood Runner, a Smasher and two Rabble Squadrons for the orcs."""),
    ('Armada Taster Set', 'armada-taster-set', [], [TASTER, S_TS],
     """The Armada Taster Set was a limited Mantic Direct set released at the end of August 2022, made for new players and for showing the game to friends. It cost £30, the usual price of the rulebook alone.

## Contents

- A resin Basilean Gur Panther and a resin orc Blood Runner
- The Armada Rulebook and token set
- An exclusive 70 by 70 cm paper play mat, small enough for a dining table, with key rules and both ships' stats printed round the edge
- An Armada dice set

## The taster game

Each ship starts on its marked spot on the mat and the two simply try to sink each other. After the first game, players can add some of the card terrain from the token set."""),
    ('Armada Essentials Box', 'armada-essentials-box', ['Armada Essentials Bundle'], [ESS, S_EB, VAULT],
     """The Armada Essentials Box (later sold as the Essentials Bundle) has the rules and accessories needed to start Armada, without any ships, so a new player can pick any fleet instead of the Basileans and orcs in the starter set. It shipped from 20 March 2023 and is now discontinued.

## Contents

- The softback Armada Rulebook
- A card punchboard token set
- An Armada dice pack
- A sea mat. Mantic's announcement described a 120 by 120 cm neoprene mat with ocean art and wind rose markings; the later store listing names a paper sea mat, so the mat seems to have changed between print runs.

Mantic's 3D printing library, the Mantic Vault, released print files to go with the Essentials Box in its first months."""),
    ('Armada Scenery Packs', 'armada-scenery-packs', ['Armada Scenery Pack – Fantasy Terrain', 'Armada Scenery Pack – Fortifications'], [PRE, S_FT, S_FO, S_BUN],
     """Two resin scenery packs for Armada went on pre-order with Seas of Dread in April 2023 and shipped from 5 June 2023. They work as plain terrain, or as interactive pieces with the supplement rules.

## Fantasy Terrain

Mystical and dangerous sea terrain, made interactive by the rules in Seas of Dread:

- A volcano
- Skull Island
- A pirate hideout
- Two magical sandbanks
- Fortune Rocks

## Fortifications

Coastal defences, made interactive by the fortification rules in Seas Aflame (this pack is now discontinued):

- A fortress
- A sea fort
- A land fort
- A watchtower
- Two gun emplacements
- Two mortar emplacements"""),
]

IMAGES = {
    'armada-rulebook': [['images/pannithor/armada-rulebook.webp', 'Armada rulebook', PIC + 'Armada-rulebook.png']],
    'armada-magic-deck': [['images/pannithor/armada-magic-deck.webp', 'Armada Magic Deck cards', PIC + 'Armada-Magic-cards-fan.jpg']],
    'armada-two-player-starter-set': [['images/pannithor/armada.webp', 'Armada two-player game set', PIC + 'mantic-armada-fantasy-naval-battles-isolated.webp']],
    'armada-taster-set': [['images/pannithor/armada-taster-set.webp', 'Armada Taster Set', PIC + 'Armada-Taster-Set.webp']],
    'armada-essentials-box': [['images/pannithor/armada-essentials-box.webp', 'Armada Essentials Box contents', PIC + 'Untitled-11.png']],
    'armada-scenery-packs': [['images/pannithor/armada-scenery-packs.webp', 'Fantasy Terrain scenery pack', PIC + 'MGARM114-Fantasy-Terrain-Contents_1.webp'],
                             ['images/pannithor/armada-scenery-packs-2.webp', 'Fortifications scenery pack', PIC + 'MGARM115-Fortifications-Contents.webp']],
    'armada-expansions': [['images/pannithor/seas-of-dread.webp', 'Seas of Dread book', PIC + 'MGARM113-Seas-of-Dread-book-mockup_1.webp']],
}

ARMADA_FLEETS = """## Fleets of Pannithor

The launch fleets were the Basileans, Orcs, Dwarfs and Empire of Dust. The Twilight Kin, Elves, Kingdoms of Men and Salamanders followed, with the background of the second wave in the Seas Aflame supplement, then the Northern Alliance and Varangur, the Trident Realm, the Ghost and Pirate fleets of Seas of Dread, and the Abyssal Dwarfs. The Forces of the Abyss, Undead and Ratkin are digital fleets for 3D printing. The Sea Monsters join games as hazards rather than a fleet. Each has its own page in this wiki.

## Expansions

Armada has two supplement books, Seas Aflame and Seas of Dread, plus the Armada Magic Deck, the free Armada Map Pack, Armada Scenery Packs and several starter sets. Armada expansions lists them all in release order.

## In this portal

The Armada fleet builder has fleet lists for all eighteen fleets (nearly 400 ships, fliers, fortifications and monsters, with points, upgrades, captains and ship cards). It also has the rules reader with the core rules, scenarios, the eighteen Map Pack layouts, keywords and solo play, an Armada dice roller and a mode to play a game against the computer."""


def main():
    p = os.path.join(BASE, 'pannithor_wiki.json')
    wiki = json.load(open(p, encoding='utf-8'))
    arts = wiki['articles']
    by = {a['slug']: a for a in arts}
    for title, slug, aliases, src, text in PAGES:
        a = by.get(slug)
        if not a:
            a = {'title': title, 'slug': slug, 'kind': 'book', 'ew': None, 'dz': None, 'text': '', 'src': [], 'tag': '', 'aliases': []}
            arts.append(a)
            by[slug] = a
        a.update({'title': title, 'kind': 'book', 'aliases': aliases, 'text': text, 'tag': 'Armada'})
        a['src'] = list(dict.fromkeys(src + [s for s in a.get('src', []) if s not in src]))
    ar = by['armada']
    ar['text'] = re.sub(r'\n\n## Fleets of Pannithor.*$', '', ar['text'], flags=re.S) + '\n\n' + ARMADA_FLEETS
    if 'Mantic Companion' not in ar['src']:
        ar['src'].append('Mantic Companion')
    notes = wiki['cfg']['home']['gameNotes']
    notes['Armada'] = 'Naval battles: rules, fleets, expansions and maps'
    wiki['cfg'].setdefault('kinds', {})['book'] = ['Books, sets and expansions', 'Book or set']
    json.dump(wiki, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    ip = os.path.join(BASE, 'pannithor_images.json')
    imgs = json.load(open(ip, encoding='utf-8'))
    for slug, ents in IMAGES.items():
        imgs[slug] = ents
    json.dump(imgs, open(ip, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(arts), 'articles')


if __name__ == '__main__':
    main()
