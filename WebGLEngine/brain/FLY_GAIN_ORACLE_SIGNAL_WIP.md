# What at the turn tells the oracle's choice? A rule chosen on one set and tested on two fresh ones (registration)

**Registered 2026-12-10, before any code of this round exists.** Keith asked for it, the first of the two rounds
suggested after the oracle round (`brain/FLY_GAIN_ORACLE_WIP.md` section 7). That round found room: a perfect choice,
life by life, between the corrected tally as it is (BEFORE) and the fly's own direction at the corrected length (LEN)
homes about 0.08 a life above BEFORE. About 0.047 of that is more than a same-size swerve's luck (O1 BETTER on both
sets). It did not find a signal. The direction gate (`brain/FLY_GAIN_DIRECTION_GATE_WIP.md`) tried one, the tally's length
against the plain sum's. It was chosen after seeing 150 lives and judged on fresh ones, and it could not be told from
BEFORE. This round keeps the choosing and the judging apart *by procedure*: a rule is picked by a fixed search on one set
of lives, and tested on two others, all in one read.

**Seen before this was written:** the oracle and direction-gate rounds' registrations, results and code;
`brain/rl/turnTally.mjs` and `brain/rl/gatedDirTally.mjs`. No fly of this round has been flown, and no number in this note
comes from a scratch run.

