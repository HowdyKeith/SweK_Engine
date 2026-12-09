# The fly escapes: where the published Giant Fiber model's lead comes from (registration)

**Registered 2026-12-09, before any code of this round exists.** Escape round 26 of this series. Keith asked for the round I
suggested after takeoff-long (`brain/FLY_ESCAPE_TAKEOFF_LONG_WIP.md` section 7): two recipes have now trained the real
escape circuit in the take-off scene, and neither reached the model fly (round 19's gfFly at 1.2 mV and 10 ms).

**Changed from the suggestion, said here:** I suggested two parts, starting training from the model's own settings, and
describing when trained flies jump. The first cannot be done as said. The model fly is a hand-written rule (a membrane
potential from the looming angle and its rate, a threshold, a jump held until the mover is gone), not weights of this
circuit, so there is no setting of the circuit to start from. This round is the second part only, made into tests.

**Seen before this was written:** rounds 23 and 24's registrations, results and committed records; `gfFly`
(`tools/ship/flyEscapeGfModel.mjs`); the take-off scene (`brain/rl/escapeEnv.mjs`: a fly that asks to be away jumps, is
away at least AWAY = 8 ticks, and a strike gives it up while it is away); the round factory's audit score. In this scene a
fly not caught scores 0.5 plus half its share of ticks fed. No trained fly of either round was caught, so the model's lead
(0.9587 against means of 0.9386 and 0.9338) is ticks spent away. No number in this note comes from a run of this round.

## 1. What is measured
Each fly is flown on its lives in the take-off scene, and each tick is put in one of three kinds by the mover in sight at
the start of the tick: **strike**, **pass**, or **none** (no mover). For each kind:
* the ticks the fly is away;
* the jumps (a tick on which it goes from not away to away);
* for strikes, the mover's distance from the fly on the tick of each jump.

A fly's numbers are its means per life. The loop that measures them is the factory's audit loop with the counting added;
its scores are the audit score's, to the bit (the gate holds it to that).

**The flies:** round 23's 48 trained flies (draws 1001 to 1048) and round 24's 48 (draws 1301 to 1348), from their
committed weights; the model fly; the reflex, described beside them.

**The lives:** 400 fresh lives, 3000001 + 7919 k for k = 0 to 399. None is an audit life (900001 + 7919 k, k below 200).

## 2. The questions (each read ONCE from the committed records; alpha 0.01 each, two-sided, exact sign test of the flies' means against the model's mean; a tie counted against the claim)
Three questions, each asked on round 23's flies and on round 24's; a word needs the same word on both, as in the many-lives
rule. No correction across the three.
* **K1, away on strikes:** words `THE TRAINED FLIES ARE AWAY LONGER THAN THE MODEL ON STRIKES` / `... SHORTER THAN THE MODEL
  ON STRIKES` / `CANNOT BE TOLD`.
* **K2, away on passes:** the same words, `ON PASSES`.
* **K3, away with no mover:** the same words, `WITH NO MOVER`.
* **The largest part** (a reading, not a test): of the mean gap in ticks away between all 96 trained flies and the model,
  the share in each kind, and which is largest.
* **The checks first:** both rounds' results files as committed (their pinned hashes); each of the 96 flies flown once,
  from its committed weights; the model and the reflex once; each fly's audit score in this loop on the audit lives equal
  to its committed score (three flies, the model and the reflex); a home of every life; the recheck (round 24's draw 1301
  flown twice) the same. A failure is the first line, and nothing is weighed.
* **Described, not tested:** each kind's away ticks and jumps for each round's flies, the model and the reflex; jumps per
  strike and per pass; the mean distance at a strike jump; the score on these lives.

## 3. Expectations, written before the code
* K1 LONGER on both: 55. SHORTER: 15. CANNOT: 30.
* K2 LONGER on both: 60.
* K3 LONGER on both: 45.
* The largest part: passes 45, strikes 35, no mover 20.
* Described: the model jumps at a nearer strike than the trained flies: 65.

## 4. What it would and would not mean
* **Passes the largest part** would say the trained circuit's cost is false alarms: it jumps from movers that were never
  coming, where the model's threshold on the looming angle lets them go by.
* **Strikes the largest part, the model jumping nearer** would say the model waits, and the circuit leaves early and
  stays away for it.
* **No mover the largest part** would say the circuit lands late, asking to stay away after the mover is gone.
* None says why training does not find the model's way, or anything of the animal. Of this circuit in this scene.

## 5. The cost and the run (the gate never runs it)
98 flights of 400 lives each, a few seconds each: minutes. `node tools/ship/takeFlyEscapeModelJump.mjs run` writes
`brain/flyEscapeModelJumpRound.jsonl`, committed byte for byte before `... read`. The verdict will be section 6, "The
result".
