# ROUND AA: THE SAME MATCH, BY A LOOP THAT KNOWS A PAUSE (registered 2026-12-23, before any of its code exists)

**What this is.** Round Z (brain/VPX_LOOP_Z_WIP.md, section 6) mended the flipper link on VPX and was then cut short: VPX was paused three times, the loop took a pause for a ball stuck in the lane, and ten balls were too few to ask. Keith asked for this round on 2026-12-23. **It asks Round Z's question again: X (seed 7, weights 6582e02ae8c0..., unchanged) against SCRIPTED and NONE on VPX's own table.** Nothing is trained. Rounds Q to Z are closed as read; nothing in their files is edited. (The letters ran out: AA follows Z.)

**What is known, and from where:**
* In the rig's revision of VPX (01908a0fb) the game plays only while its window has the keyboard's focus; losing it pauses the game, getting it back lets it go on. Read from its source; no setting and no command-line option found that turns this off.
* VPX's log says `Pausing Game` and `Unpausing Game`. While it is paused our script writes no record, and the script's clock runs on: the first record after a pause is later by the whole pause.
* On VPX the new way of sending lost nothing in 20 pairs, and no flipper stood up unasked in 147 s of play (Round Z).
* **I have seen eight whole balls of Round Z:** NONE 8.12, 10.25, 6.63 s; SCRIPTED 20.11, 22.65, 28.48 s; X 16.50, 26.07 s. They are not counted here. They ran at about 20 s from one ball to the next, so 120 balls are about 41 minutes.

## 1. The design (what is not named here is Round Z's flight, unchanged)
* **New files:** `brain/vpxLoopAA.mjs`, `tools/ship/vpxLoopAA.mjs`, the gates `tools/ship/vpxLoopAA-selfcheck.mjs` (pure) and `tools/ship/vpxLoopAARun-selfcheck.mjs` (Run). The stand-in gains modes and keeps its present behaviour by default.
* **THE GAME'S CLOCK.** Every rule that reads the script's clock reads it with the pauses taken out: when two records lie more than 1 s apart, all later times (records, drains and kicks alike) are moved back by that gap. This is done for every such gap, logged as a pause or not: a game that wrote nothing for a second was not being played by us.
* **WHILE VPX IS PAUSED** (from the `Pausing Game` line to the `Unpausing Game` line) nothing is pressed: both flippers and LaunchBall are told to be down, and that state is sent again as always. The loop's own waits (LaunchBall's next press, how long the play may last) stand still. The presses of LaunchBall made before the pause are forgotten, and the ball must lie quiet for its second again.
* **A BALL IN PLAY WHEN A PAUSE OR A GAP COMES IS VOID.** It is not counted, whoever's it is and however long it had lived; nobody plays it on (NONE); and the same player gets the next ball in its place. A ball in the lane or not yet there is not void.
* **A PAUSE DURING STAGE F OR THE LINK TEST** voids that stage; it is done again from its beginning, at most twice more. After that the job ends (`ended: paused in the tests`).
* **THE LINK TEST** is 20 pairs the new way only. The old way has been read and is not sent again. If a pair loses anything, no ball is played, as in Round Z.
* **NOTHING IS DONE TO GET THE FOCUS BACK.** The loop does not click, raise or activate a window: that would take the keyboard from whoever is using the computer. It waits. If nobody gives VPX the focus back, the job waits until its hard stop.
* **The flight:** NONE, SCRIPTED, X in Round W's order, 40 balls a player, at most 45 minutes of play WITHOUT the pauses, the hard stop at 3,300 s with them. The score of a ball, UNASKED, the windows behind, the kicker, the rescues and the channel test are Round Z's.
* **The stand-in's new modes:** `pauselane` (a pause while a ball waits in the lane, long enough for five presses), `pauseplay` (a pause while a ball is in play, over which the script's clock runs on by more than a ball's 60 s) and `pausetest` (a pause during the link test). While paused it writes no record and moves nothing. Round Z's loop, unchanged, must end `stuck in the lane` in the first and book a ball `limit` that did not live 60 s in the second; this round's loop must do neither.

## 2. The rows (each read ONCE; a row whose stage was not reached, or with fewer events than its minimum, is NOT READ, never MISSED or HELD)

