# ROUND U: THE PHYSICS GAP -- WHERE OUR SIMULATOR IS NOT VPX, MEASURED WITH ONE YARDSTICK ON BOTH SIDES, AND THE KICK CHECK MENDED (registered 2026-12-22, before any of its code exists)

**What this is.** Round T (brain/VPX_LOOP_T_WIP.md) was read once on 2026-12-22 (`gate-vpxlooptrun-856ee641-tqf4sz`) and gave Keith's question its first answer: **ON VPX'S OWN TABLE THE TRAINED BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT** (40 balls a player; L600 against SCRIPTED p 4.0e-7; medians L600 8.45 s, NONE 8.40 s, SCRIPTED 27.58 s; L600 against NONE p 0.56). Round T's section 3 said SHORTER leads here, to the backlog's `vpx-physics-gap`. Keith asked for this round on 2026-12-22. **Rounds Q, R, S and T are closed as read; nothing in their files is edited.**

**The question of this round:** in the numbers the brain itself sees (our simulator's units, through Round Q's map `toSim`), how far is VPX's example table from the tables L600 was trained on -- in gravity, in the ball's speed, in what a flipper does to the ball, and in where the ball goes -- and which of those is outside what training ever showed it?

**What I read before registering** (our own code; and VPX's physics notes in the read-only copy of its source in the session's scratchpad, outside this repository -- nothing of it is vendored, none of it was run):
* **Our simulator** (`brain/pinball/pinballSim.mjs`, `brain/pinball/pinballVariant.mjs`): the playfield is 20 by 40 units; gravity down the table is 25 units/s^2 at home and drawn from 20 to 32 on round 6's variants (round 12 trained and audited on those); the flipper is 3.2 long and turns at 16 rad/s through 55 degrees, so it reaches fraction 0.9 in 54 ms; the ball's speed is capped at 60.
* **The map** (`brain/vpxLoop.mjs`): 0.027703 units a VP unit, set so the two flipper pivots land on ours. VPX's flipper (114.65 VP units) maps to 3.18, close to our 3.2. But VPX's table maps to x from -2.8 to 23.6 and y from -4.2 to 54.2: **the part of VPX's table above VP Y 511 (about its top quarter) lands above our top wall (y 40), and the strip from VP X 823 to the lane (870) lands right of our right wall (x 20).** The brain was never shown a ball there.
* **Round T's stage F**: VPX's flippers reached 0.9 in 35 to 57 ms; ours take 54 ms.
* **VPX's notes** (`docs/PhysicValues.txt`, `docs/PhysicsPM5.txt`): gravity constant about 1 (0.8 to 1.0) and a slope "around 6" degrees on modern tables. I have NOT read the example table's own slope. If it is 6 degrees at gravity 1, the ball's acceleration down the table is about 9.81 x sin 6 = 1.03 m/s^2; at 50 VP units to the 1.0625-inch ball (1 VP unit = 0.54 mm) that is about 1,900 VP units/s^2, **about 53 of our units/s^2 through the map -- twice our home table's 25 and well above our variants' 32.** That is arithmetic on a guessed slope, not a reading, and it is why UG's forecast is low.

**What I have seen before registering:** Round T's whole record (above). Its trace (one point a second, positions only) is too coarse for gravity, speed or flipper hits, and I have NOT computed any of this round's measures from it.

