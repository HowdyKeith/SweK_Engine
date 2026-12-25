# ROUND Y: DID THE LEFT FLIPPER STAND UP ON VPX WHEN OUR LOOP WAS NOT HOLDING IT? -- READ FROM ROUND W'S OWN LOG (registered 2026-12-22, before any of its code exists)

**What this is.** Round X (brain/VPX_LOOP_X_WIP.md) ended at its stop. Its section 6 found that a ball at rest at the left base on VPX lies on the RAISED left flipper, and left a suspicion: the flipper stood up while our loop took it for lowered. Keith asked for this round on 2026-12-22. **It reads a file. No ball is played, VPX is not started, no brain is trained, no flight code is changed.** Rounds Q to X are closed as read; nothing in their files is edited.

**What I read before registering:** VPX's Remote Control plugin and its input and physics code, at the rig's own build (rev 7328, 01908a0fb; read from outside, nothing of it vendored or run); our own loop and stand-in; Round W's record; and a model of the link in our simulator (below). What they say:
* **THE PLUGIN KEEPS ONLY THE NEWEST DATAGRAM.** Each one that arrives replaces the one before it. VPX applies what is there once a pass of its main loop, before the physics steps. If two arrive between two passes, the first is never applied. It is acknowledged all the same: the plugin answers on arrival. So Round W's "13,389 sent, 13,389 acknowledged" does not show that they were applied.
* **OUR LOOP SENDS THE TWO FLIPPERS AS TWO DATAGRAMS, THE LEFT ONE FIRST,** each naming one flipper only, one right behind the other when both change in the same decision. The left one is then the one that is lost. If it was a release, the left flipper stays up until the next left datagram gets through; if it was a press, the press never happens. All of the loops from Round Q to Round W send this way.
* **It explains what section 6 of Round X could not.** Our pulse presses "both flippers" for 200 ms, as two datagrams each way. In Round U it freed the ball at the left base 1 time in 30; the escape sends the left flipper alone and freed it 21 times in 21 in Round W. The five single left presses at the start of Round W all arrived.
* **Our stand-in applies every datagram,** so no gate of ours could have shown this.
* **The model, described (120 balls a line, calibration tables 361 to 372, Round V's simulator; the left's datagram is lost with the chance named whenever both flippers change in one decision; the right's never, by construction):**

| player | chance of loss | mean s a ball | left up over 1.7 s: times, share of play |
|---|---|---|---|
| X | 0 | 36.82 | 0, 0 |
| X | 0.5 | 13.77 | 346, 0.20 |
| X | 1 | 14.97 | 298, 0.31 |
| SCRIPTED | 0 | 38.57 | 0, 0 |
| SCRIPTED | 1 | 38.78 | 4, 0.002 |

  X changes both flippers in one decision all the time; SCRIPTED almost never does. On VPX X's mean was 16.62 s (Round W, rescues included). **The model does NOT explain why SCRIPTED, too, loses about half of its time on VPX (21.44 s against about 39).**

**None of this is a reading of VPX.** That the first of two datagrams is lost if no pass lies between them follows from the plugin's code. How often it happened, and that it left the flipper up, is what the log can say.

## 1. The design
* **New files:** `brain/vpxLoopY.mjs` (pure: the reading and the model), `tools/ship/vpxLoopY.mjs` (the reader), the gates `tools/ship/vpxLoopY-selfcheck.mjs` (pure) and `tools/ship/vpxLoopYRun-selfcheck.mjs` (Run; on the rig it reads the real log).
* **What it opens.** In the rig's temp folder, folders whose name begins with `swek-vpx-loop-`, and in them only `swek-loop.log`, for reading. It writes, moves and deletes nothing there and prints no path.
* **Round W's log is known by its content:** at least 228,466 `rec` lines (99 percent of the 230,773 in Round W's record), one of them with t = 53767.7031, the last in that record. *Amended 2026-12-22, before any code and before any read: this line first said "at least 230,773". Round W's loop counted from two logs at once, VPX's own and ours, and a line could reach it from either one or, now and then, from both; ours alone may hold a few less. No other line was changed.*
* **UP:** the flipper's angle within a tenth of its swing of the raised end (left 120.5 down, 70 up; so 75.05 or less). The right by its own two ends, in the same way.
* **A HOLD:** records in a row in which the flipper is UP; a gap of more than 0.5 s between two records ends it. **TOO LONG:** a hold of more than 1.7 s of script clock. Our loop never asks for more than 1.5 s; the longest it asked for in Round W, on the same clock, was 1.508 s.
* **Whose hold.** Round W's 120 final drains, in order, divide the log among its 120 balls; a ball's time runs from the drain before it to its own. A hold belongs to the ball in which it BEGAN.
* **The rests and the pulses** are Round W's 21 escapes and 4 pulses, with the script times in its record.
* **The extract.** The reader hands back (t, both angles, the lowest ball's x and y) for the whole log, compressed, at most 20 MB, so that a later question needs no other job.
* **The rig:** one gate job, win32, a limit of 600 s.

## 2. The rows (each read ONCE; a row with fewer events than its minimum, or without the log, is NOT READ, never MISSED or HELD)

| row | what it says | minimum | forecast, percent |
|---|---|---|---|
| Y0 | Round W's log is there, known by its content | -- | 80 |
| YL | the left flipper stood up TOO LONG at least 20 times in X's 40 balls | -- | 85 |
| YR | the right flipper's holds TOO LONG in X's balls are at most a fifth of the left's | 5 left ones | 75 |
| YS | in SCRIPTED's 40 balls the left stood up TOO LONG at most 4 times | -- | 75 |
| YE | the rests: at 18 or more of the 21 the left flipper is UP in every record of the 2 s before the escape | 21 | 80 |
| YN | NONE's rests: at all 4 the left flipper's hold began in the ball before, and that ball was X's | 4 | 70 |
| YP | the pulse: in at least three quarters of the pulses read, the right flipper comes UP within 200 ms and the left moves by less than a tenth of its swing | 2 pulses with the left not UP when they were sent | 50 |

**The words** (one line, capitals), checked in this order:
* Y0 missed: `ROUND W'S LOG IS GONE; NOTHING WAS READ`;
* YL and YR held: `ON VPX THE LEFT FLIPPER STOOD UP WHILE OUR LOOP WAS NOT HOLDING IT; X DID NOT PLAY WITH THE FLIPPERS IT ASKED FOR`;
* YL held, YR not: `ON VPX A FLIPPER STOOD UP WHILE OUR LOOP WAS NOT HOLDING IT, BUT NOT AS THE LINK FAULT SAYS`;
* YL missed: `ON VPX THE LEFT FLIPPER DID NOT STAND UP LONGER THAN OUR LOOP ASKED; THE LINK FAULT DOES NOT EXPLAIN THE RESTS`.

**Also read, not scored:** the share of each player's time with a flipper UP TOO LONG; the longest hold of each side; the angle of the left flipper at each of the 21 rests; how many of X's too long holds end at the ball's end; and the count of too long holds, by side only, in any other log of ours found in such a folder (their rounds and players are not worked out).

## 3. What each answer leads to
* **The link is mended in the next flight whatever Y reads,** because the plugin's code already says that a datagram can be lost: every datagram names both flippers with their present state, the one that keeps the link alive included, so that a lost one is put right by the next. The stand-in learns to keep only the newest datagram, once a pass, and the old way of sending must go red there first.
* **The link fault confirmed (YL and YR held):** what Rounds Q to W said about the brains on VPX was said about brains whose left flipper did not obey. Their words stand as registered, and the backlog says this beside them. The next round flies X, unchanged, against SCRIPTED through the mended link. **No new brain is trained before that is read.**
* **A flipper up, but not as the fault says:** the extract is looked at for what else holds it, before the next flight.
* **No flipper up too long:** the rests are looked at in the extract (where the flippers stand, how the ball comes in), and Round X's section 6 was wrong a second time.
* **The log gone:** the link is tried on VPX itself, as a job of its own with its own approval: the game started and put behind the other windows, the ball waiting in the lane, no brain and no ball played, about two minutes; both flippers pressed for 500 ms and let go, 20 times as two datagrams and 20 times as one that names both.
    * YA: as two datagrams the left comes UP at most 10 times in 20. Forecast 75.
    * YB: as one the left comes UP at least 19 times in 20, and the right at least 19 in 20 both ways. Forecast 90.
    * Neither row is read if Y0 held.

## 4. What this does NOT show
* **Not why.** A flipper that stood up too long was not held by our loop. That a lost datagram did it is what YR, YN and YP make likely or not; what was sent is not in the log, only what the flipper did.
* **Not how good X is.** A model says that the fault costs X more than half of its time. Only a flight through a mended link can say what X does on VPX.
* **Not SCRIPTED's loss.** SCRIPTED barely feels this fault in the model, and it, too, keeps the ball about half as long on VPX.
* **It says nothing about presses that were lost,** except in the four pulses: a flipper that stays down is what a player who asks for nothing looks like too.

## 5. The order
1. This file is committed before any code.
2. The reading, the reader and their gates; each gate sabotage-swept. The gates make their own logs, from the model with and without the loss, and the reader must tell them apart.
3. One rig request. Keith approves it on the rig.
4. The rows are read once, from the job's record, into section 6. Nothing is moved after the read.

Nothing above this line is edited after the code exists.
## 6. The rows, read ONCE (2026-12-22; nothing above this section was edited)
**The job:** `gate-vpxloopyrun-d080ad5c-tqgtqa` on Greener at d080ad5cc, status ok, 69 s, 12 of 12 checks. Eight logs of our flights were still there; Round W's is one of them.

**THE WORDS: ON VPX A FLIPPER STOOD UP WHILE OUR LOOP WAS NOT HOLDING IT, BUT NOT AS THE LINK FAULT SAYS.**

| row | read | status | forecast |
|---|---|---|---|
| Y0 | 230,898 records, one at t 53767.7031 | HELD | 80 |
| YL | 42 left holds of more than 1.7 s began in X's balls | HELD | 85 |
| YR | 10 right ones against those 42; a fifth is 8.4 | MISSED | 75 |
| YS | 1 left one began in SCRIPTED's balls | HELD | 75 |
| YE | the left UP through the 2 s before the escape at 21 of 21 rests | HELD | 80 |
| YN | at 4 of NONE's 4 rests the hold began in the ball before, X's | HELD | 70 |
| YP | the right came UP and the left stayed at 0 of 3 pulses judged | MISSED | 50 |

**Wrong forecasts, said plainly.** YR, at 75, missed, and YP, at 50, missed as clearly as it could: in all three pulses judged it was the RIGHT flipper that was UP already, and the left datagram, the first of the pair, got through and moved the flipper by 34 to 46 degrees. **So "the left one of a pair is lost" is not the rule on VPX.** At best it is lost sometimes, and the right one is lost too.

**What is settled.** At every one of the 21 rests the left flipper stood at its raised end, 70 degrees, and had stood there for 6.6 to 50.5 s. Our loop never asks for more than 1.5. The suspicion of Round X's section 6 was right.

**Described, no row:**
* **It is not X that holds it.** Asked AFTER the read, in this box: with a ball lying at (289, 1753) and the left flipper up, X asks for neither flipper. A player that lets go, and a flipper that stays up, is a release that did not arrive or was not obeyed.
* **The right base is the same thing mirrored.** With a ball at (585, 1753) and the right flipper up X asks for the left one only.
* **IT TOUCHES ALL THREE PLAYERS.** Share of each player's time with the left flipper up too long: X 0.65, NONE 0.42, SCRIPTED 0.21; the right: 0.16, 0.07, 0.03. A flipper that X leaves up stays up through the next player's ball until that player presses it. NONE never does. **So Round W compared three players on a table whose flippers did not obey, and part of SCRIPTED's lost time may be X's doing.** How large a part is not known.
* The longest hold: left 54.7 s, right 43.7 s.
* The other seven logs, by side only: too long holds left/right 23/30, 7/1, 3/3, 7/15, 10/13, 0/0 (328,871 records) and 5/0. So it is not Round W's alone, and in one long flight it never happened.

**What fits, not shown.** The plugin keeps the newest datagram only. Our loop reads its log in pieces and answers every record of a piece at once, so not only the two of a pair but the datagrams of several decisions can follow each other within one pass of VPX's loop. Then either side can lose one, by chance, the left more often. Whether that is what happened the extract can say better than these rows: a hold that is too long should begin where both flippers, or two decisions, changed close together.

**THE EXTRACT DID NOT COME BACK, AND THAT MISTAKE IS MINE.** The reader wrote it (230,898 records, 1.9 MB) into the folder rig-out, and the peer runner brings that folder back for a study, not for a gate. I had not checked. The log itself is untouched on the rig.

**Next, by section 3's "a flipper up, but not as the fault says":** the extract is looked at before the next flight. So the same read is asked for once more, with the extract printed into the job's log, which does come back. Its rows are the same rows of the same log and are not scored again. After that, the mended link: every datagram names both flippers, the one that keeps the link alive included. That puts a lost one right within 0.4 s, whichever side it was and whyever it was lost.

## 7. The extract, looked at (2026-12-22; described AFTER the read, no row, and it changes no word)
**The job:** `gate-vpxloopyrun-d6e07096-tqguc0` on Greener at d6e070961, status ok, 66 s, 13 of 13 checks. The same log gave the same seven rows. The extract came back whole, as 26 lines of the job's log on the peer-jobs branch (`extractFrom` in tools/ship/vpxLoopY.mjs turns them back into the file); it is not in this tree.

**THE FLIPPER STICKS WHERE BOTH ARE LET GO TOGETHER.** In X's balls, taking each hold in which the OTHER flipper came down while this one was UP, and the first time it did:

| this flipper | came down with it (within 35 ms) | came down later, inside 1.7 s | stayed UP too long |
|---|---|---|---|
| left | 16 | 4 | **42** (every one of X's too long left holds) |
| right | 18 | 12 | 10 (every one of X's too long right holds) |

* **They begin as presses of both.** 25 of the 42 left ones, and 7 of the 10 right ones, begin within about 0.03 s of the other flipper's rise. Among X's other holds that is 22 of 724 on the left and 52 of 2,883 on the right.
* **Then one release is missing.** In 38 of the 42 the right comes down within 0.1 s of the left's start, as after a tap of both; the left does not.
* **The left four times as often as the right.** So section 6's "at times, not always" has a number: of about 60 times that the right came down with the left UP, the left failed to follow in two of three. That fits a newest-datagram-only link in which two datagrams sent together usually, not always, fall into one pass, and in which the right one can be overtaken by the next decision's. It is not proof of it: what was sent is not in the log.
* It fits the three pulses of YP too: there both flippers were PRESSED together, and the one of the two that could be seen, the left, got through. Three is few.

**What this leaves for the next round, which needs its own register:** the mended link (every datagram names both flippers, the keep-alive included), a stand-in that keeps only the newest datagram and on which the old way of sending goes red, a check IN the flight that no flipper stands up longer than was asked, and X, unchanged, against SCRIPTED once more. Nothing says yet that X will do better: SCRIPTED was hurt too.
