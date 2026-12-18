# Armada Play AI: plan (18 Dec 2026)

Goal: play a saved Armada fleet against an AI fleet, using the Epic Warpath Play AI engine (src/skirmish.js, v1.47 to v1.99). Plan only, nothing built yet. Rules come from the app's Armada rules reader (src/armada_rules.json, rulebook pages).

## Short answer

About half of the Warpath engine is reusable: the screen, map handling, dice, saving, menus, AI difficulty and the simulator. The rules half is not, because Armada plays very differently (one ship at a time in wind order, D10s, move steps with a turning template, fire arcs, boarding). So the plan is a new rules module that sits on a shared shell pulled out of skirmish.js. Nine phases, smallest first. You get a playable game (move, shoot, damage, one scenario, basic AI) at the end of phase 4.

## Reused from the Warpath Play AI

| Part | How it is reused |
|---|---|
| Screen layout | Full-width map, top bar (turn, phase, whose ship), bottom bar, left column (selected ship card, still to act, log), slide-over drawer, landscape on phones |
| Settings menu | Full screen, save/load match (.json), refresh keeps the match, Surrender, Map Legend, Updates panel |
| Map handling | Pinch/wheel zoom, pan, drag to move with live distance, buttons on the map next to the ship (skFloat) |
| 3D dice | Roll queue, captions (ship, weapon, target, number needed), blue for you / red for AI, skip options |
| Log and saving | Match log, localStorage resume, version notice |
| AI difficulty | Easy / Normal / Hard with hash-based mistakes (skErrH), so replays stay the same; never perfect play |
| Simulator | AI-vs-AI soak test and win-rate simulator loop (sides swap each game) |
| Geometry helpers | Segment/rectangle checks (skSegRect, skLine), ray-cast move areas (skMoveCheck idea) |
| Ship card | The v1.103 ship card (src/ar_card.js) as the selected-ship box |
| Terrain | Map Pack layouts (src/armada_maps.json, 18 maps) instead of random Warpath terrain |

## New for Armada

