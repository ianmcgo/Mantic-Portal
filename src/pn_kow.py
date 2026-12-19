import json, os, re

BASE = os.path.dirname(os.path.abspath(__file__))
HEAD = '## Kings of War lore'


def M(t):
    return 'Mantic Games website, "%s"' % t


RB = 'Armada rulebook (Mantic Games), pp. 58-73'
KOW4 = M('Kings of War 4th Edition: The Lore of a New Edition')
YEAR = M('The Year in Pannithor')
NEXT = M('Kings of War: The Next Chapter')
FRAC = M('Kings of War Fracture Preview: Armies and Rules')
ARRO = M('A First Look at Kings of War: Arrogance')
ARRN = M('Kings of War News: Arrogance & Beyond')
XFOC = M('Arrogance Army Focus: Xirkaali')
ADFOC = M('Arrogance Army Focus: Abyssal Dwarfs')
XINT = M('Xirkaali Empire: Introduction and Pre-Orders')
XLORE = M('Kings of War 4th Edition: Writing the Xirkaali Lore')
TEY = M('Who is Teynne the Usurper?')
SAM1 = M('The Siege of Samarik: Get Ready for Action!')
SAM2 = M('The Siege of Samarik: Part Two Begins!')
SAM3 = M('The Siege of Samarik: The Forlorn and the Damned')
SAM4 = M('The Siege of Samarik: The Final Result')
FON = M('Fracture Army Focus: Forces of Nature')
FOTA = M('Fracture Army Focus: Forces of the Abyss')
BAS = M('Fracture Army Focus: Basilea')
OGR = M('Fracture Army Focus: Ogres')
SH = M('Shadowed Horizons – Kings Of War Global Campaign and Slow Grow')
CH = M('What Is Kings of War: Champions?')
CHU = M('Kings of War Champions Update: New Releases and More')
CHP = M('Kings of War Champions – New Pre-Orders and Single Releases')
CHC = M('Kings of War Champions: Campaigns and Multiplayer Battles')
CHG = M('Kings of War Champions: Get Started Now!')
ALA = M('Alanis Sallustis: Delivering Virtuous Vengeance')
CAR = M('The Bloody Cardinal: Larger-Than-Life Villainy')
JOR = M('Jorden Talensen: License to Chill')
LAT = M("La'theal Voidheart: Soul Survivor")
VOI = M('The Tale of the Voidtalon – A Champion’s Story')
GRU = M('The Tale of Grunk Blackclaw – a Champion’s Story')
HAL = M('Friday Pre-Orders: Halflings and Ogres March To Battle')
AXE = M('The Tale of Axel Tricklebrook – a Champion’s Story')
ZAK = M("Meet Z'akke – Our Newest Champion!")
YDR = M('Ydrin Thorncreeper Enters the Fray')
RAK = M('Community Paint Challenge: Rakwas The Pale Rider')
VAN = M('What is Kings of War: Vanguard?')
VWB = M('Kings of War: Vanguard – How to Build a Warband')
VPD = M('Kings of War: Vanguard – What are Power Dice?')
VFA = M('Kings of War: Vanguard – What is Fatigue?')
VRB = M('Revised Vanguard Rulebook available NOW!')
VMG = M('Vanguard interview with Matt Gilbert')
VRA = M('Christmas Blogs: Vanguard in 2021')
VSA = M('Salamander Warband now available to download')
RAT = M('Ratkin Lore: The Beginning…')

