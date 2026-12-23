# The correction on the way out: what it does to the tally at the turn (registration)

**Registered 2026-12-05, before any code of this round exists.** Keith, of the rounds suggested after v4938: "... and also
4 and 5"; this is 4, the backlog row `fly-gain-way-out`. Why does the correction laid on the way out cost the lives the
own tally homes well? (The set-off round, `brain/FLY_GAIN_SET_OFF_WIP.md` section 7: BEFORE carries the whole HIGH-half
cost, -0.094 and -0.088; AFTER almost none.)

## 1. What was measured before this note (scratch code, not committed)
Four committed flies (HOMEP draw 1, COURSE64 draw 2, HOME16 draw 3, H16BYC draw 4), on 150 MIXED scratch lives
(`mixedLives(700000000, 150)`, never a round's). Before the turn the tally does not steer: the goal shown to the fly is the
scene's until HOME_AT. **So OWN and BEFORE fly the same path to the turn and differ only in the tally they carry there.**
At the turn, each tally's DIRECTION ERROR: the angle between the tally's vector and the fly's true position, in radians.
Lives were cut at the median of the four flies' mean OWN home.
* **HIGH half**: own 0.361, BEFORE 0.462. BEFORE's is larger on 190 of 300 fly-lives. BEFORE's home gain is -0.127.
* **LOW half**: own 0.602, BEFORE 0.523. Larger on 160 of 300, so mixed. Gain +0.060.
* The tally's length over the true distance: own 1.376 and 1.145 (LOW, HIGH), BEFORE 1.198 and 1.038.
* Within the HIGH half, BEFORE's home change correlates with its error change at r -0.35.
**So on the lives the own tally homes well, it already points near home at the turn, and the correction laid on the way
out turns it away.** On the others it turns the tally toward home on average.

## 2. The flies, the lives, the flight
* **The flies**: the set-off round's 48 committed flies (HOMEP, COURSE64, HOME16, H16BYC, draws 1 to 12), in the 26-type
  scene.
* **The lives**: the set-off round's own sets, J1 (450000001 + 7919 k) and J2 (460000001 + 7919 k), k < 1,200.
  **This is an exception to `brain/FLY_LIFE_SEEDS_MIXED_WIP.md`'s rule, said plainly.** The question is about that round's
  committed result on those lives. Its committed homes are read from its file (sha256 11040ccad...) to cut each set into
  halves and to weigh what this round measures against the cost it found. New lives would answer another question.
* **The flight**: one flight per fly and life, to tick HOME_AT (1,000), carrying both tallies: the own tally (the sum of
  the fly's steps, `brain/rl/homingFly.mjs`'s) and BEFORE's (`brain/rl/correctingTally.mjs` at g 2, tau 175). At the turn
  each tally's direction error and its length over the true distance are recorded, to 4 decimals.
* **The recheck**: HOMEP draw 1 on J1's first 50 lives, flown a second time, the same.

## 3. The questions (alpha 0.01; the checks first)
Each set is cut at the median of its lives' 48-fly mean OWN home, from the set-off round's file (a tie HIGH), as that round
cut it. A life's difference is its mean over the 48 flies of BEFORE's direction error less OWN's. On each set: Student's t
and a percentile 99% bootstrap (100,000 resamples, mulberry32 seed 20261205, one stream: E1 J1, E1 J2, E2 J1, E2 J2). A
set's word is LARGER if both say above 0, SMALLER if both say below, and else CANNOT.
* **E1, the HIGH half**: `ON THE WELL-HOMED LIVES THE CORRECTION ON THE WAY OUT LEAVES THE TALLY POINTING FURTHER FROM HOME`
  if LARGER on both sets; `... NEARER HOME` if SMALLER on both; else `CANNOT BE TOLD`.
* **E2, the LOW half**: `ON THE POORLY HOMED LIVES THE CORRECTION ON THE WAY OUT LEAVES THE TALLY POINTING FURTHER FROM
  HOME` / `... NEARER HOME` / `CANNOT BE TOLD`, the same way.
* **The checks**: the set-off round's file as committed; every fly once on each set with its committed weights; an error in
  [0, pi] and a finite length ratio for every life both ways; the recheck the same.
* **Described**: each half's mean error and length ratio both ways; the share of fly-lives with BEFORE's error the larger;
  within each half, the correlation over lives of the error change with the home change, using the set-off round's
  committed BEFORE and OWN homes.

## 4. Expectations, written before the code
* E1 LARGER on both sets: 85.
* E2 SMALLER on both sets: 55.
* Described: within the HIGH half, the correlation of the error change with the home change below 0 on both sets: 75.

## 5. What it would and would not mean
E1 LARGER would say that on the lives the own tally homes well, the correction laid on the way out leaves the tally
pointing further from home at the turn. That is where the set-off round's cost would begin. It would not say why the
compass's corrections mislead there, nor that a fly's tally works so. A direction error is not the whole of homing, and
the correlation is described, not tested. Of these flies in this scene; nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
96 jobs (48 flies on two sets), 1,200 flights each to tick 1,000, at about 0.12 s a flight: about an hour on four cores.
`node tools/ship/takeFlyGainWayOut.mjs run [--jobs N]` writes `brain/flyGainWayOutRound.jsonl`, which is committed byte for
byte before `... read`. The verdict will be section 7, "The result".

## 7. The result (the results file committed unread at 6d02afcbc, sha256 89754f21...; then read once)
97 records: 48 flies on two sets and the recheck. The run took 55.3 minutes on four cores. **The checks hold**: the set-off
round's file as committed, every fly with its committed weights, an error and a length for every life both ways, and
HOMEP draw 1 the same twice.

* **E1, the HIGH half: LARGER on both sets.** BEFORE's error less OWN's: J1 +0.0614 rad (t 5.11, 99% [+0.031, +0.093]); J2
  +0.0664 (t 5.23, 99% [+0.034, +0.100]).
  `ON THE WELL-HOMED LIVES THE CORRECTION ON THE WAY OUT LEAVES THE TALLY POINTING FURTHER FROM HOME`.
* **E2, the LOW half: CANNOT BE TOLD.** J1 -0.0115 (t -0.62, 99% [-0.060, +0.036]); J2 -0.0211 (t -1.22, 99% [-0.066,
  +0.023]).

Described (J1 / J2):

| half | error OWN     | error BEFORE  | length OWN    | length BEFORE | BEFORE's error the larger | r(error change, home change) |
|------|---------------|---------------|---------------|---------------|---------------------------|------------------------------|
| LOW  | 0.555 / 0.577 | 0.544 / 0.556 | 1.332 / 1.352 | 1.188 / 1.210 | 53.0% / 51.3%             | -0.387 / -0.425              |
| HIGH | 0.341 / 0.352 | 0.403 / 0.418 | 1.169 / 1.184 | 1.071 / 1.111 | 58.2% / 58.1%             | -0.288 / -0.315              |

**What it says.** On the lives the fly's own tally homes well, the own tally already points within about 0.35 radians of
home at the turn. The correction laid on the way out turns it about 0.06 radians further away, a sixth more error. Over
lives, the more BEFORE turns the tally away, the more home it loses (r about -0.3 on both sets, described). **That is where
the set-off round's cost on the homed lives begins.**
On the other half, BEFORE's direction at the turn cannot be told from the own tally's. Yet the set-off round found BEFORE
gains there (+0.054 and +0.073), so that gain is not made by pointing the tally better at the turn. Described, not tested:
on both halves the correction shortens the tally, which the own tally overestimates (1.33 to 1.19 on the LOW half), and
within the LOW half a life's home change still follows its error change (r about -0.4). Whether the LOW half's gain is the
shorter tally is not asked here.

**Expectations against what came:**
* E1 LARGER on both sets (85): **came**.
* E2 SMALLER on both sets (55): **did not come** (CANNOT on both).
* Within the HIGH half the correlation below 0 on both sets (75): **came** (-0.288, -0.315).
The scratch's LOW-half drop (0.602 to 0.523, on 4 flies and 150 mixed lives) did not hold on 48 flies and these sets.

**What it does not say.** It does not say why the compass's corrections mislead the tally on those lives, nor that a fly's
tally works so. The lives are the set-off round's arithmetic sets (the exception said in section 2), so this is a statement
about that round's result on its own lives. Of these flies in this scene; nothing here is of the animal.

**Added 2026-12-23, after `brain/FLY_GAIN_EVEN_CUT_WIP.md` was read (its section 8).** The halves here are cut on OWN, and a life
chosen for a high own home is one where the own tally happened to point well. Cut on the mean of OWN's and BEFORE's homes,
BEFORE's error less OWN's is LOW +0.019 HIGH +0.031 on J1 and +0.024, +0.021 on J2, and over all lives +0.025 (t 2.26) and +0.023
(t 2.10). So E1 LARGER is not a fact about the well homed lives: the correction laid on the way out turns the tally a little away
on any life, if it does. The words above stay as they were read.
