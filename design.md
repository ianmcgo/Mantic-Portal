# Epic Warpath Army Builder – Design Notes
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
A single-file web app (`index.html`) for building Epic Warpath armies. No server, no build step needed to run it — open the file or host it on GitHub Pages.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
## Data sources
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- **Unit profiles, points, keywords, weapons, special rules, army rules, Strategic Orders, Battlefield Stratagems and the keyword glossary** were extracted from the *Epic Warpath Rulebook (1st Edition, MGEWM101)* PDF.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- **FAQ & Errata v1.2 (July 2026)** is applied on top. Units changed by errata show an orange `ERRATA` badge and a note in their profile listing exactly what changed.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- **Unit pictures** are linked (not copied) from Mantic's web store product galleries and the Mantic Vault (STL store) product images, using only images whose product is marked Epic Warpath. Units sold only in Reinforcement boxes use the box photo, captioned "Reinforcements box photo". Three units with no photo anywhere use a stand-in, also captioned: Saturation and Shield Tunnellers use the regular Tunneller, and the Peacekeeper Captain uses the Peacekeepers squad. Captions come from `src/image_notes.json`. If an image fails to load it is simply hidden.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Checked against a Mantic Companion export of a Marauders list: all 21 units match on points, stats and weapons once errata v1.2 is applied.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
### Errata v1.2 changes applied
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Faction | Unit / rule | Change |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
|---|---|---|
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Asterians | Wraith | Noh Blasters renamed Light Plasma Cannon |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Enforcers | Lieutenant | Sustained Attack removed from Genling 45 Laser Rifles; 40 → 35 pts |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Enforcers | Shock-Resistant Armour (order) | Can't reduce below AP 0; doesn't affect non-AP attacks |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Forge Fathers | Brokkr | 235 → 185 pts |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Forge Fathers | Hammerfist Drop Troopers | + Anti-Grav |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Forge Fathers | Nidavellir Drop-Fortress | Quick-fix (All Types) |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| GCPS | Hold the Line! | Infantry only (Heavy Infantry excluded) |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| GCPS | Rangers | Laser Carbines 6" → 9"; 145 → 150 pts |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Marauders | Commando Heavies | Anti-Aircraft moved from HMGs to Missiles |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Nameless | Latropod | SV 7+; 385 → 350 pts |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Plague | Mule | + APC (already present in the parsed data) |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Veer-Myn | Safety in Numbers | "each other friendly Unit" |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Veer-Myn | Tangle | Tactician (Black, Orange) |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Veer-Myn | The Technonest | The Spawning rewritten |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| All | Keywords | Anti-Grav, Chained Barrage, Fly, Heavy Armour rewritten |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| All | Stratagems | Quick Thinking renamed The Upper Hand; Bombardment Fire reworded |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
## Company rules (validation)
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
Every Company is validated live. Slot counting:
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Slot | Rule |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
|---|---|
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| HQ | Exactly 1 per Company |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Troop | 2 to 4 |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Specialist | Up to 1 per Troop |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Support | Up to 1 per 2 Troops/Specialists (any mix) |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Super-heavy | Max 1 per Company; uses a Support slot |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Command (Super-heavy) | Uses the HQ slot **and** a Support slot |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Transport | Up to 1 per unit that is not a Walker, Vehicle, Super-heavy or Bike |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
| Unique `[U]` | Once per army |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
Command Transports are an option on the HQ unit itself (checkbox) and don't use a Transport slot. When ticked, the transport also appears as its own entry with a cost of "–" (its points are already in the HQ's cost): an indented ↳ line under the HQ in the army list (tap for the full profile), its own line in the printed roster, its own profile, its own unit card, and its own line in the text export. `ctUnit()` finds the matching Transport unit in the faction (e.g. Wraith, Panther APC, Slug → Slugs) and shows it as a single vehicle (1 base) under the option's name.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
The unit picker runs each unit through the same rules *before* you add it: units you can't take are greyed out with the exact reason ("Needs 1 more Troop/Specialist (1 Support per 2)"), so you never build an illegal list by accident.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
## Code layout (all inside `index.html`)
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- `DATA` – the faction/unit/glossary JSON, injected at build time.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- **State**: `lists` (all saved lists) and `cur` (the open list). Lists are stored in `localStorage` under `ewp_builder_lists_v1`; there's no account and no limit on the number of lists.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- `roles(u)` maps a unit to the slots it consumes; `counts()`/`caps()` compute usage and unlocked limits; `whyNot(u, company)` returns the blocking reason or `""`.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- `issues()` produces the plain-English validation list shown at the top of the army.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Rendering is plain template strings (`renderBar`, `renderList`, `renderPicker`, `renderInfo`) re-run on every change; clicks are handled by one delegated listener keyed on `data-act`.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- `glossFor(keyword)` maps a keyword (including variants like `AP2`, `Blast (3)`, `Indirect (only)`) to its glossary entry for the tap-to-read popovers and the "Keywords in this list" section.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
## Rules links
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
The Summary panel's **Rules** section, the footer and the printout link to:
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- **Rulebook PDF**: the rulebook PDF hosted on Mantic's own site (`manticgames.com/wp-content/uploads/2025/07/MGEWM101-Epic-Warpath-Rulebook-EN.pdf`), opened directly.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- **FAQ & Errata PDF**: free from Mantic's store.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- **Free online rules**: the Mantic Companion rules (free account required).
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
The rulebook itself isn't copied into this repo; the link points at Mantic's copy.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
## Rules reference
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
Item **18 Rules Reference** shows the one-page quick reference as a white sheet inside the reader (1 column on phones, 2 on tablets, 3 on desktop), with a "Print this sheet" button underneath.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
**📖 Rules** (header button, or the Rules tab on phones) opens a full-screen reader with all 15 chapters of the Epic Warpath Rules (version 1.1) from the Mantic Companion online rules:
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Chapter list on the left (on phones, an in-app dropdown menu – not the browser's native picker – that opens under the chapter button, scrolls, highlights the current chapter and closes on selection or a tap outside), a Contents page, items **16 Rulebook PDF** (opens Mantic's PDF directly) and **17 FAQ & Errata PDF** (opens Mantic's free download page; there's no public direct PDF link) in both the list and the Contents grid, section jump buttons at the top of each chapter, and previous/next chapter buttons.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- **Search** across every section; results show the chapter, page and a highlighted snippet, and tapping one jumps to that section.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- The Keywords chapter is filled from the keyword glossary with FAQ & Errata v1.2 changes marked (the saved Companion page only had the heading).
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Diagrams are linked from the Companion site (`companion.manticgames.com/uploads/ewp/rules/…`), which serves them publicly. The saved pages' copies of the images were damaged by line-ending conversion when the pages were saved, so they aren't used.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
The text was extracted from the saved Companion pages into `src/rules.json` (chapters → sections with marker, title, page and cleaned HTML) and injected at build time.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
## Scenario generator
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
The fourth dice menu button, **Scenario**, follows the Battle Scenario steps in the rules:
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- **Roll Scenario** rolls a D8 on each Scenario Parameter chart in order (Deployment Zones, Objectives, Scoring, Reserves Ratio) with a 3D throw of four D8s, then shows a card with each roll, its chart band and the full result text.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- The extra random rolls the charts call for are made automatically: which opposite corners deploy (Deployment 5–6) and which table edge the Static Objective line runs from (Objectives 7–8).
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- **Game Length**: a "Roll for Round 6" button (D8, 5+ plays Round 6).
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- **Recon Roll**: rolls 3 Black plus your list's Tactician dice and shows your total to compare with your opponent's.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- The current scenario is saved in the browser (`ewp_scenario_v1`), every roll goes into the Roll Log (tap a scenario log entry to reopen it), and there's a link to the full Scenarios chapter.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
## Sharing, export, print
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- **Share** encodes the list as base64url JSON in the URL hash (`#l=…`). Opening the link imports a copy. Links only work for other people when the page is hosted (e.g. GitHub Pages), not from a local file.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- **Export** gives a plain-text list (for forums/Discord) and a `.json` download that can be re-imported from *My Lists*.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- **Print** opens a dialog (choices are remembered) with four sections, each starting on a new page:
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
  1. **Army roster & summary**: centered header and stat strip, a compact roster table per Company, two-column unit profiles (identical units printed once with ×N), army rules, Strategic Orders and only the keywords your list uses. Long rules text stays left-aligned; headings, stats and tables are centered.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
     **Battlefield Stratagems & Advanced Recon** is its own top-level checkbox (on by default): a table with each stratagem bought, its rules text (what it does), Covert Intel tier and Advanced Recon Command Dice, with points and a total. It prints even when the roster is off, sits on the roster page when both are on, and says so if nothing is bought. Each roster part has its own checkbox under "Army summary": **Top summary** (name, faction, stat strip, validity), **Roster & points lists**, **Unit profiles**, **Army rules**, **Strategic Orders**, **Universal Tactical Orders** (Keep Going!, Fight On!, Courage! – also adds them to the command cards) and **Keywords**. If Army rules is off, the orders get their own section heading. `rosterHtml` tags each part with a marker and drops the unchecked ones.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
  2. **Unit reference cards**: trading-card style at exactly 2.5 × 3.5 in, nine per page in a 3 × 3 grid. Each card has the name banner, a points badge in the faction colour, type/bases/slot line, the unit photo, a stat bar (SP SH AS AR SV HT US), keywords, a weapons table, Command Transport and special rules, and a footer with faction and Army Nerve. One card per unit type by default (×N shown), or one per unit taken.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
  3. **Command cards**: the same card frame for your faction's Strategic Orders (CP badge, When box, effect), your Battlefield Stratagems (points badge, gold frame) and, if chosen, the Tactical Orders (grey frame).
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
  4. **One-page rules reference**: a three-column Letter/A4 sheet based on the rulebook's Quick Reference Sheets: round sequence, Command Phase, Action Tokens, Tactical Orders, Movement, Shooting with modifiers, Blast weapons, Assault with modifiers, Pinning, End Phase, key keywords, objectives and game end. Also viewable in the rules reader as item **18 Rules Reference** (with a Print button under the sheet). Before printing, the sheet is measured at its 7.9 in print width in your browser's actual fonts and its text is scaled down (from 8.4 pt) until it fits one page, so different fonts can't push a line onto a second page. Print mode also strips the app's screen layout (full-height container, mobile tab-bar padding, overlays) so nothing adds a trailing blank page.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
  **Card style** (applies to unit and command cards): **Full colour** is the trading-card look with a dark frame and banners; **Printer friendly** is a white card with a soft grey outline, thin faction-colour accents and light rule lines, which uses far less ink; **Black & white** (works with either style) turns the faction colours grey and the photos greyscale. Unit photos sit on a white background and are shown whole (not cropped).
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
  **Cutting**: there are no cut lines. Cards sit edge to edge inside a full-bleed dark frame, so two straight cuts each way separate a sheet and every card keeps an even dark border even if a cut is slightly off. Print at 100% / Actual size with headers and footers off (page margin is 0.2 in).
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
  **Fitting**: each card's body text starts large (11 pt) and steps down only until it fits, so short entries print big. The name, points badge, stat bar and footer are fixed large sizes. With the full photo, text won't go below 7 pt; next the photo is shortened (text 9 down to 6 pt), then dropped (down to 5.5 pt). If a card still doesn't fit, its special rules continue on a second card marked 1/2 and 2/2. Command cards have no photo and shrink from 11 pt as needed. Photos fill the picture box (scaled to cover, centred). In black & white or printer-friendly style the points badge is white with black text for contrast. Printing waits up to 4 s for unit photos to load.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