| row | what it says | minimum | forecast, percent |
|---|---|---|---|
| A0 | VPX started, `Unpausing Game` after `Startup done` within 30 s, and records every 25 ms or less (median) for the first 10 s after it | -- | 93 |
| AC | the channel test: ask 0 answered within 10 s | -- | 95 |
| AL | the link test: in all 20 pairs both flippers CAME UP and neither is STUCK | 20 | 95 |
| AP | every pause of more than 1 s in VPX's log after the awakening was seen as one: a gap in the records begins within 1 s of it, and from 0.2 s after its `Pausing Game` line to its `Unpausing Game` line nothing was told to be up | 1 pause | 88 |
| AU | in play at most 3 stretches are UNASKED, all players together | 60 s of play | 90 |
| AN | the job booked at least 20 balls per player, ended by `drain` or `limit` and not void | -- | 80 |
| A1 | **THE QUESTION.** X against SCRIPTED on VPX, seconds to the first rescue, two-sided Mann-Whitney at alpha 0.01, three words | needs AN and AU HELD, AP not MISSED | LONGER 8, CANNOT 67, SHORTER 25 |
| A2 | X against NONE, the same seconds and test: X longer | as A1 | 88 |
| A3 | X's balls here against X's in Round W, as booked, the same test: longer here | needs AN | 50 |
| A4 | SCRIPTED's balls here against SCRIPTED's in Round W, the same way: longer here | needs AN | 20 |
| AR | the rests go: at most 3 of X's balls have an escape at the left base (Round W: 17 escapes) | needs AN | 85 |
| AT | the job ends inside its 3,600 s limit | -- | 92 |

**The words** (one line, capitals), checked in this order:
* A0 missed: `THE LOOP NEVER REACHED A GAME THAT WAS AWAKE`;
* AC missed: `OUR SCRIPT DOES NOT HEAR AN ASK ON THIS VPX; NO BALL WAS JUDGED`;
* AL missed: `THE MENDED LINK LOST A FLIPPER THIS TIME; NO BALL WAS PLAYED`;
* AN missed: `TOO FEW BALLS WERE PLAYED TO ASK (n per player; void: n; paused for n s; ended: <how the job ended>)`;
* AP missed: `A PAUSE WAS NOT SEEN AS ONE; NO PLAYER WAS JUDGED`;
* AU not held: `A FLIPPER STILL STOOD UP UNASKED IN PLAY; NO PLAYER WAS JUDGED`;
* otherwise A1's, in Round Z's words: `ON VPX'S OWN TABLE, ON FLIPPERS THAT OBEY, THE BRAIN TRAINED ON A VPX-SHAPED SIMULATOR KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT`, `... SHORTER THAN THE SCRIPT`, `... CANNOT BE TOLD APART FROM THE SCRIPT`.

**Also read, not scored:** every pause with its length; the gaps that no pause explains; the void balls, whose they were and how long they had lived; everything Round Z described, but the old way.

**Why these forecasts.**
* AL and AU are Round Z's rows, which held; one flight of each is behind them.
* AP at 88: the two signs of a pause are both VPX's own. The doubt is a pause that comes and goes within a second or two, or a log line that is written late. With the computer left alone there may be no pause at all, and then it is NOT READ.
* AN at 80: this flight has been cut short in a new way often enough (Q, R, S, T, V, Z) that I do not go higher. With no pause, 40 a player nearly fit into the 45 minutes, and 20 need about 21.
* A1 as in Round Z, for its reasons. The eight balls say nothing against it: X's two lie among SCRIPTED's three.
* A2 a little up, AR a little up: X's two whole balls were twice NONE's, and none of the eight needed a rescue.
* A3 at 50 and A4 at 20 as in Round Z. SCRIPTED's three (20 to 28 s) lie about its median in Round W (18.0 s).

## 3. What each answer leads to
* **A1 CANNOT, with A3 HELD:** the link was what held X back, and our simulator said the truth about the two: level. The next question is what training could beat the script.
* **A1 LONGER:** the first brain of ours to beat the script on VPX. It is flown a second time before anything is claimed for it.
* **A1 SHORTER:** the link was not all of it. The next step is to look at what X does on VPX and not in the simulator, from this flight's log; no training before that.
* **A1 CANNOT, with A3 MISSED:** X is not shown to have been held back by the link either; the two are within a factor of about 1.6 of each other, and more balls, not another mend, would be the way to say more.
* **AN missed by pauses alone:** then the choice is Keith's: a time when the computer is free, or VPX on a computer or a login of its own.
* No brain is trained in Round X's simulator VXR, whatever this round reads (Round Z, section 3).

## 4. What this does NOT show
* One table, one brain, one evening; 40 balls a side miss anything smaller than about a factor of 1.6.
* A long ball is likelier to be hit by a pause than a short one, so voiding balls shortens the balls that are left, for the better player most. With few void balls this is small; with more than 10 percent of all balls void it is said beside A1.
* The stand-in's pause is written after what I read in VPX's source and in Round Z's log. It is not VPX's.

## 5. The order
1. This file is committed before any code.
2. The module, the command, the stand-in's modes and both gates, sabotage-swept; Round Z's loop shown to go wrong in `pauselane` and `pauseplay`; the gates of Rounds Q to Z stay green.
3. The part of the gate that prints the flight's record is rehearsed with the stand-in in VPX's place, with a pause in it.
4. One rig request (win32, 3,600 s). It starts VPX. Keith approves it at a time when the computer can be left alone for up to an hour.
5. The rows are read once, from the job's record, into section 6. Nothing is moved after the read.

Nothing above this line is edited after the code exists.
