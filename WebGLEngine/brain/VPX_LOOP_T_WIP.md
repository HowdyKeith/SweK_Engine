# ROUND T: THE TRAINED BRAIN PLAYS VISUAL PINBALL X, FOURTH TRY -- A BALL HELD IN THE KICKER IS LET GO AS THE TABLE ITSELF LETS IT GO, AND EVERY STILL BALL IS RECORDED (registered 2026-12-21, before any of its code exists)

**What this is.** Round S (brain/VPX_LOOP_S_WIP.md) was read once on 2026-12-21 (`gate-vpxloopsrun-5655da19-tqelsh`). The plumbing held on more balls than before: 51 balls in about 14 minutes, 55 of 55 launches, 283 of 286 presses, and the pulse freed the ball both times it lay at the right flipper's base (Round R's dead spot). Then, after a multiball drain left two balls on the table, neither moved again. The lowest lay at (449, 959) and 27 pulses never moved it; the job stopped as `stalled`, and the question was not reached: **TOO FEW BALLS WERE PLAYED TO ASK (L600 17, NONE 17, SCRIPTED 17)**. Keith asked for this round on 2026-12-21. **Rounds Q, R and S are closed as read; nothing in their files is edited.**

**The question is unchanged:** L600 against SCRIPTED, seconds per ball, on VPX's own example table.

**What I read before registering** (the read-only copy of VPX's source in the session's scratchpad, outside this repository, the same one Round Q read; nothing of it is vendored, and none of it was run):
* `Kicker1` is at (448.67, 959.02), radius 8, hit accuracy 0.7. Round S's still ball lay at (449, 959): **it was a ball held in Kicker1.**
* The table's script: `Kicker1_Hit` keeps the ball and creates a new one at `BallRelease` (`BallRelease.CreateBall`, `Kick 90, 8`, `BIP = BIP + 1`). The held ball is let go only by `Gate_Hit` ("Lock demo: the next ball through the lane gate releases the ball held in Kicker1"), which does `Kicker1.Kick 190, 10`. `Gate` is the one-way gate at the top right, (762.09, 164.07).
* `Drain_Hit` hands out a new ball only when its count of balls in play (`BIP`) reaches 0, and the held ball is counted. **So if the ball that should pass the gate stops anywhere first, nothing ever lets the held ball go and no new ball comes.** That is how Round S ended, as far as the record goes. The record does not say where the second still ball lay: the trace kept only the lowest ball.

**What I have seen before registering, said because it bears on the forecasts.** Round S's descriptive medians from 17 balls a player (not a test, and offered as none): L600 10.5 s, NONE 8.2 s, SCRIPTED 10.7 s. The forecasts below are not blind to them.

