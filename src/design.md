
## Deadzone scenario maps

- Each scenario section in src/deadzone_rules.json carries an "img" key naming a file in src/maps/ (s01.jpg to s20.jpg, volcano.jpg, crossroads.jpg, sliding.jpg, multiplayer.jpg, multimat.jpg).
- src/build.py embeds each map as a base64 JPEG data URI and prepends it to the section body as a figure.dzmap, so index.html stays a single file.
- Maps are cropped from the rulebook photos. The s01 to s20 maps were straightened using an automatic tilt estimate and checked by eye; crop boxes are not recorded in the repo.

## Deadzone optional missions

- Chapter "Missions" (called "Optional Missions (classic)" before v1.192) comes from the second edition book, pages 40-43 (d8 mission roll, 12 VP target). It is stored in src/deadzone_rules.json and moved to the version 2 chapters by src/dz2_rules.py.
- Content: About, Selecting a mission, Search and Destroy, Classic Scour, Classic Breakthrough, Alternative missions, Larger Games, New Recon Effects, Secret Missions plus one table per mission (level 2), Keeping missions secret. Rules text follows the printed wording; flavour is lightly trimmed.
- Sections carry "o": 1. secHead() shows an OPTIONAL badge (.o-badge) for them. Two source errors were resolved by Ian's request ("use logic") and marked in a p.srcnote "Corrected" box:
  - Larger Games: the printed table lists mission names instead of VP targets; replaced with 12 VP per 100 points (150=18, 200=24, 250=30, 300=36). Reason: keeps the stated 12 VP at 100 points ratio. A guess, not from the book.
  - Secret Missions: Breakthrough: Assassinate printed 4-6, shown as 5-6. Reason: every other d8 table uses 1-2, 3-4, 5-6, 7-8.
- Maps c01-search-destroy.jpg, c02-scour.jpg, c03-breakthrough.jpg in src/maps/ were cropped from 200 dpi page renders, trimmed to the red and blue deployment bars.
- The Deadzone scenario panel has a second link, "Optional classic missions", that opens this chapter by title (data-openrules is matched against the lower-cased chapter title).

## Deadzone pre-constructed teams

- src/dz_teams.json holds the nine printed 200-point Deadzone lists and five starter teams. build.py injects it as DZ_TEAMS.
- GAMES.dz has teams: true. render() then calls renderTeams(), which shows the team selector and a read-only team sheet, with the Epic Warpath builder chrome hidden through the nogame class.
- Team points and VP are computed from the unit data and match the printed totals.
- Custom Deadzone list building needs the full Deadzone unit catalogue, which is not in the app yet.

## Deadzone faction and list framework

- src/dz_teams.json holds factions (id, name) and the pre-constructed teams. A team can carry a "faction" id; teams without one (the two mercenary teams, Eiras and Blaine) appear only under Pre-constructed teams.
- Navigation is dzNav {screen: home | faction | team | list}. Faction buttons open a faction page with New list, its saved lists and its teams.
- Lists are stored in localStorage under ewp_dz_lists_v1 as {id, name, faction, source, units, updated}. source is the team index a list was copied from, or null.
- A new list starts empty. Unit data for Deadzone is not in the app, so units come only from copying a pre-constructed team. Adding units needs the Deadzone catalogue.
- Points are summed from unit pts against a 200-point limit, and the list turns red when over.

## Deadzone unit catalogue (Asterians)

- src/dz_teams.json has a "catalogue" object keyed by faction id. Asterians has 42 entries from the printed Asterians list (918 points, 89 VP).
- Each entry is one unit with one weapon option, so a model with several weapon options has one entry per option (for example MARIONETTE (Sniper Rifle) and MARIONETTE (Phlogistor)). Entries that share one printed datasheet use its shared stat line.
- A list page shows "Add units" for its faction. Adding copies the entry into the list, so a list unit can later differ from the catalogue without affecting it.
- The printed builder uses a 150-point list limit. Lists use the 200-point limit of the pre-constructed teams.

## Deadzone unit pictures (local files)

- `images/units/` holds single-model photos Ian supplied in Deadzone-Unit-Images.zip (Dec 2026, 112 photos, mostly Firefight unit shots). Each was trimmed of white border, flattened onto white and saved as WebP (quality 88); file names are the zip name slugged (lower case, hyphens).
- `src/dz_images.json` values may be `https://` URLs or repo-relative paths starting `images/`. build.py attaches both. Relative paths only work when `index.html` sits at the repo root next to `images/` (GitHub Pages).
- Matching is by catalogue base name (text before " ("), so one photo covers every loadout of that unit. A supplied single-model photo replaces any store or pack photo for the same unit (47 replaced, 45 added in v1.1).
- Warmonger Blaine uses `blaine.webp` in all 12 factions. Loose matches: Boomer = "Boomer, Grenadier", Commando Skyscraper = "Sky Scraper", Heavy Inferno Drill = "Inferno Drill", Malignus = "Malignus Chem Thrower" (all Malignus loadouts), Stage 3a 'ghoul' = "Stage 3A", Stage 1a 'plaguelord' = "Stage 1A", Enforcer Strider = Enforcers "Strider", Aberration covers both The Plague Aberration and Mazon Labs Aberration Specimen.
- Not used yet (no matching Deadzone unit, or the match was unclear): Aqissiaq, Blaine on Jetbike, Brokkr Bike/Engineer/Specialist, Chief Radgrad, Chovar Psychic, Commando Specialist, Cypher Specialist, Drone, Enforcer, Enforcer Engineer/Medic/Specialist, Enforcer with Burst Laser, the "(Strike Team)" variants, Pathfinder Specialist, Rebel Commander, Rebel Specialist, Sphyr Loader, Stage 2A, Stage 3A Loader, Stage 3A Specialist, Steel Warrior variants, The Survivor, Wrath. They stay in `images/units/` for Firefight unit data later.
- Pictures never appear in the Deadzone printout.

## Deadzone faction colors and resume

- DZ_FAC_COLORS in src/app.html maps each Deadzone faction id to a color. Factions shared with Epic Warpath reuse FAC_COLORS (the-plague uses the Plague color). Matsudan (#ee7f9f), Mazon Labs (#4fd1b0), Nightstalkers (#9aa5ff) and Rebs (#c9b48a) are guesses, picked light enough for the dark #111 text on primary buttons.
- renderTeams sets --fac from the open list's faction, else dzNav.fac (faction and team pages), else the default amber on Home. renderSoon resets --fac to amber.
- Faction, list and team cards carry the class dz-fac and --c set to their faction color (colored name and left border). The New list dialog's faction buttons use the same --c.
- dzGo stores the id of any list it opens under localStorage ewp_dz_current_v1. dzResumeNav returns that list's nav, or Home when no stored list exists (none yet, or it was deleted). It runs at start-up and when the game selector switches to Deadzone, so Deadzone opens to the last opened list the way Epic Warpath does.
- Printouts are unchanged and use no faction color.

## Deadzone list page layout (v1.3, phase 1 of matching Epic Warpath)

- The open list uses the same .panel and .ph heading markup as Epic Warpath: "Units" (with points in the heading) in #colList, "Add Units" (.panel.picker, sticky heading) in #colAdd and "Summary" in #colInfo. Panel content sits in .dz-body. Home, faction and team pages still use .dz-wrap.
- The main grid is shared, so the open list shows 2 columns below 1360px (Summary drops under Units) and 3 columns from 1360px, the same as Epic Warpath. Phones show one column chosen by the bottom tabs.
- The list page has no Back button. Faction and team pages keep theirs. Other lists are reached through My Lists.
- Bottom tabs for both games read Units (with points), Add Units, Summary, Dice, Rules. The empty list shows an "Add units" button on phones (data-goadd) that opens the Add Units tab, like Epic Warpath's empty company.
- Deadzone Summary keeps its own content (type counts, composition issues, keywords); Epic Warpath's stat tiles, stratagems and Command Dice have no Deadzone equivalent.

## Deadzone Add Units cards (v1.4, phase 2)

- dzCatalogueHtml groups catalogue entries by base name (one row per unit, all loadouts inside) and lists them under type headings in the order Leaders, Troops, Specialists, Support, Living Legends, then Other, using the Epic Warpath .grp swatch colors (DZ_TYPE_VAR, DZ_TYPE_LABEL).
- Each unit is a details.dz-addunit whose summary reuses the Warpath .prow markup: .thumb picture (hatched box when there is none), name, type, points and VP or range, loadout count, a .why line when it cannot be added, the points (lowest with + when loadouts differ) and a + button.
- The + button adds the selected loadout (the first one until the card is opened and changed) with no equipment. Its click calls preventDefault so it does not open the card. Disabled buttons show the reason in the row.
- Opening the card shows the loadout select, the full profile and the Add to list button, as before. dzRefreshAdd updates both buttons, the row's greyed state and its .why text when the loadout or equipment changes.
- dzOpenAdd keeps which cards are open (by base name, captured with a toggle listener on main) so they stay open after adding a unit.
- The sticky Add Units heading now has a panel background so rows don't show through it (Epic Warpath too).

## Deadzone list polish (v1.5, phase 3)

- renderTeams sets the class dz-nolist on #app when no list is open (Home, faction and team pages). It hides the empty #bar and the Add Units and Summary tabs, since there is nothing to add to. renderGame removes it so Epic Warpath is not affected.
- dzLoadSel remembers the loadout picked in each Add Units card (by base name). The card keeps that loadout, its + button adds it and the row shows its points after the list re-renders.
- A thumbnail that fails to load is swapped for the hatched empty box instead of leaving a gap.
- The printout drops empty weapon keywords (some catalogue entries have ", ," in their keyword text). Print check v1.5: a 5-unit Enforcers list prints on one Letter page with no pictures.

## Deadzone black picture backgrounds (v1.6)

- The 111 white-background photos in `images/units/` were turned to black backgrounds with `src/blackbg.py` (stage-1a was already dark and was left alone). Originals are kept unchanged in `images/units-original/`; to revert, copy them back over `images/units/`.
- Method: take the median border colour as the background, flood fill from the image edges over light, low-colour, low-edge pixels close to that colour, also clear large enclosed background patches (gaps between legs and arms), set them to black, then subtract the white tint from a 2-pixel ring around the model so no white halo is left.
- Default settings: tol 34, gmax 22, lmin 170, cmax 32. stage-3a-loader has a pale blue gradient backdrop and used tol 45, gmax 26, lmin 150, cmax 50.
- Run: `python3 src/blackbg.py <out dir> <files>` (needs numpy, scipy, Pillow).
- Store-linked pictures in `src/dz_images.json` (about 70 URLs on manticgames.com, myminifactory, deathwatchstudios, geekdo) still have white backgrounds: the build environment cannot download from those hosts. Doing them needs those hosts allowed, then download into `images/units/`, run the script, and point the JSON at the local files.
- Trial before/after (8 pictures, method A edited files vs B display-only SVG filter) chosen by Ian on 11 Dec 2026: A, uploaded pictures only.

## Wiki entity list (phase 4, not built yet)

- src/wiki_entities.json is the draft list of entity pages (people, places, species, events, organisations, technology, named weapon families, vehicles) with name, type, aliases, note, status and mentioned_in. It is not read by build.py yet.
- plans/wiki-entity-review.csv is the same list for Ian to mark Y/N; plans/wiki-entity-review.md explains it; plans/wiki-and-missions-plan.md is the phased plan.
- Rule from Ian: if two names sound like the same person or thing, they are one entry with aliases.

## Deadzone dice roller (v1.13)

- renderDice hands off to renderDzDice when game is "dz". Menu: D8 Test and Command, plus the shared 3D and Sound toggles. Epic Warpath's roller is unchanged.
- The roll log key depends on the game (logKey: ewp_dice_log_v1 or ewp_dz_dice_log_v1). loadLog reloads it when openDice sees the game changed, and resets dview to the menu.
- D8 Test reuses dice.n, dice.need and rollD8 with dice.explode forced on (Exploding 8s is a core Deadzone rule). "Re-roll one missed die" (kind re1, rerollOneMiss) re-rolls the lowest miss not already re-rolled (dice.last.rr1 keeps the indexes), adds a new exploding chain if it rolls an 8, and throws only that die and its bonus dice in 3D. Dice style "Match my list" uses the open Deadzone list's faction (the-plague maps to plague).
- Command: count is 3 + the highest Tactician(n) among the open list's units (the rule says only the highest counts). The stepper sets dzd.cmdN; "Use my list" clears it. Settings in ewp_dz_dice_v1 (cmdN, half, fac).
- After a roll, phase "reroll" lets you tap dice to select (dzd.sel) and re-roll them once (kind dzre), or Keep all. "Fewer than half my Strike Team left" skips straight to phase "spend". In phase spend a tap toggles a die spent (greyed, struck through). Each rolled result also gets a fold-out with its rule text, read at run time from the Deadzone rules chapter "Command Dice" (section title = face.rule).
- Faces come from Ian's symbol key (11 Dec 2026): +1 Model, Dice Symbol, Move, Shoot, Fight, Mantic Splat!. Assumed mapping to the rulebook: Move = Advance, Fight = Assault, Mantic Splat! = Special Order. The faces list shows "rulebook: ..." beside the three that differ. One face per result per die.
- src/dz_dice.json holds faces (id, label, rule, img), generic colours (white body, black ink, as in the key) and factions (empty). build.py turns every img path (relative to images/dice/) into a PNG data URI and injects it as __DZDICE__.
- Symbols are 128 px alpha masks (black with alpha) in images/dice/generic/, cropped from the key. The panel shows them with CSS mask-image over var(--ink) on a var(--body) tile (.dzf), so any ink/body colour works without new art.
- 3D: Command Dice reuse the cube (kind "cmd", color "DZ"). refreshDzMats tints each mask with the ink colour on a canvas and draws it on the body colour; cached by dice set id. play3D waits for the mask images to load first.
- Per-faction dice: add an entry to factions in dz_dice.json, e.g. "enforcers": {"body": "#...", "ink": "#...", "img": {"model": "enforcers/model.png", ...}}. Missing faces fall back to generic. dzDiceFac picks the open list's faction, then dzd.fac, then dzNav.fac. No faction sets exist yet: Ian has not supplied faction face pictures, and none were found online.
- Tested v1.13 at 1400 px and 390 px: menu, Command roll in 3D, re-roll selected, spend, D8 test with re-roll one miss, rules link, and Epic Warpath roller still showing its own menu and log.

## Firefight (v1.21)
- Source: Ian's Firefight-Free-Rules PDF, 6 pages: p.1 intro lore, then rulebook pp.48-52 (Missions setup and the two Battle Missions Meeting Engagement and Occupation). Narrative Missions and other Battle Missions were not in the pages, so they are not in the app.
- Wiki: Firefight game article gains "The galaxy at war (Firefight rules)". GCPS, Forge Fathers, Asterians, Marauders, Veer-myn, Enforcers, The Plague and Council of Seven gain "From the Firefight rules", src "Firefight Rules, introduction (p. 1)".
- Rules: src/firefight_rules.json (same shape as deadzone_rules.json, `g` empty). Maps cropped from PDF p.6 at 150 dpi into src/maps/ff-meeting-engagement.jpg and ff-occupation.jpg.
- Builder: GAMES.ff has `ff: true`; render() calls renderFF(). All Firefight code is the ff* block before newList() in app.html. It reuses the Deadzone classes (dz-wrap, dz-grid, dz-card, panel, grp) and the Epic Warpath faction colors (FAC_COLORS). Screens: home (factions + my lists), faction page, list page (Units / Add Units / Summary tabs, points bar). Click handling goes through ffClick (data-ff* attributes), called first by the main click listener when game is ff.
- Storage: lists in ewp_ff_lists_v1, last open list in ewp_ff_current_v1 (resumes on load and on game switch). List shape {id, name, faction, limit, units: [{name, type, pts, us}], updated}.
- Factions are the seven named on p.1 (Asterians, Enforcers, Forge Fathers, GCPS, Marauders, Plague, Veer-myn). Unit types Command, Troop, Specialist, Support come from the Missions text. Points choices 750-2000, default 1000 (guess from the p.48 game sizes).
- Missing: unit profiles and Strike Force building rules (Force Lists book). Add Units shows empty type groups until that data exists. No composition checks yet; status only checks the points limit. Print is text only (no pictures). Dice button still opens the Epic Warpath roller.
- Tested 1280 px and 390 px: home, faction, new list, points change, resume after reload, game switching, Missions button, print popup.

## Firefight units (v1.22)
- Source: Ian's saved Mantic Companion Firefight builder page (.mht, Asterians list). src/ff_parse.py <page.html> <out.json> reads the left-hand unit listing (33 units). The .mht must first be unpacked to its text/html part (python email module). Only Asterians are in the page; other factions need their own saved page, parsed the same way and added under their faction id in src/ff_units.json.
- Unit shape: id (Companion unit id), name, type, pts (base), stats SP SH AS AR HP NE HE BASE US, kw, orders, cmd (Commander Orders), note (Special text), max (from "[1]" in the name), comps. Component: n, opt (* in name), x (base count), drone, w weapons [{n, r, d, ap, k}], extra (points per added model) with extraKind optional (starts at 0) or more (adds to x), up (per-model weapon swaps {n, p, w}), gup (global swap: p[k-1] is the cost for k models).
- Tactician cube colors come from the Companion icon colors: gray = Black, orange = Orange, green = Green.
- Component flags `uo` and `eq` (added with the Firefight Play AI): `uo` = the option menu on the Companion page starts at "Not Selected", so the component is only there when an option is bought (114 components in 59 units). Before this the builder counted those models for free. `eq` = equipment such as smoke launchers, clamps, pilots and rockets, never a model. Always count with `ffCount(c, ch)`. `ff_parse.py` writes `uo`; `eq` is set by component name.
- Lists store units as {cid, fac, sel: {componentIndex: {n, u, g}}}; cost and models are worked out from ff_units.json at render time. Add Units adds the default loadout; options are changed on the Units tab selects (data-ffopt idx:comp:kind). Changes that go over the points limit are undone with a toast.
- Factions now follow the Companion list: Asterians, Enforcers, Forge Fathers, GCPS, Marauders, Mazon Labs, Nameless, Nightstalkers, Plague, Veer-myn ("Asterians (Old)" skipped). Colors reuse FAC_COLORS, then DZ_FAC_COLORS.
- Not done: keyword and order descriptions (the Companion locks them behind a subscription, so none were in the page), Strike Force slot rules (the page only shows "Current Slots Available" without the formula), unit pictures, custom unit names.
- Tested 1280 px and 390 px: add units, limit-1 unit blocks a second copy, option selects change points and model counts, print (no pictures), share text.

## Firefight units, more factions (v1.23 to v1.29)
- Enforcers (26 units), Forge Fathers (28), GCPS (27), Marauders (29, v1.24), Mazon Labs (29, v1.25), Nameless (20, v1.26), Nightstalkers (23, v1.27), Plague (27, v1.28), Veer-myn (30, v1.29) parsed with src/ff_parse.py from Ian's saved Companion pages, unchanged parser. After parsing, a trailing "[n]" in the name is removed and stored as max (same as Xyressa Dawnstrike). "(BETA)" is kept in names because the Companion marks those units as beta.
- Adding a faction: unpack the .mht text/html part, run ff_parse.py, strip "[n]" into max, store the list under the FF_FACTIONS id in src/ff_units.json. No app code change needed.
- All ten Companion factions now have units (v1.29).
- Tested 1280 px and 390 px: every unit of the three factions added, every option select set to its last choice, no script errors.

## Firefight sourcebook (v1.30+)
- Source: Ian's 03_warpath_firefight_edited.pdf (70 pages, older Warpath Firefight edition, printed pp. 4-150). Ian: use lore, black boxes, army summary pages, missions and model pictures; never its general rules or unit stats.
- v1.30 wiki: "From the Firefight sourcebook" sections (condensed rewrites) on Firefight, Asterians, Enforcers, GCPS, Marauders, The Plague, Veer-myn, Forge Fathers. Black boxes were found by rendering pages and keeping text blocks on dark backgrounds. The book has no Forge Fathers summary page, so their section uses the p. 8 story text and the p. 33 mission quote. Faction orders and secondary objectives on the summary pages are rules of the old edition and were left out.
- v1.31 rules: chapter "Classic Missions (older edition)" in src/firefight_rules.json: the old Victory Points system (pp. 29-31, needed to play the missions), the D66 Secondary Objectives table, faction objectives 61-66 (only Asterians, Enforcers, Plague, Veer-Myn have them in the book) and the six missions (pp. 32-37) with maps src/maps/ff-classic-*.jpg, cropped at 150 dpi by finding the red deployment-zone pixels. Mission quotes are shortened. The Missions button still opens the current Battle Missions chapter.
- v1.32 pictures: src/ff_images.json maps {faction: {unit name: image path}}; build.py copies it to each unit as img. Add Units shows it as the row thumb, and the unit card (Add Units and Units tabs) shows it at the top (.uimg). ffPrint never shows pictures. 87 units have a picture, 32 of them new files in images/ff/ (PDF cutouts: the sourcebook's model photos carry alpha masks, extracted with PyMuPDF, put on black, trimmed, 8 px pad, WebP q88). The rest reuse Ian's single-model photos in images/units/ (preferred when both exist).
- Guessed matches (old book names vs Companion names): Narsa = Narsa support drone, Weapon Platforms = Plasma Vortex drone, Chroma Force Platform = the p. 25 flyer, Forge Lord = "Huscarl in Aesir Armour" (Forge Lord page), Marine Major = Corporation Colonel, Stage 3A Lieutenant = 3rd Gen Alpha, Pathfinder Lieutenant = Pathfinder Sergeant photo, Enforcer Operatives = plain Enforcer photo, Enforcer Heavy Support = HMX-32 Enforcer, Maligni = Veer-Myn Maligni. No picture for units the book and the zip do not show (Nightstalkers and Nameless have none).

## Armada (v1.36, phase 1 of 3)

- GAMES.ar: {fleet: true, kind: "Fleet Builder", wiki: ["pannithor.html", "Pannithor"]}. The header wiki button (#wikiLink) follows g.wiki, else "Warpath Wiki". renderSoon() shows a fleet builder placeholder with buttons for the Map Pack chapter and the Pannithor wiki. Switching to a game that is not ready closes any open faction picker overlay.
- Source PDFs from Ian: "Armada_v1.2.pdf" is not Mantic's rulebook. It is an 8 page fan rules summary and play reference (Esoteric Order of Gamers, Sep 2021), marked personal use only and not to be re-posted. So src/armada_rules.json is a full rewrite in new words: every rule kept, numbers and tables exact, no copied sentences. It has no ship stats, fleet lists, scenario details or lore. Mantic's free downloads (How to Play, FAQ v1.1, TO guide, Map Pack) have no ship data either.
- Guesses marked in the reader with p.hint: full wind 2D6 table prints 11 twice (read as 11 anti-clockwise, 12 swell); wind attitude limits read from a diagram; Map Pack scenario numbers 1-10 assumed to follow the D10 scenario table order.
- Map Pack: src/armada_maps.json holds 18 maps as feature lists [kind, x, y, ...] in inches on a 48 x 48 sea (i island [size], s sandbank [angle], r rock, h harbour), plus scenario suitability (2 ideal, 1 suitable), mirrored flag and a note for the dimension labels. Features were found by colour from 150 dpi renders, then missing rocks added by eye (maps 15-18). src/armada_build.py turns them into inline SVG (svg.armap) and appends the Map Pack chapter at build time; build.py injects it as __ARRULES__. The map pictures themselves are not copied.
- Phase 3 (fleet builder) done in v1.38 from Ian's saved Mantic Companion Armada pages: see "Armada fleet builder (v1.38)".

## Pannithor wiki (v1.36)

- wiki.tpl.html now takes __WIKI_NAME__, __WIKI_DESC__ and __WIKI_CFG__ ({id, name, desc, games, home}). build.py build_wiki() writes wiki.html (Warpath Wiki, same data as before) and pannithor.html from src/pannithor_wiki.json ({cfg, articles}) and src/pannithor_images.json. Pannithor gets empty Epic Warpath and Deadzone data, so faction/unit/weapon code finds nothing. The two wikis share no articles, search index or links.
- cfg.games lists the Games group and game routes; cfg.home switches homeHtml() to customHome() (games, faction cards with optional `tag`, encyclopedia lists). Every page still needs `src`.

## Pannithor lore and pictures (v1.37, phase 2)

- The Armada PDF has no lore, so the 46 new pages are summaries in new words of Mantic's own Armada pages and blog posts (fetched with the WordPress API: wp-json/wp/v2/posts?search=armada, then posts/<id>). Each page's `src` names the post title as "Mantic Games website, \"<title>\"".
- Pages: 15 fleets as kind faction (card subtitle from `tag`), Pannithor, Seas Aflame and Seas of Dread as topic, 10 places, 9 people and gods, 2 events (God War, Halpi's Rift), 7 ship classes as kind vehicle shown as "Ships" (cfg.kinds overrides KINDS labels per wiki).
- Choices: Forces of the Abyss has no aliases (the word Abyss would mislink the Abyssal Dwarfs text). Ghost and Pirate fleets are faction pages though they use any models. Ratkin and Forces of the Abyss pages are short because Mantic's posts are mostly showcases. Short stories (Deep Water, the Pious novel extract) were not used.
- Pictures: 21 files in images/pannithor/ from images in those posts, listed in src/pannithor_images.json in the same [path, caption, source] form as wiki_images.json. Transparent PNGs go on black; white studio renders (Basilean Dictator, Dwarf Dreadnought, Orc Smasher, Busse) went through src/blackbg.py. Ship stat cards were rejected as pictures. Ship pages reuse the faction picture where it shows that ship (Dreadnought, Valandor, Assassin, Busse).

## Armada fleet builder (v1.38)

- Source: Ian's saved Mantic Companion "Free Armada Army List Builder" pages (.html, one per fleet). src/ar_parse.py <page.html> src/ar_units.json <faction id> reads the left-hand ship listing (19 entries per fleet, including the 6 shared fortifications and 4 shared generic ships). Fleets so far: abyssal-dwarfs, basileans, dwarfs, elves, empire-of-dust (v1.100), forces-of-the-abyss (v1.101), ghost-fleets (v1.102), kingdoms-of-men (v1.104), northern-alliance (v1.105), orcs (v1.106), pirate-fleets (v1.107), ratkin (v1.108), salamanders (v1.109), sea-monsters (v1.110), trident-realm (v1.111), varangur (v1.112), undead (v1.113), twilight-kin (v1.115). Adding a fleet is data only: parse its page under the AR_FACTIONS id, add pictures to src/ar_images.json, add lore to SHIPS in src/ar_wiki.py.
- Ship shape: id, name, type (Main Battle Ship, Support Ship, Flier, Fortification, Generic Ship), size (T S M L XL), pts, stats (M Nv SP CS, fliers Att, forts SP CS), special, turn (yellow/red template), arcs {front, broadside, rear | all}, max ("[1]"), sq (squadron, from "Sq" in the type), limit (upgrade slots), ups [{k, n, p, fac (★ fleet upgrade), plus (extra slots)}], cap/mag/wiz [{v, n, p, x (upgrades a captain forbids)}], crew (crew level can change).
- Arc layout read from the Companion card: top and bottom rows are the broadsides, left column rear, right column front (confirmed by the Companion list view, which labels them). Forts and squadrons list weapons in one column, shown as "Weapons".
- Points follow the Companion's own page script (onTheFlyPoints): base + upgrades + captain + magic, then inexperienced ceil(x0.8) or veteran ceil(x1.2), then the spellcaster cost on top. Upgrade count = checked upgrades + captain + magical upgrade; limit = ship limit + plus (Increased Storage gives +2, as in the script). A captain's x list removes those upgrades (Dravak Dalken removes Ironcaster).
- Fleet checks (arIssues, from the Building a Fleet rules chapter): points limit, at least one Main Battle Ship, non-main units at most 2 per Main Battle Ship (the Companion counts support, flier and fort slots together; generic ships are counted there too, a guess), at least one unit per full 50 points, [1] limits, one captain, one spellcaster, each magical upgrade once per fleet. Shown in the bar status, the Fleet panel and the Summary.
- UI: GAMES.ar has ar: true; renderAR mirrors renderFF (home, faction page, list page with Fleet / Add Ships / Summary tabs, points bar). All code is the ar* block before newList() in app.html. Storage ewp_ar_lists_v1 and ewp_ar_current_v1. List unit shape {cid, fac, ups: [keys], cap, mag, wiz, crew 0-2, cn custom name}. Option changes that break the upgrade limit or points limit are undone with a toast. Points choices 100-1000, default 250 (rules call 200-250 normal).
- Faction colors in AR_COLORS are guesses. Factions without data show "No ships yet".
- Rule texts (special rules, upgrades, captains) are locked behind a Companion subscription, so only names and points are in the app.
- Pictures: 36 ship and flier pictures in images/armada/<faction>-<ship>.webp, from Mantic's web store product galleries (wp-json/wc/store/v1/products?search=) and media library. White studio shots went through blackbg.py, transparent ones onto black; trimmed, max 720 px, WebP q86. src/ar_images.json maps {faction: {ship: [path, original file]}}; build.py copies the path to each ship as img. Print never shows pictures. No pictures for fortifications and generic ships (the Companion itself uses a placeholder for generic ships). Guesses: Orcs' Bane uses the "runeaxe-a" photo (the RuneAxe kit builds both), Cloudrunner uses the "Cloud-Chaser" picture, Gargoyle Swarm uses the Twilight Kin gargoyle model (the Companion links that pack).


## Empire of Dust fleet (v1.100)
- Source: Ian's saved Companion page as .mht (Chrome "single file"), not .html. Pull the HTML part out with Python's email module and rewrite every img src to p_files/<file name> so ar_parse.py's `_files/` picture and turn-template matching still works. The Companion header changed since v1.38: the name is b.arm_unit_name and the type/size/points text is span.arm_unit_type (old pages used h4 and a td); ar_parse.py reads either.
- 19 entries as usual (9 ships and fliers, plus the shared forts and generic ships, which matched the Elves data exactly). Khopeshii gets Grappling Hooks free (already in PLUS_UNIT as unit 35). Captains: High-priest T'mork (+8), Arkhanten the Cursed Slayer (+5); no captain exclusions seen in the page. Fleet upgrades: Balefire, Windblast. Rule texts still subscriber-only, so the new special rule names show the _none text.
- Pictures: 9 store photos (wc/store/v1/products?search=empire of dust). Bone Dragon, Scavenger Flock and the 2022 Monolith photo were white and went through blackbg.py; the rest were transparent PNGs put on black. Guess: Monolith uses Armada-EoD-Monolith-isolated.webp and Shobik's Wrath uses the Monolith-Shobiks-Wrath photo (the one with the pyramid part).
- Wiki: the old Monolith, Shobik's Wrath and Khopeshii pages are rewritten by ar_wiki.py (rulebook text kept, store text added). New pages: Empire of Dust War Galley, Dust Chaser, Soul Hunter, Empire of Dust Slave Squadron, Bone Dragon, Scavenger Flock. War Galley and Slave Squadron carry the faction name because other fleets could use those names.
- Version went from 1.99 to 1.100 (the number after the dot keeps counting).

## Forces of the Abyss fleet (v1.101)
- Source: Ian's saved Companion page (.mht, list 28750; a second upload was the same page saved again). The .mht must be split by its MIME boundary on raw bytes: Python's email parser turns CRLF into LF inside the binary image parts and breaks them.
- The newer Companion layout has b.arm_unit_name, span.arm_unit_type and img.arm_unit_image with full URLs; ar_parse.py reads both layouts and keeps only the file name for pic.
- It is a digital-only fleet (Mantic Vault 3D print files), so the store has no ship photos. Pictures are the Companion's own top-down renders taken from the .mht, put on black, trimmed, max 720 px, WebP q86. ar_images.json entries may carry a third item naming the picture's site; ar_wiki.py uses it in the wiki source line.
- Gargoyle Swarm is the shared Abyssal Dwarf/Twilight Kin model and reuses the Abyssal Dwarf picture and wiki page (no second page).
- Lore: only one Mantic post covers the fleet ("Forces of the Abyss – Coming to Armada!", Archfiend concept). Other ship pages say what the Companion shows plus one line from the Kings of War store text for the unit the ship is named after. Abyssal Berserker and Abyssal Guard have no Mantic text, so Companion facts only.
- Captains Kai'Bu'Ta'Slek and The Avatar of Ariagful: no upgrade exclusions found in the page, so none in CAP_EXCL (a guess).

## Ghost Fleet (v1.102)
- Source: Ian's saved Companion page (.mht, list 28751, Ghost Fleet selected in the army select). Split on raw bytes as for Forces of the Abyss, then ar_parse.py ... ghost-fleets.
- 16 entries: 6 ghost ships (Wraith [1] XL, Spectre L, Phantom M, Spirit M, Wight S, Shadow T squadron with no upgrades) plus the 10 shared forts and generic ships, which match the Elves and Forces of the Abyss data exactly. No fliers.
- Captains: The Ferryman (+8), Kali - The Dark One (+4). No exclusions in the page (the Companion's script is external), so none in CAP_EXCL, a guess. Fleet upgrades: Wards of Binding (5), Fury of the Damned (4). Magic and spellcasters are the usual 18 items and 3 wizard tiers. Rule texts are subscriber-only, so new names show the _none text.
- Pictures: the Companion's own pale green top-down renders from the .mht, put on black, trimmed, max 720 px, WebP q86, third item "Mantic Companion". Mantic's Seas of Dread post says ghost fleets use models from other fleets; whether Mantic sells ghost models is not known.
- Wiki: ship pages are titled Ghost Wraith, Ghost Spectre, Ghost Phantom, Ghost Spirit, Ghost Wight, Ghost Shadow (plain words like Shadow or Spirit would mislink). Lore is only the Seas of Dread post plus Companion facts. The Ghost Fleets faction page got one sentence on the Companion profiles and captains.
- New fleet names: arCreateList skips the added "Fleet" when the faction name already ends in Fleet (Ghost Fleet, Pirate Fleet).

## Kingdoms of Men fleet (v1.104)
- Source: Ian's saved Companion page (.mht, list 28752, Kingdoms of Men selected). Split on raw bytes, then ar_parse.py ... kingdoms-of-men. 19 entries: 7 ships (The Royal Vanquisher [1] XL, Conqueror XL, War Monger L, Instigator M, Frigate M, Brig S, Gunboat Squadron T with no upgrades), 2 Beta fliers, plus the 10 shared forts and generic ships (identical to the Elves data).
- The Companion spells the flier "Gyphon (Beta)"; ar_units.json uses "Gryphon (Beta)" (typo fix, a guess). Rerunning ar_parse.py on the page brings the typo back, so fix it again after a reparse.
- Captains: Captain Kraiga (+2), Dead-eye McHardy (+8); no exclusions in the page, none in CAP_EXCL (a guess). Fleet upgrades: Motley Crew (0), War Wizard (5). Usual 18 magic items and 3 spellcaster tiers. Rule texts subscriber-only, new names show the _none text.
- Pictures: none. The fleet is digital only (Mantic Vault STLs, store sells only the card pack), the Companion shows the generic Abbess placeholder for these ships, and no Mantic store or blog image shows them. No ar_images.json entry.
- Wiki: new Kingdoms of Men faction page (aliases Kingdoms of Men fleet, Successor Kingdoms, Young Kingdoms) from "Kings of War Summer Campaign: Introduction to the Kingdoms of Men" and the fleet pack store text. Ship pages: The Royal Vanquisher, and Kingdoms of Men Conqueror / War Monger / Instigator / Frigate / Brig / Gunboat Squadron / Gryphon / Air Balloon (faction prefix stops mislinks). Ship lore is Companion facts plus a line from the Kings of War post where it fits.

## Northern Alliance fleet (v1.105)
- Source: Ian's saved Companion page (.mht, list 28753, Northern Alliance selected). Split on raw bytes as for Forces of the Abyss, then ar_parse.py ... northern-alliance.
- 20 entries: Valellion [1] XL, Busse Warship XL, Serpent L, Draakar M, Icebreaker M, Skeid M, Snekkja S, Karvi Squadron T (no upgrades), fliers Chimera and Ice Elemental, plus the 10 shared forts and generic ships (same as Elves). Captains: Skadi (+8), Aelfred (+5); no exclusions in the page, so none in CAP_EXCL (a guess). Fleet upgrades: Ice Naiad Ensnarers (5), Dwarfen Clan Beer (2). Busse arcs match Mantic's preview (3H 4C 2IW broadside, no bow gun).
- Pictures: 10 store photos (wc/store/v1/products, Starter, Booster, Busse and Fliers packs, files ar-northern-alliance-<Ship>.jpg), all white, through blackbg.py, trimmed, max 720 px, WebP q86. The Karvi photo shows one boat.
- Wiki: the old Busse page is rewritten (its old faction picture entry dropped so the same photo does not show twice). New pages: Valellion, Northern Alliance Serpent, Draakar, Northern Alliance Icebreaker, Skeid, Snekkja, Karvi Squadron, Northern Alliance Chimera, Northern Alliance Ice Elemental (prefix on words that are common or shared with Varangur/KoW).
- ar_desc.json got texts from Mantic's fleet preview and Top Ten post: Glide, Trapper, Ice Naiad Ensnarers, Skadi. Guesses: "Ice Kin Assault" is the Valellion's Ice Kin Berserkers rule (three more attacks after winning a boarding action) and "Ice Cold Fury" is the Chimera's better chance of extra damage; the preview describes the effects but not the rule names.

## Orcs fleet (v1.106)
- Source: Ian's saved Companion page (.mht, Orcs selected, army id 6). Split on raw bytes as before, then ar_parse.py ... orcs. 19 entries: Maul [1] XL, Ripper Hulk XL, Smasher L, Hammerfist M (main); Blood Runner M, Bombboat S, Rabble Squadron T squadron (support); Assault Slasher, Winggit (fliers); plus the 10 shared forts and generic ships, identical to the Elves data.
- Grappling Hooks are free on every orc ship (PLUS_UNIT already covers data-army 6). Captains Gorfang BlueJaw (+8), Yinn Greythunder (+4), no exclusions in the page, so none in CAP_EXCL (a guess). Fleet upgrades Morax and Morguns (4 each). Usual 18 magic items and 3 spellcaster tiers. New special rule names show the _none text.
- Pictures: 9 Mantic store/media photos. Ripper Hulk, Smasher, Maul and Rabble Squadron were transparent PNGs put on black; Hammerfist, Blood Runner, Bombboat, Assault Slasher and Winggit went through blackbg.py. Guess: Maul uses Armada-Orc-Ripper-Hulk-Maul-isolated (the photo with the grappling arm); Mantic sells no separate Maul. Card cutouts made by ar_cutout at build.
- Wiki: Smasher and Ripper Hulk pages rewritten by ar_wiki.py with the rulebook p. 3 text kept and Fleet Focus/store text added. New pages Orc Maul, Orc Hammerfist, Blood Runner, Bombboat, Orc Rabble Squadron, Assault Slasher, Winggit. Sources: "Armada Fleet Focus: Orcs", "Armada: Top tips for creating an orc fleet", store pages. The tips post's Maul numbers (7C, CS 12) are older than the Companion's (6C, CS 10), so the page gives no numbers.

## Pirate Fleet (v1.107)
- Source: Ian's saved Companion page (.mht, Pirate Fleet selected). Split on raw bytes as for Forces of the Abyss, then ar_parse.py ... pirate-fleets. 88 entries: 82 ships and fliers borrowed from every other fleet (built or not) plus 4 pirate-only units (Vicious Cutthroat Squadron, Spotter Squadron, Great Wandering Albatross, Flock of Giant Parrots) and the 6 shared forts. No generic ships in the pirate list.
- Pirate versions are separate profiles: same stats, arcs and points as the home fleet, but the home fleet-wide rules (Elven Eyes, Headstrong, Iron Resolve, Solid Command and so on) are dropped and Disharmony is added. Brig and Frigate have no special rules on the page, not even Disharmony.
- Every pirate ship has the same 20 upgrades: the 16 generic ones plus fleet upgrades Pieces of Eight, Avian Hunters, Plentiful Supplies of Grog (2 each) and Pirate Flagship (0, +1 upgrade slot, already in PLUS). Captains: Captain Blackheart (+3), The Crimson Buccaneer (+5, no Grappling Hooks, already in CAP_EXCL as 167).
- ar_parse.py fix: one unit (the Parrots) sat inside an unopened <template>, and bs4 skips TemplateString in get_text by default, which gave empty stats. txt() and weapons() now pass types=(NavigableString, TemplateString).
- Pictures: build.py AR_BORROW lists pirate-fleets. For those ships it first uses any other fleet's ar_images.json picture with the same ship name, then the pirate entry. So when a fleet such as Orcs gets store photos, pirates pick them up with no change. Ships with no picture in a built fleet (17 after Orcs merged) use the Companion's grey top-down renders from the .mht (on black, trimmed, max 720 px, WebP q86, images/armada/pirate-fleets-<ship>.webp, third item "Mantic Companion"). 16 ships have no picture at all (Ratkin, Undead, Kingdoms of Men, pirate-only units).
- Wiki: the Pirate Fleets page gets a Fleet list that names each ship's home fleet (built fleets from ar_units.json, the rest from PIRATE_HOME in ar_wiki.py) and links to the existing ship page titles. New pages only for the 4 pirate-only units, from Companion facts; Mantic's free posts give no detail on them. Guesses: Furnace Breaker, Plague-Tide Hulk, Gnawclad Reaver, Scrap Skirmisher, Smoke Gnawer and Swarm Runner are Ratkin (they share Flee!); Giant Wreck, Corpse Vessel, Revenant Assault Ship, Zombie Ship, Ghoul Ship and Giant Zombie Crab are Undead (Unbreakable/Bloated).

## Ratkin fleet (v1.108)
- Source: Ian's saved Companion page (.mht, list 28756, "Ratkin (Beta)" selected). Split on raw bytes as before, then ar_parse.py ... ratkin. 22 entries: The Tangle Nest [1] XL, The Burrows Nest [1] XL, Furnace Breaker L, Plague-Tide Hulk L, Gnawclad Reaver M (main); Scrap Skirmisher M, Smoke Gnawer S, Swarm Runner S, Boarding Skiff T and Gnawclad Skiff T squadrons, no upgrades (support); Mutant Rat Spawn, Ratkin Bomber Balloon (fliers); plus the 10 shared forts and generic ships, identical to the Elves data.
- The Companion names the skiff "Gnawclad Skiff *(Ratkin Warlock Only)". ar_units.json uses "Gnawclad Skiff" with "req": "Ratkin Warlock". The app shows "Ratkin Warlock only" in Add Ships and on the unit, and arIssues warns when a ship with req is in the fleet and no unit has that captain. Any later ship with a captain requirement can use req the same way.
- The Companion spells the Ratkin magic item "Plague Couldron"; ar_units.json uses "Plague Cauldron" (typo fix, a guess). A reparse brings back both the skiff name and the typo, so fix them again after one.
- Captains Birthing Daughter (+6), Ratkin Warlock (+8); no exclusions in the page, none in CAP_EXCL (a guess). Fleet upgrades Scurriers Pack (5), Holes in the Walls (3). Usual 18 magic items plus Plague Cauldron and 3 spellcaster tiers. Rule texts subscriber-only, new names show the _none text.
- Pictures: none. Digital-only beta fleet (Mantic Vault), the Companion shows no picture for Ratkin ships, the store has no Armada Ratkin products, and the only photos (Scarhandpainting, "Armada Ratkin!" post) are group shots that cannot be matched to ships without guessing.
- Wiki: the Ratkin faction page gets the Fleet list. New pages The Tangle Nest, The Burrows Nest, Furnace Breaker, Plague-Tide Hulk, Gnawclad Reaver, Scrap Skirmisher, Smoke Gnawer, Swarm Runner, Ratkin Boarding Skiff, Gnawclad Skiff, Mutant Rat Spawn, Ratkin Bomber Balloon. Lore is Companion facts plus one line from the Kings of War Ratkin store text where a rule or name matches (Swarm Crier, Vermintide, Blight Spewer, Mutant Ratfiend, Death Engine, Warlock); those store pages were added to ref_links.json by hand.

## Salamanders fleet (v1.109)
- Source: Ian's saved Companion page (.mht, list 28757, Salamanders selected). Split on raw bytes as before, then ar_parse.py ... salamanders. 19 entries: Kthorlaq's Shield [1] XL, Drake XL, Tyrant L, J'Koor'uk M (main); Herald M, Komodon S, Warden Squadron T squadron with no upgrades (support); Phoenix, Scorchwing Flight (fliers); plus the 10 shared forts and generic ships, identical to the Elves data.
- Captains Arhkblash Deelezo (+7, forbids Red Hot Shot) and Firebrand (+8, forbids Grappling Hooks, Swivel Guns, Corsairs). These are the CAP_EXCL entries 149 and 150 that were already in ar_parse.py from the Companion script; Mantic's fleet guide confirms both captains bring those upgrades free. Fleet upgrades Red Hot Shot (3), Corsairs (4). Usual 18 magic items and 3 spellcaster tiers.
- ar_desc.json got texts from "A guide to the Salamander fleet in Kings of War: Armada": Corsairs, Red Hot Shot, Firebrand, Arhkblash Deelezo, Mastery of Flame (the guide says "Master of Flames"), Elemental Roar, Clan Ensign, Fire-oil. Guesses: the guide's Phoenix text (regains a point each turn, sets ships ablaze) is Eternal Flame, the Scorchwing text (harder to strike back at) is Evasion, the Warden text (cancels critical hits nearby) is Blessing of the Three Kings. Shield and Brutal have no free text. The guide is from 2022 and may be older than the Companion numbers.
- Pictures: 8 store/media photos (ar-salamander-<ship>-right, AR-Salamander-Scorchwing). Kthorlaq's Shield was a transparent PNG put on black; the rest went through blackbg.py. Phoenix is the same model and profile as the Basilean Phoenix, so it reuses that picture and wiki page (no second page), like Gargoyle Swarm.
- Wiki: the Salamanders faction page gets the Fleet list and a captain note. New pages Kthorlaq's Shield, Salamander Drake, Salamander Tyrant, J'Koor'uk, Salamander Herald, Komodon, Salamander Warden Squadron, Scorchwing Flight. Lore from the Starter, Booster, Drake, Fliers and Complete Bundle store pages and the fleet guide; those store pages and picture files were added to ref_links.json by hand. Kthorlaq's Shield has no Mantic lore; its page says only what the photo and Companion show.

## Sea Monsters (v1.110)
- Source: Ian's saved Companion page (.mht, list 28758, Sea Monsters selected). Split on raw bytes, then ar_parse.py ... sea-monsters. Only 4 entries: Enraged Narwhal XL, Sea Serpent L, Hydra M, Giant Merefolk T, all type "Sea Monster", 0 points, no weapons, no turn template, no upgrades, captains, magic, spellcasters or crew. The Companion shows "[0+]" and counts them in no slot; no forts or generic ships in this list.
- Mantic (store and "Friday Pre-Orders Coming Home To Port"): Sea Monsters join games through Random Events, scenarios or just for fun, rules in Seas of Dread. So they are not a fleet: app.html adds "Sea Monster" to AR_TYPES, arMonsters(l) skips every composition check except [n] limits for the sea-monsters faction, arSlotUse ignores sea monsters, AR_SM_NOTE explains this on the faction page and Summary, the new list is named just "Sea Monsters", the bar says "No points, no fleet checks". An options fold with nothing but the custom name is titled "Custom name".
- Pictures: cut from Mantic's store contents photo MGARM301-Sea-Monsters-Contents (white, through blackbg.py; neighbouring models painted white first), trimmed, max 720 px, WebP q86. The Companion's own renders are cutouts of the same photo, but 600 px and the Narwhal's horn is clipped. Merefolk picture shows one of the two merfolk.
- Wiki: new kind faction page sea-monsters (tag "Seas of Dread monsters") written into pannithor_wiki.json, plus Enraged Narwhal, Sea Serpent, Sea Monster Hydra (prefix: Hydra is a common KoW name), Giant Merefolk. ar_wiki.py fleet_section lists the Sea Monster group and has its own intro for this faction. Lore is the store text, the pre-order post contents list and the Drifting Graveyard siren line from "Even More New Ways To Play Armada!"; Companion profile facts for each monster.

## Trident Realm fleet (v1.111)
- Source: Ian's saved Companion page (.mht, list 28759, Trident Realm selected, army id 10). Split on raw bytes, then ar_parse.py ... trident-realm. 19 entries: Bull Leviathan [1] XL, Leviathan XL, Giant Squid L, Gun Turtle M (main); Kyr-Angler M, Knucker Chariot S, Giant Giga T, Greater Water Elemental T, Wyrm-Drawn Sloop Squadron T squadron (support; the three tiny ones have no upgrades); no fliers; plus the 10 shared forts and generic ships, identical to the Elves data.
- No turn template on any Trident ship (the Companion shows none; they are creatures). Most have only front guns; Giant Giga and Greater Water Elemental have no guns.
- Captains Eckter (+6), Papacito (+4); no exclusions in the page, none in CAP_EXCL (a guess). Fleet upgrades Armoured Scales (2), Naiad Heartpiercers (4). Usual 18 magic items and 3 spellcaster tiers. ar_desc.json got short texts for Blinding Beacon and Ensnaring Nets from the store and pre-order post; other new rules show the _none text.
- Pictures: 9 store isolated photos (Armada-TR-<ship>-isolated*.png, wp-content/uploads/2023/02), transparent, put on black, trimmed, max 720 px, WebP q86. Gun Turtle uses the starter photo (the booster -1 photo is near identical). The 7 pirate-fleets Companion renders for Trident ships (and their card cutouts) were deleted, since AR_BORROW now gives pirates the store photos. The remaining pirate Companion renders are for ships whose home fleet has no photos.
- Wiki: the Trident Realm faction page gets the Fleet list; Trident Realm moved out of PIRATE_HOME. New pages Bull Leviathan, Trident Realm Leviathan, Trident Realm Giant Squid (prefix stops mislinks on common words), Gun Turtle, Kyr-Angler, Knucker Chariot, Giant Giga, Greater Water Elemental, Wyrm-Drawn Sloop Squadron. Sources: "Not So Ship Shape – Trident Realm – Designer Notes", "Catch Of The Day – Trident Realm Pre-Orders" and the four store pages, added to ref_links.json by hand with the picture links. Nothing found on Papacito, so only his name and points.

## Varangur fleet (v1.112)
- Source: Ian's saved Companion page (.mht, list 28763, Varangur selected). Split on raw bytes as for Forces of the Abyss, then ar_parse.py ... varangur. 20 entries: Reaper's Mask [1] XL (105, CS 9, 3 C bow guns, Gaze of Korgaan), Busse Warship XL, Serpent L, Draakar M, Icebreaker M (main); Skeid M, Snekkja S, Karvi Squadron T squadron, no upgrades (support); fliers Chimera and Ice Elemental; plus the 10 shared forts and generic ships, identical to the Elves data.
- Every Varangur ship is the Northern Alliance profile with Glide swapped for Retribution (Karvi just adds Retribution). Fliers are identical to the Northern Alliance ones. Captains Var'Kyr Gloamspryte (+4), Ohthere Bloodhair (+6); no exclusions in the page, none in CAP_EXCL (a guess). Fleet upgrades Infernal Runes (4), Sons of Korgaan (2). Magic: the usual items plus God Runes of the Deceiver (4).
- ar_desc.json got Retribution, Gaze of Korgaan and Infernal Runes from Mantic's "Northern Alliance and Varangur fleet preview". Sons of Korgaan, God Runes of the Deceiver and both captains have no free text, so they show the _none text.
- Pictures: the store has only one Varangur Armada photo (ar-varangur-Reapers-Mask.jpg, in the Northern Alliance Busse product), white, through blackbg.py, images/armada/varangur-reapers-mask.webp. The other nine ships reuse the Northern Alliance store photos in ar_images.json, because Mantic sells one kit for both fleets (guess that this is what Ian wants; the photos show Northern Alliance paint). The Companion's own renders in the .mht are tiny grey side views and were not used.
- Wiki: the Varangur faction page gets the Fleet list. New pages Reaper's Mask, Varangur Busse, Varangur Serpent, Varangur Draakar, Varangur Icebreaker, Varangur Skeid, Varangur Snekkja, Varangur Karvi Squadron (prefix stops clashes with the Northern Alliance pages). SHARED in ar_wiki.py points the Varangur Chimera and Ice Elemental at the existing Northern Alliance pages instead of making copies.

## Undead fleet (v1.113)
- Source: Ian's saved Companion page (.mht, "Undead" selected in the army select). Split on raw bytes as before, then ar_parse.py ... undead. 19 entries: Baron of Bones [1] XL, Giant Wreck XL, Corpse Vessel L, Revenant Assault Ship M (main); Zombie Ship M, Ghoul Ship S, Giant Zombie Crab T with no guns and no upgrades (support); Bone Dragon, Ghost Swarm (fliers); plus the 10 shared forts and generic ships, identical to the Elves data. The 6 ships also in the Pirate Fleet match the pirate profiles' stats, arcs and points.
- Captains Vampire (+8), Necromancer (+4), Wight (+5); no exclusions in the page, none in CAP_EXCL (a guess). Fleet upgrades Undead Vigour (1), Soul Reavers Elite Guard (3). Usual 18 magic items and 3 spellcaster tiers. Rule texts subscriber-only, new names show the _none text.
- Pictures: digital-only fleet (Mantic Vault, 2025), the store has no Armada Undead products and the Companion shows no ship pictures, so ships have none. Exception: the Bone Dragon has the same stats and points as the Empire of Dust one (minus Lifeleech) and the Companion uses the same render, so ar_images.json undead reuses the Empire of Dust store photo (a guess that the model is the same).
- Wiki: the old Undead species page is now kind faction (tag "Digital fleet") with an "In Armada" section and the Fleet list; cfg.also.species lists it so it still shows under Species. Bone Dragon shares the Empire of Dust page (one line added, not in SHIPS undead), like the shared Gargoyle Swarm. New pages Baron of Bones, Giant Wreck, Corpse Vessel, Revenant Assault Ship, Zombie Ship, Ghoul Ship, Giant Zombie Crab, Ghost Swarm, from Companion facts plus one Kings of War store line where the name matches (zombies, revenants, ghouls). Undead removed from PIRATE_HOME since the home fleet now comes from ar_units.json. Store and blog sources added to ref_links.json by hand.

## Twilight Kin fleet (v1.115)
- Source: Ian's saved Companion page (.mht, "Twilight Kin" selected, army id 8). Split on raw bytes as for Forces of the Abyss, then ar_parse.py ... twilight-kin. 19 entries: Heart Seeker [1] M, Butcher L, Soulbane L, Assassin M (main); Impaler M, Banshee S, Needlefangs Squadron T squadron with no upgrades (support); Gordrake, Gargoyle Swarm (fliers); plus the 10 shared forts and generic ships, identical to the Elves data.
- Captains Leiz the Soulless (+5), Vice Admiral Phobeus Darkheart (+6); no exclusions in the page, none in CAP_EXCL (a guess). Fleet upgrades Blade Dancers (3), Barbed Harpoons (2). Barbed Harpoons is upgrade_152, which already had PLUS 1 (one extra upgrade slot) from the v1.38 reading of the Companion script; kept, not rechecked because the script is external. Usual 18 magic items and 3 spellcaster tiers.
- ar_desc.json got texts from Mantic's "A guide to the Twilight Kin in Armada": Shroud, Decimate, Blade Dancers, Barbed Harpoons, Ensnare, Banshee's Wail. Vengeance Incarnate has no free text.
- Pictures: 8 store photos (wc/store/v1/products?search=twilight kin, Booster, Starter, Butcher and Fliers packs), all transparent PNGs put on black, trimmed, max 720 px, WebP q86. Gordrake uses Armada-TK-Helfang-isolated-CLIPPED (the painted model; the grey TK-Gordrake render is the same sculpt). Gargoyle Swarm reuses the Abyssal Dwarf entry, which is already the Twilight Kin gargoyle photo. The 5 grey Companion renders the Pirate Fleet used for Butcher, Soulbane, Assassin, Impaler and Banshee were deleted; AR_BORROW now gives pirates the store photos.
- Wiki: the old Assassin page is rewritten in place (slug assassin, title kept, its Heart Seeker alias moved to a new Heart Seeker page, and its old images/pannithor/twilight-kin.webp entry dropped because it is the same photo). New pages Heart Seeker, Twilight Kin Butcher, Soulbane, Twilight Kin Impaler, Twilight Kin Banshee, Needlefang Squadron, Gordrake (prefix where Kings of War or Nightstalker units share the word). Gargoyle Swarm stays one shared page. Twilight Kin removed from PIRATE_HOME since ar_units.json now gives the home fleet. Three store links added to ref_links.json by hand.

## Pannithor ship pages (v1.38)

- src/ar_wiki.py (run before build.py, safe to rerun) writes a "Fleet list" section on each fleet's faction page (ships, points, captains, fleet upgrades, special rule names) and one kind "vehicle" page per ship or flier, each ending with a generated "Ship card" section. Existing Dictator, Dreadnought, Valandor and Leafblade pages were extended. 32 new pages; ambiguous names carry the faction (Dwarf Fury, Dwarf Hunter, Basilean Abbess, Basilean Phoenix and so on) to stop wrong auto-links.
- Lore is rewritten in new words from Mantic store product descriptions ("Mantic Games web store, ..." sources) and blog posts. Several Abyssal Dwarf ships (Angkor, Infernox, Decimator, Katsuchan, Blacksoul) have no ship lore from Mantic, so their pages describe only what the store and Companion show.
- wiki.tpl.html refTarget: sources starting "Mantic Companion" put their [n] on the Ship card or Fleet list section.

## Armada ship cards and descriptions (v1.39)
- Shared card code: src/ar_card.js (arCardHtml, arDesc, arDescList) and src/ar_card.css. build.py injects them into app.html and wiki.tpl.html at __ARCARD_JS__ / __ARCARD_CSS__; __ARDESC__ inside ar_card.js becomes src/ar_desc.json.
- ar_desc.json: items {name: [text, source key]}, _src maps m/r/c to source names, _none is the text for anything without a source. Names must match ar_units.json names exactly (crew uses the AR_CREW labels). Never invent effects; add only text found in Mantic's free pages, the app's Armada rules, or the Companion script. Adding text is data only, then rebuild.
- Builder: each ship's options sit in details.ar-optfold, closed by default; open state is kept per unit object in the WeakSet arOpenOpt across re-renders. Upgrade and special rule names are buttons [data-ardesc] (document-level click opens arDescModal). The ? next to crew/captain/magic/spellcaster selects [data-ardescl="key:idx"] lists every option with its text, current one marked. Add Ships preview has the same lists via "key:b<id>".
- Card button [data-arcard] on every ship ("b<id>" in Add Ships, unit index in the fleet) opens arShowCard: picture, stats, arc diagram, tappable special rules, and for fleet ships the chosen crew/captain/magic/spellcaster/upgrades and cost. Pictures hidden in print.
- Wiki: ar_wiki.py writes "## Ship card" + intro + a "[[shipcard]]" paragraph and an article `card` field (CARD_KEYS plus fac and colour); wiki.tpl articleHtml swaps that paragraph for arCardHtml plus the special rule descriptions; buildIndex skips the marker.

### Ship card restyle (v1.103)
- Ian (18 Dec 2026) wanted cards to look like the Mantic Companion card he screenshotted, with its icons. arCardHtml now draws: dark teal header (name in serif small caps, "type (size) [pts]", "+" add button when o.add is set), stats row with a Special column, then a parchment map panel with torn edges (clip-path polygon) holding a 3x3 grid: turn marker top left, broadside groups across the top, rear groups on the left, ship picture centre, front groups on the right, round points badge bottom left, other broadside (broadside2, else broadside again) along the bottom, Upgrade button bottom right. Ships with arcs.all show one "All arcs" row under the picture. Extras (crew, captain, magic, spellcaster, upgrades) and the footer stay below in teal.
- Icons are redrawn as inline SVG in ARC_ICON (not cut from the screenshots): Heavy blue wheeled cannon, Light red cannon on a block, Close black rocket, Indirect green mortar. Each group shows "n X" above the icon; title gives the arc and full name.
- Turn marker ARC_MARK is a chevron with scroll ornament, gold for the yellow turn template and red for the red one (guess: the Companion's red/gold arc symbol matches the ship's turn template). No marker when a ship has no template (fliers, fortifications).
- Parchment is CSS only: radial gradient, an SVG feTurbulence blotch layer and a faint SVG map layer with made-up coastlines and two place names. The Companion map image is not copied.
- Pictures: src/ar_cutout.py makes transparent cutouts of images/armada/*.webp into images/armada-card/ (max 480 px): pure-black pixels flood-filled from the border plus enclosed pure-black regions at least 5 px across, with a soft 2 px edge. build.py calls ar_cutout.ensure() each build and only makes missing files, so new fleet pictures get cutouts automatically. Ships get `cut` (card picture) besides `img`; build.py also adds `cut` to Pannithor wiki card data by faction name and ship name. No picture: a plain hull outline (ARC_HULL). Pictures and buttons hidden in print.
- Builder: arShowCard(b, u, fid, idx) sets o.add for Add Ships cards and o.upg for fleet ships that have any options. A document click handler on [data-arupg] closes the modal, switches to the Fleet tab, opens that ship's options fold and scrolls to it; [data-arcadd] closes the modal and clicks the matching Add Ships [data-aradd] button (so all add checks still apply).
- Faction colour (o.c) is no longer used on the card; the faction name is in the footer.
- 390 px: header wraps, Special moves under the stats, side columns 52 px, smaller icons and badge.

## Pannithor encyclopedia sections (v1.40)

- Ian asked for Technology and items, Species, Politics, Religion, Weapons and Organisations in the Pannithor wiki, like the Warpath Wiki. 72 pages added or rewritten in src/pannithor_wiki.json, all summaries in new words of Mantic blog posts (Kings of War and Armada lore, fetched with wp-json/wp/v2/posts/<id>), the Armada rules reader and the Companion fleet data. No fan wikis used.
- Species (23 pages): Humans, Elohi, Ogres, Halflings, Goblins, Riftforged orcs, Celestians, Abyssals, Nightstalkers, Undead, Vampires, Hemicyons, Uraeus, Naiads, Thuul, Gigas, Placoderms, Snow trolls, Elementals, Phoenixes, Obsidian Golems, Djinn, Beastmen. Races that already have a faction page (Dwarfs, Elves, Orcs, Salamanders, Abyssal Dwarfs, Ratkin, Trident Realm) are not duplicated: cfg.also.species lists them so they show in the Species group and list too. Those faction pages got a short people/origins section (Dwarfs, Elves, Orcs, Ratkin, Empire of Dust, Twilight Kin).
- Organisations (14): Free Dwarfs (alias moved off the Dwarfs page), Abercarri Empire, Sisterhood, Paladins, Druids, Warsmiths, Ironcasters, Ironwatch, Immortal Guard, Therennian Sea Guard, Elven Kindreds (one page, each Kindred an alias), League of Rhordia, Xirkaali Empire, Stormbringers.
- Technology and items (13): Fenulian Mirror, GodSplinters, Star-Iron, Nexus of Power, Elven Ways, Idol of Shobik, Jewels of Shobik, Casket of the Damned, Flesh forges, Steam engines, Elven shipbuilding, Ship upgrades and Magical upgrades (Companion names and points only, rule text is subscriber-only).
- Weapons (14): Ship weapons (H/L/C/IDW from the rules), Rams, Flame belchers, Hellmortar, Thunderpipes, Red Hot Shot, Balefire, Fire-oil, Infernal Runes, Cursed cannon, Harpoons, Oskan's axe, Domivar's sword, and a hand-written Weapons index (no index flag: Pannithor has no weapon data table).
- Overviews: Religion and Politics, sections per people. People gained the gods Oskan, Domivar, Mescator, Garkan, Shobik and Korgaan (alias moved off Varangur); Morgoth now has the Mhorgoth aliases and text; Green Lady text extended.
- Choices: one page per thing named in Mantic's text with at least one solid fact; Neritican castes are short pages; Mammoths, Corsairs, the Brotherhood, Cleansing Pools and named people such as Calisor, Elinathora, Dravak Dalken and Talannar have no pages yet (covered inside other pages). The unnamed great map of Therennia Adar was left out rather than invent a name.
- Person, place and event pages with empty aliases now alias their own title so they auto-link (Forces of the Abyss still has none).
- Pictures: 21 more in images/pannithor/ from Mantic posts and media search, same pipeline (transparent onto black, white backgrounds through blackbg.py, trimmed, max 720 px, WebP q86). Hemicyons reuses the Xirkaali picture.
- Reference markers: an article may carry srcsec {source: [section headings]} to put that source's [n] on those sections instead of the intro. Religion and Politics use it.

## Armada solo play (v1.42)
- Source: Ian's "Armada-solo-rules" PDF, a fan-written "Armada – Guide to Solo Gaming" (February 2021). Rewritten in new words; all numbers and tables kept.
- Code: src/armada_solo.py solo_chapter() builds the "Solo Play" chapter (l1 sections show in the reader contents, l2 are subsections); armada_build.armada_rules appends it after the Map Pack. Terrain drawing (KEY, shape) moved to src/armada_build_shapes.py so both files share it.
- Maps: 4 SVG set-up maps redrawn on a 48" board from the PDF pictures; positions approximate. Guesses: re-roll a taken or disallowed D10 deployment position (the PDF does not say).
- Builder side panel has a Solo Play button (data-openrules="solo play").

## Pannithor lore from Armada rulebook photos (v1.43)
- src/pn_rulebook.py edits pannithor_wiki.json and pannithor_images.json; run it from src/ then build.py. It is safe to rerun: pages are replaced by slug, and an old "## From the Armada rulebook" section is stripped before it is added again.
- Source: 9 photos Ian took of Armada rulebook pages. Sources are "Armada rulebook (Mantic Games)" plus "p. 3" or "p. 18" where the page number was visible, otherwise the chapter name.
- 29 new pages (10 people, 3 groups, 10 ships, 1 item, 4 places, 1 event). New pages get their title as an alias so other text links to them. Rulebook sections added to 9 existing pages. Aliases: Carrick Gulf on Garric Gulf, Imperial Dwarf Navy on Abercarri Empire.
- Salamander pirate emblem picture: images/pannithor/salamander-pirate-emblem.webp, cropped from a photo.
- wiki.tpl.html refTarget: an "Armada rulebook" reference attaches to the "From the Armada rulebook" section.
- Guesses: Keretia spelling (blurry photo); Carrick Gulf = Garric Gulf; Tyris' Gate is not tied to King Tyris; no faction set for Altrisk Blackblood, Dark Harvest, Lorenzo, Geneza, Nala-Zhalar, Amaa-khopet; Pegasus only "Nyssian"; boarding crew order wording inferred from a cut-off photo.
- Armada rules: Ongoing boarding actions now give crew order when both crews match or more than two ships are grappled; Turning names the 30° yellow angle.
## Halo: Flashpoint (v1.44, phase 1 of 3)
- Source: Ian's "Halo Flashpoint Rulebook (Mantic)" PDF, the first edition 2024 rulebook (48 pages). Ian (13 Dec 2026): always say these are the 2024 rules. Mantic's 1.5 update (Sept 2026) is not used; the reader says so.
- The rulebook has no unit stats or points (only the Spartan Brawler example card). Fireteam building in the 2024 book is 4 models from one faction, Legends count as 2 and are unique per Fireteam, drafting optional (p. 46). Points (200 standard, 400-500 Big Team Battle) came later with War Games / 1.5.
- GAMES.hf {halo: true, wiki: false until phase 3, kind "Fireteam Builder"}. wiki: false hides the header wiki button (style.display). renderSoon shows a placeholder with buttons for the Scenarios and Advanced Rules chapters.
- Rules: src/halo_rules.py halo_rules() builds the reader data (10 chapters, 131 sections), rewritten in new words with every number and table; build.py injects it as __HFRULES__ through embed_maps. Pictures are 21 crops of the PDF (diagrams, the profile card, training arena, 5 scenario maps) in src/maps/hf-*.jpg, cropped at 200 dpi with PyMuPDF clip rendering, max 520 px (card 800), JPEG q72.
- Plan: phase 2 Fireteam builder; phase 3 separate Halo wiki (halo.html from wiki.tpl.html config, like Pannithor). Details in plans/halo-flashpoint-plan.md.

## Halo: Flashpoint Fireteam builder (v1.45, phase 2 of 3)
- Data: src/hf_parse.py reads a saved copy of haloflashpoint.com/the-app/my-collection/ (public Index page) and writes src/hf_units.json {factions:[{id,name,det}], units:{fid:[{id,name,tag,legend,lo:[{w,img,alt?}],shop}]}}. build.py drops shop and injects it as __HFUNITS__. Rerun the parser on a newer save to update; no app code needed.
- Factions: UNSC, Banished, Covenant, and two Detachments (det true): Jiralhanae Hunting Party, ODST Corps. Legend = name has "Legend" in brackets; "Noble three" fixed to "Noble Three". A repeated weapon name for a unit keeps the second picture as alt.
- Pictures: images/halo/units/*.webp, 87 single-model photos from the Index (transparent PNG flattened on black, trimmed, max 480 px tall, WebP q86). Never in printouts.
- App: hf* block (HF, hfCount, hfStatus, renderHF, hfClick). Lists in localStorage ewp_hf_lists_v1, current in ewp_hf_current_v1, list {id,name,faction,size,units:[{u,lo}]}. Size select 2-8 (default 4, book standard). Legends count 2 and are unique; + is disabled when the Fireteam is full. Weapon pick per model (lo index) on the Fireteam tab. Export/Share/Print are text only.
- No stats or points: the 2024 book has none and the Index hides them behind a My Mantic sign-in. If Ian uploads saved signed-in Index pages, add stats to hf_units.json.
- Guesses: Detachments are shown as their own factions (the 2024 book does not mention them); size choices other than 4 are "agreed by players" (p. 46).

## Halo Wiki (v1.46, phase 3 of 3)
- halo.html is built by build_wiki from src/halo_wiki.json and src/halo_images.json, both written by src/halo_wiki.py (run it from src/, then build.py). It also writes the Mantic post links into ref_links.json. GAMES.hf wiki is ["halo.html", "Halo Wiki"].
- Pages: 1 game, 5 factions (UNSC, The Banished, The Covenant, ODST Corps, Jiralhanae Hunting Party), 42 units and 16 people (one page per Index unit name; units in two lists are merged; named Legends are kind person with real-name titles), 8 species, 8 organisations, 10 places, 8 timeline events, 14 weapons, 3 technology pages, Timeline and Weapons overviews. Every page gets its title as an alias so text links to it (topics and the game excepted).
- cfg.kinds relabels vehicle as Units (Halo has no vehicles yet). cfg.builder adds a builder button on the game page. a.roster [[title, sub, img]] on faction pages renders a Units grid with photos (rosterHtml in wiki.tpl.html).
- Template changes shared by all wikis: picture sources already in src reuse that reference number; a "Halo: Flashpoint Index" reference attaches to Loadouts, Units or Carried by.
- Sources: 2024 rulebook p. 3 (setting, timeline, Spartans, UNSC, ONI, Forerunners, Halo) and weapon captions pp. 6-45; 18 Mantic blog posts (titles in POSTS); the Index My Collection page for units and loadouts. No unit stats or 1.5 rules. Lore is rewritten in new words.
- Pictures: Index model photos for units (one per loadout), 26 rulebook crops in images/halo/wiki/ (cover, art, painted Spartans, 9 weapon renders), WebP q80 max 900x700.
- Guesses: Avery Johnson and Sangheili General have no lore in the sources, so their pages are short. Rulebook references link to the Spartan Edition starter set store page (the 2024 book is not sold on its own). Phoenix units are Fireteam Phoenix, the resin show-season set.

## Play against the AI (v1.47, phase 1 of 3)
- Files: `src/skirmish.js` and `src/skirmish.css`, injected by `build.py` at `__SKIRMISH_JS__` (just before `load()` in app.html) and `__SKIRMISH_CSS__`. Opened by the header button `#btnSkirm` (⚔ Play AI), shown only for games listed in renderGame (`["ew", "ar", "kh", "hf"]`); a new Play AI mode must be added there as well as in the button's onclick (Halo was missing from v1.143 to v1.153, so its mode had no way in). Test new modes by pressing the button, not by calling the open function; on phones it is ordered after Print.
- Everything is prefixed `sk`. State is `SK.g` (saved to localStorage `ewp_skirmish_v1` after every step, resumable from the setup screen). `SK.cache` holds parsed unit data by unit id (`skQ`), rebuilt on load.
- Setup picks two saved Epic Warpath lists (same list allowed). Command Transports ticked on an HQ become their own unit. Labels are initials (e.g. HWO), numbered when repeated.
- Scenario is fixed: 72x48 table, deployment 9" deep on the long edges (Deployment 1-2), three Static Objectives on the centre line 12" apart, Scoring 1-2 (3 VP Rounds 1-3, 5 VP from Round 4), 5 rounds plus 5+ for Round 6. Terrain is random but point-mirrored: woods, ruins, craters and solid buildings (H6, impassable).
- Units are footprints: radius `d/2*sqrt(bases)*1.25` (d = 1" infantry/bikes, 1.6" vehicles/walkers, 2.6" super-heavies). Distances are footprint edge to edge. Every base in range shoots and every base in an assault fights.
- LOS (`skLOS`): three sight lines between footprints. A line is blocked by terrain or units with height at least both heights, partial if lower; woods block past 2" of wood; ruins don't block LOS for a unit inside them; things 3+ height lower than shooter or target are ignored. Cover = 2 or more of the 3 lines not clear, or centre inside cover terrain. Casualty cap: 3 lines visible all bases, 2 lines 75%, 1 line 50% (Blast ignores the cap).
- Blast is counted, not placed: each template covers 3 small, 2 medium or 1 large base of the target only. Indirect: Targeting Die, scatter further than the footprint radius + 1.2" halves the covered bases; Targeting Systems re-rolls once.
- Guesses (rules unclear): Heavy Armour applies to shooting only (its text says "firing"); Anti-Grav and Strider may move over enemy bases up to H4/H3 but still end 1" away; a fight against a Vehicle or Super-heavy always separates afterwards (Walkers stay in); separated units don't consolidate; multi-unit fights auto-allocate each unit's attacks to the foe it expects to hurt most; Fight On! is automatic (2+ failed dice, one per hit roll and one per damage roll per attack); Courage! spends all leftover CP in the End Phase; Command Unit re-rolls go to dice below their colour's average.
- Initiative holder picks order each phase. AI picks: Movement second, Overwatch and Combat first. Player may arm Keep Going! before an activation (not on the first player's first activation). AI never uses Keep Going!.
- AI (`skAIToken`, `skAIMovePlan`, `skScorePos`, `skAIStep(side)`): tokens from expected value (shoot now, shoot after Advance, assault reach). Movement: first any Sprint unit with a profitable assault (melee EV, minus return EV and Overwatch EV), else the first eligible unit picks the best of ~70 candidate spots scored on shooting EV, objective value, cover, distance to targets/objectives and enemy threat. Overwatch/Combat: engaged units fight first, then the best EV shot; no target = hold.
- Not supported (flagged in setup, options panel and unit cards): Strategic Orders, army rules, stratagems, reserves/scout/deep strike, embarking, buildings entry, Primary Weapon split fire, Quick-fix, Aura, Corrosive, Cunning, unit special rules text, flier front arc and minimum move. `SK_OKKW` lists supported keywords; `SK_PARTKW` the simplified ones.
- Test: an AI-vs-AI soak calls `skNew`, then loops `skStartRound`/`skReveal`/`skSetFirst`/`skAIStep(g.turn)` until `phase === "over"` (40 games ran with no errors).
- Phase 2 (smarter AI) and phase 3 (quick-sim win rate) wait for Ian's go-ahead.

## Play against the AI: dice and on-board buttons (v1.48)
- 3D dice: `skRoll` takes a label and queues each roll in `SK.rq`; `skShoot`/`skFight` set `SK.rqSum` (title and result). `skAfter(side)` calls `skPending`, which shows the queue as one 3D session (each roll is a wave) through the dice roller's `play3D("sk", {build, extra})`, and continues the game from `R3.onClose` when Confirm is pressed. Rolls belong to the side whose activation it is (an Overwatch reaction shows with the assault). Auto-resolved fights at the end of the Combat phase also play.
- app.html hooks for this: `rollSpecs` returns `arg.build()` for kind "sk", `rollAgain` ignores "sk", the Roll Again button hides for "sk", a new `.r3-x` button runs `R3.extra.fn` ("Hide AI rolls" / "Hide my rolls"), and `closeRoll3D` calls `R3.onClose` once.
- Skipping: tap during the throw skips the animation; options "Show 3D dice for my rolls" / "for the AI's rolls" (`g.show`, default on); the Dice roller's 3D switch and reduced motion also turn it off. `g.auto` (tests only) never shows dice.
- On-board buttons: `skFloat` puts a `.sk-float` box under the move ghost (Move here / Assault), the aimed target (Fire with expected kills, or the reason it can't), an engaged unit in Combat (Fight) and the consolidation spot; it flips above when there's no room below. The panel buttons still work.

## Play against the AI: deployment, token popups, shooting fix (v1.49)
- Deployment: every unit starts off the table (x = -50; skOff(side) lists them). Units with x < 0 are not drawn or hit-tested. Player picks a unit, taps inside the blue zone, presses the on-board "✓ Place here" (data-sk="place"). skPlaced then lets the AI place one unit (skAIDeployNext); when the player has none left the AI places the rest. "Place the rest for me" runs skDeployAll. Placed units are locked. Start the battle only when both sides are fully placed.
- Guesses: the player places first and sides alternate one unit at a time. The AI places short-range units first, long-range (18"+) units on its back row, and lines each unit up with the x of the unit the player just placed (skDeployOne).
- Command Phase: tapping one of your units on the map opens a float with Sprint/Advance/Overwatch (data-sktok), which closes after a pick. Chosen tokens show under your units during the phase. Player tokens now default to Advance (v1.47-1.48 used the AI's suggestion, which was mostly Sprint early on).
- "Never got to shoot" cause: the old default Sprint tokens leave no Combat token, so the Combat Phase skipped the player. Not a turn-order bug (checked with a scripted player over 4 rounds). Now the log and panel say when none of your units can act in a phase and why (SK_NONE), and the eligible list marks units with "nothing in range".
- Soak test must call skDeployAll() before skStartRound().

## Play against the AI: board readability (v1.50)
- Initiative: skReveal stores g.iroll [you, AI] and shows both d8 through the 3D dice (skPending side 0, so "Hide my rolls" also hides it); toast if 3D is off. Header shows "Initiative: X (you a · AI b)". Before v1.50 the roll was only a battle-log line.
- Unit look (skStat): one ring per order still held, coloured S #e0a63a, A #6aa5e0, O #b07fe0, C #e0804f; grey = no order left or hidden (AI orders in the Command Phase). Units that can act in the current phase pulse; dashed ring = can act but nothing in range; units with no order left are dimmed. Side is the name pill colour (blue you, red AI); names and order letters sit inside the unit.
- Guess on Ian's "not activated = grey": read as grey = nothing left to do, coloured = order still to carry out, since an order is spent (or turns into Combat) when the unit activates.
- Range circles (Advance, Sprint, max weapon range, with labels) show on the selected unit in every phase and, fainter, on a unit tapped for info (enemy too).
- "Units and orders" roster in the panel lists both sides with order chips and status (can act now, waiting for a later phase, done this round).
- 📏 Measure button above the board: two taps; tapping a unit snaps to it and gives the edge-to-edge distance (as the rules measure), else point to point. Done or Escape leaves measure mode; floats are hidden while measuring.

## Play against the AI: separate Shooting and Close Combat, rules check (v1.51)
- Round order (Ian, 14 Dec 2026): Orders (Command Phase), Movement, Overwatch, Shooting, Close Combat, Scoring (End Phase). Phase ids: tokens, move, overwatch, shoot, fight, end. The rulebook (rules.json "Combat Phase") mixes shooting and assaults in one Combat Phase; this mode splits them on Ian's request, shooting first. shoot = Combat order and not engaged; fight = Combat order and engaged; unfought assaults still resolve at the end of Close Combat. Old saves in "combat" resume as "shoot".
- "Ranged combat skipped": ranged combat works. Deployment zones are 30" apart (rulebook: at least 15" from the centre line), so in Round 1 only about 1 in 13 units with a Combat order has a target in range and sight (16-game check). The Shooting panel offers "Pass with all" when no unit has a target (g.autopass, skAutoPass).
- Rules fix: any unit that holds fire on Overwatch now keeps a Combat order, Command units included (v1.47-1.50 gave Command units none; the rules make no exception).
- 3D dice caption: each roll's label reads "<unit> using <weapon> to hit <target> on N+" (also damage, saves, Fight On! re-rolls, assaults). In app.html the banner gets class skb for kind "sk": it stays on screen (no fade), smaller, not uppercase. Class name sk collides with the .sk overlay CSS, so it is skb.

## Play against the AI: rulebook check (v1.52)
- Deployment: skRecon rolls 3 Black dice plus Command units' Tactician dice per side (ties re-rolled); the winner deploys first. Units alternate one at a time; HQ units (p.c === "HQ", m.hq, Command Transports inherit) are placed last, all in one turn (skDeployable, skAIDeployTurn, skPlaced, skDeployAll). Zones are fixed: player bottom, AI top.
- Fliers: only indirect Blast is barred against fliers; direct Blast can target them. Weapons of 15" or less still can't.
- g.mixed ("Rulebook Combat Phase" in Options): the shoot phase is named Combat Phase (skPhN), engaged Combat-token units are eligible and fight (skFightsNow), AI fights engaged units first, then unfought engagements resolve and the round goes to the End Phase. Default stays Ian's split order.
- skToolMain puts the phase's main button (Place the rest / Start / Reveal and roll Initiative / Go first-second / Start Round / Pass with all) in .sk-tools above the board.
- Dice colours: SK.rq waves carry side; skPending gives each die col from SK_DCOL (blue player, red AI); app.html d8MatsCol caches a material set per colour.
- Range circles use clipPath #skClip (board rect); labels are collected in labs, drawn after circles, moved below the unit or clamped when the top would be off the board.
- Base badge: small numbered circle at the unit's top-right (.sk-bcnt / .sk-bcntt), placed outside the name pill.
- rules.json fixes from the book: Line of Sight duplicate sentence; Hover Deployment stray fragment, and continuing to Hover gives a Combat token (book p. fliers), not Overwatch.
- Keywords chapter deliberately follows FAQ & Errata v1.2 where it differs from the 2025 book.
- Sprint and shooting (Ian's "skipped shooting" report, reproduced): the rulebook removes a Sprint token once the Sprint is done (Movement Phase text), so a unit that Sprints, or holds still with a Sprint token, cannot shoot that round. Code was already right; v1.52 makes it visible: u.sprR marks the round, the move log, move panel warning, Sprint token help, shooting-phase log and roster chip ("Sprinted: no order left") all say so.
- v1.53: Go first / Go second shows as a float popup at the board centre when g.step === "order" (Ian wants it on the map); the side panel keeps its copy. .sk-float can wrap on narrow screens.
- v1.54: roll-offs in one 3D wave. SK.rq entries may carry pair (Initiative d8s, built lazily in skPending because R3.geo exists only after loadThree) or dice (Recon: Command dice {kind:"cmd", color, face}); split = dice in the first row. play3D lines a wave with w.split up as two rows (player top, AI bottom). The winner's Recon dice get the ring. Command dice keep their Black/Orange/Green colours because the colour is the die type. The Recon roll plays right after "Set up the battle".
- v1.55 Fight On! (rulebook Tactical Orders table: after rolling to hit or to damage, re-roll up to two failed dice, once per roll per target) is now the player's choice each time. How: skRun(fn) snapshots SK.g, records every die (skD writes SK.rec, replays SK.dq). When skFO meets a player roll with a failed die and CP left, it throws {skAsk}; skRunGo restores the snapshot, shows the dice rolled so far in 3D, and the map float/panel asks Re-roll or No. The answer is appended to SK.run.ans and the action replays from the snapshot with the same dice (already-shown 3D waves are skipped via run.skip), so the result is identical up to the choice. Entry points wrapped: skAIStep, skPhaseDone, Fire and Fight clicks; nested calls run inline. Clicks are blocked while asking. The AI keeps its own rule (2+ failures and still useful). g.fo and the "automatic Fight On!" option are gone; g.auto (tests) uses the AI rule for both sides.
- Courage! (End Phase, before pin tests, 1 CP per Pin marker) is the player's choice: g.step "courage" with a map float listing pinned units (data-skcour) and "Roll pin tests"; skEndPhase2 does the rest. The AI still spends leftover CP on its most valuable pinned units.
- End Phase "Start Round N" is a map float (removed from the toolbar).

## Play against the AI: Phase 2, Tactical AI (v1.56)
- g.ai = [player side level, AI level]; 1 = Tactical, 0 = Basic (setup select #skL, SK.setup.lvl). skTac(side, f) says whether a Tactical feature is on; SK.off (test hook, list of feature numbers) turns features off in AI-vs-AI soak tests.
- Features kept: 1 skShotVal (threat of the target via skThreat, objective holders, finishing damaged units); 2 tokens (Overwatch when it can be charged by a stronger melee unit, Sprint toward an objective it can only reach by Sprint); 4 heavier objective weight in skScorePos; 6 avoid ending in charge reach of a stronger melee unit; 7 skSwing in shot value (expected kills that flip an objective claim, worth 3 or 5 VP); 8 assault value with skSwing and no marginal assaults (< 15% of own value). Courage! picks objective holders first.
- Tried and removed: bigger cover bonus (lost clearly: units hid away from objectives), danger-first activation order (no effect).
- Soak result (tests/soak5-style, all factions, both sides swapped, 400 games): Tactical 216 wins, Basic 176, 8 draws; VP 7153 to 6090. Each variant of 300 games has about ±12 wins of noise.

## Play against the AI: rules phase 1, Strategic Orders (v1.57)
- Ian's plan (14 Dec 2026): make every Epic Warpath rule work in Play AI, in phases. 1 command orders and Strategic Orders (this), 2 army rules and faction orders, 3 common unit special rules (Quick-fix, Aura...), 4 reserves, transports, Hover, 5 (proposed) terrain, deployment setups, missions.
- Ask mechanism generalised: skAsk(side, {t, q, cost, yes, ai}) throws for the player (replayed by skRun like Fight On!) and uses the ai boolean for the AI. skFO and skSOAsk sit on it. skFOAsk renders any ask (title t, question q, button yes).
- Orders keyed by SK_SOK(name) (lowercase letters only). skSO(side, k) finds the faction order. skSOCost/skSOAvail: Command Radius from any friendly Command unit (edge to edge, the Command unit counts), Energise 3 CP on Super-heavies, Rangers/Veterans skip CR for Move it Soldier!, Overwhelm skips CR (guess), Enforcers outside CR pay +1 (Advanced Training). One Strategic Order per side per activation: g.soAt[side] === g.actN; g.actN counts activations (skAfter2, after consol/Move it Soldier steps). End Phase orders are exempt.
- Statuses on units: u.so[key] = round (skSt/skSetSt): hunkerdown, inkmist (cover in skPlan), infection (skSV: Save 6+), triclinicshards (+1 to hit in skPlan and skMeleeLines), burrowingattack (Sustained Attack in assault), narcoticfrenzy (+1 to hit in assault), "vib:<targetId>" (half dice to hit that target).
- Player choices: armed orders (SK_SOARM) are stored in g.soArm {id, k} and paid when the action resolves (skDoMove, skDoAssault, skShoot via o.so). Immediate move orders (Quick Thinking, Hunker down, Inkmist, Infection, Triclinic Shards) pay at once and lock the activation to that unit (g.actU). Buttons come from skSOBtns(u, ctx, t) and show in the map float (unit selected in Movement: float sits at the board edge nearest the unit so it does not cover the move area; fire float) and in the side panel.
- Reactive orders are popups (skSOAsk): 'Tis but a Scratch (before hits), Shock-Resistant Armour and Energise (after hits, before damage; skShoot and skFight now roll all hits first, then damage), Vibroshield (before the assault move), Blood in the Water (before Nerve tests), Tear Apart (before hits in an assault), reaction Overwatch orders (skReactSO: Blaze Away, Noh Charger, High Velocity Ammo, Born of Fire!). Simultaneous asks: Initiative side first.
- Born of Fire! swaps the ranged profile for Incendiary Grenades in skPlan; Blaze Away halves Laser Rifle range and adds 1 AD; Noh Charger/HVA +1 AP. Shock-Resistant: AP weapons -1 AP, Heavy Armour then halves if AP becomes 0 (guess); Vehicles and Walkers only (errata wording), not Super-heavies.
- Go, Go, Go! on a Command unit replaces the Sprint token with Combat and keeps Overwatch (literal reading). Quick Thinking is not offered to Command units (they hold two mandatory tokens; guess). Narcotic Frenzy: assault move = Advance + Sprint (difficult terrain still caps at Advance), loses 1 base after Overwatch.
- Move it Soldier!: after an Infantry unit shoots in the Shooting/Combat Phase, step "msold" (like consolidation, skConsolDone resumes), up to Advance, no token change.
- End Phase: skEndPhase -> skEndSO (side without the Initiative first; guess for the rulebook's "Initiative holder chooses") -> skCourStart (AI Courage, player Courage step) -> skEndPhase2. Player step "endso": Maximise Profits buttons per contested objective in a Command unit's CR (g.mp adds +2 US per CP in skClaims), One Step Ahead (one unit per Command unit, Advance 1 CP or Sprint 2 CP, g.osa/g.osaN).
- Keep Going! for the AI (skAIWantKG: a shot worth 45+ on a unit that still has tokens, or an assault in Movement; needs 2 CP). Overwhelm: player checkbox during a Keep Going! activation, AI same test. Rule check kept: not on the first player's first activation; only when the opponent still has units to activate.
- AI Strategic Orders only at Tactical level (skTac(side, 9)); Basic uses none, like Phase 1. Shooting orders when value gain > 12 per CP and 1 CP spare; movement buffs when exposed; assault orders (Burrowing if hindered or into Overwatch, else Aura of Terror); Sprinters/Narcotic Frenzy only to reach an assault; Triclinic Shards on the most valuable enemy in CR; Move it Soldier!/One Step Ahead when the position score gains enough; Maximise Profits only to win or flip an objective. The AI does not use Quick Thinking.
- Tests: /tmp/skt/soak6.js (AI vs AI with order counts), /tmp/skt3/ui5.js <playerFaction,aiFaction> (popups, orders, End Phase step at 1400px and 390px).

## Play against the AI: rules phase 2, army rules (v1.58)
- Ian approved phases 2-5 in one go (14 Dec 2026): push and merge after each.
- Scout moves (keyword Scout) after deployment, before Round 1: phase "scout", g.sc {st 0 Scout units / 1 The Sight, left, sight, moved, turn}. Alternate one move at a time starting with the Recon winner (g.dfirst); up to Sprint speed, difficult terrain caps at Advance (dcap), 1" rule. Skip forfeits the rest of that stage. AI: skAIMovePlan gain > 2. skScoutStart replaces skStartRound on "begin".
- The Sight: one extra Scout move per Asterian Command unit, any unit not yet scouted; +1 to the Round 1 Initiative roll (dice show the raw roll).
- Farangir Overcomes: skPinOn rolls a D8, 5+ discards the pin (logged).
- Hold the Line!: skHTL, GCPS Infantry (not Heavy Infantry) within 3" of an objective (edge) get SH +1 in skPlan (not for indirect fire, which uses a fixed 5+; guess).
- Deadly Crossfire: g.lastT {s, t, n: actN} set by every non-reaction shot; skDC is true for a Marauder Keep Going! activation (g.kgRun) shooting the same target as the previous activation: +1 to hit and -1 to the damage target number.
- Unnerving Presence / Safety in Numbers: skNerveMod(u), used for pin tests and assault Nerve tests (pin tests are Nerve tests in the rulebook). Assault losers use the best modifier among their units (simplified).
- Contagion: after an assault, one D8 per enemy base lost (damage and Nerve), 7+ adds a base to a Plague Infantry/Heavy Infantry unit in that assault, up to its starting bases; no placement check.
- Advanced Training was already used in v1.57 for Strategic Order costs.

## Play against the AI: rules phase 3, unit rules (v1.59)
- Aura: skQ(u).aura from skAuraParse ("Aura [..]" or "Aura (..)", commas outside brackets split; Save (7+) gives sv; "(Assault only)" sets ao). skAuras(u) lists auras on u from friendly deployed units within 6" edge to edge (the Aura unit counts). skKw(u, k, assault) = own keyword or aura (Unflinching, Stealthy, To the Death). Sustained Attack aura in skPlan (shooting, not ao) and skMeleeLines (all); Vicious (Assault only) in skMeleeLines. skSV takes the better of own Save and an aura Save. Embarked units (phase 4) must not give auras.
- Quick-fix: skQ(u).qf = types from the keyword ("All Types" counts everything; "Vehicles" matches type Vehicle, so Super-heavies are not covered). skQFOn(t): a friendly Quick-fix unit within 6" (or the unit itself, guess) and t not Fly and not engaged. skShoot keeps up to the unmarked bases as u.qf; damage beyond that removes marked bases at once and marks all the rest. skRemove clamps u.qf. Only real removals count for the half-lost pin. skEndRules (start of skEndPhase) removes u.qf bases first, no pin test (guess).
- Corrosive (w.cor): if a Corrosive weapon did damage and the target lost or Quick-fix-marked a base, u.cor = 1. skEndRules: D8, needs AR or more (natural 1 fails; rulebook says "beats", guess), then Save, then a Resilience token, else 1 base.
- Cunning (Command units): after the Initiative roll, skCunStart -> step "cunning", g.cun {used, done, turn, pass}. Side without the Initiative first, alternating; each unused Cunning unit changes the token of one non-Command, not engaged unit in its Command Radius (pinned Advance allowed). Player: map popup (skCunHtml, data-skcun, cunskip). AI: skAICun switches the highest-value unit whose skAIToken differs.
- Primary Weapon: skPWG(u) groups = main weapons + one group per Primary Weapon name (alt modes grouped by w.g). skDoShoot fires the first remaining group that can hit the target (skPWPick), keeps the others in u.pwl and locks the activation (g.actU) while any can still hit something; skShotDone ends it ("Done"/hold). skPlan defaults to the remaining groups when u.pwl is set; o.only limits weapons. UI previews use skPWOnly/skPWName. Simplified: groups pick targets one after another.
- Unit rules: SK_OKRULE (applied) and SK_PARTRULE (simplified) keep them out of the "not applied" flags.
  - Weapon Master: end of skFight, a free shot at the best target (skAsk yes/no for the player).
  - Battlemancer: player button in Movement (2 CP, S/A/O; Overwatch passes). AI does not use it.
  - Displacement: 1 CP, discard tokens, teleport anywhere 1" from every unit and not inside a building (skTeleCheck), token C1 (-1 to hit when shooting too, skPlan). Player: button, tap spot, "Teleport here". AI (Tactical): grid search with skScorePos, needs 30 more than its move plan. Reserve part waits for phase 4.
  - Damage Control: 1 CP, D8 3+ gives a Resilience token (max 3) and an Advance move then Combat; 1-2 only a Combat token. AI uses it when below 3 Resilience and not assaulting.
  - Command and Conquer: Go! Go! Go! costs 1 in that unit's Command Radius (skSOCost). Rolling Firepower: a Sprint gives a Combat token (u.rfR) that only fires Hailstorm weapons.
  - Mind Wipe (weapon name): unsaved damage removes all the target's tokens. Tower of Terror: enemy passes within 12" are re-rolled (assault Nerve tests and End Phase pin tests). Neurocrine Surge is the Latropod Aura. Asset Mining has no game effect.
- Still flagged: transport rules (phase 4), Alpha Strike, Thunderstomp (phase 5).
- Bug fixed: tapping a unit during the End Phase orders step threw (os was not defined in skBoardClick).
- Tests: /tmp/skt/soak8.js (lists include every unit with these rules; counts per rule), /tmp/skt3/ui6.js (NM env var picks exact units; Cunning popup, teleport, Battlemancer, Damage Control, Primary Weapon), /tmp/skt5/fx.js (direct checks).

## Play against the AI: rules phase 4, reserves and transports (v1.60)
- Held units (in Reserve or embarked) keep their bases in u.hb with u.bases = 0, so skAlive skips them everywhere; skHold/skUnhold switch. u.rsv = in Reserve, u.in = transport id. skHeldMode: "orb" (Reserve + Orbital/Subterranean), "edge" (Reserve), "dis" (embarked).
- Setup "Reserves" select = g.rsvMode (0 none but Orbital, 1 up to half (default), 2 keep three on table, 3 any, arrive Round 3+). Orbital units never count. skRsvWhy gives the reason a unit can't be held. Phase 5 will roll this (Reserves Ratio).
- Deployment: "Keep in Reserve" and "Put aboard X" buttons (skHoldHtml), held list with Undo (skHeldListHtml). Holding doesn't use a deploy turn; when the player has nothing left, the AI places the rest. Tactical AI (skAIReserve) holds Orbital units and fills transports with infantry (not HQ).
- Tokens: Reserve units get S / A / Stay (R) from their arrival round (skRsvTok). Embarked units copy their transport's S or A token at reveal (rulebook: one token for both); pinned passengers get A. Hover Deployment fliers that hovered last round can take "Keep hovering" (H): Combat token and hovering again.
- Edge arrival (skEntry, skEdges): Round 2 own long edge plus the side edges beside the zone, Round 3+ the full side edges. Entry point must be 9" from enemies; distance = centre to entry point minus the footprint radius. -1 to hit in assaults that round (u.arrR). Path blocking is not checked for held units, only the end spot.
- Orbital/Subterranean (skDoOrbital): spot more than 1" from every unit and building; D8 1-3 lands, else 3/3/4/5/6" in a random direction (Homing Beacon max 3"). It stops when it would touch something (pinned), then backs off until 1" from enemies. Non-transports with S may move up to Advance afterwards (u.olR, activation stays open; AI uses skAIMovePlan with max). Transports land, then passengers get the free disembark (mvD = -1 counts as "not moved").
- Disembark (skDisInfo): transport not moved = own token; transport Advanced = Advance only, no assault; transport Sprinted no more than its Advance = Advance, assault at -1 (u.dsR) or +1 with Assault Ship (u.asR); Sprinted further = can't. Measured from the transport's footprint edge. Free disembark after the transport moves: step "disemb" (g.disT, g.disSkip), skDisNext, buttons disgo/disno.
- Boarding (skEmbCheck/skDoEmbark): move reaches the transport footprint; pinned units take a free pin test (skPinTest); can't leave and board the same round (embR/disR/arrR). skCanCarry: Infantry/Heavy Infantry only unless Armoured Fist (one Bike/Vehicle/Walker unit); 1 unit, 2 with Troop Transport; Capacity x bases; fliers only before the battle and only Anti-Grav/Drop-troop unless Hover Deployment; Command units never board (guess, flagged).
- Losses: skRemove on a loaded transport calls skPaxHit (hits = lost x Capacity vs Armour, saves, Resilience; over capacity: flier loses surplus, wreck forces emergency disembark, else the owner chooses via skAsk). Pins pass to passengers. Wipe check counts held units. Round 4 End Phase: skRsvDeadline destroys units still in Reserve (and their passengers).
- The Spawning (skSpawn, 1 CP, D8 5+): new Crawlers unit (FAC veer-myn "Crawlers") embarked, can't leave that round. The Great Tunnel (skTunnel): a Reserve unit enters straight into the Great Underminer. Alpha Strike adds dice while hovering (skQ). AI hovers when carrying passengers or with Alpha Strike targets in range.
- Guesses: Targeting Die faces (1-3 hit) reuse the Indirect fire table; footprint placement for passengers (no base-by-base); AI disembarks when the scored spot beats staying aboard.
- Tests: /tmp/skt/soak9.js (transport/reserve lists, counts per event), /tmp/skt6/ui7.js (deploy buttons, free disembark, Reserve arrival, Orbital landing, both widths), /tmp/skt6/fx4.js (Spawning, Great Tunnel, boarding, deadline, transport kill).

## Play AI v1.61: scenarios (rules phase 5a)
- Setup selects data-skscn dz/ob/sc/rs, value "r" = roll D8 (1-2 -> 1 ... 7-8 -> 4). skScenario writes g.scn, g.scnTxt, g.zones (skZones), g.rsvMode = rs-1, places fixed statics and queues g.oq ({side, dyn, own}); first placer random.
- Zones are rects or triangles (skPoly). dz3 triangle reading is a guess (corner to 42" along long edge, 30" along short edge); dz3/dz4 randomly mirrored. dz4: each side has two 24x12 corners and must deploy into the zone with fewer of its units (skDeployZoneOK).
- Phase "objs": skObjNext lets the AI place its own items (all of them when g.auto), then the player taps (skObjCheck, float objgo, toolbar autoobj). skBeginDeploy holds the old Recon Roll code. skAIObj relaxes the 9" gap to 6 then 3 if nothing fits.
- Scoring skScoreRound: sc1 3/5 VP; sc2 most Pin markers tests Nerve or -1 VP (tie: no test, guess); sc3 +3 VP per deployment zone for most Unit Strength wholly inside; sc4 kill points via u.deadR (skDead in every removal path) and objectives from Round 3 (inactive 1 VP). Dynamic objectives flip in skEndPhase2. skWinner breaks VP ties on Unit Strength (g.tb).
- AI: skScorePos weights inactive Dynamic objectives 0.35 and sc4 objectives 0.4 before Round 3.
- Tests: soak7/8/9 handle phase "objs"; /tmp/skt6/fx5.js checks every dz x ob combo (units wholly in zone, 5 objectives, gaps); /tmp/skt7/ui8.js places an objective by tapping and deploys in each zone type at 1400px and 390px.

## Play AI v1.62: buildings (rules phase 5b)
- Occupancy is by position: skBld(u) = index of the "block" terrain containing the unit centre (cached on u._bx/_by/_bv, g.terV bumps on a collapse). Occupants sit at the building centre; skR returns the building half-diagonal, skR0 the normal footprint, skHt the building Height (6).
- Entering: skMoveCheck sends any target inside a building to skEnterCheck (Infantry/Heavy Infantry/Walker, not Super-Heavy or Fly; empty; bases <= skBCap = 3 per 2"x2" part rounded; farthest base reaches: rect distance + R <= move; not within 1" of enemies; not the building it left this round). Leaving: needs a later round than u.bldR; move distance measured from the building wall (skRectD). skDoMove logs enter/leave and sets bldR / bldOut / bldOR.
- LOS: skLine ignores a building (or ruin) that contains either end point. Shooting: skPlan tinB gives +1 to the damage roll and full visibility; skCoverTer counts buildings.
- Demolisher (w.dem): for each weapon line that hits an occupant, one D8 needing 9-AP; success turns the terrain into ruin with h0 = 3 and removes the whole unit with no saves.
- Assault: skCanAssault blocks vehicles vs occupants; skDoAssault always hindered vs occupants; skMeleeLines Bike -1; loser Nerve +2 when a loser is inside.
- AI: building centres are move candidates for Infantry/Walkers within reach; skScorePos +0.12 x value inside.
- Guesses/simplifications flagged in SK_GENERAL "Buildings, partly" and SK_PARTKW Demolisher. Super-Heavy walkers can't enter (guess). Thunderstomp still flagged.
- Tests: /tmp/skt8/fx6.js (enter, leave rules, Demolisher collapse), /tmp/skt8/ui9.js (enter from the map at 1400px and 390px), soak9 counts enter/leave/collapse.

## Play AI v1.63: building attacks
- skDemAL(u): assault Demolisher lines (Thunderstomp replaces them with 1 AD AP3). skDemRL(u, bi): ranged Demolisher weapons in range of the building wall. skBldAtk rolls every line, then one D8 at 9 minus the best AP among lines that hit; skCollapse turns the block into ruin (h0 3) and removes any occupant.
- Shooting an empty building: shoot phase, tap the building (pv.bldT, float bldfire) -> skShootBld (SH, pinned -1, needs LOS to the centre via skLine, skElig). Assaulting an empty building: move phase, Sprint token, tap it (pv.ba from skBldAslCheck, float bldasl) -> skBldAssault, resolved at once (+1 to hit, ends with a Combat token). Guess: resolved in the Movement Phase, not the Close Combat Phase.
- Occupied: skDoAssault asks (skAsk, cost 0, AI yes when AP >= 2) to set u.atkB; skFight resolves it first, collapse losses count to caused (colB).
- Blast: an occupant counts every base covered when on target; scattered off: one base per template (a.bases x blast), capped.
- Separation with a Super-Heavy: the unit outside the building moves, never the occupant (guess).
- AI never attacks empty buildings (flagged). Tests: /tmp/skt8/fx7.js, /tmp/skt8/ui10.js.

## Play AI v1.64: Battlefield Stratagems
- g.strat = copies of both lists' strat; g.stU[side] marks single-use ones spent. skStr(side) reads them.
- Covert Intel: skBeginDeploy rolls 1 D8 per chance before the Recon Roll, 5+ = 1 VP. Advanced Reconnaissance: skRecon adds the bought dice; g.advR; the Recon winner who used it gets +1 Initiative in Round 1 (skInitB). Quick Thinking: +2 Initiative in Round 1, applied automatically (guess: no reason to decline).
- Take and Hold: skScoreRound records g.tahC (dynamic objectives claimed and scored); after the flip the player gets map buttons (tah:i) on the end-of-round popup for ones now inactive; AI uses it on the first one. skTahUse rolls 5+.
- Bombardment Fire: skBombOK (Command unit, Overwatch token, Overwatch Phase, Round 2+, unused). skPlan o.bomb swaps in the profile (999", 1 AD, AP1, Blast (4), Indirect only, Pinning); float button "bomb"; AI compares it with its normal shots. Simplification: centred on an enemy unit.
- Tests: /tmp/skt/soak10.js (all stratagems bought, counts per stratagem), /tmp/skt8/ui11.js.


## v1.65 Win-rate simulator (AI Phase 3)
- Setup screen section "Win-rate simulator": select #skSimN (20/50/100/200, SK.simN), buttons data-sk "sim" / "simstop". Results in #skSimOut from skSimHtml(SK.sim).
- skSimStart runs one game per setTimeout tick; skSimGame(pl, ol, lvl) is the soak-harness loop (skNew, g.auto, g.ai=[lvl,lvl], phase stepping, guard 6000) and returns winner, VP, points lost, rounds.
- Lists swap sides every game (odd games run skSimGame(ol, pl)). A 200-game mirror match without swapping gave side 1 about 60%, so some side bias remains in the AI or setup; swapping cancels it. Not yet tracked down.
- During a game SK.nosave is set: skSave and skRender return early, window.toast is a no-op. SK.g is restored after each game, SK.run/rq cleared, so a real game is never touched. Stops if the setup panel closes.
- Uses the setup scenario selects (Roll re-rolls each game) and the AI skill select for both sides. Margin shown = 1.96·sqrt(p(1-p)/n).
- Speed: about 0.2 s per game at 1085 pts (200 games ≈ 45 s on the test box).
- Tests: /tmp/skt9/ui12.js (both widths, localStorage unchanged, stop, real game after), /tmp/skt9/mir.js (200-game mirror ≈ 50/50).

## v1.66 Full-screen layout (Ian's plan, phase A of A-D)
- No .sk-top banner. Title and "X vs Y" are .sk-phead at the top of the sidebar; .sk-pfoot at the bottom has "Exit to builder" (data-sk close; the game stays saved for Resume). Setup screen has no banner and keeps its own Back to the builder buttons.
- Tools row on the board: main action, Measure, spacer, Zoom board, "Map only"/"Show info" (data-sk side, SK.hide, saved in localStorage SK_LS+":hide"). .sk-body.noside hides the panel and gives the map the whole width.
- skFull(on): Fullscreen API on open (from the Play AI button click) and exit on close; on touch devices it also tries screen.orientation.lock("landscape"). Failures are ignored (iPhone Safari has no fullscreen for pages).
- Phones: .sk-rot covers the overlay in portrait up to 600px wide ("Turn your phone sideways"). Landscape with height up to 560px: sidebar 300px, compact tools, legend hidden. The stacked layout (max-width 900px) now only applies in portrait (tablets).
- Tests: /tmp/sk10/ui13.js (1400x900, 844x390 landscape, 390x844 portrait prompt).

## v1.67 Save and load match (phase B)
- skExport downloads {kind:"mantic-portal-play-ai", savedAt, game: SK.g} as warpath-match-<you>-vs-<ai>-round-N.json (Blob + a.download). Buttons: sidebar footer "Save match" (data-sk msave), "Load match" and setup "Load a saved match" (data-sk mload) open the hidden #skFile input.
- skImport accepts the wrapper or a bare game object; checks v 1, units, names and known faction ids, else toast "not a saved Play AI match". Clears SK.run/rq/sel/pv, runs skFixLoaded (same fix-ups as Resume), then skKick (saves to localStorage and lets the AI carry on).
- The game is self-contained (unit profiles are inside g.units), so a match loads even if the lists were changed or deleted.
- Tests: /tmp/sk10/ui14.js (save at Round 2, bad file refused, load, play to the end, desktop and 844x390).

## v1.68 Pinned and destroyed notifications (phase C)
- skNotes() runs at the end of every skRender with a game. It compares each unit's state (deadR set = "d", pin = "p") with SK.seen and, for each new pin or death, adds a note to SK.notes (kept 4.5 s, at most 5). Detecting on render means skRun replays and rollbacks never double up. SK.seen is reset in skNew, skImport and Resume, and the first render of a game only records the state.
- Notes show as .sk-notes banners at the top of the board (red 💀 destroyed, amber 📌 pinned, left stripe in the side colour) plus a .sk-ping ring pulsing on the unit. Re-renders keep each note's place in its fade with a negative animation-delay; SK.noteT clears them when they expire. Nothing shows during win-rate sims (skRender returns early).
- Tests: /tmp/sk10/ui15.js (forced pin and kill, re-render keeps them, gone after 4.8 s, a full AI game lists real pins and kills).

## v1.69 Map graphics (phase D)
- Terrain is painted once on a canvas (skPaintTer, 20 px per inch, 1440x960 JPEG data URL) and drawn as one <image> under the SVG. Cached in SK.terImg by a signature of g.ter (type and position), so a building collapsing into a ruin repaints it. Seeded RNG (skRng, skHash of the signature) keeps the look the same between renders. About 100-150 ms per paint. If the canvas fails, the old flat SVG terrain is drawn instead.
- Painted: mottled grass with dirt patches, grass tufts and rocks; woods as an organic patch with shaded tree canopies and shadows; craters with a dark scorched centre and raised rim; ruins as rubble floor with broken brick walls and debris; buildings as rooftops with a drop shadow, parapet, vents and boxes. Building "Cap N" stays as SVG text.
- Units: each base is a shadow, a faction-coloured disc with a shine gradient (#skShineG) and a type glyph from SK_GLYPH (skGInf, skGHvy, skGBike, skGVeh, skGWalk, skGSH, skGFly, chosen by skGlyph(q)), rotated 180 for the AI side. Multi-base units get a faint footprint disc. The name plate moved under the unit (above it at the bottom edge), with token letters inside it; the base count badge sits on the top-right of the footprint.
- Objectives: hex plate with a glow coloured by who holds it (blue, red, green dynamic, dim when off).
- Deployment zones have a dashed edge in the side colour. Grid lines are fainter.
- Tests: /tmp/sk11/ui16.js (every glyph type, desktop, zoom, 844x390 at 2x). /tmp/skt8/ui9.js fails on main too (its lists have no strat field since v1.64), not this change.

## v1.70 Full-width map with top and bottom bars (replaces the v1.66 sidebar layout)
- Ian (16 Dec 2026): the map fills the screen left to right, with a banner on top and one at the bottom; the bottom one shows the round, the phase and whose turn it is. On a computer it should not go browser full screen by itself, but have a button for it.
- Game layout: .sk-game = .sk-tbar (names, VP, main action from skToolMain, Measure, Zoom/Fit, Full screen, Unit info, Exit) + .sk-body (the board fills it; the SVG is 100% x 100% with meet) + .sk-bbar (Round, skBarPhase, skTurnTxt coloured by skTurnSide, legend on wide screens).
- The space around the 6x4 table is filled with a tiled grass texture (skTile canvas, pattern #skSurrP, a rect from -120 to +120 around the board) and a dark frame, so the map reads as filling the screen without cropping the table.
- The unit info panel is now a drawer that slides over the right of the map (SK.side, localStorage SK_LS+":side", closed by default); Save match, Load match and Exit to builder are at its bottom.
- Browser full screen: only automatic on touch devices (pointer:coarse, with the landscape lock); desktop uses the top-bar button (data-sk fs). fullscreenchange re-renders the label.
- Tests: /tmp/sk11/ui17.js (1400x900, 1920x1080, 844x390: bar and board sizes, bottom bar text, drawer, full screen button).

## v1.71 Settings menu
- Ian: no Zoom button; Full screen, Exit, Save match and Load match live in a "Settings" dropdown at the top right; Save/Load are no longer in the Unit info drawer.
- Top bar: names, VP, main action, Measure, spacer, Unit info, ⚙ Settings (data-sk menu, SK.menu). .sk-menu is rendered inside .sk-game (not the scrolling top bar) at top right.
- skClick handles the menu first, before the pending-popup check, so it works while a choice popup is up. Any click outside the menu (board, float, other button) only closes it. Load match removes the menu node instead of re-rendering, because re-rendering would replace #skFile before its change event fires.
- Tests: /tmp/sk11/ui18.js (no Zoom, no Save/Load in drawer, menu items, save, load, full screen, exit, outside click closes; desktop and 844x390).

## v1.72 Refresh, version notice, map zoom (plan phase 1 of 7, 16 Dec 2026)
- Ian's plan: 1 refresh/version/zoom, 2 Updates section + options into Settings + banner VP/CP/Initiative, 3-6 implement every rule in the "Not in this mode yet" list (A transports/reserves/buildings, B army/orders/stratagems/unit rules, C scenario guesses vs rulebook + zone choice, D base-by-base pile-in and coherency), 7 remove that list from Unit info.
- Refresh: skOpen sets localStorage SK_LS+":open", skClose clears it. On window load, if set (and the Play AI button is visible), skOpen() runs and a saved game is resumed with skResume() (shared with the Resume button). The game itself is already saved by skSave on every step. Browser full screen can't be restored after a reload (needs a tap).
- New-version notice: src/vcheck.html (style + script) is injected by build.py before </body> in index.html and every wiki page, with __VNUM__ = version.json v. It fetches src/version.json (no-store) 4 s after load, when the tab becomes visible and every 5 min (at most once a minute), and shows a bottom bar with Refresh / Later when the served version is higher. Does nothing on file:// or when the fetch fails (e.g. the project-files copy).
- Zoom: SK.view {x,y,w,h} drives the SVG viewBox (skVB; null = whole table). Wheel zooms around the cursor (skZoomAt), two-finger pinch zooms around the midpoint, one-finger/mouse drag pans while zoomed (more than 7 px counts as a drag; SK.dragT makes skBoardClick ignore the click that ends a drag). skApplyView updates only the viewBox and re-places the floating popup (no full render). Min width 10". "⟲ Whole table" button bottom-left resets. touch-action:none on the board SVG. The old Zoom state (SK.zoom) is gone.
- Tests: /tmp/sk12/t1.js (local http server with version 9.9: notice shows; wheel, pan, pinch, reset, reload resumes the match; desktop and 844x390). /tmp/sk10/ui14.js is obsolete since v1.71 (Save moved to the Settings menu; ui18 covers it).

## v1.73 Settings options, Updates, banner (plan phase 2)
- skMenuHtml renders the Settings dropdown: Full screen, Save, Load, Options (checkboxes mixed / fast / show0 / show1, handled by skChange as before), Info (Updates, Rules not in yet), Exit. SK.menu is true, "updates" or "rules"; "‹ Settings" (menuback) returns. Clicks on checkboxes inside the menu pass through to skChange and keep the menu open.
- SK_UPDATES (version, date, text) and SK_PLANNED feed the Updates panel. Add a line to SK_UPDATES with every Play AI release, and update SK_PLANNED as phases finish.
- "Rules not in yet" lists SK_GENERAL (moved out of Unit info, where it used to sit with the options). Plan phase 7 removes the list once phases 3-6 have implemented them.
- Unit info no longer has the VP/CP/Initiative score box, the options or "End this game" (data-sk quit removed). The top bar now shows VP, "CP you · AI" and "⚑ Initiative: You/AI" (rolls removed in v1.74).
- Tests: /tmp/sk12/t2.js.

## Play AI v1.74: transports and reserves (rules phase 3a)
- Counter-assault: skCAT(u) returns the transport when a held passenger sits in an alive transport that is engaged. skHeldCan lets such passengers act in the Movement Phase only; skElig also lets an Overwatch-token passenger act then (guess: the rulebook says "when it activates", and Ian's split order puts Overwatch after Move). skHeldCheck refuses a normal disembark; skHeldPV with a tapped enemy that is in tr.eng gives pv.ca; skCASpot rings the enemy at contact distance (skPlaceCheck with assault: e); no room means it must stay aboard (rulebook). skDoCA unholds, sets tok ["C1"], links eng both ways, disR, copies transport pin. AI (skAIDis) counter-assaults when melee EV with C1 beats 0.6 x the return EV, else stays aboard.
- Command units may board (rulebook only limits to Infantry and Heavy Infantry). Fliers: units only start aboard, never enter during the game; this was already how it worked, the guess text was dropped.
- skFit(u, f) tries the unit with hb, hb-1 ... 1 bases; skFitLose removes the rest and counts the points lost. skEmerg uses it with skSpotNear; skDoOrbital no longer backs the scatter off; it fits around the template point with skOrbSpot (footprint centre within skR + 1.2" of the point, 1.2" being the template radius guess used elsewhere). Nothing fits: unit and passengers destroyed. A transport that loses bases on landing also loses passenger bases over its new Capacity.
- Top bar: Initiative shows only who has it (Ian, 16 Dec 2026); the roll stays in the title tooltip.
- Tests: /tmp/sk13/t3.js (counter-assault AI and player paths, Command boarding, Orbital base losses), soak /tmp/skt/soak11.js.

## Play AI v1.75: buildings (rules phase 3b)
- Footprints: skFootR(A) is A.rect or the building A occupies; skFootD(A, B) measures circle-circle, rect-circle or rect-rect. skGap = skFootD, so range, LOS distance (skLOS d and contact), Command Radius, Nerve auras use the building's outline. skGapC(x, y, R, e) does the same for a circle at a point (skPlaceCheck, skMoveCheck 1" rule); the "move passes within 1\"" test uses skSegRect against an occupied building. skR(u) is still the half-diagonal for drawing and AI heuristics.
- skContactPts(t, R, ox, oy): contact positions around a target, sampled along the building perimeter (0.5" steps plus corners) when it is inside one, nearest to (ox, oy) first. Used by skAssaultSpot and skHeldAssaultSpot.
- Empty-building assaults: skBldAssault only moves the unit and sets u.bA / u.bAR (C token). skBAP(u) makes it Close Combat eligible (or Combat Phase with Rulebook Combat Phase on) and not shooting eligible; skDoFight calls skBldFight, which attacks (AS-1 to hit) unless the building has gone or been occupied meanwhile (attack lost, guess).
- AI (Tactical only, g.ai[side]): skBldWorth scores an empty building by enemy Infantry/Walkers within 12" and objectives within 4"; skAIBldPick needs a score over 4. Shoots one when it has no unit to shoot; Sprint-assaults one with assault Demolisher when its move plan gains under 3. Guess: the AI wrecks buildings to deny cover near your infantry.
- Consolidation: skConsolCheck allows the normal 3" move, or moving into a building the unit touches (contact 0.3") with no distance limit, using skEnterCheck (type, Capacity, 1" from enemies). The AI tries building centres with +3 score.
- Deploying: skMoveCheck with deploy routes a point inside a building to skDepBld: Infantry/Heavy Infantry/Walkers only (never Vehicles, rulebook), unoccupied, Capacity, building wholly inside the zone being filled. skDeployOne adds building centres with +3. skTerrain now lets a building sit wholly inside a deployment zone (still not straddling the edge).
- Sections (optional rule, setup "Large buildings"): SK.setup.sec "1" splits buildings of 30 sq in or more in half along the long side; halves share t.sec. Each half is its own building (Capacity, collapse, LOS). Moving to the next half is a normal enter move. skSecAdj(u, t): units in touching halves of one building; skAssaultSpot returns the attacker's own spot (c.sec) so it assaults without leaving its section (Hindered as for any building).
- Tests: /tmp/sk13/t4.js (deploy check, sections, long-side range, pending assault and fight, AI worth, consolidation), soaks /tmp/skt/soak11.js, sA/sB.js compare main vs new build.

## Play AI v1.76: Rules B (rules phase 4)
- Contagion: a base is only added to a unit whose footprint with one more base still passes skPlaceCheck (option eng skips enemies it is already engaged with) or, in a building, fits its Capacity. Unplaced ones are reported.
- Nerve tests after a lost assault: every unit's own modifier (Unnerving Presence, Safety in Numbers, +2 only for the unit defending a building); the tests are taken with the best one and the log names the unit (rulebook: the loser removes bases from any unit, so the loser would pick its best unit; guess).
- Quick Thinking stratagem (+2 Initiative in Round 1): the player turns it on with the "Quick Thinking +2" button next to Reveal (g.qt0); the AI and the simulator always use it.
- End Phase orders: g.eq default [0, 1]. When you hold the Initiative and both sides have End Phase orders available, step "endord" asks on the map (eofirst / eosecond, skEndOrd). The AI with the Initiative lets you declare first.
- Bombardment Fire: skBombPt(a, x, y) picks any point (button "Bombardment on any point" then tap; the target-float button aims at that unit's centre). Targeting Die scatter (D8 1-3 hit, else 3,3,4,5,6"), first template touching the edge removes the attack; three more templates edge to edge (2.4" from the first), random direction, or the best direction on a hit result; templates touching an edge are removed. Each unit touched (any side, engaged or not) is attacked through skShoot with o.bombPt and o.bombDice = templates touching x (3 small / 2 medium / 1 large bases, 1 in a building). Template radius 1.2" is the same guess as elsewhere. Templates are drawn as g.fx "tpl".
- AI Battlemancer and the Quick Thinking Strategic Order (skAIUnitRules): A/O token switched to S when an assault plan exists; S switched to A when the move gains little and an enemy is already in range. Battlemancer needs 3+ CP, Quick Thinking its cost + 1.
- Weapon Master: one Yes/No popup per target, best first, up to five ("No" offers the next).
- Corrosive: the End Phase die must beat (be higher than) the Armour value.
- Checked, no change: Energise already uses skSV, which includes Save Auras. Quick-fix bases removed in the End Phase cause no pin test (pins come from losing half in a single shooting attack, and the End Phase removal is not one); a Quick-fix unit still covers itself when its type is listed ("a friendly Unit" read as including itself; guess).
- Tests: /tmp/sk13/t5.js, t6.js (Quick Thinking toggle, point Bombardment flow, End Phase order popup), soak /tmp/skt/soak14.js (stratagems on).

## Play AI v1.77: Overwatch auto-skip
- Ian (16 Dec 2026): in the Overwatch Phase, units with no shot should not wait for "Do nothing". skOWIdle() lists your eligible units that are not engaged, can't call Bombardment and have no enemy skPlan can hit. skKick schedules skOWSkip (250 ms) on your turn, which logs the skip and calls skHoldFire (O becomes C for the Shooting Phase). With the Initiative, the Go first / second popup is skipped when all your Overwatch units are idle (the AI goes first). Not in AI-vs-AI (g.auto). Test /tmp/sk13/t7.js.

## Play AI v1.78: Rules C (zones, Reserves when no units in play)
- Recon Roll winner chooses the zone (rulebook p.57). Player wins: g.step "zone", map popup zkeep/zswap (skZonePick). AI wins: skAIZoneSwap scores objectives nearer its own zone plus cover terrain (woods, ruins, buildings) within 8" of the zone.
- Swapping zones is done by moving the table, not the zones, because a lot of code assumes side 0 at the bottom: skZoneSwap rotates terrain and objectives 180 degrees, or mirrors left-right for Deployment 4 (corner squares, whose zone 0 is already point-symmetric). skDeployAll picks "keep" if a test skips the popup. Clicks, rsv/aboard, place and autodep are blocked during the popup.
- skRsvForce (end phase): at the end of Round 2 or 3 a side with no alive units and Reserves left gets g.rsvMust[side] = next round; Reserves still held at the end of that round are destroyed (skRsvDeadline(side)), then skWipeCheck. Round 4 deadline unchanged.
- Checked against the rulebook, now confirmed: Opposite corners triangle 42"/30"; odd objective placer is rolled (even counts: who starts is not stated, kept random); Pin-marker scoring has no test on a tie.
- Tests: /tmp/sk14/t8.js (popup, swap, AI choice), t9.js (Reserves rule). /tmp/sk13/t5.js can flake on phone when the Bombardment popup covers the test's tap point.

## Play AI v1.79: Rules D, list removed
- Rulebook p.31: only bases in base contact, or within 1" of a friendly base in contact (support), roll assault dice; pile-in fills the free spots. Units are one token, so skFightB(a, t) caps fighting bases at 2 x the number of a's bases that fit around t's edge (2*pi*(skR(t)+d/2)/d). skMeleeLines uses it; the log notes it when bases are left out. Probe (/tmp/sk14/fb.js): with Epic unit sizes (max 6 bases) the cap never triggers, which matches the table (6 bases fit round one infantry base).
- Coherency holds by construction: every unit is placed and moved as one group (skR0 footprint), passengers too.
- Ian was offered a decision card: count fighting bases (done), full base-by-base model (big rebuild of movement, drawing, LOS, AI), or leave as is. If he picks base-by-base, that is a new multi-phase plan.
- SK_GENERAL, the Settings "Rules not in yet" panel and the setup-screen warning line are removed. Per-unit flags (skFlagHtml: keywords and special rules not applied, simplified ones) stay.

## Play AI v1.80: layout (Ian 16 Dec 2026)
- .sk-game .sk-body is a flex row: aside.sk-left (skLeftHtml) + .sk-board (flex 1, svg meet). skLeftFit() sets --skl = clamp(240..440px desktop, 170..300px when height < 520) of the width left over after the table at full height; called on every render and on window resize (resize also re-renders, debounced, unless 3D dice are open).
- Box 1: SK.info else SK.sel unit: skPic, stats, skConds (orders, pinned, assault, moved/sprinted mvR/sprR, shot shR (new, set in skShoot), fought asR/g.fought, building, hover, resilience, bases lost). "Full card" opens the drawer.
- Box 2: skToAct: deploy = skOff(0) (tap enabled for skDeployable), tokens = all your units, move/overwatch/shoot/fight = skElig(0) (enabled only on your turn). Buttons use data-sksel (now also clears SK.info).
- Box 3: last 150 log lines, newest first. The drawer keeps its own log too.
- Pictures: skImg(u) looks up FAC unit img by name (cached in u.p.img, also for old saves); skPic uses the -150x150 thumbnail with full-size fallback, scaled 1.45 since Mantic photos are small in frame; with no picture the type glyph from SK_GLYPH (svg use of the board's defs) shows. Monsters use the glyph of their unit type (Walker/Super-heavy).
- Dice: skRoll takes pr = [attacker, defender] (either may be null); rq items keep ids; skRollPics builds the html; app.html play3D calls showPics(w.pics) per wave (.r3-pic.att/.def; top corners on desktop, bottom corners on phones so the dice rows stay clear).
- Tests: /tmp/sk14/shot2.js, shot3.js (layout screenshots), dice.js (routes three.js from the npm package to test 3D dice offline).

## v1.83 Overwatch skip for no-ranged units
- skBeginPhase("overwatch"): for each side, units with an O token, not engaged, !skQ(u).ranged and !skBombOK(u) swap O for C before skElig runs, so they are never waited on or offered. Same token result as holding fire. Test: /tmp/sk14/ow2.js.

## v1.84 Shooting skip
- skBeginPhase("shoot"): units not engaged, not in a building assault (skBAP), with C/C1 and !ranged lose the token (both sides), one log line.
- skHasTgt(u): ranged and any skPlan ok, or (shoot) an empty building skBldShotCheck ok; overwatch also skBombOK. skOWIdle covers overwatch and shoot (excludes engaged, pwl, BAP).
- skKick auto-skips (skOWSkip, logs "no target"/"no ranged weapons" then skHoldFire) only when every skElig(0) unit is idle, so idle units never burn turns before a unit that can shoot; skBeginPhase skips the go-first popup in the same case.
- No command option moves a unit before it shoots in the Shooting Phase (Move It Soldier! comes after a shot), so none is checked. Tests: /tmp/sk14/sh.js, sh2.js.

## v1.85 Map Legend
- Settings Info "🗺 Map Legend" (data-sk mleg) sets SK.legend; skLegendHtml renders .sk-legmod over .sk-game with mini SVG swatches that reuse the map classes (sk-halo kX, sk-rng, sk-objr, sk-wood...), so colours stay in sync. Close: ✕ (legx) or a tap outside .sk-legbox. Terrain wording follows skTerFor/skCoverTer/skLOS. Old .sk-legend strip and CSS removed. Test /tmp/sk14/leg.js.

## v1.86 Real bases 1
- u.fm ("group" default, "line", "col"), u.fa facing angle, u.bp = base offsets from the unit centre. skFormOff(n, d, fm, fa) builds them (hex blob for group; spacing d + 0.25"). skBp(u) regenerates when the count differs. skBasesAt(u, x, y) gives absolute bases; skR0 envelope radius from offsets.
- skExact(u) = line or col: distances use base pairs (skBBD, skPtD, skGapU), skFootD/skGapC exact; move and place checks test every base (skMoveCheck/skPlaceCheck, skDeployZoneOKB). Formation change: skFormMoveD = biggest single-base displacement from u.bp0 must fit the move allowance.
- UI: skFormBtns (Group, Line, Column, Turn) in the move float, action list, deploy list and place float. skFormSet keeps SK.fmP pending until the move is done; skFormRevert on stay/unselect/other unit. Line faces the enemy (perpendicular), Column points at it.
- Casualties: skBaseRemove takes the base farthest from the centroid and recentres.
- Drawing: exact formations get per-base order rims; selection is a capsule path around the farthest base pair; base count badge sits by the top base; name tag under the lowest base.
- Guesses (flagged to Ian): AI always uses Group; Group distances still use the envelope circle (within about 0.3"); path checks within 1" use the envelope; Quick-fix rebuilds the formation; changing formation counts as movement for the base that moves furthest.
- Tests: /tmp/sk14/t10.js, form2.js (screens in /mnt/project-files/screens/bases-*.png).

## v1.87 CP questions in the dice roller
- skRunGo passes the thrown ask to skPending(side, cb, ask); play3D("sk", {ask}) fills .r3-ask (title, question, "You have N CP left. You can re-roll up to M dice.", Yes/No buttons data-r3a) and hides Confirm, Hide rolls and the summary. A button sets R3.askAns and closes; skPending's go() calls skFOAnswer(ans). Closing any other way (Enter, Esc) falls back to the map popup. skFO passes n (dice re-rollable) in the ask. If no dice are shown (3D off, rolls hidden), the map popup is used as before.
- Scout: skScoutOpts requires u.x >= 0 and !skHeld(u) for both Scout and The Sight. Ian's "asked to skip with no Scout moves" was not reproduced (player with no Scout units is already skipped); guess was units off the table.
- Tests: /tmp/sk14/fo.js (3D dice via local three.js), sc.js, sc3.js.

## v1.88 Real bases 2 (per-base LOS and cover)
- skLOS(a, b, pa, pb): units in buildings use the old 3-line skLOS3. Otherwise skLOSB builds pb = {st[i][j] 0 clear / 1 partial / 2 blocked, dd[i][j] base edge distance, covT[j] terrain cover, nA, nB}: from each shooter base centre, three lines to each target base (centre and both sides at 0.8 r). Results cached in SK.losC keyed by unit ids, positions, bases and formations, cleared when any unit position/base count/terrain (g.terV) changes.
- skLine: intervening Line/Column units block per base (r + 0.15, covers the gaps); Group units still use 0.85 of the envelope ("gaps between bases block" in the rules).
- skCovB: rulebook majority rule. Eligible shooting bases see a target base within range; a shooter base counts the target as in cover if more than half of the target's bases are partial, blocked or in cover terrain from it; the unit is In Cover if more than half the eligible shooters do. Ties = not in cover (guess; the rulebook says roll a die when unclear).
- skFireB: bases that fire each weapon (sight + range, indirect ignores sight). Dice = firing bases x AD. skEligB: target bases in sight and range; plan.elig = union over kept non-Blast weapons; plan.cap = elig length. skRemove(u, n, elig) -> skBaseRemove picks the farthest-from-centre base among eligible ones.
- skBlastB(a, t, T, rnd, pb): 60mm templates (r 1.18"). First template centred on the visible target base covering most bases (not touching the table edge); each extra template edge to edge (2r): Targeting Die 1-3 best of 12 directions, else one of 8 random directions; edge-touching extras removed. Planning (rnd false) assumes best placement (optimistic for the AI). Blast casualties limited to covered bases. Only the target unit is rolled against (other units under templates are not hit, as before: flagged).
- Aim preview: green ring on target bases that can be hit, red dashed on the rest (.sk-tgtb). Legend updated.
- Performance: soak of 8 AI games 17s -> 41s. Tests: /tmp/sk14/los.js, bl.js, aim.js, /tmp/skt/soak15.js (random Line/Column formations).

## v1.89 Real bases 3 (assaults and pile-in)
- u.fm "free": arbitrary base offsets in u.bp (set by skSetBases, which recentres u.x/u.y). skExact includes it.
- skInB(u): per base 2 = touching an engaged enemy base (edge gap <= 0.12"), 1 = support (within 1.01" of own contact base), 0 = neither. skFightB uses this count when both units are outside buildings (old slots estimate otherwise).
- skPileAuto(u, foes, budget, orig, keep): bases sorted by distance; each tries 24 contact spots around every enemy base (prefers enemy bases with fewest attackers = unengaged first), then support spots, then straight toward the enemy. keep=true leaves bases already in contact. Used by skDoAssault (budget = Sprint, +3 Unnatural Sprinters, +Advance Narcotic Frenzy) and by the AI pile-in (budget Infinity, rulebook: pile-in ignores Speed).
- Player assault: after skDoAssault, g.step "pile" with g.pileM {id, t, ob (start bases), bud}. Any base can be moved; limit = distance from the nearest start base (guess, bases are not tracked one to one through Overwatch casualties). Done needs at least one base touching the target.
- Pile-in: skFight collects engaged units with bases out of contact (skPileOK: no buildings, not BAP). Player units -> g.pile; AI units pile at once, or after the player's (g.pileAI) when the player has the Initiative (rulebook order). skDoFight / skPhaseDone0 enter step "pile" before "consol"; skAfter2 parks on it; skPileDone -> next unit, AI piles, consol or skConsolDone. Auto-play loop auto-piles.
- skPileSpot snaps a tapped point to the nearest free contact spot within 1.6"; otherwise a free point within 1" of a friendly contact base (support). skPileView zooms SK.view to the engagement (restored after, SK.pileV0); g.pileS stores the Undo state. Float popup uses f.edge (top or bottom of the visible board, away from the fight); skFloat now treats the visible board bottom as the limit when zoomed.
- Map: .sk-pileb rings (yellow dashed = must move, green = in contact, white = picked); order halos, range circles and base-count badges hidden for the units in the pile-in.
- Guesses: coherency not enforced; pile-in paths not checked against terrain (only the end spot); the AI always uses Group formation; Overwatch fires before you adjust your charging bases.
- Tests: /tmp/sk15/as.js, ui.js.

## v1.90 AI difficulty
- SK_DIF {e,n,h}: [name, mistake rate, blurb, brain]. Easy = Basic brain (g.ai 0) + 40%; Normal = Tactical + 20%; Hard = Tactical + 5%. SK.setup.dif (default n); g.err[side], g.dif, g.eSeed. Old saves without g.err make no mistakes.
- skErr(side, kind, key): deterministic hash of eSeed/round/phase/actN/side/kind/key, so skRun replays give the same answer. Never for the player's side unless g.auto.
- Mistakes: tok (skAITokenE picks another allowed token; used for AI token setting and the simulator, not for Cunning evaluation), asl (skip the best charge or charge a random worthwhile target), mv (random legal move candidate instead of the best), sh (random valid unit/target pair), so (skTac flag 9 false = forgets Strategic Orders that activation).
- Measured (16 games each, sides swapped): Hard vs Easy 12-4 (VP 473-207), Normal vs Easy 12-4, Hard vs Normal 8-7-1. Test: /tmp/skt/dif.js.

## v1.91 Coherency and terrain on charges and pile-in
- Rulebook Coherency (P17): each base within 1" (edge gap) of another in one chain, all within 6" of all others; Fliers 3" chain (Fly keyword). skCoh(P, link) -> {ok, why, main, comps, far}; skCohL(u).
- skFormOff Line/Column fold into ranks of per = floor((6+d)/sp)+1; falls back to Group if still not coherent. Checked every unit in the data: all formations coherent.
- skCohFix(u, P, S, lim, free, seed): moves bases outside the main component (component with a contact base when seed given) to a free spot 0.25-0.95x link from a main base, inside 6" of the rest, path not blocked, within lim. Called at the end of skPileAuto.
- skPathBlk: straight path of a base crosses impassable terrain (skSegRect, pad r*0.9). skPathDiff: start, end or path in difficult terrain. skPileAuto(..., bdiff): a base whose path crosses difficult terrain is limited to bdiff (Advance, +3 Unnatural Sprinters; none for Burrowing Attack). Pile-in has no distance limit so difficult terrain only matters for charges. Guess: paths are straight lines (the rulebook allows curved moves).
- Player placement: skPileSpot rejects blocked paths and uses the difficult limit (g.pileM.bdf, measured from the nearest start base). skPileDone warns once if the unit is out of coherency (SK.cohW), second Done accepts (for when no legal spot is left).
- skBaseRemove picks, among eligible bases farthest-first, the first whose removal keeps coherency.
- skDoMove: a "free" unit out of coherency regroups to Group as it moves.
- Tests: /tmp/sk15/coh.js, maxb.js.

## v1.92 Free placement and Surrender
- Formation button "✥ Free" (u.fm "free"); Turn hidden for free. skFreeStart(u) sets SK.fe {id, dep, s0, pb}, zooms (skFreeZoom, SK.feV0 restore). Move phase stores bp0 as start bases.
- skFreeTap: tap base picks it (SK.fe.pb), tap ground moves picked base or shifts whole unit. skFreeTry checks overlaps, skMoveCheck (deploy zone or per-base move), skPathBlk from bp0. Invalid gives a toast.
- skFreeDone: coherency (skCoh) plus skMoveCheck; deploy calls skPlaced; move restores u.x/y to s0 then skRun(skDoMove(u,tx,ty,{d})). Popup via skFloatSpec edge:1 (Cancel fex, Place/Move fego). Rendering: .sk-fstart start circles, .sk-fline paths, pileb rings. Range rings hidden while SK.fe.
- Guesses: Free mode can't enter buildings directly (use normal move); coherency only checked at Done.
- Surrender: Settings "🏳 Surrender" (msurr) when phase not over, confirm float (surrno/surryes). skSurrender sets g.surr=0, phase over, log line; skWinner returns 1 when g.surr===0.
- Tests: /tmp/sk15/free.js (desktop), free2.js (phone).

## v1.93 Drag to move
- skZoomBind pointerdown: skDragUnit(ev) returns an own eligible unit under the pointer (move phase, my turn, no step, no SK.fe/meas/run/menu, not held, not teleporting, actU respected). Then SK.drag {id, pid, x, y, moved, pv} with pointer capture, no pan. A second pointer cancels it.
- skDragMove: after 7px, pv = skMovePV(u, enemy hit or null, p); draws #skDragG straight into the live svg (no skRender while dragging): path line, ghost bases (.sk-dragb), footprint ghost, label "d / max" (.sk-dragt), red reason line when not ok. Font size 15 screen px via getScreenCTM. Label goes below the ghost when moving down, above when moving up.
- skDragEnd(drop): removes the overlay, sets SK.dragT so the click is ignored, sets SK.sel and SK.pv (plus building-assault ba like a tap) and renders; the normal confirm popup follows.
- SK_PLANNED empty shows "Nothing planned right now."
- Test: /tmp/sk15/drag.js (desktop and phone).

## v1.94 Buildings (Chapter 10 check)
- skBldPos(t, n, br): grid of base positions inside the building rect (squeezes and overlaps if they don't fit; rulebook puts extras off table, we keep them on the roof visually).
- skRRect(t, r): rounded-rect path offset r from a rect. Used for range/move rings, status halos and selection ring of an occupant (rngFor ring(), R = t.h/2 so labels sit above the rect). Move rings hidden when u.bldR === round.
- skEnterCheck: every base must reach: max over bases rectD(t, base)+r. Also refuses entering another building in the round it entered one.
- skMoveCheck leaving: d = max over new bases rectD(old building, base)+r (guess: base starts touching the inside edge).
- skLOS3 (any side in a building) now samples 9 points of the building (corners, edge mids, centre) or the unit's real bases, best line per target point; vis 0..3 by fraction seen; cover always when the target is in a building. Now cached through skLOS.
- Consolidating into a building sets bldR (player consolgo and skAIConsol).
- Card AR shows +1 and HT shows 6 with a "bldg" tag (sk-bldst).
- Test: /tmp/sk16/b1.js, b2.js.

## v1.95 Move areas
- skMoveArea(u, mx): 120 rays, 0.25" steps, skMoveCheck(u, point, {max: mx, dcap: true}). A ray stops at reasons matching /Too far|Blocked|passes within|Off the table|can't leave|Can't enter and leave/; end-only failures (friendly too close, enemy 1" at the end, occupied building) let it continue. Outline point = farthest step before the stop + R (unit footprint).
- Unit in a building: rays start where they leave the rect; "Blocked by a building" for its own building is ignored while within skIn(t, R*0.9+0.3).
- Cached in SK.maC by unit, mx, round, terV, unit-position signature and building flags. rngFor draws a path (class sk-rng, sp for Sprint) and puts the label at the top point; falls back to circles if null.
- Legend rows updated.
- Test: /tmp/sk16/m1.js, m2.js.

## v1.96 Fire area
- skFireArea(u): 144 wedges, 0.5" steps out to q.maxR (from footprint edge; from the building rect for occupants). A point is visible if skLine from any source point (unit bases, or 9 points of its building) to the point gives < 2, with target height 2 (guess: infantry). Visible runs per wedge become annular-sector polygons (fill path .sk-fira) plus outer/inner edge segments (.sk-firl). Cached in SK.faC by unit, terV and unit-position signature.
- Returns null (full dashed circle) when the longest weapon is Indirect. Label adds "(line of sight)" when anything is hidden.
- Legend row updated. SK_PLANNED empty.

## v1.97 Fire area from the rulebook
- Rulebook (Overwatch, Blast Weapons / Place First Template): Indirect fire ignores LOS but only with an Overwatch token in the Overwatch Phase. skFireArea returns null (full circle) for indOnly longest weapons, or ind with an O token; cache key includes tokens.
- Rulebook (Terrain Height): man-sized unit = Height 2, vehicles 3, medium building 6. So the Height 2 target in skFireArea is the rulebook's infantry, not a guess. LOS block rule (height >= both) and 3-level elevation match skLine.
- Leaving a building: rulebook Moving Units "no part of any base has moved more than the maximum" plus Buildings "footprint of the building as the footprint of the unit" gives rectD(base)+r, as coded in v1.94.

## v1.98 Continuous outlines
- Ian: no broken/dashed lines; one continuous outline warped by obstructions. skFireArea now builds one polygon from 240 rays: radius = first point that is out of range or not visible (visibility polygon; ground visible again behind a shadow is not shown). fill and line are the same path.
- skMoveArea uses 180 rays. CSS: .sk-rng.sp solid pale blue, .sk-rng.fire solid gold with light fill (Indirect full circle). Legend text updated.

## v1.99 Chapter 5 per-base shooting check
- Verified (test /tmp/sk16/pb.js): skPlan per weapon counts firing bases (skFireB: base with a visible target base in range), eligible target bases (skEligB union over weapons), and skShoot removes only from those (skRemove el). Rulebook 7. Remove Casualties: union over all weapons is correct.
- Fixed: reaction fire (Movement Phase "Assaulting a Unit on Overwatch" says resolve the Overwatch fire as normal) used vis 3, no range check and all bases. Now uses skLOS/pb and the range check; Blast and min-range weapons still excluded.
- skLOSB no longer short-cuts when footprints touch (all distances 0, all visible); it computes real per-base pairs.

## v1.113 Merge marker fix
- src/skirmish.css had a stash conflict block (Updated upstream / Stashed changes) from b941eb4 (v1.86). Browsers dropped the three rules touching the marker lines: .sk-legmod (legend window), .sk-fmbar (formation bar) and .sk-tgtb (target outlines). Both sides were real additions used by skirmish.js, so both kept and markers removed.
- Check before each push: grep -nE "^(<<<<<<<|=======|>>>>>>>)" src/*.css src/*.js src/*.html

## Armada rulebook update (v1.116)
- Source: Ian's Armada rulebook PDF, uploaded as three edited exports (pp.1-45 rules and fleet building plus Scenario 1; Scenarios 2-10 and background pp.46-73; background, Basilean/Orc/Empire of Dust/Dwarf fleet chapters and reference sheets pp.74-97). Read with pdftotext. Book page numbers (printed) are the "p" values in armada_rules.json.
- armada_rules.json is now indented JSON. Every rules section has a page ref. New sections: Markers and counters, The wind rose, Ship cards (stats, dice colours), base sizes in Ship sizes, Standard upgrades and Magical upgrades tables (Building a Fleet), Named vessels. The full wind guesses are gone (the book confirms 11 anti-clockwise, 12 swell; sides battle speed, astern full, head-on anchor or tack). Magic, the spellcaster and "squadrons ignore full wind" are not in the book and stay from the v1.2 summary, marked with a hint.
- Scenarios: ten sections (m = number, p = book page) with set-up, rules and victory in new words. Maps are cropped from 150 dpi renders of the book pages (water area found by colour, padded for compass and measurement labels), 480 px JPEG in src/maps/armada-scen<n>.jpg. A section's "img" key is embedded as a data URI by armada_build.embed_scen (figure.armscen); "sc" marks scenario sections so the update script can be rerun. The reader is never printed, so no print rule is needed.
- Keywords chapter is built at build time by armada_build.keyword_chapter: game terms from armada_rules.json "g" ([name, text, page]) and then every ar_desc.json item except crew levels and wizard tiers, with its source in a hint. New ar_desc texts appear there automatically.
- ar_desc.json (now indented) has source "b" = Armada rulebook: all 7 standard upgrades and 8 magical upgrades from pp.42-43 (Lucky Crew, Sturdy Construction, Swivel Guns, Crystal Keel of Retribution, Mind Fog Scroll and Enthral Scroll are new; the others replace vaguer blog texts). The book's fleet chapters are lore only: no ship special rules, captains or fleet upgrades.
- Fleet checks against the book (p.41-42): points, one ship per full 50 points, one main battle ship needed, two support ships each, upgrade limits by size (XL 4, L 3, M 2, S 1, T 0, all matched the data), captains and magic on main battle ships only (matched), one captain, magic items once each. New: only one named vessel [1] per fleet (AR_NAMED types Main Battle Ship and Support Ship; generic ships and forts also carry [1] in the Companion but are not named vessels, a guess). So Ratkin cannot take both Nests.

## Armada rulebook wiki lore and pictures (v1.117)
- src/pn_manual.py adds 25 new Pannithor pages and a "## Armada rulebook lore" section to 47 existing pages, all with page-numbered src. Idempotent. Run it after ar_wiki.py (ar_wiki rewrites ship page text).
- wiki.tpl.html refTarget sends "Armada rulebook" references to the "From the Armada rulebook" or "Armada rulebook lore" section.
- src/pn_manual_img.py <a1f7 pdf> <9bd7 pdf> <f0da pdf> crops 9 pictures from page renders (150 dpi, spreads joined, max 960 px, 720 for single pages) into images/pannithor/ and appends them to pannithor_images.json. PDF page to book page offsets: a1f7 +70, 9bd7 +45, f0da +0.
- Choices: painted fleet photos for Basileans, Empire of Dust, Dwarfs; orc plans sketch for Orcs; battle art for Line of Battle, harbour for Naval History, boarding for Life at Sea, Elf city attack for Assault on Therennia Adar (guess the art shows that city), the "Smash!" photo for Black Tusk. The book's per-ship pictures are grey unpainted renders, so ship pages keep their painted store photos.

## Armada Play AI (planned, 18 Dec 2026)
- Plan in plans/armada-play-ai-plan.md: shared shell pulled out of skirmish.js into play_core.js, Armada rules in a new armada_play.js (prefix ap), nine phases. Nothing built yet.

## v1.118 Shared play core (Armada Play AI phase 0)
- src/play_core.js (prefix pc) holds the parts of the Play AI engine that any game can use: pcHash, pcRng, pcErrH (hash for repeatable AI mistakes), pcFull (full screen and landscape lock), pcVB/pcZoomAt/pcClamp/pcZoomBind (map zoom, pinch, pan and drag hooks on any object with view/drag/dragT), pcDice (plays a list of 3D dice waves through play3D("sk") and calls back on Confirm; waves is a function so it runs after buildAssets).
- build.py injects it at __PLAY_CORE_JS__, just before __SKIRMISH_JS__ in app.html. skirmish.js keeps its sk names as one-line wrappers, so nothing else changed.
- Check: 10 seeded Warpath AI-vs-AI games (Math.random and crypto.getRandomValues replaced by a fixed generator) give identical winners, VP and rounds before and after; zoom and pan checked in the browser.
- The Armada mode reuses the Warpath screen CSS (.sk classes) on its own root.

## v1.119 D10 and D6 3D dice (Armada Play AI phase 1)
- play_core.js: pcD10Geometry builds a pentagonal trapezohedron (ring radius 1, ring offset e 0.105, apex height from the planar-kite formula), 10 kite face groups with UVs laid out per face (apex up), so faceFrames finds each face's up direction. R3.geo.d10vals = [1,3,5,7,9,2,4,6,8,10] (upper faces odd, lower even). Shows 10, not 0 (Armada's natural 10).
- pcDieMats(kind, col) makes numbered face materials for "d10" and "d6" (6 and 9 underlined), cached by colour. PC_DCOL: H blue, L red, C black, IDW green (rulebook dice colours), W white for skill tests, S/A blue/red for your/AI rolls.
- pcDie(kind, v, col, hit) gives a wave entry; app.html makeDie handles kinds "d10" and "d6" (d6 uses the box geometry and the command-dice size and tilt).
- Test: 23 D10s and 6 D6s thrown in one session, each lands on and lines up showing the value asked for, desktop and 844 × 390 landscape. Headless test routes three.min.js to the npm three@0.128.0 file because cdnjs is not reachable from the build machine.

## v1.120 Armada Play AI setup and deployment (phase 2)
- Files: src/armada_play.js (prefix ap, state AP.g saved to localStorage ewp_armada_play_v1) and src/armada_play.css (ap-* map classes; the screen reuses the Warpath .sk layout classes on root #ap.sk.ap). build.py injects them at __ARMADA_PLAY_JS__/__ARMADA_PLAY_CSS__ and src/armada_maps.json as AR_MAPS. The header ⚔ Play AI button shows for Epic Warpath and Armada and opens skOpen or apOpen by game; the Warpath restore-on-load now only runs when the game is Epic Warpath.
- Units are inches, sea 48" × 48", y down, north at the top. A ship is {id, side, cid, fac, crew, nm, lbl, x, y (base centre), a (heading in degrees, 0 = north, clockwise), sp (0 anchored to 3 full), dmg}. Base sizes from the rulebook (T 30×30 mm, S 50×30, M 70×30, L 100×30, XL 125×30). apCorners gives the base rectangle; apOverlap is a separating-axis test; terrain pieces are convex polygons (apTerPoly: islands as rounded squares, sandbanks as 4.8" × 1.9" ellipses, rocks 0.85" radius, harbour 6" × 3.8" land), the same sizes the Map Pack chapter draws.
- Left out of Play AI and named on the setup screen: Fliers, Fortifications and Sea Monsters (no rules for them in the rulebook). All ship special rules, crew levels, upgrades, captains, magic and spellcasters are listed as not used yet.
- Scenario 1 only (Maritime Patrol). Map Pack map picked or rolled from maps marked suitable for scenario 1. Roll-off with 3D D6s (re-roll ties); the winner picks north or south and places first, then one ship each in turn (rulebook p.44). The player's zone is always drawn at the bottom: choosing north point-mirrors the terrain instead of flipping the view (scenario 1 zones are mirror images). The AI picks its zone at random and spreads its ships near its first ship. Initial wind D6: 1-3 west, 4-6 east.
- Player placement: tap in the zone, drag the ghost, ↺/↻ 15° buttons, ✓ Place on the map. A ship must be wholly in the zone and not touch another ship or terrain.
- Ships are drawn as a base rectangle plus a top-down hull in the side colour (squadrons as three small boats), label kept upright. The wind rose sits outside the sea edge the wind blows from, arrow pointing the way it blows.
- Settings: full screen, save/load .json (kind "armada-play"), Armada rules reader, Updates (AP_UPDATES / AP_PLANNED), New game, Exit.

## v1.121 Armada Play AI movement (phase 3)
- Activations by wind order (apTurnOrder): ships sorted by distance along the wind direction, ties by crew quality then a stored random u.tie. Wind each turn after the first from the 2D6 table (apWindRoll).
- Player flow on the map: speed float (Anchored/Steady/Battle/Full, one step per activation), oars/engines pre-turn once per activation, then each step (apDoStep) followed by a turn float (30°/45° buttons, 5° nudges, Straight, Turn). Squadrons (Tiny): pick a point inside a circle of M, rotate 15°, Move.
- apStep handles: start on sandbank test, sandbank evade/cross (D3/2D3/3D3, L/XL aground), shore 2" rule for medium+ (only when the step gets closer to shore), land evade, rocks (no evade), ship evade (+1, +2 if two sizes smaller) else collision (D10 + size difference, +5 at Full, Tiny half). Leaving the table: ship returns at end phase on Steady.
- Guesses: pivot on the inside rear corner; squadron moves in a straight path checked at 0.2" samples; a passed evade lets the ship continue its step; the shore test only fires when distance to shore shrinks.
- AI (apAIPlan): tries every speed with turn sequences, scores collisions/rocks/land/shore (300), sandbank (12, +40 L/XL), leaving table (400), post-turn overlap (200), shore proximity (60), plus position score (range 8+size to the nearest enemy, broadside vs bow by weapons, edge/crowd penalties). Mistakes via pcErrH with SK_DIF rates. Deployment penalises spots with no clear first move.
- Shooting is a placeholder (logged as not built) until phase 4.

## v1.122 Armada Play AI shooting, damage, fire and nerve (phase 4)
- Weapon positions (apPosns): card arcs front→bow, rear→stern, broadside→port and starboard (same weapons each side), all→all-round (squadrons, forts). Crippled ships halve each type, rounding up. Ranges from the rules glossary: H 20", L 14", C 8", IDW 22".
- Arcs (apArc): broadside = strip straight out from the side for the base length; bow/stern = wedge from the bow/stern corners, each edge 30° off the centreline (rules text "spread out at 30°"; guess on the template's exact shape).
- Visibility (apSight): target base sampled on a grid; a sample counts if it is inside the arc and a line from the firing edge reaches it without crossing another non-squadron ship, an island, headland or rocks (sandbanks do not block; guess). No samples = no shot; half or fewer = partially visible (covers both rulebook tests). Range = nearest in-arc point of the target (grid plus perimeter every 0.15") to the firing edge.
- Closest-target rule: list sorted by range; regular/inexperienced may only pick the closest, skipping squadrons and surrendered ships to the next. Veterans may pick any, with a skill test; fail = closest.
- To-hit: every modifier in the rules table; per weapon type the over-10" −1 (not IDW) and IDW −2. Point blank +2 applied to IDW too (table does not exclude it; damage doubling does). Natural 1 misses, nat 10 crits (IDW 9-10), squadrons take no crits.
- Raking (apRake): broadside only, all target corners in the strip, target's facing end within the shooter's base length, and the target's heading within 45° of the line of fire (guess for "straight down the length"). Bow +1 per direct hit after point-blank doubling; stern ×2 (×3 at point blank). Crit damage never multiplied.
- Crits: 2D6 table. 2-3 sails: D6+2 and drop a speed, or +D3 instead of the drop if anchored/grounded (guess: D6+2 always applies). 11-12 sets fire (D3 at once, not again if already burning).
- IDW miss drifts D6+2" in a random direction from the target centre; another ship under the point takes D6 (one hit, no crit; guess), same target = dud.
- Fire as she bears: own activation via "Fire part-way" (stop 1" steps along the straight step, only if no evade/stop; the ship is moved back to the step's real end). Reaction: after the mover's step, turn and shooting, any unactivated enemy with an unfired broadside whose arc holds the mover may fire at −2; that broadside counts as fired for the turn; its crits are applied at the end of the mover's activation (g.pcrit). Player gets a map popup; AI fires when expected damage ≥ 1.2. AI does not use part-way firing yet.
- Evading in a step = no shooting at the end of that step, −1 for the rest of the activation (A.evdAny). Collisions end the activation with no shooting.
- Activation start order: fire test (player chooses All hands +2 or normal; natural 1 without all hands explodes: D10 to every ship within 4", burning ship removed), nerve test (crippled within 10" of a visible non-surrendered medium+ enemy; fail = surrender), grounded ships skip moving but may shoot, then speed (with a Repair button: D6, +2 veteran, +2 L/XL, no shooting).
- AI: shoots every position at the allowed target with the most expected damage (surrendered ×0.15); repairs at ≥30% damage with no enemy within 14"; all hands to the fire if no enemy within 12".
- Settings has Surrender (g.gaveUp); score bar refreshes after every activation.

## v1.123 Armada Play AI boarding (phase 5)
- u.grap = list of grappled enemy ids (apGd, apUngrap, apGrapGroup for the connected group). Grappled ships are anchored, cannot move, shoot, evade or repair.
- Grapple (apGrapCheck → apGrapple): at the end of the activating ship's moves (after its last shooting), enemy within 3" base to base, neither at full speed, no squadrons or wrecks, attacker not already grappled (guess). Skill test; pass = both anchored, apAlign, boarding action at once. Collisions end the activation, so no grapple after one (guess).
- apAlign: moves the smaller ship (defender if equal; attacker if the defender is already grappled; grounded ships never move). Tries both sides facing either way, then end to end; scores distance moved, backward movement, heading change, end-to-end +6. No legal spot = fight where they are (guess).
- apBoard: D10 per Crew Strength (halved round up if crippled or surrendered), 6+ = 2, natural 10 = 4, surrendered −1, +1 for the side with more total crew when one side has more ships in the group. Each ship puts all its dice on one enemy (splitting dice not offered; guess for simplicity). Damage simultaneous; reaching SP by boarding = crewless wreck (u.wreck: stays, anchored, scores as destroyed, blocks movement and sight, not a target). Loser that is crippled tests nerve at −1.
- Ongoing: a grappled ship at activation (after fire and nerve tests) fights on against a chosen partner or disengages (skill, −1 crippled, automatic if every partner surrendered; fail = fight). Pass breaks all its grapples and it moves one step at steady speed; if it left a non-surrendered ship it cannot shoot or repair (A.nosr).
- Shooting into a grapple: skill test first (fail wastes the position), damage split evenly (round up) over every ship in the group, crits only on the chosen target. Closest rule may skip ships grappled with a friend. AI avoids shooting into its own ships' grapples.
- Burning wrecks join the activation order: D6, 2+ sinks, 1 explodes. Any shooting damage sinks a wreck. Grapples with a ship end when it is destroyed or wrecked (guess).
- AI: grapples when its crew beats the target's by 2+ (crippled target counts +1), never surrendered ships; disengages from surrendered partners or when outmatched by 2+.
- Squadron rule not done: a big ship choosing to collide with a blocking squadron (listed in the plan as a safeguard; left out).

## v1.124 Armada Play AI tactics, difficulty, simulator (phase 6)
- Speed: apHitAt/apShoreD skip ships and terrain by bounding circle/box before SAT and polygon distance (t.bb cached, cleared by apMirror). A full AI game went from ~12s to ~2s.
- Tactical move score (apAIPlan): position score − hazards + 2 × estimated shooting (apFireEst: best expected damage per unfired position, taken after every planned step, no line-of-sight check) − 0.5 × threat (apThreat: enemy arcs covering the end pose from their current poses) − 8 if a crippled ship ends within 11" of a medium+ enemy (nerve). Weights picked from AI-vs-AI A/B runs (30 mirrored games: about 17 wins to 5 and twice the points against the phase 3 scoring). g.aiv = [0/1, 0/1] switches the tactical terms off per side for testing.
- Difficulty (SK_DIF error rate, hash-based pcErrH so replays stay the same): wrong move pick (existing), random allowed target instead of the best, skipping a boarding chance.
- Simulator (apSimRun/apSimNext): setup screen, 10-100 games, both sides AI on Hard, deploy-first side alternates, random zone. Runs with AP.nosave so the saved match and localStorage are untouched; progress written straight into #apSimOut. Stop or closing the overlay ends it.
- Still not done: AI firing part-way (as she bears in its own move), AI holding fire for a better later shot, AI splitting boarding dice.

## v1.125 Armada Play AI scenarios, Full Wind, squalls (phase 7a)
- g.scn (AP_SCN names, AP_SCN_OK = playable, AP_SCN_TXT = setup/left-panel summary), g.fw (Full Wind; never for scenario 10), g.svp (scenario VP kept during play), g.wmod (becalmed −2 / swell +1, read by apSt(u,"M"), squadrons ignore).
- Zones: apZoneDef(scn) gives per-side lists of polygons, side 0 always at the bottom; choosing north mirrors terrain as before. apWhollyIn returns the zone index. Vortex corners enforce alternation (a ship must go in the corner with fewer of your ships). Player tap clamps to the nearest zone's box; AI faces the table centre (except scenarios 1 and 6).
- Maps: apMaps(scn) falls back to scenario 1 maps when the Map Pack has none for that scenario. apScnTer adds scenario pieces: vortex "v" (75mm circle, centre, removes map terrain within 6", adds sandbanks at 24,13 and 24,35 when they fit 4" from other terrain; guess), squalls "q" (r 3.5", one per half, random spot 6" from edges, 13" apart; the rulebook lets players place them, the app places them at random; guess). apSolid(t) excludes squalls from collisions/placement.
- Squalls: block line of sight (apBlk) so targets partly inside are partly seen and ships wholly inside can neither see out nor be seen; two ships in the same squall also cannot see each other (guess). Speed cap battle when starting the activation partly inside. Grapple limits for squalls are not done yet.
- Full Wind (apWindRoll table, apCaps at activation): wind source within 30° of the bow = head on, within 30° of the stern = behind (fire-arc wedge, as rulebook). Top speed full/battle; oars/engines always up to battle. Forced drop locks speed (A.lock) and two levels cost D6+2 (sails critical without the speed loss). Head on and moving: tack popup (skill test; pass turns to 31° off the wind, the side clear of obstacles), or one step then anchor. Anchored head on ships can only turn on the spot. AI always tries to tack and scores ending head on −8.
- Vortex: touching it destroys a ship (apHitAt kind "vortex", in moves and drags). Start within 8" (hull to vortex edge) caps at battle (guess: no going back up to full). End phase (apScnEnd, guarded by g.endT so a resume does not repeat it): drag D3" towards the centre nearest first, grapples broken, stops on a ship (collision, no evade) or rocks/land (guess), then D3/D6 damage, aground ships D10. VP for active (not surrendered, not wreck) ships by hull distance. AI: wants 3.4-4" from the edge, −90 inside 3.4".
- X Marks: zones are 15" triangles SE/NW (side 0/1). Wind D6 SW/NE after deployment. Loot u.loot, dug in the end phase; hand-over at shoot start (each step end) when within 1" of a bigger friend (player button, AI hands over from small/tiny ships). Surrender or boarding loss passes loot to the boarding ship; nerve surrender passes it to the nearest enemy (guess). Score: loot on surviving M+ ships plus 3 VP per enemy L/XL and 1 per M/S destroyed, surrendered, wrecked or off the table at the end.
- Storm: wind turns one point clockwise each turn from turn 2 (no roll, so Full Wind becalm/swell never happen here). Squalls drift D10 direction (9-10 re-rolled) D6+2"; one that reaches the edge stops and next turn drifts D10+8" towards the centre. Lightning: D10 9-10 for ships touching a squall, catches fire (apIgnite D3); already burning takes D3.
- Last-turn rule fix: ships off the table are no longer brought back in the final end phase, so "off the table in the last turn" scoring now works.
- Not done yet: scenarios 2, 5, 7, 8, 9, 10; squall grapple limits.

## v1.126 Armada Play AI Treaty and Treachery, Plant the Flag (phase 7b)
- Fixed corner zones (apFixedZ: scenarios 9, 10): no terrain mirror; picking the second zone swaps g.zones (apZoneFor0). Triangles 15" along the south edge, 9" (Treaty) or 12" (Plant the Flag) deep.
- Treaty: phase "emis" before the roll-off, popup lists your main battle ships (no MBS: largest ships; guess). AI picks its MBS with most SP (guess). apStartDeploy places both (apEmisPlace, auto-pick if skipped, e.g. simulator): sterns touching at x 24, hull 6" from the north edge, each facing towards its own corner (guess, rulebook only says back to back). u.emis: apSt M = 4, speed cap battle. Wind fixed south, all ships anchored. Turn 1 (apEmisTurn1 in apBeginTurn, g.emDone): D10 roll-off, steady, one step, turn as far as allowed towards south (skipped if blocked), act = true and all positions marked fired so no as-she-bears either. Escape: apOffCheck off the south edge (apEscOK) sets off.esc (never returns); first one gives g.svp 6. VP for enemy non-emissary ships destroyed/surrendered/wrecked/off at the end: XL/L 3, M 2, S 1. AI: emissary scores y × 1.2 and an escape plan step counts −300 bad (apSimPlan); other ships are drawn to the enemy emissary.
- Plant the Flag: no Full Wind (checkbox disabled), wind fixed north, no change turns 1-3. Harbour is land with no 2" shore rule (only islands have shores). apGale end phase from turn 2: ships not anchored, grappled or aground (surrendered included) in wind order take a skill test or drift 4" downwind keeping facing; ships collide (no evade), rocks/land hit as terrain, sandbanks ignored (guess), may leave the table. Scoring apFlagScore: active ships within 6" (hull to piece) score 2 (MBS) or 1 (others), +1 at the harbour; a ship near the harbour counts there, otherwise the nearest island (guess for the rulebook's declare order). Top bar shows pieces captured. AI: strong pull to pieces (0.8 per inch), +4 for anchoring when already scoring.
- Map 8 rocks sit just south-east/west of the emissaries; an emissary that ends turn 1 pointing at a rock anchors and pivots (AI) rather than hit it.

## v1.127 Armada Play AI Kraken, Hunt the Flagship, Attack Waves, Flotsam (phase 7c)
- Capture the Kraken (2): kraken is unit id "kr" side 2 (AP_KRB stats, apKrSvg), moves from turn 2 in apBeginTurn, damage tallied in g.kt by g.kAtk, scored per full 5 at end phase. Guesses: it deflects up to ±90° round terrain and ignores sandbanks; it cannot be grappled or boarded (flagged in the scenario text).
- Hunt the Flagship (5): roles picked by zone button (south = Attack), AI picks at random (guess). Flagship = defender's largest then dearest ship; +1 skill, nerve re-roll, −1 to grapple it, repairs after firing. Escapes off the east edge (apEscEdge "e"). Guess: 10-turn limit, game ends on loss or escape, otherwise a draw.
- Attack Waves (7): attacker deploys first, every other ship to the reserve (toreserve float button, AI reserves its last ship). Guesses: reserves auto-placed along the east edge; militia shoot the nearest attacker automatically and misses do not drift; defenders escaping off the east edge score by size (apSzVP).
- Flotsam and Jetsam (8): g.fl counters. Guess: pickup is automatic, best counter within 3" at the end of the activation (apFlotPick). Dropped loot on wreck or leaving the table; boarding wins and surrender hand it to the nearest enemy.
- apDepXY puts the deploy popup where it does not cover any zone (scenario 7 zones are mid-table).

## v1.128 Armada Play AI upgrades and special rules (phase 8a)
- apRules(u) builds u.rl once: ship special rules + upgrade names (e.ups keys) + captain (e.cap) + magic item (e.mag) + wizard tier, plus AP_FREE extras (Firebrand: Swivel Guns, Grappling Hooks, Corsairs; Assault vessel: Grappling Hooks; Arhkblash Deelezo: Red Hot Shot). apHas checks it. AP_OK lists the rules the game uses; apNotYet(u) is everything else, shown on the ship box (apRulesHtml) and in the setup fleet check (apFlagHtml).
- Once-per-game items: AP_ONCE name -> key, u.used[key] = turn used. Hex/Mind Fog/Ocarina: game phase "items" at the start of the turn (apItemOpts/apItemsHtml/apItemClick, then apBeginTurn2). Sails of Honeymaze: toggle in the speed popup (A.honey). Enthral Scroll: button per shoot row. Katrina: button on the Ready popup.
- AI (apAIItems): Hex from turn 2 on the biggest visible enemy within 16" (size medium+, skipped about 30% by pcErrH); Mind Fog when 2+ armed enemies within 20" or crippled with one near. Katrina: AI always steps. Guesses: AI never uses Ocarina, Sails or Enthral.
- Guesses: Swivel Guns fire for either ship in the first boarding after a grapple (damage counts as boarding damage). Enthral is once per game (it is a scroll; the text does not say). Enthral only from a position listed in the shoot popup, not as she bears. Bolt thrower adds 1 L die to the bow after crippled halving; its first L die always crits if it hits. Elemental Roar +1 M for any friendly ship that starts its activation within 6". Katrina's free step is straight ahead with no turn. Kindred Bond +1 to all skill tests with another Kindred Bond ship within 8". Headstrong re-roll also covers the boarding-loss nerve test. Advanced Engines +1 on sandbank tests too.
- Not done (8b): Lucky Crew and Master Gunner (re-roll after seeing dice). Vague Mantic-article rules (no numbers) stay flagged.

## v1.129 Armada Play AI Master Gunner and Lucky Crew (phase 8b)
- apFire rolls into D [{t, r, need, bt, hit}], then apFireApply does damage. If the shooter has an unused Master Gunner or Lucky Crew and missed: player gets g.act.rr (float apRRHtml, buttons rrmg/rrlc/rrkeep, apRRDone); AI decides at once (MG when at least half the dice and 2+ miss, LC when every die of 4+ misses; skipped ~15% via pcErrH).
- apDoShots now queues picks in A.pk (apShotNext/apShotOne) so a pause mid-volley resumes. Reaction fire pauses the same way and resumes with apReactNext.
- Not done: Lucky Crew on skill tests and boarding actions (would need a pause inside every synchronous skill test). Listed in AP_PLANNED.

## v1.130 Armada options without rules are hidden
- Ian (19 Dec 2026): remove from the list builder every option or upgrade that has no rules, and keep a to-do list to find those rules before adding them back.
- build.py filters the copy of ar_units.json embedded in the app: any `ups`, `cap`, `mag` or `wiz` entry whose name is not a key in ar_desc.json `items` is dropped. ar_units.json itself is untouched, so the Pannithor wiki and parsers still see everything.
- A ship whose `req` captain is no longer offered in its fleet is hidden too (only Ratkin Gnawclad Skiff, needs Ratkin Warlock).
- Every build rewrites plans/armada-missing-rules.md, the checklist of hidden names and their fleets. To bring one back, add its text with a source letter to ar_desc.json and rebuild.
- app.html cleans saved lists on load: hidden upgrades are removed and hidden captain/magic/spellcaster picks reset to none, so points and the upgrade count stay right.
- Crew levels are all described, so they stay. Ship special rules are not options and are not touched.

## v1.131 Armada dice roller
Armada no longer shows the Epic Warpath roller (D8, Command, Target, EW Scenario). `renderDice` sends game "ar" to `renderArDice` in src/ar_dice.js (styles src/ar_dice.css, both injected by build.py as `__AR_DICE_JS__` / `__AR_DICE_CSS__`). Menu of 10 tiles, two columns: Shoot, Critical, Wind, Skill Test, Boarding, Collision, Repair, Magic, Scenario, Dice. Each screen shows its result card under the controls, plus the shared Roll Log (Armada log key `ewp_ar_dice_log_v1`, entries carry `arc` chips coloured by die). Settings saved in `ewp_ar_dice_v1`. 3D uses the Play AI D10/D6 dice: `arFinish` stores `ard.spec` and calls `play3D("ar")`; `rollSpecs("ar")` returns it; Roll Again reruns `ard.lastRoll`.
- Shoot: D10 per weapon (H/L/C/IDW, Play AI colours), crew, target size and the rulebook modifier table as checkboxes. Natural 1 misses, modified 6+ hits, natural 10 crits (indirect 9-10), indirect dice get −2 and ignore the beyond-10" −1. Damage H2 L1 C3, indirect D6 each. Crits roll 2D6 and their extra damage automatically. Missed indirect dice roll their D6+2 drift and D10 direction.
- Guess: point blank doubles only the direct hit damage, not indirect, not critical extra damage (rule says "double the total damage"; unclear whether crits count).
- Critical: 2D6 table standalone, 1-10 crits. 11-12 also rolls the D3 fire damage.
- Wind: tappable 8-point rose stores the current wind; 2D6 standard or Full Wind table shifts it; starting wind D6 (1-3 west, 4-6 east).
- Skill Test: skill, nerve, nerve after losing boarding (−1), fight the fire (+2 concentrate, fail rolls D3/D6/D10 by size, natural 1 explodes unless concentrating), evade (+1, +2 two sizes smaller), sandbank (+2 medium or smaller, fail D3/2D3/3D3 by speed, large/XL aground).
- Boarding: both sides' Crew Strength, crippled/surrendered halve (surrendered −1), 6+ = 2, natural 10 = 4. Guess: no natural-1 rule for boarding (same as Play AI).
- Collision: ship vs ship (1 D10 + 1 per size bigger, +5 full speed, tiny halves) or terrain (D10 per size point).
- Repair D6 (+2 veteran, +2 large/XL). Magic: cast D6+tier vs casting value (natural 6 always works), dispel D6 vs power. Scenario D10 table. Dice: D3, D6, D10, 2D6, D6+2, D10 direction.
- AR_CREW / AR_SIZE already exist in armada_play.js, so the roller uses ARD_CREW / ARD_SIZE.

## v1.132 Pannithor wiki: Kings of War, Champions and Vanguard
- Ian asked for web research to fill the Pannithor wiki for Kings of War, Kings of War: Champions and Vanguard. Source: Mantic's own blog posts only (wp-json/wp/v2/posts/<id>), rewritten in new words; no fan wikis. Each page's src names the post title, like the v1.37 pages.
- src/pn_kow.py (run after pn_manual.py, idempotent) adds 47 pages and a "## Kings of War lore" section to 19 existing pages (placed before Ship card / Fleet list), and sets cfg.games to Armada, Kings of War, Kings of War: Champions, Kings of War: Vanguard with home notes and a new lead.
- New pages: 3 game pages; Forces of Nature (faction, tag "Kings of War army"); 12 Champions and 12 other people (Gnaeus Sallustis, Talannar, Mikayel, Teynne the Usurper, Arteri the Plague, Dionne, Orion, Dravak Dalken, Zerkziz, Temulun, Ba'el, Rakwas); places Samarik, Xiryan, Chinlun, Kaali, Chill, Galahir, Mammoth Steppe; events Siege of Samarik, Battle of Dannean Hill, Shadowed Horizons, Xirkaali Invasion, Flooding of the Abyss, Winter's War; groups Claws of War, Coven, Sisters of the Black Flame; item Void-cages; species Gillkin; topic Tales of Pannithor (novel list).
- Talannar alias moved off northern-alliance to the new Talannar page (UNALIAS in pn_kow.py). Common-word aliases (Champions, Vanguard) left out so "vanguard force" does not link.
- Extended: basileans, forces-of-the-abyss, northern-alliance, twilight-kin, salamanders, abyssal-dwarfs, ratkin, trident-realm, xirkaali-empire (kept as group), ogres, goblins, halflings, nightstalkers, green-lady, kyron, hemicyons, shining-ones, vieshlar, halpis-rift.
- Skipped as duplicates or too thin: Bharzak the Grim (already in Ratkin), Grogger and Groany Snark (one line, in Goblins), General Turakina, Haelthorn, Callenspire, Tarisios, Brotherhood (one line each).
- Guesses: Champions count is 12 although Mantic's Ydrin post says 11 factions; Mantic's "first released in 2012" kept as written; Teynne is called a moloch in the Samarik story, so the page says he fought as one; Winter's War and Flooding of the Abyss pages join Armada rulebook text with Kings of War posts.
- Pictures: 17 in images/pannithor/ (12 Champions, Teynne, Rakwas, three game boxes) from the Mantic store product API, transparent ones onto black, white ones through blackbg.py, "New player? Start here" banners cropped off the two box shots, trimmed, max 720 px, WebP q86.

## Armada expansions and outdated portal claims (v1.133)

- Ian: the Pannithor wiki had nothing on Armada expansions and the Armada page said the builder had no fleet lists. Fixed by src/pn_expansions.py (run after ar_wiki.py and the pn_*.py scripts; it rewrites the Armada page from "## Fleets of Pannithor" down, so rerunning ar_wiki.py alone is safe).
- New wiki kind "book" (KINDS in wiki.tpl.html, label "Books and sets"; Pannithor cfg.kinds renames it "Books, sets and expansions"). 10 pages: Armada expansions (hub with timeline), Armada Rulebook, Seas Aflame, Seas of Dread, Armada Magic Deck, Armada Map Pack, Armada Two-Player Starter Set (covers the Launch Bundle), Armada Taster Set, Armada Essentials Box, Armada Scenery Packs (Fantasy Terrain and Fortifications). Seas Aflame and Seas of Dread moved from kind topic to book.
- Sources: Ian's Armada rulebook PDFs (contents and credits only; they have no expansion content), the Map Pack PDF, Mantic blog posts and store product pages (wp-json/wp/v2/product?search=). No copy of Seas Aflame or Seas of Dread exists, so their rules are described, not reproduced; Seas of Dread's Night Fighting, Intense Winds of Change and alliance rules come from Mantic's public "Even More New Ways To Play Armada!" post.
- Guesses: Essentials Box mat (blog says 120 cm neoprene, store says paper sea mat; page says it seems to have changed). Abyssal Dwarfs named as the fleet Seas of Dread hinted at (it was the next fleet). Order "Twilight Kin, Elves, Kingdoms of Men" in 2021 from Mantic's year-end blog.
- Pictures: 6 new in images/pannithor/ (armada-rulebook, armada-magic-deck, armada-taster-set, armada-essentials-box, armada-scenery-packs, -2) from the store's featured images; the Two-Player Starter Set reuses armada.webp.
- Other stale claims fixed: Warpath wiki Firefight page (said only Asterian units were in the builder), Miniatures page (said Firefight was not in the builder, and that the Mantic store could not be read). Miniatures now lists Firefight units per faction: build.py passes ff/ffn in the wiki's DZ object, miniList() renders them.

## Seas Aflame supplement (v1.134)
- Source: Ian's two PDFs of Armada: Seas Aflame (book pp. 1-23 and 24-72; some pages missing: 10-11 art, 30-31 art, 42-45 rosters/art, 56-57 art). PDF to book page: file "edited 1" (B) n-1 up to pdf 18, n-2 from pdf 20 (pdf 19 is an unrelated ad page, skipped); file "edited" (A) n+23.
- src/armada_seasaflame.py (idempotent, run before build.py) edits armada_rules.json: new chapters Fliers and Coastal Defences (after Magic) and Campaigns (after Scenarios); Building a Fleet gets 4 SA sections (fliers/forts in a fleet, game size 275-300, standard and magical upgrade tables); Scenarios gets "Seas Aflame scenarios" (D6 then D10 table) and 10 scenarios with m "SA1".."SA10" and maps src/maps/armada-sa1..10.jpg (cropped from book pages); 9 game terms. Page refs are "SA p.N" so they never start with P. Sections with p starting "SA p." are stripped and re-added on rerun.
- armada_build.embed_scen takes an optional 'alt' (used for the flier movement diagram armada-sa-flier.jpg).
- ar_desc.json: source key "s" = Seas Aflame supplement. 21 texts: 9 standard and 4 magical upgrades, 7 fortification upgrades, Hover. Unlocks 17 hidden options (13 upgrades, 4 magical); Increased Storage, Ogre Mercenaries and Crow's Nest replaced their partial texts.
- Builder (arIssues): fliers may not outnumber Support Ships; fortifications at most half the points limit (book says 50% of the fleet's points; the limit is used, a guess). Upgrade effects on stats (Lightweight/Additional Weaponry, Reinforced Walls, Mangonel, Hand Cannons, Magical Rudder) are not applied to ship cards. Ogre Mercenaries' "no other CS upgrade" is not checked (no data on which upgrades raise CS).
- Dice roller (ar_dice.js): Flier tab (attack ship with size modifier and retaliation at 7+, fight flier, enemy dodges at 7+, grappled halves both); Scenario tab has Rulebook / Seas Aflame / Both books (D6 1-3 rulebook, 4-6 SA).
- Book typo kept with a note: spellcaster fate table has both "1-2 Dead" and "2-3 drop two tiers"; reader says treat 2 as dead (guess).
- Wiki: src/pn_seasaflame.py (run after pn_expansions.py; idempotent) adds 32 pages (On Dread Tides, Sorcery of the Seas, Coastal Defences, Balance of Power, Ophidia, Madriga, Jakobe, Apollyon, A'kurza, Nargug, Aelfred, Vellelion, quote characters, Dolgarth, Rimestone, Crucible of Flame, Light of Kthorlaq...) and a "## Seas Aflame lore" section (before Ship card/Fleet list) on 52 pages. The book spells Karvi "Kaavi"; added as alias. pn_expansions.py Seas Aflame page now describes what the portal holds.
- Pictures: src/pn_seasaflame_img.py <A pdf> <B pdf> makes 14 webp files in images/pannithor/ (cover, fleet photo, Phoenix vs Winggit, coastal fortress art, TK convent-ship, dwarf marines, two fleet spreads, TK cove, Pannithor map on mantica, drake/gryphon art, sorcery art, salamander line art, Winggit art). Captions are guesses where the book gives none (balance-of-power, twilight-kin-cove, salamanders-sa, on-dread-tides, sorcery-of-the-seas). Ship line drawings on pp. 58-70 were not cropped.
- ref_links.py FIXED: "Armada: Seas Aflame (Mantic Games)" links to the store page.

## Kings of War: Historical (v1.135, phase 1 of 4: rules)
- Game id "kh" in GAMES (wiki: false, dice: false until phase 3, soon: placeholder text until the builder in phase 2). Selector text "Kings of War: Historical". `nodice` class hides the Dice buttons.
- Source: Ian's 3 PDFs of the book (uploads 88945487, aa796d95, 73cb6760). PDF page to book page: first n-1, second n+49, third n+98. The text layer is garbage (custom fonts), so pages were read by OCR at 300 dpi and checked against page images.
- src/kowh_rules.py makes the RULESETS.kh reader: 14 chapters, 117 sections, own words, all numbers kept. Set-up maps: src/maps/kh-hilltop.jpg (p44), kh-forest.jpg (p45).
- src/kowh_data.py holds all army data, transcribed and checked by script against the OCR text (278 of 303 rows matched, the rest checked by eye or OCR noise): MASTER (34 units), THEMES (30 armies), MERCS, MYTHIC, VETERAN, SPELLS, HEIGHTS, ALIAS. The rules reader already uses VETERAN, SPELLS, HEIGHTS, MERC_RULES, MYTHIC_RULES.
- Data format: U(name, type, rows, special, opts, lim, irr, note, rules). Row = "size sp me ra de att ne pts", sizes T/R/H/L/1. Option dict keys: de, add, swap [from, to], mount [speed, type], lose, eagle. T(...) opts = (name, text, points, who, add), who = all, unit names;size letters, shortbow or bow. An asterisk in allow/merc means irregular in that Theme. A Theme unit with the same name as a Master unit adds a size row to it (Egyptian chariots, Viking Berserkers). notes "ally:hannibal/alexander/caesar/cortes" mark heroes who open units from another list.
- Irregular status comes from the Theme's asterisks; the irr flag on Master Levy, War Dogs and War Elephants is only for Master-only armies (guess).
- Guesses: ALIAS maps Archers to Bowmen, Slings to Slingers, Heavy Knights to Heavy Cavalry; Polish Cavalry Archers = Horse Archers; Scottish Heavy Pole-Arms Block = Heavy Pikemen, Hand Gunner = Hand Cannons, Swiss Guard = Swiss Pikemen; Montezuma II is Hero (Inf); William's barded horse gives Thunderous Charge (1); Landsknechts Horde nerve 21/22 kept as printed.

### Army builder (v1.136, phase 2 of 4)
- src/kh_builder.js and kh_builder.css, injected by build.py at __KH_JS__ / __KH_CSS__; data from kowh_data.app_data() at __KHDATA__. GAMES.kh has kh: true. Same layout and classes as the Firefight builder.
- Lists: localStorage ewp_kh_lists_v1 / ewp_kh_current_v1. List = {id, name, faction, limit, units, myth, small}. Unit = {u: key, s: size, o: [option indexes], a: [army option names], v: veteran ability}. Keys: m: master, t: theme, c: mercenary, y: mythical, a:m:/a:t: ally.
- khCat(theme) builds the unit list (cached). khProfile(list, unit) works out points, stats and special rules after options, army options and the veteran ability (KH_VET_FX). khIssues does all the checks; adding is only blocked by points, [n] limits and ally limits, so units can be added in any order and the unlock problems show in red.
- Option indexes and names are stored in saved lists: add new options at the end of a unit's list.
- Allies (KH_ALLY) appear once the hero is in the list: Hannibal (Barbarians and all mercenaries, 50% together), Alexander (2 Persian), Caesar (2 Barbarian), Cortes (4 Aztec infantry).
- Guesses: 25%/50% limits use the agreed points, not the points spent; allied units count in army selection like normal units and cannot take the Theme's army options; allies come from the other Theme's own units plus its Master units; Small game (under 750) allows any number of Troops by default with a switch in Summary.
- Pictures: units may have `img` (khImg, thumbnails); none yet. Print is text only.

### Dice roller (v1.137, phase 3 of 4)
- src/kh_dice.js, injected at __KH_DICE_JS__ after ar_dice.js. It reuses arDie, arRollExpr, arD3, arSg, arPl, AR_ICO and the ar-* styles, so keep those when editing Armada dice. renderDice, the diceBody click/change handlers, rollAgain and rollSpecs each have a "kh" branch. State ewp_kh_dice_v1, log ewp_kh_dice_log_v1.
- Panels: shoot, melee, nerve, magic, tests, scn, quick. Shoot, Melee and Nerve can load a unit from the open (or last open) army through khdLoad, which reads the effective profile (khProfile). "(6 Attacks)" in a weapon replaces the unit's Attacks for shooting.
- Order of maths: flank or rear multiplier, then half Attacks (rounded down) if more than 6 is needed, then Elite re-rolls, Blast, damage, Vicious re-rolls.
- Rolls over 80 dice (KHD_MAX3D) show the result at once with no 3D dice.
- Guesses: a Fearless unit on a double 6 stays Steady; Skirmishers and Individuals have no moving penalty (they have Nimble); natural 6 always damages with negative Piercing or Foulkon; spells and Breath Attack are affected by Foulkon.
- Checked by simulation: 10 attack set-ups and 5 nerve set-ups match the worked-out odds.

### Pictures (v1.138, phase 4 of 4)
- 128 crops of the book's own photos in images/kowh/*.webp, made by `python3 kh_images.py part1.pdf part2.pdf part3.pdf` (needs pdfimages and scipy). kh_boxes.json holds the found photo boxes per book page ("page.index"); PICS picks a box and a part of it, None means cut the models out onto black.
- kh_images.json maps names to pictures: "" is the Master list, mercenaries and mythical units; each Theme can override Master units and has "*" for its banner. khPic / khFacPic read it. build.py adds it to KH as pics.
- The book does not caption its photos, so matches are by eye. Weak ones: Harii, Levy, Druzhina and Ancient Slavs (same photo), William, Genghis Khan and William Wallace (figure picked from a group), Fanatics and Headhunters (same photo), Mons Meg and Bombard (cannon from a rules diagram), Doppelsoldner, Swiss Pikemen, Indian elephants (Carthaginian photo), Mangonel (same as Catapult), Balearic and Rhodian Slingers.
- No fitting photo in the book, left blank on purpose: 45 of 113 Theme units (all Aztecs, most Living Legends), Mortar, Organ Gun and 10 mythical units. To add one: put a webp in images/kowh and its name in kh_images.json (a rerun of kh_images.py rewrites that file and deletes pictures it does not know, so add it to PICS and THEME too if you rerun).
- Never printed.

### Collapsible units (v1.152)
- Units tab: khUnitRow wraps each khUnitHtml card in a `details.dz-addunit[data-khunit=index]` with the Epic Warpath style row (thumbnail, name, size, type, chosen options, points, remove). All start closed, as in Epic Warpath. The whole card folds, not only the picture.
- Open rows are kept in khOpenUnits, a WeakSet of the unit objects, so they survive re-renders and removals but not a page reload (same as Epic Warpath openCards). Edits must keep changing the unit object in place (khChange does).
- Play AI screens have no fold control in Epic Warpath either, so Historical Play AI is unchanged.

## Historical Play AI (v1.139 on, 4 phases)
- Files: src/kh_play.js (prefix kp, state KP.g saved to localStorage ewp_kh_play_v1, 3D dice switch in :dice, open flag in :open) and src/kh_play.css (kp-* map classes; screen reuses the Warpath .sk layout on root #kp.sk.kp). Injected by build.py at __KH_PLAY_JS__ / __KH_PLAY_CSS__. Uses play_core.js (pc*) and the pure geometry helpers of armada_play.js (apFwd, apRt, apOverlap, apPolyD, apInPoly, apSegPoly, apBB, apHull), so keep those when editing Armada. Header Play AI button opens it when the game is "kh".
- Units are inches, y down. Heading a is degrees, 0 = towards the top, clockwise. A unit is self-contained (kpMk copies the builder's khProfile): w/d footprint, fl/rk files and ranks, mw/md base size, ht height, R cleaned rule names, guns (every ranged attack: n name, r range, n1+d6 dice, ra, pi Piercing, bl Blast, ind, rel, nomv = no moving penalty, fix = always 4+, once), wa/ro Nerve, dmg.

### Phase 1 (v1.139): set-up and deployment
- Table 48" deep; 48" wide to 1,500 points, 72" to 2,999, +36" per extra 1,000 (book p.40). Size = the larger list limit.
- Terrain is random from a seed (kpTerrain): KP_TER gives type and height. Guesses: wood height 4, building 4, hill 2, field and rocky ground 1. Buildings stay out of the middle strip's edge areas so they never fill a set-up area. 5" between pieces.
- Roll-off, winner picks the edge and places first, then one unit each. The player's side is always drawn at the bottom; the other edge point-mirrors the terrain. kpRestWhy is the shared "may it stand here" check.
- Guess: slings have a 24" range (the book gives none).

### Phase 2 (v1.140)
- Turn engine: kpFirst, kpTurn, kpToShoot, kpEndShoot, kpToMelee, kpMeleeNext, kpDoFight, kpRgNext, kpEndTurn, kpOver. The AI does one unit per kpLater step; in simulations (KP.fast) the next step sits in KP.q and kpPump runs it.
- Movement: an order is a list of legs ({a} pivot, {d} forward or back, {d, side} sideways). kpTo turns a tapped point into legs, kpTry checks them (swept rectangle against terrain, 1" from enemies, table), kpDoOrder carries them out. Friends may be passed through but not stood on.
- Charges: kpCharge1 returns {t, face, x, y, a, hin, ctr, mv}. kpFit puts one to three chargers side by side on a facing, kpChPath finds the route with one pivot (two for Nimble), kpHindered checks the route. After a fight that does not rout, chargers go back 1" (kpBackOff, kpNudge if there is no room).
- Shooting: kpShot gives the numbers for one gun and target, kpFire rolls. Damage from shooting is Nerve tested at the end of the phase (kpEndShoot). kpBlockers builds sight and cover blockers from heights.
- Melee: kpStrike gives the numbers, kpExp the expected damage, kpFight rolls, kpNerve tests.
- AI: charges first (kpAIChargeVal: chance to rout against the counter-attack), then candidate orders (kpAICands) scored by kpAIPos.
- Test hooks: KP.auto (AI plays both sides), KP.fast, KP.nosave.
- Guesses where the book is silent: Rallying does not help the unit that has it; a double 6 leaves a Fearless unit steady; a unit that is within 1" of an enemy already may move if it does not get closer; if there is no room to step back 1" the charged unit is moved back, then the nearest free spot is used; Skirmishers may shoot all round.

### Phase 3 (v1.141)
- g.ai[side] is 1 for the tactical AI (Normal, Hard) and 0 for the basic one (Easy); g.err[side] is the mistake rate from SK_DIF. kpErr and kpH hash eSeed, turn, side and unit, so a replay makes the same mistakes. A mistake picks a worse order, misjudges a charge, shoots another target or skips a regroup turn.
- kpFuture looks one turn ahead for the 14 best orders: best charge next turn, the enemy charges that could hit the unit there, friends who could strike back, and the score late in the game.
- Measured over 144 AI-against-AI games each, lists swapping sides: tactical against basic 68 wins, 43 losses, 33 draws; Hard against Normal 62, 46, 36; Normal against Easy 73, 38, 33; Hard against Easy 78, 33, 33.
- Simulator: kpSimRun, kpSimGame, kpSimNext (60 ms slices through kpPump), kpSimEnd, kpSimHtml. About 0.3 s a game.

### Phase 4 (v1.142)
- Scenarios: g.scn 1 to 8. kpTally counts the live score, kpScore the result. kpScnTer builds the hill of scenario 7 and the road and trees of scenario 8, kpZones the set-up areas, g.att the attacking side, g.lim the agreed army sizes, g.f8 the facing on the road, g.altS the side of the road that is next.
- Set-up order: markers (phase obj, kpObj*), table edges, set-up (g.depN holds how many units a side places in a row: Elite Scouting, Raiding Party, Art of War), redeployment (phase redep: Flank Refusal, Art of War), Vanguard (phase vang), ready.
- Loot: g.loot lies on the table, u.loot is carried, g.safe left the table. kpPickup runs at the end of each phase, kpTakeLoot and kpDropLoot change Speed, kpLeave takes a unit off.
- Spells are guns with q.sp (heal, bane, wind, surge); Fireball and Lightning Bolt are normal guns that hit on 4+. kpSpells lists targets, kpCast rolls, kpSurge can start a charge.
- AI goals: kpAIObj scores positions for scenarios 2 to 6 and weighs more in the last turns. A tactical AI that wins the roll takes the second turn in scenarios 2 to 6, for the last move.
- kpFlags lists special rules that KP_KNOWN does not hold; the setup screen shows them. No rule in the current lists is flagged. Army-building rules (Conqueror of Persia and so on) have no effect in battle. No unit in the lists has Advanced Deployment, so that set-up step is not built.
- Guesses where the book is silent: scenarios 7 and 8 use a table at least 72" wide; marker distances are measured centre to centre; Skirmishers count as Individuals for markers and loot; the nearest unit picks up loot when several touch it; the player who placed the first unit redeploys first; Wind Blast stops at the table edge; Pillage! and Loot! games go on when one army is gone, until the last turn.
- Test on all eight scenarios: 96 AI-against-AI games plus 48 with Vanguard, spell and redeployment armies ran to the end.

## Halo: Flashpoint Play AI (v1.143 on, 4 phases)

Plan: plans/halo-play-ai-plan.md. Files: src/hf_play.js, src/hf_play.css (root `#fp.sk.kp.fp`, prefix fp, state FP, match in FP.g), src/hf_stats.json (injected as `__HFSTATS__` by build.py). Uses play_core.js, the .sk and .kp CSS, and the 3D dice with a new kind `hfc` (Halo Command Dice cube, faces in FP_CF order).

- Engine: one generator, fpMain, re-entered from the plain-data state g (g.phase, g.act), so a save is JSON at any stable point. It yields `ask`, `turn`, `dep`, `wait`, `dice`; fpRun answers for the AI (or both sides with FP.auto) and shows the rest. FP.fast skips waits and dice, FP.nosave stops drawing and saving. fpPump(ms) runs a time slice.
- Optional rules plug in through `let fp...Hook = null` variables near the function that calls them.
- AI: fpPlans scores each command of each model with exact dice odds (fpOutcome) plus the value of the cube it ends in (fpPos); fpAIPick takes the best, or a worse one at the g.err rate.
- Testing: AI against AI with FP.auto + FP.fast + FP.nosave runs a game in about 0.1 s. A model off the arena must respawn if it can; before that rule whole teams stayed away and games never ended.
- Stats: Mantic has no public stat list. `card` is a published card, `part` partly estimated, `est` estimated. Players can type real numbers in the setup screen (localStorage ewp_hf_stats_v1).

Guesses, where the 2024 rulebook is silent:
- Buildings are solid, and each model stands on top of its column. Sight is checked with sampled rays between cubes.
- Climbing over a full wall costs 2 cubes. A model may pass through a full friendly cube but not end there.
- Suppression Pins whatever the test result. Knockback or scatter into a full cube leaves the model where it is.
- The second Fast Transition target is chosen after the first shot. Snap Shot cannot use explosives or Blaze Away. Lunge keeps the Friendly Fire penalty. Smash without a number is Smash (1).
- Hand of Atriox costs a kill in Slayer. ODST and Covenant Special Orders are not published, so ★ does nothing for them.
- Keywords in FP_NOTUSED have no published text and are flagged on the setup screen and crossed out on cards.

### Phase 2: Items and Weapon Drops (v1.144)

State: g.it (Item tokens {c,k,up}), g.spare (face-down pile), g.wm (4 Weapon Drops {c,d,w}), g.wsp (weapon pile), g.lw (weapons lying in cubes), g.rw[side][i] (weapons waiting at respawn point i), g.bar (barriers by cube), g.shr (shrouded cubes). Models carry u.items ({k,w}) and u.pk ({n,L}); fpWs(u) lists every weapon a model has now. fpFix(g) fills these in for older saves. All hook variables are declared together near the top, because the module code runs in file order.

Guesses:
- The rulebook does not list how many of each Item token there are: 2 of each of the 13 types.
- Weapon tokens: 10 random from the 21 pick-up weapons with a published profile.
- A dead model's picked-up weapon goes to its own respawn point nearest to where it died.
- Jumping back with the Quantum Translocator onto an enemy counts as moving in (+2 dice).
- "Free action" Items do not use up the one Command Die free action.

### Phase 3: scenarios and Recon test (v1.145)

FP_MAP holds zones, respawn points (cell + board side), Weapon Drops and objects for each scenario, read from the maps on rulebook pp. 39 to 43 (index 0 red, 1 blue). g.obj = Oddball, Flags or Power Seeds ({k,c,h,by,s}), g.vpm = Stronghold markers, g.sta = Power Seed Stations by zone index. A carrier has u.carry ({ball} or {seed}: no shooting, no Sprint) or u.flag. All are mirrored and swapped when the other zone is picked. fpObjVal gives the AI its pull towards objectives.

Guesses:
- Capture the Flag leaves out the tower at the blue Flag, because Flags stand on level 1.
- A Flag that Scatters off the arena goes back to its start. An object that Scatters into a wall stays in its cube.
- A Seed that ends in a Station by any route counts as banked. A model cannot take back Seeds banked in its own Station.
- A Sprinting model cannot pick up the ball or a Seed in a cube that is already full of friends, because it would have to stop there.
- Equal scores at the last Round are a tie (the book lets players agree to play on).
- Pack Mule's second object is not supported; no unit in the app has that keyword.

### Phase 4: look-ahead AI, difficulty, simulator (v1.146)

- g.ai[side] picks a row of FP_BR (weights and look-ahead size): 0 Easy, 1 Normal and Hard, 2 the simulator's quicker version. g.err is the mistake rate from SK_DIF. A game saved without g.ai plays as row 1.
- fpLook: takes the best `look` commands of fpAIPick, copies g (JSON), plays each copy on with fpMain for `deep` more Turns `reps` times, and scores the result with fpWorthNow. Each copy gets its own dice seed and shuffled face-down Items, so the AI never sees real future dice or hidden Items. Inside a copy FP.look is set, both sides use the plain scoring, and the first command is forced through FP.look.cmd.
- Cost: about 0.8 s of thinking per whole game on a desktop, spread over all activations.
- Measured with equal Fireteams over all 5 scenarios: Normal beat Easy 61-14-5, Hard beat Normal 40-27-13, Hard beat Easy 51-6-3. Against the plain scoring at the same mistake rate the look-ahead won about 80%. Heavier fear of enemy fire made the AI worse, because dead models come back.
- Simulator: fpSimRun, fpSimNext, fpSimStop, fpSimHtml (state FP.sim, last result FP.simRes). The Fireteams swap sides each game. Changing a setup option stops it.
- Balance: the ready-made teams are far from even (AI against AI, 40 games each): elites beat Spartans about 33 to 5 and brutes 37 to 1, Spartans beat brutes 34 to 2 and ODST 39 to 0. The 2024 rulebook has no points and part of the stats are estimates. The default opponent is therefore the brute team.

## Play AI look (v1.147 on)

Ian asked (23 Dec 2026) for better graphics, more readable text and every roll shown on its own in all four Play AI modes. UI only: no rule or AI change.

### Phase 1: shared look, setup screens, dice (v1.147)

- play_theme.css is injected last (__PLAY_THEME_CSS__), so it overrides skirmish.css, armada_play.css, kh_play.css and hf_play.css. Colors come from tokens on the mode root: --acc, --acc2, --pbg, --line2, --p0 (you), --p1 (AI), --title (heading font, Cinzel for Armada and Historical). Phone sizes sit in the max-height:520px block at the end.
- Setup screens use pcHero, pcVs, pcArmy, pcSec and pcEmpty from play_core.js. PC_OPEN remembers which folded sections are open across re-renders.
- Dice: play3D kind "sk" goes to pcRollSteps, which plays each wave ({label, dice, who, res}) alone, waits about 1.7 s after it lands (tap = next), then lists all waves (pcMini) and calls finishRoll as before. "Skip to results" sets R3.all. who: 0 you, 1 AI, -1 none; left out, pcWho reads it from the die color. res: result line; left out, pcWaveRes derives it. Captions must not give the result away, that is what res is for.
- Tables under the dice: PC_FLOOR (ew, ar, kh, hf), picked by the theme argument of pcDice.
- fpTest queues attacker dice, re-rolls, headshot dice and defender dice as separate waves. Queue order does not change the random stream, because the values are rolled before the waves are built.
- Guess: head-to-head roll-offs with one die each (Initiative) stay one roll with both dice, because Ian asked for the two dice side by side in v1.54.

### Phase 2: Epic Warpath map (v1.148)

- pcSharp gives the canvas scale of the painted terrain (1.1 on phones, 1.6 otherwise). Shadows are not scaled by the canvas transform, so they are multiplied by it.
- Unit names, base counts and range tags are drawn last, in .pc-lb and .pc-tag groups that scale from their anchor with the SVG variable --lz. pcLz sets it so the text is never under about 13 px (10 px on phones); skApplyView updates it while zooming. pcSpot picks the label place with the least overlap.
- pcTrack draws the phase steps in the bottom bar; phones show only the current one.

### Phase 3: Armada sea (v1.149)

- apPaintSea paints water, shallows, islands, sandbanks, rocks and harbours on a canvas once per map (AP.seaImg, keyed by the terrain polygons). The painted shapes are the same polygons the rules use. Squalls move, so they stay SVG.
- apShipSvg draws the ship inside the same base rectangle as before (the rectangle is what the rules measure). Wake length follows u.sp. apLabels draws names last, with the structure left as a bar (u.dmg against SP).
- apRose is the HTML compass over the board; its arrow points the way the wind blows. apWindSvg is only the drifting gust lines.

### Phase 4: Historical battlefield (v1.150)

- kpPaintLand paints the table once per map (KP.landImg). A thin outline of the real terrain polygon (.kp-edge) stays on top, because the polygon is what the rules use.
- Soldiers are shared SVG groups in KP_FIGS (kfSw sword, kfSp spear, kfPk pike, kfBw missile, kfCv cavalry, kfCh chariot, kfEl elephant, kfEn bolt thrower or catapult, kfCn gun, kfDg dogs, kfBe beast). kpFig picks one from the unit's type and name, so the match is a guess by name and has no rules meaning.
- kpLabels draws upright names with damage. The full name shows only while the label scale is under 1.5 (desktop or zoomed); phones show the unit number.

### Phase 5: Halo arena (v1.151)

- fpPaint now paints at pcSharp scale (shadow sizes are multiplied by the same factor, because canvas shadows ignore the transform). Added frame, lit border, paths, scorch marks, tower lights.
- fpLabels draws the model names last, above every token, with pcSpot and --lz. Two models in one cube can push a name above the token or to a side.
- Small markers (.fp-z: status, Weapon Drops, Items) grow with --lz up to 1.45 so they stay inside their cube.

## Play AI measuring tool (v1.153)

Ian asked (23 Dec 2026) for a measuring button in every Play AI mode. UI only. It replaced the older Epic Warpath-only tool (v1.49).

- One implementation at the end of play_core.js, styles at the end of play_theme.css (.pc-m*). State is C.meas on each mode's state object (SK, AP, KP, FP): null is off, {} waits for the start, {a} waits for the end, {a, b} is done. a and b hold {x, y, u}, u being a unit id. It is never saved.
- Wiring per mode: pcMeasBtn(C) in the top bar and pcMeas(svg, C, o) after pcZoomBind. o has W, H, units(), shape(u), name(u), render(), and optionally note(a, b), pick(p) and tag(a, b). New modes need only those two calls and a "C.meas" guard in their float function.
- shape(u) returns {c: [[x, y, r]]} (circles) or {p: [[x, y]]} (convex polygon); pcNear finds the closest pair of points. Epic Warpath: single bases for Line, Column and Free formations, one circle for Group, the building rectangle inside a building, all as in skFootD. Armada: apCorners. Historical: kpCorners, plus the distance from the first unit's leader point, which is what shooting uses. Halo: o.pick snaps to cubes and fpRange counts them, because the 2024 rulebook measures in cubes, not inches.
- The tap listener runs in the capture phase and stops the event, so a mode's own board click never sees a tap while measuring. pcZoomBind skips unit dragging while C.meas is set; pan and zoom still work. Action popups are hidden until Done or Escape.
- Taps snap to a unit within 3 px (mouse) or 9 px (touch). With a mouse the line follows the pointer until the second tap.
- The hint bar sits at the bottom and moves to the top after a tap in the lowest 30% of the board (back after one in the top 30%), so it does not hide what is being measured on phones. It lets taps through except on Done.
- When the Settings menu is open the first tap goes to the mode, which closes the menu.

### Play AI popups on small screens (v1.154)

Ian (23 Dec 2026): the on-map popup hid units on a phone unless he zoomed, and he wants the options and the Whole table button in the bottom bar.

- Every mode's float function computes its default spot, then calls pcPlace (play_core.js), which decides the final place. No left/top means a docked popup.
- Short screens (pcShort, height 520 or less), in order: 1) pcBar puts it in .sk-bbar if it fits on one line; .b1 hides the round text and .b2 also the phase and turn while it is there. 2) The strip right of the map, as a narrow column (.pc-nar, .pc-tight). 3) The spot on the map that covers the fewest units (pcCover), with a fold button (.pc-min) if units are still covered. PC_FOLD remembers the folded popup by its html, so a new popup always opens.
- Larger screens keep the popup beside the unit and only move it when it would cover a unit or name.
- pcRoom narrows the left panel so there are at least 140 px free beside the map, when the panel can keep 190 px. Since v1.162 the map is centered in that room, see "Play AI map centered".
- The Whole table/sea/arena button (.sk-vreset) is in the bottom bar on every screen size. The ApplyView functions must set its hidden state before drawing the popup, because it takes room in the bar.
- The Measure bar uses the strip too (.pc-mbar.side).
- New unit or target shapes on a map must match PC_SOLID or PC_SOFT, or popups will cover them.

### Play AI map centered (v1.162)

Ian (23 Dec 2026): the Halo map started against the left panel on a phone; it must start centered. All four modes had this on short screens.

- pcPar is always xMidYMid, so the map is centered on load, resize and rotation. Zoom and pan work from the screen matrix and need no change.
- A strip beside the map holds a narrow popup or the Measure bar when it is at least PC_STRIP (112 px) wide. With a centered map both sides have one; the popup takes the side its unit is on.
- When each side is too thin and a popup would cover units, pcSlide moves the map left for that popup only (PC_SLIDE.h keeps its html, so zooming does not make the map jump). If the strip does not help, the map stays centered. Measure slides the map in the same way until Done. The next render centers it again.
- Armada now also redraws on window resize, as the other modes did.

## Play AI model pictures (v1.156)

Ian asked (23 Dec 2026) for model pictures at the sides in every Play AI mode, as Epic Warpath has. UI only.

- Shared helpers in play_core.js: pcPic(src, side, cls) is the round picture, pcBig is the large one for the chosen unit (nothing when there is no picture), pcSides(rq, find) turns the queued rolls into the left and right cards that showPics draws. In lists a unit without a picture keeps an empty circle so the names stay in line; beside the dice it keeps its name card only.
- Each queued roll may carry pr: [left id, right id]. Attacker left, target right, for every roll of the same attack, also when the target rolls. A roll that names one unit takes over the previous pair when that unit was in it (critical hits, fires and nerve tests after a shot). Rolls about no unit (wind, roll-offs, Command Dice) have no pr.
- pr is passed by: apSkill (last argument) and the AP.rq.push calls, kpQ (fourth argument) and kpRollHits, fpQ (o.pr) and fpTest (last argument). New rolls should pass it too.
- Pictures: Armada uses b.cut (transparent cutout) or b.img through apImg, class pc-c (whole ship on a sea-blue circle). Historical uses u.img. Halo uses the picture of the chosen loadout, class pc-t (kept at the head end). pc-f switches off the zoom Epic Warpath uses for its store photos.
- Armada's turn panel now lists both fleets with damage (apRosterHtml, data-apsel picks a ship as a tap on the map does), above the scenario text. Before it only listed ship initials.
- Guess: "on the sides" means both the left panel and the two cards beside the dice.

## Epic Warpath dice roller (v1.157)
- Files: src/ew_dice.js, src/ew_dice.css (placeholders __EW_DICE_JS__, __EW_DICE_CSS__), reusing the Armada roller styles and helpers (arSg, arPl, AR_ICO). Runs only for game "ew"; `d8`, `cmd` and `scn` views still come from renderDice in app.html. State `ewd`, saved in `ewp_ew_dice_v1`; the log is the shared `ewp_dice_log_v1`, 3D kind "ew".
- Shoot / Assault: `ewd.fl` is one attack. ewdNext gives the next step (hit, bld, dmg, save, done), ewdStage rolls it, ewdShow logs and shows it. Fight On! once per hit roll and once per damage roll. "Roll every step" runs them all. The 3D view has a next-step button (spec.extra); spec.again false hides Roll Again on later steps.
- ewdCalc = to-hit number and modifiers, ewdDmg = damage number, ewdSaveVal = Save. ewdProf / ewdWeps read stats and keywords from the unit data through skWeapons and skAuraParse. ewdLoad fills the panel from a picked unit; every number can then be changed by hand.
- Order and army rule tick boxes (EWD_ORD_SH, EWD_ORD_AS) are filtered by the picked faction, last field 1 = the target's faction. All show when no unit is picked.
- More than 80 dice skip the 3D view.
- FAQ & Errata v1.2 wins over the rulebook.
- Rule readings: Indirect fire keeps the -1 for a target inside a building (rulebook; Play AI ignores it). AP lowered to 0 by Shock-Resistant Armour counts as no AP for Heavy Armour, and passengers of a destroyed transport still get Saves (both guesses, same as Play AI).
- Test: 445 weapon profiles loaded without bad numbers; 20,000 simulated attacks per case match worked odds (8 dice 5+/4+ = 2.5 damage, exploding 8s 8/7, natural 8 = 1/8).

## Halo: Flashpoint tournament play and map guide (v1.158, phase 1 of 2)

Ian (23 Dec 2026) sent two Mantic PDFs: Organised Play Season 1 kit guide (16 pages, 2025) and Map Generator (7 pages, 2026). He wants tournament play in the rules, a map generator, and the pictures used.

- Rules: src/halo_op.py adds three chapters after the 2024 rulebook ones: Tournament Play (kit pp. 2-7), Tournament Scenarios (pp. 8-15), Map Generator Guide (map guide pp. 2-6). Rewritten in new words, every number kept. Page tags say "Season 1 kit p." or "Map guide p." so they are not mixed up with the 2024 rulebook.
- Pictures: src/halo_op_img.py <map guide pdf> <kit pdf> cuts src/maps/hf-op-*.jpg and hf-mg-*.jpg (rules) and images/halo/mapgen/*.webp (map generator pieces). It needs numpy, Pillow and poppler. Run it only to change a picture.
- The empty board (board.webp) is rebuilt from the guide's Segment picture: the light overlay on two Segments is undone by a linear fit against the two example maps.

Guesses:
- Siege spawn cubes are marked 1-4 and 5-6 on Mantic's map although the roll is a D8. The second is read as 5-8.
- The Achievements named Capture the Flag and Oddball Reloaded are taken to belong to Illusion and Husky Oddball.

### Map Generator (v1.161, phase 2 of 2)

- Files: src/hf_map.js and src/hf_map.css (root `#hm`, prefix hm, state HM, saved in localStorage ewp_hf_map_v1). build.py injects images/halo/mapgen/*.webp as data addresses (`__HFMAPIMG__`), so it works offline. Opened by [data-hfmap] on the Halo home page and list summary.
- Data: HM_P pieces (t: L large, S small, T scatter; h height in cubes; flat = can carry pieces; flap = side platforms that need room; bar = counts as a barricade in Play AI). HM_KITS starting sets. HM_OP the 8 tournament maps (z zones, r respawns, w weapon drops, m markers, b official buildings), read off the kit pictures. The 5 rulebook scenarios come from FP_MAP. Index 0 is red, 1 is blue.
- hmWhy(map, piece, x, y, r) is the only rule check and returns the reason a spot is refused. The random maker, the green cubes and by-hand mode all use it. hmAuto scores the legal spots to spread pieces, and keeps Scatter off weapon drops and markers when it can.
- Up to 8 maps are kept, one for each tournament round. The Play AI terrain choice "My map" uses hmTerrain of the open map: stack height per cube (at most 2) and barriers on cube edges.
- The printout has plain numbered shapes and a list, no pictures (Ian's rule).
- Tests: 336 random maps over 3 sets and 14 boards broke no limit; the 8 official layouts have no overlap and no building on a Respawn Point; 20 AI against AI games on random maps all finished.

Guesses:
- Every Large Building covers 2 x 1 cubes and every other piece 1 cube. The guide gives no sizes; the example maps show this for containers and strongholds.
- A diagonal neighbour is not "1 clear cube" away. A building over a Segment line counts in both Segments.
- The 1 cube from the edge rule is used for all Small Buildings, not only stacked ones, as in the text of example map 1.
- Scatter is also kept off Respawn Points. Only 1 Small Building per cube.
- Piece names are descriptions, because the guide does not name them. Heights (1 or 2 cubes) are judged from the photos.
- In Play AI, L-shaped walls on top of a building are ignored, and larger Scatter on the ground is one low barricade on the side facing the middle.
- Illusion and Siege are printed on Mantic's red board. The generator shows every map on the blue one.

## v1.159 Halo dice roller
Halo no longer shows the Epic Warpath roller. `renderDice` sends game "hf" to `renderHfDice` in src/hf_dice.js (styles src/hf_dice.css, injected by build.py as `__HF_DICE_JS__` / `__HF_DICE_CSS__`, after hf_play.js because it reuses its functions). State `hfd`, saved in `ewp_hf_dice_v1`; log key `ewp_hf_dice_log_v1`, entries carry `arc` chips, `y: 1` marks a Command Dice symbol.
- Menu: Shoot, Assault, Grenades, Command, Falls & Walls, Scatter, Recon, Setup, Any Test. Rules come from src/halo_rules.py (2024 rulebook). Modifiers add dice and never change the target number.
- One dice engine: `fpRollSet(S, roll)` in hf_play.js. The Play AI passes nothing (seeded `fpRoll`), the roller passes `d` (crypto). Headshots, re-rolls and target numbers are therefore the same in both.
- Shoot: `hfdShot` mirrors `fpShotSpec`, Assault: `hfdFight` mirrors `fpFightSpec`, wounds: `hfdWounds` mirrors `fpDamage`. Change both when a rule changes.
- Model pickers use `fpProfile`, so they read hf_stats.json and any stats typed in the Play AI setup. A hint shows when the numbers are estimates. The target `hfd.tg` is shared by Shoot, Assault and Falls. Area weapons and the three grenade Items are listed only under Grenades.
- Command: 2 + Tactician of the open Fireteam (or a set total), tap to re-roll up to Tactician, tap to spend, Next Round keeps up to Tactician unspent dice and rolls that many fewer.
- 3D: `play3D("sk", {theme: "hf", names, again, build})`, the one-roll-at-a-time view of the Play AI. New optional `names` replaces the You/AI labels, `again` shows Roll Again. Faces are looked up in `hfdBuild`, because `R3.geo` does not exist before the first 3D roll. A single roll has an empty `res` so the big result box does not cover the bar.
- Command Dice symbols: `PC_HFS` paths in play_core.js, own simplified drawings of the six symbols on rulebook p. 15 (helmet, d8, arrow with 1, burst, crossed swords, device). `pcHfSym` gives SVG, `pcHfPaint` paints the 3D face. `FP_FACE[x][0]` in hf_play.js is now that SVG, so never put it in an attribute or through `esc`.
- Guesses: one of each symbol per Command Die (the rulebook does not list the faces; same as the Play AI). Weight of Fire re-rolls only misses, and not extra dice from Headshots. Guarded (no Headshots) is a card keyword, not in the rulebook. Energy Shield Barrier has no field of its own: add it to the target's shields.

## Kings of War, 4th edition (v1.163 on)
- Game id "k4", function prefix k4 (kw is taken by kwChip). Separate from Historical ("kh"). Lists: ewp_k4_lists_v1 / ewp_k4_current_v1.
- Sources: Ian's KoW 4E Mini Rulebook (A5, 48 pages) and FAQ and Errata v1.2, which wins over the book, and since v1.208 the Esoteric Order of Gamers 4th edition summary (fan PDF, personal use: own words only, never post its text or art). Neither has unit stats: those come from saved Mantic Companion pages, one per army (see "Army lists" below).
- src/kow_rules.py: `kow_rules()` makes the reader (own words, all numbers kept). SR = special rules (name, page, text), also used as the builder's tap descriptions. src/kow_adv.py (v1.208) holds what the summary added: 27 special rules, 25 spells, artefacts, and the magic, command and scenario chapters; kow_rules.py merges it. MISSING = rules still without a text. K4.spells feeds the dice roller and Play AI. Artefact `fx` is read by both the builder and Play AI. BASES, HEIGHTS = base sizes and unit heights. `tbl()` tables carry class kow-t, which wraps on phones.
- src/kow_images.py <pdf> (pdfplumber): crops the book's diagrams, unit photos (cut onto black) and wiki art. Coordinates are PDF points per page. Run by hand, not by build.py.
- src/kow_units.json = {sizes, armies, artefacts, units{armyId: []}}. Unit = {id, name, type, img, page, rules, traits, rows, opts, warlord, soon}. Row = {s size, cat core/aux/spec/sup/cmd, sp, me, sh, de, att, ne, pts}. Option = {t, n, p number or per size, fx {de, drop, add, sp, type}}. `soon: 1` shows a unit with a picture but no stats. Armies are in src/kow4/; this file only keeps the army names. Saved lists store option indexes, so add new options at the end.
- src/kow_builder.js/.css: k4Profile(list, unit) = effective stats, k4Counts/k4Caps/k4Issues = the Arrogance army structure check. Printing uses khPrintShell from kh_builder.js, shared with Historical.
- Guesses: the army names (20 since v1.246); Riverguard and Dambuster photos matched by eye; Thuul and Naiad Ensnarers typed as Infantry; artefacts are not limited to one per army.

### Rulebook sample army removed (v1.228)
- The army "samples" (Human Tribesmen, Butcher Fleshripper) is gone from the builder and Play, because real armies exist. The two units stay as examples in the rules chapter "Example units" (own table in kow_rules.py), so their pictures stay too.
- `k4Lists` drops saved lists with faction "samples" on loading, so an old one cannot show up as another army. A saved match holds its own unit data and still opens.
- Play lists only saved armies. With none, `k4pSetup` shows `pcEmpty` like Historical, with Resume if a match is in progress.
- Play AI tests need real lists in `ewp_k4_lists_v1`.

### Varangur removed (v1.246)
- Ian (2 January 2027): Varangur has no army in Kings of War 4th edition. Its row is gone from kow_units.json, so it no longer shows as "Units coming". It never had units, so Play never listed it.
- `k4Lists` drops saved lists with faction "varangur" on loading, as for "samples"; they could only be empty.
- Kept: the Varangur Trait and the two Varangur units of the Northern Alliance, the Armada fleet, Vanguard, and the wiki faction.

### Army lists (v1.223 on)
- Source per army: the Mantic Companion list builder page, saved by Ian as .mht with that army picked. `python3 -I src/kow_parse.py <file.mht>` writes `src/kow4/<army-id>.json` (units, forms, lib, orders) and prints the Command Order texts. Never edit that file by hand, parse a newer page instead. A page saved without an open list has no Command Orders table.
- `src/kow4/<army-id>.extra.json` is the handwritten half: `note`, `hide` (rules or spells left out), `missing` (names without a text), `rules` (own-word texts), `orders` {name: {who, k, t}}, `units` {id: {stand, gen {t, add, cat, lim, two}, cat, note, opts by index}}. `stand` is the text under a stand-in picture. An opts index equal to the number of options adds a new one.
- Option `fx`: de, me, ne, att, sp, spd, type, drop, add, and rz = other stats per size. Option keys: `with` = unit that must be in the army, `ex` = only one of a group, `cat` on a General's option. `cat` entries: {u unit, s size, to category, n how many, no = skip units with this option}.
- `src/kow4_data.py`: `k4_units()` merges all armies for build.py, sets `img` when `images/kow4/<army-id>-<unit-id>.webp` exists, and turns formations into an option on their Commander. `missing()` feeds the "Rules still missing" chapter.
- Pictures: `src/kow4_images.py` cuts a photo out onto black (needs scipy). Sources are Mantic store photos, the Companion page, and pictures the portal already had.
- Army structure is Arrogance (December 2026): no Battalions, [R] = one per 1,000 points or part, [U] = once, [0] = none unless the General changes it. The General (starred) is one Warlord; General's Influence comes from `gen`.
- Steps for the next army: parse, write the extra file, make pictures, add new Command Orders to `K4P_CMD` in kow_play_cmd.js (key `k`), write `src/kow4/wiki/<army-id>.json`, run `pn_k4army.py`, then build.py, then the Play AI simulation.
- Wiki: `src/pn_k4army.py` reads every `src/kow4/wiki/<army-id>.json` and can be rerun at any time, last of the pn_*.py scripts. Keys: faction, section [text, sources], units {unit id: page slug}, add {slug: [text, sources]}, new [{title, kind, units, text, src, aliases}], stats, links, captions, credits. Every unit, formation units too, needs a page or it stops. Stats on wiki pages are drawn from the army data at build time.
- Play AI Command Orders: `kow_play_cmd.js`. `K4P_CMD[k]` = {ok, on, ai}. Human use is the 📣 button in the Movement Phase. The AI never gives Tactical Retreat!.
- Abyssal Dwarfs, guesses and gaps: the meaning of [0]; Demonic Whip is hidden and Enhance is named as missing because no source explains it; stand-in pictures for Supreme Iron-caster (mounted model), Ba'su'su (gargoyle), Brakki Barka (Halfbreed Lord) and Bhardoom Legionnaires (Immortal Guard); Bonded Soul picks the nearest golem within 6" and moves damage by itself; "gains X (1)" does not stack. Arrogance's other core changes (new Yielding, Retaliate!, Hex) are not in, because their text is not available.
- Checked v1.223: 28 automatic games over four army lists that cover almost every unit, no overlaps, units off the table or dead links; Command Order buttons by hand at 1300 px and 844x390; builder and wiki at 1300 and 390 px; no pictures in the printout.

### Basileans (v1.224)
- Sources: Ian's saved Companion page (.mht, units, options, points, rules) and pictures from that page and Mantic's store. `src/kow_parse.py` makes src/kow4/basileans.json, src/kow4/basileans.extra.json holds what the page does not say in numbers. Split the .mht on raw bytes, Python's email parser breaks the webp parts.
- Pictures: src/k4_img_basileans.py <folder of store pictures> (needs scipy) cuts single models onto black as images/kow4/basileans-<unit id>.webp. The three units of Alanis's Company are copies of the Champions pictures.
- Not known, no source: Holy Lance numbers (spell hidden from the builder), Holy Strike and Disarm texts (shown as not explained, Play lists them as not used), the five Basilean Command Orders.
- Guesses: Height 3 for Heroes on a horse or panther; the Basilean Cannon shows a Historical cannon; Aestelle and Orion are cut from the Last Light cover; the Ogre Palace Guard Captain is the second Palace Guard model; the Bearer of the Holy Icon is the Vanguard standard bearer. Group photos stay where no single-model photo was found: Men-at-arms Crossbows, Paladin Foot Knights, Paladin Monster Slayers, Sisterhood Panther Lancers, Paladin Knights, Abyssal Hunt, Elohi.
- Checked v1.224: 50 automatic games, half against Abyssal Dwarfs, with random Basilean units and options; no units off the table, dead links or bad numbers. Builder and wiki at 1300 and 390 px, no pictures in the printout.

### Dwarfs (v1.225)
- Source: Ian's saved Companion page (.mht). Its pictures do not decode, so all pictures come from Mantic's store: `cd src && python3 k4_img_dwarfs.py <folder of store pictures>` (needs scipy), cutting code shared with k4_img_basileans.py. dwarfs-battle-driller.webp is an extra, not tied to a unit.
- kow_parse.py now cuts the last unit at the "<army name>: " token, because the page's list panel followed it.
- New keys. Orders: `inf` 1 = Infantry and Heavy Infantry only, `no` = not for that Trait. General: `gen.lim1` [unit ids] = one of them, not all, is allowed one more than its limit. An option's `cat` now works on every unit, and only for the General if the option has `need`.
- Captain: the page has two options. The third, "Stoneclaw Captain with Riders", is the "may choose" half of the second at the same price, because moving Riders to Specialist can also break a list. Same reason for the Berserker Lord's own option.
- Play: orders dmastiff, ancients, sprint, stubborn, triang in kow_play_cmd.js. "Sp+1" auras become the rule Speed in k4pPr. Radiance of Life checks the Trait of each unit it heals. Stubborn as Old Boots keeps the Turn in `u.stub`, so the re-roll counts at the start of the next own Turn.
- From an earlier version of the list (fan article at kronikikampanii.pl, state of September 2026), own words: Refined Magic and Quake. Their texts in the current version may differ. Battle Presence works since v1.238. Coldiron Shot and Smoke flares have no source and are in `missing`.
- Guess: Height 4 for the Stoneclaw Captain. The Packmaster's attack has no name on the page, the app calls it Packmaster.
- Stand-in pictures (also named under the picture): Banick (priest J'zik Gearlund), Faber and Veteran Juggernauts (Steel Juggernaut), Lord on Large Beast (Brock Rider officer), Captain (Dwarf King with Axe), Sappers (Ironwatch rifleman), Stoneclaw Riders (Northern Alliance paint), Mastiff Packs (Packmaster).

### Elves (v1.226)
- Source: Ian's saved Companion page (.mht), saved with an empty list, so `orders` is [] (an empty list hides the Command Orders table). A page saved with a unit in the list would bring them in. Mantic calls this list a temporary update: new beta list and models are due in summer 2027.
- Pictures: `cd src && python3 k4_img_elves.py <folder of store pictures> [unit ids]`, cutting code shared with the Basileans and Dwarfs scripts. `ART` entries are paintings and stay uncut.
- New keys. `fx.trait` [names] adds Traits; k4Profile returns them as `tr`, and builder, print and Play read `p.tr`, not `b.traits`. A gun with "Att: 8/16" gets the number of the unit's size, in the order of its rows.
- Play: k4pPr gives "Elite (Spells)" the phase "s", which only k4pSpellAt accepts. A unit whose own Inspiring is limited to a Trait inspires itself only if it has that Trait (Forest Warden does not).
- Dragon Kindred Lord: "may make Drakon Riders Specialist" is an option with `need`, as with the Dwarf Berserker Lord.
- Guess: Height 3 for mounted heroes.
- Stand-in pictures (also named under the picture): Archwraith and Nimue (Sylvan Kin art), Hunters of the Wild (Alynna Rootcaller art), Critters (owl from Dungeon Adventures), Dragon Breath (the Dragon Kindred Lord's dragon). Forest Warden and Sea Guard use background book art. Mantic's own Critters picture is on vault.manticgames.com and art of Nimue is on the Fandom wiki; both hosts are blocked from the build machine.
- Checked: 60 simulated games against the four armies, every Elf unit used.

### Empire of Dust (v1.230)
- First merged as v1.229 at the same time as the Duplicate button (PR #233), then rebuilt as v1.230 from the combined sources.
- Source: Ian's saved Companion page (.mht), saved with an empty list, so the parsed `orders` is []. New key: an order in the extra file with its own `tn` is added when the page has none of that name.
- Command Orders in the app: Casket of the Damned (4+, 6 more Surge dice on the unit) is from a fan article (mandollies.com, February 2026) and a battle report thread on kowforum.com. Tenacity! is named in that thread, its 3+ is a guess from the Abyssal Dwarf and Dwarf lists. Sandstorm is left out because the thread says it has changed. The army note tells the player to check them.
- Commandments (Monolith) is from Mantic's Fracture preview. In Play it sets `cmd`, so the Monolith gives orders with 2 dice and can never receive one.
- No text found, in `missing`: Conduit of Authority, Crashing Path, Deadly Reach, From the Sands!, Redeploy, Unholy Power. Play lists them as not used.
- The page lists "Wither and Perish" for Apaphys as a rule and as a spell (4). Only the spell is kept (guess: same thing). The Wyrm Riders' Sp 9 and Fly option is for the General's army only, `ex` with Desert Outriders. Club and Cleaver of the Bone Giant are `ex`, and neither is forced.
- Guess: Height 3 for heroes on an undead horse.
- Pictures: `cd src && python3 k4_img_empire_of_dust.py <folder of store pictures> [unit ids]`. The folder also needs two pictures taken out of the .mht (skeleton archer cavalry, giant scarab, both tiny) and the Well of Souls picture as well.png.
- Stand-in pictures are named under each picture (`stand`): Wyrmrider King, both chariot heroes, Prince, winged Great Wyrm, Apaphys, Scavengers, Undead Wyrm, Bone Giant, Soul Snare. Skeleton Warriors, Archers, cavalry, Wyrm Riders and chariots stay group photos, no single model photo was found.
- Play: order `casket` in kow_play_cmd.js, state `cask`, read in k4pSpellAt.
- Checked: 412 simulated games against all five armies, every unit used.

### Nightstalkers (v1.238)
- Source: Ian's saved Companion page (.mht), saved with an empty list, so the parsed `orders` is [].
- Own rules (Doppelganger, Beguilement, Screaming Symphony, Visions from the Void, Mindthirst) and orders Screamshard 3+ and Planeshifter 4+: own words after Companion printouts on kowmasters.com (events 477 and 481, autumn 2026), from before Arrogance. Battle Presence follows an article on tabletopbattles.com; it confirmed the earlier Dwarf guess. Mindthirst and Battle Presence are common rules in kow_adv.py now.
- No text found, in `missing`: Command Orders Hunt for Flesh and Cacophonous Screams, named only in the General's Influence.
- Guesses: the Voidfeasters keep Unit Strength 2, because the page gives no new one; each hit of a Screaming Symphony spell is rolled for damage without Piercing; the second target must be within 6" of where the first stood before it moved.
- New key `gen.drop` [rules the General loses], used for the Void Lurker's Regeneration. Void Lurker's "may make Soulflayers Specialist" is an option with `need`.
- Play: `k4pPr` reads Battle Presence like an Aura with `cb` (same Combat, `k4pMelee`). `k4pMind` is the Mindthirst check in `k4pNerve`, one re-roll in all with Inspiring. Doppelganger: `u.dop` = id of the copied enemy, chosen by best expected damage in `k4pFightGo`, read in `k4pStrike`; `u.dp` holds Me, Att and Crushing Strength without artefact. Screaming Symphony: `S.sy` on the spell and `u.sym` [spell, allowed targets] between the two casts. Beguilement: `k4pBeguile` after an Enthral that reaches the caster. Visions: a button in the Ranged Phase, a fake order `K4P_VIS` through the Command Order pop-up; picked for the player when the phase ends unused.
- Pictures: `cd src && python3 k4_img_nightstalkers.py <folder of store pictures> [unit ids]`. Tuples are crops of one model out of a regiment photo (Doppelgangers, Tormentors, Ravagers), edges faded.
- Stand-ins named under the picture: Esenyshra (Banshee art), Blood Worms (Scarecrows), Reaper Souldrinker (Vanguard model), the three Talon's Shroud units.
- Checked: 207 simulated games (52 of them on the final merged build), every unit used, no overlaps, units off the table or dead links; builder, wiki and Play on desktop and phone sizes, no pictures in the printout.

### Twilight Kin (v1.245)
- Source: Ian's saved Companion page (.mht), empty list, so `orders` is []. Own rules in own words after Mantic's Arrogance preview (Crone Leech, Method in Madness), kowmasters.com printouts (events 493, 536: Flesh Hooks 5+) and the FAQ (Fear the Darkness).
- No text found, in `missing`: Cruel Reach, Drenarchi Blades, Harpoon Reel, Redeploy, Shadowstride, Siphon Lifeforce, Sowing Chaos, Void Slip. The Void Beam's number of dice is given as "n", so `k4pArms` skips it and the Void Shard cannot fire.
- Guesses: Unit Strength 1 for the Fleshripper (blank on the page; `rows()` in kow_parse.py fills it in); Arcane Scourge means hits also roll to damage (from the older Essence of the Bloodshrine); Avranthian's second spell must be another one; Flesh Hooks may now be Cruel Reach; Fear the Darkness has no Trait limit; Heights of the mounted heroes and the skiff.
- Play: `S.leech` [[unit id, damage]] marks a spell variant that draws power, `u.xd` adds the dice while it is worked out. `k4pLeech` picks who pays: units that lose the least and stay below Devastated. One unit for Crone Leech, up to four for the Crone Hag (`K4P_HAG` lists her spells). Arcane Scourge is shared with the Trident Realm (`S.scg`); spells named in its brackets limit it. `u.twN` limits Avranthian's second spell to friends (`k4pVmOk`). States: hook, fear, mad. `k4pMad` uses Method in Madness by itself before shooting.
- Bloodpriests are two options, one per size, that need Avranthian as the General.
- Pictures: `cd src && python3 k4_img_twilight_kin.py <folder>`. Stand-ins are named under the picture (`cap`): Crone Hag, Soulbane on Nightmare, Navigator on Void-Skiff, Skiff Reel, Nightmare's Creepers, Impaler Berserkers. Soulflayers come from a 124 px Companion picture.
- Checked: 240 simulated games, every unit used, no overlaps, units off the table or dead links; builder, wiki and Play on desktop and phone sizes; no pictures in the printout.

### Xirkaali (v1.247)
- Source: Ian's saved Companion page (.mht), empty list, so `orders` is []. Orders and rules in own words after Mantic's "Arrogance Army Focus: Xirkaali", kowmasters.com printouts (events 477, 481, 491, 504) and the honest4s review. No rule is without a text.
- Army id is `xirkaali` (the page's id), the wiki page is `xirkaali-empire`. render() in wiki.tpl.html now also finds a page by its `k4army`, which fixed the builder's wiki button for the Trident Realm too.
- kow_parse.py: "Mon Inf" was read as Monster, now Monstrous Infantry.
- Guesses: Lightning Reflexes on 4+ and only against shooting, not spells; For the Greater Good lasts the Turn and the unit may still Charge; a Troop of Janissaries adds the enemy's Defence once (the printouts only show Regiments, twice); types of the three company units; Devastated halves X.
- Play: `k4pBigX` is X, added to the extra attacks. `k4pBane` is Bane of Magic. Units with an artefact carry `u.na`, their values without it; `k4pNoArt` swaps both ways and state `sil` swaps back when it ends. `k4pSilence` picks the dearest artefact in range after the order and again before shooting. `k4pSteal` adds the spells of enemies within 18" as `stl` before the Ranged Phase. States: pack, hound, sicem, great, rflx, sil. `S.r6` re-rolls 6s to damage.
- k4pPr: `vs X Trait only` after a phase, and auras with the range after a dash, are now read.
- Pictures: `cd src && python3 k4_img_xirkaali.py <folder>` (needs scipy). Khulan, Baidar and Lieh Lung are Mantic's 3D renders; the first two keep the painted background because the cut-out lost parts. Stand-ins: Lionsnarl Prideleader, Witch Hunter Hounds, Yan Warrior Monks.
- Checked: 150 simulated games, every unit used, no overlaps, units off the table or dead links.

### Orcs (v1.249)
- Source: Ian's saved Companion page (.html), empty list, so `orders` is []. Orders and rules in own words after tabletopbattles.com ("Arrogance: Favourite Faction Updates" and the 4th edition Orcs preview), kowmasters.com printouts (events 476, 481) and the kronikikampanii.pl tier list.
- Guesses: Chain Lightning rolls as many dice as the damage on the first target (and the app picks the second); Invigorating Carnage has no Trait limit; Thunderstruck also counts for shooting; Redeploy (below); Height 3 for mounted heroes; Cleaver and Club of the Storm Giant are `ex`, neither is forced.
- Redeploy was missing in five other armies and now works for all of them. Meaning taken from "Vohdler can redeploy one unit after deployment": after deployment, before Scouts, take up to n units off and place them again in the own zone; (Self) is the unit itself; several sources add up. Play: phase `redep`, `g.red` {n, self, L}, `g.redQ` the sides still to come, then the normal deploy phase with only those units. The AI picks units with no enemy in front of them.
- New keys. Order `eng` {tn, min}: other numbers for a unit that started its Turn Engaged (`u.eng0`), read by `k4pCmdO`. General `free` {unit id: sizes}: these sizes do not count for the limit (Thonaar).
- Play: orders greenr, carn, harn, skull, upat; states grn, carn, skul, upat, thun. `k4pCmdOnly` is the one order a unit that is no Commander may give (Valour of Man, War Drum). `k4pStr1` and `k4pCmdPair` handle "Strategist (X only)": the second order is allowed if one of the two is X; `c.cmdL` is the last order. `k4pChain` is Chain Lightning.
- Pictures: `cd src && python3 k4_img_orcs.py <folder of store pictures> [unit ids]` (needs scipy). Stand-ins are named under the picture (`stand`): Stormbringer, Vohdler, Thonaar, Stormbringer on Helstrike Manticore, Krusher, Ax, Orclings, Reborn Legionaries, Tundra Wolves.
- Checked: 163 simulated games against all armies, every Orc unit used, no overlaps, units off the table or dead links; limits, orders and dice by script; builder, wiki and the Redeploy step on desktop and phone sizes; no pictures in the printout.

### Siege (Beta) and dice roller (v1.166)
- src/kow_siege.py: the Siege (Beta) chapter from Mantic's Siege Rules (Beta) PDF, plus FORTS (name, Ht, De, Ne, note), which build.py also puts in K4.forts for the dice roller. src/kow_siege_img.py <pdf> takes the 4 paintings out of the PDF without the watermark.
- The Beta contradicts itself on Siege Artillery (75 or 80 points) and gives no points for Wall Trap; the chapter says so. Siege units are not in the army builder.
- src/kow_dice.js, prefix k4d, injected at __K4_DICE_JS__ after kh_dice.js. It reuses khdRollPool, khdAtt, KHD_MAX3D and the Armada helpers (arDie, arRollExpr, arD3, arPl, arSg, AR_ICO, ar-* styles), so keep those working. State ewp_k4_dice_v1, log ewp_k4_dice_log_v1.
- Order of maths: Devastated halves the unit's Attacks, Rampage is added, flank or rear multiplies, then half the dice if more than 6 is needed. Whether Rampage is halved too is a guess (it is not).
- k4dNerveRes(a, b, {dmg, ne, af}, add) is the Nerve table; Play AI should reuse it.
- K4D_SIEGE lists the siege rolls; add a row to add one.
- Since v1.208 every special rule and all 25 spells follow kow_adv.py (`k4dSpell`, `k4dMgSet`). If a unit meets several Shattering, Dread or Brutal sources, only the best counts.
- Checked by simulation: 10 attack set-ups and 6 Nerve cases match the worked-out odds.

### Play AI (full rules since v1.208)
- Files, joined by build.py into `__K4_PLAY_JS__`: `kow_play.js` (set-up, deployment, movement, screens, clicks, saves), `kow_play_rules.js` (pure rules: special-rule parser, states, sight, cover, charge paths, strike and nerve maths), `kow_play_run.js` (turn flow, runs orders and rolls), `kow_play_ai.js` (choices). Prefix `k4p`, state `P4` (match in `P4.g`), storage `ewp_k4_play_v1` (save format v: 2, older saves are dropped), overlay `#k4p` with class `sk kp` so it wears the Historical look. Opened from `#btnSkirm` when the game is `k4`.
- Borrows drawing and geometry from kh_play.js (`kpUnitSvg`, `kpLabels`, `kpLandImg`, `kpTerrain`, `kpCorners`, `kpFaceOf`). Those that read `KP.g` run inside `k4pBorrow`, which lends them `P4.g` and puts `KP` back. `k4pOpen` empties `#kp` and `k4pClose` empties `#k4p` because both svgs define the same ids.
- Bases and heights come from `BASES` and `HEIGHTS` in kow_rules.py. A unit in kow_units.json can override them with `"base": "50x100"` and the rule `Height (n)`. New units need nothing else: guns, spells, artefacts and rules are read from the unit's strings (`k4pPr`, `k4pArms`).
- Turn: `k4pTurn` > move > `k4pToShoot` > `k4pEndShoot` (Ranged Nerve) > `k4pFights`/`k4pFightGo`/`k4pFightRun` > `k4pRgNext` (post-combat orders) > `k4pEndTurn`. Engaged pairs live in `g.links` ({a, b, face}); always go through `k4pLink`/`k4pUnlink`. Timed states go through `k4pSetSt` and expire by `g.tc` (player turn counter).
- `k4pAsk(side, why, up)` is the only place a seat changes: it hands over in pass and play, saves and renders. Use `k4pMine`, `k4pWho`, never "You" or "AI" directly. Pass and play and the turn timer come from play_pnp.js.
- Not built, listed on screen from `K4P_PLANNED`: scenarios and Unit Strength scoring, Siege. Rules an army has that are not in `K4P_USED` are named on the set-up screen. Update both when adding one.
- `K4P_VER` and `K4P_UPDATES` are the what's new note; keep `K4P_VER` the same as version.json when Play AI changes.
- Ranged pop-up: with more than 4 choices over several targets it asks for the target first (`P4.tg`), then the weapon or spell.
- AI: charges scored by `k4pChVal` (expected damage, chance to Rout by `k4pPRout`, risk), moves by `k4pVal`/`k4pThreat`, shots and spells by `k4pShotVal`, attack splits by `k4pSplit`. Skill uses `SK_DIF`.
- Guesses: table size by points (500 or less 3x3, 1,000 or less 4x4, more 6x4); a standard game is won by 10% more points Routed; terrain heights for sight (woods and buildings 8, hills 3, the rest 1); Fearless does not stop a Rout on a Devastated unit; Forward! runs into an enemy only after Routing a Yielding unit to its front; one-use healing artefacts are used by themselves when they help; Drain Life heals the most damaged friend in range; friends slide aside in the shortest way that fits; post-combat orders are given one unit at a time.
- Test: set `P4.auto` and `P4.fast`, call `k4pNew` and `k4pEdgeRoll`, then step with `k4pPump(n)`. After every step check overlaps, units off the table and links to dead units. v1.208: 100 games (half with random extra rules, guns, spells, artefacts) ran clean.

### Damage bars and roll pictures (v1.231)
- Ian: a better way to see how many wounds a unit has, and unit pictures in the rolls.
- Units have no fixed number of wounds, so the bar is damage against the printed Nerve (`k4pHp(u, d)` = [damage, Nerve], Nerve 0 when the unit has none). Colour (`pcHpC`): green while 2D6 cannot reach the Nerve, amber from there, red when an average 7 does. Text under the bar on the card (`k4pHpSay`) uses the real Nerve with auras and Dread, not the printed one. Brutal is left out because it depends on the attacker.
- Shown on: the map label (bar always, number once damaged), the Selected unit card, the army lists, the cards beside the dice, and as a chip (`k4pChip`, `k4pNd`) on targets in every pop-up.
- Shared helpers in play_core.js: `pcHp` bar, `pcHpT` text, `pcHpC` colour; CSS in play_theme.css. `kpLabels(K, hp)` in kh_play.js draws the bar only when given `hp`, so Historical is unchanged and can switch it on by passing a function.
- `pcSides` calls `find(id, roll)`, and a found unit may carry `hp`. `k4pQ` stores every unit's damage at the time of the roll in `dm`, because the whole attack is worked out before the dice are shown and the bar must not give the result away.
- Online: `netPicOut`/`netPicIn` carry the two numbers as `h`.
- Pictures beside the dice already worked while the 3D dice roll, but were 56 px on phones and missing from the "All rolls" list. Now 74 px on phones, loaded at once instead of lazily, and every row of "All rolls" has them (`.r3h-rp`). The list and phone size are shared, so all Play modes get them.
- No dice window, so no pictures, when 3D dice are off, the device asks for reduced motion, three.js cannot load, or a roll has more than 80 dice.

### Mini rulebook lore in the Pannithor wiki (v1.170)
- `src/pn_kow4.py` holds the text and pictures of mini rulebook pp. 42-47 and can be run again at any time (after `pn_kow.py` and `pn_kowbook.py`, before build.py). Two new pages, "Good, Neutral and Evil" and "The Six Divisions of Pannithor", and a section "4th edition mini rulebook lore" on Pannithor, Halpi's Rift and Xirkaali Invasion. Only what the wiki did not already say was added.
- Pictures `images/pannithor/kow4-*.webp`, cropped inside the thin white page frame of the book. The places and seas on the Six Divisions page are read off the map by eye. The caption "A harbour city of the Noble Peoples" and "A burning land of the forces of evil" are guesses, the book gives no captions.

## Kings of War: Champions (v1.164 on)
- Game id "kc", prefix kc, title word "Company Builder". Saved lists: ewp_kc_lists_v1 / ewp_kc_current_v1. No dice roller: the cards do not say how hits, damage and Nerve are rolled. Set `dice` in GAMES and add one when Ian uploads the rules.
- Sources: Ian's unit card PDFs v1.1 (MGKWA114 The Bloody Cardinal, MGKWB114 Sallustis) and, since v1.184, the Z'akke Company Box cards (no version printed on them). "No points, no list building, fixed box" comes from Mantic's articles "What Is Kings of War: Champions?" and "Get Started Now!". Rule texts are short rewrites, every number kept; the Card button shows the printed wording.
- src/kc_units.json = {gloss, companies[]}. Company = {id, name, faction, color, wiki (Pannithor slug), cards (label), units[], orders[{n, t}], pic}. No units = "Unit cards coming" tile; `pic` is only for those tiles. Unit = {id, name, type, base, sp, me, sh, de, us, att, ne, rules[], lore, champ {n, t}, ranged [{n, r, k[]}], wiki, pic}. gloss keys use "(n)"; the app puts the unit's value in for n. build.py stops if a rule has no gloss text.
- Add a Company: 1) fill its units (same order as the card PDF) and orders in kc_units.json, 2) `python3 src/kc_images.py cards.pdf companyId` (needs poppler and Pillow; PDF pages must be front, back per unit, then Faction Orders front, back), 3) check the printed photos and order icons, 4) build. No app code change.
- kc_images.py writes images/champions/: <unit>.webp (photo on black, skipped when the unit has `pic`), <unit>-front/-back, <company>-orders-front/-back, <company>-order-1..3 (icons, fixed crop positions). Champions use the full Pannithor wiki photo, because the card photo is cut off.
- src/kc_rules.json = hand-written rule chapters (add the rulebook here, same section format as the other readers). src/kc_data.py adds the Special Rules, Champion Rules and Faction Orders chapters from kc_units.json and finds which pictures exist.
- src/kc_builder.js/.css: a new Company starts with all its units; each unit once. kcStatus = missing units. Print uses khPrintShell, no pictures.
- Guesses: Company names use the Champion's name; tile colors; the other Champions come from the wiki page.
- Same version: `data-openrules` buttons inside the builders did nothing in every game (the listener only covered `.soon`). The listener now sits on `main` and covers all of them.

## Kings of War background book in the Pannithor wiki (v1.165 on, 4 phases)
- Source: Ian's two PDF halves of Kings of War 3rd edition, "The World of Pannithor" background (book pages 1-163 and 164-325). Everything is rewritten in new words. No army rules or stats are used.
- Text and pictures live in src/kowbook/*.txt, read in file name order. src/pn_kowbook.py <book pp.164-325 pdf> <book pp.1-163 pdf> loads them into pannithor_wiki.json, pannithor_images.json and ref_links.json. Without the PDFs it only reloads the text and checks that the picture files exist. --force makes the pictures again. Safe to rerun: it first removes its own pages (kb: 1), its own "World of Pannithor lore" sections and the fac fields. Run it last, after ar_wiki.py and the other pn_*.py scripts.
- Record heads: `% new kind | Title | aliases | pages | tag`, `% unit army-slug | Title | aliases | pages`, `% add existing-slug | pages`, `% pic slugs | file | caption | part | pdf page | box`. An alias starting with ! is taken away from the page that had it. box is "l t r b" as fractions of the page, empty for the whole page, or `fig k` for the k-th largest picture on the page cut out onto black (src/kb_fig.py).
- If a new title already has a page, the text joins that page and the loader prints "joined". If an alias is already used it is dropped and printed.
- New wiki kind "unit" (Units). A unit page has fac = a list of army page slugs (in a record: slug+slug+slug, the first is the main one). The army page shows a "Units and creatures" card grid, the unit page shows an "Army" line, and the Units list groups pages by army.
- Wiki pictures open the full-size file in a new tab when tapped (all wikis).
- Section link: Kings of War home and each army page there have a button to the matching wiki page (K4_WIKI and k4WikiBtn in kow_builder.js). Army ids equal wiki slugs, except samples, which goes to kings-of-war.
- Guesses: the store link for this book is the Kings of War books page, because the book itself has no store page of its own that could be confirmed. Valandor the Great is the hero, the Armada ship Valandor keeps its own page. "War of the Shires" is a made-up descriptive name (the book gives none). The ranger pictured with the Brotherhood is only probably Swain. The Herd has its own faction page and the old Beastmen page points to it. Alias clashes with Armada ships (Pegasus, Komodons, Scorchwings) stay with the ships. Antovar and Bosilean are treated as one man because of the diary heading.
- Phase 4 finished the book (Orcs, Riftforged Orcs, Ratkin, Nightstalkers, Undead, Varangur). Totals: 435 new pages, 104 older pages extended, 186 pictures.
- More guesses: the order of events in the Magnilde and Varangur stories. Morgoth and Mhorgoth the Faceless stay two pages. Sketches with no caption are matched to units by look only (Immortal Guard, enslaved guardian, most Ratkin and Riftforged sketches, stormslayer, phantom, revenant king). The vampire painting on Lady Ilona's page is only probably Ilona, so its caption names nobody.
- Common words (Terror, Horror, Butcher, Stalkers, Enforcers, Fallen, Magi) are not aliases, because they would turn ordinary words into links.
## Armada FAQ v1.1, tournament guide, campaign rosters (v1.168)
- Sources: Ian's four PDFs (23 Dec 2026). Map Pack v1.0 is byte-identical to the one already used, nothing changed. The roster PDF is the two blank Seas Aflame campaign sheets, now printable (`arRosterPrint`, buttons `data-arroster`), no pictures.
- `src/armada_faq.py`: "FAQ and Errata" chapter, inline fixes to armada_rules.json and text in ar_desc.json (source letter `e`). Safe to run twice; run again after armada_seasaflame.py. `src/armada_tourn.py`: "Tournament Play" chapter and the roster section. Both are called by armada_build.py.
- The FAQ gives no rule text for the hidden options in plans/armada-missing-rules.md, so that list is unchanged.
- Tournament guide oddities: kraken VP 18 is in two bands (lower one used), kill scenarios ask for a 250 point lead (looks like a misprint, app keeps the rulebook's 10%), flagship damage bands overlap at 70 (lower one used).

### Play AI (armada_play.js)
- `A.evs`: ships that rolled to evade in this step cannot fire as she bears at its end. `apClearFull`: after a collision, turn until a whole move step is clear, else until 0.6" is.
- `apTackDs` / `apTack(u, tryIt, side)`: either tack, blocked ones disabled, AI takes the better position. `apDisStay`: stay anchored after disengaging. Becalmed to 0 Movement drops to Anchored.
- Kraken: no raking, `g.krx` opens as-she-bears fire after its move with a pseudo activation (`g.act.id` "kr"). AI fires at it only for 2.5+ expected damage.
- Grapple starter first on an initiative tie. Mastery of Flame and a second blaze marker cancel out. Attrition adds damage after multiplying.
- Upgrades added to AP_OK: Lightweight and Additional Weaponry, Ogre Mercenaries, Magical Rudder, Boarding Axes, Crow's Nest, Chain Shot, Unstable Magic Powder, Kedge Anchor (person only, AI ignores it), Vial of Sacred Water, The Scrying Gem (`apGem`, `g.gemq`, asked only before an enemy ship acts). Once-per-game keys in AP_ONCE.
- `apTP`: tournament points on the end screen.
- Guesses: no turn when staying anchored after disengaging; Additional Weaponry adds the first type the ship has in the order H, L, C, IDW, and the front/rear one goes to the position with more weapons; Unstable Magic Powder counts only red dice as hits and misses; chain shot's extra damage also applies to indirect hits.
- Still outside the Play AI: fliers, fortifications, the ten Seas Aflame scenarios, magic (no spell cards), Lucky Crew on skill tests and boarding.
- play_core.js `pcPlace`: a popup too tall for the narrow side strip kept the strip's width and ran off the screen on phones; it now goes back to normal width.

## Vanguard (v1.172 on)

Game id `vg`, list keys `ewp_vg_lists_v1` / `ewp_vg_current_v1`. Sources: Free Rules 1.5, FAQ v1.3, Warbands stat cards, token sheet (Ian, 23 Dec 2026).

Files
- `src/vanguard/units.json`: one unit per line. `f` faction, `c` classes, `r` races, `b` base, `p` points, `s` [Sp,Me,Ra,Ar,Ne,Wn,H], `k` special rules, `ra`/`me` dice, `al` alignment, `pd` Power Dice (R/W/B letters), `star` named, `lim` own maximum, `w` weapons {n,r range,d dice,k rules}, `e` equipment names, `o` paid options {n,p,rep replaces weapon}, `sp` spells [name, s|l], `ab` abilities.
- `src/vanguard/abilities.txt`: `Name|text`. Same name with different text on two units: `Name@Unit`.
- `src/vanguard/factions.txt`: `# id|Name|colour|wiki slug`, then `L|` lore, `A|name|text` Warband rules, `S|name|text` faction spells.
- `src/vanguard/specials.txt`, `spells.txt`: `Name|text`.
- `src/vanguard/pics.txt`: `unit id|source|note`. A note is shown under the picture (stand-in models). `u:id` reuses that unit's picture.
- `src/vanguard/rules.txt`: `# chapter`, `## section|page`, `!picture|caption` (images/vanguard/rules), `- ` bullets, `|table|`, `> ` notice box, `TOKENS`, `SPELLS`, `SPECIALS` placeholders.
- `src/vg_data.py` joins it all and stops the build when an ability or rule has no text. Spells without text only give a notice in the app.
- `src/vg_builder.js`, `.css`: prefix `vg`. Warband checks are in `vgCaps` and `vgIssues`.
- `src/vanguard/tools/`: how the PDFs were read (1 to 6 in order, `VG_WORK` = work folder with the PDFs' text and pages). Rerunning 5_pics.py overwrites the hand-composited sketches tkin-shadow, rhordia-house-guard, herd-longhorn.

Adding units: add the line to units.json, any new ability text, a picture `images/vanguard/<id>.webp` and a pics.txt line; build. Adding rules: rules.txt. Equipment list when the rulebook comes: units already have `o`, a general list needs a new block in `vgOptHtml` and `vgModelPts` (no equipment for BEAST/MACHINE, FAQ 9.2, 9.3).

Guesses
- Power Dice faces: red 0,0,1,1,1,2, white 0,1,1,1,2,2, blue 0,1,1,2,2,3 (photo agrees with the visible faces, the documents never list them).
- Mercenaries: no hiring rule in the documents, any faction may take them within normal limits.
- Limits at sizes other than 200: from the printed formulas; between 101 and 149 points no Large models except a Large Command.
- Faction colours. Purple token = spell effect.
- Stand-in pictures (noted in the app). 19 units have no picture.

### Vanguard in the Pannithor wiki
`src/pn_vanguard.py` writes the wiki part from src/vanguard: a "Vanguard warband" section and up to 4 model pictures on every faction page, model pictures on unit and people pages with the same name (only same faction, only real pictures, only pages with 3 pictures or fewer), stories, named characters and factions on the game page, and one page (`vg: 1`) per line of `src/vanguard/people.txt` (`unit id|title|text`). Safe to rerun, it first removes its own work. Run it last, after pn_kowbook.py and pn_kow4.py. When main's wiki JSON moved: take main's files and rerun it.
- `[[vanguard]]` in a wiki text becomes the button to `index.html#vanguard`; app.html reads that hash and opens the game.
- The people texts are written from class, race, rules and weapons on the unit entries, since the documents give no biographies.
- `u.w0` (vg_data.py) is the unit's own wiki page, shown as a second wiki link on the unit.

### Vanguard dice roller
`src/vg_core.js` holds what the roller and the Play AI share: `vgProf` (unit entry to numbers and flags), `vgRollSet` (D8 pool: exploding 8s, 1s fail, Vicious/Marksman re-rolls, Parry/Dodge, Sneaky), `vgNerve`, Power Dice faces `VG_PF`. `src/vg_dice.js` is the roller (state `vgd`, saved in `ewp_vg_dice_v1`, log `ewp_vg_dice_log_v1`). Change a rule in vg_core.js and both follow.
- Parry and Dodge re-roll an 8 first, before it explodes. A die that Vicious re-rolled is left alone (FAQ 1.1).
- 3D Power Dice: die kinds `vgR`, `vgW`, `vgB` in play_core.js, painted by `vgPaintP`. Dice floor theme `vg` (cobbles).
- The scenario roll is the app's own (two scenarios in the free rules, no table).

## Armada Play AI: Seas Aflame (v1.172 on, 3 phases)

Phase 1, fliers (v1.172). Code in src/armada_air.js (prefix apFl), appended to armada_play.js by build.py. armada_play.js calls it through apFl(u) checks.
- Activation: apActStart sends fliers to apFlBegin (nerve test if crippled) and apFlReady. State in g.act.fl: M, left, seg (straight inches since the last turn), tot, att, hov, plan (AI). Phases fly, fturn, fhov, fdef (your flier is attacked and you choose fight or dodge).
- apFlTargets lists enemies straight ahead that can be cleared this move, with the distance where the flier stops to attack: clear of the target and, if the move allows, 4" since the last turn so it may turn afterwards.
- AI: apFlPlan tries up to three legs with turns between, scores apFlVal (damage dealt against damage taken, by points per structure point) and where it ends (apFlPos).
- Ships ignore fliers for collisions, sight lines, closest target and AI positioning. apFlSlide moves a flier aside when a ship ends on it.
- Guesses: fliers do not block sight; wind, becalmed, swell, gale, squalls, lightning, the vortex, the kraken, explosions and drifting shots do not touch them; they cannot attack the kraken or surrendered ships; retaliation uses the printed Crew Strength (halved if crippled) without Corsairs or Ogres; surrendered ships next to the target do not fire back; a move that ends off the table leaves like a ship; fliers may deploy over terrain; Flock of Giant Parrots has no turn colour in the data and gets 30 degrees; in Attack Waves a flier does not score by leaving, but a lost one gives 1 VP.

Phase 2, fortifications (v1.178). Code in src/armada_fort.js (prefix apFt), appended after armada_air.js by build.py. `apNs(u)` means flier or fortification, for rules that only touch ships.
- Placing: phase "forts" runs from apStartDeploy before the ships (`g.ftDone`). apFtWhy holds the placing rules, apFtSpots lists legal spots on a half-inch grid (cached in AP.fts), taps snap to them. `u.host` is the index in g.ter of the ground it stands on. apFtBank adds one sandbank when no spot is legal; if that fails too the fort is left out.
- Movement: apHitAt returns a "land" hit with `v` for a fort, with no 2" shore penalty for large ships. AI steering and tack checks use the same hit.
- End phase: apEndPhase calls apFtEnd first (`g.ftq` queue, one roll-off, then alternate; `g.ftT` marks the turn). apFtAct: fire test, Repair Dock, then apShootStart. apFtNext replaces apNext when a fort ends its activation.
- Shooting: apPosns gives the "all" position `rb: 6`, apWr(p, t) is the range with it. apMG and apLC return whichever once-per-game re-roll the unit has (Master Gunner or Artillery Master, Lucky Crew or Captain of the Guard).
- The ground a fort stands on does not block shots from or at it. Ships may ignore a fort when it is closest.
- Scores like a ship of its size.
- Guesses: the added sandbank; a sandbank also counts for Sea Forts; the Repair Dock mends the most damaged anchored friend by itself, before the shooting; Repair Dock uses the ship's own repair bonuses; Witch-fire is used on the first shot that does damage and does not work on forts; damaged forts keep all their weapons; a side with only forts left has not lost; the optional rule keeping forts out of each other's firing range is not used.

Phase 3a, five Seas Aflame scenarios (v1.179). Code in src/armada_seas.js (prefix apSa and per scenario), appended after armada_fort.js. Scenario numbers 11 to 20 are Seas Aflame 1 to 10 (16 and 19 came in phase 3c).
- `AP_SA[n]` holds one scenario as hooks: zones, names, fixed (no map mirroring), att (roll-off winner picks attack or defend), defFirst, alt (alternate between two zones), zsplit (D6 for the zone), wind {fix} or {lo, hi}, bad (terrain to remove), add (terrain to add), ter, pre (phase before deployment), speed, start (before the wind roll), end, pos (AI position score), score, done, esc, pick, svg, unit. armada_play.js reaches them through `apSA(g)`.
- Smugglers' Run: phase "cargo", counters in `u.cg`. The AI's are only shown as a count until the game is over.
- apSaFit widens a zone by 20% steps when the next ship has no legal spot.
- Guesses: Map Pack maps for a straight fight are used, with terrain the scenario forbids removed; sailors are placed at random, not in turns; fliers and forts do not count for Blockade, cannot carry loot, and lava does not hit fliers; with fewer than three ships more than two counters go on a ship; game size in Trapped! is the larger fleet's cost; Coastal Raid is played even if the defender has less than 20% in forts; ships that sail off the table keep their sailors; tournament points are not shown for these scenarios.

### Phase 3b (v1.180): Prize Salvage (13), A Daring Rescue (15), The Haunted Isles (20)
- Neutral ships are units with side 2, `kr: true` (reuses every kraken exclusion) and `nb: "prize" | "ghost" | "hulk"`; stats in AP_NB, drawn by apNbSvg. apActive is false for them, apDamage returns through apNbDamage, apShots skips them. Ghost ships are not in apObst or apBlk (ships and shots pass through); the prize is.
- New AP_SA hooks: step(u, s0) after each move step, act(u) after an activation, wind2(g) after the wind roll, fought(u, v, du, dv) before boarding damage, board(u, v, du, dv) after it, grapAI(u, L), choice(u, L, live), escE(u) ("cw"/"ce" = through the corridor on the west/east edge). pos gets the planned speed as a fifth argument because a ship at full speed cannot grapple.
- 13: g.pz = artefact still aboard, u.art = carrier, g.artxy = counter in the sea. Grappling the prize links the ship to every enemy already on it, so the normal fight, disengage and shooting-into-a-grapple code applies.
- 15: phase "pick" (g.pk "capt" or "wave") before the forts; u.capt = holder, u.res = second wave, g.capEsc = side that got away, g.capDead.
- 20: reuses scenario 4's u.loot code; apIsles returns only the central island. apGhostEnd moves the ghosts after scoring.
- Guesses: after winning a boarding action at the prize only the ship whose activation it is searches. A surrendered ship with the artefact or the captain scores nothing for its side, but can still be boarded. A boarder that would be destroyed by the action cannot take the captain. Whoever boards the holder may take the captain back, defenders included. The second wave is placed for both players, facing in, as in Attack Waves. Fliers may attack the captain's ship, but the AI's do not. The captain's ship is ignored as the closest target. The treasure island is 7" across. Ghost ships do not block sight. A ship that stops on a ghost ship pushes it aside; a ghost that would leave the table stops at the edge. A lost flier is worth 1 VP and a lost tiny ship nothing in The Haunted Isles.
- AI against AI: in A Daring Rescue the defender wins most games when the attackers have few ships that can board; with four large ships a side both win.

### Phase 3c (v1.182): Capture the Fort (16), The Hunt for Dread Orctober (19)
- 16: g.tf = {own, cs, uid, crew, chT, defT}. The tower is a neutral unit whose side becomes the holder's; apTowerUp puts it in the end-phase fort shooting (apFtEnd). u.ash = crew ashore, u.cs0 = crew lost. Phase "sfort" holds the player's choices (apSfFloat, data-ap "sf..."). u.sfT stops a second claim in the same turn.
- 19: apHulkEnd scores the boarding damage, ungrapples, moves 6", tests evades and collisions, pushes ships clear and then fires. g.kAtk marks who fought it.
- apNbPanel is the side panel for every neutral unit (no ship card, no fake hit points).
- AI: apSfPos rewards stopping where the ship will be within 4" of the island; without the look-ahead for the slowing step nobody ever stormed.
- Guesses, 16: claiming the empty Fort is automatic when an anchored ship ends its activation within 4". Squadrons and fliers cannot claim or storm. A ship with no crew aboard still sails and shoots. Crippled attackers storm with half Crew Strength. Veteran and inexperienced crews get +1/-1 to hit when storming, and the Fort shoots with the skill of its crew. The -2 for having changed hands replaces the -1 for having been defended; the first capture counts as changing hands. A ship that got its crew back or fought this turn cannot claim that turn. Flier attacks on a ship with no crew do not do 6 per hit. The island is 6" across. Players' forts may not be built within 6" of it.
- Guesses, 19: collision with the hulk uses the XL dice with no full-speed bonus. A ship that evades but would still be overlapped is pushed clear. The hulk ignores forts and fliers, leaves the game when it crosses the east edge, needs its skill test to shoot into a grapple, and cannot be shot at. Players' forts may not be built within 4" of the centre line. Lost squadrons, fliers, tiny and small ships score nothing.

## Vanguard Play AI
- Files: `vg_play.js` (state `VP`, match `VP.g`, terrain, geometry, sight, movement field, dice queue, runner), `vg_play_rules.js` (attacks, armour, nerve, wounds), `vg_play_ab.js` (abilities, spells, action limits), `vg_play_run.js` (deployment, Rounds, Turns, group actions, scenarios), `vg_play_ai.js`, `vg_play_ui.js`, `vg_play.css`. Prefix `vp`, button attribute `data-vp`, save key `ewp_vg_play_v1`. The UI exit function is `vpLeave`; `vpClose` is the engine function that ends an activation.
- The rules run as generators that yield asks, dice and waits. `vpRun` drives them, `vpAnswer` feeds a command back. A saved match restarts `vpMain()` from `VP.g`, so all lasting state must live in `VP.g`.
- Adding units: data only. An ability not listed in `VP_MT/VP_RT/VP_ST/VP_T/VP_PASS` (or a spell not in the supported list) is shown on the set-up screen under Notes and struck out on the model's card. `vpUnused` makes that list.
- Unsupported on purpose: Blade Master, Savage Impact, Leap of Death, Cannonball, Dastardly Traps, Braaains, Barrow Guard, Flask, Spell Siphon, Insane Power Surge, Tribal Authority, Lurker, Ambush, Endless Swarm, Entomb, Attack From Below, Unworthy Sacrifice, Master Tactician, His Master's Voice, Eye of the Abyss, Intimidating, Kyron's Hunt, and spells whose text is not in the free documents (Dazzle, Tanglefoot, Chain Lightning, Waterlogged, Veiling Fog, Nightfall, Summon Familiar).
- Simplifications: models fight flat against a side of a base; buildings are solid with no climbing, jumping or falling; Group Shoot targets are chosen one at a time; a Power re-roll takes the lowest die; wagons are placed automatically; the Defender's fallback edge is the nearest road end; Slaver's Whip, Dodgy Grenades, Go Long and Wild Attack are used at 1 Power only; the Magma Blast shot is a short action; the first Turn in Baggage Train is a roll-off.
- Ready-made Warbands: `vpAuto(faction)`, 200 points, seeded by the faction. Units with pictures are preferred unless there are fewer than 6 or no Command model among them (Kingdoms of Men).
- AI: every option gets a value (expected points killed, risk, position from `vpPos`). Easy never spends extra Power on dice and slips often, Normal slips sometimes. Hard also plans ahead: `vpLookPick` plays its best options out on a copy of the match to the end of the enemy's next Turn with fresh dice (it never sees the real rolls), about half a second a decision. The simulator switches that off (`VP.nolook`) to stay quick.
- UI: hints and the action menu sit in the bottom bar when they fit; if not, the menu folds to an Actions button. On short screens attack options go in the bar too (`vp-nop` hides the sentence, `vp-bo` shows short odds). Selecting a model zooms in on short screens.
- Portraits are drawn a third wider than the base; the square under them is the true base.

## Rules version on every game name (v1.183)
- Ian (23 Dec 2026): each game section name says which version of the full rules it has, like "Kings of War v4.0".
- One place to edit: GAMES in src/app.html. `ver` is the tag, `verNote` the sentence shown at the top of the Rules contents page and as a tooltip on the header tag. verName(id) gives "Name vX", verTag(id) the tag or "(version unknown)" when `ver` is empty. Used by the game selector, page header, browser title, builder home pages, Play AI setup titles and printouts.
- An edition number becomes vN.0 when the book has no version number of its own. Epic Warpath v1.1 (rules text says version 1.1), Firefight v2.0, Deadzone v2.0, Armada v1.0, Halo v1.0 (2024 book, not 1.5), Kings of War v4.0, Vanguard v1.5 (Free Rules 1.5), Historical v2.0 (2016 book, 2nd edition Kings of War), Champions unknown (no rulebook in the app, cards are v1.1).
- Deadzone: Ian chose version 2 until he uploads version 3. The builder data and the reader chapters with pp. 13-87 are 3rd edition text, and the FAQ and Errata v1.2 is for the 3rd edition. verNote says so. Update it when the rules change.
- Firefight v2.0 is inferred: the free rules pages have no printed edition, but Marauders are their own faction, which is new in the 2nd edition.
- When rules of a new version go in, change `ver` and `verNote` in the same update.

## Nexus Psi and second edition Deadzone units (v1.185)

- Sources: Deadzone: Nexus Psi (2016, 52 pages) and the second edition Deadzone rulebook, uploaded as two halves. The two "versions" of the rulebook are one book: core rules to p. 49, army lists from p. 50.
- Text records: `src/nexuspsi/1_nexus.txt` (story) and `2_units.txt` (units and mercenaries). `% new | title | kind | options` makes a page, `% add | slug | h or p | options` extends one (h = own heading, p = labelled paragraph). Options: `alias` (replaces the list), `fac`, `dzu`, `weapons`, `title`, `src` (`N` = Nexus Psi, `R` = rulebook, printed page numbers).
- Order: `dz_nexus.py` (builder units and pictures), `wiki_nexus.py` (pages, safe to rerun), `wiki_nexus_img.py [folder of extracted pictures]`, `wiki_images.py`, `ref_links.py`, `build.py`. New pages carry `np: 1`.
- `fac` puts a page in the "Units and creatures" grid of its faction. `dzu` lists Deadzone builder unit names, shown as a Deadzone stats table (`DZ_COLS` in `wiki.tpl.html`).
- Pictures: `src/nexuspsi/pictures.txt` lists file, extracted image, page, caption and wiki pages. Files are `images/wiki/np-*.webp` (Nexus Psi) and `dz2-*.webp` (rulebook); four single models are in `images/units/` (recon-unit-n32-19, dr-gayle-simmonds, stage-2b-burster, murderbirds). Left out: page furniture, rules diagrams, terrain tiles, and unit photos the wiki already had.
- Builder additions: Recon Unit N32-19 and Recon Drone (Enforcers), Plague Enforcer (The Plague). Everything else in the two books already has a third edition profile, so those were not changed.
- Guesses in those three profiles: the books have no HP or base size, so size 1 models get HP 2 and a 25mm base like other size 1 models. N32-19 is a Living Legend (one per list), the drone a Troop worth 0 VP so it does not unlock Specialists, and the Plague Enforcer a Specialist. The drone is 0 points and its note says it needs N32-19; the builder does not enforce that. `Tag`, `Experimental` and `Non-Lethal` keep the book's names.
- Builder picture matches made from equal stats: Stage 2a 'leaper' = 2A, Enforcer Operative = Enforcer, Pathfinder Infiltrator = Pathfinder Specialist on bike, Neuro-linked Chovar = Chovar Psychic, Rebel Cell Leader = Rebel Commander.
- Wiki choices: `Nexus Psi` is now the planet page and the outbreak keeps its own page. Gail and Gayle Simmonds, and Rieker and Reiker City, are the same; both spellings link. The mercenary The Survivor is taken to be Slobodan Chovyek. Bursters are Stage 2B in this book, but the Warpath Sourcebook lists the two apart, so both pages stay.
- Rules from Nexus Psi (zombie rules, elite lists, campaigns, exploration table) belong to the Deadzone Play AI work, not to these files.

## DreadBall (v1.189 on)
Game id `db`, prefix `db`, address `#dreadball`. Second Edition free rulebook plus the Update of 26 September 2021. Everything is typed by hand into `src/dreadball/*.txt` and turned into data by `src/db_data.py`, which stops the build when an ability has no text, a Player has no picture or an advancement table is not six rows.
- `teams.txt`: `# id|name|race|color|race wiki slug`, `L|` lore summary, `Y|` play style, `P|key|role|name|Move|five stats|cost|recommended|abilities`, `X|cards|dice|assistants|cheerleaders`, `V|role|six results`, `T|team rule`, `B|parts id` for the two build-your-own teams (Kovoss Kryptics, Ro-Tek Brutes, parts in `parts.txt`).
- `people.txt`: `C` captains and `M` MVPs, page number, one or two lines of lore, other forms after the last bar.
- `abilities.txt`: short summaries. Update wording wins over the rulebook. `rules.txt`: same markup as Vanguard, plus `PITCH` (own SVG diagram from `cells()`) and `ABILITIES`.
- Check on the data: every recommended team adds up to 970 to 1000 mc, which is where the 1000 mc budget comes from (guess, the free book names no budget).
- Pictures: `src/db_img.py book.pdf martian.pdf` cuts the miniatures (image and mask pairs) out of the PDFs into images/dreadball. It takes about 4 minutes. FIGS lists the picture order per page and role.
- Wiki link of a team: its own page when the wiki has one, else the race page.
- Left out on purpose: the text of the 280 captain cards (the app says a captain brings a deck), and the parts missing from the free documents: league rules, event cards, Coaching Assistant abilities, Punt test, main deck list.
- Guesses: Entry Area is the Entry Hex plus its neighbours, one Captain per team and only of the same team, transfers use the 14 Player limit only, examples of the Kryptics and Brutes fill their "team from the examples".
- `dice: false` in GAMES hides the dice button.






















## Star Saga (v1.187 on)

- Ian asked 23 Dec 2026: Star Saga section with the usual UI, rules, rosters from the book's pictures, lore and pictures in the Warpath Wiki, and a Play AI. Game id `ss`, hash `#starsaga`, wiki is the Warpath Wiki.
- Files: `starsaga/rules.txt` (10 chapters; `# chapter`, `## section|page`, `!picture|caption`, `|table|`, `> ` notice, SKILLS/GEAR/NEXUS placeholders), `starsaga/units.json` (units, skills, gear, nexus cards), `ss_data.py` (loader, stops the build on a missing picture, drops wiki links to pages that do not exist), `ss_images.py <pdf>` (cuts every picture from the rulebook PDF, about 2 minutes), `ss_core.js` (dice faces, blocking), `ss_builder.js/.css`, `ss_dice.js`.
- Unit fields: `s` Move, Shoot, Assault, Defence and Tech (mercenaries) or Health (minions); `h` health track as [shield, green, red]; `c` credits or reinforcement cost; `g`/`k` on a list entry are bought gear and skills.
- Dice kinds `ssA` (red attack) and `ssD` (blue defence) live in play_core.js next to `hfc`. A die's `face` is 0 to 5, `SS_FACES` gives its value.
- `vg_data.block` takes the figure function as a second argument so both games share the rules format.
- Source: core rulebook only. The Mission Book, most Nexus, skill and equipment cards, the Marine card and the plague creature's boss card are not in it.
- From Mantic's free Kickstarter alpha rules, marked where used: dice faces (1 blank, 2 small, 2 big, 1 critical) and the Corporation Marine's profile (5, 2, 2, 2, Health 2, cost 3).
- Read from small card pictures, so could be off: Dr Koyner's Move 5, and which of the 4, 6 and 8 credit costs belongs to Adrenaline Shot, Diffraction Field and Night Visor. Short range is taken as 4 3/4 squares, from the ruler picture.
- Skills are priced at the printed cost (a new team). The campaign prices (double or triple) are explained, not calculated.

## The Walking Dead: All Out War (v1.186 on)

- Sources, both uploaded by Ian on 23 Dec 2026: Quick Start Guide PDF and Blank Character Cards PDF. No rules version is printed in either, so `ver` is empty and `verNote` says so. No full rulebook yet.
- Game id `aw`. Files: `src/aow/data.json` (characters, equipment, supply and event cards, die faces), `src/aow/rules.txt` (reader text, placeholders DICE CHARS EQ SUP EV), `src/aow_data.py`, `src/aw_builder.js/.css`, `src/aw_dice.js`. Pictures in `images/aow/` were cut out of the Quick Start Guide.
- Die faces come from the guide's dice picture. Guesses: the last red face is `2!`, the sixth Panic face is a second `Terrified!`.
- The points of the .22 Revolver are hidden in the guide, so it counts 0 and says so (`np`).
- Keywords without rules text in the guide: Reliable, Dual Wield, Amputate. The Bandages card has a name but no readable text.
- Own Survivors use the blank card's fields and are saved under `ewp_aw_own_v1`. The guide has no group building rules, so the points limit is only the player's choice.
- To add characters or equipment: add a row to `chars` or `eq` in data.json and a cutout to `images/aow/`. Nothing else needs code.
- Dice: kinds `awR awW awB awK awY` in play_core.js (`pcVgF`, `awPaintF`, `awFaceSvg`), floor theme `aw`. The roller is in `src/aw_dice.js`, state `awd`, saved under `ewp_aw_dice_v1`.

### All Out War Play AI (v1.194)

- Files: `aw_play.js` (state, geometry, rules engine), `aw_play_ai.js` (choices), `aw_play_ui.js` (setup, board, popups, panel, simulator, save), `aw_play.css`. Prefix `awp`, state `AWP`, saved in `ewp_aw_play_v1`. Any change to `aow/data.json` or `aow/rules.txt` that touches a rule must be carried into these files in the same update.
- Games: scn 2 is Part 2 of the Quick Start Guide (20 x 20 in, AI opponent), scn 1 is Part 1 (10 x 10 in, solo against the Walkers). Positions in `AWP_MAPS` were read off the guide's set-up pictures, so they are close, not exact. Groups other than the guide's are spread along their table edge.
- Engine: `awpMain` is a generator over the phases act, event, melee, end. It yields ask, turn, walk, enter, card, wait and dice; `awpGo` runs it for the page, `awpPump` for the simulator, `awpDrain` for the AI's look-ahead. `g.phase` is saved, and `awpMain` picks up at that phase after a reload.
- Movement uses a cost field on a grid (`awpField`), blocked by scenery, models and Kill Zones. Shamble is a straight walk that stops on contact.
- AI: `awpCands` lists the legal actions, `awpTry` clones the game and plays each one, `awpEval` scores the result (supplies, health, equipment, risk from Walkers, distance to counters). Samples per action: Easy 1, Normal 2, Hard 4. Error rates come from SK_DIF.
- `awpAIPick` is written for a contest between two groups. It plays the solo game badly; there it is used only in tests.

Readings and guesses, to check against the full rulebook:
- Nerve against Threat: Low panics from 9, Medium from 14, High at 18.
- Kill Zone is 2 in from the base edge.
- Decks: 3 of each of the 5 Event cards; Supply is 3 sticks, 3 pads, 4 ammo, 3 lurkers, 3 traps.
- No more Walkers enter once 12 are on the table.
- Engaged Survivors cannot act. One model may fight Walkers and Survivors in separate melees.
- Damage is shared out by the engine and the bat's re-roll is automatic.
- A counter in a car is searched by touching the car.
- Left out: barrier defence bonus, climbing, Bandages, Amputate, Dual Wield, Reliable. Rule text on the player's own Survivors is shown but has no effect.

Tests (Chromium): 60 AI against AI games per pairing, all finished with no overlaps. Rick and Carl against Derek's group on Normal 21 to 31 with 8 draws; Mirror match with Derek's group on both sides: Hard beat Normal 30 to 24 with 6 draws, Normal beat Easy 37 to 14 with 9 draws. Solo: a simple script that runs for the counters wins 131 of 200. Random click bot: 0 errors, 0 stuck, desktop and phone landscape.

### Star Saga lore in the Warpath Wiki (v1.188)

- Text and picture list: `starsaga/wiki.txt`. `% new | title | kind | aliases | sources | pictures` makes a page (marked `ss: 1`), `% add | slug | sources | pictures` adds a "## From Star Saga" part to an existing one. Pictures are `name~caption`: a plain name is `images/starsaga/rules/`, `=name` is `images/starsaga/`. Source letters are in `wiki_starsaga.py`.
- Order: `wiki_images.py` first (it rewrites wiki_images.json), then `wiki_starsaga.py`, `ref_links.py`, `build.py`. `wiki_starsaga.py` can be rerun.
- The rulebook has hardly any story text, so the story and the biographies come from Mantic's own articles and from the mission texts in its free alpha rules.
- Guesses: X-02-A is a Chovar (shape, psychic powers, and p. 27 names the Chovar as a Large creature). The unnamed plague boss is the Aberration (same miniature as in Deadzone). The rulebook spells Koyner's name Lukas, the article Lucas; Lukas is used.
- The Books page named the core box "The Eden Uprising". Mantic's articles call it The Eiras Contract, so that line was corrected.

### DreadBall in the Warpath Wiki (v1.196)
- `src/wiki_dreadball.py` writes the wiki part and can be rerun (it removes its own work first). Order: `wiki_images.py`, the other wiki scripts, `wiki_dreadball.py`, `ref_links.py`, `build.py`. When main's wiki JSON moved: take main's files and rerun it.
- One page per team (`teams.txt`) and one per captain and MVP (`people.txt`) are generated. Hand-written pages are in `src/dreadball/wiki.txt`: `% new | title | kind | aliases | sources | pictures`, `% add | slug | sources | pictures`, `% set` replaces the whole text (used for the DreadBall page, whose old text was mostly empty headings). `@teams` and `@players` put the picture list there (`roster` with the heading `rosterT`).
- Pages carry `db: 1`; player pages carry `dbp` (id in people.txt), which `db_data.py` uses for the wiki button in the builder. Players with a common word as name (PLAIN) have no aliases, so other pages do not link to them by accident.
- Art: `src/db_wiki_img.py rulebook.pdf update.pdf hm1.pdf` writes `cover.webp` and `art-*.webp`.
- `[[dreadball]]` in a text is the button to the DreadBall section.
## Deadzone Play AI (v1.190 on)

- Ian: Deadzone second edition rules plus errata until the third edition book is uploaded. Files: `src/dz_play.js`, `src/dz_play.css` (prefix `zp`, state `ZP`, match in `ZP.g`, storage `ewp_dz_play_v1` and `ewp_dz2_teams_v1`), look in `.sk.zp` of `src/play_theme.css`, unit data in `src/dz2_data.py`. Opened from `#btnSkirm` when the game is `dz`.
- The screen, map drag and zoom, popups, side pictures and save code started as a copy of `src/hf_play.js` with `fp` renamed to `zp`. A fix to shared behaviour in one usually belongs in the other.
- Data: `build.py` runs `dz2_data()` and puts the result in the script at `__DZ2__`: factions, units (stats, points, Buckets, weapons, keywords), items, Leader specials, Mercs and Nexus Psi. `PIC_ALIAS` and `PIC_URL` map second edition names to `images/units/`. No picture exists for Creeper, Rebel Sniper, Recon Drone and Sentry Gun, so they show initials.
- The app's list builder and `dz_teams.json` are third edition. They are not used here, points and stats differ.
- Engine: `zpMain` is a generator that can restart from the plain JSON in `ZP.g`, so save, reload and undo need no extra state. Random numbers come from `g.rs`.
- Errata 1.2 was written for the third edition. Only entries that match a second edition rule are applied.
- Judgement calls where the book is silent are in `ZP_NOTES`, shown to the player under Settings.
- Command Dice use die kind `dzp` in `src/play_core.js`, painted from the `DZ_DICE` pictures.
- AI: scores each action by expected result, Normal and Hard add a look-ahead. All levels make mistakes, `SK_DIF` sets how often. Longest thinking time measured: 0.6 s, 1.1 s with roaming zombies.
- Balance, about 290 AI against AI games with the ready-made teams: Marauders 70% wins, Plague 66%, Enforcers 54%, Forge Fathers 48%, Asterians 44%, Rebs 39%, Veer-myn 19%. First player wins about half. Games last about 4 Rounds.
- Headless runs: `ZP.auto`, `ZP.fast`, `ZP.nosave` and `zpPump(ms)`. Reset all three before a normal game.
- Third edition swap: replace the factions, weapons and items in `dz2_data.py`, the numbers in `ZP_R`, missions in `ZP_SCN` / `ZP_MAP`, then the action functions whose rules changed. The screen reads names and stats from the data.

## Dungeon Saga (v1.195 on)

- Sources: Ian's two rulebook PDF halves (first edition, The Dwarf King's Quest), Core FAQ v1.1, Expansions FAQ v1.0, Adventurer's Companion FAQ, the adventure The Path of the Righteous, and the Ibrahim and Venetia Hero cards. Not Dungeon Saga Origins, which is a newer edition. Missing: Quest Book, most spell, item, ability and Overlord cards, Forgebreaker.
- Game id `ds`. Files: `ds_builder.js/.css` (prefix `ds`, attributes `data-ds*`, storage `ewp_ds_lists_v1`), `ds_data.py`, `ds_units.json` (stats, abilities, damage table, known cards, ready-made parties), `dungeonsaga/rules.txt` (reader text, block words such as COUNTERS and FEATS are filled in by `ds_data.py`), `ds_img.py` (cuts pictures out of the PDFs; arguments: folder with extracted pictures, uploads folder).
- `index.html#dungeonsaga` opens the section. There are no points in the game, so a list is a party (up to 4 different Heroes) or an Overlord force.
- `vg_data.block` takes an optional picture function so other games can reuse it.
- Read from pictures, not text: Hero and Boss stats from the cards, Minion stats from the Overlord Panel. The Weak Spot counter was matched by elimination.
- Spelling: errata names win (Hratth, Mortibris). The adventure spells the guards Josef/Yoseph and Yohan/Johan; Josef and Yohan are used.

### Dungeon Saga in the Pannithor wiki

- `dungeonsaga/wiki.txt`, loaded by `pn_dungeonsaga.py`, which can be rerun and removes its own work first (pages with `ds: 1`, the "## Dungeon Saga" part of older pages, pictures under images/dungeonsaga/). Run it after the other `pn_*.py`, then `build.py`.
- `@new|title|slug|kind|aliases|sources|name:caption;...|army` makes a page, `@add|slug|sources|pictures` adds a part. Source keys are in SRC.
- `[[dungeon-saga]]` is the button to the section.
- Guesses, said so on the pages: Davarius's wizard is Danor; Forgebreaker may be the hammer of Tragar the Purist; the hammer's own name is cut off in the book.
### Version 2 and Nexus Psi in the rules reader (v1.192)

- `src/dz2_rules.py` holds the text in short markdown (`# title | page`, `- ` lists, `|` tables, `!` notes, `[key]` maps) and `add()` puts the chapters around the ones of `deadzone_rules.json` at build time. Order: Version 2, Nexus Psi, Version 3.
- Chapter field `e` is the edition. The reader shows it as a heading in the contents and the side list (`rdEd`), above the chapter title and in search results. Other games have no `e` and look as before.
- Chapter titles are looked up by `data-openrules`, and the builder links to "scenarios" (version 3) and "missions" (version 2). Keep those titles.
- Maps are inline SVG from `grid()`, read from the book's mission pictures.
- The text is rewritten in short words, numbers kept. Guesses are marked in notes: 16 points in the mercenary fee table, the Plague objective timing in Message Received, and the Enforcers' campaign result line.
- `src/dz3_rules.py` (v1.203) runs before `dz2_rules.add()` and fills the gaps of the Version 3 chapters: Setup, Recon and Victory, Items and Equipment, 45 keywords (reader, popups and wiki glossary), additions to existing sections (`MORE`) and the chapter Changes Between Printings (`DIFF`). The build stops if a keyword is already in `deadzone_rules.json` or a section name is gone.
- Source: Ian's Order of Gamers summary v1.4 (Feb 2023, of the 2021 rulebook), written in new words, plus FAQ and Errata v1.2, which wins. The pages transcribed before it (pp. 13-87) are from a later printing: the errata is worked in, page numbers differ and keywords such as Elusive and Toxic Smoke are new. So they win over the summary, and the summary only fills gaps.
- Still missing for version 3: Recon table, most Leader special orders, and keywords such as Augmented, Quick Reposition, Overwatch, Stalwart and Swarm Lord. The summary has no unit rules, so it does not settle the limit of two Rat Swarms.
- Guesses, marked in the text: the number after It Burns!, the reach of a Medic's Resilient (1), Stimulants work on Shoot or Assault.
- Play AI was checked against version 2 and stays on it. Version 3 differs in Blaze Away (4 dice), HP instead of Size, falling (1 die less), Medic, Heavy, Toxic (n), Rampage and more, so a switch needs the third edition units too.
- When third edition arrives: extend the Version 3 chapters in `deadzone_rules.json`, move them first in `add()`, and change `GAMES.dz` `ver` and `verNote`.

### Dungeon Saga Play AI (v1.198)
- Files: `ds_play.js` (map, rules, generator engine), `ds_play_ai.js`, `ds_play_ui.js`, `ds_play.css`. Prefix `dgp`, state `DGP`, overlay `#dgp` with classes `sk kp vp dgp` (it reuses the Vanguard `.vp-*` styles). Save key `ewp_ds_play_v1`. Dice floor theme `ds` and measure text set `s` are in `play_core.js`.
- Adventure: The Path of the Righteous. `DGP_ROOM`/`DGP_DOORS`/`DGP_FOLK` use the printed map's column and row; `dgpXY` turns it a quarter so the hall runs left to right (x = row, y = 9 - column). Facing 0 right, 1 down, 2 left, 3 up. Rooms stay dark until the door opens.
- `team` 0 is the Heroes, 1 the Overlord. `g.hs` is the human's team. `dgpWho(team)` gives the display side (0 blue, 1 red).
- Everything the uploads do not print sits in `DGP_RULE` (numbers, deck mix, notes). Setup and Settings, Rules and stand-ins, list the notes. Replace them there when real cards arrive. Pillar strength 2, spell effects, potions, Slam, Forgebreaker and the deck mix are all guesses.
- Phases: hero, int (an Interrupt), ol, end, over. `dgpDo(cmd)` takes `{id, mv, a, it, to, feat, end}`, `{k:"raise"}`, `{k:"card"}` or `{k:"endturn"}`. Saves happen only at a turn question, so the generator can restart from the state.
- Skeleton limits (3 and 1) count models on the board. If a new room needs a Skeleton Warrior and the limit is reached, a Pile of Bones is laid instead (FAQ).
- A Healing Potion is drunk on its own to stop the last wound. Free Strikes are always taken. Danse Macabre moves the Minions for either player.
- AI: `dgpPlan` scores every square, facing and action with exact dice odds (`dgpOdds`). Heroes follow the Break Ward caster to the nearest pillar or needed door; the AI knows which doors hide pillars. Easy cares less about danger; the levels otherwise differ in random error.
- Balance, AI against AI: adventure Heroes win about 45% on Normal, 40% on Hard, 25% on Easy; the Dolgarth four about 32%. Tune with `DGP_RULE.ward` first.
- Parties: the adventure four, the Dwarf King's Quest four, or any saved party of 4 with Venetia or Danor. Danor only has Break Ward and Burn.

## Firefight rules and rosters (v1.193)
## Firefight rules and rosters (v1.196)

Sources Ian uploaded on 23 Dec 2026, by age: 2016 Warpath Firefight book (two PDFs, lore and pictures only) < beta 0.4 rules and list sheet (Oct 2021) < Firefight Free Rules (2022, finished second edition core) < the app's `ff_units.json` from the Mantic Companion. Units were not changed, because the uploaded lists are older.

- Text: `src/firefight/rules.txt` (chapters), `extra.txt` (beta missions, more players, Command Protocols), `keywords.txt` (`Name|src|text`), `orders.txt` (`@faction`, then `Name|cost|src|text`), `command.txt` (`Name|src|text`). `src` is empty = free rules, B = beta 0.4, M = Mantic posts, G = guess, N = no text.
- `src/ff_rules.py` turns them into reader chapters and the `__FFREF__` lookup used by tappable keywords and orders. When the official second edition book arrives, edit the text files and rebuild. No code change is needed.
- Figures: `images/firefight/rules/`, cut from the Free Rules.
- Builder checks: `ffSlots`, `ffCopies`, `ffIssues`, `ffAddBlock`. Copy limits are from a Mantic post: under 1,000 1, 1,000 2, 1,500 3, 2,000 4, then 1 more per 500. The 2,000 step is read from "one more per 500". One Troop may unlock both a Specialist and count toward Support (interpretation).
- Vanguard blue Power Die is now 1,1,2,2,2,3. The same dice are Firefight's Command Dice and their faces are printed in the free rules and dice nets.

Roster pictures, `src/ff_images.json`. Order of choice: the uploaded books, Mantic's Firefight store photos, Mantic's Epic Warpath photos of the same vehicle or troop (some are grey renders), a stand-in. Pack photos were cut to one model.
- Stand-ins (same model or closest model, guesses): Matsuyamori = Toshiyori, Xyressa Dawnstrike = Kalyshi Deathstrike, Matsudan Assault Gravbike = Gravbike, Matsudan Combat/Fire/Support/Heavy Assault Teams = Deadzone Matsudan models, both Daidarabotchi mechs = the Epic Warpath Daidarabotchi, Black Talon Prime, Assault Enforcer Captain, Jetbike Lieutenant, Sniper Team, Thorgarim Huscarl, GCPS Forward Observer, Medic, Ranger Lieutenant and Tank Hunters, Engineer Heavy Weapons, all Black Wing units = the GCPS model, Raptor Warlord, Gooyangii Deadeye, Ravagers, Dread Fiend, Plague Wolverines, Blitzers, Barbtail, Despoiler and Propagator, Master Creeper, both Crones, both Volt units, Scurrier, Overcharger.
- Nameless guesses from group photos: Psychotroid, Goliath, Gunslingers.
- No picture found: Marionette Phantom, Ōsanshōuo Predator, Silas Vance, Nyx Shadowclaw, Salvage Engineers, Cyborg Prime, Facility Purge Unit, Jetari Sentinels, Calamiton, Caratids, Culictocite, Void Talon, Portal of Despair, Void Lurker, Kraaw, Technorati Engineer, Thralls.

### Firefight lore and pictures in the Warpath wiki

- Text: `src/firefight/wiki.txt` (`% new | title | kind | sources | options`, `% add | slug | sources`). Source letters: `B` and `R` are the two halves of the first edition Warpath: Firefight rulebook, `F` is the Free Rules, all with printed page numbers. Pictures: `src/firefight/wiki_pictures.txt` (`file|extracted image|source|caption|pages`), saved as `images/firefight/ff-*.webp`.
- `src/wiki_firefight.py [folder of extracted pictures]` can be rerun. Without the folder it keeps the pictures on disk. New pages carry `ffb: 1`. Order: `wiki_images.py`, `wiki_starsaga.py`, `wiki_dreadball.py`, `wiki_firefight.py`, `ref_links.py`, `build.py`.
- The book's other lore was already in the wiki from the sourcebook copy (v1.30). Halftail is the page `hacker`. The book's word "Overkill" for Hellermal and "face of the hammer" for Sikkram are its own translations.

## Firefight list building (v1.201)

- `ffSecond(b)` reads "second upgradeable ... model count is N or more" from the unit note and points at the first optional upgrade slot (`uo`, not drone or `eq`, more than one choice). Six units have it. Option 1 of that slot is the plain model and is always allowed (interpretation: a plain model is not an upgrade); options above 1 need N models, counting that model and not drones. Blocked options are disabled, and `ffIssues` reports a unit that drops below N later.
- `ffKwAll(u)` = unit keywords plus keywords of bought components (weapon rows with range "-"), with the Hornet note "Reduce to Capacity(10) if Pintle..." applied. The builder and `fqMakeUnit` both use it, so Play AI follows any change.
- `ffDice`, `ffCap`, `ffRoom`, `ffRideable` feed the Command Dice and Transports parts of the Summary (rules.txt "Rolling for Command Points" and "Transports"). `ffRoom` must match `fqRoomOf`.
- `ffUnlockNeed` is a hint in Add Units only. It never blocks, so units can be added in any order.
- Unit field `nm` is the custom name (40 characters, always escape it). Shown on the card, print and share text, not in Play AI. Copying a unit drops the name.
- Import reads the Export file through `ffCleanList`, which drops unknown units and limits every option to what the unit allows.
- `FF_LIMITS` is shared with Play AI. `ffLimOpts(lim)` adds a list's own size if it is not in the choices.
- Play AI ready-made lists put the second slot back to the plain model when the unit is too small.
- Tested 1400 px and 390 px: options, naming, copy, import of a good and a bad file, print; ready-made lists for all ten factions at all nine sizes are legal; AI games at 500, 1,000 and 3,000 points finish.

## Firefight Play AI (v1.200)

- Files: `ff_play.js` (state `FQ`, match `FQ.g`, unit building, ready-made lists, terrain, sight, movement field, formations), `ff_play_rules.js` (orders, attacks, damage, Nerve, Pin), `ff_play_run.js` (deployment, Rounds, Turns, actions, assaults, missions, scoring, runner), `ff_play_ai.js`, `ff_play_ui.js`, `ff_play.css`. Prefix fq, class and element id `fq`, data attribute `data-fq`, storage `ewp_ff_play_v1`.
- The rules are generators that yield asks, turns, deployment, dice and waits. `fqRun` drives them, `fqAnswer` feeds a command back. A saved match restarts `fqMain()` from `FQ.g`, so lasting state must live in `FQ.g`.
- When the official second edition book arrives: missions are `FQ_MIS`, Faction Orders `FQ_ORD`, Command Orders `FQ_CMD`, Seismic events `FQ_EV`, guessed keyword texts `FQ_KG`. `fqUnused` lists what is not supported and `fqGuessed` what is a guess; both are shown on the set-up screen and unused keywords are struck out on the unit card.
- Movement: only the Leader has a path (0.5 inch grid, `fqField`). `fqForm` places the other models around it in coherency. The green area is an Advance and the amber area a Sprint.
- Guesses and simplifications: Regeneration works on 5+ and healing can return models; a unit falling back may turn a little to find room; vehicles without a base are circles; meanings of Elite, Elusive, Target Lock, Overwhelm, Devastating, Sure-Footed and One-Shot; Firestorm uses the Faction Order effect; destroying the whole enemy side wins; only Aerial and Subterranean units may start in Reserve; Smoke launchers are free once per game; "choose one" ammo is picked automatically; no table edge choice; objectives and labs are placed automatically; buildings have one floor and there are no hills; Command Orders whose text is not free are not used.
- Units in a building or transport: `u.in` or `u.tr`. A unit in a building is drawn as one disc with a model count.
- Balance, AI against AI, 1,000 points, 90 games: Enforcers won 16 of 18; Mazon Labs 1 of 18 and Nameless 3 of 18; the rest 7 to 11 of 18. Hard beat Normal 33 to 22 and Normal beat Easy 40 to 17.
- Tests that found the most: AI against AI with overlap and off-table checks, and a click bot on the real page. Run the click bot over http: Chromium can lose localStorage of a `file://` page on a quick reload, which looks like a save bug.
- `skPaintTer(ter, seed, W0, H0)` takes an optional table size for this mode.

## Firefight version 2 check (v1.207)

- Source: Firefight_v2.pdf, a fan summary (January 2024) of the 2023 version 2 rulebook. Text is rewritten in own words. Source letter `V` in keywords.txt and the tag "v2 summary" in rules.txt mark what it changed. It replaces older notes above where they differ (half dice, smoke terrain, Regeneration on 5+, Defensible armor).
- Not in the source: Faction and Command Orders, the eight new missions, texts for Mindthirst, Mines and Rapid Redeployment. Target Lock and Increased Logistics are guesses.
- Builder rules already matched. The summary may limit Troop copies too ("each unit entry"); Mantic's post exempts them, so that was kept.
- Assault Reactions are in `u.rc`, never in `u.K`: read them with `fqReac`. Up to v1.206 it read `u.K`, so no unit ever reacted.
- Readings used: an Overwatch marker stays until a lost or drawn Assault; while Pinned, Counter Charge is -2 in place of the -1 and Controlled Fire gets a further -1; Regeneration comes before the Nerve tests in the End Phase; the vehicle column "on foot and others" is used for Tracked vehicles; Indirect with Slow Reload in a Shoot action hits on 8 (Vehicles 7+); Medic (Self) heals only itself; smoke uses the Shoot action, or is free after shooting with Targeting Systems; a newly Pinned unit Hits the Dirt by itself unless it has Elusive 2+.
- Play AI keeps simple: placeholder buildings have one floor and hold 5 per 3 inch cube, no hills or fortified terrain, no HVA.
- State added: unit `ow`, `sm`, `nod`; game `rd`, `t0`, `ouse`. Old saves load: `fqResume` drops smoke terrain and missing fields read as 0.
- Tested with about 130 AI games at 750 to 2,000 points (overlap, off table, room to deploy), forced smoke games, an old save and a click bot at 1400x850 and 844x390. Mazon Labs and Nameless are still the weakest.

## Star Saga Play AI (v1.197)
Files, joined in this order by build.py: ss_play.js (missions, cards, loot, board parser), ss_play_rules.js (geometry, sight, movement field, odds), ss_play_ai.js (both AI sides), ss_play_run.js (engine and driver), ss_play_ui.js (screen), ss_play.css (class ssp). Prefix ssp, state SSP, save key ewp_ss_play_v1 (:open, :dice). Root element is `sk kp ssp`, colours in play_theme.css under `.sk.ssp`.
- Engine: generators as in Vanguard. sspMain yields {k: turn | ask | wait | dice}; sspRun drives it, sspAnswer replies for the person, sspAIPick picks for an AI side. All game state is in SSP.g (JSON safe), so any yield can be saved and resumed; g.phase is start, merc, int, nexus or over, and g.nx holds the step inside the Nexus Phase.
- Sides: 0 Mercenaries, 1 Nexus. g.me is the side the person plays; sspRel(u) is 0 for the person's side and picks blue or red.
- Ids: c* scenery, d* doors, m* Mercenaries, e*, n*, v* enemies, sp* and fp* equipment. Unit ids must never start with c or d.
- Maps: rows of characters in SSP_MAPS, one per square. Space is void, "." floor, R Reinforcement Point, S start, U lift shaft, door letters are for reading only (doors come from the doors list). rot turns the map a quarter to the right. sspBoard finds zones by flood fill; wl adds walls between two floor squares.
- Hidden zones: when the person plays the Mercenaries nothing in an unrevealed zone is drawn and the view fits what is revealed (sspFitBox). The Nexus player sees everything.
- Easy uses the book's Artificial Nexus (one card, minions follow the fixed pattern in sspBookMin). Normal and Hard hold a hand of three cards and score moves (sspFoeBest). act0 is the number of activations per Nexus Phase: the mission's number, plus `more` for the skill (0, 1, 2 by default).
- Mercenary AI: sspGoal finds the next step on the way (open, hack, break, walk or hunt) over the graph of zones and doors, sspMercBest scores squares by goal distance, danger and attacks.
- Rules changes: edit SSP_MAPS, SSP_CARDS, SSP_LOOT, then sspNums, sspShot, sspField for the maths. Unit numbers come from starsaga/units.json, so a change there reaches Play AI by itself.
- To add a mission from the Mission Book: add an entry to SSP_MAPS, its key to the list in sspSetupHtml, and any special win rule to sspCheck and sspExit.
Guesses and limits:
- Mission A is from the rulebook, its Nexus deck is a guess. Missions B and 1 are the alpha versions. Showdown is made for the app.
- Only the cards printed in the rulebook have real reinforcement values; the other special cards are estimates, and Order cards use the alpha values split 8/8/8 over the three levels. The target symbol on a card is chosen by a hash.
- Dice faces and the Marine's numbers come from the alpha rules, Koyner's Move 5 from a small picture, Short range is 4 3/4 squares.
- Mission B: door X opens at the start of the third round after door D opens (the alpha uses an event card).
- Armour Piercing Ammunition turns small blasts into big ones (the icons are missing in the book).
- Not used: Diffraction Field, stealth, Aimed Shot, Reprioritise, Security Console, the Aberration, campaign play.
Tests: headless AI against AI over every mission and skill, and a click bot that presses random buttons and squares in the real page.

## DreadBall Play AI (v1.199)
- Files: `db_play.js` (state, pitch geometry, odds, reach), `db_play_run.js` (rules as generators), `db_play_ai.js` (AI), `db_play_ui.js`, `db_play.css`. Prefix `bp`, state `BP`, storage `ewp_db_play_v1`. Injected by build.py through `__DB_PLAY_JS__` and `__DB_PLAY_CSS__`.
- Same pattern as Vanguard: generators over the JSON state `BP.g` yield `ask`, `turn`, `dep`, `dice`, `wait`. The match is saved between steps. The simulator runs with `auto`, `fast`, `nosave`.
- Hexes: `BP_C[i]`, centres 2 units apart, the Home end on the right. `bpReach` gives the best route and its chance; green, amber and orange hexes come from it.
- AI: `bpBallPlan`, `bpAiHits` and `bpAiMove` list options with a value, `bpAiPick` takes one. `g.err[side]` is the chance of a slip (`bpSlack`): a random listed option, or no Coaching Dice, re-roll or Run Interference. The 0.7 in `bpHold` stops the AI sitting on the ball; higher values scored less.
- Mirror matches, AI only: Hard beat Normal 53 to 27, Normal beat Easy 49 to 30 (1 draw).
- Any DreadBall rules or data change must be carried into these files. `BP_AB` lists the supported abilities; others are shown to the player as not used through `bpUnused`.
- Guesses: starting line is the own half off the centreline; pitch layout and the 54-card deck (`BP_CARDS`, `BP_DECK`) are made for the app because the free documents lack the deck list; every callable Foul is called; Strong Tail and Martial Artist give attackers from the rear -1; the Entry Area is the neighbours of the Entry Hex; a Stomp hurts only on a double; Giants take one hex; both odd centreline hexes count for launch hits; Sudden Death stops after 14 Rushes as a draw; Phaser ignores threats and passes through Players.
- Not used: Coaching Assistants, Cheerleaders, support staff, Captain card decks, Punts, and the abilities missing from `BP_AB`.

## Deadzone starter teams, Piper Rat Swarm, Ōsanshōuo (v1.202)

- Every faction now has a team. The seven printed teams of one faction got a `faction` id, matched by their named characters. Faction pages have a Teams section. Saved lists store the team's index as `source`, so new teams must go at the end of `teams`.
- Asterians, GCPS, Matsudan, Nightstalkers and The Plague have no printed team in the data, so each has a starter team put together here: `made: 1` and `pick`, a list of catalogue names. app.html turns `pick` into units at start-up, so points and pictures follow the catalogue. build.py stops if a pick is missing, the total is not 200 or the list breaks the composition rules. The page says it is not a Mantic team. Chosen for a spread of roles, not playtested.
- Copies of a team get a 200-point limit. Before, they got the default 150 and showed as over.
- `DZ_TIED` in app.html lists free companions: unit, the model it needs, and how many. They are left out of the Living Legend and Troop counts. Rat Swarm of The Piper: two at most. Recon Drone: one, with Recon Unit N32-19. Before this The Piper and his swarm blocked each other as two Living Legends.
- Source for the swarm: 0 points and type Living Legend are in the third edition data, the rule text is not. Two at most comes from the first edition book Deadzone: Infestation ("deploy up to two vermin swarm bases"). Recheck with the third edition book. The normal Rat Swarm Troop (14 points) is a separate entry and unchanged.
- Ōsanshōuo is the correct spelling (Japanese for giant salamander, as in the Deadzone list). The Firefight data had it without the long marks; ff_parse.py now fixes it. Saved Firefight lists look units up by id, so they show the new name by themselves.
- Deadzone Play AI is unchanged: it uses second edition units, which have no Piper, Matsudan or starter team. Firefight Play AI takes the new name from ff_units.json.
- Wiki search ignores accents and long marks (`fold` in wiki.tpl.html), so "osanshouo" finds Ōsanshōuo.

## Pass and play, every Play AI game (v1.205 on)

Ian, 1 Jan 2027: every game, and every future game, must let two people share one device, with an optional turn timer from 30 seconds to 1 day. Shared code: `src/play_pnp.js` and `src/play_pnp.css` (build.py adds them after play_core.js and play_theme.css). Side 0 is always blue (Player 1), side 1 always red (Player 2, the side the AI normally plays). The engine, rules checks and dice do not change: only who answers does.

State: `g.pnp` is null against the AI, else `{n: [names], seat, tl, tk, ck}`. It sits inside the saved game, so saves, exports and reloads keep it. `seat` is the side holding the device. `PNP.g` is the open pass and play game (null otherwise); `pcDice` uses it to put the names on dice screens.

| Helper | Use |
|---|---|
| `pcMode(S, render, note, k, bare)` | Setup screen block: AI or pass and play, names, time limit. Put it above `pcVs`. `S` is the game's setup object |
| `pcSetG(S)` | Stand-in for `g` on the setup screen, for `pcNar`; `.pnp` is null against the AI |
| `pcPnpNew(S)` | Value for `g.pnp` in the New function |
| `pcP(g)`, `pcMe(g)` | Is it pass and play; the side the screen belongs to (always 0 against the AI) |
| `pcSeat(g, side, {why, hide, key, act, ask, up})` | Call at every human decision, before the save and render. Shows the pass screen if the side changed and starts the clock. `hide: 1` for hidden cards: solid cover that cannot be switched off |
| `pcPnpOn(g, el)` | First line of the Render function (and with null in Leave): seat colour, name tag on popups, clock |
| `pcNar(g, t)` | Text written from side 0's view ("You win", "The AI rolls") becomes the two names. For logs, notes, headings, labels |
| `pcPr(g, t)` | Text spoken to the player deciding: "you" stays, "the AI" becomes the other player |
| `pcLeg(g, t)` | Legend: AI becomes Player 2, "Blue is you(rs)" becomes Player 1 |
| `pcOwnT`, `pcWinT`, `pcQuitT`, `pcTitle`, `pcSkipRow` | Owner label on a card, game over heading, surrender text, hero title, pass screen switch in Settings |

v1.222 (Ian, 1 Jan 2027): the header button "Play AI" is now "Play", and so is every other on-screen mention of the mode. "AI" stays only where it means the computer opponent. Older notes in this file still say Play AI for the same mode. The setup heading is always "Play", with the three `pcMode` choices under "How do you want to play?". `bare` draws only the three buttons, used by `pcEmpty` when the player has no list yet (Epic Warpath, Armada, Historical). All Out War's "Learning to Survive" is a solo game: picking it goes back to Against the AI (`pcModeAi`), and picking pass and play or online goes back to the two group game.

Timer: `key` marks a turn or activation (round, side and how many have acted; it must be the same after a reload and change when the go ends). The turn clock stops while the other side answers a question, who gets a fresh clock, and goes on afterwards. `act` set means the question is part of the running activation and uses its clock. Time left and start time are in `g.pnp`, and `PNP.save` saves when a clock starts, so a 1 day limit runs on while the page is closed. It starts only after the pass screen is tapped. At zero `up(n)` runs: a question gets the same answer the AI would give, an activation or Turn is passed. `n` counts repeats on one clock; use the AI pick from the third so a forced step can never hang. `pcClockStop(g)` is the first line of every Run function.

Meant for later: host and join between two devices over a direct browser connection (WebRTC, no server of ours). The state is already one JSON object and every decision is one answer value, so an online game can send answers and use the same clock.

### Checklist for every game with a Play mode, new or changed

1. `xxAI(side)` is false for side 1 when `pcP(g)`, and still true for both in the simulator.
2. No screen or click code tests `side === 0`, `!u.side` or calls a helper with a fixed 0 for "mine". Use `pcMe(g)`.
3. `pnp: pcPnpNew(S)` goes into the new game. `pcMode` is on the setup screen. AI skill and the simulator are hidden in pass and play.
4. `pcSeat` runs at every human decision, deployment and reactions included, with `hide: 1` in games with hidden cards or positions. Panels show hidden cards of the seat only.
5. `up` is given for every decision. Game flow never waits on a player who ran out of time.
6. Logs and notes pass through `pcNar` in the log function; prompts through `pcPr`.
7. Surrender makes the seat lose. Opponent texts ("The AI goes first") go through `pcPr`.
8. Play a full game with the bot in `src/pnp_test.js` on a desktop and a phone size: both sides act by clicks, no text says "AI", no errors, the log never says "you".

### Games with hidden information (v1.206)
- Who sees what always follows `g.pnp.seat`. Dungeon Saga: `dgpMeT()` is the team holding the device. Star Saga: `sspMe()`, 1 for the Nexus, which also sees unrevealed rooms. `g.hs` and `g.me` stay fixed and only say which side the blue player has, so colours never swap.
- `hide: 1` goes on every question for the Overlord and the Nexus. In DreadBall both coaches have cards, so the cover is used for a Rush with cards in hand and for a card re-roll; `BP.hv` says the hand may show, otherwise the panel says it is hidden.
- Star Saga pass and play always gives the Nexus a hand of cards (`smart: 1`), since the Easy Nexus is a robot.
- Time out: DreadBall ends the Rush or skips the free Action, Dungeon Saga ends the Hero's Turn or the whole Overlord Turn, Star Saga ends the activation.

### Engines without one waiting question (v1.209, Kings of War: Historical)

Older engines draw from state and have no single `ask` object. They use `pcAuto(X, now, up)` at the top of the render, before `pcPnpOn`.

- `xxNow()` returns who must act right now: `{s, why, key}` for a turn or activation, `{s, why, ask}` for a mid-roll choice, `hide` when the other player must not look, or null when nobody has to act.
- `xxTimeUp(n)` does what running out of time does: it answers the open choice, holds the open activation, or ends the turn.
- Set `X.busy = true` while dice or a delayed step run and clear it in the callback, on a new game, at the end and on resume. Otherwise the pass screen flashes up for the wrong player.
- Replace a fixed side 0 with `xxMe()` only in drawing and click code. Engine loops use `xxAI(side)` and the unit's own side.

### Epic Warpath (v1.211)

- `skAI(side)` says whether the computer plays a side, `skMe()` is the player holding the device, `skHum(side)` is side 0 or either side in pass and play (used where the simulator must keep its old path), `skNow()` names who must act. `SK.busy` covers dice, the short delay before a skipped unit, and the AI's delay (`skWait`, `skKick`).
- Questions in the middle of an action (Fight On!, Energise, Vibroshield) replay the action from a snapshot. `skSnap` puts the live `g.pnp` back on the restored game, so a question never gives time back. In pass and play the question is asked after the dice close, not inside the dice window, because the other player may have to answer.
- Hidden orders: `g.tkS` is the player choosing. Blue then red, each behind a pass screen that always stops, both stored in `g.ptok`. `g.qt0` and `g.qt1` hold the Quick Thinking stratagem.
- Deployment: `g.depS` is the player to place. Keeping a unit in Reserve or aboard does not use up the turn. "Place the rest for me" places only that player's units.
- Order of choices when both have some: pile-in goes to the player with the Initiative first, Courage! goes blue then red (`skCourNext`), Take and Hold is asked one player at a time (`g.tahQ`).
- Time up: the unit in hand, or the first ready one, stays where it is or holds fire. In the Close Combat Phase it fights, since a fight cannot be passed. A question is answered No.
- Fixed in the same update, also against the AI: the Take and Hold button at the end of a round did nothing, and after "Pass with all" later phases stopped skipping units without a target.
- Tests: `src/pnp_test_ew.js` plays whole games through the buttons (`CX="$(python3 src/pnp_test_ew_lists.py null 6)" node src/pnp_test_ew.js 42 1400 900 '{"dz":1}' pnp`, or `ai` as the last word).

### Armada (v1.210)

- `apAI(side)` says whether the computer plays a side, `apMe()` is the player holding the device, `apNow()` names who must act. `AP.busy` covers dice and the short delays of `apTm`.
- `g.pnp` is left out of the snapshots used for Lucky Crew questions, so going back to a question never gives time back.
- Time up: `A.out` marks the ship. It holds its course at its speed, does not shoot, grapple or repair, and turns only when straight on would wreck it (`apOutPlan`, `apOutGo`). Squadrons anchor, fliers move without attacking.
- Once-per-game items before a turn: both players are asked, blue first on odd turns, red first on even turns (`g.itS`, a guess for fairness, the rulebook gives no order).
- Treaty and Treachery: each player picks an emissary ship. Smugglers' Run: each hides loot behind a pass screen that always stops, all loot is drawn as hidden counters, and the Show my loot button shows only your own.
- Blue's zone is always drawn in blue, and red plays from the far side of the same map.
- Fixed in the same update, also against the AI: the "Fire as she bears?" question crashed when drawn, because the firing ship was not passed to `apNeedTxt`.

### Halo: Flashpoint and Deadzone (v1.209)

- Halo Recon test: the winner's "I start" answers with the winner's side number. A looked-at Item shows its picture only while that player holds the device.
- Deadzone secret missions: each player reads theirs behind a pass screen that always stops, and the bottom bar has a Secret mission button that closes again at the next choice. The exit arrows that hinted at the blue mission are not drawn.
- Time up with no model active: the first ready model holds, or the player passes when they have fewer models left to act.
- Zombies (side 2) are always moved by the app.

## Armada Play AI: remaining rules, Quick Reference (v1.204)
- About 30 ship rules, captains and upgrades now work in battle (names in `AP_OK`). Exact numbers come from Mantic articles (source letter m in ar_desc.json) or, where Mantic gives none, from player guides: Scarhandpainting's faction guide and Empire of Dust article, and TechRaptor's fleet guides (letter g, or x for both). These are not Mantic's own text: recheck when the Companion or a card is available.
- Balefire, Fury of the Damned, Dead-eye McHardy and Stormwind Captain got a text, so the builder shows them again.
- Ask and replay: `apTx(fn)` wraps every entry point (click, dice closed, timer through `apTm`). It keeps a snapshot of the match by object identity and tapes every die. `apAsk` throws when a question has no answer yet; the match goes back, the popup shows (`AP.lkq`), and the answer replays the same dice. Any random number used in play must come from `apRoll` or `apRnd`, and no question is asked after the dice window opened. `AP.auto` skips all of it.
- Lucky Crew: offered on any failed skill test or a boarding roll with under half hits, never on a die that was already re-rolled. The AI uses it on failed nerve tests, a fire test of 1 and a boarding roll of 4+ dice with no hits.
- Split boarding dice: `apSplOf`, `apRepel(u, id, split)`. The AI splits when the weaker enemy can be finished with dice to spare. Each pair is judged as its own boarding action (guess).
- The Order of Gamers summary v1.2 that Ian sent again on 1 Jan 2027 is the same file (same checksum) the rules pages were first written from. Checked line by line: nothing was missing from the pages. It did show three Play AI faults, now fixed: a returning ship acted on its next turn (`u.skip`), a burning surrendered ship stopped testing for its fire, and a ship could repair and grapple in one activation.
- Rules reader: "Quick Reference" chapter, `quick_chapter()` in armada_build.py. Change it with any rules change.
Guesses: a ship that ploughs through a squadron may still shoot and is not counted as evading; a squadron that survives the collision is pushed clear; a ghost ship that would stop on top of another sails on until clear; a ghost ship emptied by boarding is removed; the AI ploughs on with large ships with more than 16 structure left; Mage-sight always picks the worse result for the target; Grappling Arm allows a target at full speed, not the grappler; Stormwind Captain gives the extra turn after the second step; Madriga once per game; surrendered burning ships use all hands.
Still without exact text, flagged in the game: Ram, Halo of Light, Aegis Shield, Blessed Hull, Retribution, Glide, Light Oars, Hellforged Engines and others in `apNotYet`. Magic needs the spell cards.
Tests: unit checks with fixed dice, AI against AI over all 20 scenarios, click bot on desktop and phone landscape.

## Online play between two devices (v1.212 on)

Ian, 1 Jan 2027: one player hosts from their device, the other joins, with no server of ours. Shared code: `src/play_net.js` (build.py adds it after play_pnp.js, with `src/vendor/qrcode.min.js` and `src/vendor/jsqr.min.js`). It sits on top of pass and play: `g.pnp.net = {gid}` marks an online game and `g.pnp.seat` is always the side of this device.

### Link
- WebRTC data channel, negotiated id 0. There is no signalling server, so the players pass two codes by hand: an invitation from the host and a reply back. Each is about 115 characters (fingerprint, ICE name and password, up to 7 addresses, checksum), packed by `netPack` and turned back into an SDP by `netUnpack`. It can be shown as a QR code, a link (`#join=`, `#reply=`) or plain text. A reply link opened in a second tab reaches the hosting tab through localStorage.
- Byte 0 low nibble is the game's place in `NET_K`, also listed in app.html for `#join=`. Only add to the end.
- "Same Wi-Fi" uses no outside service. "Somewhere else" asks a public STUN service (Google, Cloudflare) for the device's internet address. No relay (TURN) is used: two strict networks cannot link. A relay or a small signalling service would fix that and allow a short 4 to 6 letter code and automatic rejoin. Do not add one without asking Ian.
- Both devices must run the same version stamp.
- Heartbeat every 2.5 s, lost after 12 s. A screen wake lock is held while linked.

### Email and text the invitation or reply (v1.227)
- Ian, 1 Jan 2027. In `give` of `netDraw`, so every game and both steps (host, reply) have it. `netSay` is the wording, `netSendTo("sms"|"mail")` the link. The player's own app opens with the message written and no recipient; nothing is sent by the portal. Share, Copy and the QR code stay.
- `sms:` has no single form that is documented for all phones: Apple devices get `sms:&body=`, the rest `sms:?body=`. This is a guess from user reports, not tested on real phones. `mailto:` uses CRLF line ends. The whole message is about 300 characters, far below mailto limits, but longer than one 160 character text, so a carrier may count it as 2 or 3.
- On a computer the links use `target="_blank"`, because a webmail handler (Gmail in Chrome) would otherwise replace the page that is hosting. Phones open the app without a new tab.
- `netFind` takes a code out of a whole pasted message, also with a signature after it or a line break inside the code, by trying each candidate against the checksum.
- The reply page has "Copy the reply", because a mail app may open the link in its own browser, where localStorage cannot reach the hosting tab.
- Slow replies (fixed in v1.227). Before, the guest gave up about 12 seconds after opening the invitation when the host's device could not be reached yet (the normal case between two networks), and after about 3.5 minutes on the same Wi-Fi. Now the host starts the encryption handshake (offer `a=setup:active`, answer `passive`, set in `netUnpack`), so nothing on the guest's side times out, and a `failed` state in the `reply` step is ignored while `netHold` offers the host's addresses again every 5 seconds, which also keeps the guest's router open. Checked with waits of 5 and 10 minutes in Chromium, with the host reachable and not reachable before the reply.
- Unknown: whether Firefox recovers from `failed`, and whether an iPhone keeps the page alive while Messages or Mail is in front. If not, a new invitation is needed.
- Test: `src/net_send.js`.

### Same game on both devices
- Each device runs the whole engine. Only answers travel (`{t: "a", n, v, h}`), since every engine is a generator with a seeded die (`g.rs`). `n` counts answers, `h` is `netHash(g)` before the answer.
- `NET.base` is the saved game at the last `turn` or `dep` question and `NET.ans` the answers since. Reload, rejoin and repair all do the same: load base, replay answers with `X.fast` and `PNP.rep`. It is stored in `mantic_net_<game>`.
- A hash that differs means the host's copy is sent and loaded on both. Numbers are rounded for the hash, since browsers differ in the last digits.
- A question for the other side is moved from `X.ask` to `X.wait`, so the screen offers nothing. When the link is down your own questions are moved there too.
- Clock: the device whose go it is decides. If that device is gone for 12 s, the other one counts the time out and passes it, and the longer game wins at rejoin. So a dropped link cannot be used to stop the clock.
- Everything received passes `netClean` (no angle brackets, no attribute quotes).
- Hidden cards: both devices hold the whole game, the screen shows only your own. Fair between friends, not proof against someone who opens the browser's developer tools.

### Adding a game with an `ask` and `Answer`
1. `pcNetReg("id", {X, el, open, resume, render, answer, get, cp, skip, dep, undep})`. `get` gives the chosen list, `cp(ask)` says if a save can be resumed at that question (default turn, dep), `skip` the fields of g that are only caches.
2. `pcPnpOn(X.g, el, X)` in Render. `v = pcNetOut(X, v)` in Answer. `if (pcNetResume(X)) return;` in Resume. `if (pcNetStart(X)) return;` in Start before Go. `pcNetDrop(X)` in New game, Discard and Load. `!X.wait` next to `!X.ask` in Open. `&& !PNP.rep` next to `X.fast` in Log.
3. Setup: `pcNetSet(id, S)` first, the id as last argument of `pcSetG`, `pcTitle` and `pcMode`, and list id `net-foe` gives `NET.foe`.
4. Nothing outside an answer may change `g`, and no die may be rolled while a question is open (`g.rs` is put back before the answer).
5. Run `net_test.js` (two bots, random cuts and reloads) and `net_flow.js` (links, QR, clock, surrender, new game). Both need `python3 -m http.server 8765` in the repo root; file:// loses localStorage on reload in headless Chromium.

### Mirror games (older engines without `ask`, v1.217 on)
The Kings of War, Armada and Epic Warpath engines have no generator and roll real random dice, so replaying answers is not possible. `mir: 1` in `pcNetReg` uses a second way:
- The device whose go it is runs the engine (`NET.drv`). When its screen settles (`now()` gives a side and `X.busy` is off) `netMir` sends the whole game with a growing number (`{t: "m", n, g, p, u}`). The other device shows it and cannot act.
- When the next go belongs to the other side, the sender stops running the engine. The receiver loads the state through the game's own resume, the same as after a page reload, and goes on. So every place where the game waits for a person must be a place resume can go on from, and `now()` must say whose go it is from `g` alone.
- Dice: `pcDice` also sends the roll (`{t: "d"}`) as plain text and die faces. The other device shows it before the state that follows. If more than three wait, the oldest are skipped.
- Higher number wins on rejoin. A surrender or a finished game wins over anything. If both have the same number, the host's copy wins.
- Time out for a player who is gone: `pcNetTake` makes the waiting device run the engine, passes that go, and hands back when the other returns.
- Register: `now`, `at` (the button attribute, such as `kp`), `ok` (buttons that work while it is not your go), `no` (other button attributes to block), `ui` (screen fields worth sending, such as `fx`), `off` (clears half made moves). `.pc-noff .sk-float` hides the action buttons. A click guard blocks the rest.
- `pcMe0(g)` is the host online and `pcMe(g)` otherwise, for steps that belong to nobody, such as rolling for table edges.
- Test with `net_mir.js k secs w h timer cuts setup` (env `PREF` a script that fills in armies, `DICE=1` a stub for the 3D dice, `SHOT=1` pictures).

### Per game notes
- Vanguard (v1.212): `g.tk` is a cache, so it is in `skip`.
- Firefight (v1.213): ready-made lists depend on the game size. The host picks the size, so `fqGet("net-foe")` builds a ready-made list again from its id and only uses the sent copy for the player's own lists. `g.tk` is a cache written when a path is first looked up, so it is in `skip` (missed until v1.219, which could stop a linked game early on).
- All Out War (v1.214): Event cards are `local` questions, so each device closes its own and nothing is sent. A group is sent with the player's own characters (`oc`), which are also kept in `g.oc` so `awChar` finds them on both devices. The solo scenario cannot be picked while linked.
- DreadBall, Halo and Deadzone (v1.215): deployment changes `g` directly while the `dep` question is open. `dep(side)` packs the placements into the answer, `undep(side, d)` puts them on the other copy, and the hash sent with it is the one from before the first placement (`NET.h0`).
- DreadBall: a free Action (`turn` with `fr`) is not a place a save can go on from, so `cp` leaves it out. Your own hand always shows online, the other hand never does.
- Halo and Deadzone pick lists with `pcNetPick(list, id)` instead of a Get function.
- Dungeon Saga and Star Saga (v1.216): `solo: 1`, the host picks both sides and the joiner has nothing to choose. Cards and closed rooms follow `pnp.seat`, so each device shows only what its side may see.
- Star Saga: `n`, `aiK` and `aiN` are display or AI bookkeeping, so they are in `skip`. `sspAIPick` plans in `g.act`; `sspPick` puts `g.act` back online. Each device shows the story text by itself (`fix`).
- Kings of War: Historical (v1.217): mirror. Both players need a saved army, since there are no ready-made ones.
- Kings of War 4th edition (v1.219): mirror. `P4.busy` covers dice and waits, `k4pNow` gives whose go it is, `k4pNowUp` is the time out for each phase (online only, pass and play keeps the one given with each question). `k4pMine` is off while it is not your go.
- Questions for the other player in the middle of a go (Armada's Lucky Crew and squadron choices): the engine cannot hand over, because the half done action lives in a function on the sending device. Register `q` (the open question as plain data, or null), `qs(q)` (show it on the other device), `qa(v)` (apply the answer) and `qok` (buttons that answer it). The state goes out with `q`, the sender keeps the engine (`NET.drv`), the other device sets `NET.q` and sends back `{t: "qa", n, v}` through `pcNetAns`. An answer with an old number is ignored. After a reload of the sending device the question is gone and the action can be done again, as in a game against the AI. After a dropped link the question is sent again.
- Armada (v1.220): mirror. `apCgHid` hides the other side's loot online, with no Show button. `apKatWait`: the joiner gets a go in `ready` only if they have Katrina von Specctra's free step, then `g.kt1` is set and the host starts turn 1. `net_mir.js` env `QINJ` (a script that opens a question for the other side) and `QCUT=1` (cut while one is open) test the questions.
- Epic Warpath (v1.221): mirror. Questions such as Fight On! live in `SK.run`, so they use `q`, `qs` and `qa`. `off` keeps a question from the other device (`R.far`). `skTimeUp` lends the seat to the player who ran out of time, because most of the code asks `skMe()`. The choice to hide dice is kept per device (`skShown`), not in the game. Order tokens of the other side show as "Order hidden" until they are revealed. `net_mir.js ew` plays with the clicks of `pnp_test_ew.js`.
- Pictures beside mirrored dice are sent as plain fields and built again on the other device (`netPicOut`, `netPicIn`), since `netClean` takes the tags out. Before v1.221 they showed as text there.
- Making an invitation is tried twice before the error shows: in about 2 of 70 automated reopen tests on a busy machine the browser refused the first try. The cause was not found.
- Reopening a closed online game puts it back on the saved copy and asks to link again (`netBack`).
- Look at where `upd` style scripts put the Updates line: v1.215 and v1.217 first added it to the wrong array (fixed in v1.218).

Not tested: real phones, Safari, Firefox, the camera with a real lens, two different networks.

Libraries: qrcode-generator 2.0.4 (Kazuhiko Arase, MIT) and jsQR 1.4.0 (Cosmo Wolfe, Apache 2.0), licences in `src/vendor/`.

## Duplicate on every list unit (v1.229)

Ian, 1 Jan 2027: any unit in a list can be duplicated, in every builder. A new builder must have it too.

- Shared in `src/app.html` next to `toast`: `dupBtn` (⧉ icon for row lists), `dupBtnT` (text button for card lists: Deadzone, Firefight, Halo, Armada), `dupNo` (refusal), `dupOk(name, lost, issue)` (success), `dupNew(was, now)` (first new list problem). A `why` text dims the button (`.dup.off`). It stays tappable, so a phone user can read the reason.
- The copy keeps size, options and upgrades, and goes right after the original. It follows the same limits as the + button of its game. Where + only warns (Kings of War [U], [R] and [0], army structure), the copy is made and the toast gives the new problem. Where + refuses (points, per-list maximums), the copy is refused.
- Guess: things allowed once per list are left off the copy instead of blocking it, and the toast names them. Kings of War: artefact, Arcane Library spells, [U] upgrades and formations (`one` or `form` options), the General mark. Historical: Veteran Ability. Armada: captain, magical upgrade, spellcaster. Custom names (Armada `cn`, Firefight `nm`) are dropped too.
- Always refused, with a reason: Champions units, Dungeon Saga Heroes and Bosses, All Out War Survivors, Star Saga mercenaries, and Vanguard named characters, Halo Legends, DreadBall MVPs and Captains. Dungeon Saga Minions have a + counter instead.
- Epic Warpath already had ⧉. A unit loaded in a transport is its own unit, so it is not copied with the transport.
- Saved lists keep their format, so Play reads copies like any other unit.

## Salamanders (v1.242)

Source: Ian's saved Mantic Companion page (2 Jan 2027, 32 units, Defenders of Haelthorn), saved with an empty list, so Command Orders and rule texts were missing.

- Orders and rules come from autumn 2026 printouts (kowmasters.com/files/lists/491/595, a tournament list on puggimer.net) and the Tabletop Battles article on the Arrogance changes, in own words.
- No text found: the spell Smoulder (`hide` and `missing`).
- Guesses: Path of Fire succeeds on 4+ (the older Will of the Ancients does). Height 3 on a raptor, 4 on a rhinosaur. Poisoned Edges and Favoured Hatchlings need a Ghekkotah Clutch Warden in the army (`with`), because both are rules of that unit.
- New option key `gopt`: the General must have the option of that name (Killer Instinct needs Lord of the Hunt). Checked in `k4Issues`.
- Orders in K4P_CMD: `cflame` (a Fireball in `u.mag` with `tmp`, removed in `k4pTurn`), `kshield` (order key `min: 2`, +1 in `k4pDe`), Rekindle uses `tonic`. `pathfire` is split by `k4pOrds` into Path of Fire: Speed (`pfsp`) and Path of Fire: Pathfinder (`pfpa`); two successes give both. States spr and pf both stop a Charge!.
- Unbreakable Spirit: `k4pSpirit`, no Nerve test while not Devastated, no Withdraw!. Glory of Old: `k4pGlory`, three dice, the two lowest count; the AI reckons it as +1.5 Nerve.
- Fuel for the Fire and Elemental Spark skip spells with `lib` or `art`.
- Pictures: `k4_img_salamanders.py <folder>`, needs scipy. `@` is a picture of this repository, `=` a photo with its scene. Stand-ins are named under the picture: Ylatar, Hraath, Herald, Ghekkotah Hunters, Ancients, Fire Drake.
- Wiki: the Herald is on the Clan Lord page, because `salamander-herald` is an Armada ship. The Slasher and the Hunters are on the Ghekkotah Warriors page.
- Test: 222 AI games covering every unit against the other armies (50 of them after merging v1.241); builder, wiki and printout at 1300 and 390 px, Play at 1300 px.

## Kingdoms of Men (v1.236)

Source: Ian's saved Mantic Companion page (30 units, no Formations), saved with an empty list, so Command Orders and some rules were missing.

- Command Orders and Faith in Humanity come from autumn 2026 tournament printouts (kowmasters.com/files/lists/506/5, 506/925, 491/798, 497/925), older than the Arrogance book. Written in own words.
- No text found: Bob or Amanda, The Captain, Redeploy. Listed in `missing` and in K4P_PLANNED. Battle Presence (Judgement of Man) works since v1.238.
- New extra.json keys: `gen.trait` {unit: [traits]} changes Traits while this unit is the General (The Captain, Militia Mob). Option `lim: "R"` limits how many units may take the option (Duke's Retainers), checked in `k4Issues`.
- Orders in K4P_CMD: `will` (Headstrong and Inspiring (Self), virtual rules in `k4pAll`) and `brace` (+1 De on the front in `k4pShield`, lost on At the Double! or Charge!).
- Guess: Indomitable Will on a Wavering unit that has no order yet rolls Headstrong at once (`k4pHs`), and it counts again at the start of the unit's next Turn (`u.will === g.tc - 2`, like Stubborn).
- Guess: weapon and company options of one unit exclude each other (`ex`). Duke's Retainers need the Duke on foot.
- `k4pVoM(c)`: the Shrine with Valour of Man is no Commander but gives `will` with 3 dice, 1 easier. Lightning Bolt dice for Faith in Humanity are in `k4pSpellAt`.
- `pn_k4army.py`: `put` now appends when two armies write on the same wiki page (giants, halflings, mammoth).
- Wiki: The Captain is Alvaro Raposa of the background book, so the 4th edition text went on that page.
- Pictures: `k4_img_kingdoms_of_men.py <folder>` (needs scipy). Mantic sells no Kingdoms of Men range. Only Halfling Braves, Poachers, Volley Gun, Giant and Wizard come from the Companion page; the other 25 are stand-ins or art, named under each picture.
- Test: 150 AI games covering every unit against the other eight armies.

## Halflings (v1.235)

Source: Ian's saved Mantic Companion page (2 Jan 2027, 30 units, Hetronburg Dogs). Saved with an empty list, so Command Orders were missing.

- Orders come from 2026 tournament printouts (kowmasters.com/files/lists/<event>/<id>.pdf, for example 491/961, 746, 625, 362), from before the Arrogance book, in own words. Rolling Thunder comes from there too.
- No text found, in `missing`: Chef's Orders, Master Thief, On the Scent, Redeploy. Butcher's Block is left out because its Trait (Pride of the Shires) is no longer in the list.
- Guesses: Camouflage lasts until the start of the next own Turn. Command Affinity (TinkerTech Trait) is +1 when the order goes to a unit with that Trait. Height 3 on an Aralez. Spicy Miasma is for one Sauceror.
- Parser: "2 x Name" in a Formation gives `n`, and kow4_data.py puts the unit id twice in `form`. The unit itself exists once.
- New order key `by`: only a Commander with that Trait may give the order (`k4pCmdFor`).
- Play states: spr holds the Speed bonus, juice, fuel, tonic, camo (added in `k4pAll`), trap (`k4pTrap`, charge and running into), chef and chefn (`k4pNe`), rt (Rolling Thunder attacks, set by `k4pThunder` on a charge, halved when Devastated). `k4pDogs` is Iron Resolve (n).
- `k4pDv` and the dice roller read "n+5" as 5. The dice roller also rolls D3+n attacks (`k4dAtt`, dx 3).
- Pictures: `k4_img_halflings.py <folder>`, needs scipy. `v:` and `b:` take pictures from images/vanguard and images/pannithor. Stand-ins are named under the picture: Mama Beata, Aeron Cadwallader, Muster Captain on foot, Stalwarts and Juggers (book art).
- Test: 60 AI games against the other armies and itself, every Halfling unit used.

## Forces of Nature (v1.233)

Source: Ian's saved Mantic Companion page (2 Jan 2027, 36 units, Ydrin Thorncreeper's Company). It was saved with an empty list, so Command Orders and some rules were missing.

- Orders and rules come from autumn 2026 tournament printouts of the Companion (kowmasters.com/files/lists/<event>/<id>.pdf, for example 491/13, 491/690, 497/13, 498/795) and agree with honest4s.com/army-reviews/forces-of-nature. Both are older than the Arrogance book. Written in own words.
- Heroic Leap is a guess: Fly while charging (`k4pFlyC`). Only the honest4s review describes it.
- Steeds are Height 3, a guess as for other armies.
- New extra.json keys: `own` lists library spells only this army may take (`K4.lib` rows get the army id as a third item, `k4Lib(fid)` filters); `unl` on a unit changes the limit of other units while it is in the army (Knight Champion makes Nature's Knights and Order of the Thorn [R]).
- Army orders without own text now take `ORDERS` from kow_adv.py.
- Spell kind `terrain` (Life Awakening): `k4pLifeAt(u, spell, terrain index)` makes a shot with `ter`, `foe`, `pal`. 4+ to hit without modifiers. One Barkskin token per friend in or touching, however many hits. Range is to the terrain piece.
- New states: nobk (Blessing of the Lady, no other Barkskin), trail (Strider), stamp, forc (Rampage n+2), ent (thorns), scream (+3 Attacks). `u.mf` forces Forward! (Stampede, contact always Hindered), `u.hld` forces Hold! (thorns; turning on the spot stays allowed). Hold! wins if both apply. `k4pRgDo` decides.
- `k4pAll` adds state rules as virtual special rules. `k4pPlus` is Enraged and Primal Scream, added after halving for Devastated, which is a guess.
- Advanced Deployment: `g.advd` turns on when everything else stands, before Scouts. Own half, no terrain except a road (hills excluded, a guess). `k4pFix` units only get Halt! and never Reform!, Withdraw! or move after Combat.
- Command Affinity can name the unit that gets the order (`k4pCmdTn(c, o, u)`).
- Primal Chorus: Surge with `self` in `mag`.
- Pictures: `k4_img_forces_of_nature.py <folder>`. Stand-ins are named under each picture: Flaxhoof, Wiltfather, Forest Warden, Knight Champion, Order of the Thorn, Nature's Knights, Critters, Spirit Walkers, Grymbrocks, Primal Chorus (collage), Great Totem and the three company units.
- Test: 60 AI games with five lists that cover every unit against the other five armies.

### Goblins (v1.234)
- Source: Ian's saved Companion page (2 January 2027), 31 units and Grunk's Goons. It was saved with an empty list, so orders and rules texts come from the Tabletop Battles article on the Arrogance changes and older tournament printouts on kowmasters.com, in own words. "You're standing on me 'ead!" of older lists is left out, because the article names five orders without it.
- Guesses: Overcharge! succeeds on 4+ (no source has the number); Sneaky Git lasts until the unit's next Turn; Incendiary is D6 damage on each Engaged enemy without a Nerve test; the one-per-army Legion option is not locked (older lists ask for a Biggit or King).
- New data: `gen.drop` takes rules away from the General (Caelbog's Headstrong). The rule "No minimum range" replaces the sentence inside the Banggit's weapon.
- Play states: mawp (Unleash the Mawpups, 6 dice beside the normal attacks, like host), cute (Vicious (Combat) from the Mawpup Launcher), gwav, runa (3D6 Withdraw, then Wavering), snky, ovch, embg, eye. "Command Specialist (order)" gives its die for that order only (`k4pCmdN(c, o)`). `K4P_CMD[k].ok` now also gets the Commander.
- The Mawpup Launcher's friendly target is a shot with `k: "cute"`. It counts as the target's Command Order for the Turn. Embiggen and Eye in the Sky pick the best unit by themselves. Boom is resolved in `k4pEndTurn`.
- Wiki army files: write plain names, the wiki links them itself; `[[slug|name]]` is not supported.
- Pictures: `k4_img_goblins.py`. Stand-ins: King on Chariot (Fleabag Chariots), Caelbog (Mantic Giant). Groany Snark is a photo of an unpainted model. Groany Snark and the Slasher are not cut out.
- Checked: 28 automatic games against all six other armies and Goblins, every unit fielded, no overlaps, units off the table or dead links; orders and the friendly mawpup shot by hand; builder and wiki at 1300 and 390 px, Play at 1300 and 844x390; no pictures in the printout.

### Forces of the Abyss (v1.237)
- Source: Ian's saved Companion page (2 January 2027), 28 units and The Cardinal's Company. Order and rule texts come from Companion printouts on kowmasters.com and honest4s.com, in own words.
- Guesses: Searing Pain follows two fan descriptions; the Harbinger's own Whispers of Wickedness does not count against the one-per-army limit; the Dark Pit does at most 1 Cloak of Death damage to a unit per Turn; under Ultimate Betrayal the enemy's own Crushing Strength and artefacts replace the attacker's, the attacker's Bane Chant still counts.
- The app decides: where the Dark Pit opens (`k4pPitSpot`, within 12" of the caster, most enemy points within 6") and which attacker suffers Ultimate Betrayal (`k4pBetrPick`, the one that loses the fewest hits). The AI limits the Well of Souls' own damage to 10, or 6 if Engaged (`k4pLifeAI`).
- Data: `own` holds the two army spells (The Dark Pit, Whispers of Wickedness). Option key `one1` counts an option's spell against the once-per-army library limit (`k4LibBy`) and is dropped when a unit is duplicated. 25 spells in all.
- Play: orders fleshknit, hellball, bless, betray. States flesh, bless, betr, whis, sear. `g.pits` are drawn on the map. Seeds of Distrust: `k4pSeeds`, `k4pCmdLose`. Temporal Ruptures: `k4pRupture`. Demonic Life-force: `k4pLife*`, a panel for people and automatic for the AI.
- Pictures: `k4_img_forces_of_the_abyss.py <folder>`. Stand-ins named under the picture: Harbinger (Vanguard Flamebearer), Abyssal Horsemen (Vanguard Hellequin). The Abyssal Fiend uses the shared Archfiend kit. Imps is a small card picture. Ba'su'su now has the real model in the Abyssal Dwarfs too.
- Wiki: pn_k4army.py skips a unit picture that is already on the page byte for byte.
- Checked: automatic games against all ten other armies, orders and rules one by one, builder and wiki at 1300 and 390 px, Play at 1300 and 844x390, no pictures in the printout.

### Northern Alliance (v1.239)
- Source: Ian's saved Companion page (2 January 2027), 34 units and Talensen's Company. Saved with an empty list, so orders and rules texts come from tournament printouts on kowmasters.com (autumn 2026, before Arrogance), in own words. The printouts spell "For Talanaar!"; the errata table gives For Talannar!.
- Bird's Eye View comes from Mantic's 4th edition profile picture of Jorden Talensen: no minimum range for the Swooping Steelclaw.
- No text found: Chilling Tempest (Serakina) and the special rule Magnilde of the Fallen. Listed in `missing` and K4P_PLANNED. honest4s.com has no page for this army.
- Tabletop Battles' Arrogance article confirms Battle Presence: other units in the same Combat get the rule. A limit after " - " in Aura and Battle Presence may not hold brackets, so that "Rampage (3 - Combat)" (Ice Blade) is read as one rule.
- Guesses: Brock Brockersen is Hero/Lrg Cav and the Wolfpack units Infantry (the page gives no types for them); height 4 for the Thegn on Frostfang, 3 for the mounted Lord. Clarion's General's Influence has no name on the page, so we call it Clarion's Command.
- New data: an order's `min` is the number of dice that must succeed (Chilling Presence, 2). Play states: tala, chil (Cloak of Death that also Freezes, `k4pAfter`), clar (Headstrong, tested at once if the unit is Wavering). Chilling Presence is only offered before the unit's own order, since Cloak of Death works after it.
- Pictures: `k4_img_northern_alliance.py`. Stand-ins: Serakina, Lord on Frostfang, Hearthguard Thunderers and Fallen (Varangur art). Pack Hunters is a colour shot that is not cut out. The Lord uses the Vanguard Varangur Chieftain, as the Companion does.
- Checked: 42 automatic games against every army in the app, every unit and formation unit fielded, no overlaps, units off the table or dead links; orders, Battle Presence, Chilling Accuracy and the steelclaw by script; builder and wiki at 1300 and 390 px; no pictures in the printout.

### Ogres (v1.240)
- Source: Ian's saved Companion page (2 January 2027), 29 units and Arokamorra's Company. Saved with an empty list, so orders and rules texts come from the honest4s.com Ogre review and older tournament printouts on kowmasters.com, in own words.
- No text found, in `missing`: Snap!, Through the legs, Redeploy. That's Our Stash (+1 Unit Strength) is listed but has no `k`, because Play has no Unit Strength.
- Guesses: Power of the Plains also helps Drain Life (printout names Fireball and Lightning Bolt, the newer review counts Drain Life in); Tenacity! 3+ and Tactical Retreat! 4+ as in other armies; Garomakak is a Chariot and the other company units Large Infantry (the page gives no type); chariot Heroes are Height 4, fleabag Height 3.
- The Warriors Horde uses the option key `lim`: "R".
- Play states: tribe and rage (Vicious (Combat)), smok (Stealthy), expl (Goblin Explosives, same as Deadly Blow on guns), marc (At the Double! as pivot, move, pivot in `k4pTo`), doc (+2 Nerve, `k4pDoc` at the start of the Turn, picks by itself), strm (Steppe Storm). `strm` on a shot or strike re-rolls natural 6s once in `k4pRollHits`, before Elite; not for spells. `k4pPlain` gives the extra dice of both Plains rules. Protect the Tribe is 1 easier through `k4pGobBy`.
- Pictures: `k4_img_ogres.py <folder>`. Stand-ins, named under each picture: Nomagarok, The Big Deal, Warlord on Chariot, Red Goblins, Scouts, Sniffs, Slasher, Boomer Chariots.
- Checked: 48 automatic games with four lists that field every Ogre unit against the other armies and Ogres, no overlaps, units off the table or dead links; Steppe Storm, Bloodrage, Plains dice, Goblin Explosives and Marching Orders by hand; builder and wiki at 1300 and 390 px, Play at 1300 and 844x390; no pictures in the printout.

### Ratkin (v1.241)
- Source: Ian's saved Companion page (2 January 2027), 25 units, no formation, saved with an empty list. Orders and rules texts come from Companion printouts of 2026 tournament lists on kowmasters.com (files/lists/498/204, 504/401, 491/285, 491/598, 473/204, 491/884), all from before Arrogance, in own words. Where a printout and the page differ, the page wins.
- No text found: The Will of the Nest (Tangle), Ratsassin's Blades (Scurriers). Both are in `missing`.
- Guesses: The Brute Squad rule (link between the Brute Enforcer and the Nightmares option); Height 3 on a fleabag; the two rules below where marked.
- Battle Presence uses the code of v1.238 (Nightstalkers). Older lists call the Ratkin one The Chittering Throng. "Me 4+" as a rule is read by `k4pMe`, the better value counts.
- New option key `fx.attp`: Attacks added on top of the size's own value. `k4Profile` now drops or keeps "(Only when X Unit Size is chosen)" by the chosen size.
- Eat the Weak: `S.eat` on a Drain Life shot at a friendly Ratpack or Vermin unit, twice the dice, no Nerve test, heals another unit, Routs a friend it leaves Devastated.
- Eye of the Abyss: state `abys` (not `eye`, which is the Goblins' Eye in the Sky). The re-roll is automatic when the main target took less than average damage, which is a simplification.
- Tunnel Warfare: phase `tunnel` between the table edges and deployment (`k4pTunNext`, `k4pTunEnd`). It writes "Scout" into `u.R`. The AI takes its most expensive units that fit.
- Orders: pots (Ensnare), and Scurrying Claws reuses `trails`.
- Pictures: `k4_img_ratkin.py <folder>`. Stand-ins, named under the picture: Mother Cryza (Brood Mother in Veer-myn colours), Tunnel Runners and Tangle (Veer-myn), Wretches (Ratkin Slave). Warriors, Shock Troops, Scurriers and Hackpaws are small Vanguard pictures. Clawshots stay a group photo, no single model found.
- Checked: 90 automatic games, and 44 more after the merges with the other new armies, every unit fielded, no overlaps, units off the table or dead links; Tunnel Warfare by hand at 1300 and 844x390; builder and wiki at 1300 and 390 px; no pictures in the printout.

### Undead (v1.243)
- Source: Ian's saved Companion page (2 January 2027), 27 units, no Formations. Saved with an empty list, so order and rule texts come from tournament printouts on kowmasters.com (491/883, 506/701, autumn 2026, before Arrogance) and an article on kronikikampanii.pl, in own words.
- Raise the Dead: one printout says +n Lifeleech, a later one +n+1. The app uses n+1.
- No text found: Grave Guardian (Barrow Wight), Master of Death (Necromancer), Crashing Path (Revenant King on Undead Giant Wyrm). Listed in `missing` and K4P_PLANNED.
- Guesses: Dance of Death gives Pathfinder to Infantry only, not Large Infantry; the app picks the most damaged units for Whispers in the Utterdark (`k4pUtter`); a mounted hero has Height 3.
- The page's "may choose" influences of the Barrow Wight and Lady Ilona are free options, because moving units to Specialist can also break a list.
- New data: `s` in a `cat` rule may hold several sizes ("TR" = Troop or Regiment).
- Play: orders raise and dance, states rais, danc (2 = also Pathfinder) and utter. Always test Shambling with `k4pSham(u)`, never `u.R.includes`, because Dance of Death takes it away.
- Pictures: `k4_img_undead.py <folder>` (needs scipy). Ziunok uses Mantic's Arkosaur Necromancer, as the Companion does. Stand-in: the winged Giant Wyrm King is shown without wings. Revenants is a group photo.
- Checked: about 100 automatic games against every other army in the app and itself, all 27 units fielded, no overlaps, units off the table or dead links; options, General's unlocks, both orders and Whispers by script; builder, wiki and Play at desktop and phone size; no pictures in the printout.

### Trident Realm of Neritica (v1.244)
- Source: Ian's saved Companion page (2 January 2027), 33 units and Axel's Company. It was saved with an empty list, so orders and rules texts come from 2026 tournament printouts on kowmasters.com and the honest4s.com review, in own words, before Arrogance.
- Id: the army row in kow_units.json was `trident-realm` with four units without stats. It is now `trident-realm-of-neritica` like the Companion address, and those four are gone. Armada and the wiki still use `trident-realm`.
- Guesses: Arcane Scourge (each hit of its spells that do no damage also rolls for damage, a number in brackets is Piercing; only hints in reviews; it now works for the Abyssal Dwarfs as well); the 6" of Siren's Call is measured before the first pull, as for Screaming Symphony; Ocean's Bounty is taken as an Aura, because as printed it would only count against Oceanspawn enemies; The Healing Tide on 4+ (one later printout says 5+); the types of the three Company units, which the page does not give (Large Cavalry, Infantry, Infantry).
- New data: `gen.pick` names an `ex` group of which the General must take one option (Trident King), checked in `k4Issues`. The rule "Free Command" is our own name for the Naiad Centurion's bonus.
- Slime them! is an own spell in `SPELLS` (mm, no damage).
- Play states: ven (Aqua-venom, damage need 4 in `k4pStrike` and `k4pShot`), blud, slim (number of hits; `k4pSp`, `k4pFly`; removes and blocks Frozen). Trawling pushes a spell with `tmp` into `u.mag`, cleared in `k4pTurn`. Siren's Call works like the Nightstalkers' Screaming Symphony (`k4pSings` returns the name of the rule, `S.sy`). Harpoon offers each shot twice, the second with `pull: 1`. `k4pTow` tells the AI if a pull brings an enemy into charge range. `S.scg` marks Arcane Scourge damage.
- Pictures: `k4_img_trident_realm.py`. Stand-in: Placoderm Tidewarden (unpainted Placoderm). The two Razorsword units are cut from a photo with its background. Crokker, his Guard and Medusa's Spear come from the Company box photo.
- Checked: automatic games against every other army, every unit fielded, no overlaps, units off the table or dead links; builder and wiki at 1300 and 390 px, Play at 1300 and 844x390; no pictures in the printout.

## Kings of War 4th formations in force building (v1.232)

Ian asked why formations were not an option. They were in since v1.223, but only as a tick box inside their Commander's options. Now:

- Saved format unchanged: a formation is still an option with `form` on its Commander (`u.o`). `k4FormList(fid)` derives the list of formations `{id, c Commander, o option, i option index, us units}`.
- Add Units starts with a Formations group. + adds the Commander and the formation together, or only the formation if the Commander is already in the army (`k4FormHost`, `k4FormCost`). `k4FormWhy` gives the reason when it is blocked (already taken, or points).
- The army page, printout and share text show the formation as its own entry with its own points; the Commander's row shows points without it (`k4FormPts`). ✕ on the formation keeps the Commander, ✕ on the Commander removes both. The tick box in the Commander's options still works.
- `k4UnitN` counts formation units, used on the army page, summary, printout and Play set-up.
- Army check: one Core choice, [U]. The units use no slots. Source: each Companion page says "which counts as a single Core choice".
- If a formation changes its Commander, put `"forms": {formation id: {fx, note}}` in the army's extra.json. `fx` applies to the Commander while the formation is taken, `note` is shown with the formation.
- The Companion pages have no Formations section for Dwarfs and Elves.

## Game start pages (v1.248)

Ian asked for the start page of each game to use the full screen width on desktop and be better organized. All 13 games now share one layout.

- Files: `src/home.js`, `src/home.css`. `gameHome({img, alt, pos, logo, intro, note, start, tools, wiki, mine, main})` returns the page. Each builder's `xxHome()` only passes its content. A new game must use it too, and needs an entry in `GH_GO` (how to reach its start page).
- Order, same on desktop and phone: hero (name, version, intro, New list button, picture), Play and look up (tool tiles), My lists, the "what is missing" note, then `main` sections (factions, MVPs, cards). On screens over 900px the tool tiles are one full-width row, My lists and the note sit in a left column of 24%, and `main` fills the rest. Tile descriptions are hidden on phones.
- Tools: Play (games in `PLAY_GAMES`, which also decides the header Play button), Rules, Dice (not when `dice: false`) and the wiki are added by themselves. Extra tools are `[icon, name, text, target]`; target is `rules:<chapter title in lower case>`, `href:<url>` or a `data-` attribute the builder already handles.
- `gh-rows` puts fold-out unit rows in several columns on desktop.
- Width: `main:has(.gh)` drops the builder's columns. Faction pages and lists keep their old layout.
- Header button `#btnHome` (🏠 Start, icon only under 1800px so the header stays on one row) is hidden while the start page shows. Before this, a saved list opened by itself and there was no way back to the start page without deleting it.
- Epic Warpath had no start page, only a faction popup on first visit. It now has one: `ewHome` is the switch, `renderEWHome()` draws it. First visit shows it; with a saved list the app still opens that list.
- The Vanguard Tokens button pointed at a chapter that does not exist (tokens are a section of Getting Started), so it became Building a Warband.
- Pictures picked for games that had none: Epic Warpath and Firefight book art, Deadzone 2nd edition photo, Halo rulebook art, Therennia Adar art for Armada, Viking photo for Historical, the nature host art for Champions.
