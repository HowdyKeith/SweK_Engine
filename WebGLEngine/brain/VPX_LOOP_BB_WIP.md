# ROUND BB: THE SAME MATCH, ON A VPX THAT DOES NOT PAUSE (registered 2026-12-23, before any of its code exists)

**What this is.** Rounds Z and AA asked whether X beats the script on VPX's own table and got no answer, both times because VPX pauses when its window loses the keyboard's focus. VPX itself took that rule out on 2026-12-17. Keith asked for this round on 2026-12-23. **It asks the same question a third time: X (seed 7, weights 6582e02ae8c0..., unchanged) against SCRIPTED and NONE on VPX's own table, on a newer VPX.** Nothing is trained. Rounds Q to AA are closed as read; nothing in their files is edited.

**What is known, and from where:**
* The rig's VPX is v10.9.0, revision 7328 (01908a0fb, 2026-12-12). Upstream commit 39720bd (2026-12-17, "Player: remove automatic pause on focus lost") is in the source of both later published builds, 7447 (53174468b) and 7468 (24fe1d6c7, 2026-12-22). 7468 is the newest one on 2026-12-23 and the head of the project's source. **Read from the source; NOT TRIED.**
* The Windows zip of 7468 was listed, not unpacked: `VPinballX_BGFX64.exe` at its top, `plugins/remote-control/`, `assets/exampleTable.vpz/`.
* Between 7328 and 7468, read file by file: the remote-control plugin's source did not change, nor any file of the example table; the log lines we wait for (`Startup done`, `Pausing Game`, `Unpausing Game`) come from code that did not change but for the focus; nothing in the input code asks for the focus except the Windows keys.
* **A CORRECTION.** Round AA's section 6 says that the code of gates, bumpers and the ball changed, so that no ball may be put beside Round W's. That was read from file names. Read now: the ball's change is how it is drawn, the bumper's is the editor's mouse picking, and the gate's new height comes out the same (length times the shape's own depth) for a table that does not name one, as ours does not. I found no change of the physics on our table. The program was also compiled with other settings, so its last digits may differ.
* Our tools look for VPX under `~/.swek/vpx` and take a program at the top of that folder before one in a folder below it. On the rig the old one lies at the top.
* **I have seen 27 whole balls of these players on the mended link** (Rounds Z and AA): NONE 10, SCRIPTED 9, X 8. Medians, looked at for the forecasts below: NONE 7.9 s, SCRIPTED 20.1, X 16.8. None needed a rescue. They are not counted here.

## 1. The design (what is not named here is Round AA's flight, unchanged)
* **New files:** `brain/vpxLoopBB.mjs`, `tools/ship/vpxLoopBB.mjs`, the gates `tools/ship/vpxLoopBB-selfcheck.mjs` (pure) and `tools/ship/vpxLoopBBRun-selfcheck.mjs` (Run). If the stand-in is changed, it keeps its present behaviour by default.
* **THE NEW VPX LIES BESIDE THE OLD ONE**, in `~/.swek/vpx7468`. This round's command looks there and nowhere else. The old folder is not touched, and every older command goes on using it.
* **THE BUILD IS ASKED FIRST.** The program's own `-v` must name revision 7447 or later. If it does not, nothing is played (`ended: the old VPX`). An hour is not spent on a build that pauses.
* **WHO IS IN FRONT is read twice a second** from the awakening to the end by one helper: whether the foreground window belongs to VPX's process, yes or no. No title, no program's name and nothing else about the computer is read, kept or printed.
* **THE FOCUS TEST**, after stage F and the link test, with the first ball still quiet in the lane: a small plain window of our own ("SweK focus test") is opened, asks for the focus, stays 12 s and closes itself. During it five pairs are sent the new way. Nothing else of the computer's is touched. If Windows does not give our window the focus, the test says so and the flight goes on.
* **NOTHING IS DONE TO GIVE VPX THE FOCUS BACK**, after the test or later. The match may well be played with VPX in the background: that is what is wanted.
* **IF VPX PAUSES ALL THE SAME** (its pause key, its menu, or the source read wrongly) everything Round AA does with a pause is done here: the game's clock, nothing pressed, a void ball played again, a test done again at most twice more.
* **KEITH MAY USE THE COMPUTER** during the flight. What would spoil it: closing VPX, or pressing keys while its window is in front. Heavy work (a game, a render) could slow it, and B0 and BF would show that.
* **The flight:** NONE, SCRIPTED, X in Round W's order, 40 balls a player, at most 45 minutes of play without pauses, the hard stop at 3,300 s.
* **THE RUN GATE PRINTS, FOR EVERY STAND-IN RUN,** how it ended, its note on stage F, and how many records it read: in Round AA two of eighteen went wrong on Windows and the log did not say why.

## 2. The rows (each read ONCE; a row whose stage was not reached, or with fewer events than its minimum, is NOT READ, never MISSED or HELD)

| row | what it says | minimum | forecast, percent |
|---|---|---|---|
| BV | the VPX that was started is revision 7447 or later | -- | 95 |
| B0 | it started, `Unpausing Game` after `Startup done` within 30 s, and records every 25 ms or less (median) for the first 10 s after it | -- | 88 |
| BC | the channel test: ask 0 answered within 10 s | -- | 93 |
| BL | the link test: in all 20 pairs both flippers CAME UP and neither is STUCK | 20 | 93 |
| BF | **THE PAUSE IS GONE.** Over all the time VPX was not in front, from the focus test to the end of play: no `Pausing Game` begins in it or within 1 s of its beginning, and the median gap between records is 25 ms or less | 10 s not in front | 88 |
| BP | the link in the background: in every pair sent while VPX was not in front from its press to its end, both flippers CAME UP and neither is STUCK | 3 pairs | 90 |
| BQ | every pause of more than 1 s after the awakening was seen as one (Round AA's AP, word for word) | 1 pause | 90 |
| BU | in play at most 3 stretches are UNASKED, all players together | 60 s of play | 90 |
| BN | the job booked at least 20 balls per player, ended by `drain` or `limit` and not void | -- | 82 |
| B1 | **THE QUESTION.** X against SCRIPTED on VPX, seconds to the first rescue, two-sided Mann-Whitney at alpha 0.01, three words | needs BN and BU HELD, BQ not MISSED | LONGER 6, CANNOT 70, SHORTER 24 |
| B2 | X against NONE, the same seconds and test: X longer | as B1 | 90 |
| B3 | X's balls here against X's in Round W, as booked, the same test: longer here | needs BN | 15 |
| B4 | SCRIPTED's balls here against SCRIPTED's in Round W, the same way: longer here | needs BN | 10 |
| BR | the rests go: at most 3 of X's balls have an escape at the left base (Round W: 17 escapes) | needs BN | 90 |
| BT | the job ends inside its 3,600 s limit | -- | 92 |

**The words** (one line, capitals), checked in this order:
* BV missed: `THE VPX THAT WAS STARTED IS THE OLD ONE; NOTHING WAS PLAYED`;
* B0 missed: `THE LOOP NEVER REACHED A GAME THAT WAS AWAKE`;
* BC missed: `OUR SCRIPT DOES NOT HEAR AN ASK ON THIS VPX; NO BALL WAS JUDGED`;
* BL missed: `THE MENDED LINK LOST A FLIPPER ON THIS VPX; NO BALL WAS PLAYED`;
* BN missed: `TOO FEW BALLS WERE PLAYED TO ASK (n per player; void: n; paused for n s; not in front for n s; ended: <how the job ended>)`;
* BQ missed: `A PAUSE WAS NOT SEEN AS ONE; NO PLAYER WAS JUDGED`;
* BU not held: `A FLIPPER STILL STOOD UP UNASKED IN PLAY; NO PLAYER WAS JUDGED`;
* otherwise B1's, in Round Z's words: `ON VPX'S OWN TABLE, ON FLIPPERS THAT OBEY, THE BRAIN TRAINED ON A VPX-SHAPED SIMULATOR KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT`, `... SHORTER THAN THE SCRIPT`, `... CANNOT BE TOLD APART FROM THE SCRIPT`.

BF and BP are said beside the words and stop nothing: a flight without a pause is a flight, whoever was in front.

**Also read, not scored:** how long VPX was not in front, in the test and in play; the balls played wholly in front and not, by player, with their medians; whether our window got the focus; every pause with its length; the void balls; everything Round AA described.

**Why these forecasts.**
* BV at 95: the doubt is a folder or a file in the wrong place.
* B0, BC, BL a little under Round AA's: a new build that nobody here has started. A first start may bring a question of Windows' own before the program runs.
* BF at 88: the change is short and plain in the source. The doubt is Windows, which may slow a program that is covered or in the background; Round W's window lay behind the others and kept 7.8 ms, but it had the focus. **That BF is NOT READ I put at 25 percent:** Windows may refuse our window the focus, and nobody may use the computer.
* BN at 82: the reason for the last two misses should be gone; this task line has found a new one often enough that I go no higher.
* B1: X's eight balls lie under SCRIPTED's nine (medians 16.8 and 20.1), so SHORTER a little up on LONGER; at 40 a side only a factor of about 1.6 can be told.
* B2 up: of the balls seen, X's outlived NONE's clearly.
* B3 at 15 and B4 at 10, down from 50 and 20: the balls seen lie close to Round W's medians (X 15.9, SCRIPTED 18.0).

## 3. What each answer leads to
* **BF HELD:** VPX need no longer be watched over. Every later flight goes on this build, and Keith's computer is free during it.
* **BF MISSED:** the source was read wrongly or Windows does it another way; then a login or a computer of its own is what is left.
* **B1 CANNOT:** X, trained on a simulator shaped after VPX, plays about as well as a script that a person wrote, on flippers that obey. With B3 MISSED the link was not what held X back. The next question is what training could beat the script.
* **B1 LONGER:** the first brain of ours to beat the script on VPX. It is flown a second time before anything is claimed for it.
* **B1 SHORTER:** the next step is to look at what X does on VPX and not in the simulator, from this flight's log; no training before that.
* **BN missed again:** no fourth flight of the same kind is asked for before the reason is known.
* No brain is trained in Round X's simulator VXR, whatever this round reads (Round Z, section 3).

## 4. What this does NOT show
* One table, one brain, one flight; 40 balls a side miss anything smaller than about a factor of 1.6.
* B3 and B4 set two builds of VPX beside each other. I found no change of the physics on our table by reading; that is not a measurement.
* Whether VPX in front and in the background plays the same is described, not tested.
* The stand-in is not VPX, and what Windows does with a window that loses the focus is not in it.

## 5. The order
1. This file is committed before any code.
2. The module, the command and both gates, sabotage-swept; a stand-in that pauses in the focus test must miss BF, one that does not must hold it, and one that says it is the old build must play nothing; the gates of Rounds Q to AA stay green.
3. The part of the gate that prints the flight's record is rehearsed with the stand-in in VPX's place.
4. Keith puts the new VPX into `~/.swek/vpx7468`.
5. One rig request (win32, 3,600 s). It starts VPX. Keith approves it when the folder is there.
6. The rows are read once, from the job's record, into section 6. Nothing is moved after the read.

Nothing above this line is edited after the code exists.
