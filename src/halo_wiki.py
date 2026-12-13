import json, os, re
base = os.path.dirname(os.path.abspath(__file__))
def load(n):
    return json.load(open(os.path.join(base, n), encoding='utf-8'))
def slug(t):
    return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')

RB = 'Halo: Flashpoint Rulebook (2024 first edition)'
def rb(p):
    return f'{RB}, p. {p}'
IDX = 'Halo: Flashpoint Index, "My Collection" page (haloflashpoint.com)'
POSTS = {
    'unsc': ('Halo: Flashpoint Faction Focus – The UNSC', 'https://www.manticgames.com/news/halo-flashpoint-faction-focus-the-unsc/'),
    'banished': ('Halo: Flashpoint Faction Focus – The Banished', 'https://www.manticgames.com/news/halo-flashpoint-faction-focus-the-banished/'),
    'cov': ('Halo: Flashpoint Tactics – The Covenant', 'https://www.manticgames.com/news/halo-flashpoint-tactics-the-covenant/'),
    'judgement': ('The Covenant Invade Halo: Flashpoint – What’s In The Judgement Box?', 'https://www.manticgames.com/news/halo-flashpoint-judgement-covenant-faction-set/'),
    'heroes': ('Play as the Heroes and Villains of the Halo Universe', 'https://www.manticgames.com/news/play-as-the-heroes-and-villains-of-the-halo-universe/'),
    'killers': ('Halo: Flashpoint Tactics – Spartan Killers', 'https://www.manticgames.com/news/halo-flashpoint-tactics-spartan-killers/'),
    'chief': ('Halo: Flashpoint Tactics – Master Chief', 'https://www.manticgames.com/news/halo-flashpoint-tactics-master-chief/'),
    'atriox': ('Halo: Flashpoint Tactics – Warmaster Atriox', 'https://www.manticgames.com/news/halo-flashpoint-tactics-warmaster-atriox/'),
    'merc': ('Halo: Flashpoint Tactics – Sangheili Mercenaries', 'https://www.manticgames.com/news/halo-flashpoint-tactics-sangheili-mercenaries/'),
    'defiance': ('Introducing Defiance: the Banished Expansion Booklet', 'https://www.manticgames.com/news/introducing-defiance-the-banished-expansion-booklet/'),
    'ffih': ('Feet First Into Hell – the ODST drop into Halo: Flashpoint!', 'https://www.manticgames.com/news/feet-first-into-hell-the-odst-drop-into-halo-flashpoint/'),
    'odst': ('Halo: Flashpoint Tactics – Orbital Drop Shock Troopers', 'https://www.manticgames.com/news/halo-flashpoint-tactics-orbital-drop-shock-troopers/'),
    'noble': ('Command Noble Team, Heroes of Reach', 'https://www.manticgames.com/news/command-noble-team-heroes-of-reach/'),
    'wave2': ('Halo: Flashpoint – Get Tactical with Wave 2', 'https://www.manticgames.com/news/halo-flashpoint-get-tactical-with-wave-2/'),
    'journey': ('Halo: Flashpoint – The Great Journey', 'https://www.manticgames.com/news/halo-flashpoint-the-great-journey/'),
    'rise': ('Breaking News – The Banished are coming to Halo: Flashpoint', 'https://www.manticgames.com/halo/breaking-news-the-banished-are-coming-to-halo-flashpoint/'),
    'garrison': ('Bringing the Banished Garrison to Life', 'https://www.manticgames.com/news/bringing-the-banished-garrison-to-life/'),
    'jira': ('Halo: Flashpoint Tactics – The Jiralhanae', 'https://www.manticgames.com/news/halo-flashpoint-tactics-the-jiralhanae/'),
}
def P(k):
    return f'Mantic Games website, "{POSTS[k][0]}"'

HF = load('hf_units.json')
FAC_NAME = {f['id']: f['name'] for f in HF['factions']}
FAC_PAGE = {'unsc': 'UNSC', 'banished': 'The Banished', 'covenant': 'The Covenant', 'odst-corps': 'ODST Corps', 'jiralhanae-hunting-party': 'Jiralhanae Hunting Party'}

UNIT = {}
for fid, us in HF['units'].items():
    for u in us:
        e = UNIT.setdefault(u['name'], {'name': u['name'], 'tag': u['tag'], 'legend': u['legend'], 'facs': [], 'lo': []})
        e['facs'].append(fid)
        for lo in u['lo']:
            if lo['w'] not in [x['w'] for x in e['lo']]:
                e['lo'].append(lo)

