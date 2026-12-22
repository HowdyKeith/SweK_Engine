# ROUND Q: A TRAINED BRAIN PLAYS VISUAL PINBALL X -- DOES IT KEEP THE BALL ALIVE LONGER THAN THE SCRIPT, ON VPX'S OWN TABLE, IN REAL TIME? (registered 2026-12-21, before any of its code exists)

**What this is.** This is the backlog entry `vpx-brain-closed-loop` (tools/ship/nextRounds.mjs). Keith picked it on 2026-12-21, after the pinball chat (branch `claude/sweet-lovelace-8leivh`, merged into this branch at that date) stopped. It is the round that answers Keith's question of 2026-12-15 and 2026-12-19 ("could the SweK brains actually play a game? could they be trained to play?") on VPX itself rather than on our simulator. The plumbing is the probe's (brain/VPX_PROBE_WIP.md, rounds I, N and O): datagrams to VPX's Remote Control plugin carry the presses in, and a sidecar script of ours writes the ball's state into a log the loop tails. Round O took away the blocker the entry named. With `[Frontend] SetupDone = 1` in our own ini, the 54-second pause after startup did not occur in 2 of 2 launches, and presses moved the ball with a round trip of about 60 ms. **That is a count of two on one rig, with no control launch, and this round does not assume more than that.** The loop waits for VPX's own `Unpausing Game` line, with a deadline, before it presses anything.

**What I read before registering. VPX's source is a read-only copy of github.com/vpinball/vpinball at commit `4ae9a46` (2026-12-21), sparse, kept in the session's scratchpad and outside this repository; nothing of it is vendored. I read it and ran none of it.**
* **The example table** (`src/assets/exampleTable.vpz`, the table the probe played), from its `table.json` and `parts/*.json`:
  * the playfield is 952 by 2162 VP units, with y DOWN the table; gravity is 1.7629848 and friction 0.075 (units not read);
  * `LeftFlipper` pivot (278.2138, 1803.2714), start angle 120.5, end angle 70.0, length (`flipper_radius_max`) 114.65, strength 2200;
  * `RightFlipper` pivot (595.8690, 1803.2711), start angle -120.5, end angle -70.0, the same length;
  * `Drain` at (527.99, 2038.19), radius 25; `BallRelease` at (840.88, 1844.46); `Plunger` at (901.0, 2093.31); five bumpers, the first three at (403.5, 661.9), (599.3, 705.6) and (220.3, 705.6), radius 45; a kicker `Kicker1` at (448.7, 959.0) that holds a ball for a multiball demo, released by `Gate_Hit`;
  * the ball radius is 25 (`Const BallSize = 25` in its script).
