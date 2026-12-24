# ROUND V: A BRAIN TRAINED ON A VPX-SHAPED SIMULATOR FLIES ON VPX -- WITH A WAY OUT OF THE LEFT FLIPPER'S DEAD SPOT AND A FLIPPER-HIT MEASURE THAT COUNTS STRIKES (registered 2026-12-22, before any of its code exists)

**What this is.** Round U (brain/VPX_LOOP_U_WIP.md) was read once on 2026-12-22 (`gate-vpxloopurun-847fc456-tqfxrf`): **THE GAP IS IN: GRAVITY, FLIPPER HIT, THE MAP.** Through Round Q's map VPX's gravity is 36.3 of our units/s^2 (training drew 20 to 32); 21.0 percent of VPX's play lies above our top wall (y 40); the speed was inside its band (VPX median 0.73 of ours). The flipper-hit row missed (3.94), but section 6 there says plainly that the measure is weak: a press in reach is often not a strike. The play stalled at 1,035 s on a new dead spot, the LEFT flipper's base (289, 1753), which the pulse freed 1 time in 30 (the right base 4 in 4). Round U's section 3 said a physics or map miss leads here. Keith asked for this round on 2026-12-22. **Rounds Q to U are closed as read; nothing in their files is edited.**

**The question of this round:** a brain trained by round 8's recipe on a simulator set to what Round U measured -- VPX's gravity, and a table tall enough to hold VPX's whole playfield through the same map -- against SCRIPTED, seconds per ball, on VPX's own example table.