## Dice roller
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
The dice panel opens on a menu of four big buttons (two by two on narrower screens):
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- **D8** opens its options: number of dice, the target number, and Exploding 8s, then Roll. Exploding 8s starts unchecked every time the D8 screen opens, since few weapons have Sustained Attack or Vicious. If the last roll had misses, there's also "Re-roll misses from last roll".
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- **Command** opens its options: Black/Orange/Green counts, "Use my army" (3 Black plus one die per Tactician colour in the list), the face settings, then Roll.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- **Target** rolls the Targeting Die straight away (3 On Target faces; scatter 3, 3, 4, 5, 6 with a random direction).
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
Results aren't shown on the option screens. They appear in the 3D roll and in the **Roll Log**, which sits at the bottom of every dice screen. The log keeps the last 60 rolls in the browser (`ewp_dice_log_v1`), each with its time, the dice (hits green, exploding 8s outlined, bonus dice dashed) and the total. It can be cleared.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
**Command Die re-rolls**: after a Command roll you get one re-roll per Command Unit in your list. Tap a die in the 3D lineup and it hops and lands on a new face; with 3D off, tap the die in the latest log entry instead. Re-rolled dice are outlined in the log, and the entry's CP total updates.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
**Command Dice faces**:
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
  | Colour | Blank | 1 sword | 2 swords | 3 swords | Average CP |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
  |---|---|---|---|---|---|
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
  | Black | 2 | 3 | 1 | – | 0.83 |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
  | Orange | 1 | 3 | 2 | – | 1.17 |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
  | Green | – | 2 | 3 | 1 | 1.83 |
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
These can be edited under "Command dice faces"; the setting is saved in the browser (`ewp_dice_v2`).
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
### 3D roll animation
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
After a roll, the result bar has **Roll Again** (or press R), which repeats the same kind of roll in place: a new D8 pool with the current settings, a new Command Dice roll, or a new Targeting Die. After tapping a Command Die to re-roll it, the button re-rolls that die again while re-rolls remain, then switches to rolling the whole pool.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
Every roll (D8 attacks, re-roll misses, Command Dice, a single Command Die re-roll, the Targeting Die) opens a full-screen 3D view:
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
1. **Throw** – dice are thrown up the mat from the bottom of the screen and bounce around inside the visible area: they hit the screen edges like walls, bump into each other, and roll to a stop on a grassland battle mat. A clack plays on each impact. When they stop, each die tips onto its rolled face.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
2. **Line up** – the dice hop into neat rows facing the camera (a rising tick per die), sorted high to low. Hits get a halo ring centred on the die (placed just behind it on the camera's line of sight and turned to face the camera) that slowly pulses in size and cycles through colours, each die a little out of step; misses shrink slightly. Dice low in the lineup are lifted so their ring never dips into the mat. The camera pulls back to fit large pools.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
3. **Exploding 8s** – bonus dice are thrown as a second wave with an "Exploding 8s!" banner, then join the lineup on the next row.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
4. **Result** – a chime plays and a result bar shows the total; **Confirm** (or Enter/Esc) returns to the dice options.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
Tap the screen or press Space during a throw to skip to the lineup.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
How it works:
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- **three.js r128** is loaded from cdnjs only the first time you roll, so the builder stays light. If it can't load (offline), you get a toast and the flat results as before. Turning off "3D dice", or having *reduce motion* set in your OS, also uses the flat results.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Results are always decided first with `crypto.getRandomValues`; the animation just shows them. Each die's final rotation is computed so the rolled face points up (or at the camera in the lineup) with its text upright (`restQuat` builds the rotation from each face's normal and "up" direction, which `faceFrames` reads from the geometry's UVs).
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- **Physics** (`stepSim`, fixed 1/120 s steps): each die is a sphere collider with gravity, floor bounce and friction, rolling spin, and a ceiling so it never leaves the top of the view. The walls are the edges of the visible mat (`floorBox` raycasts the screen corners onto the floor, leaving room for the banner and result bar), so on a narrow phone screen dice ricochet off the sides instead of flying off. Dice-to-dice contacts are resolved with impulses and position correction (3 passes per step), and dice already lined up from an earlier wave act as fixed obstacles. The camera pulls back before a throw if the pool needs more floor space. When everything stops (or after 3.6 s), each die makes a short final tip onto its rolled face. Skipping runs the simulation instantly.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Dice faces are drawn on canvases: D8s 1–8 with opposite faces summing to 9; the Targeting Die has 3 starbursts and 3, 3, 4, 5, 6 with a direction chevron (it settles at the same angle shown in the text); Command Dice use the face settings and are re-drawn if you edit them.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- The grass mat is generated on a canvas (mottled greens, dirt patches, grass strokes, tufts and pebbles), tiled under a vignette and fog.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- All sounds are synthesised with the Web Audio API (no audio files). There's a **Sound** toggle next to the 3D toggle; both are remembered.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
Randomness uses `crypto.getRandomValues`.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
## Rebuilding
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
The source lives in `src/`:
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- `src/parse.py` – extracts everything from the rulebook PDF into `data.json` (needs `pdfplumber`). It uses font and position information rather than plain text, because the army list pages are two-column stat cards.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- `src/build_data.py` – compacts the data and applies the errata.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- `src/build.py` – injects the data and the unit image URLs (`src/images.json`) into `src/app.html`, writing `index.html`.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
```
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
cd src
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
python3 parse.py path/to/Epic-Warpath-Rulebook.pdf
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
python3 build_data.py
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
python3 build.py ../index.html
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
```
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
When new errata comes out, add the changes to `build_data.py` and rebuild.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
## Data corrections
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
A few Strategic Orders tables (Forge Fathers' Born of Fire, Marauders' Hunker Down and One Step Ahead, all of Plague and Veer-Myn) didn't extract cleanly from the PDF, so `build_data.py` overrides them with text transcribed from the page images (`ORDER_FIX`). Stray page numbers are also stripped from glossary text.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
## Command Protocols release (Reserves wave)
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- 28 new units from the Companion exports (including Raider Command Vehicle, filed as Reserves), with stats, points, keywords and weapons. Names follow the export, not the store. Nameless names use straight quotes for the subtitles (e.g. Toxotidae 'Gunfish').
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Existing-unit changes from the exports: Enforcer Strider save 7+; Rangers' Laser Carbines renamed Chain Laser Carbines; Lancer APC's ER Laser Carbine renamed Laser Carbine; Nidavellir Drop-Fortress Dragonbreath Flamers 4 to 3; The Great Underminer Lightning Projector 4 to 3; Maven IV Command Tank Twin Laser-blasters rebuilt from the export.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Every unit has a `sold` field with the box it is sold in: Core Army, Reinforcements, Reserves, Armoured Company, or Single model box. The text shows on screen cards, print cards and the print roster. Units with no confirmed box have an empty `sold` and show no line.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Units added so far have no special rules text (`r`), since the export doesn't carry it. Add it from the rulebook when available.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- `src/data.json` isn't in the repo, so `build_data.py` can't regenerate these changes. `data.min.json` is the source for them now.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
## Legal
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
Unofficial fan tool. Epic Warpath, its rules text and its product images are © Mantic Games. The rulebook isn't included in this repo.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
## Game switcher
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
The header has a game selector (Epic Warpath, Firefight, Deadzone). The choice is kept in localStorage under `ewp.game`. Only Epic Warpath has unit data, so `GAMES` in `src/app.html` marks it `ready: true`. For Firefight and Deadzone (`ready: false`), the app hides the list-building controls and shows a placeholder. The faction picker is also skipped while a game is not ready. Adding a game means adding its data and rules, then setting its `ready` flag to true. Deadzone (`teams: true`) and Firefight (`ff: true`) have their own list builders instead (see src/design.md).
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
## Rules per game
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
Each game with a rulebook has an entry in `RULESETS` in `src/app.html`. The entry holds the rules data (`__RULES__` for Epic Warpath from `src/rules.json`, `__DZRULES__` for Deadzone from `src/deadzone_rules.json`, `__FFRULES__` for Firefight from `src/firefight_rules.json`, all injected by `src/build.py`; `embed_maps()` turns any section `img` into an inline map from `src/maps/`), the intro line shown under the title, whether the Epic Warpath PDF and FAQ links appear (`ext`), and whether the Rules Reference sheet appears (`ref`). `loadRules()` rebuilds the reader's chapter list when the game changes. The Rules button is hidden for games with `rules: false` in `GAMES`. Deadzone's Rules button works before its army data exists, so the Deadzone reader is usable while the list builder is still a placeholder.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
## Wiki
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- `wiki.html` is one combined wiki for the Warpath universe, linked from the 📚 Wiki button next to the game selector. It does not link to outside sites.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- `src/build.py` builds it from `src/wiki.tpl.html`, injecting `__DATA__` (Epic Warpath data with images), `__DZTEAMS__` (Deadzone factions and catalogue only), `__DZGLOSS__` (the `g` list from `src/deadzone_rules.json`) and `__WIKI_ARTICLES__` (`src/wiki_articles.json`).
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Each article in `src/wiki_articles.json` has `title`, `slug`, `kind` (game, faction or lore), `ew` (Epic Warpath faction id or null), `dz` (Deadzone faction id or null) and `text`. Text is paragraphs split by blank lines; `## ` and `### ` start headings, `**x**` is bold and `_x_` is italic.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Routing is the URL hash: `wiki.html#asterians`. An empty hash shows the home page.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Deadzone rulebook lore (Ian's upload, pages 5 and 48-90): summarised in new words, never copied. Each of the Plague, Enforcers, Forge Fathers, Asterians, Marauders, Rebs and Containment Protocol gets a closing `## From the Deadzone rulebook` section. Veer-Myn had no Fandom lore, so its whole text is the rulebook summary. Mercs is a new lore-only faction article (ew and dz null). CREDIT names the rulebook as the source for those sections next to the CC BY-SA line.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Encyclopedia pages live in `src/wiki_entities.json`; build.py appends them to the articles. Extra fields: `kind` (person, place, species, event, vehicle, weapon), `aliases` (names that auto-link to the page; empty for ambiguous names like Assassin or Wraith), `units` (Epic Warpath unit names shown in a stats table), `weapons` (weapon names in a named family), `index` (the Weapons index page lists every weapon not owned by a family). Pages with no `text` get an automatic one-line intro.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- KINDS in wiki.tpl.html sets the order and labels. The left index shows each kind as a folded group (open when the current page is that kind or while searching). `#list-<kind>` shows a card list; the home page links to them under Encyclopedia.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Auto-linking: linkify() links the first mention of every article title (factions and lore) and every alias, longest name first, skipping headings and the page itself. Faction and lore titles starting with "The " also link without it. "Mentioned in" on encyclopedia pages lists articles whose text contains the title or an alias.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Judgement calls (Ian asked Claude to decide, 11 Dec 2026): names that sound like the same thing are one page with aliases (vehicle variants such as Panther, Victor, Wolverine, Lancer, Hornet, Strider, Ajax Strider, Tunneller share a page; Plague and Marauder versions share the GCPS page). Nameless and Plague units that are living creatures (Gorgons, Latropod, Aberration, Mutant Rat Fiends and others) are filed as species. Organisations and technology are not given pages because Ian did not ask for them. Weapons: one page per named family (Hailstorm, Genling, Noh, H.E.W. and so on) plus one Weapons index.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- People and events (v1.11) are short summaries written from the wiki lore text, never copied. Every named person gets a page, including minor short-story characters, because Ian asked for one per named person. The lore shows Marshal Tung (real name Mahu'Oran) is the grandson of Chief Mahúar, so they are two pages; Mahúar and Mauhúar are one spelling variant. "Gavriel Mandrak e" in the Fandom text is treated as Gavriel Mandrake. First contact on Gora and First contact with the Forge Fathers are added as events.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Places and species (v1.12): one page per named world, system, sector or nebula. Places known only for one battle (Nihil Rex, Deneb, Aizu, Lagann, Nexus Psi, Matsudo, Spitzenner, Ewan-Io) are aliases on the event page instead. Gorans are an alias of Orcs, and the Scourge stays part of The Plague. Sheba is left out because it only appears in a figure of speech. Organisations (corporations, houses, clades, clans) and technology still have no pages.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Warpath sourcebook (Ian's upload 02_warpath_sourcebook.pdf, 194 pages, v1.14 onward): summarised in new words. Faction pages for the GCPS, Enforcers, Asterians, Forge Fathers, Marauders, The Plague and Veer-myn get a "## From the Warpath sourcebook" section with only what the wiki did not already say (text already on the page, about 70% of the Marauder chapter, was skipped). New lore pages: The GCPS Today, History of the GCPS (with the printed timeline), The McKinley Drive. The Mandrake Rebellion chapter extends the Mandrake Rebellion event page. Map and timeline graphics are images and were not read. The book disagrees with itself on Bovan's population (10 million in the Mandrake chapter, 500 million in the Marauder chapter); the wiki uses 500 million on the Marauders page. "Jindal Majula" in the timeline is written as Jindal Manjula, the spelling used in the Veer-myn chapter.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Sourcebook entities (v1.15): 104 new pages (46 people, 37 places, 9 species, 12 events) and a "Warpath sourcebook:" paragraph added to 25 existing pages. Same rules as before: every named person (story characters too), places with at least one fact, Hulks and Auxiliaries are Orc aliases, Crystallis is an alias of Crystallans, Sol an alias of Old Earth, Pollux an alias of the Pollux Betrayal, Nihil Prime of the Battle for Nihil Rex, Phineas of the War of the Short Front. Karma and The Rock have no auto-link alias because the words are common. Names only listed in the timeline get short pages that say only what the timeline says.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Sourcebook vehicles and weapons (v1.16): 22 new pages (Stallion, Wyvern, Horizon, Ward ships, Narsa drone, D.O.G. drone, black hulks, named ships, Recoil Industries weapons, wristblades, Pysani and Busuri, spray guns, heat hammers, Dragon's Breath, mantlebuster missiles) and sourcebook text on 15 existing vehicle and weapon pages. Horntail is an alias of Hornet; the Enforcer Genling model numbers are aliases of Genling weapons. MCN Warden and Pioneer have no auto-link alias because the words are common.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Sidebar (Ian, 11 Dec 2026): every group, including Games, Factions and Lore, is a folded <details> that starts closed. A group opens by itself when the current page is in it (or is its list page). Groups the reader opens or closes by clicking stay that way while they browse (NAV_OPEN, kept in memory only). While typing in search, groups with a matching link open and the others close.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Sources (Ian, 11 Dec 2026): every article and entity carries `src`, a list of plain-text source names (Warpath Universe Wiki lore; Deadzone Rulebook; "Warpath Sourcebook, <chapter> chapter (pp. a–b)"; Epic Warpath army data; Deadzone army data and rules). It shows as a "Sources:" line above the footer credit. build.py stops with an error if any page has no `src`, so new pages must add one. The first fill was automatic: a page gets a source when its title or an alias appears in that source's text (Fandom text in the articles, the Deadzone rulebook PDF text, each sourcebook chapter), plus army data when it has units or weapon lists; a few were fixed by hand.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- History group (Ian, 11 Dec 2026): the old Lore pages (Containment Protocol, Council of Seven, The GCPS Today, History of the GCPS, The McKinley Drive) are now kind "event", shown in the History group with the label "History", and have their titles as aliases so they still auto-link. The Lore group and the Lore cards on the home page only appear if a lore page exists again. Slugs did not change; #list-lore redirects to #list-event.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Event audit (v1.17): the sourcebook timeline lists 44 dated events; 24 already had pages, and 20 were added. Another 29 events named in the sourcebook chapters were added. Total event pages: 80, plus the 5 moved history pages. Sphere expansions gained the four licensing dates. The Spitzenner alias moved from First contact with the Forge Fathers to Battle of Spitzenner.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Name sweep (v1.18): two new kinds, group (Organisations: corporations, GCPS bodies, corps, Enforcer battalions, Asterian Clades and castes, Forge Father clans and ranks, Marauder gangs, Veer-myn castes) and item (Technology and items). 154 pages added, mostly groups, plus Plague stages as species, Cyphers/Marionettes/Enigmas as vehicles, small weapons and places. Chapter sources are found automatically by searching each chapter text. Digby (person) became DreadBall Governing Body (slug digby kept); the DGB is nicknamed Digby. Aliases Romasko Holdings, House Grace, Selmer & Frin and Kret moved from their events to the new group pages. Orion Spur is an alias of Orion Arm. Generic group titles (Counsels, Overseers, Watchers' title, Solo, Ghost, Io, Midnight) have no auto-link aliases.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- cfg.also (v1.40): {kind: [titles]} adds pages of another kind to that kind's nav group, list page and home count (Pannithor lists race factions under Species). Article field srcsec {source: [headings]} pins a source's reference marker to named sections.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Overviews (v1.19): new kind topic (group Overviews) for long cross-faction pages written in wiki_articles.json with ## sections. Religion and Politics pages summarise sourcebook and Fandom lore per race. Kalimarin Ancients is a Nameless team (the chant mentions their Federation).
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Miniatures and Books (v1.20): the Miniatures page text is fixed; its lists are built live by miniList() in wiki.tpl.html from Epic Warpath and Deadzone army data, so it stays current. Books is hand-written, Warpath-universe games only, items marked (unchecked) where not confirmed. manticgames.com is blocked here and Firecrawl scraping was refused, so no store catalogue was used. prose() now renders lines starting with '- ' as a bullet list.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Credit line (Ian, 11 Dec 2026): the wiki footer only says "These games and factions belong to Mantic Games. This is an unofficial fan reference and not an official Mantic publication." He asked for the Fandom CC BY-SA and rulebook credits to be removed.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Scrollbars: always dark (#353e4a thumb on #0f1216) to match the army builder, in every wiki theme, set with scrollbar-color and ::-webkit-scrollbar. color-scheme follows the wiki theme.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Fixed in v1.10: the Epic Warpath units table on faction pages read the wrong field names and showed blank rows; it now shows name, type, points and unit size.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Search: the header box searches the whole wiki, not just titles. buildIndex() splits every article into sections at `## `/`### ` headings (markdown stripped) and adds faction sections for Epic Warpath faction rules, Epic Warpath unit names and Deadzone unit names. All typed words must appear in a section. Ranking: title match +50, heading match +20, plus up to 10 for hit count. Up to 100 results show the section heading, article title and a 180 character snippet with <mark> highlights. Typing also still filters the left index by title. Two or more characters start a search; clearing the box re-renders the current article.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Tapping a result opens the article, wraps every match in <mark> (markTerms walks text nodes), scrolls the first match after that section's heading to the centre and flashes its paragraph. Unit and rules sections have no matching heading in the page, so they fall back to the first match.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Faction articles show the lore, then the Epic Warpath nerve, faction rules and unit table (from `ew`), then the Deadzone unit table (from `dz`, one row per base unit with its loadout count).
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- The Epic Warpath article adds faction cards, the glossary and stratagems. The Deadzone article adds faction cards and the Deadzone glossary.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Lore comes from the Warpath Universe Wiki on Fandom (CC BY-SA), credited in plain text at the foot of each page. Faction pages are the scraped text with gallery, link and comment boilerplate removed. Warpath, Deadzone, Firefight, Star Saga, Council of Seven, Containment Protocol and The Nameless are condensed rewrites of their Fandom pages.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Fandom has no Veer-Myn page (404), so that article shows army data only. Epic Warpath and Firefight have no Fandom body text.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- The shell cannot reach fandom.com; pages were fetched with Firecrawl. To refresh an article, scrape the page, clean it the same way and replace its `text`.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- The old in-app wiki view (`__WIKI__` flag inside `app.html`) was removed.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
### Folding, contents and references (v1.33)
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Article text: `## ` renders as h2 and `### ` as h3, the same levels as the data sections (Epic Warpath, Deadzone, Stats and carriers), so every top-level section is an h2.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Larger article = at least 2 h2 sections (References not counted) and at least 3000 characters of rendered text (BIG_SECTIONS, BIG_CHARS). foldArticle wraps each h2 and everything up to the next h2 in `details.sec`, closed. The intro above the first h2 stays open. h3 subsections do not fold; they appear as lettered sub-items in the Contents box, which sits after the intro with Open all / Close all buttons. Contents links use data-sec (not hashes, since the hash is the page slug); openTo() opens the folded section before scrolling. Search hits and the print dialog open folded sections too. Nightstalkers (no headings in its text) and the Weapons index (one big section) stay unfolded.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- References: the page's `src` list becomes a numbered References list at the bottom (replaces the old Sources line). addRefs puts superscript [n] markers at the end of the last paragraph of the section each source fed: Firefight sourcebook / Firefight rules / Deadzone rulebook / Warpath sourcebook go to their "From the ..." section; Warpath sourcebook chapters also match a section with the chapter's name (Religion, Politics); "army data" sources go to the data sections; Warpath Universe Wiki lore goes to the intro and every other text section. Anything with no matching section is marked at the end of the intro, so pages built from several chapters with no sections (most encyclopedia pages) carry all their markers there: the wiki cannot say which paragraph came from which chapter. REF_NOTE gives a longer plain-text description for the generic sources.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Source names never mention who edited a PDF (Ian, 12 Dec 2026): "(Ian's edited PDF)" was removed from the Warpath Firefight sourcebook entries.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
### Article pictures (v1.34)
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- src/wiki_images.py writes src/wiki_images.json ({slug: [[path, caption], ...]}); build.py injects it as WIMG. Rerun the script after adding pictures or pages. Only local files in images/units and images/ff are used (no store links).
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Faction pages: every local picture in that faction's dz_images.json and ff_images.json entries, Companion (ff) captions first. Blaine is left out of every faction except Mercs, which gets Blaine, Wrath and The Survivor.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Other pages: a picture whose unit name or file name equals the page title, an alias or a listed unit (plurals ignored); if none, a picture whose name contains the title or alias as whole words (4+ letters). Game and Overview pages get none. Left out on purpose: Lancer (the Sphyr Lancer photo is not the vehicle) and the unconfirmed stage-2a.webp (Leapers uses the sourcebook Leapers picture).
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- The first picture is the lead image, floated right on desktop and centred above the text at 820px and below. Pages with 2+ pictures also get a "Pictures" h2 gallery, which folds like other sections and gets no reference marker. Pictures are hidden when printing.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- v1.34: 82 pages have pictures (13 factions incl. Mercs, plus vehicles, species, people, organisations, weapons and one item). Most of the 562 pages (places, events, most people and organisations, technology) have no matching picture in the project.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
### Web pictures (v1.35)
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- 87 more pages got pictures from Mantic's own site (169 pages, 295 pictures in all). Files are in images/wiki/<slug>.webp (-2 for a second picture), listed in src/wiki_web_images.json as {slug: [[path, caption, original file name]]}. wiki_images.py appends them to pages (it fails if a slug or file is missing) and stores the source text "Mantic Games website (manticgames.com), picture <file>" as the third item.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Finding: manticgames.com is WordPress; https://www.manticgames.com/wp-json/wp/v2/media?search=<name>&per_page=40 lists its media library by title. Searches ran on each page's title and aliases, then on short key words (e.g. "hlokk", "rai-mega"), and on "ewp" for the Epic Warpath renders. Picks were made by file title, then checked by eye on a contact sheet. The build network needed www.manticgames.com and manticgames.com allowed (Ian approved 12 Dec 2026).
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Processing: transparent pictures go on black; white studio backgrounds go through src/blackbg.py; both are trimmed with an 8 px black pad. Photos and art stay as they are. Longest side 640 px, WebP q84. Victor, Juggernaut and Hlokk renders keep their pale background (blackbg left marks on the faded emblem behind them).
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- References: each picture's source joins the page's References list after the text sources, and its caption gets the matching [n] marker. Pictures with a source have alt text of the caption alone (no "miniature", since some are art or book covers). Print still hides every picture; the source lines stay in the printed reference list as text.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.

- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
### Reference links (v1.41)
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- src/ref_links.json maps a References entry (the exact `src` string or picture source string) to a URL. wiki.tpl.html refItem() wraps the text in a link (new tab, rel=noopener, color var(--link)); unmapped entries stay plain text. build.py puts the whole map into both wikis as REF_LINK.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- src/ref_links.py builds it: Mantic website articles from the WordPress posts API (then pages, then a slug lookup), web store items from the product API, picture files from the media API (size suffix like -1024x768 dropped to find the original). Only exact title or filename matches are linked. Rerun it after adding pages or pictures; it keeps existing entries and only looks up new ones.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- Books link to the Mantic store page where the book is sold (Ian, 13 Dec 2026), set in FIXED by prefix: Warpath Sourcebook -> Warpath Universe Sourcebook Digital; Deadzone Rulebook and Deadzone data -> Deadzone Rulebook & Force Lists (2021) (current edition; the cited PDF may be older); Firefight Rules -> Firefight Command Protocols Rulebook & Force Lists (2023); Warpath Firefight sourcebook (older edition) -> Warpath Rulebook Collection Digital (includes the older Firefight book); Epic Warpath data -> Epic Warpath Rulebook Pack; Armada Map Pack -> Armada Map Pack. Mantic Companion -> companion.manticgames.com (not reachable from the build environment, so unchecked). Warpath Universe Wiki lore -> the Fandom wiki main page.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
- No link: Epic Warpath and Deadzone army data (two books), Armada rules summary (fan summary, not a Mantic book), General knowledge, Mantic book pages via web search titles, two Mantic articles not found on the site ("Kings of War: Vanguard – Who are the Nightstalkers?", "New To Armada – Two Player Set – Learn The Lore"), picture seas-aflame.webp.
- v1.42 (13 Dec 2026): Armada Solo Play rules chapter (2 solo scenarios, enemy-ship rules for kill games, 2 kill scenarios, 3 enemy fleets, 4 redrawn set-up maps). See src/design.md, Armada solo play.
