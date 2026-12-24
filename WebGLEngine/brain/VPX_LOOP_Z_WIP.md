# ROUND Z: THE SAME BRAIN AGAINST THE SCRIPT ON VPX, ON FLIPPERS THAT ARE TOLD EVERYTHING EVERY TIME (registered 2026-12-22, before any of its code exists)

**AMENDED 2026-12-22, still before any of its code exists** (first registered at 49f34b599; the row ZA, its reason, and the link test's timing). ZA first asked for a flipper STUCK in 5 of the 20 old pairs. That was my mistake: on a link that loses datagrams the PRESS can be lost as well, and a flipper that never came up cannot stick. By my own arithmetic, with a loss of one in three to four in five, five STUCK would be seen in only 20 to 58 percent of tests, so ZA could have been MISSED by the very fault it is there to show. It now asks for what ZB asks, turned round: a pair in which a flipper did not come up, or stuck. No other row, bound or forecast is touched.

**What this is.** Round Y (brain/VPX_LOOP_Y_WIP.md, sections 6 and 7) read that on VPX a flipper stood up for up to 54.7 s while our loop was not holding it, nearly always after both had been let go together, and that this reached into the next players' balls. So no round from Q to W compared the players fairly on VPX. Keith asked for this round on 2026-12-22. **It mends how we tell VPX about the flippers, checks the mend on VPX before a ball is played, and asks Round W's question again.** X is the same brain (seed 7, weights 6582e02ae8c0...); nothing is trained. Rounds Q to Y are closed as read; nothing in their files is edited.

**What is known, and from where:**
* VPX's Remote Control plugin keeps the newest datagram only and applies it once a pass of VPX's main loop, before the physics steps (read from its source at the rig's build). An action's state that is sent again unchanged does nothing: VPX acts on a change only.
* Our loop sent one datagram for each flipper that changed, each naming that flipper alone, and nothing about a flipper that did not change. A lost release was never sent again.
* In Round W, in X's balls: when the right came down with the left UP the left failed to follow 42 times in 62, and the other way round 10 in 40.
* Round W, seconds a ball as booked, median / mean: NONE 8.06 / 9.20, SCRIPTED 18.00 / 21.44, X 15.89 / 16.62. X was rescued on 18 of its 40 balls, SCRIPTED on none.
* In our simulator, whose flippers obey, X and SCRIPTED cannot be told apart either (Round V: means 36.75 and 38.96).

## 1. The design (what is not named here is Round W's flight, unchanged)
* **New files:** `brain/vpxLoopZ.mjs`, `tools/ship/vpxLoopZ.mjs`, the gates `tools/ship/vpxLoopZ-selfcheck.mjs` (pure) and `tools/ship/vpxLoopZRun-selfcheck.mjs` (Run). The stand-in gains one mode and keeps its present behaviour by default.
* **THE MENDED LINK.** Every datagram names the left flipper, the right flipper and LaunchBall, each with the state we want now. One datagram a decision, however many of them changed. With nothing to say for 100 ms the same state is sent again (Round W: an empty message after 400 ms). So whichever datagram is the newest is the whole truth, and a lost one is made good by the next.
* **THE LINK TEST, before any ball is played.** After Round W's ten single presses, with the ball waiting in the lane: both flippers pressed for 400 ms and let go for 600 ms, 20 times THE OLD WAY (two datagrams, the left first; nothing else sent in between), and then 20 times THE NEW WAY. After each old one the whole state is sent, 600 ms after the release, and the next pair waits 200 ms more, so that nothing stuck is carried on and that datagram is not itself overtaken. A flipper STUCK is one that is still UP (Round Y's UP: within a tenth of its swing of the raised end) 400 ms after its release was sent. A flipper CAME UP if it was UP in some record between its press and its release.
* **If the new way fails the test, no ball is played** and the job ends there (`ended: the mended link loses a flipper`). If the test cannot be run to its end, no ball is played either (`ended: the link test was not run`), ZA and ZB are NOT READ, and the words are ZN's.
* **UNASKED.** In play, a flipper that is UP in every record for more than 0.5 s while our loop has not wanted it up at any time from 0.2 s before that stretch to its end. The loop knows what it wanted and when; both are on the same clock as the records. Every such stretch is counted, with its side, its length and the player.
* **THE SCORE OF A BALL.** For Z1 and Z2 a ball's seconds end at its FIRST RESCUE in play (a pulse, an escape or a kick), whoever's it is; the ball itself plays on as in Round W. Round W's rule let a rescued ball count on, which helped X alone. For Z3 and Z4 the seconds are as booked, Round W's own rule, because they are set against Round W's.
* **The flight:** NONE, SCRIPTED, X in Round W's order, 40 balls a player, at most 45 minutes of play, windows behind the others, the kicker, the rescues, the channel test and the stops as in Round W.
* **The stand-in's new mode, `newest`:** it keeps the newest datagram only and applies it once every 8 ms. Round W's loop, unchanged, must get flippers stuck in it, and Round Z's must not. 8 ms is my choice, not VPX's number.

## 2. The rows (each read ONCE; a row whose stage was not reached, or with fewer events than its minimum, is NOT READ, never MISSED or HELD)

| row | what it says | minimum | forecast, percent |
|---|---|---|---|
| Z0 | VPX started, `Unpausing Game` after `Startup done` within 30 s, and records every 25 ms or less (median) for the first 10 s after it | -- | 92 |
| ZC | the channel test: ask 0 answered within 10 s | -- | 93 |
| ZA | the old way loses datagrams: in at least 5 of the 20 a flipper did not come UP, or is STUCK | 20 | 80 |
| ZB | the new way does not: in all 20 both flippers CAME UP and neither is STUCK | 20 | 88 |
| ZU | in play at most 3 stretches are UNASKED, all players together | 60 s of play | 85 |
| ZN | the job booked at least 20 balls per player, ended by `drain` or `limit` | -- | 80 |
| Z1 | **THE QUESTION.** X against SCRIPTED on VPX, seconds to the first rescue, two-sided Mann-Whitney at alpha 0.01, three words | needs ZN and ZU HELD | LONGER 8, CANNOT 67, SHORTER 25 |
| Z2 | X against NONE, the same seconds and test: X longer | needs ZN and ZU HELD | 85 |
| Z3 | X's balls here against X's in Round W, as booked, the same test: longer here | needs ZN | 50 |
| Z4 | SCRIPTED's balls here against SCRIPTED's in Round W, the same way: longer here | needs ZN | 20 |
| ZR | the rests go: at most 3 of X's balls have an escape at the left base (Round W: 17 escapes) | needs ZN | 80 |
| ZT | the job ends inside its 3,600 s limit | -- | 88 |

**The words** (one line, capitals), checked in this order:
* Z0 missed: `THE LOOP NEVER REACHED A GAME THAT WAS AWAKE`;
* ZC missed: `OUR SCRIPT DOES NOT HEAR AN ASK ON THIS VPX; NO BALL WAS JUDGED`;
* ZB missed: `THE MENDED LINK STILL LOSES A FLIPPER ON VPX; NO BALL WAS PLAYED`;
* ZN missed: `TOO FEW BALLS WERE PLAYED TO ASK (n per player; ended: <how the job ended>)`;
* ZU missed: `A FLIPPER STILL STOOD UP UNASKED IN PLAY; NO PLAYER WAS JUDGED`;
* otherwise Z1's: `ON VPX'S OWN TABLE, ON FLIPPERS THAT OBEY, THE BRAIN TRAINED ON A VPX-SHAPED SIMULATOR KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT`, `... SHORTER THAN THE SCRIPT`, `... CANNOT BE TOLD APART FROM THE SCRIPT`.

**Also read, not scored:** how often the left, the right and both stuck in the old way; every UNASKED stretch; Round W's rows on the kicker, the escapes, the window, gravity, the playfield and the strike; the rescues per player; the medians and means both ways; Z1 with the seconds as booked; presses wanted for less than 10 ms; the share of each player's time with a flipper UP.

**Why these forecasts.**
* ZA at 80: if a pair loses its left one as often here as in Round W's play (about two in three), nearly every one of the 20 shows it. But those were taps of about 50 ms in the middle of play; these are held for 400 ms with silence around them. If the old way loses nothing here, the cause of Round Y's stuck flippers is not shown, though the mend stands.
* ZB at 88: with one datagram there is no pair to lose. The doubt is what I do not know about.
* ZU at 85: a ball lying on a flipper might hold it, or the table might.
* Z1: in our simulator the two are level, and 40 balls a side tell apart only a factor of about 1.6. SHORTER keeps 25 because X was SHORTER in Round W when its balls were ended at the first rescue, and not all of that need be the link.
* Z2 at 85: X was LONGER than NONE in Round W even on flippers that stuck.
* Z3 at 50: in the model of Round Y the fault costs X more than half of its time; on VPX the fault struck less often, and the test needs about a factor of 1.6.
* Z4 at 20: a flipper stuck by X reached into a fifth of SCRIPTED's time, which is not enough to expect so large a change.
* ZN at 80: balls that live longer take longer, so 45 minutes may end the play before 40 a player; 20 should be reached.

## 3. What each answer leads to
* **Z1 CANNOT, with Z3 HELD:** the link was what held X back, and our simulator said the truth about the two: level. The next question is what training could beat the script, now with flippers that obey.
* **Z1 LONGER:** the first brain of ours to beat the script on VPX. It is flown a second time before anything is claimed for it.
* **Z1 SHORTER:** the link was not all of it. The next step is to look at what X does on VPX and not in the simulator, from this flight's log; no training before that.
* **Z4 HELD:** the script was held back too, and "both players lose half of their time on VPX" was partly our fault.
* **ZB or ZU missed:** the link is looked at again, from the log. No brain is flown before a link test holds.
* **Round X's simulator VXR** has a catch at the base of a LOWERED flipper, which VPX does not do. No brain is trained in it, whatever this round reads.

## 4. What this does NOT show
* One table, one brain, one evening. X is one of the seeds of its round, chosen before Round V.
* Z3 and Z4 set two jobs beside each other. What else differed between them (the evening, the rig's load) is in them as well.
* CANNOT is not "equal": 40 balls a side miss anything smaller than about a factor of 1.6.
* The stand-in is still not VPX. That it now loses datagrams shows that our gates would see THIS fault, not the next one.

## 5. The order
1. This file is committed before any code.
2. The module, the command, the stand-in's mode and both gates, sabotage-swept. Round W's gates stay green, and Round W's loop is shown to stick in `newest`.
3. One rig request (win32, 3,600 s). Keith approves it on the rig. It starts VPX.
4. The rows are read once, from the job's record, into section 6. The job prints a compact copy of its log's flippers and ball into its own log, as Round Y's second job did, so that no second job is needed. Nothing is moved after the read.

Nothing above this line is edited after the code exists.
## 6. The read (once, 2026-12-23)
**The job:** `gate-vpxloopzrun-0f2b6ed2-tqgxta` on Greener at 0f2b6ed21, status ok, 1,438 s, 25 of 25 checks; VPX 10.9.0 Beta, revision 7328 (01908a0fb). The play lasted 1,241 s, of which VPX stood paused for about 970.

| row | forecast | read | what was read |
|---|---|---|---|
| Z0 | 92 | HELD | unpaused at 5.8 s; median tick 11.7 ms |
| ZC | 93 | HELD | ask 0 answered in 0.18 s |
| ZA | 80 | **HELD** | the old way lost something in **20 of 20** pairs, the same thing each time: the left did not come UP |
| ZB | 88 | **HELD** | the new way lost something in **0 of 20** |
| ZU | 85 | **HELD** | no stretch UNASKED in 147 s of play |
| ZN | 80 | **MISSED** | NONE 3, SCRIPTED 4, X 3; ended: stuck in the lane |
| Z1, Z2, Z3, Z4, ZR | -- | NOT READ | ZN missed |
| ZT | 88 | HELD | 1,241 s |

**Words: TOO FEW BALLS WERE PLAYED TO ASK (NONE 3, SCRIPTED 4, X 3 per player; ended: stuck in the lane).**

**What is settled: THE LINK IS MENDED ON VPX.** Two datagrams sent together were one too many every time, and it was always the first, the left's, that was lost. One datagram that names everything lost nothing in 20, and in play no flipper stood up unasked. As first registered, ZA would have been MISSED here (STUCK 0 of 20): the amendment made before the code is what let the row see the fault. It also fits Round Y's YP: in its three pulses the right was UP already, so the left's datagram went alone and had nothing to be lost to.

**Why there were only ten balls: VPX was paused, and that was my mistake twice over.** Its log has three pauses after the start: from 246.0 to 592.1 s, from 596.7 to 1,204.2 s, and from 1,218.3 s to the end. In the source of the rig's own revision the game plays only while its window has the keyboard's focus (`IsPlaying`, src/core/player.h), and a change of focus is looked at when it happens (`OnFocusChanged`, src/core/player.cpp). A click on any other window pauses it; a click on VPX's lets it go on.
* Round W's register says that VPX's source "pauses the game on a key, not on lost focus". For this revision that is WRONG. Round W put the window behind the others without taking its focus, nobody clicked, and it had no pause; so its balls are not touched by this.
* I told Keith that they could go on using the computer. Doing so is the likely cause of the pauses. The P key would leave the same lines in the log, so the cause of each pause is not shown; that it was a pause is.
* The flag that switches the rule off (`s_ignoreWndFocus`) belongs to VPX's own test program. I found no setting and no command-line option for it.

**What the loop did wrong with a pause.** It took the last one for a ball that would not leave the lane: five presses of LaunchBall into a game that stood still, then `stuck in the lane`. And our script's clock runs on through a pause, so two balls were booked `limit` at 60 s which had been in play for 7.96 s (ball 8, X) and 0.31 s (ball 9, SCRIPTED) when the pause came. No row was read on them. The stand-in never pauses, so no gate could see either.

**Described, no row:** the eight balls without a pause: NONE 8.12, 10.25, 6.63 s; SCRIPTED 20.11, 22.65, 28.48 s; X 16.50, 26.07 s. No ball needed a rescue. Far too few to say anything about X and SCRIPTED.

**Next, with its own register:** the same flight again, by a loop that knows a pause: it holds its clocks while VPX is paused, does not count a ball that was in play when a pause came but plays it again, and presses nothing meanwhile; the stand-in learns to pause, and this round's loop must go wrong on it first. And the computer is best left alone for the length of the flight.