## 1. The ways and what the fly holds at the turn
Two ways a life, g 2, tau 175, as in the oracle round: **BEFORE** (TurnTally BEFORE) and **LEN** (TurnTally LEN). Both
fly the same path to the turn. On the turn's tick (clock HOME_AT), from the BEFORE flight, before the tally is remade, four
numbers the fly holds are recorded:
* **lb**, the corrected tally's length;
* **lo**, the plain sum's length;
* **d**, the angle between the two, wrapped to [0, pi] (the angle LEN turns BEFORE's tally by);
* **r = lb / lo** (none when lo is 0).

A life that ends before the turn records none; every rule takes BEFORE there (and BEFORE and LEN are then the same life).

*Added 2026-12-10 while writing the code, before any flight of D, E1 or E2:* the numbers are recorded to six significant
figures, and the thresholds and rules read the recorded numbers. When lb or lo is 0, d is recorded as 0.

## 2. The rule, chosen by a fixed search on D
On **D**, every fly-life's gain LEN less BEFORE and its four numbers. The candidates, in this order:
1. always BEFORE; always LEN;
2. for each number in the order lb, lo, d, r, and each threshold t at the 5%, 10%, ..., 95% points of that number over all
   D fly-lives that have it (19), two rules: take LEN when the number is at least t, and take LEN when it is below t.

That is 2 + 4 x 19 x 2 = 154 rules. **The rule** is the one with the largest mean gain over all D fly-lives; a tie goes to
the earlier. The direction gate's rule (LEN when r is at most 1) is not a candidate as such, but r's thresholds lie around
it. No other rule is tried, and nothing is chosen by hand.

## 3. The flies and the lives
* The set-off round's 48 flies (`tools/ship/flyGainSetOff.mjs` ARMS and SEEDS), their committed weights.
* **D = mixedLives(800000000, 1200)**, **E1 = mixedLives(810000000, 1200)**, **E2 = mixedLives(820000000, 1200)**. No round
  has used these bases (main at v4944: 700000000 to 790000000 and the gates' 990000000).
* On E1 and E2, the rule's home for a fly-life is LEN's home where the rule takes LEN, else BEFORE's. A life's number is its
  mean over the 48 flies; the many-lives rule on each set (Student's t and a 99% bootstrap, a word needs both, and the same
  word on both sets).

## 4. The questions (alpha 0.01; the checks first)
* **R1, RULE less BEFORE**, on E1 and E2, against 0. Words: `THE RULE CHOSEN ON D HOMES BETTER THAN BEFORE ON FRESH LIVES`
  / `... WORSE THAN BEFORE ON FRESH LIVES` / `CANNOT BE TOLD`.
* **R2, RULE less LEN**, on E1 and E2, against 0. Words: `THE RULE CHOSEN ON D HOMES BETTER THAN LEN EVERYWHERE` / `...
  WORSE THAN LEN EVERYWHERE` / `CANNOT BE TOLD`.
* **The checks first:** every fly on all three sets once with its committed weights; a home in [0, 1] for every life both
  ways; the four numbers recorded on every life that reached the turn; HOMEP draw 1 flown again on D's first 50 lives, the
  same. If any fails, that is the first line, and nothing is weighed.
* **Described, not tested:** the rule (its number, side and threshold) and its mean gain on D; on each E set, RULE, LEN and
  ORACLE (the better of BEFORE and LEN) less BEFORE; **the share of the oracle's room the rule takes**, (RULE less BEFORE) /
  (ORACLE less BEFORE); the share of fly-lives where the rule takes LEN, and how often it agrees with ORACLE's choice where
  BEFORE and LEN differ; RULE less BEFORE on the LOW and HIGH halves by BEFORE's own home; and the best of the 154 rules
  on each E set, said as the ceiling of this family, not a result.

## 5. Expectations, written before the code
* R1 BETTER on both sets: 45; CANNOT: 45; WORSE: 10.
* R2 BETTER on both sets: 30; CANNOT: 50; WORSE: 20.
* The rule's number: lb 30, d 30, r 25, lo 10, a constant 5.
* The share of the oracle's room the rule takes, above a quarter on both E sets (described): 30.

## 6. What it would and would not mean
* **R1 BETTER** would say a number the fly holds at the turn carries some of the oracle's choice, and holds on fresh lives.
  **R2 BETTER** too would say the rule does better than always taking the fly's own direction. Neither says the rule is
  the best one, or that the fly uses it.
* **R1 CANNOT** would say none of these four numbers, cut at one threshold, tells the choice well enough to keep on fresh
  lives. Other numbers (the clock, the scene, the compass error the fly cannot see) are not asked; a rule on two numbers is
  not asked.
* The family's ceiling on E is said only to show how much a perfect pick among these 154 would gain; it was not chosen on
  D and is not a result.
* Of these flies in this scene; nothing here is of the animal.

## 7. The cost and the run (the gate never runs it)
144 jobs (48 flies on three sets), 1,200 lives two ways: about four to five hours on four cores, longer while escape round
27 trains beside it. `node tools/ship/takeFlyGainOracleSignal.mjs run [--jobs N]` writes
`brain/flyGainOracleSignalRound.jsonl`, committed byte for byte before `... read`. The command runs only jobs not yet in the
file, so a container restart mid-run is resumed, and said in the result. The verdict will be section 8, "The result".

## 8. The result (read once, 2026-12-11, from `brain/flyGainOracleSignalRound.jsonl` as committed unread at d3508378d; sha256 9dc61085...)
The checks held: 48 flies on D, E1 and E2 once each, their committed weights, a home for every life both ways and the four
numbers at every turn; HOMEP draw 1 the same twice. Two container restarts stopped the run, and it was stopped once more by
hand to raise it from two jobs at a time to four; each time it was resumed with the same command, which runs only the jobs
not yet in the file. The file was neither read nor committed until the last job was in.

**The rule, best of 154 on D:** LEN when lo is at least 82.8911 (its 10% point on D); its mean gain over BEFORE on D's
fly-lives +0.0185.

| question | E1 (mixed lives 810000000) | E2 (mixed lives 820000000) | word |
|---|---|---|---|
| R1 RULE less BEFORE | +0.0184, 99% [+0.0072, +0.0296], p 2.6e-5 | +0.0158, 99% [+0.0039, +0.0277], p 6.4e-4 | `THE RULE CHOSEN ON D HOMES BETTER THAN BEFORE ON FRESH LIVES` |
| R2 RULE less LEN | -0.0014, 99% [-0.0091, +0.0062], p 0.63 | +0.0032, 99% [-0.0052, +0.0118], p 0.33 | `CANNOT BE TOLD` |

Described (E1 / E2), each less BEFORE: RULE +0.0184 / +0.0158, LEN +0.0198 / +0.0126, ORACLE +0.0782 / +0.0761. The rule
takes 23.5% / 20.7% of the oracle's room. It takes LEN on 88.2% / 89.3% of fly-lives, and agrees with ORACLE on 54.3% /
55.8% of those where the two ways differ. RULE less BEFORE on the LOW half +0.0635 / +0.0529, on the HIGH half -0.0268 /
-0.0213. The family's best on each E set (not chosen on D, not a result): LEN when d is at least 0.114044, +0.0199 on E1;
LEN when lb is at least 88.8541, +0.0176 on E2.

**Against the expectations:** R1 BETTER (45): **came**; R1 CANNOT (45): **did not come**; R1 WORSE (10): **did not come**.
R2 CANNOT (50): **came**; R2 BETTER (30): **did not come**; R2 WORSE (20): **did not come**. The rule's number lo (10):
**came**; lb (30), d (30), r (25), a constant (5): **did not come**. The share above a quarter on both E sets (30,
described): **did not come** (23.5% and 20.7%).

**What it says.** R1 came BETTER, but section 6 read R1 BETTER only together with R2: the rule chosen on D is "LEN unless
the tally on the way out is short", which takes LEN on nearly nine lives in ten, and R2 says it cannot be told from taking
LEN on every life. So the gain over BEFORE is LEN's own gain, which the oracle round had already measured (+0.018 / +0.011
there). None of the four numbers the fly holds at the turn, cut at one threshold, finds the oracle's choice: the rule agrees
with the oracle on about 55% of the lives where the choice matters, little better than a coin, and takes about a fifth of
its room. **Read after seeing the numbers, and not tested:**
* The family's ceiling is no help either: the best of the 154 rules on each fresh set, picked after seeing it, gains +0.020
  and +0.018, about LEN's level, against the oracle's +0.078 and +0.076. The room the oracle round found is not in these
  four numbers at one cut.
* The rule's cost and help split as the direction gate's did: it helps the poorly homed half (+0.06) and costs the well
  homed half (-0.02 to -0.03).
* Section 6 names what was not asked: other numbers (the clock, the scene, the compass error the fly cannot see), and rules
  on two numbers. If the oracle's choice is to be found, it is there or nowhere these flies can reach.
Of these flies in this scene; nothing here is of the animal.

**Added 2026-12-23, after `brain/FLY_GAIN_EVEN_CUT_WIP.md` was read (its section 8).** R1 and R2 are over all lives and stand. The
described halves are cut on BEFORE and hold a difference from BEFORE, so "helps the poorly homed half and costs the well homed" is
mostly the cut's and should not be read as a finding about those lives. The words above stay as they were read.
