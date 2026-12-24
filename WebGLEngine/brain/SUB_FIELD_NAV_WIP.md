# Flow-field waypoints for the submarine (round 3 of the 2026-10-31 list; UNNUMBERED; registered BEFORE any code is written or any HELD number is read)

Keith, 2026-10-31: "do the stateful fly pilot in the tank next, and then flow-field waypoints, and the GPU batch-size crossover". Round 2 (the pilot in the tank) is closed (`brain/TANK_PILOTS_WIP.md`). This is round 3. Round 4 (GPU batch-size crossover) has its own note.

## The question

The brain's flow-field navigator (`brain/flowfieldCpu.js`, an exact multi-source Dijkstra over a cost grid, written to be a drop-in for the GPU solver `brain/flowfield.js`) turns a map and a goal into a direction at every cell. The submarine's waypoint mission (`brain/missionTask.mjs`) points the PD autopilot (`brain/autopilotSub.mjs`) straight at the active waypoint and says in its header: "Obstacles are NOT modelled". **Does feeding the autopilot the field's direction instead of the straight bearing get the vessel to a waypoint through a field of obstacles, in still water and in a current, at what cost in path length, and what does it do to the margin to the obstacles?**

This is a guidance layer. The pilot underneath is the same PD autopilot in every arm; nothing is trained.

## What is built (all new files, none of the existing gates touched)

* `brain/subFieldNav.mjs` (pure): the scenario family `navScenario(seed, kind)`, the field builder `buildField(sc)` (a 96 x 56 grid of 5 m cells over x in [-40, 440], y in [-140, 140]; a cell is BLOCKED if its centre is within a disc's radius + INFLATE of the disc's centre; free cells are height 20 (above the solver's water level of 8, so no water penalty) and blocked cells height 40, solved with `impassDh = 10` so no shortest path crosses an obstacle, exactly the maze page's use of the solver), the field's heading at a point in two readings (`cell`: the nearest cell's flow vector; `smooth`: the four surrounding cell centres' flow vectors blended bilinearly), the three guidance arms and the flight loop `fly`.
* `tools/ship/subFieldNavStudy.mjs` (+ gate): the set, the table, the verdicts of this note.
* The live Sub Aquarium tank is NOT touched (see the end).

## The scenario

A region x in [-40, 440], |y| <= 140. The vessel is the Explorer (8 m long, 0.6 m radius, 3 m/s cruise) as in the waypoint mission. It starts near x = 0..20, y in [-40, 40], heading 0 (+x), depth in [20, 30]; ONE waypoint at x in [360, 400], y in [-80, 80], depth in [15, 40]. Between them, K = 3 to 6 full-depth OBSTACLE DISCS (a rock pillar, a wreck, a net: they reach every depth; the vessel cannot pass over or under them): radius in [14, 28] m, centre x in [90, 310], |y| <= 110, at least (r + 40) m from the start and the waypoint and at least 24 m of clear water between any two discs (so a route always exists). Seeds draw all of it from `mulberry`, as the waypoint mission does.
Two kinds: `nav` (still water) and `nav-current` (the waypoint mission's current: a mean of up to 0.4 m/s on each horizontal axis with eddies of 0.05 to 0.15 m/s, and a weight error of up to 0.6%). As in the waypoint mission **the vessel knows where it is (a perfect position fix) and the obstacle map is known exactly**: both are the optimistic halves of the task, said now.
A scenario is **blocked** if the straight segment from start to waypoint passes within (r + 14) m of any disc's centre, and unblocked otherwise.

## The arms

* `straight`: the waypoint mission's guidance (`waypointTarget`): the bearing to the waypoint, the waypoint's depth, 3 m/s.
* `field-cell`: the heading of the flow vector (fx, fz) at the cell holding the vessel (fz is world y, so the heading is atan2(-fz, fx)); the waypoint's depth and 3 m/s. A zero flow (the goal cell, a blocked cell, an unreachable cell) falls back to the straight bearing.
* `field-smooth`: the same, with the flow vector blended bilinearly from the four surrounding cell centres; if the blend is empty it falls back to `field-cell`, then to the straight bearing.
The field is solved ONCE per scenario, from the waypoint's cell. It does not know the current, the vessel's turning radius (about 35 m for a quarter turn at 3 m/s, measured) or the hull.

## The flight

200 s at 30 ticks a second (`S.DT`), the Explorer on the PD autopilot, the current of the scenario, the weight error of the scenario, no slew limits (as the waypoint mission with `actuators` null). It ends: REACHED when the vessel is within 10 m on the plane and 4 m in depth of the waypoint (the waypoint mission's own rule); COLLIDED when the vessel's centre is within r + 4 m of a disc's centre (4 m is half the hull's length: the whole hull is treated as a disc of radius 4, conservative); LEFT when it is outside the region; or TIMEOUT at 200 s. Measured: reached or not, the time of arrival, the path length flown (the sum of the horizontal steps), and the MINIMUM CLEARANCE (the least distance from the vessel's centre to a disc's edge, minus 4 m, over the flight, in metres; negative means collided).

## The sets, fixed now

DEV: seeds 1 to 12 of each kind, used while building and gating; no number from them is reported as a result. HELD: seeds 101 to 160 of each kind (60 scenarios per kind, 120 in all, each flown by 3 arms = 360 flights), **read once**, by the command, after the library and its gate are done and sabotaged. Parameters (CELL 5 m, INFLATE = 10 m = 4 m half-hull + 6 m margin, heights 20 and 40, impassDh 10, SECONDS 200) are fixed here and not tuned on HELD.

## Predictions, written before the HELD set is flown

* **R1** (mechanics, expected to hold): `straight` reaches at most 25% of the BLOCKED scenarios in still water (it flies into the first disc on its line) and at least 90% of the UNBLOCKED ones.
* **R2** (THE CLAIM): at least one field arm reaches the waypoint in at least 90% of the `nav` scenarios AND at least 80% of the `nav-current` scenarios.
* **R3** (the cost): on the still-water scenarios where both `straight` and the arm reach it (the unblocked ones, in practice), the MEDIAN ratio of the arm's path length to `straight`'s is at most 1.10 for `field-smooth` and at most 1.15 for `field-cell`.
* **R4** (direction): `field-smooth`'s median minimum clearance is at least `field-cell`'s, in both kinds.
* **R5** (direction): a field arm's success is lower in current than in still water.

**VERDICT RULE.** SUPPORTED if R2 holds for some field arm AND that arm meets its R3 bound. PARTLY SUPPORTED if R2 holds for some arm and that arm misses its R3 bound (it gets there, by a longer way than it should). NOT SUPPORTED if R2 fails for both arms. R1, R4 and R5 are scored as expectations (held / missed) and do not move the verdict. Every number comes from the command; no reading is made by hand.

## What a result would not say

One hull, one autopilot, no sensors (a perfect fix and an exact map), static round obstacles, a plan-view problem (depth is held, the obstacles reach every depth), a field that does not know the current or the turning radius, a 5 m grid, 60 scenarios a kind. It would not say that the field is a good way to navigate a vessel that has to MAP the obstacles first, or that the GPU solver would do the same (it approximates the same distance field with parallel passes and is not used here).

## NOT in this round, said now

The live Sub Aquarium tank has no obstacles and no goals (its subs wander); putting discs, a goal and a field-guided sub in it needs collision and drawing code that this round does not write. The GPU solver is not run. Dynamic or moving obstacles, a turning-radius-aware planner and the current in the field are not tried.

## Amendment 1 (made BEFORE the HELD set is flown; after a first look at DEV with the registered margin)

**What was seen.** A first run of the library on the original DEV set (seeds 1 to 12 of each kind, 24 scenarios) with the registered margin of 6 m: both field arms collided in 2 or 3 of 12 scenarios of each kind, and a trace of three collisions shows why: the field turns the commanded heading by 45 degrees (cmd -0.79 rad at an actual heading of 0.0) when the vessel is already at the edge of the inflated zone, and a vessel that needs about 35 m to turn a quarter-circle at 3 m/s cannot make a 6 m margin. The registration's 6 m was a guess written before the turning radius was weighed against it; it was named in "What a result would not say" ("a field that does not know ... the turning radius"). Nothing from HELD has been read.

**What changes.** (1) The margin is swept on DEV, over MARGINS = 6, 12, 18, 24, 30, 36 m (`node tools/ship/subFieldNavStudy.mjs --sweep`), DEV widened to seeds 1 to 30 of each kind (60 scenarios) so a difference is more than one flight. **Selection rule, fixed before the sweep is run: the margin M* is the one with the highest mean success over the two field arms and the two kinds on DEV; ties go to the smaller margin.** (2) The HELD set (seeds 101 to 160, unchanged) is flown ONCE, by the command, at M* (this is the PRIMARY read, and R2 to R5 and the verdict rule apply to it unchanged) and also at the registered 6 m (a SECONDARY read, labelled "as first registered"; it can move nothing). (3) The scenario generator still guarantees a route at the registered 6 m margin; a wider margin can close a gap between discs, and the field then has NO ROUTE from the vessel's cell and the arm falls back to the straight bearing; each run records `noRoute`, and the command counts them. (4) The straight arm and the scenarios are unchanged.

**What stays.** The arms, the flight, the sets' seeds, R1 to R5 and the verdict rule are as registered. If M* is large the cost in path length (R3) is likely to rise, and that is the trade the study is for.

**The sweep's answer (from a scratch script on the DEV set; the command that reproduces it comes with the study's gate): M\* = 12 m.** DEV mean success over the two field arms and both kinds: 6 m 0.742, **12 m 0.867**, 18 m 0.808, 24 m 0.817, 30 m 0.683 (4 of 30 scenarios of each kind have no route), 36 m 0.550 (8 to 11 of 30 have none). So the primary HELD read is at 12 m and the secondary at 6 m. The remaining DEV failures at 12 m are 2 to 7 collisions in 30 for each arm and kind; nothing further is tuned.

## RESULT (2026-10-31; `node tools/ship/subFieldNavStudy.mjs --set held --write`, the HELD set read once; every flight is in `brain/subFieldNavHeld.jsonl`, 720 records): **NOT SUPPORTED** under the registered verdict rule and Amendment 1 -- field-smooth got there in 92% of still-water scenarios and in 78% of current ones (R2 asked for 90% and 80%: it missed the second by ONE scenario of 60, 47 against 48), and both field arms flew a median path 14% longer than the straight line where R3 asked for 10% (smooth) or 15% (cell)

PRIMARY read, margin 12 m (the margin the DEV sweep chose; 60 scenarios of each kind; the pilot is the PD autopilot in every arm):

| kind | arm | reached | collided | left | timed out | median path vs straight (pairs) | median least clearance |
|---|---|---|---|---|---|---|---|
| nav (still) | straight | 16/60 (27%) | 44 | 0 | 0 | - | -0.02 m |
| nav | field-cell | 43/60 (72%) | 2 | 0 | 15 | 1.14 (9) | 5.71 m |
| nav | **field-smooth** | **55/60 (92%)** | 1 | 0 | 4 | 1.14 (13) | 6.62 m |
| nav-current | straight | 11/60 (18%) | 49 | 0 | 0 | - | -0.03 m |
| nav-current | field-cell | 42/60 (70%) | 4 | 1 | 13 | 1.14 (7) | 7.70 m |
| nav-current | **field-smooth** | **47/60 (78%)** | 4 | 1 | 8 | 1.14 (9) | 7.78 m |

Straight in still water: 2 of 46 blocked scenarios, 14 of 14 unblocked. No route was missing at 12 m in any scenario.

Predictions scored: **R1 held** (blocked 2/46, unblocked 14/14). **R2 MISSED for both arms**: field-smooth 92% / 78%, field-cell 72% / 70%. **R3 missed for field-smooth** (1.14 against 1.10) **and held for field-cell** (1.14 against 1.15), which does not matter because field-cell missed R2. **R4 held** (smooth's median clearance is at least cell's in both kinds: 6.62 against 5.71 and 7.78 against 7.70, the second by a hair). **R5 held** (both arms do worse in current: cell 72 to 70, smooth 92 to 78). The verdict rule says NOT SUPPORTED because R2 failed for both; the near miss is said here and not hidden in a rounding.

SECONDARY read, the registered margin of 6 m (nothing in the verdict): field-cell 35% / 53% and field-smooth 62% / 60% reached, with 18 to 30 collisions in 60 for each arm: the guess of 6 m was wrong in the way the DEV trace showed (the field turns the heading by 45 degrees at the edge of the inflated zone and a vessel that needs about 35 m for a quarter turn cannot follow it). R5 missed there (the cell arm did better in current, 35% to 53%): the secondary read is noisier than the primary.

**What it says.**
* The brain's flow field, handed to the PD autopilot as a heading, does what the straight line cannot: it takes the vessel round the obstacles. Straight reaches the waypoint in 2 of the 46 blocked still-water scenarios; field-smooth at 12 m in 92% of all of them, with a median least clearance of 6.6 m (positive: it does not touch). It collides in 1 flight of 60 in still water and 4 of 60 in current.
* The margin matters more than the grid: 6 m collides in a third to half of the flights, 12 m in under 7%. The field does not know the turning radius; the margin is what pays for it.
* **POST HOC, not registered, not a test (the HELD set has been read and cannot confirm anything), from a throwaway script:** every one of the 40 timed-out field flights at 12 m (15 + 4 + 13 + 8) came within 25 m of the waypoint on the plane, with a median closest approach of 11 to 12 m against the 10 m capture circle -- and none was off in depth. They are near misses of the arrival rule, then circles the vessel cannot close. Counted as "reached or came within 25 m" field-smooth is 59/60 (98%) in still water and 55/60 (92%) in current, field-cell 58/60 and 55/60. Read as a hypothesis: the failures that cost the registered bar are the ARRIVAL (a heading quantised to 45 degrees weaves around the line, and a vessel with a 35 m turning radius that misses a 10 m circle by a metre cannot turn back), not the routing.
* The path is 14% longer than the straight line on the scenarios both reach (a median over 7 to 13 pairs a cell): part of that is the detour round the obstacles the straight line did not take, part is the weave of the 8-direction field. This study does not separate them.
* A saddle-point failure of the bilinear blend is pinned by the gate (a vessel dead on the line through a disc's centre: the two cells that straddle the line flow to opposite sides and their blend points at the disc); the HELD set does not say how often it bites.

**What it does not say.** The registration's list stands: a perfect fix and an exact map, static round obstacles, plan view with depth held, one hull and autopilot, a field that does not know the current. In addition: the margin was chosen on DEV and the secondary read shows the registered one failing, so the 92% is a tuned figure with one tuned parameter (a 60-scenario DEV set, six margins); 60 scenarios a kind is a 5-point step per scenario in the rates; and the post hoc paragraph is a hypothesis about arrival, nothing more.

**Correction to Amendment 1, item 3.** It said the scenario generator "still guarantees a route at the registered 6 m margin". The generator enforces no such thing: a reject-and-redraw guard that was written first never fired in 3,000 seeds and was removed as dead code. That a route exists at 6 m for every DEV and HELD seed is MEASURED, by a row of the library's gate.

**Not built, and what would be next (neither is registered).** An arrival rule (steer on the straight bearing, or on a lookahead point along the field's path, inside a radius of the waypoint, or a capture circle the vessel can hold); a smoother heading (a lookahead point on the path, or a low-pass on the commanded heading) to cut the weave; a margin that scales with the turning radius; the current in the field; the live Sub Aquarium tank (no obstacles or goals in it); the GPU solver (the CPU Dijkstra was the field here and was fast: 720 flights, the field builds included, in 11 s).

## FOLLOW-UP: THE ARRIVAL RULE (Keith, 2026-11-01: "build the arrival rule for the sub and test it"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**Why.** The round's post hoc paragraph (from a throwaway script, on the HELD set already read) says all 40 timed-out field flights came within 25 m of the waypoint with a median closest approach of 11 to 12 m against the 10 m capture circle, and none was off in depth: the field heading is quantised to 45 degrees, the vessel weaves about the line and, with a turning radius near 35 m, cannot come back for a circle it missed by a metre. That was a hypothesis about the HELD data and could confirm nothing. This follow-up tests it on scenarios nobody has looked at.

**The rule.** Inside ARRIVAL_RADIUS = 30 m of the waypoint (on the plane) a field arm stops taking the field's heading and steers on the STRAIGHT BEARING to the waypoint, the waypoint mission's own guidance. The radius is derived, not tuned: the scenario generator keeps every disc's centre at least r + 40 m from the waypoint, so every disc's edge is at least 40 m from it, and the straight segment from any point within 30 m of the waypoint to the waypoint lies inside the 30 m circle and cannot cross a disc (a 4 m half-hull and a 6 m margin fit in the remaining 10 m). The rule is stateless (a function of the vessel's position), so it cannot chatter on a latch. Two variants: `+approach` (the heading only) and `+approach+slow` (the heading, and the speed target drops from the 3 m/s cruise to ARRIVAL_SLOW = 1.5 m/s inside the radius, so the turning circle shrinks; the autopilot's planes still have authority above its 0.8 m/s floor). The straight arm is unchanged (it never leaves the straight bearing). Arms of the follow-up: straight, and field-cell and field-smooth each plain, `+approach` and `+approach+slow` (7 arms). Both values (30 m, 1.5 m/s) are fixed here and are not tuned on any set.

**The sets.** DEV (seeds 1 to 30, already used) is flown once with the rule as a sanity check of the code, not as a result. The test set is NEW: **HELD2, seeds 201 to 260 of each kind (60 scenarios a kind, 120 in all), flown ONCE** at the primary margin of 12 m, after the library, the command and their gates are sabotaged. The plain arms are flown on HELD2 too, so every comparison is paired on the same scenarios. The rule's effect is read on HELD2 and never on the first HELD set.

**Predictions, written before HELD2 is flown.**
* **A1** (the hypothesis): each `+approach` variant reaches at least as many scenarios as its plain arm, in both kinds, for both field arms.
* **A2** (the size): field-smooth+approach times out in at most 2 of 60 scenarios in each kind (the plain arm timed out in 4 and 8 on HELD).
* **A3** (it only acts near the waypoint): collisions with the rule are no more than the plain arm's plus one, in each kind, for each field arm (inside 30 m there is nothing to hit).
* **A4** (direction): `+approach+slow` reaches at least as many as `+approach`, in both kinds, for both field arms.
* **A5** (the claim, the first registration's R2 and R3 unchanged): SOME field arm with SOME rule reaches at least 90% in still water and at least 80% in current, and its median path ratio against straight (on the still-water scenarios both reach) is at most 1.10 for a smooth arm and 1.15 for a cell arm.
**Verdict rule.** SUPPORTED if A5 holds. PARTLY SUPPORTED if some field arm with some rule meets the success bars and no such arm meets its path bound. NOT SUPPORTED if no field arm with a rule meets the success bars. A1 to A4 are scored held or missed and move nothing. If the rule helps but the weave keeps the path ratio above 1.10, the verdict says PARTLY and the number says by how much.

**What a result would not say.** The scenarios, the optimism (a perfect fix and an exact map) and the single hull and autopilot are the first registration's. A rule that works here is a rule for this capture circle (10 m) and this turning radius; it says nothing about a vessel that must also map the obstacles or find the waypoint.

## RESULT OF THE ARRIVAL RULE (2026-11-01; `node tools/ship/subFieldNavStudy.mjs --set held2 --write`, HELD2 = seeds 201 to 260 of each kind, read once; every flight is in `brain/subFieldNavHeld2.jsonl`, 840 records): **PARTLY SUPPORTED** under the registered rule -- the success bars hold for three of the four arrival arms and the path bound is missed by all four

Margin 12 m, the PD autopilot in every arm, 60 scenarios of each kind:

| kind | arm | reached | collided | left | timed out | median path vs straight (pairs) |
|---|---|---|---|---|---|---|
| nav (still) | straight | 15/60 (25%) | 45 | 0 | 0 | - |
| nav | field-cell | 52/60 (87%) | 0 | 0 | 8 | 1.149 (15) |
| nav | field-cell +approach | 59/60 (98%) | 0 | 0 | 1 | 1.152 (15) |
| nav | field-cell +approach+slow | 50/60 (83%) | 0 | 0 | 10 | 1.15 (13) |
| nav | field-smooth | 57/60 (95%) | 0 | 0 | 3 | 1.135 (13) |
| nav | **field-smooth +approach** | **60/60 (100%)** | 0 | 0 | 0 | 1.132 (15) |
| nav | field-smooth +approach+slow | 57/60 (95%) | 0 | 0 | 3 | 1.13 (15) |
| nav-current | straight | 15/60 (25%) | 45 | 0 | 0 | - |
| nav-current | field-cell | 46/60 (77%) | 4 | 1 | 9 | 1.15 (12) |
| nav-current | field-cell +approach | 49/60 (82%) | 4 | 1 | 6 | 1.15 (12) |
| nav-current | field-cell +approach+slow | 48/60 (80%) | 4 | 1 | 7 | 1.15 (13) |
| nav-current | field-smooth | 52/60 (87%) | 5 | 1 | 2 | 1.12 (14) |
| nav-current | **field-smooth +approach** | **53/60 (88%)** | 5 | 1 | 1 | 1.12 (14) |
| nav-current | field-smooth +approach+slow | 50/60 (83%) | 5 | 1 | 4 | 1.12 (14) |

Predictions scored: **A1 held** (+approach reaches at least as many as its plain arm, both field arms, both kinds). **A2 held** (field-smooth+approach times out in 0 and 1 of 60). **A3 held** (collisions do not rise: they are 0 / 0 in still water and 4 / 5 in current for the plain and the +approach arms alike). **A4 MISSED**: `+approach+slow` is WORSE than `+approach`, in both families and both kinds. **A5, the claim: PARTLY SUPPORTED** -- the success bars (90% still, 80% current) hold for field-cell+approach (98% / 82%), field-smooth+approach (100% / 88%) and field-smooth+approach+slow (95% / 83%), and fail for field-cell+approach+slow (83% / 80%); the path bound (median ratio at most 1.10 for smooth, 1.15 for cell) is missed by all four: smooth at 1.13, and cell+approach at 1.1515 -- over its bound by 0.0015, the table's "1.15" is that rounded.

**The effect of the rule, paired on the same scenarios (computed from the flight file after the verdict, not registered):** `+approach` turned 7 scenarios the plain field-cell missed into arrivals in still water (0 lost) and 3 the plain field-smooth missed (0 lost); in current 4 and 1 gained, 1 lost (field-cell, a timeout). So in still water it removed all but one of the near-miss timeouts (field-cell 8 to 1, field-smooth 3 to 0). In current it removed few: field-cell 9 timeouts to 6, field-smooth 2 to 1, and **the collisions (4 to 5 of 60) are exactly the plain arms'**, because the rule acts in the last 30 m and those collisions happen on the way, in a current the field does not know about.

**What it says.**
* The hypothesis holds in still water: the plain arms' failures were arrivals, and a straight final approach inside 30 m takes field-smooth from 95% to 100% and field-cell from 87% to 98% on scenarios nobody had read, with nothing lost and nothing hit.
* **Do not read the bars alone**: on HELD2 plain field-smooth already clears the registered bars (95% / 87%, against 92% / 78% on HELD), so these 60 seeds are easier for the plain arm than the first 60 were. The paired counts above are what the rule did.
* In a current the rule helps a little and the field arms' remaining failures are collisions and a few timeouts, which are not arrival failures. That points at the field not knowing the water's set (a crab angle, a margin that grows with the current, or the current in the cost) and not at the last 30 m.
* **Slowing the approach does not help and often hurts** (A4): slowing lost 14 flights the plain arm reached (9 in still water, 6 of them field-cell and 3 field-smooth; 5 in current), all of them timeouts, and the timeout is not the 200 s limit (the plain arm reached those scenarios at 133 to 167 s, the slow arm adds a median of 4 s). Why is not diagnosed here: a vessel at 1.5 m/s has less rudder authority (the autopilot's plane gains are scheduled on V squared), which would not make its circle smaller; this is a guess, not a finding.
* The path is as long as before (median 1.13 to 1.15 of the straight line on the scenarios both reach): the rule does not touch the weave en route or the detour round the obstacles, and a smoother heading would be the next thing to try if the path matters.

**What it does not say.** That the 30 m radius is right anywhere the waypoint is not 40 m clear of every obstacle (it is derived from this generator's clearance). That the rule helps a vessel without a perfect position fix. The first registration's list (a perfect fix and an exact map, static round obstacles, one hull) stands.

**Not built, said:** a smoother heading or lookahead point to cut the weave; a margin or crab angle that knows the current; the tank.

## FOLLOW-UP 2: THE SMOOTHER HEADING (Keith, 2026-11-01: "try the smoother heading to cut the path length"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**Where the extra path comes from (POST HOC, from the HELD2 flights already read, nothing registered on it).** On the 9 still-water scenarios where the straight line was clear AND straight arrived, field-smooth+approach flew a median 1.127 of the straight line and field-cell+approach 1.152; on the 6 where the line was within the blocked test and straight still arrived, 1.145 and 1.154. So most of the excess is not the detour round the obstacles; it is the field itself. The solver expands 4 neighbours, so its distance is a Manhattan one and its 8-direction flow goes diagonal-then-straight (an L), not along the straight line, and the vessel weaves about that. That is what a smoother heading should remove.

**The smoother heading (`field-any`).** An ANY-ANGLE AIM POINT from the field, in the manner of Theta*: for every reached cell the field already knows the next cell on its shortest grid path. Process the cells in increasing distance from the waypoint; the waypoint's own cell aims at the waypoint; any other cell c with next cell n aims at n's aim point if the straight segment from c's centre to that point crosses no BLOCKED cell (sampled every 2 m, finer than the 5 m cell), and at n's centre otherwise. The result is, per cell, the farthest point along the grid path that is visible in a straight line through free (inflated) water, so in an open sea every cell aims straight at the waypoint, and round an obstacle the aim point is the corner of the inflated zone. The vessel steers on the bearing to the aim point of the cell it is in. Stateless (a function of position, built once per scenario, like the field), no tuning parameter. A cell without an aim point falls back to the field-cell heading, then to the straight bearing. `field-any+approach` adds the arrival rule of the first follow-up (the straight bearing inside 30 m).

**The arms and the sets.** Straight; field-smooth+approach (the incumbent: the best plain-field arm of follow-up 1); field-any; field-any+approach. The test set is NEW: **HELD3, seeds 301 to 360 of each kind (60 a kind, 120 in all), flown ONCE**, after the library, the command and their gates are sabotaged. Two margins are fixed here, not tuned: 12 m (PRIMARY, the amended margin of the first study) and 18 m (SECONDARY, labelled: an any-angle path hugs the inflated corners and may need more room; it moves nothing in the verdict). DEV (seeds 1 to 30) is flown once for a sanity check of the code and is not a result.

**What is measured, beyond the old summary.** The median path ratio against straight on the still-water scenarios both reach, now split into the scenarios whose straight line is CLEAR (`blocked` false) and those where it is not; and the per-scenario ratio of an any-angle arm's path to the incumbent's on the scenarios both reach.

**Predictions, written before HELD3 is flown.**
* **B1** (the claim): some any-angle arm reaches at least 90% in still water and at least 80% in current (the success bars of the first registration) AND its median path ratio against straight on the still-water scenarios both reach is at most 1.10 (the bound that field-smooth missed at 1.13).
* **B2** (it should fly the line when the line is clear): field-any's median ratio on the still-water scenarios with a CLEAR straight line is at most 1.02.
* **B3** (it is shorter than the incumbent): the median per-scenario ratio of each any-angle arm's path to field-smooth+approach's, on the still-water scenarios both reach, is below 1.
* **B4** (what it risks): each any-angle arm has no more than 2 more collisions than the incumbent in each kind.
* **B5** (direction): each any-angle arm's median least clearance is below the incumbent's in each kind (it hugs the corners).
* **B6**: field-any+approach reaches at least as many as field-any, in each kind.
**Verdict rule.** SUPPORTED if B1 holds for some any-angle arm. PARTLY SUPPORTED if some any-angle arm meets the success bars and none meets the path bound (it is shorter, the number says by how much, but not as short as asked). NOT SUPPORTED if no any-angle arm meets the success bars (shorter paths bought with a worse arrival rate are not a pass). B2 to B6 are scored held or missed and move nothing.

**What a result would not say.** The first registration's list stands (a perfect fix and an exact map, static round obstacles, one hull). The any-angle aim point is built from an exact map of the obstacles; a vessel that has to find them is another problem. A shorter path in this tank is not shown to be a faster or a safer one.

## RESULT OF THE SMOOTHER HEADING (2026-11-01; `node tools/ship/subFieldNavStudy.mjs --set held3 --write`, HELD3 = seeds 301 to 360 of each kind, read once; every flight is in `brain/subFieldNavHeld3.jsonl`, 960 records): **SUPPORTED** -- the any-angle aim point reached the waypoint in 60 of 60 scenarios in still water AND in 60 of 60 in current, with no collision, on a path 10% shorter than the incumbent's

Margin 12 m (PRIMARY), the PD autopilot in every arm, 60 scenarios of each kind:

| kind | arm | reached | collided | left | timed out | median path vs straight (pairs) | median least clearance |
|---|---|---|---|---|---|---|---|
| nav (still) | straight | 12/60 (20%) | 48 | 0 | 0 | - | -0.02 m |
| nav | field-smooth +approach (the incumbent) | 59/60 (98%) | 1 | 0 | 0 | 1.14 (12) | 7.45 m |
| nav | **field-any** | **60/60 (100%)** | 0 | 0 | 0 | 1.00 (12) | 13.94 m |
| nav | field-any +approach | 60/60 (100%) | 0 | 0 | 0 | 1.00 (12) | 13.94 m |
| nav-current | straight | 17/60 (28%) | 43 | 0 | 0 | - | -0.02 m |
| nav-current | field-smooth +approach | 54/60 (90%) | 2 | 0 | 4 | 1.13 (16) | 8.53 m |
| nav-current | **field-any** | **60/60 (100%)** | 0 | 0 | 0 | 1.00 (17) | 14.30 m |
| nav-current | field-any +approach | 60/60 (100%) | 0 | 0 | 0 | 1.00 (17) | 14.30 m |

Predictions scored: **B1 held** for both any-angle arms (100% / 100%, median path ratio 1.00 against the bound 1.10; the verdict names both). **B2 held** (on the scenarios with a clear straight line field-any's ratio is 1.00, bound 1.02; the incumbent's is 1.14 in still water and 1.11 in current). **B3 held** (against the incumbent's, the per-scenario median is 0.90 in both kinds: ten percent shorter). **B4 held** (0 collisions against the incumbent's 1 and 2). **B5 MISSED, and the other way round**: I predicted the any-angle path would hug the corners and come closer; its median least clearance is 13.9 m and 14.3 m against the incumbent's 7.5 m and 8.5 m, and the smallest clearance in ANY any-angle flight is 3.5 m (the incumbent's touched). Why is not diagnosed; a guess is that the cell-by-cell arm cuts the diagonal across the inflated zone's staircase and weaves into it, where the aim point is the zone's corner point itself, approached in a straight line. **B6 held** (field-any+approach reaches as many as field-any), **by identity: all 120 pairs of flights are identical to the digit** -- inside 30 m of the waypoint an any-angle cell already aims at the waypoint, so the arrival rule of follow-up 1 is subsumed and does nothing here.

SECONDARY read, margin 18 m (reads nothing into the verdict): field-any 58/60 and 58/60, the incumbent 57/60 and 56/60; the verdict block says SUPPORTED too. The misses are all `left` (the vessel left the region): scenarios 301, 330, 338 (still) and 313, 318 (current), the SAME scenarios for every arm that was flown, so the cause is the wider margin's field and not an arm: the region's edge is not an obstacle in the field, and at 18 m the cheapest route in those five scenarios runs out over it. The field should block the edge before a margin above 12 m is trusted.

**POST HOC, not registered, computed from the flight file after the verdict (a throwaway script):** the path ratio against STRAIGHT can only be read where straight arrived, which is where the line is nearly clear (12 and 17 scenarios here), so the table's 1.00 says "no excess where nothing is in the way". A fairer yardstick is the path over the START-TO-WAYPOINT CHORD for every flight that arrived, split by whether straight actually collided (a real obstruction): field-any 1.011 (still, 48 obstructed scenarios) and 1.037 (current, 43), against the incumbent's 1.130 and 1.141; where straight got through, 0.979 and 0.986 against 1.106 and 1.102 (below 1 because the flight ends inside the 10 m capture circle). So the detour round these obstacles is a few percent of the chord and nearly all of the old arms' 13 to 15% was the field's own staircase and weave, as the HELD2 split suggested.

**What it says.** A smoother heading does what was asked and more: the any-angle aim point, built from the field the brain already solves, takes the path from 13 to 15% over the straight line to about 1% over it where it is clear and a few percent where it is not, and it also reaches the waypoint every time on 120 scenarios nobody had read, in a current, with more room to the obstacles.

**What it does not say, and where it is soft.** (1) **A ceiling.** 100% twice, and 30 of 30 on DEV: this set cannot tell how much margin the arm has left; the next test is a harder one (denser obstacles, narrower gaps, a stronger or unmodelled current), registered before it is flown. (2) The map is exact, the position is a perfect fix and the obstacles are static discs; the aim point trusts all three. A current stronger than the 0.57 m/s of this family may push a vessel that is flying a straight chord at an inflated corner with less room than the staircase gave it. (3) The margin of 12 m was chosen on DEV for the cell arms and was not swept for this one; 18 m was no better here, for the reason above. (4) The result is for this vessel and this autopilot: the aim point asks for sharper heading changes at corners than the cell field did, and a vessel that turns slower than the Explorer might not make them. (5) The path ratio against straight reads only the easy scenarios; the chord split above is post hoc.

**Not built, said:** blocking the region's edge in the field; a harder scenario family; the current in the field; the tank.

## FOLLOW-UP 3: THE HARDER NAVIGATION TEST (Keith, 2026-11-01: "start with the harder navigation test ... navigation would include icebergs, islands, other ships"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**Why.** Follow-up 2 ended on a ceiling (any-angle guidance 60 of 60 twice, 30 of 30 on DEV): that set cannot tell how much margin the arm has left. This round builds scenarios on which it can fail, and says in advance where I expect it to.

**Is the ship-vs-ship match navigation?** Not in itself: `brain/spaceArena.mjs` scores combat (hits, ram damage), and a pilot there can win without reaching any place. It contains navigation, and other vessels as moving obstacles belong to it; they are in this test as TRAFFIC. The match could later consume the layer built here (backlog).

**What is new (all in a new module `brain/subHardNav.mjs`; `brain/subFieldNav.mjs` is not edited).**
* **Islands**: full-depth blobs of two or three overlapping discs (an irregular outline). **Icebergs**: a disc with a KEEL (depth of its lowest point, 6 to 36 m). The vessel collides only if the horizontal gap is negative AND its top (depth minus its 0.6 m radius) is above the keel; below the keel it passes. The planner blocks an iceberg iff keel + 5 m (VMARGIN) exceeds the shallower of the start depth and the waypoint depth; the `any-blind` arm ignores keels and blocks every iceberg.
* **Narrow gaps**: a wall of overlapping discs (radius 20 to 26 m) across the whole region with ONE gap whose edge-to-edge width on the line of centres is exactly 42, 56 or 70 m (seed mod 3: 20 seeds each of a 60 set). At the 12 m margin the planner's free corridor is gap minus 32 m: 10, 24, 38 m.
* **Traffic**: 2 to 4 other vessels, discs of radius 8 to 14 m with a keel of 18 to 60 m, moving at constant velocity 0.8 to 3.0 m/s on a course that CROSSES the vessel's nominal track at a time 20 to 110 s after the start, offset from it by up to 30 m (so most are real encounters). Rejected: a start within r + 50 m of the vessel's start, a track within r + 40 m of the waypoint at any time up to 290 s, a track within r_ship + r_obstacle + 6 m of a static obstacle. They do not react to the vessel (no right-of-way rules). Plus 2 to 3 static icebergs.
* **Strong, unmodelled current**: the islands layout with a mean of up to 0.8 m/s on each horizontal axis (kinds in follow-ups 1 and 2: 0.4), an unsteady part of 0.15 to 0.4 m/s, a weight error up to 0.6%; the field does not know it. The time limit is 260 s here (200 before), because a head current of 0.8 m/s costs a quarter of the speed.
* **The region edge is blocked in the field** (cells within half-hull + margin of the boundary), the fix follow-up 2 left open.
* **Kinds**: `hard-islands` (2 to 4 islands + 2 to 4 icebergs, still water), `hard-gaps`, `hard-traffic`, `hard-current` (the islands layout, drawn from its own stream, in the strong current). Start, waypoint, region, vessel, autopilot and hull: as before.

**Arms** (every field arm is built from the same hard field; margin 12 m, fixed, NOT swept; the arrival rule is left out because an any-angle cell already aims at the waypoint inside 30 m, the identity follow-up 2 measured):
* `straight`; `smooth+approach` (the incumbent: bilinear field heading + the 30 m straight approach) ; `any` (the any-angle aim point, a plan built ONCE at t = 0, ships frozen at their t = 0 positions); `any-blind` (as `any`, every iceberg blocks); `any+replan` (the plan rebuilt every 3 s (REPLAN_S) with each ship at its CURRENT position); `any+predict` (rebuilt every 3 s with each ship as the capsule it will sweep in the next 30 s (HORIZON_S) at its current velocity). In the two replanning arms the cells within 15 m of the vessel are never blocked (OWN_CLEAR), so a ship's zone cannot take away the vessel's own way out. Where there are no ships `any+replan` and `any+predict` are the same flights as `any` and are not flown (the gate shows the identity). A rebuild costs about 14 ms measured on this box (field 5 ms, aim points 9 ms).
* Flown: hard-islands and hard-current: straight, smooth+approach, any, any-blind. hard-gaps: straight, smooth+approach, any (no icebergs, so no blind arm). hard-traffic: straight, smooth+approach, any, any+replan, any+predict.

**The set.** NEW: **HELD4, seeds 401 to 460 of each kind (240 scenarios), flown ONCE**, after the module, the command and their gates are sabotaged. DEV (seeds 1 to 30) is flown once as a sanity run of the code and is not a result. If DEV shows a GENERATOR to be degenerate (a kind in which nothing or everything gets through for a reason that is the generator's), I amend the generator BEFORE HELD4 is read and write the amendment here; nothing is changed after.

**Designated arms and bars (fixed here, so that no arm is picked after the fact).** hard-islands: `any`, reaches at least 90% (54 of 60) with at most 3 collisions. hard-gaps: `any`, at least 80% (48). hard-traffic: `any+predict`, at least 80%. hard-current: `any`, at least 80%.

**Predictions, written before HELD4 is flown.**
* **H1**: `straight` reaches at most 30% in every kind.
* **H2**: `any` reaches at least as many as `smooth+approach` in every kind.
* **H3** (keels are worth using): in hard-islands `any`'s median path is at most `any-blind`'s on the scenarios both reach (ratio at most 1.00) AND `any` has at most 2 more collisions than `any-blind`.
* **H4** (gaps): `any`'s reach rate does not fall as the gap widens (42 m <= 56 m <= 70 m) and is at least 90% at 70 m.
* **H5** (traffic): reached(`any+replan`) exceeds reached(`any`) by at least 5 scenarios; reached(`any+predict`) is at least reached(`any+replan`); collisions(`any+predict`) are at most collisions(`any+replan`).
* **H6**: `any` reaches strictly fewer in hard-current than in hard-islands.
* **H7**: no field arm has more than 3 `noRoute` scenarios (the plan says there is no way) in any kind.
* **H8**: no field arm ever `left` the region, in any kind.

**Verdict rule.** SUPPORTED if all four designated arms meet their bars. PARTLY SUPPORTED if hard-islands meets its bar and at least one other kind does. NOT SUPPORTED otherwise (hard-islands failing, or no other kind passing). H1 to H8 are scored held or missed and move nothing. The tables also carry, per kind, the reached/collided/left/timed out/noRoute counts, the median least clearance and the median path over the start-to-waypoint chord for flights that arrived; per gap width the reach rate; the hard-traffic collisions by ship speed (below and above 2 m/s) and hard-current by the size of the mean current (below and above 0.6 m/s), labelled as read from the file and not registered as predictions.

**What a result would not say.** The first registration's list stands: a perfect position fix, an exact map, one hull, one autopilot. The ships' velocities are known to the planner exactly and constant; real traffic turns, hides and answers. The current is not in the field. The margin was not swept for this family. The ships do not take the vessel's presence into account, so a collision count is not a statement about right-of-way. Nothing here is about the ship-vs-ship match. A family built by me with these parameters is not the sea.

### AMENDMENT 1 TO FOLLOW-UP 3 (2026-11-01; made on DEV after the module's first run, BEFORE HELD4 was read or any gate for the module existed; DEV is not a result)

The DEV sanity run (30 seeds of each kind, the parameters registered above) put `any` at 29 of 30 in hard-islands, **30 of 30 in hard-gaps (and the incumbent too: the narrowest corridor, 10 m at the 12 m margin, was wide enough for every layout)** and 28 of 30 in hard-current: the ceiling follow-up 2 ended on, for a reason that is the generator's. Three changes, each made ONCE and not tuned further:
1. **Gap widths 24, 32 and 40 m** (seed mod 3; the free corridor at the 12 m margin is then negative, negative and 8 m).
2. **The margin ladder**: every field arm builds its plan at the first margin of **12, 8, 6, 3 m** that leaves a route from the vessel's own cell (the replanning arms repeat this at every rebuild, from where the vessel is), so a wide margin cannot close a gap the vessel could pass. The margin is therefore "12 m unless that closes the way", not "fixed at 12". The record of a flight carries the margin its first plan was built at.
3. **The current**: a mean of up to 1.2 m/s on each horizontal axis (was 0.8) and an unsteady part of 0.2 to 0.5 m/s (was 0.15 to 0.4). The split in the tables is now at a mean of 1.0 m/s, not 0.6.

DEV after the amendment (30 seeds a kind; read for sanity, not tuned on, not a result): hard-islands `any` 30, incumbent 28; hard-gaps `any` 29, incumbent 22; hard-traffic straight 2, incumbent 12, `any` 7, `any+replan` 16, `any+predict` 19 (1 of those left the region); hard-current `any` 26 (3 collisions, 1 timeout), incumbent 23. **I expect hard-traffic to MISS its 80% bar** (DEV: 19 of 30), and hard-islands to be at or near its ceiling. The bars, the designated arms, H1 to H3 and H5 to H8 and the verdict rule stand as registered; H4 now reads: `any`'s reach rate does not fall as the gap widens (24 m <= 32 m <= 40 m) and is at least 90% at 40 m.

## RESULT OF THE HARDER NAVIGATION TEST (2026-11-01; `node tools/ship/subHardNavStudy.mjs --set held4 --write`, HELD4 = seeds 401 to 460 of each of the four kinds, read once; every flight is in `brain/subHardNavHeld4.jsonl`, 960 records): **PARTLY SUPPORTED** -- the designated arm met its bar in hard-islands (97%, 2 collisions), hard-gaps (98%) and hard-current (93%), and MISSED it in hard-traffic (`any+predict` 72% against 80%)

The module's gate has 176 mutants (172 red by name) and the study's has 88 (87 red by name); the amended parameters of Amendment 1 (gaps 24/32/40 m, the margin ladder 12/8/6/3 m, the current to 1.2 m/s) were flown as amended. 60 scenarios of each kind, the PD autopilot in every arm, 260 s a flight:

| kind | arm | reached | collided | left | timed out | median path / chord | median least clearance |
|---|---|---|---|---|---|---|---|
| hard-islands | straight | 20/60 (33%) | 40 | 0 | 0 | 0.97 | -0.02 m |
| | smooth+approach | 56/60 (93%) | 4 | 0 | 0 | 1.12 | 7.76 m |
| | **any** (designated) | **58/60 (97%)** | 2 | 0 | 0 | 1.02 | 14.26 m |
| | any-blind | 58/60 (97%) | 2 | 0 | 0 | 1.04 | 13.10 m |
| hard-gaps | straight | 18/60 (30%) | 42 | 0 | 0 | 0.97 | -0.02 m |
| | smooth+approach | 46/60 (77%) | 14 | 0 | 0 | 1.13 | 3.61 m |
| | **any** (designated) | **59/60 (98%)** | 1 | 0 | 0 | 1.00 | 9.37 m |
| hard-traffic | straight | 10/60 (17%) | 50 | 0 | 0 | 0.97 | -0.04 m |
| | smooth+approach | 18/60 (30%) | 42 | 0 | 0 | 1.11 | -0.03 m |
| | any (frozen plan) | 12/60 (20%) | 48 | 0 | 0 | 0.99 | -0.03 m |
| | any+replan | 33/60 (55%) | 26 | 1 | 0 | 1.08 | 1.09 m |
| | **any+predict** (designated) | **43/60 (72%)** | 9 | **8** | 0 | 1.34 | 17.52 m |
| hard-current | straight | 19/60 (32%) | 41 | 0 | 0 | 1.03 | -0.02 m |
| | smooth+approach | 48/60 (80%) | 9 | 0 | 3 | 1.17 | 8.63 m |
| | **any** (designated) | **56/60 (93%)** | 4 | 0 | 0 | 1.09 | 10.46 m |
| | any-blind | 54/60 (90%) | 5 | 0 | 1 | 1.11 | 10.11 m |

No scenario had `noRoute` for any field arm: the ladder found a way from the start's cell every time (the plan was at 12 m in all 60 hard-islands scenarios; in hard-gaps at 12 m for the 40 m gaps, 8 m for the 32 m ones and 6 m (17) or 3 m (3) for the 24 m ones). By gap width (reached of 20): 24 m: straight 6, smooth+approach 6 (14 hit), **any 19** (1 hit); 32 m: 5, 20, 20; 40 m: 7, 20, 20. By the fastest ship in hard-traffic (above 2 m/s = fast, 48 scenarios; slow, 12): `any+predict` 35/48 (8 hit) fast and 8/12 (1 hit) slow; `any+replan` 23/48 (24 hit) and 10/12 (2 hit); the frozen plan 9/48 (39 hit) and 3/12. By the mean current in hard-current (above 1 m/s = strong, 26 scenarios; weak, 34): `any` 25/26 (1 hit) and 31/34 (3 hit); the incumbent 20/26 and 28/34.

**Predictions scored.** **H1 MISSED**: straight reaches 33% in hard-islands and 32% in hard-current, over the 30% bound (30% in hard-gaps, exactly at it; 17% in hard-traffic): a straight line misses a layout of 4 to 8 obstacles about a third of the time. **H2 MISSED, in hard-traffic only**: `any` with a plan frozen at t = 0 reaches 12 and the incumbent 18 (it holds in the other three kinds: 58 against 56, 59 against 46, 56 against 48). **H3 HELD, at its bound by identity**: any's path over any-blind's is 1.00 and any has no more collisions (2 and 2); the median is 1.00 because 26 of the 57 paired flights are the same flight to the digit (see the post hoc line below). **H4 HELD**: 95% / 100% / 100% for 24 / 32 / 40 m. **H5 HELD**: replan beats the frozen plan by 21 scenarios (33 against 12), predict reaches more than replan (43 against 33) and hits fewer (9 against 26). **H6 HELD, narrowly**: `any` reaches 56 in a strong unmodelled current against 58 in still water. **H7 HELD**: no scenario had `noRoute`, for any field arm. **H8 MISSED**: 8 flights LEFT the region, all of them `any+predict` in hard-traffic.

**What the verdict says and does not say.** The three bars that held are held with room (97%, 98%, 93%) and two of the three kinds are close to their ceiling again; the kind that discriminates is hard-traffic, where the frozen plan reaches 20%, a plan rebuilt every 3 s with the ships where they are 55%, and one built with each ship's next 30 s 72%, still short of the registered 80%.

**POST HOC, not registered, computed from the flight file after the verdict (throwaway scripts):**
* **The 8 flights that left the region** (`any+predict`, seeds 406, 410, 413, 421, 425, 437, 442, 455) all left through the NORTH or SOUTH edge (y = +/-140, at x between 96 and 360) although the edge is blocked in every field: the capsule of a ship pushed the plan into the 16 m band beside the edge and the vessel's turn radius carried it over. That is the cost of a plan that is cautious about ships: a path 25% longer than replan's on the 23 scenarios both reached (median ratio 1.137; median 172 s against 137 s for the arrivals) and 8 exits. The plan has no cost for the edge, only a wall.
* **Predict against replan on the same 60 scenarios**: both reached 23, predict only 20, replan only 10, neither 7 (exact two-sided sign test on the 30 discordant: p 0.099). **Frozen `any` against the incumbent**: both 6, any only 6, the incumbent only 12 (p 0.24): the frozen any-angle plan being behind the incumbent in traffic is not distinguishable from a coin.
* **Where `any+predict` fails**: 13 of its 17 failures had a ship faster than 2 m/s and 12 had the straight line blocked by a static obstacle as well (less room to dodge). By number of ships: 2 ships, predict 16 of 19 (replan 11, frozen 6); 3 ships, 8 of 15 (9, 3); 4 ships, 19 of 26 (13, 3).
* **What the keel did (H3's 1.00)**: 47 of the 60 hard-islands scenarios had at least one iceberg the vessel can pass under; in 31 of the 57 pairs both arms reached, any-blind flew a different path, and in those 31 `any`'s path is a median 0.951 of any-blind's (0.803 at the shortest; 2 of the 31 above 1). Blind and aware both reach 58.
* **The current**: hard-current's 4 collisions of `any` were at means of 0.70, 1.28, 0.87 and 0.88 m/s; the incumbent timed out in 3 (its median arrival is 167 s against `any`'s 145 s).
* **The narrowest gap**: at 24 m the incumbent reaches 6 of 20 and `any` 19 of 20 (the plan at the ladder's 6 m in 17 and at 3 m in 3 of them); the aim point is what threads a gap the cell-by-cell heading cannot.

**What it says.**
* The field plus an any-angle aim point is a navigator for static obstacles of this family: islands, icebergs (with a keel used for shorter paths when it matters), a gap of 24 m, a strong unmodelled current -- 93 to 98% with 1 to 4 collisions in 60, on scenarios nobody had read, with the margin ladder doing the work a fixed 12 m could not at the narrow gap (the incumbent without the ladder's rungs is not tested here; with it, it still loses 14 of 20 at 24 m).
* TRAFFIC is where it breaks, and the order of the arms is the finding: freezing the ships (20%) is no better than a plan made by the old arm, knowing where they are now helps a lot (55%), knowing where they will be helps more (72%) and costs a longer path and, here, 8 exits through the edge. Even the best arm misses the bar by 8 points.
* The ceiling the last follow-up ended on is gone for traffic and still there for the other three kinds at these parameters: a harder static family (a denser sea, a gap of 16 m with a stronger current) is open, not needed to say what this one says.

**What it does not say, and where it is soft.** (1) The first registration's list stands: perfect position fix, exact map, one hull, one autopilot, and for traffic known and CONSTANT ship velocities that do not react to the vessel; real traffic turns and answers. (2) The vessel flies a constant 3 m/s target: it never slows, stops or reverses to let a ship pass, which is the obvious thing a real sub would do and the reason a 3 m/s ship is a geometry problem. (3) Amendment 1 was made after seeing DEV (gaps, the ladder, the current): the family was made harder because the first draft was at a ceiling, once, and not tuned afterwards; the bars are the registered ones. (4) The margin ladder is the planner's addition; without it the 24 m gaps would be `noRoute` at 12 m. (5) The edge of the region is a wall, not a cost, which is what the exits show. (6) 60 scenarios per kind: a bar at 80% is 48; 43 is 5 short and the paired tests above say how little separates the arms in traffic (p 0.099 predict against replan). (7) The 8 exits are a failure of this plan, not of the idea of prediction: the paired counts are the same either way.

**Not built, said:** slowing or stopping for a ship; an edge cost in the field; a plan that knows the current; a sensed map; ships that react; right-of-way; the tank (the next item of this round).

## FOLLOW-UP 4: THE NAVIGATION SCENE IN THE SUB AQUARIUM'S TANK (Keith, 2026-11-01: "lets do item 2 also" -- obstacles, goals and a field-guided sub in the tank; REGISTERED BEFORE ANY CODE FOR IT)

**What it is.** A tank option: `tank.setScene(seed)` puts a seeded sea of obstacles in the standard 500 x 300 m tank (two islands of two or three overlapping discs, three icebergs with a keel of 15 to 35 m, two ships that patrol a straight lane at 1.0 to 2.5 m/s and turn round at its ends -- a ship in a closed tank cannot leave it), and `tank.setNav(id, arm)` makes ONE sub a courier: it is given a goal (a point and a depth in the tank), steers on the plan of `brain/subHardNav.mjs` (the code HELD4 was flown on, now with a `grid` and an obstacle-position option), and when it arrives it is given another. **The sub's own pilot still flies it** (the PD autopilot, the network or the stateful fly pilot): navigation replaces only the WANDERING TARGET, so the guidance layer and the pilots stay separate, as they are in the studies. Contact with an obstacle is COUNTED, not punished (an aquarium: nothing fights, and the sub is not put back): `hits` counts contacts (a new one only after a second clear of every obstacle), `arrivals` counts goals reached. The page draws the sea in the top and depth views and says so in each sub's line.

**The arms offered:** `straight`, `any` (the plan made when the goal is drawn, ships frozen where they were then), `any+replan`, `any+predict` (the default: the best of HELD4's traffic kind, 72% there) -- the four names the study used, one code path. Replan every 3 s, horizon 30 s, the margin ladder 12/8/6/3 m, the vessel's own 15 m kept free: as HELD4. The scene is for the STANDARD tank only (a 100 x 60 cell grid; the larger tanks would make a rebuild cost 4 to 36 times more and are refused with a message).

**What is checked, and what is NOT a result.** The gates check the code (the scene's generator and its clearances, the lane motion, the goal draw, the navigator's bookkeeping, the tank's API and what a snapshot carries, the page's controls and drawing). They do not measure anything about navigation. ONE DESCRIPTIVE RUN is registered here so that the tank is not only gated but looked at, and it is labelled DESCRIPTIVE, not a test of the study: **for each of 12 scene seeds (1 to 12), one autopilot sub per arm placed at the same start flies 600 tank-seconds; I report arrivals and hits per sub and per arm.** Predictions, scored held or missed and moving nothing: **T1** every arm arrives at least once in 10 of the 12 scenes (the navigator works at all); **T2** the total hits are ordered `straight` >= `any` >= `any+replan` >= `any+predict` (the order of the collisions in HELD4's traffic kind); **T3** `any+predict` has the most arrivals of the three field arms or ties. What it would not say: anything the study did not (a run to a fixed time of one sub per arm is not a paired scenario set; a hit here is a contact, not the end of a flight; the ships here patrol lanes, not the study's crossing courses).

## RESULT OF THE TANK'S DESCRIPTIVE RUN (2026-11-01; `node tools/ship/tankNavRun.mjs --write`, 12 seas x 4 arms x 600 tank-seconds, one PD-autopilot sub per arm from (100, 150) at 25 m; the 48 subs are in `brain/tankNavRun.jsonl`): DESCRIPTIVE, NOT A TEST OF THE STUDY; T1 held, T2 held, T3 MISSED

The code is gated and sabotaged (the sea and navigator 112 mutants, all red; the tank's section 13 32 mutants, 31 red and 1 equivalent; the page 30; the run 55, all red) and was run once, after that, as registered above:

| arm | subs | arrivals | contacts | seas with an arrival | plans | sailed (km) | lost |
|---|---|---|---|---|---|---|---|
| straight | 12 | 74 | 47 | 12 | 0 | 21.0 | 0 |
| any | 12 | 71 | 18 | 12 | 83 | 20.9 | 0 |
| any+replan | 12 | 69 | 14 | 12 | 2,424 | 20.9 | 0 |
| any+predict | 12 | 66 | 11 | 12 | 2,424 | 20.9 | 0 |

**Predictions scored.** **T1 held** (every arm arrives in all 12 seas). **T2 held** (contacts 47 >= 18 >= 14 >= 11, the order of HELD4's collisions in the traffic kind). **T3 MISSED**: `any+predict` has the FEWEST arrivals of the three field arms (66 against 71 for `any` and 69 for `any+replan`); the more cautious the plan, the longer the way to each goal, and all four arms sailed the same 21 km.

**POST HOC, not registered, from the file:** per 100 arrivals the contacts are 64, 25, 20 and 17, per kilometre sailed 2.23, 0.86, 0.67 and 0.53; against `straight` in the same sea every field arm had fewer contacts in 9 to 11 of the 12 seas and more in none (any 10, replan 9, predict 11); `any+predict` against `any+replan` had fewer contacts in 4 seas, as many in 7 and more in 1. Seas in which the sub touched nothing in 600 s: 0 (straight), 3 (any), 3 (replan), 4 (predict). No sub ended with `noRoute` and none was lost.

**What it says.** The tank's navigation scene works end to end (a courier is sent to a goal, steers on the plan, arrives, is given another, and its contacts are counted), and the order of the arms in the tank is the order they had in the study: knowing where the ships are and will be buys fewer contacts at the price of arrivals (-11% from `straight` to `any+predict` for -77% in contacts). **What it does not say.** It is a total over 12 seas with one sub per arm, not a paired scenario set with a verdict rule; a contact here is an episode of touching, not the end of a flight (the sub carries on through the obstacle); the ships patrol lanes and do not cross the sub's track on purpose, as the study's did; the tank always keeps the vessel's own 15 m free in every plan (the study did so only in re-plans); and the tank's 3D view does not draw the sea (backlog `tank-nav-3d`).

## FOLLOW-UP 5: FIX TRAFFIC (Keith, 2026-11-01: "fix traffic and also gpu pilot swarm demo, and the sensed map for the sub"; this is the first of the three; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What failed.** HELD4's traffic kind: the designated arm `any+predict` reached 43 of 60 (72%, bar 80%) with 9 collisions and **8 flights that LEFT the region through the north or south edge** (post hoc: a ship's predicted capsule pushed the plan into the band beside the edge and the vessel's 35 m turn radius carried it over); 13 of its 17 failures had a ship faster than 2 m/s. Two things the arm could not do: keep away from the edge it was steering round, and let a ship go by.

**Two changes, each one new arm option in `brain/subHardNav.mjs`; the traffic generator, the vessel, the autopilot and the plan are as in HELD4.**
1. **`+edge`: a wider edge band.** The field's edge band is the half-hull + margin (16 m at the 12 m margin) and is a WALL; the 8 exits show 16 m is less than the vessel needs to turn. The band becomes half-hull + margin + EDGE_EXTRA, EDGE_EXTRA = **20 m** (a band of about 36 m at the widest margin, about the vessel's 35 m turn radius: derived, not tuned). Said plainly: it is a wall moved inward, not a cost (the solver's cost is a function of height steps, and the any-angle aim point reads blocked cells, not costs, so a ramp would not reach the aim point).
2. **`+yield`: slow for a ship.** Every tick the rule asks, for each ship, whether the vessel -- on its present heading at its present speed -- and the ship -- on the position function the plan already uses (`at`) -- come within r + 4 + YIELD_CLEAR (**20 m**) of each other at any second in the next HORIZON_S (30 s). If they do, the speed target is YIELD_SPEED instead of the cruise 3 m/s; when no ship does it is the cruise again. Stateless (a function of the state and the clock), no ship-specific tuning. A vessel that slows lets a ship cross ahead of it and buys turning time, the obvious thing a real sub would do; it cannot stop (the autopilot's authority falls with speed: follow-up 1 found 1.5 m/s hurt the final approach), so the speed is chosen on DEV from 2.0, 1.5 and 1.0 m/s by a rule fixed here: **the speed with the highest DEV reach of `any+predict+yield` in the traffic kind (seeds 1 to 30), ties to the higher speed**, written into the module before HELD5 is read (an amendment below records the DEV numbers).

**Arms flown (traffic kind only):** `any+replan` and `any+predict` (the references, as in HELD4), `any+predict+edge`, `any+predict+yield`, `any+predict+edge+yield` (**designated**). **The set:** NEW, **HELD5 = seeds 501 to 560 of hard-traffic, flown ONCE** (300 flights), after the options, the study command and their gates are sabotaged; DEV (seeds 1 to 30) is flown once for the speed choice and as a sanity run and is not a result. The command is `tools/ship/subTrafficFixStudy.mjs`.

**Bar and verdict.** The designated arm: reaches at least 80% (48 of 60), has **no flight that leaves the region**, and reaches at least 5 more than `any+predict` on the same seeds. **SUPPORTED** if all three; **PARTLY SUPPORTED** if it reaches at least 5 more than `any+predict` but misses the 80% bar or has an exit; **NOT SUPPORTED** otherwise.

**Predictions (scored held or missed, moving nothing).** **F1** `any+predict+edge` has no exit (the reference `any+predict` has at least one). **F2** `any+predict+yield` has at least 3 fewer collisions than `any+predict`. **F3** the designated arm reaches at least as many as either single change. **F4** its median arrival time is at most 1.25 times `any+predict`'s (yielding is paid for in time). **F5** the references keep HELD4's order on fresh seeds: `any+predict` reaches more than `any+replan`. **F6** the designated arm times out in at most 3 flights.

**What a result would not say.** The first registration's list and FOLLOW-UP 3's stand (a perfect fix, an exact map, ships known and constant and blind to the vessel, one hull, one autopilot). A fix on this generator's ships is not a fix for traffic that turns; the vessel's yield is a slowing, not a stop or a turn-away; the edge is still a wall. The speed was chosen on DEV and the 20 m and 20 m were not tuned.

### AMENDMENT 1 TO FOLLOW-UP 5 (2026-11-01; made on DEV after the options existed, BEFORE HELD5 was read or flown and before any gate for the options existed; DEV is not a result)

The speed rule of the registration ran on DEV (hard-traffic seeds 1 to 30, 30 flights each): `any+predict` 19 reached (10 collided, 1 left); `any+predict+edge` 22 (8 collided, **0 left**); `any+predict+yield` at 2.0 m/s **20** (10 collided, 0 left), at 1.5 m/s 18 (12 collided), at 1.0 m/s 19 (11 collided); `any+predict+edge+yield` 20 / 21 / 20 at 2.0 / 1.5 / 1.0. **By the registered rule YIELD_SPEED = 2.0 m/s** (the highest DEV reach of `any+predict+yield`), written into the module. Read for what it says, not tuned on: the edge band removes the exits (as registered, F1) and is worth about 3 flights of 30; **slowing does almost nothing** (19 to 20 of 30 at the best speed): of the 8 collisions of `any+predict+edge` on DEV 6 were with ships (speeds 1.3, 1.5, 2.6, 2.7, 2.9 and 3.0 m/s) and 2 with icebergs, so a ship the plan has already steered round is still hit by a vessel that cannot turn in time and cannot get out of the way by going slower. A scan of the prediction horizon on DEV (8, 12, 16, 20, 30, 45 s: 23, 21, 21, 18, 22 and 21 reached) shows no trend and is NOT adopted. **I expect the designated arm to miss its 80% bar** (DEV: 20 or 21 of 30) and the round to read PARTLY or NOT SUPPORTED; the registration stands as written.

## RESULT OF THE TRAFFIC FIX (2026-11-01; `node tools/ship/subTrafficFixStudy.mjs --set held5 --write`, HELD5 = seeds 501 to 560 of hard-traffic, read once; every flight is in `brain/subTrafficFixHeld5.jsonl`, 300 records): **PARTLY SUPPORTED** under the registered rule -- the designated arm `any+predict+edge+yield` reached 6 more than `any+predict` (the gain bar was 5) and MISSED both the 80% bar (40 of 60, 67%) and the "no flight leaves the region" bar (4 left). **Traffic is not fixed.**

The code was gated and sabotaged first (the module's options 77 mutants, 76 live and all red by name after 15 survivors closed; the study command 85 mutants, 82 red, 1 withdrawn, 2 equivalent; both logged in the gate headers) and the set was flown once, after that, as registered above:

| arm | reached | collided | left | timeout | median time (s) | path / chord | median min clearance (m) |
|---|---|---|---|---|---|---|---|
| any+replan | 32 / 60 (53%) | 28 | 0 | 0 | 134.0 | 1.05 | 0.72 |
| any+predict | 34 / 60 (57%) | 14 | 12 | 0 | 173.6 | 1.34 | 18.54 |
| any+predict+edge | 38 / 60 (63%) | 16 | 6 | 0 | 173.6 | 1.32 | 17.37 |
| any+predict+yield | 40 / 60 (67%) | 15 | 5 | 0 | 170.8 | 1.15 | 12.64 |
| **any+predict+edge+yield** | **40 / 60 (67%)** | 16 | 4 | 0 | 169.0 | 1.17 | 14.30 |

**Verdict.** Bar (at least 80%): MISSED (48 needed, 40 reached). No exit: MISSED (4 left). Gain of at least 5 over `any+predict`: HELD (+6). By the registered rule the verdict is PARTLY SUPPORTED. Read plainly: **the HELD4 failure of the traffic kind was 72% (43 of 60) and on this fresh set the same arm reached 57% (34 of 60); the fix reached 67%.** The fresh set was harder for the incumbent than HELD4 was (HELD4's 43 of 60 against 34 here is a drop of nine flights on the same arm and the same generator, which is the size of the difference between two 60-scenario sets, not a statement about the arm), and the fix lands three flights below where the incumbent stood on HELD4, not at the bar.

**Predictions scored (held or missed, moving nothing).** **F1 MISSED**: `any+predict+edge` has 6 exits, not none (DEV had none in 30, which was the reason for expecting none: 30 seeds is not 60, and the registered expectation was wrong). **F2 MISSED**: `any+predict+yield` has 15 collisions against `any+predict`'s 14 -- not 3 fewer, one MORE; the exits fell (12 to 5) and the collisions did not. **F3 held** (40 against 38 and 40: equal to the yield arm). **F4 held** (the median arrival time is 0.97 times the reference's: the fix is not paid for in time; the yield arms also fly a straighter path, 1.15 and 1.17 of the chord against 1.34). **F5 held** (`any+predict` 34 over `any+replan` 32). **F6 held** (no flight times out in any arm).

**Post hoc, from the 300 recorded flights and a re-flight of the designated arm's 20 failures (labelled: neither was in the registration, none of it moves the verdict, and the second re-flew the failed flights to find what they hit).**
* **Paired against `any+predict` on the same 60 seeds** (flights lost / gained, exact two-sided sign test): `+edge` gained 9 and lost 5 (p 0.42); `+yield` gained 11 and lost 5 (p 0.21); **`+edge+yield` gained 13 and lost 7 (p 0.26)**. None of the three is distinguishable from the noise of 60 scenarios. `any+replan` against `any+predict`: 12 and 14 (p 0.85): the predict capsule's advantage over a plain replan, which was suggestive in HELD4, is not visible here.
* **The edge exits belong to the predict capsule.** `any+replan` has no exit in 60; `any+predict` has 12, `+edge` 6, `+yield` 5, `+edge+yield` 4. The designated arm's four left through the y = +140 edge (seeds 504, 508 and 535, at x = 119, 270 and 316) and the y = -140 edge (seed 527, at x = 217). The 36 m band, which is a wall for the plan, did not stop them; I did not look at why.
* **The remaining failures are ships.** Of the designated arm's 20 failed flights, 16 collided: **14 with ships** (speeds 1.3, 1.6, 1.8, 1.8, 1.9, 2.0, 2.1, 2.2, 2.3, 2.5, 2.6, 2.7, 2.8 and 2.9 m/s) and 2 with icebergs. By ship speed the designated arm reached 33 of the 51 scenarios whose ship is at least 2 m/s (the incumbent 28) and 7 of the 9 slower ones (the incumbent 6). A vessel that cannot stop and turns in 35 m does not get out of the way of a 2 to 3 m/s ship by slowing to 2 m/s, which is what the DEV note said.
* **What the cost was.** Nothing in time (F4) and nothing in path (the yield arm flies shorter). The fix costs only complexity.

**What this would not say.** That a yield rule cannot work: this one is a slowing to 2.0 m/s on a conflict test over the next 30 s on the plan's own ship model; a stop, a turn-away or a plan that reads the ship's velocity (a velocity obstacle) were not tried. That an edge band cannot remove the exits: the band was 20 m wider and the exits fell from 12 to 6. That 40 of 60 is the arm's rate: it is one set of 60, and the incumbent's own rate moved nine flights between two sets.

**What it leaves open (entered in `tools/ship/nextRounds.mjs` as `nav-traffic-avoid-not-slow`).** A vessel that turns away from a ship instead of slowing for it; the exits through the wall that did not stop.

## FOLLOW-UP 6 [SERIES B -- see note at FOLLOW-UP 6 of series B]: REACTING TRAFFIC (nextRounds entry `nav-reacting-traffic`, picked up 2026-11-23; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

> **NUMBERING NOTE (added at the v4934 merge).** From here to the end of this block the FOLLOW-UP numbers 6-12 belong to SERIES B, written on the working branch before it met main. Main, in parallel, wrote its own FOLLOW-UP 6-10 (give way, turn sweep, dive under the keel, deep transit, under every keel: further down this file). The numbers collide; the titles do not. Series B was not renumbered because its modules, studies and gates cite the numbers in comments. The two series closed overlapping backlog items (nav-3d-terrain, nav-traffic-avoid-not-slow, nav-missions-and-cost, nav-fleet-avoidance); their results were NOT reconciled at the merge and where they disagree both stand as written (notably missions: main's HELD83 reference completed 5 of 60 missions and ran FLAT, battery empty, on 41, against series B's HELD10 reference, which ran out of energy on 1 of 60). **CORRECTION (2026-11-26):** this note and the v4934 changelog entry first said main's reference "ran out of energy 5 of 60 times"; that was wrong. 5 is its COMPLETED count and 41 is its flat count (brain/NAV_MISSIONS_WIP.md PART 2, RESULT). The published v4934 changelog text still carries the wrong wording and is corrected here rather than rewritten.


**What is open.** Every ship in HELD4 and HELD5 holds course and speed, cannot see the vessel, and has a velocity the planner is TOLD exactly. FOLLOW-UP 5's designated arm (`any+predict+edge+yield`) reached 40 of 60 on those terms and 14 of its 20 failures were ships. Two things that real traffic does and this generator never did: **a ship reacts to the vessel**, and **a planner that was not given the ship's velocity has to ESTIMATE it** from where the ship has been seen.

**Two new things, in a new module `brain/subReactNav.mjs` (`brain/subHardNav.mjs` is not edited; it supplies the scenario, the plan, the field, the yield test and the vessel).**
1. **Reacting ships.** The scenario is `hardScenario(seed, "hard-traffic")`, unchanged (the same ships, icebergs, start and waypoint, so a flight differs only through the ships' behaviour). Three SHIP BEHAVIOURS, each a function of the ship's own state and the vessel's, evaluated every tick, the ship knowing the vessel's exact position and velocity:
   * **`react-none`** (the control): constant velocity, the HELD4/HELD5 ship. Its flights must be the SAME flights as `flyHard`'s (the gate shows the identity).
   * **`react-turn`** (a give-way rule): the ship asks whether it and the vessel, each at its CURRENT velocity, come within r + half-hull + **SHIP_CLEAR = 30 m** at any second in the next **SHIP_LOOK_S = 25 s**. If so it turns its velocity vector to STARBOARD (clockwise in the plan) at **TURN_RATE = 0.07 rad/s (4 degrees a second)**, up to **MAX_TURN = 1.05 rad (60 degrees)** from its nominal course; when there is no conflict it HOLDS the course it has (it does not turn back). A ship that has turned away is not a ship on the old track.
   * **`react-stop`**: the ship asks the same question for the vessel and ITSELF AT ITS NOMINAL velocity; if the answer is yes its desired velocity is zero, else its nominal one, and its actual velocity moves toward the desired at **STOP_ACCEL = 0.5 m/s squared**. A stopped ship waits for the vessel to pass and then moves on.
   The numbers (30 m, 25 s, 4 degrees a second, 60 degrees, 0.5 m/s squared) are written here BEFORE DEV, are derived from nothing but ordinary-ship values, and are NOT tuned.
2. **A planner that estimates.** Two planner beliefs about every ship, used by the same arm in the same way (the plan, every REPLAN_S, as the capsule the ship will sweep in the next HORIZON_S; the yield test every tick; the vessel's flight is unchanged otherwise):
   * **nominal**: the ship is where its ORIGINAL schedule puts it (`posAt`, which is what `flyHard` does): the planner was told the route once. After a reaction that schedule is wrong.
   * **estimated**: the ship is at its OBSERVED position now and moves at the velocity estimated from the position seen **EST_S = 3 s** ago (v = (p(t) - p(t - 3)) / 3; the first 3 s use the nominal velocity, as a contact report at t = 0). A constant-velocity finite-difference filter, the simplest one; no noise is added to the observations.

**Arms flown, in each of the three behaviours (3 x 3 = 9 cells):** `any+replan` (the plan rebuilt every 3 s with each ship where it is, no prediction: the reference), `any+predict+edge+yield` (**nominal belief; HELD5's designated arm, byte for byte**) and `est+predict+edge+yield` (**estimated belief; designated**). Edge band +20 m, yield speed 2.0 m/s, margin ladder 12, 8, 6, 3 m, REPLAN_S 3, HORIZON_S 30, SECONDS_HARD 260, the autopilot: all as in FOLLOW-UP 5.

**The set.** NEW: **HELD6, seeds 601 to 660 of each behaviour (180 scenarios, 540 flights), flown ONCE**, after the module, the study command and their gates are sabotaged. DEV (seeds 1 to 30) is flown once as a sanity run and is NOT a result. If DEV shows the reaction rules to be degenerate (a behaviour in which no ship ever reacts, or every flight collides at t = 0) I amend the rule BEFORE HELD6 is read and write it here; nothing is changed after. The command is `tools/ship/subReactStudy.mjs`.

**Designated comparison and verdict.** The designated arm is `est+predict+edge+yield`, read against `any+predict+edge+yield` on the same seeds. **GAIN** in a reacting behaviour = the designated arm reaches **at least 5 more** than the nominal-belief arm. **SUPPORTED** if the gain holds in BOTH `react-turn` and `react-stop`; **PARTLY SUPPORTED** if in one; **NOT SUPPORTED** otherwise. (Estimating velocity is not asked to reach 80%: FOLLOW-UP 5's arm was at 67% and this round does not re-open that bar.)

**Predictions, written before DEV and before HELD6 (scored held or missed, moving nothing).**
* **R1** (estimating costs nothing when ships do not react): in `react-none` the designated arm and the nominal arm reach within 3 of each other. 80 percent.
* **R2** (a give-way ship helps): the nominal arm reaches at least as many in `react-turn` as in `react-none`. 60 percent.
* **R3** (a ship that stops is no harder than one that does not): the nominal arm reaches at least 3 fewer in `react-stop` than in `react-none` is MISSED if it is false; i.e. R3 holds if it reaches at most 2 fewer. 55 percent.
* **R4** (the designated gain, `react-turn`): the gain holds. 45 percent.
* **R5** (the designated gain, `react-stop`): the gain holds. 25 percent (a stopped ship stays on the schedule's own line, so the stale belief is nearly right).
* **R6** (the plan with no prediction is the worst reacting-world arm): `any+replan` reaches fewer than the nominal arm in each of the three behaviours. 55 percent.
* **R7**: no designated flight times out in any behaviour (at most 3 in all). 85 percent.
* **R8** (reacting ships do not make exits worse): the designated arm's exits in `react-turn` and `react-stop` are each at most its exits in `react-none`. 55 percent.
* The designated arm's collisions with ships in `react-turn` are fewer than the nominal arm's: 50 percent. Its median arrival time is within 1.25 times the nominal arm's in every behaviour: 80 percent.

**What a result would not say.** FOLLOW-UP 3's and 5's lists stand (a perfect position fix, an exact map, one hull, one autopilot, the current not in the field). The ships here react by a fixed rule written by me; real ships turn by other rules, hide, and answer the vessel's own manoeuvres, and no ship here communicates or negotiates. The estimate is a two-point finite difference with no noise; a real tracker has noise and a filter, and a noisy one could be worse than the nominal belief. The vessel's own options the entry listed (stopping, reversing, an edge COST in the field) are NOT in this round, and neither is a vessel that turns AWAY from a ship (that is `nav-traffic-avoid-not-slow`). A result on 60 scenarios per cell moves by about nine flights between two sets of the same arm (FOLLOW-UP 5 measured that), so a gain of 5 is a bar on a noisy count.

### DEV NOTE TO FOLLOW-UP 6 [SERIES B] (2026-11-23; made BEFORE HELD6 was read or flown; DEV is not a result and nothing registered above is changed)

The DEV sanity run (`node tools/ship/subReactStudy.mjs --set dev`, seeds 1 to 30 of hard-traffic in each behaviour, 270 flights, 72 s) found NEITHER rule degenerate, which was the only thing the registration allowed an amendment for: ships do react (`react-stop` takes `any+replan` from 16 of 30 with none to 30 of 30; `react-turn` from 16 to 25), no behaviour collides at t = 0, and the arms separate. Read for sanity, not tuned on: with no reaction the estimated arm and the nominal arm fly the same 30 flights (20 each, the identity the gate shows); in `react-turn` the estimated arm reached 25 against the nominal arm's 21 (gain 4 of the 5 asked); in `react-stop` 26 against 20 (gain 6); the estimated arm had one exit in `react-turn` and two in `react-stop` against none in `react-none`; `any+replan` beat the nominal arm in `react-turn` (25 to 21) and in `react-stop` (30 to 20), which is the opposite of prediction R6. **I expect PARTLY SUPPORTED on HELD6** (the stop gain held, the turn gain a coin toss), R6 and R8 to be MISSED. The constants (30 m, 25 s, 0.07 rad/s, 1.05 rad, 0.5 m/s squared, 3 s), the arms, the bars and the verdict rule stand as registered.

## RESULT OF REACTING TRAFFIC (2026-11-23; `node tools/ship/subReactStudy.mjs --set held6 --write`, HELD6 = seeds 601 to 660 of hard-traffic in each of three ship behaviours, read once; every flight is in `brain/subReactHeld6.jsonl`, 540 records): **PARTLY SUPPORTED** -- the estimating arm `est+predict+edge+yield` reached **18 more** than the nominal-belief arm in `react-stop` (56 against 38 of 60) and **3 more** in `react-turn` (47 against 44), so the gain bar of 5 was held in one behaviour and missed in the other.

The module, the study command and their gates were sabotaged first (the module 120 mutants, 99 red on the first pass and 16 equivalent ones declared after the gate grew; the study command 88 mutants, none left; both logged in the gate headers), the DEV note was written, and the set was flown once, after that, as registered above:

| behaviour | arm | reached | collided (with ships) | left | timeout | median time (s) | path / chord | median min clearance (m) |
|---|---|---|---|---|---|---|---|---|
| react-none | any+replan | 32 / 60 (53%) | 26 (26) | 2 | 0 | 136.5 | 1.06 | 1.13 |
| react-none | any+predict+edge+yield (nominal) | 44 / 60 (73%) | 15 (11) | 1 | 0 | 161.4 | 1.18 | 15.15 |
| react-none | **est+predict+edge+yield** | 44 / 60 (73%) | 15 (11) | 1 | 0 | 161.4 | 1.18 | 15.15 |
| react-turn | any+replan | 47 / 60 (78%) | 10 (10) | 3 | 0 | 133.0 | 1.04 | 11.34 |
| react-turn | any+predict+edge+yield (nominal) | 44 / 60 (73%) | 15 (11) | 1 | 0 | 162.0 | 1.17 | 13.21 |
| react-turn | **est+predict+edge+yield** | 47 / 60 (78%) | 13 (11) | 0 | 0 | 152.4 | 1.11 | 15.09 |
| react-stop | any+replan | **59 / 60 (98%)** | 1 (1) | 0 | 0 | 125.4 | 0.99 | 17.43 |
| react-stop | any+predict+edge+yield (nominal) | 38 / 60 (63%) | 21 (17) | 1 | 0 | 161.4 | 1.17 | 12.35 |
| react-stop | **est+predict+edge+yield** | 56 / 60 (93%) | 3 (3) | 1 | 0 | 147.9 | 1.06 | 20.56 |

**Verdict.** Gain in `react-turn` (at least 5): MISSED (+3). Gain in `react-stop`: HELD (+18). By the registered rule the verdict is PARTLY SUPPORTED, which is what the DEV note said to expect.

**Predictions scored (held or missed, moving nothing).** **R1 held** (the two arms are the same 44 flights in react-none, the identity the gate shows: 0 gained, 0 lost). **R2 held** (the nominal arm 44 in react-turn, 44 in react-none). **R3 MISSED** (the nominal arm reached 38 in react-stop against 44 in react-none: 6 fewer, the bar was at most 2). **R4 MISSED** (+3). **R5 held** (+18). **R6 MISSED**: `any+replan` reached fewer than the nominal arm only in react-none (32 against 44); it reached MORE in react-turn (47 against 44) and far more in react-stop (59 against 38). **R7 held** (no flight of the designated arm timed out in any behaviour). **R8 held** (its exits: 1 in react-none, 0 in react-turn, 1 in react-stop; the DEV note had expected a miss). **R9 MISSED** (its collisions with ships in react-turn equal the nominal arm's: 11 and 11). **R10 held** (its median arrival time is 1.00, 0.94 and 0.92 times the nominal arm's).

**Post hoc, from the 540 recorded flights (labelled: none of it was registered and none of it moves the verdict).** Paired on the same 60 seeds (flights gained / lost, exact two-sided sign test):
* **Estimating against the nominal belief:** react-turn 8 gained, 5 lost (p 0.58); **react-stop 19 gained, 1 lost (p < 0.0001)**; react-none 0 and 0.
* **`any+replan` against the nominal arm:** react-none 10 gained, 22 lost (p 0.050); react-turn 10 and 7 (p 0.63); **react-stop 22 and 1 (p < 0.0001)**. **`any+replan` against the estimating arm:** react-turn 7 and 7; react-stop 4 gained, 1 lost (p 0.38): the estimate brings the predicting arm up to what the plain replan does in a world that reacts, and not past it.
* **What the reaction does to each arm, behaviour against react-none:** the nominal arm in react-stop 6 gained, 12 lost (p 0.24) and in react-turn 8 and 8; the estimating arm in react-stop 15 gained, 3 lost (p 0.0075); **`any+replan` in react-stop 27 gained, 0 lost**.
* **What is left of the estimating arm's failures.** In react-turn its 13 failures are 11 collisions with ships (all 11 with a ship of 2 m/s or more in 11 of the 13), 2 with icebergs; the nominal arm in react-stop has 22 failures, 17 of them ships and 21 with a ship at 2 m/s or more.
* **No flight was a no-route scenario** and 6 of the 540 first plans were built at a margin under 12 m.

**What this says.** A planner that keeps a ship to its original schedule is the WORST arm of the three the moment ships wait for the vessel (63 against 98 and 93): it blocks the corridor the ship has left and the ship that stopped, and the vessel steers round a place nothing is. The plan with no prediction at all, rebuilt every 3 s from where the ships are, reaches 59 of 60 there. Estimating the velocity from the last 3 s repairs most of that (56 of 60) and not all. When ships hold their courses (react-none) the order reverses: prediction is worth 12 flights over the plain replan (44 against 32, p 0.05). When ships turn away the three arms are within three flights of one another (44, 47, 47) and nothing separates them. **So the choice between planning from where a ship is and planning from where it will be depends on whether the ship keeps its schedule, which is the thing this planner does not know.**

**What this would not say.** FOLLOW-UP 3's, 5's and the registration's lists stand: the rules are mine (a 4 degrees a second give-way turn to starboard and a wait at 0.5 m/s squared), a ship knows the vessel's exact position and velocity, the planner sees every ship's position exactly and the estimate is a two-point finite difference with no noise, the vessel cannot turn away or stop, and the current is not in the field. A real tracker has noise, and a noisy velocity estimate could be worse than the nominal belief. The reaction rules were not tuned on DEV or HELD6. HELD6's 60 scenarios per cell move by about nine flights between two sets for one arm (FOLLOW-UP 5), so the +3 of react-turn is inside that noise and the +18 of react-stop is not.

**What it leaves open (entered in `tools/ship/nextRounds.mjs`).** `nav-traffic-avoid-not-slow` (a vessel that turns away from a ship) is untouched. New: **`nav-belief-by-behaviour`**, an arm that decides between planning from where a ship is and from where it will be by watching whether ships keep the schedule it was told; and **`nav-estimate-with-noise`**, the same estimating arm with noisy position observations and a filter instead of a two-point difference.

## FOLLOW-UP 7 [SERIES B -- see note at FOLLOW-UP 6 of series B]: THE CURRENT IN THE FIELD (nextRounds entry `nav-current-in-field`, picked up 2026-11-23; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** The field does not know the current. HELD4's `hard-current` kind (mean up to 1.2 m/s on each horizontal axis, unsteady 0.2 to 0.5 m/s, weight error up to 0.6 percent, 260 s) was flown by `any` (the plan built once, the heading taken from the field) and reached 56 of 60 with 4 collisions. The autopilot reads its speed, alpha and beta relative to the WATER and the heading target is the NOSE's heading, so a current across the track pushes the ground track off the heading the field asked for: the vessel is carried sideways at about the current's cross-track speed while it turns, and the margin ladder (12, 8, 6, 3 m) was built for a still sea.

**Two things, in a new module `brain/subCurrentNav.mjs` (`brain/subHardNav.mjs` is not edited; it supplies the scenario, the plan, the field and the vessel).**
1. **A crab angle in the aim point.** The planner is TOLD the mean current c (the three means of the scenario, horizontal part; NOT the unsteady part, NOT the weight error). The field heading g is the ground course the field asks for. The nose heading flown is the one for which the water velocity V u plus c lies along g: with n the unit vector 90 degrees to g, `u.n = -(c.n) / V` (V = CRUISE, 3 m/s), clamped to +-0.9, and u = sqrt(1 - k^2) g + k n. A derived formula, no gain, nothing tuned.
2. **A margin that grows with the current.** The ladder's rungs are each raised by **DRIFT_M = |c_horizontal| x T_TURN**, where T_TURN = (pi / 2) x R_TURN / V = 1.5708 x 35 / 3 = **18.3 s**, the time of a quarter turn at the vessel's turn radius (about 35 m) and cruise speed: the distance the current carries the vessel while it turns a right angle. The raised rungs are tried first and the ordinary ladder (12, 8, 6, 3) after them, so a corridor too narrow for the raised margin is still planned.
   NOT in this round, and said now: **the current in the COST** (a cell costs more against the set) needs the field solver's cost model changed, and `brain/subFieldNav.mjs` is not edited here. The entry's `nav-current-in-field` stays OPEN for that part.

**Arms flown:** `any` (the reference: HELD4's, byte for byte, the current ignored), `any+crab`, `any+margin`, `any+crab+margin` (**designated**). Plan once at t = 0 (hard-current has no ships); everything else as in `flyHard`.

**Two strengths (2 kinds x 4 arms).** `x1.0`: `hardScenario(seed, "hard-current")` unchanged (the HELD4 kind). `x1.5`: the same scenario with the current's MEAN and its unsteady amplitude both multiplied by 1.5 (mean up to 1.8 m/s on an axis, up to 2.5 m/s in magnitude against a cruise of 3 m/s), the map, start, goal and weight error unchanged. `x1.5` exists because `any` is already at 93 percent at x1.0 and a gain of five flights has no room there.

**The set.** NEW: **HELD7, seeds 701 to 760 in each strength (120 scenarios, 480 flights), flown ONCE**, after the module, the study command (`tools/ship/subCurrentStudy.mjs`) and their gates are sabotaged. DEV (seeds 1 to 30) is flown once as a sanity run and is NOT a result. The registration allows ONE amendment before HELD7 is read: if DEV shows a crab clamp or a raised ladder to be degenerate (every flight at no route; the crab arm turning away from the goal) I amend that rule and write it here; nothing is changed after.

**Designated comparison and verdict.** `any+crab+margin` against `any`, paired on the same seeds. **x1.5 GAIN** = reaches **at least 5 more** than `any`. **x1.0 GAIN** = its collisions are **at most half** of `any`'s (a gain of five flights cannot be asked of a 93 percent arm) AND it reaches no fewer. **SUPPORTED** if both hold; **PARTLY SUPPORTED** if one; **NOT SUPPORTED** otherwise.

**Predictions, written before DEV and HELD7 (scored held or missed, moving nothing).**
* **C1**: at x1.5 `any` reaches under 80 percent (at most 47 of 60). 65 percent.
* **C2** (x1.5 gain): holds. 60 percent.
* **C3** (x1.0 gain): holds. 45 percent.
* **C4** (the crab alone does the work): at x1.5 `any+crab` reaches at least 3 more than `any+margin`. 55 percent.
* **C5** (the margin alone is the cheaper half): `any+margin` reaches no more than `any` at x1.0. 55 percent.
* **C6** (costs time): the designated arm's median arrival time is within 1.15 times `any`'s at both strengths. 70 percent.
* **C7**: the designated arm times out in at most 3 flights in all 120. 80 percent.
* **C8**: no scenario is a no-route scenario for the designated arm's first plan at the raised ladder AND the ordinary one (at most 1 in 120). 85 percent.

**What a result would not say.** The mean current is known EXACTLY by the planner and the unsteady part and the weight error not at all; a vessel that must estimate the current (from its own drift) is another round. The current is horizontal-mean plus a fixed-frequency unsteady part from one generator; real currents have shear, eddies and reversals. The crab is a ground-course correction, not a trajectory plan: the field is still a still-sea field. FOLLOW-UP 3's and 5's lists stand (a perfect position fix, an exact map, one hull, one autopilot). The x1.5 strength is a second condition of my own making, not a measured one.

### DEV NOTE TO FOLLOW-UP 7 [SERIES B] (2026-11-23; made BEFORE HELD7 was read or flown; DEV is not a result and nothing registered above is changed)

The DEV sanity run (`node tools/ship/subCurrentStudy.mjs --set dev`, seeds 1 to 30, 2 strengths x 4 arms, 240 flights, 7 s) found NEITHER rule degenerate, the only thing the registration allowed an amendment for: no first plan was a no-route scenario at the raised or the ordinary ladder, and the crab arm never turned away from its goal. Read for sanity, not tuned on: `any` reached 26 of 30 at x1.0 and 16 at x1.5; `any+crab` 28 and 20; `any+margin` 23 and 14; the designated `any+crab+margin` 28 and 17. At x1.5 the crab arms time out more (6 and 7 of 30 against `any`'s 3): a current of up to 2.5 m/s against a cruise of 3 m/s leaves a ground speed near 0.5 m/s on a head-on leg, and the 260 s limit is the cost of staying on the course. That is the vessel's physics and not a defect of the rule, and C7 (at most 3 designated timeouts in all) is expected to be MISSED; it is not amended. The raised margin alone did NOT help on DEV (`any+margin` below `any` at both strengths), a finding I will read against C5 and not tune. HELD7 is flown next, once.

## RESULT OF THE CURRENT IN THE FIELD (2026-11-23; `node tools/ship/subCurrentStudy.mjs --set held7 --write`, HELD7 = seeds 701 to 760 of hard-current at two strengths, read once; every flight is in `brain/subCurrentHeld7.jsonl`, 480 records): **PARTLY SUPPORTED by the registered rule, and the designated arm was the wrong one** -- `any+crab+margin` (designated) held the x1.0 gain (2 collisions against `any`'s 4, 58 reached against 56) and missed the x1.5 gain (41 against 38, +3, the bar 5). The arm that did the work was the CRAB ALONE.

The module, the study command and their gates were sabotaged first (the module 64 mutants, 50 red and 14 declared equivalent or not reached; the study command 84 mutants, 82 red and 2 equivalent; both logged in the gate headers), the DEV note was written, and the set was flown once, after that, as registered above:

| strength | arm | reached | collided | left | timeout | median time (s) | path / chord | median min clearance (m) |
|---|---|---|---|---|---|---|---|---|
| x1.0 | any (reference) | 56 / 60 (93%) | 4 | 0 | 0 | 155.6 | 1.09 | 10.0 |
| x1.0 | any+crab | **60 / 60 (100%)** | 0 | 0 | 0 | 145.6 | 1.03 | 14.1 |
| x1.0 | any+margin | 56 / 60 (93%) | 3 | 0 | 1 | 172.2 | 1.20 | 22.3 |
| x1.0 | **any+crab+margin** | 58 / 60 (97%) | 2 | 0 | 0 | 159.1 | 1.12 | 24.9 |
| x1.5 | any (reference) | 38 / 60 (63%) | 12 | 0 | 10 | 159.0 | 1.12 | 7.1 |
| x1.5 | any+crab | **48 / 60 (80%)** | 1 | 0 | 11 | 135.5 | 1.03 | 12.8 |
| x1.5 | any+margin | 34 / 60 (57%) | 15 | 3 | 8 | 182.4 | 1.20 | 8.9 |
| x1.5 | **any+crab+margin** | 41 / 60 (68%) | 9 | 0 | 10 | 154.2 | 1.10 | 13.6 |

**Predictions scored (held or missed, moving nothing).** **C1 held** (`any` reached 38 at x1.5, the bar 47). **C2 MISSED** (+3). **C3 held**. **C4 held** (`any+crab` 48 against `any+margin` 34). **C5 held** (`any+margin` 56 against `any`'s 56). **C6 held** (time ratios 1.02 and 0.97). **C7 MISSED** (the designated arm timed out in 10 flights at x1.5, the bar 3; the DEV note said to expect it). **C8 held** (no scenario had no route).

**Post hoc, from the 480 recorded flights (labelled: none of it was registered and none of it moves the verdict).** Paired on the same 60 seeds, flights gained / lost, exact two-sided sign test:
* **`any+crab` against `any`:** x1.0 4 gained, 0 lost (p 0.125); **x1.5 10 gained, 0 lost (p 0.002)**. It reached every one of the 60 at x1.0, with no collision, and cut collisions at x1.5 from 12 to 1.
* **`any+margin` against `any`:** x1.0 3 and 3; x1.5 1 gained, 5 lost (p 0.22). The raised margin alone does not help and costs time (path over chord 1.20 against 1.09).
* **`any+crab+margin` against `any+crab`:** x1.5 **0 gained, 7 lost (p 0.016)**; x1.0 0 and 2. Adding the margin to the crab makes it WORSE.
* **What is left of the crab arm at x1.5:** 11 timeouts and 1 collision. The 11 are flights that stay on the course against a current averaging 2.04 m/s (the whole x1.5 set averages 1.48) with a cruise of 3 m/s; `any` timed out in 10 of its own, and the crab turns 12 of its collisions into 9 more reached and 2 more timeouts. A real vessel would burn more thrust or take the lee, and neither is in this round.

**What this says.** The field does not know the current, and the cheapest correction is the aim point: pointing the nose so the ground track lies on the course the field asked for turned 93 percent into 100 at the HELD4 strength and 63 into 80 at 1.5 times it, with one collision where `any` had twelve. The margin raised by the quarter-turn drift did not do what it was written for: it rounds corridors off the plan's shortest line (path over chord 1.20) and the vessel spends longer exposed to the unsteady part of the current. Within this model the registered designated arm was the worse of the two combinations, which the registration could not know and which is entered above, not hidden.

**What this would not say.** The registration's list stands: the planner is told the MEAN current exactly (a vessel that has to estimate it from its own drift is not here), nothing of the unsteady part or the weight error, the current is one generator's, and x1.5 is a condition of my own making. The crab is a ground-course correction, not a trajectory plan, and the clamp 0.9 was not tuned. The 11 remaining timeouts are a speed limit of the model (a head-on leg in a current close to the cruise speed), not a navigation fault. HELD7's 60 scenarios per cell move by about nine flights between two sets for one arm (FOLLOW-UP 5), so the x1.0 differences (4 flights) are inside that and the x1.5 crab gain (10, p 0.002, 0 lost) is not.

**What it leaves open (entered in `tools/ship/nextRounds.mjs`).** `nav-current-in-field` PARTLY done: the crab angle is in and works, the raised margin is out as written; the current IN THE COST (a cell costs more against the set) and the turn radius in the margin are untouched. New: **`nav-current-estimated`**, the crab arm with the mean current ESTIMATED from the vessel's own drift (ground velocity against water velocity) instead of told.

## FOLLOW-UP 8 [SERIES B -- see note at FOLLOW-UP 6 of series B]: A VESSEL THAT TURNS AWAY FROM A SHIP (nextRounds entry `nav-traffic-avoid-not-slow`, picked up 2026-11-23; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** FOLLOW-UP 5's designated arm (`any+predict+edge+yield`) reached 40 of 60 on HELD5; 14 of its 16 collisions were with ships, and slowing to 2.0 m/s for a ship did not change that count. The plan routes round a ship's predicted capsule; when the capsule is wrong or the vessel is already inside the encounter, the only thing the vessel does is slow down. A vessel can also TURN away.

**One new thing, in a new module `brain/subAvoidNav.mjs` (`brain/subHardNav.mjs` is not edited; it supplies the scenario, the plan, the field and the vessel).** The world is HELD5's and FOLLOW-UP 6's `react-none`: `hardScenario(seed, "hard-traffic")` unchanged, every ship holds course and speed, the planner is told each ship's velocity exactly (`posAt`). Every tick the arm takes the heading `h0` the plan gives and asks: holding `h0` at the cruise speed (3 m/s), does the vessel come within r + half-hull + **SHIP_CLEAR = 30 m** of any ship (one the vessel does not pass beneath) at any whole second of the next **SHIP_LOOK_S = 25 s**? If not, `h0` is flown unchanged. If so, the heading is the first of `h0 + d` for d = +15, -15, +30, -30, ... +90, -90 degrees (**AVOID_STEP = 15 degrees, AVOID_MAX = 90 degrees**; starboard first on a tie) that (a) clears every ship by SHIP_CLEAR over the same 25 s and (b) clears every STATIC obstacle (island, iceberg, wall disc the vessel does not pass beneath) by r + half-hull + **STATIC_CLEAR = 12 m** (the ladder's top rung) over the same 25 s. If no candidate qualifies, `h0` is flown. The vessel's heading is assumed to change at once for the test (OPTIMISTIC: it turns at about 35 m radius; SHIP_CLEAR is what absorbs that). The numbers are the ordinary-ship values of FOLLOW-UP 6 and are NOT tuned.

**Arms flown (HELD5's world, 3 arms):** `any+predict+edge+yield` (the reference, HELD5's designated arm byte for byte), `any+predict+edge+avoid` (**designated**: the plan of the reference WITHOUT the slow-down, plus the turn) and `any+predict+edge+yield+avoid` (the reference's slow-down AND the turn). Edge +20 m, yield speed 2.0 m/s, ladder 12, 8, 6, 3 m, REPLAN_S 3, HORIZON_S 30, 260 s: as in FOLLOW-UP 5.

**The set.** NEW: **HELD8, seeds 801 to 860 of hard-traffic (60 scenarios, 180 flights), flown ONCE**, after the module, the study command (`tools/ship/subAvoidStudy.mjs`) and their gates are sabotaged. DEV (seeds 1 to 30) is flown once as a sanity run and is NOT a result. The one amendment allowed before HELD8 is read: if DEV shows the avoid rule degenerate (it never fires, or every candidate fails so it never turns) I amend the rule and write it here.

**Designated comparison and verdict.** `avoid` against the reference, paired on the same seeds. **GAIN** = reaches at least **5 more** AND its collisions with ships are **at most half** of the reference's. **SUPPORTED** if both hold; **PARTLY SUPPORTED** if one; **NOT SUPPORTED** otherwise.

**Predictions, written before DEV and HELD8 (scored held or missed, moving nothing).**
* **A1**: the reach gain (at least 5 more) holds. 50 percent.
* **A2**: ship collisions at most half the reference's. 50 percent.
* **A3**: the designated arm's exits (left the region) are at most the reference's. 55 percent.
* **A4**: `avoid+yield` reaches at least as many as `avoid`. 50 percent.
* **A5**: the designated median arrival time is at most 1.25 times the reference's. 75 percent.
* **A6**: the designated arm times out in at most 3 flights. 80 percent.
* **A7**: the designated arm reaches 80 percent (48 of 60), FOLLOW-UP 5's bar. 20 percent.

**What a result would not say.** FOLLOW-UP 3's, 5's and 6's lists stand (a perfect position fix, an exact map, ships that hold course and cannot see the vessel, the velocity told exactly, one hull and autopilot, the current not in the field). The turn is tested as if instant. The look-ahead test uses the SHIP'S true velocity as the planner was told it. A stop, a reverse, an edge COST in the field, a capsule that is the ship's reach and the 36 m-wall exits are NOT in this round, and the entry stays OPEN for them.

### DEV NOTE TO FOLLOW-UP 8 [SERIES B] (2026-11-23; made BEFORE HELD8 was read or flown; DEV is not a result and nothing registered above is changed)

The DEV sanity run (seeds 1 to 30 of hard-traffic, 3 arms, 90 flights, 36 s) found the avoid rule NEITHER dead nor degenerate, the only thing the registration allowed an amendment for: it fires in 26,472 ticks and turns in 18,794 of them, and in 7,678 no candidate qualified (stuck, the plan's heading flown). The reference arm is `flyHard`'s flight byte for byte (the identity the gate shows). Read for sanity, not tuned on: the reference reached 20 of 30 with 7 ship collisions; the designated `avoid` 20 of 30 with 4 ship collisions, 2 exits (the reference had none) and 4 berg collisions in all; `yield+avoid` 21 of 30 with 6 ship collisions. So the turn trades ship collisions for berg collisions and exits on DEV; the reach gain of 5 looks unlikely, and A1 and A7 are expected to be MISSED. Nothing is amended. HELD8 is flown next, once.

## RESULT OF A VESSEL THAT TURNS AWAY (2026-11-23; `node tools/ship/subAvoidStudy.mjs --set held8 --write`, HELD8 = seeds 801 to 860 of hard-traffic, read once; every flight is in `brain/subAvoidHeld8.jsonl`, 180 records): **NOT SUPPORTED** -- `any+predict+edge+avoid` reached **40 of 60** against the reference's 36 (+4, the bar 5), and its ship collisions fell from 18 to 11 (not half).

The module, the study command and their gates were sabotaged first (the module 96 mutants, 62 red on the first pass, rows added, 18 left declared equivalent or not reached; the study command 70 mutants, 68 red and 2 equivalent; both logged in the gate headers), the DEV note was written, and the set was flown once, after that, as registered above:

| arm | reached | collided (with ships) | left | timeout | median time (s) | path / chord | median min clearance (m) |
|---|---|---|---|---|---|---|---|
| any+predict+edge+yield (reference) | 36 / 60 (60%) | 22 (18) | 2 | 0 | 164.3 | 1.18 | 8.5 |
| **any+predict+edge+avoid** (designated) | 40 / 60 (67%) | 15 (11) | 5 | 0 | 170.1 | 1.32 | 14.6 |
| any+predict+edge+yield+avoid | 34 / 60 (57%) | 22 (21) | 4 | 0 | 159.5 | 1.20 | 7.7 |

**Predictions scored (held or missed, moving nothing).** **A1 MISSED** (+4). **A2 MISSED** (11 ship collisions against 18, the bar 9). **A3 MISSED** (5 exits against 2). **A4 MISSED** (`yield+avoid` 34 against `avoid`'s 40). **A5 held** (time ratio 1.03). **A6 held** (no timeouts). **A7 MISSED** (40, the bar 48).

**Post hoc, from the 180 recorded flights (labelled: none of it was registered and none of it moves the verdict).** Paired on the same 60 seeds, flights gained / lost, exact two-sided sign test: `avoid` against the reference 11 and 7 (p 0.48); `yield+avoid` against the reference 5 and 7 (p 0.77); `avoid` against `yield+avoid` 14 and 8 (p 0.29). Collisions by kind: the reference 18 ships and 4 bergs; `avoid` 11 ships and 4 bergs; `yield+avoid` 21 ships and 1 berg. The rule fired in 59,167 ticks of the designated arm's flights and turned in 72 percent of them; in 28 percent no candidate qualified and the plan's heading was flown. 16 of the designated arm's 20 failures had at least one stuck tick.

**What this says.** Turning away from a ship does what it is for (ship collisions fall by seven, 18 to 11) and costs what a turn costs: the vessel leaves the plan's line, travels a third further (path over chord 1.32 against 1.18), and 5 flights left the region where 2 did. The net is four more arrivals, which is inside the nine-flight set-to-set movement FOLLOW-UP 5 measured and nowhere near a signature (p 0.48). Slowing as well made it worse (34), not better: the slower vessel is inside the ships' reach for longer. Nothing registered held except the cost of time and the timeouts. FOLLOW-UP 5's account stands: a quarter of the fires have no safe heading inside 90 degrees given the clearance 30 m and an instant turn, and those are the flights that fail, so a vessel that can only turn is not enough; the entry's other options (a stop, a reverse, a capsule that is the ship's reach, the exits through the edge band) are the ones left.

**What this would not say.** The registration's list stands: the turn was tested as if instant (the real vessel takes about 35 m to turn, which makes the flown result WORSE than the rule's own test, not better), the ships hold course and the planner knows their velocity, the clearances were the ordinary-ship values of FOLLOW-UP 6 and not tuned, and one set of 60 moves by about nine flights. A 90-degree limit and a 15-degree step were not swept.

**What it leaves open (entered in `tools/ship/nextRounds.mjs`).** `nav-traffic-avoid-not-slow` stays OPEN for a stop, a reverse, a capsule that is the ship's reach and the edge exits. New: **`nav-avoid-turn-radius`**, the same rule with the candidate tested against the vessel's own turning arc (a circle of about 35 m radius) instead of a straight line after an instant turn, on fresh seeds.

## FOLLOW-UP 9 [SERIES B -- see note at FOLLOW-UP 6 of series B]: THE ANY-ANGLE ARM'S MARGINS SWEPT (nextRounds entry `nav-margin-sweep-any`, picked up 2026-11-23; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** The any-angle arm's margins were never swept. 12 m was chosen on DEV for the cell arms and carried over; the harder test added a ladder 12, 8, 6, 3 m without sweeping its top rung, and the vertical margin (**VMARGIN = 5 m**: the planner blocks an iceberg when its keel plus 5 m exceeds the shallower of the start and waypoint depths) was never moved. Both write-ups say so as an open caveat.

**Two parameters, in a new module `brain/subMarginSweep.mjs` (`brain/subHardNav.mjs` is not edited; its `flyHard` already takes a ladder, and the vertical margin is moved through the scenario's `minDepth`).**
1. **The ladder's top rung `T`** in {8, 12, 16, 20, 24} m. The ladder tried is `T` followed by the rungs of the incumbent ladder (12, 8, 6, 3) that are SMALLER than `T` (T = 12: 12, 8, 6, 3 = the incumbent; T = 8: 8, 6, 3; T = 20: 20, 12, 8, 6, 3).
2. **The vertical margin `V`** in {2, 5, 8, 12} m. `keel + V > minDepth` equals `keel + 5 > minDepth - (V - 5)`, so a flight at `V` is flown on a copy of the scenario whose `minDepth` is `minDepth - (V - 5)`, which moves the plan's block test and the ship conflict test together and nothing else (the collision test reads the real keel and depth and is untouched).
The incumbent is **(T, V) = (12, 5)**. 5 x 4 = 20 cells.

**What is flown.** The arm is `any` (HELD4's designated arm in hard-islands and hard-gaps: the plan built once at t = 0), in the two static kinds **hard-islands** and **hard-gaps**. SECONDS_HARD 260 and everything else as in `flyHard`. No ships, no current in these kinds.

**The selection rule (written before DEV).** DEV (seeds 1 to 30 of each kind: 20 cells x 2 kinds x 30 = 1,200 flights) is flown once and is NOT a result. The cell chosen is the **best NON-INCUMBENT cell on DEV**: the most reached (pooled over the two kinds), then the fewest collisions, then the smallest distance from the incumbent (|T - 12| + |V - 5|), then the smaller T. It is chosen from 19 cells on 60 scenarios, so its DEV margin over the incumbent is an overstatement by construction (the winner's curse); the held read is the safeguard and is the only result.

**The set.** NEW: **HELD9, seeds 901 to 960 of each of hard-islands and hard-gaps (120 scenarios), flown ONCE**, the incumbent and the DEV-chosen cell on every scenario (240 flights), after the module, the study command (`tools/ship/subMarginStudy.mjs`) and their gates are sabotaged. No amendment is allowed after DEV is read; the grid and the rule above are the whole of it.

**Designated comparison and verdict.** The DEV-chosen cell against the incumbent, paired on the same HELD9 seeds. **GAIN** = the chosen cell reaches at least **5 more** than the incumbent pooled over the 120 scenarios AND loses no more than **2** in either kind (reaches no fewer than the incumbent minus 2 in each kind). **SUPPORTED** (the incumbent margins were not the best and the sweep found better) if the gain holds; **NOT SUPPORTED** (the incumbent's margins stand) if the chosen cell reaches no more than 2 more pooled; **PARTLY SUPPORTED** otherwise (a gain of 3 to 4 pooled, or 5 or more with a kind losing more than 2).

**Predictions, written before DEV and HELD9 (scored held or missed, moving nothing).**
* **M1**: on DEV some non-incumbent cell reaches at least 3 more than the incumbent, pooled (of 60). 60 percent.
* **M2**: the verdict is NOT SUPPORTED (the incumbent stands on a fresh set). 55 percent.
* **M3**: the DEV-chosen cell has a top rung `T` above 12. 40 percent.
* **M4**: the DEV-chosen cell's vertical margin is above 5. 40 percent.
* **M5**: on DEV the cell (8, 2) (the thinnest margins) reaches fewer than the incumbent. 70 percent.
* **M6**: on HELD9 the chosen cell reaches at least as many as the incumbent pooled. 60 percent.

**What a result would not say.** One map generator, one hull, one autopilot, an exact map and fix, and no ships or current in the two kinds swept (the margin for traffic and for a current is a different question: FOLLOW-UP 7 found the raised margin did NOT help in a current). The sweep is a grid of 20 on one fixed `any` plan; the margin is not swept for the cell arms, nor against the edge band. HELD9's 60 scenarios per kind move by about nine flights between two sets for one arm (FOLLOW-UP 5), so a gain under five pooled over 120 is inside the noise this set has.

### DEV NOTE TO FOLLOW-UP 9 [SERIES B] (2026-11-23; made BEFORE HELD9 was read or flown; DEV is not a result and nothing registered above is changed except ONE TIE-BREAK, said here)

**What DEV showed.** The sweep (20 cells x 2 kinds x seeds 1 to 30, 1,200 flights, 30 s) found the plan's margins nearly FLAT on the DEV set: pooled reached out of 60 was **58** at top rung 8 and 20, **59** at 12, 16 and 24, in EVERY vertical margin (2, 5, 8 and 12 gave the same count at each top rung). The incumbent (12, 5) reached 59 of 60 with 1 collision; the `any` arm is at its ceiling on these two kinds, so a gain of 5 pooled over 120 is not within reach and **M1 (a non-incumbent cell 3 above the incumbent) is MISSED**; **M5 (T8V2 below the incumbent) is held** (58 against 59). The vertical margin has NO effect on any DEV flight outcome although it does change the plan's block test (checked by hand: 10, 14 and 27 of the 89 finite-keel obstacles in these 60 scenarios flip their block decision at V = 2, 8 and 12): the icebergs it flips are out of the way of the flown route.

**The tie-break the registration lacked.** The selection rule ended at "the smaller T", and DEV has a TIE that rule does not break: T12V2 and T12V8 are both 59 of 60 with 1 collision, both at distance 3 from the incumbent, both at T = 12. Before HELD9 was read I added **"then the smaller vertical margin"** (the chosen cell is therefore **T12V2**, which is the incumbent's ladder with the thinnest vertical margin); it is in the study command's code and its gate and in the registration's rule above only through this note. It was added knowing DEV's counts, not blind to them, and it is the plain reading of "the more cautious change is the smaller one"; the alternative (T12V8) would have been the same result on HELD9 by the DEV evidence that V does not move a flight, but that is a prediction, not a fact.

**M3 and M4** (the chosen cell's top above 12; its vertical above 5) are therefore decided: M3 MISSED (T = 12), M4 MISSED (V = 2). HELD9 is flown next, once; it will read T12V2 against the incumbent T12V5, which differ ONLY in the vertical margin.

## RESULT OF THE ANY-ANGLE ARM'S MARGINS SWEPT (2026-11-23; `node tools/ship/subMarginStudy.mjs --set held9 --write`, HELD9 = seeds 901 to 960 of hard-islands and of hard-gaps, read once; every flight is in `brain/subMarginHeld9.jsonl`, 240 records): **NOT SUPPORTED -- the incumbent's margins stand.** The DEV-chosen cell T12V2 and the incumbent T12V5 each reached **118 of 120** (59 and 59 by kind), the same two collisions (islands seed 901, gaps seed 927), a pooled gain of 0.

The module, the study command and their gates were sabotaged first (the module 17 mutants, all killed after one row was added; the study command 107 mutants, 96 red on the first pass, 9 of the 11 survivors killed by rows and 2 declared equivalent; logged in the gate headers), the DEV note was written (with the one tie-break it added, disclosed there), and the set was flown once, after that, as registered:

| cell | ladder | reached | collided | left | timeout | median time (s) | islands | gaps |
|---|---|---|---|---|---|---|---|---|
| T12V5 (incumbent) | 12, 8, 6, 3 | 118 / 120 (98%) | 2 | 0 | 0 | 128.6 | 59 / 60 | 59 / 60 |
| **T12V2** (DEV-chosen) | 12, 8, 6, 3 | 118 / 120 (98%) | 2 | 0 | 0 | 128.6 | 59 / 60 | 59 / 60 |

**Predictions scored (held or missed, moving nothing).** **M1 MISSED** (on DEV no cell reached more than 59 of 60, the incumbent's own count). **M2 held** (the verdict is NOT SUPPORTED). **M3 MISSED** (the chosen top rung is 12). **M4 MISSED** (the chosen vertical margin is 2). **M5 held** (T8V2 reached 58 on DEV against the incumbent's 59). **M6 held** (118 against 118).

**Post hoc (labelled).** The two cells differ in only 10 of the 120 flights, and in none of them in the outcome: the arrival times differ by 24 s earlier to 19 s later (the path by 66 m shorter to 52 m longer), so the vertical margin changes the PLAN in those scenarios and not what happens to the vessel in them. The two failures are the same flights in both cells.

**What this says.** On the two static kinds (islands, gaps), the any-angle arm at 12, 8, 6, 3 m and a 5 m vertical margin is at its ceiling (59 of 60 on DEV, 118 of 120 on HELD9) and neither moving the top rung (8 to 24 m, DEV only) nor the vertical margin (2 to 12 m) changed a flight's outcome in the 1,200 DEV flights beyond the top-rung differences of one flight (58 at tops 8 and 20, 59 at 12, 16 and 24). The caveat both write-ups carried (that the margins were never swept) is answered for these two kinds: they do not matter there, because there is nothing left to gain.

**What this would not say.** HELD9 read only T12V2 against the incumbent; the other 18 cells were read on DEV (30 seeds per kind), where the best of them equalled the incumbent, and were not flown on HELD9. A ceiling effect hides a margin that would matter on a harder map (a denser one, or a narrower gap than 24 m); the generator's widths (24, 32, 40 m) were not varied here. The kinds with ships and with a current were NOT swept (FOLLOW-UP 7 found a raised margin made things worse in a current, and the edge band of FOLLOW-UP 5 is another margin). One hull, one autopilot, an exact map and fix.

**What it leaves open (entered in `tools/ship/nextRounds.mjs`).** `nav-margin-sweep-any` is CLOSED for the two static kinds; the traffic arm's margin and the cell arms' margins are not swept (new entry **`nav-margin-sweep-traffic`**: the ladder's top rung and the edge band's extra width on the `any+predict+edge+yield` arm in hard-traffic, where the arm is NOT at its ceiling (60 percent)).

## FOLLOW-UP 10 [SERIES B -- see note at FOLLOW-UP 6 of series B]: MISSIONS AND WHAT A METRE COSTS (nextRounds entry `nav-missions-and-cost`, picked up 2026-11-23; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** Every flight so far is ONE waypoint, and a detour costs nothing. FOLLOW-UP 5 and 6 found `any+predict` flew paths 18 to 25 percent longer than `any+replan`; whether that matters depends on what a metre costs. The submarine's energy model already exists (`physics/mechanics/subNeeds.mjs`, `brain/NEEDS_AND_LIMITS.md`): a BATTERY of 3.0 MJ, electrical power = 200 W hotel + |thrust x forward speed| / 0.5, and a dead screw (thrust forced to 0) at 0 J. Measured by that model's own trim (no flight): holding **3.0 m/s costs 8,025 W = 2,675 J per metre; 2.5 m/s 1,891 J/m; 2.0 m/s 1,259 J/m** (the drag is quadratic, so a metre at cruise costs twice a metre at 2 m/s). A 3 MJ battery therefore carries about **1,120 m at cruise** and a detour is not free.

**One new thing, in a new module `brain/subMissionNav.mjs` (`brain/subHardNav.mjs` and `physics/mechanics/subNeeds.mjs` are not edited; they supply the scenario, the plan, the field, the vessel and the energy).** A MISSION is `hardScenario(seed, "hard-traffic")` (ships hold course and the planner is told their velocity, as in HELD5) with TWO intermediate waypoints between the start and the scenario's own goal: **start -> W1 -> W2 -> goal**. The waypoints are drawn by a seeded generator (not the scenario's): uniform x in [40, 360] m, y in [-100, 100] m, depth uniform in [20, 35] m, accepted when (a) at least r + half-hull + **40 m** from every STATIC obstacle, (b) each leg is at least **120 m**, and (c) the sum of the three chords is between **600 and 850 m** (the cruise energy of that chord is 0.53 to 0.76 of the battery: feasible, with a detour budget of 31 to 88 percent); up to 500 draws, and a seed with no acceptable draw is dropped and counted. A waypoint is reached within 10 m horizontally and 4 m in depth (`missionTask.reached`); on reaching one the plan is rebuilt toward the next. The mission's `minDepth` is the shallowest of the start and the waypoint depths. A mission ends: **complete** (the goal reached with charge left), **energy-out** (the charge hit 0 before the goal; the screw is dead and the vessel drifts: stated in the record as the first tick it was 0), **collided**, **left**, **timeout** at **450 s** (1.5 x the longest chord at cruise, rounded). The energy is the needs layer's: class `battery`, started full, the energy integrated by `stepNeeds` every tick; nothing is refilled (the vessel is never within 0.7 m of the surface).

**Arms flown (4):** `any+replan` (the plan rebuilt every 3 s with each ship where it is, no prediction: the SHORT arm), `any+predict+edge` (the prediction without the slow-down), `any+predict+edge+yield` (**the reference**, HELD5's designated arm: the one that flew the longest paths and slows to 2.0 m/s for a ship), and `any+predict+edge+yield@2.5` (**designated**: the reference with the cruise speed capped at **2.5 m/s**, the middle of the screw's table: 1,891 against 2,675 J/m, 29 percent less a metre, 20 percent longer on the clock). Edge +20 m, yield speed 2.0 m/s, ladder 12, 8, 6, 3 m, REPLAN_S 3, HORIZON_S 30: as in FOLLOW-UP 5.

**The set.** NEW: **HELD10, seeds 1001 to 1060 of hard-traffic (60 missions, 240 flights), flown ONCE**, after the module, the study command (`tools/ship/subMissionStudy.mjs`) and their gates are sabotaged. DEV (seeds 1 to 30) is flown once as a sanity run and is NOT a result. The one amendment allowed before HELD10 is read: if DEV shows the missions degenerate (almost every mission dropped for want of waypoints, or every arm dead by energy-out before the first waypoint) I amend the waypoint rule and write it here.

**Designated comparison and verdict.** The designated arm against the reference, paired on the same seeds. **GAIN** = the designated arm completes at least **5 more** missions than the reference. **COST MATTERS** = the reference runs out of energy in at least **5** of the 60. **SUPPORTED** if both hold; **PARTLY SUPPORTED** if one; **NOT SUPPORTED** otherwise (a metre's cost does not change which arm to fly).

**Predictions, written before DEV and HELD10 (scored held or missed, moving nothing).**
* **E1**: the reference runs out of energy in at least 5 of 60 (COST MATTERS). 45 percent.
* **E2**: the designated arm completes at least 5 more than the reference (GAIN). 40 percent.
* **E3**: `any+replan` completes at least as many as the reference (the short arm wins once energy counts). 40 percent.
* **E4**: the designated arm times out in more missions than the reference (the 450 s limit costs the slower vessel). 60 percent.
* **E5**: the designated arm's energy-outs are at most half the reference's. 45 percent.
* **E6**: the designated arm completes at least 36 of 60 (the one-waypoint reference's HELD8 rate, 60 percent, held over three legs). 20 percent.

**What a result would not say.** FOLLOW-UP 3's, 5's and 6's lists stand (a perfect position fix, an exact map, ships that hold course and cannot see the vessel, the velocity told exactly, one hull and autopilot, the current not in the field). The energy model is TANK-SCALE and the battery's 3 MJ is its default, not a measured submarine; no waypoint has a task to do and none is optional; the order is fixed (no travelling-salesman choice); no recharging by surfacing is planned (the vessel never surfaces) and a detour is not priced INSIDE the plan (an edge COST in the field is another round). The speed cap is one value, not swept.

### DEV NOTE TO FOLLOW-UP 10 [SERIES B] (2026-11-23; made BEFORE HELD10 was read or flown; DEV is not a result and nothing registered above is changed)

The DEV sanity run (seeds 1 to 30 of hard-traffic as three-leg missions, 4 arms, 120 flights, 57 s) found the missions NEITHER degenerate nor dropped, the only thing the registration allowed an amendment for: no seed was dropped for want of waypoints (18.4 draws on average, chord sums 605 to 846 m) and the arms are not all dead by energy-out before the first waypoint. Read for sanity, not tuned on: completed of 30 were `any+replan` 16, `any+predict+edge` 17, the reference `any+predict+edge+yield` 19 and the designated `@2.5` 17; energy-outs 0, 2, 1 and 0; collisions 14, 10, 10 and 10 (collisions with ships and icebergs, not energy, are what ends most missions); timeouts 0, 0, 0 and 3. Mean joules a metre flown were 2,889, 2,905, 2,522 and 1,864. So on DEV energy-out is rare (1 mission for the reference) and the designated arm saved 26 percent a metre at the cost of time-outs: **E1 (5 energy-outs in 60) and E2 (5 more completed) are both looking unlikely and are expected to be MISSED**; nothing is amended. HELD10 is flown next, once.

## RESULT OF MISSIONS AND WHAT A METRE COSTS (2026-11-23; `node tools/ship/subMissionStudy.mjs --set held10 --write`, HELD10 = seeds 1001 to 1060 of hard-traffic as three-leg missions on the 3 MJ battery, read once; every flight is in `brain/subMissionHeld10.jsonl`, 240 records): **NOT SUPPORTED -- on this battery a metre's cost did not decide which arm to fly.** The reference ran out of energy in **1** of 60 missions (the bar 5) and the 2.5 m/s arm completed **43**, the same as the reference's 43 (the bar +5).

The module, the study command and their gates were sabotaged first (the module 104 mutants, 76 red on the first pass, a row added, 26 left declared equivalent or not reached; the study command 64 mutants, 62 red and 2 equivalent; both logged in the gate headers), the DEV note was written, and the set was flown once, after that, as registered above:

| arm | completed | energy-out | collided | left | timeout | median time (s) | median MJ used | median J/m | path / chord |
|---|---|---|---|---|---|---|---|---|---|
| any+replan | 43 / 60 (72%) | 0 | 17 | 0 | 0 | 294.2 | 2.31 | 2,840 | 1.19 |
| any+predict+edge | 40 / 60 (67%) | 3 | 16 | 1 | 0 | 301.3 | 2.32 | 2,851 | 1.20 |
| any+predict+edge+yield (reference) | 43 / 60 (72%) | 1 | 14 | 2 | 0 | 319.2 | 2.29 | 2,765 | 1.21 |
| **any+predict+edge+yield@2.5** (designated) | 43 / 60 (72%) | 0 | 14 | 3 | 0 | 375.9 | 1.64 | 1,980 | 1.23 |

**Predictions scored (held or missed, moving nothing).** **E1 MISSED** (1 energy-out, the bar 5). **E2 MISSED** (43 against 43). **E3 held** (`any+replan` 43, the reference 43). **E4 MISSED** (no arm timed out: the 450 s limit did not bind even for the slow arm, whose median mission took 376 s). **E5 held** (0 energy-outs against 1, at most half). **E6 held** (43, the bar 36: the one-waypoint reference rate of 60 percent survives three legs, at 72 percent, because HELD10's missions are a different draw from HELD8's single legs and are not comparable beyond that).

**Post hoc (labelled; none of it registered, none of it moves the verdict).** Paired on the same 60 missions, completed gained / lost against the reference: `any+replan` 9 and 9 (p 1.0); `any+predict+edge` 3 and 6 (p 0.51); the 2.5 m/s arm 5 and 5 (p 1.0). Collisions by kind: `any+replan` 16 ships and 1 iceberg; `any+predict+edge` 14 and 2; the reference 12 and 2; the 2.5 m/s arm 10 and 4. The reference's completed missions finished with a median of 0.54 MJ left and a minimum of **0.09 MJ**; the 2.5 m/s arm's with a median of 1.19 MJ. The reference's only energy-out was a 758 m mission that died after two legs.

**What this says.** The energy model prices a metre at 2,675 J at cruise and 1,259 J at 2 m/s, and a three-leg mission of 600 to 850 m uses about 1.6 to 2.3 MJ of a 3 MJ battery at cruise: that is close enough to the limit that the cheapest arm saves 0.65 MJ a mission (2.29 against 1.64) and the thinnest margin of the reference was 3 percent of the battery. But the missions that fail here fail to collisions (14 to 17 of the 60 in every arm, 10 to 16 of them with ships) and to 1 to 3 exits: energy ended 1 mission in 60 for the reference and none for two of the arms, so "what a metre costs" is **not what separates the arms on this battery**; collisions with ships are. Arrival time is what the saving costs (376 against 319 s median), and no timeout bound it. A smaller battery, a longer chord window or a hotel load higher than 200 W would make energy bind; none of those was tried.

**What this would not say.** FOLLOW-UP 3's, 5's, 6's lists stand. The 3 MJ battery is the needs layer's tank-scale default; a mission that used 1.6 to 2.3 MJ was chosen by the chord window I wrote (600 to 850 m) and not by any real task; the order is fixed, no waypoint is optional, no waypoint has a task; the detour is not priced INSIDE the plan (an edge cost in the field, the entry's second idea, is not done). The single speed cap of 2.5 m/s was not swept. HELD10's 60 missions per arm move by about nine between two sets for one arm.

**What it leaves open (entered in `tools/ship/nextRounds.mjs`).** `nav-missions-and-cost` is CLOSED for what it asked (multi-waypoint missions, and the energy of a detour through the existing model); new **`nav-mission-energy-binds`**: the same missions on a battery sized so the cruise reference ends at a registered fraction of its charge (for instance 1.0 MJ, where 600 to 850 m at cruise needs 1.6 to 2.3 MJ), so energy decides between the arms, and the 2.5 m/s cap becomes a swept speed.

## FOLLOW-UP 11 [SERIES B -- see note at FOLLOW-UP 6 of series B]: A DEPTH DIMENSION (nextRounds entry `nav-3d-terrain`, picked up 2026-11-23; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** The field is a plan view. An iceberg blocks it when its keel plus 5 m exceeds the SHALLOWER of the start and the waypoint depths (`minDepth`, about 20 m), so a berg with a keel under 15 m is passed beneath "by luck of the vessel's depth" and every deeper one is a column to go round, even where the water under it is deep enough to dive. And there is no seabed at all: the vessel could ground. The harder test's keel was the first step (31 of 57 paired flights changed path, 5 percent shorter at the median). Here: a seabed that rises, and a vertical plan.

**One new thing, in a new module `brain/subTerrain3dNav.mjs` (`brain/subHardNav.mjs` and `brain/missionTask.mjs` are not edited; they supply the scenario, the plan, the field, the vessel and the seabed function).**
1. **A seabed.** For every scenario a terrain `{ base, a1, l1, a2, l2, b, ly, ... }` in `missionTask.seabedAt`'s form from a seeded generator: base uniform in [65, 85] m, the along-track terms' amplitudes in [3, 8] and [1, 4] m (wavelengths [100, 160] and [50, 80] m), the cross-track term's in [2, 6] m (wavelength [120, 200] m): the floor lies between about 47 and 105 m. **GROUNDED** is `missionTask.fly`'s own test: the hull's lowest point (radius x cos pitch + half the length x |sin pitch|) at or under the floor.
2. **Three arms**, each the HELD4 `any` plan (hard-islands, built once at t = 0) with:
   * **`any`**: nothing else. The depth target is the waypoint's depth. Blind to the floor.
   * **`any+floor`**: the depth target is the smaller of the waypoint's depth and the floor under the hull and 20 m ahead (the sonar range) minus **ALTITUDE = 10 m** (the terrain mission's own altitude). Plan unchanged (2D). Isolates the floor.
   * **`any+3d`** (**designated**): `any+floor`'s floor clamp AND the vertical plan. A berg whose keel + VMARGIN (5 m) + VRADIUS (0.6 m) can be cleared with the floor 10 m below the hull at EVERY one of nine points of its footprint (the centre and eight on its circle) is PASSABLE UNDER and is removed from the plan's shapes (islands, full-depth walls and bergs that cannot be passed stay). Then the depth target is raised to that clearance (keel + 5.6 m) while the vessel is inside the berg's footprint grown by **DIVE_PAD = 20 m**, or its heading ray meets that footprint within **DIVE_LOOK_M = 90 m** (30 s at cruise); the clamp to the floor still applies and wins.
3. **The record** adds the arm, the kind, `grounded` (a status), the least floor clearance and the number of ticks the vessel was held down by a keel (`dives`).

**The set.** NEW: **HELD11, seeds 1101 to 1160 of hard-islands (60 scenarios x 3 arms, 180 flights), flown ONCE**, after the module, the study command (`tools/ship/subTerrainStudy.mjs`) and their gates are sabotaged. DEV (seeds 1 to 30) is flown once as a sanity run and is NOT a result. The one amendment allowed before HELD11 is read: if DEV shows the seabed degenerate (the start or goal under the floor in most scenarios, or no berg ever passable under) I amend the terrain's ranges and write it here.

**Designated comparison and verdict.** `any+3d` against `any+floor`, paired on the same seeds (the floor is the same, so the difference is the dive-under). **SHORTER** = the median over pairs both reached of path(any+3d) / path(any+floor) is **at most 0.97**. **SAFE** = `any+3d` reaches no fewer than `any+floor` minus 2 AND its groundings plus collisions are at most `any+floor`'s plus 2. **SUPPORTED** if both; **PARTLY SUPPORTED** if one; **NOT SUPPORTED** otherwise.

**Predictions, written before DEV and HELD11 (scored held or missed, moving nothing).**
* **T1** (the floor is a real hazard): `any` grounds in at least 5 of 60. 55 percent.
* **T2**: `any+floor` reaches at least as many as `any`. 85 percent.
* **T3** (SHORTER): the median path ratio is at most 0.97. 55 percent.
* **T4** (SAFE): holds. 55 percent.
* **T5**: `any+3d` is held down by a keel in at least 30 of 60 flights. 60 percent.
* **T6**: `any+3d`'s groundings are at most half `any+floor`'s. 30 percent.
* **T7**: `any+3d`'s median arrival time is at most `any+floor`'s. 55 percent.

**What a result would not say.** FOLLOW-UP 3's and 5's lists stand (a perfect position fix, an exact map, ships none here, the current none, one hull and one autopilot). The floor is READ EXACTLY (no sonar noise: the terrain mission's sensors are noisy and are not used here), so the grounding rate is a floor and not a ceiling; the seabed is smooth sinusoids, no cliffs, no overhangs, no caves; the vertical plan is a depth floor under a berg and not a 3D path search (the plan itself is still a plan view); the autopilot's dive rate limits how late the dive can start and DIVE_LOOK_M was not swept.

### DEV NOTE TO FOLLOW-UP 11 [SERIES B] (2026-11-23; made BEFORE HELD11 was read or flown; DEV is not a result and nothing registered above is changed)

The DEV sanity run (seeds 1 to 30 of hard-islands over a seabed, 3 arms, 90 flights, 3 s) found the seabed and the vertical plan NEITHER degenerate in the two ways the registration allowed an amendment for (the start or goal under the floor in most scenarios; no berg ever passable under): every flight started above the floor, and **89 of the 89 bergs were passable under** on the floor drawn (every berg of the 30 scenarios had a keel under about 31 m against a floor of at least 47 m less the altitude). Read for sanity, not tuned on: all three arms reached 30 of 30; `any` and `any+floor` flew IDENTICAL flights (the floor never came within 10 m of the vessel: **the floor is not a hazard on these ranges, and T1 is expected to be MISSED**); `any+3d` was held down by a keel in 18 of 30 flights (25,731 dive ticks) and its median path over chord was 1.016 against 1.042, its summed path 11,748 m against 11,738 m (a median gain of a few percent with a longer sum), and the paired median ratio 1.000. Nothing is amended: a rougher floor (a ridge the vessel must go over or round) is a different test and is entered in the register after this one. HELD11 is flown next, once.

## RESULT OF A DEPTH DIMENSION (2026-11-23; `node tools/ship/subTerrainStudy.mjs --set held11 --write`, HELD11 = seeds 1101 to 1160 of hard-islands over a seabed, read once; every flight is in `brain/subTerrainHeld11.jsonl`, 180 records): **PARTLY SUPPORTED by the registered rule** -- the vertical plan was as SAFE as the floor arm but the paired MEDIAN path ratio was **1.00** (the bar 0.97), because the dive-under changed only half the flights; in the flights it changed it shortened every one.

The module, the study command and their gates were sabotaged first (the module 105 mutants, 61 red on the first pass and, after rows were added for the survivors, 25 left declared equivalent or not reached; the study command 72 mutants, 67 red, 3 more killed by rows, 2 equivalent; both logged in the gate headers), the DEV note was written, and the set was flown once, after that, as registered above:

| arm | reached | grounded | collided | left | timeout | held down by a keel | median time (s) | path / chord | median min floor gap (m) |
|---|---|---|---|---|---|---|---|---|---|
| any | 59 / 60 (98%) | 0 | 1 | 0 | 0 | 0 | 130.1 | 1.02 | 34.9 |
| any+floor (reference) | 59 / 60 (98%) | 0 | 1 | 0 | 0 | 0 | 130.1 | 1.02 | 34.9 |
| **any+3d** (designated) | 59 / 60 (98%) | 0 | 1 | 0 | 0 | 25 | 126.9 | 1.00 | 35.2 |

**Verdict.** SHORTER (the paired median of path(any+3d) / path(any+floor) at most 0.97): MISSED, 1.00. SAFE (reaches no fewer than the floor arm minus 2; groundings plus collisions at most plus 2): HELD (59 and 59; 1 and 1). By the registered rule: PARTLY SUPPORTED.

**Predictions scored (held or missed, moving nothing).** **T1 MISSED** (`any` never grounded: the floor was not a hazard). **T2 held** (`any+floor` 59, `any` 59: identical flights). **T3 MISSED** (1.00). **T4 held**. **T5 MISSED** (held down by a keel in 25 of 60 flights, the bar 30). **T6 held, trivially** (0 groundings against 0). **T7 held** (the median arrival time 126.9 against 130.1 s).

**Post hoc, from the 180 recorded flights (labelled; none of it was registered and none of it moves the verdict).** Of the 58 pairs both arms reached, `any+3d` flew a SHORTER path in **29**, a longer one in **0** and the same path in 29 (exact sign test p < 0.0001); the quartiles of the ratio are 0.86 (10th percentile), 0.95 (25th), 1.00 (median and 90th); the shortest is 0.74; the summed path ratio is **0.960** (4 percent shorter over all pairs). The median is 1.00 because the 29 flights with no passable berg on or near the route are the same flight; the 3d arm's 25 held-down flights are the ones that moved, and 20 of them are shorter by more than 0.1 percent. Every scenario had berg(s) passable under (161 in all); `any` and `any+floor` flew IDENTICAL paths in every one of the 60. The two failures were different flights: `any+floor` hit an island on 1133, which `any+3d` reached; `any+3d` struck a berg on 1131 after being held down for 551 ticks (it was held under the keel, and a berg it did not plan for met it), which `any+floor` reached.

**What this says.** On a floor with 47 to 105 m of water, nearly every berg can be dived under, the vessel does so (in 25 of 60 flights), and where it does it saves a quarter of the detour it would have flown (up to 26 percent of the path, 4 percent over all the flights), with no extra arrival time (3 s earlier at the median) and no more risk (one collision each). The registered bar was a median, and a median cannot see an effect that is half the flights and none of the rest: HELD11 read PARTLY SUPPORTED by that rule, and it is a real gain by the paired test. The floor never mattered: the seabed here is not a hazard (no arm grounded in 90 DEV flights or 180 HELD11 ones), so `any+floor` is `any` on this generator, and the first half of the entry (a seabed that rises) is untested.

**What this would not say.** FOLLOW-UP 3's, 5's lists stand. The floor is read exactly, and is smooth sinusoids 47 to 105 m deep, nowhere near the vessel's depth: a ridge to go over or round, a floor shallower than the keels, or a sonar with noise are the tests this does not do. The vertical plan is a depth floor under a berg (a held depth target), not a 3D path search; DIVE_LOOK_M (90 m) and DIVE_PAD (20 m) were not swept. 29 of 58 pairs were identical, so the 60 scenarios carry 29 informative pairs; they move by about nine between two sets for one arm.

**What it leaves open (entered in `tools/ship/nextRounds.mjs`).** `nav-3d-terrain` stays PARTLY DONE: the vertical plan is in and works on a deep floor; the seabed that rises is not tested. New: **`nav-3d-rough-floor`**, the same three arms over a floor drawn so that it comes within the keels (a base of 25 to 45 m with a ridge that crosses the route), so the floor clamp, the passable test and the choice between going over, under and round are all in play.

## FOLLOW-UP 12 [SERIES B -- see note at FOLLOW-UP 6 of series B]: A FLEET OF COURIERS (nextRounds entry `nav-fleet-avoidance`, picked up 2026-11-23 as "the next suggested round" after nav-3d-terrain; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** Every courier in the Sub Aquarium's navigation scene (`brain/subTankNav.mjs`) sails alone: the other subs are not obstacles, so a crowd of couriers pass through one another. The tank scene is where a crowd can be seen. This round measures it headlessly on the same sea and the same navigator.

**One new thing, in a new module `brain/subFleetNav.mjs` (`brain/subTankNav.mjs` and `brain/subHardNav.mjs` are not edited; they supply the sea, the goals, the plan, the field and the vessel).**
1. **A headless fleet.** `tankScene(seed)` (the standard 500 x 300 m tank: two islands, three icebergs, two patrolling ships) with **N couriers** flown together by the studies' own autopilot, one navigator each (each draws its own goal as the tank's navigator does), for **240 s**. Starts: uniform in x [60, 440] m, y [60, 240] m, depth [14, 40] m, a random heading and 2.5 m/s, at least 20 m + r from every static disc and 50 m from every other sub.
2. **Two arms.** `any+predict` (**the reference**: the tank's default navigator, `subTankNav.createNavigator`; the other subs are not in its plan) and **`fleet`** (**designated**): the same plan and goal logic, written out in the new module, with every OTHER sub added to the plan's obstacle list at each replan (every 3 s) as a moving disc: its position and velocity as observed exactly then, radius **4 m (the half-hull)**, a FULL-DEPTH column (the plan has no vertical separation, so a sub at another depth is treated as in the way: conservative, said plainly), predicted along a straight line over the plan's 30 s horizon. With no other sub in the list the `fleet` navigator's target is the reference's, tick for tick (the gate shows the identity).
3. **What is counted.** A **SUB CONTACT**: two subs whose plan-view centres are under **8 m** (2 x half-hull) apart and whose depths differ by under **5 m** (the vertical margin); a new one for the same pair only after **1 s** clear (the tank navigator's HIT_CLEAR_S). Also counted: contacts with the sea's obstacles (the navigator's own `hits`), goals reached (`arrivals`), metres travelled, and the plans for which no route was found (`noRoute`).

**Two fleet sizes:** **N = 4** and **N = 8** (the tank holds up to a few dozen; 8 in 150,000 square metres is a crowd the plan has to share).

**The set.** NEW: **HELD12, seeds 1201 to 1230 (30 seas x 2 fleet sizes x 2 arms = 120 fleet runs), flown ONCE**, after the module, the study command (`tools/ship/subFleetStudy.mjs`) and their gates are sabotaged. DEV (seeds 1 to 10) is flown once as a sanity run and is NOT a result. The one amendment allowed before HELD12 is read: if DEV shows the fleet degenerate (the reference has NO sub contact in any DEV run at N = 8, so nothing can be avoided; or every start is dropped for want of a free position) I amend the start rule and write it here.

**Designated comparison and verdict.** `fleet` against the reference, paired on the same seas and sizes, summed over the 60 pairs. **GAIN** = `fleet`'s sub contacts are **at most half** the reference's. **KEEPS MOVING** = `fleet`'s arrivals are **at least 0.9** of the reference's. **SUPPORTED** if both hold; **PARTLY SUPPORTED** if one; **NOT SUPPORTED** otherwise.

**Predictions, written before DEV and HELD12 (scored held or missed, moving nothing).**
* **F1**: the reference has at least one sub contact in the median N = 8 run. 80 percent.
* **F2** (GAIN): holds. 60 percent.
* **F3** (KEEPS MOVING): holds. 70 percent.
* **F4**: `fleet`'s contacts with the sea's obstacles are at most the reference's plus 10 percent. 60 percent.
* **F5**: at least 5 percent of `fleet`'s plans find no route (a crowd blocks the water). 25 percent.
* **F6**: the ratio of fleet to reference sub contacts is lower (better) at N = 4 than at N = 8. 55 percent.

**What a result would not say.** FOLLOW-UP 3's, 5's, 6's lists stand (a perfect position fix, an exact map, ships that hold a lane, one hull and one autopilot, no current). Every sub sees every other sub's exact position and velocity (no sensing, no communication, no negotiation: all couriers run the same rule, so there is no right-of-way and two subs can dodge the same way); a sub is a full-depth column in the plan, so the plan cannot use a vertical separation; the headless fleet is a model of the tank page, not the page (frame timing, the render and the wanderers' other behaviours are not in it); N = 4 and 8 are two sizes, not a sweep.

### DEV NOTE TO FOLLOW-UP 12 [SERIES B] (2026-11-24; made BEFORE HELD12 was read or flown; DEV is not a result and nothing registered above is changed)

The DEV sanity run (seeds 1 to 10, fleets of 4 and 8, both arms, 40 runs of 240 s, 151 s) found the fleet NEITHER degenerate in the two ways the registration allowed an amendment for: the reference HAS sub contacts at N = 8 (28 in 10 runs, 2.8 a run) and every start was drawn (4 and 8 subs on all ten seas). Read for sanity, not tuned on, pooled over the two sizes: sub contacts 31 for the reference against **6** for `fleet` (N = 4: 3 and 0; N = 8: 28 and 6); arrivals 219 against **161** (0.74 of the reference's: N = 4 72 and 58, N = 8 147 and 103); contacts with the sea's obstacles 56 against **87** (24 and 25; 32 and 62: the fleet arm hits the sea about half as much again at N = 8); the fleet arm found no route in 277 of 3,249 plans at N = 4 (8.5 percent) and 1,167 of 6,476 at N = 8 (18 percent). So GAIN is looking strong (F2 held), KEEPS MOVING looks MISSED (0.74 against 0.9, F3), F4 (sea contacts within 10 percent) looks MISSED, F5 (5 percent no-route) looks held. Nothing is amended. HELD12 is flown next, once.

## RESULT OF A FLEET OF COURIERS (2026-11-24; `node tools/ship/subFleetStudy.mjs --set held12 --write`, HELD12 = seeds 1201 to 1230, fleets of 4 and 8, two arms, 240 s, read once; every run is in `brain/subFleetHeld12.jsonl`, 120 records): **PARTLY SUPPORTED** -- making the other subs obstacles cut sub contacts to **29 against 102** (28 percent of the reference's, the bar half) but lost **28 percent of the arrivals** (522 against 693: 0.75, the bar 0.9), and doubled the contacts with the sea's own obstacles.

The module, the study command and their gates were sabotaged first (the module 178 and then 181 mutants after one function was factored out, 151 red and 30 declared equivalent or not reached; the study command 93 mutants, 76 red on the first pass, **one real flaw found** (GAIN needed an N = 4 designated cell, so an N = 8-only study could not read it: fixed, with rows), 3 equivalent left; both logged in the gate headers), the DEV note was written, and the set was flown once, after that, as registered above:

| fleet | arm | sub contacts | median / run | sea hits | arrivals | travel (km) | plans with no route | lost |
|---|---|---|---|---|---|---|---|---|
| 4 | any+predict (reference) | 20 | 1.0 | 46 | 232 | 83.3 | 0 of 9,769 | 0 |
| 4 | **fleet** | **4** | 0.0 | 76 | 191 | 82.4 | 869 of 9,749 (8.9%) | 0 |
| 8 | any+predict (reference) | 82 | 2.0 | 91 | 461 | 166.7 | 0 of 19,548 | 0 |
| 8 | **fleet** | **25** | 1.0 | 204 | 331 | 163.7 | 3,324 of 19,470 (17.1%) | 0 |

**Verdict.** GAIN (sub contacts at most half the reference's, pooled): HELD (29 against 102). KEEPS MOVING (arrivals at least 0.9 of the reference's): MISSED (522 against 693, 0.75). By the registered rule: PARTLY SUPPORTED, which is what the DEV note said to expect.

**Predictions scored (held or missed, moving nothing).** **F1 held** (the reference's median N = 8 run has 2 sub contacts). **F2 held** (the gain). **F3 MISSED** (0.75). **F4 MISSED** (the fleet arm's contacts with the sea 280 against 137, 2.0 times; the bar 1.1). **F5 held** (14.4 percent of the fleet arm's plans found no route; the bar 5). **F6 held** (the fleet/reference ratio 0.20 at N = 4 and 0.30 at N = 8).

**Post hoc, from the 120 recorded runs (labelled; none of it was registered and none of it moves the verdict).** Paired on the same 30 seas: sub contacts, `fleet` lower / higher / same: N = 4 14 / 1 / 15 (exact sign test p 0.001), N = 8 23 / 4 / 3 (p 0.0003). Contacts with the sea: `fleet` HIGHER in 19 of 30 seas at N = 4 (lower in 4; p 0.003) and in **27 of 30 at N = 8 (lower in 3; p < 0.0001)**. Arrivals: `fleet` lower in 21 of 30 at N = 4 (higher in 1) and in **30 of 30 at N = 8** (none higher). Per sub-hour, sub contacts fall from 4.25 to 1.21 and arrivals per kilometre travelled from 2.77 to 2.12 (the same distance, fewer goals reached).

**What this says.** Treating the other subs as traffic does what it is for: sub contacts fall by 72 percent and the median N = 8 run goes from 2 contacts to 1. It costs in two places that grow with the crowd: arrivals (every one of the 30 N = 8 seas lost some) and the sea (the subs, steered round each other, are put into the islands and icebergs they would have avoided: contacts with the sea double). The plan finds no route for 14 percent of its replans because a full-depth column per sub fills the water (17 percent at N = 8); a sub that finds none flies the plan's last heading or the straight default. So the conservative model (a sub is a full-depth disc, which ignores that subs pass at different depths) is the obvious thing to relax first: most of the lost water is vertical separation the plan does not use.

**What this would not say.** The registration's list stands: every sub sees every other's exact position and velocity, there is no negotiation (all subs run one rule, so two can dodge the same way), a sub is a full-depth column, the model is the tank page's navigation and not the page, and N = 4 and 8 are two sizes. The sea's contacts are counted as the tank navigator counts them (not punished); the doubled count says the fleet arm is worse at the thing the tank navigator was built for, which a page showing a crowd would show.

**What it leaves open (entered in `tools/ship/nextRounds.mjs`).** `nav-fleet-avoidance` is CLOSED for the first measurement; new **`nav-fleet-vertical`**: the other subs as discs with a keel (their depth plus a margin) so the plan can pass above or below a sub at another depth, as it already does for icebergs and ships, and a sub that finds no route slows or holds instead of flying on; the same HELD12 design on fresh seas.

## WHY THE FOUR HELD5 EXITS CROSSED THE EDGE BAND (2026-11-16; post hoc, a diagnosis of four recorded flights, NOT a registered result; part 1 of `nav-traffic-avoid-not-slow`)

The designated arm `any+predict+edge+yield` left the region on HELD5 seeds 504, 508, 527 and 535. Re-flown under the first-order orientation step they were recorded with (`setOrientationDefault("euler")`), all four reproduce to the tick (1968, 3878, 3256, 4005 ticks, status `left`). A trace of the last minute of each (position, distance to the edge, the vessel's heading, the target heading, the plan's margin and whether the plan has a route from the vessel's cell) shows ONE mechanism, the same in all four:

1. **The ship's predicted capsule pushes the plan toward the edge.** 25-35 m from the edge, the vessel is heading almost square at it (headings -80 to -120 deg toward y = +140, +90 toward y = -140) at the cruise 3 m/s, and the target heading jumps between successive plans (seed 504: 133, -13, -6, 1, 135 deg on five replans).
2. **The margin ladder falls to its last rung, 3 m.** That narrows the blocked edge band from 4 + 12 + 20 = 36 m to 4 + 3 + 20 = 27 m, and within a replan or two the vessel's own cell lies INSIDE the band.
3. **From a blocked cell there is no route.** `buildHardField`'s `own` option frees the cells around the vessel of SHAPES (ships, islands) but not of the EDGE, so the flow field has no distance at the vessel's cell (`NOROUTE`, `inBlocked` on every replan to the exit), and the arm falls back to the straight bearing to the goal.
4. **The fallback asks for a turn the vessel cannot make in the room left.** The straight bearing is 70-145 deg off the vessel's heading; at 3 m/s the turn needs about 35 m (the turning radius the notes give) and 20-24 m remain. The vessel leaves 9-13 s later (at x = 119, 270, 217, 316, as recorded). `+yield` does not slow it: it slows only for a ship conflict, and by then none is in front.

**What this says, and does not.** The band is a wall for the PLAN only; nothing in the arm slows or turns the vessel when the plan has no route, so a vessel that enters the band at speed and square to it leaves. Two changes follow from the trace and are NOT tested here: free the edge cells around the vessel as `own` frees the shapes (so a route always exists from where it is, pointing inward), and slow to the yield speed while the vessel's cell is blocked. Neither touches the 14 ship collisions, which are the other half of the entry; a give-way move is the registered round's question.

## FOLLOW-UP 13 [SERIES B]: THE TWO MISSION SERIES, RECONCILED (nextRounds entry `nav-series-reconcile`, picked up 2026-11-26; Keith: "do item 1 first"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ANY OF ITS SETS IS FLOWN)

**Correction first.** FOLLOW-UP 6's numbering note, the v4934 changelog entry and the first draft of the backlog entry said main's HELD83 reference "ran out of energy 5 of 60 times". That was wrong. In `brain/NAV_MISSIONS_WIP.md` PART 2, RESULT, the reference **completed 5 of 60 missions and ran FLAT (battery empty) on 41**, collided on 12 and left on 2; its eco arm at 2 m/s completed 49. Series B's HELD10 reference ran out of energy on **1 of 60** and completed 43. The disagreement is 41 against 1, not 5 against 1. The published v4934 changelog text keeps the wrong wording; it is corrected here and in the backlog entry.

**What is open.** Two series flew "three legs on one 3 MJ battery" in parallel and read opposite answers to "does energy decide the mission?": main says yes (the battery, not the traffic, decides how many missions end), series B says no (collisions with ships decide; "what a metre costs" is not what separates the arms). Both cannot describe the same world, and until one is explained neither can be cited.

**Measured before registering (a property of the two mission generators; no flights, no seeds beyond the held sets' own).**

| generator | missions | chord sum, start to W1 to W2 to W3 (m) |
|---|---|---|
| main's `missionOf`, HELD83 seeds 7941 to 8000 | 60 | min 850, quartiles 939 / 981 / 1,007, max 1,112 |
| series B's `missionFor`, HELD10 seeds 1001 to 1060 | 60 | min 607, quartiles 659 / 730 / 774, max 848 |
| main's generator on HELD10's seeds | 60 | median 971 (784 to 1,077) |
| B's generator on HELD83's seeds | 60 | median 702 (608 to 845) |

The needs model's cost at cruise is 2,675 J per metre (2,765 as flown, with the detours' path over chord of 1.21), so a 3 MJ battery carries about 1,122 m of path at cruise: **a chord of about 927 m**. **49 of main's 60 missions are longer than that and none of series B's 60 is.** The same generators give the same lengths on each other's seeds, so the length belongs to the generator, not to the sea. Both series meter energy per metre alike (2.7 kJ/m at cruise) and plan and fly through the same `brain/subHardNav.mjs` machinery.

**The hypothesis, and the differences it does not cover (read from the two modules, not flown).** **H-LENGTH: the gap is the length of the mission and nothing else.** The other differences between the two flyers (`brain/navMission.mjs` and `brain/subMissionNav.mjs`), listed so that a failure can be bisected: (1) the layout (main: W1 is the scenario's goal, W2 at x 40 to 120, W3 at x 280 to 400 on the opposite side; B: two waypoints drawn in x 40 to 360 and the scenario's goal last); (2) the time caps (main 260 s a leg and 780 s a mission, B 450 s a mission); (3) the minimum depth (main per leg, B the shallowest of all the mission's waypoints for the whole mission); (4) the energy meter (main `navEnergy.wattsOf`, B `subNeeds.stepNeeds`'s watts; main's gate holds its meter equal to stepNeeds); (5) the order of the energy-out and arrival tests inside a tick; (6) the arms' names and, for the slow arm, the cap (main's eco 2.0 m/s, B's `@2.5`).

**PART A: AGREEMENT. The same missions flown by the other series' flyer.** The reference arm (`any+predict+edge+yield`, which both flyers have) is flown by **series B's flyer on main's 60 HELD83 missions** and by **main's flyer on series B's 60 HELD10 missions**, one run each. These seeds were read once by their own flyer; flying them with the other one is a test of whether the two flyers agree, not a fresh test of an arm, and is said so. Checks first: each flyer reproduces its own stored reference flights (status, ticks, path) on the first five seeds of its own set (`brain/navMissionHeld83.jsonl`, `brain/subMissionHeld10.jsonl`), so neither has drifted since it was read.

**PART B: THE DOSE-RESPONSE, ON A FRESH SET.** A new set **HELD13**, flown once, by series B's flyer with B's generator and its chord window set per bin (`WAYPOINT.chordLo` and `chordHi`, 20,000 draws, everything else as HELD10): four bins, **[600, 750), [750, 900), [900, 1,050), [1,050, 1,200) m, 30 missions each**, from the seeds 13,001 to 13,340 (bin 1 seeds 13,001 up, bin 2 13,101 up, bin 3 13,201 up, bin 4 13,301 up, each taking the first 30 seeds that place a mission; a seed that cannot place one is skipped and REPORTED, and a bin that cannot reach 30 is reported short). Arms: the reference and `any+predict+edge+yield@2.5` (the 2.5 m/s arm: 1,980 J/m as flown, so a chord of about 1,230 m on the battery). The sea, the arms, the plan and the caps are HELD10's.

**The registered tests.** Energy-out is the status `energy-out` (B) or `flat` (main): the battery reached zero before the last waypoint.
* **T1 (A: B's flyer on main's missions).** The reference ends energy-out on **31 to 51 of 60** (within 10 of main's 41).
* **T2 (A: main's flyer on B's missions).** The reference ends flat on **at most 6 of 60** (within 5 of B's 1).
* **T3 (B: the curve).** For the reference, energy-outs by bin: **bin 1 at most 3 of 30, bin 3 at least 15, bin 4 at least 24**, and each bin at least the one before it minus 2.
* **Verdict.** **SUPPORTED** (length is the whole difference) iff T1, T2 and T3 all hold. **PARTLY SUPPORTED** iff T1 and T2 hold and T3 misses (the flyers agree and the curve differs from the model's), or T3 holds and exactly one of T1 and T2 fails. **NOT SUPPORTED** otherwise, and then the differences (2) to (5) above are bisected one at a time on DEV before anything is concluded.

**Reported beside it.** Both flyers' outcome counts on every set (completed, energy-out, collided, left, timeout), the per-mission agreement of the two flyers on energy-out against not (paired by seed), the median energy used and the median battery left by bin, the slow arm's energy-outs by bin, how many seeds each bin skipped, and the timeouts by arm and bin (the caps differ).

**Predictions, written before any code ran (scored held or missed, moving nothing).**
* **E1**: each flyer reproduces its own stored reference flights on the five seeds (the drift check). 80 percent.
* **E2**: T1 holds. 75 percent. **E3**: T2 holds. 85 percent.
* **E4**: T3's monotone part holds. 70 percent. **E5**: bin 3 reaches 15 of 30, the bar for the bin the break-even sits in. 55 percent.
* **E6**: the two flyers agree on energy-out against not on at least 85 percent of the 60 missions of each set. 65 percent.
* **E7**: the slow arm ends energy-out on at most 2 of 30 in each of bins 1 to 3. 70 percent.
* **E8**: the verdict is SUPPORTED. 50 percent.

**What a result would not say.** Both flyers fly the same vessel, plan and energy per metre, so a SUPPORTED reads "the gap is the mission's length", not "the world is explained": mission length also changes how many ships a vessel meets and how many sail out of the region late (the bins confound the two, and said so). The cross-flown missions are seeds already read once; the fresh evidence is HELD13. One battery class and no recharge. The depth rounds (main's HELD77 and series B's HELD11) and the fleet rounds (main's fleet avoidance and series B's HELD12) overlap in the same way and are NOT reconciled by this round; each would be a registration of its own after this one. Series B's result (FOLLOW-UP 10, NOT SUPPORTED: energy does not decide the arms on 600 to 850 m missions) stands as written for the missions it flew.

### AMENDMENT 1 TO FOLLOW-UP 13 [SERIES B] (2026-11-26; made BEFORE ANY FLIGHT OF THE ROUND, DEV OR HELD13; the only thing measured since the registration is the generator's placement, no vessel)

The registration gave each bin 40 seeds to place 30 missions. Measured on the generator alone (series B's `missionFor` with the bin's chord window and 20,000 draws, over 100 seeds from each bin's first): **bins 1 to 3 place every seed (30 missions need 30 seeds); bin 4, [1,050, 1,200) m, places 64 of 100 and needs 48 seeds for its 30th mission.** Forty seeds would leave bin 4 short, so **each bin's window is 60 consecutive seeds** (13,001 to 13,060, 13,101 to 13,160, 13,201 to 13,260, 13,301 to 13,360), the first 30 that place a mission flown, as before; the seeds after the 30th are not used. Nothing else in the registration changes: the bins, the arms, the caps, the tests T1 to T3, the verdict rule and E1 to E8 stand as written.

### DEV NOTE TO FOLLOW-UP 13 [SERIES B] (2026-11-26; made BEFORE HELD13 or the cross-flown sets were read as results; DEV is not a result and nothing registered above is changed except AMENDMENT 1, made before it)

The DEV sanity run (`node tools/ship/subReconcileStudy.mjs --set dev --seeds 3`: 3 missions of each part A set and 3 a bin, 22 s) found the plumbing sound and moved nothing. Read for sanity, not tuned on:
* **Both flyers reproduce what they stored.** The drift check re-flew the first five stored reference flights of each series (10 flights) and every one matched (outcome, ticks, path): neither flyer has changed since its set was read (E1 is expected to hold).
* **The two flyers flew two missions identically.** Main's mission 7941 under series B's flyer and under main's own: 10,911 ticks, 1,071 m, 3,000 kJ both ways (battery spent after two legs); series B's mission 1001 under main's flyer and under its own: 2,644 ticks, 222 m, 534 kJ both ways (a collision). This is an observation on two missions, not a result; T1 and T2 test the rest.
* **Per-mission agreement was 100 percent on the three missions of each set** (an arithmetic of three; E6's bar is on 60).
* **The bins fill, bin 4 only with the wider window** (AMENDMENT 1). Bin 4's chords stand at 1,050 to 1,087 m: that is as far as the generator reaches inside the bin, said now so the bin is not read as 1,050 to 1,200.
* **The slow arm times out on the longest missions**, as the caps say it will: 3 of 3 of its flights in bin 4 ended at the 450 s mission limit (the reference ended them energy-out). Timeouts are reported by arm and bin; E7 counts energy-outs only, so a timeout is not an energy-out and the slow arm's bin-4 row will read "timeout", not "completed".
* DEV's energy-out counts (A1 2 of 3, A2 0, the reference's bin 4 3 of 3) are three missions and say nothing about the bars.

The module's gate (`brain/subReconcileNav-selfcheck.mjs`) and the study's (`tools/ship/subReconcileStudy-selfcheck.mjs`) were written and a serial mutation pass run on each before HELD13 was flown; the log is in their headers. The one thing the DEV run could have moved, the bin window, moved by AMENDMENT 1 above and nothing else.

## RESULT OF FOLLOW-UP 13 [SERIES B] (2026-11-26; `node tools/ship/subReconcileStudy.mjs --set held13 --write`, PART A on main's HELD83 and series B's HELD10 and PART B on HELD13 (four chord bins of 30, seeds 13,001 to 13,360), read once; 360 flights in `brain/subReconcileHeld13.jsonl`): **SUPPORTED -- the mission's length is what separates the two series' answers.**

The module, the study command and their gates were committed and sabotaged first (`fd96aa6cc`: the module 29 mutants, 28 red and the survivor killed by a row; the study 156 mutants, 119 red on the first pass, 37 survivors, a section of rows added, 35 of the 37 red on the second pass, 2 declared: both in the gate's header, with the disclosure of a stray fake-flights file a mutant wrote into the held-set path before the real run, found by `git status` and deleted), the DEV note was written, and the set was flown once.

| cell | n | completed | energy-out | collided | left | timeout | median MJ | median chord (m) |
|---|---|---|---|---|---|---|---|---|
| **A1** series B's flyer on main's 60 HELD83 missions (reference arm) | 60 | 5 | **43** | 9 | 3 | 0 | 3.00 | 981 |
| (main's own flight of the same 60, stored) | 60 | 5 | 41 (flat) | 12 | 2 | 0 | | |
| **A2** main's flyer on series B's 60 HELD10 missions | 60 | 42 | **1** | 14 | 3 | 0 | 2.28 | 731 |
| (series B's own flight of the same 60, stored) | 60 | 43 | 1 | 14 | 2 | 0 | | |
| **B1** reference, chord [600, 750) | 30 | 19 | **0** | 10 | 1 | 0 | 2.17 | 702 |
| **B2** reference, chord [750, 900) | 30 | 13 | **5** | 11 | 1 | 0 | 2.68 | 828 |
| **B3** reference, chord [900, 1,050) | 30 | 3 | **17** | 7 | 3 | 0 | 3.00 | 935 |
| **B4** reference, chord [1,050, 1,200) | 30 | 0 | **24** | 6 | 0 | 0 | 3.00 | 1,060 |
| B1 to B4, the 2.5 m/s arm | 30 each | 18, 10, 2, 0 | 0, 0, 0, 0 | 11, 11, 9, 7 | 0, 2, 3, 2 | 1, 7, 16, 21 | 1.61, 1.90, 2.05, 2.14 | as above |

Every bin placed 30 missions; bin 4 skipped 18 seeds and its chords stand at 1,050 to 1,087 m, the most the generator reaches inside the bin. **The drift check passed: each flyer reproduced its own 5 stored reference flights** (10 flights, outcome, ticks and path).

**The registered tests.**
* **T1 HELD**: series B's flyer on main's missions ends energy-out on **43** of 60 (the bar 31 to 51; main's own flight of them: 41).
* **T2 HELD**: main's flyer on series B's missions ends flat on **1** of 60 (the bar at most 6; series B's own: 1).
* **T3 HELD**: bin 1 has 0 (at most 3), bin 3 has 17 (at least 15), bin 4 has 24 (at least 24), and the counts 0, 5, 17, 24 never fall.
* **So SUPPORTED.**

**Predictions scored (held or missed, moving nothing).** All eight held: **E1** (both flyers reproduce their stored flights), **E2** (T1; I had said 75 percent), **E3** (T2; 85), **E4** (the curve is monotone; 70), **E5** (bin 3 reaches 15: 17; 55), **E6** (the flyers agree on energy-out against not on 93 percent of A1 and 97 percent of A2; 65), **E7** (the 2.5 m/s arm has no energy-out in bins 1 to 3, or in 4; 70) and **E8** (the verdict is SUPPORTED; I had said 50 percent). The 24 of 30 in bin 4 was the bar to the unit, and sits on it.

**What it says.** The two series are both right about their own missions, and the disagreement was the missions. Main's HELD83 missions have a median chord of 981 m, and a 3 MJ battery flies about 927 m of chord at cruise; series B's HELD10 missions have a median of 731 m and almost never reach it. Flown by the other series' flyer, **main's missions end energy-out on 43 of 60 and series B's on 1 of 60**, almost the same as when each series flew its own. On a fresh set the energy-out rate rises with the chord exactly as the battery arithmetic says: **0 of 30 at a median of 702 m, 5 at 828 m, 17 at 935 m, 24 at 1,060 m**, and it crosses a half at 935 m, next to the 927 m the needs model's 2,675 J a metre gives. "Energy decides the mission" is true above about 900 m of chord on this battery at cruise and false below about 800 m. FOLLOW-UP 10's NOT SUPPORTED (energy did not decide which arm to fly on 600 to 850 m missions) and main's PART 2 SUPPORTED (it did, on 850 to 1,112 m missions) stand as written, each for its own missions.

**Post hoc, labelled; none of it registered and none of it moves the verdict (`node tools/ship/subReconcilePostHoc.mjs`).**
* **One curve.** Every reference flight of the round pooled (A1, A2 and the bins: 240 flights) by chord band: energy-out **1 percent** of 68 flights at [600, 750) (1 flight), **7 percent** of 43 at [750, 850) (3), **44 percent** of 45 at [850, 950) (20), **78 percent** of 50 at [950, 1,050) (39), **79 percent** of 34 at [1,050, 1,200) (27); missions completed: 47, 22, 13, 0 and 0. In the band where both sources overlap, main's missions end energy-out 8 of 17 at [850, 950) and 32 of 39 at [950, 1,050), series B's generator 12 of 28 and 7 of 11.
* **The energy a metre cost is the same in all three places**: the median joules a metre of path for the reference were 2,747 (A1), 2,772 (A2) and 2,741 (the bins), against 2,675 at a steady cruise.
* **The flyers are NOT identical.** Their five-way outcomes agreed on 55 of 60 (A1) and 57 of 60 (A2), so on **112 of 120 missions, and 8 differ**. A1: seeds 7962, 7964 and 7993 (main's collided, series B's flyer ran out of energy), 7990 (main's ran out, series B's collided), 7998 (main's collided, series B's left the region). A2: seed 1046 (series B's ran out, main's completed), 1054 (series B's completed, main's ran out), 1058 (series B's completed, main's left). All eight are at the margin of the battery or the ships; the differences the registration listed (the minimum-depth rule, the time caps, the order of the energy and arrival tests) were NOT bisected, because the verdict did not call for it, and so which of them moves these eight is not known.
* **The slow arm and the time cap.** The 2.5 m/s arm ended energy-out on none of its 120 missions (the 1,980 J a metre carries about 1,230 m of chord), but its **timeouts at series B's 450 s mission limit rise 1, 7, 16, 21 of 30 by bin**, and the median time of those that finished was 381, 418 and 449 s in bins 1 to 3: past about 850 m of chord the limit, not the battery, is what stops it. Main's eco arm (2.0 m/s) flew with a 390 s limit a leg and 780 s a mission and **completed 49 of 60** of main's missions, where the reference at cruise completed 5. So "which arm to fly" depends on the time limit as well as the chord, and the two series' designated arms were flown under different limits; that is NOT reconciled here.

**What this does not say.** (1) Both flyers fly the same vessel, plan and energy per metre, so SUPPORTED reads "the gap is the mission's length (and the flyers agree to 93 percent of missions)", not "the world is explained": a longer mission also meets more ships and sees them sail out of the region, and the bins confound the two (not separated here). (2) The cross-flown seeds were read once already; the fresh evidence is HELD13. (3) Bin 4's chords are 1,050 to 1,087 m, so the curve's last point is 1,060 m. (4) One battery class, no recharge. (5) The depth rounds (main's HELD77 and series B's HELD11) and the fleet rounds (main's fleet avoidance and series B's HELD12) are NOT reconciled by this round; each would be a registration of its own. (6) The published v4934 changelog still says main's reference "ran out of energy 5 of 60 times"; it completed 5 and ran flat on 41 (the correction is at the head of this follow-up).

## FOLLOW-UP 14 [SERIES B]: THE ESTIMATE WITH NOISE (nextRounds entry `nav-estimate-with-noise`, picked up 2026-11-26; Keith: "register the first one" of the realism cluster; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ANY OF ITS SEEDS IS FLOWN)

**What is open.** FOLLOW-UP 6's estimating arm (`est+predict+edge+yield`) sees every ship's position EXACTLY at every tick and estimates its velocity by a two-point difference over 3 s. It repaired most of the stop world (react-stop: 56 of 60 against the nominal belief's 38, +18) and almost none of the turn world (47 against 44, +3), and in a world where ships hold course it is the nominal arm's very flights (44 and 44). That is the best case: a noiseless difference is a ceiling for estimation, and a real tracker sees a ship's position with an error and has to filter it. A two-point difference of noisy positions has a velocity error of sigma times 1.41 over 3 s, which for a few metres is about the speed of the ships themselves (1 to 3 m/s); **whether a noisy estimate keeps the gain, and whether a filter is what keeps it, is not known, and a noisy estimate could be worse than keeping to the schedule.**

**One new thing, in a new module `brain/subNoiseNav.mjs` (`brain/subReactNav.mjs`, `brain/subHardNav.mjs` and their gates are not edited; the ships' reactions, the scenario, the plan, the field, the yield test and the vessel are theirs, CALLED, not copied).** Only the flight loop is written out again, as `subReactNav` wrote its own against `subHardNav`'s, because the planner's BELIEF about a ship is what changes. The world is `hardScenario(seed, "hard-traffic")` with the three ship behaviours of FOLLOW-UP 6 (`react-none`, `react-turn`, `react-stop`) unchanged: the same ships, the same reactions to the vessel's TRUE position and velocity, so a flight differs only through the planner's belief.

**The observation.** A ship's position is OBSERVED once every **OBS_S = 1 s**, with an independent Gaussian error of standard deviation **sigma** on each axis: observation k of a ship is its true position at k x OBS_S plus the error. The error is a deterministic function of the seed, the ship, the observation number and the axis (a seeded generator and a Box-Muller pair; no clock, no Math.random). The first observation is at t = 0. The vessel's own position stays exact, the map stays exact, and nothing is missed or mistaken for another ship.

**The beliefs (what the planner uses for a ship, every REPLAN_S as the capsule the ship will sweep in the next HORIZON_S and in the yield test every tick, as the arms of FOLLOW-UP 6 do).** A belief is a position and a velocity at the last observation; the ship is placed at `position + velocity x (time since that observation)`.
* **nominal**: the ship's original schedule (`posAt`); no observation used. FOLLOW-UP 5's and 6's arm.
* **exact** (the ceiling): FOLLOW-UP 6's `est+predict+edge+yield`, unchanged: the position seen exactly each tick, the velocity a 3 s difference of exact positions.
* **diff(sigma)** (the naive tracker): the last observation is the position; the velocity is the difference of the last observation and the one 3 s (three observations) before it, over 3 s; before three seconds have passed, the ship's nominal velocity (a contact report at t = 0, as in FOLLOW-UP 6).
* **kf(sigma)** (the filter): a constant-velocity Kalman filter per ship and axis. State position and velocity; the prediction over OBS_S with white acceleration of standard deviation **SIGMA_A = 0.5 m/s squared** (the reacting ship's own greatest acceleration, STOP_ACCEL, and well above the turning ship's 0.14: a value from the ships' rules, NOT tuned); the update with the observation and its variance sigma squared; the start: the first observation and the ship's nominal velocity with a variance of **V0 = 1 m/s** squared (a contact report). The planner uses the filter's position and velocity.
* **replan(sigma)**: the plain replan arm (`any+replan`, no prediction) fed the last observation instead of the true position (no velocity, no filter); `any+replan` with exact positions is flown as the reference.

**Noise levels (registered, not tuned): sigma = 1.5, 3 and 6 m**, "a few metres" and either side of it; **3 m is the designated level.**

**Arms flown, in each of the three behaviours: 10.** `any+replan` (exact positions: the reference), `replan(3)`, nominal, exact, `diff(1.5)`, `diff(3)`, `diff(6)`, `kf(1.5)`, `kf(3)` (**designated**), `kf(6)`. Edge band +20 m, yield speed 2.0 m/s, margin ladder 12, 8, 6, 3 m, REPLAN_S 3, HORIZON_S 30, SECONDS_HARD 260, the autopilot: all as in FOLLOW-UP 5 and 6.

**The set.** NEW: **HELD14 = seeds 14,001 to 14,060 of hard-traffic in each of the three behaviours (60 scenarios, 1,800 flights), flown ONCE**, after the module, the study command (`tools/ship/subNoiseStudy.mjs`) and their gates are sabotaged. DEV (seeds 1 to 30) is flown once as a sanity run and is NOT a result. The one amendment allowed before HELD14 is read: if DEV shows the filter diverging or the noise degenerate (for example a filter that never changes the belief), I amend the filter's start and write it here.

**Checks first (a failure: NOT WEIGHED).** (1) THE CONTROL: in `react-none` with sigma = 0 the `diff` and `kf` arms fly the SAME flights as the nominal arm (status, ticks and path on five DEV seeds), which are `flyHard`'s (a ship that holds course is where a velocity estimated from exact observations puts it). (2) `exact` equals `subReactNav`'s `est+predict+edge+yield` flight for flight on five DEV seeds in each behaviour. (3) THE NOISE: deterministic (the same seed, ship, observation and axis give the same error), mean 0 and standard deviation sigma to 3 percent over 100,000 draws, no two draws equal across ships, observations or axes. (4) THE FILTER: on a noiseless constant-velocity track it holds the truth to a millimetre, and on a long noisy one its velocity error is below the difference's (the 3 s difference's standard deviation, sigma x 1.41 / 3 per axis). (5) SAME SCENARIOS for every arm.

**The registered tests (paired by seed, "reached" counted).**
* **C1 THE FILTER KEEPS THE GAIN (react-stop)**: `kf(3)` reaches at least **9 more** than the nominal arm (half of the exact arm's +18 in FOLLOW-UP 6).
* **C2 THE FILTER DOES NOT COST WHEN THE SCHEDULE IS RIGHT (react-none)**: `kf(3)` reaches at least the nominal arm's count **minus 3**.
* **C3 NOISE MATTERS TO THE NAIVE TRACKER (react-stop)**: `diff(3)` reaches at least **5 fewer** than `kf(3)`.
* **Verdict.** **SUPPORTED** iff C1, C2 and C3; **PARTLY SUPPORTED** iff C1 holds and one of C2, C3 misses; **NOT SUPPORTED** otherwise (C1 missed). A result with C1 missed is "the filter does not keep the exact estimate's gain at a few metres".

**Reported beside it.** Every cell's reached, collisions (with ships and with icebergs), exits, timeouts and median arrival time; the paired gained and lost of each arm against the nominal arm and against `any+replan` in each behaviour with the exact sign test (labelled post hoc); `diff` and `kf` at 1.5 and 6 m against 3 m; each arm's collisions with ships by the ship's speed; and the filter's and the difference's velocity error against the ships' true velocity over the HELD14 flights (the median and the 90th percentile, in m/s), so the arms can be read against the error they were given.

**Predictions, written before any code ran (scored held or missed, moving nothing).**
* **E1**: the controls hold (the identity of the noiseless arms with the nominal one, and `exact` with FOLLOW-UP 6's arm). 85 percent.
* **E2**: C1 holds. 55 percent. **E3**: C2 holds. 65 percent. **E4**: C3 holds. 75 percent.
* **E5**: `diff(6)` reaches fewer than the nominal arm in react-stop (a noisy difference is worse than the schedule). 60 percent.
* **E6**: `kf(6)` keeps at least +5 over the nominal arm in react-stop. 45 percent.
* **E7**: `replan(3)` reaches at least 50 of 60 in react-stop (the plain replan is robust to a few metres of noise). 65 percent.
* **E8**: in react-turn `kf(3)` is within 5 of the nominal arm either way (nothing separates them there, as in FOLLOW-UP 6). 80 percent.
* **E9**: the verdict is SUPPORTED. 30 percent.

**What a result would not say.** The noise is Gaussian, independent between observations and ships, the same for every ship, and sampled once a second; there is no data association, no missed or false observation and no bias. The filter is the simplest: constant velocity with a white-acceleration process noise taken from the ships' own rule and a start from the contact report, not tuned, and a turning ship breaks its model (a turn rate of 4 degrees a second); an interacting-multiple-model filter is a different arm. The ships' rules are mine and a ship knows the vessel's exact position and velocity (FOLLOW-UP 6's list stands); the vessel's own position is still exact; the planner's belief is the only thing that changes. The arm that DECIDES between the schedule and the estimate by watching the ships (`nav-belief-by-behaviour`) is not this round. A cell of 60 scenarios moves by about nine flights between two sets of one arm (FOLLOW-UP 5), so a gain under five is inside the noise this set has.

### DEV NOTE TO FOLLOW-UP 14 [SERIES B] (2026-11-27; made BEFORE HELD14 was read or flown; DEV is not a result and nothing registered above is changed)

The DEV sanity run (`node tools/ship/subNoiseStudy.mjs --set dev`: seeds 1 to 30 of each of the three behaviours, 10 arms, 900 flights, the controls, about 6 minutes) found the plumbing sound and the one thing the registration allowed an amendment for NOT happening: **the filter does not diverge and the noise is not degenerate** (the filter's velocity error is 0.46, 0.57 and 0.67 m/s at 1.5, 3 and 6 m and the naive difference's 0.84, 1.64 and 3.31 m/s, close to sigma x 1.41 / 3 times the square root of two; both are well below the contact report's 1 m/s only for the filter), so the filter's start is not amended. Read for sanity, not tuned on:
* **The controls held**: every one of the 30 control flights was the flight it must be (the noiseless arms in react-none are the nominal arm's, which are `flyHard`'s, and `exact` is `subReactNav`'s estimating arm in each behaviour), and in react-none the nominal and exact arms reached the same 20 of 30.
* **What DEV counts say about the registered bars (30 scenarios, so the bars of 60 are not tested on it; it can be wrong by about five flights between two sets)**: in react-stop the nominal arm reached 20 of 30, `kf@3` 26 and `diff@3` also 26 (the filter and the naive difference tied at 3 m), `kf@1.5` 29, `kf@6` 27, `diff@1.5` 23, `diff@6` 23 and the plain replans 30 of 30. **So DEV points at C1 (+9 of 60, that is about +4.5 of 30; DEV had +6) being within reach and at C3 (a gap of 5) being missed, the naive difference not hurt at 3 m in this world, and at E7 holding.** I record this now so that a miss of C3 on HELD14 is read as a measurement that DEV had foreshadowed, not as a surprise; the bars and the predictions are NOT moved. In react-none `kf@3` equals the nominal arm's 20 and in react-turn it reached 27 against 21.
* The filter's steady-state velocity standard deviation, computed from the registered process noise before any flight, is 0.71, 0.87 and 1.05 m/s per axis at 1.5, 3 and 6 m, against the difference's 0.71, 1.41 and 2.83: at 1.5 m the two have the same error, so no advantage of `kf@1.5` over `diff@1.5` is expected there.
* The velocity error measured on DEV is below those figures because the ships hold their velocity most of the time; the filter's covariance is sized for the reacting ship's greatest acceleration.

The module's gate (`brain/subNoiseNav-selfcheck.mjs`) and the study's (`tools/ship/subNoiseStudy-selfcheck.mjs`) were written and a serial mutation pass run on each before this DEV run (the module 202 mutants, 148 red on the first pass and 21 left declared, 14 equivalent and 7 not reached; the study 116 mutants, 114 red and 1 left declared; both logged in the gate headers, commit `48bf5518d`).

## RESULT OF FOLLOW-UP 14 [SERIES B] (2026-11-27; `node tools/ship/subNoiseStudy.mjs --set held14 --write`, HELD14 = seeds 14,001 to 14,060 of hard-traffic in each of three ship behaviours, read once; every flight is in `brain/subNoiseHeld14.jsonl`, 1,800 records): **PARTLY SUPPORTED** -- the filter keeps the exact estimate's gain in the stop world (C1: **+10**, 57 against 47) and the naive difference does not (C3: 49, **8 below** the filter), but the filter costs **6** flights in the world where ships hold course (C2: 45 against 51, the bar a loss of at most 3).

The module, the study command and their gates were committed and sabotaged first (`48bf5518d`: the module 202 mutants, 148 red on the first pass, 54 survivors, rows added, 21 left declared; the study 116 mutants, 114 red, 1 left declared; both logged in the gate headers), the DEV note was written (`539422ed3`) and the set was flown once. **The controls held** (30 flights: the noiseless arms are the nominal arm's, which are `flyHard`'s, and `exact` is `subReactNav`'s estimating arm, in every behaviour).

| behaviour | arm | reached | collided (ships) | left | median time (s) | velocity error median / p90 (m/s) |
|---|---|---|---|---|---|---|
| react-none | any+replan (reference) | 29 / 60 | 28 (28) | 3 | 136.3 | |
| react-none | replan@3 | 31 / 60 | 26 (26) | 3 | 132.7 | |
| react-none | **nominal** (the schedule) | **51 / 60** | 9 (9) | 0 | 178.4 | |
| react-none | exact (= nominal here) | 51 / 60 | 9 (9) | 0 | 178.4 | 0.00 / 0.00 |
| react-none | diff@1.5, @3, @6 | 48, 40, 34 | 11, 19, 26 | 1, 1, 0 | 160.9, 153.7, 150.5 | 0.85/1.50, 1.72/2.99, 3.43/5.93 |
| react-none | kf@1.5, **@3**, @6 | 50, **45**, 45 | 9, 13, 13 | 1, 2, 2 | 167.0, 164.1, 164.6 | 0.46/0.82, 0.54/0.98, 0.65/1.16 |
| react-turn | any+replan | 49 / 60 | 11 (10) | 0 | 133.2 | |
| react-turn | replan@3 | 46 / 60 | 13 (11) | 1 | 132.8 | |
| react-turn | nominal | 47 / 60 | 13 (13) | 0 | 167.6 | |
| react-turn | exact | 51 / 60 | 9 (8) | 0 | 150.6 | 0.00 / 0.00 |
| react-turn | diff@1.5, @3, @6 | 43, 42, 37 | 13, 18, 23 | 4, 0, 0 | 149.8, 146.8, 143.6 | |
| react-turn | kf@1.5, **@3**, @6 | 51, **47**, 48 | 8, 12, 10 | 1, 1, 2 | 151.2, 148.8, 150.9 | |
| react-stop | any+replan | **59 / 60** | 1 (0) | 0 | 126.2 | |
| react-stop | replan@3 | 58 / 60 | 2 (2) | 0 | 126.8 | |
| react-stop | **nominal** | **47 / 60** | 13 (13) | 0 | 180.3 | |
| react-stop | exact | 56 / 60 | 1 (1) | 3 | 154.5 | 0.00 / 0.00 |
| react-stop | diff@1.5, **@3**, @6 | 55, **49**, 42 | 3, 10, 18 | 2, 1, 0 | 145.2, 148.6, 145.9 | 0.86/1.51, 1.72/2.99, 3.47/5.91 |
| react-stop | kf@1.5, **@3**, @6 | 56, **57**, 51 | 1, 3, 6 | 3, 0, 3 | 145.8, 147.6, 148.2 | 0.47/0.85, 0.56/1.04, 0.67/1.25 |

**The registered tests.** C1 **HELD**: `kf@3` reaches 57 against the nominal arm's 47 in react-stop (+10; the bar +9). C2 **MISSED**: `kf@3` reaches 45 against 51 in react-none (-6; the bar at least -3). C3 **HELD**: `diff@3` reaches 49, **8 below** `kf@3`'s 57 (the bar 5). So **PARTLY SUPPORTED**, C1 held with C3 and C2 missed.

**Predictions scored (held or missed, moving nothing).** **E1 held** (the controls), **E2 held** (C1; I had said 55 percent), **E3 MISSED** (C2; 65), **E4 held** (C3; 75), **E5 held** (`diff@6` reaches 42, below the nominal arm's 47; 60), **E6 MISSED** (`kf@6` reaches 51, +4 over the nominal arm, the bar +5; 45), **E7 held** (`replan@3` reaches 58; 65), **E8 held** (in react-turn `kf@3` and the nominal arm both reach 47; 80), **E9 MISSED** (the verdict is PARTLY SUPPORTED; 30). **The DEV note had foreshadowed C3 missing** (the naive difference tied the filter at 3 m on 30 scenarios: 26 and 26); on the 60 held scenarios it did not tie, so **that DEV hint was wrong**, the kind of reading 30 scenarios cannot bear.

**Post hoc, from the 1,800 recorded flights (labelled: none of it was registered and none of it moves the verdict; `node tools/ship/subNoisePostHoc.mjs` and the study command's own paired table).** Paired on the same 60 seeds (flights gained / lost, exact two-sided sign test):
* **Against the nominal arm, react-stop**: `kf@3` **12 gained, 2 lost (p 0.013)**; `kf@1.5` 13 and 4 (p 0.049); `kf@6` 8 and 4 (p 0.39); the exact estimate 12 and 3 (p 0.035); `diff@3` **10 and 8 (p 0.82)**, `diff@6` 6 and 11 (p 0.33); `replan@3` 12 and 1 (p 0.003).
* **Against the nominal arm, react-none (the world where the schedule is true)**: `kf@3` 4 and 10 (p 0.18), `kf@1.5` 5 and 6 (p 1.0), `kf@6` 3 and 9 (p 0.15); **`diff@3` 3 and 14 (p 0.013), `diff@6` 5 and 22 (p 0.002), `replan@3` 3 and 23 (p < 0.001)**. In react-turn nothing separates any belief from the nominal arm (`kf@3` 7 and 7; the exact estimate 7 and 3, p 0.34; only `diff@6` loses, 4 and 14, p 0.031).
* **Against the plain replan**: in react-stop `kf@3` 1 and 3 (p 0.63): the filter brings the predicting arm up to the plain replan (59 exact) and not past it, as the exact estimate did in FOLLOW-UP 6. In react-none the plain replan is far behind the filter (29 against 45: 19 and 3, p 0.001): prediction is what pays when the ships hold course.
* **What the filter costs in react-none**: of the 10 scenarios `kf@3` lost to the nominal arm 7 ended in a collision with a ship, 2 with a berg and 1 in an exit; its collisions with ships were 11 against 9, with bergs 2 against 0 and its exits 2 against 0.
* **The noise grows the naive difference's loss and the filter's much less**: in react-stop the naive difference falls from 55 to 49 to 42 as the error goes 1.5, 3, 6 m and the filter from 56 to 57 to 51; the naive difference's velocity error is sigma x 1.41 / 3 times the square root of two as computed (0.86, 1.72 and 3.47 m/s) and the filter's 0.47, 0.56 and 0.67, in every behaviour (the same noise whatever the ships do).
* **A caveat on C1's bar.** C1 was set at half of the exact estimate's +18 over the nominal arm in HELD6 (56 against 38); **on HELD14 the nominal arm reached 47 in react-stop, 9 more than on HELD6, and the exact estimate's gain over it is +9 (56 against 47), not +18**, so `kf@3`'s +10 says "as good as the exact estimate on this set", not "half of it". The nominal arm moving 9 flights between two sets is the set-to-set movement FOLLOW-UP 5 measured.

**What this says.** At a few metres of noise, observing a ship once a second and filtering is enough to keep what the noiseless estimate bought in the world where ships stop for the vessel: 57 against 47, as good as the exact estimate's 56 and as the plain replan's 58 to 59. A raw two-point difference of the same observations is not: at 3 m it is no better than the schedule (49 against 47, 10 and 8) and in the world where ships hold course it is much worse (40 against 51), because its velocity error is as large as the ships' own speeds. The filter's gain has a price: **where the schedule is simply true, any estimate can only lose, and the filter loses 6 of 60 at 3 m (1 at 1.5 m, 6 at 6 m), the naive difference 11 at 3 m and 17 at 6 m.** So the question the item left, "could a noisy estimate be worse than the schedule?", is answered by where the ships are: yes in a world that holds course, no in one that reacts by stopping, and in a world that turns away nothing here separates the beliefs. **The thing the planner does not know is which world it is in** (FOLLOW-UP 6's remark) and the price of guessing the estimate is now measured.

**What this would not say.** The noise is Gaussian, independent between observations and ships, equal for every ship, sampled once a second, with no missed or false observation (the registration's list stands); the filter is the simplest, with a process noise from the stopping ship's greatest acceleration and a start from the contact report, not tuned, and a turning ship breaks its model (no turn-aware filter was tried); the ships' rules and the exact knowledge they have of the vessel are mine (FOLLOW-UP 6's list). A cell of 60 moves by about nine flights between two sets of one arm, so the C2 miss (-6, p 0.18) is a miss of the registered bar and not a measured loss: the bar was a loss of at most 3 and the data cannot tell -6 from a few flights of noise. DEV pointed the wrong way on C3.

**What it leaves open (entered in `tools/ship/nextRounds.mjs`).** **`nav-belief-by-behaviour`** now has its numbers: the nominal arm reaches 51 where ships hold course and 47 where they stop, the filter 45 and 57, so an arm that trusts the schedule while the observations agree with it and the estimate when they do not could take the better of each (51 and 57); and **`nav-estimate-filter-variants`**: the observation interval (0.25, 1 and 4 s), the process noise (0.3 and 3 times) and a turn-aware (interacting multiple model) filter against the same price and gain.

## FOLLOW-UP 15 [SERIES B]: A BELIEF THAT FOLLOWS THE SHIP'S BEHAVIOUR (nextRounds entry `nav-belief-by-behaviour`, picked up 2026-11-27; Keith: "Go"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ANY OF ITS SEEDS IS FLOWN)

**What is open.** FOLLOW-UP 6 and 14 found that no fixed belief about a ship is best in every world. With ships observed once a second at 3 m of noise (HELD14, reached of 60): the **nominal** belief (the ship keeps its schedule) reaches **51** where ships hold course, 47 where they turn and 47 where they stop; a Kalman **filter** of the observations reaches 45, 47 and **57**; the plain replan 29, 49 and 59. The nominal arm is best where the schedule is true and loses 10 where ships stop; the filter is best where they stop and loses 6 where the schedule is true. **The planner does not know which world it is in, and an arm that picks, ship by ship, from the evidence a vessel has is the obvious next thing: could it reach about 51 and 57 together?** A world in which only SOME ships keep the schedule is where a per-ship choice has the most to win and no fixed belief is right for all the ships, and it has not been flown.

**One new thing, in a new module `brain/subSwitchNav.mjs` (`brain/subNoiseNav.mjs`, `brain/subReactNav.mjs`, `brain/subHardNav.mjs` and their gates are not edited; the observation, the filter, the ships' rules and reactions, the scenario, the plan, the field, the yield test and the vessel are theirs, CALLED, not copied).** Only the flight loop is written out again, as `subNoiseNav` wrote its own, because the planner's BELIEF is what changes: **a ship's belief is chosen per ship, at every observation, between two the planner already has: its original schedule (`posAt`) and the filter's position and velocity.** The world, the observations (every OBS_S = 1 s, error sigma on each axis, the deterministic generator of FOLLOW-UP 14) and the filter (constant velocity, SIGMA_A = 0.5 m/s squared, a start from the contact report with V0 = 1 m/s) are FOLLOW-UP 14's, unchanged; the filter runs for every ship from the start, so it has an estimate when it is needed.

**The detector (registered here, derived, NOT tuned).** At each observation of a ship the residual is the observation minus the schedule's position at that instant, with length d; under the hypothesis that the ship keeps its schedule d squared over sigma squared is chi-squared with two degrees of freedom, whose 99.9th percentile is 13.8, so the **threshold is DETECT_C x sigma with DETECT_C = 3.72 (the square root of 13.8)**; a ship is **FLAGGED when its residual exceeds the threshold at DETECT_M = 2 observations in a row, and a flagged ship stays flagged for the rest of the flight** (a ship that has waited or turned is no longer where its schedule puts it, and never is again). The floor of the threshold for sigma = 0 is 1e-6 m. Two false alarms in a row at the 0.1 percent level are one in a million a ship and an observation. **An unflagged ship is believed to be where its schedule puts it; a flagged ship is believed to be where the filter puts it, moving at the filter's velocity.**

**The ship behaviours, four:** FOLLOW-UP 14's `react-none` (every ship holds course), `react-turn` (every ship gives way by turning) and `react-stop` (every ship waits for the vessel), **and `react-mixed`: the ships with an even index among the scenario's ships behave as in `react-stop` and the others hold course** (so that, in a scenario of four ships, two wait and two keep their schedule). The rules and their numbers are `subReactNav`'s, written before FOLLOW-UP 6 and not changed.

**Arms flown, in each of the four behaviours: 8.** `any+replan` (exact positions: the reference), the **nominal** belief, the **exact** estimate (FOLLOW-UP 6's ceiling), the filter `kf@3`, the detector's arm at three noise levels `switch@1.5`, **`switch@3` (designated)** and `switch@6`, and **`oracle@3`**: the same switch with a PERFECT detector, which flags a ship at the first observation at which its true position is more than ORACLE_M = 5 m from its schedule (it is told the truth; the filter still sees the noisy observations at sigma = 3). The oracle is the ceiling of any detector: what is lost between it and `switch@3` is what detecting costs. Edge band +20 m, yield speed 2.0 m/s, margin ladder 12, 8, 6, 3 m, REPLAN_S 3, HORIZON_S 30, SECONDS_HARD 260, the autopilot: as in FOLLOW-UP 5, 6 and 14.

**The set.** NEW: **HELD15 = seeds 16,001 to 16,060 of hard-traffic in each of the four behaviours (60 scenarios, 1,920 flights), flown ONCE**, after the module, the study command (`tools/ship/subSwitchStudy.mjs`) and their gates are sabotaged. DEV (seeds 1 to 30) is flown once as a sanity run and is NOT a result. The one amendment allowed before HELD15 is read: if DEV shows the detector never flagging a ship that has stopped, or flagging nearly every ship in `react-none`, I amend the threshold's constant and write it here.

**Checks first (a failure: NOT WEIGHED).** (1) THE CONTROLS: in `react-none` with sigma = 0 `switch@0` and the oracle fly the nominal arm's flights (status, ticks and path on five DEV seeds), which are `flyHard`'s; and `kf@3`, `exact`, the nominal arm and `any+replan` in this loop are FOLLOW-UP 14's flights in each of the three old behaviours. (2) THE DETECTOR: a residual of zero never flags; one exceedance does not; two in a row do; a flag stays; the threshold is 3.72 sigma (floor 1e-6 m); on 100,000 observations of a ship that keeps its schedule at sigma = 3 the flag rate is under 0.0001; a hand-built stopping track (2 m/s, stopping at 0.5 m/s squared) is flagged inside 12 s. (3) THE BELIEF: an unflagged ship is at `posAt` exactly, a flagged one at the filter's position plus its velocity times the time since the observation. (4) THE MIXED WORLD: its even ships move as `react-stop` ships and its odd ships as `react-none` ones.

**The registered tests (reached of 60, paired by seed).**
* **S1 THE GAIN IS KEPT (react-stop)**: `switch@3` reaches at least `kf@3`'s count **minus 3**.
* **S2 THE PRICE IS REMOVED (react-none)**: `switch@3` reaches at least the nominal arm's count **minus 2**.
* **S3 BEST OF BOTH (the three old worlds)**: the total reached by `switch@3` over react-none, react-turn and react-stop is at least **5 more** than the total of the nominal arm and than the total of `kf@3`.
* **S4 THE MIXED WORLD**: in `react-mixed` `switch@3` reaches at least **3 more** than the nominal arm and than `kf@3`.
* **Verdict.** **SUPPORTED** iff all four hold; **PARTLY SUPPORTED** iff two or three hold; **NOT SUPPORTED** otherwise.

**Reported beside it.** Every cell's reached, collisions (ships and bergs), exits, timeouts and median arrival time; the paired gained and lost of each arm against the nominal arm, against `kf@3` and against `any+replan` in each behaviour, with the exact sign test (labelled post hoc); for the detector's arms the ships flagged a flight, the flags raised while the ship was within 5 m of its schedule (**false flags**) and, for the ships that truly left their schedule by 5 m, the median time from that moment to the flag (**the delay**), by behaviour.

**Predictions, written before any code ran (scored held or missed, moving nothing).**
* **E1**: the controls hold. 85 percent.
* **E2**: S2 holds (the price is removed). 75 percent. **E3**: S1 holds (the gain is kept). 50 percent: the delay of about eight seconds costs part of the gain.
* **E4**: S3 holds. 35 percent. **E5**: S4 holds. 40 percent. **E6**: the verdict is SUPPORTED. 25 percent.
* **E7**: the false flags in `react-none` are under 0.05 a flight (the threshold's level). 85 percent.
* **E8**: the median delay in `react-stop` is between 4 and 12 s. 70 percent.
* **E9**: `oracle@3` reaches at least `switch@3`'s count in `react-stop` and in `react-mixed` (a perfect detector is not worse). 75 percent.
* **E10**: `switch@3` reaches at least 5 more than the nominal arm in `react-stop`. 75 percent.

**What a result would not say.** The noise is FOLLOW-UP 14's (Gaussian, independent, once a second, equal for every ship, none missed or false); the detector looks at the position residual against the schedule only, with a threshold from a textbook level and not tuned, and flags for good; it cannot tell a ship that left its schedule from a ship whose schedule it was never told, and it is told the original route exactly. The mixed world is mine (half the ships wait, half hold) and so are the reactions (FOLLOW-UP 6's list stands: a ship knows the vessel's exact position and velocity, the vessel's own position is exact). The filter is FOLLOW-UP 14's single, untuned one, and a better filter (`nav-estimate-filter-variants`) is not this round. A cell of 60 scenarios moves by about nine flights between two sets of one arm (FOLLOW-UP 5), so a bar of 2 or 3 is inside the noise this set has, and S2's and S1's bars are within it by construction: they ask whether the switch stays close to the arm it is meant to follow.

### DEV NOTE TO FOLLOW-UP 15 [SERIES B] (2026-11-30; made BEFORE HELD15 was read or flown; DEV is not a result and nothing registered above is changed)

The DEV sanity run (`node tools/ship/subSwitchStudy.mjs --set dev`: seeds 1 to 30 of each of the four behaviours, 8 arms, 960 flights, and the 75 control flights) found the plumbing sound and **neither condition for the one allowed amendment**: the detector flagged ships that had stopped (react-stop, `switch@3`: 2.07 ships a flight of the 2.17 that truly left their schedule, median delay 5.0 s) and flagged no ship in `react-none` (0 flags, 0 false flags), so **the threshold constant 3.72 is NOT amended**. Read for sanity, not tuned on:
* **The controls held**: all 75 control flights were the flights they must be.
* **What DEV counts say about the registered tests (30 scenarios, so the bars of 60 are not tested on it; it can be wrong by about five flights between two sets)**: react-none: nominal, exact, `switch@3` and the oracle all reach 20 of 30 (`kf@3` 20, the plain replan 16). react-turn: nominal 21, `kf@3` 27, `switch@3` 21 (`switch@6` 24). react-stop: nominal 20, `kf@3` 26, `switch@3` 28, `switch@1.5` 29, `switch@6` 25, the oracle 29, the plain replan 30. react-mixed: nominal 22, `kf@3` 22, `switch@3` 26, the oracle 25.
* **So DEV points at S1 (28 against 26), S2 (20 against 20) and S4 (+4 over both) holding, and at S3 being MISSED**: the three-world total is 69 for `switch@3` against 61 for the nominal arm (+8) but against 73 for `kf@3` (-4), because in react-turn the switch does not follow the filter (21 against 27: a ship that turns away is only flagged after its second exceedance, 8.5 s on DEV, by which time the vessel has acted on the schedule). I record this now so that a miss of S3 on HELD15 (verdict PARTLY SUPPORTED) is read as a measurement DEV had foreshadowed, not as a surprise; **the bars and the predictions are NOT moved.** E9 (the oracle at least as good as `switch@3` in react-stop and react-mixed) is also missed on DEV in react-mixed (25 against 26): the oracle's 5 m line flags later than the 3.72-sigma line when the ship has moved less than 5 m, so a perfect detector with a 5 m line is not the ceiling it is called; this is a property of how the ceiling was registered, not of the flights.
* The detector's price in react-turn: flags 2.2 ships a flight with 0.0 to 0.2 false and a delay of 2 s (at 1.5 m) to 16.5 s (at 6 m); the delay grows with sigma as the threshold does.

The module's gate (`brain/subSwitchNav-selfcheck.mjs`) and the study's (`tools/ship/subSwitchStudy-selfcheck.mjs`) were written and a serial mutation pass run on each before this DEV run (the module 169 mutants, 144 red on the first pass, 4 closed by rows and 21 left declared, 11 equivalent and 10 not reached; the study 108 mutants, 102 red, 4 closed and 2 left declared; both logged in the gate headers, commits `92394b617`, `884b77034` and `0e503c2b4`).

## RESULT OF FOLLOW-UP 15 [SERIES B] (2026-12-01; `node tools/ship/subSwitchStudy.mjs --set held15 --write`, HELD15 = seeds 16,001 to 16,060 of hard-traffic in each of four ship behaviours, 8 arms, read once; every flight is in `brain/subSwitchHeld15.jsonl`, 1,920 records): **PARTLY SUPPORTED** (two of the four registered tests held: S1 and S2). The switch removes the filter's price where the schedule is true and keeps most of the filter's gain where ships stop, but it does not beat the filter's total (S3: +13 over the nominal arm, **0** over `kf@3`, bar +5 over both) and in the mixed world it beats the nominal arm by the bar and the filter by 2 (S4: +3 and **+2**, bar +3 over both).

The module, the study command and their gates were committed and sabotaged first (module 169 mutants, 144 red on the first pass, 4 closed and 21 left declared; study 108 mutants, 102 red, 4 closed and 2 left declared; logged in the gate headers), the DEV note was written (`50612bc84`) and the set was flown once. The first two attempts to fly it were killed by container restarts before anything was written; the flight that produced the file is the third, started from the same code (nothing was read from an attempt that did not finish). **The controls held** (75 flights).

Reached of 60 (collided; ships struck), by behaviour:

| arm | react-none | react-turn | react-stop | react-mixed | three old worlds, total |
|---|---|---|---|---|---|
| any+replan (exact positions) | 33 | 43 | 59 | 40 | 135 |
| **nominal** (the schedule) | **44** (14) | 45 (13) | 39 (19) | 46 (12) | 128 |
| exact estimate | 44 | 50 | 56 | 51 | 150 |
| kf@3 | 41 | **48** | **52** | 47 | 141 |
| **switch@3 (designated)** | **44** (14) | 45 (11) | **52** (5) | 49 (7) | **141** |
| oracle@3 (5 m line) | 44 | 47 | 57 | 51 | 148 |
| switch@1.5, @6 (other noise levels) | 44, 44 | 47, 47 | 57, 51 | 51, 50 | 148, 142 |

**The registered tests.** S1 (react-stop, `switch@3` at least `kf@3` minus 3): 52 against 52, **held**. S2 (react-none, at least the nominal minus 2): 44 against 44, **held** -- and exactly: in react-none `switch@3` flew the nominal arm's flights, because no ship was ever flagged (0 flags in 60 scenarios; false flags 0.00 a flight). S3 (three-world total at least 5 above both): 141 against the nominal 128 (+13) and `kf@3` 141 (**0**): **missed**. S4 (react-mixed at least 3 above both): 49 against 46 (+3) and 47 (**+2**): **missed**. Verdict: PARTLY SUPPORTED.

**The predictions.** E1 (controls) held; E2 (S2) held; E3 (S1) held; **E4 (S3) missed and E5 (S4) missed, E6 (SUPPORTED) missed**; E7 (false flags in react-none under 0.05 a flight) held at 0.00; E8 (median delay in react-stop between 4 and 12 s) held at 5.0 s; E9 (the oracle at least `switch@3` in react-stop and react-mixed) held (57 against 52 and 51 against 49; on DEV it had missed in react-mixed); E10 (`switch@3` at least 5 above the nominal in react-stop) held (52 against 39, +13).

**What the numbers say, post hoc (labelled; the sign tests are exact and paired by seed, uncorrected, 8 arms x 4 worlds x 3 comparisons):**
* **The price is removed, the gain mostly kept.** In react-stop `switch@3` gained 15 flights over the nominal and lost 2 (p 0.002), against `kf@3` 5 and 5 (p 1.0): in the stop world it and the filter are indistinguishable. In react-none it equals the nominal arm in all 60 flights.
* **The turning world is where it loses.** In react-turn `switch@3` gained 4 and lost 4 against the nominal and **gained 0 and lost 3 against `kf@3`** (p 0.25): a ship that turns away is flagged after its second exceedance (a median 7.0 s after it leaves its schedule at 3 m), by which time the vessel has acted on the schedule. This is what DEV had foreshadowed.
* **The detector's delay costs about five flights in the stop world.** The oracle (told the truth, delay 0, 5 m line) reaches 57 against `switch@3`'s 52 in react-stop, 47 against 45 in react-turn and 51 against 49 in react-mixed: the gap between the realistic detector and a perfect one is 5, 2 and 2 flights of 60 (not tested; the oracle and `switch@3` are the same noise).
* **The noise levels are different worlds, not settings of one arm.** `switch@1.5` (57 in react-stop, delay 1.0 s) and `switch@6` (51, delay 12 s) are flown at 1.5 m and 6 m of observation noise, so their counts differ from `switch@3`'s because the noise does, and the table does not say that a lower threshold is better at 3 m; the delay grows with the noise as the threshold does (1.0, 5.0 and 12.0 s).
* The plain replan with exact positions reaches 59 of 60 in react-stop and 33 of 60 in react-none (the schedule it would have to trust is true there, and it chases the ship's current position with no look ahead).

**What it does not say.** The detector is one rule (two exceedances of a 3.72-sigma line, flagged for good) fixed before the data, not tuned; a faster or smarter rule (an exceedance of the filter's own innovation, a sequential test, un-flagging) is a different arm. The noise is FOLLOW-UP 14's: Gaussian, independent, once a second, equal for every ship. The mixed world is mine (half the ships wait, half hold course). A 60-seed set can be wrong by about five flights between two sets, so a miss by 2 (S4) is within what a fresh set could change; S3's miss is not (0 over the filter against a bar of 5, with the filter's whole advantage being the turning world).

**The honest summary.** A planner that does not know how the ships behave can choose between the schedule and a filter per ship from what it observes, and where the schedule is true it loses nothing; where ships stop it gets the filter's gain; where ships turn it lags the filter by a few flights; and at 3 m it is no better than always running the filter (141 against 141 over the three old worlds), though it is never worse than the worse of the two. What a better detector could buy is bounded by the oracle: about 5 flights in the stop world, 2 elsewhere.

## FOLLOW-UP 21 [SERIES B]: A CURRENT THE VESSEL HAS TO ESTIMATE (nextRounds entry `nav-current-estimated`, picked up 2026-12-06; Keith: "nav-current-estimated"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ANY OF ITS SEEDS IS FLOWN)

**RENUMBERED AT THE MERGE, said plainly.** FOLLOW-UPs 21 to 24 [SERIES B] below were registered, run and read as FOLLOW-UPs 16 to 19 on the line `claude/wizardly-einstein-wr30pd`, whose clone did not have main's FOLLOW-UPs 16 to 19 (the two series reconciled, the plan's arc, the aquarium's couriers) or the other line's FOLLOW-UP 20. At the publish merge of 2026-12-06 those keep their numbers and these take the next ones; only the headings and cross-references here, in the backlog and in `brain/HANDOFF_SERIES_B_NAV.md` are renumbered. The code, the commands and the committed sets keep their registered names (`--set held16`, `subEstCurrentHeld16.jsonl`, `subCrabReplicateHeld17.jsonl`, `subEnergyHeld18.jsonl`): these HELD16 to HELD18 are this series' own seeds (17,001 to 17,060; 18,001 to 18,120; 19,001 to 19,060 of the mission generator), not main's sets of the same names. **FOLLOW-UP 21 and FOLLOW-UP 20 are the same backlog row (`nav-current-estimated`), registered and run independently on the two lines** with different estimators and seeds (HELD16 here, HELD20 there); both were read once, and both find that the estimate costs the crab little (here 42 and 42 of 60 at x1.5; there 47 against the told crab's 49). Neither was read before the other was flown.

**What is open.** FOLLOW-UP 7's crab arm is TOLD the mean current exactly: the nose is turned so that the water velocity plus the mean current lies along the ground course the field asks for, and on HELD7 that arm reached 48 of 60 at x1.5 against `any`'s 38 (10 gained, 0 lost, p 0.002) and 60 of 60 against 56 at x1.0. A real vessel is told nothing: it measures its velocity through the water and its velocity over the ground, and the current is the difference, which carries the unsteady part (amplitudes up to 0.5 m/s at x1.0, 0.75 at x1.5, periods from 7 to 62 s, median 25 s) and the sensors' noise. The crab gain is a ceiling until the current is something the vessel can estimate; whether it survives the estimate, and how long it takes to start working, is the question.

**One new thing, in a new module `brain/subEstCurrentNav.mjs` (`brain/subCurrentNav.mjs`, `brain/subHardNav.mjs`, `brain/subNoiseNav.mjs` and their gates are not edited; the scenario at a strength, the crab formula, the plan, the field and the vessel are theirs, CALLED, not copied; the flight loop is written out again, because what the aim point is told is what changes).** Once a second (`OBS_S` of FOLLOW-UP 14) the vessel takes one measurement of the current's horizontal velocity: **(ground velocity minus water velocity) = the true current at that instant plus an error of SIGMA_V = 0.07 m/s on each axis (Gaussian, independent, deterministic from the scenario's seed through `subNoiseNav.observe`, a stream of its own: two sensors of 0.05 m/s each).** The estimate the crab formula is given instead of the told mean is **the average of the last W measurements with the measurements not yet taken counted as ZERO (the entry's own design: it starts at zero and the average fills over W seconds)**; one arm, `warm`, divides by the number taken so far instead until W are in (no zero fill). Everything else is FOLLOW-UP 7's `any+crab`: the plan is built once at t = 0 with the ordinary ladder (the margin was shown to hurt the crab and is not used), the field gives the ground course, `crabHeading` turns the nose. The pilot still receives the true instantaneous current each tick, as in every flight of this series (it is how the autopilot reads its speed and angles relative to the water, which a real vessel measures with the same sensor).

**Arms flown, at two strengths (x1.0 and x1.5 of FOLLOW-UP 7, the same `currentScenario`): 6.** `any` (the floor: HELD7's, the current ignored), `any+crab` (the ceiling: told the exact mean), **`est@1`** (the last measurement alone: no averaging, the unsteady part and the noise go straight into the aim), **`est@30`** (**designated**: one median period of the unsteady part, the shortest window that averages it), `est@90` (about one and a half of the longest period; costs 90 s of ramp in a 260 s flight), and **`est@30w`** (30 s, warm start). The windows are derived from the measured periods above (7, 25 and 62 s), **not tuned**.

**The set.** NEW: **HELD16 = seeds 17,001 to 17,060 of hard-current at each strength (120 scenarios, 720 flights), flown ONCE**, after the module, the study command (`tools/ship/subEstCurrentStudy.mjs`) and their gates are sabotaged. DEV (seeds 1 to 30) is flown once as a sanity run and is NOT a result. The one amendment allowed before HELD16 is read: if DEV shows the estimate degenerate (the crab clamp of 0.9 reached by the noise alone in a still sea, or every estimate zero for the whole flight) I amend the sensor error or the window and write it here; nothing is changed after.

**Checks first (a failure: NOT WEIGHED).** (1) THE CONTROLS: `any` and `any+crab` in this loop are `flyCurrent`'s flights (status, ticks, path) on five DEV seeds at each strength. (2) THE ESTIMATOR: in a constant current with no error the estimate is zero before the first measurement, k/W of the current after k of W measurements, the current after W; the warm start is the current after one; the window forgets (a measurement leaves the average W measurements later); the error is deterministic and has zero mean and a standard deviation of 0.07 over 100,000 draws within 2 percent; the same seed gives the same estimate.

**The registered tests (reached of 60, paired by seed).**
* **T1 THE GAIN SURVIVES THE ESTIMATE (x1.5)**: `est@30` reaches at least **5 more** than `any` (the told arm had +10 on HELD7).
* **T2 CLOSE TO THE CEILING (x1.5)**: `est@30` reaches at least `any+crab`'s count **minus 3**.
* **T3 NO HARM (x1.0)**: `est@30` reaches **no fewer** than `any` AND collides **no more** than `any`.
* **Verdict.** **SUPPORTED** iff T1, T2 and T3 hold; **PARTLY SUPPORTED** iff one or two hold; **NOT SUPPORTED** otherwise.

**Reported beside it.** Every cell's reached, collisions, exits, timeouts, median arrival time and path over chord; for the estimating arms the estimate's error against the true mean, the median over the flight's measurements and the median over those at 90 s or later (m/s); the paired gained and lost of each arm against `any` and against `any+crab` at each strength with the exact sign test (labelled post hoc).

**Predictions, written before any code ran (scored held or missed, moving nothing).**
* **E1**: the controls hold. 85 percent. **E2**: T1 holds. 65 percent. **E3**: T2 holds. 45 percent: the zero-filled start costs the first 30 s of a 260 s flight and the unsteady part is only half averaged. **E4**: T3 holds. 65 percent. **E5**: the verdict is SUPPORTED. 25 percent.
* **E6**: `est@30w` reaches at least `est@30`'s count at x1.5 (the warm start does not hurt). 70 percent. **E7**: `est@30` reaches at least `est@1`'s count at x1.5 (averaging helps). 55 percent. **E8**: `est@90` reaches no more than `est@30` at x1.5 (the longer ramp costs more than the better average buys). 55 percent.
* **E9**: the median error of `est@30` from 90 s on is under 0.2 m/s at x1.5. 75 percent.

**What a result would not say.** The current is uniform in space and varies only in time; the planner plans once and the estimate only changes the nose, never the route or the margin; the sensors' error is white, Gaussian and unbiased (no DVL bias, no scale error, no loss of bottom lock); the weight error is still not estimated; the pilot is still given the true instantaneous current. A window tuned to the periods of THIS generator is not a window for a real tide.

### DEV NOTE TO FOLLOW-UP 21 [SERIES B] (2026-12-06; made BEFORE HELD16 was read or flown; DEV is not a result and nothing registered above is changed)

The DEV sanity run (`node tools/ship/subEstCurrentStudy.mjs --set dev`: seeds 1 to 30 at each of the two strengths, 6 arms, 360 flights, and the 20 control flights) found the plumbing sound and **neither condition for the one allowed amendment**: the estimate was not degenerate (the median error of `est@30` is 0.08 m/s at x1.0 and 0.12 at x1.5, from 90 s on 0.06 and 0.10; no flight sat at the crab clamp, and the estimates were not zero), so **the sensor error 0.07 m/s and the windows 1, 30 and 90 s are NOT amended**. Read for sanity, not tuned on:
* **The controls held**: all 20 control flights were the flights they must be (`any` and `any+crab` in this loop are `flyCurrent`'s).
* **What DEV counts say about the registered tests (30 scenarios, so the bars of 60 are not tested on it; it can be wrong by about five flights between two sets)**: at x1.5 `any` reached 16, the told `any+crab` 20, `est@1` 20, **`est@30` 21**, `est@90` 19, `est@30w` 20; at x1.0 `any` 26 (3 collisions), every crab arm 28 (2 collisions). **So DEV points at T1 (+5 of 30), T2 (21 against 20) and T3 holding**, the zero-filled start costing nothing visible at DEV's size. I record this now so that the first HELD16 reading is read against it: a SUPPORTED verdict is what DEV foreshadowed.
* **Two things DEV shows that were not predicted**: (1) `est@1`, the last measurement alone, with a median error of 0.39 m/s at x1.5 (against 0.12 for the 30 s average), reached as many as the told arm (20); the crab angle needs the current only to a fraction of its size, so averaging may buy little. E7 (averaging helps) held on DEV by one flight and may not on HELD16. (2) The warm start reached one fewer than the zero-filled one (20 against 21): E6 MISSED on DEV, a difference of a flight that is inside what two sets can move.
* The told arm still times out in 6 of 30 at x1.5 (the current averages 2.04 m/s against a cruise of 3), as FOLLOW-UP 7 found; the estimate cannot remove that.

The module's gate (`brain/subEstCurrentNav-selfcheck.mjs`) and the study's (`tools/ship/subEstCurrentStudy-selfcheck.mjs`) were written and a serial mutation pass run on each before this DEV run (the module 84 mutants, 69 red on the first pass and 15 left declared, 9 equivalent and 6 not reached; the study 107 mutants, 101 red, 5 closed by rows and 1 left declared; both logged in the gate headers, commits `3ef849f37` and the one after it).

## RESULT OF FOLLOW-UP 21 [SERIES B] (2026-12-06; `node tools/ship/subEstCurrentStudy.mjs --set held16 --write`, HELD16 = seeds 17,001 to 17,060 of hard-current at two strengths, 6 arms, read once; every flight is in `brain/subEstCurrentHeld16.jsonl`, 720 records): **PARTLY SUPPORTED by the registered rule (T2 held; T1 and T3 missed), and the reason is not the estimate: the TOLD crab arm itself did not repeat its FOLLOW-UP 7 gain on this set.** The estimating arm `est@30` reached exactly what the told arm reached at both strengths (42 and 42 at x1.5; 55 and 55 at x1.0), so what the vessel gives up by estimating the current is nothing that this set can see; but the ceiling it is measured against was +4 over `any` at x1.5 (42 against 38, where HELD7 had +10) and **worse than `any` at x1.0 (55 against 58, 4 collisions against 1, where HELD7 had 60 against 56 and 0 against 4)**.

The module, the study command and their gates were committed and sabotaged first (module 84 mutants, 69 red on the first pass, 15 left declared, 9 equivalent and 6 not reached; study 107 mutants, 101 red, 5 closed and 1 declared; logged in the gate headers), the DEV note was written (`a6b3c9db5`) and the set was flown once. **The controls held** (20 flights: `any` and `any+crab` in this loop are `flyCurrent`'s).

Reached of 60 (collided; timed out; left), the median estimate error and from 90 s on (m/s):

| strength | arm | reached | collided | timeout | left | median time (s) | path / chord | estimate error median / from 90 s |
|---|---|---|---|---|---|---|---|---|
| x1.0 | any (floor) | **58** | 1 | 1 | 0 | 156.0 | 1.08 | |
| x1.0 | any+crab (told, ceiling) | 55 | 4 | 0 | 1 | 142.4 | 1.01 | |
| x1.0 | est@1 | 56 | 3 | 1 | 0 | 143.0 | 1.01 | 0.25 / 0.26 |
| x1.0 | **est@30 (designated)** | 55 | 4 | 1 | 0 | 145.8 | 1.01 | 0.07 / 0.07 |
| x1.0 | est@90 | 55 | 4 | 1 | 0 | 151.0 | 1.02 | 0.10 / 0.02 |
| x1.0 | est@30w | 55 | 4 | 0 | 1 | 142.7 | 1.01 | 0.07 / 0.07 |
| x1.5 | any (floor) | 38 | 12 | 9 | 1 | 160.4 | 1.17 | |
| x1.5 | any+crab (told, ceiling) | 42 | 6 | 12 | 0 | 148.4 | 1.02 | |
| x1.5 | est@1 | 41 | 5 | 14 | 0 | 140.9 | 1.02 | 0.36 / 0.36 |
| x1.5 | **est@30 (designated)** | **42** | 4 | 14 | 0 | 143.3 | 1.03 | 0.11 / 0.10 |
| x1.5 | est@90 | 42 | 4 | 14 | 0 | 148.4 | 1.04 | 0.09 / 0.03 |
| x1.5 | est@30w | 40 | 6 | 14 | 0 | 145.4 | 1.03 | 0.11 / 0.10 |

**The registered tests.** T1 (x1.5, `est@30` at least 5 above `any`): 42 against 38 (+4), **missed**. T2 (x1.5, at least the told arm's count minus 3): 42 against 42, **held**. T3 (x1.0, no fewer reached and no more collisions than `any`): 55 against 58 and 4 collisions against 1, **missed** on both counts. Verdict: PARTLY SUPPORTED (one of three).

**The predictions.** E1 (controls) held; **E2 (T1) missed; E3 (T2) held; E4 (T3) missed; E5 (SUPPORTED) missed** (DEV had pointed the other way on all three); **E6** (`est@30w` at least `est@30`) **missed** (40 against 42; on DEV it had also missed, by one); E7 (`est@30` at least `est@1`) held (42 against 41); E8 (`est@90` no more than `est@30`) held (42 against 42); E9 (the error of `est@30` from 90 s on under 0.2 m/s) held at 0.10.

**What the numbers say, post hoc (labelled; exact paired sign tests, uncorrected):**
* **The estimate costs nothing this set can see.** `est@30` against the told arm: 3 gained, 3 lost at x1.5 (p 1.0) and 1 and 1 at x1.0; the same for `est@90` (2 and 2, 1 and 1). The estimate's median error is 0.11 m/s at x1.5 (0.10 from 90 s on) and 0.07 at x1.0, inside the crab formula's tolerance: a crab angle of 0.1 m/s in 3 m/s is two degrees.
* **Averaging buys little.** `est@1`, the last measurement alone with a median error of 0.36 m/s, reached 41 and 56 against `est@30`'s 42 and 55: no flight-count difference worth the name at this size (1 gained, 2 lost against the told arm at x1.5). The zero-filled start also costs nothing visible: the warm start reached 40 and 55 (E6 missed twice).
* **The told crab arm's gain from FOLLOW-UP 7 did not repeat on this set.** At x1.5 `any+crab` against `any` is 7 gained, 3 lost (p 0.34); HELD7 had 10 gained, 0 lost (p 0.002) on 60 other seeds. At x1.0 it is 1 gained and 4 LOST (p 0.375); HELD7 had 4 gained and 0 lost. The collisions at x1.0 went the other way (4 with the crab, 1 without; HELD7 0 and 4). The floor `any` itself reached 58 of 60 at x1.0 here against HELD7's 56, so this set is easier at x1.0 than that one. **This is a finding about FOLLOW-UP 7, said plainly: its x1.5 gain was real in sign and smaller than first read, and its x1.0 result (a gain in collisions) was not reproduced on a fresh set; two 60-seed sets can differ by this much, so neither number is a point estimate, but the crab arm should be re-read before it is built on.** FOLLOW-UP 7's result section is not changed; the nextRounds entry `nav-crab-replicate` is opened for it.
* **What the crab does not touch is the largest loss at x1.5:** 12 to 14 timeouts of 60 against a current averaging about 2 m/s with a cruise of 3 m/s (9 for `any`): the estimating arms turn collisions (12 for `any`, 4 for `est@30`) into timeouts rather than arrivals.

**What it does not say.** The current is uniform in space and varies only in time, the sensor error is white and unbiased (0.07 m/s), the plan is made once and the estimate only turns the nose, the weight error is not estimated, and the pilot still receives the true instantaneous current each tick. The windows are tied to this generator's periods (7 to 62 s). The verdict is a verdict against the registered bars, which were set from a gain this set did not reproduce: had the bar for T1 been the told arm's own gain on this set (+4) the arm would have held it.

**The honest summary.** A vessel that estimates the current from the difference of two velocity readings, at a sensor error of 0.07 m/s and a 30 s average, flies the crab arm as well as one that is told the current: the estimate is not what limits it. What limits it is the crab arm, whose gain over ignoring the current was +4 of 60 at x1.5 and negative at x1.0 on this set against +10 and +4 on the last.

## FOLLOW-UP 22 [SERIES B]: DOES THE TOLD CRAB ARM REPEAT? (nextRounds entry `nav-crab-replicate`, picked up 2026-12-06; Keith: "register nav-crab-replicate"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ANY OF ITS SEEDS IS FLOWN)

**What is open.** FOLLOW-UP 7's crab arm (`any+crab`: the nose turned so that the water velocity plus the TOLD mean current lies along the field's ground course) reached 48 of 60 at x1.5 against `any`'s 38 (10 gained, 0 lost, p 0.002) and 60 against 56 at x1.0 (4 gained, 0 lost) on HELD7 (seeds 701 to 760). On HELD16's fresh seeds (17,001 to 17,060, FOLLOW-UP 21) the same two arms reached 42 against 38 at x1.5 (7 gained, 3 lost, p 0.34) and **55 against 58 at x1.0 (1 gained, 4 LOST; collisions 4 against 1)**. The sign at x1.0 is different between two 60-seed sets, and the estimating arm of FOLLOW-UP 21 was measured against a ceiling that may not exist. Before anything is built on the crab arm it is read on a third, larger set.

**Nothing new is built in the flight code.** `brain/subCurrentNav.mjs` (`flyCurrent`, `crabHeading`, `currentScenario`) is called unchanged; the only new things are a study command, `tools/ship/subCrabReplicateStudy.mjs`, and its gate. **Arms flown: `any` and `any+crab`, at x1.0 and x1.5 (the same two strengths), on HELD17 = seeds 18,001 to 18,120 of hard-current (120 scenarios, 480 flights), flown ONCE**, after the study command and its gate are sabotaged. DEV (seeds 1 to 30) is flown once as a sanity run and is NOT a result; nothing in the arms can be amended (there is nothing to tune).

**Checks first (a failure: NOT WEIGHED).** THE FLIGHTS ARE THE FLIGHTS THAT WERE RECORDED: `flyCurrent` on seeds 701, 702 and 703 of HELD7 and 17,001, 17,002 and 17,003 of HELD16, both arms and both strengths (24 flights), reproduces the status, ticks and path in `brain/subCurrentHeld7.jsonl` and `brain/subEstCurrentHeld16.jsonl` (to a micrometre in path). If it does not, the code is not the code that flew those sets and nothing below is read.

**The registered tests (paired by seed, over the 120 scenarios of HELD17).** *Gained* is a seed where `any+crab` arrives and `any` does not; *lost* the opposite.
* **R1 THE X1.5 GAIN REPEATS**: at x1.5 gained minus lost is at least **8** (HELD16's own pace was +4 of 60, that is +8 of 120; HELD7's +10 of 60 would be +20).
* **R2 THE X1.0 CRAB DOES NO HARM**: at x1.0 `any+crab` reaches **no fewer than `any` minus 3** AND collides **no more than `any` plus 3**.
* **Verdict.** **SUPPORTED** iff R1 and R2 hold (the crab arm is a gain where the current is strong and harmless where it is weak); **PARTLY SUPPORTED** iff one holds; **NOT SUPPORTED** otherwise.

**Reported beside it.** Every cell's reached, collisions, exits, timeouts, median arrival time and path over chord; the paired gained and lost with the exact sign test (labelled post hoc) at each strength; **the POOLED reading over the three sets (HELD7 seeds 701 to 760, HELD16 seeds 17,001 to 17,060 and HELD17), 240 scenarios at each strength, gained and lost and the sign test, labelled post hoc and read from the three recorded files**; and, at x1.0, **the seeds the crab lost** (`any` arrived, `any+crab` did not) of HELD16 and HELD17 with their status (collided, left, timed out), the scenario's mean current and the least clearance of both flights: a list for the next round to look at, not a result.

**Predictions, written before any code ran (scored held or missed, moving nothing).**
* **E1**: the flights are the recorded flights. 95 percent. **E2**: R1 holds. 55 percent (the pooled sign of the gain is positive in both earlier sets; its size is what is in doubt). **E3**: R2 holds. 55 percent. **E4**: the verdict is SUPPORTED. 30 percent.
* **E5**: pooled over the three sets at x1.5 the crab gains more seeds than it loses. 90 percent. **E6**: pooled over the three sets at x1.0 the crab gains no more seeds than it loses (not a gain where the current is weak). 55 percent.

**What a result would not say.** The mean current is TOLD exactly in both arms (FOLLOW-UP 21 showed an estimate costs nothing at the sensor error it used); the scenarios are hard-current only, one generator; the crab is the formula of FOLLOW-UP 7 with its clamp of 0.9 and no margin. Three 60-to-120-seed sets pooled are not one random sample of anything but this generator at these seeds, and the pooled sign test treats them as if they were. A list of seeds the crab lost is a place to look, not a cause.

### DEV NOTE TO FOLLOW-UP 22 [SERIES B] (2026-12-06; made BEFORE HELD17 was read or flown; DEV is not a result and nothing registered above is changed)

The DEV sanity run (`node tools/ship/subCrabReplicateStudy.mjs --set dev`: seeds 1 to 30 at each of the two strengths, 2 arms, 120 flights, and the 24 control flights) found the plumbing sound; **nothing in the arms could be amended (there is nothing to tune)**. **The controls held**: `flyCurrent` reproduced all 24 recorded flights of HELD7 and HELD16 (status, ticks and path to a micrometre), so the flight code is the code that flew those sets. Read for sanity, not tuned on (these are FOLLOW-UP 7's and 16's DEV seeds, flown with the same code, so they repeat FOLLOW-UP 21's DEV rows for these two arms): at x1.5 `any` reached 16 of 30 and `any+crab` 20 (4 gained, 0 lost); at x1.0 26 and 28 (2 gained, 0 lost; collisions 3 and 2). **DEV points at R1 (4 of 30 is +16 of 120) and R2 holding, and at E1 holding**; DEV agreed with HELD7 and disagreed with HELD16, so it does not predict HELD17 either way. One observation that is not a result: the four seeds of HELD16 the crab lost at x1.0 (17,010, 17,023, 17,028 and 17,042) are all collisions that touch the obstacle (the least clearance -0.0 or -0.1 m) in scenarios where the plain arm cleared by 0.5 to 14 m; the margin of the ladder is 3 to 12 m and the crab angle moves the track sideways by about a ship's beam, so HELD17's list of lost seeds is read for whether that repeats.

The study command's gate (`tools/ship/subCrabReplicateStudy-selfcheck.mjs`) was written and a serial mutation pass run on it before this DEV run (116 mutants, 106 red on the first pass, 9 closed by rows and 1 left declared; logged in the gate header, commits `06f0d040a` and the one after it). The flight code is `brain/subCurrentNav.mjs`, not edited and not part of this pass.

## RESULT OF FOLLOW-UP 22 [SERIES B] (2026-12-06; `node tools/ship/subCrabReplicateStudy.mjs --set held17 --write`, HELD17 = seeds 18,001 to 18,120 of hard-current at two strengths, `any` and `any+crab`, read once; every flight is in `brain/subCrabReplicateHeld17.jsonl`, 480 records): **SUPPORTED** -- the told crab arm repeats. At x1.5 it gained 11 seeds and lost 1 (R1 bar: a net 8) and at x1.0 it reached more than the plain arm (115 against 111) with fewer collisions (4 against 7; R2 held with room). **FOLLOW-UP 21's x1.0 result (a loss, with four grazing collisions) was one set's, not a property of the arm.**

The study command and its gate were committed and sabotaged first (116 mutants, 106 red on the first pass, 9 closed by rows and 1 declared; logged in the gate header), the DEV note was written and the set was flown once. **The controls held** (24 flights: `flyCurrent` reproduces the recorded flights of HELD7 and HELD16).

Reached of 120 (collided; left; timed out), median arrival time and path over chord:

| strength | arm | reached | collided | left | timeout | median time (s) | path / chord |
|---|---|---|---|---|---|---|---|
| x1.0 | any | 111 (93%) | 7 | 1 | 1 | 138.9 | 1.08 |
| x1.0 | **any+crab (told)** | **115 (96%)** | 4 | 0 | 1 | 130.7 | 1.02 |
| x1.5 | any | 86 (72%) | 19 | 0 | 15 | 138.8 | 1.12 |
| x1.5 | **any+crab (told)** | **96 (80%)** | 7 | 0 | 17 | 123.7 | 1.03 |

**The registered tests.** R1 (x1.5, gained minus lost at least 8): 11 gained, 1 lost, **+10, held** (exact sign p 0.006). R2 (x1.0, reached no fewer than `any`'s minus 3 and collisions no more than `any`'s plus 3): 115 against 111 and 4 against 7, **held**. Verdict: **SUPPORTED**.

**The predictions.** E1 (the flights are the recorded flights) held. **E2 (R1) held. E3 (R2) held. E4 (SUPPORTED) held** (registered at 30 percent). E5 (pooled at x1.5 the crab gains more seeds than it loses) held. **E6 (pooled at x1.0 the crab gains no more than it loses) MISSED**: it gains slightly more (see below).

**What the numbers say, post hoc (labelled; exact sign tests, the sets pooled as if one sample, which they are not):**
* **The three sets together (240 scenarios at each strength).** At **x1.5 the told crab gained 28 seeds and lost 4 (p under 0.001)**: HELD7 10 and 0, HELD16 7 and 3, HELD17 11 and 1. At **x1.0 it gained 9 and lost 4 (p 0.27)**: HELD7 4 and 0, HELD16 1 and **4**, HELD17 4 and 0. The x1.0 effect is small, positive in two sets of three, and its one negative set is not distinguishable from chance on 60 seeds; the x1.5 effect is the same sign in all three and not small.
* **HELD16's x1.0 loss was four grazing collisions** (the least clearance -0.0 or -0.1 m in seeds 17,010, 17,023, 17,028 and 17,042, scenarios where the plain arm cleared by 0.5 to 14 m). HELD17 lost no seed at x1.0 to the crab (the list is empty for it). Four touches in a 60-seed set against none in a 120-seed set is what the sets' own spread allows; it is not shown to be a mechanism and no mechanism is claimed.
* **At x1.5 the crab cuts collisions from 19 to 7 and is faster** (path over chord 1.03 against 1.12; median 123.7 s against 138.8 s), **but timeouts rise (15 to 17) because the current averages about 2 m/s against a cruise of 3 m/s**: the arm turns collisions into arrivals and into timeouts, and the timeout ceiling (a fifth of the seeds at x1.5) is the same one FOLLOW-UP 7 and 16 found.

**What it does not say.** The mean current is TOLD exactly in both arms (FOLLOW-UP 21: an estimate costs nothing at a sensor error of 0.07 m/s); the scenarios are one generator; the formula, its clamp of 0.9 and the plan made once are FOLLOW-UP 7's; pooling three sets treats them as one sample and they were flown on different seeds at different times. FOLLOW-UP 7's result section and FOLLOW-UP 21's are not changed; FOLLOW-UP 21's statement that the told arm "did not repeat" is true of its set and is answered by this one: **the crab gain at x1.5 is real and repeated, and the x1.0 result of FOLLOW-UP 21 was an outlier set.**

**The honest summary.** Told or estimated, a crab angle in the aim point is a gain where the current is strong (a net +10 of 120 here, +28 over three sets pooled, against 4 lost) and about neutral to slightly good where it is weak. What it does not touch is the timeout wall at x1.5.

## FOLLOW-UP 23 [SERIES B]: WHERE ENERGY BINDS, DOES A SLOWER VESSEL WIN? (nextRounds entry `nav-mission-energy-binds`, picked up 2026-12-06; Keith: "register nav-mission-energy-binds"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ANY OF ITS SEEDS IS FLOWN)

**What is open.** FOLLOW-UP 10 found that on the 3 MJ battery a three-leg mission of 600 to 850 m used 1.6 to 2.3 MJ and energy ended one mission in 60, so the 2.5 m/s arm's cheaper metre (1,891 J/m against 2,675 at cruise, by the vessel's own trim) did not matter. FOLLOW-UP 13 then found where energy does bind: the reference at cruise ends energy-out on **0, 5, 17 and 24 of 30** missions at median chords of 702, 828, 935 and 1,060 m, and the 2.5 m/s arm ended energy-out on none of them, **but timed out on 1, 7, 16 and 21 of 30 under series B's 450 s mission limit**, so at those chords the limit, not the battery, stopped the slow arm. The comparison has never been made with a limit that does not cut the slow arm: **on missions of 900 to 1,050 m, with a time limit wide enough, does a slower vessel complete more missions than one at cruise, how much slower is best, and what does the extra time among the ships cost in collisions?**

**One new thing, in a new module `brain/subEnergyNav.mjs` (`brain/subMissionNav.mjs`, `brain/subReconcileNav.mjs`, `brain/subHardNav.mjs`, `physics/mechanics/subNeeds.mjs` and their gates are not edited; the mission generator, the plan, the field, the yield test, the vessel and the battery are theirs, CALLED, not copied).** Only the flight loop is written out again, because `flyMission` fixes each arm's speed cap in a table and the cap is what is swept: the loop is `flyMission`'s with the cap a parameter (the arm `any+predict+edge+yield@C` caps the planner's target speed at C m/s; the reference `any+predict+edge+yield` is uncapped) and the time limit a parameter. **Nothing else about the vessel changes: the same hotel load (200 W), the same battery (3 MJ), no recharge, a cap held for the whole mission (not adaptive).**

**Arms flown, 6.** The reference (`any+predict+edge+yield`, uncapped, the planner's cruise of 3 m/s) and the caps **@2.75, @2.5, @2.25, @2.0 and @1.5**. By the vessel's own trim these cost 2,264, 1,891, 1,556, 1,259 and 785 J/m (the reference 2,675), and at a path over chord of 1.21 the 3 MJ carries a chord of 1,095, 1,311, 1,593, 1,969 and 3,157 m (the reference 927).

**The time limit (registered, derived, NOT tuned): 1,200 s a mission.** The slowest arm (1.5 m/s) on the longest chord of the window (1,050 m, path over chord 1.21, 1,270 m of path) needs 847 s; the limit is that with about forty percent margin, so no arm is cut by the clock unless it is truly stuck. (Series B's 450 s and main's 780 s stay as they were for their own rounds.)

**The missions.** Series B's generator (`subMissionNav.missionFor`), its chord window set to **[900, 1,050) m** (where the reference ended energy-out 17 of 30), 20,000 draws a seed. **HELD18 = the first 60 missions placed over seeds 19,001 upward (360 flights), flown ONCE**, after the module, the study command (`tools/ship/subEnergyStudy.mjs`) and their gates are sabotaged. **DEV = the first 30 missions placed over seeds 1 upward (180 flights), flown once as a sanity run and used for ONE thing: choosing the designated cap.**

**The designated arm is CHOSEN BY A RULE written here, before DEV: the cap with the most completed missions on DEV (ties to the faster cap), the reference excluded from the choice** (the entry's own design: the grid swept on DEV, the chosen speed read once on a fresh set). Nothing else is chosen from DEV.

**Checks first (a failure: NOT WEIGHED).** THE CONTROLS: with the time limit set to series B's 450 s, the reference in this loop and the `@2.5` arm are `flyMission`'s flights of the same arms (status, ticks, path, energy used) on five DEV missions. THE LOOP: a cap larger than the planner's cruise (say @9) flies the reference's flight; a cap of 0 or a negative one is refused; the energy used is the sum of the battery's draw (checked against the needs layer on a short flight).

**The registered tests (completed missions of 60, paired by mission).**
* **Q1 THE SLOWER VESSEL WINS WHERE ENERGY BINDS**: the designated arm completes at least **10 more** missions than the reference.
* **Q2 ENERGY NO LONGER ENDS THE MISSION**: the designated arm ends energy-out on **at most 3** of 60 missions (the reference ended it on 17 of 30 in this window).
* **Q3 THE EXTRA TIME AMONG THE SHIPS IS NOT FATAL**: the designated arm's collisions (ships and bergs) are **at most the reference's plus 5**.
* **Verdict.** **SUPPORTED** iff Q1, Q2 and Q3; **PARTLY SUPPORTED** iff one or two; **NOT SUPPORTED** otherwise.

**Reported beside it.** Every cell's outcome counts (completed, energy-out, collided, left, timeout), median time and median energy of the completed missions, joules a metre realised (energy used over path), and the legs reached; the paired gained and lost of each cap against the reference with the exact sign test (labelled post hoc); the completed count by cap on HELD18 against DEV's (is the grid's peak where DEV chose); and the same readings by the mission's chord (two halves of the window, labelled post hoc).

**Predictions, written before any code ran (scored held or missed, moving nothing).**
* **E1**: the controls hold. 85 percent. **E2**: Q1 holds. 70 percent. **E3**: Q2 holds. 80 percent. **E4**: Q3 holds. 50 percent (the slower vessel is among the ships for longer; the ships hold course and the vessel yields to them at 2 m/s, a speed below the caps of 2.25 and over).
* **E5**: the verdict is SUPPORTED. 35 percent. **E6**: DEV's chosen cap is 2.5 or 2.25. 60 percent. **E7**: on HELD18 the completed count is not monotone in the cap (some interior cap beats both @1.5 and the reference). 65 percent. **E8**: `@1.5` times out in at least 10 of 60 (the limit becomes the wall again). 55 percent.

**What a result would not say.** One battery and one hotel load, no recharge; the ships hold course and are told exactly (FOLLOW-UP 6 and 14 changed that in other rounds, not here); the cap is fixed for the whole mission, so an arm that slows only when the charge says it must (an adaptive one) is a different round; the mission's time limit is mine and a wider or tighter one moves the slow arms' timeouts; the window is one chord range. A SUPPORTED reading is "on 900 to 1,050 m missions with 1,200 s a slower vessel completes more", not "slower is better".

## FOLLOW-UP 23 [SERIES B]: DEV NOTE (written after the DEV run, BEFORE HELD18 is flown)

**Built.** `brain/subEnergyNav.mjs` (the flight loop of `subMissionNav.flyMission` written out with the cap and the limit as parameters, the mission placement over the window, the cap name, the designation rule), `tools/ship/subEnergyStudy.mjs` (the command, the summary, the pairs, the verdict, the controls), and their two gates (`brain/subEnergyNav-selfcheck.mjs`, `tools/ship/subEnergyStudy-selfcheck.mjs`). Serial mutation pass: the module 85 mutants (54 red, 8 more closed by rows after the pass, 23 left with reasons: 13 equivalent or unreachable, 10 not reached), the study 110 mutants (98 red, 10 more closed, 2 left). The SABOTAGE LOGs are in the gate headers. Nothing earlier was edited.

**The checks held (E1).** The reference and the 2.5 arm at 450 s are `flyMission`'s flights field for field on ten flights (five DEV missions); a cap of 9 flies the reference's flight; the battery is the 3 MJ of the needs layer (used plus left add up to it).

**DEV, 30 missions from seed 1 (chords 906 to 1,012 m, no seed skipped), flown once, 180 flights.**

| arm | completed | energy-out | collided | left | timeout | median time | J/m realised |
|---|---|---|---|---|---|---|---|
| reference (uncapped) | 2 | 20 | 7 | 1 | 0 | 381 s | 2,731 |
| @2.75 | 18 | 1 | 11 | 0 | 0 | 436 s | 2,303 |
| @2.5 | 17 | 0 | 11 | 2 | 0 | 476 s | 1,947 |
| @2.25 | 18 | 0 | 8 | 4 | 0 | 515 s | 1,620 |
| @2.0 | 21 | 0 | 6 | 3 | 0 | 581 s | 1,326 |
| @1.5 | 22 | 0 | 5 | 3 | 0 | 802 s | 823 |

**What it shows, said as DEV and nothing more.** At these chords the battery does bind the uncapped vessel (20 of 30 energy-out, completed 2), and every cap removes it (energy-out 0 or 1). **The rule designates @1.5** (22 completed, the most), so the designated cap for HELD18 is **@1.5**, not the 2.5 or 2.25 that E6 predicted: E6 will be scored a miss. The completed count rises almost monotonely as the cap falls (18, 17, 18, 21, 22) and the collisions fall with it (11, 11, 8, 6, 5), the reverse of what E4 feared: at 1.5 m/s the vessel spent more time among the ships and collided less. There is NO timeout at 1,200 s in any arm (the slowest arm's median time is 802 s), so the limit was wide enough and E8 will be scored a miss. A lower cap did not cost a mission here.

**What DEV does NOT say.** It chose one cap by the registered rule; it is not a result. The 1.5 m/s arm's lead over 2.0 is one mission in thirty. Nothing was tuned on it (the grid, the limit, the window and the thresholds are as registered). HELD18 (60 missions from seed 19,001) is flown next, once, with `--cap 1.5`.

## FOLLOW-UP 23 [SERIES B]: RESULT (HELD18 flown ONCE, 2026-12-06: 60 missions of 900 to 1,050 m from seed 19,001, chords 900 to 1,016 m, no seed skipped, 6 arms, 360 flights, `brain/subEnergyHeld18.jsonl`)

**THE VERDICT AS REGISTERED: PARTLY SUPPORTED (Q1 holds, Q2 holds, Q3 FAILS BY ONE).** The designated cap was **@1.5** (DEV's rule), flown with `--cap 1.5`.

| arm | completed | energy-out | collided | left | timeout | median time | median energy | J/m |
|---|---|---|---|---|---|---|---|---|
| reference (uncapped) | 11 | 32 | 11 | 6 | 0 | 376 s | 2.96 MJ | 2,739 |
| @2.75 | 35 | 8 | 14 | 3 | 0 | 431 s | 2.61 MJ | 2,320 |
| **@2.5** | **44** | 1 | 13 | 2 | 0 | 478 s | 2.23 MJ | 1,957 |
| @2.25 | 38 | 1 | 18 | 3 | 0 | 524 s | 1.85 MJ | 1,627 |
| @2.0 | 40 | 2 | 15 | 3 | 0 | 580 s | 1.52 MJ | 1,339 |
| **@1.5 (designated)** | 38 | 0 | **17** | 5 | 0 | 786 s | 0.95 MJ | 822 |

**Registered tests.**
* **Q1 HOLDS.** @1.5 completed 38 against the reference's 11: **+27**, the bar was +10.
* **Q2 HOLDS.** @1.5 ended energy-out on **0** of 60, the bar at most 3. (The reference ended it on 32 of 60.)
* **Q3 FAILS, by one.** @1.5 collided on **17**, the bar the reference's 11 plus 5 = 16.
* **Checks (E1) held:** the reference and @2.5 at 450 s are `flyMission`'s flights on ten flights.

**Predictions, scored.** E1 held (85%). E2 held (70%). E3 held (80%). **E4 missed** (50%: 17 against a bar of 16). **E5 missed** (35%: the verdict is PARTLY SUPPORTED). **E6 missed** (60%: DEV designated 1.5, not 2.5 or 2.25). **E7 held** (65%: the completed count is not monotone in the cap: @2.5 completed 44, more than @1.5's 38 and the reference's 11). **E8 missed** (55%: the 1.5 arm timed out on none of 60; the 1,200 s limit was wide enough, the slowest median time 786 s). Held 4 of 8, with the stated probabilities summing to 4.8 expected held.

**Labelled POST HOC (read after the result; the registered verdict above does not move).**
* **Every cap beats the reference by a wide margin, paired by mission**: @2.75 24 gained 0 lost, @2.5 33 and 0, @2.25 28 and 1, @2.0 30 and 1, @1.5 29 and 2 (exact sign test p under 0.001 each). The uncapped vessel completed 11 of 60 because it spends 2,739 J/m and the 3 MJ carries it only 1,095 m of path, about the chord at these missions.
* **The designation was a close call on DEV and the HELD18 curve is flat over a range**: DEV's completed counts were 18, 17, 18, 21, 22 (a one-mission lead for 1.5), HELD18's are 35, 44, 38, 40, 38. Between @2.0 and @1.5 the data cannot tell them apart (40 against 38, 3 gained and 2 lost); the interior @2.5 is the highest count, 44, and is also the cap the earlier series used. Had @2.5 been the designated arm, Q1 (+33), Q2 (1) and Q3 (13 collisions) would all have held. THAT IS NOT THE REGISTERED RESULT: the rule chose @1.5 before HELD18 and it is read as it was written.
* **Where the collisions are**: every capped arm collided more than the reference (13 to 18 against 11). The reference's collisions are censored by its energy: 32 of its 60 missions ended energy-out before the vessel met the later ships. At 1.5 m/s the vessel is among the ships longer and the time among them cost it collisions on HELD18 (17), which DEV had not shown (5 of 30, fewer than the reference's 7).
* **The battery stops binding below about 2.5 m/s**: energy-out is 8 at @2.75, 1 at @2.5 and 2 or fewer below; the 3 MJ carries a chord of about 1,311 m at @2.5, over the 900 to 1,050 m window. Below that, speed trades against exposure to the ships, not against the charge.
* **By the chord (halves at the median 941 m)**: the reference completes 10 of 30 below the median and 1 of 30 above; the advantage of the caps is larger above it (@2.5 22 of 30 above, 22 below).

**What this does NOT say.** One battery and one hotel load, no recharge; the ships hold course and are told exactly; the cap is fixed for the whole mission; one chord window. A cap's merit between 1.5 and 2.5 m/s is NOT resolved by 60 missions (the counts 38 to 44 are within what a sixty-mission sample moves). The honest reading is the registered one: **where energy binds, a lower fixed cap rescues the missions the cruise vessel loses to its battery, and the cost of the slowest cap is collisions, not the clock.** An adaptive arm (fast while the charge allows, slow only as it must) and a fresh HELD set for the cap grid are the next rounds this suggests.

## FOLLOW-UP 24 [SERIES B]: A CAP THAT FOLLOWS THE CHARGE (nextRounds entry `nav-energy-adaptive-cap`, picked up 2026-12-06; Keith: "register nav-energy-adaptive-cap"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ANY OF ITS SEEDS IS FLOWN)

**What is open.** FOLLOW-UP 23 (HELD18, 60 missions of 900 to 1,050 m, 3 MJ, 1,200 s) found that every fixed cap rescued the missions the cruise vessel loses to its battery (completed 35, 44, 38, 40, 38 at @2.75, 2.5, 2.25, 2.0, 1.5 against the reference's 11), that the lowest cap cost collisions (17 against 11) rather than time, and that the fixed caps from 2.5 to 1.5 are not told apart by sixty missions. A cap fixed for the whole mission is slow on the missions that did not need it. **Does a cap that follows the charge, fast while the battery can afford it and slow only as it must, complete as many missions as the best fixed cap and collide no more than the slowest one?**

**One new thing, in a new module `brain/subEnergyAdaptiveNav.mjs` (`brain/subEnergyNav.mjs`, `brain/subMissionNav.mjs`, `brain/subHardNav.mjs`, `physics/mechanics/subNeeds.mjs` and their gates are not edited; called, not copied, except the flight loop, written out a third time because the cap becomes a function of the state).** The loop is `subEnergyNav.flyCapped`'s with the cap re-chosen every replan interval (`H.REPLAN_S`) by the rule below. Nothing else about the vessel changes (3 MJ, 200 W hotel, no recharge).

**The rule (registered, not tuned).** At each replan, with `E` the charge left, `P` the path left estimated as the straight distance from the vessel to the current waypoint plus the straight chords of the legs after it, times **1.21** (the path over chord measured in FOLLOW-UP 13), and `J(v)` the joules a metre at speed v by the vessel's own trim (`subMissionNav.joulesPerMetre`: 2,675, 2,264, 1,891, 1,556, 1,259 and 785 J/m at 3.0, 2.75, 2.5, 2.25, 2.0 and 1.5 m/s): **the cap is the fastest speed v in that list with `m x J(v) x P <= E`, where m is the margin; the slowest, 1.5, if none qualifies.** Speeds above the planner's own are the reference (3.0 is uncapped). The cap may rise as well as fall; there is no memory.

**Arms flown, 5 on HELD19.** The reference (uncapped), the fixed caps **@2.5, @2.0 and @1.5** (HELD18's best count, a middle one and the slowest), and **the adaptive arm at the margin DEV designates**. **The margin is CHOSEN BY A RULE written here, before DEV: of m = 1.1, 1.25 and 1.4 (three adaptive arms flown on DEV only), the one with the most completed missions on DEV, ties to the smaller margin.** Nothing else is chosen from DEV.

**The missions.** Series B's generator, window **[900, 1,050) m**, 20,000 draws a seed, time limit **1,200 s** (as FOLLOW-UP 23). **HELD19 = the first 60 missions placed over seeds 20,001 upward (300 flights), flown ONCE** (seeds 19,001 to 19,060 are spent). **DEV = the first 30 placed over seeds 1 upward (240 flights: the five arms and the three margins), flown once, used for the margin only.** The study command is `tools/ship/subEnergyAdaptiveStudy.mjs`.

**Checks first (a failure: NOT WEIGHED).** THE CONTROLS: the fixed arms in the new loop are `subEnergyNav.flyCapped`'s flights, field for field, on five DEV missions; the reference and `@2.5` at 450 s are `flyMission`'s. THE RULE: with a battery too large to bind (say 1e9 J) the adaptive arm flies the reference's flight; with a nearly empty one it flies the 1.5 floor; the cap chosen is the fastest that fits at the boundary (`m x J x P` equal to `E` fits) and falls one step when `E` is one joule short; a margin of zero or less is refused.

**The registered tests (60 missions).**
* **A1 AS MANY AS THE BEST FIXED CAP**: the adaptive arm completes **at least as many** missions as the best of the three fixed arms flown on HELD19 (ties hold).
* **A2 NO MORE COLLISIONS THAN THE SLOWEST**: the adaptive arm's collisions (ships and bergs) are **at most @1.5's**.
* **A3 ENERGY STILL DOES NOT END THE MISSION**: the adaptive arm ends energy-out on **at most 3** of 60.
* **Verdict.** **SUPPORTED** iff A1, A2 and A3; **PARTLY SUPPORTED** iff one or two; **NOT SUPPORTED** otherwise.

**Reported beside it.** Every cell's outcome counts, median time and median energy of the completed missions, joules a metre realised, legs reached; the paired gained and lost of each arm against the reference and of the adaptive arm against each fixed cap with the exact sign test (labelled post hoc); the share of ticks the adaptive arm spent at each cap; DEV's completed count by margin; the same readings by the mission's chord (two halves, post hoc).

**Predictions, written before any code ran (scored held or missed, moving nothing).**
* **E1**: the controls and the rule's checks hold. 85 percent. **E2**: A1 holds. 45 percent (the best fixed cap on a sixty-mission set sits near the top of a noisy curve, as @2.5 did on HELD18). **E3**: A2 holds. 70 percent. **E4**: A3 holds. 85 percent.
* **E5**: the verdict is SUPPORTED. 30 percent. **E6**: DEV designates m = 1.25 or 1.4. 60 percent. **E7**: the adaptive arm completes at least 20 more missions than the reference. 85 percent. **E8**: the adaptive arm's median time of the completed missions is shorter than @1.5's. 80 percent.

**What a result would not say.** One battery, one hotel load, no recharge; the ships hold course and are told exactly; the rule uses the true position, the true charge and a path ratio measured on these missions (a worse estimate is a different round); the rule watches energy only, not the ships (a cap that slows near ships is a different arm); the missions are one chord window, and with a bigger battery the rule would never slow. A SUPPORTED reading is "on 900 to 1,050 m missions the charge-following cap matched the best fixed cap and collided no more than the slowest", not "adaptive is better than fixed".

## FOLLOW-UP 19 [SERIES B]: DEV NOTE (written after the DEV run, BEFORE HELD19 is flown)

**Built.** `brain/subEnergyAdaptiveNav.mjs` (the flight loop written out a third time with the cap a function of the charge, the cap rule `capFor`, `pathLeft`, the arm names, the margin designation), `tools/ship/subEnergyAdaptiveStudy.mjs` (the command, the summary, the pairs, the cap share, the verdict, the controls) and their two gates. Serial mutation pass: the module 98 mutants (75 red, 4 more closed by rows, 19 left: all in the copied flight loop, 12 equivalent or unreachable and 7 not reached), the study 123 mutants (114 red, 7 more closed, 2 left). The SABOTAGE LOGs are in the gate headers. Nothing earlier was edited.

**A registered check changed in the doing, said plainly.** The registration says the rule is checked with a battery "too large to bind (say 1e9 J)". The needs layer clamps the charge to the battery's capacity (3 MJ), so a bigger starting charge is not a bigger battery (the cap fell to 2.5 within seconds). The same check is done on the rule's two limits with a joules table of zero (every speed fits: the adaptive arm flies the reference's flight) and of 1e12 (none fits: it flies the 1.5 floor); both hold field for field. Nothing else in the registration moved.

**The checks held (E1).** On five DEV missions the reference and the fixed arms in the new loop are `subEnergyNav.flyCapped`'s flights, the reference and @2.5 at 450 s are `flyMission`'s, and the two limits of the rule fly the reference and @1.5 (40 flights).

**DEV, 30 missions from seed 1, flown once, 210 flights.**

| arm | completed | energy-out | collided | left | timeout | median time | J/m |
|---|---|---|---|---|---|---|---|
| reference | 2 | 20 | 7 | 1 | 0 | 381 s | 2,731 |
| fixed @2.5 | 17 | 0 | 11 | 2 | 0 | 476 s | 1,947 |
| fixed @2.0 | 21 | 0 | 6 | 3 | 0 | 581 s | 1,326 |
| fixed @1.5 | 22 | 0 | 5 | 3 | 0 | 802 s | 823 |
| adaptive, m = 1.1 | 19 | 0 | 11 | 0 | 0 | 433 s | 2,381 |
| adaptive, m = 1.25 | 16 | 0 | 12 | 2 | 0 | 442 s | 2,237 |
| adaptive, m = 1.4 | 18 | 0 | 11 | 1 | 0 | 452 s | 2,140 |

(The fixed rows are FOLLOW-UP 18's DEV flights again: the same missions and arms, the same numbers.)

**The rule designates m = 1.1** (19 completed, the most; ties go to the smaller). E6 predicted 1.25 or 1.4: it will be scored a miss.

**What it shows, said as DEV and nothing more.** The rule keeps the vessel fast: it spends 24 percent of its ticks at 3.0, 65 percent at 2.75 and 11 percent at 2.5 at m = 1.1, and at m = 1.4 only 14 percent at 2.25 and none lower. A path ratio of 1.21 and the charge left cover these missions at 2.5 or better until late, so the arm does not go slow except near the end. It ends energy-out on none (A3 looks safe) but it collides as much as fixed @2.5 (11 to 12 against @1.5's 5), so **A2 (collisions at most @1.5's) looks likely to fail on DEV**, and its completed count (16 to 19) is below the best fixed arm's (22). Nothing was changed because of that: the margins, the rule and the bars are as registered.

**What DEV does NOT say.** It chose one margin by the registered rule; it is not a result. HELD19 (60 missions from seed 20,001) is flown next, once, with `--margin 1.1`.

## FOLLOW-UP 19 [SERIES B]: RESULT (HELD19 flown ONCE, 2026-12-08: 60 missions of 900 to 1,050 m from seed 20,001, no seed skipped, 5 arms, 300 flights, `brain/subEnergyHeld19.jsonl`)

**THE VERDICT AS REGISTERED: PARTLY SUPPORTED (A3 holds; A1 and A2 FAIL).** The designated margin was **1.1** (DEV's rule), flown with `--margin 1.1`.

| arm | completed | energy-out | collided | left | timeout | median time | J/m |
|---|---|---|---|---|---|---|---|
| reference | 12 | 28 | 17 | 3 | 0 | 375 s | 2,732 |
| fixed @2.5 | 38 | 0 | 16 | 6 | 0 | 480 s | 1,955 |
| fixed @2.0 | **39** | 1 | 15 | 5 | 0 | 587 s | 1,333 |
| fixed @1.5 | 35 | 0 | 14 | 10 | 1 | 782 s | 824 |
| **adaptive, m = 1.1** | 37 | 0 | **20** | 3 | 0 | 437 s | 2,361 |

**Registered tests.**
* **A1 FAILS, by two.** The adaptive arm completed 37; the best fixed arm (@2.0) completed 39.
* **A2 FAILS.** The adaptive arm collided on 20; @1.5 collided on 14 (bar: at most 14).
* **A3 HOLDS.** The adaptive arm ended energy-out on 0 (bar: at most 3).
* **Checks (E1) held** on 40 flights.

**Predictions, scored.** E1 held (85%). **E2 missed** (45%: A1). **E3 missed** (70%: A2). E4 held (85%). **E5 missed** (30%). **E6 missed** (60%: DEV designated 1.1, not 1.25 or 1.4). E7 held (85%: the adaptive arm completed 25 more than the reference, bar 20). E8 held (80%: median time 437 s against @1.5's 782 s). Held 4 of 8.

**Labelled POST HOC.**
* **The adaptive arm is not told apart from the fixed caps**, paired by mission: against @2.5 6 gained and 7 lost (p 1.000), against @2.0 9 and 11 (p 0.824), against @1.5 12 and 10 (p 0.832). All four capped arms beat the reference by 27 to 30 gained against 3 or 4 lost.
* **It spends most of its time fast**: 20 percent of its ticks at 3.0, 63 percent at 2.75, 17 percent at 2.5. The path ratio of 1.21 and the charge left cover these missions at 2.5 or better until late, so the rule rarely slows. Its energy cost per metre (2,361 J/m) lies between the reference's and @2.5's. It rescued the missions the reference lost to its battery, and no more.
* **The collision cost is time-and-speed among the ships, not the cap alone**: the arm that flies fastest of the capped ones collided most (20), and the slowest fixed cap collided least (14). On HELD18 the slowest cap collided most (17 against 13 to 18 for the others) and the reference least (11); on HELD19 the reference collided 17. The ordering by collisions does not repeat from one set to the next; sixty missions do not resolve a difference of three to six collisions.
* **Pooled over HELD18 and HELD19 (120 missions, labelled post hoc, the two sets treated as one sample)**: completed @2.5 82, @2.0 79, @1.5 73, the reference 23; collided @2.5 29, @2.0 30, @1.5 31, the reference 28. The three fixed caps differ by 9 completed missions in 120 and by 2 collisions.
* **Where the energy goes**: with the battery no longer binding at any cap from 2.5 down, what separates the arms is the ships, not the charge. A rule that watches the charge only (this one) cannot help there, which is what A2 and the paired counts show.

**What this does NOT say.** One battery, one hotel load, no recharge; true position and true charge; a path ratio of 1.21 measured on these missions; ships told exactly; one chord window; one margin read (the other two flew on DEV only). It does not say that no energy-aware rule could do better: it says THIS one, which watches the charge and not the ships, ties the fixed caps from 2.5 to 1.5 within sixty-mission noise and does not reduce collisions. The honest reading is the registered one: PARTLY SUPPORTED, and what is left to buy is on the ship side (give way earlier, slow near a ship), not the energy side.

## FOLLOW-UP 20 [SERIES B]: SLOW EARLIER FOR THE SHIPS (nextRounds entry `nav-ship-aware-speed`, picked up 2026-12-08; Keith: "register nav-ship-aware-speed"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ANY OF ITS SEEDS IS FLOWN)

**What is open.** FOLLOW-UP 18 and 19 (HELD18, HELD19, 120 missions of 900 to 1,050 m, 3 MJ, 1,200 s) found that from a cap of 2.5 m/s down the battery stops binding (energy-out 0 to 2 of 60), that the fixed caps and a charge-following cap are not told apart (completed 73 to 82 of 120, collisions 29 to 31), and that collisions with ships and bergs end 14 to 20 of every 60 missions at every capped arm. The reference arm already yields: `subHardNav.hardTarget` drops the speed to `YIELD_SPEED` (2.0 m/s) when the vessel and a ship, each on its position function, come within `YIELD_CLEAR` (20 m) in the next `HORIZON_S`. **Does yielding to the ships harder, from further away or to a lower speed, cut the collisions without losing completed missions?**

**One new thing, in a new module `brain/subShipAwareNav.mjs` (`subEnergyNav`, `subEnergyAdaptiveNav`, `subMissionNav`, `subHardNav`, `subNeeds` and their gates are not edited; the flight loop is written out a fourth time because the yield range and the yield speed are parameters, and `shipConflict` is CALLED with its `clear` option).** The loop is `subEnergyNav.flyCapped`'s with a fixed cap of **2.5 m/s** as the energy floor (HELD18's best count; energy is settled at and below it) and, each tick, a second ship test: if `shipConflict(state, t, obstacles, { clear: C })` is true, the speed is limited to **Y**. `hardTarget` is given `yieldSpeed: Y` too, so its own test (at 20 m) yields at Y as well. With C = 20 and Y = 2.0 the arm is the fixed @2.5 arm exactly: the control.

**The grid, 8 arms on DEV only:** the yield range **C in {20, 40, 60} m** and the yield speed **Y in {2.0, 1.5, 1.0} m/s**, less the control cell (20, 2.0). Arm names `ship@C/Y` (for example `ship@40/1.5`).

**The designation is CHOSEN BY A RULE written here, before DEV: the cell with the most completed missions on DEV; ties to the fewer collisions; then to the smaller C; then to the higher Y.** Nothing else is chosen from DEV.

**Arms flown on HELD20, 4:** the uncapped reference, the fixed **@2.5** (the base the new arm is read against), the fixed **@1.5** (the slow arm), and **the designated ship-aware arm**.

**The missions.** Series B's generator, window **[900, 1,050) m**, 20,000 draws a seed, time limit **1,200 s** (as FOLLOW-UP 18 and 19). **HELD20 = the first 60 missions placed over seeds 20,061 upward (240 flights), flown ONCE** (19,001 to 19,060 and 20,001 to 20,060 are spent). **DEV = the first 30 placed over seeds 1 upward (the 8 grid arms, the reference, @2.5 and @1.5: 330 flights), flown once, used for the designation only.** The study command is `tools/ship/subShipAwareStudy.mjs`.

**Checks first (a failure: NOT WEIGHED).** THE CONTROLS: the ship-aware arm at (20, 2.0) is `subEnergyNav.flyCapped`'s @2.5 flight, field for field, on five DEV missions; the reference and @2.5 and @1.5 in the new loop are `flyCapped`'s flights; the reference and @2.5 at 450 s are `flyMission`'s. THE RULE: a range of 0 m flies the arm with the extra test off (that is, @2.5 with `hardTarget`'s own yield at Y); a speed Y at or above 2.5 changes nothing; a range or speed of zero or less is refused; the extra test fires only when `shipConflict` says so at the arm's range (a fixture with a ship at 30 m: C = 20 passes it, C = 40 yields).

**The registered tests (60 missions).**
* **S1 FEWER COLLISIONS**: the designated arm's collisions (ships and bergs) are **at least 5 fewer** than the fixed @2.5's on HELD20.
* **S2 NO LOSS OF MISSIONS**: it completes **at least as many as @2.5's, less 2** (sixty missions move a count by that much).
* **S3 ENERGY STILL DOES NOT END THE MISSION**: it ends energy-out on **at most 3** of 60.
* **Verdict.** **SUPPORTED** iff S1, S2 and S3; **PARTLY SUPPORTED** iff one or two; **NOT SUPPORTED** otherwise.

**Reported beside it.** Every cell's outcome counts, median time and median energy of the completed missions, joules a metre realised, legs reached; the paired gained and lost of each arm against the reference and of the designated arm against @2.5 and @1.5 with the exact sign test (labelled post hoc); DEV's completed and collided count for every grid cell (is the designated cell's lead real); the share of ticks the designated arm spent yielding; the collisions split by what was hit (ship, berg); the same readings by the mission's chord (two halves, post hoc).

**Predictions, written before any code ran (scored held or missed, moving nothing).**
* **E1**: the controls and the rule's checks hold. 85 percent. **E2**: S1 holds. 40 percent (the reference already yields; most of what a longer range buys may be spent on the ships that cross it fast, which no speed avoids). **E3**: S2 holds. 75 percent. **E4**: S3 holds. 90 percent.
* **E5**: the verdict is SUPPORTED. 30 percent. **E6**: DEV designates a range of 40 or 60 m (not 20). 70 percent. **E7**: the designated arm collides less than @2.5 at all (any reduction). 65 percent. **E8**: its median time of the completed missions is longer than @2.5's. 90 percent.

**What a result would not say.** One battery, one hotel load, no recharge; the ships hold course and their velocity is told exactly (the position function is the true one: the yield test is as good as a ship tracker can be, a noisy one is FOLLOW-UP 14's world); the vessel yields by slowing, not by turning (the planner's routes are the reference's); the base cap of 2.5 is HELD18's best count, not a tuned value; one window, one horizon (`HORIZON_S`); a grid of nine cells with one read on HELD20. A SUPPORTED reading is "on 900 to 1,050 m missions yielding from further or lower cut the collisions", not "collisions are a speed problem".

## FOLLOW-UP 20 [SERIES B]: DEV NOTE (written after the DEV run, BEFORE HELD20 is flown)

**Built.** `brain/subShipAwareNav.mjs` (the flight loop written out a fourth time with a fixed 2.5 m/s cap, the yield speed handed to `hardTarget` and a second `shipConflict` test at the yield range; the arm names `ship@C/Y`, the grid, the designation rule), `tools/ship/subShipAwareStudy.mjs` (the command, the summary with the ship and berg split and the yield share, the pairs, the verdict, the controls) and their two gates. Serial mutation pass: the module 99 mutants (72 red, 3 more closed by rows, 24 left: 16 equivalent or unreachable, 8 not reached), the study 125 mutants (118 red, 4 more closed, 3 left). The SABOTAGE LOGs are in the gate headers. Nothing earlier was edited.

**A reading of the registration, said plainly.** It says a range or speed "of zero or less is refused" and also that a range of 0 m flies the arm with the extra test off. Both cannot hold for the range; a yield speed of zero or less is refused and a range of 0 m is allowed and adds no test (it is under `hardTarget`'s own 20 m). Nothing else moved.

**The checks held (E1).** On five DEV missions the control cell (20 m, 2.0 m/s) is `flyCapped`'s @2.5 flight field for field, the reference, @2.5 and @1.5 in the new loop are `flyCapped`'s, the reference and @2.5 at 450 s are `flyMission`'s, and a range of 0 m flies the same flight as 20 m (35 flights).

**DEV, 30 missions from seed 1, flown once, 330 flights** (the three base rows are FOLLOW-UP 18's DEV flights again).

| arm | completed | collided (ship, berg) | left | median time | yield % of ticks |
|---|---|---|---|---|---|
| reference | 2 | 7 (5, 2) | 1 | 381 s | 0 |
| fixed @2.5 | 17 | 11 (10, 1) | 2 | 476 s | 0 |
| fixed @1.5 | 22 | 5 (4, 1) | 3 | 802 s | 0 |
| ship@20/1.5 | 19 | 9 (7, 2) | 2 | 478 s | 0 |
| ship@20/1 | 16 | 13 (10, 3) | 1 | 484 s | 0 |
| ship@40/2 | 19 | 9 (9, 0) | 2 | 488 s | 13.1 |
| ship@40/1.5 | 17 | 9 (8, 1) | 4 | 507 s | 16.1 |
| ship@40/1 | 20 | 9 (7, 2) | 1 | 512 s | 11.2 |
| ship@60/2 | 20 | 7 (7, 0) | 3 | 499 s | 22.3 |
| **ship@60/1.5** | **22** | **5 (4, 1)** | 3 | 516 s | 22.0 |
| ship@60/1 | 19 | 10 (8, 2) | 1 | 525 s | 16.7 |

**The rule designates ship@60/1.5** (22 completed, the most; collisions 5). E6 (a range of 40 or 60 m) will be scored held.

**What it shows, said as DEV and nothing more.** On DEV the 60 m range at 1.5 m/s matched the slow fixed arm's 22 completed and 5 collisions at a median time of 516 s against its 802 s, and collided less than @2.5 (5 against 11). The grid is noisy: cells at the same range differ by up to 6 completed and 5 collisions, the lead of the designated cell over the next (22 against 20) is two missions of thirty, and a 20 m range at 1.0 m/s is worse than the control. Nothing was changed because of it: the grid, the rule and the bars are as registered.

**What DEV does NOT say.** It chose one cell by the registered rule; it is not a result. HELD20 (60 missions from seed 20,061) is flown next, once, with `--cell ship@60/1.5`.

## FOLLOW-UP 20 [SERIES B]: RESULT (HELD20 flown ONCE, 2026-12-08: 60 missions of 900 to 1,050 m from seed 20,061, no seed skipped, 4 arms, 240 flights, `brain/subShipAwareHeld20.jsonl`)

**THE VERDICT AS REGISTERED: PARTLY SUPPORTED (S2 and S3 hold; S1 FAILS, by two).** The designated cell was **ship@60/1.5** (DEV's rule), flown with `--cell ship@60/1.5`.

| arm | completed | energy-out | collided (ship, berg) | left | timeout | median time | J/m | yield % of ticks |
|---|---|---|---|---|---|---|---|---|
| reference | 10 | 32 | 16 (14, 2) | 2 | 0 | 387 s | 2,734 | 0 |
| fixed @2.5 | 42 | 0 | **17** (15, 2) | 1 | 0 | 477 s | 1,952 | 0 |
| fixed @1.5 | 41 | 0 | 11 (8, 3) | 8 | 0 | 790 s | 822 | 0 |
| **ship@60/1.5** | **44** | 0 | **14** (12, 2) | 2 | 0 | 506 s | 1,802 | 18.2 |

**Registered tests.**
* **S1 FAILS, by two.** The cell collided on **14**; @2.5 collided on 17: **3 fewer**, the bar 5 fewer.
* **S2 HOLDS.** It completed **44**, @2.5 completed 42 (bar: at least 40).
* **S3 HOLDS.** Energy-out on **0** (bar: at most 3).
* **Checks (E1) held** on 35 flights.

**Predictions, scored.** E1 held (85%). **E2 missed** (40%: S1). E3 held (75%). E4 held (90%). **E5 missed** (30%: PARTLY SUPPORTED). E6 held (70%: DEV designated a range of 60 m). E7 held (65%: 14 against 17, a reduction). E8 held (90%: median time 506 s against 477 s). Held 6 of 8.

**Labelled POST HOC.**
* **The cell is not told apart from either fixed cap**, paired by mission: against @2.5 7 gained and 5 lost (p 0.774), against @1.5 7 and 4 (p 0.549); against the reference 35 gained and 1 lost.
* **DEV's picture did not repeat.** On DEV the cell collided 5 of 30, the same as the slow fixed arm and 6 fewer than @2.5; on HELD20 it collided 14 of 60, 3 fewer than @2.5 and 3 more than @1.5. Of the eight grid cells on DEV the designated one led by two missions of thirty, which a designation by the most completed missions will pick out of noise.
* **It slows the vessel for about a fifth of its ticks (18.2 percent) and costs 29 seconds of median time** (506 s against 477 s) for a reduction of three collisions that sixty missions do not resolve. The ship collisions fell from 15 to 12 and the berg collisions stayed at 2: a longer, lower yield acts on the ships only, as it should, and by a little.
* **Collisions are still 11 to 17 of every 60 missions at every capped arm and the fixed @1.5 is the lowest here (11) and the highest on HELD18 (17).** Pooled over HELD18, HELD19 and HELD20 (180 missions, labelled post hoc): fixed @2.5 collided 13 + 16 + 17 = 46, fixed @1.5 17 + 14 + 11 = 42; the difference is four in 180.
* **The fixed @1.5 pays elsewhere**: it left the region on 8 of 60 (against 1 and 2 for the others) and takes 790 s a mission.

**What this does NOT say.** One battery, one hotel load, no recharge; ships on course and told exactly; the vessel yields by slowing and not by turning; the base cap 2.5 is HELD18's best count; one window, one horizon (`HORIZON_S`), nine cells and one read on HELD20. It does not say yielding is useless: it says that yielding from further or lower than the reference's 20 m and 2.0 m/s removed three of seventeen collisions here, short of the five registered and inside the noise of sixty missions. **What is left on the ship side is the route, not the speed**: where the plan passes a ship (the margin ladder of the field, a turn to give way), not how fast the vessel passes it. That is a different round.

## FOLLOW-UP 21 [SERIES B]: GIVE THE SHIPS A WIDER BERTH IN THE ROUTE (nextRounds entry `nav-ship-aware-route`, picked up 2026-12-08; Keith: "register nav-ship-aware-route"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ANY OF ITS SEEDS IS FLOWN)

**What is open.** FOLLOW-UP 20 (HELD20) found that yielding from further or lower (60 m, 1.5 m/s) cut the collisions of fixed @2.5 from 17 to 14 of 60 (ships 15 to 12, bergs 2 to 2), short of the 5 registered and not told apart from either fixed cap when paired. Energy is settled at 2.5 m/s and below and speed does not buy the collisions back. What is left is the route: the plan (`subHardNav`, arm `any+predict+edge+yield`) blocks each ship as the capsule it sweeps in the next `HORIZON_S` (30 s) and plans with the margin ladder 12, 8, 6, 3 m. **Does a plan that gives the ships a wider berth, or looks further ahead at where they will be, cut the collisions without losing completed missions?**

**Two new things, in a new module `brain/subShipRouteNav.mjs` (`subShipAwareNav`, `subEnergyNav`, `subMissionNav`, `subHardNav`, `subNeeds` and their gates are not edited; the flight loop is written out a fifth time because both levers are parameters).** The loop is `subEnergyNav.flyCapped`'s with a fixed cap of **2.5 m/s** and the reference's own yield (20 m, 2.0 m/s), and two changes to the shapes the plan blocks: **E**, metres added to the radius of every SHIP's capsule (bergs and the region's edge are untouched); **H**, the horizon in seconds over which a ship's swept capsule is built (the planner's `horizon` option; the yield test keeps `HORIZON_S`). With E = 0 and H = 30 the arm is the fixed @2.5 arm exactly: the control.

**The grid, 8 arms on DEV only:** E in {0, 10, 20} m by H in {30, 45, 60} s, less the control cell (0, 30). Arm names `route@E/H` (for example `route@10/45`).

**The designation is CHOSEN BY A RULE written here, before DEV: the cell with the most completed missions on DEV; ties to the fewer collisions; then to the smaller E; then to the smaller H.** Nothing else is chosen from DEV.

**Arms flown on HELD21, 4:** the uncapped reference, the fixed **@2.5** (the base), the fixed **@1.5**, and **the designated route arm**.

**The missions.** Series B's generator, window **[900, 1,050) m**, 20,000 draws a seed, time limit **1,200 s**. **HELD21 = the first 60 missions placed over seeds 20,121 upward (240 flights), flown ONCE** (19,001 to 19,060 and 20,001 to 20,120 are spent). **DEV = the first 30 placed over seeds 1 upward (the 8 grid arms, the reference, @2.5 and @1.5: 330 flights), flown once, used for the designation only.** The study command is `tools/ship/subShipRouteStudy.mjs`.

**Checks first (a failure: NOT WEIGHED).** THE CONTROLS: `route@0/30` is `subEnergyNav.flyCapped`'s @2.5 flight, field for field, on five DEV missions; the reference, @2.5 and @1.5 in the new loop are `flyCapped`'s flights. THE RULE: E widens only ships (a fixture with a berg and a ship: the berg's shape is the same at E = 0 and E = 20, the ship's radius is 20 m larger); H changes only a ship's swept capsule length (a fixture: the capsule at H = 60 is twice the length of H = 30); an E below 0 or an H of 0 or less is refused; a plan whose ladder finds no free route at the vessel's start still flies (the ladder falls to its last field, as the reference's).

**The registered tests (60 missions).**
* **R1 FEWER COLLISIONS**: the designated arm's collisions (ships and bergs) are **at least 5 fewer** than the fixed @2.5's on HELD21.
* **R2 NO LOSS OF MISSIONS**: it completes **at least as many as @2.5's, less 2**.
* **R3 ENERGY STILL DOES NOT END THE MISSION**: it ends energy-out on **at most 3** of 60.
* **Verdict.** **SUPPORTED** iff R1, R2 and R3; **PARTLY SUPPORTED** iff one or two; **NOT SUPPORTED** otherwise.

**Reported beside it.** Every cell's outcome counts, median time and energy of the completed missions, joules a metre, legs reached; the paired gained and lost of each arm against the reference and of the designated arm against @2.5 and @1.5 with the exact sign test (labelled post hoc); DEV's completed and collided count for every grid cell; the collisions split by what was hit (ship, berg); the arm's left-the-region and timeout counts (a wide berth can push the vessel to the edge or past the clock); the same readings by chord (two halves, post hoc); and, post hoc, the collisions of HELD18 to HELD21 pooled for the fixed arms.

**Predictions, written before any code ran (scored held or missed, moving nothing).**
* **P1**: the controls and the rule's checks hold. 85 percent. **P2**: R1 holds. 35 percent (a wider berth moves the route, but a ship that crosses fast leaves little room; and the margin ladder already gives 12 m where the field allows it). **P3**: R2 holds. 65 percent (more room costs distance and timeouts). **P4**: R3 holds. 85 percent.
* **P5**: the verdict is SUPPORTED. 20 percent. **P6**: DEV designates an E of 10 or 20 (not 0). 70 percent. **P7**: the designated arm collides less than @2.5 at all. 65 percent. **P8**: its median time of the completed missions is longer than @2.5's. 80 percent. **P9**: its left-the-region count is higher than @2.5's. 55 percent.

**What a result would not say.** One battery, one hotel load, no recharge; ships on course and told exactly; the vessel does not turn to give way by a rule (the berth is a bigger obstacle in the planner, not a manoeuvre; a turn-radius-aware avoidance is `nav-avoid-turn-radius`); the speed is the fixed 2.5 cap and the reference's yield; bergs are not widened; one window; a grid of nine cells with one read on HELD21. A SUPPORTED reading is "on 900 to 1,050 m missions a wider berth or a longer look cut the collisions", not "collisions are a route problem".

## FOLLOW-UP 21 [SERIES B]: DEV NOTE (written after the DEV run, BEFORE HELD21 is flown)

**Built.** `brain/subShipRouteNav.mjs` (the flight loop written out a fifth time with a fixed 2.5 m/s cap and the reference's own yield; `routeShapes`, which is `subHardNav.planShapes` with every ship's radius E m larger and its swept capsule H s long; the arm names `route@E/H`, the grid, the designation rule), `tools/ship/subShipRouteStudy.mjs` (the command, the summary with the ship and berg split, the pairs, the verdict R1 to R3 and P1 to P9, the controls) and their two gates. Serial mutation pass: the module 106 mutants (78 red, 3 more closed by rows, 25 left: 15 equivalent, 10 not reached), the study 114 mutants (111 red, 1 more closed, 2 left). The SABOTAGE LOGs are in the gate headers. Nothing earlier was edited.

**Said plainly.** (1) The registration asks for a check that a plan whose ladder finds no free route at the start still flies. The loop is `flyCapped`'s and uses the ladder's last field as the reference does, but no fixture forces that case; the SABOTAGE LOG says so. (2) The registered "an E below 0 is refused" is held in `routeShapes` (an arm name cannot spell a negative). (3) The ship's capsule is widened by E in the plan only; the yield test and the collision test use the ship's true radius. Nothing else moved.

**The checks held (P1).** On five DEV missions the control cell (0 m, 30 s) is `flyCapped`'s @2.5 flight field for field, the reference, @2.5 and @1.5 in the new loop are `flyCapped`'s, and the reference and @2.5 at 450 s are `flyMission`'s (30 flights).

**DEV, 30 missions from seed 1, flown once, 330 flights** (the three base rows are FOLLOW-UP 18's and 20's DEV flights again).

| arm | completed | collided (ship, berg) | left | median time |
|---|---|---|---|---|
| reference | 2 | 7 (5, 2) | 1 | 381 s |
| fixed @2.5 | 17 | 11 (10, 1) | 2 | 476 s |
| fixed @1.5 | 22 | 5 (4, 1) | 3 | 802 s |
| route@0/45 | 16 | 13 (9, 4) | 1 | 481 s |
| route@0/60 | 18 | 11 (10, 1) | 1 | 490 s |
| route@10/30 | 19 | 10 (8, 2) | 1 | 478 s |
| route@10/45 | 20 | 10 (8, 2) | 0 | 490 s |
| route@10/60 | 15 | 14 (12, 2) | 1 | 485 s |
| route@20/30 | 19 | 10 (8, 2) | 1 | 484 s |
| **route@20/45** | **22** | **8 (8, 0)** | 0 | 493 s |
| route@20/60 | 16 | 13 (11, 2) | 1 | 482 s |

**The rule designates route@20/45** (22 completed, the most). P6 (an extra of 10 or 20) will be scored held.

**What it shows, said as DEV and nothing more.** The designated cell matched the slow fixed arm's 22 completed at a median time of 493 s against 802 s, and collided on 8 against @2.5's 11. The grid is noisy: cells at the same extra differ by up to 7 completed and 6 collisions (route@10/45 against route@10/60), the lead over the next cells (22 against 20 and 19) is two to three missions of thirty, and a longer look at the same extra does not move the count in one direction (0 m: 16, 18; 20 m: 19, 22, 16). Nothing was changed because of it: the grid, the rule and the bars are as registered.

**What DEV does NOT say.** It chose one cell by the registered rule; it is not a result. HELD21 (60 missions from seed 20,121) is flown next, once, with `--cell route@20/45`.

## FOLLOW-UP 21 [SERIES B]: RESULT (HELD21 flown ONCE, 2026-12-09: 60 missions of 900 to 1,050 m from seed 20,121, no seed skipped, 4 arms, 240 flights, `brain/subShipRouteHeld21.jsonl`)

**THE VERDICT AS REGISTERED: PARTLY SUPPORTED (R3 holds; R1 and R2 FAIL).** The designated cell was **route@20/45** (DEV's rule), flown with `--cell route@20/45`. **It did worse than the base it was meant to improve on.**

| arm | completed | energy-out | collided (ship, berg) | left | timeout | median time | J/m |
|---|---|---|---|---|---|---|---|
| reference | 12 | 32 | 9 (5, 4) | 7 | 0 | 380 s | 2,731 |
| fixed @2.5 | **47** | 0 | **8** (4, 4) | 5 | 0 | 476 s | 1,967 |
| fixed @1.5 | 37 | 0 | 16 (9, 7) | 7 | 0 | 780 s | 822 |
| **route@20/45** | **40** | 0 | **17** (12, 5) | 3 | 0 | 483 s | 1,955 |

**Registered tests.**
* **R1 FAILS, the wrong way.** The cell collided on **17**; @2.5 collided on 8: **9 more**, the bar 5 fewer.
* **R2 FAILS.** It completed **40**, @2.5 completed 47 (bar: at least 45).
* **R3 HOLDS.** Energy-out on **0** (bar: at most 3).
* **Checks (P1) held** on 30 flights.

**Predictions, scored.** P1 held (85%). **P2 missed** (35%: R1). **P3 missed** (65%: R2). P4 held (85%). **P5 missed** (20%: SUPPORTED). P6 held (70%: DEV designated an extra of 20 m). **P7 missed** (65%: any reduction: it collided more). P8 held (80%: median time 483 s against 476 s). **P9 missed** (55%: it left the region on 3, @2.5 on 5). Held 4 of 9.

**Labelled POST HOC.**
* **Paired by mission, completed:** against @2.5 5 gained and 12 lost (p 0.143), against @1.5 11 and 8 (p 0.648), against the reference 33 and 5. The direction against @2.5 is a loss; sixty missions do not resolve it at the usual line.
* **Where the extra collisions are.** Ship collisions 12 for the cell against 4 for @2.5 (berg collisions 5 against 4). A wider berth in the plan did not reduce the ships hit; it hit more of them.
* **DEV's picture did not repeat, again.** On DEV the cell collided 8 of 30 (@2.5: 11) and completed 22 (@2.5: 17), a lead of two to three missions over the cells beside it; on HELD21 it collided 17 of 60 (@2.5: 8) and completed 40 (@2.5: 47). The designation by most completed missions picks the best of eight noisy cells; as in FOLLOW-UP 20 the pick did not carry over.
* **The base itself moved a lot between sets.** Fixed @2.5 collided on 8 here; on HELD18, HELD19 and HELD20 it collided on 13, 16 and 17 (pooled over the four sets: 54 of 240). Fixed @1.5 collided on 17, 14, 11 and 16 (58 of 240). The collision count of a fixed cap swings by nine across sixty-mission sets, which is the size of this result's gap; a single set cannot say more.
* **Chord halves:** the cell collided 7 of 30 on the shorter half (@2.5: 3) and 10 of 30 on the longer (@2.5: 5).

**What this does NOT say.** One battery, one hotel load, no recharge; ships on course and told exactly; the vessel gives way by a bigger obstacle in the planner and not by a manoeuvre; ONE cell of eight (the designated one) was read on HELD21, so it says nothing about route@10/30 or the others; bergs were not widened. It does not say a wider berth is harmful: it says the designated cell collided more than the base on these sixty missions and that DEV's lead for it was noise. A wider ship radius also shrinks the free corridors the ladder searches, which can push the route into the edge band or a closer pass behind a ship; this round did not look at where on the track the collisions fell. What the seven rounds from FOLLOW-UP 15 to 21 leave standing: the battery is settled below 2.5 m/s, speed and berth in the plan do not buy the collisions down in a way sixty missions can read, and the remaining lever is a vessel that turns away from a ship. **CORRECTION, 2026-12-09 (written when `nav-avoid-turn-radius` was picked up): that entry named here was already CLOSED (FOLLOW-UP 9 [SERIES B], 2026-11-26), and the turn-away rule it belongs to (FOLLOW-UPS 8 to 13, `brain/subAvoidNav.mjs`, best arm `any+predict+edge+avoid-arc-edge-least-edge`, 55 of 60 reached with no ship collision on HELD13) has only been flown in the 260 s hard-traffic world, never in these battery missions. The lever left is that rule in the mission loop: FOLLOW-UP 22.**

## FOLLOW-UP 22 [SERIES B]: THE TURN-AWAY RULE IN THE ENERGY MISSIONS (nextRounds entry `nav-avoid-in-missions`, picked up 2026-12-09; Keith: "register nav-avoid-turn-radius", which was already CLOSED as FOLLOW-UP 9 [SERIES B]; this is the open round behind it; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ANY OF ITS SEEDS IS FLOWN)

**What is open.** FOLLOW-UP 18 to 21 (HELD18 to HELD21, 240 missions of 900 to 1,050 m, 3 MJ, 1,200 s) found the battery settled from 2.5 m/s down and collisions with ships and bergs ending 8 to 17 of every 60 missions at every capped arm, unmoved by a slower yield, an earlier yield, a wider ship berth or a longer look in the plan (FOLLOW-UP 20 and 21). The mission loop only SLOWS for a ship (`hardTarget`'s yield) and routes round a capsule; it never turns away. The turn-away rule of FOLLOW-UPS 8 to 13 (`brain/subAvoidNav.mjs`: each tick, if holding the plan's heading would bring the vessel within 30 m of a ship in the next 25 s, take the nearest of h0 +-15 .. +-90 degrees that clears the ships and the statics, each tested along the vessel's 35 m turn arc, refusing candidates within the 20 m edge band, and when none qualifies the LEAST BAD one pricing the edge) was flown only in the 260 s hard-traffic world at 3 m/s with no battery: its best arm `any+predict+edge+avoid-arc-edge-least-edge` reached 55 of 60 with no ship collision on HELD13 (FOLLOW-UP 13, one set, after FOLLOW-UP 11 failed to replicate FOLLOW-UP 10). **Does that rule, flown in the energy missions on the 2.5 m/s cap, cut the collisions without losing completed missions or the battery?** The turn lengthens the path (FOLLOW-UP 8: path over chord 1.32 against 1.18), and the battery is what a longer path spends.

**One new thing, in a new module `brain/subAvoidMissionNav.mjs` (`subAvoidNav`, `subEnergyNav`, `subMissionNav`, `subHardNav`, `subNeeds` and their gates are not edited; the flight loop is written out a sixth time).** The loop is `subEnergyNav.flyCapped`'s with a fixed cap of **2.5 m/s**; the arm `avoid@2.5` flies the plan `any+predict+edge` (NO yield: FOLLOW-UP 8 found yield plus avoid worse than avoid) and each tick takes the heading `avoidHeadingArc(x, y, t, hc, h0, obstacles, minDepth, { edge: true, least: true, leastEdge: true })` of `subAvoidNav` (called, not copied: the same function and options as FOLLOW-UP 13's designated arm; it tests arcs at the rule's own cruise speed `N.CRUISE` of 3 m/s, not the 2.5 m/s flown, said plainly in the list below), the speed capped at 2.5. The mission generator, the plan, the field, the vessel and the battery are CALLED.

**Arms flown on HELD22, 4:** the uncapped reference, the fixed **@2.5** (the base), the fixed **@1.5**, and **`avoid@2.5`** (designated; no grid and no DEV designation: nothing is chosen from DEV).

**The missions.** Series B's generator, window **[900, 1,050) m**, 20,000 draws a seed, time limit **1,200 s**. **HELD22 = the first 60 missions placed over seeds 20,181 upward (240 flights), flown ONCE** (19,001 to 19,060 and 20,001 to 20,180 are spent). **DEV = the first 30 placed over seeds 1 upward (the four arms: 120 flights), flown once, a sanity run only.** The study command is `tools/ship/subAvoidMissionStudy.mjs`.

**Checks first (a failure: NOT WEIGHED).** THE CONTROLS: the reference, @2.5 and @1.5 in the new loop are `flyCapped`'s flights field for field on five DEV missions, and the reference and @2.5 at 450 s are `flyMission`'s. THE RULE: on five fixture states the heading the loop takes equals `subAvoidNav.avoidHeadingArc`'s with FOLLOW-UP 13's options (quiet when no ship is in the look: the plan's heading); the speed is never over the cap; the arm names `avoid@2.5` and `avoid@C` for a cap C are read and a cap of 0 or less refused; the DEV run is not degenerate (the rule fires and turns in at least one flight; otherwise the rule is amended and the amendment written here, the only amendment allowed before HELD22 is read).

**The registered tests (60 missions).**
* **V1 FEWER COLLISIONS**: `avoid@2.5`'s collisions (ships and bergs) are **at least 5 fewer** than the fixed @2.5's on HELD22.
* **V2 NO LOSS OF MISSIONS**: it completes **at least as many as @2.5's, less 2**.
* **V3 THE BATTERY STILL HOLDS**: it ends energy-out on **at most 3** of 60.
* **Verdict.** **SUPPORTED** iff V1, V2 and V3; **PARTLY SUPPORTED** iff one or two; **NOT SUPPORTED** otherwise.

**Reported beside it.** Every arm's outcome counts, median time and energy of the completed missions, joules a metre realised, path over chord of the completed missions, legs reached; the paired gained and lost of each arm against the reference and of `avoid@2.5` against @2.5 and @1.5 with the exact sign test (labelled post hoc); the collisions split by what was hit (ship, berg) and the exits (left) and timeouts; the rule's fires, turns and stuck ticks and the stuck fraction; the same readings by chord (two halves, post hoc); the HELD18 to HELD22 pooled fixed-arm collisions (post hoc).

**Predictions, written before any code ran (scored held or missed, moving nothing).**
* **Q1**: the controls and the rule's checks hold. 85 percent. **Q2**: V1 holds. 50 percent (the rule removed the ship collisions in the hard-traffic world; the mission world is longer and slower, and the rule's arc test assumes 3 m/s). **Q3**: V2 holds. 50 percent (FOLLOW-UP 10 to 13 traded collisions for exits and arrivals stayed inside the set-to-set swing). **Q4**: V3 holds. 70 percent (a longer path spends joules: the completed missions of @2.5 end near 2.25 of 3 MJ).
* **Q5**: the verdict is SUPPORTED. 25 percent. **Q6**: `avoid@2.5` collides less than @2.5 at all (any reduction). 70 percent. **Q7**: its path over chord (median of the completed missions) is higher than @2.5's. 80 percent. **Q8**: its left-the-region count is at most @2.5's plus 3. 55 percent. **Q9**: its median energy of the completed missions is higher than @2.5's. 80 percent.

**What a result would not say.** One battery, one hotel load, no recharge; ships on course and told exactly (the arc test uses the ship's true velocity); the rule's arcs are at 3 m/s and a 35 m radius while the vessel flies at most 2.5 m/s (the speed of the test is the rule's, not retuned; a test at the flown speed would be another round); the rule's clearances (30 m ships, 12 m statics, 20 m edge band) and its 90 degree limit and 15 degree step are not swept; the one rule and one set of 60 (the series moves about nine flights from set to set); the plan has no yield here. A SUPPORTED reading is "in 900 to 1,050 m missions the turn-away rule cut the collisions", not "ships are solved"; the 36 m-wall exits and the rule's quiet plan-edge class (`nav-avoid-plan-edge`, open) are not in this round.

## FOLLOW-UP 22 [SERIES B]: DEV NOTE (written after the DEV run, BEFORE HELD22 is flown)

**Built.** `brain/subAvoidMissionNav.mjs` (the flight loop written out a sixth time with a fixed 2.5 m/s cap; the avoid arm `avoid@C` on the plan `any+predict+edge` with no yield and `subAvoidNav.avoidHeadingArc` called with FOLLOW-UP 13's options each tick; the fixed arms are `flyCapped`'s), `tools/ship/subAvoidMissionStudy.mjs` (the command, the summary with the ship and berg split, path over chord and the rule's fires, turns and stuck, the pairs, the verdict V1 to V3 and Q1 to Q9, the controls) and their two gates. Serial mutation pass: the module 75 mutants (54 red, 21 left: 12 equivalent, 9 not reached), the study 125 mutants (119 red, 3 more closed, 3 left). The SABOTAGE LOGs are in the gate headers. Nothing earlier was edited.

**Said plainly.** The registration's rule check says "five fixture states" for the heading equality; the gate finds five states that FIRE the rule on seed 2 by search (the start pose, headings k pi/4, times 0 to 400 s) and compares `avoidChoice` with `avoidHeadingArc` field for field on them. None of the five is a state where the options (edge, least, leastEdge) change the answer; the pinned flight counts (stuck 1,364 on seed 2, 1,277 at cap 1.5) are what hold the options. Nothing else moved.

**The checks held (Q1).** On five DEV missions the reference, @2.5 and @1.5 in the new loop are `flyCapped`'s flights field for field, and the reference and @2.5 at 450 s are `flyMission`'s (25 flights).

**DEV, 30 missions from seed 1, flown once, 120 flights** (the three base rows are the earlier DEV flights again).

| arm | completed | collided (ship, berg) | left | median time | path over chord | fires / turns / stuck |
|---|---|---|---|---|---|---|
| reference | 2 | 7 (5, 2) | 1 | 381 s | 1.19 | 0 |
| fixed @2.5 | 17 | 11 (10, 1) | 2 | 476 s | 1.22 | 0 |
| fixed @1.5 | 22 | 5 (4, 1) | 3 | 802 s | 1.25 | 0 |
| **avoid@2.5** | **21** | **6 (2, 4)** | 3 | 484 s | 1.26 | 30,598 / 17,757 / 12,841 |

**The rule is not degenerate** (it fires and turns), so the one amendment the registration allowed is not used. **What it shows, said as DEV and nothing more.** The avoid arm completed 21 against @2.5's 17 and collided on 6 against 11, trading ship collisions (10 to 2) for berg collisions (1 to 4) and 3 exits; paired against @2.5 10 gained and 6 lost (p 0.454). Stuck ticks are 42 percent of fires. Nothing was changed because of it: the arm, the bars and the options are as registered.

**What DEV does NOT say.** It is a sanity run, not a result. HELD22 (60 missions from seed 20,181) is flown next, once.

## FOLLOW-UP 22 [SERIES B]: RESULT (HELD22 flown ONCE, 2026-12-09: 60 missions of 900 to 1,050 m from seed 20,181, no seed skipped, 4 arms, 240 flights, `brain/subAvoidMissionHeld22.jsonl`)

**THE VERDICT AS REGISTERED: SUPPORTED (V1, V2 and V3 hold).** Read with the table below: the collisions are nearly gone and the completed missions are not told apart from the base, because most of the collisions became exits.

| arm | completed | energy-out | collided (ship, berg) | left | timeout | median time | J/m | path / chord |
|---|---|---|---|---|---|---|---|---|
| reference | 12 | 27 | 16 (14, 2) | 5 | 0 | 366 s | 2,736 | 1.15 |
| fixed @2.5 | 40 | 0 | **18** (13, 5) | 2 | 0 | 475 s | 1,952 | 1.20 |
| fixed @1.5 | 41 | 0 | 12 (10, 2) | 7 | 0 | 801 s | 822 | 1.25 |
| **avoid@2.5** | **43** | 1 | **3** (1, 2) | **13** | 0 | 490 s | 2,009 | 1.28 |

**Registered tests.**
* **V1 HOLDS.** `avoid@2.5` collided on **3**; @2.5 collided on 18: **15 fewer** (bar: at least 5).
* **V2 HOLDS.** It completed **43**, @2.5 completed 40 (bar: at least 38).
* **V3 HOLDS.** Energy-out on **1** (bar: at most 3).
* **Checks (Q1) held** on 25 flights.

**Predictions, scored.** Q1 held (85%). Q2 held (50%: V1). Q3 held (50%: V2). Q4 held (70%: V3). Q5 held (25%: SUPPORTED). Q6 held (70%: fewer collisions at all). Q7 held (80%: path over chord 1.28 against 1.20). **Q8 MISSED** (55%: left-the-region at most @2.5's plus 3: it left on **13**, @2.5 on 2). Q9 held (80%: median energy of the completed 2.42 MJ against 2.25). Held 8 of 9.

**Labelled POST HOC.**
* **The completed missions are not told apart from the base.** Paired by mission against @2.5: 11 gained and 8 lost (p 0.648); against @1.5: 13 and 11 (p 0.839); against the reference 32 and 1. 43 against 40 is inside the swing of sixty-mission sets.
* **The collisions became exits.** Collisions fell 18 to 3 (ships 13 to 1, bergs 5 to 2) and the vessel left the region on 13 missions instead of 2: 15 fewer collisions, 11 more exits, 3 more completed. This is the trade FOLLOW-UPS 9 to 12 found in the hard-traffic world (arc rule: 0 collisions, 13 exits against 5), now in the energy missions. Where on the track the 13 exits happened was not read in this round.
* **The rule is stuck on 53 percent of its fires** (55,360 fires, 26,015 turns, 29,345 stuck ticks; the hard-traffic world's was 17 to 36 percent), and the shorter chords were cleaner: on the shorter half it collided 2 and left 5, on the longer half 1 and 8 (the longer half also took a median 520 s and 2.56 MJ).
* **One energy-out** (the longer path spends joules: median path over chord 1.28, 2,009 J/m against 1,952).
* **Fixed arms pooled over HELD18 to HELD22** (300 missions): @2.5 collided 13 + 16 + 17 + 8 + 18 = 72, @1.5 17 + 14 + 11 + 16 + 12 = 70; `avoid@2.5` 3 of 60, below every single set of either fixed arm (the lowest was 8).

**What this does NOT say.** One battery, one hotel load, no recharge; ships on course and told exactly; the rule's arcs are tested at its own 3 m/s and a 35 m radius, not at the 2.5 m/s flown; one rule (FOLLOW-UP 13's options), one cap, one set of 60 (the series moves about nine flights from set to set; FOLLOW-UP 11 showed a first win can fail to repeat: this has not been replicated on a second set). V2 is "no loss", and that is what held: the rule did not raise the number of missions finished, it traded 15 collisions for 11 exits and 3 more completions. A SUPPORTED reading is "in 900 to 1,050 m missions the turn-away rule cut the collisions", not "the missions are solved": 17 of 60 still ended outside the region or short of the goal.

**What it leaves open.** The 13 exits. The hard-traffic world's loss audit found the quiet plan-edge class (the plan's own arc leaving the 20 m band mid-turn) was the second-largest loss (`nav-avoid-plan-edge`, OPEN there); whether the same holds in these missions has not been read. And a replication of this result on a fresh set (FOLLOW-UP 11's lesson).

## FOLLOW-UP 23 [SERIES B]: DOES THE TURN-AWAY RESULT REPEAT? (nextRounds entry `nav-avoid-in-missions-replicate`, picked up 2026-12-09; Keith: "lets do both"; REGISTERED BEFORE ITS SEEDS ARE FLOWN, and flown BEFORE FOLLOW-UP 24 is built so that its reference is not touched)

**What is open.** FOLLOW-UP 22 found `avoid@2.5` SUPPORTED on HELD22 (collisions 3 against fixed @2.5's 18, completed 43 against 40, energy-out 1) with the collisions traded for exits (13 against 2). FOLLOW-UP 10 found EDGE BEATS ARC on one set and FOLLOW-UP 11 did not replicate it; the series moves about nine flights from set to set. **Does FOLLOW-UP 22 hold on a fresh set?**

**What is run.** The same four arms (the reference, fixed @2.5, fixed @1.5, `avoid@2.5`), the same loop (`brain/subAvoidMissionNav.mjs`, not edited), the same missions generator, window [900, 1,050) m and 1,200 s limit, on **HELD23 = the first 60 missions placed over seeds 20,241 upward (240 flights), flown ONCE** (20,181 to 20,240 are spent). **No DEV and no flight code is written.** The one edit is to the study command: `tools/ship/subAvoidMissionStudy.mjs` gets the set `held23` (seed 20,241, 60 missions) and its own output file `brain/subAvoidMissionHeld23.jsonl` (a second set must not share HELD22's file); the gate gets rows for it; a mutation pass is run on the changed lines and logged in the gate header.

**The registered tests are FOLLOW-UP 22's, word for word (60 missions).** V1: `avoid@2.5`'s collisions at least 5 fewer than fixed @2.5's. V2: it completes at least @2.5's count less 2. V3: it ends energy-out on at most 3. **Verdict: REPLICATES** iff V1, V2 and V3 all hold; **PARTLY REPLICATES** iff one or two; **DOES NOT REPLICATE** otherwise. Reported beside it: the same table, the paired lines, the exits, the rule's fires, turns and stuck, the two sets pooled (post hoc), and FOLLOW-UP 22's unregistered readings (the collisions-to-exits trade, completed paired against @2.5).

**Predictions, written before the set is flown (scored held or missed, moving nothing).** **S1**: V1 holds. 90 percent (the gap was 15 against a bar of 5 and the fixed arm's count swings by nine). **S2**: V2 holds. 60 percent (the gain over @2.5 was 3 completions on the seed set that gave it). **S3**: V3 holds. 90 percent. **S4**: the verdict is REPLICATES. 55 percent. **S5**: `avoid@2.5` leaves the region on at least 8 missions (against @2.5's fewer). 75 percent. **S6**: the paired completed missions of `avoid@2.5` against @2.5 do not reach p 0.05 either way. 80 percent.

**What a result would not say.** FOLLOW-UP 22's list stands: one battery, ships told exactly, the rule's 3 m/s arcs, one rule and one cap. Two sets of 60 are still 120 missions of one generator.

## FOLLOW-UP 23 [SERIES B]: RESULT (HELD23 flown ONCE, 2026-12-09: 60 missions of 900 to 1,050 m from seed 20,241, no seed skipped, 4 arms, 240 flights, `brain/subAvoidMissionHeld23.jsonl`)

**THE VERDICT AS REGISTERED: REPLICATES (V1, V2 and V3 hold again).** The study command prints the word SUPPORTED for the same three tests; the registered word for this round is REPLICATES.

| arm | completed | energy-out | collided (ship, berg) | left | timeout | median time | J/m | path / chord |
|---|---|---|---|---|---|---|---|---|
| reference | 8 | 37 | 12 (8, 4) | 3 | 0 | 380 s | 2,740 | 1.15 |
| fixed @2.5 | 41 | 0 | **17** (14, 3) | 2 | 0 | 480 s | 1,952 | 1.20 |
| fixed @1.5 | 42 | 0 | 8 (8, 0) | 10 | 0 | 791 s | 822 | 1.24 |
| **avoid@2.5** | **47** | 0 | **6** (2, 4) | **7** | 0 | 494 s | 2,004 | 1.24 |

**Registered tests (FOLLOW-UP 22's, word for word).**
* **V1 HOLDS.** `avoid@2.5` collided on **6**; @2.5 on 17: **11 fewer** (bar: at least 5).
* **V2 HOLDS.** It completed **47**, @2.5 completed 41 (bar: at least 39).
* **V3 HOLDS.** Energy-out on **0** (bar: at most 3).
* **Checks held** on 25 flights.

**Predictions, scored.** S1 held (90%). S2 held (60%). S3 held (90%). S4 held (55%: REPLICATES). **S5 MISSED** (75%: at least 8 exits: it left on **7**). S6 held (80%: paired completed against @2.5 not at p 0.05: 12 gained and 6 lost, p 0.238). Held 5 of 6. (The command also prints FOLLOW-UP 22's Q1 to Q9, of which Q8, "exits at most @2.5's plus 3", is missed again: 7 against 2.)

**Labelled POST HOC.**
* **The two sets pooled (HELD22 and HELD23, 120 missions).** `avoid@2.5` collided on 9 (3 + 6), fixed @2.5 on 35 (18 + 17); completed 90 (43 + 47) against 81 (40 + 41); left the region on 20 (13 + 7) against 4 (2 + 2); energy-out 1. Paired completed against @2.5 pooled: 23 gained and 14 lost (p 0.188): still not told apart; against @1.5 pooled 26 and 19.
* **The trade is smaller on this set, and the same in kind.** Collisions fell 17 to 6 and exits rose 2 to 7 (HELD22: 18 to 3 and 2 to 13): about 11 collisions fewer, 5 exits more, 6 more completions.
* **The fixed arms' collision swing continues.** Fixed @2.5 collided on 13, 16, 17, 8, 18 and 17 across HELD18 to HELD23 (89 of 360); fixed @1.5 17, 14, 11, 16, 12 and 8 (78 of 360); `avoid@2.5` 3 and 6 of 60, below every set of either fixed arm but the single 8s.
* **The rule is stuck on 52 percent of its fires** (57,443 fires, 27,262 turns, 30,181 stuck): the same as HELD22's 53.
* **Fixed @1.5 left the region on 10 missions** on this set (7 on HELD22; 2 for @2.5): the slow arm's own exits, from the drift of its longer 790 s missions.

**What this does NOT say.** FOLLOW-UP 22's list stands: one battery, one hotel load, no recharge, ships told exactly, the rule's arcs at its own 3 m/s and 35 m radius, one rule and one cap. Two sets of 60 are 120 missions of one generator. REPLICATES is on the three registered tests; what did not change is that the completed missions are not told apart from @2.5's (p 0.188 pooled), because the collisions removed became exits. The 20 exits of the pooled 120 missions are FOLLOW-UP 24's.

## FOLLOW-UP 24 [SERIES B]: THE EXITS (nextRounds entry `nav-avoid-exits-in-missions`, picked up 2026-12-09; Keith: "lets do both"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ANY OF ITS SEEDS IS FLOWN; built AFTER FOLLOW-UP 23 is read)

**What is open.** In FOLLOW-UP 22 the vessel left the region on 13 of 60 `avoid@2.5` missions (fixed @2.5: 2) while its collisions fell from 18 to 3. The hard-traffic world's loss audit (`brain/subAvoidLossAudit.mjs`) found the same trade there and named a class the rule never sees: the plan's own heading, flown along the 35 m turn arc, leaves the 20 m edge band while the rule is QUIET (no ship in the look).

**Step 1, an audit, post hoc and labelled so (no flight is added to any set).** A new tool `tools/ship/subAvoidExitAudit.mjs` re-flies `avoid@2.5` on the missions whose recorded outcome in HELD22 and HELD23 is `left` (the loop is deterministic: the flight reproduces the record, which the tool checks) and, for each, classes the exit by the rule's state in the last 10 s before the vessel crossed the region's edge: **QUIET-EDGE** (the rule never fired in the last 10 s and the plan's own heading arc came within 20 m of the edge in the look), **STUCK** (the rule was stuck on at least one of those ticks), **TURNING** (it turned and was never stuck), **OTHER**. **THE GATE FOR STEP 2: it is built only if QUIET-EDGE is at least half of the exits of HELD22 and HELD23 together.** If not, FOLLOW-UP 24 is closed as an audit with its counts, and the entry names the class that is larger.

**Step 2, one change, if the gate opens: a new module `brain/subAvoidEdgeMissionNav.mjs`** (`subAvoidMissionNav` and `subAvoidNav` not edited; the loop written out a seventh time). The arm `avoidedge@2.5` is `avoid@2.5` with one added trigger: the rule also fires when the plan's own heading arc (from the current heading, at the rule's 3 m/s and 35 m radius) comes within `H.EDGE_EXTRA` (20 m) of the region's edge in the 25 s look (`conflictArc` with ships and statics off and the edge on, called), and then takes the first candidate offset whose arc clears the ships, the statics and the edge, in the rule's order, with FOLLOW-UP 13's least-bad fallback. Nothing else changes.

**Arms flown on HELD24, 4:** the uncapped reference, fixed **@2.5**, `avoid@2.5` (the reference of the comparison) and **`avoidedge@2.5`** (designated). **HELD24 = the first 60 missions placed over seeds 20,301 upward (240 flights), flown ONCE** (20,241 to 20,300 are FOLLOW-UP 23's). DEV: 30 missions from seed 1, flown once, a sanity run (the new trigger fires on at least one flight; otherwise amended and written here, the only amendment allowed). The study command is `tools/ship/subAvoidEdgeStudy.mjs`.

**Checks first (a failure: NOT WEIGHED).** The controls: `avoidedge@2.5`'s heading equals `avoid@2.5`'s on states where the plan's arc is clear of the edge (five fixtures), and the other three arms are FOLLOW-UP 22's flights field for field on five DEV missions. The rule: a state whose plan arc leaves the band and has no ship near fires the new trigger and takes a candidate whose arc is clear of the edge (a fixture); the old trigger alone leaves it quiet.

**The registered tests (60 missions), the designated arm against `avoid@2.5` on HELD24.**
* **W1 FEWER EXITS**: `avoidedge@2.5`'s left-the-region count is **at least 5 fewer** than `avoid@2.5`'s.
* **W2 MORE MISSIONS**: it completes **at least 3 more** than `avoid@2.5`.
* **W3 THE COLLISIONS STAY GONE**: its collisions are **at most `avoid@2.5`'s plus 3**.
* **W4 THE BATTERY HOLDS**: energy-out on at most 3 of 60.
* **Verdict.** **SUPPORTED** iff W1 to W4; **PARTLY SUPPORTED** iff one to three; **NOT SUPPORTED** otherwise.

**Reported beside it.** Outcome counts of every arm, the paired gained and lost (post hoc, exact sign test) of the designated arm against `avoid@2.5` and against fixed @2.5, the collisions by ship and berg, the rule's fires, turns and stuck with the new trigger's own count, median time, energy and path over chord, the same readings by chord (post hoc).

**Predictions, written before any code ran (scored held or missed, moving nothing).** **T1**: the audit's gate opens (QUIET-EDGE at least half of the exits). 55 percent. **T2** (if built): the controls and the rule checks hold. 85 percent. **T3**: W1 holds. 55 percent. **T4**: W2 holds. 40 percent (exits turned into completions need the vessel to also reach the goal; FOLLOW-UP 13 converted 9 of 12). **T5**: W3 holds. 70 percent. **T6**: W4 holds. 80 percent. **T7**: the verdict is SUPPORTED. 20 percent. **T8**: the designated arm's collisions are higher than `avoid@2.5`'s. 55 percent (the hard-traffic edge rule cost collisions: 3 to 6).

**What a result would not say.** One battery, ships told exactly, the rule's 3 m/s arcs and 35 m radius, a 20 m band that is the plan's own, one rule and one set of 60. A SUPPORTED reading is "this trigger cut the exits in 900 to 1,050 m missions", not "the edge is solved".

## FOLLOW-UP 24 [SERIES B]: RESULT (Step 1, the exit audit, run ONCE 2026-12-09 on the 20 exits of HELD22 and HELD23; POST HOC and labelled so; no flight added to any set; Step 2 NOT built)

**The gate did not open.** `node tools/ship/subAvoidExitAudit.mjs` re-flew `avoid@2.5` on the 20 missions recorded `left` (13 in HELD22, 7 in HELD23). **Every one of the 20 reproduced its record** (status `left` and the recorded tick count). The classes, by the rule's state in the last 10 s before the vessel crossed the edge:

| class | exits | seeds |
|---|---|---|
| QUIET-EDGE | **9** | HELD22 20181, 20199, 20209, 20215, 20224, 20239; HELD23 20258, 20259, 20269 |
| STUCK | **11** | HELD22 20184, 20190, 20193, 20195, 20202, 20217, 20230; HELD23 20246, 20255, 20264, 20279 |
| TURNING | 0 | |
| OTHER | 0 | |

QUIET-EDGE is **45.0 percent** of the exits; the registered gate was **at least 50 percent**. **STEP 2 STAYS CLOSED: `avoidedge@2.5` is not built, no HELD24 is flown, tests W1 to W4 are not run.** The larger class is **STUCK**: on 11 of the 20 exits the rule was stuck (no candidate arc clear of the ships, the statics and the edge) on at least one tick of the last 10 s.

**Predictions.** T1 (the gate opens, 55 percent) **MISSED** by one exit (10 of 20 would have opened it). T2 to T8 are moot (nothing built).

**What this does not say.** It is post hoc on two spent sets; the 10 s window and the QUIET-EDGE definition (the plan's own 35 m arc within 20 m of the edge in the 25 s look, ships and statics off) are the registration's, and a different window could move the split. A 9 to 11 split of 20 does not separate the two classes. It does NOT say the quiet plan-edge trigger would not help (9 exits are that class), only that the registration's bar for building it was not met. STUCK here is the rule's own fallback (FOLLOW-UPS 12 and 13 priced it in the hard-traffic world); this audit does not say whether the stuck exits were avoidable.

**Instrument.** The loop gained an optional `onTick` hook (read-only, null by default; the module gate has four rows for it). `tools/ship/subAvoidExitAudit.mjs` is read-only and takes no arguments; its gate holds the classes, the exits, the tally at the gate, one exit re-flown on injected flights and the command.

## FOLLOW-UP 25 [SERIES B]: THE STUCK EXITS (nextRounds entry `nav-avoid-stuck-exits`, picked up 2026-12-09; Keith: "lets do the next round"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ANY OF ITS SEEDS IS FLOWN)

**What is open.** FOLLOW-UP 24's audit put 11 of the 20 exits of `avoid@2.5` (HELD22 and HELD23) in the STUCK class: on at least one tick of the last 10 s before the edge the rule fired and no candidate offset (the 12 of `OFFSETS`, 15 degree steps to 90 degrees either side of the plan's heading) had an arc clear of the ships, the statics and the 20 m edge band, so it flew FOLLOW-UP 13's least-bad heading. What blocked the candidates is not known; the three levers differ (a wider fan, a looser edge band, a lower speed), so the audit comes first.

**Step 1, an audit, post hoc and labelled so (no flight is added to any set).** A new tool `tools/ship/subAvoidStuckAudit.mjs` re-flies the 11 STUCK exits (the seeds are listed in FOLLOW-UP 24's RESULT; the flight must reproduce its record, which is checked) and, on every stuck tick of the last 10 s, asks `conflictArc` of each candidate offset with the same options as the rule and again with each blocker switched off in turn, and of a **wider fan** (the same 15 degree steps out to 180 degrees). Each exit is classed, by any stuck tick in the window and in this order: **EDGE-ONLY** (some offset within 90 degrees clears the ships and the statics and is refused only by the edge band), **WIDE** (none within 90 degrees clears all three but an offset between 90 and 180 degrees does), **BOXED** (nothing within 180 degrees clears all three). **THE GATE FOR STEP 2: a change is built only for a class holding at least 6 of the 11** (a strict majority). EDGE-ONLY names a looser edge band for candidates when stuck; WIDE names a wider fan; BOXED names a lower speed when stuck. If no class holds 6, FOLLOW-UP 25 is closed as an audit with its counts and the entry names the larger class.

**Step 2, one change, if the gate opens: a new module `brain/subAvoidStuckMissionNav.mjs`** (`subAvoidMissionNav` and `subAvoidNav` not edited; the loop written out an eighth time), one arm `avoidstuck@2.5`, which is `avoid@2.5` with the registered change for the class that opened: EDGE-ONLY, when no candidate clears with the edge band on, the candidates are tried again with the band at half (10 m) before the least-bad fallback; WIDE, the fan extends to 180 degrees (12 more offsets, same order, nearest first); BOXED, while stuck the speed cap is 1.5 m/s instead of 2.5. Nothing else changes.

**Arms flown on HELD25, 4:** the uncapped reference, fixed **@2.5**, `avoid@2.5` (the reference of the comparison) and **`avoidstuck@2.5`** (designated). **HELD25 = the first 60 missions placed over seeds 20,301 upward (240 flights), flown ONCE.** DEV: 30 missions from seed 1, flown once, a sanity run (the new branch is taken on at least one flight; otherwise amended and written here, the only amendment allowed). The study command is `tools/ship/subAvoidStuckStudy.mjs`.

**Checks first (a failure: NOT WEIGHED).** The controls: `avoidstuck@2.5`'s heading and speed equal `avoid@2.5`'s on states where the rule is not stuck (five fixtures), and the other three arms are FOLLOW-UP 22's flights field for field on five DEV missions. The rule: a state that is stuck under `avoid@2.5` and has a clearing candidate under the new branch takes it (a fixture, per class).

**The registered tests (60 missions), the designated arm against `avoid@2.5` on HELD25.**
* **Y1 FEWER EXITS**: `avoidstuck@2.5`'s left-the-region count is **at least 4 fewer** than `avoid@2.5`'s.
* **Y2 MORE MISSIONS**: it completes **at least 3 more** than `avoid@2.5`.
* **Y3 THE COLLISIONS STAY GONE**: its collisions are **at most `avoid@2.5`'s plus 3**.
* **Y4 THE BATTERY HOLDS**: energy-out on at most 3 of 60.
* **Verdict.** **SUPPORTED** iff Y1 to Y4; **PARTLY SUPPORTED** iff one to three; **NOT SUPPORTED** otherwise.

**Reported beside it.** Outcome counts of every arm, the paired gained and lost (post hoc, exact sign test) against `avoid@2.5` and against fixed @2.5, the collisions by ship and berg, the rule's fires, turns, stuck and the new branch's own count, median time, energy and path over chord, the same readings by chord (post hoc).

**Predictions, written before any code ran (scored held or missed, moving nothing).** **U1**: the audit's gate opens (some class holds at least 6 of 11). 60 percent. **U2**: if it opens, the class is EDGE-ONLY. 40 percent (WIDE 25, BOXED 35: 11 exits at a 2.5 m/s cap among ships that move at up to the vessel's speed make a box plausible). **U3** (if built): the controls and the rule checks hold. 85 percent. **U4**: Y1 holds. 45 percent. **U5**: Y2 holds. 35 percent (F13 converted 9 of 12 exits, F22 and F23 converted none of 20). **U6**: Y3 holds. 70 percent. **U7**: Y4 holds. 80 percent. **U8**: the verdict is SUPPORTED. 15 percent.

**What a result would not say.** One battery, ships told exactly, the rule's 3 m/s arcs and 35 m radius, one set of 60. The audit is post hoc on spent sets with a 10 s window; "any stuck tick" classes an exit by its most favourable tick for the wider counterfactuals. A SUPPORTED reading is "this change cut the exits in 900 to 1,050 m missions", not "the stuck class is solved".

## FOLLOW-UP 25 [SERIES B]: STEP 1 RESULT AND DEV NOTE (written BEFORE HELD25 is flown)

**Step 1, the stuck audit (`node tools/ship/subAvoidStuckAudit.mjs`, run ONCE 2026-12-09, post hoc, the 20 exits of HELD22 and HELD23; every one reproduced its record).** 11 of the 20 exits were stuck on a tick of the last 10 s, and **all 11 are EDGE-ONLY**: EDGE-ONLY 11, WIDE 0, BOXED 0. On every stuck tick of every one of the 11 (2 to 232 ticks each, 1,290 ticks in all) some offset within 90 degrees of the plan's heading cleared the ships and the statics and was refused only by the 20 m edge band; no wide offset was ever the only way out. **The gate opens for EDGE-ONLY** (a class holds at least 6 of 11). Predictions: **U1 held** (the gate opens; 60 percent), **U2 held** (the class is EDGE-ONLY; 40 percent, the least favoured of the three). What this does NOT say: the audit asks only whether a candidate exists with the band OFF, not whether the half band (10 m, the registered change) admits one; and an offset refused only by the edge band may be one that points out of the region.

**Step 2 built, as registered.** `brain/subAvoidStuckMissionNav.mjs` (arm `avoidstuck@2.5`: when `avoid@2.5` is stuck, the offsets are tried again in the rule's order with the edge band at 10 m before the least-bad fallback; nothing else changes; `subAvoidMissionNav` and `subAvoidNav` are not edited), `tools/ship/subAvoidStuckStudy.mjs`, and gates for the module, the study and the audit, each with a serial mutation pass logged in its header (module 43 applied, 41 red, 2 left, 1 not reached and 1 equivalent; study 50 applied, 50 red; audit 40 applied, 38 red, 2 left, 1 cosmetic and 1 equivalent).

**DEV (30 missions from seed 1, 4 arms, flown once, 1 m 40 s; a sanity run, not a result).** The controls held (20 flights: the reference, @2.5 and `avoid@2.5` are the earlier module's flights and `avoidstuck@2.5` with its branch off is `avoid@2.5`'s). The branch is taken (**705 half-band turns on 30 missions**), so the registered sanity condition holds and nothing is amended. The outcomes: reference 2 done / 7 collided / 1 left, @2.5 17 / 11 / 2, **`avoid@2.5` 21 done, 6 collided, 3 left; `avoidstuck@2.5` 21 done, 6 collided, 3 left, field for field the same outcome on every one of the 30 missions (0 gained, 0 lost).** The change moved 705 ticks of the rule's 12,127 stuck ticks and no outcome. **A reading before HELD25, written down so it is not made afterwards:** on this DEV the new branch is a null change; if HELD25 reads the same, Y1 and Y2 will fail and the likely cause is that the offsets the half band admits are not the ones that matter near the edge, not that the audit was wrong about the blocker. Nothing about HELD25 is changed by this note.

## FOLLOW-UP 25 [SERIES B]: RESULT (HELD25 flown ONCE, 2026-12-09: 60 missions of 900 to 1,050 m from seed 20,301, no seed skipped, 4 arms, 240 flights, `brain/subAvoidStuckHeld25.jsonl`)

**Verdict by the registered rule: PARTLY SUPPORTED, and the reading that matters is that `avoidstuck@2.5` changed no outcome.** The controls held (20 flights).

| arm | done | energy-out | collided (ship / berg) | left | median time |
|---|---|---|---|---|---|
| reference | 9 | 36 | 11 (11 / 0) | 4 | 389 s |
| fixed @2.5 | 45 | 0 | 13 (13 / 0) | 2 | 482 s |
| `avoid@2.5` | 50 | 1 | 3 (2 / 1) | 6 | 517 s |
| **`avoidstuck@2.5`** | **50** | **1** | **3 (2 / 1)** | **6** | **517 s** |

**The registered tests (against `avoid@2.5`).** **Y1 FAILS** (left 6 against 6; the bar was at least 4 fewer). **Y2 FAILS** (completed 50 against 50; the bar was at least 3 more). **Y3 HOLDS** (collisions 3 against 3, bar at most +3). **Y4 HOLDS** (energy-out 1, bar at most 3). Y3 and Y4 are no-harm tests: they hold because nothing moved. **Paired, post hoc:** `avoidstuck@2.5` against `avoid@2.5` **0 gained, 0 lost** (p 1.000); against fixed @2.5 11 gained, 6 lost (p 0.332), the same as `avoid@2.5`'s own. By chord (post hoc) the two arms tie in both halves.

**Predictions, scored.** U1 held (the audit gate opened, 60 percent). U2 held (the class was EDGE-ONLY, 40 percent). U3 held (controls, 85 percent). **U4 missed** (Y1, 45 percent). **U5 missed** (Y2, 35 percent). U6 held (Y3, 70 percent). U7 held (Y4, 80 percent). **U8 missed** (SUPPORTED, 15 percent). The DEV note's reading (a null change) held.

**Post hoc, labelled so.** The branch was taken on **18 of 60 missions** (3,439 half-band ticks of the rule's 31,409 stuck ticks), and it changed the flight on 11 (a different tick count), yet **no mission changed outcome: 0 differ in status**. The 6 exits of `avoid@2.5` are 20310, 20318, 20328, 20333, 20334 and 20350. Four were stuck (61, 99, 181 and 71 stuck ticks under `avoid@2.5`) and two were not (20328 and 20333: the rule never stuck, so they are the QUIET-EDGE kind). On the two stuck exits where the new branch fired (20310: 30 half-band turns, 20334: 67) the vessel still left the region; on 20318 and 20350 it never fired. So the half band admitted an offset on some of the stuck ticks and the vessel left anyway.

**What this says, and does not.** The audit named the blocker correctly in its own terms (an offset existed with the band off on every stuck tick) and the registered change, loosening the band to 10 m, did not turn one exit into anything else. That the blocker is "the edge band" is not the same as "a looser band is the way out": an offset refused only by the edge band may well be one that heads toward the edge, which would make it the wrong offset however it is admitted. The audit did not look at that, and this round does not either. It does not say the stuck class is unfixable, only that this one change on this one set did not move it. One battery, ships told exactly, one set of 60. **`avoid@2.5` itself, now on a third fresh set:** collisions 3 against fixed @2.5's 13, completed 50 against 45, exits 6 against 2; pooled over HELD22, HELD23 and HELD25 (180 missions) collisions 12 against 48, completed 140 against 126 (34 gained, 20 lost, p 0.076: not told apart at 0.05), exits 26 against 6.

## FOLLOW-UP 26 [SERIES B]: WHICH WAY THE EDGE-ONLY OFFSETS POINT (nextRounds entry `nav-avoid-stuck-direction`, picked up 2026-12-09; Keith: "lets do the next round"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ANY OF ITS SEEDS IS FLOWN)

**What is open.** FOLLOW-UP 25's audit found that on every stuck tick of the 11 stuck exits some offset cleared the ships and the statics with the 20 m edge band off, and its change (the band at 10 m before the fallback) moved no outcome on HELD25 (0 gained, 0 lost; the branch fired on 18 of 60 missions and two stuck exits still left). So "an offset exists with the band off" does not mean "an offset exists that keeps the vessel in": the offsets refused only by the edge band may head out of the region. HELD25 also added four stuck exits of `avoid@2.5` (20310, 20318, 20334, 20350), so 15 exits are now on the books: the 11 of HELD22 and HELD23 and these four.

**Step 1, an audit, post hoc and labelled so (no flight is added to any set).** A new tool `tools/ship/subAvoidDirectionAudit.mjs` re-flies the 15 stuck exits of `avoid@2.5` (reproduction checked; the three files are HELD22, HELD23 and HELD25) and, on every stuck tick of the last 10 s, takes the offsets of the rule's fan that clear the ships and the statics with the band off and measures each one's **margin**: the smallest distance from the arc's whole-second points (the 25 s look, the rule's 3 m/s and 35 m radius) to the nearest side of the region, negative when the arc leaves. An exit's **best margin** is the largest margin over those offsets and ticks. Each exit is classed in this order: **ROOM** (best margin at least 10 m: the half band should have admitted it), **GRAZES** (at least 0 and below 10 m: an arc that stays in the region but within the half band), **LEAVES** (below 0: every ships-and-statics-clear arc leaves the region), **BOXED** (no offset clears even the ships and the statics). **THE GATE FOR STEP 2: a change is built only for a class holding at least 8 of the 15** (a strict majority). If no class holds 8, FOLLOW-UP 26 is closed as an audit with its counts and the entry names the larger class.

**Step 2, one change, if the gate opens: a new module `brain/subAvoidDirectionMissionNav.mjs`** (earlier modules not edited), one arm `avoiddir@2.5`, which is `avoid@2.5` with the change for the class that opened: GRAZES, when stuck the offsets are tried again with the edge band at 0 (any arc that stays inside the region) before the fallback; LEAVES, while stuck the speed cap is 1.5 m/s instead of 2.5 (the lever FOLLOW-UP 25 held back for the box); ROOM, the rule also fires when the plan's own arc comes within 20 m of the edge in the look (FOLLOW-UP 24's `avoidedge@2.5`, registered there and never built); BOXED, the audit is closed as an audit (no change is registered for it).

**Arms flown on HELD26, 4:** the uncapped reference, fixed **@2.5**, `avoid@2.5` (the reference of the comparison) and **`avoiddir@2.5`** (designated). **HELD26 = the first 60 missions placed over seeds 20,361 upward (240 flights), flown ONCE** (20,301 to 20,360 are FOLLOW-UP 25's). DEV: 30 missions from seed 1, flown once, a sanity run (the new branch is taken on at least one flight; otherwise amended and written here, the only amendment allowed). The study command is `tools/ship/subAvoidDirectionStudy.mjs`.

**Checks first (a failure: NOT WEIGHED).** The controls: `avoiddir@2.5` with its added branch switched off is `avoid@2.5` field for field on five DEV missions, and the other three arms are the earlier modules' flights. The rule: a captured state where the branch applies takes the registered offset, and a state where it does not apply is `avoid@2.5`'s choice (fixtures).

**The registered tests (60 missions), the designated arm against `avoid@2.5` on HELD26.**
* **Z1 FEWER EXITS**: `avoiddir@2.5`'s left-the-region count is **at least 4 fewer** than `avoid@2.5`'s.
* **Z2 MORE MISSIONS**: it completes **at least 3 more** than `avoid@2.5`.
* **Z3 THE COLLISIONS STAY GONE**: its collisions are **at most `avoid@2.5`'s plus 3**.
* **Z4 THE BATTERY HOLDS**: energy-out on at most 3 of 60.
* **Verdict.** **SUPPORTED** iff Z1 to Z4; **PARTLY SUPPORTED** iff one to three; **NOT SUPPORTED** otherwise. **A reading fixed now, because FOLLOW-UP 25 needed it afterwards:** Z3 and Z4 are no-harm tests that hold when nothing moves, so a PARTLY SUPPORTED verdict with Z1 and Z2 failing and no paired difference against `avoid@2.5` is reported as **a null change**, not as partial support.

**Reported beside it.** Outcome counts of every arm, the paired gained and lost (post hoc, exact sign test) against `avoid@2.5` and against fixed @2.5, the missions on which the branch was taken and the missions whose flight it changed, the collisions by ship and berg, the rule's fires, turns and stuck, median time, energy and path over chord, the same readings by chord (post hoc).

**Predictions, written before any code ran (scored held or missed, moving nothing).** **V1**: the audit's gate opens (a class holds at least 8 of 15). 55 percent. **V2**: if it opens, the class is LEAVES. 40 percent (GRAZES 25, ROOM 20, BOXED 15). **V3** (if built): the controls and fixtures hold. 85 percent. **V4**: Z1 holds. 30 percent (FOLLOW-UP 25's change on the same class moved nothing). **V5**: Z2 holds. 25 percent. **V6**: Z3 holds. 70 percent. **V7**: Z4 holds. 80 percent. **V8**: the verdict is SUPPORTED. 8 percent. **V9**: the round ends as a null change or an audit that opens no gate (no paired difference against `avoid@2.5`, or the gate closed). 55 percent.

**What a result would not say.** One battery, ships told exactly, the rule's 3 m/s arcs and 35 m radius, one set of 60 and 15 exits audited post hoc with a 10 s window and a margin measured at the rule's own arc. "Best margin" takes the most favourable stuck tick of an exit, so it may overstate the room. A SUPPORTED reading is "this change cut the exits in 900 to 1,050 m missions", not "the edge is solved".

## FOLLOW-UP 26 [SERIES B]: STEP 1 RESULT AND DEV NOTE (written BEFORE HELD26 is flown)

**A CORRECTION to the registration, first.** FOLLOW-UP 26 was registered with "15 stuck exits" and a gate of 8 of 15. The audit finds **12** stuck exits, not 15: the 11 of FOLLOW-UP 24 and one of HELD25 (20318). I had counted the four HELD25 exits that were stuck on some tick of the whole flight (20310, 20318, 20334, 20350), but "stuck" in the registration, as in FOLLOW-UP 24 and 25, means stuck on a tick of the **last 10 s**, and only 20318 was. The gate was registered as 8 and is read as 8; LEAVES holds 11, which clears it as 8 of 15, as 8 of 12 and as a strict majority of 12 (7), so the correction moves nothing, but the registered number of exits was wrong and is said so here.

**Step 1, the direction audit (`node tools/ship/subAvoidDirectionAudit.mjs`, run ONCE 2026-12-09, post hoc; 26 exits of `avoid@2.5` in HELD22, HELD23 and HELD25, every flight reproduced its record).** 12 were stuck on a tick of the last 10 s. **ROOM 0, GRAZES 1, LEAVES 11, BOXED 0.** The best margin of an edge-only offset (the largest, over the stuck ticks and over the offsets that clear ships and statics with the band off, of the arc's smallest distance to a side of the region) was **negative on 11 of 12 exits**, from -0.9 m to -28.0 m: on those, every offset that clears the ships and the statics leaves the region within the 25 s look. One exit (20279, HELD23) grazes (+2.0 m). None has room. **The gate opens for LEAVES** (11 of 12). Predictions: **V1 held** (the gate opens, 55 percent), **V2 held** (the class is LEAVES, 40 percent). This reads FOLLOW-UP 25's null change: the half band could admit nothing on these exits because the arcs the ships allow leave the region. What it does NOT say: the margin is measured on the rule's own 3 m/s, 35 m arcs, not on what the vessel flies at 1.5 m/s, and "best margin" takes the most favourable stuck tick, so it may overstate the room, not understate it.

**Step 2 built, as registered, for LEAVES.** `brain/subAvoidDirectionMissionNav.mjs` (arm `avoiddir@2.5`: `avoid@2.5` with a speed cap of 1.5 m/s on every tick on which the rule is stuck; the heading is the rule's own; the earlier modules are not edited), `tools/ship/subAvoidDirectionStudy.mjs`, and gates for the module, the study and the audit, each with a serial mutation pass logged in its header (module 34 applied, 31 red, 3 equivalent left; study 56 applied, 56 red; audit 46 applied, 43 red, 3 left, 2 equivalent and 1 cosmetic).

**DEV (30 missions from seed 1, 4 arms, flown once, 1 m 55 s; a sanity run, not a result).** The controls held (20 flights). The cap applies (**23,238 slowed ticks** on 30 missions: the rule is stuck on 58 percent of its fires there), so the registered sanity condition holds and nothing is amended. Outcomes: reference 2 done, @2.5 17, **`avoid@2.5` 21 done, 6 collided, 3 left; `avoiddir@2.5` 19 done, 6 collided, 5 left** (0 gained and 2 lost against `avoid@2.5`; the paired test is p 0.500). **A reading before HELD26, written down so it is not made afterwards:** on DEV the cap does not reduce exits, it adds two (timeouts and exits where the slower vessel is carried by the current, or meets a ship it would have passed). If HELD26 reads the same, Z1 and Z2 fail and the change is worse than none, not a null. Nothing about HELD26 is changed by this note.

## FOLLOW-UP 26 [SERIES B]: RESULT (HELD26 flown ONCE, 2026-12-09: 60 missions of 900 to 1,050 m from seed 20,361, no seed skipped, 4 arms, 240 flights, `brain/subAvoidDirectionHeld26.jsonl`)

**Verdict by the registered rule: PARTLY SUPPORTED, but no better than the rule it modifies: `avoiddir@2.5` is a reshuffle, not a gain.** The controls held (20 flights).

| arm | done | energy-out | collided (ship / berg) | left | median time |
|---|---|---|---|---|---|
| reference | 11 | 29 | 16 (15 / 1) | 4 | 385 s |
| fixed @2.5 | 40 | 0 | 16 (14 / 2) | 4 | 490 s |
| `avoid@2.5` | 45 | 2 | 7 (4 / 3) | 6 | 501 s |
| **`avoiddir@2.5`** | **46** | **0** | **9 (6 / 3)** | **5** | **513 s** |

**The registered tests (against `avoid@2.5`).** **Z1 FAILS** (left 5 against 6; the bar was at least 4 fewer). **Z2 FAILS** (completed 46 against 45; the bar was at least 3 more). **Z3 HOLDS** (collisions 9 against 7, bar at most +3). **Z4 HOLDS** (energy-out 0, bar at most 3). Z3 and Z4 are no-harm tests. **Paired, post hoc:** against `avoid@2.5` **5 gained, 4 lost** (p 1.000); against fixed @2.5 11 gained, 5 lost (p 0.210). By chord (post hoc, split at the median 946 m) the halves point opposite ways and are not read: on the 30 shorter missions `avoid@2.5` 27 done, 1 left, `avoiddir@2.5` 26 done, 0 left (collisions 1 against 4); on the 30 longer ones `avoid@2.5` 18 done, 5 left, `avoiddir@2.5` 20 done, 5 left (collisions 6 against 5).

**Predictions, scored.** V1 held (the audit gate opened, 55 percent). V2 held (the class was LEAVES, 40 percent). V3 held (controls, 85 percent). **V4 missed** (Z1, 30 percent). **V5 missed** (Z2, 25 percent). V6 held (Z3, 70 percent). V7 held (Z4, 80 percent). **V8 missed** (SUPPORTED, 8 percent). **V9 missed** (a null change, 55 percent): unlike FOLLOW-UP 25 the arm did change outcomes, on 15 of 60 missions. The DEV note's reading ("worse than none") half held: DEV lost 2 of 30, HELD26 gained 1 net.

**Post hoc, labelled so.** The cap applied on 37 of 60 missions (34,864 stuck ticks, 53 percent of the rule's fires). The outcome transitions against `avoid@2.5`: 41 complete in both; 4 left in both (20366, 20392, 20405, 20417); **2 of the 6 exits became collisions** (20362 and 20379: slowed, the vessel did not leave but met a ship); 1 completion became an exit (20386); 3 completions became collisions; 3 collisions and 2 energy-outs became completions. So the cap converts some exits into collisions and some collisions into completions, and the net on completed missions is +1.

**What this says, and does not.** The audit was right about the blocker this time (LEAVES: when the rule is stuck near the edge, every arc that clears the ships leaves the region) and the registered change, slowing while stuck, does not remove it: it changes which of the two the vessel meets. Slowing can only help if the ship moves on before the vessel needs to commit, and the arcs are still tested at the rule's 3 m/s, so the rule still sees itself boxed. FOLLOW-UP 25 and 26 are two changes at the moment the rule is stuck, and neither moved the exits; the stuck state is where the vessel already has no good option, so the lever is upstream of it (where the plan puts the vessel before a ship arrives), which neither round touched. One battery, ships told exactly, one set of 60. **`avoid@2.5` itself, now on a fourth fresh set:** collisions 7 against fixed @2.5's 16, completed 45 against 40, exits 6 against 4; pooled over HELD22, HELD23, HELD25 and HELD26 (240 missions) collisions 19 against 64, completed 185 against 166 (46 gained, 27 lost, **p 0.034**, the first pooled reading under 0.05 in this comparison), exits 32 against 10.

## FOLLOW-UP 27 [SERIES B]: WHO STEERS THE VESSEL OUT? (nextRounds entry `nav-avoid-plan-edge-margin`, picked up 2026-12-09; Keith: "lets do the next round"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ANY OF ITS SEEDS IS FLOWN)

**What is open.** FOLLOW-UP 25 and 26 changed what the rule does once it is stuck and neither moved the exits; the audit of FOLLOW-UP 26 found that on 11 of 12 stuck exits every arc that clears the ships leaves the region, so the vessel is already boxed when the rule fires. The exits are now 32 of 240 `avoid@2.5` missions against fixed @2.5's 10. What has not been asked is **which of the two steers the vessel toward the edge in the last half-minute: the plan (the planned route, whose field keeps 20 m extra off the wall) or the rule (its turn)**. The 32 exits are those of HELD22, HELD23, HELD25 and HELD26 (13, 7, 6 and 6).

**Step 1, an audit, post hoc and labelled so (no flight is added to any set).** A new tool `tools/ship/subAvoidSteerAudit.mjs` re-flies every exit of `avoid@2.5` in the four files (reproduction checked) and, on every tick of the last **30 s** before the vessel crossed the edge, measures two margins with FOLLOW-UP 26's definition (the smallest distance from the arc's whole-second points over the 25 s look to the nearest side of the region, negative when the arc leaves): **the plan's margin** (the arc toward the plan's own heading `h0`) and **the rule's margin** (the arc toward the heading the rule flew). Each exit is classed in this order: **PLAN-OUT** (the plan's margin is negative on at least half of those ticks: the plan itself heads out of the region), **RULE-OUT** (not PLAN-OUT, and the rule's margin is negative on at least half of them: the plan stays in and the rule's turn takes the vessel out), **DRIFT** (neither: neither heading's arc leaves on half the ticks, so the vessel is carried or turned out by something the arcs do not show). **THE GATE FOR STEP 2: a change is built only for a class holding more than half of the exits audited** (the count is whatever the tool finds; no number of exits is fixed here, after FOLLOW-UP 26's miscount). If no class does, FOLLOW-UP 27 is closed as an audit with its counts and the entry names the larger class.

**Step 2, one change, if the gate opens: a new module `brain/subAvoidSteerMissionNav.mjs`** (earlier modules not edited), one arm `avoidsteer@2.5`, which is `avoid@2.5` with the change for the class that opened: PLAN-OUT, the plan's field keeps **40 m** off the wall instead of 20 (`edgeExtra` 40 in the ladder field the loop builds, replans included); RULE-OUT, the rule's look is **15 s** instead of 25 (its ship, static and edge tests all over the shorter look, so it fires and turns on fewer far conflicts); DRIFT, the audit is closed as an audit (no change is registered for it).

**Arms flown on HELD27, 4:** the uncapped reference, fixed **@2.5**, `avoid@2.5` (the reference of the comparison) and **`avoidsteer@2.5`** (designated). **HELD27 = the first 60 missions placed over seeds 20,421 upward (240 flights), flown ONCE** (20,361 to 20,420 are FOLLOW-UP 26's). DEV: 30 missions from seed 1, flown once, a sanity run (the changed setting is in force on every flight and the rule fires on at least one flight; otherwise amended and written here, the only amendment allowed). The study command is `tools/ship/subAvoidSteerStudy.mjs`.

**Checks first (a failure: NOT WEIGHED).** The controls: `avoidsteer@2.5` with its change switched off is `avoid@2.5` field for field on five DEV missions, and the other three arms are the earlier modules' flights. The rule: a fixture shows the changed setting in force (the field's wall at 40 m, or the look at 15 s) and the unchanged one at its old value.

**The registered tests (60 missions), the designated arm against `avoid@2.5` on HELD27.**
* **B1 FEWER EXITS**: `avoidsteer@2.5`'s left-the-region count is **at least 4 fewer** than `avoid@2.5`'s.
* **B2 MORE MISSIONS**: it completes **at least 3 more** than `avoid@2.5`.
* **B3 THE COLLISIONS STAY GONE**: its collisions are **at most `avoid@2.5`'s plus 3**.
* **B4 THE BATTERY HOLDS**: energy-out on at most 3 of 60.
* **Verdict.** **SUPPORTED** iff B1 to B4; **PARTLY SUPPORTED** iff one to three; **NOT SUPPORTED** otherwise. As FOLLOW-UP 26 fixed: B3 and B4 are no-harm tests, so a PARTLY SUPPORTED verdict with B1 and B2 failing is reported as **a null change** if no mission differs in outcome from `avoid@2.5`, and as **a reshuffle** if some do and the completed count has not moved by the bar.

**Reported beside it.** Outcome counts of every arm, the paired gained and lost (post hoc, exact sign test) against `avoid@2.5` and against fixed @2.5, the missions whose flight the change altered, the outcome transitions against `avoid@2.5`, the collisions by ship and berg, the rule's fires, turns and stuck, median time, energy and path over chord, the same readings by chord (post hoc).

**Predictions, written before any code ran (scored held or missed, moving nothing).** **R1**: the audit's gate opens (a class holds more than half). 60 percent. **R2**: if it opens, the class is RULE-OUT. 40 percent (PLAN-OUT 30, DRIFT 30). **R3** (if built): the controls and fixtures hold. 85 percent. **R4**: B1 holds. 30 percent (two changes on the stuck class moved nothing). **R5**: B2 holds. 25 percent. **R6**: B3 holds. 70 percent. **R7**: B4 holds. 80 percent. **R8**: the verdict is SUPPORTED. 8 percent. **R9**: the round ends as a null change, a reshuffle or an audit that opens no gate. 70 percent.

**What a result would not say.** One battery, ships told exactly, the rule's 3 m/s arcs and 35 m radius, one set of 60 and a post hoc audit of 32 exits with a 30 s window and a half-the-ticks threshold chosen here. The two margins are the rule's own arcs, not the flown path, and "negative on half the ticks" does not say the arc was what carried the vessel out. A SUPPORTED reading is "this change cut the exits in 900 to 1,050 m missions", not "the edge is solved".

## FOLLOW-UP 27 [SERIES B]: STEP 1 RESULT AND DEV NOTE (written BEFORE HELD27 is flown)

**Step 1, the steering audit (`node tools/ship/subAvoidSteerAudit.mjs`, run ONCE 2026-12-09, post hoc; every flight reproduced its record).** 32 exits of `avoid@2.5` in HELD22, HELD23, HELD25 and HELD26 (13, 7, 6 and 6). **PLAN-OUT 27, RULE-OUT 0, DRIFT 5** (20199, 20202, 20350, 20366, 20392). On 27 of 32 exits the plan's own arc, the arc toward `h0`, leaves the region on at least half of the ticks of the last 30 s; on none is the rule's turn the cause, and the plan's and the rule's margins are nearly equal. **The gate opens for PLAN-OUT** (27 of 32, at least 17 needed). A rule that is not the cause is why FOLLOW-UP 25 and 26, which changed only the rule's behaviour, moved nothing. What it does NOT say: both margins are the rule's own 3 m/s, 35 m arcs, not the flown path, and an arc that leaves does not prove the arc is what carried the vessel out. One tool correction made while building: the tally's gate does not open for DRIFT (the registration says no change is registered for it); it did not change this result, where PLAN-OUT is the largest.

**Predictions scored for Step 1.** **R1 held** (the gate opens, 60 percent). **R2 missed**: the class is PLAN-OUT, registered at 30 percent; RULE-OUT, registered at 40 percent, holds none.

**Step 2 built, as registered, for PLAN-OUT.** `brain/subAvoidSteerMissionNav.mjs` (arm `avoidsteer@2.5`: `avoid@2.5` with the plan's ladder field keeping **40 m** off the wall instead of 20, `edgeExtra` 40 in every field the loop builds, the replans included; the rule, its candidates and the speed are unchanged; the earlier modules are not edited), `tools/ship/subAvoidSteerAudit.mjs`, `tools/ship/subAvoidSteerStudy.mjs`, and gates for all three, each with a serial mutation pass logged in its header (audit 51 listed, 49 red, 2 equivalent left; module 71 listed, 60 red, 11 left of which 9 are not reached by any anchored flight, said plainly there; study 85 listed, 83 red, 2 equivalent left).

**DEV (30 missions from seed 1, 4 arms, flown once, about 2 min; a sanity run, not a result).** The controls held (20 flights). The plan keeps 40 m and the rule fires (35,855 fires, 15,060 stuck ticks on 30 missions), so the registered sanity condition holds and nothing is amended. Outcomes: reference 2 done, @2.5 17, **`avoid@2.5` 21 done, 6 collided, 3 left; `avoidsteer@2.5` 22 done, 5 collided, 3 left** (3 gained and 2 lost against `avoid@2.5`, p 1.000). **A reading before HELD27, written down so it is not made afterwards:** on DEV the exits do not move (3 and 3) and one more mission completes; the rule fires more often (35,855 against 30,598), which is what a plan that hugs the wall less would be expected to do and not a sign of harm. If HELD27 reads the same, B1 fails and the round is a reshuffle or a null change by the registered reading. Nothing about HELD27 is changed by this note.

## FOLLOW-UP 27 [SERIES B]: RESULT (HELD27 flown ONCE, 2026-12-09: 60 missions of 900 to 1,050 m from seed 20,421, no seed skipped, 4 arms, 240 flights, `brain/subAvoidSteerHeld27.jsonl`, the flight file committed in the commit "HELD27 flights (240), read once" after the one reading): **PARTLY SUPPORTED by the registered rule, and a RESHUFFLE that is worse than none**

| arm | done | energy-out | collided (ship, berg) | left | median t (s) | J/m |
|---|---|---|---|---|---|---|
| uncapped reference | 9 | 36 | 14 (7, 7) | 1 | 382 | 2728 |
| fixed @2.5 | 45 | 0 | 12 (9, 3) | 3 | 478 | 1961 |
| `avoid@2.5` | 50 | 1 | 7 (1, 6) | 2 | 486 | 2005 |
| **`avoidsteer@2.5`** | **46** | 0 | 7 (0, 7) | **7** | 485 | 2010 |

**Registered tests.** **B1 FAILS**: exits 7 against 2, registered at least 4 fewer. **B2 FAILS**: done 46 against 50, registered at least 3 more. **B3 HOLDS**: collisions 7 against 7 (slack 3). **B4 HOLDS**: energy-out 0. **PARTLY SUPPORTED** (two of four), and by the registered reading a **RESHUFFLE** (15 missions differ in outcome from `avoid@2.5` and neither B1 nor B2 holds). The controls held (20 flights).

**Predictions scored.** R1 held (audit gate opens, 60 percent), R2 missed (the class was PLAN-OUT, 30 percent; RULE-OUT, 40 percent, held none), R3 held (85), **R4 missed** (B1, 30), **R5 missed** (B2, 25), R6 held (70), R7 held (80), R8 missed (SUPPORTED, 8), **R9 held** (a null change, a reshuffle or an audit that opens no gate, 70).

**Post hoc (labelled post hoc).** Against `avoid@2.5`: 4 gained and 8 lost on completions (p 0.388). The 15 missions that differ: complete to collided 5, complete to left 3, collided to left 3, collided to complete 2, left to complete 1, energy-out to complete 1. Keeping 40 m off the wall did not turn the 32 audited exit kinds into room: it moved three collisions to exits and three completions to exits, and the two exits `avoid@2.5` had (20439, 20444) became one that completes and one that still leaves. The rule fires more (73,966 fires against 65,563) and is stuck on 48.4 percent of its fires. Pooled over the five sets (HELD22, 23, 25, 26, 27; 300 missions), `avoid@2.5` ended: complete 235, collided 26, left 34, energy-out 5.

**What this says.** The audit's reading, that the plan's own arc heads out in the last 30 s on 27 of 32 exits, was right about where the exit begins and wrong about the lever: a plan that keeps 40 m off the wall instead of 20 does not stay in the region, and by squeezing its free space makes the tight missions harder. Three registered changes (25, 26, 27) have now moved the exits not at all (25, 26) or the wrong way (27). **What it does NOT say:** one battery, ships told exactly, one set of 60; the post hoc transitions are labelled so; the 5 DRIFT exits were not examined and the missions' waypoint positions (how near the edge the route must run) were never measured, which is the next audit.

## FOLLOW-UP 28 [SERIES B]: DOES THE ROUTE ITSELF RUN ALONG THE WALL? (nextRounds entry `nav-avoid-route-edge`, picked up 2026-12-09; Keith: "lets do the next round"; REGISTERED BEFORE ANY CODE FOR IT)

**What is open.** FOLLOW-UP 27 found that on 27 of 32 exits the plan's own arc heads out of the region in the last 30 s, and that a plan keeping 40 m off the wall instead of 20 made it worse (exits 7 against 2 on HELD27). Three changes (25, 26, 27) have not cut the exits. One cause nobody has measured: the missions are drawn at random inside a region only 480 m by 280 m (x -40 to 440, y -140 to 140), with a start and three waypoints, so some missions force the route to run within tens of metres of a side. A plan cannot keep 20 or 40 m off a wall it has to touch.

**This round is an audit and flies nothing.** Pure geometry on missions already flown, post hoc and labelled so. A new tool `tools/ship/subAvoidRouteAudit.mjs` takes every `avoid@2.5` record in HELD22, HELD23, HELD25, HELD26 and HELD27 (300 missions, 60 each; the missions regenerated from each set's first seed with `subEnergyNav.missions`, no flight is added to any set, nothing is written) and computes for each mission its **route edge**: the smallest distance from the start and each of the three waypoints to the nearest side of the region (the region is convex, so the straight legs between them are no nearer than their ends). It sets the 34 missions whose `avoid@2.5` flight ended `left` against the others. **A mission is NEAR when its route edge is under 40 m** (the plan's registered wall in FOLLOW-UP 27 and twice the ladder's 20; chosen here, before anything is measured).

**THE GATE FOR A STEP 2: the exit rate among NEAR missions is at least twice the exit rate among the others, and at least 10 of the exits are in NEAR missions.** If it opens, the lever is the mission (waypoint placement) or the plan's treatment of a waypoint inside its own wall, and a later FOLLOW-UP registers one change for it (not registered here: this round names the class and stops, as FOLLOW-UP 24 did). If it does not open, the exits are not a route effect, FOLLOW-UP 28 is closed as an audit, and the exit line is stopped.

**Reported beside it (post hoc).** The counts of NEAR missions and of exits in each; the exit rate in each; the same for the 5 DRIFT exits of FOLLOW-UP 27 on their own; the route edge of every exit; a table of route edge in 20 m bands against the exit rate; the same for `avoidsteer@2.5` on HELD27 (7 exits).

**Predictions, written before any measurement (scored held or missed, moving nothing).** **A1**: the gate opens. 50 percent. **A2**: the 5 sets reproduce the recorded exit counts, 34 on 300 (a record-reading check, not a flight). 97 percent. **A3**: at least 18 of the 34 exits (more than half) are in NEAR missions. 45 percent. **A4**: at least 20 percent of all 300 missions are NEAR (so the gate is a rate question, not a rarity). 60 percent. **A5**: the 7 exits of `avoidsteer@2.5` on HELD27 lie in NEAR missions at a share at least that of `avoid@2.5`'s 2 (too few to test; the share only). 55 percent.

**What a result would not say.** A route edge is a property of the waypoints, not of the flown path; an exit in a far-from-the-wall mission would mean the vessel was carried or steered there, and a NEAR mission with no exit means the plan coped. 34 exits is a small count for a rate ratio. The 40 m line is mine, fixed before the measurement, and the 20 m band table is there to show how the answer moves with it.

## FOLLOW-UP 28 [SERIES B]: RESULT (the route audit, run ONCE 2026-12-09, post hoc, nothing flown; `node tools/ship/subAvoidRouteAudit.mjs`): **THE GATE STAYS CLOSED, and the NEAR class is empty: the exits are not a route-near-the-wall effect. FOLLOW-UP 28 is closed as an audit and the exit line is stopped**

300 missions of `avoid@2.5` (HELD22, 23, 25, 26, 27), 34 exits (the records reproduce: 34 of 300). **NEAR (route edge under 40 m) holds 0 missions**; all 300 are far, with 34 exits (11.3 percent). The gate (NEAR exit rate at least twice the rest, at least 10 exits in NEAR) cannot open on 0 exits. **The finding underneath:** the route edge of every mission lies between **40.1 m and 59.8 m**: the mission generator already places the start and the waypoints at least 40 m inside the region, so my registered 40 m line coincided with the generator's own margin and defined an empty class. This was not known when the line was fixed and is said here; the registered gate is read as registered and it is closed.

**Predictions scored.** A1 missed (the gate opens, 50 percent). A2 held (34 on 300, 97). A3 missed (18 or more exits in NEAR, 45). A4 missed (at least 20 percent NEAR, 60: it was 0). A5 held (the share of `avoidsteer@2.5`'s 7 HELD27 exits in NEAR missions, 0 of 7, is not below `avoid@2.5`'s, 0 of 2: it carries no information, both are 0).

**Post hoc, not the gate (labelled post hoc).** Splitting the 300 missions at the median route edge (46.5 m): 12 exits of 150 (8.0 percent) at or below it and 22 of 150 (14.7 percent) above. That is the opposite direction to a wall effect (missions whose route runs nearer the wall exit less often), and it is a small count (two-sided exact test p 0.10 on the 34 exits, not significant). The 5 DRIFT exits of FOLLOW-UP 27 have route edges 42.2 to 51.2 m, ordinary ones. By band, all 300 missions fall in the 40 to 60 m band.

**What this says.** The route does not force the vessel to the wall: no mission asks for it within 40 m, and the exits do not concentrate where the route is nearest. Four rounds (24 audits, 25, 26, 27) and this audit have looked for what makes `avoid@2.5` leave the region on about 11 percent of missions (34 of 300) and found no lever: the rule (25, 26), the plan's wall (27) and the route (28) are each ruled out as a cause the registered changes can reach. **The exit line is stopped.** What stays on the table and is not tried: the quiet-edge `avoidedge@2.5` of FOLLOW-UP 24 (unbuilt), and accepting the exits as the price of the collisions (pooled over the five sets `avoid@2.5` ended 235 complete, 26 collided, 34 left, 5 energy-out). **What this does NOT say:** one battery, ships told exactly, one family of missions with a 40 m generator margin; waypoints nearer the wall (a different mission generator) were never flown.

## FOLLOW-UP 29 [SERIES B]: THE QUIET-EDGE TRIGGER, BUILT AFTER ALL (nextRounds entry `nav-avoid-quiet-edge`; Keith, 2026-12-09: "the quiet-edge avoidedge@2.5 of FOLLOW-UP 24"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open, and what is different from FOLLOW-UP 24.** FOLLOW-UP 24 registered `avoidedge@2.5` behind a gate (QUIET-EDGE at least half of the 20 exits) that missed at 45 percent (9 QUIET-EDGE, 11 STUCK), so it was not built and no set was flown. It is built now on Keith's instruction, with **no gate**: this round is the unconditional test of the change, and it is said that the audit that registered it as the lever did not support it. Since then FOLLOW-UP 25 to 28 have ruled out the stuck rule, the plan's wall (40 m made it worse) and the route; the quiet class (exits with no stuck tick, the rule silent while the plan's arc runs out) is what is left, and it is where this trigger acts.

**The change (as FOLLOW-UP 24 registered it, unchanged).** A new module `brain/subAvoidEdgeMissionNav.mjs` (`subAvoidMissionNav` and `subAvoidNav` not edited; the loop written out again, as in FOLLOW-UP 27's module). The arm `avoidedge@2.5` is `avoid@2.5` with one added trigger: the rule also fires when the plan's own heading arc (from the current heading, at the rule's 3 m/s and 35 m radius) comes within `H.EDGE_EXTRA` (20 m) of the region's edge in the 25 s look (`conflictArc` with ships and statics off and the edge on, called), and then takes the first candidate offset whose arc clears the ships, the statics and the edge, in the rule's order, with FOLLOW-UP 13's least-bad fallback. Nothing else changes. **A caution registered in advance:** FOLLOW-UP 27 measured that the plan's arc leaves on most ticks near an exit; a trigger on that arc will fire far more often than the ship trigger, and FOLLOW-UP 27's 40 m wall (which squeezed free space) cost completions. This arm can do the same.

**Arms flown on HELD29, 4:** the uncapped reference, fixed **@2.5**, `avoid@2.5` (the reference of the comparison) and **`avoidedge@2.5`** (designated). **HELD29 = the first 60 missions placed over seeds 20,481 upward (240 flights), flown ONCE** (20,181 to 20,480 are spent). DEV: 30 missions from seed 1, flown once, a sanity run (the new trigger fires on at least one flight; otherwise amended and written here, the only amendment allowed). The study command is `tools/ship/subAvoidEdgeStudy.mjs`.

**Checks first (a failure: NOT WEIGHED).** The controls: `avoidedge@2.5`'s heading equals `avoid@2.5`'s on states where the plan's arc is clear of the edge (five fixtures), and the other arms are `subAvoidMissionNav`'s flights field for field on five DEV missions at 450 s. The rule: a state whose plan arc leaves the band and has no ship near fires the new trigger and takes a candidate whose arc is clear of the edge (a fixture); the old trigger alone leaves it quiet.

**The registered tests (60 missions), the designated arm against `avoid@2.5` on HELD29.**
* **C1 FEWER EXITS**: `avoidedge@2.5`'s left-the-region count is **at least 4 fewer** than `avoid@2.5`'s (FOLLOW-UP 24 registered 5; it is 4 here, as in FOLLOW-UP 25 to 27, because `avoid@2.5` leaves on about 7 of 60 and 5 fewer would be nearly all of them. Fixed now, before any flight).
* **C2 MORE MISSIONS**: it completes **at least 3 more** than `avoid@2.5`.
* **C3 THE COLLISIONS STAY GONE**: its collisions are **at most `avoid@2.5`'s plus 3**.
* **C4 THE BATTERY HOLDS**: energy-out on at most 3 of 60.
* **Verdict.** **SUPPORTED** iff C1 to C4; **PARTLY SUPPORTED** iff one to three; **NOT SUPPORTED** otherwise. C3 and C4 are no-harm tests. Read as in FOLLOW-UP 27: PARTLY SUPPORTED with C1 and C2 both failing is a **null change** if no mission differs in outcome from `avoid@2.5`, a **reshuffle** if some do.

**Reported beside it.** Outcome counts of every arm, the paired gained and lost (post hoc, exact sign test) against `avoid@2.5` and against fixed @2.5, the outcome transitions against `avoid@2.5`, the collisions by ship and berg, the rule's fires, turns and stuck with the new trigger's own count, median time, energy and path over chord, the same readings by chord, and `avoid@2.5` pooled over the six sets (all post hoc).

**Predictions, written before any code ran (scored held or missed, moving nothing).** **P1**: the controls and the rule checks hold. 85 percent. **P2**: C1 holds. 15 percent. **P3**: C2 holds. 15 percent. **P4**: C3 holds. 60 percent. **P5**: C4 holds. 80 percent. **P6**: the verdict is SUPPORTED. 3 percent. **P7**: the designated arm's collisions are higher than `avoid@2.5`'s. 45 percent. **P8**: its completions are fewer than `avoid@2.5`'s. 55 percent. **P9**: the round ends as a null change or a reshuffle (C1 and C2 both failing). 80 percent. **P10**: the new trigger fires on more than twice as many ticks as the old (the cost of a trigger on the plan's arc). 70 percent.

**What a result would not say.** One battery, ships told exactly, the rule's 3 m/s arcs and 35 m radius, a 20 m band that is the plan's own, one set of 60. A SUPPORTED reading is "this trigger cut the exits in 900 to 1,050 m missions", not "the edge is solved"; a failure closes this trigger, not the exits as a problem.

## FOLLOW-UP 29 [SERIES B]: DEV NOTE (written BEFORE HELD29 is flown; DEV is not a result and nothing registered above is changed)

**Gates.** `brain/subAvoidEdgeMissionNav-selfcheck.mjs` and `tools/ship/subAvoidEdgeStudy-selfcheck.mjs` pass; serial in-place mutation passes closed (module: 95 listed, 75 red of the 90 applied, the rest equivalent or not reached, said in its header; study: 102 listed, 93 red after rows, 2 equivalent left).

**DEV (30 missions from seed 1, 4 arms, flown once, about 4 min).** The controls held (20 flights). The new trigger fires (23,373 ticks beside the old rule's 59,620 fires), so the registered sanity condition holds and nothing is amended. Outcomes: reference 2 done, @2.5 17, **`avoid@2.5` 21 done, 6 collided, 3 left, 0 energy-out; `avoidedge@2.5` 16 done, 5 collided, 4 left, 9 energy-out**. Against `avoid@2.5`: 3 gained, 8 lost. The new trigger turns the boat so often (fires 59,620 against 30,598, turns 39,407 against 17,757) that 9 missions run the 1,200 s battery out with the goal unreached: the cost P10 and P8 named, on the first look. Exits went from 3 to 4, so C1 is not in sight on DEV.

**What this changes.** Nothing registered. The set is flown as registered. The DEV reading is a reason to expect P8 and P10 to hold and P4/P5 to be at risk (C4 allows 3 energy-out; DEV shows 9 of 30), and it is written here so the result is read against it.

## FOLLOW-UP 29 [SERIES B]: RESULT (HELD29 flown ONCE, 2026-12-09: 60 missions of 900 to 1,050 m from seed 20,481, no seed skipped, 4 arms, 240 flights, `brain/subAvoidEdgeHeld29.jsonl`, committed in the commit "HELD29 flights (240), read once" after the one reading): **PARTLY SUPPORTED by the registered rule: the exits are gone, and the battery is what the change spends**

| arm | done | energy-out | collided (ship, berg) | left | median t (s) | J/m |
|---|---|---|---|---|---|---|
| uncapped reference | 6 | 35 | 14 (12, 2) | 5 | 365 | 2746 |
| fixed @2.5 | 42 | 0 | 13 (10, 3) | 5 | 476 | 1956 |
| `avoid@2.5` | 44 | 0 | 9 (3, 6) | 7 | 476 | 2003 |
| **`avoidedge@2.5`** | 41 | **10** | 9 (3, 6) | **0** | 481 | 2011 |

**The registered tests, the designated arm against `avoid@2.5`.** **C1 FEWER EXITS holds** (0 against 7, 7 fewer, 4 asked). **C2 MORE MISSIONS fails** (41 against 44, 3 fewer, 3 more asked). **C3 THE COLLISIONS STAY GONE holds** (9 against 9, at most 12). **C4 THE BATTERY HOLDS fails** (energy-out on 10 of 60, at most 3 asked). **Verdict: PARTLY SUPPORTED** (two of four). C1 holds, so this is neither a null change nor a reshuffle in the sense registered (that reading is for C1 and C2 both failing).

**Checks first.** The controls held (20 flights: the other arms are `subAvoidMissionNav`'s flights, and the new arm with its trigger off is `avoid@2.5`'s) and the rule checks held; P1 held.

**Predictions scored.** P1 held (85). **P2 held** (C1, registered at 15 percent: the first lever of the exit line to cut the exits). P3 missed (C2, 15). P4 held (C3, 60). **P5 missed** (C4, 80: 10 energy-out against at most 3). P6 missed (SUPPORTED, 3). **P7 missed** (collisions higher than `avoid@2.5`'s, 45: equal, 9 and 9). **P8 held** (completions fewer, 55: 41 against 44). **P9 missed** (null change or reshuffle, 80: C1 held). **P10 missed** (the new trigger on more than twice the old trigger's ticks, 70: 41,902 new against 58,164 old). The DEV run (3 gained, 8 lost, 9 energy-out of 30) had shown the energy cost; it did not show that the exits would go.

**Post hoc, labelled (outcome transitions against `avoid@2.5`, 60 missions, 18 differ).** done to done 34; **done to energy-out 9**; **left to done 6**; left to energy-out 1; done to berg 1; berg to done 1; berg to berg 5; ship to ship 3. Paired by mission on completion: 7 gained, 10 lost (exact sign test p 0.629: not told apart); against fixed @2.5 12 gained, 13 lost. The rule fires 100,066 ticks against 49,880, turns 68,545 against 26,001, stuck 31,521 against 23,879 (the new trigger's own 41,902). By chord: the energy-out is on 6 of the 30 shorter and 4 of the 30 longer missions, the exits gone in both halves (3 and 4 before).

**Reading.** The quiet-edge trigger does what it was built for: all seven exits are gone, six of them now complete the mission. But it turns the boat more than twice as often, and nine missions that `avoid@2.5` completed (the median time 476 s) now run out the 1,200 s battery without the goal. Collisions did not move. So the exit line ends with a lever that works on its own count and loses on the battery: the exits traded for energy-out (7 for 10). One set, one battery, the 20 m band; this does not say the edge is solved, nor that a rate-limited or cheaper form of the trigger would not hold C4. Not registered here.

**`avoid@2.5` pooled over the six sets (post hoc, 360 missions: HELD22, 23, 25, 26, 27 and 29):** complete 279, collided 35, left 41, energy-out 5.

## FOLLOW-UP 30 [SERIES B]: THE CHEAPER QUIET-EDGE TRIGGER (nextRounds entry `nav-avoid-quiet-edge-cheap`; Keith, 2026-12-13: "register the cheaper quiet-edge trigger"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** FOLLOW-UP 29's `avoidedge@2.5` cut the exits from 7 to 0 on HELD29 and kept the collisions at 9, but ended energy-out on 10 of 60 and completed 41 against `avoid@2.5`'s 44. It fired the new trigger on 41,902 ticks beside the old rule's 58,164 and turned the boat 68,545 ticks against 26,001. The question here is whether a cheaper form keeps most of the exit saving and gives the battery back.

**Post hoc reading of HELD29 that shaped this registration (read before this registration, not a test, and said so).** The nine missions `avoid@2.5` completed and `avoidedge@2.5` ended energy-out (seeds 20486, 20488, 20498, 20510, 20518, 20528, 20532, 20537, 20539) all stop at 2 of 3 legs with a path of 1,459 to 1,487 m over 18,012 to 18,263 ticks, against `avoid@2.5`'s 1,065 to 1,316 m for the whole mission: they spend the last leg without reaching the goal. The new trigger fired on 1,148 to 2,752 of those ticks (6 to 15 percent), more than the 3.3 percent median of the completed missions. **The mechanism is not established.** The reading is a guess: the trigger's 20 m band is the plan's own band, wider than the region's edge itself, so a plan arc that merely brushes the band (not leaving the region) sends the boat off a heading that was fine, and a goal near the wall is approached from that edge of the band. The arm below tests that guess's cost-side only.

**The change.** A new module `brain/subAvoidEdgeCheapMissionNav.mjs` (built from `subAvoidEdgeMissionNav.mjs`; no earlier module edited). The arm **`avoidedge0@2.5`** is `avoidedge@2.5` with one difference: the new trigger and its candidate search test the plan's arc against **the region's edge itself (a band of 0 m)**, not 20 m inside it. It is done with `conflictArc`'s and `minClearArc`'s existing `region` argument, called with the region grown by `H.EDGE_EXTRA` on every side, so `subAvoidNav` is not edited. The old rule's own edge handling, the plan's ladder (edge band 20 m), the candidates' order, the least-bad fallback, the speed and the loop are unchanged.

**Arms flown on HELD30, 5:** the uncapped reference, fixed **@2.5**, **`avoid@2.5`** (the reference of the tests), **`avoidedge@2.5`** (FOLLOW-UP 29's, read beside it) and **`avoidedge0@2.5`** (designated). **HELD30 = the first 60 missions placed over seeds 20,541 upward (300 flights), flown ONCE** (20,181 to 20,540 are spent). DEV: 30 missions from seed 1, flown once, a sanity run (the new trigger fires on at least one flight; and `avoidedge0@2.5` fires on fewer ticks than `avoidedge@2.5` on DEV, a registered sanity condition; otherwise amended and written here, the only amendment allowed). The study command is `tools/ship/subAvoidEdgeCheapStudy.mjs`.

**Checks first (a failure: NOT WEIGHED).** The controls: `avoidedge0@2.5` with its trigger off is `avoid@2.5`'s flight, and the other four arms are the earlier modules' flights field for field on five DEV missions at 450 s. The rule: a state whose plan arc runs into the 20 m band but stays in the region does NOT fire the new trigger, and one whose arc leaves the region does (fixtures at the two sides of the band), the candidate it takes clears the region and the ships and statics.

**The registered tests (60 missions), the designated arm against `avoid@2.5` on HELD30.**
* **C1 FEWER EXITS**: `avoidedge0@2.5`'s left-the-region count is **at least 3 fewer** than `avoid@2.5`'s (3, not FOLLOW-UP 29's 4: a trigger that fires later is expected to save fewer).
* **C2 MORE MISSIONS**: it completes **at least 2 more** than `avoid@2.5`.
* **C3 THE COLLISIONS STAY GONE**: its collisions are **at most `avoid@2.5`'s plus 3**.
* **C4 THE BATTERY HOLDS**: energy-out on at most 3 of 60.
* **Verdict.** **SUPPORTED** iff C1 to C4; **PARTLY SUPPORTED** iff one to three; **NOT SUPPORTED** otherwise. C3 and C4 are no-harm tests. PARTLY SUPPORTED with C1 and C2 both failing is a **null change** if no mission differs in outcome from `avoid@2.5`, a **reshuffle** if some do.

**Reported beside it (not in the verdict).** Outcome counts of every arm, the paired gained and lost (post hoc, exact sign test) against `avoid@2.5`, against `avoidedge@2.5` and against fixed @2.5, outcome transitions against `avoid@2.5` and against `avoidedge@2.5`, collisions by ship and berg, the rule's fires, turns and stuck with each new trigger's own count, the same readings by chord, the final-leg path and legs of any energy-out mission (the post hoc mechanism check: do they stop at 2 of 3 legs again), and `avoid@2.5` pooled over seven sets (all post hoc).

**Predictions, written before any code ran (scored held or missed, moving nothing).** **P1**: the controls and the rule checks hold. 85 percent. **P2**: C1 holds. 40 percent. **P3**: C2 holds. 20 percent. **P4**: C3 holds. 60 percent. **P5**: C4 holds. 55 percent. **P6**: the verdict is SUPPORTED. 8 percent. **P7**: the designated arm's energy-out count is below `avoidedge@2.5`'s. 80 percent. **P8**: its left count lies between `avoidedge@2.5`'s and `avoid@2.5`'s, both ends inclusive. 60 percent. **P9**: the verdict is PARTLY SUPPORTED. 55 percent. **P10**: its new trigger fires on fewer than half of `avoidedge@2.5`'s ticks. 70 percent. **P11**: the round ends as a null change or a reshuffle (C1 and C2 both failing). 25 percent. **P12**: any energy-out mission of the designated arm stops at fewer than 3 legs. 75 percent.

**What a result would not say.** One battery, ships told exactly, a band of 0 m against 20 m (no other form of the cheaper trigger: not a rate limit, not a goal exemption), one set of 60. A failure closes this band, not the idea of a cheaper trigger; a SUPPORTED reading is "this trigger cut the exits without the battery cost in 900 to 1,050 m missions", not "the edge is solved". The mechanism in the post hoc paragraph is a guess until a registered check says otherwise.

## FOLLOW-UP 30 [SERIES B]: DEV NOTE (written BEFORE HELD30 is flown; DEV is not a result and nothing registered above is changed)

**Built.** `brain/subAvoidEdgeCheapMissionNav.mjs` (arm `avoidedge0@2.5`: the trigger and its candidate search test the plan's arc against the region grown by the 20 m band, so against the real edge; `subAvoidNav`, `subAvoidMissionNav` and `subAvoidEdgeMissionNav` not edited), its gate `brain/subAvoidEdgeCheapMissionNav-selfcheck.mjs` (fixtures at x = 350, where FOLLOW-UP 29's trigger fires and this one is quiet, and x = 380, where the arc leaves the region and it fires; golden flights), `tools/ship/subAvoidEdgeCheapStudy.mjs` with its gate (tests C1 to C4 at 3 fewer exits, 2 more done, collisions plus 3, at most 3 energy-out; predictions P1 to P12; the paired lines against `avoid@2.5` and `avoidedge@2.5`; how many missions differ; the energy-out missions' legs). Serial in-place mutation passes of the module and the study are run in separate worktrees; their results are written into the gates' headers when they end.

**One reading made at build time.** P12 is registered as "any energy-out mission of the designated arm stops at fewer than 3 legs", which every unfinished mission does. It is read, and gated, as: the designated arm has at least one energy-out mission and every one stops at 2 of 3 legs, the third unfinished, which is what FOLLOW-UP 29's nine did. Nothing else is changed.

**DEV (30 missions from seed 1, 5 arms, flown once; a sanity run, not a result).** The controls held (25 flights). The new trigger fires on 3,692 ticks against `avoidedge@2.5`'s 23,373, so the registered sanity condition holds and nothing is amended. Outcomes: reference 2 done, @2.5 17, `avoid@2.5` 21 done, 6 collided, 3 left; `avoidedge@2.5` 16 done, 9 energy-out, 5 collided, 0 left; **`avoidedge0@2.5` 23 done, 0 energy-out, 7 collided, 0 left**. It ended 3 of 30 missions differently from `avoid@2.5` (2 gained, 0 lost) and 10 differently from `avoidedge@2.5` (8 gained, 1 lost). Collisions went from 6 to 7 on DEV. On DEV the exits are gone and the battery is not spent; whether that holds on 60 fresh missions is what HELD30 weighs.

## FOLLOW-UP 30 [SERIES B]: RESULT (HELD30 flown ONCE, 2026-12-13: 60 missions of 900 to 1,050 m from seed 20,541, no seed skipped, 5 arms, 300 flights, `brain/subAvoidEdgeCheapHeld30.jsonl`, committed in the commit "HELD30 flights (300), read once" after the one reading): **SUPPORTED as registered: `avoidedge0@2.5` keeps most of the exit saving and the battery cost is gone**

| arm | done | energy-out | collided (ship, berg) | left | median t (s) | J/m |
|---|---|---|---|---|---|---|
| uncapped reference | 8 | 33 | 18 (15, 3) | 1 | 387 | 2728 |
| fixed @2.5 | 37 | 1 | 21 (18, 3) | 1 | 487 | 1954 |
| `avoid@2.5` | 45 | 3 | 6 (1, 5) | 6 | 496 | 2006 |
| `avoidedge@2.5` (FOLLOW-UP 29's) | 41 | 12 | 6 (1, 5) | 1 | 494 | 2015 |
| **`avoidedge0@2.5`** | **49** | **3** | **6 (1, 5)** | **2** | 490 | 2005 |

**The registered tests, the designated arm against `avoid@2.5`.** **C1 FEWER EXITS holds** (2 against 6, 4 fewer, 3 asked). **C2 MORE MISSIONS holds** (49 against 45, 4 more, 2 asked). **C3 THE COLLISIONS STAY GONE holds** (6 against 6). **C4 THE BATTERY HOLDS holds, at the line** (energy-out on 3 of 60, at most 3 asked). **Verdict: SUPPORTED.**

**Checks first.** The controls held (25 flights); P1 held.

**Predictions scored.** P1 held (85). **P2 held** (C1, 40). **P3 held** (C2, registered at 20 percent). P4 held (C3, 60). P5 held (C4, 55). **P6 held** (SUPPORTED, registered at 8 percent: the least likely reading registered happened). P7 held (energy-out below `avoidedge@2.5`'s: 3 against 12, 80). P8 held (left between: 2, between 1 and 6, 60). **P9 missed** (PARTLY SUPPORTED, 55: it is SUPPORTED). P10 held (the new trigger on fewer than half of `avoidedge@2.5`'s ticks: 6,349 against 36,481, 70). **P11 missed** (null change or reshuffle, 25: no). P12 held (every energy-out mission stops at 2 of 3 legs: 2, 2, 2, 75), read as gated: at least one energy-out mission and every one at 2 legs.

**Post hoc, labelled.** Against `avoid@2.5`, 6 of 60 missions end differently: **5 left to done** and **1 done to left** (seed 20581); nothing else moves. Paired on completion: 5 gained, 1 lost (exact sign test p 0.219: not told apart on completions alone); against `avoidedge@2.5`: 9 gained, 1 lost (p 0.021); against fixed @2.5: 16 gained, 4 lost (p 0.012). **The three energy-out missions are seeds 20562, 20571 and 20594, the same three that `avoid@2.5` ends energy-out**, so none is caused by the new trigger; `avoidedge@2.5` ended 12 energy-out on this set, including those three. The designated arm's new trigger fires on 6,349 ticks (7.7 percent of its 82,886 fires); the rule's turns are 49,032 against `avoid@2.5`'s 43,036 and `avoidedge@2.5`'s 73,410. The two exits left are seeds 20547 (also an `avoid@2.5` exit) and 20581 (new). By chord: exits 2 and 0 on the shorter and longer halves (`avoid@2.5` 2 and 4), energy-out 0 and 3 (the same as `avoid@2.5`'s). **`avoid@2.5` pooled over seven sets (420 missions):** complete 324, collided 41, left 47, energy-out 8.

**Reading.** The shallower band keeps the exit saving that FOLLOW-UP 29's trigger bought (5 of the 6 `avoid@2.5` exits are now completions) and does not spend the battery: the 9 missions that FOLLOW-UP 29's trigger ran out of battery on are completed here, and the energy-out count is `avoid@2.5`'s own. This is the guess FOLLOW-UP 30 registered as a guess (arcs that brush the 20 m band, not those that leave the region, turned the boat off good headings), now supported on its cost side and not shown to be the mechanism: the 9 energy-out missions of FOLLOW-UP 29 were not flown again under both bands on the same seeds here (HELD29 and HELD30 are different seeds). C4 holds at its line with `avoid@2.5`'s own three, so the arm is no worse than `avoid@2.5` on the battery, not better.

**What this does not say.** One battery, ships told exactly, one set of 60, one band (0 m); the completion gain over `avoid@2.5` is 5 gained to 1 lost and is not told apart by the sign test (p 0.219). The exit line (24 to 30) ends with `avoidedge0@2.5` as the arm that holds all four tests; whether it holds on another set is not tested, and FOLLOW-UP 23's lesson (a first win can fail to repeat) applies: a replication on seeds 20,601 and up is the natural next round, not registered here.

## FOLLOW-UP 31 [SERIES B]: DOES `avoidedge0@2.5` REPLICATE (nextRounds entry `nav-avoid-quiet-edge-cheap-replicate`; Keith, 2026-12-13: "Let's do the next round"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**Why.** FOLLOW-UP 30's `avoidedge0@2.5` held all four tests on one set of 60 (exits 2 against 6, done 49 against 45, collisions 6 against 6, energy-out 3 of 60 at the line), and it had been registered at 8 percent for SUPPORTED. FOLLOW-UP 11 and FOLLOW-UP 22 to 23 showed a first win in this series can fail to repeat, and the completion gain was 5 gained to 1 lost (p 0.219). This round flies the same arms and the same tests on fresh seeds, once, and asks whether it repeats. Nothing about the arm changes.

**The change.** None to any arm or module. The study command `tools/ship/subAvoidEdgeCheapStudy.mjs` gains one set, `held31` (60 missions from seed 20,601, written to `brain/subAvoidEdgeCheapHeld31.jsonl`), with its gate rows; `--write` for `held30` is unchanged and still refuses a second flight. The flight code, the arms (the uncapped reference, fixed @2.5, `avoid@2.5`, `avoidedge@2.5`, `avoidedge0@2.5`) and the thresholds are FOLLOW-UP 30's.

**Arms and set.** The five arms of FOLLOW-UP 30. **HELD31 = the first 60 missions placed over seeds 20,601 upward (300 flights), flown ONCE** (20,181 to 20,600 are spent). No DEV run: nothing it could change is open.

**Checks first (a failure: NOT WEIGHED).** FOLLOW-UP 30's: the controls (the other arms are the earlier modules' flights and `avoidedge0@2.5` with its trigger off is `avoid@2.5`'s, five DEV missions at 450 s).

**The registered tests (60 missions), the designated arm against `avoid@2.5` on HELD31, FOLLOW-UP 30's.** **C1** exits at least 3 fewer. **C2** at least 2 more completions. **C3** collisions at most `avoid@2.5`'s plus 3. **C4** energy-out on at most 3 of 60. **REPLICATES** iff C1 to C4 all hold; **PARTLY REPLICATES** iff one to three; **DOES NOT REPLICATE** otherwise. C3 and C4 are no-harm tests (C4 held on HELD30 at the line, with `avoid@2.5`'s own three missions, so a fourth energy-out here fails it).

**Reported beside it (not in the verdict).** Outcome counts of every arm; paired gained and lost (post hoc, exact sign test) against `avoid@2.5`, `avoidedge@2.5` and fixed @2.5; the missions that differ in outcome from `avoid@2.5` and their transitions; whether any energy-out mission of the designated arm is also `avoid@2.5`'s; and **the two sets pooled (120 missions, HELD30 and HELD31, post hoc)**: the designated arm against `avoid@2.5` on exits, completions and collisions, with the exact sign test on completions.

**Predictions, written before any code ran (scored held or missed, moving nothing).** **P1**: the controls hold. 85 percent. **P2**: C1 holds. 55 percent. **P3**: C2 holds. 40 percent. **P4**: C3 holds. 70 percent. **P5**: C4 holds. 60 percent. **P6**: REPLICATES (all four). 20 percent. **P7**: the designated arm's exits are fewer than `avoid@2.5`'s. 80 percent. **P8**: its completions are at least `avoid@2.5`'s. 75 percent. **P9**: its energy-out count is at most `avoid@2.5`'s plus 1. 70 percent. **P10**: its new trigger fires on fewer than half of `avoidedge@2.5`'s ticks. 85 percent. **P11**: pooled over the two sets, its exits are at least 5 fewer than `avoid@2.5`'s. 65 percent. **P12**: pooled, its completions beat `avoid@2.5`'s with the exact sign test below 0.05. 25 percent.

**What a result would not say.** Two sets of 60, one battery, ships told exactly, one band. REPLICATES says the four tests held twice, not that the arm is better for every mission; a failure says this set did not repeat them, and the pooled reading is post hoc and moves nothing registered.

## FOLLOW-UP 31 [SERIES B]: RESULT (HELD31 flown ONCE, 2026-12-13: 60 missions of 900 to 1,050 m from seed 20,601, no seed skipped, 5 arms, 300 flights, `brain/subAvoidEdgeCheapHeld31.jsonl`, committed in the commit "HELD31 flights (300), read once" after the one reading): **REPLICATES as registered: C1 to C4 all hold a second time**

| arm | done | energy-out | collided (ship, berg) | left | median t (s) | J/m |
|---|---|---|---|---|---|---|
| uncapped reference | 6 | 37 | 16 (13, 3) | 1 | 388 | 2749 |
| fixed @2.5 | 41 | 0 | 13 (12, 1) | 6 | 489 | 1963 |
| `avoid@2.5` | 47 | 1 | 3 (2, 1) | 9 | 489 | 2011 |
| `avoidedge@2.5` (FOLLOW-UP 29's) | 32 | 21 | 7 (2, 5) | 0 | 488 | 2028 |
| **`avoidedge0@2.5`** | **55** | **2** | **3 (1, 2)** | **0** | 497 | 2009 |

**The registered tests, the designated arm against `avoid@2.5`.** **C1 FEWER EXITS holds** (0 against 9, 9 fewer, 3 asked). **C2 MORE MISSIONS holds** (55 against 47, 8 more, 2 asked). **C3 THE COLLISIONS STAY GONE holds** (3 against 3). **C4 THE BATTERY HOLDS holds** (energy-out on 2 of 60, at most 3 asked). **Verdict: REPLICATES.**

**Checks first.** The controls held (25 flights); the other arms' flights are the earlier modules' own and `avoidedge0@2.5` with its trigger off is `avoid@2.5`'s.

**Predictions scored (all twelve held, each moving nothing).** P1 held (85). P2 held (C1, 55). P3 held (C2, 40). P4 held (C3, 70). P5 held (C4, 60). **P6 held** (REPLICATES, registered at 20 percent: the least likely of the readings that were weighed happened). P7 held (exits 0 against 9, 80). P8 held (done 55 against 47, 75). P9 held (energy-out 2 against 1 plus 1, at the line, 70). P10 held (the new trigger on 10,481 ticks against `avoidedge@2.5`'s 55,187, 85). P11 held (pooled exits 2 against 15, 13 fewer, 5 asked, 65). **P12 held** (pooled completions 104 against 92, 13 gained to 1 lost, exact sign test p 0.002, registered at 25 percent).

**Post hoc, labelled.** Against `avoid@2.5`, 10 of 60 missions end differently: **7 left to done** (20604, 20610, 20620, 20637, 20647, 20651, 20660), **1 collided to done** (20652), and two that go the wrong way: **20650 left to collided** and **20657 left to energy-out** (it finishes 2 of 3 legs). Paired on completion: 8 gained, 0 lost (p 0.008); against `avoidedge@2.5`: 23 gained, 0 lost (p below 0.001; its 19 energy-out missions among them become completions and 4 collisions become completions); against fixed @2.5: 16 gained, 2 lost (p 0.001). The two energy-out missions are seeds 20617 (0 legs; also `avoid@2.5`'s only energy-out) and 20657 (2 legs; new, an `avoid@2.5` exit); so one of the two is not caused by the new trigger and one is a mission it rescued from the edge and then ran out of battery on, the pattern FOLLOW-UP 29 saw at scale. The rule's turns 40,080 against `avoid@2.5`'s 28,510 and `avoidedge@2.5`'s 78,808 (more than `avoid@2.5`: the cost of the rule firing more). **Pooled over HELD30 and HELD31 (120 missions, post hoc):** exits 2 against `avoid@2.5`'s 15; completions 104 against 92 (13 gained, 1 lost, p 0.002); collisions 9 against 9; energy-out 5 against 4 (3 and 2 against 3 and 1). **`avoid@2.5` pooled over eight sets (480 missions):** complete 371, collided 44, left 56, energy-out 9.

**Reading.** The cheaper trigger repeats on fresh seeds: it ends no mission by leaving the region (0 of 60, against 9), completes 8 more than `avoid@2.5` and has the same 3 collisions, on 2 energy-out missions, one of them `avoid@2.5`'s own. Across the two sets nearly all of the exit saving turns into completions (13 gained, 1 lost), which is the first reading in this line where a first win has repeated with the paired test also clear. The cost side holds: the new trigger fires on about a fifth of `avoidedge@2.5`'s ticks (10,481 against 55,187) and the battery count stays at the line rather than the 21 that `avoidedge@2.5` ran here. The mechanism FOLLOW-UP 30 guessed (arcs brushing the 20 m band turned the boat off good headings) is still not shown; two missions went the wrong way (20650 left to collided, 20657 left to energy-out), which is a trade each way and not a cost of zero.

**What this does not say.** Two sets of 60 (120 missions), one battery, ships told exactly, one band (0 m); REPLICATES says all four tests held twice, not that the arm is better on every mission. The pooled reading is post hoc. No test here moves the designated arm's status or `avoid@2.5`'s place as the default (`DESIGNATED`); that is a call for a later round.

## FOLLOW-UP 32 [SERIES B]: SHOULD `avoidedge0@2.5` BE THE DESIGNATED ARM (nextRounds entry `nav-avoid-quiet-edge-cheap-promote`; Keith, 2026-12-13: "Register promotion"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**Why.** `avoidedge0@2.5` held C1 to C4 on HELD30 and again on HELD31 (FOLLOW-UP 30 and 31): pooled over the 120 missions its exits are 2 against `avoid@2.5`'s 15 and its completions 104 against 92 (13 gained, 1 lost, p 0.002), collisions 9 against 9. `avoid@2.5` is still `DESIGNATED` (`brain/subAvoidMissionNav.mjs`). Two replications read after the fact are evidence for it, not a decision; this round asks the promotion question on a third set, flown once, with a registered rule that decides.

**The change.** None to any arm or module. The study command `tools/ship/subAvoidEdgeCheapStudy.mjs` gains one set, `held32` (60 missions from seed 20,661, written to `brain/subAvoidEdgeCheapHeld32.jsonl`), a `judge32` and its gate rows, serially sabotaged as before. The five arms and the controls are FOLLOW-UP 31's. No DEV run. **Promotion itself (changing which arm is `DESIGNATED`, with its own gate rows) is NOT part of this round**: it is a separate change made only if the verdict below is PROMOTE, and is registered as its own step.

**Set.** **HELD32 = the first 60 missions placed over seeds 20,661 upward (300 flights), flown ONCE** (20,181 to 20,660 are spent).

**Checks first (a failure: NOT WEIGHED).** FOLLOW-UP 31's controls.

**The registered tests, the designated-to-be arm against `avoid@2.5`.** **D1** on HELD32 exits at least 3 fewer. **D2** on HELD32 at least 2 more completions. **D3** on HELD32 collisions at most `avoid@2.5`'s plus 3. **D4** on HELD32 energy-out on at most 3 of 60. **D5** pooled over HELD30, HELD31 and HELD32 (180 missions): completions gained exceed completions lost by the exact sign test at p below 0.01, AND pooled collisions at most `avoid@2.5`'s plus 3. **PROMOTE** iff D1 to D5 all hold; **HOLD** (keep `avoid@2.5`) iff D5 holds and one to three of D1 to D4 fail; **DO NOT PROMOTE** otherwise. D3 and D4 are no-harm tests.

**Reported beside it (not in the verdict).** Outcome counts of every arm; paired gained and lost against `avoid@2.5`, `avoidedge@2.5` and fixed @2.5; the missions that differ from `avoid@2.5` and their transitions (named, including any that go the wrong way); energy-out seeds and whether they are also `avoid@2.5`'s; the three sets pooled for exits, collisions and energy-out; `avoid@2.5` pooled over nine sets.

**Predictions, written before any code ran (scored held or missed, moving nothing).** **P1**: the controls hold. 85 percent. **P2**: D1 holds. 60 percent. **P3**: D2 holds. 65 percent. **P4**: D3 holds. 75 percent. **P5**: D4 holds. 70 percent. **P6**: PROMOTE. 30 percent. **P7**: D5 holds. 85 percent. **P8**: its exits on HELD32 are fewer than `avoid@2.5`'s. 85 percent. **P9**: its completions are at least `avoid@2.5`'s. 80 percent. **P10**: at least one of its missions goes from `avoid@2.5`'s completion to something else (a loss). 35 percent. **P11**: pooled energy-out (three sets) is at most `avoid@2.5`'s plus 2. 60 percent. **P12**: its new trigger fires on fewer than a fifth of `avoidedge@2.5`'s ticks. 55 percent.

**What a result would not say.** Three sets of 60, one battery, ships told exactly, one band (0 m), seeds from one generator. PROMOTE says the rule was met, not that the arm is better for every mission or on other batteries or traffic; HOLD and DO NOT PROMOTE leave `avoid@2.5` in place and close nothing about the arm.

## FOLLOW-UP 32 [SERIES B]: RESULT (HELD32 flown ONCE, 2026-12-13: 60 missions of 900 to 1,050 m from seed 20,661, no seed skipped, 5 arms, 300 flights, `brain/subAvoidEdgeCheapHeld32.jsonl`, committed in the commit "HELD32 flights (300), read once" after the one reading): **PROMOTE as registered: D1 to D5 all hold, D1 at its line**

| arm | done | energy-out | collided (ship, berg) | left | median t (s) | J/m |
|---|---|---|---|---|---|---|
| uncapped reference | 9 | 29 | 17 (11, 6) | 5 | 387 | 2728 |
| fixed @2.5 | 41 | 1 | 12 (10, 2) | 6 | 476 | 1960 |
| `avoid@2.5` | 45 | 2 | 7 (4, 3) | 6 | 497 | 2007 |
| `avoidedge@2.5` (FOLLOW-UP 29's) | 33 | 21 | 6 (3, 3) | 0 | 505 | 2027 |
| **`avoidedge0@2.5`** | **49** | **1** | **7 (4, 3)** | **3** | 498 | 2005 |

**The registered tests, the designated-to-be arm against `avoid@2.5`.** **D1 FEWER EXITS holds, at its line** (3 against 6, 3 fewer, 3 asked). **D2 MORE MISSIONS holds** (49 against 45, 4 more, 2 asked). **D3 THE COLLISIONS STAY GONE holds** (7 against 7). **D4 THE BATTERY HOLDS holds** (energy-out on 1 of 60, at most 3 asked). **D5 THE THREE SETS POOLED holds** (completions 153 against 137, 17 gained to 1 lost, exact sign test p 0.0001, below 0.01; collisions 16 against 16). **Verdict: PROMOTE.**

**Checks first.** The controls held (25 flights).

**Predictions scored.** P1 held (85). P2 held (D1, 60). P3 held (D2, 65). P4 held (D3, 75). P5 held (D4, 70). **P6 held** (PROMOTE, registered at 30 percent). P7 held (D5, 85). P8 held (exits 3 against 6, 85). P9 held (done 49 against 45, 80). **P10 missed** (at least one completion lost against `avoid@2.5`, 35: none lost, 4 gained to 0). P11 held (pooled energy-out 6 against 6, at most plus 2, 60). P12 held (the new trigger on 8,746 ticks against `avoidedge@2.5`'s 57,362, under a fifth, 55).

**Post hoc, labelled.** Against `avoid@2.5`, 5 of 60 missions end differently: **4 left to done** (20684, 20696, 20699, 20711) and **1 energy-out to left** (20719, an `avoid@2.5` energy-out the new arm does not finish either, ending outside the region instead). Paired on completion: 4 gained, 0 lost (p 0.125); against `avoidedge@2.5`: 18 gained, 2 lost (p below 0.001); against fixed @2.5: 14 gained, 6 lost (p 0.115). The one energy-out mission is seed 20693, also `avoid@2.5`'s (stops at 2 of 3 legs, path 1,485 m); `avoid@2.5` has 20693 and 20719. Three exits remain (20674, 20679, 20719; the first two are `avoid@2.5` exits). The rule's turns are 42,277 against `avoid@2.5`'s 35,174 and `avoidedge@2.5`'s 86,478. **Pooled over HELD30, HELD31 and HELD32 (180 missions):** exits 5 against 21, completions 153 against 137 (17 gained, 1 lost), collisions 16 against 16, energy-out 6 against 6. **`avoid@2.5` pooled over nine sets (540 missions):** complete 416, collided 51, left 62, energy-out 11.

**Reading.** On a third set the cheaper trigger again ends fewer missions outside the region and completes more, with the same collisions and no more energy-out than `avoid@2.5`; over 180 missions it has gained 17 completions and lost 1, and the 5 missions it did not rescue and the two that went the wrong way earlier (20650, 20657) are the cost side of the trade. The registered rule is met. D1 passed at exactly its line (3 fewer), so the exit saving on this set is the smallest of the three (HELD30 4, HELD31 9, HELD32 3), though in the same direction each time and never negative.

**What this does not say.** Three sets of 60, one battery, ships told exactly, one band (0 m), seeds from one generator; PROMOTE says the registered rule was met, not that the arm is better on every mission, on other batteries or in other traffic. **Nothing has been promoted yet**: `DESIGNATED` in `brain/subAvoidMissionNav.mjs` is still `avoid@2.5`. Changing it is a separate step with its own gate rows, registered as `nav-avoid-designate-quiet-edge-cheap`.

## FOLLOW-UP 33 [SERIES B]: DESIGNATE `avoidedge0@2.5` AS THE STANDING ARM (nextRounds entry `nav-avoid-designate-quiet-edge-cheap`; Keith, 2026-12-14: "register the designation change"; REGISTERED BEFORE ANY CODE FOR IT)

**Why.** FOLLOW-UP 32's registered rule returned PROMOTE: on HELD32 D1 to D5 held and over HELD30 to HELD32 (180 missions) the arm completed 153 against `avoid@2.5`'s 137 (17 gained, 1 lost, p 0.0001) with collisions 16 against 16 and energy-out 6 against 6. `avoid@2.5` is still the standing arm. **What "designated" is in this tree, found by search before registering:** `DESIGNATED` is a per-module constant of each round's flight module (`brain/subAvoidMissionNav.mjs`'s is `avoid@2.5`; `brain/subAvoidEdgeMissionNav.mjs`'s `avoidedge@2.5`; `brain/subAvoidEdgeCheapMissionNav.mjs`'s already `avoidedge0@2.5`), read only by that round's study, audits and gates (about 60 gates assert their own module's value). **Nothing in `main.js`, the autopilot or any runtime file imports these modules**: the series is a study line, so there is no live default to switch. Changing `subAvoidMissionNav.mjs`'s constant would rewrite the history of FOLLOW-UP 22 to 31 and turn their gates red, and is NOT proposed.

**The change.** One new small module, `brain/subStandingNav.mjs` (with its gate `brain/subStandingNav-selfcheck.mjs`), exporting `STANDING = "avoidedge0@2.5"` (read from `subAvoidEdgeCheapMissionNav.DESIGNATED`, not retyped), `PREVIOUS = "avoid@2.5"`, `ARMS` (the standing arm, the previous one and the fixed @2.5 and the uncapped reference, the comparators later rounds will need) and `flyStanding(pilot, mission, opts)` (delegating to `subAvoidEdgeCheapMissionNav.flyArm` with the standing arm). Later rounds' comparison baseline (the "avoid@2.5" every FOLLOW-UP since 22 tested against) is then `STANDING`, and the series' handoff states it. **No flight code, no historical constant, no study command and no seed changes.** No HELD set is flown; no seeds are spent (fresh seeds stay 20,721).

**The registered tests (gates, not flights).** **G1** `STANDING` equals the cheap module's `DESIGNATED` and the string `avoidedge0@2.5`, and differs from `PREVIOUS`; the module imports it, not a copy. **G2** `flyStanding` is the cheap module's `flyArm` for the standing arm field for field on 5 DEV missions at 450 s, and with its trigger off (`trigger: false`) is `avoid@2.5`'s flight (`PREVIOUS`) field for field. **G3** three HELD32 flights are reproduced exactly from `brain/subAvoidEdgeCheapHeld32.jsonl` (status, legs, ticks, path, fires, edgeFires) at the full 1,200 s limit: seeds 20,661, 20,693 and 20,719 (an energy-out and an exit among them). **G4** every earlier module keeps its own `DESIGNATED` (`avoid@2.5`, `avoidedge@2.5`, `avoidedge0@2.5` and the rest) and the gates of `subAvoidMissionNav`, `subAvoidEdgeMissionNav`, `subAvoidEdgeCheapMissionNav` and the three study gates still pass after the change. **G5** nothing outside `tools/`, `brain/` study files and the series' notes imports the new module (the orphan census: it has a caller that is not a gate, the way the gate's header for new tools asks: an export-free command `tools/ship/takeStanding.mjs` that prints the standing arm and flies one mission). **Verdict: DONE iff G1 to G5 hold**, else NOT DONE and the failing test is named; a serial mutation pass with its log in the gate header precedes the first run, as in every round.

**Predictions, written before any code ran (scored held or missed, moving nothing).** **P1**: G1 holds first run. 90 percent. **P2**: G2 holds first run. 80 percent. **P3**: G3 holds first run (the HELD32 file reproduces exactly). 85 percent. **P4**: G4 holds first run. 90 percent. **P5**: G5 holds first run (no census complaint). 60 percent. **P6**: DONE on the first run of all five. 40 percent. **P7**: the serial mutation pass leaves no survivor after one round of closing rows. 70 percent. **P8**: the pass lists at least 25 mutants. 70 percent.

**What this would not say.** That `avoidedge0@2.5` is better in traffic, batteries or bands not flown; it records that the registered rule (FOLLOW-UP 32) was met and gives later rounds one name for their baseline. A later round that finds the arm worse somewhere changes `STANDING` back through its own registration.

## FOLLOW-UP 33 [SERIES B]: RESULT (built and gated 2026-12-14; no flights, no seeds spent): **DONE as registered: `avoidedge0@2.5` is the standing arm, G1 to G5 all hold on the first run**

`brain/subStandingNav.mjs` (`STANDING`, read from `subAvoidEdgeCheapMissionNav.DESIGNATED`; `PREVIOUS = avoid@2.5`; `ARMS`; `flyStanding`), its gate `brain/subStandingNav-selfcheck.mjs` and the export-free command `tools/ship/takeStanding.mjs` (prints the standing arm; `--fly` flies one DEV mission, which reads seed 1, 450 s: collided, tick 1,737, fires 11, the golden flight of the cheap module's gate).

**The registered tests.** **G1 holds** (the constants, and the source does not retype the arm's name). **G2 holds** (`flyStanding` equals the cheap module's flight field for field on 5 DEV missions at 450 s; with the trigger off it equals `avoid@2.5`'s; the standing arm differs from `avoid@2.5` on at least one of the five). **G3 holds** (HELD32 seeds 20,661 complete, 20,693 energy-out and 20,719 left reproduced exactly at the full limit: status, legs, ticks, path, fires, edgeFires). **G4 holds** (the three modules keep `avoid@2.5`, `avoidedge@2.5` and `avoidedge0@2.5` as their own `DESIGNATED`; the gates of the three modules and three study commands pass). **G5 holds** (the only importers are the command and the gate; no runtime file imports the module; the command has no exports). **Verdict: DONE.**

**Predictions scored.** P1 held (90). P2 held (80). P3 held (85). P4 held (90). P5 held (60). **P6 held** (DONE on the first run of all five, 40). **P7 missed** (70: after closing rows one mutant is still left, `seconds: 450` to 300 in the command, which is EQUIVALENT on the one DEV mission because it collides at tick 1,737 before 300 s; said plainly). **P8 missed** (70: 21 mutants were listed, not 25).

**Sabotage.** `subStandingNav.mjs` 12 listed, 12 red; `takeStanding.mjs` 9 listed, 7 red, 2 survived: the equivalent one above, and `--fly` always on, closed by a row running the command without the flag and re-run RED (1 of 1). Logged in the gate's header.

**What this does not say.** It records that FOLLOW-UP 32's registered rule was met and gives later rounds one name for their baseline; nothing about batteries, traffic or bands not flown. Nothing at runtime consumes it, as registered. Later rounds compare against `STANDING`; a round that finds it worse changes it through its own registration.

## FOLLOW-UP 6: GIVE WAY, AND A WAY OUT OF THE EDGE BAND (Keith, 2026-11-16: "lets do all 3 next steps", the third being `nav-traffic-avoid-not-slow`; REGISTERED 2026-11-16, before any code and before any of its seeds was flown)

**Why.** HELD5 left two failures in the traffic kind: 14 collisions with ships that a 2 m/s slow-down did not prevent, and 4 exits, which the diagnosis above traced to a vessel standing inside the blocked edge band with no route from its own cell. This round adds one fix for each and flies them alone and together.

**The two options (new, in a new module; `brain/subHardNav.mjs` is not edited).**
- **`+free`:** when a plan is rebuilt, the cells within OWN_CLEAR (15 m) of the vessel are freed of the EDGE as well as of shapes, so a route always starts where the vessel is; and while the vessel's own cell is in the blocked edge band of the plan in force, its speed target is YIELD_SPEED (2.0 m/s).
- **`+giveway`:** when `shipConflict` fires (the same test `+yield` uses: a ship within r + half-hull + 20 m in the next 30 s, the vessel holding heading and speed), the vessel steers instead of only slowing: of the headings within +-90 deg of the plan's target heading, in 5 deg steps, nearest the target first (a tie to the turn to starboard, that is to the smaller heading), it takes the first whose straight run at its present speed for the next 30 s keeps every ship farther than r + half-hull + 20 m and every point at least half-hull + 3 m inside the region. If none does, it keeps the plan's heading and slows to 2.0 m/s, as `+yield` does. No constant is chosen on data.

**Arms (hard-traffic, ships holding course and speed):** `ref` = `any+predict+edge+yield` (HELD5's designated arm, flown by a copy of `flyHard` that the gate holds equal to it bit for bit with both options off); `ref+free`; `ref+giveway`; **`ref+free+giveway` (designated)**.

**The set:** **HELD78 = hard-traffic seeds 7501 to 7560**, no navigation set uses them, flown ONCE after the options, the command and their gates are sabotaged. DEV (seeds 1 to 30) is flown once as a sanity run and is not a result. Every flight is flown under the engine's default orientation step (RK4); nothing here is read against a first-order record.

**Checks (a failure: the verdict is NOT WEIGHED):** with both options off the copy equals `flyHard` on every DEV flight (status, ticks, path, minimum clearance); every arm flies the same 60 scenarios; each option changes at least one HELD78 flight.

**The rule (FOLLOW-UP 5's, unchanged in form).** SUPPORTED iff the designated arm reaches **at least 48 of 60**, **no flight leaves the region**, its **ship collisions are at most half the reference's**, and it **gains at least 5 flights net over `ref` with an exact two-sided sign test p <= 0.10** on the discordant flights. PARTLY SUPPORTED iff only the gain bar holds; NOT SUPPORTED otherwise. Reported, not weighed: each single option against `ref` the same way, median arrival time, path over chord, minimum clearance.

**Expectations, written before any flight.** `+free` alone leaves no exit: about 70 percent. `+giveway` alone halves the ship collisions: about 40. The designated arm reaches 48 of 60: about 25; gains 5 net at p <= 0.10: about 45; the verdict SUPPORTED about 20, PARTLY about 30, NOT about 50.

**What will be built:** `brain/subGiveWay.mjs` (the flight copy and the two options), `tools/ship/subGiveWayStudy.mjs` (DEV, HELD78, the report), gates for both with mutation passes; then HELD78 once.

## RESULT OF FOLLOW-UP 6 (2026-11-16; `node tools/ship/subGiveWayStudy.mjs --set held78 --write`, HELD78 = hard-traffic seeds 7501 to 7560, read once; 240 flights in `brain/subGiveWayHeld78.jsonl`): **NOT SUPPORTED.**

The options and the command were gated and sabotaged first (22 mutants, all red by name, seven only after a row each; logged in the gate's header); six DEV flights were flown while building, as a smoke run, and DEV was flown once more as the registered sanity run (designated 21 of 30 against the reference's 20, not a result). All three checks passed.

| arm | reached | collided (with a ship) | left | timeout | median time (s) | path / chord | median min clearance (m) |
|---|---|---|---|---|---|---|---|
| ref (`any+predict+edge+yield`) | 44 / 60 | 14 (13) | 1 | 1 | 163.4 | 1.13 | 14.02 |
| ref+free | 45 / 60 | 14 (13) | **0** | 1 | 164.0 | 1.13 | 14.02 |
| ref+giveway | 45 / 60 | 11 (**9**) | **4** | 0 | 162.9 | 1.18 | 19.38 |
| **ref+free+giveway** | **45 / 60** | 10 (8) | 4 | 1 | 162.9 | 1.18 | 19.38 |

**Verdict.** 48 of 60: MISSED (45). No exit: MISSED (4). Ship collisions at most half the reference's: MISSED (8 against 13). Net gain of 5 at p <= 0.10: MISSED (7 gained, 6 lost, net 1, exact sign p 1.0). By the registered rule, NOT SUPPORTED.

**Against the expectations (written first).** `+free` alone leaves no exit, about 70: **held** (0 against the reference's 1). `+giveway` alone halves the ship collisions, about 40: **no** (13 to 9). The designated arm reaches 48, about 25: no. Net 5 at p <= 0.10, about 45: no. NOT SUPPORTED, about 50: it came.

**What this says.** `+free` does what the diagnosis said it would and nothing else: the one exit it could see is gone, and no flight changed otherwise. `+giveway` moves the failures rather than removing them: it steers clear of four ships (13 to 9 ship collisions, minimum clearance 14 m to 19 m) and in doing so takes four flights out of the region, although every heading it chooses keeps a straight 30 s run 7 m inside. Why a run that is checked to stay inside still ends outside is NOT traced; the turn back after giving way (about 35 m at cruise) is the first suspect, and it is a guess. `+free` does not save them: it slows the vessel in the band but cannot shorten the turn. **Traffic is still not fixed**: on fresh ships the reference itself reached 44 of 60, the best arm 45.

**What it leaves open (`nav-traffic-avoid-not-slow` stays OPEN).** A give-way that checks the turn back into the plan as well as the straight run, or that gives way only while the run back is clear; the one timeout per arm; a stop, which this vessel cannot do (its authority falls with speed).

## WHY THE HELD78 GIVE-WAY EXITS LEFT THE REGION (2026-11-17; post hoc, a diagnosis of recorded flights, NOT a registered result; part 1 of FOLLOW-UP 7)

FOLLOW-UP 6 named "the turn back after giving way" as the first suspect and said it was a guess. **It is mostly wrong.** Re-flying the four `ref+giveway` exits (seeds 7503, 7539, 7552, 7553) with a pilot that logs every tick, and the reference's own exit (7553):

* In three of the four, the last ship conflict ended **90 to 236 s before the exit**, with the vessel 60 to 75 m from the edge. Giving way changed WHERE the vessel was; it did not take it out. Only 7539 exits within 16 s of an episode, 12.8 m from the edge.
* What takes them out is a **reversal of the plan near the edge**. About 50 m from the edge and heading toward it, a replan flips the target heading by about 180 degrees (7503 at 235 s: heading 51, target -129; the reference on 7553 at 199 s: heading -69, target 135). The autopilot takes the half-turn the short way. At about 180 degrees that is an accident of sign, and in all the traced cases it was the way that **sweeps through the heading pointing straight at the edge**. The plan then changes its mind mid-turn (7503: -135 to -23; 7553: 135 to 40) and the vessel turns back, too late.
* **The turn, measured** (the PD autopilot on the explorer model at cruise, a target held 90 degrees ahead of the heading): 180 degrees in about 28 s; advance 32 m at 90 degrees; transfer 47 m at 180. A vessel 50 m from the edge and heading toward it has room only if it turns AWAY. In the traces the turns ran slower than this clean one (about 2 to 3 degrees a second against 6.4) while the plan kept moving.

`+giveway` makes this more likely because it moves the vessel off the plan's line. The reference does it too (its one HELD78 exit is this). `+free` slows the vessel in the band but does not choose the direction of the turn.

## FOLLOW-UP 7: A TURN THAT CHECKS ITS OWN SWEEP (Keith, 2026-11-17: "Let's do all the next sandbox rounds, smallest first"; the backlog's FOLLOW-UP 7 of `nav-traffic-avoid-not-slow`; REGISTERED 2026-11-17, BEFORE ANY CODE FOR IT AND BEFORE ANY OF ITS SEEDS IS FLOWN)

**The option, `+sweep`.** It sits between the plan and the autopilot and acts on the final target, after give-way and `+free`. When the target heading is more than 90 degrees from the vessel's heading, it predicts the path of the turn in each direction. The prediction uses a table of the vessel's own measured turn: the displacement every 5 degrees of a turn led 90 degrees ahead at cruise, measured from the model at load, not assumed. It rotates the table to the vessel's heading, mirrors it for the direction, and runs it up to the angle that direction needs (capped at 180). A direction is **inside** if every predicted point is at least HULL_HALF + 3 + SWEEP_PAD (10 m) from every edge of the region. If the autopilot's own (shortest) direction is inside, nothing changes. If it is not and the other direction is, the option **commands the heading 90 degrees ahead of the vessel in the other direction**, and keeps that direction (a latch) until the vessel is within 90 degrees of the target. If neither is inside, nothing changes. SWEEP_PAD = 10 m is fixed here, not tuned: the traced turns were slower than the clean one.

**The arms** (hard-traffic, `any+predict+edge+yield` underneath, `brain/subGiveWay.mjs`'s flight unchanged): `ref`; `ref+sweep` (reported); `ref+free+giveway` (FOLLOW-UP 6's designated arm, reported); **`ref+free+giveway+sweep` (designated)**.

**The set.** HELD79 = hard-traffic seeds 7601 to 7660, flown ONCE; spent by no navigation module. DEV (seeds 1 to 30) is flown first as a sanity run and is not a result. HELD78 will also be flown with the new arms as a labelled POST HOC check of the diagnosis. It is not a result: its exits chose the fix.

**The registered test.** The designated arm against `ref`, paired by seed:
* **SUPPORTED** iff (1) no flight leaves the region, (2) net gain >= 5 at an exact two-sided sign p <= 0.10, and (3) ship collisions no more than `ref`'s.
* **PARTLY SUPPORTED** iff no flight leaves the region and the gain bar is missed.
* **NOT SUPPORTED** otherwise.
Reported beside it: the designated arm against `ref+free+giveway` (what the sweep adds to FOLLOW-UP 6's arm), `ref+sweep` against `ref`, and how many flights the sweep changed (ticks overridden per arm).

**Checks (a failure: NOT WEIGHED).** (1) THE COPY: with the sweep off, the arms reproduce FOLLOW-UP 6's stored HELD78 flights on its first five seeds (status, ticks, path). (2) THE TABLE IS THE MODEL'S: the table's 90-degree advance is 25 to 40 m, its 180-degree transfer is 40 to 55 m (the measurement above), and the two directions mirror each other. (3) SAME SCENARIOS. (4) THE SWEEP BITES: it overrides at least one tick on the set.

**Expectations, written before any seed is flown.** E1 the designated arm has no exit: about 55 percent. Exits are about 1 in 15 flights on this kind, and the sweep cannot help a vessel whose both directions are out. E2 SUPPORTED: about 20 percent, because the gain bar needs 5 net and exits were at most 4 of 60. E3 PARTLY SUPPORTED: about 35 percent. E4 the sweep overrides fewer than 2 percent of ticks: about 80 percent. E5 `ref+sweep` reaches at least as many as `ref`: about 70 percent.

**What a result would not say.** The table is the clean turn of one hull at cruise. The region's edge is a hard wall here and the islands are not in the check (only the edge is), so a sweep could steer into an island. The verdict is about exits on hard-traffic.

### CORRECTION TO THE DIAGNOSIS AND TO FOLLOW-UP 7's REGISTRATION (2026-11-17, while building its gate, BEFORE ANY HELD79 SEED IS FLOWN; the option, the arms, the set, the test, the bars and SWEEP_PAD are UNCHANGED)

**My trace scripts counted time as ticks x 0.1 s. The model's tick is 1/30 s**, so every time in the diagnosis above is three times too large. The gate found it: a flight of 3310 ticks cannot be 331 s long when a flight is capped at 260 s. Corrected:
* The last ship conflict ended **10 to 79 s** before the exit in the three late cases (not 90 to 236), and 7539 exits **5 s** after its episode (not 16).
* 7503's reversal is at **78 s** (not 235); the reference's on 7553 at **66 s** (not 199).
* **"In the traces the turns ran slower than the clean one" is WRONG.** 7503 turned 67 degrees in 11.7 s, about 5.7 degrees a second, near the clean turn's 6.4. That sentence was SWEEP_PAD's stated reason. SWEEP_PAD stays 10 m as registered, as a fixed allowance for the plan moving during the turn and for the vessel not starting the turn at cruise. It has no measured basis, which is what "not tuned" already said.
* The mechanism is unchanged and was read from positions and headings, not times: a reversal of the plan about 50 m from the edge, the short way sweeping through the heading at the edge, the plan changing its mind mid-turn.

The turn table and the 28 s, 32 m and 47 m of the turn measurement were computed with the model's own tick and are right. The module's gate now checks a real 180-degree turn of the model against the table at every 5 degrees (worst 0.000 m).

## RESULT OF FOLLOW-UP 7 (2026-11-17; `node tools/ship/subTurnSweepStudy.mjs --set held79 --write`, HELD79 = hard-traffic seeds 7601 to 7660, read once; 240 flights in `brain/subTurnSweepHeld79.jsonl`): **PARTLY SUPPORTED.**

The module, the study and both gates were committed and sabotaged first (dfe83ca0; 23 mutants logged; one of them exposed the time-scale error corrected above). DEV was flown once as the sanity run (no exit in any arm; PARTLY SUPPORTED on 30, not a result). HELD78 was flown as the labelled post hoc check (the designated arm's exits 4 to 1, the reference's 1 to 0; not a result). All four checks passed on HELD79.

| arm | reached | collided (with a ship) | left | timeout | sweep turns | ticks overridden |
|---|---|---|---|---|---|---|
| ref (`any+predict+edge+yield`) | 45 / 60 | 10 (9) | **5** | 0 | 0 | 0 |
| ref+sweep | 47 / 60 | 12 (11) | 1 | 0 | 6 | 0.82% |
| ref+free+giveway (FOLLOW-UP 6) | 45 / 60 | 11 (8) | 4 | 0 | 0 | 0 |
| **ref+free+giveway+sweep** | **48 / 60** | 12 (10) | **0** | 0 | 8 | 1.23% |

**Verdict.** No exit: MET (0, against the reference's 5). Net gain of 5 at p <= 0.10 against `ref`: MISSED (10 gained, 7 lost, net 3, exact sign p 0.6291). Ship collisions no more than `ref`'s: MISSED (10 against 9). By the registered rule, PARTLY SUPPORTED.

**Reported beside it.** What the sweep adds to FOLLOW-UP 6's arm: 3 gained, 0 lost (p 0.25); exits 4 to 0. `ref+sweep` against `ref`: 3 gained, 1 lost; exits 5 to 1.

**Against the expectations (written first).** E1 no exit, about 55: held. E2 SUPPORTED, about 20: no. E3 PARTLY SUPPORTED, about 35: held. E4 fewer than 2 percent of ticks overridden: held (1.23). E5 `ref+sweep` reaches at least as many as `ref`: held (47 against 45).

**What this says.** The diagnosis was right about the exits. Taking the long way round when the short way leaves the region removed every exit on a fresh set, and it never cost the give-way arm a flight it had reached. It did not fix traffic. The flights it kept inside mostly ended against a ship instead (`ref+sweep`: 4 fewer exits, 2 more collisions), and the designated arm reached 48, three more than either reference, not significant. **Traffic is still not fixed. The failures left are collisions with ships, about 1 flight in 6, with no exit on any arm that has the sweep.**

**What it leaves open (`nav-traffic-avoid-not-slow` stays OPEN).** The collisions: whether the sweep's long way, which checks only the edge, turns into ships (the registration said it might, and it was not checked). A sweep that checks ships as well as the edge is the obvious next registration. The one remaining exit of `ref+sweep` (both ways out).

## WHY THE HELD79 SHIP COLLISIONS HAPPENED (2026-11-17; post hoc, a diagnosis of recorded flights, NOT a registered result; part 1 of FOLLOW-UP 8)

FOLLOW-UP 7's designated arm hit a ship in 10 of 60 HELD79 flights. **The sweep's forced turns were not the main cause**: 9 of its 12 collisions (ships and bergs) had no forced turn. The sweep did turn 3 exits into ship collisions (7627, 7633, and 7657 under `ref+sweep`). Re-flying seven of the designated arm's ship collisions with a pilot that logs every tick (the tick is 1/30 s):

* **Head-on, mostly.** In 5 of 7 the ship's course is within 35 degrees of opposite the vessel's (relative course -155 to 175). The others: -134 and -54. Ship speeds 1.25 to 2.8 m/s against the vessel's 1.9 to 2.1.
* **Deep keels.** The ships' keels are 27 to 51 m. The vessel was at 15 to 40 m, always ABOVE the keel, so a ship cannot be passed beneath at the depth the vessel holds.
* **Give-way runs out of headings.** The conflict lasted 15 to 31 s. Ten seconds before the hit, give-way had a heading in 6 of 7. **One and five seconds before, it had none in all 7 but one**: no candidate within 90 degrees keeps a straight 30 s run clear. Give-way then FALLS BACK TO THE PLAN, the worst choice, and the vessel holds on into the ship.

## FOLLOW-UP 8: WHEN NO HEADING IS CLEAR, THE LEAST BAD ONE; AND A DIVE UNDER THE KEEL (Keith, 2026-11-17: "then the sandbox rounds, smallest first"; REGISTERED 2026-11-17, BEFORE ANY CODE FOR IT AND BEFORE ANY OF ITS SEEDS IS FLOWN)

Two options on top of FOLLOW-UP 7's designated arm (`ref+free+giveway+sweep`, the reference here, flown unchanged).

* **`+leastbad`.** When give-way acts (a ship conflict) and finds no clear heading, it takes the candidate whose straight run stays clear the LONGEST: the most whole seconds before the run first breaks the region margin or a ship's clearance, by `runClear`'s own geometry. Ties go to the nearer offset, in give-way's order. A best run of 0 s changes nothing. It holds the plan's depth and speed, as give-way does.
* **`+dive`.** When there is a ship conflict, the vessel is commanded down to the deepest keel among the ships in conflict, plus VMARGIN, plus 2 m, if that is deeper than the target's depth and no deeper than **DIVE_MAX = 60 m** (crush depth 100 m). It is held while the conflict lasts. Only the depth changes. "In conflict" is `shipConflict`'s test, applied ship by ship.

**The arms** (hard-traffic): `sweep` (the reference, FOLLOW-UP 7's designated arm); `sweep+leastbad` and `sweep+dive` (reported); **`sweep+leastbad+dive` (designated)**.

**The set.** HELD81 = hard-traffic seeds 7821 to 7880, flown ONCE; spent by no navigation set (HELD80 ends at 7820). DEV (1 to 30) is the sanity run. HELD79 will also be flown with the new arms as a labelled POST HOC check: its collisions chose the fix.

**The registered test.** The designated arm against the reference, paired by seed:
* **SUPPORTED** iff (1) ship collisions at most half the reference's, (2) net gain >= 5 at an exact two-sided sign p <= 0.10, and (3) no flight leaves the region.
* **PARTLY SUPPORTED** iff (3) holds and exactly one of (1) and (2) does.
* **NOT SUPPORTED** otherwise.
Reported beside it: each option alone against the reference; how often each option acted (ticks); the deepest depth any flight reached.

**Checks (a failure: NOT WEIGHED).** (1) THE COPY: with both options off, the reference reproduces FOLLOW-UP 7's stored HELD79 flights of its designated arm on the first five seeds (status, ticks, path). (2) SAME SCENARIOS. (3) EACH OPTION BITES: each changes at least one flight on the set. (4) NO CRUSH: no flight is lost to depth.

**Expectations, written before any seed is flown.** E1 `sweep+dive` alone at most halves the ship collisions: about 45 percent (a 20 m dive takes about 20 s at 1 m/s, against conflicts of 15 to 30 s). E2 `sweep+leastbad` alone reduces them: about 50 percent. E3 SUPPORTED: about 25 percent. E4 PARTLY SUPPORTED: about 35 percent. E5 no flight is lost to depth: about 95 percent.

**What a result would not say.** The ships do not react here (hard-traffic: the reacting kind is NAV_PLUS item 3's). Their keels are known exactly. The dive ignores icebergs' keels and the region's floor (the navigation model's seabed is 1,000 m).

### CLARIFICATION OF FOLLOW-UP 8's REGISTRATION (2026-11-17, before any of its code is run and before any seed is flown)

"It holds the plan's depth and speed, as give-way does" was ambiguous. When give-way finds no heading, the target the vessel is given is the plan's WITH the yield's slowing (2 m/s at a predicted conflict). Give-way's own target, when it finds one, has no yield. **`+leastbad` changes only the heading of the target it is given, so the yield's slowing stays.** Both options act on the final target, after give-way and `+free` and before FOLLOW-UP 7's sweep. Nothing else changes.

### AMENDMENT 1 TO FOLLOW-UP 8 (2026-11-17; made while building, on five seeds of HELD79, the POST HOC set; BEFORE DEV OR ANY HELD81 SEED IS FLOWN)

**The registered `+leastbad` score cannot act when it is needed.** "The most whole seconds the run stays clear" is 0 for EVERY candidate once the vessel is already inside a ship's clearance ring (r + HULL_HALF + 20 m), which is exactly the last seconds the diagnosis found give-way empty in. The rule then changes nothing. Smoke-flown on HELD79's 7601, 7605, 7620, 7635 and 7641, it acted on 0 to 62 ticks and saved none.

**Amended `+leastbad`.** In a ship conflict with no clear give-way heading, each candidate is scored by its straight run's **closest predicted approach** to the ships in conflict over the horizon: the minimum of the distance to each one, less its r and HULL_HALF. Runs that leave the region margin within the horizon are not candidates. The candidate with the largest closest approach is taken (ties to the earlier offset) if it is larger than the target heading's own; otherwise nothing changes. Only the heading changes. `+dive`, the arms, the set, the test, the bars and the checks are unchanged.

## RESULT OF FOLLOW-UP 8 (2026-11-17; `node tools/ship/subTrafficDiveStudy.mjs --set held81 --write`, HELD81 = hard-traffic seeds 7821 to 7880, read once; 240 flights in `brain/subTrafficDiveHeld81.jsonl`): **PARTLY SUPPORTED.**

The module, the study and both gates were committed and sabotaged first (ef15e8c7; 18 mutants logged). DEV was the sanity run (NOT SUPPORTED on 30, not a result). HELD79 was the labelled post hoc check (NOT SUPPORTED: the designated arm gained 5 and lost 1, ship collisions 7 against 10; not a result). All four checks passed on HELD81.

| arm | reached | collided (with a ship) | left | least-bad ticks | dive ticks | deepest (m) |
|---|---|---|---|---|---|---|
| sweep (FOLLOW-UP 7's designated arm, the reference) | 44 / 60 | 15 (9) | 1 | 0 | 0 | 40.9 |
| sweep+leastbad | 45 / 60 | 14 (9) | 1 | 4,230 | 0 | 40.9 |
| sweep+dive | 49 / 60 | 11 (6) | 0 | 0 | 29,260 | 55.1 |
| **sweep+leastbad+dive** | **49 / 60** | 11 (6) | **0** | 4,645 | 28,867 | 55.1 |

**Verdict.** Ship collisions at most half the reference's: MISSED (6 against 9). Net gain of 5 at p <= 0.10: MET (5 gained, 0 lost, exact sign p 0.0625). No exit: MET. Exactly one of the first two bars holds with no exit, so the registered rule gives PARTLY SUPPORTED.

**Reported beside it.** `sweep+dive` alone against the reference: the same 5 gained, 0 lost. `sweep+leastbad` alone: 1 gained, 0 lost; it leaves the ship collisions at 9.

**Against the expectations (written first).** E1 `sweep+dive` at most halves the ship collisions, about 45: no (9 to 6). E2 `sweep+leastbad` reduces them, about 50: no (9 to 9). E3 SUPPORTED, about 25: no. E4 PARTLY SUPPORTED, about 35: held. E5 no flight lost to depth, about 95: held (deepest 55.1 m against a crush depth of 100).

**What this says.** **Going under the keel is the fix that works; turning the least bad way is not.** Diving below a ship in conflict turned 5 flights that the reference lost into arrivals and lost none, on fresh seeds and on the post hoc set alike (5 to 0 there too). Steering at the last moment does nothing measurable: once give-way has no clear heading, there is no heading that helps. The designated arm reached 49 of 60, the best of any traffic arm so far (FOLLOW-UP 7's 48 on HELD79, 45 on its own set), with no exit. **Traffic is still not fixed**: 6 flights in 60 still meet a ship, and 5 more an iceberg or an island.

**What it leaves open (`nav-traffic-avoid-not-slow` stays OPEN).** The dive starts only when a conflict is predicted, 30 s out, and a 15 m dive at 1 m/s nearly fills that. A plan that chooses a depth beneath the traffic from the start is the obvious next registration, building on the vertical plan of `brain/NAV_3D_WIP.md`. Least-bad can be dropped.

## FOLLOW-UP 9: A DEEP TRANSIT, BENEATH THE TRAFFIC FROM THE START (Keith, 2026-11-17: "let's do the next sandbox rounds, smallest first"; REGISTERED 2026-11-17, BEFORE ANY CODE FOR IT AND BEFORE ANY OF ITS SEEDS IS FLOWN)

**Why.** FOLLOW-UP 8 found that going under a ship's keel is the fix that works, but its dive starts only when a conflict is predicted 30 s out, and a 15 m dive at 1 m/s nearly fills that. Measured before registering (a property of the scenario generator, no flight): in DEV's 30 hard-traffic scenarios, **82 of 99 ships have keels a vessel can pass under within 60 m** (keel + VMARGIN + 2 <= 60; keels 18 to 60 m, median 39), and in 15 of the 30 scenarios every ship can be.

**The option, `+deep`.** From the start, the target depth is the **transit depth**: the deepest keel among the scenario's ships that can be passed under (keel + VMARGIN + DIVE_PAD <= DIVE_MAX = 60 m), plus VMARGIN, plus DIVE_PAD (2 m). It holds while the vessel is more than **ASCEND_M = 140 m** from the goal on the plane, then gives way to the goal's depth.

ASCEND_M is fixed here from the arrival rule: within 4 m of the goal's depth, a climb of up to 45 m at the autopilot's 1 m/s takes about 45 s, which is 110 to 135 m of track at cruise. Only the depth changes, and only deeper. A scenario with no passable ship, or whose transit depth is not deeper than the target, is unchanged. `+deep` acts on the final target before FOLLOW-UP 8's dive and FOLLOW-UP 7's sweep, both kept. The plan and give-way are unchanged and still avoid ships the vessel may already be under: conservative, and said.

**The arms** (hard-traffic): `sweep+dive` (the reference: FOLLOW-UP 8's arm that carried its gain; least-bad is dropped, as its result advised); **`sweep+dive+deep` (designated)**.

**The set.** HELD82 = hard-traffic seeds 7881 to 7940, flown ONCE (HELD81 ended at 7880). DEV (1 to 30) is the sanity run.

**The registered test** (FOLLOW-UP 8's): the designated arm against the reference, paired by seed.
* **SUPPORTED** iff ship collisions at most half the reference's, AND a net gain >= 5 at an exact two-sided sign p <= 0.10, AND no exit.
* **PARTLY SUPPORTED** iff no exit and exactly one of the first two holds.
* **NOT SUPPORTED** otherwise.

**Checks (a failure: NOT WEIGHED).** (1) THE COPY: the reference reproduces FOLLOW-UP 8's stored `sweep+dive` HELD81 flights on the first five seeds (status, ticks, path). (2) SAME SCENARIOS. (3) DEEP BITES: it changes at least one flight. (4) NO CRUSH.

**Expectations, written before any seed is flown.** E1 the ship collisions at most halve: about 55 percent. E2 SUPPORTED: about 30 percent. E3 some flight is lost to arriving deep or timing out on the climb (more timeouts than the reference): about 35 percent. E4 no crush: about 95 percent.

**What a result would not say.** The ships' keels are known exactly from the start. A deeper transit costs energy, which is not counted here (`brain/NAV_MISSIONS_WIP.md` prices a metre, not a depth).

## RESULT OF FOLLOW-UP 9 (2026-11-17; `node tools/ship/subDeepTransitStudy.mjs --set held82 --write`, HELD82 = hard-traffic seeds 7881 to 7940, read once; 120 flights in `brain/subDeepTransitHeld82.jsonl`): **NOT SUPPORTED** by the registered rule (one exit), with the largest gain any traffic arm has shown.

The module, the study and the gate were committed and sabotaged first (a3387e92; 14 mutants, all red on the first run). DEV was the sanity run (27 of 30 against 23, one exit, not a result). All four checks passed.

| arm | reached | collided (with a ship) | left | timeout | deepest (m) |
|---|---|---|---|---|---|
| sweep+dive (the reference, FOLLOW-UP 8's) | 43 / 60 | 16 (13) | 1 | 0 | 59.0 |
| **sweep+dive+deep** | **52 / 60** | **7 (7)** | 1 | 0 | 60.5 |

**Verdict.** Ship collisions at most half the reference's: MISSED by half a flight (7 against 13; half is 6.5). Net gain of 5 at p <= 0.10: MET (**9 gained, 0 lost, exact sign p 0.0039**). No exit: MISSED (1). The rule asks for no exit before anything else, so it is **NOT SUPPORTED**.

**Said plainly.** The one exit is seed 7920, and **the reference leaves on the same seed**. The deep transit did not cause it; it did not fix it either. Every one of the deep arm's 7 collisions is a seed on which the reference also collided. The deep arm lost no flight the reference reached, and its 3 iceberg collisions are gone (bergs have keels of 6 to 36 m). By the rule as written the round is NOT SUPPORTED, and that verdict stands. A result that clears the bars it can affect is still not a result on the bar it cannot.

**Against the expectations (written first).** E1 the ship collisions at most halve, about 55: no, narrowly (13 to 7). E2 SUPPORTED, about 30: no. E3 more timeouts than the reference, about 35: no (0 and 0). E4 no crush, about 95: held (deepest 60.5 m against 100).

**What this says.** Flying beneath the traffic from the start is the strongest traffic result yet. 52 of 60 against FOLLOW-UP 8's 49 of 60 on its own set, and it never cost a flight. What is left is: ships whose keels are too deep to pass under (17 percent of ships, measured), the one exit the planner makes on 7920, and an energy cost a deeper transit was not charged.

**What it leaves open (`nav-traffic-avoid-not-slow` stays OPEN).**
* Why 7920 leaves in both arms: an exit the sweep did not catch.
* The ships too deep to pass under.
* The transit's price in energy (`brain/NAV_MISSIONS_WIP.md`'s meter can be pointed at it).

## WHY FOLLOW-UP 9'S DEEP ARM STILL FAILS (2026-11-18; post hoc, a diagnosis of spent sets, NOT a registered result; Keith: "Let's do all 6 items", item 4 nav-traffic-avoid-not-slow)

A diagnosis re-flew the deep arm and its reference on the spent HELD82, HELD81 and DEV sets. The re-flights match all 120 stored HELD82 flights and the 60 stored HELD81 sweep+dive flights exactly. The deep arm had never been flown on HELD81. There it reached 54 of 60 against 49 (+7 -2), but HELD81 is spent, so that is not a result.

**The deep arm's 14 failures on HELD82 and HELD81 fall into four classes:**
* **(A) A ship too deep to pass under** (keel over 53 m, since keel + VMARGIN 5 + DIVE_PAD 2 > DIVE_MAX 60): **9 of its 12 ship collisions.** Two missed passing under by 0.8 m and 0.3 m.
* **(B) The climb near the goal** (inside ASCEND_M 140 m), which ignores ships overhead: 2 (7912, 7832).
* **(C) A descent too slow** for a ship arriving within 20 s (the autopilot's 1 m/s climb-rate limit): 1 (7888).
* **(D) An exit, because the plan lost its route:** 2, **7920** and 7863. **The ships that close the route are ones the deep vessel is ALREADY BENEATH**, because the plan filters ships against the scenario's minDepth (the shallower of start and goal), not the vessel's own depth.

**Energy.** The transit has no depth cost under the needs model (the hull takes no damage below a strain of 0.8; the deepest point was 60.5 m). On flights both arms reached, the paired energy difference had a median of -3.9 kJ on HELD82 and -4.3 kJ on HELD81, about 0.1 percent of a battery.

## FOLLOW-UP 10: UNDER EVERY KEEL -- the last flown round of nav-traffic-avoid-not-slow (REGISTERED 2026-11-18, BEFORE ANY CODE FOR IT AND BEFORE ANY HELD88 SEED IS FLOWN)

**What was flown before this registration, said first.** Prototypes of 8 configurations were flown on the spent sets above and on **hard-traffic seeds 1401 to 1600 (in no set): about 2,400 flights there.** The designs below were chosen after seeing them, so the true effect is likely smaller than the prototype's, and the set is sized for half of it. The prototype numbers on 1401 to 1600, against the deep arm (R: 182 reached, 15 ship collisions, 1 berg, 1 exit, 1 timeout):

| configuration | reached | paired | sign p | ship collisions |
|---|---|---|---|---|
| the limit raised to 70 m alone | 192 | +10 -0 | 0.002 | 5 |
| the beneath filter alone | 181 | +8 -9 | | 17 |
| **both (the designated arm U)** | **196** | **+15 -1** | **0.0005** | **3** |

U had 0 exits, and its deepest point was 68.1 m. A limit of 80 was identical to 70 tick for tick, alone and combined: any limit of 67 m or more gives the same arm, because the generator's keels are at most 60 m. **U costs vertical clearance**: on 1401 to 1600 the median minimum ship clearance fell from 20.0 m to 7.0 m, because it passes beneath ships it used to avoid.

**The question.** On fresh hard-traffic scenarios, does a deep transit that may go as deep as needed to pass under every keel the sea holds, AND whose plan no longer routes around ships the vessel is already beneath, reach more goals than FOLLOW-UP 9's deep arm, with fewer ship collisions and no more exits?

**The arms (FOLLOW-UP 9's sweep+dive+deep, with nothing else changed):**
* **R `sweep+dive+deep`**, the REFERENCE: FOLLOW-UP 9's designated arm, DIVE_MAX 60.
* **U `sweep+dive+deep+under+beneath`**, DESIGNATED. Two changes:
  * **+under:** the transit and the conflict dive may go to 70 m. The transit becomes the deepest keel of ALL the ships + VMARGIN + DIVE_PAD, at most 67 m, a hull strain of 0.67, below the needs model's damage-free 0.8.
  * **+beneath:** at each tick the plan, the give-way, the yield and the dive see the scenario's obstacles WITHOUT the ships whose keel + VMARGIN is at or above the vessel's present depth; bergs are untouched. Such a ship cannot be hit: the collision test needs depth - 0.6 < keel, and the vessel is at least 5 m below the keel. A gate row holds that the collision verdicts equal a full-list check.
* **L `sweep+dive+deep+under`**: the limit alone. A SECONDARY reading for attribution, not judged by the verdict.

**The set.** **HELD88 = hard-traffic seeds 10201 to 10400: 200 scenarios, flown ONCE.** A grep for 10201 and 10400 over the navigation modules, their studies and notes finds nothing; the only hits are other families' seed ranges (planner, zero-range), with their own generators. DEV = seeds 1 to 30 (spent), a sanity run only. Why 200 and not the series' 60: at the prototype's rates, the gain bar below has about 38 percent power at 60 scenarios and about 98 percent at 200; at half the effect, 6 and 63 percent.

**The registered test: U against R, paired by seed.**
* **SUPPORTED** iff all three hold:
  * **(a)** U's ship collisions are at most half of R's;
  * **(b)** the net gain (only U reached, minus only R) is at least 5, at an exact two-sided sign p <= 0.10;
  * **(c)** U has no more exits than R, and at most 1. The series' "no exit" bar was set per 60 scenarios; it is restated here for 200, said openly.
* **PARTLY SUPPORTED** iff (c) holds and exactly one of (a) and (b) holds.
* **NOT SUPPORTED** otherwise.
* **HARMFUL** is printed beside it if the net gain is -5 or worse.

**Reported (moving nothing):**
* L against R, the same three readings (the limit's share);
* each arm's status counts, timeouts, deepest point, and energy (navEnergy);
* the MINIMUM SHIP CLEARANCE per flight: the larger of the horizontal gap less radius and half-hull, and the vertical gap below the keel, with a paired sign test;
* the failure classes A to D of U's failures.

**Checks (a failure: NOT WEIGHED; all run before any HELD88 flight):**
1. **THE COPY:** R reproduces the stored FOLLOW-UP 9 flights of HELD82 (brain/subDeepTransitHeld82.jsonl) on its first five seeds (status, ticks, path).
2. **SAME SCENARIOS:** every arm flies the 200 HELD88 seeds in order (checked after).
3. **THE LIMIT BITES:** on DEV, some U flight goes deeper than 60.8 m.
4. **NO HULL DAMAGE:** no arm's deepest point reaches 80 m (checked after).

**This is the last flown round for this item, said before it is flown.** What the prototype leaves (contact while still descending, under the 1 m/s climb-rate limit) is a property of the autopilot, not the navigation. Whatever HELD88 reads, the item closes on it with that residue named.

**Expectations, written before any HELD88 seed.**
* K1: SUPPORTED, about 60 percent (the prototype's effect, discounted for selection).
* K2: (a) holds, about 75.
* K3: (b) holds, about 70.
* K4: U has at most 1 exit, about 85.
* K5: L gains at least 5 over R, about 60.
* K6: U's median minimum ship clearance is below R's, about 95 percent (it passes beneath).

**What a result would not say.** Anything about drafts deeper than the vessel can go, or keels the vessel must sense: keels are known exactly. Nor anything about a hull with a shallower damage depth: 67 m is safe only for this hull.

## RESULT OF FOLLOW-UP 10 (2026-11-18; `node tools/ship/subTrafficUnderStudy.mjs --set dev`, then `--set held88 --write`; HELD88 = hard-traffic seeds 10201 to 10400, flown ONCE; 600 flights in brain/subTrafficUnderHeld88.jsonl): **SUPPORTED**

Checks 1 and 3 ran before any HELD88 flight, and all four passed: the reference reproduces FOLLOW-UP 9's stored HELD82 flights; the limit bites on DEV; the same 200 seeds in order; the deepest point of any arm is 68.0 m, under 80. Before the registered flights, the three arms were checked against the prototype on all 270 HELD82 and DEV flights, and matched every one. DEV was a sanity run with no verdict (U 30 of 30 against R 27).

| arm | reached | ship collisions | exits | timeouts | deepest (m) | median min ship clearance (m) | median energy (kJ) |
|---|---|---|---|---|---|---|---|
| R sweep+dive+deep (reference) | 181/200 | 17 | 2 | 0 | 61.0 | 19.22 | 1292 |
| **U +under+beneath (designated)** | **197/200** | **3** | **0** | 0 | 67.9 | 6.96 | 1112 |
| L +under (attribution) | 194/200 | 4 | 2 | 0 | 68.0 | 20.41 | 1279 |

* **U against R: gained 16, lost 0, net 16, exact sign p < 0.0001.**
* (a) ship collisions 3, at most half of 17: HOLDS. (b) net 16 >= 5 at p <= 0.10: HOLDS. (c) no exit, against R's 2: HOLDS.
* **VERDICT: SUPPORTED.**
* **Reported:**
  * L against R: +13 -0, p 0.0002; ships 4 against 17; exits 2. **The limit carries 13 of the 16 gains; the beneath filter removes the exits** (L keeps R's 2, U has none).
  * R's ship collisions were 15 in scenarios with a keel over 53 m and 2 in the others; U's were 2 and 1.
  * **The minimum ship clearance is SMALLER under U in 138 scenarios and larger in 57 (p < 0.0001), median 6.96 m against 19.22 m.** U passes beneath ships it used to keep away from.
  * U used less energy (median 1112 kJ against 1292).

**Against the expectations (written first).** K1 SUPPORTED (about 60): HELD. K2 (a) (about 75): HELD. K3 (b) (about 70): HELD. K4 at most 1 exit (about 85): HELD (0). K5 L gains at least 5 (about 60): HELD (13). K6 U's clearance below R's (about 95): HELD.

**What it says.** With the dive allowed to the depth the deepest keel needs, and the plan no longer routing around ships the vessel is already beneath, this vessel reaches 197 of 200 fresh traffic scenarios. The remaining 3 are ship collisions. The prototype's leftovers were contact while still descending, which is the autopilot's 1 m/s climb-rate limit, not the navigation. The gain was bought partly with vertical margin: the vessel now passes closer beneath ships, by design, and with keels known exactly.

**nav-traffic-avoid-not-slow CLOSES on this result, as registered.** The residue is named, not opened:
* contact while descending (an autopilot property);
* keels the vessel must sense rather than know;
* drafts deeper than the hull may go (here every keel was at most 60 m, against a damage depth of 80);
* the smaller vertical clearance, if a real vessel wanted a larger one.

## FOLLOW-UP 9 [SERIES B]: THE TURN-AWAY RULE, EACH HEADING TESTED ALONG THE VESSEL'S OWN TURN (backlog `nav-avoid-turn-radius`; Keith, 2026-11-26: "add them to the backlog and work through them"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** FOLLOW-UP 8's rule tested each candidate heading as a straight line from an instant turn; the vessel turns on a 35 m radius (`subCurrentNav.R_TURN`), so the flown path is worse than the rule's own test, and 28 percent of its fires found no safe heading at all. Does testing each heading along the vessel's real turn change the choice, or only show the rule was optimistic?

**One change, in `brain/subAvoidNav.mjs`.** A new arm, `any+predict+edge+avoid-arc`: FOLLOW-UP 8's designated rule exactly, with every heading test (the trigger on the plan's heading h0, and each candidate) made along an ARC -- from the vessel's CURRENT heading, a circle of radius R_TURN = 35 m at the cruise speed (3 m/s) turning the shorter way to the tested heading, then straight on it -- at the same whole seconds 0..25 and with the same clearances (SHIP_CLEAR 30 m for ships, STATIC_CLEAR 12 m for statics on candidates). The offsets, their order, the 90 degree limit and the stuck rule are unchanged. FOLLOW-UP 8's arms and `avoidHeading` are not edited.

**Arms flown:** `any+predict+edge+avoid` (FOLLOW-UP 8's designated, now the REFERENCE) and `any+predict+edge+avoid-arc` (**designated**). HELD5's world as FOLLOW-UP 8 (`hard-traffic`, ships hold course, velocity told exactly, 260 s).

**The set.** NEW: **HELD9, seeds 8801 to 8860 of hard-traffic (60 scenarios, 120 flights), flown ONCE** after the change and its gate rows are sabotaged. DEV (seeds 1 to 30) is flown once as a sanity run, not a result; the one amendment allowed before HELD9 is read: if DEV shows the arc rule degenerate (it never fires, or never turns), it is amended and written here.

**Designated comparison and verdict.** `avoid-arc` against `avoid`, paired on the same seeds, on REACHED: the exact one-sided sign test on the discordant seeds (arc reaches where the reference does not, and the reverse), p at most 0.05: **ARC BEATS AVOID**; the reverse direction at p at most 0.05: **AVOID BEATS ARC**; else **NO DIFFERENCE SHOWN**. Reported beside it: collisions by kind, exits, the fires / turns / stuck counts and the stuck fraction.

**Predictions, written before DEV and HELD9 (scored held or missed, moving nothing).**
* **B1**: the verdict is NO DIFFERENCE SHOWN. 55 percent.
* **B2**: the arc rule's stuck fraction (stuck / fires) is HIGHER than the reference's 28 percent (an arc reaches fewer clear headings). 70 percent.
* **B3**: the arc arm's ship collisions are at most the reference's. 50 percent.
* **B4**: the arc arm reaches at least as many as the reference. 45 percent.

**What a result would not say.** FOLLOW-UP 8's list stands, except the instant turn, which this round removes from the TEST only: the vessel still flies its autopilot's own turn, and the arc is the planner's model of it (a circle at cruise speed), not the hull's measured turn. The 90 degree limit, the 15 degree step and the clearances are not swept.

### DEV NOTE TO FOLLOW-UP 9 [SERIES B] (2026-11-26; made BEFORE HELD9 was flown; DEV is not a result and nothing registered above is changed)

**Built:** `arcPos`, `conflictArc`, `avoidHeadingArc` and the `any+predict+edge+avoid-arc` arm in `brain/subAvoidNav.mjs` (FOLLOW-UP 8's arms and `avoidHeading` unedited), gated in `brain/subAvoidNav-selfcheck.mjs` section 5 (9 mutants, every one red; V8, candidates not tested against statics, went 0 red first and got a row).

**DEV sanity run (seeds 1 to 30, both arms, 60 flights):** the arc rule is NOT degenerate -- it fires in 23,333 ticks and turns in 19,305 (stuck in 4,028, 17 percent) -- so the one amendment the registration allowed is not used. The reference arm reproduces FOLLOW-UP 8's own DEV counts exactly (26,472 fires, 18,794 turns, 7,678 stuck), so it is the same rule. Read for sanity, not tuned on: the reference reached 20 of 30 (8 collisions, 4 with ships, 2 exits); the arc arm 25 of 30 (1 collision, none with ships, 4 exits).

**Nothing was tuned.** HELD9 (8801 to 8860) is flown once, both arms, to `brain/subAvoidHeld9.<part>.jsonl`, committed unread, then read once.

## RESULT OF FOLLOW-UP 9: EACH HEADING TESTED ALONG THE TURN (2026-11-26; `brain/subAvoidHeld9.{0,1,2,3}.jsonl`, HELD9 = seeds 8801 to 8860 of hard-traffic, 120 flights, committed unread at `c94681286`, then read ONCE): **NO DIFFERENCE SHOWN**

| arm | reached | collided (with ships) | left | fires | stuck / fires |
|---|---|---|---|---|---|
| any+predict+edge+avoid (reference, FOLLOW-UP 8's) | 44 / 60 | 11 (10) | 5 | 63,985 | 24.0 % |
| **any+predict+edge+avoid-arc** (designated) | 47 / 60 | **0 (0)** | **13** | 51,875 | 21.7 % |

**The verdict (registered):** on REACHED, the arc arm arrives where the reference does not on 8 seeds and the reverse on 5 -- p = 0.29: **NO DIFFERENCE SHOWN.**

**Predictions scored (moving nothing).** **B1 held** (NO DIFFERENCE SHOWN). **B2 MISSED**: the arc rule's stuck fraction is LOWER (21.7 % against 24.0 %), not higher -- testing from the current heading finds clear headings the instant-turn test missed as often as it loses them. **B3 held** (0 ship collisions against 10). **B4 held** (47 against 44).

**Post hoc, from the 120 recorded flights (labelled: not registered, moves nothing).** On collisions the change is total: the reference collided on 11 seeds and the arc arm on none (a 11-to-0 split, exact two-sided p = 0.001 if it had been registered). The price is exits: 13 flights left the region against 5 -- the vessel that now sees its own turn takes wider headings, and some of them run it out of the region before it can come back.

**What this says.** The instant-turn test was not only optimistic, it was the cause of the turn-away rule's ship collisions: tested along the 35 m turn the vessel actually flies, the same rule chose headings that kept it clear of every ship and every berg in 60 scenarios. It did not turn that into more arrivals, because the clear headings it found took 8 more flights out of the region. The next question is the region edge, not the ships: FOLLOW-UP 5's edge term in the plan does not see a turn-away's heading.

**What this would not say.** FOLLOW-UP 8's list stands; the arc is the planner's model of the turn (a 35 m circle at cruise speed), not the hull's measured one; the 90 degree limit, 15 degree step and clearances were not swept.

## FOLLOW-UP 10 [SERIES B]: THE ARC RULE THAT ALSO KEEPS OFF THE REGION'S EDGE (backlog `nav-avoid-arc-edge`; Keith, 2026-11-26; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** FOLLOW-UP 9's arc rule hit nothing in 60 scenarios but 13 flights left the region (against the straight test's 5), and its arrivals did not rise (47 against 44). Exits are its whole loss.

**One change, in `brain/subAvoidNav.mjs`.** A new arm, `any+predict+edge+avoid-arc-edge`: FOLLOW-UP 9's arc rule exactly, with each CANDIDATE heading also refused when its arc comes within **EDGE_EXTRA = 20 m** (subHardNav's own edge band, the plan's +edge) of the region's boundary at any whole second of the same 25 s look. The trigger on the plan's heading is unchanged (the plan's heading already keeps off the edge by the field). Nothing else changes; FOLLOW-UP 8's and 9's arms are not edited.

**Arms flown:** `any+predict+edge+avoid-arc` (FOLLOW-UP 9's designated, now the REFERENCE) and `any+predict+edge+avoid-arc-edge` (**designated**), HELD5's world.

**The set.** NEW: **HELD10, seeds 8901 to 8960 of hard-traffic (60 scenarios, 120 flights), flown ONCE** after the change and its gate rows are sabotaged. DEV (seeds 1 to 30) once as a sanity run, not a result; the one amendment allowed before HELD10 is read: if DEV shows the rule degenerate (the edge test never refuses a candidate, or the rule never turns), it is amended and written here.

**Verdict.** `avoid-arc-edge` against `avoid-arc`, paired, on REACHED, the exact one-sided sign test at p at most 0.05 either way (EDGE BEATS ARC / ARC BEATS EDGE / NO DIFFERENCE SHOWN). Reported: collisions by kind, exits, fires / turns / stuck.

**Predictions (scored held or missed, moving nothing).**
* **D1**: the designated arm's exits are at most half the reference's. 55 percent.
* **D2**: its collisions are at most the reference's plus 3 (the refused edge-ward headings leave fewer clear ones). 60 percent.
* **D3**: its stuck fraction is higher than the reference's. 70 percent.
* **D4**: the verdict is NO DIFFERENCE SHOWN. 55 percent; EDGE BEATS ARC 35.

**What a result would not say.** FOLLOW-UP 9's list stands. The edge is the region's rectangle, which the planner's field already treats as a wall; this only stops the turn-away from undoing that.

### DEV NOTE TO FOLLOW-UP 10 [SERIES B] (2026-11-26; made BEFORE HELD10 was flown; DEV is not a result and nothing registered above is changed)

**Built:** `conflictArc`'s `edge` test (candidates only, the 20 m band), `avoidHeadingArc`'s `edge` option and the `any+predict+edge+avoid-arc-edge` arm; FOLLOW-UP 8's and 9's arms untouched. Gated in `brain/subAvoidNav-selfcheck.mjs` section 6 (7 mutants, every one red; E1, a 0 m band, and E5, the edge on the wrong arm, went 0 red first and got rows).

**DEV sanity run (seeds 1 to 30, both arms):** the edge rule is NOT degenerate -- it refuses candidates (stuck 8,653 against the reference's 4,028) and still turns (16,250) -- so no amendment. The reference reproduces FOLLOW-UP 9's DEV counts exactly (23,333 fires, 19,305 turns, 4,028 stuck). Read for sanity, not tuned on: the reference reached 25 of 30 (4 exits, 1 collision); the edge arm 26 of 30 (2 exits, 2 collisions, 1 with a ship).

**Nothing was tuned.** HELD10 (8901 to 8960) is flown once, both arms, to `brain/subAvoidHeld10.<part>.jsonl`, committed unread, then read once.

## RESULT OF FOLLOW-UP 10: THE ARC RULE KEPT OFF THE EDGE (2026-11-26; `brain/subAvoidHeld10.{0,1,2,3}.jsonl`, HELD10 = seeds 8901 to 8960 of hard-traffic, 120 flights, committed unread at `45ec0b486`, then read ONCE): **EDGE BEATS ARC**

| arm | reached | collided (with ships) | left | fires | stuck / fires |
|---|---|---|---|---|---|
| any+predict+edge+avoid-arc (reference, FOLLOW-UP 9's) | 42 / 60 | 3 (0) | 15 | 39,524 | 16.9 % |
| **any+predict+edge+avoid-arc-edge** (designated) | **47 / 60** | 6 (4) | **7** | 46,851 | 35.6 % |

**The verdict (registered):** the edge arm arrives where the reference does not on 5 seeds and never the reverse -- 5 to 0, p = 0.031: **EDGE BEATS ARC.**

**Predictions scored (moving nothing).** **D1 held** (7 exits, at most half of 15). **D2 held** (6 collisions, the reference's 3 plus 3 -- on the line). **D3 held** (stuck 35.6 % against 16.9 %). **D4 MISSED** (the verdict was EDGE BEATS ARC, put at 35 %).

**What this says.** The arc rule's exits were its whole loss, and keeping its candidates out of the plan's own edge band turns most of them into arrivals (15 exits to 7, 42 arrivals to 47). The price is visible: refusing edge-ward headings leaves the rule stuck twice as often, and when it is stuck it flies the plan's heading into the ship, so collisions rose from 3 to 6 (4 with ships, against none). Across FOLLOW-UPS 8 to 10 the turn-away rule has gone from 40 of 60 (instant turn) to 47 of 60, with a different seed set each time.

**What this would not say.** FOLLOW-UP 9's list stands; the 20 m band is the plan's own, not swept; one set of 60.

## FOLLOW-UP 11 [SERIES B]: FOLLOW-UP 10 ON A FRESH SET (backlog `nav-avoid-arc-edge-replicate`; Keith, 2026-11-27: "start with 1 and 3 together"; REGISTERED BEFORE ITS SET IS FLOWN)

**What.** FOLLOW-UP 10 found EDGE BEATS ARC (5 to 0, p 0.031) on HELD10; the series moves about 9 flights from set to set. The same two arms (`any+predict+edge+avoid-arc` the reference, `any+predict+edge+avoid-arc-edge` designated), the same verdict word for word, on a fresh set; NO code changes.

**The set.** NEW: **HELD11, seeds 9201 to 9260 of hard-traffic (60 scenarios, 120 flights), flown ONCE**, committed unread, read once. (9001 to 9040 belong to brain/subNav3d.mjs's sets, so they are not used; no file uses 9201 to 9260.) No DEV: nothing is built.

**Predictions.** **R1**: EDGE BEATS ARC again (p at most 0.05). 40 percent. **R2**: the edge arm reaches at least as many as the reference. 70 percent. **R3**: the edge arm's exits are at most half the reference's. 50 percent. **R4**: the edge arm's collisions exceed the reference's. 65 percent.

## RESULT OF FOLLOW-UP 11: FOLLOW-UP 10 ON A FRESH SET (2026-11-27; `brain/subAvoidHeld11.{0,1}.jsonl`, HELD11 = seeds 9201 to 9260, 120 flights, committed unread at `2ad418ca4`, read ONCE): **NO DIFFERENCE SHOWN**

| arm | reached | collided (with ships) | left | timeout |
|---|---|---|---|---|
| any+predict+edge+avoid-arc (reference) | 47 / 60 | 4 (1) | 8 | 1 |
| any+predict+edge+avoid-arc-edge (designated) | 49 / 60 | 9 (6) | 2 | 0 |

**The verdict (registered):** the edge arm arrives where the reference does not on 4 seeds and the reverse on 2 -- p = 0.34: **NO DIFFERENCE SHOWN.** FOLLOW-UP 10's EDGE BEATS ARC does not replicate at the registered bar.
**Predictions.** **R1 MISSED** (not EDGE BEATS ARC). **R2 held** (49 against 47). **R3 held** (2 exits, at most half of 8). **R4 held** (9 collisions against 4).
**What it says, across the two sets (120 scenarios).** The edge rule's effect is the same in direction both times -- exits fall sharply (15 to 7, 8 to 2) and collisions rise (3 to 6, 4 to 9; with ships 0 to 4, 1 to 6) -- and the net on arrivals is +5 and +2. The exits it saves are partly spent as collisions: stuck more often, the rule flies the plan's heading into the ship. So the next change is the stuck fallback (backlog `nav-avoid-stuck-fallback`), not the aquarium; `aquarium-courier-arc-edge` waits, by its own condition.

## FOLLOW-UP 12 [SERIES B]: WHEN THE EDGE RULE IS STUCK, THE LEAST BAD HEADING (backlog `nav-avoid-stuck-fallback`; Keith, 2026-11-27; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** Over FOLLOW-UPS 10 and 11 the edge rule saved exits and spent part of them as collisions (3 to 6 and 4 to 9; with ships 0 to 4 and 1 to 6): stuck in 35 percent of its fires, it flies the plan's heading, into the ship.

**One change, in `brain/subAvoidNav.mjs`.** A new arm, `any+predict+edge+avoid-arc-edge-least`: FOLLOW-UP 10's edge rule exactly, except WHEN STUCK. Then, instead of the plan's heading, it flies the heading -- the plan's own or one of the offsets, in the usual order -- whose arc keeps the LARGEST minimum clearance over the 25 s look: the clearance at a sample is the distance to an obstacle less its required clearance (r + half-hull + SHIP_CLEAR for ships, + STATIC_CLEAR for statics; obstacles passed beneath skipped, as before), minimised over obstacles and samples; the edge band is not in this measure; the first in order wins a tie. Nothing else changes.

**Arms flown:** `any+predict+edge+avoid-arc-edge` (FOLLOW-UP 10's designated, the REFERENCE) and `any+predict+edge+avoid-arc-edge-least` (**designated**), HELD5's world.

**The set.** NEW: **HELD12, seeds 9301 to 9360 of hard-traffic, flown ONCE** after the change and its gate rows are sabotaged. DEV (seeds 1 to 30) once as a sanity run; the one amendment allowed: if DEV shows the rule degenerate (the least-bad heading is never different from the plan's), it is amended and written here.

**Verdict.** On REACHED, paired, the exact one-sided sign test at p at most 0.05 either way (LEAST BEATS EDGE / EDGE BEATS LEAST / NO DIFFERENCE SHOWN). Reported: collisions by kind, exits, fires / turns / stuck.

**Predictions.** **F1**: the designated arm's ship collisions are fewer than the reference's. 65 percent. **F2**: its exits are at most the reference's plus 3 (the least-bad heading ignores the edge). 60 percent. **F3**: NO DIFFERENCE SHOWN. 55 percent; LEAST BEATS EDGE 35.

**CORRECTION TO FOLLOW-UP 12'S REGISTRATION (2026-11-27, written before any of its code and before any seed is flown).** Its set, 9301 to 9360, lies inside `brain/subNavRoute.mjs`'s range(9301, 9500); the seed check printed after the registration was written. **HELD12 is seeds 9701 to 9760** (no file uses them). Nothing else in the registration changes.

### DEV NOTE TO FOLLOW-UP 12 [SERIES B] (2026-11-27; made BEFORE HELD12 was flown; DEV is not a result and nothing registered above is changed)

**Built:** `minClearArc`, `avoidHeadingArc`'s `least` option and the `any+predict+edge+avoid-arc-edge-least` arm; FOLLOW-UPS 8 to 10's arms untouched (their goldens unchanged). Gated in `brain/subAvoidNav-selfcheck.mjs` section 7 (8 mutants, every one red; L7, the plan's own heading left out of the comparison, went 0 red first and got a row).

**DEV sanity run (seeds 1 to 30, both arms):** NOT degenerate -- the least-bad heading changes the flights (stuck ticks 4,924 against the reference's 8,653; the rule fires 21,042 times against 24,903) -- so no amendment. The reference reproduces FOLLOW-UP 10's DEV counts exactly (24,903 fires, 16,250 turns, 8,653 stuck). Read for sanity, not tuned on: the reference reached 26 of 30 (2 exits, 2 collisions, 1 with a ship); the least arm 23 of 30 (7 exits, no collision).

**Nothing was tuned.** HELD12 (9701 to 9760) is flown once, both arms, to `brain/subAvoidHeld12.<part>.jsonl`, committed unread, then read once.

## RESULT OF FOLLOW-UP 12: STUCK, THE LEAST BAD HEADING (2026-11-27; `brain/subAvoidHeld12.{0,1,2,3}.jsonl`, HELD12 = seeds 9701 to 9760, 120 flights, committed unread at `eb48a753b`, read ONCE): **NO DIFFERENCE SHOWN**

| arm | reached | collided (with ships) | left | stuck / fires |
|---|---|---|---|---|
| any+predict+edge+avoid-arc-edge (reference) | 48 / 60 | 9 (7) | 3 | 45.4 % |
| any+predict+edge+avoid-arc-edge-least (designated) | 47 / 60 | **1 (1)** | **12** | 32.3 % |

**The verdict (registered):** the least arm arrives where the reference does not on 7 seeds and the reverse on 8 -- **NO DIFFERENCE SHOWN** (p 0.70 and 0.50).
**Predictions.** **F1 held** (1 ship collision against 7). **F2 MISSED** (12 exits, more than the reference's 3 plus 3). **F3 held** (NO DIFFERENCE SHOWN).
**What it says.** The fallback did what it was built to do -- collisions fell from 9 to 1 -- and paid for it in exits, 3 to 12, because the least-bad heading was registered without the edge band. Across FOLLOW-UPS 10 to 12 the turn-away rule has traded the same two losses back and forth (exits for collisions, collisions for exits) while arrivals stayed between 47 and 49 of 60: **the loss is now a single budget of about 11 flights in 60 that the rule moves between the ships and the region's edge, and no one-term change has shrunk it.** A least-bad heading that also prices the edge would be the obvious next form; whether it shrinks the budget or only splits it is the question it would ask.

## THE LOSS AUDIT OF FOLLOW-UPS 10 TO 12 (2026-11-27; backlog `nav-avoid-loss-audit`; `brain/subAvoidLossAudit.mjs`): **POST-HOC, a reading of recorded flights, not a test**
**What was read.** The 360 recorded HELD10-12 flights (`brain/subAvoidHeld10/11/12.*.jsonl`), already read once each for their registered verdicts. Every one of the 80 losses (31 of the arc arm, 36 of the edge arm, 13 of the least arm; CORRECTED from "85", which the audit's commit message `ec7dc23e6` also says, a miscount when writing up: the script has always printed 80) was flown again with a per-tick trace, by a copy of `flyAvoid`'s loop (the module is not touched). The copy reproduced every lost flight's status, hit, ticks and path exactly; the audit stops if it does not. For each loss, over its last 10 s: what was hit or crossed; the rule's state (stuck at least half the ticks, turning at least half, quiet = never fired, mixed otherwise); whether the PLAN's own heading, tested along the arc, was in trouble with a ship, a static obstacle or the edge band; and the distance to the goal.
**The edge arm (`avoid-arc-edge`, flown in all three sets, 36 losses):**
- **17 ship collisions, every one with the rule stuck 100 % of the last 10 s.** The edge band leaves no candidate, so the rule holds the plan's heading into the ship.
- **10 exits with the rule QUIET** (it never fired in the last 10 s) **while the plan's own heading, along the arc, left the edge band.** The vessel was mid-turn: the commanded heading was 53 to 122 degrees from the actual one in 9 of the 10. The plan turns back near the edge and the 35 m turning circle carries the vessel out. The rule cannot see this, because it tests the plan's heading for ships only.
- 7 berg hits: 4 while stuck on a ship, 2 quiet with the plan's own arc on a static obstacle, and 1 mixed. 2 exits mixed.
**The least arm (`avoid-arc-edge-least`, HELD12 only, 13 losses):** 9 of its 12 exits came with the rule stuck or mixed on a ship. The least-bad heading was chosen without the edge band, as registered. 3 exits were quiet: 2 with the plan's arc on the edge (9723 and 9754, the same seeds where the edge arm also left) and 1 with it on a static obstacle (9729). There was 1 ship collision.
**The arc arm (`avoid-arc`, HELD10-11, 31 losses):** 23 exits, 14 of them quiet with the plan on the edge; the rest are mixed or turning, taking a candidate toward the edge, which FOLLOW-UP 10 was built against.
**Where the losses were.** The median distance to the goal at a loss was 240 m for collisions and 264 m for exits: early or mid route, not at the goal.
**What it names (two levers, each for its own registered round).**
1. **The stuck-ship class (17 of 36):** FOLLOW-UP 12 moved it to exits because the least-bad heading ignored the band. **FOLLOW-UP 13 (`nav-avoid-least-with-edge`) is the lever as already backlogged:** price the band in the fallback.
2. **The quiet plan-edge class (10 of 36, the same seeds in both edge arms):** no fallback change touches it, because the rule never fires. **A new lever:** fire also when the plan's own arc leaves the band, and take the first candidate whose arc stays in. Backlogged as `nav-avoid-plan-edge`, to come after FOLLOW-UP 13.

## FOLLOW-UP 13 [SERIES B]: THE LEAST BAD HEADING, PRICING THE EDGE (backlog `nav-avoid-least-with-edge`; Keith, 2026-11-27: "start with 1 and 3, and then 2 and 4"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** FOLLOW-UP 12's least-bad fallback cut ship collisions from 7 to 1 and raised exits from 3 to 12. The loss audit above found 9 of those 12 exits came while the rule was stuck or mixed on a ship. The fallback chose its heading without the edge band.

**One change, in `brain/subAvoidNav.mjs`.** A new arm, `any+predict+edge+avoid-arc-edge-least-edge`. It is FOLLOW-UP 12's least arm exactly, except in the least-bad measure. At each sample of the arc, the measure also takes the **edge clearance**: the distance from the sample to the nearest side of the region, less the 20 m band, i.e. min(px - (x0 + 20), (x1 - 20) - px, py - (y0 + 20), (y1 - 20) - py). This is minimised together with the obstacles' clearances, over the same whole seconds 0 to 25. The other parts stay as they are: the same candidates in the same order, the first in order wins a tie, and nothing changes when the rule is not stuck.

**Arms flown:** `any+predict+edge+avoid-arc-edge-least` (FOLLOW-UP 12's designated arm, the REFERENCE) and `any+predict+edge+avoid-arc-edge-least-edge` (**designated**), in HELD5's world.

**The set.** NEW: **HELD13, seeds 9901 to 9960 of hard-traffic, flown ONCE**, after the change and its gate rows are sabotaged. No file uses these seeds as seeds. (The seed check also found that `tools/ship/plannerChoose.mjs`'s selection ranges, 8801-9100, 9201-9500 and 9601-9900, cover HELD9-12's seeds. Those are needs-task dives from a different generator, so no world is shared. This is noted, not changed.) DEV (seeds 1 to 30) is flown once as a sanity run. The one amendment allowed: if DEV shows the change degenerate (it never picks a different heading from the reference), it is amended and written here.

**Verdict.** On REACHED, paired: the exact one-sided sign test at p at most 0.05 either way (LEAST-EDGE BEATS LEAST / LEAST BEATS LEAST-EDGE / NO DIFFERENCE SHOWN). Reported: collisions by kind, exits, fires / turns / stuck, and how the designated arm's losses split under the audit's classes.

**Predictions.** **G1**: the designated arm's exits are fewer than the reference's. 65 percent. **G2**: its ship collisions are at most the reference's plus 3. 60 percent. **G3**: NO DIFFERENCE SHOWN. 55 percent; LEAST-EDGE BEATS LEAST 35 percent. (The audit's quiet plan-edge exits are out of this change's reach by construction. They belong to `nav-avoid-plan-edge`.)

### DEV NOTE TO FOLLOW-UP 13 [SERIES B] (2026-11-27; made BEFORE HELD13 was flown; DEV is not a result and nothing registered above is changed)
**Built:** `minClearArc`'s `edge` option, `avoidHeadingArc`'s `leastEdge`, and the `any+predict+edge+avoid-arc-edge-least-edge` arm. FOLLOW-UPS 8 to 12's arms are untouched (their goldens are unchanged). It is gated in `brain/subAvoidNav-selfcheck.mjs` section 8. Of 8 mutants, every one went red on the first pass.
**DEV sanity run (seeds 1 to 30, both arms):** NOT degenerate, so no amendment. Pricing the edge changes the flights: the rule fires 26,837 times against 21,042, and is stuck 10,222 ticks against 4,924. The reference reproduces FOLLOW-UP 12's DEV counts exactly (21,042 fires, 16,118 turns, 4,924 stuck). Read for sanity, not tuned on: the reference reached 23 of 30 (7 exits); the designated arm reached 29 of 30 (1 exit, no collision).
**Nothing was tuned.** HELD13 (9901 to 9960) is flown once, both arms, to `brain/subAvoidHeld13.<part>.jsonl`, committed unread, then read once.

## RESULT OF FOLLOW-UP 13: THE LEAST BAD HEADING, PRICING THE EDGE (2026-11-27; `brain/subAvoidHeld13.{0,1,2,3}.jsonl`, HELD13 = seeds 9901 to 9960, 120 flights, committed unread at `8422e9522`, read ONCE): **LEAST-EDGE BEATS LEAST**
| arm | reached | exits | ship collisions | berg collisions | timeouts | fires | turns | stuck |
|---|---|---|---|---|---|---|---|---|
| `avoid-arc-edge-least` (reference) | 48 | 12 | 0 | 0 | 0 | 37,120 | 24,419 | 12,701 |
| `avoid-arc-edge-least-edge` (designated) | **55** | 3 | 0 | 1 | 1 | 43,969 | 24,448 | 19,521 |

**The verdict (registered):** the designated arm arrives where the reference does not on 9 seeds, and the reverse on 2. Exact one-sided sign test: **p = 0.033 for the designated arm** (p = 0.994 the other way). **LEAST-EDGE BEATS LEAST.**
**Predictions.** **G1 held** (3 exits against 12). **G2 held** (no ship collisions in either arm). **G3 MISSED**: NO DIFFERENCE SHOWN was predicted at 55 percent; the 35 percent outcome came.
**The losses under the audit's classes** (`node brain/subAvoidLossAudit.mjs 13`; the audit's copy of the loop reproduced every HELD13 loss). Of the designated arm's 5 losses:
- **all 3 exits are quiet, with the plan's own arc leaving the band**: the class `nav-avoid-plan-edge` is aimed at;
- 1 berg hit while stuck on a ship;
- 1 timeout 34 m from the goal with the rule quiet.
**What it says.** Pricing the edge into the fallback removed the stuck-ship exits without bringing back the collisions: the trade FOLLOW-UPS 10 to 12 kept making is gone on this set. One seed set, said plainly: FOLLOW-UP 11 showed how a first win can fail to replicate. What is left is mostly the class the rule never sees.

## FOLLOW-UP 16 [SERIES B]: THE TWO DEPTH SERIES, RECONCILED (nextRounds entry `nav-series-reconcile`, its depth part; Keith, 2026-11-29: "lets do ... the nav series reconcile"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ANY OF ITS SEEDS IS FLOWN)

**The two rounds, read side by side (no run).** They do not contradict; they ask different questions on different worlds, and neither arm has been flown on the other's world.
- **Main's HELD77** (`brain/NAV_3D_WIP.md`, `brain/subNav3d.mjs`): walls that span the region -- a curtain of bergs (keel 32-44 m) the vessel must pass under, a ridge (crest 18-30 m) it must pass over, or both -- over islands, start and goal at 18-28 m.
  - Its arm `any+vertical` is a depth schedule computed once from the walls (window margin 5.6 m, the preview `|change| / 1 m/s x speed + 25 m` before each wall), flown by `subNavPlus.flyPlus`.
  - SUPPORTED: 40, 40 and 39 of 40 reached, against the plain plan's 0, 23 and 0.
- **Series B's HELD11** (`brain/subTerrain3dNav.mjs`): the hard-islands scenarios over a smooth seabed 47-105 m deep, where every berg can be dived under but none has to be.
  - Its arm `any+3d` drops every passable berg from the plan, holds the vessel below a berg's keel when it is within 20 m of it or heading at it within 90 m, and clamps the depth to 10 m above the floor under the hull and 20 m ahead (the sonar).
  - PARTLY SUPPORTED: the paired median path ratio 1.00 against a bar of 0.97, but shorter in 29 of 58 pairs and 4 % shorter summed.

**The differences that matter, listed from the code:**
- (a) Main's arm knows only the walls: with no wall in a scenario it asks the waypoint's depth, so it is the plain plan there (`subNav3d` says so and its gate holds it).
- (b) Series B's arm looks for the floor only 20 m ahead and keeps 10 m above it, at the same 1 m/s climb. Main's ridges rise to 18-30 m from a deep floor, and a climb of 10 m or more takes more than 20 m of track at cruise.
- (c) Series B's arm dives under a berg only when the berg is near or ahead, so a whole curtain is crossed as one berg seen 90 m ahead.

**THE QUESTIONS.**
- **Q1, series B's arm on main's world:** does `any+3d`, flown by its own loop (`flyTerrain`), cross main's walls as well as main's `any+vertical`?
  - Main's world is given to it as the scenario (islands, the curtain as bergs) and a floor function: the crest inside a ridge's x-range, 1000 m elsewhere.
  - Per kind it MATCHES iff it reaches at least 32 of 40 AND main's arm reaches at most 4 more of the paired scenarios than it does (main-only minus B-only at most 4).
  - **Q1 reads "SERIES B'S ARM CROSSES MAIN'S WALLS" if it MATCHES in all three kinds, "IN PART" in one or two, "NOT" in none.**
- **Q2, main's arm on series B's world:** does `any+vertical`, flown by its own loop (`flyPlus`, the plan at the shallower of the start and goal depths, the seabed as `groundAt`), take series B's dive-under shortcut?
  - **It MISSES THE SHORTCUT iff,** over the scenarios both arms reach, the summed path of main's arm over the summed path of series B's `any+3d` is at least 1.02. Otherwise it TAKES IT.

**THE SETS, fixed now (fresh; no nav set uses 16001-16330):**
- Main's world HELD16A: seeds 16001-16040 of each of its three kinds (120 scenarios).
- Series B's world HELD16B: seeds 16101-16160 of hard-islands over `terrainFor(seed)` (60 scenarios).
- DEV (checks only, never a result): main's world 16201-16212 of each kind; series B's world 16301-16330.
- Each arm is flown ONCE per scenario, and the files are committed before they are read.

**THE CHECKS (a failure: NOT WEIGHED):**
- Main's world: every wall inside the region, 130 m or more between the walls of `both`, every window feasible (Part 3's checks).
- Series B's world: every scenario has at least one berg passable under.
- Every flight has a finite path.
- **The adapters change nothing by default:** `flyTerrain` with no scenario and no floor given flies HELD11's first DEV seed exactly as before, held by a gate row. Main's arm on a world with no walls flies its own `any`, to the digit.

**EXPECTATIONS (written first):**
- **Q1:**
  - keel wall MATCHES, about 75 % (the curtain is passable and seen in time);
  - ridge MATCHES, about 30 % ((b): the 20 m look-ahead is too short for a 10-20 m climb);
  - both MATCHES, about 25 %;
  - the reading "IN PART", about 60 %; "CROSSES", about 20 %; "NOT", about 20 %.
- **Q2:** MISSES THE SHORTCUT, about 85 % ((a): with no walls main's arm is the plain plan, and HELD11's plain arm was about 4 % longer summed).

**What a result would not say.**
- Which arm is better in general: each was built for its own world.
- Anything about a sensed seabed or keel: both worlds are exact.
- Anything about the fleet rounds: they are the next part of this entry.

## RESULT OF FOLLOW-UP 16 [SERIES B] (2026-11-29; `node tools/ship/subDepthReconcileCmd.mjs held`, HELD16A = seeds 16001-16040 of main's three kinds, HELD16B = seeds 16101-16160 of hard-islands over terrainFor(seed); committed unread at `435a631cc`, then read ONCE; `brain/rig-results/sub-depth-reconcile/`)

**Before the read:**
- The module's new options, the study, its command and its gate were sabotaged (13 mutants; D2, D5 and D13 went 0 red on the first pass and red after row 4 was strengthened; logged in the gate's header).
- DEV (132 flights) passed its checks and was committed before HELD.
- Said plainly: the gate's own fixture, main's old DEV seed 1 (keel wall, outside every set of this round), showed series B's arm colliding on the curtain before HELD was flown. The registration was already committed and nothing in it moved.

**THE CHECKS: PASS.** The readings are weighed.

| world | kind | main's `any+vertical` | series B's `any+3d` | main only / B only | Q1 |
|---|---|---|---|---|---|
| main's | keel wall | 40 reached | 29 reached, 11 collided | 11 / 0 | FALLS SHORT |
| main's | ridge | 40 reached | 26 reached, 14 grounded | 14 / 0 | FALLS SHORT |
| main's | both | 40 reached | 21 reached, 15 grounded, 4 collided | 19 / 0 | FALLS SHORT |
| series B's | hard-islands | 60 reached | 57 reached, 3 collided | - | - |

On series B's world, over the 57 seeds both reach, the summed path of main's arm over series B's is **1.0409**.

**Q1: SERIES B'S ARM DOES NOT CROSS MAIN'S WALLS.**
**Q2: MAIN'S SCHEDULE MISSES SERIES B'S SHORTCUT** (4.1 % longer, past the 1.02 line).

**Against the expectations (written first):**
- keel wall MATCHES, about 75: NO;
- ridge MATCHES, about 30: NO;
- both MATCHES, about 25: NO;
- the reading "IN PART", about 60: NO; "CROSSES", about 20: NO; "NOT", about 20: YES;
- Q2 MISSES THE SHORTCUT, about 85: YES.

**What it says -- the two depth results, reconciled.** They never contradicted each other. Each arm is right for the world it was built on, and each fails in the other's world the way its design says it would.
- **Series B's dive-under arm cannot be trusted with walls it MUST cross.**
  - On the ridge it grounds in 14 of 40, read (b) of the registration: it looks for the floor only 20 m ahead and keeps 10 m above it at a 1 m/s climb, so a crest 18-30 m deep from a deep floor arrives faster than it can rise.
  - On the keel curtain it collides in 11 of 40, all while diving (the failed flights dove about 750-820 ticks, the arrivals a median 1,291).
  - The cause of those collisions was NOT bisected. The likely place is read (c): it treats the curtain berg by berg, each seen 90 m ahead or within 20 m, so it may not be deep enough at the curtain, or may release the depth between bergs.
  - Main's schedule, which plans the whole wall from the map, crosses all 120.
- **Main's schedule never dives on series B's world,** where no wall forces it: it is the plain plan there, as read (a) said, and flies 4 % farther than series B's arm. That is HELD11's 4 % gain, reproduced.
- **But it reaches all 60, where series B's arm reaches 57** (3 collisions). This is NOT a registered reading and nothing is tested by it. It suggests diving under a berg carries a collision risk the plain plan does not, which HELD11 (59 and 59) did not show.

**What it does not say.**
- Which arm a real vessel should fly: both worlds are exact maps.
- Why the curtain collisions happen: no trace was bisected.
- Whether a longer sonar look-ahead fixes the ridge: none was flown.

**What it leaves.**
- The depth part of `nav-series-reconcile` is DONE: there is no contradiction, and the measured boundary of each arm is recorded.
- Two follow-ons, if wanted:
  - (1) series B's arm with the floor seen far enough ahead for its climb, re-flown on the ridge;
  - (2) the curtain collisions bisected from their traces.
- The fleet part of the entry is still open.

## FOLLOW-UP 17 [SERIES B]: THE TWO FLEET SERIES, RECONCILED (nextRounds entry `nav-series-reconcile`, its fleet part; Keith, 2026-11-29: "lets do the fleet part next"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ANY OF ITS SEEDS IS FLOWN)

**The two, read side by side (no run).**
- **Main, 2026-11-17** (`brain/subTankNav.mjs`, commit aa3035d32): fleet avoidance BUILT INTO the tank's shipped navigator.
  - `step(state, t, dt, fleet, avoidFleet = true)` puts every other sub in the plan as a moving full-depth column of radius HULL_HALF (4 m), extrapolated along its velocity.
  - It is measured only descriptively, never registered: six couriers, seas 1-4, 300 s, contacts 22 to 6 and arrivals 61 to 46 (0.75).
- **Series B, FOLLOW-UP 12** (`brain/subFleetNav.mjs`, HELD12):
  - its REFERENCE is main's navigator called as `step(state, t, dt)`, with the fleet unseen;
  - its `fleet` arm is the same plan and goal logic WRITTEN OUT again, with every other sub a moving full-depth disc of 4 m at each replan;
  - PARTLY SUPPORTED: contacts 102 to 29 (0.28), arrivals 0.75 of the reference's.
- **The two measurements AGREE** (contacts cut by about 72 %, arrivals to 0.75). The rules differ only in how the obstacle is labelled (type "sub" with an id against type "ship" with a group) and in when the other subs are read (every step against every replan; the plan uses them only at a replan in both).
- **What has never been measured:** whether main's SHIPPED avoidance, which the Sub Aquarium page runs, flies as series B's registered `fleet` arm.

**THE MODULE CHANGE (default off).** `subFleetNav.flyFleet` accepts one more arm name, `main-fleet`, which is NOT added to FLEET_ARMS:
- main's navigator (`subTankNav.createNavigator`, arm any+predict), stepped with the other live subs ({ id, x, y, vx, vy, depth }) and avoidFleet on, exactly as the page's sim passes them.
- The two registered arms fly as before. A gate row holds a HELD12 record replayed to the digit.

**THE QUESTION.** On fresh seas, is main's shipped fleet avoidance series B's `fleet` arm?
- Per run (a sea and a fleet size), the two are THE SAME RUN iff their sub contacts, sea hits and arrivals are equal.
- **"MAIN'S SHIPPED AVOIDANCE IS SERIES B'S FLEET ARM"** iff they are the same run in at least 90 % of runs, AND pooled sub contacts and pooled arrivals are each within 10 % of the `fleet` arm's.
- **"THEY DIFFER"** otherwise, naming the measure and the size where they part.
- Reported beside it: the reference (`any+predict`, the fleet unseen) on the same runs, so HELD12's effect is seen again on fresh seas.

**THE SETS, fixed now (fresh; no nav set uses 16401-16530):**
- HELD17: seeds 16401-16430, fleets of 4 and 8, three arms (180 runs), flown ONCE and committed before it is read.
- DEV: seeds 16501-16505 (checks only).

**THE CHECKS (a failure: NOT WEIGHED):** every start drawn (4 and 8 subs on every sea); no run loses a vessel in an arm the other arms keep; the reference has at least one sub contact somewhere at N = 8 (something to avoid).

**EXPECTATION (written first):**
- "IS SERIES B'S FLEET ARM": about 70 %. The plan sees the same discs at the same replans; a difference would come from planShapes treating a "sub" and a "ship" differently, or the moment the others are read.
- The reference again has about three to four times the fleet arms' contacts, about 85 %.

**What a result would not say.** That avoidance is a good design (HELD12's costs stand). Anything about vertical separation: both rules use full-depth columns. That the page's frame timing matches: the page's sim is not flown, its navigator is.

## RESULT OF FOLLOW-UP 17 [SERIES B] (2026-11-29; `node tools/ship/subFleetReconcileCmd.mjs held`, HELD17 = seeds 16401-16430 at 4 and 8 subs, three arms, 240 s; committed unread at `3d7193311`, then read ONCE; `brain/rig-results/sub-fleet-reconcile/`)

**Before the read:**
- The `main-fleet` arm, the study, its command and its gate were sabotaged: 11 mutants, 10 red, and E4 declared equivalent (the fleet navigator's step ignores extra arguments).
- E10 gave NO VERDICT on the first pass: without the guard, the command flew HELD17 into the gate's temp folder past the harness's limit. The orphaned run was stopped, the command row was bounded to 20 s, and it is red now.
- DEV (30 runs) passed its checks and was committed before HELD.

**THE CHECKS: PASS.**

**THE VERDICT (registered): MAIN'S SHIPPED AVOIDANCE IS SERIES B'S FLEET ARM.**
- `main-fleet` and `fleet` are the same run in **60 of 60** (100 %): sub contacts, sea hits and arrivals equal in every sea at both sizes.
- Pooled: **31 sub contacts and 527 arrivals each** (sea hits 246 each).

**The reference (the fleet unseen), reported:** 119 sub contacts, 668 arrivals, 156 sea hits. So on fresh seas avoidance again cuts sub contacts to **0.26** of the reference's (HELD12: 0.28), keeps **0.79** of the arrivals (HELD12: 0.75), and puts the subs into the sea's obstacles **1.58** times as often (HELD12: 2.0).

**Against the expectations (written first):**
- "IS SERIES B'S FLEET ARM", about 70: YES, and identically, not within a tolerance.
- The reference with three to four times the fleet arms' contacts, about 85: YES (3.8 times).

**What it says.**
- The two fleet series are one rule written twice. The obstacle's label ("sub" with an id against "ship" with a group) and the moment the others are read change nothing a flight can show.
- So HELD12's registered result is a result about the navigator the Sub Aquarium page actually runs: contacts cut by about three quarters, about a fifth to a quarter of the arrivals lost, and more hits on the sea's obstacles.
- Main's descriptive run (22 to 6 contacts, arrivals 0.75) agreed with it already.

**What it does not say.** That the page's sim, with its frame timing, flies these runs: its navigator does, through series B's harness. Anything about vertical separation: both rules are full-depth columns, which is `nav-fleet-vertical`'s question.

**What it leaves.** The fleet part of `nav-series-reconcile` is DONE. With missions (FOLLOW-UP 13) and depth (FOLLOW-UP 16) done too, the entry keeps only its two small leftovers: the eight missions on which the two mission flyers differ (not bisected), and the slow arm's time limit, which differs between the series.

## FOLLOW-UP 18 [SERIES B]: THE PLAN'S OWN ARC KEPT IN THE BAND, AND FOLLOW-UP 13 ON A FRESH SET (backlog `nav-avoid-plan-edge`; Keith, 2026-11-30: "all of it"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** FOLLOW-UP 13's least-edge arm reached 55 of 60 on HELD13 (LEAST-EDGE BEATS LEAST, 9 to 2, p 0.033), and all 3 of its exits were the audit's QUIET PLAN-EDGE class: the rule never fired, while the plan's own heading, along the 35 m turning arc, left the 20 m band mid-turn. The rule tests the plan's heading for SHIPS only. The backlog entry also asks that FOLLOW-UP 13 be replicated before more is built on it: FOLLOW-UP 10's first win did not replicate (FOLLOW-UP 11).

**One change, in `brain/subAvoidNav.mjs`.** A new arm, `any+predict+edge+avoid-arc-edge-least-edge-plan`: FOLLOW-UP 13's designated arm exactly, except the TRIGGER. The rule now also fires when the PLAN'S OWN ARC leaves the band: `conflictArc` of the plan's heading with the edge test alone (no ships, no statics) at any whole second of the same 25 s look. When it fires (for a ship, for the edge, or both) the rest is unchanged: the same candidates in the same order, each refused on ships, statics and the band; the first that clears is flown; stuck, FOLLOW-UP 13's least-bad heading with the edge priced. FOLLOW-UPS 8 to 13's arms are not edited (their goldens stay). The record gains `edgeFires`, the ticks on which the rule fired for the edge alone.

**Arms flown, on one set:** `any+predict+edge+avoid-arc-edge-least` (FOLLOW-UP 12's designated), `any+predict+edge+avoid-arc-edge-least-edge` (FOLLOW-UP 13's designated) and `any+predict+edge+avoid-arc-edge-least-edge-plan` (**designated**), HELD5's world (hard-traffic, ships hold course), the same pilot.

**The set.** NEW: **HELD18, seeds 17701 to 17760 of hard-traffic (60 scenarios, 180 flights), flown ONCE** after the change and its gate rows are sabotaged, committed unread, read once. (The seed check: no file uses 17701 to 17760 as seeds; the numbers appear only in tools/ship/input-sets.json, a gate-input hash record, and as an unrelated id in brain/rig-results/head-to-head58.json.) DEV (seeds 1 to 30) once, the new arm and its reference, as a sanity run, not a result. The one amendment allowed before HELD18 is read: if DEV shows the change degenerate (`edgeFires` is 0, or the new arm flies exactly as its reference on every DEV seed), it is amended and written here. ALSO REPORTED FROM DEV: how many goals lie inside the band (a goal there would make the new trigger fire on the way in; the planner's field treats the band as a wall, so none is expected).

**Two verdicts, each on REACHED, paired, the exact one-sided sign test at p at most 0.05 either way.**
* **Q1 (the replication):** least-edge against least, word for word as FOLLOW-UP 13: LEAST-EDGE BEATS LEAST / LEAST BEATS LEAST-EDGE / NO DIFFERENCE SHOWN.
* **Q2 (the change):** plan against least-edge: PLAN BEATS LEAST-EDGE / LEAST-EDGE BEATS PLAN / NO DIFFERENCE SHOWN.
Reported: exits, collisions by kind, timeouts, fires / turns / stuck / edgeFires, and the designated arm's losses under the audit's classes (brain/subAvoidLossAudit.mjs, if it reads the new arm; else said).

**Predictions (scored held or missed, moving nothing).**
* **P1**: Q1 replicates (LEAST-EDGE BEATS LEAST). 45 percent.
* **P2**: the designated arm's exits are at most half its reference's (or both 0). 55 percent.
* **P3**: the designated arm reaches at least as many as its reference. 65 percent.
* **P4**: Q2 is NO DIFFERENCE SHOWN (the class is about 3 flights in 60, too few for the bar). 65 percent.
* **P5**: the designated arm's collisions are at most its reference's plus 2 (turning away from the edge sooner can turn into a ship). 60 percent.

**What a result would not say.** The band is the plan's own 20 m, not swept; one set of 60; the world is HELD5's (ships hold course), not the aquarium's.

### DEV NOTE TO FOLLOW-UP 18 [SERIES B] (2026-11-30; made BEFORE HELD18 was flown; DEV is not a result and nothing registered above is changed)
**Built:** `avoidHeadingArc`'s `planEdge`, the `any+predict+edge+avoid-arc-edge-least-edge-plan` arm, `PLAN_ARMS`, `HELD18` and the record's `edgeFires`; FOLLOW-UPS 8 to 13's arms untouched (their goldens unchanged). Gated in `brain/subAvoidNav-selfcheck.mjs` section 9 (8 mutants, every one red; Z3, a ship fire counted as edge-only, went 0 red first and got a row) and `tools/ship/subPlanEdgeStudy-selfcheck.mjs` (9 mutants, every one red), flown by `tools/ship/subPlanEdgeCmd.mjs`.
**DEV sanity run (seeds 1 to 30, the new arm and its reference; `brain/rig-results/sub-plan-edge/dev.json`):** NOT degenerate -- 10,656 edge-only fires, and the flights differ from the reference's -- so no amendment. No goal lies inside the band (none on HELD18 either). The reference reproduces FOLLOW-UP 13's DEV counts exactly (26,837 fires, 10,222 stuck, 29 of 30 reached). Read for sanity, not tuned on: the new arm reached 25 of 30 (4 timeouts, 1 berg, no exit), the reference 29 (1 exit).
**Nothing was tuned.** HELD18 (17701 to 17760) is flown once, all three arms, in four parts to `brain/rig-results/sub-plan-edge/held.{0,1,2,3}.json`, committed unread, then read once.

## RESULT OF FOLLOW-UP 18 (2026-11-30; `brain/rig-results/sub-plan-edge/held.{0,1,2,3}.json`, HELD18 = seeds 17701 to 17760, 180 flights, committed unread at `0735dae8f`, read ONCE): **Q1 LEAST-EDGE BEATS LEAST (FOLLOW-UP 13 REPLICATES); Q2 NO DIFFERENCE SHOWN**

| arm | reached | exits | collided (with ships) | timeouts | fires | turns | stuck | edge-only fires |
|---|---|---|---|---|---|---|---|---|
| `avoid-arc-edge-least` (FOLLOW-UP 12's) | 42 / 60 | 15 | 3 (0) | 0 | 38,121 | 25,409 | 12,712 | 0 |
| `avoid-arc-edge-least-edge` (FOLLOW-UP 13's, Q2's reference) | **51 / 60** | 5 | 4 (1) | 0 | 47,832 | 25,847 | 21,985 | 0 |
| `avoid-arc-edge-least-edge-plan` (designated) | 49 / 60 | **2** | 3 (0) | **6** | 80,604 | 48,266 | 32,338 | 28,554 |

**The verdicts (registered).** **Q1:** least-edge reached where least did not on 9 seeds and never the reverse -- p = 0.0020: **LEAST-EDGE BEATS LEAST.** FOLLOW-UP 13's result (9 to 2, p 0.033 on HELD13) replicates on a fresh set, more strongly. **Q2:** the plan arm reached where least-edge did not on 3 seeds, the reverse on 5 -- p 0.86 and 0.36: **NO DIFFERENCE SHOWN.**
**Predictions.** **P1 held** (Q1 replicated, put at 45 percent). **P2 held** (2 exits, at most half of 5). **P3 MISSED** (49 against 51). **P4 held** (Q2 NO DIFFERENCE SHOWN). **P5 held** (3 collisions against 4).
**What it says.** Pricing the edge into the stuck fallback is now a twice-shown gain (55 and 51 of 60 against 48 and 42): it is the turn-away rule to build on. Firing the rule when the plan's own arc leaves the band does what it was aimed at -- exits fall from 5 to 2 -- but the rule then fires for the edge 28,554 times and turns away from the plan's route near the sides, and 6 flights run out of time instead (none of the reference's did). The exits it saves are spent as timeouts, the same kind of one-term trade FOLLOW-UPS 10 to 12 kept making. Not tuned on, and not looked at flight by flight here: the loss audit (`brain/subAvoidLossAudit.mjs`) does not read the new arm, so where the 6 timeouts were is unread.
**What it would not say.** One set; the band the plan's own 20 m; HELD5's world, not the aquarium's.

## FOLLOW-UP 19 [SERIES B]: THE AQUARIUM'S COURIERS TURN AWAY (backlog `aquarium-courier-arc-edge`; Keith, 2026-11-30: "all of it" / "go"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** FOLLOW-UP 13's least-edge turn-away rule has now beaten the arm before it twice (HELD13 55 of 60, HELD18 51 of 60). It lives in `brain/subAvoidNav.mjs` only, flown in HELD5's open-sea world. The Sub Aquarium's couriers (`brain/subTankNav.mjs` `createNavigator`, used by `render/subAquariumSim.mjs`) fly the plan's heading straight (`H.hardTarget`) with no turn-away rule. In the tank a contact is COUNTED, not fatal (`hits`, a new contact after 1 s clear), and a sub outside the tank is steered back to the middle.

**One change.** The navigator gains an option `turnAway` (OFF by default, so every existing tank golden stays). When it is on, every tick the sub is inside the tank, the plan's heading is passed through `avoidHeadingArc` with FOLLOW-UP 13's options exactly (`edge`, `least`, `leastEdge`; not FOLLOW-UP 18's `planEdge`), from the sub's own heading. Three things are new, and nothing else:
* the region whose 20 m band the candidates keep off is the TANK (0..500 x 0..300), not `N.REGION`;
* obstacles are placed by the tank's own motion (`sceneAt`: ships fold back at their lane ends), not `H.posAt`;
* the other subs (when the fleet is avoided) count as SHIPS, each extrapolated along its velocity.
`subAvoidNav.mjs`'s `conflictArc`, `minClearArc` and `avoidHeadingArc` get `region` and `at` options for this. Their defaults are today's values, so FOLLOW-UPS 8 to 18's arms are not changed (their goldens stay). The depth rule is the plan's (an obstacle whose keel the sub passes beneath, at the shallower of its depth and the goal's, is skipped). The snapshot gains `fires`, `turns` and `stuck`.

**What is flown.** `tools/ship/tankNavRun.mjs`'s `flyCourier` exactly (one PD-autopilot sub from (100, 150) at 25 m, nominal hull, navigator seed 5, 600 tank-seconds, arm any+predict, no fleet), twice per sea: turnAway OFF (the reference) and ON (designated). Paired by sea.

**The set.** NEW: **HELD19, tank seas 19001 to 19060 (60 seas, 120 flights), flown ONCE** after the change and its gate rows are sabotaged, committed unread, read once. (The seed check: tank seas so far are 1 to 12 (FOLLOW-UP 4), 1201 to 1230 (the fleet study) and the courier tasks' 175001 and up. The numbers 19001 to 19060 appear elsewhere only as seeds of other generators, e.g. `brain/PLAIN_THIRD_AUDIT_WIP.md`, and in `tools/ship/input-sets.json`, a gate-input hash record.) DEV: seas 1 to 12 (FOLLOW-UP 4's, already flown), both arms, as a sanity run, not a result. The one amendment allowed before HELD19 is read: if DEV shows the change degenerate (no fire at all, or the ON flight equal to the OFF flight in every DEV sea), it is amended and written here.

**The verdict, on CONTACTS (`hits`), paired by sea, the exact one-sided sign test at p at most 0.05 either way.** A win is a sea where ON has fewer contacts than OFF; a loss, more; a tie is not counted. **TURN-AWAY CUTS CONTACTS / TURN-AWAY ADDS CONTACTS / NO DIFFERENCE SHOWN.**
**The guard, on ARRIVALS:** ON's total arrivals at least 0.9 times OFF's. (Turning away costs distance; a rule that halves the deliveries to save a bump is not wanted.)
Reported: arrivals, contacts, seas with a contact, seas with an arrival, travel, fires / turns / stuck, lost vessels.

**The default.** The aquarium's couriers turn away by default ONLY if the verdict reads TURN-AWAY CUTS CONTACTS AND the guard holds. Otherwise the option stays in code, OFF, and the backlog says why. (The same rule as the captains: a default moves on a registered win, never on a choice.)

**Predictions (scored held or missed, moving nothing).**
* **R1**: TURN-AWAY CUTS CONTACTS. 45 percent. (Contacts are about 0.9 a sea on FOLLOW-UP 4's seas, so many seas tie at 0 or 1.)
* **R2**: the guard holds. 70 percent.
* **R3**: ON's total contacts are at most two thirds of OFF's. 45 percent.
* **R4**: no vessel is lost in either arm. 85 percent.

**What a result would not say.** One courier, no fleet (the fleet path is gated, not measured); one start; the PD autopilot only; 600 s; the tank's seas, not the open sea's.

### DEV NOTE TO FOLLOW-UP 19 [SERIES B] (2026-11-30; made BEFORE HELD19 was flown; DEV is not a result and nothing registered above is changed)
**Built:**
* `subAvoidNav.mjs`: `conflictArc`, `minClearArc` and `avoidHeadingArc` take `region` and `at`. Their defaults are the open sea's, and FOLLOW-UPS 8 to 18's goldens are unchanged.
* `subTankNav.mjs`: `createNavigator`'s `turnAway` (off by default), with `TANK_REGION`, `asShips` and `turnAt`. The snapshot gains `turnAway`, `fires`, `turns` and `stuck`.
* `tankNavRun.mjs`: `flyCourier`'s `turnAway`.
* The study `tools/ship/tankTurnAwayStudy.mjs` and its command `tankTurnAwayCmd.mjs`.

**Gated:**
* `subAvoidNav-selfcheck` section 10: 10 mutants, every one red.
* `subTankNav-selfcheck` section 7: 21 mutants, every one red. K2 and K4, the band's two mutants, went 0 red first: every case sat mid-tank. Two by-the-wall rows were found by a search of placements.
* `tankTurnAwayStudy-selfcheck`: 14 mutants, every one red.

**DEV sanity run** (tank seas 1 to 12, off and on; `brain/rig-results/tank-turn-away/dev.json`): NOT degenerate. ON fired 19,497 times (14,260 turns, 5,237 stuck) and its flights differ from OFF's, so there is no amendment. OFF reproduces FOLLOW-UP 4's any+predict totals exactly (66 arrivals, 11 contacts). Read for sanity, not tuned on: ON had 64 arrivals and 10 contacts; no vessel was lost in either arm.

**Found while gating, not this round's:** `tools/ship/subAquariumPage-selfcheck.mjs` has one standing red (the depth view's islands to the floor: `floorLand` 0). It is red the same at the commit before this round's code, and no register names it. It is written into the backlog, neither fixed nor registered here.

**Nothing was tuned.** HELD19 (19001 to 19060) is flown once, off and on, in four parts to `brain/rig-results/tank-turn-away/held.{0,1,2,3}.json`, committed unread, then read once.

## RESULT OF FOLLOW-UP 19 (2026-11-30; `brain/rig-results/tank-turn-away/held.{0,1,2,3}.json`, HELD19 = tank seas 19001 to 19060, 120 flights, committed unread at `00deb845a`, read ONCE): **TURN-AWAY CUTS CONTACTS; THE GUARD HOLDS; THE DEFAULT MOVES TO ON**

| arm | arrivals | seas with an arrival | contacts | seas with a contact | travel | fires | turns | stuck | lost |
|---|---|---|---|---|---|---|---|---|---|
| turnAway OFF (the reference) | 326 | 60 / 60 | 72 | 40 | 104.4 km | 0 | 0 | 0 | 0 |
| turnAway ON (designated) | 309 | 60 / 60 | **58** | 38 | 104.5 km | 90,908 | 56,922 | 33,986 | 0 |

**The verdict (registered).** ON had fewer contacts than OFF in 17 seas and more in 7, with 36 ties. p = 0.032 (the reverse 0.989): **TURN-AWAY CUTS CONTACTS.** **The guard:** ON's 309 arrivals are 0.948 of OFF's 326, at least 0.9: **HOLDS.** So by the registered rule **the aquarium's couriers turn away by default.**
**Predictions.** **R1 held** (put at 45 percent). **R2 held**. **R3 MISSED** (58 is 0.81 of 72, not two thirds). **R4 held** (no vessel lost).
**What it says.** FOLLOW-UP 13's rule, carried into the tank, cuts a courier's contacts by about a fifth (72 to 58), on the third set it has been flown on and the first outside the open sea. It costs about 5 percent of the deliveries (17 arrivals in 60 seas of 600 s): the turn-away takes the sub off the plan's shortest route, and the distance sailed is the same. The rule fires on about 8 percent of the ticks. This was not tuned on and not looked at sea by sea here.
**What it would not say.** One courier, no fleet (the fleet path is gated, not measured); one start; the PD autopilot only; 600 s. A contact is counted, not a loss, so "fewer contacts" is the whole of the gain. The 7 seas where ON did worse are unread.

## FOLLOW-UP 20 [SERIES B]: THE CURRENT ESTIMATED FROM THE VESSEL'S OWN DRIFT (backlog `nav-current-estimated`; Keith, 2026-12-05: "yes, register 1 and 2, and 3, 4, and 5, after the three rounds"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** FOLLOW-UP 7's crab arm reached 60 of 60 at x1.0 and 48 of 60 at x1.5 (against `any`'s 56 and 38), but its planner was TOLD the mean current exactly. A vessel knows its velocity through the water (its log) and over the ground (its position fix) and has to infer the current from the difference, while the unsteady part moves under it. Does the crab's gain survive an estimate?

**The one change, in a new function of `brain/subCurrentNav.mjs` (the crab formula, the told arm and `brain/subHardNav.mjs` are not edited).** The crab's c is replaced by **c_est**, the mean of the horizontal (ground velocity minus water velocity) over the last **W = 63 s**, sampled once a second, from a buffer that **starts full of zeros** (so c_est starts at 0 and reaches a full window at t = 63 s). Ground velocity and water velocity are the vessel's true ones (a perfect log and fix, as FOLLOW-UP 3's list says); nothing else of the current is told.
- **W by one principle, not tuned:** the slowest part of `subTask.currentAt`'s unsteady current has an angular frequency of 0.1 to 0.25 rad/s, so a period of up to 2 pi / 0.1 = 62.8 s; a window of one such period, rounded up to the second, averages it out at its slowest. The faster part (0.5 to 1.0 rad/s, periods of 6 to 13 s) is averaged within it.
- The crab's clamp (0.9), V (3 m/s) and formula are FOLLOW-UP 7's; the margin is not raised (FOLLOW-UP 7 found the raised margin harmful).

**Arms flown:** `any` (the floor, FOLLOW-UP 7's byte for byte), `any+crab` (the ceiling: told the mean, FOLLOW-UP 7's byte for byte), `any+crab-est` (**designated**). Plan once at t = 0; everything else as in `flyHard`.

**Two strengths, FOLLOW-UP 7's:** x1.0 (`hardScenario(seed, "hard-current")` unchanged) and x1.5 (the mean and the unsteady amplitude both x 1.5).

**The set.** NEW: **HELD20, seeds 20001 to 20060 in each strength (120 scenarios, 360 flights), flown ONCE**, after the function, the study command and their gates are sabotaged. No file in this series uses seeds 20000 to 20999 (grep of this note, 2026-12-06). DEV (seeds 1 to 30) is flown once as a sanity run and is NOT a result; the one amendment allowed before HELD20 is read is to the start of the buffer, if DEV shows the zero start degenerate (the estimated arm turning away from its goal in the first window).

**Designated comparisons and verdict, paired on the same seeds.**
* **E1, against the floor:** `any+crab-est` against `any` at x1.5: **GAIN** if it reaches at least 5 more (FOLLOW-UP 7's bar).
* **E2, against the ceiling:** `any+crab-est` against `any+crab` at x1.5: **KEEPS THE GAIN** if it reaches at most 3 fewer.
* **SURVIVES THE ESTIMATE** if E1 and E2 both hold; **PARTLY** if one; **DOES NOT** if neither.
* At x1.0 the same two are reported (at 93 percent `any` has little room), not read.

**Predictions, written before DEV and HELD20 (scored held or missed, moving nothing).**
* **N1**: E1 holds. 60 percent.
* **N2**: E2 holds. 50 percent.
* **N3**: at x1.5 the estimated arm collides at most twice as often as the told arm. 60 percent.
* **N4**: at x1.0 the estimated arm reaches at least 57 of 60. 65 percent.
* **N5**: on the flights the estimated arm loses and the told arm reaches, the loss comes in the first 63 s (collision or a lasting turn off the course inside the first window) in at least half. 55 percent.

**What a result would not say.** FOLLOW-UP 3's, 5's and 7's lists stand (a perfect position fix and log, an exact map, one hull and autopilot, the current one generator's, x1.5 of my own making). The window is one principle's, not the best one; a filter that knows the current's form (a Kalman filter) is another round. The current in the cost stays open (`nav-current-in-field`).

**CLARIFICATION OF N5 (2026-12-06, written with the code and before DEV or HELD20 is flown; it defines words, it moves no bar):** a flight the estimated arm LOSES IN THE FIRST WINDOW is one, among those it loses and the told arm reaches on the same seed and strength, that either ended (collided or left) before t = 63 s, or at t = 63 s was more than **30 m** from where the told arm was at t = 63 s (both arms fly the same plan from the same start, so the gap is the estimate's turn off the course). Every record carries its position at t = 63 s for this. And the estimator is named `subCurrentNav.currentEstimator`, not `estimatedCurrent`.

**The code, after this is committed:** `subCurrentNav.estimatedCurrent` and the arm `any+crab-est`, gated and sabotaged in `brain/subCurrentNav-selfcheck.mjs`; `node tools/ship/subCurrentStudy.mjs --set held20 --write` writes `brain/subCurrentEstHeld20.jsonl`, committed unread, then read once.

### DEV NOTE TO FOLLOW-UP 20 [SERIES B] (2026-12-06; made BEFORE HELD20 was flown; DEV is not a result, and nothing registered above is changed)
`--set dev20`, 30 scenarios per strength, ran cleanly. At x1.5: `any` 16, `any+crab` 20, `any+crab-est` 21. At x1.0: 26, 28
and 28. No amendment was made. N4 and N5 are counts sized for HELD20's 60 flights, so they miss on DEV's 30 by construction.

## RESULT OF FOLLOW-UP 20 (2026-12-06; `brain/subCurrentEstHeld20.jsonl`, HELD20 = seeds 20001 to 20060 at x1.0 and x1.5, 360 flights, committed unread at `ba0809676`, sha256 dd778065..., read ONCE): **THE CRAB SURVIVES THE ESTIMATE**

| strength | arm | reached | collided | left | timeout | median time (s) | median path/chord | median min clearance (m) |
|---|---|---|---|---|---|---|---|---|
| x1.0 | any | 55/60 | 4 | 1 | 0 | 158.03 | 1.09 | 11.91 |
| x1.0 | any+crab (told) | 58/60 | 1 | 0 | 1 | 139.67 | 1.03 | 13.31 |
| x1.0 | **any+crab-est** | **58/60** | 1 | 0 | 1 | 136.18 | 1.04 | 12.96 |
| x1.5 | any | 40/60 | 8 | 2 | 10 | 144.93 | 1.10 | 9.21 |
| x1.5 | any+crab (told) | 49/60 | 3 | 0 | 8 | 138.10 | 1.04 | 13.30 |
| x1.5 | **any+crab-est** | **47/60** | 3 | 0 | 10 | 139.97 | 1.05 | 11.83 |

**The verdict (registered).**
* **E1:** at x1.5 the estimated crab reaches 47 against `any`'s 40, 7 more. At least 5 was needed: **HELD**.
* **E2:** it reaches 2 fewer than the told crab's 49. At most 3 was allowed: **HELD**.
* So **THE CRAB SURVIVES THE ESTIMATE**.

**Predictions.**
* **N1 held** (60).
* **N2 held** (50).
* **N3 held** (60): the same 3 collisions as the told crab.
* **N4 held** (65): 58 of 60 at x1.0.
* **N5 held** (55): of the 4 flights the estimated arm lost where the told arm reached, 2 were lost in the first window.

**What it says.**
* A crab that infers the mean current from its own drift, over one period of the current's slowest swing, keeps almost all of
  what the told crab gains. At x1.5 it reaches 47 against 49, where `any` reaches 40.
* At x1.0 it reaches as many as the told crab.
* Its extra losses at x1.5 are timeouts (10 against 8), not collisions.
* Half of the flights it lost where the told crab arrived went wrong inside the first 63 s, while its estimate was still
  filling from zero.

**What it would not say.** FOLLOW-UP 3's, 5's and 7's lists stand:
* a perfect position fix and log;
* an exact map;
* one hull and one autopilot;
* the current is one generator's;
* x1.5 is of my own making.

The window comes from one principle, and it was not tuned. A filter that knows the current's form, and a start that is not
zero, are other rounds.

## FOLLOW-UP 34 [SERIES B]: A FLOOR THAT RISES INTO THE VESSEL'S DEPTH (backlog `nav-3d-rough-floor`; Keith, 2026-12-20: "do the tsnc-vs-ktx2 measure, and then 6"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** FOLLOW-UP 11 drew a floor 47 to 105 m deep and no arm ever grounded, so the first half of `nav-3d-terrain` (a seabed that rises) was never tested, `any+floor` was `any`, and the dive-under result was only as good as that floor. This round draws a floor that comes into the vessel's depth.

**One new thing, in a new module `brain/subRoughFloor.mjs` (`brain/subTerrain3dNav.mjs` is called; it gains one option, `sonarSd`, default 0, that adds a reading error to the floor the arms read and leaves the grounding test on the true floor).**
1. **The floor** for a seed, a function (x, y): base uniform in [25, 45] m, one sinusoid along track (amplitude [2, 4] m, wavelength [100, 160] m) and one RIDGE across the route. The ridge sits at a fraction uniform in [0.35, 0.65] of the way from the start to the goal along the chord, runs across the chord, is centred up to 20 m off it, has a Gaussian profile along the chord (sigma 22 m) and a flat-topped profile across (half width uniform in [50, 90] m, so a vessel can go OVER, UNDER the arms' blindness, or ROUND it), and its crest is at a depth uniform in [14, 26] m. The start and the goal are not on the ridge.
2. **The same three arms** as FOLLOW-UP 11 (`any`, `any+floor`, `any+3d`), the same constants (ALTITUDE 10 m, DIVE_PAD 20 m, DIVE_LOOK_M 90 m), the same hard-islands scenario for the seed, the same autopilot. GROUNDED is the hull's lowest point at or under the TRUE floor.
3. **Two conditions on the same seeds.** EXACT: the arms read the floor exactly, as in FOLLOW-UP 11. NOISY: every floor reading (under the hull and 20 m ahead) has a Gaussian error of 0.3 m (the terrain mission's own sonar noise), a fresh draw each tick and each reading.

**The set.** NEW: **HELD34, seeds 34001 to 34060 (60 scenarios x 3 arms x 2 conditions, 360 flights), flown ONCE**, after the module, the study command and their gates are sabotaged. DEV (seeds 1 to 30) is flown once as a sanity run and is NOT a result. The one amendment allowed before HELD34 is read: if DEV shows the floor degenerate (the start or goal under the floor in most scenarios, or no arm ever grounding or ever reaching) I amend the ranges and write it here.

**Verdicts (EXACT condition; the noisy one is reported against them).**
* **FLOOR HELPS** = `any+floor` reaches at least 8 more of 60 than `any` AND its groundings are at most half `any`'s.
* **3D** (`any+3d` against `any+floor`, paired as FOLLOW-UP 11): SHORTER = the median over pairs both reached of path(any+3d) / path(any+floor) at most 0.97; SAFE = reaches no fewer than `any+floor` minus 2 and groundings plus collisions at most `any+floor`'s plus 2; SUPPORTED / PARTLY SUPPORTED / NOT SUPPORTED by the same rule.
* **NOISE-ROBUST** = under the NOISY condition `any+floor` reaches at least its EXACT count minus 3 and grounds at most 2 more than in EXACT.

**Predictions, written before DEV and HELD34 (scored held or missed, moving nothing).**
* **R1**: `any` grounds in at least 15 of 60 (EXACT). 65 percent.
* **R2**: `any+floor` grounds in at most 3 of 60. 65 percent.
* **R3**: `any+floor` reaches at least 45 of 60. 55 percent.
* **R4**: FLOOR HELPS. 70 percent.
* **R5**: SHORTER. 25 percent.
* **R6**: SAFE. 60 percent.
* **R7**: `any+3d` is held down by a keel in at least 10 of 60. 45 percent.
* **R8**: NOISE-ROBUST. 70 percent.

**What a result would not say.** FOLLOW-UP 3's and 5's lists stand (a perfect position fix, an exact map, no current, one hull and one autopilot). The floor is one ridge and sinusoids drawn by me, no cliffs, no overhangs; the sonar error is white and 0.3 m, nothing like a real return's dropouts; the vertical plan is a depth floor and not a 3D path search; ALTITUDE, DIVE_PAD and DIVE_LOOK_M were not swept; the plan itself is still a plan view, so a ridge is never planned round, only flown over by the depth clamp.

### DEV NOTE TO FOLLOW-UP 34 [SERIES B] (2026-12-20; made BEFORE HELD34 was read or flown; DEV is not a result and nothing registered above is changed)
`--set dev` (seeds 1 to 30, 3 arms, 2 conditions, 180 flights, 5 s) ran cleanly. The floor is a hazard: `any` grounded in 23 of 30 (EXACT and NOISY alike, it does not read the floor), `any+floor` in 6, and reached 12 against `any`'s 7. **The floor is NOT degenerate by the registered test** (the start or the goal at or under the floor in 9 of 30 seeds, 30 percent; the bar for an amendment was MOST), so **no amendment is made**, but it is not clean either: in those 9 the vessel starts grounded or its goal lies under the floor, so no arm can reach them, and 13 of 30 have an end within 3 m of the floor. That is a consequence of drawing a base of 25 to 45 m under start depths of 20 to 30 and goal depths of 15 to 40, which I did not check before registering. It is carried into HELD34 as it stands, and the verdicts and R1 to R8 are read on all 60 seeds as registered; the study also prints, labelled POST HOC and not the verdict, the same table on the seeds whose start and goal are both at least 3 m clear of the floor (17 of the 30 DEV seeds). On DEV, `any+3d` was held down by a keel in 4 flights (5 in NOISY) and matched `any+floor`'s outcomes. The sonar error moved nothing that DEV could see (the floor arms' counts are the same in both conditions). The module, the study command and their gate (`brain/subRoughFloor-selfcheck.mjs`) were sabotaged first: 19 mutants, 18 red, 1 equivalent (logged in the gate's header). HELD34 is flown next, once.

## RESULT OF FOLLOW-UP 34 (2026-12-20; `brain/subRoughFloorHeld34.jsonl`, HELD34 = seeds 34001 to 34060 over a rough floor, 3 arms x 2 conditions, 360 flights, committed unread at `4e0bff5c`, read ONCE from `node tools/ship/subRoughFloorStudy.mjs --set held34 --write`): **THE FLOOR ARM HELPS AND SURVIVES A NOISY SONAR; THE VERTICAL PLAN IS PARTLY SUPPORTED, AS BEFORE**

**Checks.** The floor is finite, every crest is as drawn, every path is finite. The start or the goal is at or under the floor in **12 of 60 seeds** (the degeneracy bar was more than half), so those 12 cannot be reached by any arm; 38 seeds have both ends at least 3 m clear.

| condition | arm | reached | grounded | collided | timeout | held down by a keel | median time (s) | path / chord | median min floor gap (m) |
|---|---|---|---|---|---|---|---|---|---|
| exact | any | 17/60 | 43 | 0 | 0 | 0 | 134.33 | 1.07 | -0.01 |
| exact | any+floor | **32/60** | 11 | 2 | 15 | 0 | 131.60 | 1.05 | 2.79 |
| exact | any+3d | 31/60 | 11 | 3 | 15 | 2 | 131.43 | 1.02 | 2.62 |
| noisy | any | 17/60 | 43 | 0 | 0 | 0 | 134.33 | 1.07 | -0.01 |
| noisy | any+floor | 32/60 | 11 | 2 | 15 | 0 | 131.58 | 1.05 | 2.79 |
| noisy | any+3d | 31/60 | 11 | 3 | 15 | 3 | 131.40 | 1.02 | 2.62 |

**The verdicts (registered).**
* **FLOOR HELPS: held.** `any+floor` reaches 32 against `any`'s 17 (15 more; 8 were needed) and grounds 11 times against 43 (at most half of 43 was allowed).
* **3D (`any+3d` against `any+floor`), exact: PARTLY SUPPORTED.** SHORTER missed (the paired median path ratio is 1.000; the bar 0.97). SAFE held (31 against 32, within 2; groundings plus collisions 14 against 13, within 2).
* **NOISE-ROBUST: held.** With 0.3 m of error on every floor reading `any+floor` reaches the same 32 and grounds the same 11. The two conditions differ in the arms' median time by 0.02 s and in no outcome.

**Predictions scored (moving nothing).** R1 held (65): `any` grounded in 43 of 60. R2 MISSED (65): `any+floor` grounded in 11, the bar 3. R3 MISSED (55): 32 reached, the bar 45. R4 held (70). R5 missed (25, as forecast against). R6 held (60). R7 MISSED (45): `any+3d` was held down by a keel in 2 flights, the bar 10. R8 held (70). Five of eight held; the three misses are all the same fact: far fewer flights end well than I expected.

**What it says.**
* On a floor that rises into the vessel's depth the blind arm grounds in 43 of 60 flights and the floor arm cuts that to 11, with no collision cost (2 against 0). Reading the floor 20 m ahead and holding 10 m above it is worth 15 arrivals here.
* A 0.3 m reading error on those readings changed no outcome in any of 120 paired flights. That is the registered white error on a clamp that is held 10 m off; it says nothing about dropouts or a bias.
* The vertical plan did almost nothing: on this floor (25 to 45 m) a berg is rarely passable under, so `any+3d` was held down by a keel in 2 flights, and its record is the floor arm's within a flight (31 against 32). FOLLOW-UP 11's gain was a deep-floor gain.

**Post hoc, from the 360 recorded flights (labelled; none of it was registered and none of it moves a verdict).**
* On the 38 seeds with both ends at least 3 m clear of the floor (the subset printed by the study, written into the DEV note before HELD34 was flown): `any` reaches 13 of 38 (34 percent) and grounds in 25; `any+floor` reaches 27 (71 percent), grounds in 3, collides in 0 and times out in 8; `any+3d` reaches 26, grounds in 3, collides in 1 and times out in 8.
* So the floor arm's remaining failures are mostly TIMEOUTS, not groundings: 15 of 60, 8 of the 38 clear seeds. The study did not look inside them. A held depth target 10 m above a ridge whose crest is 14 to 26 m deep asks for 4 to 16 m of depth, and I do not know whether those flights circled, hung over the ridge or ran short of time; the cause is unmeasured.

**What this would not say.** FOLLOW-UP 3's and 5's lists stand. One ridge and two sinusoids drawn by me; a white 0.3 m error and no dropouts; the plan is a plan view, so the ridge was never planned round, only flown over; 12 of the 60 seeds cannot be reached by any arm because the floor was drawn under their start or goal, which I did not check before registering (the registered bar for an amendment was most, and it was not met); ALTITUDE, DIVE_PAD and DIVE_LOOK_M were not swept.

**What it leaves open (entered in `tools/ship/nextRounds.mjs`).** `nav-3d-rough-floor` is closed. New: **`nav-floor-arm-timeouts`** (why do 15 of the floor arm's 60 flights time out, and is it the ridge) and **`nav-ridge-in-the-plan`** (a plan that routes round a ridge it can see, against the clamp that flies over it).

## FOLLOW-UP 35 [SERIES B]: THE OTHER SUBS AS DISCS WITH A KEEL (backlog `nav-fleet-vertical`; Keith, 2026-12-20: "do the tsnc-vs-ktx2 measure, and then 6"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** FOLLOW-UP 12's fleet arm made every other sub a full-depth column. Sub contacts fell 72 percent (29 against 102), but arrivals fell 28 percent (522 against 693), contacts with the sea doubled (280 against 137) and 14 percent of plans found no route. The entry named vertical separation as the water the plan could use.

**One new arm, `fleet-keel`, in the same module `brain/subFleetNav.mjs` (it gains the arm by name, as it gained `main-fleet`; the two registered arms and their constants are not changed).**
1. **`fleet-keel`** is the `fleet` arm with two changes. (a) Each other sub is a moving disc of the same 4 m radius whose KEEL is its depth plus the vessel's half height (0.6 m), not a full-depth column: the plan blocks it, as it blocks an iceberg, only when the keel plus the plan's own 5 m margin is deeper than the shallower of the courier's depth and its goal's, so a courier at least 5.6 m deeper than a sub plans under it. (b) When a replan finds no route from the courier's cell the courier's target speed is **1.0 m/s** (the cruise is 2.5) until the next replan, instead of flying on at cruise.
2. **The rest is HELD12's, unchanged:** the tank scene, N = 4 and N = 8, 240 s, the starts, replans every 3 s, exact positions and velocities of the other subs, the contact rule (under 8 m in plan view and under 5 m in depth, 1 s to clear).

**Three arms flown on the same seas:** `any+predict` (the reference), `fleet` (FOLLOW-UP 12's, the control) and `fleet-keel` (designated).

**The set.** NEW: **HELD35, seeds 35001 to 35030 (30 seas x 2 sizes x 3 arms = 180 fleet runs), flown ONCE**, after the module change, the study command and their gates are sabotaged. DEV (seeds 1 to 10) is flown once as a sanity run and is NOT a result. The one amendment allowed before HELD35 is read: if DEV shows the new arm degenerate (it never finds a plan blocked by a sub, so it is the reference; or every courier holds at 1 m/s for most of a run) I amend the keel margin or the hold speed and write it here.

**Designated comparison and verdict, `fleet-keel` against the reference, the sizes pooled** (the bars are FOLLOW-UP 12's). **GAIN** = its sub contacts are at most half the reference's. **KEEPS MOVING** = its arrivals are at least 0.9 of the reference's. **SUPPORTED** if both; **PARTLY SUPPORTED** if one; **NOT SUPPORTED** otherwise. Reported beside it and not part of it: its contacts with the sea against the reference's, and every figure against `fleet`.

**Predictions, written before DEV and HELD35 (scored held or missed, moving nothing).**
* **V1**: the reference has at least 1 sub contact in the median N = 8 run. 80 percent.
* **V2** (GAIN): holds. 55 percent.
* **V3** (KEEPS MOVING): holds. 45 percent.
* **V4**: `fleet-keel`'s arrivals are at least 1.10 times `fleet`'s. 65 percent.
* **V5**: `fleet-keel`'s contacts with the sea are at most 1.5 times the reference's. 40 percent.
* **V6**: the share of `fleet-keel`'s plans that find no route is at most half `fleet`'s. 70 percent.
* **V7**: `fleet-keel`'s sub contacts are at most twice `fleet`'s. 60 percent.

**What a result would not say.** FOLLOW-UP 12's list stands: every sub sees every other's exact position, depth and velocity; there is no negotiation (all run one rule); the model is the tank page's navigation and not the page; N = 4 and 8 are two sizes. The keel model passes UNDER a sub only: a courier shallower than a sub is blocked by its column and goes round, so the plan still cannot pass over. The keel margin (the plan's 5 m) and the hold speed (1.0 m/s) were not tuned or swept.

### DEV NOTE TO FOLLOW-UP 35 [SERIES B] (2026-12-20; made BEFORE HELD35 was read or flown; DEV is not a result and nothing registered above is changed)
`--set dev` (seeds 1 to 10, N = 4 and 8, three arms, 60 runs of 240 s, 248 s) ran cleanly and the new arm is NOT degenerate by the registered test: it finds plans blocked by a sub (no route in 226 of 3,249 plans at N = 4 and 909 of 6,490 at N = 8) and no courier was lost. Read for sanity, not tuned on, pooled over the two sizes: sub contacts 31 for the reference, 6 for `fleet`, **7 for `fleet-keel`**; arrivals 219, 161 and **163**; contacts with the sea 56, 87 and **77**; the share of plans with no route 0, 14.9 and **11.7** percent. So the keel arm keeps `fleet`'s contact gain, gives back almost none of the lost arrivals (163 against 161, 0.74 of the reference's) and moves the sea contacts and the no-route share a little toward the reference's. On DEV, V1, V2, V5 and V7 hold; V3, V4 and V6 miss. Nothing is amended. The module's depth hand-off was found NOT gated by its first pass (a sub's depth read as 0 survived) and a row was added; the study found a float flaw at its own V4 bar (1.10 x 200 = 220.00000000000003) and has a 1e-9 slack. HELD35 is flown next, once.

## RESULT OF FOLLOW-UP 35 (2026-12-20; `node tools/ship/subFleetVerticalStudy.mjs --set held35 --write`, HELD35 = seeds 35001 to 35030, fleets of 4 and 8, three arms, 240 s, 180 runs in `brain/subFleetHeld35.jsonl`, committed unread at `f4feec54`, read ONCE): **PARTLY SUPPORTED** -- the keel arm cut sub contacts to **22 against the reference's 118** (19 percent; the bar half) but kept only **477 of 656 arrivals** (0.73; the bar 0.9), no better than FOLLOW-UP 12's full-depth arm.

| fleet | arm | sub contacts | median / run | sea hits | arrivals | travel (km) | plans with no route |
|---|---|---|---|---|---|---|---|
| 4 | any+predict (reference) | 13 | 0 | 59 | 212 | 83.2 | 0 of 9,754 |
| 4 | fleet (control) | 8 | 0 | 82 | 176 | 82.4 | 896 of 9,750 (9.2%) |
| 4 | **fleet-keel** | **5** | 0 | 61 | 182 | 79.3 | 714 of 9,747 (7.3%) |
| 8 | any+predict (reference) | 105 | 3.5 | 95 | 444 | 166.5 | 0 of 19,546 |
| 8 | fleet (control) | 37 | 1 | 183 | 316 | 163.8 | 3,474 of 19,471 (17.8%) |
| 8 | **fleet-keel** | **17** | 0 | 150 | 295 | 151.8 | 2,671 of 19,459 (13.7%) |

No courier was lost in any run. Pooled: sub contacts 118 / 45 / 22, contacts with the sea 154 / 265 / 211, arrivals 656 / 492 / 477 (reference / `fleet` / `fleet-keel`).

**Verdict (registered).** GAIN: HELD (22 against 118). KEEPS MOVING: MISSED (477 against 656, 0.73). **PARTLY SUPPORTED.**

**Predictions scored (moving nothing).** **V1 held** (80): the reference's median N = 8 run has 3.5 sub contacts. **V2 held** (55). **V3 MISSED** (45). **V4 MISSED** (65): `fleet-keel`'s arrivals are 0.97 of `fleet`'s, not 1.10 times. **V5 held** (40): its contacts with the sea are 1.37 times the reference's (211 against 154), inside the 1.5 bar, though still above. **V6 MISSED** (70): its no-route share is 11.6 percent against `fleet`'s 14.9, not half. **V7 held** (60): 22 against 45. Four of seven held.

**Post hoc, from the 180 recorded runs (labelled; not registered; moves no verdict).** Paired on the same 30 seas, `fleet-keel` against `fleet`: contacts with the sea lower in 17 and higher in 3 at N = 4 (exact sign test p 0.003), lower in 17 and higher in 8 at N = 8 (p 0.11); sub contacts lower in 8 against higher in 4 at N = 4 (p 0.39) and lower in 13 against higher in 5 at N = 8 (p 0.10); arrivals higher in 8 against lower in 2 at N = 4 (p 0.11) and LOWER in 17 against higher in 8 at N = 8 (p 0.11). Against the reference, arrivals are lower in 19 of 19 differing seas at N = 4 and in 30 of 30 at N = 8. Distance travelled at N = 8 is 151.8 km against the reference's 166.5 and `fleet`'s 163.8: the keel arm covers about 9 percent less ground, and the 1 m/s hold is the one thing it does that `fleet` does not.

**What this says.** Using the vertical separation does what it was entered to do on the side of safety: the keel arm has fewer sub contacts than FOLLOW-UP 12's arm (22 against 45) and puts the couriers into the sea less (211 against 265), while its no-route share falls from 14.9 to 11.6 percent. It does not give the arrivals back: 477 against `fleet`'s 492. At N = 8 more seas lose arrivals than gain them. The arrivals are lost somewhere the keel does not reach: 11.6 percent of plans still find no route, and the keel arm's response to that (a hold at 1 m/s) shortens its travel by about 9 percent at N = 8, which would cost goals reached. Whether the hold is what costs them was not measured; no arm without the hold was flown.

**What this would not say.** FOLLOW-UP 35's registered list stands: exact positions, depths and velocities of the other subs, no negotiation, one rule for all, the tank page's navigation and not the page, two fleet sizes, a plan that passes UNDER a sub but never over, the plan's 5 m margin and the 1.0 m/s hold not tuned or swept.

**What it leaves open (entered in `tools/ship/nextRounds.mjs`).** `nav-fleet-vertical` is closed. New: **`nav-fleet-keel-hold-ablation`**, the same arm without the hold (and, as a second arm, with a hold at a higher speed), on fresh seas, to read whether the hold is the cost of the arrivals.

## FOLLOW-UP 36 [SERIES B]: THE FILTER AT OTHER RATES, OTHER PROCESS NOISES, AND A TURN-AWARE ONE (backlog `nav-estimate-filter-variants`; Keith, 2026-12-20: "do the tsnc-vs-ktx2 measure, and then 6"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** FOLLOW-UP 14 flew one filter: a constant-velocity Kalman filter observed once a second, with a process noise taken from the stopping ship's greatest acceleration (0.5 m/s squared), neither tuned. At 3 m of noise it kept the exact estimate's gain where ships stop and cost flights where they hold course; where ships turn nothing separated any belief from the schedule. One filter at one rate is one point.

**What is new, in `brain/subNoiseNav.mjs` (which gains arm names, as before; its registered arms and constants are not changed) and a new library `brain/subTurnFilter.mjs`.**
1. **Arm names.** `kf@3/o0.25` and `kf@3/o4`: the same filter observed every 0.25 s and every 4 s (the observation error is the same at each observation). `kf@3/q0.3` and `kf@3/q3`: the same filter with its process noise (the white acceleration, 0.5 m/s squared) multiplied by 0.3 and by 3. `imm@s`: **an interacting multiple model of three linear models**, a constant-velocity model and two coordinated-turn models with turn rates of **plus and minus 0.07 rad/s** (the reacting ship's own rate, `TURN_RATE`, from the ships' rules and not tuned), each with the same white acceleration of 0.5 m/s squared, a stay probability of 0.96 and 0.02 to each other model per observation, starting at 0.8 on the constant-velocity model and 0.1 on each turn model, mixed by the standard IMM cycle (mixing, a Kalman step per model, the Gaussian likelihood of the innovation, the model probabilities). The planner places a ship at the probability-weighted mean of the models' positions propagated to the time asked, and uses the mixed velocity where a velocity is read. Observed once a second. The start is the first observation and the ship's nominal velocity with a variance of 1 m/s squared, as the control's.
2. **The arms flown, in each of the three behaviours (`react-none`, `react-turn`, `react-stop`), 13:** the nominal arm, `exact` and `any+replan` (FOLLOW-UP 14's references); `kf@1.5`, `kf@3`, `kf@6` (the controls); `kf@3/o0.25`, `kf@3/o4`, `kf@3/q0.3`, `kf@3/q3`; `imm@1.5`, `imm@3` (**designated**), `imm@6`. The observation interval and the process noise are varied at the designated 3 m only; at 1.5 and 6 m they are not flown.
3. Everything else is FOLLOW-UP 14's: the ships and their reactions, the plan, the edge band, the yield speed 2.0 m/s, the ladder, 260 s, the autopilot.

**The set.** NEW: **HELD36 = seeds 36,001 to 36,060 of hard-traffic in each of the three behaviours (60 scenarios x 13 arms x 3 behaviours = 2,340 flights), flown ONCE**, after the module, the library, the study command and their gates are sabotaged. DEV (seeds 1 to 30) is flown once as a sanity run and is NOT a result. The one amendment allowed before HELD36 is read: if DEV shows the turn-aware filter diverging or never leaving the constant-velocity model (its turn probabilities stay under 0.05 on every ship in react-turn), I amend its stay probability and write it here.

**Checks first (a failure: NOT WEIGHED).** (1) `kf@3/o1/q1` is `kf@3`: the control arm and the variant at the base values fly the same flights on five DEV seeds. (2) The library: on a noiseless constant-velocity track the IMM holds the truth to a millimetre; on a noiseless constant-turn track at 0.07 rad/s its velocity error is below the constant-velocity filter's after 20 observations; its model probabilities sum to 1 at every step; its covariances stay symmetric. (3) Deterministic: the same seed, the same flights. (4) The same scenarios for every arm.

**The registered tests (paired by seed, "reached" counted, at 3 m).** For a filter F: **PRICE** = F reaches at least the nominal arm's count minus 1 in `react-none`; **STOP GAIN** = at least the nominal arm's plus 8 in `react-stop`; **TURN GAIN** = at least the nominal arm's plus 3 in `react-turn`. A filter is **WORTH ITS COST** iff all three hold. **The verdict, for the designated arm `imm@3`:** SUPPORTED iff it is worth its cost; PARTLY SUPPORTED iff two of the three hold; NOT SUPPORTED otherwise. The same three tests are printed for the control and the four variants and are not part of the verdict. **RATE** (reported): `kf@3/o0.25` reaches at least `kf@3`'s plus 3 in `react-none`.

**Predictions, written before DEV and HELD36 (scored held or missed, moving nothing).**
* **W1**: RATE holds (a faster observation rate lowers the price). 55 percent.
* **W2**: `kf@3/o4` reaches fewer than `kf@3` in `react-stop`. 65 percent.
* **W3**: `kf@3/q3` reaches at least `kf@3`'s plus 2 in `react-turn`. 40 percent.
* **W4**: `imm@3` TURN GAIN holds. 40 percent.
* **W5**: `imm@3` PRICE holds. 35 percent.
* **W6**: `imm@3` STOP GAIN holds. 50 percent.
* **W7**: the verdict is SUPPORTED. 15 percent.
* **W8**: `imm@3` reaches at least `kf@3`'s count in `react-turn`. 60 percent.

**What a result would not say.** FOLLOW-UP 14's list stands (Gaussian, independent noise, no association, no missed observations, the ships' rules mine, the vessel's own position exact). The turn rate in the IMM is the ships' own: a filter given the right answer to one number, so a gain is an upper bound on a turn-aware filter that has to find the rate; the stay probabilities and the starting probabilities are mine and were not tuned; the rate and the process noise are varied at 3 m only; and a cell of 60 scenarios moves by about nine between two sets.

### DEV NOTE TO FOLLOW-UP 36 [SERIES B] (2026-12-20; made BEFORE HELD36 was read or flown; DEV is not a result and nothing registered above is changed)
`--set dev` (seeds 1 to 30, three behaviours, 13 arms, 1,170 flights, 7 minutes) ran cleanly; the control held (`kf@3/o1/q1` is `kf@3`, flight for flight, 15 of 15). The registered degeneracy test for the turn-aware filter (its turn probabilities staying under 0.05 on every ship in `react-turn`) was NOT read directly: the flights do not log the model probabilities. What is on record is indirect: the `imm` arms fly different flights and carry a different velocity error from `kf` (0.57 against 0.54 m/s at 3 m in the median), and on a noiseless turn at the model's own rate the library's turn model reaches a probability of 0.54 (the gate). No amendment is made. Read for sanity, not tuned on (30 scenarios, so the bars of 60 are not tested on it; two sets differ by about five flights): at 3 m `react-none` nominal 20, `kf@3` 20, `imm@3` 16; `react-turn` nominal 21, `kf@3` 27, `imm@3` 24; `react-stop` nominal 20, `kf@3` 26, `imm@3` 28, `kf@3/o0.25` 29. DEV points at `imm@3` missing PRICE and holding the other two, and at the rate helping `react-stop` and not `react-none`; W1, W2, W3, W5 and W8 look missed. The bars and the predictions are NOT moved. HELD36 is flown next, once.

## RESULT OF FOLLOW-UP 36 (2026-12-20; `node tools/ship/subFilterVariantsStudy.mjs --set held36 --write`, HELD36 = seeds 36001 to 36060 of hard-traffic in each of three ship behaviours, 13 arms, 2,340 flights in `brain/subFilterVariantsHeld36.jsonl`, committed unread at `256aec30`, read ONCE): **NOT SUPPORTED for the turn-aware filter** -- `imm@3` held only the stop gain (57 against the nominal arm's 39) and missed the price (38 of 60 against 45 in `react-none`) and the turn gain (43 against 41)

The control held (`kf@3/o1/q1` is `kf@3`, flight for flight, 15 of 15). Reached of 60 (the nominal arm: 45 in `react-none`, 41 in `react-turn`, 39 in `react-stop`; FOLLOW-UP 6's `exact`: 45, 51, 55; the plain replan `any+replan`: 35, 48, 60):

| arm | react-none | react-turn | react-stop | worth its cost (price, stop gain, turn gain) |
|---|---|---|---|---|
| `kf@3` (control) | 46 | 43 | 52 | no (turn +2) |
| `kf@3/o0.25` | 45 | 45 | 55 | **yes** |
| `kf@3/o4` | 44 | 49 | 54 | **yes** |
| `kf@3/q0.3` | 48 | 48 | 54 | **yes** |
| `kf@3/q3` | 42 | 48 | 53 | no (price, 42 of 60) |
| **`imm@3`** (designated) | **38** | 43 | **57** | **no** (price -7, turn +2) |
| `kf@1.5` / `kf@6` | 45 / 39 | 48 / 45 | 52 / 53 | (not tested; 3 m only) |
| `imm@1.5` / `imm@6` | 45 / 41 | 46 / 40 | 58 / 57 | (not tested) |

**Verdict (registered, `imm@3`).** PRICE MISSED (38 against 45 minus 1). STOP GAIN held (57 against 39, +18). TURN GAIN MISSED (43 against 41, +2; the bar +3). By the rule: **NOT SUPPORTED** (one of three).

**Predictions scored (moving nothing).** **W1 MISSED** (55): a faster observation rate did not lower the price (45 against 46). **W2 MISSED** (65): the slow filter `kf@3/o4` reached MORE in `react-stop`, 54 against 52, not fewer. **W3 held** (40): `kf@3/q3` 48 against 43 in `react-turn`. **W4 MISSED** (40). **W5 MISSED** (35). **W6 held** (50). **W7 MISSED** (15, as forecast against). **W8 held** (60): 43 against 43. Three of eight held.

**Post hoc, from the 2,340 recorded flights (labelled; none of it was registered and none of it moves the verdict).** Paired against the nominal arm, gained / lost (exact sign test p): in `react-stop` every filter wins, `imm@3` 20 / 2 (p < 0.001), `kf@3/o0.25` 18 / 2, `kf@3` 17 / 4 (p 0.007); in `react-turn` nothing separates a filter from the schedule except possibly `kf@3/o4` 11 / 3 (p 0.057); in `react-none` the only filter that loses is `imm@3` 6 / 13 (p 0.17), and `kf@3/q3` 9 / 12. The velocity error in the median is 0.57 m/s for `imm@3` against 0.55 for `kf@3`, 0.23 for `kf@3/q0.3`, 1.23 for `kf@3/q3`. `imm@3` in `react-stop` (57) is above FOLLOW-UP 6's exact estimate (55) and `any+replan` is still at 60.

**What this says.**
* The three variants that pass all three tests (`o0.25`, `o4`, `q0.3`) do so by margins of one to a few flights, and the control misses the turn test by one (43 against 41 plus 3). A cell of 60 moves by about nine between two sets, so that these three are worth their cost and the control is not is NOT a result; what is robust is that every constant-velocity filter, at any of these rates and process noises, keeps most of the stop gain (52 to 55 against 39) and none costs more than a few flights in `react-none` except the loudest process noise (`q3`, 42).
* The turn-aware filter did not find a turn gain (43 against 41) and it cost 7 flights where ships hold course, the price the constant-velocity filter does not pay. The turn models, given the right rate, bend the predicted position of a ship that is holding course whenever the observation noise makes a turn look possible: that is a reading of what the price looks like, not something measured here. Its stop gain is the largest of the filters (57).
* The observation interval did not matter in the way the registration expected: a four-second filter was not worse than a one-second one.

**What this would not say.** FOLLOW-UP 14's list stands, and the registered ones: the IMM was given the ships' own turn rate (so its failure to find a turn gain is a lower bound on what a filter that has to estimate the rate would find); its stay and start probabilities are mine and untuned; the rate and process noise are varied at 3 m only; the model probabilities were not logged, so what the IMM believed at each ship was not read; and with cells of 60 the filters differ from one another by less than the noise.

**What it leaves open (entered in `tools/ship/nextRounds.mjs`).** `nav-estimate-filter-variants` is closed. New: **`nav-imm-price-in-react-none`** (read the IMM's model probabilities on ships that hold course, and a lower turn weight, to see where its 7-flight price comes from) and **`nav-filter-variants-replicate`** (the three variants that passed, and the control, on a fresh set: the passes are within the noise).

## DIAGNOSIS OF FOLLOW-UP 34's TIMEOUTS (2026-12-20; post hoc, a replay of recorded flights with no new set and no registered bar; backlog `nav-floor-arm-timeouts`)

**The question.** In HELD34 the floor arm (`any+floor`, EXACT condition) timed out in 15 of 60 flights. Was it the ridge?

**What was done.** The 15 flights were re-flown (the same seeds, arm and condition; they reproduce, all 15 time out) with a wrapper on the pilot that recorded the position, depth, target depth and speed every 5 s, and each was read against its floor, its ridge and its goal.

**What it found.**
* **Not the ridge.** In all 15 the vessel passed within 5.6 m of the goal's plan position at some point (the closest 0.3 to 5.6 m) and the vessel was moving at 2.7 m/s at the end, not held, circling or at the surface; its depth and target depth were 15 to 32 m, nowhere near the surface. Only 3 to 30 of the 78 samples of each flight were over the ridge's flank.
* **The goal's depth.** `MT.reached` needs the vessel within `REACH.depth` of the goal's depth as well as its position. The floor arm's depth target is the smaller of the goal's depth and the floor minus ALTITUDE (10 m). In **every one of the 15**, the floor at the goal is less than 10 m below the goal's depth (the gap is -8.0 to +7.0 m), so the clamp holds the vessel above the depth the goal asks for and the flight cannot end.
* **The contrast, over all 60 flights of the arm (EXACT).** Goal 10 m or more above the floor: 22 flights, 20 reached, 2 grounded, **0 timeouts**. Goal within 10 m above the floor: 29 flights, 12 reached, 11 timed out, 6 grounded. Goal under the floor: 9 flights, none reached (4 timeouts, 3 grounded, 2 collided).

**What it says.** The floor arm's timeouts are a rule of its own making, not a ridge effect: HELD34 drew goal depths of 15 to 40 m over a floor of 25 to 45 m, and a clamp that holds the vessel 10 m off the floor cannot arrive at a goal that is closer than that to the floor. The 15 are 11 of the 29 flights whose goal was within the altitude of the floor but above it and 4 of the 9 whose goal was under it. It was one of the three misses in the registered predictions (R3, `any+floor` reaching at least 45 of 60): the bar was not reachable with 38 of the 60 goals inside 10 m of the floor.

**What this does not say.** It is a replay of one arm in one condition on one set; the near-goal pass was read from a 5 s sampling of positions, so a closer pass may have been missed; whether the goal depth should override the altitude near a goal was not tried.

**What it leaves open (entered in `tools/ship/nextRounds.mjs`).** `nav-floor-arm-timeouts` is closed. New: **`nav-floor-arm-goal-rule`**: the clamp relaxed within a stated distance of the goal (the goal's depth wins when the floor at the goal is deep enough to hold the hull, and the flight is read at the goal's own floor gap), on fresh seeds and with the goals drawn to be at least 3 m above the floor.

## FOLLOW-UP 37 [SERIES B]: IS THE HOLD WHAT COSTS THE KEEL ARM ITS ARRIVALS (backlog `nav-fleet-keel-hold-ablation`; Keith, 2026-12-20: "do nav-floor-arm-timeouts and nav-fleet-keel-hold-ablation"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** FOLLOW-UP 35's keel arm cut sub contacts to 22 against the reference's 118 but reached only 477 of 656 arrivals (0.73), no more than FOLLOW-UP 12's full-depth arm (492), and travelled about 9 percent less at N = 8. Besides the keel it does one thing `fleet` does not: it holds at 1 m/s when a replan finds no route. Whether that hold is what costs the arrivals was not measured.

**Two arms added by name to `brain/subFleetNav.mjs` (its registered arms and `fleet-keel` are not changed; the navigator gains a `holdSpeed` option whose default is today's 1.0).**
* **`fleet-keel-nohold`**: `fleet-keel` without the hold: when a replan finds no route the courier keeps the plan's target and the cruise speed, as `fleet` does.
* **`fleet-keel-hold2`**: `fleet-keel` with the hold at 2.0 m/s.

**Four arms flown on the same seas:** `any+predict` (the reference), `fleet-keel` (FOLLOW-UP 35's, hold 1.0), `fleet-keel-nohold` (**designated**) and `fleet-keel-hold2`. N = 4 and N = 8, 240 s, everything else as in FOLLOW-UP 35.

**The set.** NEW: **HELD37, seeds 37001 to 37030 (30 seas x 2 sizes x 4 arms = 240 fleet runs), flown ONCE**, after the module change, the study command and their gates are sabotaged. DEV (seeds 1 to 10) is flown once and is NOT a result. The one amendment allowed before HELD37 is read: if DEV shows the hold never fires (no plan finds no route under `fleet-keel`, so the three keel arms fly the same runs) I amend nothing and say so, since then the question has the answer "no effect".

**Verdict, `fleet-keel-nohold` against the reference, sizes pooled (FOLLOW-UP 35's bars).** **GAIN** = its sub contacts are at most half the reference's. **KEEPS MOVING** = its arrivals are at least 0.9 of the reference's. **SUPPORTED** if both; **PARTLY SUPPORTED** if one; **NOT SUPPORTED** otherwise. **THE HOLD COSTS ARRIVALS** (reported beside it) = `fleet-keel-nohold`'s arrivals are at least 1.10 times `fleet-keel`'s.

**Predictions, written before DEV and HELD37 (scored held or missed, moving nothing).**
* **X1**: THE HOLD COSTS ARRIVALS. 40 percent.
* **X2**: GAIN holds for `fleet-keel-nohold`. 55 percent.
* **X3**: KEEPS MOVING holds for `fleet-keel-nohold`. 20 percent.
* **X4**: `fleet-keel-hold2`'s arrivals are at least `fleet-keel`'s and at most `fleet-keel-nohold`'s. 45 percent.
* **X5**: `fleet-keel-nohold`'s contacts with the sea are at least 1.10 times `fleet-keel`'s (the hold protects the sea). 50 percent.
* **X6**: `fleet-keel-nohold` travels at least as far as `fleet-keel`, summed. 85 percent.

**What a result would not say.** FOLLOW-UP 35's list stands. The hold speeds (1.0 and 2.0 m/s) are two points, not a sweep; the hold ends at the next replan (3 s); and the keel arm's other loss (11.6 percent of plans with no route) is not touched by this round.

### DEV NOTE and RESULT of FOLLOW-UP 37 (flown 2026-12-20)

**DEV (seeds 1 to 10, flown once, not a result).** The hold fires (no-route plans 208 to 994 of about 3,250 or 6,500 per cell), so the registered degeneracy test did not fire and nothing was amended. DEV read PARTLY SUPPORTED with the same X pattern HELD37 then showed.

**HELD37 (seeds 37001 to 37030, 240 runs, flown once, committed unread as `brain/subFleetHeld37.jsonl`). Verdict as printed: PARTLY SUPPORTED.**

| arm (sizes pooled) | sub contacts | sea hits | arrivals | travel (km) |
|---|---|---|---|---|
| any+predict | 115 | 144 | 638 | 249.9 |
| fleet-keel (hold 1.0) | 24 | 218 | 468 | 231.2 |
| fleet-keel-nohold | 31 | 258 | 500 | 246.6 |
| fleet-keel-hold2 | 28 | 235 | 480 | 238.2 |

* GAIN **held** (31 of 115 contacts, 0.27; bar 0.5). KEEPS MOVING **missed** (500 of 638, 0.78; bar 0.9). So removing the hold does not bring the keel arm back to the reference's arrivals.
* THE HOLD COSTS ARRIVALS **missed**: nohold's arrivals are 1.068 times fleet-keel's (bar 1.10). The hold costs about 7 percent of arrivals, not the 40 percent loss against the reference; most of the keel arm's lost arrivals are not the hold's.

**Expectations scored:** X1 missed (1.068 against 1.10; 40 percent); X2 held (55); X3 missed (20, as expected low); X4 held (hold2 480 lies between 468 and 500; 45); X5 held (258 against 1.10 x 218 = 240; 50); X6 held (85).

**Post hoc, labelled so (none of it a registered test).** Dropping the hold added 7 sub contacts (24 to 31) and 40 contacts with the sea, for 32 arrivals and 15 km. The hold is therefore a modest trade, not the main cost. Contacts with subs stay far below the reference's either way. The remaining arrivals gap (638 to 500) sits in the keel's other behaviour: plans with no route (about 7 to 15 percent of plans, 656 to 2,866 per cell) leave the courier on the old plan.

**What this does not say.** Two hold speeds, not a sweep; one seed set; the no-route share was not reduced; contacts with the sea rise when the hold goes, so "nohold" is not a free improvement; the 1.10 bar missed by 0.032 and a larger set could cross it.

## FOLLOW-UP 38 [SERIES B]: CAN A SHORTER LOOK-AHEAD CLOSE THE KEEL ARM'S NO-ROUTE GAP (backlog `nav-keel-no-route-share`; Keith, 2026-12-21: "do nav-keel-no-route-share"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** FOLLOW-UP 37 (HELD37): `fleet-keel` found no route in 3,434 of 29,188 plans (11.8 percent) and arrived at 0.73 of the reference; taking the hold away recovered only 7 percent of arrivals. The plan blocks every other sub as the capsule it sweeps in the next HORIZON_S = 30 s (`planShapes` mode "predict"); at 2.5 m/s that is a 75 m capsule per sub, and eight of them wall a 500 x 300 m tank.

**A diagnosis made before this registration (scratch script, five DEV seas of 1 to 5, N = 8, `fleet-keel`, 240 s; not a result and not committed).** Of 455 no-route plans: 84 have no route even with the sea's obstacles alone at that moment; 7 have the courier within 12 m of another sub's disc; 97 have the goal within 12 m of one; 351 are neither. So the other subs' predicted capsules, not a start or goal buried in one disc, are the usual cause. (The 84 are the sea's own: a goal the draw could not route to, as in FOLLOW-UP 34; this round does not touch them.)

**Two arms added by name to `brain/subFleetNav.mjs` (existing arms unchanged; the navigator gains a `horizons` option, default [HORIZON_S] = today's behaviour).** Both are `fleet-keel` (keel discs, hold 1.0 m/s when no route is found) with:
* **`fleet-keel-ladder`** (**designated**): a plan that finds no route is rebuilt with horizon 10 s and, if that fails too, with horizon 0 s (each other sub a disc where it is now). The hold applies only if all three fail. `horizons` [30, 10, 0].
* **`fleet-keel-h15`**: always 15 s, no fallback. `horizons` [15].

**Four arms flown on the same seas:** `any+predict` (the reference), `fleet-keel` (hold 1.0, 30 s), `fleet-keel-ladder` (designated), `fleet-keel-h15`. N = 4 and N = 8, 240 s, everything else as in FOLLOW-UP 35 and 37. `fallbackPlans` (plans whose route came from a shorter horizon) is counted.

**The set.** NEW: **HELD38, seeds 38001 to 38030 (30 seas x 2 sizes x 4 arms = 240 fleet runs), flown ONCE**, after the module change, the study command and their gates are sabotaged. DEV (seeds 1 to 10) is flown once and is NOT a result. The one amendment allowed before HELD38 is read: if DEV shows the designated arm never falls back (zero fallback plans) I amend nothing and say so.

**Verdict, `fleet-keel-ladder` against the reference, sizes pooled (FOLLOW-UP 35's bars).** **GAIN** = its sub contacts are at most half the reference's. **KEEPS MOVING** = its arrivals are at least 0.9 of the reference's. **SUPPORTED** if both; **PARTLY SUPPORTED** if one; **NOT SUPPORTED** otherwise. Reported beside it: **NO-ROUTE CUT** = the designated arm's no-route plans are at most half of `fleet-keel`'s, as a share of plans.

**Predictions, written before DEV and HELD38 (scored held or missed, moving nothing).**
* **Y1**: NO-ROUTE CUT holds. 85 percent.
* **Y2**: GAIN holds for the ladder arm. 45 percent (shorter capsules let subs pass closer).
* **Y3**: KEEPS MOVING holds. 40 percent.
* **Y4**: the ladder's arrivals are at least 1.10 times `fleet-keel`'s. 65 percent.
* **Y5**: the ladder's sub contacts are at least 1.5 times `fleet-keel`'s (the price of the cut). 60 percent.
* **Y6**: `fleet-keel-h15`'s arrivals are at least `fleet-keel`'s. 70 percent.
* **Y7**: the ladder's contacts with the sea are at most 1.10 times `fleet-keel`'s. 50 percent.

**What a result would not say.** FOLLOW-UP 35's list stands. Two horizons below 30 s, not a sweep; the 84 of 455 plans the sea alone blocks are not touched; the diagnosis is five DEV seas at one size; and a courier that falls back to a 0 s horizon is the other subs' plain discs, which is `fleet`'s optimism again.

### DEV NOTE and RESULT of FOLLOW-UP 38 (flown 2026-12-21)

**DEV (seeds 1 to 10, flown once, not a result).** The ladder falls back (156 and 733 fallback plans), so the registered degeneracy test did not fire and nothing was amended. DEV read PARTLY SUPPORTED.

**HELD38 (seeds 38001 to 38030, 240 runs, flown once, committed unread as `brain/subFleetHeld38.jsonl`). Verdict as printed: PARTLY SUPPORTED.**

| arm (sizes pooled) | sub contacts | sea hits | arrivals | travel (km) | no-route plans (share) |
|---|---|---|---|---|---|
| any+predict | 131 | 159 | 674 | 249.6 | 0 |
| fleet-keel | 21 | 230 | 506 | 230.0 | 3,605 (12.3 %) |
| fleet-keel-ladder | 31 | 221 | 519 | 243.0 | 1,037 (3.5 %); 2,461 fallback plans |
| fleet-keel-h15 | 33 | 216 | 555 | 235.5 | 2,518 (8.6 %) |

* GAIN **held** (31 of 131, 0.24). KEEPS MOVING **missed** (519 of 674, 0.77; bar 0.9).
* NO-ROUTE CUT **held**: the ladder's share is 0.29 of the keel arm's (bar 0.5). **But it bought 2.6 percent more arrivals (519 against 506), not the 10 percent Y4 asked for.** The no-route plans were not what held the arrivals down.
* The shorter single look-ahead did better on arrivals than the ladder: h15 555 (0.82 of the reference, 1.10 times the keel arm's) with a no-route share of 8.6 percent.

**Expectations scored:** Y1 held (85); Y2 held (45); Y3 missed (40); Y4 missed (65; 1.026 against 1.10); Y5 missed (60; contacts 31 against 21 is 1.48, bar 1.5, by a hair); Y6 held (70); Y7 held (50; 221 against 230).

**Post hoc, labelled so (none of it a registered test).** Cutting the no-route share from 12.3 to 3.5 percent moved arrivals by 13 of 506, so the keel arm's arrivals gap to the reference (about 25 percent) lies mostly elsewhere: travel is 8 percent short (230 km against 250) and the ladder recovers 13 km of it. The gap to the reference is 168 arrivals here; the ladder recovers 13 of them, and FOLLOW-UP 37's no-hold arm recovered 32 of its 170 (about 7 percent of the arrivals). Plausible but untested: a keel arm's plans are longer detours around the deeper discs. The no-route plans that remain (3.5 percent) are mostly the sea's own (a goal the sea alone blocks, FOLLOW-UP 34).

**What this does not say.** Two look-ahead settings and one ladder, not a sweep (15 s beat the ladder and 10 or 20 s were not flown); one seed set; the cause of the arrivals gap is not found, only shown not to be the no-route plans.

## FOLLOW-UP 39 [SERIES B]: WHICH LOOK-AHEAD SHOULD THE KEEL ARM FLY (backlog `nav-look-ahead-sweep`; Keith, 2026-12-21: "do nav-look-ahead-sweep and the tsnc-vs-ktx2-measure"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** FOLLOW-UP 38 flew two settings: the ladder 30/10/0 s (519 arrivals, 31 sub contacts, no-route share 3.5 percent) and a single 15 s look-ahead (555 arrivals, 33 contacts, 8.6 percent) against `fleet-keel` at 30 s (506, 21, 12.3 percent) and the reference (674, 131). 15 s beat the ladder on arrivals although the ladder had fewer no-route plans, which says the look-ahead's length matters beyond the no-route share. Two points are not a curve.

**Arms added by name to `brain/subFleetNav.mjs` (existing arms unchanged), each `fleet-keel` (keel discs, hold 1.0 m/s when no route) with:**
* **`fleet-keel-h10`**: always 10 s. `horizons` [10].
* **`fleet-keel-h20`**: always 20 s. `horizons` [20].
* **`fleet-keel-h15f0`**: 15 s and, if that finds no route, 0 s (discs where they are now). `horizons` [15, 0].
`fleet-keel-h15` (FOLLOW-UP 38, [15]) and `fleet-keel` (30 s) are flown again on the new seas.

**Six arms flown on the same seas:** `any+predict` (the reference), `fleet-keel` (30 s), `fleet-keel-h10`, `fleet-keel-h15` (**designated**), `fleet-keel-h20`, `fleet-keel-h15f0`. N = 4 and N = 8, 240 s, everything else as in FOLLOW-UP 35 to 38.

**The set.** NEW: **HELD39, seeds 39001 to 39030 (30 seas x 2 sizes x 6 arms = 360 fleet runs), flown ONCE**, after the module change, the study command and their gates are sabotaged. DEV (seeds 1 to 10) is flown once and is NOT a result. The one amendment allowed before HELD39 is read: if DEV shows `fleet-keel-h15f0` never falls back (zero fallback plans) I amend nothing and say so.

**Verdict, `fleet-keel-h15` against the reference, sizes pooled (FOLLOW-UP 35's bars).** **GAIN** = sub contacts at most half the reference's. **KEEPS MOVING** = arrivals at least 0.9 of the reference's. **SUPPORTED** if both; **PARTLY SUPPORTED** if one; **NOT SUPPORTED** otherwise. Reported beside it: **PEAK** = the look-ahead among 10, 15, 20 s with the most arrivals (ties to the longer).

**Predictions, written before DEV and HELD39 (scored held or missed, moving nothing).**
* **Z1**: GAIN holds for `fleet-keel-h15`. 70 percent.
* **Z2**: KEEPS MOVING holds for `fleet-keel-h15`. 25 percent.
* **Z3**: PEAK is 15 s. 35 percent.
* **Z4**: arrivals fall as the look-ahead lengthens: h10 >= h15 >= h20 >= `fleet-keel` (30 s). 40 percent.
* **Z5**: sub contacts rise as the look-ahead shortens: h10 >= h15 >= h20 >= `fleet-keel`. 55 percent.
* **Z6**: no-route plans, as a share of plans, fall as the look-ahead shortens: h10 <= h15 <= h20 <= `fleet-keel`. 85 percent.
* **Z7**: `fleet-keel-h15f0`'s arrivals are at least `fleet-keel-h15`'s. 55 percent.

**What a result would not say.** FOLLOW-UP 35's list stands. Three single look-aheads and one two-rung ladder; one seed set; the cause of the arrivals gap (`nav-keel-arrivals-gap`) is not touched.

### DEV NOTE TO FOLLOW-UP 39 [SERIES B] (2026-12-21; made BEFORE HELD39 was read or flown; DEV is not a result and nothing registered above is changed)

DEV (seeds 1 to 10, 120 runs, flown once). `fleet-keel-h15f0` falls back (86 and 378 fallback plans), so the registered degeneracy test did not fire and nothing was amended. DEV printed PARTLY SUPPORTED for `fleet-keel-h15` (GAIN held, KEEPS MOVING missed) with PEAK at 10 s: pooled arrivals 10 s 184, 15 s 179, 20 s 171, 30 s 163 (reference 219). DEV's pattern was Z1, Z4, Z6, Z7 held and Z2, Z3, Z5 missed; it moves nothing registered.

### RESULT of FOLLOW-UP 39 (flown 2026-12-21)

**HELD39 (seeds 39001 to 39030, 360 runs, flown once, committed unread as `brain/subFleetHeld39.jsonl`). Verdict as printed for `fleet-keel-h15`: PARTLY SUPPORTED. PEAK: 10 s.**

| arm (sizes pooled) | look-ahead | sub contacts | sea hits | arrivals | travel (km) | no-route share |
|---|---|---|---|---|---|---|
| any+predict | (30 s, no keel) | 101 | 146 | 643 | 250.2 | 0 |
| fleet-keel | 30 s | 24 | 227 | 496 | 231.5 | 11.6 % |
| fleet-keel-h20 | 20 s | 15 | 206 | 512 | 235.5 | 8.8 % |
| fleet-keel-h15 (designated) | 15 s | 29 | 196 | 528 | 236.6 | 8.1 % |
| fleet-keel-h10 | 10 s | 31 | 202 | 553 | 239.1 | 6.4 % |
| fleet-keel-h15f0 | 15 s, then 0 s | 24 | 185 | 539 | 244.2 | 3.1 % (1,401 fallback plans) |

* GAIN **held** for h15 (29 of 101, 0.29). KEEPS MOVING **missed** (528 of 643, 0.82; bar 0.9).
* Arrivals rise steadily as the look-ahead shortens (496, 512, 528, 553 for 30, 20, 15, 10 s), and the no-route share falls with it (11.6, 8.8, 8.1, 6.4 percent). No look-ahead flown reaches 0.9 of the reference's arrivals; the best, 10 s, reaches 0.86.

**Expectations scored:** Z1 held (70); Z2 missed (25); Z3 missed (35; the peak is the shortest look-ahead flown, 10 s, not 15); Z4 held (40); Z5 missed (55; contacts are not monotone: 31, 29, 15, 24 for 10, 15, 20, 30 s, because 20 s has fewer than 30 s); Z6 held (85); Z7 held (55; 539 against 528).

**Post hoc, labelled so (none of it a registered test).** Against the same keel arm at 30 s, 10 s gains 57 arrivals (11.5 percent) and loses 25 sea hits (227 to 202) for 7 more sub contacts (24 to 31); contacts stay below a third of the reference's. `fleet-keel-h15f0` has the fewest sea hits (185), 2.5 percent fewer arrivals than 10 s and the same contacts as the 30 s arm. The FOLLOW-UP 38 observation that 15 s beat the ladder on arrivals did not repeat as a gap to 10 s: shorter is simply better across what was flown, so the optimum is at or below 10 s and was not found. The remaining 14 percent of the reference's arrivals (643 against 553) is again not the no-route share.

**What this does not say.** Look-aheads shorter than 10 s were not flown alone (0 s appears only as a fallback); one seed set; contacts are not monotone in the look-ahead, so a "shorter is safer or riskier" claim about subs would be unsupported; the cause of the arrivals gap (`nav-keel-arrivals-gap`) is untouched.

## FOLLOW-UP 40 [SERIES B]: HOW SHORT CAN THE KEEL ARM'S LOOK-AHEAD GO (backlog `nav-look-ahead-shorter`; Keith, 2026-12-21: "do nav-look-ahead-shorter and basis-etc1s-bc1-transcode-measure"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** FOLLOW-UP 39 (HELD39): the keel arm's arrivals rose as its look-ahead shortened, 496, 512, 528 and 553 of the reference's 643 for 30, 20, 15 and 10 s, and its no-route share fell, 11.6, 8.8, 8.1 and 6.4 percent; sub contacts were 24, 15, 29 and 31 (not monotone). 10 s was the shortest flown alone, and 0.9 of the reference's arrivals (579) was not reached.

**Arms added by name to `brain/subFleetNav.mjs` (existing arms unchanged), each `fleet-keel` (keel discs, hold 1.0 m/s when no route) with:**
* **`fleet-keel-h0`**: look-ahead 0 s (every other sub a disc where it is now, with a keel). `horizons` [0].
* **`fleet-keel-h3`**: 3 s. `horizons` [3].
* **`fleet-keel-h5`**: 5 s (**designated**). `horizons` [5].
* **`fleet-keel-h10f0`**: 10 s, then 0 s if that finds no route. `horizons` [10, 0].
`fleet-keel-h10` (FOLLOW-UP 39) is flown again on the new seas.

**Six arms flown on the same seas:** `any+predict` (the reference), `fleet-keel-h10`, `fleet-keel-h0`, `fleet-keel-h3`, `fleet-keel-h5` (designated), `fleet-keel-h10f0`. N = 4 and N = 8, 240 s, everything else as in FOLLOW-UP 35 to 39.

**The set.** NEW: **HELD40, seeds 40001 to 40030 (30 seas x 2 sizes x 6 arms = 360 fleet runs), flown ONCE**, after the module change, the study command and their gates are sabotaged. DEV (seeds 1 to 10) is flown once and is NOT a result. The one amendment allowed before HELD40 is read: if DEV shows `fleet-keel-h10f0` never falls back (zero fallback plans) I amend nothing and say so.

**Verdict, `fleet-keel-h5` against the reference, sizes pooled (FOLLOW-UP 35's bars).** **GAIN** = sub contacts at most half the reference's. **KEEPS MOVING** = arrivals at least 0.9 of the reference's. **SUPPORTED** if both; **PARTLY SUPPORTED** if one; **NOT SUPPORTED** otherwise. Reported beside it: **PEAK** = the look-ahead among 0, 3, 5 and 10 s (single look-aheads) with the most arrivals (ties to the longer).

**Predictions, written before DEV and HELD40 (scored held or missed, moving nothing).**
* **W1**: GAIN holds for `fleet-keel-h5`. 60 percent.
* **W2**: KEEPS MOVING holds for `fleet-keel-h5`. 35 percent.
* **W3**: PEAK is shorter than 10 s. 55 percent.
* **W4**: arrivals fall as the look-ahead lengthens: h0 >= h3 >= h5 >= h10. 25 percent.
* **W5**: sub contacts fall as the look-ahead lengthens: h0 >= h3 >= h5 >= h10. 45 percent.
* **W6**: `fleet-keel-h0`'s sub contacts are at least twice `fleet-keel-h10`'s. 40 percent.
* **W7**: `fleet-keel-h10f0`'s arrivals are at least `fleet-keel-h10`'s. 50 percent.
* **W8**: the no-route share rises as the look-ahead lengthens: h0 <= h3 <= h5 <= h10. 80 percent.

**What a result would not say.** FOLLOW-UP 35's list stands. Four look-aheads and one ladder, one seed set; a 0 s look-ahead is `fleet`'s optimism with a keel (other subs as discs where they are); contacts were not monotone in FOLLOW-UP 39 and need not be here; `nav-keel-arrivals-gap` is not touched.

### DEV NOTE TO FOLLOW-UP 40 [SERIES B] (2026-12-21; made BEFORE HELD40 was read or flown; DEV is not a result and nothing registered above is changed)

DEV (seeds 1 to 10, 120 runs, flown once). `fleet-keel-h10f0` falls back (61 and 310 fallback plans), so the registered degeneracy test did not fire and nothing was amended. DEV printed NOT SUPPORTED for `fleet-keel-h5` (GAIN missed: 18 sub contacts against the reference's 31; KEEPS MOVING missed: 195 of 219 arrivals, 0.89) with PEAK at 0 s (208 arrivals, 0.95 of the reference's, with 22 sub contacts). Pooled DEV contacts by look-ahead 0, 3, 5, 10 s: 22, 19, 18, 7; arrivals 208, 194, 195, 184. It reads as a trade of arrivals against contacts as the look-ahead shortens; it moves nothing registered.

### RESULT of FOLLOW-UP 40 (flown 2026-12-21)

**HELD40 (seeds 40001 to 40030, 360 runs, flown once, committed unread as `brain/subFleetHeld40.jsonl`). Verdict as printed for `fleet-keel-h5`: PARTLY SUPPORTED. PEAK: 0 s.**

| arm (sizes pooled) | look-ahead | sub contacts | sea hits | arrivals | travel (km) | no-route share |
|---|---|---|---|---|---|---|
| any+predict | (30 s, no keel) | 106 | 137 | 687 | 250.1 | 0 |
| fleet-keel-h10 | 10 s | 32 | 195 | 580 | 238.7 | 6.6 % |
| fleet-keel-h10f0 | 10 s, then 0 s | 40 | 194 | 597 | 244.0 | 3.1 % (1,029 fallback plans) |
| fleet-keel-h5 (designated) | 5 s | 53 | 196 | 601 | 241.2 | 5.0 % |
| fleet-keel-h3 | 3 s | 71 | 204 | 621 | 242.5 | 4.3 % |
| fleet-keel-h0 | 0 s | 92 | 197 | 637 | 244.9 | 2.9 % |

* GAIN **held for h5 on the boundary: 53 sub contacts against half of 106, which is 53** (the bar is "at most", so it holds, with nothing to spare). KEEPS MOVING **missed** (601 of 687, 0.875; bar 0.9).
* The trade is clean and monotone. Arrivals rise and sub contacts rise together as the look-ahead shortens: 580 and 32 at 10 s, 601 and 53 at 5 s, 621 and 71 at 3 s, 637 and 92 at 0 s. **No arm flown holds both bars.** The one that clears KEEPS MOVING is 0 s (0.927) and the next, 3 s (0.904, 621 of 687); both fail GAIN (92 and 71 against the bar of 53). The no-route share falls to 2.9 percent at 0 s.

**Expectations scored:** W1 held (60; on the boundary); W2 missed (35); W3 held (55); W4 held (25); W5 held (45); W6 held (40; 92 against twice 32); W7 held (50; 597 against 580); W8 held (80).

**Post hoc, labelled so (none of it a registered test).** `fleet-keel-h10f0` has fewer sub contacts than h5 (40 against 53) for four fewer arrivals (597 against 601), so on these seas it dominates h5; the ladder's 1,029 fallback plans are the 0 s moments only when 10 s finds no route. Sea hits sit near 195 to 204 for every keel arm against the reference's 137, so the look-ahead does not move them. The two arms that clear KEEPS MOVING (3 s and 0 s) carry 71 and 92 sub contacts against the reference's 106, a cut of 33 and 13 percent; the arms that meet GAIN (10 s, 10 s then 0 s, 5 s) reach 0.844, 0.869 and 0.875 of its arrivals. The arrivals gap of those three is therefore 12.5 to 15.6 percent, and the no-route share does not explain it either: 0 s has the lowest share (2.9 percent) and still stops at 0.927.

**What this does not say.** One seed set; the frontier is read off five points, one of which (h10f0) is a different shape; the 53-against-53 GAIN is a single boundary and a replicate could land either side of it; the arrivals gap's cause (`nav-keel-arrivals-gap`) is still unexplained.

## FOLLOW-UP 41 [SERIES B]: DOES ANY LOOK-AHEAD SHAPE HOLD BOTH BARS, AND DOES FOLLOW-UP 40's BOUNDARY REPLICATE (backlog `nav-keel-frontier-replicate`; Keith, 2026-12-21: "do nav-keel-frontier-replicate and basis-uastc-rdo-size-measure"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** FOLLOW-UP 40 (HELD40): the keel arm's single look-aheads traded arrivals for sub contacts with no arm holding both bars. 5 s held GAIN on the boundary (53 of 53) and reached 0.875 of the reference's arrivals; 3 s reached 0.904 with 71 contacts (0.67 of the reference's); 10 s then 0 s had 40 contacts and 0.869. Shapes of a ladder other than 10 s then 0 s were not flown.

**Arms added by name to `brain/subFleetNav.mjs` (existing arms unchanged), each `fleet-keel` (keel discs, hold 1.0 m/s when no route) with:**
* **`fleet-keel-h5f0`**: 5 s, then 0 s if that finds no route. `horizons` [5, 0]. (**designated**)
* **`fleet-keel-h3f0`**: 3 s, then 0 s. `horizons` [3, 0].
`fleet-keel-h3` ([3]), `fleet-keel-h5` ([5]) and `fleet-keel-h10f0` ([10, 0]) are flown again on the new seas.

**Six arms flown on the same seas:** `any+predict` (the reference), `fleet-keel-h3`, `fleet-keel-h5`, `fleet-keel-h10f0`, `fleet-keel-h5f0` (designated), `fleet-keel-h3f0`. N = 4 and N = 8, 240 s, everything else as in FOLLOW-UP 35 to 40.

**The set.** NEW: **HELD41, seeds 41001 to 41030 (30 seas x 2 sizes x 6 arms = 360 fleet runs), flown ONCE**, after the module change, the study command and their gates are sabotaged. DEV (seeds 1 to 10) is flown once and is NOT a result. The one amendment allowed before HELD41 is read: if DEV shows `fleet-keel-h5f0` never falls back (zero fallback plans) I amend nothing and say so.

**Verdict, `fleet-keel-h5f0` against the reference, sizes pooled (FOLLOW-UP 35's bars).** **GAIN** = sub contacts at most half the reference's. **KEEPS MOVING** = arrivals at least 0.9 of the reference's. **SUPPORTED** if both; **PARTLY SUPPORTED** if one; **NOT SUPPORTED** otherwise. Reported beside it: **BOTH** = the arms of the five keel arms that hold GAIN and KEEPS MOVING together (a list, possibly empty).

**Predictions, written before DEV and HELD41 (scored held or missed, moving nothing).**
* **V1**: GAIN holds for `fleet-keel-h5f0`. 60 percent.
* **V2**: KEEPS MOVING holds for `fleet-keel-h5f0`. 30 percent.
* **V3**: BOTH is not empty (some arm holds both bars). 25 percent.
* **V4**: `fleet-keel-h5` holds GAIN again (the replicate of the 53-of-53 boundary). 50 percent.
* **V5**: `fleet-keel-h5`'s arrivals are between 0.845 and 0.905 of the reference's (HELD40's 0.875 plus or minus 0.03). 70 percent.
* **V6**: `fleet-keel-h5f0`'s sub contacts are at most `fleet-keel-h5`'s. 65 percent.
* **V7**: `fleet-keel-h3f0`'s arrivals are at least `fleet-keel-h3`'s. 55 percent.
* **V8**: `fleet-keel-h10f0` holds GAIN again. 85 percent.

**What a result would not say.** FOLLOW-UP 35's list stands. Five look-ahead shapes, one new seed set; a bar that is met by one count is a boundary and the set will say which side it fell on; `nav-keel-arrivals-gap` is not touched.

### DEV NOTE TO FOLLOW-UP 41 [SERIES B] (2026-12-21; made BEFORE HELD41 was read or flown; DEV is not a result and nothing registered above is changed)

DEV (seeds 1 to 10, 120 runs, flown once). `fleet-keel-h5f0` falls back (24 and 163 fallback plans), so the registered degeneracy test did not fire and nothing was amended. DEV printed PARTLY SUPPORTED for `fleet-keel-h5f0` (GAIN held with 11 sub contacts against the reference's 31; KEEPS MOVING missed, 197 of 219 arrivals, 0.90 to the rounding: 0.8995). BOTH was empty. Pooled DEV contacts and arrivals: h3 19 and 194; h5 18 and 195; h10f0 6 and 189; h5f0 11 and 197; h3f0 16 and 198. It moves nothing registered.

### RESULT of FOLLOW-UP 41 (flown 2026-12-21)

**HELD41 (seeds 41001 to 41030, 360 runs, flown once, committed unread as `brain/subFleetHeld41.jsonl`). Verdict as printed for `fleet-keel-h5f0`: PARTLY SUPPORTED. BOTH: none.**

| arm (sizes pooled) | look-ahead | sub contacts | sea hits | arrivals (share of reference) | no-route share |
|---|---|---|---|---|---|
| any+predict | (30 s, no keel) | 107 | 126 | 679 | 0 |
| fleet-keel-h3 | 3 s | 62 (0.58) | 204 | 588 (0.866) | 4.1 % |
| fleet-keel-h3f0 | 3 s, then 0 s | 57 (0.53) | 197 | 606 (0.892) | 3.1 % |
| fleet-keel-h5 | 5 s | 44 (0.41) | 177 | 576 (0.848) | 5.1 % |
| fleet-keel-h5f0 (designated) | 5 s, then 0 s | 47 (0.44) | 193 | 578 (0.851) | 3.1 % |
| fleet-keel-h10f0 | 10 s, then 0 s | 29 (0.27) | 198 | 587 (0.864) | 3.3 % |

* GAIN **held** for h5f0 (47 of 107; the bar is 53.5). KEEPS MOVING **missed** (578 of 679, 0.851; bar 0.9).
* **BOTH is empty.** The nearest to both bars is `fleet-keel-h3f0`: 57 contacts against the bar of 53.5 and 606 arrivals against the bar of 611.1, so it misses each by a small margin.
* **The 53-of-53 boundary did not replicate as a boundary.** `fleet-keel-h5` held GAIN again with room (44 against 53.5), and its arrivals were 0.848 of the reference's against HELD40's 0.875 and HELD40's 53 contacts. The difference between two seed sets (53 against 44 contacts, 0.875 against 0.848) is the noise to keep in mind when reading a single set: about 9 contacts or 3 points of arrivals share.

**Expectations scored:** V1 held (60); V2 missed (30); V3 missed (25); V4 held (50; with room); V5 held (70; 0.848 is 0.003 above the low edge of 0.845); V6 missed (65; 47 against 44); V7 held (55; 606 against 588); V8 held (85; 29 of 53.5).

**Post hoc, labelled so (none of it a registered test).** HELD40 and HELD41 are different seed sets (60 seas in all). Pooled over both, against the reference's 213 contacts and 1,366 arrivals: h3 133 contacts (0.62) and 1,209 arrivals (0.885); h5 97 (0.455) and 1,177 (0.862); h10f0 69 (0.32) and 1,184 (0.867). No look-ahead shape flown reaches both bars in either set or pooled, and the arrivals share saturates near 0.86 to 0.89 for everything with 0.62 of the reference's contacts or fewer. Sea hits are 177 to 204 for every keel arm against the reference's 126. The two-rung shapes did not beat the single look-aheads by a margin larger than the set-to-set noise.

**What this does not say.** One new seed set; the post hoc pooling mixes two sets' arms by hand and is not a test; look-ahead is not the whole story (the arrivals gap of 10 to 15 percent persists at every setting and is still unexplained, `nav-keel-arrivals-gap`); no setting between 3 s and 0 s with a ladder (a 0 s ladder at 1 s or 2 s) was flown.

## DIAGNOSIS OF THE KEEL ARM'S ARRIVALS GAP (backlog `nav-keel-arrivals-gap`; Keith, 2026-12-21: "do nav-keel-arrivals-gap, and the still owed items"; a diagnosis, not a registered round: no set was reserved, nothing here is scored held or missed, and nothing registered above is changed)

**What was open.** FOLLOW-UP 37 to 41 found that neither the hold, the no-route share nor the look-ahead explains why the keel family reaches 0.75 to 0.89 of the reference's arrivals. `tools/ship/subFleetGapDiag.mjs` (committed; it copies `flyFleet`'s loop so each tick can be measured, with no verdict and no bars) flew the seas of seeds 41001 to 41012 (HELD41's first twelve, read here for a diagnosis only), N = 4 and 8, 240 s, for `any+predict`, `fleet-keel` (30 s) and `fleet-keel-h5`: 144 couriers an arm.

| | any+predict | fleet-keel (30 s) | fleet-keel-h5 |
|---|---|---|---|
| arrivals | 276 | 199 (0.72) | 244 (0.88) |
| couriers with 0 arrivals | 0 | 12 | 3 |
| completed legs: straight distance | 219.6 m | 215.3 m | 218.9 m |
| completed legs: path | 283.5 m | 299.2 m | 287.7 m |
| completed legs: path over straight | 1.291 | 1.390 | 1.314 |
| completed legs: duration | 97.6 s | 109.6 s | 102.0 s |
| mean speed | 2.89 m/s | 2.67 m/s | 2.80 m/s |
| ticks under 2 m/s | 0.0 % | 10.7 % | 4.5 % |
| ticks off the goal bearing by over 30 degrees | 38.2 % | 50.8 % | 42.9 % |
| couriers whose unfinished last leg is over 150 s | 0 | 21 | 11 |

**What it says.**
* **The goals are not harder.** Straight distance per leg is within 2 percent across the arms, so the keel arms are not drawing farther goals.
* **A tail of stalled couriers, not a uniform slowdown.** The completed legs of `fleet-keel` take 12 percent longer than the reference's (109.6 against 97.6 s), which on its own would cost about 11 percent of arrivals. The measured gap is 28 percent. The rest is 21 of 144 couriers (15 percent) that have been on one leg for over 150 s at the end, against none for the reference, and 12 that never arrived. Those 21 spent a mean of 525 m of path on a leg whose straight distance is 235 m. Counting their 150 or more seconds each at the reference's pace, they account for roughly half of the 77 missing arrivals (a rough estimate, not a measurement); the hold (10.7 percent of ticks) and the longer completed legs account for most of the rest.
* **Two kinds of stall.** Nine of the 21 came within 30 m of their goal (closest 16 m on average) but not within the 10 m the arrival test wants (`MT.REACH` is 10 m horizontally and 4 m in depth); they spent 21 percent of the leg within 30 m of it and 586 m of path on a 220 m leg. Twelve never came within 50 m (closest 119 m on average, 480 m of path on a 274 m leg). `fleet-keel-h5` has 3 and 8 of them.
* **Subs at the goal do not explain the near-goal stalls.** Another sub was within 20 m of the goal in 13 percent of the courier's ticks within 40 m of it (9 percent for h5), so they are not mostly a goal held by another sub. Their no-route share (17 percent of plans on that leg, 17.5 percent for the far ones) is above the arm's overall 11.8 percent but is far from all of the leg, so they are not mostly holds either.
* **So the cause of the stalls is not found.** What is shown: the gap is a stall tail (about 10 to 15 percent of couriers) rather than a speed loss, the tail is shorter with a short look-ahead (11 against 21), and it needs a subs-in-the-plan explanation because the reference, which ignores subs, has none.

**What this does not say.** Twelve seas of one seed range, read for a diagnosis, no replicate; the counterfactual "half of the gap" is arithmetic on means, not a flown test; a stall's cause (an oscillating plan, a goal cell blocked by a moving capsule, a ladder-field cycle) was not identified; and the near-goal stalls could reflect the 10 m arrival radius against a planner whose inflation (hull half plus margin) keeps the courier near but outside it.

## FOLLOW-UP 42 [SERIES B]: DOES A STALL WATCHDOG CLOSE THE KEEL ARM'S ARRIVALS GAP (backlog `nav-keel-stall-watchdog`; Keith, 2026-12-21: "do nav-keel-stall-watchdog and nav-keel-stall-cause"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** The diagnosis above found the keel arm's arrivals gap to be a tail: 21 of 144 `fleet-keel` couriers (11 of 144 for `fleet-keel-h5`) spent over 150 s on one leg, against none for the reference, while the legs that did finish were only about 12 percent longer. If that is the whole story, a courier that gives up a stuck leg and draws a new goal should recover most of the gap without the cause being known. If it does not, the stall is not the gap.

**The rule (one rule, fixed here).** A courier's leg starts when its goal is drawn. The watchdog fires when, on that leg, **the elapsed time passes 120 s, or the path flown passes 2.5 times the straight distance from the leg's start to its goal and is also over 300 m**. It then draws a new goal exactly as an arrival does (same generator, same rules), without counting an arrival, and starts a new leg. Nothing else about the navigator changes. Fired watchdogs are counted (`watchdogGoals`).

**Arms added by name to `brain/subFleetNav.mjs` (existing arms unchanged):**
* **`fleet-keel-wd`**: `fleet-keel` (30 s look-ahead, keel discs, hold 1.0 m/s) with the watchdog.
* **`fleet-keel-h5wd`**: `fleet-keel-h5` (5 s look-ahead) with the watchdog. (**designated**: the keel arm nearest both bars in FOLLOW-UP 40 and 41)

**Measures added to each run and to the study.** `stalls`: couriers whose last arrival (or the start) is more than 150 s before the end of the run, which a watchdog's new goal does NOT reset (so it is not zero by construction); `watchdogGoals`.

**Five arms flown on the same seas:** `any+predict` (the reference), `fleet-keel`, `fleet-keel-wd`, `fleet-keel-h5`, `fleet-keel-h5wd`. N = 4 and N = 8, 240 s, everything else as in FOLLOW-UP 35 to 41.

**The set.** NEW: **HELD42, seeds 42001 to 42030 (30 seas x 2 sizes x 5 arms = 300 fleet runs), flown ONCE**, after the module change, the study command and their gates are sabotaged. DEV (seeds 1 to 10) is flown once and is NOT a result. The one amendment allowed before HELD42 is read: if DEV shows the watchdog never fires (`watchdogGoals` zero in every `-wd` DEV run) I amend nothing and say so.

**Verdict, `fleet-keel-h5wd` against the reference, sizes pooled (FOLLOW-UP 35's bars).** **GAIN** = sub contacts at most half the reference's. **KEEPS MOVING** = arrivals at least 0.9 of the reference's. **SUPPORTED** if both; **PARTLY SUPPORTED** if one; **NOT SUPPORTED** otherwise. Reported beside it: **BOTH** = the keel arms of the four that hold both bars together.

**Predictions, written before DEV and HELD42 (scored held or missed, moving nothing).**
* **V1**: GAIN holds for `fleet-keel-h5wd`. 60 percent.
* **V2**: KEEPS MOVING holds for `fleet-keel-h5wd`. 45 percent.
* **V3**: `fleet-keel-h5wd`'s stalls are fewer than half `fleet-keel-h5`'s. 60 percent.
* **V4**: `fleet-keel-wd`'s arrivals are at least `fleet-keel`'s. 70 percent.
* **V5**: `fleet-keel-h5wd`'s arrivals are at least `fleet-keel-h5`'s. 70 percent.
* **V6**: `fleet-keel-h5wd`'s sub contacts are at most 1.25 times `fleet-keel-h5`'s. 60 percent.
* **V7**: BOTH is not empty. 35 percent.
* **V8**: `fleet-keel` has more stalls than `fleet-keel-h5` (the diagnosis' 21 against 11, replicated). 65 percent.

**What a result would not say.** FOLLOW-UP 35's list stands. One rule with one pair of bars (120 s, 2.5 times and 300 m); a watchdog that works shows the gap is a tail, not why the tail forms (`nav-keel-stall-cause`, diagnosed separately and post hoc); a new goal changes which legs are flown, so arrivals are compared pooled, not leg for leg.

### DEV NOTE TO FOLLOW-UP 42 [SERIES B] (2026-12-21; made BEFORE HELD42 was read or flown; DEV is not a result and nothing registered above is changed)

DEV (seeds 1 to 10, 100 runs, flown once). The watchdog fires (27 and 60 goals for `fleet-keel-wd`, 15 and 52 for `fleet-keel-h5wd`), so the registered degeneracy test did not fire and nothing was amended. DEV printed PARTLY SUPPORTED for `fleet-keel-h5wd` (GAIN held; KEEPS MOVING missed: 159 of 219 arrivals, 0.73). BOTH was empty. The watchdog arms did WORSE than the arms they extend on DEV, which the registration did not predict: arrivals 123 against `fleet-keel`'s 163 and 159 against `fleet-keel-h5`'s 195, and more stalls (45 against 14, 34 against 8). Pooled DEV V1 to V8: V1 held, V2 missed, V3 missed, V4 missed, V5 missed, V6 held, V7 missed, V8 held. HELD42 is flown as registered. It moves nothing registered.

### RESULT of FOLLOW-UP 42 (flown 2026-12-21)

**HELD42 (seeds 42001 to 42030, 300 runs, flown once, committed unread as `brain/subFleetHeld42.jsonl` at `54d7b829`; one thing to say plainly: while the flight ran I tailed its output and saw the last line, V8 HELD, before the data was committed). Verdict as printed for `fleet-keel-h5wd`: PARTLY SUPPORTED. BOTH: none.**

| arm (sizes pooled) | sub contacts | sea hits | arrivals (share of reference) | stalls | watchdog goals | no-route share |
|---|---|---|---|---|---|---|
| any+predict | 118 | 148 | 685 | 5 | 0 | 0 |
| fleet-keel | 30 (0.25) | 220 | 500 (0.730) | 55 | 0 | 12.2 % |
| fleet-keel-wd | 26 (0.22) | 222 | 368 (0.537) | 147 | 277 | 12.1 % |
| fleet-keel-h5 | 50 (0.42) | 201 | 585 (0.854) | 31 | 0 | 5.2 % |
| fleet-keel-h5wd (designated) | 54 (0.46) | 202 | 481 (0.702) | 102 | 208 | 5.0 % |

* GAIN **held** for h5wd (54 of 118; the bar is 59). KEEPS MOVING **missed**: 481 of 685 is 0.702, against a bar of 0.9 and against `fleet-keel-h5` alone at 0.854.
* **The watchdog made the gap larger.** It fired 277 and 208 times and arrivals fell by 132 (`fleet-keel`) and 104 (`fleet-keel-h5`). Stalls, which a new goal does not reset, rose from 55 to 147 and from 31 to 102.
* `fleet-keel-h5` held GAIN again on a third set (50 of 118; the bar is 59).

**Expectations scored:** V1 held (60); V2 missed (45); V3 missed (60; 102 stalls against 31, where fewer than 15.5 was needed); V4 missed (70; 368 against 500); V5 missed (70; 481 against 585); V6 held (60; 54 against a limit of 62.5); V7 missed (35); V8 held (65; 55 against 31, the diagnosis' direction again). Two held of eight on the arms' own effect; the registered expectation (a watchdog that at worst does no harm) was wrong.

**Post hoc, labelled so (none of it a registered test).**
* The loss is read as the watchdog cutting legs that would have finished: in the stall diagnosis 21 of the 42 `fleet-keel` legs over 150 s DID arrive, so a bar at 120 s (or a path over 2.5 times the straight line, which a detour round another sub reaches on a leg that is moving) discards progress, and the new goal starts a leg that stalls at the same rate. Not tested: `nav-keel-stall-lateness` is the test.
* A new goal did not free a stalled courier (stalls rose, not fell), which points at the courier's situation in the field rather than at its goal. Not tested apart from that.
* `fleet-keel-h5` is the nearest keel arm to both bars on three sets now (0.875, 0.848 and 0.854 of the reference's arrivals, with contacts at or under half the reference's on all three).

**What this does not say.** One rule, one bar and one pair of paths; the "cuts legs that would have finished" reading is a hypothesis fitted after the result; no later bar was flown; the stall counts are per run end (a courier counts if it has not arrived in the last 150 s), not per leg, and are not comparable one for one with the diagnosis' per-leg count.

## DIAGNOSIS OF THE KEEL ARM'S STALL CAUSE (backlog `nav-keel-stall-cause`; Keith, 2026-12-21: "do nav-keel-stall-watchdog and nav-keel-stall-cause"; a diagnosis, not a registered round: no set was reserved, nothing here is scored held or missed, nothing registered above is changed)

**What was open.** Why a keel-arm courier flies 500 m on a 235 m leg while the plan has a route in most of its replans. `tools/ship/subFleetCauseDiag.mjs` (committed; it copies the gap diagnosis' loop, with no verdict and no bars) flew the seas of seeds 41001 to 41012 (read here for a diagnosis only), N = 4 and 8, 240 s, `any+predict`, `fleet-keel` and `fleet-keel-h5`, logging each leg at its replans. A leg is LONG if it lasts over 150 s, finished or not. The counts replicate the gap diagnosis (21 and 11 long unfinished legs).

| group | legs | replan heading flips | plans with no route | goal covered by a sub's track | another courier on a long leg within 40 m | span of last 100 s |
|---|---|---|---|---|---|---|
| any+predict, NORMAL | 410 | 2.6 % | 0 | 21.3 % | 0 | 177 m |
| any+predict, LONG | 9 | 2.5 % | 0 | 22.3 % | 0 | 242 m |
| fleet-keel, NORMAL | 298 | 6.6 % | 9.9 % | 16.5 % | 0 | 170 m |
| fleet-keel, LONG | 42 | 9.6 % | 14.9 % | 19.6 % | 0.3 % | 178 m |
| fleet-keel, LONG unfinished | 21 | 9.8 % | 17.2 % | 22.2 % | 0.2 % | 152 m |
| fleet-keel-h5, NORMAL | 364 | 3.8 % | 3.9 % | 8.4 % | 0 | 174 m |
| fleet-keel-h5, LONG | 23 | 5.4 % | 8.5 % | 12.8 % | 0 | 181 m |
| fleet-keel-h5, LONG unfinished | 11 | 7.0 % | 9.3 % | 13.4 % | 0 | 151 m |

**What the numbers say about the three candidates.**
* **An oscillating plan is not it.** Consecutive replans' headings differ by over 90 degrees 10 percent of the time on a stalled keel leg against 7 percent on a normal one; the reference's long legs flip 2.5 percent.
* **A covered goal is not it.** The goal sits within 15 m of another sub's track at 22 percent of the stalled legs' replans against 17 percent of a normal leg's, and the reference, which does not see the subs at all, has 21 percent on its normal legs.
* **A mutual lock is not it.** Another courier on a long leg was within 40 m in 0.2 percent of the ticks.
* **A depth miss at the goal is not it.** Of the 21 stalled keel legs only 3 ever came within 12 m of the goal in plan view, and in those ticks none was more than 4 m off the goal's depth (the reach test is 10 m in plan and 4 m in depth); in normal legs 3 percent of the near ticks were.
* **No-route share is higher on a stalled leg (17 against 10 percent) and is not enough.** Four of five plans on a stalled leg still have a route.
* **The courier is not circling in place.** In its last 100 s a stalled courier travels about 270 m inside a box 150 m across: about as spread as a normal leg's 170 m.
* **It is not one fleet size or one sea.** Stalled `fleet-keel` legs: 6 of 48 couriers at N = 4, 15 of 96 at N = 8 (13 and 16 percent), spread over 10 of the 12 seas; `fleet-keel-h5`: 2 of 48 and 9 of 96.

**What is found, and what is not.** The cause is NOT found. Five candidates are ruled out by number, and the watchdog round (FOLLOW-UP 42) found that a new goal does not free the courier and that cutting a long leg costs arrivals. The one lead is weak: a stalled leg has more no-route plans and more covered goals than a normal one, both modestly, which fits "the plan's route is long and indirect and the courier then flies it slowly" but does not say why the leg takes 3 times as long as the straight line. `nav-keel-stall-trace` (read three stalled legs second by second) is the next step.

**What this does not say.** Twelve seas of one seed range; five candidate causes, chosen by me; averages over legs hide the one rule that may govern a handful of legs; the 30-second look-ahead's long-leg numbers rest on 21 legs, the 5-second's on 11.

## FOLLOW-UP 43 [SERIES B]: IS ANY GIVE-UP BAR BETTER THAN NONE (backlog `nav-keel-stall-lateness`; Keith, 2026-12-21: "do nav-keel-stall-trace and nav-keel-stall-lateness"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** FOLLOW-UP 42's watchdog (120 s elapsed, or a path over 2.5 times the straight line and over 300 m) lowered the arrivals of both keel arms and raised their stalls. Post hoc I read that as the bar cutting legs that would have finished (21 of the 42 `fleet-keel` legs over 150 s did arrive). Two things were mixed in that arm: the time bar and the path rule. This round separates them and tests later time bars.

**One amendment to the backlog item, said here before any code.** The item proposed a 240 s bar. A run lasts 240 s, so a 240 s bar can never fire: it is the control (`fleet-keel-h5`), not an arm. The arms use bars of 120, 150 and 180 s.

**Arms added by name to `brain/subFleetNav.mjs` (existing arms unchanged), each `fleet-keel-h5` (5 s look-ahead, keel discs, hold 1.0 m/s) with a TIME-ONLY watchdog** (the watchdog of FOLLOW-UP 42 with `detour` and `minPath` at infinity, so the path rule never fires): **`fleet-keel-h5w120`** (120 s), **`fleet-keel-h5w150`** (150 s, **designated**: the stall line), **`fleet-keel-h5w180`** (180 s).

**Five arms flown on the same seas:** `any+predict` (the reference), `fleet-keel-h5` (the control: no watchdog), `fleet-keel-h5w120`, `fleet-keel-h5w150`, `fleet-keel-h5w180`. N = 4 and N = 8, 240 s, everything else as in FOLLOW-UP 35 to 42. Stalls and watchdog goals are read as in FOLLOW-UP 42.

**The set.** NEW: **HELD43, seeds 43001 to 43030 (30 seas x 2 sizes x 5 arms = 300 fleet runs), flown ONCE**, after the module change, the study command and their gates are sabotaged. DEV (seeds 1 to 10) is flown once and is NOT a result. The one amendment allowed before HELD43 is read: if DEV shows no time-only watchdog ever fires (`watchdogGoals` zero in every DEV run of the three arms) I amend nothing and say so.

**Verdict, `fleet-keel-h5w150` against the reference, sizes pooled (FOLLOW-UP 35's bars).** **GAIN** = sub contacts at most half the reference's. **KEEPS MOVING** = arrivals at least 0.9 of the reference's. **SUPPORTED** if both; **PARTLY SUPPORTED** if one; **NOT SUPPORTED** otherwise. Reported beside it: **BOTH** = the four keel arms that hold both bars together (`fleet-keel-h5` included).

**Predictions, written before DEV and HELD43 (scored held or missed, moving nothing).**
* **V1**: GAIN holds for `fleet-keel-h5w150`. 60 percent.
* **V2**: KEEPS MOVING holds for `fleet-keel-h5w150`. 20 percent.
* **V3**: `fleet-keel-h5w150`'s arrivals are at least `fleet-keel-h5`'s (a give-up bar at the stall line does no harm). 40 percent.
* **V4**: `fleet-keel-h5w180`'s arrivals are at least `fleet-keel-h5`'s. 50 percent.
* **V5**: `fleet-keel-h5w120`'s arrivals are at least `fleet-keel-h5`'s (a time bar alone, at FOLLOW-UP 42's 120 s, does no harm). 25 percent.
* **V6**: arrivals rise with the bar: `w180` at least `w150` at least `w120`. 55 percent.
* **V7**: BOTH is not empty. 15 percent.
* **V8**: `fleet-keel-h5w150`'s stalls are fewer than `fleet-keel-h5`'s. 35 percent.

**What a result would not say.** FOLLOW-UP 35's list stands. Three time bars on one arm; a bar that never fires in most legs (a leg must start before the run's 90 s mark to be cut at 150 s) is a small treatment, and a null result says only that; a give-up rule that draws a new goal is the only rule tried (waiting, or re-planning from the same goal, are not); `nav-keel-stall-trace` is a separate post hoc diagnosis and does not set any of this round's bars.

### DEV NOTE TO FOLLOW-UP 43 [SERIES B] (2026-12-21; made BEFORE HELD43 was read or flown; DEV is not a result and nothing registered above is changed)

DEV (seeds 1 to 10, 100 runs, flown once). The time-only watchdog fires (15 and 52 goals at 120 s, 4 and 13 at 150 s, 2 and 8 at 180 s), so the registered degeneracy test did not fire and nothing was amended. DEV printed NOT SUPPORTED for `fleet-keel-h5w150` (GAIN missed, KEEPS MOVING missed: 190 of 219 arrivals, 0.868). No arm held either bar on DEV; V6 (arrivals rise with the bar) held, V1 to V5, V7 and V8 missed. Arrivals on DEV: control `fleet-keel-h5` 195, `w120` 159, `w150` 190, `w180` 191: every give-up bar flown cost arrivals, the later the less. HELD43 is flown as registered. It moves nothing registered.

## DIAGNOSIS: THE TRACE OF THREE STALLED KEEL LEGS (backlog `nav-keel-stall-trace`; Keith, 2026-12-21: "do nav-keel-stall-trace and nav-keel-stall-lateness"; a diagnosis, not a registered round: no set was reserved, nothing here is scored held or missed, and nothing registered above is changed)

**What was open.** The stall-cause diagnosis ruled out five measured candidates and found none. This reads the trajectories themselves. `tools/ship/subFleetTraceDiag.mjs` (committed) flew seeds 41001 to 41012 (read here for a diagnosis only), N = 4 and 8, 240 s, `fleet-keel`, logged every courier once a second, and printed the first near-goal stalled leg and the first two far ones (rows every 5 s from 40 s into the leg), then an aggregate over every leg of the same seas for `fleet-keel` and `fleet-keel-h5`.

**What the three legs show** (all `fleet-keel`, the 30 s look-ahead; 21 stalled legs, 9 near-goal):
* **Leg A (sea 41002, N = 8, goal (374, 80), closest approach 11 m, 200 s read).** The courier flies 205 m from the goal at 40 s and never settles. It has a route at 3 m/s for 10 to 20 s, then a NO ROUTE plan for 10 to 20 s (the hold: 1 m/s), five times in the leg. While it holds, its velocity heading barely moves (235 to 259 degrees over 20 s, while the plan's target heading, toward the goal, is 355 to 359): it then crosses the tank on the wrong heading and approaches the goal from the far side at 11 m (outside the reach test's 10 m), 33 m from the goal at 170 to 200 s, and goes round again. Another sub is within 30 m in 16 percent of its seconds.
* **Leg B (sea 41002, N = 4, goal (120, 79), closest 92 m).** 152 s logged. The plan's target heading wanders (56, 74, 142, 144, 110, 188, 131, ... degrees) against a goal bearing of 160 to 199: the route runs round a static obstacle (the static gap is 2 to 11 m for 15 s at 40 to 55 s and again at 90 to 95 s). Nearest sub: 74 to 116 m throughout (0 percent within 30 m). A 25 s NO ROUTE hold at 125 to 150 s with the nearest sub 92 to 106 m away.
* **Leg C (sea 41003, N = 8, goal (369, 213), closest 223 m).** The courier is 314 m from a goal at bearing 5 degrees and flying west at 173 degrees. NO ROUTE for 35 s at 45 to 75 s with the nearest sub 88 to 184 m away (8 percent of its seconds within 30 m; no static obstacle under 20 m): its velocity heading turns from 171 to 119 degrees in 30 s while the plan's target heading is 355. It then has a route for 55 s, comes back past its start, and holds again at 135 to 150 s.

**What the aggregate shows (every leg of the same seas).**

| | legs | no route (share of seconds) | velocity over 60 deg off the plan's target | nearest sub over 60 m away, of the no-route seconds | turn rate under 1.5 m/s, over 2.5 m/s |
|---|---|---|---|---|---|
| fleet-keel NORMAL (150 s or less) | 301 | 10.6 % | 52.1 % | 63.1 % | 1.67, 3.06 deg/s |
| fleet-keel LONG | 42 | 15.6 % | 58.0 % | 49.0 % | 1.87, 3.99 deg/s |
| fleet-keel-h5 NORMAL | 365 | 4.4 % | 47.8 % | 46.2 % | 2.27, 2.93 deg/s |
| fleet-keel-h5 LONG | 23 | 8.6 % | 50.7 % | 53.8 % | 2.34, 3.83 deg/s |

The correlation of a leg's duration with its no-route share is 0.16 for `fleet-keel` (0.17 for `fleet-keel-h5`); the no-route share by duration third is 9.1, 8.9 and 14.4 percent.

**What this settles, and what it does not.**
* **A hypothesis I formed on reading the three legs is refuted by the aggregate.** I read Leg A and Leg C as "the hold at 1 m/s removes the courier's turning, so it keeps a wrong heading". The turn rate at under 1.5 m/s is about half the cruise rate (1.7 against 3.1 degrees a second), the same in normal and long legs, and the velocity heading is over 60 degrees off the plan's target half the time in NORMAL legs too. The three legs look like a mechanism; the aggregate says they look like every other leg with more of it.
* **A NO ROUTE plan is usually not about a near sub.** In 63 percent of the no-route seconds of a normal `fleet-keel` leg the nearest sub is over 60 m away: with a 30 s look-ahead and subs at 3 m/s the predicted capsules reach 90 m. The 5 s look-ahead has the same pattern at a third of the volume (4.4 against 10.6 percent of seconds).
* **A long leg is the tail, not a different thing.** Long legs have about 1.5 to 2 times the no-route share and nothing else that separates them; the duration is only weakly tied to the no-route share (correlation 0.16). No single measured feature of a stalled leg is found.
* **The cause of the stall is not found, and the trace finds no mechanism beyond "every leg is delayed by no-route holds, a few legs more than the rest".** This closes `nav-keel-stall-trace`. The next question is per-leg and statistical (what, among the many things a leg has, predicts its duration once its goal distance is known), and I add it as `nav-keel-stall-leg-regress`.

**What this does not say.** Twelve seas of one seed range, 343 and 388 legs; three legs read by eye and chosen as the first of their kinds; a 1 s log and 5 s print; the correlation is across legs of different goal distances (goal distance is not controlled for, which is the point of `nav-keel-stall-leg-regress`); the arms are not compared with the reference's legs in the aggregate.

### RESULT of FOLLOW-UP 43 (flown 2026-12-21)

**HELD43 (seeds 43001 to 43030, 300 runs, flown once, committed unread as `brain/subFleetHeld43.jsonl` at `c7a8652c`; to say plainly again: I tailed the output while the flight finished and saw its last line (V8 MISSED) before committing the data). Verdict as printed for `fleet-keel-h5w150`: NOT SUPPORTED. BOTH: none.**

| arm (sizes pooled) | sub contacts | sea hits | arrivals (share of reference) | stalls | watchdog goals |
|---|---|---|---|---|---|
| any+predict | 113 | 165 | 667 | 6 | 0 |
| fleet-keel-h5 (control) | 59 (0.52) | 199 | 575 (0.862) | 24 | 0 |
| fleet-keel-h5w120 | 59 (0.52) | 218 | 456 (0.684) | 93 | 234 |
| fleet-keel-h5w150 (designated) | 57 (0.50) | 207 | 546 (0.819) | 57 | 72 |
| fleet-keel-h5w180 | 57 (0.50) | 202 | 562 (0.843) | 37 | 31 |

* GAIN **missed** for h5w150 by half a contact (57 against a bar of 56.5); the control missed it too (59), where it held on HELD41 (44) and HELD42 (50). KEEPS MOVING **missed** (0.819 against 0.9).
* **Every give-up bar flown cost arrivals, and the later the bar the smaller the cost:** 120 s lost 119 arrivals against the control (stalls 93 against 24), 150 s lost 29, 180 s lost 13. 13 arrivals of 667 is 2 points, below the 3-point set-to-set difference seen in `fleet-keel-h5`'s 0.875, 0.848, 0.854 and 0.862, so the 180 s arm is not shown to be worse than none; no arm is shown to be better.

**Expectations scored:** V1 missed (60); V2 missed (20); V3 missed (40; 546 against 575); V4 missed (50; 562 against 575); V5 missed (25; 456 against 575); V6 held (55; 562, 546, 456 rise with the bar); V7 missed (15); V8 missed (35; stalls 57 against 24).

**Post hoc, labelled so (none of it a registered test).**
* The stall count RISES with every bar and falls as the bar rises (93, 57, 37 against 24). A courier given a new goal at 120 s is, by the stall definition, still without an arrival at 150 s more often than one left alone: the new leg does not start from a better place.
* Two rules in two rounds (FOLLOW-UP 42's time-and-path rule at 120 s; this round's time-only rules at 120, 150 and 180 s) say the same thing from five arms: giving up a leg does not recover arrivals. The best give-up bar flown is the one that fires least.
* `fleet-keel-h5` fell on the wrong side of GAIN here by two contacts (59 against 56.5) after holding it twice; contacts for this arm are a boundary measure (44, 50, 59 of 107 to 118), as FOLLOW-UP 41 said.

**What this does not say.** Three bars of one rule on one arm; no rule that keeps the goal (re-plan from the same goal, wait, back off) was flown; a bar later than 180 s would fire on too few legs in a 240 s run to say anything; the stall counts are per run end.

## FOLLOW-UP 44 [SERIES B]: A GOAL CLOSER TO THE FLOOR THAN THE PILOT WILL GO (backlog `nav-floor-arm-goal-rule`; Keith, 2026-12-23: "lets do all 4, in the order you suggest"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** FOLLOW-UP 34's floor arm holds the vessel 10 m off the floor everywhere. The diagnosis of its 15 timeouts found every one of them at a goal the clamp does not let it reach. An arrival needs the vessel within 10 m of the goal in plan and 4 m in depth, so a goal less than about 6 m above the floor cannot be arrived at.

**One new arm, `any+floor+goal`.** It is `any+floor` with one change: within **40 m** of the goal in plan, the 10 m is replaced by **3 m**. Everything else is FOLLOW-UP 34's: the same floor, the same two readings (under the hull and 20 m ahead), the same autopilot, the same two conditions (floor read exactly, and with 0.3 m of error), the same arrival and grounding rules. The 3 m is the hull's half height (0.6 m) plus what its 8 m length adds when pitched 20 degrees (1.4 m) plus 1 m.

**The seas.** NEW: **HELD44, the first 60 seeds from 44001 up whose start and goal are both at least 3 m above the floor** (FOLLOW-UP 34's own `endsClear`; 60 of the first 108, the last is 44108; 27 of the 60 goals are less than 10 m above the floor). I counted those numbers while choosing the rule; no flight was flown. 60 seeds x 2 arms x 2 conditions, 240 flights, **flown ONCE**, after the code and its gate are sabotaged. DEV (the 17 clear seeds of 1 to 30) is flown once as a sanity run and is NOT a result. The one amendment allowed before HELD44 is read: if on DEV the new arm still times out at most of the goals under 6 m because it cannot get down in 40 m, the 40 m becomes 60 m and it is written here.

**Verdicts (EXACT condition).**
* **RULE HELPS** = the new arm reaches at least 8 more of 60 than `any+floor` AND grounds at most 2 more times.
* **PAIRED** = among the seeds where only one of the two arms arrives, the new arm has them by an exact two-sided sign test at 5 percent.
* **NOISE-ROBUST** = in the NOISY condition the new arm reaches at least its EXACT count minus 3 and grounds at most 2 more times.

**Predictions (moving nothing).**
* **R1**: `any+floor` times out in at least 8 of 60. 75 percent.
* **R2**: the new arm times out in at most 3. 65 percent.
* **R3**: RULE HELPS. 60 percent.
* **R4**: the new arm reaches at least 48 of 60. 60 percent.
* **R5**: at most 1 seed is reached by `any+floor` and lost by the new arm. 75 percent.
* **R6**: NOISE-ROBUST. 80 percent.

**What a result would not say.** FOLLOW-UP 34's list stands (one drawn ridge, white error, a perfect fix). One pair of numbers (40 m and 3 m), not a sweep. A goal under the floor or less than 3 m above it is not flown.

### DEV NOTE and RESULT of FOLLOW-UP 44 (flown 2026-12-23; `brain/subGoalRuleHeld44.jsonl`, committed unread at `e4b29b303`, read ONCE): **THE RULE HELPS; EVERY TIMEOUT BECAME AN ARRIVAL AND NOTHING WAS LOST**

DEV (17 clear seeds): the new arm 13 of 17 against 11, both timeouts turned into arrivals, no amendment needed. The gate's 14 sabotages were all red before HELD44 was flown.

| condition | arm | reached | grounded | collided | timeout | median time (s) | median least floor gap (m) |
|---|---|---|---|---|---|---|---|
| exact | any+floor | 33/60 | 10 | 5 | 12 | 130.6 | 4.31 |
| exact | any+floor+goal | **45/60** | 10 | 5 | **0** | 132.3 | 4.15 |
| noisy | any+floor | 33/60 | 10 | 5 | 12 | 130.5 | 4.30 |
| noisy | any+floor+goal | **45/60** | 10 | 5 | **0** | 132.3 | 4.15 |

**Verdicts.** RULE HELPS: held (12 more, 8 needed; no more groundings). PAIRED: held (12 seeds to 0, p = 0.0005). NOISE-ROBUST: held (no outcome changed).

**Predictions.** R1, R2, R3, R5 and R6 held. **R4 MISSED**: 45 reached, I forecast at least 48. By goal height (exact): 3 to 6 m above the floor 1 of 16 -> 10 of 16; 6 to 10 m 5 of 11 -> 8 of 11; 10 m or more 27 of 33, the same.

**Post hoc, labelled so: the ten groundings.** The same ten seeds in both arms. In every one the vessel struck the NEAR face of the ridge, 10 to 25 m before its centre line, 16 to 27 m deep and already told to be at 6 to 12 m. The pilot sees the floor 20 m ahead; these ridges rise at up to 26 to 39 degrees, and the climb starts too late. It is not the goal rule and not the altitude.

**What this does not say.** One pair of numbers (40 m, 3 m); a perfect fix; goals at least 3 m above the floor.

**What it leaves open.** `nav-floor-arm-goal-rule` is closed. New: **`nav-floor-look-ahead`**.

## FOLLOW-UP 45 [SERIES B]: THE FLOOR SEEN FURTHER AHEAD (backlog `nav-floor-look-ahead`; Keith, 2026-12-23: "Start with round 2", then "and do all 4."; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** In FOLLOW-UP 44 ten of 60 flights struck the near face of the ridge, with and without the goal rule. The pilot reads the floor under the hull and 20 m ahead; the ridges rise at up to 26 to 39 degrees, so it is told to climb too late.

**Three new arms.** The present arm is FOLLOW-UP 44's `any+floor+goal`, called `look20` here. `look40`, `look60` and `look80` differ in one thing: the floor is read every 20 m along the heading out to 40, 60 or 80 m, and the shallowest reading counts. **No reading beyond 20 m is taken further away than the goal is** (in plan), so a ridge behind the goal does not hold the vessel off it. Everything else is as it was: 10 m above the floor, 3 m within 40 m of the goal, the autopilot, the two conditions, the arrival and grounding rules. With 20 m the flight must be FOLLOW-UP 44's to the last bit.

**The seas.** NEW: **HELD45, the first 60 seeds from 45001 up whose start and goal are both at least 3 m above the floor** (the last is 45100; 23 of the goals are less than 10 m above the floor). I counted those numbers before writing this; nothing was flown. 60 seeds x 4 arms x 2 conditions, 480 flights, **flown ONCE**, after the code and its gate are sabotaged. DEV (the 17 clear seeds of 1 to 30) is flown once as a sanity run and is NOT a result.

**DESIGNATED: `look60`.** A 20 m rise at a 20 degree climb takes 55 m. The other two are reported beside it. The one amendment allowed before HELD45 is read: if on DEV `look60` still grounds on a ridge where `look80` does not, `look80` becomes the designated arm and it is written here.

**Verdicts (EXACT condition, the designated arm against `look20`).**
* **LOOKING HELPS** = at least 5 more of 60 reached AND at most half as many groundings.
* **PAIRED** = among the seeds where only one of the two arrives, the new arm has them by an exact two-sided sign test at 5 percent.
* **CHEAP** = over the seeds where both arrive, the median added time is at most 5 s.
* **NOISE-ROBUST** = in the NOISY condition it reaches at least its EXACT count minus 3 and grounds at most 2 more times.
* **CHOSEN for the game** (round 3 of the same request) = the arm with most arrivals in the EXACT condition, the shorter look on a tie. Chosen on the same set it is scored on, so its count is flattering; that is said wherever it is used.

**Predictions (moving nothing).**
* **L1**: `look20` grounds at least 6 times. 75 percent.
* **L2**: `look60` grounds at most 2 times. 65 percent.
* **L3**: LOOKING HELPS. 60 percent.
* **L4**: `look40` lies between `look20` and `look60` in groundings (ties allowed). 75 percent.
* **L5**: `look80` reaches at most 2 more than `look60`. 80 percent.
* **L6**: at most 1 seed is reached by `look20` and lost by `look60`. 70 percent.
* **L7**: CHEAP. 80 percent.
* **L8**: NOISE-ROBUST. 85 percent.

**What a result would not say.** One drawn ridge a sea; a perfect fix; white reading error with no loss of accuracy over distance (a real sonar reads worse far off); the bergs are untouched.

### DEV NOTE and RESULT of FOLLOW-UP 45 (flown 2026-12-23; `brain/subLookAheadHeld45.jsonl`, committed unread at `f8f0286eb`, read ONCE): **NO FLIGHT RUNS AGROUND ANY MORE, BUT LOOKING HELPS IS NOT HELD: SOME CLIMB INTO AN ICEBERG INSTEAD**

DEV (17 clear seeds): 13 reached with 20 m, 15 with each of the longer looks, no groundings beyond 20 m, no amendment needed. The gate's 18 sabotages were all red before HELD45 was flown (one after a row was written for it). One old seed (44001) was also flown at 60 m by the gate before the set: grounded -> reached.

| condition | arm | reached | grounded | collided | gained / lost against look20 | p | median time added (s) | median least floor gap (m) |
|---|---|---|---|---|---|---|---|---|
| exact | look20 | 52/60 | 6 | 2 | | | | 3.09 |
| exact | look40 | **56/60** | 0 | 4 | 5 / 1 | 0.22 | 0.0 | 6.24 |
| exact | look60 (designated) | 54/60 | 0 | 6 | 5 / 3 | 0.73 | 0.0 | 7.71 |
| exact | look80 | 55/60 | 0 | 5 | 6 / 3 | 0.51 | 0.0 | 7.84 |
| noisy | look20 | 52/60 | 6 | 2 | | | | 3.07 |
| noisy | look40 | 56/60 | 0 | 4 | 5 / 1 | 0.22 | 0.0 | 6.25 |
| noisy | look60 | 54/60 | 0 | 6 | 5 / 3 | 0.73 | 0.0 | 7.71 |
| noisy | look80 | 54/60 | 0 | 6 | 5 / 3 | 0.73 | -0.1 | 7.86 |

**Verdicts (look60 against look20).** LOOKING HELPS: **NOT HELD** (2 more reached, 5 needed; the groundings went from 6 to 0). PAIRED: NOT HELD. CHEAP: held (no time added). NOISE-ROBUST: held. CHOSEN for the game: `look40`, on 56 arrivals; chosen on the set it is scored on, and not separated from look20 by the paired test (p = 0.22).

**Predictions.** L1, L2, L4, L5, L7 and L8 held. **L3 and L6 MISSED**: I forecast that looking further would help by at least 5 and lose at most 1 seed; it helped by 2 and lost 3.

**Post hoc, labelled so: where the new collisions come from.** Four flights end in an iceberg only in the longer looks (45009, 45025, 45031, 45081; 45025 struck the ridge before). In every one the berg's keel (12 to 19 m) is shallower than the route's depth (23 to 26 m), so the route was drawn UNDER it and not round it; the pilot then climbs for the ridge, 17 to 100 m before its crest, and comes up into the ice. A longer look climbs earlier, so it meets more ice. The route planner is not told that the floor will not let the vessel stay deep there. The other two failures (45042 an island, 45075 a berg) are look20's too.

**What this does not say.** One drawn ridge a sea; a perfect fix; reading error that does not grow with distance.

**What it leaves open.** `nav-floor-look-ahead` is closed. New: **`nav-climb-into-ice`**.

## FOLLOW-UP 46 [SERIES B]: A RIDGE IN THE SUB AQUARIUM (Keith, 2026-12-23: "and do all 4."; round 3 of that request, the better navigation where it can be watched; it also tries backlog `nav-climb-into-ice`; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is built.** The tank of `sub-aquarium.html` has a flat floor at 50 m. With the navigation sea on, the page gets a choice of floor: flat (as now, bit for bit) or a RIDGE across the whole width near the middle of the 500 m length: Gaussian along the length (sigma 22 m, FOLLOW-UP 34's), crest 15 to 24 m deep, its line wandering a few metres, 50 m deep again by the ends. With the ridge every sub's depth target is held off the floor as in FOLLOW-UP 45: 10 m over the shallowest reading under it and every 20 m ahead out to the look, 3 m within 40 m of a courier's goal. A goal is only drawn where it is at least 3 m above the floor. A hull that touches the floor is lost and put back, as every other loss in the tank.

**The ice rule (new).** A berg or a ship the floor will not let the vessel pass under is planned ROUND: it counts as full depth when its keel plus the 5.6 m clearance is deeper than the shallowest floor less 10 m at the nine points of its disc grown by the look. Without the rule the plan asks only whether the keel is shallower than the present depth and the goal's.

**The run.** Four arms: `blind` (nothing holds the subs off the floor), `look20`, `look40`, `look40+ice`. **HELD46: tank seeds 46001 to 46024**, each a sea, a ridge and 6 couriers (the plan-ahead arm, the PD autopilot, fleet avoidance and turning away on, no current), 600 s of tank time. 96 tanks, **flown ONCE** after the code and its gate are sabotaged. DEV is seeds 1 to 6, a sanity run and NOT a result; what may change on it is only the ridge's shape if no route is left (more than one courier in five without a route), written here.

**Verdicts.**
* **THE RIDGE MATTERS** = `blind` loses at least 24 subs on the floor (one a tank).
* **LOOKING SAVES BOATS** = `look40` loses at most half as many as `look20`, and fewer in more tanks than it loses more in, by an exact two-sided sign test at 5 percent.
* **THE ICE RULE HELPS** = `look40+ice` has fewer contacts with obstacles than `look40` in more tanks than the other way round by the same test, AND at least 0.95 of its arrivals.
* **What the page uses** = `look40+ice` if THE ICE RULE HELPS, else `look40`. The 20 m look stays on the page as the second choice, so the two can be compared by eye.

**Predictions (moving nothing).**
* **T1**: THE RIDGE MATTERS. 95 percent.
* **T2**: `look40` loses at most 3 subs in all 24 tanks. 65 percent.
* **T3**: LOOKING SAVES BOATS. 60 percent.
* **T4**: THE ICE RULE HELPS. 45 percent.
* **T5**: `look40` arrives at least as often as `look20`. 60 percent.

**What a result would not say.** The PD autopilot flew it; a network or fly pilot follows a depth target less closely. Contact with ice is counted and not punished in the tank, so a courier goes on after it.

### FOLLOW-UP 46, DEV NOTE AND AN ADDITION (2026-12-23, BEFORE HELD46 IS FLOWN)

DEV (6 tanks an arm): aground `blind` 225, `look20` 71, `look40` 6, `look40+ice` 7; arrivals 80, 97, 114, 112; contacts 101, 59, 62, 51; couriers without a route at the end 3 to 6 of 36, under the bar for changing the ridge. No amendment to the ridge. T2 (at most 3 lost in 24 tanks at 40 m) now looks wrong; it stands as registered.

**Added, and said plainly to be added after DEV was seen: a fifth arm, `look60`, without the ice rule.** Reason: a boat climbs at about 15 degrees here, the tank's ridge stands up to 35 m high where FOLLOW-UP 34's stood 10 to 30, and from 38 m deep the 40 m look clears it by less than a metre (seen in the gate). No verdict and no prediction above is changed. One rule is added: **the page uses 60 m in place of 40 m if `look60` loses at most half as many boats on the floor as `look40` AND fewer in more tanks by the sign test at 5 percent.** Forecast, **T6**: it does. 65 percent. 24 tanks x 5 arms, 120 tanks.

### FOLLOW-UP 46, RESULT (2026-12-23; flown once, committed unread, read once)

24 tanks an arm, 6 couriers, 600 s:

| arm | lost on the floor | arrivals | contacts with obstacles |
|---|---|---|---|
| `blind` | 868 | 354 | 342 |
| `look20` | 270 | 400 | 238 |
| `look40` | 44 | 434 | 188 |
| `look40+ice` | 49 | 415 | 210 |
| `look60` | 21 | 426 | 198 |

* **THE RIDGE MATTERS: YES.** (The bar was 24 lost.)
* **LOOKING SAVES BOATS: YES.** 40 m loses 44 where 20 m loses 270; fewer in 22 tanks, more in 0, p 4.8e-7.
* **THE ICE RULE HELPS: NO.** Fewer contacts in 9 tanks, more in 11, p 0.82; it also arrives a little less often.
* **60 m in place of 40 m: NO, and narrowly.** It loses 21, under half of 44, but fewer in 9 tanks and more in 2 is p 0.065 where the rule asked for 0.05. The rule stands; the page uses `look40`, as it was built.

**Forecasts.** T1 (95), T3 (60) and T5 (60) held. **T2 (65), T4 (45, so expected to fail) and T6 (65) missed**: 40 m still loses 44 boats in 24 tanks, not 3 at most.

**What it says.** Reading the floor 40 m ahead takes away five of six of the losses 20 m leaves, and is worth more arrivals too. It does not make the tank safe: about two boats a tank in ten minutes still touch. Two reasons are known from the gate and neither was measured here as a share: the ridge can stand 35 m above the bottom, more than a 15 degree climb wins in 40 m from the deepest water, and a flooded boat first sinks about 4 m whatever it is told. The backlog's ice rule, tried here for the first time, does not pay in the tank, so FOLLOW-UP 45's lost arrivals under the ice are not answered by it.

**What it does not say.** As registered: a PD autopilot flew it, and contact with ice is counted, not punished.

## FOLLOW-UP 47 [SERIES B]: ROUND THE RIDGE, NOT ONLY OVER IT (backlog `nav-ridge-in-the-plan`; Keith, 2026-12-23: "lets do 1 through 4"; REGISTERED BEFORE ANY CODE FOR IT AND BEFORE ITS SET IS FLOWN)

**What is open.** In FOLLOW-UP 46 a courier only climbs over the ridge, and with the 40 m look about two boats a tank still touch it in ten minutes. The backlog entry asks for the plan to go round. FOLLOW-UP 34's sea is where that entry was written, but there FOLLOW-UP 45's 40 m look already grounds 0 of 60, so going round has nothing to save; the tank is where boats are still lost. The tank's ridge crosses the whole width, so there is nothing to go round either. **It gets a pass.**

**The pass.** A third shape of floor: the same ridge of the same sea, cut by one gap across which the floor goes back to 50 m. The gap is flat-bottomed (the ridge's height times 1 - exp(-(dy / w)^4)), w = 38 m, so the floor is within 5 m of flat over about 45 m. Its middle is the one of 41 places between y = 70 and 230 m on the ridge's line that is farthest from the sea's islands and bergs (measured disc to disc edge), the lower y on a tie. The full ridge and the flat floor stay as they are, bit for bit.

**The rule (`round`).** Wherever the floor is less than 10 m under the depth of the goal, which is where the look-ahead would make the boat climb, the plan is told of an obstacle of full depth. Those places are read off the floor every 2.5 m on lines 10 m apart and given to the planner as capsules of 5 m radius; the planner adds its own margin (4 m of hull and 12, 8, 6 or 3 m). If no route is left at any margin, the plan is made again without them: round if it can, over if it must. The 40 m look stays on in both arms.

**Goals.** A goal over the pass floor, in BOTH arms, is drawn at least 28 m (the clearance goals keep from everything else) from every such place at its own depth. So the ridge is something to cross and never somewhere to go, and the two arms draw by one rule.

**The run.** Two arms on the pass floor: `over` (the plan does not know the ridge: FOLLOW-UP 46's `look40`) and `round`. **HELD47: tank seeds 47001 to 47048**, 6 couriers, 600 s, all else as in FOLLOW-UP 46. 96 tanks, **flown ONCE** after the code and its gate are sabotaged. DEV is seeds 1 to 6, a sanity run and NOT a result. The one amendment allowed on it, written here: if more than one plan in five of `round` finds no way through, w is raised to 50 m.

**Verdicts (`round` against `over`).**
* **GOING ROUND SAVES BOATS** = it loses at most half as many on the floor, and fewer in more tanks than more, by an exact two-sided sign test at 5 percent.
* **IT KEEPS ITS ARRIVALS** = at least 0.95 of `over`'s.
* **THE PASS CROWDS** = contacts between subs are more in more tanks than fewer, by the same test.
* **What the page uses.** The pass is offered on the page with both plans. `round` stands first if the first two verdicts hold, else `over`.

**Predictions (moving nothing).**
* **R1**: GOING ROUND SAVES BOATS. 75 percent.
* **R2**: `round` loses at most a fifth of what `over` loses. 45 percent.
* **R3**: IT KEEPS ITS ARRIVALS. 60 percent.
* **R4**: THE PASS CROWDS. 45 percent.
* **R5**: `round` has fewer contacts with the sea's obstacles in total (it does not climb into the ice). 55 percent.
* **R6**: `over` loses at least 40 boats on the floor in the 48 tanks. 70 percent.

**What a result would not say.** One pass, cut where the sea is most open; a floor the planner knows exactly; the PD autopilot; the full ridge of FOLLOW-UP 46 has no way round and is not helped.

### FOLLOW-UP 47, DEV NOTE AND THE AMENDMENT (2026-12-23, BEFORE HELD47 IS FLOWN)

DEV, 6 tanks an arm, w = 38 m: aground `over` 3, `round` 3; arrivals 115 and 95; contacts 54 and 59; none between subs. **1708 of `round`'s 7224 plans (24 percent) found no way through, above the 20 percent written above, so w is raised to 50 m** as registered. With nothing moving a route exists from nearly everywhere (51 of 54 tried); what closes the pass is the traffic, whose next 30 s the plan also keeps clear of.

Seen on DEV and said before the set is flown: with goals kept away from the ridge `over` loses 3 boats in six tanks, where FOLLOW-UP 46's goals anywhere lost 6 in six, and `round` arrived less often. R1, R3 and R6 now look wrong. They stand as registered.

DEV again at w = 50 m: aground `over` 2, `round` 3; arrivals 116 and 106; contacts 54 and 49; 1486 of 7228 plans (21 percent) without a way through, still a hair over the bar. One amendment was allowed and it is spent: the set is flown as it stands.

### FOLLOW-UP 47, THE READ (2026-12-23, held47, flown once, committed unread as e85da7ce5, read once)

| arm | aground | arrivals | contacts with obstacles | contacts between subs | plans with no way round |
|---|---|---|---|---|---|
| over | 45 | 903 | 395 | 3 | 0 of 57862 |
| round | 27 | 771 | 446 | 3 | 12733 of 57784 (22 percent) |

* **GOING ROUND SAVES BOATS: NO.** 27 is more than half of 45, and it is fewer in 13 tanks and more in 7 (p 0.26). The total leans its way; the rule written before does not give it.
* **IT KEEPS ITS ARRIVALS: NO.** 771 of 903, 0.85.
* **THE PASS CROWDS: NO.** 3 contacts between subs in either arm.
* **On the page**: both plans are offered and `over` stands first.

**Forecasts**: R1 missed (75 percent), R2 missed (45), R3 missed (60), R4 missed (45), R5 missed (55: `round` hits MORE obstacles, more in 27 tanks and fewer in 13, p 0.038), R6 held (70). One of six.

**Looked at afterwards, not registered, so a hint and no result.** Arrivals are fewer in 37 tanks and more in 7, and about as much fewer in the quarter of the tanks with the fewest closed plans (0.82) as in the quarter with the most (0.86). So it is probably not the plans that found no way that cost the arrivals; the way through the pass is longer and narrower, and it runs among the obstacles.

**What it answers.** The backlog asked which is cheaper, going over or going round. Here, with one pass of 100 m and this autopilot, over: it delivers more and hits less, and what going round may save on the ridge is not shown. It does not say that a wider pass, two passes, or a pilot that holds its depth better would come out the same.
