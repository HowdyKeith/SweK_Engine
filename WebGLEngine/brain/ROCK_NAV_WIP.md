# ROCK NAV: do fighters that route through the rock field with the navigation layer do better than today's doctrine? (backlog nav-match-consumes-layer, step 2; Keith 2026-11-25: "Rock field first", then "can we do options a and b, separately?")

Two rounds, registered separately, each before its own code and before any of its seeds is flown:
* **ROUND A, the approach.** The layer steers only outside the strafe range, and the approach is scored on its own.
* **ROUND B, the layer kept on through the strafing passes.** Registered after Round A is read. Its section is appended below then; none of it is written now.

# ROUND A (REGISTERED 2026-11-25, before any code for it and before any of its seeds is flown)

## What is already known, said first
The design survey flew throwaway space seeds 9990001-9990006 (in no set) with a scratch prototype (never committed), regular gunners, 24 rocks, the four kinds:
* **Doctrine:** 31 of 192 fighters struck a rock over 24 fights. 16 of the strikes came before the fighter first reached the strafe range, and 15 after.
* **The layer at margin 8, re-aimed every 15 ticks:** 23 struck, 12 on the approach and 11 after.
* **On seeds 9990001-9990003 (12 fights), three settings were tried:**
  * margin 8, re-aimed every tick: approach 6, after 7;
  * margin 20, every 15 ticks: approach 2, after 11;
  * margin 20, every tick: approach 1, after 12.
  * The doctrine on the same fights: approach 5, after 2.
* **THE SETTINGS ARE FIXED FROM THAT SURVEY, AND IT IS SAID HERE:** margin 20 and re-aim every 15 ticks, chosen on throwaway seeds that are in no set. Nothing is tuned on DEV.
* **The survey's warning, recorded before the round:** the layer moves strikes from the approach into the strafe zone. Rocks lie 150-330 from the ship and the strafe range is 220, so the layer delivers fighters among the rocks inside 220 and then hands them back to a doctrine that does not see rocks. Round A weighs only the approach. The strikes after arrival are reported, and they are the reason for Round B.
* A defect the survey found and fixed, so it is not repeated: the prototype stored distances as 32-bit floats, and the search re-expanded cells endlessly. The library uses 64-bit.

## The layer (new module brain/spaceNav.mjs; spaceArena.mjs and battleshipFight.mjs are NOT edited)
* **The grid:** a cube of half-width 560 centred on the ship's STARTING position, cells of 16 units (70 a side).
* **Blocked cells:** a cell is blocked when its centre lies within (rock radius + FIGHTER.radius + MARGIN + 0.87 x CELL) of a rock's centre. MARGIN = 20.
* **The field:** 26-neighbour Dijkstra distances, 64-bit, toward the goal: every free cell within SA.STRAFE_RANGE of the ship's starting position. Built ONCE, at t = 0.
* **The aim:** walk the steepest descent from the fighter's cell. The aim is the farthest cell centre on that walk still in clear line of sight, sampled every half cell against the blocked grid.
  * It is null when no cell on the walk is in sight; the pilot then flies the doctrine (counted).
  * Each fighter's aim is recomputed every EVERY = 15 ticks and cached between.
* **The pilot**, `navPilot(arenaOf, field)`:
  * Beyond SA.STRAFE_RANGE of the ship's CURRENT centre, with an aim: return AP.decide(body, { pos: aim, vel: [0,0,0] }, opts).
  * Otherwise: return AP.decide(body, target, opts) exactly. This is THE HAND-BACK.
* **The ship cruises**, so the field's goal is where the ship started, not where it is. That is disclosed and not corrected in Round A; the drift is reported.

* **AMENDMENT (2026-11-25), made before any DEV or HELD seed was flown and found by the layer's own gate on a fixture:**
  * A diagonal descent step can cut the corner of a blocked zone. From directly behind a rock, the line to EVERY cell on the walk can clip that corner, so the registered aim was null, and the pilot fell back to the doctrine, which flies straight at the rock.
  * The prototype behind the survey had the same defect, so the survey's counts include it.
  * **Amended rule:** when no cell on the walk is in sight, the aim is the walk's FIRST cell (the adjacent descent cell), counted as a NEAR aim.
  * The aim is null, and the doctrine is flown, only when the fighter's cell has no lower neighbour (or is already a goal cell).
  * NEAR aims are reported with the fallbacks. Nothing else in the round changes.

## The arms
Both arms use battleshipFight.build(seed, kind, { gunners: "regular", rocks: 24 }): 8 fighters, 120 s, defaults otherwise.
* **D, the doctrine:** no pilot.
* **N, the layer:** pilot = navPilot.

## Per-fighter endpoints
A fighter ARRIVES at the first tick its centre is within SA.STRAFE_RANGE of the ship's centre while it is flying. The fight is stepped with SA.stepSpaceArena, and arrival is read after each tick.
* **approachStruck:** struck by a rock before arriving.
* **approachShot:** destroyed by any other cause before arriving.
* **arrived:** arrived alive. The time of arrival is recorded.
* **combatStruck:** struck after arriving.

## SETS (space seeds, battleshipFight.scenario's generator)
* DEV: 3101-3130 x 4 kinds (120 fights).
* HELD: 3201-3290 x 4 kinds (360 fights), flown once.
* Gate seeds: 41-50. Throwaway: 9990001-9990006, spent by the survey.
* Round B will take 3301-3330 and 3401-3490. They are reserved now, so nothing in Round A spends them.

## DEV: checks only (a failure stops the round; nothing is tuned)
1. **SAME FIELD:** both arms' arenas hold identical rocks and identical fighter starts on every DEV fight.
2. **THE LAYER STEERS:** across N's DEV fights, pilot calls beyond the strafe range that flew an aim are more than 0.
3. **THE HAND-BACK:** every N pilot call inside the strafe range returned exactly AP.decide(body, target, opts) (re-computed and compared). Mismatches: 0.
4. **THE FIELD IS SOUND:** no aim point flown lies in a blocked cell, and every rock's centre cell is blocked.
5. **EVERY FIGHT ENDS** within 120 s.

DEV's endpoint totals are reported and move nothing.

## HELD: the verdict
Pairs are (seed, kind), N against D.
* **V1, THE APPROACH:** per fight, d = D.approachStruck - N.approachStruck. Count wins (d > 0) and losses (d < 0) and take the exact two-sided sign test.
  * **LAYER BETTER:** wins > losses, p <= 0.05, and N's total approachStruck < D's.
  * **DOCTRINE BETTER:** the mirror.
  * **FLOOR:** fewer than 20 non-tied pairs.
  * Otherwise **NO DIFFERENCE SHOWN**.
* **V2, ARRIVALS** (the approach is not bought by not arriving): the same test on d = N.arrived - D.arrived. It must not be DOCTRINE BETTER.
* **BOTTOM LINE:**
  * V1 LAYER BETTER and V2 not DOCTRINE BETTER: `THE LAYER WINS THE APPROACH`.
  * V1 LAYER BETTER and V2 DOCTRINE BETTER: `THE LAYER AVOIDS ROCKS BY NOT ARRIVING`.
  * Otherwise: `THE LAYER DOES NOT WIN THE APPROACH (<V1's verdict>)`.
* **Reported, not weighed:**
  * the median time of arrival in each arm;
  * approachShot;
  * combatStruck, with its sign test;
  * the total struck;
  * R (spaceDoctrineStudy.rOf), damageOnShip and ship deaths;
  * the aim fallbacks (null aims) and the NEAR aims (see the amendment);
  * the ship's drift from its start at 120 s.