- Turn order: wind roll, then a line swept across the table from the wind edge decides which ship acts next (not side by side).
- Movement: speed levels (anchored, steady, battle, full), exact move steps, turning on the rear base corner with the 30° (yellow) or 45° (red) template, oars and engines turn, squadrons turn freely.
- Collisions: evade tests, collision damage, terrain (islands, 2" shore rule, rocks, sandbanks, squalls), grounding, leaving the table and coming back.
- Shooting: four positions, broadside strips and 30° bow/stern arcs, closest-target rule by crew level, partial visibility, range bands, the modifier table, damage by weapon, critical hits, point blank, raking fire, indirect drift, fire as she bears.
- Damage: nerve and crippled state, nerve tests, surrender, blaze and explosion, repairs.
- Boarding: grapple, align, crew dice, results, multiple grapples, repel or disengage.
- D10 dice in four colours (blue H, red L, black C, green IDW). The dice roller only has D8 and D6 today.
- Scenarios: the ten rulebook scenarios with their victory rules.

## Phases (smallest first)

Each phase bumps the version, replaces index.html, and is pushed and merged. Every phase is tested on desktop and at 390 px (phones in landscape), with screenshots for anything visual.

| # | Delivers | How to test |
|---|---|---|
| 0 | Shared shell: move layout, menu, zoom, dice queue, log, save, difficulty and sim loop out of skirmish.js into src/play_core.js. No visible change. | Warpath AI soak of 40 games with no errors; Warpath Play AI screenshots match before and after |
| 1 | D10 3D dice in four colours, plus D6 skill tests, in the dice roller | Roll each colour; faces read 1 to 10; results match the numbers shown |
| 2 | ⚔ Play AI button on Armada. Setup: pick two saved fleets, 48" × 48" sea, a Map Pack layout, wind rose, deployment (D6 roll-off, one ship each in turn). Ships drawn at true base size with their card picture. | Deploy two fleets; ships stay in zones; save, reload and resume |
| 3 | Movement: speed choice, move steps, turning template on the map, oars/engines, squadrons, collisions and evading, islands, rocks, sandbanks, leaving the table, wind-order activations. AI moves basically. | Scripted cases: 30° vs 45° turns, sandbank tests, shore 2" rule, a collision both ways |
| 4 | Shooting and damage: arcs, visibility, closest target, range, all modifiers, criticals, point blank, raking, indirect drift, fire as she bears (both kinds), crippled, nerve, surrender, fire, repairs. Scenario 1 (Maritime Patrol) scoring. **First playable game.** | Check each modifier on a known roll; full game vs AI to the end; 40-game AI soak |
| 5 | Boarding actions and the rest of squadron rules | Grapple, align, win and lose cases, a 3-ship grapple, disengage |
| 6 | Tactical AI with Easy / Normal / Hard, win-rate simulator | 400 AI games: Tactical beats Basic; no errors |
| 7 | Scenarios 2 to 10, Full Wind rules option, fog and rain squalls | Play each scenario's set-up and scoring once |
| 8 | Crew levels, standard and magical upgrades, and the ship special rules that have text; everything else flagged on the ship card and setup screen | Every ship in all 18 fleets loads; flagged rules list matches the data |
| 9 | Magic (only when spell cards exist, see Missing data) | Cast and dispel |

## Main risks

- **Turn template and arcs.** The rulebook gives angles (30°/45°) and a rear-corner pivot, and 30° bow/stern arcs. Exact template shapes are not in the app, so they are drawn from those numbers. Low risk.
- **Ship movement.** Move steps are fixed length, so drag-to-move becomes "pick the turn, then step". Avoiding collisions between steps and the minimum-turn clear rule need careful geometry. Medium risk, the biggest build.
- **Shooting arcs and ranges.** Broadside arcs are strips the length of the base; range is measured inside the arc; raking needs the whole target in the strip. Fiddly but exact. Medium.
- **Fire as she bears.** The reaction version interrupts the enemy's activation. Needs a map popup (Ian's rule: choices are popup buttons on the map). Medium.
- **Boarding.** Clear rules; aligning ships side by side around terrain is the hard part. Medium.
- **Magic.** Spell cards are not in the app at all. Blocked until they are.
- **Scenarios.** Ten different set-ups and win rules; some move objectives or add loot. Low risk, just volume.
- **AI difficulty.** Armada AI has to plan turns ahead (ships cannot stop or turn sharply). The Warpath "score candidate spots" method works if the candidates are the reachable end points of each speed and turn choice. Medium.
- **Special rules.** 104 of 135 ship special rules have no text (see below), so most ships play as stats only until texts arrive.

## Missing data

| Missing | Count | Effect |
|---|---|---|
| Ship special rule texts | 104 of 135 (e.g. Disharmony on 80 ships, Ram on 45, Hover on 15) | Shown as "not supported" on the card |
| Fleet upgrade texts | 40 of 59 | Same |
| Captain texts | 29 of 35 | Same |
| Magical upgrade texts | 26 of 36 | Same |
| Flier rules | 30 fliers across the fleets | No flier rules in the rulebook the app has. Fliers left out of Play AI, flagged |
| Fortification rules | 6 kinds, in every fleet | Not in the rulebook either. Left out, flagged |
| Sea Monster rules | 4 entries | Same |
| Spell cards (battle decks) | all fleets | Magic phase cannot run |

A Mantic Companion page with rule text, or the Armada supplements with fliers and fortifications, would fill most of this.

## My guesses (say if any is wrong)

- One new file pair (src/armada_play.js / .css, prefix ap) on a shared core, rather than adding Armada into skirmish.js, which is already 5,200 lines.
- Board 48" × 48" (the rulebook says scenarios play best there); scenario 1 first because it has no special pieces.
- Basic wind first; the optional Full Wind rules come in phase 7 as a setting.
- Fliers, fortifications and sea monsters are greyed out in fleet setup with the reason shown, not silently dropped.
- Squadrons ignore full wind (from the v1.2 summary, already marked in the reader).
- AI controls its ship when the wind order reaches it; you control yours. Your choices (speed, turn, targets, grapple, fire as she bears) are popup buttons on the map.
- Model: Opus for phases 0, 3, 4, 6 (geometry and AI); Sonnet is enough for 1, 2, 7, 8.