## 1. The design (what is not named here is Round T's section 1, unchanged)
* **New files:** `brain/vpxLoopU.mjs` (it imports Rounds Q's to T's modules and replaces only what this section changes), `tools/ship/vpxLoopU.mjs`, a pure gate `tools/ship/vpxLoopU-selfcheck.mjs` and a Run gate `tools/ship/vpxLoopURun-selfcheck.mjs`. The stand-in gains a mode and keeps its present behaviour by default.
* **ONE YARDSTICK, BOTH SIDES.** Each measure below is ONE pure function of a stream of samples `{ t, x, y, n, inLane, lf, rf }` (seconds; our units; the number of balls; whether the ball is in its lane by that side's own rule; the two flipper fractions). VPX's stream is every `rec` line's lowest ball through `toSim` (VPX's lane rule, X >= 870; Round Q's `flipFraction`). Our stream is our simulator sampled every 8 steps (1/60 s; our lane rule, x >= 18.6; our flipper angle as a fraction of its swing). The same functions, the same thresholds, on both.
* **THE REFERENCE (our side), fixed now:** SCRIPTED (round 6's `scriptedOn`, told each table's own flippers) on round 12's twelve audit tables, k = 501 to 512, the first 10 audit balls of each (seeds 1020001 + 100 (k - 501) + 0..9), limit 60 s, plunger 0.5. 120 balls, all deterministic; the reference numbers are computed by the build and printed by the pure gate before the rig job. They are our simulator's numbers, not VPX's.
* **The measures** (in play means: n = 1, not in the lane, and a ball on the table):
  * **gravity (UG):** the stream cut into back-to-back windows of 0.25 s in play with y between 10 and 35 throughout; in each, y(t) fitted by least squares with a + b t + c t^2; a window is kept when its root-mean-square residual is at most 0.02 units (no collision inside it). The gravity is the median of -2c over kept windows, in units/s^2. Minimum 50 kept windows.
  * **speed (UV):** the speed from positions (Round Q's rule: the latest earlier sample at least 30 ms back, same n), over every sample in play: its median and its 90th percentile, units/s. Minimum 1,000 samples.
  * **the flipper hit (UH):** an event is a flipper's fraction rising through 0.1 (from below) while the ball is in play within 3.7 units (flipper plus ball) of that flipper's pivot; the read is the ball's speed from positions 100 ms after the crossing. The median over events. Minimum 30 events.
  * **where the ball goes (UP):** the share of samples in play whose position lies inside our playfield, x from 0 to 20 and y from 0 to 40. Also read: the share above y 40, the share right of x 20, and the range of each of the brain's six inputs.
* **"CLOSE ENOUGH", in numbers, fixed now:**
  * UG: VPX's gravity lies inside the range training drew from, **20 to 32 units/s^2**.
  * UV: VPX's median speed divided by the reference's median lies inside **0.67 to 1.5**, and so does the 90th percentile's ratio.
  * UH: VPX's median after-hit speed divided by the reference's lies inside **0.67 to 1.5**.
  * UP: at least **0.95** of VPX's samples in play lie inside our playfield.
* **THE KICK CHECK MENDED** (Round T's defect: one ask became 715 kicks, the ask file never deleted on VPX). Round T's rule for WHEN to ask is unchanged. Our script now kicks **only on an ask it has not answered**: it keeps the ask file's `DateLastModified` and kicks only when it differs from the last one it kicked on (asks are at least 20 s apart; the stamp's resolution is 2 s or better). It still tries `DeleteFile`, and the kick line now says whether the file was gone afterwards: `kick t=... ok=... del=1|0`. The loop also deletes its own ask file 3 s after writing it. **At most one kick per ask, whatever the file system does.**
* **The play is Round T's, unchanged** (40 balls a player, 45 minutes, the order, the players, the still, stall, pulse and multiball rules, L600's weights sha256 `35bdaa52f15e2460c8218334f1ed3b84dd0c3f436b1b7ba1619bf331c29eefd1`), so the job also **replicates T1** on fresh balls. The job keeps the samples it needs for the measures (not the records themselves) and prints the measures in its `VPXLOOPU_JSON` line.
* **The stand-in gains one mode,** `stickyask`: the ask file cannot be deleted (its unlink is skipped), as on VPX in Round T. With `kicker` and `stickyask` together, a correct script kicks once per ask. **It is still not VPX.**

## 2. The rows (read ONCE from the job's record; a row whose stage was not reached, or with fewer events than its minimum, is NOT READ, never MISSED or HELD)

| row | what it says | minimum | forecast, percent |
|---|---|---|---|
| U0 | VPX started, `Unpausing Game` after `Startup done` within 30 s, and records came every 25 ms or less (median) for the first 10 s after it | -- | 90 |
| UK | the kick check is mended: no two kicks answer one ask (every kick comes within 3 s after an ask, and no ask has two) | 1 ask | 85 |
| UN | the job booked at least 20 balls per player, ended by `drain` or `limit` | -- | 75 |
| UG | VPX's gravity, measured as above, lies inside 20 to 32 units/s^2 | 50 windows | 15 |
| UV | both speed ratios (median, 90th percentile) lie inside 0.67 to 1.5 | 1,000 samples | 40 |
| UH | the after-hit speed ratio lies inside 0.67 to 1.5 | 30 events | 40 |
| UP | at least 0.95 of VPX's samples in play lie inside our playfield | 1,000 samples | 10 |
| U1 | **T1 replicated.** L600 against SCRIPTED, two-sided Mann-Whitney at alpha 0.01, three words | needs UN | LONGER 2, CANNOT 18, SHORTER 80 |
| UT | the job ends inside its 3,600 s limit | -- | 85 |

**The words** (one line, capitals), checked in this order:
* U0 missed: `THE LOOP NEVER REACHED A GAME THAT WAS AWAKE`;
* otherwise `THE GAP IS IN: <the rows of UG, UV, UH, UP that MISSED, by name: GRAVITY, SPEED, FLIPPER HIT, THE MAP>`; or, when none missed, `NO GAP FOUND IN GRAVITY, SPEED, FLIPPER HIT OR THE MAP`; either way followed by `(NOT READ: <names>)` when any of the four was NOT READ.

**Also read, not scored:** every measure's number on both sides; the share of samples above y 40 and right of x 20; the six inputs' ranges on both sides; each kick's `del=`; the pulses, kicks and drains as in Round T; T1's medians; the longest coil hold on the script clock.

**Why these forecasts.**
* U0 held in Rounds Q to T. UK at 85: the stamp rule does not need the delete to work, but it leans on `DateLastModified` behaving inside VPX's script host, which I have not seen.
* UN at 75: Round T played 40 a player in 2,461 s; the kicker was the only stop it met, and the kick is now let go once.
* UG at 15: the arithmetic above puts VPX near 53 if its slope is 6 degrees; a slope near 3 degrees would land it inside. I do not know the example table's slope.
* UV and UH at 40: if gravity is about twice ours, speeds would run about 1.4 times ours, at the band's edge; flipper strength I cannot price at all.
* UP at 10: the geometry alone puts VPX's top quarter outside our playfield; only a ball that never leaves the lower three quarters would hold it.
* U1: Round T's p was 4.0e-7 on 40 a player; nothing in the play changes.

## 3. What each outcome would say, and what I would do next
* **UG or UV or UH missed (the physics):** our simulator is not VPX's physics where the brain lives. Next: a simulator variant set to VPX's measured numbers, a brain trained there by round 12's recipe (in our simulator, hours, not days), and that brain flown on VPX.
* **UP missed (the map):** the brain is asked about places it never saw. Next: a map or a training table that covers VPX's whole playfield, then the same.
* **All four held:** the gap is not in these physics or the map; the next round looks at the play itself (where and when L600 presses, against SCRIPTED, on VPX).
* **Training on VPX itself is priced and set aside:** round 12's recipe plays 100 iterations x 48 brains x 8 balls = 38,400 balls; at Round T's pace (120 balls in 2,461 s) that is about 220 hours of VPX in real time, for one brain.
* **U1 SHORTER again:** Round T's answer stands on fresh balls. Any other word is reported as a failure to replicate, not explained away.

## 4. What I am not doing
* No training, no change to the brain (it is round 12's L600, unchanged), no change to our simulator in this round.
* No nudge or tilt, no edit to the table's script text (our script only calls the table's own `Gate_Hit`), no change to Keith's VPX settings, nothing of VPX in this repository. I do not read the example table's slope out of the table file before the job: the job measures it.
* No edit to Rounds Q's to T's files (their modules, commands, gates, and their registers above their sections 6). The stand-in gains a mode only.

## 5. The order
1. This register, committed first and on its own.
2. `brain/vpxLoopU.mjs` (the measures, the reference, the mended kick check, the rows), the stand-in's new mode, `tools/ship/vpxLoopU.mjs`.
3. The pure gate (it also checks each measure on our own simulator: the gravity measure gives the home table's 25 within 5 percent) and the Run gate, each sabotage-swept in its own header. Rounds Q's to T's gates are still green.
4. A sandbox try-out on the stand-in.
5. A push. The tree's ship records are owed at the ship.
6. One rig request (Keith approves it).
7. The record read ONCE, every row scored, wrong forecasts reported, appended here as section 6.

Nothing above this line is edited after the code exists.
## 6. The read (2026-12-22, read ONCE; nothing above this section was edited)

**The job:** `gate-vpxloopurun-847fc456-tqfxrf` on Greener at 847fc4565, exit 0, 1,365 s, 17 of 17 checks (section A on the stand-in, and B's two record checks). Section B, the real VPX 10.9.0 Beta rev 7328 BGFX 64-bit, ran the registered play and **ended `stalled` at 1,035 s** with L600 14, NONE 16, SCRIPTED 16 balls booked. The record is the line `VPXLOOPU_JSON`.

**THE WORDS: THE GAP IS IN: GRAVITY, FLIPPER HIT, THE MAP.** (UV held; the speed row is the one physics row inside its band.)

| row | read | status | forecast |
|---|---|---|---|
| U0 | unpause 7.9 s after start; median tick 9.8 ms | HELD | 90 |
| UK | no ask was made (no ball lay still at Kicker1 for 20 s; the table's own gate let the held ball go each time) | NOT READ | 85 |
| UN | L600 14, NONE 16, SCRIPTED 16 | MISSED | 75 |
| UG | VPX 36.33 units/s^2 from 348 of 655 windows; ours 27.60 | MISSED | 15 |
| UV | median VPX 10.94 / ours 15.03 = 0.728; 90th percentile 34.39 / 37.31 = 0.922; 72,416 samples | HELD | 40 |
| UH | after-hit speed VPX 26.05 / ours 6.61 = 3.94; 104 hits | MISSED -- see below | 40 |
| UP | 74.4 percent of 72,615 samples in play inside our playfield; 21.0 above y 40, 1.1 right of x 20 | MISSED | 10 |
| U1 | UN missed | NOT READ | LONGER 2, CANNOT 18, SHORTER 80 |
| UT | 1,035 s against 3,600 | HELD | 85 |

**Wrong forecasts, said plainly.** UN at 75 missed: a new stop (below) ended the play first. UV at 40 held: VPX's ball is SLOWER than ours at the median (0.73), not faster, though gravity is higher. UK at 85 is NOT READ, so the mended kick was never tested on VPX. UG (15), UH (40) and UP (10) missed as priced or worse than priced. U1 was not read, so Round T's answer is not replicated here, and not contradicted either.

**What the numbers say.**
* **Gravity:** 36.3 of our units/s^2 on VPX, above anything training drew (20 to 32) and about 1.3 times our reference's 27.6. My arithmetic on a guessed 6-degree slope said about 53; the measure says 36. Windows with the ball held still in Kicker1 read 0 and count toward the median, so if anything 36.3 is low.
* **The map:** a fifth of the time (21.0 percent) VPX's ball is above our top wall, where the brain was never shown a ball. The brain's y input ran to 1.63 on VPX (our reference: at most 0.93), and its velocity inputs to 7.8 and 4.4 (ours: about 1.5). The largest are very likely the ball jumping at a creation or release; I have not separated those out.
* **The flipper hit, NOT what the ratio suggests.** UH missed by the registered rule (3.94). But our side's reads split in two: the 10th, 50th and 90th percentiles are 1.7, 6.6 and 44.6, and the ball's median speed at our press is 3.2. SCRIPTED often presses on a slow, nearly cradled ball, and a press in reach is often not a strike. VPX's reads are mostly L600's and SCRIPTED's presses on another table. **So UH says the two sides' presses in reach end differently. It does NOT establish that VPX's flippers hit four times harder.** That is a weakness of the measure as I registered it, and I say so rather than reading it as flipper strength.

**The stop: a new dead spot.** From 905 s of play the ball lay at (289, 1753), at the LEFT flipper's base, the mirror of Round R's right-side spot (585, 1753). 23 pulses there freed it none of the times (22 not freed, 1 not read); in the whole job the left base took 30 pulses and was freed once. The right base took 4 and was freed all 4 times. The stall rule ended the job 120 s later, as registered.

**Also read.** The kicker locked balls and the table's own gate released them repeatedly (11 drains inside a multiball; every one of 57 drains had an n equal to the balls in the record before it). Descriptive medians from 14 to 16 balls (not a test): L600 9.71 s, NONE 8.37 s, SCRIPTED 11.91 s. Stage F: 35 to 67 ms. Every one of 4,213 datagrams was acknowledged.

**What this says, per section 3.** "UG or UV or UH missed: our simulator is not VPX's physics where the brain lives ... UP missed: the brain is asked about places it never saw." Both hold: **VPX's gravity is outside what training drew, and a fifth of VPX's play happens where the brain has never seen a ball.** The next round, per section 3: a simulator variant set to what this round measured (gravity about 36 units/s^2, and a playfield tall enough to hold VPX's whole table through the map), a brain trained there by round 12's recipe, and that brain flown on VPX. Before any further play on VPX, the left flipper's dead spot needs its own way out (the pulse frees the right one, not the left). The flipper-hit measure needs a better definition (a strike, not any press in reach) before any number is set from it.