U = {
    'Master Chief': dict(title='Master Chief', kind='person', aliases=['John-117', 'Master Chief Petty Officer John-117'], src=['chief', 'heroes'],
        text="John-117, known by his rank as the Master Chief, is the most famous of the SPARTAN-II super-soldiers. He pairs the combat abilities of the SPARTAN-II program with sharp tactical sense and great courage in defending humanity, and he has an uncanny knack of being in the right place at the right time to pull off impossible feats.\n\nIn Halo: Flashpoint he is a UNSC Legend who directs the fight as well as winning it, and he can carry a captured Sangheili Energy Sword into battle."),
    'Captain Veronica Dare - ONI': dict(title='Veronica Dare', kind='person', aliases=['Captain Veronica Dare', 'Captain Dare', 'Dare'], src=['heroes', 'ffih'],
        text="Captain Veronica Dare is an officer of the Office of Naval Intelligence (ONI) who took tactical command of the ODST squad Alpha-Nine during the Battle for Earth. Her ONI rank let her drop into battle alongside UNSC units such as ODST fireteams and change their orders whenever her own covert mission called for it.\n\nHer first miniature came as a limited edition resin figure in the Feet First Into Hell expansion, alongside Gunnery Sergeant Buck."),
    'Gunnery Sergeant Edward Buck': dict(title='Edward Buck', kind='person', aliases=['Gunnery Sergeant Edward Buck', 'Buck'], src=['heroes', 'ffih'],
        text="Edward Buck joined the UNSC Marine Corps at eighteen and stood out as a marksman in training. A veteran of many campaigns, he led an ODST fireteam, Alpha-Nine, during the Battle for Earth, where Captain Veronica Dare of ONI took command of his squad.\n\nIn Halo: Flashpoint he is a capable front-line leader who pushes forward early and fights with two weapons at once."),
    'Carter-A259 Noble One': dict(title='Carter-A259', kind='person', aliases=['Carter', 'Noble One'], src=['heroes', 'noble'],
        text="Carter-A259, call sign Noble One, is the commander of Noble Team, the SPARTAN-III unit that fought on Reach. He leads from the front, getting forward early and shaping the battle through his command of the team."),
    'Kat-B320 Noble Two': dict(title='Kat-B320', kind='person', aliases=['Kat', 'Noble Two'], src=['heroes', 'noble'],
        text="Kat-B320, Noble Two, is Noble Team's technical specialist and second in command. She affects a battle before it even begins, and her technical skill makes her quick and efficient in a fight."),
    'Jun-A266 Noble Three': dict(title='Jun-A266', kind='person', aliases=['Jun', 'Noble Three'], src=['heroes', 'noble'],
        text="Jun-A266, Noble Three, is Noble Team's sniper. He prefers to find the perfect firing position early and keep his distance from the enemy, staying hidden while he works."),
    'Emile-A239 Noble Four': dict(title='Emile-A239', kind='person', aliases=['Emile', 'Noble Four'], src=['heroes', 'noble'],
        text="Emile-A239, Noble Four, is Noble Team's most aggressive member. He fights up close with a shotgun, is rewarded for every kill and is very hard to shift once he is in a fight."),
    'Jorge-052 Noble Five': dict(title='Jorge-052', kind='person', aliases=['Jorge', 'Noble Five'], src=['heroes', 'noble', 'unsc'],
        text="Jorge-052, Noble Five, is the one SPARTAN-II in the otherwise SPARTAN-III Noble Team. Carrying a heavy machine gun, he keeps advancing under fire and steadies the rest of the squad."),
    'Spartan-B312 Noble Six': dict(title='Noble Six', kind='person', aliases=['Spartan-B312', 'B312'], src=['heroes', 'noble'],
        text="Spartan-B312, Noble Six, is the newest member of Noble Team. Lethal and hard to target, Noble Six works without relying on command authority and can push ahead of the team from the start of a battle."),
    'Tomas Horvath': dict(title='Tomas Horvath', kind='person', aliases=['Horvath'], src=['heroes'],
        text="Tomas Horvath is a SPARTAN-IV and a former Orbital Drop Shock Trooper. After the UNSC Infinity fell at Zeta Halo he was stranded behind enemy lines, fighting the Banished while trying to find other survivors. His old ODST fieldcraft and his active camouflage make him an elusive survivor who relies on positioning and stealth.\n\nHis miniature comes in the UNSC Marines expansion."),
    'Sergeant Major Avery Johnson': dict(title='Avery Johnson', kind='person', aliases=['Sergeant Major Avery Johnson', 'Sergeant Johnson'], src=[],
        text="Sergeant Major Avery Johnson is a UNSC Legend in Halo: Flashpoint who can serve in both UNSC and ODST Corps Fireteams, armed with an M6G Magnum. Mantic's free pages checked for this wiki say nothing more about him."),
    'Atriox, Jiralhanae Warmaster': dict(title='Atriox', kind='person', aliases=['Atriox, Jiralhanae Warmaster', 'Warmaster Atriox'], src=['atriox', 'heroes'],
        text="Atriox is the Warmaster of the Banished, a Jiralhanae warrior of enormous skill and experience. He became a legend by coming back as the only survivor of one suicidal mission after another, and watching his pack brothers die for the Covenant turned him against it. When the Prophets tried to have him executed he defied them, and that defiance founded the Banished, who welcome anyone wanting to break their chains.\n\nHe wears a power gauntlet on his right hand strong enough to crush a Spartan's helmet, and carries the gravity mace Chainbreaker, fitted with red plasma blades taken from the energy sword of the Covenant executioner who failed to kill him. His motto is that strength is the only truth."),
    'Hyperius': dict(title='Hyperius', kind='person', aliases=[], src=['killers', 'heroes'],
        text="Hyperius is a Jiralhanae Spartan Killer and one of the Hand of Atriox, Escharum's hand-picked hunters of UNSC Spartans. Tough and adaptable, he carries both a sniper rifle and a Ravager, so he can fight at long range or up close. Tovarus is his pack brother."),
    'Tovarus': dict(title='Tovarus', kind='person', aliases=[], src=['killers', 'heroes'],
        text="Tovarus is a Jiralhanae Spartan Killer of the Hand of Atriox and the pack brother of Hyperius. Where Hyperius is flexible, Tovarus controls ground: his Scrap Cannon pins and drives enemies out of cover, and he is deadly in close combat once they are exposed."),
    "Jega 'Rdomnai": dict(title="Jega 'Rdomnai", kind='person', aliases=["Jega", "Jega R'Domnai"], src=['killers', 'heroes'],
        text="Jega 'Rdomnai is a Sangheili assassin and one of the Hand of Atriox, the Spartan Killers chosen by Escharum. A stealth hunter wrapped in active camouflage, he strikes before his targets can react and is extremely deadly at close quarters with his blades Bloodblade and Ghostpierce. He was the first Sangheili Legend in Halo: Flashpoint."),
    'Prophet of Regret': dict(title='Prophet of Regret', kind='person', aliases=['High Prophet of Regret', 'Regret'], src=['judgement', 'cov'],
        text="The High Prophet of Regret is one of the San'Shyuum Hierarchs who rule the Covenant. Like the other Prophets he floats above the battlefield on an ornate anti-gravity throne, guarded by the Sangheili Honour Guard. He arrived in Halo: Flashpoint with the Judgement Covenant faction set."),
    'Sangheili General': dict(src=[], text="A senior Sangheili commander and Covenant Legend, armed with an Energy Sword."),
    'Spartan Brawler': dict(src=['unsc'], text="Brawlers are close-range Spartans, armed with a CQS48 Bulldog shotgun or a captured Needler. They appear in the starter set."),
    'Spartan Deadeye': dict(src=['unsc'], text="Deadeyes are the Spartan marksmen, carrying an M392 DMR or a Stalker Rifle."),
    'Spartan MK VII': dict(src=['unsc'], text="Spartans in Mark VII armour are all-round fighters with an MA40 Assault Rifle or a Pulse Carbine."),
    'Spartan Zvezda': dict(src=['unsc'], text="Zvezda Spartans carry the VK78 Commando or the Forerunner Cindershot, and act as a solid anchor for a UNSC Fireteam."),
    'Spartan JFO': dict(src=['wave2'], text="JFO stands for Joint Fires Observer. These heavily armoured Spartans control an area of operations with long-range firepower, carrying a Concussion Rifle or an H-165 Target Locator. They came with Fireteam Cerberus."),
    'Spartan HAZOP': dict(src=['wave2'], text="HAZOP (Hazardous Operability) Spartans are equipped to thrive in harsh conditions. They fight up close with an M45 Shotgun or a Spike Rifle and can glide between levels of the battlefield. They came with Fireteam Cerberus."),
    'Spartan Gungnir': dict(src=['wave2'], text="Gungnir armour is named after Odin's spear, which never missed. These Spartans are long-range specialists armed with explosive weapons that can be lobbed over cover: a Plasma Launcher, an M41 SPNKr or an M319 Grenade Launcher. They came with Fireteam Grizzly."),
    'Spartan CQB': dict(src=['wave2'], text="CQB (Close Quarter Battle) Spartans wear heavy armour built for getting up close, and carry an Energy Sword or a Gravity Hammer. They came with Fireteam Grizzly."),
    'Phoenix Brawler': dict(src=['ffih'], text="A Brawler Spartan of Fireteam Phoenix, the limited show-season set made in MasterCraft resin."),
    'Phoenix Deadeye': dict(src=['ffih'], text="A Deadeye Spartan of Fireteam Phoenix, the limited show-season set made in MasterCraft resin."),
    'Phoenix MK VII': dict(src=['ffih'], text="A Mark VII Spartan of Fireteam Phoenix, the limited show-season set made in MasterCraft resin."),
    'Phoenix Zvezda': dict(src=['ffih'], text="A Zvezda Spartan of Fireteam Phoenix, the limited show-season set made in MasterCraft resin."),
    'ODST 2nd Lieutenant': dict(src=['odst', 'ffih'], text="A junior ODST officer who scouts ahead and helps direct the squad, armed with an MA5K 'Avenger' Carbine."),
    'ODST Captain': dict(src=['odst', 'ffih'], text="The senior ODST officer, a stronger leader than the 2nd Lieutenant, armed with the M6C/SOCOM pistol."),
    "ODST Air Assault 'Bullfrog'": dict(src=['odst', 'ffih'], text="Bullfrogs are jump-pack ODST who drop in to kill targets at close range and seize objectives. They carry a combat knife with an MA40 Assault Rifle or an M7S SMG."),
    'ODST Firebreak': dict(src=['odst', 'ffih'], text="Firebreaks carry heavy close-range weapons, an M7057 Flamethrower or an M90 Shotgun, plus demolition charges, and are used to storm and clear objectives."),
    'ODST Special Purpose Trooper': dict(src=['odst', 'ffih'], text="Special Purpose Troopers are the all-round, long-range ODST, scouting forward with an M392 DMR, a BR55 Battle Rifle or a Pulse Carbine. They are the cheapest ODST to field."),
    'UNSC Marine': dict(src=['unsc'], text="Marines are the UNSC's regular infantry, a support unit that brings useful weapons to where they are needed: an S7 Sniper Rifle, Pulse Carbine, BR55 Battle Rifle, VK78 Commando or M41 SPNKr."),
    'UNSC Comms Marine': dict(src=['unsc'], text="A radio operator who keeps the Fireteam coordinated, which makes communications specialists a natural target for the enemy."),
    'UNSC Marine Corporal': dict(src=['unsc'], text="A Marine junior leader who adds tactical direction to the squad, armed with an MA5K 'Avenger' Carbine."),
    'UNSC Marine Medic': dict(src=['unsc'], text="A Marine specialist who patches up wounded comrades in the same position, armed with the M6C/SOCOM pistol."),
    'Jiralhanae Warrior': dict(src=['jira'], text="Warriors are the most straightforward Jiralhanae: cheap all-rounders with a VK78 Commando and a Spike Grenade, at home both shooting and brawling."),
    'Jiralhanae Chosen Warrior': dict(src=['jira'], text="Chosen Warriors are better armoured and better armed veterans of the Warrior ranks who also help direct the pack. They carry a Sentinel Beam, which burns away shields before a charge."),
    'Jiralhanae Sniper': dict(src=['jira'], text="Jiralhanae Snipers are the Banished long-range killers, armed with a Skewer that punches through heavy armour or a Shock Rifle that strips shields."),
    'Jiralhanae Berserker': dict(src=['jira'], text="Berserkers are the cheapest Jiralhanae: fast, savage close-combat fighters armed with wrist blades."),
    'Jiralhanae Captain': dict(src=['jira'], text="Captains are the best-equipped Jiralhanae, with jump packs, heavier armour and shields, and the authority to lead. They carry a Ravager or an MLRS-2 Hydra."),
    'Sangheili Mercenary': dict(src=['merc', 'banished'], text="Former Covenant Sangheili who joined the Banished after the Great Schism, when whole keeps pledged themselves to Atriox. They are reliable all-rounders with plenty of shields, carrying an Energy Sword, Needler, Plasma Rifle, Pulse Carbine or Concussion Rifle, and always a plasma grenade. They first appeared in the starter set as the Spartans' opponents."),
    'Sangheili Enforcer': dict(src=['banished'], text="A grizzled Sangheili veteran of the Banished, armed with a Shock Rifle. Tougher than the other mercenaries, he also helps direct the Fireteam. He arrived in the Banished Reinforcements set."),
    'Unggoy Conscript': dict(src=['banished'], text="Grunts serving the Banished: small support troops who fight in mobs and are notorious for charging with plasma grenades. Conscripts carry a Plasma Pistol or a Needler."),
    'Unggoy Assault': dict(src=['banished'], text="Banished Grunts armed for the attack with a Needler or a Disruptor. Like all Grunts they are most dangerous in numbers."),
    'Kig-Yar Freebooter': dict(src=['banished'], text="Jackal privateers who found work as Banished mercenaries. Freebooters carry a Needler and an energy shield, and scout ahead of the Fireteam."),
    'Kig-Yar Sniper': dict(src=['banished', 'cov', 'judgement'], text="Jackal sharpshooters. Banished snipers carry a Stalker Rifle and scout ahead; Covenant snipers carry the feared Beam Rifle, a precise and lethal weapon new to Halo: Flashpoint with Judgement."),
    'Kig-Yar Minor': dict(src=['judgement'], text="Covenant Jackals of the lowest rank, armed with a Needler or a Plasma Pistol. The Plasma Pistol model is one of the new Jackal miniatures in Judgement."),
    'Unggoy Minor': dict(src=['judgement'], text="Covenant Grunts of the lowest rank, armed with a Needler or a Plasma Pistol."),
    'Unggoy Major': dict(src=['judgement'], text="Veteran Covenant Grunts armed with a Needler or a Disruptor."),
    'Sangheili Minor': dict(src=['cov'], text="The most basic rank of Sangheili warrior in the Covenant, still a capable fighter. Minors carry an Energy Sword, Needler, Plasma Rifle or Pulse Carbine."),
    'Sangheili Major': dict(src=['cov', 'judgement'], text="Veteran Sangheili in distinctive red armour, deadlier than the Minors they lead. Players of the Halo: Combat Evolved level The Truth and Reconciliation learned early that not all Elites are equal. Majors carry a Pulse Carbine and a plasma grenade."),
    'Sangheili Ranger': dict(src=['cov', 'judgement'], text="Rangers are Sangheili specialists in aerial combat and boarding assaults in space, famous from Halo 2's attack on Cairo Station. With jump packs they reach high vantage points and rain plasma from a Plasma Repeater or Needle Rifle."),
    'Sangheili Honour Guard': dict(src=['cov', 'judgement'], text="Elite Sangheili in crimson armour who are sworn to protect the Prophets. They are very hard to kill and fight with an Energy Sword up close or a Fuel Rod Gun from further back."),
    'Mgalekgolo': dict(src=['cov', 'judgement'], aliases=['Hunter', 'Hunters'], text="Mgalekgolo, better known as Hunters, are colonies of Lekgolo worms inside towering suits of armour. They fight in bonded pairs, bombarding with an Assault Cannon and smashing through anything in reach. They are too big to pick up weapons or items, and arrived in Halo: Flashpoint with Judgement."),
    "San'Shyuum": dict(title="San'Shyuum Prophet", noname=True, src=['cov', 'judgement'], aliases=['Prophet', 'Prophets'], text="The San'Shyuum, or Prophets, are the scheming rulers of the Covenant. They float on protective gravity thrones armed with gravity cannons, usually with a Sangheili Honour Guard at their side, and lead the Fireteam rather than fight from the front."),
}

