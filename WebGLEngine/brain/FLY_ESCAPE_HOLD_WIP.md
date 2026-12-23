# The fly escapes, round 33: the jump held until a strike is near (registration)

**Registered 2026-12-17, before any code of this round exists.** Keith: "Do the restart on the warning and flipper inputs
rounds together. Lets do all 6"; this is the fourth of the six, "can training find the late jump?", which the earlier list
said should start with a look at whether the circuit is told how near a strike is. Main was checked first (da88e3b4f,
v4949): no round of this question, and no escape draws above 2792.

## 1. What rounds 23, 24 and 26 left
In the take-off scene round 23's real escape circuit, trained with round 3's recipe, escaped worse than the published
Giant Fiber model on 47 of 48 draws (mean 0.9386 against the model's 0.9587). Round 24 trained it longer with round 20's
recipe and came no nearer (rank-sum p 0.66). Round 26 found where the model's lead comes from: **it jumps when a strike is
1.41 away; the trained flies jump at 8.9 (round 23) and 11.5 (round 24)**, so they give each strike up sooner, meet the
next mover sooner, and jump more often.

## 2. The look, before this note (scratch code and 100 scratch lives at 81000001 + 7919 k, never a round's)
**Is the circuit told how near a strike is?** It sees two numbers of a mover (`brain/rl/escapeEnv.mjs`): its angular size,
obs[1] = min(1, 2 x 2 atan(0.6 / d)), and its looming rate, obs[2] = the size's change a tick x 20, clipped to [-1, 1].
* **The size is told out to 2.35 cells** and reads 1 inside it. At 9 cells it reads 0.27.
* **The looming rate is told out to about 3 to 4 cells** (strikes move 0.4 to 0.7 a tick) and is clipped inside that.
So the circuit is told nearness well inside where the trained flies jump. Nearness is not what they lack.

**Then why do they not wait?** Round 23's 48 committed flies flown on the scratch lives with their jump HELD, the jump
answered only when the size reads at least c (the rest of each fly unchanged):

| c | held until (cells) | mean score | caught a fly (100 lives) | distance at a strike jump |
|---|---|---|---|---|
| 0 (as trained) | anywhere | 0.9367 | 0.00 | 8.92 |
| 0.30 | 7.98 | 0.6720 | 37.6 | 4.41 |
| 0.60 | 3.97 | 0.5507 | 53.8 | 1.73 |
| 0.90 | 2.62 | 0.5305 | 56.6 | 0.98 |

**Held, they are caught.** A trained fly does not jump at a near strike: it jumps at its own early trigger, and once that
has passed its answer at 3 or 2 cells is mostly not to jump. Training never showed it a strike that near, because it
always jumped first. So a late jump is not open to these flies as trained, though their inputs carry nearness.

## 3. The circuit, the scene, the training
* Round 23's circuit, scene, start and recipe (`tools/ship/flyEscapeTakeoffTrained.mjs`'s ROUND: round 5's GF arm in the
  take-off scene, started at the reflex, round 3's recipe of 150 iterations, no memory) with ONE change, **THE HOLD**: the
  fly's answer is taken only on a tick when the size reads at least **c = 0.9** (the strike within 2.62 cells), and is
  "do not jump" otherwise. The hold is outside the reflex start, so it holds the reflex's part too; the fly is flown
  through it in training and in the audit alike.
* **c = 0.9 is chosen from the geometry, not from scores**: a pass comes no nearer than 3 cells, so nothing but a strike
  is let through, and a strike at its fastest (0.7 a tick, caught at 0.7) is still 2 ticks out. The table above was seen
  before this note; it is of round 23's flies held without training, and was not used to choose c.
* **Draws 3401 to 3448** (48). No escape round of either chat trains them: this series used up to 2792.
* **The recheck**: draw 3401 trained a second time, the same.
* **The floors**: not flown again. They are round 23's committed floors (sha256 a329675b...): reflex 0.9183, the model
  fly 0.9587, on the same 200 audit lives.
* **Bit-identity**: with c = 0 the hold never holds, and a training through it must give round 23's own training's weights
  to the bit (the gate holds this on a short recipe).

## 4. The questions (each read ONCE from the committed records; alpha 0.01, two-sided, exact; a tie counted against the claim)
* **H1, against the model**: the 48 held flies' audit scores against the model fly's 0.9587, the sign test. Words:
  `HELD UNTIL A STRIKE IS NEAR, THE TRAINED ESCAPE CIRCUIT ESCAPES BETTER THAN THE PUBLISHED GIANT FIBER MODEL` /
  `... ESCAPES WORSE THAN ...` / `... CANNOT BE TOLD APART FROM THE PUBLISHED GIANT FIBER MODEL`.
* **H2, against round 23's flies**: the 48 held flies against round 23's 48 committed flies, the exact rank-sum. Words:
  `HOLDING THE JUMP UNTIL A STRIKE IS NEAR TRAINS A BETTER TAKE-OFF FLY THAN ROUND 23'S` / `... A WORSE ...` /
  `... CANNOT BE TOLD APART FROM ROUND 23'S`.
* **The checks first**: round 23's file as committed and passing its checks; each training once with round 3's recipe and
  the hold at 0.9, the circuit's weight count and wiring, a history; the recheck the same. A failure is the first line,
  and nothing is weighed.
* **Described, not tested**: the mean, median, least and most; how many are above the reflex and the model; strikes caught,
  passes fled, share of time fed; and, flown again on the 200 audit lives through round 26's counting loop, the mean
  distance at a strike jump and jumps a life.

## 5. Expectations, written before the code
* H2 BETTER: 50. H2 CANNOT: 25. H2 WORSE: 25.
* H1 WORSE: 60. H1 CANNOT: 30. H1 BETTER: 10.
The hold puts every jump inside 2.62 cells, where the model jumps, so a fly that learns to jump when let can only gain the
feeding the early jump gave up. But training starts from flies that are caught when held (section 2), and 150 iterations
may not be enough to learn the near jump surely; WORSE on H2 would be that.

## 6. What it would and would not mean
H2 BETTER would say the trained circuit can use a late jump when it is made to meet near strikes, and that round 23 and 24's
flies were held back by what training showed them, not by their inputs. H1 CANNOT or BETTER would say that is the whole of
the model's lead. H2 WORSE or CANNOT would say a hold alone does not teach it. The hold is a rule outside the circuit,
written by hand; it is not something the animal's circuit is known to have. Of this circuit in this scene and this
trainer; nothing here is of the animal.

## 7. The cost and the run (the gate never runs it)
48 trainings of 150 iterations plus the recheck, about 2 minutes each: under an hour on two cores.
`node tools/ship/takeFlyEscapeHold.mjs run [--jobs N]` writes `brain/flyEscapeHoldRound.jsonl`, which is committed byte for
byte before `... read`. The verdict will be section 8, "The result".

## 8. The result (read once, 2026-12-17, from `brain/flyEscapeHoldRound.jsonl` as committed unread at b43a25cb3; sha256 0647f6c865bb...)
The checks held: round 23's file as committed and passing its checks, 48 trainings through the hold at 0.9 in the take-off
scene each once and whole, and draw 3401 the same twice. The round ran once, in one run of 53.1 minutes at 2 jobs, with no
restart.

* **H1**: 0 above the model fly's 0.9587, 48 below, 0 equal; exact two-sided p 7.105e-15.
  `HELD UNTIL A STRIKE IS NEAR, THE TRAINED ESCAPE CIRCUIT ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL`
* **H2**: the ranks sum to 3048 (the middle is 2328), no tie; exact two-sided p 3.379e-8.
  `HOLDING THE JUMP UNTIL A STRIKE IS NEAR TRAINS A BETTER TAKE-OFF FLY THAN ROUND 23'S`
* **Described, not tested**: mean, median, least and most all 0.9553 (round 23: mean 0.9386). All 48 above the reflex
  (0.9183), none above the model; nothing caught, 12.0 of 329.0 passes fled, fed 0.9107 (round 23's take-off-long flies fed
  0.8677). Flown again on the 200 audit lives: a strike jump at 2.34 cells on average, 1.82 jumps a life; the score again
  0.9553.

**Against the expectations:** H2 BETTER (50): **came**; H2 CANNOT (25): **did not come**; H2 WORSE (25): **did not come**.
H1 WORSE (60): **came**; H1 CANNOT (30): **did not come**; H1 BETTER (10): **did not come**.

**What it says, and what it does not.** Both words came as I gave them the most weight. But section 6 said H2 BETTER would
mean "the trained circuit can use a late jump when it is made to meet near strikes". The records do not support that
reading, for the reason below: the held flies beat round 23's because of the hold, and this round cannot say the training
learned anything. H1 stands as written: even held, the circuit escapes worse than the model (0.9553 against 0.9587), so a
hold at 2.62 cells closes about four fifths of round 23's gap to the model (0.9386 to 0.9587) and not all of it.

**Read after seeing the scores, and not tested:**
* **All 48 held flies score 0.9553281 to every printed digit, though their 48 weight sets are all different.** A trained
  circuit that mattered would spread the scores, as round 23's did (0.9196 to 0.9590). The plain reading is that every held
  fly jumps on the first tick the hold lets it, on every strike, so the score is the hold rule's: a fixed reflex at 2.62 cells.
  The strike-jump distance, 2.34 cells on average and so just inside the hold, fits that. I did not fly an "always jump"
  circuit through the hold to confirm it; that would be the test.
* So the comparison with round 23 is a comparison of a hand-written rule with trained flies, not of two trainings. The
  better word is the rule's. What it does show: a jump held until 2.62 cells keeps every strike from catching the fly
  (nothing caught) and feeds more (0.9107), so jumping late is good in this scene, and the trained flies' early jumps (8.9 to
  11.5 cells, round 26) cost them feeding.
* The model still leads by 0.0034. The hold sits outside the model's 1.41 cells; a hold nearer than 2.62 would need the
  size reading past 0.9, and section 3 set c from a pass's nearest approach (3 cells), so this round does not ask it.
Of this circuit in this scene and this trainer; the hold is a rule written by hand, not something the animal is known to
have.

**Added 2026-12-23, from round 34 (`FLY_ESCAPE_LATE_JUMP_WIP.md` section 7).** The 8.9 cells quoted here for round 23's flies is the mean of
two groups: 24 flies that jump at 13.46 cells and score 0.920 to 0.927, and 24 that jump at 4.39 and score 0.943 to 0.959. No group
jumps at 8.9.
