# Epic Warpath Army Builder – Design Notes

A single-file web app (`index.html`) for building Epic Warpath armies. No server, no build step needed to run it — open the file or host it on GitHub Pages.

## Data sources

- **Unit profiles, points, keywords, weapons, special rules, army rules, Strategic Orders, Battlefield Stratagems and the keyword glossary** were extracted from the *Epic Warpath Rulebook (1st Edition, MGEWM101)* PDF.
- **FAQ & Errata v1.2 (July 2026)** is applied on top. Units changed by errata show an orange `ERRATA` badge and a note in their profile listing exactly what changed.
- **Unit pictures** are linked (not copied) from Mantic's web store product galleries and the Mantic Vault (STL store) product images, using only images whose product is marked Epic Warpath. Units sold only in Reinforcement boxes use the box photo, captioned "Reinforcements box photo". Three units with no photo anywhere use a stand-in, also captioned: Saturation and Shield Tunnellers use the regular Tunneller, and the Peacekeeper Captain uses the Peacekeepers squad. Captions come from `src/image_notes.json`. If an image fails to load it is simply hidden.
- Checked against a Mantic Companion export of a Marauders list: all 21 units match on points, stats and weapons once errata v1.2 is applied.

### Errata v1.2 changes applied

| Faction | Unit / rule | Change |
|---|---|---|
| Asterians | Wraith | Noh Blasters renamed Light Plasma Cannon |
| Enforcers | Lieutenant | Sustained Attack removed from Genling 45 Laser Rifles; 40 → 35 pts |
| Enforcers | Shock-Resistant Armour (order) | Can't reduce below AP 0; doesn't affect non-AP attacks |
| Forge Fathers | Brokkr | 235 → 185 pts |
| Forge Fathers | Hammerfist Drop Troopers | + Anti-Grav |
| Forge Fathers | Nidavellir Drop-Fortress | Quick-fix (All Types) |
| GCPS | Hold the Line! | Infantry only (Heavy Infantry excluded) |
| GCPS | Rangers | Laser Carbines 6" → 9"; 145 → 150 pts |
| Marauders | Commando Heavies | Anti-Aircraft moved from HMGs to Missiles |
| Nameless | Latropod | SV 7+; 385 → 350 pts |
| Plague | Mule | + APC (already present in the parsed data) |
| Veer-Myn | Safety in Numbers | "each other friendly Unit" |
| Veer-Myn | Tangle | Tactician (Black, Orange) |
| Veer-Myn | The Technonest | The Spawning rewritten |
| All | Keywords | Anti-Grav, Chained Barrage, Fly, Heavy Armour rewritten |
| All | Stratagems | Quick Thinking renamed The Upper Hand; Bombardment Fire reworded |

## Company rules (validation)

Every Company is validated live. Slot counting:

| Slot | Rule |
|---|---|
| HQ | Exactly 1 per Company |
| Troop | 2 to 4 |
| Specialist | Up to 1 per Troop |
| Support | Up to 1 per 2 Troops/Specialists (any mix) |
| Super-heavy | Max 1 per Company; uses a Support slot |
| Command (Super-heavy) | Uses the HQ slot **and** a Support slot |
| Transport | Up to 1 per unit that is not a Walker, Vehicle, Super-heavy or Bike |
| Unique `[U]` | Once per army |

Command Transports are an option on the HQ unit itself (checkbox) and don't use a Transport slot. When ticked, the transport also appears as its own entry with a cost of "–" (its points are already in the HQ's cost): an indented ↳ line under the HQ in the army list (tap for the full profile), its own line in the printed roster, its own profile, its own unit card, and its own line in the text export. `ctUnit()` finds the matching Transport unit in the faction (e.g. Wraith, Panther APC, Slug → Slugs) and shows it as a single vehicle (1 base) under the option's name.

The unit picker runs each unit through the same rules *before* you add it: units you can't take are greyed out with the exact reason ("Needs 1 more Troop/Specialist (1 Support per 2)"), so you never build an illegal list by accident.

## Code layout (all inside `index.html`)

- `DATA` – the faction/unit/glossary JSON, injected at build time.
- **State**: `lists` (all saved lists) and `cur` (the open list). Lists are stored in `localStorage` under `ewp_builder_lists_v1`; there's no account and no limit on the number of lists.
- `roles(u)` maps a unit to the slots it consumes; `counts()`/`caps()` compute usage and unlocked limits; `whyNot(u, company)` returns the blocking reason or `""`.
- `issues()` produces the plain-English validation list shown at the top of the army.
- Rendering is plain template strings (`renderBar`, `renderList`, `renderPicker`, `renderInfo`) re-run on every change; clicks are handled by one delegated listener keyed on `data-act`.
- `glossFor(keyword)` maps a keyword (including variants like `AP2`, `Blast (3)`, `Indirect (only)`) to its glossary entry for the tap-to-read popovers and the "Keywords in this list" section.

## Rules links

Since v1.160 (Ian, 23 Dec 2026: "not needed") neither the page footer nor the printout footer has these links. The footer credit (`#footCredit`) is written by renderGame from `GAMES[game].name`, `owner` (default Mantic Games; Halo adds Microsoft) and `source`. The wikis never had them.

The Epic Warpath Summary panel's **Rules** section and the Rules reader's Contents still link to:
- **Rulebook PDF**: the rulebook PDF hosted on Mantic's own site (`manticgames.com/wp-content/uploads/2025/07/MGEWM101-Epic-Warpath-Rulebook-EN.pdf`), opened directly.
- **FAQ & Errata PDF**: free from Mantic's store.
- **Free online rules**: the Mantic Companion rules (free account required).

The rulebook itself isn't copied into this repo; the link points at Mantic's copy.

## Rules reference

Item **18 Rules Reference** shows the one-page quick reference as a white sheet inside the reader (1 column on phones, 2 on tablets, 3 on desktop), with a "Print this sheet" button underneath.


**📖 Rules** (header button, or the Rules tab on phones) opens a full-screen reader with all 15 chapters of the Epic Warpath Rules (version 1.1) from the Mantic Companion online rules:
- Chapter list on the left (on phones, an in-app dropdown menu – not the browser's native picker – that opens under the chapter button, scrolls, highlights the current chapter and closes on selection or a tap outside), a Contents page, items **16 Rulebook PDF** (opens Mantic's PDF directly) and **17 FAQ & Errata PDF** (opens Mantic's free download page; there's no public direct PDF link) in both the list and the Contents grid, section jump buttons at the top of each chapter, and previous/next chapter buttons.
- **Search** across every section; results show the chapter, page and a highlighted snippet, and tapping one jumps to that section.
- The Keywords chapter is filled from the keyword glossary with FAQ & Errata v1.2 changes marked (the saved Companion page only had the heading).
- Diagrams are linked from the Companion site (`companion.manticgames.com/uploads/ewp/rules/…`), which serves them publicly. The saved pages' copies of the images were damaged by line-ending conversion when the pages were saved, so they aren't used.

The text was extracted from the saved Companion pages into `src/rules.json` (chapters → sections with marker, title, page and cleaned HTML) and injected at build time.

## Scenario generator