A = []
IM = {}
def page(title, kind, text, src, aliases=None, tag='', extra=None):
    al = list(aliases or [])
    if kind not in ('topic', 'game') and title not in al:
        al.append(title)
    a = {'title': title, 'slug': slug(title), 'kind': kind, 'ew': None, 'dz': None, 'text': text, 'src': src, 'tag': tag, 'aliases': al}
    if extra:
        a.update(extra)
    A.append(a)
    return a
def pic(s, path, cap, src=''):
    IM.setdefault(s, []).append([path, cap, src])

UNIT_TITLE = {}
for name, e in UNIT.items():
    d = U.get(name, {})
    t = d.get('title', name)
    UNIT_TITLE[name] = t
for name, e in UNIT.items():
    d = U.get(name, {})
    t = UNIT_TITLE[name]
    facs = [FAC_PAGE[f] for f in e['facs']]
    los = '\n'.join('- ' + x['w'] for x in e['lo'])
    tag = e['tag'] or 'Unit'
    role = f"{e['tag']}, counts as 2 models and only one per Fireteam" if e['legend'] else 'counts as 1 model'
    body = d.get('text', '') + f"\n\n## In Halo: Flashpoint\n\nFireteam lists: {', '.join(facs)}. In the 2024 Fireteam rules it {role}.\n\n## Loadouts\n\n{los}"
    al = list(dict.fromkeys(([name] if name != t and not d.get('noname') else []) + d.get('aliases', [])))
    page(t, d.get('kind', 'vehicle'), body.strip(), [P(k) for k in d.get('src', [])] + [IDX], al, tag)
    for x in e['lo']:
        pic(slug(t), x['img'], f"{name} with {x['w']}", IDX)
        if x.get('alt'):
            pic(slug(t), x['alt'], f"{name} with {x['w']} (second model)", IDX)