NEW = [
    ('Kings of War', 'game', '', ['KoW'], [KOW4, YEAR, NEXT, ARRO, ARRN, FRAC],
     "Kings of War is Mantic Games' mass battle game of rank-and-flank fantasy warfare, and the game that the world of Pannithor grew out of. Each player fields an army of regiments, hordes, monsters, war engines and heroes, and the armies clash on a large table. Mantic dates the game's first release to 2012.\n\n"
     "## How the world grew\n\nThe first hardback rulebook said little about the world, leaving players to invent their own stories. Expansion books, the Uncharted Empires book and the Dungeon Saga board game added more, and players asked for a properly built setting. For the third edition the background grew from about 20 pages to about 200, and the world was named Pannithor for the first time. The older name Mantica now covers only the lands around the Infant Sea.\n\n"
     "Mantic's global campaigns let players' results decide the story. Edge of the Abyss, Halpi's Rift and Shadowed Horizons shaped the world that 4th edition opens on, and the Siege of Samarik in 2026 decided the fate of a Basilean city.\n\n"
     "## 4th edition\n\nThe 4th edition arrived in late 2025. Alessio Cavatore, the game's original designer, came back to lead the core rules, aiming to make the game easier for newcomers while keeping its tactical depth. Lore sits at the centre of this edition: the story is told across expansion books, novels and global campaigns, in a multi-year arc about the Xirkaali invasion. The world map was widened to show all of Pannithor, the history is shown on graphical timelines, and Mantic plans an online Lore Library for all older background. The new Xirkaali Empire launched alongside the rulebook.\n\n"
     "## Expansion books\n\n**Invasion** (2025) opened the new story arc with the Xirkaali invasion.\n\n**Fracture** (summer 2026) moved the story on and gave new army lists to the Forces of Nature, Forces of the Abyss, Basilea and Ogres, plus two new scenarios and two universal Command Orders any army can use. Heroes can now \"unlock\" units, moving them from one army section to another.\n\n**Arrogance** (December 2026, 240 pages) is an update for every army, like the old yearly Clash of Kings books. Battalions are gone and limits now scale with game size: units marked [R] are limited to one per 1,000 points or part of that, Warlords to one per full 1,000 points, and one Warlord becomes the army's General. Every army now has a full list and Command Orders, and every Champions company can be fielded as a formation. A major Elf refresh is planned for summer 2027.\n\n"
     "## Champions in Kings of War\n\nSince 4th edition every Kings of War: Champions hero can be taken as a unit in their own army, and in 2026 the Champions were sold as single miniatures for this reason.\n\n"
     "## Clash of Kings\n\nClash of Kings is both the name of the older yearly rules update books and of Mantic's big tournament in Nottingham. Clash of Kings 2025 had close to 200 players, the largest Kings of War tournament so far."),
    ('Kings of War: Champions', 'game', '', ['Kings of War Champions'], [CH, YEAR, CHU, CHP, CHG, CHC, YDR],
     "Kings of War: Champions is a small, fast rank-and-flank game set in Pannithor, launched in spring 2025. Each player commands a named hero, a Champion, and their company of a few trusted units. A game fits on an ordinary table and takes about an hour.\n\n"
     "## How it plays\n\nThere is no list building. Each company comes in one box with its units ready to play and all rules on reference cards, and each unit card carries a short story of who those warriors are. Champions give special orders to their own units, faction orders are handed out as tokens, and unused tokens can re-roll a die in a Nerve test. Unlike Kings of War, units get bonuses for charging an enemy's flank or rear. Scenarios centre on objectives, and terrain matters: the defender places three pieces of it.\n\n"
     "Mantic pitches it as the best way into fantasy wargaming for new players, between skirmish games and full mass battles. Ambush remains the way to play small Kings of War games with normal army lists.\n\n"
     "## Releases\n\nThe launch set, Faith and Fury, pits Basilea's Alanis Sallustis against the Forces of the Abyss and the Bloody Cardinal. In 2026 every company was also sold in its own box, the Champions as single miniatures, and the game joined the Mantic Companion as its sixth game system (core rules free, unit cards for members). Beta rules for short campaigns, where units earn Battle Honours, level up and can be injured, and for multiplayer games followed in April 2026.\n\n"
     "## Champions\n\n- Alanis Sallustis (Basilea)\n- The Bloody Cardinal (Forces of the Abyss)\n- Jorden Talensen (Northern Alliance)\n- La'theal Voidheart (Twilight Kin)\n- The Voidtalon (Nightstalkers)\n- Grunk Blackclaw (Goblins)\n- Taran Bligh (Halflings)\n- Arokamorra (Ogres)\n- Axel Tricklebrook (Trident Realm)\n- Z'akke (Salamanders)\n- Xorxoi Prowlmaster (Xirkaali Empire)\n- Ydrin Thorncreeper (Forces of Nature)\n\n"
     "The Champions are part of the wider story of Pannithor, and their stories carry on in Kings of War books and the Tales of Pannithor novels."),
    ('Kings of War: Vanguard', 'game', '', [], [VAN, VWB, VPD, VFA, VRB, VMG, VRA, VSA],
     "Kings of War: Vanguard is Mantic's fantasy skirmish game set in Pannithor and the sister game of Kings of War, launched in October 2018. It plays out the small, desperate fights before the armies meet: handpicked warbands sent ahead to cut supply lines, light warning beacons or capture a giant for the war to come. Battles can happen anywhere in Pannithor, from the Mammoth Steppe to the Forest of Galahir.\n\n"
     "## Warbands\n\nA standard 200-point warband is about 9 to 12 models, using the same miniatures as Kings of War. Models are Command, Grunts, Warriors, Support, Spellcasters and Large models, and some Large models also fill another role. In a campaign each player builds a 400-point company and picks each game's warband from it; fighters learn new abilities and take on roles as they survive.\n\n"
     "## How it plays\n\nAn activated model takes two short actions or one long action, and can then push itself to take one more short action at the cost of Fatigue, which it must clear next round. Power Dice (red, white and blue, giving up to two or three points) pay for extra activations, bonus dice, group actions by up to three models, clearing Fatigue and special abilities. A Heroic Effort spends Power to give an already-activated model one more action.\n\n"
     "## Releases\n\nThe rulebook has 12 scenarios, each with a hook into a larger Kings of War game. The Ice & Iron supplement added a campaign. In 2021 the revised rulebook (Vanguard 1.1) folded in the errata and the Ice & Iron campaign, renamed Forced Fatigue to Heroic Effort, and moved all warband lists into a free download so they can be updated. Free solo rules followed.\n\n"
     "Every Kings of War faction has a warband list. Full warband releases with new models came for the Basileans, Nightstalkers, Northern Alliance, Forces of the Abyss, Dwarfs, Goblins, Forces of Nature, Abyssal Dwarfs, Trident Realm, Undead, Ogres (2020) and Ratkin (2021), whose warband can place a nest that brings back fallen grunts. The Salamander warband was updated in 2021 as a free download only. Many models first made for Vanguard, such as the goblin Banggit, later joined Kings of War."),
    ('Forces of Nature', 'faction', 'Kings of War army', ['Forces of Nature', 'Forces of Nature army'], [FON, FRAC, YDR, SAM3, NEXT],
     "The Forces of Nature are the Green Lady's living army: defenders of the world's natural balance drawn from forest, river, stone, storm and flame, and from the wild peoples who shelter under her protection. The Green Lady is Mother, Judge and Destroyer to them, a goddess of balance and renewal as much as wrath. The forest of Galahir is their sanctuary, and a deadly place for outsiders.\n\n"
     "## The army\n\nTheir army mixes the beast-like Herd, such as centaurs, feraun hunters and tribal warriors, with elementals of every kind. Fracture (2026) gave them a new army list and new hard plastic kits. Taking the Avatar of the Green Lady makes elementals core choices, the Wiltfather is a hero who commands elementals, the Primal Chorus is a single unit with one elemental of each type, and the Great Totem is a fixed marker that inspires units around it. Grymbrocks take the heavy infantry place once held by Longhorns.\n\n"
     "## In the story\n\nIn Fracture the Green Lady tries to reunite the Shining and Wicked halves of the sundered Celestians, while the Abyss stirs and void-rents multiply after Halpi's Rift. Her warriors joined the defence of Samarik against the Abyss, and in Kings of War: Champions they are led by Ydrin Thorncreeper."),
    ('Alanis Sallustis', 'person', 'Basileans', ['Alanis Sullustis'], [ALA, CHU],
     "A Basilean war priest and the Basilean Champion of Kings of War: Champions. Since childhood she has been expected to live up to her great-uncle, the legendary hero Gnaeus Sallustis, and she carries a personal grudge against the Forces of the Abyss. Her hymns and sermons on the words of the Shining Ones drive those around her to greater heroism.\n\nShe leads a company from Tarisios: Gnaeus's Lions (Paladin Knights), the Guardians of Tarisios (spearmen) and the Watchmen of Tarisios (crossbowmen). In the game her Test of Faith lets nearby units heal when they hold their nerve."),
    ('Gnaeus Sallustis', 'person', 'Basileans', [], [ALA, TEY, SAM2],
     "A legendary Basilean hero and great-uncle of Alanis Sallustis. He commanded the Basilean army that defeated Teynne the Usurper at the Battle of Dannean Hill, and led the defenders of Samarik against the Abyss in 2026."),
    ('The Bloody Cardinal', 'person', 'Forces of the Abyss', ['Bloody Cardinal', 'Alustus Cassius'], [CAR, CHU],
     "Once Alustus Cassius, a proud Basilean cardinal, he fed an endless appetite with grand banquets paid for by his flock's donations. Reborn as an Abyssal lord, he still cannot be satisfied and stalks the battlefield hunting his next victim. He is the Forces of the Abyss Champion of Kings of War: Champions.\n\nHis company is the Cackling Choir (lower Abyssals), the Macabre Missionaries (Abyssal Berserkers) and the Slithering Bishop, a lone Nagarri. He swings a huge hammer, heals himself as he wounds, and his Feast and Famine makes nearby enemies easier to rout."),
    ('Jorden Talensen', 'person', 'Northern Alliance', ['Swoop'], [JOR],
     "A dwarf engineer who leads the Northern Alliance company in Kings of War: Champions. He hides a terrible secret about his true identity, and fights to prove himself and his mechanical frostclaw, Swoop, which rides on his arm. His reward could be an audience with Talannar and a chance to learn the mysteries of Chill.\n\nHis company is the Wolfpack Warriors and Wolfpack Hunters (tribesmen) and Brock Brockersen on a frostclaw. Swoop can be sent at an enemy that any friendly unit can see."),
    ('Talannar', 'person', 'Northern Alliance', [], [JOR],
     "The leader of the Northern Alliance at Chill. The Alliance is said to guard something ancient and valuable at the heart of the city, and an audience with Talannar is a reward worth fighting for."),
    ("La'theal Voidheart", 'person', 'Twilight Kin', ["La'theal", "La'theal Silverheart", "La'theal Bleakheart"], [LAT, SH],
     "A Twilight Kin sorceress who has left death behind her ever since she first opened a door to the Void. After the Shadowed Horizons campaign of 2023 failed to win the Twilight Kin the Winterlands, she was banished into the Void as punishment, with a strange task to fulfil. She somehow survived and returned to Pannithor half elf and half Nightstalker-like monster, bent on revenge against Mikayel, Lord of Nightmares.\n\nShe has changed with each return, from Silverheart to Bleakheart to Voidheart. In Kings of War: Champions she is the Twilight Kin Champion, a fast caster of Void Bolts, leading Captain Grimdance's Void Skiff, the Void Sisters (Impalers) and the Rejects (Voidtouched Mutants)."),
    ('Mikayel', 'person', 'Twilight Kin', ['Lord Mikayel', 'Lord of Nightmares'], [LAT],
     "Mikayel, Lord of Nightmares, is a Twilight Kin lord. After the Shadowed Horizons campaign only he and a small vanguard force reached the Winterlands, without the supplies or reinforcements to hold a lasting foothold. La'theal Voidheart has returned from the Void to take revenge on him."),
    ('The Voidtalon', 'person', 'Nightstalkers', ['Voidtalon'], [VOI, CH],
     "A monstrous Nightstalker bird that haunts the Blackridge Pass near Chill, and the Nightstalkers Champion of Kings of War: Champions. At first sight it looks like a frostclaw, the giant raven ridden by Free Dwarfs, but its wings end in twisting spectral blue fire, it has arms in place of claws, and its beak is bone with skin stretched over it. The scout Bretta Becken's last written account tells of a merchant found blinded and raving beside his wrecked coach after it struck."),
    ('Grunk Blackclaw', 'person', 'Goblins', ['Grunk'], [GRU, HAL, CHU],
     "A goblin trap-setter and the Goblins Champion of Kings of War: Champions. His clan, led by the cowardly Gristle, was driven out of its cavern by pale-skinned rival goblins, and Grunk had to blow up the tunnel behind them. After wandering the mountains, the survivors stumbled through a hidden door into a dwarf mine, where Grunk found himself setting explosive traps while fleeing dwarf warriors. In the game his goblins run, shoot mawpups and cause havoc."),
    ('Taran Bligh', 'person', 'Halflings', ['Iron Crusher'], [HAL],
     "A halfling inventor and the Halflings Champion of Kings of War: Champions. After a life building farm machines such as the steam-powered hammer and the mega juicer, he wants to follow his heroes Percival Arbuckle and Paddy Bobart and build something to protect the Shires. His creation, the Iron Crusher, is now being tested in battle, with a drilled company of halflings and dog riders beside it."),
    ('Arokamorra', 'person', 'Ogres', [], [HAL, KOW4, YDR],
     "An ogre warlord and the Ogres Champion of Kings of War: Champions. She is furious that the so-called noble races flooded the ogre lands to stop the Abyss in the last great war. She roams the Mammoth Steppe and nearby lands with her band of wayward ogres, a chariot and a great crocodog, wanting her old homeland back and ready to crush anyone who invades it."),
    ('Axel Tricklebrook', 'person', 'Trident Realm', ['Splish'], [AXE, CHU, CHC],
     "A gillkin water mage of the Trident Realm and the ninth Champion of Kings of War: Champions, released in September 2025. During Winter's War the cold-blooded gillkin were dying in the freezing seas, and Axel's long sleep is tied to that time; he wakes with his tiny water elemental Splish, who should have returned to the waters long ago, still beside him. He dreams of armies marching from the east, and he plays a large part in the novel Stand at Callenspire, set early in the Xirkaali invasion."),
    ("Z'akke", 'person', 'Salamanders', ['Zakke'], [ZAK],
     "A salamander Mage-Priest who first appeared in Mark Barber's novels Steps to Deliverance and Hero Falling. He is prone to fits of anger, above all when protecting those close to him. Released in January 2026 as a digital and print-on-demand Champion, he throws fireballs and hands out Fire tokens that his units spend for extra attacks or healing. His company includes Ghekkotah scouts and Kaisenor lancers, and fights best in the jungle terrain of the salamander homeland, the Three Kings."),
    ('Xorxoi Prowlmaster', 'person', 'Xirkaali Empire', ['Xorxoi', 'Chakha', 'Chakkha'], [CHP, CHU, XFOC],
     "A hemicyon plainstalker of the Xirkaali Empire: a veteran tracker and scout who has ranged through the undead lands of the Tetsumo Shogunate, the infernal wastes of Blight and the Gnorr warrens of Festerfur. He prefers speed to heavy armour, fights with a longbow and special arrows and then paired dao blades, and is seldom without his tiangou dragon-dog Chakha.\n\nHe scouts eastern Mantica for the invasion, and General Turakina Giant-flayer has sent him and his company to hunt down Dravak Dalken. He is the Xirkaali Champion of Kings of War: Champions (2026)."),
    ('Ydrin Thorncreeper', 'person', 'Forces of Nature', ['Ydrin'], [YDR],
     "A talented but arrogant servant of the Green Lady and the Forces of Nature Champion of Kings of War: Champions (2026). In Fracture he is sent toward Basilea after reports that the Forces of the Abyss are gathering in the Samarite Mountains, a mission he sees as another chance to win the Green Lady's notice. His company of centaurs and tribal warriors uses terrain to strike and fall back."),
    ('Teynne the Usurper', 'person', 'Forces of the Abyss', ['Teynne'], [TEY, FRAC, SAM3],
     "An Abyssal-born demon created by his masters from Abyssal matter, who fought his way down through the ranks of the Abyss to become an Abyssal Champion. Mark Barber created him for the Sacred Ark novels.\n\n"
     "## Rise and fall\n\nIn Steps to Deliverance he disguised himself as a human and befriended Dionne, a disgraced Basilean officer, to open a portal into Basilea; when Dionne failed at the Battle of Andro, Teynne damned him to the Abyss. In Faith Aligned his agents captured a sacred Brotherhood relic at the Battle of Peasant's Hill, and he discovered the necromancers of the Coven. In Last Light he tricked and slew Arteri the Plague and took his powers, raising himself to Archfiend without his masters' leave. He was then beaten at the Battle of Dannean Hill and thrown back to the rank of lower Abyssal.\n\n"
     "## Return\n\nFour mortal years later, but far longer in the Abyss, Teynne has climbed back to power. He became a Warlord in the Fracture army list, and fought as a moloch in the second Abyssal assault on Samarik, hoping to win back his old rank."),
    ('Arteri the Plague', 'person', 'Undead', ['Arteri'], [TEY],
     "An ancient elf necromancer and lieutenant of Mhorgoth, raised back to unlife by the Coven. Teynne the Usurper tricked him into thinking the Abyssal force was beaten, then slew him at the gateway that had restored his powers, and took those powers for himself."),
    ('Dionne', 'person', 'Basileans', [], [TEY],
     "A disgraced Basilean legion officer who raised his own band of warriors in the hills of Tarkis. Teynne the Usurper befriended him in human disguise and set him to open a portal from the Abyss into Basilea. After Dionne's defeat at the Battle of Andro, Teynne betrayed him into the Abyss as a mortal-born lower Abyssal."),
    ('Orion', 'person', 'Basileans', ['Lord Paladin Orion'], [FRAC, SAM2, SAM4],
     "A Basilean Lord Paladin from the Tales of Pannithor novels who joined the Kings of War army list in Fracture. The novel Blades of Samarik follows him and the forces drawn to Samarik, and Mark Barber's last campaign story follows him and Dictator Baccius after the victory."),
    ('Dravak Dalken', 'person', 'Abyssal Dwarfs', ['Dravak'], [XFOC, ADFOC],
     "A mad Abyssal Dwarf Iron-Caster. His actions at Halpi's Rift set the Xirkaali invasion in motion, and the Xirkaali now hunt him: General Turakina Giant-flayer has sent Xorxoi Prowlmaster after him. In Armada he is a captain who cannot take the Ironcaster upgrade."),
    ('Zerkziz', 'person', 'Abyssal Dwarfs', ['Overking Zerkziz', 'Magrit'], [ADFOC],
     "The Overking of the Abyssal Dwarfs in Tragar. His grip on power is slipping: rival Overmasters and Iron-Casters are growing stronger, his wife Magrit has ambitions of her own, the Twilight Kin are attacking the fortress city of Deiw, and the Xirkaali are hunting Dravak Dalken."),
    ('Temulun', 'person', 'Xirkaali Empire', ['Khatun Temulun'], [XINT],
     "Khatun of the Xirkaali Empire. When a disguised uraeus slipped into a diplomatic mission, she had it publicly executed, consulted the gods and had every record of the meeting erased. After Halpi's Rift she asked the gods again and, told that only the Xirkaali had the discipline to contain the wild magic, raised the four Claws of War and sent them west."),
    ("Ba'el", 'person', 'Forces of the Abyss', [], [XINT, FOTA],
     "A demon lord of the Abyss. Dark Kyron betrayed the hidden hemicyon land of Kaali to him, and his demons overran it, fed by the hemicyons' own animist magic. He is one of the powers of the Abyss making his own moves in Fracture."),
    ('Rakwas', 'person', 'Salamanders', ['Rakwas the Pale Rider'], [RAK],
     "Rakwas the Pale Rider is a unique Warlord in the Kings of War Salamander army list, mounted on a great dragon-like beast. When Mantic chose the Salamanders as its first digital army, he was first on the wish list, and his digital model was released in 2026."),
    ('Samarik', 'place', 'Basileans', ['Samarite Mountains'], [SAM1, SAM4, YDR],
     "A Basilean city south of the Samarite Mountains, close to the defensive lines that have held back the Abyss for generations. In 2026 an Abyssal host broke through the mountains and besieged it; the city held, though much of it was left in ruins."),
    ('Siege of Samarik', 'event', '', [], [SAM1, SAM2, SAM3, SAM4],
     "Mantic's summer 2026 global campaign, played from 14 to 30 August in Kings of War, Champions and Armada. Players chose Samarik Stands or Samarik Falls and the results decided the story.\n\n"
     "An Abyssal host led by the Lord of Lies forced its way through the Samarite Mountains, joined by orcs and ratkin. Basilea, divided by a crisis of faith, sent reinforcements under Gnaeus Sallustis and Lord Paladin Orion, and Salamander allies and the Green Lady's warriors came to help. The first assault on the city square was broken by an unexpected host of Elohi, and in the second wave Teynne the Usurper fought among the molochs.\n\n"
     "Samarik Stands won with 52.9% of results. The city held at terrible cost, freeing Basilea and its allies to turn toward the war against the Xirkaali at Haelthorn. Mark Barber's novel Blades of Samarik tells the lead-up."),
    ('Battle of Dannean Hill', 'event', 'Basileans', ['Dannean Hill'], [TEY],
     "The battle where a Basilean force under Gnaeus Sallustis defeated Teynne the Usurper, who was struck down by two legends of the age. Sent back to the Abyss in disgrace, Teynne was reduced to a lower Abyssal."),
    ('Shadowed Horizons', 'event', '', [], [SH, LAT],
     "Mantic's global campaign of September 2023, fought in Kings of War, Ambush and Armada. Strange void-cages were being found: cursed devices holding sealed portals to the Void which, if triggered, tear open reality and loose monsters into the world. Led by the Northern Alliance, heroes gathered against the Nightstalkers and their allies in the frozen north.\n\nThe forces of good won a narrow victory in the third act, one of sixteen possible endings. The Twilight Kin plan to invade and occupy the Winterlands failed, and only Lord Mikayel's small vanguard got through."),
    ('Void-cages', 'item', '', ['void-cage', 'void cages'], [SH],
     "Cursed devices holding bound portals to the Void. If one is set off it tears reality open and releases hordes of Void monsters. Their discovery started the Shadowed Horizons campaign."),
    ('Xirkaali Invasion', 'event', 'Xirkaali Empire', [], [YEAR, NEXT, XINT, XFOC, KOW4],
     "The war that drives the Kings of War 4th edition story. After the Abyssal Dwarfs opened Halpi's Rift, wild magic surged east, and the Xirkaali Empire marched west to contain it. Their four Claws of War offer the peoples of Mantica a stark choice: submit or be destroyed.\n\n"
     "The invasion has driven the Southern Kindred of the elves from much of Vieshlar, but the Northern Kindred's professional armies, the Sea Kindred and the Trident Realm have slowed it, and a great Xirkaali fleet is preparing to strike at Walldeep. Elves, Trident Realm and halflings fought back at Callenspire, and the Salamanders fight it in their own lands far to the east. Rather than uniting against it, Pannithor is fracturing. The Twilight Kin may be steering parts of the Xirkaali campaign."),
    ('Claws of War', 'group', 'Xirkaali Empire', ['Phoenix Claw', 'Dragon Claw', 'Tiger Claw', 'Tortoise Claw'], [XINT],
     "The four great armies Khatun Temulun sent west, named Phoenix, Dragon, Tiger and Tortoise after divine beasts. They may be the largest forces seen since the God War. Each has its own goal, but all must secure arcane sites, crush magical threats and impose Xirkaali order. Their ranks hold steel-clad hemicyon warriors, Spearwardens, Yan monks and chakram throwers, Plainstalkers, Wildfangs, Lionsnarl cavalry on giant hunting cats, and beasts of Chinlun."),
    ('Xiryan', 'place', 'Xirkaali Empire', ['Five Kingdoms of Xiryan', 'Yan kingdoms'], [XLORE, XINT],
     "The Five Kingdoms of Xiryan, rival monarchies of the eastern continent of Orindral. Their human peoples, the Yan, suffered under corrupt kings. When the oni of Blight attacked, the hemicyons pushed the Yan kings into civil war and conquered them; many Yan saw the newcomers as a chance for a better life, and serve in the Xirkaali armies. King Shang-lo of Yao had earlier betrayed and nearly destroyed the hemicyons. Neighbouring lands include the Yamatero Empire, Mughaal and the seafaring salamanders of Kong."),
    ('Chinlun', 'place', 'Xirkaali Empire', [], [XLORE, XINT],
     "A region of Xiryan poisoned by magic after its sorcerers worked a conjuration of enormous size. Beasts born there grow strange and terrible, and some, such as the Gokluu dragon and the giant cats of the Lionsnarl cavalry, serve the Xirkaali. The Empire's anti-magic metal comes from its tainted soil."),
    ('Kaali', 'place', 'Xirkaali Empire', ['Lake Mirkaali'], [XINT, XLORE],
     "The first free hemicyon homeland, founded on the shores of Lake Mirkaali after the hemicyons fled their uraeus masters: a land of open cities, animist magic and democratic rule. Kyron the Huntsman found it and kept it secret, but Dark Kyron betrayed it to Ba'el, and the survivors were enslaved by the Dark Smith until Brave Kyron freed them."),
    ('Chill', 'place', 'Northern Alliance', [], [JOR, VOI],
     "The city of the Northern Alliance in the Winterlands, the far north. Rumour says the Alliance guards something ancient and valuable at its heart, which has drawn many failed attacks on its walls. The Blackridge Pass, where the Voidtalon hunts, winds toward it."),
    ('Galahir', 'place', 'Forces of Nature', ['Forest of Galahir'], [FON, VAN],
     "The great forest of the Green Lady and heartland of the Forces of Nature. Those who belong there find sanctuary, but to outsiders it is ancient and dangerous, a place where the forest itself hunts, judges and kills."),
    ('Mammoth Steppe', 'place', 'Ogres', [], [OGR, HAL, VAN],
     "The cold plains that are the ancestral home of the ogres. Parts of it were lost when the Abyss was flooded, which sent ogre bands across Pannithor as mercenaries and left Arokamorra and others bent on winning it back."),
    ('Flooding of the Abyss', 'event', '', [], [RB, HAL, NEXT, FOTA],
     "About twelve hundred years after Winter's War the Wicked Ones broke out again. The Green Lady, working through the Thuul Arch-Mythicans of the Trident Realm, flooded the Abyss and stopped them. The flood also ruined the ogres' ancestral lands, which they have not forgotten, and possessed hulks have risen from the depths ever since. It did not destroy the Wicked Ones."),
    ("Winter's War", 'event', '', ["War with Winter", "Winter's war"], [RB, AXE, XINT, KOW4],
     "The great war against Winter, when the seas froze over with icebergs and freezing winds swept the land. It broke the salamander empire and killed many of the cold-blooded gillkin of the Trident Realm. When Valandor defeated Winter, the sudden thaw brought the Great Flood. The far-off Xirkaali Empire came through untouched."),
    ('Gillkin', 'species', 'Trident Realm', ['gillkin'], [AXE],
     "Cold-blooded, gilled people of the Trident Realm and among its best mages, who protect its waterways beside the frog-like riverguard. Winter's War nearly wiped them out, as they could not bear the freezing seas. Axel Tricklebrook is a gillkin water mage."),
    ('Coven', 'group', 'Undead', ['the Coven'], [TEY],
     "A secret band of necromancers working underground. They raised Arteri the Plague back to unlife, and Teynne the Usurper turned their discovery to his advantage."),
    ('Sisters of the Black Flame', 'group', 'Abyssal Dwarfs', [], [ADFOC],
     "An increasingly powerful order in Tragar that creates some of the Abyssal Dwarfs' most terrifying monsters."),
    ('Tales of Pannithor', 'topic', '', ['Sacred Ark'], [KOW4, TEY, SAM2, CHU],
     "Tales of Pannithor is the range of novels set in the world of Kings of War, published by Winged Hussar Publishing with Mantic since about 2019. Characters from the novels now cross over into the game, among them Teynne the Usurper, Orion, Aestelle and Z'akke.\n\n"
     "## Series and novels\n\n- The Sacred Ark series by Mark Barber: Steps to Deliverance, Faith Aligned, Hero Falling and Last Light.\n- The Dwarfen Civil War series by Ben Stoddard.\n- Rise of the Celestians by C. L. Werner.\n- Broken Alliance by Scott Washburn.\n- Stand at Callenspire by Joshua Reynolds, where elves, Trident Realm and halflings resist the Xirkaali invasion; Axel Tricklebrook plays a large part.\n- Blades of Samarik by Mark Barber, leading into the Siege of Samarik.\n\nFrom 4th edition, new novels follow the story as it happens and tie in to each Kings of War expansion book."),
]

