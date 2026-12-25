# ROUND X: A BRAIN TRAINED WHERE A BALL CAN COME TO REST -- AND ON VPX A BALL ENDS WHERE IT RESTS, SO OUR RESCUES COUNT FOR NOBODY (registered 2026-12-22, before any of its code exists)

**Names.** "Round X" is this round. "Brain X" is Round V's brain (seed 7, weights 6582e02ae8c0...), which flew in Round W. **The new brain is XR** (X retrained).

**What this is.** Round W (brain/VPX_LOOP_W_WIP.md) was read once on 2026-12-22 (`gate-vpxloopwrun-c3ba4c3e-tqgnyi`): brain X `CANNOT BE TOLD APART FROM THE SCRIPT` on VPX, but our rescues freed 18 of its 40 balls and none of SCRIPTED's. Keith asked for this round on 2026-12-22. **Rounds Q to W are closed as read; nothing in their files is edited.**

**The question of this round:** a brain trained by the same recipe in a simulator with VPX's resting places and VPX's flipper strike, against SCRIPTED, seconds per ball, on VPX's own example table, **where a ball that comes to rest is over.**

**What I read and tried before registering** (reads of Round W's record and of our own code, VPX's example table read from outside, and a scratch copy of our simulator that is not in this repository):
* **On VPX a ball that rests on a flipper's round base stays there.** At both bases, (289, 1753) and (585, 1753), it touches the flipper's base (51.4 VP from the pivot; base with rubber 26.5, ball 25). Round W's trace shows 25 rests of 2 s or more there (21 left, 4 right). **Every one of the 25 needed us.**
* **A hold does not move it.** Over 21 escapes the ball stayed at (289, 1753) through the whole 1,000 ms hold and was gone after the release and the first tap.
* **Brain X buzzes.** With a ball at rest there, its network presses with the flipper down and releases as soon as the flipper has begun to rise, on every decision, so it never makes a full stroke. This is the network asked with our own flipper model, not a reading from VPX. It has no memory, so it could not hold, release and tap on purpose; it can only learn not to let a ball settle.
* **Our simulator never taught this.** Of the 4,800 balls of Round V's audit, 4 ended at rest.
* **Round W's record under this round's scoring** (a ball ends where it came to rest; described, no row): X's median 9.50 s against SCRIPTED's 18.00, p 0.00008, SHORTER. **So X without our help is clearly worse than the script on VPX, and this round starts from there.**
* **The flipper's speed.** In the scratch copy the strike (Round V's measure, SCRIPTED) reads 59 at 16 rad/s, 67 at 20, 80.3 at 24, 79.1 at 26 and less above that (a faster flipper is up before the ball arrives). VPX reads 84.66.
* **The catch, and a first rule that failed.** Catching every slow ball at the base held SCRIPTED on half of its balls; on VPX it was held on 0 of 40. SCRIPTED makes full strokes, and a full stroke let go rolls the ball off, as our escape does. With the condition that the flipper has not been fully up for 0.5 s, SCRIPTED is held on 0 of 240 and NONE on 9.5 percent of 1,200 (VPX: 4 of 40). **The catch speed was set on NONE and the 0.5 s on SCRIPTED, both from Round W's record. I have not looked at how often X is caught there:** that is row SP.