def roster(fid):
    out = []
    for u in HF['units'][fid]:
        out.append([UNIT_TITLE[u['name']], u['tag'] or ', '.join(x['w'] for x in u['lo']), u['lo'][0]['img']])
    return out

page('Halo: Flashpoint', 'game', """Halo: Flashpoint is Mantic Games' tabletop skirmish game set in the Halo universe of Microsoft and 343 Industries (now Halo Studios). Each player commands a small Fireteam of miniatures and fights a scenario on an 8 by 8 grid of cubes, with buildings, walkways and platforms adding height to the battle.

## The game

Mantic first talked about bringing Halo to the tabletop about seven years before release. The game builds Halo's own mechanics, such as energy shields, respawning, weapon drops and power-ups, on top of the rules engine of Mantic's Deadzone. Its setting is the War Games arena of the year 2560, where a new generation of Spartans trains against every kind of opponent, including each other.

Models act one at a time, taking short or long actions such as Advance, Sprint, Shoot and Assault. Tests are rolled on eight-sided dice, and Command Dice rolled each Round give extra actions and abilities. Scenarios follow the classic Halo multiplayer modes: Slayer, Oddball, Capture the Flag, Strongholds and Stockpile.

## The 2024 rulebook

The first edition rulebook (2024) holds the core rules, the keywords, items and weapon drops, a training game on a 5 by 5 board, the five scenarios and the advanced rules for Recon and Fireteam building. A standard Fireteam has 4 models from one faction, with Legends counting as 2 models and only one copy of each Legend allowed. The rules reader in this portal has the whole 2024 rulebook in short form. Mantic released an updated 1.5 rulebook in September 2026; it is not used here.

## Releases

- Starter sets (late 2024): the Spartan Edition and Recon Edition, with UNSC Spartans against Sangheili Mercenaries.
- War Games and the Spartan fireteams Cerberus and Grizzly (2025), adding points-based Fireteam building.
- Rise of the Banished (summer 2025): the Jiralhanae, Warmaster Atriox and the Defiance booklet.
- Feet First Into Hell (2025): the ODST, Buck and Dare, the streets of New Mombasa and the Desperate Measures booklet.
- Noble Team (2026): the full Noble Team in MasterCraft resin with double-size games on Reach.
- UNSC Marines, Banished Reinforcements and the Spartan Killers (2026).
- Judgement (winter 2026): the Covenant faction set with Hunters, Rangers, the Honour Guard and the Prophet of Regret, and The Great Journey booklet.""",
     [rb(3), rb(7), rb(46), P('journey'), P('rise'), P('ffih'), P('noble'), P('unsc'), P('judgement')], ['Flashpoint', 'Halo Flashpoint'])