## 1. The design (what is not named here is Round S's section 1, unchanged)
* **New files:** `brain/vpxLoopT.mjs` (it imports Rounds Q's, R's and S's modules and replaces only what this section changes), `tools/ship/vpxLoopT.mjs`, a pure gate `tools/ship/vpxLoopT-selfcheck.mjs` and a Run gate `tools/ship/vpxLoopTRun-selfcheck.mjs`. The stand-in gains a mode and keeps its present behaviour by default.
* **THE KICKER LET GO, AS THE TABLE LETS IT GO.**
  * **when:** every ball on the table is outside the lane, under 50 VP units a second (speed from positions, each ball on its own), for 20 s on end, AND one of them lies within 30 VP units of Kicker1's centre. At most one release every 20 s. The same for every player and in every state of the ball.
  * **how:** the loop asks our sidecar script, and our script calls the table's OWN `Gate_Hit` (what the table does when a ball passes the top gate), so the kick, its angle and its strength are the table's. The ask is a file next to our log file; our script looks for it once a second of script clock (`FileExists`), deletes it, calls `Gate_Hit`, and writes a `kick t=... ok=` line (`ok=0` if the call raised an error).
  * **freed:** a kick frees the table when some ball's speed from positions is above 50 within 2 s of the `kick` line.
  * it is our own script, in this round's module; the table's script text is not edited, only called.
* **EVERY STILL BALL RECORDED.** Our `rec` line already carries every ball. The record keeps, for each pulse and each kick, where EVERY ball on the table lay (whole VP units), and the trace's points carry every ball, not only the lowest.
* **The pulse stays as Round S wrote it** (both flippers 200 ms after 5 s still, the lowest ball, every player). A pulse at the kicker cannot free a held ball, so the pulse row counts only pulses with the lowest ball more than 30 VP units from Kicker1's centre.
* **Unchanged:** the still rule (10 s, booked `still`), the stall rule (120 s with no ball booked and no drain stops the job), the multiball rule (a drain with n of 2 or more does not end the ball), stage F, the start rule, the launch, the order, the players, the test, the budget and the job's limit. L600's weights sha256 is `35bdaa52f15e2460c8218334f1ed3b84dd0c3f436b1b7ba1619bf331c29eefd1`; play is at most 45 min after the first launch, or 40 balls a player.
* **The stand-in gains one mode,** in addition to `release`: `kicker`: a ball in play that has been in play 3 s is caught at Kicker1's position and held there (n stays 1, it reports speed 0) until our script's ask file appears; then it writes the `kick` line and plays on. **It is still not VPX, and nothing it does is evidence about VPX.**

## 2. The rows (read ONCE from the job's record; a row whose stage was not reached, or which has fewer events than its minimum, is NOT READ, never MISSED or HELD)

| row | what it says | minimum | forecast, percent |
|---|---|---|---|
| T0 | VPX started, `Unpausing Game` after `Startup done` within 30 s, and records came every 25 ms or less (median) for the first 10 s after it | -- | 90 |
| TF | stage F: at least 8 of 10 presses reach fraction 0.9 within 250 ms | 10 presses | 90 |
| TL | at least 90 percent of launches leave the lane within 3 presses | 10 launches | 90 |
| TM | at least 90 percent of flipper presses in play held 250 ms or more reach 0.9 within 250 ms (the pulses are not among them) | 20 presses | 85 |
| TD | the pulse frees a dead ball AWAY FROM THE KICKER: in at least half of those pulses, the ball's speed is above 50 within 2 s | 5 such pulses | 55 |
| TK | the kick frees the table: in at least half of the kicks, some ball's speed is above 50 within 2 s of the `kick` line | 3 kicks | 70 |
| TN | the job booked at least 20 balls per player, ended by `drain` or `limit` | -- | 60 |
| TS | SCRIPTED against NONE, seconds per ball: SCRIPTED longer at p < 0.01 | needs TN | 55 |
| T1 | **THE QUESTION.** L600 against SCRIPTED, two-sided Mann-Whitney at alpha 0.01, three words | needs TN | LONGER 10, CANNOT 60, SHORTER 30 |
| T2 | L600 against NONE, the same test: L600 longer | needs TN | 40 |
| TT | the job ends inside its 3,600 s limit | -- | 85 |

**The words** (one line, capitals), checked in this order:
* T0 missed: `THE LOOP NEVER REACHED A GAME THAT WAS AWAKE`;
* stage F lifted neither flipper above 0.1: `THE FLIPPERS DID NOT ANSWER THE PLUGIN`;
* TN missed: `TOO FEW BALLS WERE PLAYED TO ASK (n per player; ended: <how the job ended>)`;
* otherwise T1's: `ON VPX'S OWN TABLE THE TRAINED BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT`, `... SHORTER THAN THE SCRIPT`, `... CANNOT BE TOLD APART FROM THE SCRIPT`.

**Also read, not scored:** the trace with every ball; the counts of balls by how they ended; every pulse and kick with where every ball lay; the pulses at the kicker; the drains inside a multiball and each drain's n against the balls in the record before it; the longest coil hold on the script clock.

**Why these forecasts.**
* T0, TF, TL and TM held in Rounds R and S on the same build, by margins. They are priced a little higher than in S, short of certain.
* TD: away from the kicker the pulse freed 2 of 2 in Round S. Two is not a rate; 55.
* TK at 70: `Gate_Hit` is the table's own release and its kick (190, strength 10) is what the table does every time a ball passes the gate. What I cannot price from the record is whether the other still ball lies somewhere the kick does not reach. If the job meets a stop with no ball at the kicker, the kick never comes and the stall rule ends the job as before.
* TN at 60: at Round S's pace, 45 minutes holds well over 100 balls if nothing else stops the play. The table has places I have not seen a ball die yet, and Round S's second still ball is one of them, its position unknown.
* TS at 55 and T1's CANNOT at 60 lean on Round S's medians (SCRIPTED 10.7 s against NONE 8.2 s and L600 10.5 s, from 17 balls, seen above), and on round 12, where L600 could not be told apart from SCRIPTED in our own physics.

## 3. What each outcome would say, and what I would do next
* **T1, any word:** the first answer to Keith's question on a real table. LONGER would lead to a second table; CANNOT or SHORTER would lead to `vpx-physics-gap`.
* **TN missed again:** the record now holds where every ball lay at each stop. The next round is about that place, as this one is about the kicker.
* **TK missed with TN held:** the kick did not free the table, but balls drained anyway. That is said, and costs nothing else.

## 4. What I am not doing
* No training; the brain is round 12's, unchanged.
* No nudge or tilt actions. No edit to the table's script text: our script only calls the table's own `Gate_Hit`, and only when the rule above says so.
* No points, no second table, no screen capture, no key presses into a window, no change to Keith's VPX settings, nothing of VPX in this repository.
* No edit to Rounds Q's, R's and S's files (their modules, commands, gates, and their registers above their sections 6). The stand-in gains a mode only.

## 5. The order
1. This register, committed first and on its own.
2. `brain/vpxLoopT.mjs`, the stand-in's new mode, `tools/ship/vpxLoopT.mjs`.
3. The pure gate and the Run gate, each sabotage-swept in its own header. Rounds Q's, R's and S's gates are still green.
4. A sandbox try-out on the stand-in.
5. A push. The tree's ship records are owed at the ship.
6. One rig request (Keith approves it).
7. The record read ONCE, every row scored, wrong forecasts reported, appended here as section 6.

Nothing above this line is edited after the code exists.
## 6. The read (2026-12-22, read ONCE; nothing above this section was edited)

**The job:** `gate-vpxlooptrun-856ee641-tqf4sz` on Greener at 856ee6413, 2,664 s. The gate exited 1 on ONE stand-in check in section A (below); section B, the real VPX 10.9.0 Beta rev 7328 BGFX 64-bit, ran the full registered play and ended on its balls, **40 balls a player, in 2,461 s**. The record is the line `VPXLOOPT_JSON`.

**THE WORDS: ON VPX'S OWN TABLE THE TRAINED BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT.**

| row | read | status | forecast |
|---|---|---|---|
| T0 | unpause 7.2 s after start; median tick 9.8 ms | HELD | 90 |
| TF | 10 of 10 stage-F presses reached 0.9 within 250 ms (35 to 57 ms) | HELD | 90 |
| TL | 151 of 151 launches left the lane within 3 presses | HELD | 90 |
| TM | 1,172 of 1,180 presses in play reached 0.9 within 250 ms | HELD | 85 |
| TD | 12 of 12 pulses away from the kicker freed the ball (4 at the kicker, not counted) | HELD | 55 |
| TK | 690 of 690 kicks read freed the table (1 ask, 715 kicks) -- see the defect below | HELD as scored | 70 |
| TN | L600 40, NONE 40, SCRIPTED 40 | HELD | 60 |
| TS | SCRIPTED longer than NONE, p 8.0e-9 | HELD | 55 |
| T1 | L600 against SCRIPTED p 4.0e-7, mean ranks 27.3 / 53.7 | **SHORTER** | LONGER 10, CANNOT 60, SHORTER 30 |
| T2 | L600 against NONE p 0.56 | MISSED | 40 |
| TT | 2,461 s against 3,600 | HELD | 85 |

**Wrong forecasts, said plainly.** T1's leading word was CANNOT at 60; the read is SHORTER, which I priced at 30. T2 (L600 longer than NONE, 40) missed: L600 cannot be told apart from not flipping at all. Every other row held as priced.

**Medians of seconds in play** (counted balls, drain or limit): L600 8.45 s, NONE 8.40 s, SCRIPTED 27.58 s. Three SCRIPTED balls ran to the 60 s limit; no other player's did.

**A DEFECT OF MINE, AND WHAT IT TOUCHED.** The job asked for a kick once, 1,731 s into play, when a ball lay held in Kicker1 (four pulses there first, none freeing it). Our script answered, the first kick freed the table -- and then our script called the table's `Gate_Hit` again **every second until the job ended: 715 kicks from one ask** (gaps of 1.0 and 1.1 s). The ask file was evidently never deleted; why, the record does not say (our script does not check that its `DeleteFile` worked, and the stand-in deletes the file itself, so no gate could see it). For the last 715 s of play, then, Kicker1 could not hold a ball for longer than a second: the table was not the table the register describes. And TK's 690 of 690 counts the repeats, each of which "freed the table" only because some ball was moving anyway. Read honestly, TK rests on ONE kick that answered an ask, below its minimum of 3; it is scored as the code scores it, and it is not evidence.
* **Does the answer hang on it? No.** Ball by ball (the trace's lane-to-play starts number 121, one per booked ball), 81 balls began before the first kick, 80 of them counted: L600 27, NONE 27, SCRIPTED 26. On those alone -- descriptive, not the registered test, but each player at or above the 20-ball minimum -- L600 against SCRIPTED p 5.0e-5, SCRIPTED longer (medians L600 7.9 s, NONE 8.7 s, SCRIPTED 29.7 s), and SCRIPTED against NONE p 1.2e-5. The balls after the first kick (13, 13, 14) read the same way (L600 against SCRIPTED p 3.3e-3).

**The stand-in check that failed (section A, not VPX).** The default run's "TM HELD" check: on the rig the short default play made only 10 presses in play, below TM's minimum of 20, so TM was NOT READ there. That check leans on how much one ball a player happens to flip; it is a fixture's fragility in this gate and says nothing about VPX.

**Also read.** The pulse freed the ball at the right flipper's base (585, 1753) every time (11 of 11) and once at the left flipper's base (289, 1753). The multiball was kept with its player (21 drains inside a multiball; every one of 142 drains had an n equal to the balls in the record before it). One ball was booked `still` (SCRIPTED, 44.3 s), at the kicker, before the kick freed it. Speed ratio median 97.8; longest coil hold on the script clock 1,509 ms.

**What this says, per section 3.** "T1, any word: the first answer to Keith's question on a real table ... CANNOT or SHORTER would lead to `vpx-physics-gap`." On VPX's own example table, round 12's trained brain (L600) keeps the ball alive for a shorter time than the scripted flipper rule, and no longer than not flipping at all; the script keeps it more than three times as long. The trick L600 learned in our physics did not carry to VPX's. Next: `vpx-physics-gap` (why: the brain's six inputs read through our map of VPX's table, against what VPX's ball does), and the kick check mended (delete checked, one kick per ask) before any later round leans on it.
