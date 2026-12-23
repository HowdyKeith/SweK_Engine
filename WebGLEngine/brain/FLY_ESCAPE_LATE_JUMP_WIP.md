# What keeps training from the late jump: where it starts, or what it is shown? (registration)

**Registered 2026-12-23, before any code of this round exists and before any of its draws has been trained.** Escape round 34 of
this series, the row `fly-escape-late-jump`. Keith asked for it among the five rounds suggested on 2026-12-22.

**A correction first.** I had put this round to Keith as "give the fly an input for how fast a strike is approaching". The circuit
already has one: its LC4 cells are told the looming rate (the size's change a tick) and its LPLC2 cells the size, in every round
since round 5. So "give it looming" would have been no change. What is asked here instead came from looking.

## 1. What was looked at before this was written
* **Round 23's 48 committed scores, sorted.** They are two groups, not one: 24 between 0.920 and 0.927 and 24 between 0.943 and
  0.959, with nothing between 0.927 and 0.943. The first is what the untrained fly, the reflex, does (0.918). The mean that rounds
  26 and 33 quoted for where trained flies jump (8.9 cells) is a mean over both groups.
* **Hand rules on 100 scratch lives** (81000001 + 7919 k, no round's): jump at a strike's time to contact and the score is the
  model's (0.9555 at the best of nine cuts, the model fly 0.9552 there); jump at the size's end (2.35 cells), 0.9545.
* **Scratch trainings, round 23's circuit, scene and recipe, on draws 9001 to 9004** (none is a round's), audited on the 200 audit
  lives: **without the reflex start** 0.9555, 0.7752, 0.9561, 0.9568; **told the time to contact in place of the looming rate,
  with the reflex start** 0.9549, 0.9562, 0.9558, 0.9222; **both** 0.9571, 0.7680, 0.9577, 0.9559. The trainings that started at
  the reflex sat at a return of 0.926 for half the training or more before they left it, or never did.

## 2. The arms (48 fresh draws each, 3501 to 3548, the same draws in all three)
All three are round 23's: round 5's real escape circuit (454 weights), the take-off scene, round 3's recipe, the 200 audit lives.
* **NOSTART**: the reflex start is left out. The fly begins as its random network.
* **NEAR**: the reflex start as in round 23; each LC4 cell is told **the time to contact** in place of the looming rate.
* **BOTH**: NEAR's input and no reflex start.

**The new number** is an option of the scene, `near: true`, off by default: one more number at the end of the observation, 2 x (the
size's change this tick) / (the size), through the same noise draw as the looming rate, held to [-1, 1], 0 when the looming rate is.
For a small mover coming straight in it is 2 over the ticks left before contact. It draws nothing new, so the rest of the
observation is the same to the bit. The LC4 cell of the animal encodes angular velocity, not this: it is a number given to the
circuit to ask what training does with it, not a claim about the cell.

## 3. The questions (alpha 0.01 each; the checks first)
* **S1, S2, S3**: each arm's 48 audit scores against round 23's 48 committed ones, the exact rank-sum test. **S1** NOSTART:
  `WITHOUT THE REFLEX START, TRAINING FINDS A BETTER TAKE-OFF FLY THAN ROUND 23'S` / `WITHOUT THE REFLEX START, TRAINING FINDS A
  WORSE TAKE-OFF FLY THAN ROUND 23'S` / `WITHOUT THE REFLEX START, TRAINING CANNOT BE TOLD APART FROM ROUND 23'S`. **S2** NEAR:
  the same three with `GIVEN THE TIME TO CONTACT`. **S3** BOTH: the same three with `GIVEN THE TIME TO CONTACT AND NO REFLEX
  START`.
* **M1, M2, M3**: each arm's 48 against the model fly's committed 0.9587, the exact sign test: `... THE TRAINED ESCAPE CIRCUIT
  ESCAPES BETTER THAN THE PUBLISHED GIANT FIBER MODEL` / `WORSE THAN` / `CANNOT BE TOLD APART FROM`.
* **The checks**: every arm and draw once, whole, with the registered recipe, wiring, scene and weights that hash; draw 3501 of each
  arm trained a second time, the same to the bit; round 23's file as committed and passing its own checks.
* **Described, not tested**: how many of each arm's flies are LOST (below 0.90), EARLY (0.90 to 0.935) and LATE (0.935 and above),
  beside round 23's 0, 24 and 24; the mean distance of a strike jump over each group's flies, flown again on the audit lives.

## 4. Expectations, written before the code
* S1 BETTER 70, CANNOT 28, WORSE 2. S2 BETTER 45, CANNOT 53, WORSE 2. S3 BETTER 72, CANNOT 26, WORSE 2.
* M1 WORSE 94, CANNOT 5, BETTER 1. M2 the same. M3 WORSE 88, CANNOT 10, BETTER 2.
* Described: LOST flies in NOSTART and BOTH (6 to 18 of 48 in each) and none in NEAR: 75.

## 5. What it would and would not mean
* **S1 BETTER** would say the hand-written start is what holds half of round 23's flies at the early jump, and that training finds
  the late one more often without it, at whatever price in LOST flies the described counts show.
* **S2 BETTER** would say it is what the fly is told: with a number that keeps growing until contact, training leaves the reflex.
* Three arms at 0.01 each give about a 3 in 100 chance that some S word comes by luck alone; the six words are not independent.
* None of it is of the animal. A rank-sum against a two-group sample weighs the whole order of the scores, LOST flies included.

## 6. The cost and the run (the gate never runs it)
144 trainings and 3 rechecks at about 2.5 minutes: about 6 core-hours. `node tools/ship/takeFlyEscapeLateJump.mjs run [--jobs N]`
writes `brain/flyEscapeLateJumpRound.jsonl`, committed whole before `... read`. A resumed run is said in the result. The verdict
will be section 7, "The result".