**What I read before registering:** Round U's whole record and section 6 (above), Round T's, and our own code: our simulator (`brain/pinball/pinballSim.mjs`: playfield 20 by 40, launch 42 + 16 x plunger, speed cap 60), round 6's variants (`brain/pinball/pinballVariant.mjs`: gravity drawn 20 to 32, bumpers in y 14 to 31), round 8's recipe (brain/PINBALL8_WIP.md: about 22 minutes a brain at two jobs) and round 12's result (in our simulator L600 could not be told apart from SCRIPTED on new tables). From Round U's numbers: inside our playfield 74.4 percent, above it 21.0, right of it 1.1, so about 3.5 percent below y 0 (the drain's mouth, which our simulator does not have: a ball there has drained).

## 1. The design (what is not named here is Round U's section 1, unchanged)
* **New files:** `brain/pinball/pinballVariantX.mjs` (the VPX-shaped simulator and its tables), `brain/vpxLoopV.mjs`, `tools/ship/pinballX.mjs` (the training, the validation and the simulator's audit, as round 8's and 12's commands), `tools/ship/vpxLoopV.mjs` (the flight), the gates `tools/ship/pinballX-selfcheck.mjs`, `tools/ship/vpxLoopV-selfcheck.mjs` (pure) and `tools/ship/vpxLoopVRun-selfcheck.mjs` (Run). The stand-in gains a mode and keeps its present behaviour by default. The records: `brain/pinballXRound.jsonl`.
* **THE VPX-SHAPED SIMULATOR (VX)**, round 6's variant rule with these changes and no others:
  * **taller:** every wall point at y 30 or above moves up by 15 (the side walls run to 49.5, the shooter lane's inner wall to 48, the corner arcs' centres to 49.5, the top wall to 54), so the playfield runs to y 55; VPX's table, through the map, runs to y 54.2. The width is unchanged (VPX's strip right of x 20, 1.1 percent of Round U's play, stays outside, and is said).
  * **gravity** drawn from 32 to 40 units/s^2 per table (Round U's 36.3 near the middle).
  * **bumpers** placed in y 14 to 46 (round 6's 14 to 31 stretched with the table).
  * **launch and cap** scaled by 1.4 (the square root of (36/25) x (55/40), rounded), so a ball still reaches the top: launch 58.8 + 22.4 x plunger, its jitter 2.1, the speed cap 84.
  * **its own tables:** variant k drawn from mulberry32(7000 + k), so no VX table is one of round 6's.
  * the flippers, their speed, the restitutions, the brain's six inputs (and their scaling, y / 20 - 1, so a ball at VPX's top reads as it does on VPX) are round 6's.
* **THE BRAIN (X): round 8's recipe on VX, nothing else changed:** 100 iterations, population 48, sigma 0.1, learning rate 0.05, 8 training balls fresh each iteration, each on VX table (its own seed), hidden 16 and 16, limit 60 s, plunger 0.5. **Eight brains, trainer seeds 1 to 8, and brain 1 trained a second time,** which must come out the same to the bit. **The champion X** is the brain with the highest mean seconds on validation: VX tables k = 341 to 350, balls 880001 to 880100, ball i on table 341 + (i mod 10), chosen before the audit, a tie to the lower seed.
* **THE SIMULATOR'S AUDIT:** VX tables k = 501 to 512, 100 balls each, seeds 1020001 to 1021200, ball j on table 501 + floor(j / 100); players X, SCRIPTED (told each table's own flippers), NONE, and L600 (round 12's, described only). The records are committed whole before they are read.
* **THE WAY OUT OF A DEAD SPOT (the escape).** Round S's pulse is unchanged. When two pulses in a row, each with the lowest ball within 30 VP units of where the other found it, did not free the ball, the next pulse there is an **escape** instead: the flipper whose pivot is nearer the ball is held 1,000 ms, released 200 ms, then pressed three times (100 ms on, 100 ms off). Freed: the ball's speed above 50 VP units a second within 2 s after the escape ends. Escapes come at the pulse's pace (every 5 s while the ball stays still) and keep coming while the pulses there fail. The same for every player.
* **THE STRIKE (the flipper-hit measure mended).** A strike is a rise through 0.1 of a flipper's fraction, with the ball in play within 3.7 of that flipper's pivot, **by SCRIPTED** (on VPX, while SCRIPTED plays; in the simulator, SCRIPTED's own presses), **after which the ball moves up** (its velocity's y part above 0) **and is at least 10 units/s faster 100 ms later than at the rise.** The read is its speed 100 ms after the rise; the measure is the median over strikes. The reference is SCRIPTED on VX audit tables 501 to 512, the first 10 balls of each, sampled every 8 steps.
* **THE FLIGHT** is Round U's play with X in L600's place: players NONE, SCRIPTED, X (lexical order, the order Round Q's permutations count in), 40 balls a player, 45 minutes, every rule of Round U (the kick check mended, the still, stall, pulse and multiball rules) and the escape above. Round U's four measures are taken again, VX's tables as the reference.
* **The stand-in gains one mode,** `deadleft`: a ball in play 3 s is caught at the left flipper's base (289, 1753) and held there; a pulse does not free it; a hold of the left flipper of 900 ms or more does. **It is still not VPX.**

## 2. The rows (each read ONCE; a row whose stage was not reached, or with fewer events than its minimum, is NOT READ, never MISSED or HELD)

| row | what it says | minimum | forecast, percent |
|---|---|---|---|
| VR | brain 1 trained twice is the same to the bit | -- | 95 |
| VA | **the simulator's answer.** X against SCRIPTED on the VX audit, seconds, two-sided Mann-Whitney at alpha 0.01, three words | 1,200 balls | LONGER 25, CANNOT 45, SHORTER 30 |
| V0 | VPX started, `Unpausing Game` after `Startup done` within 30 s, and records every 25 ms or less (median) for the first 10 s after it | -- | 90 |
| VK | the kick check: no two kicks answer one ask (Round U's UK) | 1 ask | 85 |
| VE | the escape frees a dead ball: at least half of escapes read free it within 2 s | 3 escapes | 40 |
| VG | VPX's gravity (Round U's measure) lies inside VX's drawn range, 32 to 40 | 50 windows | 85 |
| VP | at least 0.95 of VPX's samples in play lie inside VX's playfield (x 0 to 20, y 0 to 55) | 1,000 samples | 45 |
| VH | the strike: VPX's median after-strike speed over VX's lies inside 0.67 to 1.5 | 30 strikes | 40 |
| VN | the job booked at least 20 balls per player, ended by `drain` or `limit` | -- | 50 |
| V1 | **THE QUESTION.** X against SCRIPTED on VPX, two-sided Mann-Whitney at alpha 0.01, three words | needs VN | LONGER 8, CANNOT 37, SHORTER 55 |
| V2 | X against NONE on VPX, the same test: X longer | needs VN | 35 |
| VT | the job ends inside its 3,600 s limit | -- | 85 |

**The words** (one line, capitals), checked in this order:
* V0 missed: `THE LOOP NEVER REACHED A GAME THAT WAS AWAKE`;
* VN missed: `TOO FEW BALLS WERE PLAYED TO ASK (n per player; ended: <how the job ended>)`;
* otherwise V1's: `ON VPX'S OWN TABLE THE BRAIN TRAINED ON A VPX-SHAPED SIMULATOR KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT`, `... SHORTER THAN THE SCRIPT`, `... CANNOT BE TOLD APART FROM THE SCRIPT`.

**Also read, not scored:** the eight brains' validation means and their training times; the audit's medians for every player, L600 among them; Round U's four measures on VPX against VX and against round 6's tables; every escape and pulse with where every ball lay; the asks, kicks and `del=`; the strikes on both sides; the trace; the drains; the longest coil hold.

**Why these forecasts.**
* VR at 95: rounds 8 to 12 trained to the bit every time.
* VA: in our own simulator no trained brain has yet been told apart from SCRIPTED on new tables (round 12); a taller, steeper table is new to the recipe. I lean to CANNOT.
* VG at 85: Round U read 36.3, in the middle of 32 to 40, from 348 windows; another play on the same table should read close.
* VP at 45: from Round U's numbers the share inside VX's playfield would be about 95.4 percent (74.4 + 21.0), at the edge, with the drain's mouth (about 3.5 percent) outside by construction.
* VH at 40: VX's flippers are round 6's; I do not know VPX's flipper strength, and Round U's measure could not tell me.
* VE at 40 and VN at 50: the escape is a guess at a spot whose shape I have not seen; if it fails, the stall rule ends the job as in Round U.
* V1: L600 was SHORTER on VPX (Round T, p 4.0e-7). Matching gravity and height removes two gaps I measured; it does not make a brain better than SCRIPTED, which no brain has been in our own simulator. SHORTER stays the likeliest word, less likely than for L600.

## 3. What each outcome would say, and what I would do next
* **V1 LONGER:** a brain trained on a simulator set to VPX's measured numbers plays VPX better than the script. Next: a second VPX table.
* **V1 CANNOT:** closing the measured gaps lifted the brain to the script, or near it; Round T's L600 was SHORTER. Next: what training could beat the script in the simulator at all.
* **V1 SHORTER:** the gaps that remain (the flipper's strength, the width, the table's own shapes) or the recipe itself. VH and VA say which way to look: VA SHORTER too means the recipe; VA held or LONGER with VH missed means the flipper.
* **VN missed again:** the record holds every escape and where every ball lay; the next round is about that place.

## 4. What I am not doing
* No training on VPX; no change to L600, to round 6's simulator or to its tables; no nudge or tilt; no edit to the table's script text (our script only calls the table's own `Gate_Hit`); no change to Keith's VPX settings; nothing of VPX in this repository.
* No change to VX after the training starts; no second training if X disappoints.
* No edit to Rounds Q's to U's files (their modules, commands, gates, and their registers above their sections 6). The stand-in gains a mode only.

## 5. The order
1. This register, committed first and on its own.
2. `brain/pinball/pinballVariantX.mjs` and `tools/ship/pinballX.mjs` with their gate (it checks VX against this section: the walls moved, the gravity range, the bumpers, the launch and cap, the seeds; that round 6's tables are untouched; and Round U's yardstick reads each VX table's own gravity back within 5 percent).
3. The training, the validation and the audit, run in the sandbox in the background and committed whole, unread.
4. The simulator's rows (VR, VA) read ONCE and appended as section 6.
5. `brain/vpxLoopV.mjs` (the escape, the strike, the players with X, the rows), the stand-in's new mode, `tools/ship/vpxLoopV.mjs`; the pure gate and the Run gate, each sabotage-swept in its own header; Rounds Q's to U's gates still green; a sandbox try-out on the stand-in; a push.
6. One rig request (Keith approves it).
7. The VPX rows read ONCE, wrong forecasts reported, appended as section 7.

Nothing above this line is edited after the code exists.
## 6. The simulator's rows, read ONCE (2026-12-22)
The training ran at 144d75b27 in its own worktree: 114.6 minutes at three jobs, 34 to 39 minutes a brain. The records (`brain/pinballXRound.jsonl`) were committed whole and unread at 0fe77318e, then read with `node tools/ship/pinballX.mjs read`.

| row | forecast, percent | read |
|---|---|---|
| VR | 95 | **HELD.** Brain 1 trained twice is the same to the bit (2c15fe3d1b0aae78...) |
| VA | LONGER 25, CANNOT 45, SHORTER 30 | **CANNOT.** p 0.0126 against alpha 0.01; the higher ranks are SCRIPTED's |

`IN THE VPX-SHAPED SIMULATOR THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES`

* **The champion X is brain 7** (weights 6582e02ae8c000ed...), validation mean 39.30 s. All eight: 35.37, 38.58, 32.73, 38.69, 38.05, 34.70, 39.30, 37.84.
* **The word is CANNOT, and it is a near one.** p 0.0126 is just short of the line, on SCRIPTED's side; nothing here says X is as good as SCRIPTED, and nothing says it is better.
* The audit, mean / median seconds and balls that reached the 60 s limit (of 1,200): X 36.75 / 38.07 / 439; SCRIPTED 38.96 / 45.52 / 507; L600 36.94 / 41.74 / 556; NONE 5.74 / 5.67 / 3.
* **Described, not scored: training on VX did not show itself better on VX than training on round 6's tables.** L600, which never saw a VX table, cannot be told apart from X there (p 0.47, its ranks the higher). So on this evidence matching gravity and height gave the brain no gain that this audit can see. (L600 was also trained at a 600 s limit, X at 60 s; the two differ by more than the tables.)
* A limit of the read: 37 to 46 percent of the balls of X, SCRIPTED and L600 ended at the 60 s limit, so differences beyond 60 s are not seen.
* The forecasts: VR right; VA's word was the likeliest one forecast. V1's forecast stands as registered.

## 7. The VPX rows, read ONCE (2026-12-22; nothing above this section was edited)
**The job:** `gate-vpxloopvrun-be6ec87d-tqggio` on Greener at be6ec87dd, status ok, 723 s, 20 of 20 checks. The real VPX 10.9.0 Beta rev 7328 played and **ended `stalled` at 499 s**, on a ball held in Kicker1.

**THE WORDS: TOO FEW BALLS WERE PLAYED TO ASK.** Keith's question (X against SCRIPTED on VPX) is not answered.

| row | read | status | forecast |
|---|---|---|---|
| V0 | unpause 5.4 s; median tick 11.7 ms | HELD | 90 |
| VK | 6 asks, 0 kicks | HELD by the registered rule, and hollow: see below | 85 |
| VE | 2 of 26 escapes freed the ball | MISSED -- see below | 40 |
| VG | 0.00 units/s^2 from 585 of 772 windows | MISSED -- not a reading of gravity, see below | 85 |
| VP | 95.4 percent of 39,580 samples inside VX's playfield | HELD | 45 |
| VH | 85.7 / 57.2 = 1.50 from 11 strikes (minimum 30) | NOT READ | 40 |
| VN | NONE 5, SCRIPTED 5, X 2 counted | MISSED | 50 |
| V1 | VN missed | NOT READ | LONGER 8, CANNOT 37, SHORTER 55 |
| V2 | VN missed | NOT READ | 35 |
| VT | 499 s against 3,600 | HELD | 85 |

**Wrong forecasts, said plainly.** VG at 85 and VN at 50 missed, VE at 40 missed as priced. VP at 45 held.

* **The stop: our script never answered an ask.** A ball lay in Kicker1 at (449, 959) from about 45,850 s to the end. The loop asked six times, 20 s apart; no `kick` line came. Round U's mended check was never exercised on VPX before this (UK was NOT READ), so this is its first test there, and it failed.
* **Why, as far as the record says.** The check leaves without a word when it cannot read the ask file's `DateLastModified`; Round T's unmended check, which did not read it, did kick, and its `DeleteFile` evidently did not work. Both fit a script host in which `FileExists` and `OpenTextFile` work and some other file calls do not. That is my inference and NOT shown: the check swallows its error. A defect of mine: a silent exit on a failure.
* **VK's rule let this through.** It counts kicks per ask and never requires that an ask be answered. The status stands as registered; the row says nothing good about the kick. The stand-in answers asks itself, so no gate could see it.
* **VE counts escapes that could not work.** 24 of the 26 read were at the kicker, where a flipper reaches nothing. **At the left flipper's dead spot the escape freed the ball 2 of 2 times,** the place it was built for and where Round U's pulses freed 1 of 30. Two is below the minimum of 3 and is not a rate.
* **VG is the held ball's.** Windows of a ball lying still read 0 and are the majority here. It does not contradict Round U's 36.3.
* **X's balls:** 2 drained (8.1 and 18.0 s) and 4 were booked `still` (three at the left flipper's base, one at the kicker), so most of X's play went uncounted. The five counted balls each of NONE and SCRIPTED have medians 8.8 and 17.0 s. Descriptive, no test.
* **Was it paused by hand? The record shows no sign of it.** Keith thought they may have paused it. VPX's log has one `Pausing Game`, before play began, and the trace, a record a second for all 489 s, has no gap over 1.5 s. Whether a key was pressed in the window cannot be told.

**Next:** a kick that needs no file stamp and says so when a file call fails, a row that requires each ask answered, no pulse or escape at the kicker, and gravity from moving windows only. Those are new rules, so a new registration.
