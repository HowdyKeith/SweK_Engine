# How much could any choice at the turn gain? An oracle ceiling for the corrected direction (registration)

**Registered 2026-12-09, before any code of this round exists.** Keith asked for the round I suggested after the
direction-gate round (`brain/FLY_GAIN_DIRECTION_GATE_WIP.md` section 7). That round's rule chose, at the turn, between the
corrected tally as it is (BEFORE) and the fly's own direction at the corrected length (LEN). It took about 40% of the cost off
the well homed half and about as much of the help off the poorly homed half, and could not be told from BEFORE. Before
looking for a better signal, this round asks how much any rule choosing between those two could gain at all.

**Seen before this was written:** the direction-gate round's registration, result and code; `brain/rl/turnTally.mjs`
(every way flies the same path to the turn; on the tick whose clock reads HOME_AT the tally is remade and g is 0 after);
LEN is BEFORE's tally turned onto the plain sum's direction, at BEFORE's length. No fly of this round has been flown, and no
number in this note comes from a scratch run.

## 1. The ways, the oracle and the control
Three ways a life, g 2, tau 175, as in the direction-gate round:
* **BEFORE**: TurnTally BEFORE.
* **LEN**: TurnTally LEN. At the turn, BEFORE's tally turned by the angle d from its own direction to the plain sum's.
* **MIRROR** (new, `brain/rl/mirrorTally.mjs`): at the turn, BEFORE's tally turned by -d, the same angle the other way. Its
  length is BEFORE's. It is a change of the same size as LEN's that carries no information from the fly's own path.

For each fly and life:
* **ORACLE** = the better of BEFORE's and LEN's homes.
* **NULL** = the better of BEFORE's and MIRROR's homes.

ORACLE is a ceiling: no rule that chooses between BEFORE and LEN at the turn can do better on that life. But part of any
such ceiling is luck. After the turn two ways part, and whichever happens to land nearer home is taken. NULL measures that
luck for a change of the same size that knows nothing.

## 2. The flies and the lives
* The set-off round's 48 flies (`tools/ship/flyGainSetOff.mjs` ARMS and SEEDS), their committed weights.
* **H1 = mixedLives(780000000, 1200)** and **H2 = mixedLives(790000000, 1200)**. No round on any branch has used these bases.
  They are disjoint from every set read (700000000 to 770000000, and the gates' own 990000000).
* A life's number is its mean over the 48 flies; the many-lives rule on each set (Student's t and a 99% bootstrap, a word
  needs both, and the same word on both sets).

## 3. The questions (alpha 0.01; the checks first)
* **O1, ORACLE less NULL**, against 0. Words: `CHOOSING THE FLY'S OWN DIRECTION AT THE TURN COULD GAIN MORE THAN A SWERVE OF
  THE SAME SIZE` / `... LESS THAN A SWERVE OF THE SAME SIZE` / `CANNOT BE TOLD`.
* **O2, ORACLE less BEFORE**, against a bar of 0.02 a life (the many-lives rule on ORACLE less BEFORE less 0.02). Words:
  `A PERFECT CHOICE BETWEEN THE CORRECTED DIRECTION AND THE FLY'S OWN COULD GAIN MORE THAN 0.02 A LIFE` / `... LESS THAN 0.02
  A LIFE` / `CANNOT BE TOLD`. The bar is about twice the direction gate's best set (+0.0107 on G2), stated here, not fitted.
* **The checks first:** every fly on both sets once with its committed weights; a home in [0, 1] for every life all three
  ways; HOMEP draw 1 flown again on H1's first 50 lives, the same. If any fails, that is the first line, and nothing is weighed.
* **Described, not tested**, on each set: LEN less BEFORE and MIRROR less BEFORE; NULL less BEFORE; the share of fly-lives
  where LEN beats BEFORE, ties it, or loses, and the same for MIRROR; ORACLE less BEFORE on the LOW and HIGH halves by
  BEFORE's own home.

## 4. Expectations, written before the code
* O1 BETTER on both sets: 70.
* O2 above the bar (BETTER) on both sets: 80.
* MIRROR less BEFORE below LEN less BEFORE on both sets (described): 75.

## 5. What it would and would not mean
* **O2 below the bar** would end the search for a turn-time signal for this choice: even a perfect rule gains little.
* **O1 CANNOT or WORSE** would say most of any ceiling is the luck of parting ways. A rule using the fly's own direction would
  then be choosing among coin flips, and the search should stop there too.
* **O1 BETTER and O2 above the bar** would say there is room, and that it is not all luck. It would not find the signal; the
  next round would look for what at the turn predicts ORACLE's choice. Part of the gap could still be luck that grows with
  the angle between the ways in some way the mirror does not copy; that is said, not tested.
* Of these flies in this scene; nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
96 jobs (48 flies on two sets), 1,200 lives three ways: about four hours on four cores, less on two while escape round 25 of
the other series trains. `node tools/ship/takeFlyGainOracle.mjs run [--jobs N]` writes `brain/flyGainOracleRound.jsonl`,
which is committed byte for byte before `... read`. The command runs only jobs not yet in the file, so a container restart
mid-run is resumed, and said in the result. The verdict will be section 7, "The result".