## 1. The design (what is not named here is Round V's training and Round W's flight, unchanged)
* **New files:** `brain/pinball/pinballVariantXR.mjs` (the simulator), `tools/ship/pinballXR.mjs` (the training, the validation, the audit), `brain/vpxLoopX.mjs`, `tools/ship/vpxLoopX.mjs` (the flight), the gates `tools/ship/pinballXR-selfcheck.mjs`, `tools/ship/vpxLoopX-selfcheck.mjs` (pure) and `tools/ship/vpxLoopXRun-selfcheck.mjs` (Run). The records: `brain/pinballXRRound.jsonl`. The stand-in may gain a mode; its present behaviour stays the default.
* **THE SIMULATOR (VXR)** is Round V's VX (its tables, `makeVariantX(k)`, its launch, its walls) with these three changes and no others:
  * **the flipper turns at 24 rad/s** (16 in VX);
  * **the speed cap is 120** (84 in VX; half of VPX's strikes are above 84);
  * **THE CATCH.** A ball outside the lane is caught when its centre is above a flipper's pivot and within R + FLIP_R + 0.02 of it, the nearest point of that flipper is its pivot, its speed is under 9 units/s, and that flipper has not been at 0.9 of its rise or more within the last 0.5 s. **A caught ball is over at once** (`end: rest`), and its seconds are those up to the catch.
* **THE BRAIN (XR): Round V's recipe on VXR, nothing else changed:** 100 iterations, population 48, sigma 0.1, learning rate 0.05, 8 fresh training balls an iteration, hidden 16 and 16, limit 60 s, plunger 0.5, from scratch. **Eight brains, trainer seeds 1 to 8, and brain 1 trained a second time.** The champion is the brain with the highest mean seconds on validation: tables k = 381 to 390, balls 900001 to 900100, ball i on table 381 + (i mod 10), chosen before the audit, a tie to the lower seed.
* **THE AUDIT:** tables k = 521 to 532, 100 balls each, seeds 1030001 to 1031200, ball j on table 521 + floor(j / 100); players XR, X, SCRIPTED (told each table's own flippers) and NONE. X, SCRIPTED and NONE are played first; only SP is read from that record before the training.
* **THE STOP BEFORE TRAINING.** If X is caught on less than 0.10 of the audit's balls, the simulator has no lesson to teach; **nothing is trained, nothing flies, and that is the round's result.**
* **THE FLIGHT** is Round W's (the numbered asks and the channel test, the kick, the escape first at the left base, VPX behind the other windows) with these changes:
  * **players SCRIPTED, X, XR** in lexical order. X flies again so that the old and the new brain are judged in one job, under one rule. NONE stays on the ground (Round W: X outlasts it with our help).
  * **A BALL ENDS WHERE IT RESTS.** When our first pulse or escape falls due for a ball, that ball is booked `rest`, and its seconds are those up to when it came to rest (the start of the 5 s of stillness). The rescue then goes on as in Round W, **but from there to the drain the flippers stay down but for our rescues** and nothing more is counted. The same for every player.
  * **A kick does not end a ball:** no flipper reaches the kicker, and the kick is the table's own release. Its seconds count as in Round W, and every kick is reported with its player.
  * **40 balls a player, 50 minutes** (Round W: 45); the job's limit stays 3,600 s and the command's hard stop 3,300 s.
* **The strike's reference** is SCRIPTED on VXR audit tables 521 to 532, the first 10 balls of each, sampled as in Round V.

## 2. The rows (each read ONCE; a row whose stage was not reached, or with fewer events than its minimum, is NOT READ, never MISSED or HELD)

**The simulator's rows**

| row | what it says | minimum | forecast, percent |
|---|---|---|---|
| SP | **a prediction of the simulator.** X is caught on 0.28 to 0.58 of the audit's balls (VPX: 17 of 40, whose 95 percent interval this is) | 1,200 balls | 40 |
| SR | brain 1 trained twice is the same to the bit | -- | 95 |
| SA | XR against SCRIPTED on the audit, seconds, two-sided Mann-Whitney at alpha 0.01, three words | 1,200 balls | LONGER 30, CANNOT 35, SHORTER 35 |
| SB | XR against X on the audit, the same test: XR longer | 1,200 balls | 85 |

**The flight's rows**

| row | what it says | minimum | forecast, percent |
|---|---|---|---|
| X0 | VPX started, `Unpausing Game` after `Startup done` within 30 s, and records every 25 ms or less (median) for the first 10 s after it | -- | 90 |
| XC | the channel test: ask 0 answered within 10 s | -- | 92 |
| XK | every ask is answered by exactly one kick within 3 s, `ok=1` | 1 ask | 88 |
| XE | the escape at the left base: at least half of those read free the ball within 2 s | 3 escapes there | 88 |
| XB | behind the other windows the game keeps its pace (Round W's WB) | 60 s of play | 88 |
| XG | VPX's gravity from moving windows lies inside 32 to 40 | 50 windows | 88 |
| XH | the strike: VPX's median after-strike speed over VXR's lies inside 0.8 to 1.25 | 30 strikes | 65 |
| XN | the job booked at least 20 balls per player, ended by `drain`, `limit` or `rest` | -- | 78 |
| X1 | **THE QUESTION.** XR against SCRIPTED on VPX, two-sided Mann-Whitney at alpha 0.01, three words | needs XN | LONGER 5, CANNOT 47, SHORTER 48 |
| X2 | XR against X on VPX, the same test: XR longer | needs XN | 45 |
| X3 | XR lets fewer balls rest: the share of its balls booked `rest` is at most half of X's | needs XN; 8 of X's booked `rest` | 55 |
| XT | the job ends inside its 3,600 s limit | -- | 80 |

**The words** (one line, capitals). For the simulator, if the stop applies: `THE OLD BRAIN IS NOT CAUGHT IN THE NEW SIMULATOR; NOTHING WAS TRAINED`. For the flight, checked in this order:
* X0 missed: `THE LOOP NEVER REACHED A GAME THAT WAS AWAKE`;
* XC missed: `OUR SCRIPT DOES NOT HEAR AN ASK ON THIS VPX; NO BALL WAS JUDGED`;
* XN missed: `TOO FEW BALLS WERE PLAYED TO ASK (n per player; ended: <how the job ended>)`;
* otherwise X1's: `ON VPX'S OWN TABLE THE BRAIN TRAINED WHERE A BALL CAN REST KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT`, `... SHORTER THAN THE SCRIPT`, `... CANNOT BE TOLD APART FROM THE SCRIPT`.

**Also read, not scored:** the eight validation means and training times; the audit's medians, means and shares caught for every player; on VPX the medians, the shares booked `rest` and where, every rescue and kick per player, the seconds a ball lived after its booking, the share of play inside the simulator's playfield, the strikes, the trace, the drains, the longest coil hold; X's and SCRIPTED's Round W numbers under this scoring beside this job's.

**Why these forecasts.**
* SP at 40: nothing about X went into the catch, but a ball lives about twice as long in our simulator as on VPX, so X has more chances to be caught in one ball; I expect a miss upwards rather than downwards.
* SA: no trained brain has been told apart from SCRIPTED on new tables in our simulator. The faster flipper upsets SCRIPTED's fixed timing and a brain can learn it, so LONGER is likelier than it was for X (25).
* SB at 85: XR is trained on the very thing X fails at there.
* XE, XB, XC and XG are Round W's rows, which held clearly.
* XH at 65: 84.66 over the scratch copy's 80.26 is 1.05; the band is narrower than Round W's because the flipper is now set to VPX's number.
* XN at 78: every resting ball costs about 10 s that are not counted, so the 50 minutes may end the play before 40 a player; 20 should be reached.
* X1: under this scoring X is clearly SHORTER. If XR lasts as long as SCRIPTED, 40 balls say CANNOT; if it lasts 0.7 of that, they say SHORTER in about a third of plays (my resampling of Round W's balls). LONGER would need about 1.6 times the script's time.
* X2 at 45: a brain near the script would nearly always be told from X at 40 balls; the doubt is whether the lesson carries over to VPX.
* X3 at 55: 8 or fewer of 40 against X's 17.

## 3. What each outcome would say, and what I would do next
* **The stop applies:** the catch as I describe it is not what holds X's balls on VPX. Next: record VPX's ball at full rate as it comes to rest, before any simulator is changed again.
* **X1 LONGER:** a brain trained in our simulator plays VPX's table better than the script without help. Next: a second VPX table.
* **X1 CANNOT with X2 held:** the lesson carried over, and the brain is at the script's level. Next: what the simulator still lacks (below), since both flipper players live about twice as long in it as on VPX.
* **X1 SHORTER with X3 held:** resting was a real fault and not the main one. Next: where XR's balls drain on VPX against where they drain in VXR.
* **X3 missed:** the lesson did not carry over. SP then says whether the simulator's catch resembles VPX's at all.
* **What the simulator still lacks, said now:** VPX's outlanes and slingshots, its larger ball (radius 0.69 of our units against 0.5), and the way a flipper loses pace under load.

## 4. What I am not doing
* No training on VPX; no change to brain X, to VX, or to any earlier round's simulator, tables or records; no nudge or tilt; no edit to the table's script text (our script only calls the table's own `Gate_Hit`); no change to Keith's VPX settings; nothing of VPX in this repository.
* No change to VXR after SP is read, and no second training if XR disappoints.
* No re-read of Round W: its word stands as registered, with its rescues beside it.
* No edit to Rounds Q's to W's files. The stand-in gains modes only.

## 5. The order
1. This register, committed first and on its own.
2. `brain/pinball/pinballVariantXR.mjs` and `tools/ship/pinballXR.mjs` with their gate, sabotage-swept (it checks VXR against this section: the three changes and no others, the catch's every condition, the seeds, and that VX and brain X are untouched).
3. X, SCRIPTED and NONE play the audit; the record is committed unread; **SP is read ONCE, and the stop is applied.**
4. The training, the validation and XR's audit, run in the sandbox in the background and committed whole, unread; then SR, SA and SB read ONCE. SP, SR, SA and SB are appended as section 6.
5. `brain/vpxLoopX.mjs`, `tools/ship/vpxLoopX.mjs`, the pure gate and the Run gate, each sabotage-swept in its own header; Rounds Q's to W's gates still green; a push.
6. One rig request (Keith approves it).
7. The flight's rows read ONCE, wrong forecasts reported, appended as section 7.

Nothing above this line is edited after the code exists.
## 6. SP, read ONCE, and the stop (2026-12-22; nothing above this section was edited)
**THE WORDS: THE OLD BRAIN IS NOT CAUGHT IN THE NEW SIMULATOR; NOTHING WAS TRAINED.** The stop of section 1 applies: no brain was trained, nothing flew, no job was sent to the rig. SR, SA, SB and every flight row are NOT READ.

| row | read | status | forecast |
|---|---|---|---|
| SP | X caught on 40 of 1,200 balls, 0.033; band 0.28 to 0.58, stop under 0.10 | MISSED | 40 |

**Wrong forecast, said plainly.** I gave SP 40 percent, so a miss was likelier than not, but I expected it upwards. It came far downwards: about a thirteenth of VPX's 17 in 40.

**The order was kept.** The simulator, its command and their gate came first (f86ccf106; 55 sabotages, swept before SP was read, e2582015c). The audit's record was committed unread (679ab0325) and SP read once from it. VXR was not changed after that.

**The audit, now that nothing more hangs on it (described, no row):**

| player | mean s | median s | caught | reached 60 s |
|---|---|---|---|---|
| SCRIPTED | 36.05 | 37.11 | 0 | 396 |
| X | 32.85 | 29.03 | 40 | 312 |
| NONE | 5.32 | 5.39 | 96 | 0 |

**Why X is not caught (asked AFTER the read, 480 balls a player on calibration tables 361 to 372, with the catch switched off and its conditions only watched; no row).** X's ball seldom gets there. It passes over a flipper's base on 35 percent of its balls, and at its slowest there it still does a median of 20.5 units/s; on 2.9 percent it is under the catch's 9. The 0.5 s condition is not what lets it off (2.7 percent with it).

**THE PREMISE WAS WRONG, AND THE MISTAKE IS MINE.** The register says that a ball at rest at (289, 1753) touches the round base of a flipper that lies down. I had added the flipper's rubber (5.9 VP) to its base radius. The table's own radii are 20.6 at the base and 11.8 at the tip. With them:
* At (289, 1753) the ball is 5.8 VP clear of the lowered flipper and 0.3 VP from the RAISED one.
* Round W's trace has a record a second. For 17 of its 21 rests at the left base it holds one in the last seconds before the rest with the ball out over the flipper. In 13 of the 17 the ball lies within 3.2 VP of the raised flipper's face, 12 to 72 VP from the lowered one. The four others are 5.3, 5.9, 26.5 and 48.7 VP from the raised face.
* **So the ball is cradled: it rolls down a raised left flipper to its base and stays there.** A lowered flipper slopes the other way and would roll it to the tip. A catch over a lowered flipper's base describes something VPX does not do.

**WHO HOLDS THE FLIPPER UP? A SUSPICION, NOT A FINDING.** Four of those 21 rests were NONE's, and NONE never presses. No player may hold a flipper longer than 1.5 s either, and these balls lay still for 5 s. So the left flipper may have stood raised on VPX while our loop took it for lowered.
* For it: all four of NONE's rests came on a ball played directly after X. But half of NONE's balls do (20 of 40), so chance gives that about one time in 19. X presses and lets go faster than any other player. The ball did not move while our escape held the flipper, which fits a flipper that was up already.
* Against it, or unexplained: a pulse lets the flipper go as well, and Round U's pulses at the left base freed the ball 1 time in 30.
* **If it is true, it is a fault of our loop or of the link to VPX, and it touched every round flown so far, X's balls most.** Their words stand as registered; what they say about X would need a second flight.
* **The record that settles it probably exists.** Our script writes both flippers' angles in every record, about every 12 ms, to `swek-loop.log` in a work folder under the rig's temp folder. The job's result carries only a line a second without the angles, and the command does not delete the folder. Whether Round W's is still there is not known.

**Next.** Section 3 asked for VPX's ball at full rate as it comes to rest. That is the log above, so the next round is a register for READING it on the rig: the left flipper's angle through each rest, against what our loop had asked for. It plays no ball and needs no VPX. If the log is gone, a short flight that brings the angles back. No simulator is changed and no brain is trained before that is known.

**For a later flight, found while drafting it (the draft was not committed, since nothing flies).** In Round W's record a ball went back into the lane in the middle of play 20 times (the book's count; the trace shows 15). A ball booked `rest` that does so must be launched again, or it lies there until the 120 s stall rule ends the job.
