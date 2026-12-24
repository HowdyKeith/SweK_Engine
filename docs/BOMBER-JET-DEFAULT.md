# The bomber fight's jet default, changed (2026-12-22)

Keith, 2026-12-22: "Change the default", after `docs/BOMBER-LEVELBREAK-REACH.md`.

## What changed

**`brain/bomberFight.mjs`'s jet class** now flies the default setting **`pitch-level`**:
- **The pilot:** `autopilotFlight.jetBomberPilot`, AUTOPILOT_JET_BOMBER. That is the fighting gains (AUTOPILOT_JET_FIGHT) with **kVsPitch 0.36** (was 0.12), nothing else.
- **The guide:** `bomberFight.GUIDE_JET_BOMBER`, GUIDE_JET with **levelBand 3**.
  - `dogfightTask.pursuit` reads levelBand as a climb on the break when the jet is within 3 m of the opponent's height.
  - Outside the band, the break is as it was: away from the opponent by side.

**What did not change:**
- `jet: "fighting"` (`bomberFight.JET_SETTINGS.fighting`) is the jet as it was: `jetFightPilot` and GUIDE_JET.
- **Every finished round's tool now passes it,** so each reproduces its committed record. These are the tools that build jet fights:
  - `tools/ship/bomberJetClass.mjs`
  - `bomberJetSecondPass.mjs`
  - `bomberJetBreak.mjs`
  - `bomberJetSlide.mjs`
  - `bomberJetReattack.mjs`
  - `bomberScaleToday.mjs`
  - `bomberScaleSweepCmd.mjs`
  - `bomberReattackLineup.mjs` (and through it every LINE-UP round, the scale-4 series included)
- **Jet-against-jet fights** keep `jetFightPilot` and GUIDE_JET: `brain/jetFight.mjs`, `dogfight.html`, the dogfight league training. The evidence was against a bomber, and the level band is about a bomber's height.
- **The trainer class** is untouched.
- **No other guide sets levelBand,** so no other fight's break moves.

**Who sees it:** anything that builds a jet bomber fight (`fighterClass: "jet"`) without naming a setting.

**CORRECTION, 2026-12-22, after the change was pushed:** this record first said `bomber.html` sees it. **It does not.**
- `bomber.html` calls `BF.build` without a fighter class, so its fighters are the trainer class, which this change does not touch.
- Loaded in headless Chromium after the change, the page ran a fight with no page or console errors. Its fighters flew at about 48 m/s, the trainer's speed (beam, seed 1, 8 s in).
- At present no page flies the jet bomber fight. Only the tools do.

## The evidence it rests on

| round | condition | shot down / 32 | rammed | jets lost |
|---|---|---|---|---|
| `BOMBER-SCALE4-PITCHGAIN2` | pitch gain, head-on, scale 4 | 32 | 0 | 0 |
| `BOMBER-PITCHGAIN-REACH` | pitch gain, scale 3 / scale 4 with perfect gunners | 32 / 32 | 0 / 0 | 0 / 0 |
| `BOMBER-SCALE2-LEVELBREAK` | pitch + level, head-on, scale 2 | 30 | 0 | 0 |
| `BOMBER-LEVELBREAK-SCALES` | pitch + level, scales 3 / 4 | 31 / 32 | 0 / 0 | 0 / 0 |
| `BOMBER-LEVELBREAK-REACH` | pitch + level, astern scale 4 / scale 2 perfect / scale 4 perfect | 32 / 30 / 32 | 0 / 0 / 0 | 2 / 0 / 0 |

Against the old jet on the same seeds:
- head-on it rammed 4-14 of 32 at scales 2-4;
- the pitch gain alone rammed 4-7 at scale 2.

**`tools/ship/bomberJetDefault-selfcheck.mjs`** holds that the new default *is* the measured combination, fight for fight: the single-gain round's pitch pilot under `bomberScale2LevelBreak.mjs` levelPilot. It also holds that the old jet is still there under `jet: "fighting"`.