The fourth dice menu button, **Scenario**, follows the Battle Scenario steps in the rules:
- **Roll Scenario** rolls a D8 on each Scenario Parameter chart in order (Deployment Zones, Objectives, Scoring, Reserves Ratio) with a 3D throw of four D8s, then shows a card with each roll, its chart band and the full result text.
- The extra random rolls the charts call for are made automatically: which opposite corners deploy (Deployment 5–6) and which table edge the Static Objective line runs from (Objectives 7–8).
- **Game Length**: a "Roll for Round 6" button (D8, 5+ plays Round 6).
- **Recon Roll**: for Epic Warpath the button opens the Set-up screen of the roller, which rolls both sides, adds bought Advanced Reconnaissance dice and re-rolls draws. Other games keep the old one-sided roll.
- The current scenario is saved in the browser (`ewp_scenario_v1`), every roll goes into the Roll Log (tap a scenario log entry to reopen it), and there's a link to the full Scenarios chapter.

## Sharing, export, print

- **Share** encodes the list as base64url JSON in the URL hash (`#l=…`). Opening the link imports a copy. Links only work for other people when the page is hosted (e.g. GitHub Pages), not from a local file.
- **Export** gives a plain-text list (for forums/Discord) and a `.json` download that can be re-imported from *My Lists*.
- **Print** opens a dialog (choices are remembered) with four sections, each starting on a new page:
  1. **Army roster & summary**: centered header and stat strip, a compact roster table per Company, two-column unit profiles (identical units printed once with ×N), army rules, Strategic Orders and only the keywords your list uses. Long rules text stays left-aligned; headings, stats and tables are centered.
     **Battlefield Stratagems & Advanced Recon** is its own top-level checkbox (on by default): a table with each stratagem bought, its rules text (what it does), Covert Intel tier and Advanced Recon Command Dice, with points and a total. It prints even when the roster is off, sits on the roster page when both are on, and says so if nothing is bought. Each roster part has its own checkbox under "Army summary": **Top summary** (name, faction, stat strip, validity), **Roster & points lists**, **Unit profiles**, **Army rules**, **Strategic Orders**, **Universal Tactical Orders** (Keep Going!, Fight On!, Courage! – also adds them to the command cards) and **Keywords**. If Army rules is off, the orders get their own section heading. `rosterHtml` tags each part with a marker and drops the unchecked ones.
  2. **Unit reference cards**: trading-card style at exactly 2.5 × 3.5 in, nine per page in a 3 × 3 grid. Each card has the name banner, a points badge in the faction colour, type/bases/slot line, the unit photo, a stat bar (SP SH AS AR SV HT US), keywords, a weapons table, Command Transport and special rules, and a footer with faction and Army Nerve. One card per unit type by default (×N shown), or one per unit taken.
  3. **Command cards**: the same card frame for your faction's Strategic Orders (CP badge, When box, effect), your Battlefield Stratagems (points badge, gold frame) and, if chosen, the Tactical Orders (grey frame).
  4. **One-page rules reference**: a three-column Letter/A4 sheet based on the rulebook's Quick Reference Sheets: round sequence, Command Phase, Action Tokens, Tactical Orders, Movement, Shooting with modifiers, Blast weapons, Assault with modifiers, Pinning, End Phase, key keywords, objectives and game end. Also viewable in the rules reader as item **18 Rules Reference** (with a Print button under the sheet). Before printing, the sheet is measured at its 7.9 in print width in your browser's actual fonts and its text is scaled down (from 8.4 pt) until it fits one page, so different fonts can't push a line onto a second page. Print mode also strips the app's screen layout (full-height container, mobile tab-bar padding, overlays) so nothing adds a trailing blank page.

  **Card style** (applies to unit and command cards): **Full colour** is the trading-card look with a dark frame and banners; **Printer friendly** is a white card with a soft grey outline, thin faction-colour accents and light rule lines, which uses far less ink; **Black & white** (works with either style) turns the faction colours grey and the photos greyscale. Unit photos sit on a white background and are shown whole (not cropped).

  **Cutting**: there are no cut lines. Cards sit edge to edge inside a full-bleed dark frame, so two straight cuts each way separate a sheet and every card keeps an even dark border even if a cut is slightly off. Print at 100% / Actual size with headers and footers off (page margin is 0.2 in).

  **Fitting**: each card's body text starts large (11 pt) and steps down only until it fits, so short entries print big. The name, points badge, stat bar and footer are fixed large sizes. With the full photo, text won't go below 7 pt; next the photo is shortened (text 9 down to 6 pt), then dropped (down to 5.5 pt). If a card still doesn't fit, its special rules continue on a second card marked 1/2 and 2/2. Command cards have no photo and shrink from 11 pt as needed. Photos fill the picture box (scaled to cover, centred). In black & white or printer-friendly style the points badge is white with black text for contrast. Printing waits up to 4 s for unit photos to load.

## Dice roller

Armada has its own roller (Shoot, Critical, Wind, Skill Test, Boarding, Collision, Repair, Magic, Scenario, Dice) since v1.131: see src/design.md "v1.131 Armada dice roller". Deadzone has its own too. Halo: Flashpoint has its own since v1.159: see src/design.md "v1.159 Halo dice roller". The rest of this section is the Epic Warpath roller.

Since v1.157 Epic Warpath opens on ten tiles: Shoot, Assault, Scatter, Nerve, Command, Initiative, Set-up, Scenario, Other Rolls and D8. See src/design.md "Epic Warpath dice roller (v1.157)". The D8, Command and Scenario screens and the 3D view below are shared, and Firefight and Halo still use the old four-button menu.

The old menu has four big buttons (two by two on narrower screens):

- **D8** opens its options: number of dice, the target number, and Exploding 8s, then Roll. Exploding 8s starts unchecked every time the D8 screen opens, since few weapons have Sustained Attack or Vicious. If the last roll had misses, there are two buttons: Fight On! (two missed dice) and re-roll all misses. A die is only ever re-rolled once (before v1.157 it could be repeated) and earlier bonus dice are kept.
- **Command** opens its options: Black/Orange/Green counts, "Use my army" (3 Black plus one die per Tactician colour in the list), the face settings, then Roll.
- **Target** rolls the Targeting Die straight away (3 On Target faces; scatter 3, 3, 4, 5, 6 with a random direction).

Results aren't shown on the option screens. They appear in the 3D roll and in the **Roll Log**, which sits at the bottom of every dice screen. The log keeps the last 60 rolls in the browser (`ewp_dice_log_v1`), each with its time, the dice (hits green, exploding 8s outlined, bonus dice dashed) and the total. It can be cleared.

**Command Die re-rolls**: after a Command roll you get one re-roll per Command Unit in your list. Tap a die in the 3D lineup and it hops and lands on a new face; with 3D off, tap the die in the latest log entry instead. Re-rolled dice are outlined in the log, and the entry's CP total updates.

**Command Dice faces**:

  | Colour | Blank | 1 sword | 2 swords | 3 swords | Average CP |
  |---|---|---|---|---|---|
  | Black | 2 | 3 | 1 | – | 0.83 |
  | Orange | 1 | 3 | 2 | – | 1.17 |
  | Green | – | 2 | 3 | 1 | 1.83 |

These can be edited under "Command dice faces"; the setting is saved in the browser (`ewp_dice_v2`).

### 3D roll animation

After a roll, the result bar has **Roll Again** (or press R), which repeats the same kind of roll in place: a new D8 pool with the current settings, a new Command Dice roll, or a new Targeting Die. After tapping a Command Die to re-roll it, the button re-rolls that die again while re-rolls remain, then switches to rolling the whole pool.


