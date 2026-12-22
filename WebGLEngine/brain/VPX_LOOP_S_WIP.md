# ROUND S: THE TRAINED BRAIN PLAYS VISUAL PINBALL X, THIRD TRY -- A DEAD BALL IS PULSED FREE, AND THE MULTIBALL STAYS WITH ITS PLAYER (registered 2026-12-21, before any of its code exists)

**What this is.** Round R (brain/VPX_LOOP_R_WIP.md) was read once on 2026-12-21 (`gate-vpxlooprrun-8e0fc7cb-tqe82c`). It settled the plumbing on VPX: the plugin's flipper actions move VPX's flippers (10 of 10 stage-F presses and 81 of 81 presses in play reached 0.9 within 250 ms), the start rule and the launch work (14 of 14 launches on the first press), and 12 balls were played in 384 s. Then a ball came to rest at the base of the right flipper (X 585, Y 1753, read off the trace). It was booked `still`, and after that NONE plays a ball until it drains, so nothing flipped it again. The job stopped as `stalled`, and the question was not reached: **TOO FEW BALLS WERE PLAYED TO ASK (L600 3, NONE 4, SCRIPTED 4)**. Keith asked for this round on 2026-12-21. **Rounds Q and R are closed as read; nothing in their files is edited.**

**The question is unchanged:** L600 against SCRIPTED, seconds per ball, on VPX's own example table. Two things change: what happens to a ball that stops, and what happens in the table's multiball.

**What I have seen before registering, said because it bears on the forecasts.** Round R's descriptive medians, from 3 and 4 balls (not a test, and offered as none): L600 6.9 s, NONE 8.2 s, SCRIPTED 22.1 s. That is a count too small to mean anything. I have nonetheless seen it, and the forecasts below are not blind to it.