* **The example table's script** (`script.vbs`, 681 lines):
  * `Table1_Init` creates a ball at `BallRelease` and kicks it (`Kick 90, 7`), toward the shooter lane;
  * `Drain_Hit` destroys the drained ball and, when no ball is left in play (`BIP = 0`), creates and kicks a new one the same way. **So the table hands out balls without end, with no credits and no game over, and it keeps no score**;
  * the flipper keys call `LeftFlipper.RotateToEnd` and `RotateToStart`, and the plunger key calls `Plunger.PullBack` (and `Fire` on release; the plunger's own settings decide the strength).
* **Our simulator** (`brain/pinball/pinballSim.mjs`, rounds 1 to 12): the table is 20 wide and 40 tall with y UP; the flipper pivots are (4.9, 4.2) and (13.7, 4.2), length 3.2; the ball radius is 0.5. The brain's six inputs are x/10 - 1, y/20 - 1, vx/40, vy/40 and the two flippers' raised fractions (0 at rest, 1 up). It acts every sixtieth of a second, and a flipper held 1.5 s drops (the coil timeout, HOLD_LIMIT).
* **THE TWO TABLES LINE UP AT THE FLIPPERS, BY THEIR OWN NUMBERS.** VPX's flipper length over its pivot gap is 114.65 / 317.655 = 0.3609; ours is 3.2 / 8.8 = 0.3636. So one similarity map anchored on the two pivots puts both flippers on ours with their lengths within 0.8 percent: scale s = 8.8 / 317.655 = 0.027703 sim units per VP unit, x_sim = 4.9 + s (X - 278.2138), y_sim = 4.2 + s (1803.2714 - Y). **The map is exact at the flippers and is nothing elsewhere.** VPX's table is 26.4 by 59.9 of our units against our 20 by 40, its ball 0.69 against 0.5, its bumpers and walls are somewhere else, and its physics are its own. This round makes no claim that the brain sees "the same table". It claims that the brain sees the ball in the frame of the flippers it was trained to work.

**What I do not know, and the run is how I find out:**
* VPX's velocity units (`VelX`, `VelY`). The loop does not use them. It takes the ball's velocity from its positions on the script's own clock, and it records the ratio to `VelX`/`VelY` as a reading;
* how hard a plunger pull of a given length launches the example table's ball (Round O: a 0.2 s pull was "sort of launching", 6.0 and 6.4 against a bound of 5);
* whether a ball can stay in the shooter lane;
* how often the kicker's multiball happens;
* how long a ball lasts in VPX under any player;
* whether the BGFX script interpreter can log every 10 ms tick, or only every second tick as the probe did;
* whether the flippers' `CurrentAngle` can be read from the script.

## 1. The design
* **One VPX launch per job,** with the probe's way in and way out (brain/vpxProbe.mjs's datagram, ini with `SetupDone = 1`, and the sidecar script made by patching the table's own script). Nothing in round I, N or O's files is edited; the loop's code is new and imports theirs.
* **Our script logs on every 10 ms timer tick** (`RollingTimer_Timer`), not every second tick. Each record holds the script clock (`Timer`), every ball's X, Y, VelX and VelY, and both flippers' `CurrentAngle`. It also logs a `drain` line from `Drain_Hit` (a third hook, after the table's own line) and a `release` line when the table creates a ball.
* **The brain's inputs, built from a record:**
  * the ball is the one with the largest Y (lowest on the table) when there are several;
  * its position goes through the map above;
  * its velocity is (its position now minus its position 30 ms or more earlier on the script clock) divided by that time, in our units a second;
  * each flipper's fraction is (start - angle) / (start - end), clamped to 0 to 1 (left: start 120.5, end 70; right: start -120.5, end -70).
  * **Then exactly the sim's formula:** x/10 - 1, y/20 - 1, vx/40, vy/40, left, right.
* **The players, every one through the same loop, the same map and the same plumbing:**
  * **L600**: round 12's champion (brain 4 of `brain/pinball12Round.jsonl`, weights sha256 `35bdaa52f15e2460c8218334f1ed3b84dd0c3f436b1b7ba1619bf331c29eefd1`), its first two outputs > 0 as left and right held. Its third output (the plunger) is not used;
  * **SCRIPTED**: round 1's rule (`brain/pinball/pinballPlayers.mjs` `scripted`) on the mapped ball, with our flipper pivots (which ARE VPX's, mapped);
  * **NONE**: never flips.
* **Decisions every new record** (10 ms, or whatever the script delivers; the time between decisions is recorded). A datagram goes out only when a flipper's held state changes, with the probe's 400 ms keepalive otherwise. **THE COIL TIMEOUT IS KEPT:** the loop drops a flipper held 1.5 s and lifts it again only after the player has released it, for every player, because the brain was trained under that rule and VPX has no such rule.
* **A ball, start to end.**
  * **In play** from the first record of the new ball whose X is below 870 (out of the shooter lane, whose plunger sits at X 901);
  * **ended** at the first `drain` line, or at 60 s of script clock in play (the LIMIT, round 8's and round 10's reward cap);
  * **after the limit, NONE plays** until the ball drains, and that time is not the player's;
  * **its seconds** are script-clock seconds in play.
* **The launch, the same for every player:** when the new ball is in the lane (X 870 or more) and its speed has been under 1 VP unit a tick for 1 s, LaunchBall is held for 1000 ms and released. If the ball is still in the lane 4 s later, the press is repeated, up to 5 times. A ball that never leaves the lane is recorded as `stuck` and the job ends, because nothing else can be played.
* **The order:** the balls go L600, SCRIPTED, NONE in blocks of three. Block b uses permutation (b mod 6) of the three, in lexical order of their names, so drift over the job is spread over the players.
* **How long:** at most 45 min of play after the first launch, or 40 balls a player, whichever comes first. The job's limit is 3,600 s (the peer runner's gate maximum). **It is one job, one launch of VPX, one rig, one table.**
* **Before the rig: a stand-in.** `tools/ship/vpxLoopStandin.mjs` will run OUR simulator's home table behind the same plumbing, in VP units through the inverse map. It answers datagrams, writes log lines in our format at 10 ms, and creates a new ball after a drain. With it the whole loop runs end to end in the sandbox, and the Run gate's stand-in section checks that the loop does what this register says. **It is not VPX and nothing it does is evidence about VPX.** One reading it does give, described and not scored: the cost of the plumbing (map, delay, 10 ms records) to L600 and SCRIPTED on our own table, against their recorded seconds there.

