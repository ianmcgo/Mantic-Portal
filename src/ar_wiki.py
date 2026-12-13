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
TOP = W % 'Top Ten Ships No Captain Should Leave Port Without – Mantic Monday – Armada'
FAC_NAME = {'abyssal-dwarfs': 'Abyssal Dwarfs', 'basileans': 'Basileans', 'dwarfs': 'Dwarfs', 'elves': 'Elves'}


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
        'Gargoyle Swarm': ('Gargoyle Swarm', ['Gargoyle Swarms'], "Swarms of gargoyles follow Abyssal Dwarf fleets, waiting to snatch sailors from the water or straight off the decks. In Armada the Abyssal Dwarfs use the same gargoyle model as the Twilight Kin.", [S % 'Abyssal Dwarf Fliers (DISCONTINUED)', S % 'Twilight Kin Fliers Pack']),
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
}
EXISTING = {('basileans', 'Dictator'): 'dictator', ('dwarfs', 'Dreadnought'): 'dreadnought', ('elves', 'Valandor'): 'valandor', ('elves', 'Leafblade'): 'leafblade'}
CAPTAIN_NOTE = {
    'elves': "Madriga, High Warden of the Seas, is also a Kings of War character; aboard ship she lets one weapon position count its damage as if at point blank range.",
    'dwarfs': "Gruffydd Egilax, Berserker Lord, makes a dwarf fleet much stronger in boarding actions.",
}
WPN = {'H': 'Heavy', 'L': 'Light', 'C': 'Close', 'IDW': 'Indirect'}
ARC = [('front', 'Front'), ('broadside', 'Broadside'), ('rear', 'Rear'), ('all', 'Weapons')]
SIZE = {'T': 'Tiny', 'S': 'Small', 'M': 'Medium', 'L': 'Large', 'XL': 'Extra Large'}


def wtxt(ws):
    return ', '.join('%s %s' % (w.split()[0], WPN.get(w.split()[1], w.split()[1])) for w in ws)


def card(u):
    lines = ['## Ship card', '- **Type:** %s%s, %s · **Points:** %d%s' % (u['type'], ' squadron' if u.get('sq') else '', SIZE.get(u['size'], u['size']), u['pts'], ' · **Limit:** %d per fleet' % u['max'] if u.get('max') else '')]
    lines[1:] = [lines[1], '- **Stats:** ' + ' · '.join('%s %s' % kv for kv in u['stats'].items())]
    arcs = [(t, u['arcs'][k]) for k, t in ARC if u['arcs'].get(k)]
    if arcs:
        lines.append('- **Weapons:** ' + '; '.join('%s %s' % (t, wtxt(ws)) for t, ws in arcs))
    if u['special']:
        lines.append('- **Special rules:** ' + ', '.join(u['special']))
    if u.get('limit'):
        lines.append('- **Upgrades:** up to %d' % u['limit'])
    if u.get('turn'):
        lines.append('- **Turn template:** ' + u['turn'])
    return lines[0] + '\n\n' + '\n'.join(lines[1:])


def fleet_section(fid, units, titles):
    groups = {}
    for u in units:
        groups.setdefault(u['type'], []).append(u)
    out = ['## Fleet list']
    out.append('Ships, fliers and points from the Mantic Companion list builder. Fortifications and generic ships are shared by every fleet.')
    for t in ('Main Battle Ship', 'Support Ship', 'Flier'):
        if t not in groups:
            continue
        out.append('### %ss' % t)
        out.append('\n'.join('- **%s** (%s%s): %d pts%s' % (titles.get(u['name'], u['name']), SIZE.get(u['size'], u['size']), ' squadron' if u.get('sq') else '', u['pts'], ', limit %d' % u['max'] if u.get('max') else '') for u in groups[t]))
    first = units[0]
    if first.get('cap'):
        out.append('### Captains')
        out.append('\n'.join('- **%s**: +%d pts' % (c['n'], c['p']) for c in first['cap']) + ('\n\n' + CAPTAIN_NOTE[fid] if fid in CAPTAIN_NOTE else ''))
    fu = [x for x in first.get('ups', []) if x.get('fac')]
    if fu:
        out.append('### Fleet upgrades')
        out.append('\n'.join('- **%s**: +%d pts' % (x['n'], x['p']) for x in fu))
    sp = sorted({re.sub(r'\(\d+\)$', '', s).strip() for u in units if u['type'] in ('Main Battle Ship', 'Support Ship') for s in u['special']})
    if sp:
        out.append('### Special rules')
        out.append('Rules that appear on this fleet\'s ships: ' + ', '.join(sp) + '. The Companion only shows their full text to subscribers, so it is not repeated here.')
    return '\n\n'.join(out)


def main():
    wiki = json.load(open(os.path.join(base, 'pannithor_wiki.json'), encoding='utf-8'))
    imgs = json.load(open(os.path.join(base, 'pannithor_images.json'), encoding='utf-8'))
    units = json.load(open(os.path.join(base, 'ar_units.json'), encoding='utf-8'))
    arimg = json.load(open(os.path.join(base, 'ar_images.json'), encoding='utf-8'))
    arts = wiki['articles']
    by = {a['slug']: a for a in arts}
    order = [a['slug'] for a in arts]
    for fid, ships in SHIPS.items():
        titles = {}
        for name, spec in ships.items():
            titles[name] = by[EXISTING[(fid, name)]]['title'] if spec is None else spec[0]
        fa = by[fid]
        fa['text'] = re.sub(r'\n\n## Fleet list.*$', '', fa['text'], flags=re.S) + '\n\n' + fleet_section(fid, units[fid], titles)
        if comp(fid) not in fa['src']:
            fa['src'].append(comp(fid))
        for u in units[fid]:
            if u['name'] not in ships:
                continue
            spec = ships[u['name']]
            if spec is None:
                a = by[EXISTING[(fid, u['name'])]]
                a['text'] = re.sub(r'\n\n## Ship card.*$', '', a['text'], flags=re.S)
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
            if comp(fid) not in a['src']:
                a['src'].append(comp(fid))
            pe = arimg.get(fid, {}).get(u['name'])
            if pe:
                p = pe[0]
                cap = '%s (%s)' % (a['title'], FAC_NAME[fid])
                entry = [p, cap, 'Mantic Games website (manticgames.com), picture ' + pe[1]]
                cur = [e for e in imgs.get(a['slug'], []) if e[0] != p]
                imgs[a['slug']] = cur + [entry] if cur else [entry]
    json.dump(wiki, open(os.path.join(base, 'pannithor_wiki.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(imgs, open(os.path.join(base, 'pannithor_images.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(arts), 'articles')


if __name__ == '__main__':
    main()
