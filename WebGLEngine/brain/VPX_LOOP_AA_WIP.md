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
## 6. The read (once, 2026-12-23)
**The job:** `gate-vpxloopaarun-576c5eb0-tqh9ll` on Greener at 576c5eb0c, status RED, 3,500 s, 33 of 35 checks (the two reds are in the stand-in's part, below); VPX 10.9.0 Beta, revision 7328 (01908a0fb). The flight lasted 3,301 s, of which VPX stood paused for 2,837; from the first launch on there were 414 s without the pauses.

| row | forecast | read | what was read |
|---|---|---|---|
| A0 | 93 | HELD | unpaused at 5.3 s; median tick 7.8 ms |
| AC | 95 | HELD | ask 0 answered in 0.19 s |
| AL | 95 | HELD | 0 of 20 pairs lost something |
| AP | 88 | **HELD** | **5 of 5 pauses seen as one**, nothing told to be up in any |
| AU | 90 | HELD | no stretch UNASKED in 314 s of play |
| AN | 80 | **MISSED** | NONE 7, SCRIPTED 6, X 6; void 4; ended: hard stop |
| A1, A2, A3, A4, AR | -- | NOT READ | AN missed |
| AT | 92 | HELD | 3,301 s |

**Words: TOO FEW BALLS WERE PLAYED TO ASK (NONE 7, SCRIPTED 6, X 6 per player; void: 4; paused for 2837 s; ended: hard stop).**

**What is settled: THE LOOP KNOWS A PAUSE ON THE REAL VPX.** Five pauses, the longest 1,373 s, and after each that ended the game went on: no launch was taken for a stuck ball, no ball was booked for time it had not played, nothing was pressed. Four balls were void, X after 9.81 s, SCRIPTED after 1.60, 3.88 and 2.39 s. The mended link held a second time (AL, AU).

**What is not: X AGAINST THE SCRIPT, for the second flight running, and by pauses alone.** The pauses: from 360.0 s for 1,373.0 s, from 1,766.2 for 40.9, from 1,865.6 for 452.6, from 2,321.9 for 787.1, from 3,114.3 to the end. Between them VPX played for 33, 59, 4 and 5 s. That fits a window that lost the focus and got it back for moments; what took it is not shown, because the loop keeps the lines about the pause and not the line in which this revision of VPX names the program that took the focus. A flight of 45 minutes that needs one window to keep the focus was not a good plan, and a loop that waits patiently does not mend that.

**WHAT I MISSED, AND IT CHANGES WHAT COMES NEXT. VPX itself no longer does this.** Its commit 39720bd (2026-12-17, "Player: remove automatic pause on focus lost") took the rule out: the game goes on in the background, and only the pause key, the game's own menu or its editor pauses it. The rig's build is of 2026-12-12. Round Z's section 6 says that I found no setting for it; that is true of the rig's revision, but a newer source was in my own scratch copy when this round was registered and I did not look there. Two later builds are published for Windows, v10.9.0-7447-53174468b (2026-12-21) and v10.9.0-7468-24fe1d6c7 (2026-12-22), and in the source of both `IsPlaying` no longer asks for the focus. Read from the source and NOT TRIED.
* What else changed between the rig's build and 7468, as far as I looked (names of files and titles of commits): the remote-control plugin did not; the code of gates, bumpers and the ball did. So a flight on a new build may stand beside itself (X, SCRIPTED and NONE in turn) but not beside Round W's balls, and A3 and A4 would have to go or be asked anew.
* A commit named "fix sticky flips" is about the keyboard's two Shift keys, not about our link.

**The two reds, in the stand-in's part on Windows:** `stuck` ended with "the link test was not run", `pulse` with no ball and no pulse, so what they check was not reached. The other sixteen runs were right, and all eighteen are green on Linux. WHY IS NOT KNOWN: the gate printed neither how `pulse` ended nor the note on stage F for either. The next gate should print both.

**Described, no row:** whole balls: NONE 24.91, 5.73, 8.25, 5.66, 6.77, 7.76, 9.66 s; SCRIPTED 14.39, 12.59, 13.91, 28.29, 22.85, 15.65 s; X 8.61, 53.05, 19.26, 9.28, 12.68, 17.14 s. No ball needed a rescue. Too few to say anything about X and SCRIPTED, and no test was run on them. 4 of 23 balls were void (17 percent), above the 10 percent at which section 4 says so beside A1.

**Next, Keith's choice (section 3 left it to them, with two ways; the third is new):** (1) VPX brought up to a build that does not pause, and the same flight on it, with its own register; first a short look that the start, the link and the channel still work there, and that a click elsewhere no longer pauses it. (2) A time when nothing else takes the focus. (3) A computer or a login of its own. I would take the first.
