# Which flies get away from a strike that creeps close, stops, and pounces, and from how far? (registration)

**Registered 2027-01-01, before the scene has the option on this branch, and before any fly has been flown at a pounce for this round.** Escape round 41 of this series,
the row `fly-escape-pounce`. Keith chose it. On catch-the-fly.html creeping close and then pouncing beat all three flies in a scripted trial (300, 300 and 279 of
300). **Nothing is trained.** Round 40 (training at every speed) is still not run: this round goes first, with the flies there are.

## 1. What was looked at before this was written
* Round 39's committed result (`brain/FLY_ESCAPE_SPEEDS_WIP.md`, section 7): how far off each way jumps from a strike that creeps at 0.3, and who loses to a fast one.
* The option as the chat that paused wrote it (commit 59247d992, `brain/rl/escapeEnv.mjs`, `pounce: { at, wait, dash }`), by reading. No fly was flown.
* **Arithmetic.** The scene looks once a tick, a dash goes 1.2 cells a tick, and a strike catches under 0.7. So a dash from under 1.9 cells lands before the fly looks
  again; from 1.9 to 3.1 it looks once on the way; from 3.1 to 4.3 twice. What it sees at that look hangs on where the dash began: from 2.0 cells it sees the strike at
  0.8, from 2.8 at 1.6. The stops are therefore spread over each stretch, so that no answer rests on where one of them falls.

## 2. The strikes
* Every mover goes at 0.3 cells a tick, half the speed the flies learned on. **CREEP** is a strike that goes on so to the end.
* **A pounce**: the strike creeps until it is `at` cells off, stands 10 ticks, and goes the rest at 1.2 cells a tick. Eight stops: **1.6**; **2.0, 2.4, 2.8**; **3.2, 3.6,
  4.0**; and **4.4**. The first is CLOSE (no look in the dash), the next three MIDDLE (one look), the next three WIDE (two), 4.4 has three.
* **NOSTOP**: from 2.8 cells it goes on at 1.2 without having stood.
* A pass never stops and never dashes.

