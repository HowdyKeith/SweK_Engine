# The fly escapes, round 19: the Giant Fiber model where the decision is near contact (registration)

**Registered 2026-12-05, before any of this round's code is committed.** Keith, of the rounds suggested after v4938: "...
and also 4 and 5"; this is 5, the backlog row `fly-escape-gf-near` (round 14, `brain/FLY_ESCAPE_GF_MODEL_WIP.md` section 8:
in the walking scene the model jumps too late, because the scene needs the decision at under 9 degrees, where the model is
flat).

## 1. The take-off scene
`brain/rl/escapeEnv.mjs` gains an option, off by default, `takeoff: true`. The fly does not walk. Above 0 it **jumps**:
from that tick it is away, meaning out of reach, not feeding and not at its food, and a strike gives it up, as a strike gives
up a fly in its room. It stays away **AWAY = 8 ticks**, then lands back at its food on the first tick after that on which it
does not ask to be away. Obs[8] (in the room) reads 1 while it is away, and obs[9] (at the food) reads 0. Everything else is
the walking scene's: the yard, the movers, their speeds and paths, the observation, the reward.
**Said plainly**:
* A jump takes the tick it is made: no take-off latency beyond the tick. The animal's short-mode take-off is a few
  milliseconds; at the ticks below that is under one tick.
* AWAY is invented. It is the cost of a jump, and without one, jumping at everything would cost nothing, because a strike
  gives up at once.
* The scene still has no length of a tick, so the model fly's tick length is chosen with its threshold, as in round 14.
* The movers' half-size over speed is 0.86 to 1.5 ticks: 9 to 120 ms over the grid's ticks, which covers the paper's 10 to
  80 ms.

## 2. What was measured before this note (scratch code; 100 scratch lives at 81000001 + 7919 k, never a round's)
In the take-off scene:
* freeze 0.2277, hide 0.5000, flee everything 0.6317, **the reflex 0.9178** (no strike caught, 12 of 215 passes fled, fed
  0.836).
* **Round 14's model fly** at its best threshold for each tick: 5 ms 0.9179; 10 ms 0.9561 (1.25 mV); 20 ms 0.9549 (1.5);
  40 ms 0.9554 (1.05); 80 ms 0.9547 (1.05). At 10 ms and longer, with thresholds of 1.0 to 1.5 mV: no strike caught, about 5%
  of passes fled, fed 0.91.
* It beats the reflex here by feeding while a strike approaches. It jumps late, at 2 to 3 cells, where a pass (which misses
  by 3 to 6) never comes. The reflex jumps at first sight, so the strike ends sooner, the next mover comes sooner, and there
  are more jumps.
* Above about 1.5 mV the fly never jumps: the observation's size stops at 28.6 degrees, where the model's potential is about
  1.5 mV.

## 3. The fly, the grid, the lives, the choice (round 14's, in the take-off scene)
* **The fly**: round 14's (`tools/ship/flyEscapeGfModel.mjs` gfFly), unchanged: the paper's potential from the observation,
  a latched jump at the threshold until that mover is gone.
* **The grid**: thresholds 0.05 to 2.00 mV by 0.05, and ticks of 5, 10, 20, 40 and 80 ms: 200 flies.
* **TRIAL**: 200 lives at 62000001 + 7919 k. **TEST**: 400 lives at 72000001 + 7919 k. They are disjoint from each other,
  from round 14's, from the audit's and from every trainer's (the escape scene salts its seed; this is not the compass
  scene, so the mixed-lives rule does not apply).
* **The choice**: the highest TRIAL mean; on a tie the shorter tick, then the lower threshold. It is scored once on TEST
  beside the reflex and fleeing everything, the same 400 lives each, all in the take-off scene.

## 4. The questions (read ONCE from the committed records; alpha 0.01, two-sided, exact; a tie counted against the claim)
* **G1**: the chosen fly against the reflex, per TEST life, the sign test of the returns. Words:
  `IN THE TAKE-OFF SCENE THE PUBLISHED GIANT FIBER MODEL ESCAPES BETTER THAN THE REFLEX` / `... WORSE THAN THE REFLEX` /
  `IN THE TAKE-OFF SCENE THE PUBLISHED GIANT FIBER MODEL CANNOT BE TOLD APART FROM THE REFLEX`.
* **G2**: the chosen fly against fleeing everything, the same way. Words: `... BETTER THAN FLEEING FROM EVERYTHING` /
  `... WORSE THAN FLEEING FROM EVERYTHING` / `... CANNOT BE TOLD APART FROM FLEEING FROM EVERYTHING`.
* **The checks first**: the grid whole and once; three trial scores recomputed; the choice the rule's; three flies on the
  400 test lives; the reflex's again. A failure is the first line, and nothing is weighed.
* **Described, not tested**: the chosen threshold and tick, and whether either is at the grid's edge; each fly's strikes
  caught, passes fled, share of time fed and number of strikes; the grid's best trial score at each tick; the potential a
  strike gives the model at 4, 3, 2.5 and 2 cells.

## 5. Expectations, written before the code
* G1 BETTER: 85. G1 CANNOT: 12. G1 WORSE: 3.
* G2 BETTER: 97.
* The chosen threshold between 0.9 and 1.6 mV: 80.
* The chosen tick 10 ms or longer: 90.

## 6. What it would and would not mean
G1 BETTER would say that where the decision can wait until near contact, as with a take-off, the paper's sub-threshold
potential with one threshold makes a better trigger in this scene than the steady-bearing reflex. The reason I expect is
that a pass never comes close enough to reach the threshold. Together with round 14 it would say the model's trouble there
was the walk, not the model. It would not say the animal's take-off works so: the scene's jump, its AWAY and its movers are
invented, and the model has no spatial term. Of this model in this scene; nothing here is of the animal.

## 7. The cost and the run (the gate never runs it)
No training. 200 grid flies on 200 lives, then three flies on 400: seconds.
`node tools/ship/takeFlyEscapeGfNear.mjs run` writes `brain/flyEscapeGfNearRound.jsonl`, which is committed byte for byte
before `... read`. The verdict will be section 8, "The result".