Every roll (D8 attacks, re-roll misses, Command Dice, a single Command Die re-roll, the Targeting Die) opens a full-screen 3D view:

1. **Throw** – dice are thrown up the mat from the bottom of the screen and bounce around inside the visible area: they hit the screen edges like walls, bump into each other, and roll to a stop on a grassland battle mat. A clack plays on each impact. When they stop, each die tips onto its rolled face.
2. **Line up** – the dice hop into neat rows facing the camera (a rising tick per die), sorted high to low. Hits get a halo ring centred on the die (placed just behind it on the camera's line of sight and turned to face the camera) that slowly pulses in size and cycles through colours, each die a little out of step; misses shrink slightly. Dice low in the lineup are lifted so their ring never dips into the mat. The camera pulls back to fit large pools.
3. **Exploding 8s** – bonus dice are thrown as a second wave with an "Exploding 8s!" banner, then join the lineup on the next row.
4. **Result** – a chime plays and a result bar shows the total; **Confirm** (or Enter/Esc) returns to the dice options.

Tap the screen or press Space during a throw to skip to the lineup.

How it works:
- **three.js r128** is loaded from cdnjs only the first time you roll, so the builder stays light. If it can't load (offline), you get a toast and the flat results as before. Turning off "3D dice", or having *reduce motion* set in your OS, also uses the flat results.
- Results are always decided first with `crypto.getRandomValues`; the animation just shows them. Each die's final rotation is computed so the rolled face points up (or at the camera in the lineup) with its text upright (`restQuat` builds the rotation from each face's normal and "up" direction, which `faceFrames` reads from the geometry's UVs).
- **Physics** (`stepSim`, fixed 1/120 s steps): each die is a sphere collider with gravity, floor bounce and friction, rolling spin, and a ceiling so it never leaves the top of the view. The walls are the edges of the visible mat (`floorBox` raycasts the screen corners onto the floor, leaving room for the banner and result bar), so on a narrow phone screen dice ricochet off the sides instead of flying off. Dice-to-dice contacts are resolved with impulses and position correction (3 passes per step), and dice already lined up from an earlier wave act as fixed obstacles. The camera pulls back before a throw if the pool needs more floor space. When everything stops (or after 3.6 s), each die makes a short final tip onto its rolled face. Skipping runs the simulation instantly.
- Dice faces are drawn on canvases: D8s 1–8 with opposite faces summing to 9; the Targeting Die has 3 starbursts and 3, 3, 4, 5, 6 with a direction chevron (it settles at the same angle shown in the text); Command Dice use the face settings and are re-drawn if you edit them.
- The grass mat is generated on a canvas (mottled greens, dirt patches, grass strokes, tufts and pebbles), tiled under a vignette and fog.
- All sounds are synthesised with the Web Audio API (no audio files). There's a **Sound** toggle next to the 3D toggle; both are remembered.

Randomness uses `crypto.getRandomValues`.

## Rebuilding

The source lives in `src/`:

- `src/parse.py` – extracts everything from the rulebook PDF into `data.json` (needs `pdfplumber`). It uses font and position information rather than plain text, because the army list pages are two-column stat cards.
- `src/build_data.py` – compacts the data and applies the errata.
- `src/build.py` – injects the data and the unit image URLs (`src/images.json`) into `src/app.html`, writing `index.html`.

```
cd src
python3 parse.py path/to/Epic-Warpath-Rulebook.pdf
python3 build_data.py
python3 build.py ../index.html
```

When new errata comes out, add the changes to `build_data.py` and rebuild.

## Data corrections

A few Strategic Orders tables (Forge Fathers' Born of Fire, Marauders' Hunker Down and One Step Ahead, all of Plague and Veer-Myn) didn't extract cleanly from the PDF, so `build_data.py` overrides them with text transcribed from the page images (`ORDER_FIX`). Stray page numbers are also stripped from glossary text.

## Command Protocols release (Reserves wave)

- 28 new units from the Companion exports (including Raider Command Vehicle, filed as Reserves), with stats, points, keywords and weapons. Names follow the export, not the store. Nameless names use straight quotes for the subtitles (e.g. Toxotidae 'Gunfish').
- Existing-unit changes from the exports: Enforcer Strider save 7+; Rangers' Laser Carbines renamed Chain Laser Carbines; Lancer APC's ER Laser Carbine renamed Laser Carbine; Nidavellir Drop-Fortress Dragonbreath Flamers 4 to 3; The Great Underminer Lightning Projector 4 to 3; Maven IV Command Tank Twin Laser-blasters rebuilt from the export.
- Every unit has a `sold` field with the box it is sold in: Core Army, Reinforcements, Reserves, Armoured Company, or Single model box. The text shows on screen cards, print cards and the print roster. Units with no confirmed box have an empty `sold` and show no line.
- Units added so far have no special rules text (`r`), since the export doesn't carry it. Add it from the rulebook when available.
- `src/data.json` isn't in the repo, so `build_data.py` can't regenerate these changes. `data.min.json` is the source for them now.

## Legal

Unofficial fan tool. Epic Warpath, its rules text and its product images are © Mantic Games. The rulebook isn't included in this repo.

## Play against the AI

The ⚔ Play AI header button (Epic Warpath only) opens a solo skirmish against an AI opponent using two saved lists. Details, guesses and unsupported rules are in src/design.md, "Play against the AI".
- v1.49: Play AI deployment from off the table, token popups on the map, Advance as default token. Details in src/design.md.
- v1.50: Play AI initiative dice, order-coloured unit rings, roster, range circles, measure tool. Details in src/design.md.
- v1.51: Play AI splits Shooting and Close Combat into two phases, keeps 3D dice captions on screen. Details in src/design.md.
- v1.52: Play AI rules check (Recon roll, HQ last, direct Blast vs fliers, optional rulebook Combat Phase), on-map phase buttons, blue/red dice per side, clipped range circles, base-count badges; Rules reader LOS and Hover Deployment text fixed. Details in src/design.md.
- v1.53: Play AI "Go first / Go second" choice is a popup on the map (skFloatSpec, g.step "order"); removed from the toolbar.
- v1.54: Play AI roll-offs (Recon Roll, Initiative) throw both sides together in one wave, player row on top. Details in src/design.md.
- v1.55: Play AI Fight On! and Courage! are player choices from map popups (no auto option); Start Round popup on the map. Details in src/design.md.
- v1.56: Play AI Phase 2, Tactical AI level (default) with Basic kept as an option. Details in src/design.md.
- v1.57: Play AI rules phase 1: all faction Strategic Orders, Keep Going! for the AI, Overwhelm. Details in src/design.md.
- v1.58: Play AI rules phase 2: faction army rules and Scout moves (The Sight). Details in src/design.md.
- v1.59: Play AI rules phase 3: unit keywords and unit special rules (Aura, Quick-fix, Corrosive, Cunning, Primary Weapon, Weapon Master, Battlemancer, Displacement, Damage Control and more). Details in src/design.md.
- v1.60: Play AI rules phase 4: Reserves (setup limit, edge arrival, Orbital/Subterranean landing with scatter, Round 4 deadline), transports (boarding, disembarking, free disembark, hits on passengers, emergency disembarkation), Hover Deployment, Alpha Strike, The Spawning, The Great Tunnel. Details in src/design.md.
- v1.61: Play AI rules phase 5a: rulebook scenario tables (deployment zones, objective placement with Static/Dynamic objectives, four scoring types, Reserves) chosen or rolled at setup; players place objectives on the map. Details in src/design.md.
- v1.62: Play AI rules phase 5b: buildings. Infantry, Heavy Infantry and Walkers enter and leave buildings; occupants are In Cover with +1 Armour and building Height; Demolisher hits can collapse the building into Ruins; assaults on occupants are hindered, vehicles can't, bikes -1, defenders +2 Nerve. Details in src/design.md.
- v1.63: Play AI building attacks: shoot empty buildings with Demolisher weapons, assault empty buildings (assault Demolisher, Thunderstomp), attack the building in an assault on its occupant, Blast templates on buildings. Details in src/design.md.
- v1.64: Play AI Battlefield Stratagems from the list (Quick Thinking, Take and Hold, Bombardment Fire, Covert Intel, Advanced Reconnaissance). Details in src/design.md.
- v1.65: Play AI win-rate simulator on the setup screen (AI plays both lists N games, lists swap sides each game). Details in src/design.md.
- v1.66: Play AI full-screen layout (no top banner, Map only toggle, Exit to builder in the sidebar, landscape-only on phones). Details in src/design.md.
- v1.67: Play AI save match to a .json file and load match. Details in src/design.md.
- v1.68: Play AI pinned / destroyed notifications on the map. Details in src/design.md.
- v1.69: Play AI map graphics: painted terrain, miniature-style unit tokens, objective markers. Details in src/design.md.
- v1.70: Play AI layout: full-width map between a top bar and a bottom status bar, Unit info drawer, Full screen button. Details in src/design.md.
- v1.71: Play AI Settings dropdown (Full screen, Save, Load, Exit); Zoom removed. Details in src/design.md.
- v1.72: refresh keeps the Play AI match; new-version notice on every page (src/vcheck.html); pinch and wheel zoom on the map. Details in src/design.md.
- v1.73: Play AI Settings gets options, Updates and Rules-not-in-yet panels; top bar shows CP and Initiative; Unit info loses score, options and End this game. Details in src/design.md.
- v1.74: Play AI rules phase 3a: counter-assault from an assaulted transport, Command units board transports, Orbital and emergency disembark lose only unplaceable bases; Initiative rolls removed from the top bar. Details in src/design.md.
- v1.75: Play AI rules phase 3b, buildings: real building outlines for distances, empty-building assaults in Close Combat, AI attacks empty buildings, consolidation into cleared buildings, deploying inside buildings, optional large-building sections. Details in src/design.md.
- v1.76: Play AI rules phase 4 (Rules B): Contagion placement, per-unit Nerve modifiers, Quick Thinking stratagem toggle, End Phase order choice, point Bombardment with templates, AI Battlemancer/Quick Thinking, Weapon Master target choice, Corrosive beats Armour. Details in src/design.md.
- v1.77: Play AI Overwatch Phase skips your units with no target automatically (Ian). Details in src/design.md.
- v1.78: Play AI Rules C: Recon Roll winner chooses the deployment zone (map popup; the map is flipped so the player stays blue), Reserves must all arrive the round after a side has no units in play (from Round 2). Details in src/design.md.
- v1.79: Play AI Rules D (assault dice only from bases that fit in contact or support) and the "Rules not in yet" list removed. Details in src/design.md.
- v1.80: Play AI layout: left column (selected unit, units still to act, battle log), unit pictures beside 3D dice rolls. Details in src/design.md.
- v1.81: Play AI selected unit box shows the full unit card (skUnitCard, header hidden by CSS), Full card link removed; dark scroll bars across #sk (top and bottom bars stay hidden).
- v1.82: Play AI Still to act list expands the selected unit with skActionHtml(u, true) (options without the card); drawer drops the Unit details and Battle log sections.
- v1.83: Play AI Overwatch Phase skips units with no ranged weapon (and no Bombardment) at phase start, both sides, O becomes C, one log line.
- v1.84: Play AI Shooting Phase skips no-ranged units at phase start (C dropped) and auto-skips no-target units; idle auto-skip (both phases) now waits until all your eligible units are idle.
- v1.85: Play AI Map Legend popup (Settings > Info), bottom-bar legend removed.
- v1.86: Play AI real bases part 1 (base positions u.bp, Group/Line/Column formations, per-base move checks and casualties). See src/design.md "v1.86 Real bases 1".
- v1.87: Play AI CP questions (skAsk) shown inside the 3D dice roller; Scout options need a unit on the table and not held.
- v1.88: Play AI real bases part 2: per-base LOS, cover, firing bases, eligible casualties, Blast templates on real bases. See src/design.md "v1.88 Real bases 2".
- v1.89: Play AI real bases part 3: base-by-base assault placement, contact/support from real bases, player assault placement and pile-in steps with zoom. See src/design.md "v1.89 Real bases 3".
- v1.90: Play AI difficulty Easy/Normal/Hard (mistake rates). See src/design.md "v1.90 AI difficulty".
- v1.91: Play AI coherency and terrain on charges and pile-in. See src/design.md "v1.91 Coherency".
- v1.92: Play AI free base placement and Surrender. See src/design.md "v1.92 Free placement and Surrender".
- v1.93: Play AI drag to move. See src/design.md "v1.93 Drag to move".
- v1.94: Play AI buildings per Chapter 10. See src/design.md "v1.94 Buildings".
- v1.95: Play AI blocked move areas. See src/design.md "v1.95 Move areas".
- v1.96: Play AI line-of-sight fire area. See src/design.md "v1.96 Fire area".
- v1.97: Fire area Indirect rule from rulebook. See src/design.md "v1.97".
- v1.98: Continuous solid move/fire outlines. See src/design.md "v1.98".
- v1.99: Overwatch reaction fire uses per-base LOS and range. See src/design.md "v1.99".
- v1.103: Armada ship cards restyled like the Mantic Companion card (parchment map, weapon icons by arc, turn marker, points badge, Upgrade button), cutout ship pictures. See src/design.md "Ship card restyle (v1.103)".
- v1.105: Armada Northern Alliance fleet (10 ships and fliers, captains Skadi and Aelfred, fleet upgrades, store pictures, Pannithor ship pages). See src/design.md "Northern Alliance fleet (v1.105)".
- v1.108: Armada Ratkin (Beta) fleet (12 ships and fliers, captains, fleet upgrades, Gnawclad Skiff needs the Ratkin Warlock captain, no pictures, Pannithor ship pages). See src/design.md "Ratkin fleet (v1.108)".
- v1.111: Armada Trident Realm fleet (9 sea creatures, captains Eckter and Papacito, fleet upgrades, store photos, Pannithor ship pages; pirate Trident ships now use the store photos). See src/design.md "Trident Realm fleet (v1.111)".
- v1.113: Armada Undead fleet (7 ships and 2 fliers, captains Vampire, Necromancer and Wight, fleet upgrades, Bone Dragon reuses the Empire of Dust photo, Undead wiki page becomes a faction page). See src/design.md "Undead fleet (v1.113)".
- v1.114: rebuild only. The Undead fleet and the skirmish.css merge-marker fix both merged as v1.113 at the same time, so index.html was rebuilt from main with both.
- v1.115: Armada Twilight Kin fleet (9 ships and fliers, captains, fleet upgrades, store pictures that the Pirate Fleet now uses too, Pannithor ship pages). See src/design.md "Twilight Kin fleet (v1.115)".
- v1.132: Pannithor wiki pages for Kings of War, Kings of War: Champions and Vanguard (47 new pages, 19 extended, 17 pictures). See src/design.md "v1.132 Pannithor wiki".

## Game switcher

Start pages: see "Game start pages (v1.248)" in src/design.md.

The header has a game selector (Epic Warpath, Firefight, Deadzone). The choice is kept in localStorage under `ewp.game`. Only Epic Warpath has unit data, so `GAMES` in `src/app.html` marks it `ready: true`. For Firefight and Deadzone (`ready: false`), the app hides the list-building controls and shows a placeholder. The faction picker is also skipped while a game is not ready. Adding a game means adding its data and rules, then setting its `ready` flag to true. Deadzone (`teams: true`) and Firefight (`ff: true`) have their own list builders instead (see src/design.md).

## Rules per game

Each game with a rulebook has an entry in `RULESETS` in `src/app.html`. The entry holds the rules data (`__RULES__` for Epic Warpath from `src/rules.json`, `__DZRULES__` for Deadzone from `src/deadzone_rules.json`, `__FFRULES__` for Firefight from `src/firefight_rules.json`, all injected by `src/build.py`; `embed_maps()` turns any section `img` into an inline map from `src/maps/`), the intro line shown under the title, whether the Epic Warpath PDF and FAQ links appear (`ext`), and whether the Rules Reference sheet appears (`ref`). `loadRules()` rebuilds the reader's chapter list when the game changes. The Rules button is hidden for games with `rules: false` in `GAMES`. Deadzone's Rules button works before its army data exists, so the Deadzone reader is usable while the list builder is still a placeholder.

## Wiki

- `wiki.html` is one combined wiki for the Warpath universe, linked from the 📚 Wiki button next to the game selector. It does not link to outside sites.
- `src/build.py` builds it from `src/wiki.tpl.html`, injecting `__DATA__` (Epic Warpath data with images), `__DZTEAMS__` (Deadzone factions and catalogue only), `__DZGLOSS__` (the `g` list from `src/deadzone_rules.json`) and `__WIKI_ARTICLES__` (`src/wiki_articles.json`).
- Each article in `src/wiki_articles.json` has `title`, `slug`, `kind` (game, faction or lore), `ew` (Epic Warpath faction id or null), `dz` (Deadzone faction id or null) and `text`. Text is paragraphs split by blank lines; `## ` and `### ` start headings, `**x**` is bold and `_x_` is italic.
- Routing is the URL hash: `wiki.html#asterians`. An empty hash shows the home page.
- Deadzone rulebook lore (Ian's upload, pages 5 and 48-90): summarised in new words, never copied. Each of the Plague, Enforcers, Forge Fathers, Asterians, Marauders, Rebs and Containment Protocol gets a closing `## From the Deadzone rulebook` section. Veer-Myn had no Fandom lore, so its whole text is the rulebook summary. Mercs is a new lore-only faction article (ew and dz null). CREDIT names the rulebook as the source for those sections next to the CC BY-SA line.
- Encyclopedia pages live in `src/wiki_entities.json`; build.py appends them to the articles. Extra fields: `kind` (person, place, species, event, vehicle, weapon), `aliases` (names that auto-link to the page; empty for ambiguous names like Assassin or Wraith), `units` (Epic Warpath unit names shown in a stats table), `weapons` (weapon names in a named family), `index` (the Weapons index page lists every weapon not owned by a family). Pages with no `text` get an automatic one-line intro.
- KINDS in wiki.tpl.html sets the order and labels. The left index shows each kind as a folded group (open when the current page is that kind or while searching). `#list-<kind>` shows a card list; the home page links to them under Encyclopedia.
- Auto-linking: linkify() links the first mention of every article title (factions and lore) and every alias, longest name first, skipping headings and the page itself. Faction and lore titles starting with "The " also link without it. "Mentioned in" on encyclopedia pages lists articles whose text contains the title or an alias.
- Judgement calls (Ian asked Claude to decide, 11 Dec 2026): names that sound like the same thing are one page with aliases (vehicle variants such as Panther, Victor, Wolverine, Lancer, Hornet, Strider, Ajax Strider, Tunneller share a page; Plague and Marauder versions share the GCPS page). Nameless and Plague units that are living creatures (Gorgons, Latropod, Aberration, Mutant Rat Fiends and others) are filed as species. Organisations and technology are not given pages because Ian did not ask for them. Weapons: one page per named family (Hailstorm, Genling, Noh, H.E.W. and so on) plus one Weapons index.
- People and events (v1.11) are short summaries written from the wiki lore text, never copied. Every named person gets a page, including minor short-story characters, because Ian asked for one per named person. The lore shows Marshal Tung (real name Mahu'Oran) is the grandson of Chief Mahúar, so they are two pages; Mahúar and Mauhúar are one spelling variant. "Gavriel Mandrak e" in the Fandom text is treated as Gavriel Mandrake. First contact on Gora and First contact with the Forge Fathers are added as events.
- Places and species (v1.12): one page per named world, system, sector or nebula. Places known only for one battle (Nihil Rex, Deneb, Aizu, Lagann, Nexus Psi, Matsudo, Spitzenner, Ewan-Io) are aliases on the event page instead. Gorans are an alias of Orcs, and the Scourge stays part of The Plague. Sheba is left out because it only appears in a figure of speech. Organisations (corporations, houses, clades, clans) and technology still have no pages.
- Warpath sourcebook (Ian's upload 02_warpath_sourcebook.pdf, 194 pages, v1.14 onward): summarised in new words. Faction pages for the GCPS, Enforcers, Asterians, Forge Fathers, Marauders, The Plague and Veer-myn get a "## From the Warpath sourcebook" section with only what the wiki did not already say (text already on the page, about 70% of the Marauder chapter, was skipped). New lore pages: The GCPS Today, History of the GCPS (with the printed timeline), The McKinley Drive. The Mandrake Rebellion chapter extends the Mandrake Rebellion event page. Map and timeline graphics are images and were not read. The book disagrees with itself on Bovan's population (10 million in the Mandrake chapter, 500 million in the Marauder chapter); the wiki uses 500 million on the Marauders page. "Jindal Majula" in the timeline is written as Jindal Manjula, the spelling used in the Veer-myn chapter.
- Sourcebook entities (v1.15): 104 new pages (46 people, 37 places, 9 species, 12 events) and a "Warpath sourcebook:" paragraph added to 25 existing pages. Same rules as before: every named person (story characters too), places with at least one fact, Hulks and Auxiliaries are Orc aliases, Crystallis is an alias of Crystallans, Sol an alias of Old Earth, Pollux an alias of the Pollux Betrayal, Nihil Prime of the Battle for Nihil Rex, Phineas of the War of the Short Front. Karma and The Rock have no auto-link alias because the words are common. Names only listed in the timeline get short pages that say only what the timeline says.
- Sourcebook vehicles and weapons (v1.16): 22 new pages (Stallion, Wyvern, Horizon, Ward ships, Narsa drone, D.O.G. drone, black hulks, named ships, Recoil Industries weapons, wristblades, Pysani and Busuri, spray guns, heat hammers, Dragon's Breath, mantlebuster missiles) and sourcebook text on 15 existing vehicle and weapon pages. Horntail is an alias of Hornet; the Enforcer Genling model numbers are aliases of Genling weapons. MCN Warden and Pioneer have no auto-link alias because the words are common.
- Sidebar (Ian, 11 Dec 2026): every group, including Games, Factions and Lore, is a folded <details> that starts closed. A group opens by itself when the current page is in it (or is its list page). Groups the reader opens or closes by clicking stay that way while they browse (NAV_OPEN, kept in memory only). While typing in search, groups with a matching link open and the others close.
- Sources (Ian, 11 Dec 2026): every article and entity carries `src`, a list of plain-text source names (Warpath Universe Wiki lore; Deadzone Rulebook; "Warpath Sourcebook, <chapter> chapter (pp. a–b)"; Epic Warpath army data; Deadzone army data and rules). It shows as a "Sources:" line above the footer credit. build.py stops with an error if any page has no `src`, so new pages must add one. The first fill was automatic: a page gets a source when its title or an alias appears in that source's text (Fandom text in the articles, the Deadzone rulebook PDF text, each sourcebook chapter), plus army data when it has units or weapon lists; a few were fixed by hand.
- History group (Ian, 11 Dec 2026): the old Lore pages (Containment Protocol, Council of Seven, The GCPS Today, History of the GCPS, The McKinley Drive) are now kind "event", shown in the History group with the label "History", and have their titles as aliases so they still auto-link. The Lore group and the Lore cards on the home page only appear if a lore page exists again. Slugs did not change; #list-lore redirects to #list-event.
- Event audit (v1.17): the sourcebook timeline lists 44 dated events; 24 already had pages, and 20 were added. Another 29 events named in the sourcebook chapters were added. Total event pages: 80, plus the 5 moved history pages. Sphere expansions gained the four licensing dates. The Spitzenner alias moved from First contact with the Forge Fathers to Battle of Spitzenner.
- Name sweep (v1.18): two new kinds, group (Organisations: corporations, GCPS bodies, corps, Enforcer battalions, Asterian Clades and castes, Forge Father clans and ranks, Marauder gangs, Veer-myn castes) and item (Technology and items). 154 pages added, mostly groups, plus Plague stages as species, Cyphers/Marionettes/Enigmas as vehicles, small weapons and places. Chapter sources are found automatically by searching each chapter text. Digby (person) became DreadBall Governing Body (slug digby kept); the DGB is nicknamed Digby. Aliases Romasko Holdings, House Grace, Selmer & Frin and Kret moved from their events to the new group pages. Orion Spur is an alias of Orion Arm. Generic group titles (Counsels, Overseers, Watchers' title, Solo, Ghost, Io, Midnight) have no auto-link aliases.
- cfg.also (v1.40): {kind: [titles]} adds pages of another kind to that kind's nav group, list page and home count (Pannithor lists race factions under Species). Article field srcsec {source: [headings]} pins a source's reference marker to named sections.
- Overviews (v1.19): new kind topic (group Overviews) for long cross-faction pages written in wiki_articles.json with ## sections. Religion and Politics pages summarise sourcebook and Fandom lore per race. Kalimarin Ancients is a Nameless team (the chant mentions their Federation).
- Miniatures and Books (v1.20): the Miniatures page text is fixed; its lists are built live by miniList() in wiki.tpl.html from Epic Warpath and Deadzone army data, so it stays current. Books is hand-written, Warpath-universe games only, items marked (unchecked) where not confirmed. manticgames.com is blocked here and Firecrawl scraping was refused, so no store catalogue was used. prose() now renders lines starting with '- ' as a bullet list.
- Credit line (Ian, 11 Dec 2026): the wiki footer only says "These games and factions belong to Mantic Games. This is an unofficial fan reference and not an official Mantic publication." He asked for the Fandom CC BY-SA and rulebook credits to be removed.
- Scrollbars: always dark (#353e4a thumb on #0f1216) to match the army builder, in every wiki theme, set with scrollbar-color and ::-webkit-scrollbar. color-scheme follows the wiki theme.
- Fixed in v1.10: the Epic Warpath units table on faction pages read the wrong field names and showed blank rows; it now shows name, type, points and unit size.
- Search: the header box searches the whole wiki, not just titles. buildIndex() splits every article into sections at `## `/`### ` headings (markdown stripped) and adds faction sections for Epic Warpath faction rules, Epic Warpath unit names and Deadzone unit names. All typed words must appear in a section. Ranking: title match +50, heading match +20, plus up to 10 for hit count. Up to 100 results show the section heading, article title and a 180 character snippet with <mark> highlights. Typing also still filters the left index by title. Two or more characters start a search; clearing the box re-renders the current article.
- Tapping a result opens the article, wraps every match in <mark> (markTerms walks text nodes), scrolls the first match after that section's heading to the centre and flashes its paragraph. Unit and rules sections have no matching heading in the page, so they fall back to the first match.
- Faction articles show the lore, then the Epic Warpath nerve, faction rules and unit table (from `ew`), then the Deadzone unit table (from `dz`, one row per base unit with its loadout count).
- The Epic Warpath article adds faction cards, the glossary and stratagems. The Deadzone article adds faction cards and the Deadzone glossary.
- Lore comes from the Warpath Universe Wiki on Fandom (CC BY-SA), credited in plain text at the foot of each page. Faction pages are the scraped text with gallery, link and comment boilerplate removed. Warpath, Deadzone, Firefight, Star Saga, Council of Seven, Containment Protocol and The Nameless are condensed rewrites of their Fandom pages.
- Fandom has no Veer-Myn page (404), so that article shows army data only. Epic Warpath and Firefight have no Fandom body text.
- The shell cannot reach fandom.com; pages were fetched with Firecrawl. To refresh an article, scrape the page, clean it the same way and replace its `text`.
- The old in-app wiki view (`__WIKI__` flag inside `app.html`) was removed.

### Folding, contents and references (v1.33)

- Article text: `## ` renders as h2 and `### ` as h3, the same levels as the data sections (Epic Warpath, Deadzone, Stats and carriers), so every top-level section is an h2.
- Larger article = at least 2 h2 sections (References not counted) and at least 3000 characters of rendered text (BIG_SECTIONS, BIG_CHARS). foldArticle wraps each h2 and everything up to the next h2 in `details.sec`, closed. The intro above the first h2 stays open. h3 subsections do not fold; they appear as lettered sub-items in the Contents box, which sits after the intro with Open all / Close all buttons. Contents links use data-sec (not hashes, since the hash is the page slug); openTo() opens the folded section before scrolling. Search hits and the print dialog open folded sections too. Nightstalkers (no headings in its text) and the Weapons index (one big section) stay unfolded.
- References: the page's `src` list becomes a numbered References list at the bottom (replaces the old Sources line). addRefs puts superscript [n] markers at the end of the last paragraph of the section each source fed: Firefight sourcebook / Firefight rules / Deadzone rulebook / Warpath sourcebook go to their "From the ..." section; Warpath sourcebook chapters also match a section with the chapter's name (Religion, Politics); "army data" sources go to the data sections; Warpath Universe Wiki lore goes to the intro and every other text section. Anything with no matching section is marked at the end of the intro, so pages built from several chapters with no sections (most encyclopedia pages) carry all their markers there: the wiki cannot say which paragraph came from which chapter. REF_NOTE gives a longer plain-text description for the generic sources.
- Source names never mention who edited a PDF (Ian, 12 Dec 2026): "(Ian's edited PDF)" was removed from the Warpath Firefight sourcebook entries.

### Article pictures (v1.34)

- src/wiki_images.py writes src/wiki_images.json ({slug: [[path, caption], ...]}); build.py injects it as WIMG. Rerun the script after adding pictures or pages. Only local files in images/units and images/ff are used (no store links).
- Faction pages: every local picture in that faction's dz_images.json and ff_images.json entries, Companion (ff) captions first. Blaine is left out of every faction except Mercs, which gets Blaine, Wrath and The Survivor.
- Other pages: a picture whose unit name or file name equals the page title, an alias or a listed unit (plurals ignored); if none, a picture whose name contains the title or alias as whole words (4+ letters). Game and Overview pages get none. Left out on purpose: Lancer (the Sphyr Lancer photo is not the vehicle) and the unconfirmed stage-2a.webp (Leapers uses the sourcebook Leapers picture).
- The first picture is the lead image, floated right on desktop and centred above the text at 820px and below. Pages with 2+ pictures also get a "Pictures" h2 gallery, which folds like other sections and gets no reference marker. Pictures are hidden when printing.
- v1.34: 82 pages have pictures (13 factions incl. Mercs, plus vehicles, species, people, organisations, weapons and one item). Most of the 562 pages (places, events, most people and organisations, technology) have no matching picture in the project.

### Web pictures (v1.35)

- 87 more pages got pictures from Mantic's own site (169 pages, 295 pictures in all). Files are in images/wiki/<slug>.webp (-2 for a second picture), listed in src/wiki_web_images.json as {slug: [[path, caption, original file name]]}. wiki_images.py appends them to pages (it fails if a slug or file is missing) and stores the source text "Mantic Games website (manticgames.com), picture <file>" as the third item.
- Finding: manticgames.com is WordPress; https://www.manticgames.com/wp-json/wp/v2/media?search=<name>&per_page=40 lists its media library by title. Searches ran on each page's title and aliases, then on short key words (e.g. "hlokk", "rai-mega"), and on "ewp" for the Epic Warpath renders. Picks were made by file title, then checked by eye on a contact sheet. The build network needed www.manticgames.com and manticgames.com allowed (Ian approved 12 Dec 2026).
- Processing: transparent pictures go on black; white studio backgrounds go through src/blackbg.py; both are trimmed with an 8 px black pad. Photos and art stay as they are. Longest side 640 px, WebP q84. Victor, Juggernaut and Hlokk renders keep their pale background (blackbg left marks on the faded emblem behind them).
- References: each picture's source joins the page's References list after the text sources, and its caption gets the matching [n] marker. Pictures with a source have alt text of the caption alone (no "miniature", since some are art or book covers). Print still hides every picture; the source lines stay in the printed reference list as text.
- Guessed or loose matches: Ajax Assault Weapons uses the Ajax Siege Strider photo; Nastanza Sniper Rifle uses the Nastanza model; Recoil Industries weapons uses an Enforcer with thermal rifle; Fission Beamers uses the Spectra with beamer; Polaris weapons uses the GCPS Strider with Polaris cannon; Heat hammers uses an Artificer; Iron Ancestor weapons uses two Iron Ancestor photos; Battle Mech uses the GCPS box and the Plague mech; Assassin uses the Epic Warpath "assassin drone"; Juggernaut uses the Epic Warpath "juggernought" render; Goblin Raptors uses the Epic Warpath Raptor; Gruntbots uses the Deadzone Goblin Gruntbot box; Crystallans, Ada-Lorana, Koris, Z'zor and Trontek use DreadBall team photos; Munchubentu Alpha Simians uses the Alpha Simian model; Forge Star uses Mantic art named "Forge Star"; NaviCorp uses the NaviCorp galactic map; event and place pages use the matching product cover or art (Containment Protocols, Nexus Psi, Operation Heracles, Battle at Nihil Rex, The Eiras Contract, Retake the Blackstar Station, McKinley Drive schematic). Game pages use rulebook or box art.
- Skipped as shaky: Warpath game page (only a thin banner), Gavriel Mandrake ("mandrake" art shows orcs), Exham IV (file shows the Piper), Perestia (a DreadBall pitch), Mutant Rat Fiends and Death Engines (the hits look like Kings of War Ratkin), Desolator (Rebs weapon photo, page is unclear), Isla McKinley ("Capture"), Solo, Ghost, Vanguard, Wight and Bronco (other games' models), Panther Punisher (looks the same as the APC), Matsudan line art.
- Not covered: most people, places, events, organisations and technology have no picture on Mantic's site. 2d4chan.org was also allowed but refused the connection; Fandom and other hosts stay blocked.

## Version stamp

- `src/version.json` holds the version number (`{"v": "1.1"}`); bump it with every update.
- build.py replaces `__VERSION__` in app.html with "v<number> · <build date and time in UTC>". It shows under the title in the header (brand, `.ver`) and at the top of the footer (`.ver-foot`). The header brand is rewritten on game switch, so the JS constant `APP_VERSION` carries the text.
- v1.1 (11 Dec 2026): first version stamp; Deadzone single-model pictures from Ian's zip (see src/design.md, Deadzone unit pictures).
- v1.2 (11 Dec 2026): Deadzone faction colors and Deadzone opens to the last list (see src/design.md, Deadzone faction colors and resume).
- v1.3 (11 Dec 2026): Deadzone list page uses the Epic Warpath panels, headings and tabs (Units, Add Units, Summary); no Back button on the list (see src/design.md, Deadzone list page layout).
- v1.4 (11 Dec 2026): Deadzone Add Units rows show picture, name, points and a + button like Epic Warpath, grouped by type, and open for loadouts and the full profile (see src/design.md, Deadzone Add Units cards).
- v1.5 (11 Dec 2026): Deadzone polish: Add Units and Summary tabs hidden until a list is open, picked loadout kept after adding, broken thumbnails show the empty box, printout drops blank keywords (see src/design.md, Deadzone list polish).
- v1.6 (11 Dec 2026): uploaded Deadzone unit pictures have black backgrounds instead of white; originals kept in images/units-original/ (see src/design.md, Deadzone black picture backgrounds).
- v1.7 (11 Dec 2026): Deadzone rules gain an "Optional Missions (classic)" chapter from Ian's older-edition rulebook pages (see src/design.md, Deadzone optional missions).
- v1.8 (11 Dec 2026): wiki search covers all article text, faction rules and unit names, with highlighted snippets (see Wiki).
- v1.9 (11 Dec 2026): faction lore from Ian's Deadzone rulebook pages added to the wiki (see Wiki).
- v1.10 (11 Dec 2026): wiki encyclopedia pages for vehicles, creatures and weapons, auto-links between articles, Epic Warpath unit tables on faction pages fixed (see Wiki).
- v1.11 (11 Dec 2026): wiki pages for 40 named people and 19 historical events, written from the existing lore text (see Wiki).
- v1.12 (11 Dec 2026): wiki pages for 38 places and 22 more species, finishing the encyclopedia (see Wiki).
- v1.14 (11 Dec 2026): Warpath sourcebook lore in the wiki (faction sections, three new lore pages, longer Mandrake Rebellion page), new short wiki credit line, dark wiki scrollbars (see Wiki).
- v1.15 (11 Dec 2026): 104 new wiki pages for people, places, species and events from the Warpath sourcebook, and sourcebook notes on 25 existing pages (see Wiki).
- v1.16 (11 Dec 2026): Warpath sourcebook vehicles, ships and weapons in the wiki, and all wiki sidebar groups fold and start closed (see Wiki).
- v1.17 (11 Dec 2026): 49 more history pages from the Warpath sourcebook, a Sources line on every wiki page, and Lore pages moved into the History group (see Wiki).
- v1.18 (11 Dec 2026): 154 more sourcebook pages, new Organisations and Technology and items groups (see Wiki).
- v1.19 (11 Dec 2026): Religion and Politics pages in a new Overviews group (see Wiki).
- v1.20 (11 Dec 2026): Miniatures and Books pages in Overviews, bullet lists in wiki text (see Wiki).
- v1.21 (12 Dec 2026): Firefight rules intro lore in the wiki, Firefight Missions rules, and the Firefight list builder (see src/design.md, Firefight).
- v1.22 (12 Dec 2026): Firefight Asterian units from Ian's saved Mantic Companion page, with model and weapon options; Firefight faction list matches the Companion (see src/design.md, Firefight units).
- v1.23 (12 Dec 2026): Firefight Enforcers, Forge Fathers and GCPS units (see src/design.md, Firefight units, more factions).
- v1.24 (12 Dec 2026): Firefight Marauders units.
- v1.25 (12 Dec 2026): Firefight Mazon Labs units.
- v1.26 (12 Dec 2026): Firefight Nameless units.
- v1.27 (12 Dec 2026): Firefight Nightstalkers units.
- v1.28 (12 Dec 2026): Firefight Plague units.
- v1.29 (12 Dec 2026): Firefight Veer-myn units.
- v1.30 (12 Dec 2026): Firefight sourcebook lore in the wiki (see src/design.md, Firefight sourcebook).
- v1.31 (12 Dec 2026): Firefight classic missions from the sourcebook in the rules reader.
- v1.32 (12 Dec 2026): Firefight unit pictures (src/ff_images.json, images/ff/).
- v1.33 (12 Dec 2026): wiki foldable sections, contents box and numbered references.
- v1.34 (12 Dec 2026): wiki article pictures from local unit photos.
- v1.35 (12 Dec 2026): wiki pictures from Mantic's website for 87 more pages, with picture sources in References (see Web pictures).
- v1.36 (12 Dec 2026): Armada game, rules reader and Map Pack; Pannithor wiki (see src/design.md, Armada).
- v1.37 (12 Dec 2026): Pannithor lore pages and pictures.
- v1.38 (13 Dec 2026): Armada fleet builder with Abyssal Dwarfs, Basileans, Dwarfs and Elves ships, ship pictures, and Pannithor ship pages (see src/design.md, Armada fleet builder).
- v1.39 (13 Dec 2026): Armada ship options fold (start closed), tappable upgrade/captain/magic/crew/special rule descriptions, ship cards in the builder and on Pannithor ship pages (see src/design.md, Armada ship cards and descriptions).
- v1.40 (13 Dec 2026): Armada crew level and spellcaster descriptions filled in from the Armada rules summary PDF (the only Armada rules PDF uploaded; it has no upgrade, captain or magic item texts).
- v1.41 (13 Dec 2026): wiki References link to cited articles, picture files and Mantic store pages for books (see Reference links).
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- v1.43 (13 Dec 2026): Pannithor lore from Armada rulebook photos (29 new pages, rulebook sections on 9 pages, Salamander emblem picture) and two Armada rules wording fixes. See src/design.md, Pannithor lore from Armada rulebook photos.
- v1.44 (13 Dec 2026): Halo: Flashpoint game in the selector and its 2024 rulebook in the Rules reader (10 chapters, 5 scenarios, 21 pictures from the PDF). See src/design.md, Halo: Flashpoint.
- v1.45 (13 Dec 2026): Halo: Flashpoint Fireteam builder (5 factions, 78 units, 87 model photos from Mantic's Halo Index page). See src/design.md, Halo: Flashpoint Fireteam builder.
- v1.46 (13 Dec 2026): Halo Wiki (halo.html), a third wiki just for Halo: Flashpoint (117 pages, 132 pictures). See src/design.md, Halo Wiki.

- Seas Aflame (v1.134): see src/design.md "Seas Aflame supplement".
- Kings of War: Historical (v1.135 on): see src/design.md "Kings of War: Historical".
- Kings of War: Champions (v1.164 on): see src/design.md "Kings of War: Champions".

### Reference links (v1.41)
- src/ref_links.json maps a References entry (the exact `src` string or picture source string) to a URL. wiki.tpl.html refItem() wraps the text in a link (new tab, rel=noopener, color var(--link)); unmapped entries stay plain text. build.py puts the whole map into both wikis as REF_LINK.
- src/ref_links.py builds it: Mantic website articles from the WordPress posts API (then pages, then a slug lookup), web store items from the product API, picture files from the media API (size suffix like -1024x768 dropped to find the original). Only exact title or filename matches are linked. Rerun it after adding pages or pictures; it keeps existing entries and only looks up new ones.
- Books link to the Mantic store page where the book is sold (Ian, 13 Dec 2026), set in FIXED by prefix: Warpath Sourcebook -> Warpath Universe Sourcebook Digital; Deadzone Rulebook and Deadzone data -> Deadzone Rulebook & Force Lists (2021) (current edition; the cited PDF may be older); Firefight Rules -> Firefight Command Protocols Rulebook & Force Lists (2023); Warpath Firefight sourcebook (older edition) -> Warpath Rulebook Collection Digital (includes the older Firefight book); Epic Warpath data -> Epic Warpath Rulebook Pack; Armada Map Pack -> Armada Map Pack. Mantic Companion -> companion.manticgames.com (not reachable from the build environment, so unchecked). Warpath Universe Wiki lore -> the Fandom wiki main page.
- No link: Epic Warpath and Deadzone army data (two books), Armada rules summary (fan summary, not a Mantic book), General knowledge, Mantic book pages via web search titles, two Mantic articles not found on the site ("Kings of War: Vanguard – Who are the Nightstalkers?", "New To Armada – Two Player Set – Learn The Lore"), picture seas-aflame.webp.
- Kings of War background book in the Pannithor wiki (v1.165 on): see src/design.md "Kings of War background book in the Pannithor wiki".
- Armada FAQ, tournament play, campaign rosters and Play AI update (v1.168): see src/design.md "Armada FAQ v1.1, tournament guide, campaign rosters".
- Armada Play AI, Seas Aflame phases (v1.172 on): fliers in src/armada_air.js, fortifications (v1.178) in src/armada_fort.js, scenarios (v1.179) in src/armada_seas.js; see src/design.md "Armada Play AI: Seas Aflame".
- The Walking Dead: All Out War (v1.186 on): see src/design.md "The Walking Dead: All Out War".
- Deadzone Play AI on second edition rules (v1.190 on): src/dz_play.js, src/dz_play.css, src/dz2_data.py; see src/design.md "Deadzone Play AI".
- Deadzone starter teams, Piper Rat Swarm and Ōsanshōuo spelling (v1.202): see src/design.md "Deadzone starter teams, Piper Rat Swarm, Ōsanshōuo".
