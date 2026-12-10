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
