import json, os, re

BASE = os.path.dirname(os.path.abspath(__file__))
BOOK = 'Kings of War 4th edition mini rulebook (Mantic Games)'
HEAD = '## 4th edition mini rulebook lore'
LINK = 'https://www.manticgames.com/kings-of-war/books/'

ADD = {
    'pannithor': (['p. 42', 'pp. 46-47'], '''The 4th edition opens on a world that has forgotten what balance was. Nobody alive remembers much besides war, and the few near-immortals who do recall better days say nothing about them. The earth itself is sick, tainted by the sorcery of a great conflict long ago, and the wise expect worse to come.

The old treaties between Men, Elves and Dwarfs are dead. Their kingdoms fight one another over ruins and new land, the great empires of the past lie under the sea or the sand, and krakens and shambling dead live in the old palaces. Meanwhile dark legions, driven on by the Wicked Ones, march on human kingdoms, elven kindreds and dwarf holds alike, and the followers of the Shining Ones cling to a way of life that is almost gone.

The world map of this edition splits the known world into six parts, see the page "The Six Divisions of Pannithor". How its peoples line up is told on "Good, Neutral and Evil".'''),
    'halpis-rift': (['p. 45'], '''The mini rulebook calls the rift an unstable font of raw magic beneath the Halpi Mountains. Every great power fought to control or contain it, until an alliance of the forces of light capped and bound it. They still stand guard over it today, while archmages and scholars argue whether its power could be put to good use or can only bring ruin.'''),
    'xirkaali-invasion': (['p. 45'], '''By its own account the Empire does not march for conquest but for stability: to secure arcane sites, put down dangerous magic and bring order. Its code of honour demands that peace, on terms of submission, is offered three times. Only a nation that refuses all three offers is brought to heel by the Claws.'''),
}
NEW = [
    ('Good, Neutral and Evil', 'topic', ['pp. 43-45'], ['Forces of Good', 'Forces of Evil', 'Neutral Forces'], '''Kings of War sorts the peoples of Pannithor into three broad camps. They are leanings rather than alliances, and armies of the same camp often fight each other.

## The forces of good

The Noble Peoples agree on one thing only: that the Time of Light was good. Since then, through the God War, the Time of Ice, the Winter War and the Age of Conflict, evil has spread steadily, and the forces of good are all that stands in its way. They want it driven out and the world restored. Even so, some hearts among them are tempted by the dark; what counts is that each people as a whole pulls towards the light.

## The neutral forces

Being neutral is not the same as refusing to choose. For these peoples good and evil are hardly ideas at all, and some of their languages have no words for them. Something else drives each of them:

- **Forces of Nature:** the balance and harmony of the natural world.
- **Ogres:** coin, and the reputation that earns more of it.
- **Halflings:** the safety of their homelands, whatever it takes.

A neutral army can turn up on either side of a battle and may change sides when its own principles call for it.

## The forces of evil

Good hearts may waver towards the dark, but the reverse almost never happens. The little goodness that exists among the evil peoples is hunted down and stamped out. They are cruel and malicious nearly to the last, bring chaos and suffering wherever they go, and see that as their glory and the source of their power. They have come so far that many in Pannithor think they can no longer be stopped.'''),
    ('The Six Divisions of Pannithor', 'topic', ['pp. 46-47'], ['Six Divisions', 'Orindral', 'Kolvarya', 'Vest-Ilyos', 'Sathgared', 'Nordgared'], '''The world map of the 4th edition, titled The Complete Geography of Pannithor, says that great mariners have agreed to divide the known world into six parts.

- **Nordgared:** the vast frozen lands of the north, with the Winterlands and the Frostpeaks.
- **Mantica and Barica:** the central belt around the Infant Sea. Upper Mantica holds Primovantor, Basilea and the City of the Golden Horn, Tragar, Halpi and Abercarr, with the Abyss cutting through its north. Lower Mantica holds Elvenholme and the deserts of Ophidia.
- **Orindral:** the eastern landmass from Khyrathor to the sea, home of the Xirkaali.
- **Kolvarya:** the great subcontinent from Viesha to the south.
- **Vest-Ilyos:** the many scattered islands far to the west.
- **Sathgared:** the polar land at the southern end of the world.

## Seas

The Endless Sea lies to the west of Mantica and the Infant Sea in its middle. The Frozen, Icebite and Crystal Seas wash the ice of Nordgared, and the Wild North Sea lies east of it. In the east are the Sea of Sorrow, the Sandstone Sea, the Shallow Sea, the Scarlet Sea and the Umbra Deeps, and in the south the Westwind Sea and the Coral Reach.'''),
]
PICS = {
    'the-six-divisions-of-pannithor': [('world-map', 'The Complete Geography of Pannithor, the 4th edition world map', 'pp. 46-47')],
    'pannithor': [('world-map', 'The 4th edition world map of Pannithor', 'pp. 46-47'), ('pannithor-valley', 'A quiet valley of Pannithor', 'p. 42')],
    'good-neutral-and-evil': [('good-harbour', 'A harbour city of the Noble Peoples', 'p. 43'), ('nature-host', 'Neutral peoples gather under the Forces of Nature', 'p. 44'), ('abyss-lava', 'A burning land of the forces of evil', 'p. 45')],
    'forces-of-nature': [('nature-host', 'A host of the Forces of Nature', 'p. 44')],
}


def slugify(t):
    return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')


def place(text, body):
    text = re.sub(r'\n\n' + re.escape(HEAD) + r'\n\n.*?(?=\n\n## |\Z)', '', text, flags=re.S)
    return text.rstrip() + '\n\n' + HEAD + '\n\n' + body


def read(n):
    return json.load(open(os.path.join(BASE, n), encoding='utf-8'))


def write(n, d):
    json.dump(d, open(os.path.join(BASE, n), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


def main():
    d = read('pannithor_wiki.json')
    fresh = {slugify(n[0]) for n in NEW}
    d['articles'] = [a for a in d['articles'] if a['slug'] not in fresh]
    by = {a['slug']: a for a in d['articles']}
    used = {x for a in d['articles'] for x in a.get('aliases') or []}
    src = set()
    line = lambda p: f'{BOOK}, {p}'
    for s, (pp, body) in ADD.items():
        by[s]['text'] = place(by[s]['text'], body)
        by[s]['src'] = [x for x in by[s]['src'] if not x.startswith(BOOK)] + [line(p) for p in pp]
        src |= {line(p) for p in pp}
    for title, kind, pp, al, body in NEW:
        print('aliases already used:', [x for x in al if x in used])
        d['articles'].append({'title': title, 'slug': slugify(title), 'kind': kind, 'ew': None, 'dz': None, 'text': body, 'src': [line(p) for p in pp], 'tag': '', 'aliases': [title] + [x for x in al if x not in used]})
        src |= {line(p) for p in pp}
    write('pannithor_wiki.json', d)
    im = {k: [e for e in v if not (len(e) > 2 and (e[2] or '').startswith(BOOK))] for k, v in read('pannithor_images.json').items()}
    for s, L in PICS.items():
        im.setdefault(s, []).extend([f'images/pannithor/kow4-{n}.webp', c, line(p)] for n, c, p in L)
        src |= {line(p) for _, _, p in L}
    write('pannithor_images.json', {k: v for k, v in im.items() if v})
    r = {k: v for k, v in read('ref_links.json').items() if not k.startswith(BOOK)}
    r.update({s: LINK for s in src})
    write('ref_links.json', dict(sorted(r.items())))


if __name__ == '__main__':
    main()