## Not measured, said plainly

- **Jet-against-jet collisions** remain: 2-6 jets of 96 in the rounds above, varying between seed sets.
- **Not flown:** trainer-class fighters (unchanged anyway), `green` gunners, the beam, and attack mixes.
- **`bomber.html` now has a fighter-class choice** (Keith, 2026-12-22: "Add the choice"). The default stays trainer; "jet" builds the jet class at its default and flies the jet's own autopilot, so the trained-pilot list is disabled while it is chosen.
  - `tools/ship/bomberPage-selfcheck.mjs` holds that the page's jet is `bomberFight.fight()`'s jet to the bit (head-on, seed 3), and that switching back gives the trainer's fight with the list live.
  - Checked in headless Chromium: the jets fly at 129-141 m/s, against the trainers' 47-50, with no errors.
  - The jets are drawn with their own mesh (Keith, 2026-12-22: "Add a jet model"), dogfight.html's makeJet at life size: an 11 m fuselage, swept wing, canopy, tailplane and fin. They are dressed in the plane-model panel's "fighters" slot, and the page gate checks which mesh each craft wears.

## The page's jets fly the line-up (2026-12-22, Keith: "Add line-up for jets")

- **Why:** `docs/BOMBER-DEFAULT-COLLISIONS.md` found the default jet losing on the plain fight at scale 2. It brought down 16 of 64, and the gunners took 134 of 192 jets.
- **What changed:** with "fighter class: jet", `bomber.html` now puts the slide and the LINE-UP-150 re-attack on each jet. These come from `brain/bomberJetLineup.mjs` `wrapJets`, the arrangement the rounds behind the default flew.
- **How it is checked:**
  - `tools/ship/bomberJetLineup-selfcheck.mjs` holds the page module equal, fight for fight, to the tools' `slidePilot` and `lineupPilot` with LINEUP150. It flies four fights across scales 2 and 4, head-on and astern.
  - `bomberPage-selfcheck` holds the page's jet fight equal to that arrangement.
- **Jet fights on the page last 300 s** (Keith, 2026-12-22: "Use 300 s for jets"), as the rounds flew. The trainer keeps `BF.SECONDS`, 90 s.
  - The page reports each fight's length in its state hook.
  - `bomberPage-selfcheck` checks 300 s for the jet and 90 s for the trainer. Its first sabotage went 0 red, because seed 3's jet fight ends inside 90 s; the length check was added for that.
  - Not measured: how the page's own jet fights end at 300 s across many seeds. The fights are the LINE-UP arena's, so the scale-2 and scale-4 rounds above are the evidence.

## Picking the jet opens head-on (2026-12-22, Keith: "Switch to head-on")

- **Why:** `docs/BOMBER-PAGE-JET.md` found the page's line-up jet at scale 2:
  - head-on, 31 of 32 down and no jet lost;
  - on the beam, which the page opens on, 1 down and 78 of 96 jets lost.
- **What changed:** choosing "jet" in the fighter-class list now sets the attack to head-on before the fight starts.
- **What did not:**
  - The attack can be changed back afterwards, and the jet stays.
  - Going back to trainer keeps whatever attack was chosen.
- **How it is checked:**
  - `bomberPage-selfcheck` drives the list's change event and checks all three steps. A sabotage that stops the switch goes red.
  - In headless Chromium, a real selection moved the page from beam to head-on, with no errors.
- **Changed since (2026-12-22, Keith: "Open on mixed"):** picking the jet now opens on the mixed attack, with two jets. `docs/BOMBER-JET-FAIR.md` has the numbers and the reason.


## The altitude floor at 250 m (2026-12-22, Keith: "Change the default")

- **What changed:** the bomber fight's jet default is now `pitch-level-floor` (`brain/bomberFight.mjs`):
  - the same pilot (`AF.jetBomberPilot`);
  - `GUIDE_JET_BOMBER_FLOOR`, which is `GUIDE_JET_BOMBER` with `minAltitude` 250 instead of 500. Nothing else changes.