pic('halo-flashpoint', 'images/halo/wiki/rulebook-cover.webp', 'Cover of the 2024 rulebook', rb(1))
pic('halo-flashpoint', 'images/halo/wiki/art-p44.webp', 'Spartans fighting in the arena', rb(44))
pic('halo-flashpoint', 'images/halo/wiki/art-p46.webp', 'A Spartan Fireteam', rb(46))
pic('halo-flashpoint', 'images/halo/wiki/terrain-p8.webp', 'A UNSC training building', rb(8))
pic('halo-flashpoint', 'images/halo/wiki/minis-p4.webp', 'Painted Spartan miniatures on 32 mm bases', rb(4))

page('UNSC', 'faction', """The United Nations Space Command (UNSC) is the military arm of humanity's Unified Earth Government, protecting and expanding human space. The UNSC Navy patrols the space between the colonies and the UNSC Marine Corps stands ready to deploy, backed by the Orbital Drop Shock Troopers and the Spartans. The Spartans work with the secretive Office of Naval Intelligence to remove threats that raw firepower cannot.

During the Covenant War the UNSC came close to extinction against a technologically superior enemy, losing whole colonies and fleets. Long before then it had turned to more and more extreme measures, the most decisive being the Spartan program.

## In Halo: Flashpoint

The UNSC was the first faction in the game. Its Fireteams can mix Spartans, ODST and Marines, led by Legends such as the Master Chief and Noble Team. The ODST and Marines can also form their own ODST Corps detachment.""",
     [rb(3), P('unsc'), IDX], ['United Nations Space Command', 'UNSC Navy'], 'Humanity', {'roster': roster('unsc')})
pic('unsc', 'images/halo/wiki/art-p22.webp', 'A Spartan on patrol', rb(22))
page('The Banished', 'faction', """The Banished are a faction of mercenaries, independents and loyal followers founded by the Jiralhanae Atriox when he rebelled against the Covenant. The Jiralhanae had been thrown away as cannon fodder in the Covenant's war on humanity, and Atriox's defiance gave the oppressed a place where anyone wanting to break their chains is welcome.

The Jiralhanae form the backbone of the Banished army. After the Great Schism whole Sangheili keeps pledged themselves to the cause and fight alongside them as seasoned mercenaries, and Unggoy and Kig-Yar fill out the ranks. The Banished build prefabricated outposts and fortresses on the worlds they invade, such as the Horn of Abolition and the Forge of Teash on Zeta Halo.

## In Halo: Flashpoint

The Banished were the second faction. Sangheili Mercenaries fought the Spartans from the starter set onward, and Rise of the Banished brought the Jiralhanae and Atriox. The Jiralhanae alone can form the Jiralhanae Hunting Party detachment.""",
     [P('banished'), P('merc'), P('defiance'), P('atriox'), P('garrison'), IDX], ['Banished'], 'Mercenary empire', {'roster': roster('banished')})
page('The Covenant', 'faction', """The Covenant is an alien alliance ruled by the San'Shyuum Prophets and united by faith in the Great Journey. To the Covenant the vanished Forerunners were gods. From 2525 its fleets waged a war of extermination against humanity, glassing world after world, until the alliance collapsed into civil war in 2552. Successor factions have fought for its remains ever since.

Its armies are led by Sangheili, from basic Minors to red-armoured Majors, jump-pack Rangers and the crimson Honour Guard who protect the Prophets, with Unggoy, Kig-Yar and the huge Mgalekgolo (Hunters) at their side.

## In Halo: Flashpoint

The Covenant became the game's third faction with the Judgement set in winter 2026, whose story sees a Covenant invasion force fall on a UNSC firebase studying Forerunner ruins. Covenant Fireteams rely on strong energy shields, speed and plasma weapons.""",
     [rb(3), P('judgement'), P('cov'), IDX], ['Covenant'], 'Alien alliance', {'roster': roster('covenant')})
page('ODST Corps', 'faction', """The Orbital Drop Shock Troopers (ODST) are among the most elite troops of the UNSC. They deploy by dropping from orbit in single-trooper pods straight into the fight, which has earned them the nickname Helljumpers and the motto "Feet first into hell". Clad in matte armour and trained for fast, high-risk insertions, they carry silenced SMGs, demolition charges, jump packs, flamethrowers and more.

## In Halo: Flashpoint

The ODST arrived with Feet First Into Hell, fighting the Banished in the streets of New Mombasa. They can join any UNSC Fireteam or form their own ODST Corps detachment with UNSC Marines. They are less hardy than Spartans but field more models, and can drop straight onto the battlefield from orbit.""",
     [P('ffih'), P('odst'), P('unsc'), IDX], ['ODST', 'Orbital Drop Shock Troopers', 'Helljumpers'], 'UNSC detachment', {'roster': roster('odst-corps')})
page('Jiralhanae Hunting Party', 'faction', """A Banished detachment made only of Jiralhanae: Warriors, Chosen, Snipers, Berserkers and Captains, led by Atriox or the Spartan Killers Hyperius and Tovarus. Hunting parties are slow but very hard to kill and brutal in close combat.""",
     [P('jira'), IDX], ['Hunting Party'], 'Banished detachment', {'roster': roster('jiralhanae-hunting-party')})