## 2. The rows (read ONCE from the job's record; a row whose stage was not reached is NOT READ, never MISSED)

| row | what it says | forecast, percent |
|---|---|---|
| Q0 | VPX started, `Unpausing Game` after `Startup done` within 30 s, and our script's ball records came every 25 ms or less (median) for the first 10 s after it | 80 |
| QM | the map holds where it is exact: on every press of a flipper, its `CurrentAngle` fraction reaches 0.9 within 250 ms of the datagram's send, in at least 90 percent of presses | 60 |
| QL | the launch works: at least 90 percent of new balls leave the lane within 3 presses | 55 |
| QN | the job played at least 20 balls per player (enough for the test as registered) | 60 |
| QS | **does the script do anything in VPX?** SCRIPTED against NONE, seconds per ball, two-sided exact Mann-Whitney (the normal approximation above 20 a side, with ties corrected), alpha 0.01: SCRIPTED longer | 60 |
| Q1 | **THE QUESTION.** L600 against SCRIPTED, the same test, alpha 0.01, three words (below) | LONGER 15, CANNOT 55, SHORTER 30 |
| Q2 | L600 against NONE, the same test: L600 longer | 50 |
| QT | the job ends inside its 3,600 s limit | 85 |

**The words of Q1** (one line, capitals): `ON VPX'S OWN TABLE THE TRAINED BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT`, `... SHORTER THAN THE SCRIPT`, `... CANNOT BE TOLD APART FROM THE SCRIPT`. If QN missed: `TOO FEW BALLS WERE PLAYED TO ASK (n per player)`. If Q0 missed: `THE LOOP NEVER REACHED A GAME THAT WAS AWAKE`.

**Why these forecasts.** In our simulator L600 could not be told apart from SCRIPTED on new tables at alpha 0.01 (round 12, Q1, 609 to 496 with 95 ties). It lasted to the limit on 40 percent of balls and drained fast on the rest, and nothing about VPX's physics was in its training. A brain that found one trick in our physics is more likely to lose it in another physics than to keep it, so SHORTER is priced above LONGER. The script's rule needs no training to move, which is why QS sits at 60 and not lower. Q1's CANNOT at 55 is mostly the sample: with 40 balls a side, only a large difference reads.

## 3. What each outcome would say, and what I would do next
* **Q1 LONGER:** a brain trained only on our simulator plays a real VPX table better than a hand rule at keeping the ball. That is the first yes to Keith's question on a real table. Next would be a second VPX table, and then points.
* **Q1 CANNOT, QS held:** the plumbing and the map are good enough for a rule, and the brain did not separate from it here. Next is `vpx-physics-gap` (measure how far our physics are from VPX's), not more of the same.
* **Q1 SHORTER:** the brain's trick did not carry over. That also leads to `vpx-physics-gap`, and to fine-tuning on VPX's own balls only if the physics cannot be matched.
* **QS missed** (the script does nothing in VPX): the map or the delay is wrong for VPX. Before any brain question, the next round finds which, using QM, the decision intervals and the round trip.
* **QM missed:** the flipper angle read or the press timing is wrong, and the brain's last two inputs mean something else on VPX. That is said before anything else.
* **QL missed:** the plunger pull of 1000 ms is wrong for this table. Fixing it needs no brain.

## 4. What I am not doing
* No training, on VPX or anywhere else; the brain is round 12's, unchanged.
* No points, because the table keeps no score.
* No second table; no screen capture; no key presses into a window.
* No change to Keith's own VPX settings (`-Ini` and `-PrefPath` of our own).
* No use of any table but the example table that ships with VPX.
* Nothing of VPX is added to this repository.
* No edit to the files rounds 1 to 12, I, N or O pinned (the simulator, the pinball round modules, `brain/vpxProbe.mjs`, `tools/ship/vpxProbe.mjs`, `tools/ship/vpxStandin.mjs` and their gates).

## 5. The order
1. This register, committed first and on its own.
2. A pure module `brain/vpxLoop.mjs`: the map, the record parser, the inputs, the coil rule, the ball bookkeeping, the order, the test, the rows and the words.
3. A command `tools/ship/vpxLoop.mjs`, which starts VPX (or the stand-in), plays, and writes one JSON record.
4. The stand-in `tools/ship/vpxLoopStandin.mjs`.
5. A pure gate `tools/ship/vpxLoop-selfcheck.mjs` and a Run gate `tools/ship/vpxLoopRun-selfcheck.mjs` (the stand-in section always runs; the VPX section only where `.swek\vpx` holds VPX). Each is sabotage-swept in its own header.
6. A sandbox try-out on the stand-in (the plumbing-cost reading).
7. The records the ship owes, then a push.
8. One rig request (Keith approves it).
9. The record read ONCE, every row scored, wrong forecasts reported.
10. The result appended here as section 6.

Nothing above this line is edited after the code exists.
## 6. The read (once): `gate-vpxlooprun-e8509d18-tqdow1`, 2026-12-21, Greener, win32, VPX 10.9.0 Beta Rev 7328 (BGFX 64)

The job ran the Run gate at e8509d18a. It ended red after 3,482.7 s: one row of the stand-in section (below). Section B ran the real VPX for the full registered play and ended at the command's 3,300 s hard stop.

| Row | Forecast | Status | Read |
|---|---|---|---|
| Q0 | 80 | HELD | `Startup done` and `Unpausing Game` both at 5.8 s after the spawn; median tick 7.8 ms |
| QM | 60 | MISSED | 0 of 0 presses. MISSED by the rule as written (no presses gives no share). It says NOTHING about VPX's flippers: only two flipper datagrams were sent in the whole job |
| QL | 55 | HELD | 1 of 1 -- but that one ball "left the lane" with 0 presses, on its first record (see below). Held by the rule, empty in fact |
| QN | 60 | MISSED | L600 0, NONE 0, SCRIPTED 0 balls |
| QS | 60 | NOT READ | QN missed |
| Q1 | LONGER 15 / CANNOT 55 / SHORTER 30 | NOT READ | QN missed |
| Q2 | 50 | NOT READ | QN missed |
| QT | 85 | HELD | the job's own seconds 3,482.7 against 3,600 (the command's 3,300.5) |