ADD = {
    'basileans': ("In Kings of War, Basilea is one of the great human powers of Pannithor, an army of disciplined infantry, Paladins, angelic Elohi and Phoenixes. Its faith is now divided: the Shining Ones no longer speak with one voice, some calling for an end to the war against evil and others for greater zeal, and Paladin orders, the Sisterhood and the clergy do not always agree. Fracture gave it a new army list with the Holy Lance spell and prayers such as Borne by Angels. It held Samarik against the Abyss in 2026. Its Champion is Alanis Sallustis.", [BAS, NEXT, FRAC, SAM4]),
    'forces-of-the-abyss': ("The Abyss was torn open at the end of the God War as the prison of the Wicked Ones, a realm of shifting Circles, demon hosts and damned souls beneath Tragar. Demons are either mortal-born or Abyssal-born, and rise by violence alone. Crusades and even the flooding of the Abyss have pushed it back but never destroyed it, and in Fracture powers such as Oskan, Ba'el and Grimgrin are scheming as new rents open across the world. Their Fracture army list has two unique spells and the Warlord Teynne the Usurper. In 2026 their assault on Samarik failed. Their Champion is the Bloody Cardinal.", [FOTA, TEY, FRAC, SAM4]),
    'northern-alliance': ("A young power in Pannithor, the Northern Alliance gathers the world's dispossessed in a new home in the far north. It patrols the Winterlands against the Varangur and worse, from its city of Chill. It led the heroes of the Shadowed Horizons campaign in 2023. Its Champion is Jorden Talensen.", [JOR, SH]),
    'twilight-kin': ("The Twilight Kin tried to invade and occupy the Winterlands during Shadowed Horizons, but failed. In Arrogance they attack the Abyssal Dwarf fortress of Deiw and may be steering the Xirkaali invasion from the shadows. Their Champion is La'theal Voidheart.", [LAT, ADFOC, XFOC]),
    'salamanders': ("The Salamanders fight the Xirkaali in their own lands far to the east, and still sent help to Samarik in 2026. Their homeland is the Three Kings. Mantic made them its first digital army, led by Rakwas the Pale Rider, and their Champion is Z'akke.", [SAM1, ZAK, RAK]),
    'abyssal-dwarfs': ("By opening Halpi's Rift, the Abyssal Dwarfs set off the Xirkaali invasion. In Arrogance Tragar is in trouble: Overking Zerkziz is losing his grip, the Sisters of the Black Flame grow in power, the Twilight Kin besiege Deiw and the Xirkaali hunt Dravak Dalken. They got the largest wave of new models with that book, among them the Infernox Berserkers.", [ADFOC, XINT]),
    'ratkin': ("Their first name, Gnorr, came from Bharzak the Grim, who bred them from rats crossed with dwarfs, men, elves and goblins as sacrifices for the pits of Zarak. More than a century after their breakout they are known as the Scourge, Underkin, the Swarm or Skitterfangs. They joined the Abyssal attack on Samarik in 2026.", [RAT, SAM2]),
    'trident-realm': ("The Trident Realm's fleets have frustrated the Xirkaali at sea, and its warriors fought beside elves and halflings at Callenspire. Its Champion is the gillkin mage Axel Tricklebrook.", [XFOC, KOW4, AXE]),
    'xirkaali-empire': ("The Xirkaali are Kings of War's newest army, launched with 4th edition in 2025. The hemicyons were bred as slave soldiers by the uraeus, broke free, founded Kaali, were betrayed to the Abyss and freed by Kyron, then wandered east to Xiryan. Their armies are steel-clad hemicyons, Yan auxiliaries such as Vayu cavalry and Shaoquan Janissaries, and the beasts of Chinlun. Their Champion is Xorxoi Prowlmaster. See Xirkaali Invasion and Claws of War.", [XINT, XLORE, XFOC]),
    'ogres': ("Driven from parts of the Mammoth Steppe by the flooding of the Abyss, ogres now serve across Pannithor as warriors, bodyguards, sailors and mercenaries, with long memories for good contracts and unpaid debts. In Fracture more ogre companies are hired as war spreads south, defending Ophidia or fighting beside the Salamanders, and many remember what trusting the Green Lady cost them. Their Champion is Arokamorra.", [OGR, NEXT, HAL]),
    'goblins': ("In Kings of War the goblins have their own army under Grogger the Goblin King, who has a rival in the would-be king Groany Snark. Their Champion is Grunk Blackclaw.", [KOW4, GRU]),
    'halflings': ("The halflings of the Shires field their own Kings of War army and fought the Xirkaali at Callenspire. Their Champion is the inventor Taran Bligh.", [HAL, KOW4]),
    'nightstalkers': ("The Nightstalkers were the enemy of the Shadowed Horizons campaign, and their Champion is the Voidtalon.", [SH, VOI]),
    'green-lady': ("In the 4th edition story the Green Lady works in the shadows to keep Pannithor in balance, caring little for good and evil. She has drawn closer to the followers of Kyron, alienating some old allies, and in Fracture tries to reunite the Shining and Wicked halves of the Celestians. Her warriors helped defend Samarik. She leads the Forces of Nature.", [NEXT, FON, SAM3]),
    'kyron': ("Kyron the Huntsman, a Celestian, found the hidden hemicyon land of Kaali and kept it secret. When the Fenulian Mirror shattered he split into Brave and Dark aspects: Dark Kyron betrayed Kaali to Ba'el, and Brave Kyron, helped by the twins Arlan and Indra, later freed the hemicyons from the caverns of Feralyss.", [XINT]),
    'hemicyons': ("The hemicyons rule the Xirkaali Empire. Their name comes from an old word for dog-headed people, and their character is pack-like, putting the group before the self. They worship Sidurgu and Sokhatai, the Four-Who-Are-Two, and hunt sorcerers.", [XLORE, XINT]),
    'shining-ones': ("In the 4th edition story the Shining Ones no longer speak with one voice: some call for an end to the war against evil, others for it to be fought harder, and Basilea is divided between them.", [NEXT]),
    'vieshlar': ("The Xirkaali have driven the Southern Kindred of the elves from much of Vieshlar.", [XFOC]),
    'halpis-rift': ("Its shockwaves reached the far east, where fractures flared and demons and monsters broke into the world. The Xirkaali blamed reckless western magic and marched west.", [XINT]),
}