SP = [
    ('Humans', "Humans spread out from Earth across hundreds of star systems over five centuries, held together by the UNSC and the Unified Earth Government. The Covenant War brought them to the edge of extinction, and many of their worlds were glassed and left in ruins.", [rb(3)], ['Humanity', 'Human']),
    ('Sangheili', "The Sangheili, called Elites by humans, are intelligent and formidable warriors who long formed the military core of the Covenant. After the Great Schism some Sangheili keeps joined the Banished as mercenaries, while others still fight for the Covenant. The Needler's ammunition comes from crystals mined on the Sangheili moon Suban.", [P('merc'), P('cov'), rb(9)], ['Elite', 'Elites']),
    ('Jiralhanae', "The Jiralhanae, called Brutes for their size and ferocity, are aggressive, bear-like bipeds who live in packs, with packs allying into larger clans. Endless wars between the clans ended in a nuclear war that devastated their homeworld Doisac, and many young Jiralhanae eagerly took up the Covenant's faith in the Great Journey. The Covenant used them as expendable shock troops, which led Atriox to rebel and found the Banished.", [P('banished')], ['Brute', 'Brutes']),
    ('Unggoy', "The Unggoy, or Grunts, are small, numerous infantry who are both likeable and awful, especially without their breathing masks. They fight best in mobs and are infamous for charging with lit plasma grenades. They serve both the Banished and the Covenant.", [P('banished'), P('judgement')], ['Grunt', 'Grunts']),
    ('Kig-Yar', "The Kig-Yar, or Jackals, are known across local space as privateers and pirates since the Covenant fell apart. Many found work as lethal Banished mercenaries; others still serve the Covenant. They carry energy shields and are dreaded as snipers.", [P('banished'), P('judgement')], ['Jackal', 'Jackals']),
    ('Lekgolo', "The Lekgolo are worm-like creatures that join together into colonies. Encased in towering armour, a colony becomes a Mgalekgolo, or Hunter, one of the most feared Covenant warriors.", [P('judgement')], []),
    ("San'Shyuum", "The San'Shyuum are the rulers of the Covenant. Their Hierarchs, such as the High Prophet of Regret, command an empire united by faith in the Great Journey, and they float above the battlefield in anti-gravity thrones.", [P('judgement'), P('cov')], ['Prophets of the Covenant']),
    ('Forerunners', "The Forerunners were an ancient species who once ruled the Milky Way and then vanished. Humanity barely knows they existed, but the Covenant worship them as gods. They left secrets buried all over the galaxy, apparently meant to test and guide whoever follows them, including the Halo rings.", [rb(3)], ['Forerunner']),
]
for t, x, s, al in SP:
    page(t, 'species', x, s, al)
IM['sangheili'] = [IM['sangheili-mercenary'][0]] if 'sangheili-mercenary' in IM else []
for k, u in [('jiralhanae', 'jiralhanae-warrior'), ('unggoy', 'unggoy-conscript'), ('kig-yar', 'kig-yar-freebooter'), ('lekgolo', 'mgalekgolo')]:
    if u in IM:
        IM[k] = [IM[u][0]]

GR = [
    ('Spartan program', "Spartans are cybernetically enhanced, biologically augmented super-soldiers. Their Mjolnir powered assault armour adds to their great strength and speed, giving them a large edge over most alien enemies. They are few in number but stand as humanity's bulwark in a hostile galaxy.\n\nThe program has had several generations: the SPARTAN-IIs such as John-117 and Jorge-052, the SPARTAN-IIIs of Noble Team, and the modern SPARTAN-IVs. By 2560 the ranks of the Spartans have grown greatly, and new Spartans train in the War Games arena.", [rb(3), P('unsc'), P('heroes')], ['Spartan', 'Spartans', 'SPARTAN-II', 'SPARTAN-III', 'SPARTAN-IV', 'Spartan-II', 'Spartan-IV']),
    ('Office of Naval Intelligence', "The Office of Naval Intelligence (ONI) is the UNSC's secretive intelligence service. The Spartans work closely with it to remove threats that cannot be beaten by firepower alone, and ONI officers such as Captain Veronica Dare can take command of other units to serve their own covert aims.", [rb(3), P('heroes')], ['ONI']),
    ('UNSC Marine Corps', "The UNSC Marine Corps is the UNSC's expeditionary force, standing ready to deploy wherever it is needed. Its motto is \"First to Fight\". Its ranks include ordinary riflemen, medics, radio operators, snipers and heavy weapons troops.", [rb(3), P('unsc')], ['UNSC Marines', 'Marines', 'Marine']),
    ('Noble Team', "Noble Team was a unit of SPARTAN-III super-soldiers plus one SPARTAN-II commando, under the UNSC's Special Warfare Group, who fought on Reach. Its members are Carter (Noble One), Kat (Noble Two), Jun (Noble Three), Emile (Noble Four), Jorge (Noble Five) and Noble Six. In Halo: Flashpoint the whole team is a single expansion of special characters in MasterCraft resin, with rules for double-size battles on Reach.", [P('heroes'), P('noble')], []),
    ('Alpha-Nine', "Alpha-Nine is the ODST squad led by Edward Buck during the Battle for Earth, when ONI's Captain Veronica Dare took tactical command of it.", [P('heroes')], []),
    ('Hand of Atriox', "The Hand of Atriox is the elite core of Atriox's lieutenants: Spartan Killers chosen by Escharum for their ferocity, cunning or killer instinct. In Halo: Flashpoint they are Jega 'Rdomnai, Hyperius and Tovarus, sold together as the Spartan Killers set.", [P('killers')], ['Spartan Killers', 'Spartan Killer']),
    ('Unified Earth Government', "The Unified Earth Government (UEG) was formed after the Interplanetary War. The political unity it brought led to a burst of scientific progress and colonisation.", [rb(3)], ['UEG']),
    ('Fireteam Phoenix', "Fireteam Phoenix is a limited show-season set of four Spartans (Brawler, Deadeye, Mark VII and Zvezda) made in Mantic's MasterCraft resin.", [P('ffih'), IDX], []),
]
for t, x, s, al in GR:
    page(t, 'group', x, s, al)
