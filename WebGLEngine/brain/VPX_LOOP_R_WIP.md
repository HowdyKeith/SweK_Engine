# ROUND R: THE TRAINED BRAIN PLAYS VISUAL PINBALL X, SECOND TRY -- A START RULE FROM THE BALL'S REAL PATH, AND THE FLIPPERS ASKED FIRST (registered 2026-12-21, before any of its code exists)

**What this is.** Round Q (brain/VPX_LOOP_WIP.md) asked whether round 12's champion keeps the ball alive longer than the script on VPX's own example table. It was read once on 2026-12-21 (`gate-vpxlooprun-e8509d18-tqdow1`) and could not ask: **TOO FEW BALLS WERE PLAYED TO ASK**, 0 balls booked in 55 minutes. VPX was awake (unpaused in 5.8 s, a record every 7.8 ms, 7,997 of 7,997 datagrams acknowledged). The defect was in Q's register, not its code. The table creates its ball at `BallRelease`, X 840.88, and kicks it right toward the lane. Q's rule put the ball in play at the first record with X under 870, so the ball was "in play" before it reached the lane, and LaunchBall was never pressed. Keith asked for this round on 2026-12-21. **Round Q is closed as read. This round does not re-score it, and nothing in its files is edited.**

**The question is unchanged:** L600 against SCRIPTED, seconds per ball, on the same table. What changes is how a ball starts, what happens to a ball that stops moving, a short test of the flippers before the long play, and what the record keeps.

**What Q taught that this round takes as given (one read, one rig):**
* VPX 10.9.0 BGFX on the rig starts, unpauses within 6 s with `SetupDone = 1`, runs our patched script and delivers a record every 7.8 ms (median);
* the plugin acknowledges every datagram, including keepalives, for 55 minutes;
* GetBalls never returned more than one ball, and never none, over 328,855 records.

