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

## 7. The result (read once, 2026-12-23, from `brain/flyEscapeLateJumpRound.jsonl` as committed unread at 97f63b45f; sha256 eeafdf8dd9cb...)
The checks held: round 23's file as committed and passing its checks, 48 draws trained three ways each once and whole, and draw
3501 of each arm the same twice. The run was at 2 jobs and was stopped once, at 29 of its 147 records, by a restart of the
container; it was started again with the same command, which ran only the missing 118 (132.1 minutes). The part file was whole and
was not read.

* **S1, NOSTART**: the ranks sum to 2829.5 (the middle is 2328), 1 tie; exact two-sided p 1.893e-4.
  `WITHOUT THE REFLEX START, TRAINING FINDS A BETTER TAKE-OFF FLY THAN ROUND 23'S`
* **S2, NEAR**: 2362.5, 1 tie; p 0.807. `GIVEN THE TIME TO CONTACT, TRAINING CANNOT BE TOLD APART FROM ROUND 23'S`
* **S3, BOTH**: 2881, no tie; p 3.428e-5.
  `GIVEN THE TIME TO CONTACT AND NO REFLEX START, TRAINING FINDS A BETTER TAKE-OFF FLY THAN ROUND 23'S`
* **M1, M2, M3**: 3, 1 and 0 of 48 above the model fly's 0.9587, the rest below; p 1.3e-10, 3.5e-13, 7.1e-15.
  `WITHOUT THE REFLEX START, THE TRAINED ESCAPE CIRCUIT ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL`
  `GIVEN THE TIME TO CONTACT, THE TRAINED ESCAPE CIRCUIT ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL`
  `GIVEN THE TIME TO CONTACT AND NO REFLEX START, THE TRAINED ESCAPE CIRCUIT ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL`

**Described, not tested** (flown again on the 200 audit lives, every score the same to the bit):

| | mean | median | LOST | EARLY | LATE | a LATE fly's strike jump |
|---|---|---|---|---|---|---|
| round 23 | 0.9386 | 0.9353 | 0 | 24 | 24 | 4.39 cells |
| NOSTART | 0.8744 | 0.9558 | 10 | 0 | 38 | 3.02 cells |
| NEAR | 0.9372 | 0.9268 | 0 | 27 | 21 | 3.99 cells |
| BOTH | 0.8710 | 0.9567 | 11 | 0 | 37 | 2.47 cells |

**Against the expectations:** S1 BETTER (70): **came**. S2 CANNOT (53): **came**. S3 BETTER (72): **came**. M1 WORSE (94): **came**.
M2 WORSE (94): **came**. M3 WORSE (88): **came**. LOST flies in NOSTART and BOTH, 6 to 18 in each, and none in NEAR (75): **came**
(10, 11 and 0). The scratch trainings of section 1 had pointed at S1 and S3. On NEAR they had pointed the other way: 3 of the 4 were
late, and of these 48 only 21 were.

**What it says, and what it does not.**
* The start decided it, not what the circuit was told. Of 96 trainings without the reflex start not one ended in the EARLY group;
  with it, about half did (24 of 48 in round 23, 27 of 48 here), whether or not the circuit was given the time to contact.
* **BETTER here is a word about the order of the scores, not about their mean, and the mean went down**: 0.8744 and 0.8710 against
  0.9386, because about one training in five is lost. Someone who trains one fly and keeps it whatever comes does better, on
  average, with the reflex start.
* The model's lead is not explained away. The late flies are close under it (medians 0.9560 and 0.9568 against 0.9587) and still
  below it nearly to a fly, and they jump at 2.5 to 3 cells where the model waits until 1.41.

**Read after seeing the scores, and not tested:**
* **The same ten draws are lost in NOSTART and BOTH** (3502, 3507, 3514, 3527, 3528, 3532, 3540, 3542, 3543, 3545), and 3529 in BOTH
  as well. The draw sets the random network and the lives trained on, so a bad beginning is bad whichever number is told.
* They are lost in two ways. Four (3507, 3532, 3542, 3543) never take off: 177 of 200 lives caught, the same 0.2840 in both arms,
  their return flat at 0.27 from the first iteration to the last. The others flee everything: nothing catches them, they take off
  at all 449 passes and hardly feed (0.63 to 0.79).
* **Every lost fly shows in its own training return.** At the last iteration the lost flies' returns are 0.753 at most and the
  others' 0.947 at least, in both arms. So a training could be thrown away and begun again without looking at a test score; whether
  that gives a better fly on average than the reflex start, at the same cost, is a question for fresh draws.
* Round 23's flies flown the same way: its 24 early ones jump at 13.46 cells and its 24 late ones at 4.39. The 8.9 cells of
  rounds 26 and 33 is the mean of those two, and no group of flies jumps there.
Of this circuit in this scene and this trainer; none of it is of the animal.

**Added 2026-12-25, after round 38 was read** (`brain/FLY_ESCAPE_OPEN_EYE_WIP.md` section 7): the model's lead over the late flies was for the most
part the eye's. This scene stops telling a fly how big a strike looks at 29 degrees of its view, about two and a third cells away. With an eye that
goes on, and no reflex start, the start-again rule and the finer steps give flies that jump at 1.43 cells and close 86.7% of the gap.