pic('spartan-program', 'images/halo/wiki/art-p36.webp', 'A Spartan in the arena', rb(36))
pic('spartan-program', 'images/halo/wiki/art-p47.webp', 'Spartans of a War Games team', rb(47))
pic('spartan-program', 'images/halo/wiki/art-p14.webp', 'A Spartan advancing', rb(14))
for n in [7, 13, 21, 23, 28]:
    pic('spartan-program', f'images/halo/wiki/mini-p{n}.webp', 'Painted Spartan miniature', rb(n))
for u in ['carter-a259', 'kat-b320', 'jun-a266', 'emile-a239', 'jorge-052', 'noble-six']:
    if u in IM:
        pic('noble-team', IM[u][0][0], IM[u][0][1], IDX)

PL = [
    ('Earth', "Humanity's homeworld in the Sol system. Near the end of the Covenant War Earth itself came under siege, and the Battle for Earth was fought in cities such as New Mombasa.", [rb(3), P('heroes')], ['Sol system']),
    ('Reach', "Reach, in the Epsilon Eridani system, was humanity's first colony outside the Sol system, settled in the Domus Diaspora. It is the home of Noble Team's battles; the Noble Team expansion adds a double-size Reach battle mat.", [rb(3), P('noble')], []),
    ('Harvest', "An Outer Colony. Contact with Harvest was lost on April 20, 2525, the first sign of the Covenant War.", [rb(3)], []),
    ('New Mombasa', "A city on Earth fought over during the Battle for Earth. The Feet First Into Hell expansion recreates its streets in card terrain for the ODST.", [P('ffih'), P('odst')], []),
    ('Doisac', "The homeworld of the Jiralhanae, devastated by a nuclear war between their clans.", [P('banished')], []),
    ('Suban', "A moon of the Sangheili, source of the crystals that are shattered to make Needler ammunition.", [rb(9)], []),
    ('Zeta Halo', "A Halo ring where the UNSC Infinity fell to the Banished, stranding survivors such as Tomas Horvath behind enemy lines. Banished fortresses there include the Horn of Abolition and the Forge of Teash. A Zeta Halo battle mat with Forerunner platforms was released for Halo: Flashpoint in 2026.", [P('heroes'), P('garrison'), P('judgement')], []),
    ('Halo rings', "Halo is a mysterious network of ringworlds built by the Forerunners as weapons.", [rb(3)], ['Halo ring', 'Halo array', 'Halo rings']),
    ('Cairo Station', "A UNSC orbital defence station over Earth, attacked by Sangheili Rangers in Halo 2.", [P('judgement')], []),
    ('War Games arena', "War Games is an advanced combat simulator tuned for transhuman warriors, used to train the new generation of Spartans after the Covenant War. Its exercises pit Spartan teams against an almost endless range of threats, including other Spartans, and test fitness, marksmanship, tactics and teamwork in real and imagined scenarios. Halo: Flashpoint's battles are set in it.", [rb(3)], ['War Games']),
]
for t, x, s, al in PL:
    page(t, 'place', x, s, al)
pic('war-games-arena', 'images/halo/wiki/art-p25.webp', 'An arena building', rb(25))
pic('war-games-arena', 'images/halo/wiki/art-p35.webp', 'A Spartan with the Oddball skull', rb(35))
pic('war-games-arena', 'images/halo/wiki/art-p7.webp', 'Spartans clash in a training exercise', rb(7))

EV = [
    ('First Diaspora', '2080 CE', "Waves of workers and pioneers set up outposts and colonies across the Sol system, while wars and environmental damage put pressure on Earth's governments."),
    ('Interplanetary War', '2160 CE', "The young UNSC fights separatist forces on Earth, Mars and around Jupiter. The Unified Earth Government is formed afterwards, and its stability brings rapid scientific and colonial growth."),
    ('Invention of the Slipspace Drive', '2291 CE', "Researchers develop the Slipspace Drive, which tunnels into a domain with different physical laws and makes faster-than-light travel possible without relativistic side effects. Interstellar trips now take weeks or months instead of centuries."),
    ('Domus Diaspora', '2362 CE', "The first of many great exploration and colonisation fleets leaves the Sol system, and humanity founds its first extrasolar colony on Reach."),
    ('Insurrection', '2490 CE', "With humanity spread across hundreds of systems, Earth's dominance fades. The Outer Colonies demand independence, starting years of brushfire wars, terrorism and economic chaos."),
    ('Covenant War', '2525 CE', "On April 20, 2525 contact with the colony Harvest is lost, and humanity is soon fighting the Covenant across interstellar space. The Covenant destroy world after world and give no quarter. Over two decades almost every Outer Colony is destroyed or abandoned; humans win isolated battles, mostly on the ground, at terrible cost."),
    ('End of the Covenant War', '2552 CE', "Humanity stands on the edge of extinction as Earth itself is besieged, until the Covenant collapses into civil war. The UNSC immediately starts rebuilding to face the threats that remain on the fringes."),
    ('New Threats', '2560 CE', "Covenant successor factions compete for power and rogue AIs become the next great danger to humanity. The Spartans are greatly expanded because heroes are needed more than ever."),
]
for t, y, x in EV:
    page(t, 'event', f"{y}. {x}", [rb(3)], [], y)
A[-2]['aliases'] += ['Great Schism', 'Battle for Earth']
A[-3]['aliases'] += ['Human-Covenant War']
A[-6]['aliases'] += ['Slipspace Drive', 'Slipspace']
page('Timeline', 'topic', "The 2024 Halo: Flashpoint rulebook gives this outline of human history up to the game's setting in 2560.\n\n" + '\n'.join(f"- {y}: {t}" for t, y, x in EV), [rb(3)], [])