**What is still not known, and this round finds out:**
* whether the plugin's LeftFlipper and RightFlipper actions move VPX's flippers at all (Q sent two flipper datagrams and read nothing from them; round I's P6 read a LaunchBall press, never a flipper);
* whether a 1000 ms LaunchBall hold launches the example table's ball out of the lane;
* where the ball goes after it is released, and how long a ball lasts under any player.

## 1. The design (what is not named here is Round Q's section 1, unchanged)
* **New files; Q's are not edited.** A pure module `brain/vpxLoopR.mjs` (it imports Q's map, inputs, coil rule, players, order, test and words from `brain/vpxLoop.mjs` and replaces the ball's book and the rows), a command `tools/ship/vpxLoopR.mjs`, a pure gate `tools/ship/vpxLoopR-selfcheck.mjs` and a Run gate `tools/ship/vpxLoopRRun-selfcheck.mjs`. The stand-in `tools/ship/vpxLoopStandin.mjs` gains modes but keeps its present behaviour by default, so Q's gates still read what they read.
* **A ball's states, start to end** (lane X 870 or more, as in Q; positions in VP units):
  * **released**: from the start, or from a `drain` line, until the ball is first seen in the lane. A ball not seen in the lane within 10 s of its release is booked `unlaned`, is not counted for any player, and NONE plays it until it drains.
  * **in the lane**: from its first record with X 870 or more. The launch rule is Q's (quiet for 1 s, LaunchBall held 1000 ms, repeated 4 s later, up to 5 presses, else `stuck` and the job ends).
  * **in play**: from the first record with X under 870 **after** the ball has been in the lane. Its seconds run on the script clock.
  * **back in the lane**: a ball in play that is again at X 870 or more. Its clock stops while it is there, and the launch rule applies again with a fresh count of presses. Its clock runs again once it leaves.
  * **ended**: at the first `drain` line (`drain`); or at 60 s of its own clock (`limit`, then NONE plays until the drain, as in Q); or **still**: in play outside the lane with a speed from positions under 50 VP units a second (two ball radii) for 10 s on end. A `still` ball's seconds are recorded and **not used in the test**; NONE plays it until it drains.
  * **stalled**: if no ball is booked and no drain comes for 120 s of script clock, the job stops (`stalled`). Q spent 55 minutes on one ball that never moved again; this stops that at two.
* **Before the play, the flippers are asked (stage F).** Once the first ball is quiet in the lane, and before its launch: LeftFlipper is pressed 400 ms and released 600 ms, five times, then RightFlipper the same. Each press is read against its `CurrentAngle` fraction (Q's formula, an unread angle -999 reads 0). If no press of either flipper lifted it above 0.1, the job stops with the words below. Otherwise play starts as in Q, and stage F's time is not play.
* **The record keeps a trace:** once a second of script clock, the lowest ball's X and Y (rounded to a whole VP unit), the number of balls, and the ball's state. So the next read can say where the ball was, which Q's could not.
* **The coil hold is measured on the script clock** (the time from the record that lifted a flipper to the record that dropped it), where the rule is applied. Q's Run gate measured it on the command's clock and read 1,679 ms on the rig against its own allowance of 1,650.
* **Order, players, budget, test, the job's limit:** Q's, unchanged. L600 (weights sha256 `35bdaa52f15e2460c8218334f1ed3b84dd0c3f436b1b7ba1619bf331c29eefd1`), SCRIPTED, NONE in blocks of three, permutation (b mod 6). At most 45 min of play after the first launch, or 40 balls a player. Two-sided Mann-Whitney at alpha 0.01, exact at 20 or fewer a side. The job's limit is 3,600 s.
* **The stand-in gains one mode, `release`:** its new ball appears at X 840.88 and rolls right into the lane, as the table's `BallRelease.Kick 90, 7` is read to do. Every Run-gate run of this round uses it. It also gains `rollback` (a launch too weak to clear the lane, so the ball comes back), `still` (a ball that stops dead in play) and `noflipmove` (flipper datagrams acknowledged but the angles never move). **It is still not VPX, and nothing it does is evidence about VPX.**

## 2. The rows (read ONCE from the job's record; a row whose stage was not reached, or which has fewer events than its minimum, is NOT READ, never MISSED or HELD)

| row | what it says | minimum | forecast, percent |
|---|---|---|---|
| R0 | VPX started, `Unpausing Game` after `Startup done` within 30 s, and our script's records came every 25 ms or less (median) for the first 10 s after it | -- | 85 |
| RF | the flippers answer the plugin: in stage F, at least 8 of the 10 presses reach fraction 0.9 within 250 ms of the datagram's send | 10 presses | 60 |
| RL | the launch works: at least 90 percent of launches (first and back-in-the-lane) leave the lane within 3 presses | 10 launches | 60 |
| RM | in play, at least 90 percent of flipper presses held 250 ms or more reach 0.9 within 250 ms | 20 presses | 55 |
| RN | the job booked at least 20 balls per player, ended by `drain` or `limit` | -- | 45 |
| RS | SCRIPTED against NONE, seconds per ball: SCRIPTED longer at p < 0.01 | needs RN | 55 |
| R1 | **THE QUESTION.** L600 against SCRIPTED, the same test, three words | needs RN | LONGER 15, CANNOT 55, SHORTER 30 |
| R2 | L600 against NONE, the same test: L600 longer | needs RN | 50 |
| RT | the job ends inside its 3,600 s limit | -- | 85 |

**The words** (one line, capitals), checked in this order:
* R0 missed: `THE LOOP NEVER REACHED A GAME THAT WAS AWAKE`;
* stage F lifted neither flipper above 0.1: `THE FLIPPERS DID NOT ANSWER THE PLUGIN`;
* RN missed: `TOO FEW BALLS WERE PLAYED TO ASK (n per player; ended: <how the job ended>)`;
* otherwise R1's: `ON VPX'S OWN TABLE THE TRAINED BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT`, `... SHORTER THAN THE SCRIPT`, `... CANNOT BE TOLD APART FROM THE SCRIPT`.

**Also read, not scored:** the trace; how many balls were `unlaned`, `still`, back in the lane, or ran to the limit; the time from LaunchBall's release to the ball leaving the lane; the longest coil hold on the script clock; the median ratio of the speed from positions to VelX/VelY.

**Why these forecasts.** R0 held once in Q, on the same build; 85. RF is the plumbing's least-tested part: the plugin's flipper bits have never been read against an angle. Round I read the plugin's source as setting the same input actions the keys set, which the table's script turns into `RotateToEnd`; that reading has never been tested; 60. RL: a 1000 ms pull is a guess from round O's reading, where 0.2 s was "sort of launching"; 60. RN at 45 is the weakest row. The start rule is new and untested on VPX, the still and stalled rules can end balls and the job, and the 45 minutes may not hold 60 balls if balls run to the limit. Q1's reasons carry over to R1 unchanged (round 12: L600 cannot be told apart from SCRIPTED on new tables; a trick found in one physics is more likely lost in another than kept).

## 3. What each outcome would say, and what I would do next
* **RF missed, or the flippers did not answer:** the plugin's flipper bits do not reach VPX's flippers in player mode, or reach them some other way. That is the next round's whole question (the plugin's source, then a probe), with no brain.
* **RN missed with RF held:** the ball's path is still not understood. The trace says where the balls went, and the next round's rule is taken from it.
* **R1 any word:** read as Q's section 3 says, for the same reasons.
* **RL missed:** the pull length is wrong for this table. Fixing it needs no brain.

## 4. What I am not doing
* No training; the brain is round 12's, unchanged.
* No points, no second table, no screen capture, no key presses into a window, no change to Keith's VPX settings, nothing of VPX in this repository.
* No edit to Round Q's files (`brain/vpxLoop.mjs`, `tools/ship/vpxLoop.mjs`, their two gates, brain/VPX_LOOP_WIP.md above its section 6), or to rounds I, N and O's. The stand-in gains modes only.
* No re-scoring of Round Q.

## 5. The order
1. This register, committed first and on its own.
2. `brain/vpxLoopR.mjs`, the stand-in's new modes, `tools/ship/vpxLoopR.mjs`.
3. The pure gate and the Run gate, each sabotage-swept in its own header; Round Q's two gates still green.
4. A sandbox try-out on the stand-in in `release` mode.
5. The records the ship owes, then a push.
6. One rig request (Keith approves it).
7. The record read ONCE, every row scored, wrong forecasts reported, appended here as section 6.

Nothing above this line is edited after the code exists.
## 6. The read (once): `gate-vpxlooprrun-8e0fc7cb-tqe82c`, 2026-12-21, Greener, win32, VPX 10.9.0 Beta Rev 7328 (BGFX 64)

The job ran the Run gate at 8e0fc7cbf and ended green in 699.0 s: section A (the stand-in) 18 of 18, then section B on the real VPX. B's play stopped as `stalled` after 384.5 s of the command's clock.

| Row | Forecast | Status | Read |
|---|---|---|---|
| R0 | 85 | HELD | `Unpausing Game` at 7.9 s after the spawn; median tick 9.8 ms |
| RF | 60 | HELD | 10 of 10 stage-F presses reached 0.9 within 250 ms (35 to 68 ms; every press lifted its flipper to 1.00) |
| RL | 60 | HELD | 14 of 14 launches left the lane within 3 presses (12 first launches and 2 back in the lane, each on its first press; the ball left 1.27 to 1.43 s after the press) |
| RM | 55 | HELD | 81 of 81 presses in play reached 0.9 within 250 ms |
| RN | 45 | MISSED | L600 3, NONE 4, SCRIPTED 4 balls by drain or limit |
| RS | 55 | NOT READ | RN missed |
| R1 | LONGER 15 / CANNOT 55 / SHORTER 30 | NOT READ | RN missed |
| R2 | 50 | NOT READ | RN missed |
| RT | 85 | HELD | the job's own seconds 699.0 against 3,600 |

**Words: TOO FEW BALLS WERE PLAYED TO ASK (L600 3, NONE 4, SCRIPTED 4; ended: stalled).** The question (R1) was not reached a second time. Every row that could be read before it HELD.

**What this read settles, which Round Q could not:**
* **The plugin's flipper actions move VPX's flippers**, at once and fully: every press in stage F and in play reached 0.9 within 250 ms. Round I's reading of the plugin's source was right.
* **The start rule works on VPX:** the trace shows each new ball released at X 848 to 874 and booked only after the lane (X 899 to 903).
* **The launch works:** a 1000 ms hold put every ball out of the lane on its first press, and two balls that came back into the lane were relaunched the same way.
* **Twelve balls were played**, all with the presses and the map working, in 384 s.

**Why it stopped -- read off the trace, so it is a reading, not an inference this time.** Ball 11 (L600's) came to rest at X 585, Y 1753. That is 50 VP units above the RIGHT flipper's pivot (595.9, 1803.3), at the flipper's base. It lay still there for 10 s while L600 was playing it, so it was booked `still` at 22.4 s. After that NONE plays a ball until it drains, by section 1's rule, so nothing flipped it again, and 120 s later the job stopped as `stalled`. The trace's last 120 points are all (585, 1753). Whether one flip would have freed it is NOT read. **The defect is again in this register:** a ball that dies at the base of a flipper is a known thing on a real table, and the rules gave nobody the means to free it.

**Also read, not scored (counts of 3 and 4 are not a test, and none is offered):**
* medians in seconds: L600 6.9, NONE 8.2, SCRIPTED 22.1;
* 2,312 records held two balls: the table's kicker multiball (`Kicker1_Hit` creates a second ball). After one of two balls drains, the other is booked as a new, released ball, so its play counts for no one. Section 1 did not foresee this;
* the longest coil hold was 1,500 ms on the script clock and 1,526 ms on the command's;
* the median ratio of the speed from positions to VPX's VelX/VelY was 97.7. So VPX's velocity unit reads as about one VP unit per 10 ms; that is a reading, not a finding about VPX's code.

**Forecasts that were wrong:** none of the rows read was wrong. RN, priced at 45 as the weakest row, missed.

**Next (a new round, registered before its code):** a rule to free a dead ball that is the same for every player: still for 5 s in play, the loop pulses both flippers once; if the ball is still after 5 s more, it is booked `still` as now. NONE's "until it drains" also needs that pulse, or a stuck ball ends the job again. The multiball's second ball should stay with the player of the ball in play. Everything else stands as read here.