## Expectations, recorded before any code
* V1 LAYER BETTER: about 75% (the survey's counts are small).
* V2 not DOCTRINE BETTER: about 85%.
* combatStruck higher under N, beyond the sign test: about 70%.
* The total struck lower under N: about 40%.

## What will be built
* brain/spaceNav.mjs, the layer, pure, and its gate brain/spaceNav-selfcheck.mjs, with a mutation pass.
* tools/ship/rockNavStudy.mjs, holding the arms, the endpoints, the checks and the verdict; Round B will add an arm to it.
* tools/ship/rockNavStudyCmd.mjs (export-free; modes dev, dev-read, held, held-read; results in brain/rig-results/rock-nav/).
* tools/ship/rockNavStudy-selfcheck.mjs, with a mutation pass.

## ROUND A, RESULT (2026-11-25): THE LAYER WINS THE APPROACH

**DEV** (3101-3130, 120 pairs): all five checks passed.
- The layer flew an aim on 651,915 of 916,359 pilot calls.
- The hand-back was exact on all 243,169 calls inside the strafe range.
- No aim lay in a blocked cell.
- The DEV files and report were committed before any HELD seed was flown.

**HELD** (3201-3290 x 4 kinds, 360 pairs; flown once, the files committed before the read; `brain/rig-results/rock-nav/held-report.json`). SAME SCENARIOS and EVERY FIGHT ENDS passed.

| | D (doctrine) | N (the layer) |
|---|---|---|
| rock strikes before arriving | 260 | 26 |
| arrived alive in the strafe range | 2590 | 2760 |
| shot down before arriving | 30 | 87 |
| rock strikes after arriving | 238 | 211 |
| all rock strikes | 498 | 237 |
| median arrival | 14.37 s | 15.90 s |
| mean damage on the ship | 145.6 | 337.2 |
| ship destroyed | 0 | 0 |

- **V1 THE APPROACH:** LAYER BETTER. The layer was better in 173 fights, worse in 10, tied in 177; p < 0.0001.
- **V2 ARRIVALS:** LAYER BETTER (161 against 53, p < 0.0001). So it is not DOCTRINE BETTER: the approach was not bought by not arriving.
- **Reported:**
  - Rock strikes after arriving: NO DIFFERENCE SHOWN (106 against 95, p 0.48).
  - Aim fallbacks (null aims, so the doctrine was flown): 62,629 calls. NEAR aims: 152,621 calls.
  - The ship's worst drift from its start: D 189.0, N 456.1.

**Against the expectations (written first):**
- V1 LAYER BETTER, about 75: YES.
- V2 not DOCTRINE BETTER, about 85: YES, and in fact LAYER BETTER.
- Strikes after arrival higher under N, about 70: NO. The survey's warning did not hold at scale: 211 against 238, no difference shown. The survey had 12 fights.
- Total struck lower under N, about 40: YES, halved (237 against 498).

**WHAT THIS MEANS.**
- The navigation layer does what it is for. It removes 90% of the approach's rock losses and delivers more fighters, about 1.5 s later. The extra fighters, plus the losses no longer taken, more than double the damage on the ship (reported, not weighed).
- It does not cost the combat phase anything measurable. It does not help it either: about 0.6 fighters a fight are still lost to rocks while strafing. That is Round B's question.
- **Two things the round shows and does not weigh:**
  - **The goal goes stale.** The field is built once, round where the ship STARTED, and under N the ship drifts up to 456 units, because it turns to face the fighters that now reach it. A fighter already inside the old goal sphere but more than 220 from the ship has a null aim and flies the doctrine: 62,629 calls.
  - **More fighters die to the guns on the approach** (87 against 30). They spend longer in the gunners' reach.
- Neither is corrected here. A re-centred field is a candidate for a later round, not Round B, so that Round B tests one thing.

# ROUND B -- the clear lane: the layer routes each fighter to a point on the strafe sphere with a clear run at the ship (REGISTERED 2026-11-25, after Round A was read, before any code for it and before any of its seeds is flown)

## What is already known, said first: the survey, and why Round B is not what was first asked
Keith asked for the layer "also steering during the strafing passes". The design survey flew throwaway space seeds 9990007-9990012 (24 fights, in no set; scratch prototypes, never committed), Round A's layer N against variants:
* **Steering during the passes does nothing.** Inside the strafe range, three rules were tried, each with the guns held while detouring:
  * line of sight to the doctrine's target, detouring round the first rock in the way: strikes after arrival 12 against N's 11;
  * the same with the thrust allowed: 12;
  * a predictive rule (the velocity projected 2, 3 or 5 s ahead): 11-12.
  * Every variant cost damage on the ship: 7,868-9,482 against N's 10,308.
* **Why** (a diagnostic of the 11 strikes):
  * 9 are in strafe mode, 147-194 from the ship, 1-2 s after arriving, coasting at 20-28 u/s.
  * The doctrine strafes with the thrust cut (standoff 1e9), and rocks fill the band 150-220. So a fighter delivered to an arbitrary point on the strafe sphere often has a rock between it and the ship, and no time to turn its nose and thrust.
* **What works is routing the approach to a clear lane:**
  * **L1:** the field's goal is only those strafe-sphere cells with a clear line (on the blocked grid) to the ship's start. Strikes after arrival 5 against 11; damage on the ship 8,706 against 10,308; approach strikes 1 against 2.
  * **L2:** L1, plus inside the strafe range the layer keeps flying until the line to the ship's CURRENT centre is clear. Strikes 4, but damage 4,564: fighters loiter outside the lanes.
* **So Round B registers L1.** It is the layer carrying the strafe's needs into the route, not steering during the pass. L2 and the in-pass rules are not flown.

## The arms (Round A's library and pilot; one option added)
* brain/spaceNav.mjs buildField gains the option `lane` (default false, so Round A's field is unchanged to the bit). With it, a goal cell must also have a clear line from its centre to the origin, by lineClear on the blocked grid.
* **N:** Round A's arm exactly.
* **L:** the same, with the field built with lane: true.
* Both use the same rocks, fighters, gunners ("regular"), 24 rocks, margin 20 and re-aim every 15 ticks. The hand-back is unchanged: AP.decide(body, target, opts) inside the strafe range.

## Endpoints: Round A's per-fighter endpoints, unchanged

## SETS
* DEV: 3301-3330 x 4 kinds, checks only.
* HELD: 3401-3490 x 4 kinds, flown once. Both were reserved by Round A.
* Gate seeds 41-50. The survey's throwaway seeds: 9990007-9990012.

## DEV: checks only (a failure stops the round)
1. **SAME FIELD:** both arms fly identical rocks and starts.
2. **THE HAND-BACK** is exact in both arms.
3. **THE LANE IS SOUND:**
   * In L, every goal cell has a clear line to the origin.
   * In L there are goal cells at all.
   * N's field has goal cells without a clear line, so the option reaches the field.
4. **THE FIELD IS SOUND** (Round A's check 4) in both arms.
5. **EVERY FIGHT ENDS.**

## HELD: the verdict (pairs by (seed, kind), L against N; Round A's sign verdict)
* **V1, THE STRAFE:** d = N.combatStruck - L.combatStruck.
  * LANE BETTER: wins > losses, p <= 0.05, and L's total is lower.
  * N BETTER is the mirror; FLOOR is under 20 non-tied pairs; otherwise NO DIFFERENCE SHOWN.
* **V2, THE DAMAGE** (the lane is not bought with the attack): d = L.damageOnShip - N.damageOnShip. It must not be N BETTER.
* **BOTTOM LINE:**
  * V1 LANE BETTER and V2 not N BETTER: `THE LANE WINS THE STRAFE`.
  * V1 LANE BETTER and V2 N BETTER: `THE LANE SAVES FIGHTERS AND HURTS THE SHIP LESS`.
  * Otherwise: `THE LANE DOES NOT WIN THE STRAFE (<V1's verdict>)`.
* **Reported, not weighed:**
  * approach strikes, arrivals, approach shot, total struck, median arrival, R and ship deaths;
  * aim fallbacks and NEAR aims;
  * the ship's drift;
  * the sign test on approach strikes, L against N.

## Expectations, recorded before any code
* V1 LANE BETTER: about 65% (the survey's 11 against 5 is 24 fights).
* V2 not N BETTER: about 50%. The survey's damage fell 16%, and that may be real.
* Approach strikes not worse under L: about 80%.

## What will be built
* `lane` in brain/spaceNav.mjs, with gate rows and sabotages.
* Arm "L" in tools/ship/rockNavStudy.mjs, with readHeldB and devChecksB.
* The command's modes devB, devB-read, heldB and heldB-read (files devB-*, heldB-*).
* Gate rows and sabotages in rockNavStudy-selfcheck.mjs.

## ROUND B, RESULT (2026-11-25): THE LANE WINS THE STRAFE

**DEV** (3301-3330, 120 pairs): all five checks passed.
- The hand-back was exact on 494,130 calls.
- L's 1,191,645 goal cells all had a clear line. N's field had 31,673 that did not.
- DEV was committed before any HELD seed was flown.

**HELD** (3401-3490 x 4 kinds, 360 pairs; flown once, the files committed before the read; `brain/rig-results/rock-nav/heldB-report.json`). SAME SCENARIOS and EVERY FIGHT ENDS passed.

| | N (Round A's layer) | L (the clear lane) |
|---|---|---|
| rock strikes after arriving | 241 | 125 |
| mean damage on the ship | 264.8 | 246.6 |
| rock strikes before arriving | 18 | 24 |
| arrived | 2762 | 2762 |
| shot down before arriving | 95 | 86 |
| all rock strikes | 259 | 149 |
| median arrival | 15.87 s | 15.90 s |
| ship destroyed | 0 | 1 |

- **V1 THE STRAFE:** LANE BETTER. The lane was better in 128 fights, worse in 48, tied in 184; p < 0.0001.
- **V2 THE DAMAGE:** NO DIFFERENCE SHOWN (149 against 166, p 0.37). So it is not N BETTER: the lane was not bought with the attack.
- **Reported:**
  - Approach strikes: FLOOR (6 against 12 non-tied pairs).
  - Aim fallbacks: N 69,714, L 78,370. NEAR aims: N 120,537, L 121,810.
  - Worst ship drift: about 523 in both arms.

**Against the expectations (written first):**
- V1 LANE BETTER, about 65: YES.
- V2 not N BETTER, about 50: YES. The damage fell 7%, and that was not shown beyond chance.
- Approach strikes not worse, about 80: not shown worse; too few to test (FLOOR).

**WHAT THE TWO ROUNDS MEAN TOGETHER.**
- Against today's doctrine, the layer with the clear lane loses about 149 fighters to rocks where the doctrine loses about 498. That is a cross-round reading on different seeds (Round A's D 498 against Round B's L 149); no round paired them, and it is not a verdict.
- The two rounds' fix points are different:
  - Round A: route the approach round the rocks.
  - Round B: route it to a point with a clear run at the ship, because a strafing fighter cannot turn.
- Steering during the strafing pass itself, the form Round B was first asked in, was surveyed and did nothing. The reason is the doctrine's thrust cut while strafing.
- **Still open, not weighed:**
  - The field is built once round the ship's start. The ship drifts about 520 units, and 70-78 thousand pilot calls a round fall back to the doctrine because a fighter sits inside the stale goal but more than 220 from the ship.
  - A field re-centred on the ship as it moves is the next candidate round. It is not registered.

# ROUND C -- the field that follows the ship (Keith 2026-11-26: "lets do A field that follows the ship"; REGISTERED 2026-11-26, before any code for it and before any of its seeds is flown)

## What is already known, said first: the survey points AGAINST it
The design survey flew throwaway space seeds 9990013-9990018 (24 fights, in no set; a scratch prototype, never committed). L is Round B's lane field, built once. F is the same field REBUILT round the ship's current position every K ticks.

| | L | F, K=30 | F, K=60 | F, K=150 |
|---|---|---|---|---|
| rock strikes after arriving | 6 | 12 | 11 | 12 |
| rock strikes before arriving | 3 | 2 | 3 | 3 |
| damage on the ship | 5,026 | 5,168 | 5,310 | 5,284 |
| doctrine fallbacks | 7,592 | 5,411 | 4,640 | 5,360 |

* **Why the fallbacks happen** (a diagnostic on L, 9990013-9990015): 4,085 of 4,817 fallback calls are the stale goal. The fighter sits in a goal cell of the start-centred field but more than 220 from the ship's current centre. 289 are at the sphere's edge (cell rounding), and 443 are cells with no lower neighbour.
* **Following fixes part of what it targets:** fallbacks fall by about a third, not to zero, because between rebuilds the goal is stale again.
* **It costs about 0.32 s a rebuild.**
* **It did not lower the strikes:** 11-12 after arriving against L's 6, on 24 fights.
* **K = 60 (2 s) is fixed from the survey.** All three intervals looked alike, and 60 is the middle. Nothing is tuned on DEV.
* **The round is flown because Keith asked for it, and the survey is small.** My expectation leans to NO DIFFERENCE or L BETTER, and that is recorded below, before any seed.

## The arms (Round B's library; one option added)
* brain/spaceNav.mjs gains `followingField(arenaOf, rocks, { every, lane })`. It returns a function that hands back the current field, rebuilding it round the ship's CURRENT centre on the first call at or after every `every` ticks (the first build is at the first call).
* navPilot accepts a field or such a function. An aim cached under one field is not reused under another.
* **L:** Round B's arm exactly: the lane field, built once at t = 0.
* **F:** followingField with lane true and every = 60.
* Everything else is unchanged: rocks, starts, regular gunners, margin 20, re-aim 15 ticks, and the hand-back.

## Endpoints
Round A's per-fighter endpoints, plus each fight's total rock strikes (struck).

## SETS
* DEV: 3501-3530 x 4 kinds, checks only.
* HELD: 3601-3690 x 4 kinds, flown once.
* Gate seeds 41-50. The survey: 9990013-9990018.

## DEV: checks only (a failure stops the round)
1. **SAME FIELD:** identical rocks and starts.
2. **THE HAND-BACK** is exact in both arms.
3. **IT FOLLOWS:**
   * In F, every fight longer than 2 s has at least 2 builds.
   * Every build is centred on the ship's position at the tick it was built (recorded, deviation 0).
   * L has exactly 1 build per fight.
4. **THE FIELD IS SOUND:**
   * No aim flown lies in a blocked cell of the field it was drawn from.
   * Every rock centre is blocked in every build.
5. **EVERY FIGHT ENDS.**

* **AMENDMENT (2026-11-26), made before any DEV or HELD seed was flown and found while sabotaging the study gate:**
  * Check 4's "every rock centre is blocked in every build" cannot hold once the ship has drifted more than about 230 units. A rock can then lie outside a rebuilt field's cube, and the grid lookup clamps it to an edge cell that is not blocked.
  * Such a rock is not in that field at all, so the check now holds only the rocks INSIDE each build's grid. The number of rock-builds off the grid is reported.
  * The check also now requires that every build was checked: the builds checked must equal the builds made.

## HELD: the verdict (pairs by (seed, kind), F against L; the sign verdict of Rounds A and B)
* **V1, THE ROCKS:** d = L.struck - F.struck (all rock strikes, before and after arriving).
  * FOLLOW BETTER: wins > losses, p <= 0.05, and F's total is lower.
  * L BETTER is the mirror; FLOOR is under 20 non-tied pairs; otherwise NO DIFFERENCE SHOWN.
* **V2, THE DAMAGE:** d = F.damageOnShip - L.damageOnShip. It must not be L BETTER.
* **BOTTOM LINE:**
  * V1 FOLLOW BETTER and V2 not L BETTER: `THE FOLLOWING FIELD WINS`.
  * V1 FOLLOW BETTER and V2 L BETTER: `THE FOLLOWING FIELD SAVES FIGHTERS AND HURTS THE SHIP LESS`.
  * V1 L BETTER: `THE FOLLOWING FIELD LOSES MORE FIGHTERS TO THE ROCKS`.
  * Otherwise: `THE FOLLOWING FIELD DOES NOT WIN (<V1's verdict>)`.
* **Reported, not weighed:**
  * the strikes before and after arriving, each with its sign test;
  * arrivals, approach shot, median arrival, R and ship deaths;
  * fallbacks and NEAR aims;
  * builds per fight and the build time.

## Expectations, recorded before any code
* V1 FOLLOW BETTER: about 15%. V1 L BETTER: about 35%. NO DIFFERENCE SHOWN: about 50%.
* V2 not L BETTER: about 80%.
* Fallbacks lower under F: about 95%.

## What will be built
* followingField and the field-or-function form of navPilot in brain/spaceNav.mjs, with gate rows and sabotages.
* Arm "F" in tools/ship/rockNavStudy.mjs, with readHeldC and devChecksC.
* The command's modes devC, devC-read, heldC and heldC-read.
* Gate rows and sabotages in the study gate.

## ROUND C, RESULT (2026-11-26): THE FOLLOWING FIELD DOES NOT WIN (NO DIFFERENCE SHOWN)

**DEV** (3501-3530, 120 pairs): all five checks passed.
- The hand-back was exact on 515,549 calls.
- There were 4,288 builds in F, each centred exactly on the ship at its tick.
- No aim lay in a blocked cell, and every rock inside a build's grid was blocked.
- DEV was committed before any HELD seed was flown.

**HELD** (3601-3690 x 4 kinds, 360 pairs; flown once, the files committed before the read; `brain/rig-results/rock-nav/heldC-report.json`). SAME SCENARIOS and EVERY FIGHT ENDS passed.

| | L (lane, built once) | F (lane, rebuilt every 2 s) |
|---|---|---|
| all rock strikes | 147 | 141 |
| before arriving | 32 | 21 |
| after arriving | 115 | 120 |
| arrived | 2745 | 2771 |
| mean damage on the ship | 239.7 | 240.4 |
| doctrine fallbacks | 86,901 | 75,031 |
| builds a fight | 1 | 35 |

- **V1 THE ROCKS:** NO DIFFERENCE SHOWN. Following was better in 47 fights, worse in 48, tied in 265; p 1.0.
- **V2 THE DAMAGE:** NO DIFFERENCE SHOWN (167 against 151, p 0.40). So it is not L BETTER.
- **Reported:**
  - Strikes before arriving: FLOOR (13 against 3 non-tied pairs, p 0.02, under the 20-pair floor, so not a finding).
  - Strikes after arriving: no difference (40 against 49).
  - F's rebuilds cost 4,564 s of CPU across the 360 fights, about 12.7 s a fight.

**Against the expectations (written first):**
- NO DIFFERENCE SHOWN, about 50: YES.
- V2 not L BETTER, about 80: YES.
- Fallbacks lower under F, about 95: YES, but only by 14%, not the large drop the stale-goal diagnosis implied.
- The survey's direction (F worse after arriving, 11-12 against 6 on 24 fights) did not replicate. It was noise at that size.

**WHAT THIS MEANS.**
- Re-centring the field on the drifting ship changes nothing measurable in rock losses or damage, and it costs about 35 builds a fight. The stale goal was a real defect in the plan's bookkeeping. It was not a cause of losses: a fighter that falls back to the doctrine near the ship is mostly already past the rocks.
- **What remains unexplained, and is said plainly:** fallbacks fell only 14% even with a fresh field every 2 s. So most fallbacks are not the stale goal after all; the cause is unsettled. **CORRECTED 2026-11-26 by the DIAGNOSTIC below: on the static field 81% ARE the stale goal; the following field traded them for empty-goal spells.**
  - The survey's diagnostic counted 4,085 of 4,817 as stale, on three seeds and the start-centred field.
  - A likelier cause under F is the goal sphere's edge (a goal cell whose centre is inside 220 holds a fighter up to about 14 units outside it), plus the ship's motion between rebuilds.
  - This is not measured here.
- **The layer ships as Round B left it:** the lane field, built once. Nothing is replaced.

# ROUND D -- the clear lane with the doctrine's closing-speed cap (Keith 2026-11-26: "lets register 1 now"; REGISTERED 2026-11-26, before any code for it and before any of its seeds is flown)

## Why
- Round B's strikes after arriving are momentum strikes: the doctrine strafes with the thrust cut, so a fighter coasts in at 20-28 u/s with no time to turn.
- The space-doctrine round (brain/SPACE_DOCTRINE_WIP.md) found that cutting the thrust whenever the closing speed is at or above a cap (CAP_CHOSEN = 12) beats today's approach under regular and green gunners.
- A capped fighter arrives slower, so it has more time inside the rock band.

## What is already known, said first
The design survey flew throwaway space seeds 9990019-9990024 (24 fights, in no set; a scratch prototype, never committed), regular gunners, 24 rocks, the lane field:

| | L (lane) | LC, cap 9 | LC, cap 12 | LC, cap 15 |
|---|---|---|---|---|
| rock strikes after arriving | 5 | 0 | 0 | 1 |
| rock strikes before arriving | 0 | 1 | 0 | 0 |
| shot before arriving | 4 | 17 | 9 | 5 |
| damage on the ship | 5,760 | 33,308 | 27,654 | 17,234 |
| ship destroyed | 0 | 16 | 8 | 1 |

* **The cap is NOT chosen here.** It is the space-doctrine round's CAP_CHOSEN, 12, fixed at that round's DEV before this survey. The survey's other caps are shown and choose nothing.
* **Damage is no guard once ships die**, so V2 uses that round's R: the damage on the ship if it survives, else 1500 + (120 - the time it died).

## The arms (Round B's library and pilot; nothing in spaceArena.mjs or battleshipFight.mjs edited)
* **L:** Round B's arm exactly: the lane field, built once at t = 0, and the hand-back inside the strafe range.
* **LC:** the same pilot, whose output then has its thrust set to 0 whenever the closing speed to the nearest foe's centre (spaceDoctrineStudy.closingSpeed, against SA.nearestFoe) is at or above 12. This is the doctrine round's arm C rule, applied on top of the layer, in every mode.
* Same rocks, starts and regular gunners; margin 20, re-aim every 15 ticks.

## Endpoints
Round A's per-fighter endpoints, R (spaceDoctrineStudy.rOf), and the cap's own counts: the calls at or over the cap, and how many of them flew with thrust.

## SETS
* DEV: 3701-3730 x 4 kinds, checks only.
* HELD: 3801-3890 x 4 kinds, flown once.
* Gate seeds 41-50. The survey: 9990019-9990024.

## DEV: checks only (a failure stops the round)
1. **SAME FIELD:** identical rocks and starts.
2. **THE HAND-BACK** is exact in both arms. It is read on the layer's output before the cap.
3. **THE CAP IS APPLIED:**
   * In LC there are calls at or over 12, and none flew with thrust.
   * In L no call had its thrust cut by this rule.
4. **THE FIELD IS SOUND** in both arms.
5. **EVERY FIGHT ENDS.**

## HELD: the verdict (pairs by (seed, kind), LC against L; the sign verdict of Rounds A-C)
* **V1, THE STRAFE:** d = L.combatStruck - LC.combatStruck.
  * CAP BETTER: wins > losses, p <= 0.05, and LC's total is lower.
  * L BETTER is the mirror; FLOOR is under 20 non-tied pairs; otherwise NO DIFFERENCE SHOWN.
* **V2, THE ATTACK:** d = LC.R - L.R (higher R is better for the fighters). It must not be L BETTER.
* **BOTTOM LINE:**
  * V1 CAP BETTER and V2 not L BETTER: `THE CAP SAVES FIGHTERS IN THE STRAFE`.
  * V1 CAP BETTER and V2 L BETTER: `THE CAP SAVES FIGHTERS BUT HITS THE SHIP LESS`.
  * V1 L BETTER: `THE CAP LOSES MORE FIGHTERS TO THE ROCKS`.
  * Otherwise: `THE CAP DOES NOT WIN THE STRAFE (<V1's verdict>)`.
* **Reported, not weighed:**
  * V2's own verdict both ways;
  * ship deaths, damage, strikes before arriving, shot before arriving, arrivals, total struck, median arrival;
  * the cap's counts, fallbacks and NEAR aims.

## Expectations, recorded before any code
* V1 CAP BETTER: about 75%.
* V2 not L BETTER: about 95%. V2 CAP BETTER on R (reported): about 90%.
* More fighters shot before arriving under LC: about 80%. The survey's 9 against 4 is the cost of a slower approach.

## What will be built
* Arm "LC" in tools/ship/rockNavStudy.mjs, with readHeldD and devChecksD.
* The command's modes devD, devD-read, heldD and heldD-read.
* Gate rows and sabotages.
* A `fly` study entry is NOT added: HELD is a sandbox-sized run (about 15 minutes on 4 cores).

## ROUND D, RESULT (2026-11-26): THE CAP SAVES FIGHTERS IN THE STRAFE

**DEV** (3701-3730, 120 pairs): all five checks passed.
- The hand-back was exact on 490,424 calls, read before the cap.
- In LC, 340,946 calls were at or over 12; 238,534 were cut and none flew with thrust.
- L cut nothing and had 186,508 over-cap calls with thrust.
- DEV was committed before any HELD seed was flown.

**HELD** (3801-3890 x 4 kinds, 360 pairs; flown once, the files committed before the read; `brain/rig-results/rock-nav/heldD-report.json`). SAME SCENARIOS and EVERY FIGHT ENDS passed.

| | L (lane) | LC (lane + cap 12) |
|---|---|---|
| rock strikes after arriving | 112 | 59 |
| rock strikes before arriving | 21 | 17 |
| all rock strikes | 133 | 76 |
| shot before arriving | 119 | 186 |
| arrived | 2734 | 2667 |
| median arrival | 15.93 s | 21.00 s |
| mean R | 247.7 | 1062.4 |
| ships destroyed | 1 | 74 |
| doctrine fallbacks | 82,956 | 47,077 |

- **V1 THE STRAFE:** CAP BETTER. The cap was better in 63 fights, worse in 17, tied in 280; p < 0.0001.
- **V2 THE ATTACK:** not L BETTER. It is in fact CAP BETTER, in 354 fights against 5.
- **Reported:**
  - All rock strikes: CAP BETTER (67 against 17).
  - Strikes before arriving: FLOOR.
  - Shot before arriving: L BETTER (37 against 92). The slower approach costs about 0.19 fighters a fight to the guns.

**Against the expectations (written first):**
- V1 CAP BETTER, about 75: YES.
- V2 not L BETTER, about 95: YES.
- V2 CAP BETTER on R, about 90: YES.
- More shot before arriving under LC, about 80: YES (186 against 119).

**WHAT THIS MEANS.**
- The cap halves the momentum strikes the clear lane left, and with the layer it turns the attack from scratching the ship (mean R 248, 1 kill in 360) into killing it in a fifth of fights (74 of 360). That is the space-doctrine round's finding, now reproduced inside the rock field.
- The price is the one the survey showed: the slower fighters spend 5 s longer arriving and lose about 0.19 more of their number to the gunners on the way.
- **Fallbacks also fell by 43%**, which no round predicted.
  - The likeliest reading is that fewer fighters overshoot the strafe sphere outward and sit in stale goal cells.
  - That reading is unmeasured; backlog space-nav-fallback-cause holds the diagnostic.
- **The page (space-battleship.html) flies the layer without the cap**, as Round B left it.
  - A cap option on the page is a small follow-on, filed with this result.
  - The layer's own default does not change: the cap is the doctrine's choice, not the layer's.

## DIAGNOSTIC (2026-11-26): WHAT THE FALLBACKS ARE -- a correction to Round C's result, and no round flown

This is backlog space-nav-fallback-cause. It is a diagnostic, not a registered round: throwaway space seeds 9990025-9990030 (24 fights, in no set), scratch scripts never committed, regular gunners, 24 rocks.

**On the lane field as shipped (built once):**
- 4,431 fallback calls out of 182,919 pilot calls (2.4%), every one in approach mode.
- By cause:
  - 3,599 (81%) STALE GOAL: the fighter is in a goal cell inside the start-centred sphere but more than 220 from the ship's current centre.
  - 303 (7%) EDGE ROUNDING: the cell centre is inside the sphere and the fighter is just outside it.
  - 228 (5%) cells with no lower neighbour.
  - 301 (7%) cells with no reachable goal.
- 281 of the 4,431 calls were within 30 of a rock's surface.
- 2 of the 9 rock strikes came within 3 s after a fallback by the same fighter.

**On Round C's following field (every 60 ticks):**
- The stale goal is gone (76 calls). But 5,258 calls are "no reachable goal", from a defect this diagnostic found:
  - When the drifting ship's centre lies in a blocked cell (the ship near a rock), no cell has a clear line to it.
  - The LANE GOAL IS EMPTY, and every fighter outside 220 flies the doctrine until the next rebuild.
- 70 of 795 builds (9%) had no goal cell, every one with the ship's own cell blocked, in 3 of 24 fights.

**THE CORRECTION.**
- Round C's result says "most fallbacks are not the stale goal". That was an inference from the 14% drop, and it is WRONG for the static field, where 81% are the stale goal.
- The following field removed them and added the empty-goal spells in their place, which is why the total fell so little.
- Round C's null result stands as flown, but its arm F carried this defect. A re-run with the defect fixed is filed, not flown (backlog rock-nav-follow-fix). The reasons, said plainly:
  - The harm the fallbacks can do is small: at most 2 of 9 strikes, about 0.08 a fight.
  - A paired round on 360 fights would most likely end at FLOOR.
  - The shipped layer is the static field.

# ROUND E -- Round C again, with the empty-lane defect fixed (Keith 2026-11-26: "lets do rock-nav-follow-fix"; REGISTERED 2026-11-26, before any code for it and before any of its seeds is flown)

## Why
- The fallback DIAGNOSTIC (above) found Round C's arm F carried a defect. When the field is rebuilt round a ship whose centre lies in a blocked cell, no cell has a clear line to it, the lane goal is EMPTY, and every fighter outside 220 flies the doctrine until the next rebuild. That was 70 of 795 builds, in 3 of 24 fights.
- Round C's null was measured with that defect. This round asks Round C's question again with it fixed.
- I recommended against flying it, because the harm the fallbacks can do is small. Keith asked for it.

## The fix (brain/spaceNav.mjs buildField)
- With `lane`, when no cell qualifies for the lane goal, the build falls back to the plain goal (every free cell within goalR of the origin) and marks itself `laneEmpty`.
- A field built at t = 0 never has an empty lane goal: rocks lie 150 or more from the ship's start, and Rounds B, C and D checked for goal cells in every one. So **Rounds B-D's fields are unchanged to the bit**, and the rock-nav replays must stay IDENTICAL.

## What is already known, said first
The design survey flew throwaway space seeds 9990031-9990036 (24 fights, in no set; a scratch copy of the library with the fix):

| | L (lane, built once) | FX (fixed following field) |
|---|---|---|
| rock strikes after arriving | 4 | 8 |
| rock strikes before arriving | 0 | 0 |
| damage on the ship | 4,654 | 6,858 |
| doctrine fallbacks | 5,374 | 1,208 |

- The fix does what it is for: fallbacks fall by 78%, where Round C's broken arm cut them by 14%.
- The strikes are 4 against 8 on 24 fights.

## The arms
* **L:** Round B's arm exactly.
* **FX:** Round C's arm F (followingField, lane true, every 60 ticks), flown on the fixed library.
* Everything else as in Round C.

## SETS
* DEV: 3901-3930 x 4 kinds, checks only.
* HELD: 4001-4090 x 4 kinds, flown once.
* Gate seeds 41-50. The survey: 9990031-9990036.

## DEV: checks only (a failure stops the round)
Round C's five checks, plus:
6. **THE FIX REACHES THE FIELD:** in FX every build has goal cells, and at least one DEV build was an empty lane that fell back (laneEmpty). If no DEV fight drifts into a rock, this check fails and the round says so: the fix was never exercised.

## HELD: the verdict -- ROUND C's, word for word, with F read as FX
* **V1 THE ROCKS:** d = L.struck - FX.struck.
  * FOLLOW BETTER: wins > losses, p <= 0.05, and FX's total is lower.
  * L BETTER is the mirror; FLOOR is under 20 non-tied pairs; otherwise NO DIFFERENCE SHOWN.
* **V2 THE DAMAGE:** d = FX.damageOnShip - L.damageOnShip. It must not be L BETTER.
* **BOTTOM LINE:** Round C's four lines.
* **Reported, not weighed:**
  * Round C's readings;
  * the empty-lane builds and their fights;
  * the sign test on damage both ways.

## Expectations, recorded before any code
* V1 NO DIFFERENCE SHOWN: about 60%. FOLLOW BETTER: about 10%. L BETTER: about 15%. FLOOR: about 15%.
* V2 not L BETTER: about 90%.
* Fallbacks lower under FX than under L, by more than half: about 85%.
* At least one empty-lane build in DEV (check 6): about 80%.

## What will be built
* The fix in brain/spaceNav.mjs, with gate rows and sabotages.
* Arm "FX" in tools/ship/rockNavStudy.mjs, with readHeldE and devChecksE.
* The command's modes devE, devE-read, heldE and heldE-read.
* Gate rows and sabotages.
* The two rock-nav replays re-run here, to show the fix left Rounds A and C's DEV fields as recorded.

## ROUND E, BUILT (2026-11-26): the fix, and what it changes in Round C's own DEV
The two replays were run in the cloud session after the fix, through tools/ship/studyRunner.mjs:
- **rock-nav-a-dev-replay: IDENTICAL**, all 240 rows. The fix leaves Round A's fields as recorded.
- **rock-nav-c-dev-replay: DIFFERS**, as the fix predicts. 226 of 240 rows are unchanged. By struck, damage, R, time and pilot calls, 11 rows differ:
  - every one is an arm F row from a fight whose following field met an empty lane;
  - NO arm L row and no F row without an empty lane moved;
  - five F fights met an empty lane without moving (no fighter was outside 220 during those spells).
- **In the 11 changed fights:**
  - fallbacks fell from hundreds or thousands to tens (4,187 to 46 at seed 3523 bow);
  - the rock strikes did not change in any of them;
  - the damage on the ship moved both ways (54 more, 100 less, and so on).
- This is Round C's DEV, already read; it moves no verdict. It agrees with the diagnostic: the defect sent fighters to the doctrine, and the doctrine did not walk them into rocks on these fights.

## ROUND E, RESULT (2026-11-26): THE FIXED FOLLOWING FIELD WINS -- narrowly (p 0.047)

**DEV** (3901-3930, 120 pairs): all six checks passed.
- The hand-back was exact on 497,752 calls.
- There were 4,245 builds in FX, each centred exactly on the ship.
- 267 empty-lane builds fell back, and no build was left without a goal (check 6).
- DEV was committed before any HELD seed was flown.

**HELD** (4001-4090 x 4 kinds, 360 pairs; flown once, the files committed before the read; `brain/rig-results/rock-nav/heldE-report.json`). SAME SCENARIOS and EVERY FIGHT ENDS passed.

| | L (lane, built once) | FX (fixed following field) |
|---|---|---|
| all rock strikes | 143 | 121 |
| before arriving | 20 | 14 |
| after arriving | 123 | 107 |
| arrived | 2757 | 2771 |
| shot before arriving | 95 | 93 |
| mean damage on the ship | 252.7 | 270.8 |
| ship destroyed | 1 | 0 |
| doctrine fallbacks | 77,991 | 16,171 |

- FX made 34.4 builds a fight. There were 481 empty-lane builds that fell back, in 51 of 360 fights.
- **V1 THE ROCKS:** FOLLOW BETTER. Following was better in 46 fights, worse in 28, tied in 286; **p 0.0474**.
- **V2 THE DAMAGE:** NO DIFFERENCE SHOWN (175 against 156, p 0.32). So it is not L BETTER.
- **Reported:**
  - Strikes before arriving: FLOOR (10 against 4).
  - Strikes after arriving: NO DIFFERENCE SHOWN (44 against 31, p 0.17).
  - Fallbacks fell by 79%.

**Against the expectations (written first):**
- FOLLOW BETTER, about 10%: it happened. NO DIFFERENCE SHOWN was my about-60% call.
- V2 not L BETTER, about 90: YES.
- Fallbacks lower by more than half, about 85: YES (79%).
- At least one empty-lane build in DEV, about 80: YES (267).

**WHAT THIS MEANS, AND HOW MUCH WEIGHT IT TAKES.**
- With the empty-lane defect fixed, re-centring the field on the drifting ship lowers the rock losses by about 15% (143 to 121).
- The verdict line is cleared by a hair: p 0.047 against 0.05, on the fifth paired round of this series. Neither part alone (before or after arriving) shows a difference.
- **Read it as SUPPORTED BUT WEAK.** I did not expect it (about 10%). Round C's null was measured with the defect.
- The price is about 34 field builds a fight, about 12 s of CPU in the sandbox. That is cheap in a study, and perhaps not on a page that rebuilds it live.
- **Nothing is replaced:** the registration replaced nothing, and the shipped layer (the page, Rounds B and D) stays the lane built once.
- A replication on fresh seeds, registered with this result as its expectation, is filed (backlog rock-nav-follow-replicate) before any default changes.

# ROUND F -- the replication of Round E (Keith 2026-11-26: "lets keep going and do the next round"; backlog rock-nav-follow-replicate; REGISTERED 2026-11-26, before any code for it and before any of its seeds is flown)

## Why
Round E's FOLLOW BETTER cleared its line by a hair (p 0.0474), on the fifth paired round of the series, against my registered expectation of about 10%. Before the default layer or the page follows the ship, the result must show again on seeds it has never seen.

## The round: Round E's, word for word
* **Arms:** L (the lane built once) and FX (the fixed following field, every 60 ticks), on the library as it stands at this registration (the empty-lane fix in).
* **DEV checks:** Round E's six.
* **V1 / V2 and the four bottom lines:** Round E's.
* **No design survey:** the design is Round E's, and nothing is chosen.

## SETS
* DEV: 4101-4130 x 4 kinds, checks only.
* HELD: 4201-4290 x 4 kinds, flown once.
* Gate seeds 41-50.

## THE REPLICATION LINE (added; it moves nothing in Round E's verdict)
* V1 FOLLOW BETTER and V2 not L BETTER: `ROUND E REPLICATES`.
* Otherwise: `ROUND E DOES NOT REPLICATE (<V1's verdict>)`.
* Only REPLICATES lets backlog rock-nav-follow-replicate propose moving the page or the default to the following field. That move, with its build cost on the page measured, is then a step of its own.

## Expectations, recorded before any code
* Round E's effect as the stated expectation: about 15% fewer rock strikes under FX (143 to 121).
* FX's total strikes lower than L's: about 70%.
* ROUND E REPLICATES (FOLLOW BETTER at p <= 0.05 again): about 35%. A result that cleared at p 0.047 is about even odds to clear again at the same size if its effect is real, and it may not be.
* V2 not L BETTER: about 90%.

## What will be built
* Arm sets and the modes devF, devF-read, heldF and heldF-read in tools/ship/rockNavStudy*.mjs.
* readHeldF: Round E's reading plus the replication line.
* Gate rows and sabotages.

## ROUND F, RESULT (2026-11-26): ROUND E DOES NOT REPLICATE (NO DIFFERENCE SHOWN)

**DEV** (4101-4130, 120 pairs): all six checks passed.
- The hand-back was exact on 510,894 calls.
- There were 3,920 builds in FX, each centred exactly on the ship.
- 127 empty-lane builds fell back, and no build was left without a goal.
- DEV was committed before any HELD seed was flown.

**HELD** (4201-4290 x 4 kinds, 360 pairs; flown once, the files committed before the read; `brain/rig-results/rock-nav/heldF-report.json`). SAME SCENARIOS and EVERY FIGHT ENDS passed.

| | L (lane, built once) | FX (fixed following field) |
|---|---|---|
| all rock strikes | 161 | 163 |
| before arriving | 17 | 15 |
| after arriving | 144 | 148 |
| arrived | 2768 | 2792 |
| shot before arriving | 89 | 71 |
| mean damage on the ship | 255.0 | 263.0 |
| doctrine fallbacks | 81,837 | 16,750 |

- FX made 34.4 builds a fight. There were 377 empty-lane builds that fell back, in 41 of 360 fights.
- **V1 THE ROCKS:** NO DIFFERENCE SHOWN. Following was better in 44 fights, worse in 49, tied in 267; p 0.68.
- **V2 THE DAMAGE:** NO DIFFERENCE SHOWN (177 against 149, p 0.13).
- **BOTTOM LINE:** THE FIXED FOLLOWING FIELD DOES NOT WIN. **THE REPLICATION: ROUND E DOES NOT REPLICATE.**

**Against the expectations (written first):**
- FX's total lower, about 70: NO (163 against 161).
- REPLICATES, about 35: NO.
- V2 not L BETTER, about 90: YES.

**WHAT THE THREE FOLLOWING-FIELD ROUNDS MEAN TOGETHER** (C with the defect, E and F with it fixed; each on its own fresh 360 pairs):

| round | L strikes | following strikes | fights better / worse | p |
|---|---|---|---|---|
| C | 147 | 141 | 47 / 48 | 1.0 |
| E | 143 | 121 | 46 / 28 | 0.047 |
| F | 161 | 163 | 44 / 49 | 0.68 |

- Taken together, a field that follows the ship does not lower the rock losses. Round E's win is best read as the chance a series of paired rounds will throw up once.
- The fallbacks it removes (by about 80%) do not cost fighters, which is what the DIAGNOSTIC said: they fall where the doctrine does no harm.
- **The layer stays the lane field built once.** That is Round B's, with Round D's cap as the page's option.
- The following field stays in brain/spaceNav.mjs (followingField, with the empty-lane fix) for whoever has a reason beyond rock losses.
- This line of rounds is closed.

# ROUND G -- the layer against STRONG gunners: which cap, if any? (Keith 2026-11-29: "lets do 2, rock nav against strong gunners"; REGISTERED 2026-11-29, before any code for it and before any of its seeds is flown)

## Why
- Every rock nav round flew regular gunners.
- Round D put the space doctrine's cap 12 on the layer and it won there.
- The space doctrine's Round 3 then found that cap 12 LOSES against ace and perfect gunners (its fighters die before they strafe), and that 20 wins there in open space.
- Does the layer, in the rock field, want cap 12, cap 20 or no cap against strong gunners?

## What is already known, said first
The design survey flew throwaway space seeds 9990097-9990108 (48 fights a preset, in no set; a scratch script, never committed), 24 rocks, the lane field:

| preset | arm | rock strikes (before / after arriving) | shot before arriving | arrived | mean R | fights with R > 0 |
|---|---|---|---|---|---|---|
| ace | doctrine | 55 (34 / 21) | 164 | 186 | 3.4 | 4 |
| ace | L (lane, no cap) | 2 (0 / 2) | 240 | 144 | 12.4 | 12 |
| ace | L12 | 0 | 352 | 32 | 0.8 | 1 |
| ace | L20 | 1 (1 / 0) | 263 | 120 | 12.0 | 14 |
| perfect | doctrine | 50 (34 / 16) | 210 | 140 | 3.4 | 5 |
| perfect | L | 0 | 300 | 84 | 7.1 | 8 |
| perfect | L12 | 0 | 380 | 4 | 0.0 | 0 |
| perfect | L20 | 0 | 332 | 52 | 0.8 | 2 |

- Against strong gunners the layer still removes almost every rock loss, but the gunners kill most fighters before the rocks can.
- So rock strikes are no longer the question; R is.
- In the survey, cap 12 is ruinous (almost no fighter arrives); cap 20 adds nothing under ace and costs under perfect; and no cap does best.

## The arms (battleshipFight.build with gunners = the preset, rocks 24; brain/spaceNav.mjs as shipped; nothing edited)
* **D:** today's doctrine, no pilot (reported only).
* **L:** Round B's layer: navPilot on the lane field built once.
* **L12:** L with capThrust at 12 (Round D's LC rule, as the page's cap box flies it).
* **L20:** L with capThrust at 20.

## SETS
* DEV: space seeds 5001-5030 x 4 kinds x {ace, perfect}, checks only.
* HELD: 5101-5220 (120 seeds) x 4 kinds x {ace, perfect}, flown once. 120 seeds because R ties at 0 in most fights against strong gunners: Round 4 failed its floor at 60.

## DEV: checks only (a failure stops the round)
1. **SAME FIELD:** the four arms of a fight fly identical rocks and starts.
2. **THE CAP IS APPLIED:** in L12 and L20, decisions at or over the cap exist, and at every one the arena recorded thrust 0. L and D are never cut by a cap.
3. **EVERY FIGHT ENDS.**

## HELD: the verdict, per preset, on R (adaptiveCapStudy.verdictOf: the exact sign test, FLOOR_MIN 20, alpha 0.05)
* **Q1, ROUND D'S CAP AGAINST STRONG GUNNERS:** L12 against L.
  * HURTS if L BETTER under either preset; HELPS if L12 BETTER under both; otherwise NOT SHOWN.
* **Q2, CAP 20:** L20 against L, by the same rule.
* **BOTTOM LINE:** `AGAINST STRONG GUNNERS: CAP 12 <HURTS|HELPS|NOT SHOWN>; CAP 20 <HURTS|HELPS|NOT SHOWN>`.
* **Reported, not weighed:**
  * rock strikes (before and after arriving), shot before arriving and arrivals, for every arm;
  * the layer against the doctrine (L against D) on R and on rock strikes;
  * mean R and the fights with R > 0.

## Expectations, recorded before any code
* Q1 HURTS: about 90%. Cap 12 lets almost nobody arrive.
* Q2: NOT SHOWN about 50%, HURTS about 35%, HELPS about 15%.
* L BETTER than D on R under ace: about 80% (reported).

## What will be built
* tools/ship/rockNavStrongStudy.mjs (the arms, the checks, the verdict; adaptiveCapStudy's verdictOf).
* tools/ship/rockNavStrongStudyCmd.mjs (export-free; modes dev, dev-read, held, held-read; results in brain/rig-results/rock-nav-strong/).
* tools/ship/rockNavStrongStudy-selfcheck.mjs, with a mutation pass.

## ROUND G, RESULT (2026-11-29): AGAINST STRONG GUNNERS: CAP 12 HURTS; CAP 20 NOT SHOWN

**DEV** (5001-5030, 240 fights x 4 arms; checks only; read once): all three checks passed.
- SAME FIELD.
- THE CAP IS APPLIED: 523,625 decisions at or over a cap, none with thrust.
- EVERY FIGHT ENDS.
- DEV was committed before any HELD seed was flown.

**HELD** (5101-5220, 120 seeds x 4 kinds x ace and perfect x 4 arms; flown once, the files committed before the read; `brain/rig-results/rock-nav-strong/held-report.json`). SAME SCENARIOS and EVERY FIGHT ENDS passed.

| preset | arm | mean R | fights with R > 0 | rock strikes (before / after) | shot before arriving | arrived |
|---|---|---|---|---|---|---|
| ace | D | 6.71 | 65 | 534 (336 / 198) | 1663 | 1841 |
| ace | L | 8.37 | 84 | 42 (13 / 29) | 2439 | 1388 |
| ace | L12 | 3.49 | 14 | 16 (9 / 7) | 3632 | 199 |
| ace | L20 | 9.04 | 78 | 37 (13 / 24) | 2712 | 1115 |
| perfect | D | 3.08 | 35 | 467 (315 / 152) | 2242 | 1283 |
| perfect | L | 2.23 | 29 | 20 (8 / 12) | 3100 | 732 |
| perfect | L12 | 1.52 | 6 | 9 (6 / 3) | 3794 | 40 |
| perfect | L20 | 2.53 | 23 | 18 (9 / 9) | 3344 | 487 |

- **Q1, ROUND D'S CAP 12: HURTS.**
  - L BETTER under ace (78 fights against 11) and under perfect (27 against 4).
  - With the cap at 12 almost no fighter reaches the ship: 199 of 3,840 under ace, 40 under perfect.
- **Q2, CAP 20: NOT SHOWN.** NO DIFFERENCE under ace (45 against 53, p 0.48) and under perfect (17 against 17).
- **Reported, the layer against the doctrine:** NO DIFFERENCE on R under either preset (ace 72 against 59, perfect 27 against 32).
  - The layer still cuts the rock losses by more than ten times (534 to 42 under ace, 467 to 20 under perfect).
  - But the fighters it saves from the rocks die to the gunners instead: shot before arriving, 1663 to 2439 under ace.

**Against the expectations (written first):**
- Q1 HURTS, about 90: YES.
- Q2 NOT SHOWN, about 50: YES.
- L better than D on R under ace, about 80: NO. No difference, because the gunners take what the rocks no longer do.

**WHAT THIS MEANS.**
- **Against strong gunners, the cap 12 that Round D showed best against regular ones is ruinous.** The page's cap 12 box is right against regular gunners and wrong against ace and perfect.
- The page's signal cap box (2026-11-29) is the measured answer for not knowing the opposition. With the layer, it chooses 20 against strong gunners: on the page gate's fixture, bow seed 1, ace, it read 60 damage by 4 s.
- **Cap 20 neither helps nor hurts the layer here.** No cap does as well.
- **The layer's own gain is the rock losses, not the attack's R.** Against strong gunners the fighters it routes round the rocks still die before they reach the ship.
- The next lever against strong gunners is the approach's exposure to the guns (time in their reach), not the rocks.

## THE FIRST RIG STUDY JOB (2026-11-29): rock-nav-c-dev-replay on v4936, rig against cloud

Backlog `rig-study-replay-first`. The rig ran the study through the Brain Job Repo Report Runner at main 53681ece7b (v4936):
- 4 parts, all exiting 0;
- 2,006 s, on Windows, Node 24.17, 8 cores.

Its report is `brain/rig-results/rock-nav/replay-c-v4936/rig-report.json`.

**The rig's verdict, DIFFERS, is not a rig-against-cloud difference.**
- The record it is compared with, Round C's DEV, was flown BEFORE Round E's empty-lane fix to `brain/spaceNav.mjs`.
- The cloud's own replay after the fix (ROUND E, BUILT, above) already read DIFFERS: 226 of 240 rows unchanged, every changed row an arm F fight that met an empty lane.
- The rig's report also has 226 of 240 unchanged.

**The same study was run again in this cloud session at the same commit** (a detached worktree of 53681ece7b; 592 s on 4 cores, Linux, Node 22.23). Its report is `cloud-report.json` beside the rig's.

**The two reports agree, file for file:**

| file | rows the same (rig and cloud) | first difference (rig and cloud) |
|---|---|---|
| devC-1of4 | 49 of 60 | row 3 (seed 3502, bow, arm F): drift, probe, t |
| devC-2of4 | 58 of 60 | row 37 (seed 3519, beam, arm F): drift, probe |
| devC-3of4 | 60 of 60 | IDENTICAL |
| devC-4of4 | 59 of 60 | row 55 (seed 3528, swarm, arm F): R, damageOnShip, drift, probe, t |

The fields added since the record are the same in both.

**What this shows.** The rig and the cloud agree on which rows match the record and on the fields of each file's first difference. That is consistent with the two computing the same flights, on different operating systems, Node versions and CPUs.

**What it does not show.**
- It does NOT compare the rig's flights with the cloud's row for row. The upload carried the report only.
- The 14 changed rows past each file's first difference are compared with the record, not with each other.
- The direct test is the rig's produced files: `rig-out/rock-nav-c-dev-replay--devC-*of4.json`, which the runner writes beside the report, compared byte for byte (timing fields aside) with the cloud's. The cloud's are kept for that. A replay of a record flown on unchanged code would also be cleaner than Round C's, whose record predates a fix.

**ROW FOR ROW (2026-11-29, the rig's produced files uploaded): THE RIG AND THE CLOUD FLY THE SAME BITS.**
- The comparison covers all four produced files from each side (`rig-devC-*of4.json` and `cloud-devC-*of4.json` beside the reports), every field of every row: **240 of 240 rows identical.**
- That includes:
  - the 14 rows that differ from Round C's record;
  - the six probe fields the record never had;
  - each file's head.
- The only fields that differ are the timing fields the study already ignores: `seconds` (4 files) and `probe.buildMs` (120 rows).
- The two sides differ in operating system (Windows against Linux), Node (24.17 against 22.23) and CPU. So the rounds flown on the rig and in the cloud compute the same flights.

## THE GUN-EXPOSURE SURVEY (2026-11-29; backlog `rock-nav-gun-exposure`): written before it is flown

Keith, 2026-11-29: "do item 1". Round G found that against strong gunners the layer saves fighters from the rocks only for the guns to take them. This survey asks whether a lane that weighs the guns can do better, before any round is registered.

**SEEDS.** Throwaway space seeds 9990109-9990120: 12 seeds x 4 kinds, under ace and perfect, 24 rocks. They are in no set and are spent by this survey. The prototype is scratch and never committed.

**ARMS.**
- **D:** the doctrine.
- **L:** Round B's lane layer, as shipped.
- **LG2 and LG8:** L's field with every step's cost weighted by the guns that can bear on the cell stepped into: cost = length x (1 + k x s / 13), with k = 2 and 8.
  - s is the number of the ship's 13 gun seats whose arc (`gunSeats.inArc`, from the seat's mount) contains the direction to the cell's centre. Only cells within the gunners' 600 reach count.
  - It is read in the ship's frame at the field's build, the same moment the lane is built.
  - Below the deck the 3 main turrets cannot bear (pitch at least -0.05), so the cost there is lower.

**MEASURES, per arm and preset:**
- mean R and fights with R > 0;
- fighters shot before arriving, arriving, and rock strikes;
- the mean seconds a fighter spends inside 600 of the ship before it arrives or is lost;
- the mean seat count bearing on it over those seconds.

**THE BAR, fixed now.** A round is registered only for a variant that, on this survey and against L:
- cuts the fighters shot before arriving by at least 10 % under BOTH presets;
- and has a mean R at least L's under both.

Otherwise no round is registered, and the survey says what the guns' exposure is.

## THE GUN-EXPOSURE SURVEY, RESULT (2026-11-29): THE BAR IS NOT MET; NO ROUND IS REGISTERED

There were 384 fights (12 seeds x 4 kinds x 2 presets x 4 arms; throwaway seeds 9990109-9990120, now spent). The prototype was scratch.

| preset | arm | mean R | R > 0 | shot before arriving | arrived | rock strikes before arriving | seconds in reach a fighter | seats bearing |
|---|---|---|---|---|---|---|---|---|
| ace | D | 10.50 | 12/48 | 168 | 184 | 32 | 12.60 | 6.01 |
| ace | L | 3.75 | 6/48 | 239 | 144 | 1 | 13.44 | 5.99 |
| ace | LG2 | 4.13 | 4/48 | 229 | 153 | 2 | 13.53 | 5.96 |
| ace | LG8 | 4.50 | 5/48 | 230 | 153 | 1 | 13.60 | 5.95 |
| perfect | D | 3.00 | 4/48 | 221 | 133 | 30 | 11.79 | 5.99 |
| perfect | L | 1.13 | 2/48 | 309 | 75 | 0 | 12.43 | 5.98 |
| perfect | LG2 | 5.63 | 2/48 | 302 | 82 | 0 | 12.47 | 5.96 |
| perfect | LG8 | 3.38 | 2/48 | 300 | 84 | 0 | 12.54 | 5.96 |

**Against the bar** (at least 10 % fewer shot before arriving than L under both presets, and R at least L's):
- **LG2:** 4.2 % fewer under ace, 2.3 % under perfect.
- **LG8:** 3.8 % fewer under ace, 2.9 % under perfect.

**Neither is close, so no round is registered.** The R columns are 48 fights each and mostly zeros; they are not read.

**What the survey says.**
- **Weighting the lane by the seats that bear on it barely moves the route.**
  - A fighter in reach has about 6 of the 13 seats on it whatever the arm (5.95 to 6.01).
  - The fight kinds bring the fighters in near the ship's equator, where the flank mounts, both deck and keel mounts and the main turrets all bear.
  - The sector below the keel, which the main turrets cannot reach, costs more path to get into than it saves.
- **The layer's extra losses are not mostly extra time under the guns.**
  - A layer fighter spends 13.4 s in reach under ace against the doctrine's 12.6 s: 7 % more.
  - But it is lost before arriving far more often: 240 (shot or struck) against 200 under ace (20 % more), and 309 against 251 under perfect (23 % more).
  - So the guns hit a layer fighter more often per second in reach.
- **One reading, NOT tested here:** the lane sends each fighter on a straight, steady run toward a clear-line goal, which a leading gunner tracks well; the doctrine's approach may not be so steady.
  - That is the next thing to measure: hits per second in reach, and the fighters' heading and speed changes while in reach, under both arms.

**Status:** backlog `rock-nav-gun-exposure` stays OPEN, with the survey's answer and that measurement as its next step.

## THE HITS-PER-SECOND MEASUREMENT (2026-11-29; backlog `rock-nav-gun-exposure`): written before it is flown

Keith, 2026-11-29: "lets do the hits per second measurement next". The survey above found that the layer loses 20-23 % more fighters before arriving for only 7 % more seconds in reach. Its untested reading was that the lane's straight, steady run is easier for a leading gunner. This measures it. It is a measurement, not a round.

**SEEDS.** Throwaway space seeds 9990121-9990132 (12 x 4 kinds), under ace and perfect, 24 rocks. They are in no set and spent here. The prototype is scratch.

**ARMS.** D (the doctrine) and L (the lane layer as shipped).

**IN REACH** means a fighter not yet arrived or lost, between 220 (the strafe range) and 600 (the gunners' reach) of the ship.

**MEASURES, per arm and preset, over every fighter tick in reach:**
- seconds in reach per fighter;
- hits taken in reach (the arena's hit events on that fighter), and **hits per second in reach**;
- mean speed;
- mean turn rate: the angle between the velocity at one tick and the next, per second;
- mean lateral acceleration: the part of the acceleration across the line of sight from the ship;
- the share of in-reach ticks that are steady: turn rate under 5 degrees a second.

**THE READING, fixed now.**
- **"THE LANE'S RUN IS EASIER TO HIT" is SUPPORTED** if both hold under both presets:
  - L's hits per second in reach exceed D's by at least 10 %;
  - and L's mean lateral acceleration is below D's.
- **If hits per second differ but the lateral acceleration does not order the same way,** the measurement says which measures separate the arms, and the cause is left open.
- **If hits per second do not differ by 10 %,** the survey's extra losses come from elsewhere: the measurement says so and names where the counts differ (shots on the ship's side, hits before 600, the kinds).

## THE HITS-PER-SECOND MEASUREMENT, RESULT (2026-11-29): THE LANE IS HIT MORE PER SECOND, BUT NOT FOR BEING STEADIER

There were 192 fights (12 seeds x 4 kinds x 2 presets x 2 arms; throwaway seeds 9990121-9990132, now spent). The prototype was scratch.

| preset | arm | s in reach a fighter | hits in reach | hits a second | speed | turn, deg/s | lateral acc. | steady ticks | shot | struck | arrived |
|---|---|---|---|---|---|---|---|---|---|---|---|
| ace | D | 12.52 | 2,096 | 0.436 | 13.4 | 0.63 | 0.32 | 100.0 % | 186 | 26 | 172 |
| ace | L | 13.88 | 2,683 | 0.503 | 12.4 | 1.37 | 0.48 | 92.4 % | 244 | 0 | 140 |
| perfect | D | 11.91 | 2,445 | 0.535 | 13.0 | 0.66 | 0.31 | 100.0 % | 236 | 26 | 122 |
| perfect | L | 12.83 | 3,132 | 0.636 | 12.0 | 1.44 | 0.49 | 92.1 % | 309 | 0 | 75 |

No fighter was hit before it came within 600.

**THE READING (fixed first): hits per second differ, but the lateral acceleration does not order the same way.**
- **L's hits per second exceed D's by 15 % under ace and 19 % under perfect,** past the 10 % line under both.
- **L's lateral acceleration is ABOVE D's** (0.48 against 0.32, 0.49 against 0.31), not below.
- So "the lane's run is easier to hit" is NOT supported in the form it was guessed: the doctrine's approach is the steady one. It flies dead straight in reach (every tick under 5 degrees a second); the lane turns and weaves.

**The measures that separate the arms:**
- **Speed:** L is 7 % slower under ace and 8 % under perfect.
- **Turn rate and lateral acceleration:** L about twice and 1.5 times D's.
- **Seconds in reach:** L 11 % and 8 % longer.
- **Hits per second:** L 15 % and 19 % higher.

**What it suggests, NOT tested here:**
- A slower fighter needs a smaller lead and gives the gunners' fit a slower target. The layer's ~1 unit a second less in reach is the plainest candidate for its higher hit rate, and also lengthens its time in reach.
- The layer's turns are small (about 1.4 degrees a second), too small to spoil a leading gunner's aim. They cost it speed without buying evasion.
- A second candidate is where in reach the time is spent: hits per second by range band was not measured.

**Status:** backlog `rock-nav-gun-exposure` stays OPEN. Its next step is a variant that keeps the lane's path but not its lost speed, measured on hits per second and fighters shot before arriving, with its bar fixed first. Before that, a cheap check: hits per second by range band, to see whether the slower speed or a closer path carries the rate.

## THE RANGE-BAND CHECK (2026-11-29; backlog `rock-nav-gun-exposure`): written before it is flown

Keith, 2026-11-29: "lets do the hits by range band check next". The layer is hit 15-19 % more per second in reach and is 7-8 % slower there. This asks whether that rate is carried by something the layer does in every band (its speed) or by where its time is spent (a path that lingers closer in).

**SEEDS.** Throwaway space seeds 9990133-9990144 (12 x 4 kinds), under ace and perfect, 24 rocks. They are in no set and spent here. The prototype is the scratch one of the measurement above, cut into bands.

**ARMS.** D and L.

**BANDS** (distance from the ship, a fighter not yet arrived or lost): 220-300, 300-400, 400-500, 500-600.

**MEASURES, per arm, preset and band:**
- seconds per fighter;
- hits;
- hits per second;
- mean speed;
- the share of the arm's in-reach seconds spent in the band.

**THE READING, fixed now.**
- **"THE RATE IS PER BAND"** (speed or anything else the layer does wherever it is): L's hits per second exceed D's by at least 10 % in at least 3 of the 4 bands, under both presets.
- **"THE PATH CARRIES IT":** L's hits per second are within 10 % of D's in at least 3 of the 4 bands under both presets, AND L spends a larger share of its in-reach time in the two inner bands (220-400) than D under both.
- **Otherwise MIXED,** naming which bands differ.

## THE RANGE-BAND CHECK, RESULT (2026-11-29): MIXED -- THE LAYER'S EXTRA HIT RATE IS IN THE LAST 80 UNITS

There were 192 fights (12 seeds x 4 kinds x 2 presets x 2 arms; throwaway seeds 9990133-9990144, now spent). The prototype was scratch.

**A flaw in the plan, said first:** the 500-600 band is EMPTY under both arms (0 seconds), because the fighters start inside 500. Only three bands carry data, so "3 of the 4 bands" is read as "the bands with data".

| preset | band | D hits/s | L hits/s | L against D | D speed | L speed | D share of in-reach time | L share |
|---|---|---|---|---|---|---|---|---|
| ace | 220-300 | 1.164 | 1.506 | **+29 %** | 25.4 | 23.3 | 16.7 % | 17.9 % |
| ace | 300-400 | 0.422 | 0.452 | +7 % | 13.4 | 12.9 | 50.8 % | 51.5 % |
| ace | 400-500 | 0.037 | 0.033 | -11 % | 7.5 | 7.6 | 32.4 % | 30.7 % |
| perfect | 220-300 | 1.619 | 2.251 | **+39 %** | 25.7 | 23.8 | 13.8 % | 13.5 % |
| perfect | 300-400 | 0.586 | 0.643 | +10 % (9.7) | 13.3 | 12.9 | 51.8 % | 53.1 % |
| perfect | 400-500 | 0.054 | 0.056 | +4 % | 7.5 | 7.6 | 34.4 % | 33.4 % |

All in reach: D 0.421 / L 0.512 hits a second under ace, 0.545 / 0.664 under perfect.

**THE READING (fixed first): MIXED.**
- **Not per band:** L is 10 % or more above D in only one band under ace and one under perfect, not in most.
- **Not the path:** L is within 10 % of D in only one or two bands of three, and its inner-band share is barely larger (ace 69.4 against 67.5 %, perfect 66.6 against 65.6 %).
- **The difference is in the innermost band, 220-300,** the last 80 units before the strafe range:
  - L is hit 29 % (ace) and 39 % (perfect) more per second there.
  - That band alone carries 454 of L's 616 extra hits under ace and 433 of 681 under perfect.
  - It is also where the fighters sprint (about 25 units a second against about 13 further out), and where **L is 8 % slower** (23.3 against 25.4, 23.8 against 25.7).
  - Further out both arms fly at the same speed (7.5-7.6 in 400-500, 12.9-13.4 in 300-400) and are hit at about the same rate.

**What it says.**
- The layer's extra losses happen in the final run-in, where it closes slower than the doctrine's sprint.
- In the middle and outer bands the two are flown and hit alike.
- **A variant worth surveying next:** the lane's path, but at the doctrine's run-in speed inside 300, or the doctrine's sprint taken over once a lane fighter is inside 300 with a clear line. Its bar is to be fixed before it is flown.
- Not tested here: why the layer is slower there. Its aim points within the lane's goal zone are the likely place.

## THE RUN-IN SPRINT SURVEY (2026-11-29; backlog `rock-nav-gun-exposure`): written before it is flown

Keith, 2026-11-29: "lets do the run-in sprint survey next". The band check put the layer's extra hits in 220-300, where it runs in 8 % slower than the doctrine.

**The likely cause, read from `brain/spaceNav.mjs` (not measured):**
- Outside the strafe range the layer steers at a fixed aim point with zero velocity (`AP.decide(body, { pos: aim, vel: [0, 0, 0] })`), so the autopilot closes on it as on a point to stop at.
- The doctrine steers at the ship and sprints.
- Inside 220 the layer already hands every fighter back to the doctrine.

**SEEDS.** Throwaway space seeds 9990145-9990156 (12 x 4 kinds), under ace and perfect, 24 rocks. They are in no set and spent here. The prototype is scratch.

**ARMS.**
- **D:** the doctrine.
- **L:** the lane layer as shipped.
- **S300 and S400:** L, but a fighter within 300 (or 400) of the ship whose straight line to the ship is clear of the field's blocked cells (`lineClear`, the lane's own test) is handed to the doctrine early. The lane still brings it to a clear line; the doctrine's sprint takes the run-in.

**MEASURES, per arm and preset:**
- mean R;
- shot before arriving;
- rock strikes before and after arriving;
- arrived;
- hits a second and mean speed in 220-300.

**THE BAR, fixed now.** A round is registered only for a variant that, under BOTH presets, does all three:
- has at least 10 % fewer fighters shot before arriving than L;
- keeps the layer's rock gain: all rock strikes at most half of D's;
- has a mean R at least L's.

Otherwise no round.

## THE RUN-IN SPRINT SURVEY, RESULT (2026-11-29): THE BAR IS NOT MET; THE CAUSE GUESSED FROM THE CODE WAS WRONG

There were 384 fights (12 seeds x 4 kinds x 2 presets x 4 arms; throwaway seeds 9990145-9990156, now spent). The prototype was scratch.

| preset | arm | mean R | R > 0 | shot before arriving | rock strikes (before + after) | arrived | 220-300 hits/s | 220-300 speed | calls handed back early |
|---|---|---|---|---|---|---|---|---|---|
| ace | D | 3.75 | 4/48 | 177 | 24 + 22 = 46 | 183 | 1.330 | 26.0 | - |
| ace | L | 6.38 | 8/48 | 235 | 0 + 3 = 3 | 149 | 1.533 | 23.5 | - |
| ace | S300 | 8.63 | 11/48 | 233 | 0 + 2 = 2 | 151 | 1.520 | 23.7 | 13,517 |
| ace | S400 | 13.88 | 13/48 | 231 | 0 + 2 = 2 | 153 | 1.479 | 23.7 | 31,830 |
| perfect | D | 0.00 | 0/48 | 253 | 24 + 14 = 38 | 107 | 1.922 | 26.5 | - |
| perfect | L | 3.00 | 3/48 | 317 | 0 + 1 = 1 | 67 | 2.190 | 24.0 | - |
| perfect | S300 | 3.00 | 4/48 | 314 | 0 + 1 = 1 | 70 | 2.184 | 24.1 | 7,549 |
| perfect | S400 | 3.00 | 5/48 | 312 | 0 + 1 = 1 | 72 | 2.187 | 24.1 | 24,340 |

**Against the bar:**
- **S300:** 0.9 % fewer shot under ace, 0.9 % under perfect.
- **S400:** 1.7 % and 1.6 %.

The rock gain holds (1-2 strikes against D's 38-46), but neither variant comes near 10 % fewer shot. **No round is registered.** The R columns are mostly zeros on 48 fights and are not read.

**What it says.**
- **The early hand-back happens** (thousands of calls) **but does not bring back the doctrine's speed.**
  - In 220-300 the handed-back fighters run at 23.7 and 24.1, the same as the layer (23.5, 24.0), against the doctrine's 26.0 and 26.5.
  - So the zero-velocity aim point is NOT why the layer runs in slower. Its fighters reach the run-in already slower, or pointed off the ship, and the doctrine cannot make up the speed in the distance left.
  - The layer's turns further out (twice the doctrine's turn rate, the measurement above) are the likely place it is lost. That is not measured.
- **The next measurement, if the line continues:** each fighter's speed, and the angle between its velocity and its line to the ship, as it crosses 400 and 300, under both arms. That says whether the speed is lost to the turns or never gained.

## THE SPEED-AND-ANGLE MEASUREMENT (2026-11-29; backlog `rock-nav-gun-exposure`): written before it is flown

Keith, 2026-11-29: "lets do the speed and angle at 400 and 300 measurement next". The sprint survey found that the layer's fighters reach the run-in slower and the doctrine cannot make it up. This asks whether that speed is lost to the layer's turns or never gained.

**SEEDS.** Throwaway space seeds 9990157-9990168 (12 x 4 kinds), under ace and perfect, 24 rocks. They are in no set and spent here. The prototype is scratch.

**ARMS.** D and L.

**MEASURED ON EACH FIGHTER'S FIRST INWARD CROSSING OF 400 AND OF 300** (those that get there):
- speed;
- the angle between its velocity and its line to the ship (0 = flying straight at it);
- its closing speed (the part of the velocity along that line);
- the seconds since the fight began;
- between the two crossings, the path flown over the 100 units closed (1 = straight in).

**THE READING, fixed now** (on the means, under both presets):
- **"LOST TO THE TURNS":** at 400 or at 300, L's angle exceeds D's by at least 5 degrees AND L's closing speed is at least 5 % below D's.
- **"NEVER GAINED":** at 400, L's angle is within 5 degrees of D's but its speed is at least 5 % below D's.
- **Otherwise, the numbers are reported and the cause left open.**

## THE SPEED-AND-ANGLE MEASUREMENT, RESULT (2026-11-29): LOST TO THE TURNS -- THE LAYER RUNS IN ABOUT 25 DEGREES OFF THE SHIP

There were 192 fights (12 seeds x 4 kinds x 2 presets x 2 arms; throwaway seeds 9990157-9990168, now spent). The prototype was scratch.

| preset | arm | at 400: speed / angle / closing | at 300: speed / angle / closing | path flown per 100 units closed, 400 to 300 |
|---|---|---|---|---|
| ace | D | 13.56 / 7.3 deg / 13.44 | 22.73 / 10.6 deg / 22.34 | 1.011 |
| ace | L | 13.78 / 17.1 deg / 13.03 | 21.92 / 24.9 deg / 19.58 | 1.088 |
| perfect | D | 13.56 / 7.3 deg / 13.44 | 22.97 / 10.6 deg / 22.58 | 1.011 |
| perfect | L | 13.78 / 17.1 deg / 13.03 | 22.38 / 25.5 deg / 19.93 | 1.091 |

- The fighters start 423 out on the mean (351 the nearest), so 242 of 384 cross 400.
- The 400 figures are the same under both presets: nothing is fired at them before 400 (the hits measurement found no hit beyond 600, and these crossings come first).
- At 300 the counts are D 308 / L 300 (ace) and D 269 / L 255 (perfect).

**THE READING (fixed first): LOST TO THE TURNS, at 300, under both presets.**
- At 300, L's angle exceeds D's by 14.3 degrees (ace) and 14.9 (perfect).
- L's closing speed is 12.4 % and 11.7 % below D's.
- At 400 the angle already differs by 9.8 degrees, but the closing speed only by 3.1 %. **"NEVER GAINED" fails:** at 400 the layer is no slower; it is in fact 1.6 % faster.

**What it says.**
- **The layer loses almost nothing in raw speed; it loses direction.**
  - Its fighters come in about 25 degrees off the line to the ship, against the doctrine's 10.
  - So they close 12 % slower and fly 9 % more path between 400 and 300 (1.09 against 1.01).
  - That fits the bands result: the extra time and extra hits are in the run-in.
- **Why, read from the design (not measured):** the lane goal is any cell within 220 with a clear line to the ship, reached by the shortest path from where the fighter is. So the lane steers each fighter to the NEAREST such cell, usually off to one side of the ship rather than straight at it.
- **The sprint survey's hand-back came too late to fix that:** by 300-400 the fighter is already flying across, and the doctrine has no room to turn it in.
- **The variant this points to, for a survey with its bar fixed first:** hand the fighter to the doctrine whenever its straight line to the ship is clear of the field's blocked cells, at any range. The layer then steers only while a rock is actually in the way, and the doctrine's straight run is kept everywhere else.

## THE CLEAR-LINE HAND-BACK SURVEY (2026-11-29; backlog `rock-nav-gun-exposure`): written before it is flown

Keith, 2026-11-29: "lets do the next round". The next step the measurements point to, a survey before any round. The speed-and-angle measurement found the layer runs in about 25 degrees off the ship and closes 12 % slower, because its lane sends each fighter to the nearest clear-line goal cell, usually off to one side. The sprint survey's hand-back inside 300-400 came too late to turn it in.

**SEEDS.** Throwaway space seeds 9990169-9990180 (12 x 4 kinds), under ace and perfect, 24 rocks. They are in no set and spent here. The prototype is scratch.

**ARMS.**
- **D:** the doctrine.
- **L:** the lane layer as shipped.
- **C:** L, but at ANY range a fighter whose straight line to the ship's centre is clear of the field's blocked cells (`lineClear`, the lane's own test) is flown by the doctrine. The layer steers only while a rock is in the way.

**MEASURES, per arm and preset:**
- mean R;
- shot before arriving;
- rock strikes before and after arriving;
- arrived;
- hits a second and mean speed in 220-300;
- at the first inward crossing of 300: the mean angle between velocity and the line to the ship, and the mean closing speed;
- the share of pilot calls handed to the doctrine.

**THE BAR, fixed now** (the sprint survey's, word for word). A round is registered only for C if, under BOTH presets, it does all three:
- has at least 10 % fewer fighters shot before arriving than L;
- keeps the layer's rock gain: all rock strikes at most half of D's;
- has a mean R at least L's.

Otherwise no round.

**EXPECTATION (written first):**
- C's angle at 300 near D's, about 80 %.
- C's rock strikes rise toward D's, past half of them, about 40 %: the doctrine steers past rocks it can see only as far as the field marks them blocked.
- The bar met, about 25 %.

## THE CLEAR-LINE HAND-BACK SURVEY, RESULT (2026-11-29): THE BAR IS NOT MET; THE RUN-IN ANGLE IS MOSTLY THE ROCKS' PRICE

There were 288 fights (12 seeds x 4 kinds x 2 presets x 3 arms; throwaway seeds 9990169-9990180, now spent). The prototype was scratch.

| preset | arm | mean R | R > 0 | shot before arriving | rock strikes (before + after) | arrived | 220-300 hits/s | 220-300 speed | calls to the doctrine | at 300: angle / closing |
|---|---|---|---|---|---|---|---|---|---|---|
| ace | D | 7.88 | 5/48 | 179 | 34 + 27 = 61 | 171 | 1.369 | 25.7 | - | 10.5 deg / 22.23 |
| ace | L | 7.17 | 5/48 | 241 | 0 + 1 = 1 | 143 | 1.440 | 22.9 | - | 24.7 deg / 19.40 |
| ace | C | 12.04 | 11/48 | 231 | 0 + 1 = 1 | 153 | 1.403 | 23.0 | 25.3 % | 23.2 deg / 19.53 |
| perfect | D | 3.38 | 5/48 | 223 | 33 + 21 = 54 | 128 | 1.682 | 25.7 | - | 10.5 deg / 22.50 |
| perfect | L | 6.79 | 4/48 | 298 | 0 + 1 = 1 | 86 | 1.950 | 23.3 | - | 24.5 deg / 19.85 |
| perfect | C | 6.42 | 2/48 | 299 | 0 + 1 = 1 | 85 | 1.975 | 23.4 | 23.4 % | 23.2 deg / 20.01 |

**Against the bar:**
- C has 4.1 % fewer shot than L under ace and 0.3 % MORE under perfect, against 10 % under both.
- It keeps the rock gain (1 strike against D's 54-61). **No round is registered.**
- The R columns are mostly zeros on 48 fights and are not read.

**Against the expectations (written first):**
- C's angle at 300 near D's, about 80: NO (23.2 against 10.5).
- C's rock strikes past half of D's, about 40: NO (1).
- The bar met, about 25: NO.

**What it says.**
- **Only about a quarter of the pilot calls find a clear straight line to the ship,** even at long range. So C is mostly the layer, and its run-in angle at 300 stays near L's.
- **The rocks lie 150-330 from the ship (the layer's design survey, above), squarely across the run-in.** A fighter that does not fly through them must come in at an angle there: the doctrine's straight 10-degree run is the run that strikes rocks (54-61 strikes here).
- **So most of the layer's 25-degree run-in, its slower closing and its extra hits in 220-300 are the price of missing the rocks,** not a flaw in how the lane picks its goal.

**Across the four steps of this line** (the seat-weighted lane, hits per second, range bands, speed and angle, the sprint, the clear-line hand-back), the layer's trade under strong gunners now reads:
- about 40 to 55 fewer fighters lost to rocks;
- for about 50 to 75 more shot before arriving, per 384 fighters;
- with no variant tried able to keep the first and cut the second by 10 %.

**Recommendation:** close `rock-nav-gun-exposure` with this as its answer, unless a new idea (not a retuning of the lane) is named.