WP = {
    'CQS48 Bulldog': ('bulldog', 6, "The CQS48 Bulldog is an excellent close-quarters shotgun. It fires quickly from a drum magazine and delivers a devastating blast at short range."),
    'Needler': ('needler', 9, "The Needler is a Covenant weapon that fires shards of crystal from the Sangheili moon Suban. The shards are charged and fired on full automatic to make up for poor accuracy, and once they pierce the target they explode with gruesome results."),
    'Stalker Rifle': ('stalker', 16, "The Stalker Rifle is a Jiralhanae hunting rifle used by the Banished and by human mercenaries. UNSC snipers have come to value its power and toughness too."),
    'Pulse Carbine': ('pulse', 17, "The Erudo'ma'keth-pattern Carbine, or pulse carbine, is a fast-firing plasma weapon. It makes up for its inaccuracy with volume of fire and superheated bolts that strip shields quickly before overwhelming the target."),
    'MA40 Assault Rifle': ('ma40', 20, "The MA40 assault rifle is a fairly simple ballistic weapon with a high rate of fire."),
    'Covenant Carbine': ('carbine', 24, "The Type-51 Covenant Carbine is a semi-automatic marksman rifle. Unusually for a Covenant weapon it does not use plasma or energy; it fires radioactively charged slugs at long range, which poison the target as well as wounding it."),
    'Cindershot': ('cindershot', 27, "The Cindershot is a Forerunner grenade launcher that fires hardlight splinter cores, supercharged energy projectiles that explode on impact."),
    'M392 DMR': ('dmr', 34, "The M392 designated marksman rifle has a long reach. Its optical sight makes headshots more likely, so it is deadly against targets whose shields are already down."),
    'VK78 Commando': ('vk78', 45, "The VK78 Commando tactical rifle is a standard precision rifle of human forces. Its improved optics give Spartans good range and a better chance of headshots."),
}
WX = {
    'Energy Sword': ("A single-handed Sangheili melee weapon with two blades of superheated plasma held in shape by a magnetic field. It cuts through armour and flesh alike, either slashing at close range or thrust forward in a lunge.", [P('chief')]),
    'Power Gauntlet': ("The power gauntlet on Atriox's right hand multiplies his strength and can crush a Spartan's helmet. He fights with it alongside his gravity mace Chainbreaker, whose red plasma blades came from the energy sword of the executioner sent to kill him.", [P('atriox')]),
    'Beam Rifle': ("A precise Covenant sniper weapon carried by Kig-Yar snipers, new to Halo: Flashpoint with the Judgement set.", [P('cov'), P('judgement')]),
    'Assault Cannon': ("The heavy cannon built into a Mgalekgolo's armour, used for long-range bombardment.", [P('cov'), P('judgement')]),
    "Tovarus' Scrap Cannon": ("Tovarus' Scrap Cannon pins enemies down, drives them from cover and suppresses them.", [P('heroes')]),
}
CARR = {}
for name, e in UNIT.items():
    for x in e['lo']:
        CARR.setdefault(x['w'], []).append(UNIT_TITLE[name])
def carriers(w):
    c = sorted(set(CARR.get(w, [])))
    return f"\n\n## Carried by\n\n" + '\n'.join('- ' + x for x in c) if c else ''
for t, (f, p, x) in WP.items():
    page(t, 'weapon', x + carriers(t), [rb(p)] + ([IDX] if t in CARR else []), [] if t != 'VK78 Commando' else ['VK78', 'VK78 Commando tactical rifle'])
    pic(slug(t), f'images/halo/wiki/weapon-{f}.webp', t, rb(p))
for t, (x, s) in WX.items():
    page(t, 'weapon', x + carriers(t), s + ([IDX] if t in CARR else []), ['Chainbreaker'] if t == 'Power Gauntlet' else ['Scrap Cannon'] if t.startswith('Tovarus') else [])
rows = '\n'.join(f"- {w}: {', '.join(sorted(set(c)))}" for w, c in sorted(CARR.items()))
page('Weapons', 'topic', "Every starting weapon on the Halo: Flashpoint Index, with the units that carry it. Weapons with their own page are linked.\n\n" + rows, [IDX], ['Weapon list'])

TECH = [
    ('Mjolnir armour', "Mjolnir powered assault armour is worn by the Spartans and boosts their already great strength and speed.", [rb(3)], ['Mjolnir', 'Mjolnir powered assault armour']),
    ('Energy shields', "Spartans, Sangheili and other elite fighters are protected by energy shields, which must be stripped away before their armour can be hurt. Plasma weapons and pulse carbines are good at burning them down.", [rb(17), P('cov')], ['Energy shield', 'Energy Shield']),
    ('Active camouflage', "Active camouflage bends light around the wearer so enemies cannot see them until they sprint, shoot or fight. It can be picked up as an item in battle, and Jega 'Rdomnai and Tomas Horvath wear it permanently.", [rb(37), P('heroes')], ['Active Camouflage']),
]
for t, x, s, al in TECH:
    page(t, 'item', x, s, al)

cfg = {
    'id': 'halo', 'name': 'Halo Wiki', 'desc': 'A wiki for Halo: Flashpoint: the factions, Legends, units, weapons and lore of the Halo universe as they appear in Mantic Games\' tabletop game.',
    'games': ['Halo: Flashpoint'],
    'home': {
        'tag': 'A wiki for Halo: Flashpoint',
        'lead': 'Halo: Flashpoint is Mantic Games\' tabletop skirmish game in the Halo universe. This wiki covers its factions, Legends, units and weapons, with lore from the 2024 rulebook and Mantic\'s articles and photos of every model from the Halo: Flashpoint Index.',
        'gameNotes': {'Halo: Flashpoint': '2024 rules, scenarios and Fireteams'},
        'facLabel': 'Factions and detachments',
        'other': 'Halo, its characters and its setting belong to Microsoft. Unit stats and points are not included: the 2024 rulebook has none and the Index keeps them behind a sign-in.',
    },
    'kinds': {'vehicle': ['Units', 'Unit'], 'group': ['Organisations', 'Organisation']},
    'builder': ['index.html', 'Build a Fireteam'],
}
seen = set()
for a in A:
    assert a['slug'] not in seen, a['slug']
    seen.add(a['slug'])
json.dump({'cfg': cfg, 'articles': A}, open(os.path.join(base, 'halo_wiki.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(IM, open(os.path.join(base, 'halo_images.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
rl = os.path.join(base, 'ref_links.json')
links = json.load(open(rl, encoding='utf-8'))
for k, (t, u) in POSTS.items():
    links[P(k)] = u
json.dump(links, open(rl, 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)
print(len(A), 'pages', sum(len(v) for v in IM.values()), 'pictures')
