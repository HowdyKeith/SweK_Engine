# The fly escapes, round 12: the fish's circuit with memory, asked properly (registration)

**Registered 2026-12-03, before any code of this round exists.** Keith, of the older backlog rows: "Let's do ... the 2 older
rows still open"; the row is the escape line's "the fish's circuit with memory, asked properly" (backlog, after round 6).

Round 4 (`brain/FLY_ESCAPE_MEMORY_WIP.md`, section 8) gave four arms memory between ticks (a unit's activity at the end of a
tick carried, by half, into the next; `brain/rl/carryCircuit.mjs`). Memory could not be told from none and leaned worse. **Seen
after the reading, and not registered there:** the fish's circuit was the one arm not lower with memory (0.7497 against its
round 3 self's 0.7410; 10 of 16 above), and with memory it ranked above each other arm (against FLY p 0.015). Three
comparisons chosen after looking, on 16 draws. **This round asks the two of them that matter, registered, on draws nothing has
trained.**

## 1. What is the same
Round 4's, to the number (`tools/ship/flyEscape.mjs`'s `makeEscapeRound` with round 3's cfg): the environment, the reflex
start (the fly is half the reflex plus its network, the output layer at zero), the report "return", the trainer with fresh
episodes each iteration and a battery of 200, `maxSteps 160, iters 150, pop 96, sigma 0.14, lr 0.05, trainEps 8`, the 200
audit episodes, the floors, the arms' circuits and weight counts (FISH 664, FLY 824; memory adds no weight). With memory, as
round 4; without, as round 3.

## 2. The draws and the trainings
**Draws 301 to 332** (32), none trained by any escape round (rounds 1 to 11 used 1 to 208). Three trainings a draw:
**FISH with memory, FISH without, FLY with memory** -- 96 trainings. The same draw seeds the same start and the same
trainer stream with and without memory (memory adds no weight), so FISH's two are a pair.

## 3. The questions (each read ONCE from the committed records; alpha 0.01, two-sided, a tie counted against the claim)
* **F1, memory for the fish's circuit**: FISH with memory against FISH without, the same draw -- the exact sign test over the
  32 pairs. Words: `MEMORY HELPS THE FISH'S CIRCUIT ESCAPE` / `MEMORY HURTS THE FISH'S CIRCUIT` /
  `MEMORY CANNOT BE TOLD APART FROM NONE FOR THE FISH'S CIRCUIT`.
* **F2, the fish's circuit against the fly's, both with memory**: the exact rank-sum, 32 against 32 (the escape rounds' T1).
  Words: `WITH MEMORY THE FISH'S CIRCUIT ESCAPES BETTER THAN THE FLY'S` / `... WORSE THAN THE FLY'S` /
  `WITH MEMORY THE FISH'S CIRCUIT CANNOT BE TOLD APART FROM THE FLY'S`.
* **The checks first** (round 4's for these records: each training once, this round's recipe, weight counts and wiring, a
  history, the registered floors, the untrained fly of every arm the reflex to the bit; FISH draw 301 with memory trained a
  second time, the same); a failure is the first line and the reading is not weighed.
* **Described, not tested**: each arm's mean, median and sd; how many end below the reflex (0.6465); the share of draws
  that end below 0.72 (round 6's mark of a failed training); lives, time fed, strikes that catch.

## 4. Expectations, written before the code
F1 BETTER: 25 (round 4's 10 of 16 is no lean at all). F1 WORSE: 10. F2 BETTER: 60 (round 4: 0.7497 against 0.7134, p 0.015
on 16 a side; with 32 a side the same gap would be told). Round 4's FLY with memory had three draws below the reflex and an sd
of 0.053 against FISH's 0.010: **if F2 comes BETTER I expect it to be FLY's failed trainings more than FISH's best ones**, and
the described medians and failures will say which.

## 5. What it would and would not mean
F2 BETTER would say that with memory, the fish's 664-weight circuit trains to a surer escape than the fly's 824-weight one
from the same start -- of these circuits in this model, not of the animals. F1 CANNOT BE TOLD would say round 4's lean was
the size of 16 draws' chance. Neither would say memory is how either animal escapes. Nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
96 trainings; round 6 took 64.7 minutes for 96, four at a time. `node tools/ship/takeFlyEscapeFishMemory.mjs run
[--jobs N]` -> `brain/flyEscapeFishMemoryRound.jsonl`, committed byte for byte before `... read`. The verdict will be
section 7, "The result".

## 7. The result (read once, 2026-12-03, from `brain/flyEscapeFishMemoryRound.jsonl` as committed unread at 9df8c7a54)
The checks hold: 96 trainings each once and whole, round 3's recipe, each arm's weights and wiring, FISH+mem draw 301 the
same twice, both floors the registration's (the reflex 0.6465 with and without memory) and every untrained fly the reflex.
99 records, sha256 547392b1fddaed67..., one start, 79.2 minutes, no restart.

* **F1: MEMORY CANNOT BE TOLD APART FROM NONE FOR THE FISH'S CIRCUIT** -- 17 draws above, 15 below, 0 equal; exact two-sided
  p 0.86. The mean gain is +0.0024 (FISH+mem 0.7460, FISH 0.7436).
* **F2: WITH MEMORY THE FISH'S CIRCUIT ESCAPES BETTER THAN THE FLY'S** -- FISH's ranks sum to 1329 on a middle of 1040, no
  ties; exact two-sided p 6.3e-5.

Described, not tested (group: mean, median, sd, least, most; below the reflex; below 0.72):
FISH+mem 0.7460, 0.7475, 0.0099, 0.7230, 0.7618; 0; 0. FISH 0.7436, 0.7418, 0.0126, 0.7129, 0.7652; 0; 1.
FLY+mem 0.7020, 0.7325, 0.0642, 0.5558, 0.7584; 7; 11. FLY+mem lives 187.9 of 200 and is caught by 0.027 of strikes, the fish's
circuits 193.5 and 193.8 and 0.015 and 0.014.

**The expectations, against what came.** F1 BETTER (25) did not come; F1 WORSE (10) did not come; F1 came CANNOT. F2 BETTER
(60) came. **Was it FLY's failed trainings more than FISH's best ones?** Mostly, not wholly. FISH+mem has no failed training
and FLY+mem has 11 of 32 (7 of them below the reflex: draws 304, 306, 308, 313, 314, 323, 326), so the means are 0.044 apart
and the medians only 0.015. But the gap does not vanish without the failures: only 5 of FLY's 32 draws score above FISH+mem's
median, and FLY's 21 draws at 0.72 or more average 0.7399 against FISH+mem's 0.7460 (a rank-sum on those 21, chosen after the
reading and not registered, gives p 0.04 -- not told at the registered 0.01, and only a description).

**What it means.** Round 4's lean for memory (10 of 16) was the size of 16 draws' chance: on 32 new draws memory neither
helps nor hurts the fish's circuit. Round 4's F2 (p 0.015 on 16 a side) is told on 32 a side: with memory, the fish's
664-weight circuit trains to a surer escape than the fly's 824-weight one from the same start, and the larger part of that
is that the fly's circuit sometimes fails to train at all.

**What it does not mean.** It is of these circuits in this model and this trainer, not of the animals. It does not say
memory is how either animal escapes, nor that the fish's wiring is better in any sense beyond training more surely here.
Why the fly's circuit fails a third of its trainings is unread.
