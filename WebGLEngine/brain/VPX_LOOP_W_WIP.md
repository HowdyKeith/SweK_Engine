# ROUND W: THE SAME BRAIN FLIES AGAIN -- WITH A KICKER RELEASE THAT PROVES ITSELF BEFORE THE FIRST BALL, AN ESCAPE THAT COMES IN TIME, AND VPX BEHIND THE OTHER WINDOWS (registered 2026-12-22, before any of its code exists)

**What this is.** Round V (brain/VPX_LOOP_V_WIP.md) was read once on 2026-12-22 (`gate-vpxloopvrun-be6ec87d-tqggio`): **TOO FEW BALLS WERE PLAYED TO ASK (NONE 5, SCRIPTED 5, X 2; ended: stalled).** Its question is still open. The play stalled at 499 s on a ball held in Kicker1 that our script, asked six times, never released. Keith asked for this round on 2026-12-22, and asked whether the test can run out of the foreground. **Rounds Q to V are closed as read; nothing in their files is edited.**

**The question of this round is Round V's:** the brain X, trained on a VPX-shaped simulator, against SCRIPTED, seconds per ball, on VPX's own example table. **X is the same brain** (seed 7, weights 6582e02ae8c0...); nothing is trained.

**What I read before registering:** Round V's whole record and its section 7, Round T's section 6 and Round U's, our own loop, the example table's script, and VPX's source (read from outside, not run). What they say:
* **The kicker can freeze the table.** `Kicker1_Hit` holds the ball and creates another; `Drain_Hit` creates a new ball only when none is left. If the other ball drains first, the held ball is the only one, no ball is launched, nothing passes the gate, and only our kick can free it.
* **Our kick check leaned on a file's date.** It leaves in silence when it cannot read `DateLastModified`. Round T's check, which used only `FileExists` before its kick, did kick; its `DeleteFile` evidently did not work. Why VPX's script host differs is not known to me.
* **The escape came too late.** A ball still for 10 s is booked `still`; the first two pulses go at 5 and 10 s and the escape at 15 s. All three of X's balls at the left flipper's base in Round V were booked `still` before or as the escape came; the escape freed 2 of 2 there afterwards, when it no longer counted.
* **VPX's source pauses the game on a key, not on lost focus,** and our actions come by datagram, not by keyboard. It raises its window and takes the focus once, at startup. I have not seen this run.

## 1. The design (what is not named here is Round V's flight, unchanged)
* **New files:** `brain/vpxLoopW.mjs`, `tools/ship/vpxLoopW.mjs`, the gates `tools/ship/vpxLoopW-selfcheck.mjs` (pure) and `tools/ship/vpxLoopWRun-selfcheck.mjs` (Run). The stand-in gains modes and keeps its present behaviour by default.
* **THE KICK, BY NUMBERED ASKS.** Ask n is its own file, `<our log>.kick.<n>`, n = 0, 1, 2 and on. Our script holds the number it waits for, looks for that file once a second of script clock with `FileExists` and nothing else, and on seeing it goes to the next number, so one ask cannot be kicked twice, whether or not the file can be deleted. It reads no date and deletes nothing; the loop deletes its own files at the end. It then calls the table's own `Gate_Hit` and writes `kick t= n= ok= err=`. If `FileExists` itself fails it writes one `kickerr` line with the error's number. **No failure is silent.**
* **THE CHANNEL TEST.** Ask 0 calls nothing on the table: our script only answers it. The loop writes it as soon as the game is awake. **If no answer comes within 10 s, the job ends there** (`ended: the kick channel is deaf`), instead of playing until a ball is stuck.
* **WHEN TO ASK.** When every ball is outside the lane and under 50 VP units a second for 3 s on end and one lies within 30 VP of Kicker1's centre (Round V: 20 s); again every 5 s while that holds. The answer is due within 3 s of the ask.
* **NO PULSE AND NO ESCAPE AT THE KICKER:** none while the lowest ball lies within 30 VP of its centre. They cannot free it.
* **THE ESCAPE IN TIME.** At the left flipper's base, within 30 VP of (289, 1753), the FIRST attempt (at 5 s still) is Round V's escape, its presses unchanged. Everywhere else Round V's rule stands (two pulses, then an escape). The same for every player. A ball so freed plays on, as after a pulse; every rescue is counted per player and reported.
* **THE WINDOW BEHIND.** On Windows, once the game is awake, the loop puts the windows of the VPX process it started, and of no other, behind all others, without activating, moving, resizing or minimizing them, and once more 5 s later. If that fails the play goes on and the record says so. Nothing in Keith's VPX settings changes.
* **GRAVITY FROM MOVING WINDOWS.** Round U's measure, over windows in which the ball's path is at least 0.5 of our units long. The reference is taken the same way.
* **THE FLIGHT:** NONE, SCRIPTED, X in Round V's order, 40 balls a player, 45 minutes. A ball's seconds, and what books it (`drain`, `limit`, `still`), are Round V's.
* **The stand-in gains modes** for: a ball held in the kicker as the ONLY ball until ask n is answered; a script that never answers; an ask file that cannot be deleted. **It answers in our script's place, so it cannot show that VPX's script host will; only the channel test can.** It is still not VPX.

