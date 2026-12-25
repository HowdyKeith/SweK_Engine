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

## 7. The result (read once, 2026-12-10, from `brain/flyGainOracleRound.jsonl` as committed unread at f7754a7ec; sha256 ad4e5de6...)
The checks held: 48 flies on both sets once each, their committed weights, a home for every life three ways (BEFORE, LEN,
MIRROR); HOMEP draw 1 the same twice. Three container restarts stopped the run; each time it was resumed with the same
command, which runs only the jobs not yet in the file. The file was neither read nor committed until the last job was in.

| question | H1 (mixed lives 780000000) | H2 (mixed lives 790000000) | word |
|---|---|---|---|
| O1 ORACLE less NULL | +0.0464, 99% [+0.0343, +0.0587], p 5.1e-22 | +0.0482, 99% [+0.0372, +0.0593], p 9.9e-28 | `CHOOSING THE FLY'S OWN DIRECTION AT THE TURN COULD GAIN MORE THAN A SWERVE OF THE SAME SIZE` |
| O2 ORACLE less BEFORE less 0.02 | +0.0613, 99% [+0.0523, +0.0710], p 5.7e-57 | +0.0585, 99% [+0.0498, +0.0677], p 6.7e-57 | `A PERFECT CHOICE BETWEEN THE CORRECTED DIRECTION AND THE FLY'S OWN COULD GAIN MORE THAN 0.02 A LIFE` |

Described, each less BEFORE (H1 / H2): LEN +0.0179 / +0.0106; MIRROR -0.0760 / -0.0838; ORACLE +0.0813 / +0.0785; NULL
+0.0349 / +0.0303. Fly-lives above / level / below BEFORE: LEN 52.9 / 2.6 / 44.5% and 52.6 / 3.0 / 44.3%; MIRROR 32.4 / 3.6
/ 64.1% and 30.6 / 3.8 / 65.6%. ORACLE less BEFORE on the poorly homed half +0.1213 / +0.1202, on the well homed half
+0.0413 / +0.0367.

**Against the expectations:** O1 BETTER (70): **came**. O2 BETTER (80): **came**. MIRROR below LEN (75, described):
**came** (-0.076 and -0.084 against +0.018 and +0.011).

**What it says.** Section 5's third case: there is room, and it is not all luck. A perfect choice, each life, between the
fly's own direction and the corrected one would home about 0.08 a life better than BEFORE, on both sets. Choosing between
BEFORE and a swerve of the same size the wrong way (the mirror) gains about 0.03 by luck alone, so about 0.047 a life is
information that the corrected direction carries on some lives and not on others. LEN, taken on every life, keeps only
0.011 to 0.018 of it. **Read after seeing the numbers, and not tested:**
* The mirror is a worse way than LEN, not just a different one (it homes below BEFORE on about two lives in three, LEN
  above on about half), so the luck it measures may be smaller than the luck between two ways as close as BEFORE and LEN.
  O1 is then an upper bound on the information, not its size; section 5 said as much of the angle.
* The room is largest on the poorly homed half (+0.12) but not small on the well homed half (+0.04). The direction gate's
  tally-length signal kept about half the help and cut about 40% of the cost; it was not tracking this choice.
It does not find the signal. The next round would look for what, at the turn, predicts the oracle's choice. Of these flies
in this scene; nothing here is of the animal.

**Added 2026-12-23, after `brain/FLY_GAIN_EVEN_CUT_WIP.md` was read (its section 8).** O1 and O2 are over all lives and stand. The
described halves are cut on BEFORE and hold a difference from BEFORE. Cut on LEN they turn round (LOW +0.057 HIGH +0.105 on H1,
+0.059 and +0.098 on H2); on the mean of the two they are +0.097 and +0.066, +0.095 and +0.062. So the oracle's room is somewhat
larger on the poorly homed half, not three times as large. The words above stay as they were read.