## 3. The flies and the lives
* Round 39's eight ways on its 64 draws (k = 1 to 66 without 12 and 42), from the same committed weights and with the same settings: with the open eye **OPEN1**, **OPEN2**
  ("the trained circuit"), **SHOWN**, **MODELOPEN** ("the model") and **RULE**; with the eye that stops at 29 degrees **HELD1**, **HELD2** ("the trained circuit with the held
  eye") and **MODEL**.
* Each draw has 250 lives of its own, mixedLives(2,000,000,000 + 10,000 k, 250), **the same 250 for every way and every one of the ten strikes**.

## 4. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided; the checks first)
What is weighed is **the share of its lives a fly lost**, at CLOSE over the 250, at MIDDLE over the 750 of the three stops. A draw gives one difference; the exact sign
test is over the 64 draws, ties left out.
* **Q1, MIDDLE, OPEN2 against MODELOPEN.** `AT A POUNCE WITH ONE LOOK THE TRAINED CIRCUIT LOSES FEWER LIVES THAN THE MODEL` /
  `AT A POUNCE WITH ONE LOOK THE TRAINED CIRCUIT LOSES MORE LIVES THAN THE MODEL` / `AT A POUNCE WITH ONE LOOK THE TRAINED CIRCUIT CANNOT BE TOLD APART FROM THE MODEL`.
* **Q2, MIDDLE, SHOWN against OPEN2.** `AT A POUNCE WITH ONE LOOK THE CIRCUIT SHOWN THE JUMP LOSES FEWER LIVES THAN THE TRAINED ONE` /
  `AT A POUNCE WITH ONE LOOK THE CIRCUIT SHOWN THE JUMP LOSES MORE LIVES THAN THE TRAINED ONE` /
  `AT A POUNCE WITH ONE LOOK THE CIRCUIT SHOWN THE JUMP CANNOT BE TOLD APART FROM THE TRAINED ONE`.
* **Q3, CLOSE, OPEN2 against OPEN1.** `AT A POUNCE WITH NO LOOK THE TRAINED CIRCUIT LOSES FEWER LIVES THAN BEFORE ITS FINER STEPS` /
  `AT A POUNCE WITH NO LOOK THE TRAINED CIRCUIT LOSES MORE LIVES THAN BEFORE ITS FINER STEPS` /
  `AT A POUNCE WITH NO LOOK THE TRAINED CIRCUIT CANNOT BE TOLD APART FROM ITSELF BEFORE ITS FINER STEPS`.
* **Q4, CLOSE, HELD2 against OPEN2.** `AT A POUNCE WITH NO LOOK THE CIRCUIT WITH THE HELD EYE LOSES FEWER LIVES THAN THE ONE WITH THE OPEN EYE` /
  `AT A POUNCE WITH NO LOOK THE CIRCUIT WITH THE HELD EYE LOSES MORE LIVES THAN THE ONE WITH THE OPEN EYE` /
  `AT A POUNCE WITH NO LOOK THE CIRCUIT WITH THE HELD EYE CANNOT BE TOLD APART FROM THE ONE WITH THE OPEN EYE`.
* **Q5, OPEN2 at MIDDLE against OPEN2 at CREEP.** `THE TRAINED CIRCUIT LOSES FEWER LIVES TO A POUNCE WITH ONE LOOK THAN TO A CREEP` /
  `THE TRAINED CIRCUIT LOSES MORE LIVES TO A POUNCE WITH ONE LOOK THAN TO A CREEP` / `THE TRAINED CIRCUIT CANNOT BE TOLD APART AT A POUNCE WITH ONE LOOK AND AT A CREEP`.
* **Q6, OPEN2 at the stop at 2.8 against OPEN2 at NOSTOP.** `THE TRAINED CIRCUIT LOSES FEWER LIVES WHEN THE STRIKE STANDS FIRST` /
  `THE TRAINED CIRCUIT LOSES MORE LIVES WHEN THE STRIKE STANDS FIRST` / `THE TRAINED CIRCUIT CANNOT BE TOLD APART WITH THE STAND AND WITHOUT IT`.
* Six tests at 0.01 each, no correction across them.
* **The checks**: rounds 35's, 36's and 38's files as committed; every draw once and whole; its flies by their weights' hashes; the registered settings, strikes and lives;
  every strike met either caught it or was jumped from or was still on its way when the life ended; draw 1 done a second time the same to the bit.
* **Described, not tested**, for each way at each of the ten strikes: lives lost of the 16,000, the share of the strikes met that caught it, how many of the 64 draws lost a
  life, and where it jumped: while the strike crept, while it stood, or in the dash.

## 5. Expectations, written before any flight of the round
* Q1 FEWER 88, CANNOT 8, MORE 4. Q2 MORE 80, CANNOT 15, FEWER 5. Q3 MORE 93, CANNOT 6, FEWER 1. Q4 FEWER 95, CANNOT 4, MORE 1. Q5 MORE 45, FEWER 30, CANNOT 25.
  Q6 CANNOT 60, MORE 30, FEWER 10.
* Described: at CLOSE more than 90 percent of the strikes OPEN2 meets catch it (85), and MODELOPEN the same (70); HELD2 loses fewer than 1 in 10 there (75). At MIDDLE
  OPEN2 loses fewer than 1 in 10 (75) and MODELOPEN more than half (70). At WIDE no trained way loses more than 1 in 20 (70). Fewer than 1 jump in 20 of OPEN2's comes
  while the strike stands (80).

## 6. What it would and would not mean
* **That a dash from under 1.9 cells catches a fly that has not jumped is how the scene is built** and not a finding: the scene looks once a tick. What can be found there is who
  has jumped before the strike stands that near.
* A fly that goes by how fast a strike grows sees nothing grow while it stands. A fly that goes by size sees the same size for ten looks. Which of the two a pounce
  beats, and from where, is the question.
* None of these flies has met a strike that stops, so this is not what the circuit could learn. None of it is of the animal.

## 6b. Amendment, 2027-01-01, before any fly was flown at a pounce
Writing the library showed that one check of section 4 was worded short: a strike can also come while the fly is already away from its food, and ends there without a jump of its
own, and the scene gives a strike up that is still on its way after twice its flight. So the check reads: **every strike that ended either caught it, or was jumped from (while it crept, at its
stop, or in its dash), or came while the fly was away, or was given up, and the five add up**. "While it stood" is every look at the strike at its stop, also the one look there at NOSTOP.

## 7. The cost and the run (the gate never runs it)
`node tools/ship/takeFlyEscapePounce.mjs run [--jobs N]` writes `brain/flyEscapePounceRound.jsonl`: 64 draws, each flown eight ways at ten strikes on its 250 lives, and
draw 1 a second time. It prints no score and no count. The file is committed whole before it is read. Then `... read`. A resumed run is said in the result. The verdict will
be section 8, "The result".

## 8. The result (read once, 2027-01-01, from `brain/flyEscapePounceRound.jsonl` as committed unread at ae56ebaee; sha256 919dadc309b2...)
The checks held: rounds 35's, 36's and 38's files as committed; 64 draws, each flown eight ways at ten strikes on its own 250 lives; every strike accounted for; draw 1 done twice the
same. The run went through in one piece, in 2.6 minutes.

* **Q1, one look, OPEN2 against MODELOPEN**: fewer on 64, more on 0; exact two-sided p 1.1e-19.
  `AT A POUNCE WITH ONE LOOK THE TRAINED CIRCUIT LOSES FEWER LIVES THAN THE MODEL`
* **Q2, one look, SHOWN against OPEN2**: fewer on 0, more on 27, equal on 37; p 1.5e-8.
  `AT A POUNCE WITH ONE LOOK THE CIRCUIT SHOWN THE JUMP LOSES MORE LIVES THAN THE TRAINED ONE`
* **Q3, no look, OPEN2 against OPEN1**: fewer on 1, more on 52, equal on 11; p 1.2e-14.
  `AT A POUNCE WITH NO LOOK THE TRAINED CIRCUIT LOSES MORE LIVES THAN BEFORE ITS FINER STEPS`
* **Q4, no look, HELD2 against OPEN2**: fewer on 64, more on 0; p 1.1e-19.
  `AT A POUNCE WITH NO LOOK THE CIRCUIT WITH THE HELD EYE LOSES FEWER LIVES THAN THE ONE WITH THE OPEN EYE`
* **Q5, OPEN2, one look against creeping on**: fewer on 25, more on 0, equal on 39; p 6.0e-8.
  `THE TRAINED CIRCUIT LOSES FEWER LIVES TO A POUNCE WITH ONE LOOK THAN TO A CREEP`
* **Q6, OPEN2 from 2.8, with the stand against without**: no life lost on any draw either way; 64 ties.
  `THE TRAINED CIRCUIT CANNOT BE TOLD APART WITH THE STAND AND WITHOUT IT`

**Described, not tested**: the share of the strikes met that caught it.

| | creeps on | 1.6 | 2.0 | 2.4 | 2.8 | 3.2 | 3.6 | 4.0 | 4.4 | 2.8, no stand |
|---|---|---|---|---|---|---|---|---|---|---|
| MODEL | 0 | 0 | 0 | 0 | 100% | 100% | 100% | 100% | 100% | 100% |
| HELD1, HELD2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| MODELOPEN | 0 | 0 | 0 | 100% | 100% | 0 | 100% | 100% | 0 | 100% |
| OPEN1 | 0.40% | 13.18% | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| OPEN2 | 1.62% | 98.28% | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| SHOWN | 0 | 70.07% | 0 | 0 | 26.13% | 0 | 0 | 26.37% | 0 | 24.69% |
| RULE | 0 | 100% | 0 | 0 | 100% | 0 | 0 | 100% | 0 | 100% |

**Against the expectations**, all twelve: Q1 FEWER (88): **came**. Q2 MORE (80): **came**. Q3 MORE (93): **came**. Q4 FEWER (95): **came**. Q5 MORE (45): **did not come**, it was FEWER.
Q6 CANNOT (60): **came**. At CLOSE more than 90 percent of OPEN2's strikes catch it (85): **came**. MODELOPEN the same (70): **did not come**, none did. HELD2 under 1 in 10 there (75): **came**.
At MIDDLE OPEN2 under 1 in 10 and MODELOPEN more than half (75 and 70, one line): **came**. At WIDE no trained way over 1 in 20 (70): **did not come** for SHOWN, 8.2 percent; the four ways that only
practised lost none. Fewer than 1 in 20 of OPEN2's jumps at the stand (80): **came**.

**What it says, and what it does not.**
* **A pounce beats the trained circuit from close by and from nowhere else.** It goes by how fast a strike grows. A creeping one hardly grows, so it lets it come to 1.6 cells, and from
  there the dash lands before it looks again. With a single look on the way it is off every time: what it then sees grows many times faster than anything it learned on.
* **Standing still helps the fly and not the hunter, where it does anything** (but see section 9: how near it stands counts for more). The model lets a strike creep to 1.6 cells, and then jumps while it stands there: its sum of what it sees goes on
  growing under a big thing that stays, which is how its formula works and was not taken apart here. SHOWN does so now and then. For the trained circuit the stand changes nothing.
* **The flies that go by size are caught from some stops and not from others in between** (MODELOPEN from 2.4 and 2.8 but not from 2.0 or 3.2). That is the scene's ticks: whether
  the one look in the dash falls just before or just after the size they wait for. It is no distance of the fly's.
* **The trained flies with the eye that stops at 29 degrees lost no life to any of the ten**, as at every speed of round 39: they are off while the strike is still creeping, or at their first look in
  the dash. That is the early jump round 38 found, and it costs them a little feeding: at the stop at 2.0 HELD2 scores 0.97313 where OPEN2 scores 0.97545; from 2.8 out the two score the same.
* No fly was trained on a strike that stops. None of this is of the animal.

**Read after seeing the scores, and not tested:** catch-the-fly.html says that creeping to about 1.8 cells and going flat out works on all three of its flies (OPEN2, SHOWN and MODELOPEN). This round
did not fly that: it crept faster (0.3) and stood ten ticks first. Section 9 tried it in the game.

## 9. A fourth fly on catch-the-fly.html, 2027-01-01 (looked at while it was built; nothing here is a registered test)
Round 36's trained fly of the page's own draw (36), whose eye stops at 29 degrees, is on the page as its hardest opponent. No strike of round 39 (0 of 14203) or of this round (0 of 2238 at the eight stops) caught
that fly. In the game, 300 goes with a hand that comes nearer fast, slows at 4 cells, creeps to 1.8 and goes flat out; the numbers are catches:

| creep, cells a tick | trained | shown | the model | the early one |
|---|---|---|---|---|
| 0.15 (the arrow keys' creep) | 300 | 300 | 279 | 73 |
| 0.05 (one cell a second) | 300 | 300 | 300 | 285 |

* **It has a weak side and it is slowness.** It goes by how fast a hand grows more than by how big it is: led straight in it jumps at 4.31 cells at 1.2 a tick, 1.85 at 0.15 and 1.01 at 0.05. No strike of the rounds
  came slower than 0.15, and that one came straight in, so neither could find this.
* **The page's tip holds for the model, and waiting is not what spoils it.** Stopped ten ticks at 1.8 before the dash the model is caught 236 times of 300 against 284 without (this hand slowed at 4.5 cells);
  from 1.89 every time either way; from 1.6 never, because it has jumped by then. So what saved the model at CLOSE in section 8 was how near the strike had come, and its jumping *while* the strike
  stood says when it went and not why. The hint now says to go no nearer.