## 2. The rows (each read ONCE; a row whose stage was not reached, or with fewer events than its minimum, is NOT READ, never MISSED or HELD)

| row | what it says | minimum | forecast, percent |
|---|---|---|---|
| W0 | VPX started, `Unpausing Game` after `Startup done` within 30 s, and records every 25 ms or less (median) for the first 10 s after it | -- | 90 |
| WC | the channel test: ask 0 answered within 10 s | -- | 85 |
| WK | every ask is answered by exactly one kick within 3 s, `ok=1` | 1 ask | 80 |
| WF | the kick frees the table: at least half of kicks are followed by a ball above 50 VP/s within 2 s | 3 kicks | 75 |
| WE | the escape at the left base: at least half of those read free the ball within 2 s | 3 escapes there | 60 |
| WB | behind the other windows the game keeps its pace: the windows were put behind, the median record gap from then to the end is 25 ms or less, and no `Pausing Game` line comes after it | 60 s of play | 75 |
| WG | VPX's gravity from moving windows lies inside 32 to 40 | 50 windows | 75 |
| WP | at least 0.95 of VPX's samples in play lie inside VX's playfield | 1,000 samples | 45 |
| WH | the strike: VPX's median after-strike speed over VX's lies inside 0.67 to 1.5 | 30 strikes | 35 |
| WN | the job booked at least 20 balls per player, ended by `drain` or `limit` | -- | 60 |
| W1 | **THE QUESTION.** X against SCRIPTED on VPX, two-sided Mann-Whitney at alpha 0.01, three words | needs WN | LONGER 5, CANNOT 35, SHORTER 60 |
| W2 | X against NONE on VPX, the same test: X longer | needs WN | 45 |
| WT | the job ends inside its 3,600 s limit | -- | 85 |