ALIAS = {}

UNALIAS = {'northern-alliance': ['Talannar']}


def slug(t):
    return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')


def place(text, sec):
    text = re.sub(r'\n\n' + re.escape(HEAD) + r'\n\n.*?(?=\n\n## |\Z)', '', text, flags=re.S)
    m = re.search(r'\n\n## (Ship card|Fleet list)', text)
    block = '\n\n' + HEAD + '\n\n' + sec
    if m:
        return text[:m.start()] + block + text[m.start():]
    return text.rstrip() + block


GAMES = ['Armada', 'Kings of War', 'Kings of War: Champions', 'Kings of War: Vanguard']
NOTES = {'Armada': 'Naval battles: rules, scenarios and maps',
         'Kings of War': 'Mass battles: editions, books and story',
         'Kings of War: Champions': 'Small hero-led battles and their Champions',
         'Kings of War: Vanguard': 'Fantasy skirmish warbands'}
LEAD = "Pannithor is the fantasy world shared by Kings of War, Kings of War: Champions, Vanguard, Armada and Mantic's other fantasy games. This wiki gathers its lore, factions, heroes and fleets."
OTHER = "Lore here is summarised from Mantic's own Armada and Kings of War pages, blog posts and rulebooks."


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
    for s, al in UNALIAS.items():
        by[s]['aliases'] = [x for x in (by[s].get('aliases') or []) if x not in al]
    c = d['cfg']
    c['games'] = GAMES
    c['desc'] = 'A wiki for Pannithor, the fantasy world of Mantic Games: lore, factions, heroes and fleets for Kings of War, Champions, Vanguard and Armada.'
    c['home']['lead'] = LEAD
    c['home']['other'] = OTHER
    c['home']['gameNotes'] = NOTES
    json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(d['articles']), 'articles')


if __name__ == '__main__':
    main()