## 1. The design (what is not named here is Round R's section 1, unchanged)
* **New files:** `brain/vpxLoopS.mjs` (it imports Round R's and Round Q's modules and replaces only what this section changes), `tools/ship/vpxLoopS.mjs`, a pure gate `tools/ship/vpxLoopS-selfcheck.mjs` and a Run gate `tools/ship/vpxLoopSRun-selfcheck.mjs`. The stand-in gains modes and keeps its present behaviour by default, so Rounds Q's and R's gates still read what they read.
* **THE DEAD-BALL PULSE, the same for every player, NONE included.** Whenever the lowest ball is outside the lane and its speed from positions has been under 50 VP units a second for 5 s (since it stopped, or since the last pulse), the loop itself presses BOTH flippers for 200 ms and releases them. This happens whatever the player wants, and while the ball is ended and NONE is playing it until its drain. At most one pulse every 5 s. A pulse's presses are not presses in play (they are not in SM), and the coil rule does not see them.
  * **in play:** the `still` rule stays as Round R wrote it: still for 10 s on end is booked `still` (so the first pulse comes at 5 s, and a ball the pulse did not free is booked at 10 s). A ball that moves again resets both counts.
  * **after its end** (`limit` or `still`, NONE's until the drain): the pulse goes on every 5 s of stillness, so a ball at the flipper's base is not left there.
  * **the stall rule stays:** no ball booked and no drain for 120 s of script clock stops the job.
* **THE MULTIBALL STAYS WITH ITS PLAYER.** The table's `Kicker1_Hit` holds a ball and creates a second one, and Round R saw 2,312 records with two balls. Our script's `drain` line will also say how many balls there were when the drain came (`n=`, from `GetBalls`, the draining ball included). It is our own sidecar script, written in this round's module; Round Q's text is not edited.
  * a drain with n of 2 or more does NOT end the ball: the player plays on, on the lowest remaining ball, and its clock runs on;
  * a drain with n of 1, or with n not read, ends it as before;
  * how many drains were inside a multiball is recorded.
* **The stand-in gains two modes,** each in addition to `release`:
  * `deadspot`: a ball in play stops dead after 3 s and stays stopped until both flippers are pressed together, then plays on;
  * `multiball`: once a ball has been in play 4 s, a second ball appears (n = 2) and drains 3 s later with an `n=2` drain line.
  * **It is still not VPX, and nothing it does is evidence about VPX.**
* **Order, players, launch, start rule, stage F, trace, budget, test, the job's limit:** Round R's, unchanged. L600's weights sha256 is `35bdaa52f15e2460c8218334f1ed3b84dd0c3f436b1b7ba1619bf331c29eefd1`; play is at most 45 min after the first launch, or 40 balls a player.

## 2. The rows (read ONCE from the job's record; a row whose stage was not reached, or which has fewer events than its minimum, is NOT READ, never MISSED or HELD)

| row | what it says | minimum | forecast, percent |
|---|---|---|---|
| S0 | VPX started, `Unpausing Game` after `Startup done` within 30 s, and records came every 25 ms or less (median) for the first 10 s after it | -- | 90 |
| SF | stage F: at least 8 of 10 presses reach fraction 0.9 within 250 ms | 10 presses | 85 |
| SL | at least 90 percent of launches leave the lane within 3 presses | 10 launches | 80 |
| SM | at least 90 percent of flipper presses in play held 250 ms or more reach 0.9 within 250 ms (the pulses are not among them) | 20 presses | 80 |
| SD | the pulse frees a dead ball: in at least half of the pulses, the ball's speed from positions is above 50 VP units a second within 2 s of the pulse | 5 pulses | 50 |
| SN | the job booked at least 20 balls per player, ended by `drain` or `limit` | -- | 50 |
| SS | SCRIPTED against NONE, seconds per ball: SCRIPTED longer at p < 0.01 | needs SN | 65 |
| S1 | **THE QUESTION.** L600 against SCRIPTED, two-sided Mann-Whitney at alpha 0.01, three words | needs SN | LONGER 10, CANNOT 45, SHORTER 45 |
| S2 | L600 against NONE, the same test: L600 longer | needs SN | 35 |
| ST | the job ends inside its 3,600 s limit | -- | 85 |

**The words** (one line, capitals), checked in this order:
* S0 missed: `THE LOOP NEVER REACHED A GAME THAT WAS AWAKE`;
* stage F lifted neither flipper above 0.1: `THE FLIPPERS DID NOT ANSWER THE PLUGIN`;
* SN missed: `TOO FEW BALLS WERE PLAYED TO ASK (n per player; ended: <how the job ended>)`;
* otherwise S1's: `ON VPX'S OWN TABLE THE TRAINED BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT`, `... SHORTER THAN THE SCRIPT`, `... CANNOT BE TOLD APART FROM THE SCRIPT`.

**Also read, not scored:** the trace; the counts of balls by how they ended; the pulses and where the ball lay at each; the drains inside a multiball; the time from LaunchBall's release to the ball leaving the lane; the longest coil hold on the script clock.

**Why these forecasts.**
* S0, SF, SL and SM held on the same build in Round R, by margins (every press, every launch). They are priced high, short of certain, because one read is one read.
* SD is a guess. A ball at a flipper's base is often freed by a flip on a real table. Whether a 200 ms pulse does it on this table is unknown; 50.
* SN is the round's risk. At Round R's pace (12 balls in about 270 s of play), 45 minutes holds well over 60 balls. But any other place a ball can die, beyond the pulse's reach, ends the job again.
* SS at 65 and S1's SHORTER at 45 lean on Round R's three and four balls, which I have seen (above). They also lean on round 12, where L600 could not be told apart from SCRIPTED in our own physics. A trick found in one physics is more likely lost in another than kept.

## 3. What each outcome would say, and what I would do next
* **S1, any word:** the first answer to Keith's question on a real table. LONGER would lead to a second table; CANNOT or SHORTER would lead to `vpx-physics-gap`.
* **SN missed again:** the trace and the pulses' positions say where the balls died, and whether the pulse reached them. The next round is about the table, not the brain.
* **SD missed with SN held:** the pulse did not free balls, but balls drained anyway. That is said, and costs nothing else.

## 4. What I am not doing
* No training; the brain is round 12's, unchanged.
* No nudge or tilt actions: the pulse uses the flippers only.
* No points, no second table, no screen capture, no key presses into a window, no change to Keith's VPX settings, nothing of VPX in this repository.
* No edit to Rounds Q's and R's files (their modules, commands, gates, and their registers above their sections 6). The stand-in gains modes only.

## 5. The order
1. This register, committed first and on its own.
2. `brain/vpxLoopS.mjs`, the stand-in's new modes, `tools/ship/vpxLoopS.mjs`.
3. The pure gate and the Run gate, each sabotage-swept in its own header. Rounds Q's and R's gates are still green.
4. A sandbox try-out on the stand-in.
5. A push. The tree's ship records are owed at the ship.
6. One rig request (Keith approves it).
7. The record read ONCE, every row scored, wrong forecasts reported, appended here as section 6.

Nothing above this line is edited after the code exists.