**The words** (one line, capitals), checked in this order:
* W0 missed: `THE LOOP NEVER REACHED A GAME THAT WAS AWAKE`;
* WC missed: `OUR SCRIPT DOES NOT HEAR AN ASK ON THIS VPX; NO BALL WAS JUDGED`;
* WN missed: `TOO FEW BALLS WERE PLAYED TO ASK (n per player; ended: <how the job ended>)`;
* otherwise W1's: `ON VPX'S OWN TABLE THE BRAIN TRAINED ON A VPX-SHAPED SIMULATOR KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT`, `... SHORTER THAN THE SCRIPT`, `... CANNOT BE TOLD APART FROM THE SCRIPT`.

**Also read, not scored:** balls booked `still` per player and where; rescues (kicks, pulses, escapes) per player; seconds spent still per player; the medians; every pausing and unpausing line with its time; the trace; the drains; the longest coil hold; gravity by Round U's own measure beside the new one.

**Why these forecasts.**
* WC at 85, WK at 80: the design uses only `FileExists`, which Round T's kick shows working on this VPX. It is one job's evidence, and I was wrong about this check twice.
* WF at 75: `Gate_Hit` is the table's own release; Round T's first kick freed the table.
* WE at 60: 2 of 2 in Round V, on balls that had lain longer.
* WB at 75: from source only; a covered window may be drawn at another pace.
* WG at 75: Round U read 36.3 with the still windows in; without them it can only read higher, and 40 is not far.
* WH at 35: 1.50 from 11 strikes in Round V, at the band's edge.
* WN at 60: the two stops that ended Rounds U and V are answered; a third may be waiting.
* W1: X against SCRIPTED leaned SHORTER in the simulator it was trained on (p 0.0126), and L600 was SHORTER on VPX. Nothing in Round V's few balls speaks for X.
* **A bias I can name now:** X leaves more balls at the left base than the others did in Round V (3 of 6; none of theirs). The escape in time turns those from uncounted into counted, rescued balls, which can only help X's number. Read W1 beside the rescues per player.

## 3. What each outcome would say, and what I would do next
* **W1 LONGER:** a brain trained on a simulator set to VPX's measured numbers outlasts the script, unless the rescues carry it. Next: the rescues per player first, then a second VPX table.
* **W1 CANNOT:** the measured gaps, closed, lifted the brain to the script or near it; L600 was SHORTER. Next: what training could beat the script at all.
* **W1 SHORTER:** the same as for L600, with gravity and height matched. VA was CANNOT, so look at what the simulator still lacks (WH first).
* **WC missed:** our script needs another way to hear. No more flights until one is shown on VPX in a job of a minute.
* **WN missed again:** the record holds where every ball lay; the next round is about that place.
* **WB missed:** later jobs go back to a window in front, and Keith is told so.

## 4. What I am not doing
* No training, no change to X, L600, VX or any simulator; no nudge or tilt; no edit to the table's script text (our script only calls the table's own `Gate_Hit`); no change to Keith's VPX settings; no minimizing or hiding of windows; nothing of VPX in this repository.
* No second job if W1 disappoints. A job that ends on W0 or WC judged no ball, so a mended flight after one is a new registration, not a re-read.
* No edit to Rounds Q's to V's files. The stand-in gains modes only.

## 5. The order
1. This register, committed first and on its own.
2. `brain/vpxLoopW.mjs`, the stand-in's modes and `tools/ship/vpxLoopW.mjs`, with the pure gate and the Run gate, each sabotage-swept in its own header; Rounds Q's to V's gates still green; a push.
3. One rig request (Keith approves it).
4. The rows read ONCE, wrong forecasts reported, appended as section 6.

Nothing above this line is edited after the code exists.
## 6. The rows, read ONCE (2026-12-22; nothing above this section was edited)
**The job:** `gate-vpxloopwrun-c3ba4c3e-tqgnyi` on Greener at c3ba4c3eb, status ok, 2,531 s, 26 of 26 checks. The real VPX 10.9.0 Beta rev 7328 played all 120 registered balls in 2,317 s and **ended `balls`**. Round T finished its play too, but with 715 kicks from one ask; this one took one kick.

**THE WORDS: ON VPX'S OWN TABLE THE BRAIN TRAINED ON A VPX-SHAPED SIMULATOR CANNOT BE TOLD APART FROM THE SCRIPT.** That word leans on the rescues: read the first point below with it.

| row | read | status | forecast |
|---|---|---|---|
| W0 | unpause 5.5 s; median tick 11.7 ms | HELD | 90 |
| WC | ask 0 answered in 0.18 s | HELD | 85 |
| WK | 1 of 1 asks answered once, within 3 s, `ok=1` | HELD | 80 |
| WF | 1 of 1 kicks freed the table (minimum 3) | NOT READ | 75 |
| WE | 21 of 21 escapes at the left base freed the ball | HELD | 60 |
| WB | behind from 6.3 s; median record gap 11.7 ms over 2,307 s; 0 pauses after it | HELD | 75 |
| WG | 36.34 units/s^2 from 669 of 2,101 moving windows (14 still ones left out) | HELD | 75 |
| WP | 93.4 percent of 182,108 samples inside VX's playfield | MISSED | 45 |
| WH | 84.66 / 57.23 = 1.479 from 115 strikes | HELD | 35 |
| WN | NONE 40, SCRIPTED 40, X 40 | HELD | 60 |
| W1 | X against SCRIPTED p 0.146, mean ranks 36.7 / 44.3 (the higher are SCRIPTED's) | CANNOT | LONGER 5, CANNOT 35, SHORTER 60 |
| W2 | X against NONE p 0.0002, mean ranks 50.1 / 30.9: LONGER | HELD | 45 |
| WT | 2,317 s against 3,600 | HELD | 85 |

**Wrong forecasts, said plainly.** W1: I gave SHORTER 60 and the word was CANNOT. WH at 35 and W2 at 45 held against the lean; WP at 45 missed with it. WF, at 75, was not read.

* **W1 beside the rescues, as the register asks.** Rescues in play: X 22 (17 escapes, 4 pulses, 1 kick) on 18 of its 40 balls; NONE 4 escapes on 4 balls; **SCRIPTED none on any ball.** The register named this bias before the job: a rescued ball plays on and its seconds count for X.
* **Without the rescues X would most likely read SHORTER (described AFTER the read; not a row, and it changes no word).** If every ball is ended at its first rescue, whoever's it is, the medians are X 13.46 and SCRIPTED 18.00 s and the same test gives p 0.0067 on SCRIPTED's side, under the round's alpha of 0.01. X against NONE stays LONGER so (p 0.0004). Each rescue was given to its ball by the 120 final drains; all 26 fell on a ball of the player the record names. So CANNOT is a statement about X with our help, not about X alone.
* **What X does and SCRIPTED does not: it lets the ball come to rest.** Seconds spent still in play: X 142.9, NONE 29.5, SCRIPTED 10.9. All 21 escapes were at the left flipper's base. Why X leaves a ball lying there is not known from this record.
* **Seconds per ball, median / mean:** NONE 8.06 / 9.20, SCRIPTED 18.00 / 21.44, X 15.89 / 16.62. Two balls reached 60 s, both SCRIPTED's. In the VPX-shaped simulator SCRIPTED's mean was 38.96 and X's 36.75, NONE's 5.74 (Round V, section 6): **both players lose about half of their time on the real table, and NONE does not.** Whatever is missing from the simulator costs the players that use the flippers.
* **The strike is inside its band, at its edge.** 1.479 against 1.5, now from 115 strikes. VPX's flipper sends the ball about half again as fast as VX's; the row says inside, not equal.
* **WP, from the trace (a record a second, so rough):** of 1,890 seconds in play 114 were outside: 64 below VX's playfield (the drain's approach), 36 left of it and 14 right of it; none above. The height, Round U's miss, is mended.
* **The kick works, seen once.** Asked at 52,933.0 s on the script clock, answered 0.2 s later, freed. One is below the minimum of 3. Why Round V's check stayed silent is still not known.
* **Behind the other windows the game kept its pace,** which was Keith's question. A limit: after both tries VPX was still Windows' foreground window (`front=1`), so it was put at the bottom of the pile without giving up the keyboard; that passes on only when another window is clicked. Whether it LOOKED behind to the person at the rig is not in the record.
* **The dead spots and the stop are answered:** no ball was booked `still`, and nothing stalled.

**Next, by section 3's CANNOT:** what training could beat the script at all. This record says where to start: X lets the ball rest at the left base, and a trainer whose simulator has no such dead spot can never teach it not to. First look at what X does with a ball lying there in our simulator; then a register for a trainer that has the dead spot (and the faster strike), judged on VPX with a rescued ball ended at its rescue. That scoring is a new rule, so a new registration.