**Words: TOO FEW BALLS WERE PLAYED TO ASK.** The question the round exists for (Q1) was not reached. The loop did reach a game that was awake: VPX started, unpaused in 5.8 s, ran our script for 55 minutes (328,855 ball records, never more than one ball, never none) and acknowledged all 7,997 datagrams.

**What happened, and the defect is in this register, not in the code.** The record says the one ball came out of the lane with 0 presses (`launches "L0"`), no drain line ever came, and only 2 flipper datagrams and no LaunchBall were sent; the other 7,995 datagrams were keep-alives. The example table's own `Table1_Init` creates its ball at `BallRelease`, X 840.88, and kicks it right (`Kick 90, 7`) toward the plunger lane. Section 1 put the start of play at "the first record with X under 870". So the ball counted as IN PLAY on its very first record, before it had reached the lane. In play, the loop never presses LaunchBall, so the ball most likely rolled into the lane and sat at the plunger for the rest of the job. *That last step is an inference:* the compact record holds no positions, so where the ball sat is not read. I had BallRelease's position in my notes when I wrote the rule and did not check it against the lane edge. Neither gate could see it: the stand-in starts its ball at the plunger, X 901, by my design.

**Forecasts that were wrong:** none was scored wrong in the sense of a read, because the round stopped before its question. Q0 (80) and QT (85) held. QM and QL scored by their rules on no real data. That is a weakness of the rows as written: a row read on zero or one event should have been NOT READ, and I did not write it so.

**The Run gate's red row, said plainly.** In section A (the stand-in, NOT VPX), the default run's longest flipper hold as SENT was 1,679 ms against my gate's allowance of 1,500 + 150 ms. In the sandbox it read 1,508 and 1,511. The hold is measured on the command's clock, which includes how late each record reaches the command. On the rig, with VPX not yet running, that delay was larger. The coil rule itself works on the script's clock, and the hold-all run (where only the coil can drop a flipper) read 1,494 ms a side on the rig. This is a gate check I chose, not a registered bound, and the fix belongs in the next round's code: measure the hold on the script clock, where the rule is applied. It is not moved here.

**Not answered, and now the first thing to ask:** whether the plugin's LeftFlipper and RightFlipper actions move VPX's flippers at all. Round I's P6 read a LaunchBall press moving a ball; no flipper press has yet been read against `CurrentAngle` on VPX. This round sent two flipper datagrams and read nothing from them.

**Next (a new round, registered before its code; this one is closed as read):** a start rule taken from where the ball actually is: in play only after the ball has been in the lane (X 870 or more) and then left it, plus a rule for a ball that lies still in play. A short flipper-response probe before the long play (a few presses with the ball held in the lane, each read against `CurrentAngle`). A position trace about once a second in the record, so the next read can say where the ball was. The coil hold measured on the script clock. And rows that are NOT READ below a stated minimum count of events.