- **Why:**
  - At scale 2 the bomber cruises at 500 m, the old floor. The guide's aim ask sat just below it, so the floor held the jet level with the bomber and its nose high (`docs/BOMBER-STERN-FLOOR.md`).
  - Across twelve conditions (`docs/BOMBER-FLOOR-CHECK.md`), the 250 m floor changed nothing at scales 3 and 4. At scale 2 it downed 21 more bombers on the plain fight and 12 more on the page's line-up. No condition lost more than 3 extra jets, and no jet hit the ground.
- **What stays:**
  - `pitch-level` (floor 500) and `fighting` (the old jet) remain as settings.
  - `tools/ship/bomberDefaultFights.mjs` arenaOf now defaults to `pitch-level`, because every round flown through it flew that. Those rounds still reproduce their committed records.
- **bomber.html:** its jets take the default, so the page now flies the 250 m floor. Its label reads "jet autopilot (pitch-level-floor, line-up)".
- **Not measured, said plainly:**
  - At scale 2 the beam start still loses (2 of 32 plain, 0 on the line-up).
  - With the floor lowered, the nose sits slightly low on beam and head-on (about -0.011 to -0.015 rad).
  - Jet-against-jet fights use their own guide and are unchanged.

## Three decisions at once (2026-12-22, Keith: "lets do the 3 decisions")

**What changed:**
1. **The scale-2 B-29's hit-sphere radii are x 1.15 by default in JET fights** (`brain/bomberFight.mjs` `DEFAULT_RADIUS_SCALE`, centres kept). `build` uses it when `bomberRadiusScale` is not given and the fighters are jets. Trainer fights keep the radii as they were. An explicit `null` gives the radii as they were.
   - **Why jets only (Keith's choice):** applying it to every fight turned seven `brain/bomberFight-selfcheck` rows red. Those rows pin trainer fights, and at 1.15x the outcomes move: green gunners' fighters win more, and so do the shipped trained brains. My earlier statement that trainer outcomes do not move was too broad. It held only for autopilot trainers against `regular` gunners (`docs/BOMBER-RADIUS-PAGE.md`).
   - Evidence: `docs/BOMBER-RADIUS-SWEEP.md`: the plain jets' beam 2 -> 20 of 32, with 22 of 96 bombers surviving over three starts.
   - `docs/BOMBER-RADIUS-PAGE.md`: no trainer outcome moves.
2. **The page's jets fly the line-up without the slide** (`brain/bomberJetLineup.mjs` `wrapPage`).
   - Evidence: `docs/BOMBER-LINEUP-NOSLIDE.md`: as many or more bombers down from every start, and fewer jets lost.
3. **A page jet that starts on the beam flies the plain fight, with no line-up** (`wrapPage`, by each jet's own start).
   - Evidence: `docs/BOMBER-PAGE-BEAMFIX.md`: with 1.15x radii the page's beam goes 0 -> 15 of 32, and every other start is no worse.

**bomber.html** now calls `JL.wrapPage(arena, fight.scenario.fighters.map(q => q.kind))` instead of `JL.wrapJets(arena)`. Its label reads "jet autopilot (pitch-level-floor, line-up off the beam)".

**What stays:**
- `JL.wrapJets` (the line-up over the slide) is unchanged, for the rounds flown on it.
- Every finished round's tool that builds the bomber fight now passes `bomberRadiusScale: null`, so it reproduces its committed record.

**Not flown, said plainly:** these three were each measured, but not all together.
- The beam-fix round kept the slide on the non-beam jets.
- The no-slide round flew radii as they were.
- So the page as it now is (no slide anywhere, beam jets off the line-up, 1.15x radii in jet fights) has not been flown as one arm. A confirmation round would close that.
- **Gates:** five sabotages are red, logged in `brain/bomberFight-selfcheck` and `tools/ship/bomberJetLineup-selfcheck`. 94 bomber, jet, dogfight and gunner-seat gates are clean.
