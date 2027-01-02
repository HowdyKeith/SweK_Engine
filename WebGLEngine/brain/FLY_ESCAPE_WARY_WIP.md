# Escape round 43: learning with hands that creep and pounce (registered 2027-01-01, before any fly of it was trained)

Library `tools/ship/flyEscapeWary.mjs`, command `tools/ship/takeFlyEscapeWary.mjs`, gate `tools/ship/flyEscapeWary-selfcheck.mjs`, scene option `stalk` in `brain/rl/escapeEnv.mjs`, results
`brain/flyEscapeWaryRound.jsonl`. Keith, 2027-01-01: "lets do 1 and 4".

## 1. What is asked
Round 42 found that the circuit trained at every speed loses 95 in 100 of the strikes to a hand that creeps to 1.6 cells, waits and dashes, and every one to a very slow creep and a dash; the published model set for
every speed loses none. All those trained flies learned on strikes that come straight in. Is the weakness, again, only what they were shown? If the circuit learns with hands that stalk, is it as wary as the model?

## 2. The training, on round 38's 64 draws (k = 1 to 66 without 12 and 42)
Round 40's, from nothing, with one change: half of the strikes STALK. Such a strike begins 3 to 6 cells off, creeps at 0.05 to 0.3 cells a tick (drawn evenly on a log scale), stops 0.5 to 3.5 cells off, stands
0 to 10 ticks and dashes at 1.2; one whose stop is under the catch, 0.7, creeps to the end, and one that begins inside its stop stands at once. The other strikes, and every pass, come from 12 to 16 cells at 0.15 to 1.2 as in round 40. Seeds, recipe, open eye and the
start-again rule are round 40's: a try whose own return at iteration 149 is under 0.935 is low and the next seed is tried, three tries at most; the first that is not low is kept, or the highest of three. That is
WARY1. Trained on in round 36's finer steps in the same scene, seed 20,000 more than the try's, the fly itself kept if nothing beats it on its own returns, it is WARY2.

## 3. The flights
Each draw has 7,250 lives of its own, mixedLives(2,110,000,000 + 10,000 k, 7,250), none of them a life of rounds 37 to 42 or a trial life: 2,000 in the scene it learned in, 2,000 with straight strikes at every speed,
and 250 at each of round 42's thirteen strikes, of which none is a stop, a wait or a speed the training was given by name. Seven ways: HELD2, OPEN2 and WIDE2 as committed; WARY1 and WARY2; MODELWIDE, the model at
1.5 mV and 40 ms; and RULESIZE, the hand rule "jump when the size reads 1.2".

The rule's size was chosen on 4,000 trial lives of the training's scene, mixed, base 2,100,000,000: 1.2 scores 0.95818 and loses none of 7,225 strikes; 1.15 scores 0.95755 and 1.25 scores 0.94460, losing 81. The model
scores 0.95669 there and loses none.

## 4. The questions
The exact sign test is over the 64 draws, ties left out, two-sided. Seven tests at 0.01 each, no correction across them.

| | weighed | the words |
|---|---|---|
| Q1 | WARY2 against WIDE2, the scene it learned in, the score | `WITH STALKING HANDS ABOUT THE CIRCUIT THAT LEARNED WITH STALKING HANDS ESCAPES BETTER THAN THE ONE THAT LEARNED WITHOUT THEM`; `WITH STALKING HANDS ABOUT THE CIRCUIT THAT LEARNED WITH STALKING HANDS ESCAPES WORSE THAN THE ONE THAT LEARNED WITHOUT THEM`; `WITH STALKING HANDS ABOUT THE CIRCUIT THAT LEARNED WITH STALKING HANDS CANNOT BE TOLD APART FROM THE ONE THAT LEARNED WITHOUT THEM` |
| Q2 | WARY2 against WIDE2, 0.3 to 1.6, stands 10, lives lost | `AT A POUNCE WITH NO LOOK THE CIRCUIT THAT LEARNED WITH STALKING HANDS LOSES FEWER LIVES THAN THE ONE THAT LEARNED WITHOUT THEM`; `AT A POUNCE WITH NO LOOK THE CIRCUIT THAT LEARNED WITH STALKING HANDS LOSES MORE LIVES THAN THE ONE THAT LEARNED WITHOUT THEM`; `AT A POUNCE WITH NO LOOK THE CIRCUIT THAT LEARNED WITH STALKING HANDS CANNOT BE TOLD APART FROM THE ONE THAT LEARNED WITHOUT THEM` |
| Q3 | WARY2 against MODELWIDE, 0.3 to 1.6, stands 10, lives lost | `AT A POUNCE WITH NO LOOK THE CIRCUIT THAT LEARNED WITH STALKING HANDS LOSES FEWER LIVES THAN THE MODEL SET FOR EVERY SPEED`; `AT A POUNCE WITH NO LOOK THE CIRCUIT THAT LEARNED WITH STALKING HANDS LOSES MORE LIVES THAN THE MODEL SET FOR EVERY SPEED`; `AT A POUNCE WITH NO LOOK THE CIRCUIT THAT LEARNED WITH STALKING HANDS CANNOT BE TOLD APART FROM THE MODEL SET FOR EVERY SPEED` |
| Q4 | WARY2 against MODELWIDE, the scene it learned in, the score | `WITH STALKING HANDS ABOUT THE CIRCUIT THAT LEARNED WITH STALKING HANDS ESCAPES BETTER THAN THE MODEL SET FOR EVERY SPEED`; `WITH STALKING HANDS ABOUT THE CIRCUIT THAT LEARNED WITH STALKING HANDS ESCAPES WORSE THAN THE MODEL SET FOR EVERY SPEED`; `WITH STALKING HANDS ABOUT THE CIRCUIT THAT LEARNED WITH STALKING HANDS CANNOT BE TOLD APART FROM THE MODEL SET FOR EVERY SPEED` |
| Q5 | WARY2 against WIDE2, straight in at every speed, the score | `AT STRAIGHT STRIKES THE CIRCUIT THAT LEARNED WITH STALKING HANDS ESCAPES BETTER THAN THE ONE THAT LEARNED WITHOUT THEM`; `AT STRAIGHT STRIKES THE CIRCUIT THAT LEARNED WITH STALKING HANDS ESCAPES WORSE THAN THE ONE THAT LEARNED WITHOUT THEM`; `AT STRAIGHT STRIKES THE CIRCUIT THAT LEARNED WITH STALKING HANDS CANNOT BE TOLD APART FROM THE ONE THAT LEARNED WITHOUT THEM` |
| Q6 | WARY2 against HELD2, 0.05 to 1.8, stands 0, lives lost | `AT A VERY SLOW CREEP AND A DASH THE CIRCUIT THAT LEARNED WITH STALKING HANDS LOSES FEWER LIVES THAN THE ONE WHOSE EYE STOPS`; `AT A VERY SLOW CREEP AND A DASH THE CIRCUIT THAT LEARNED WITH STALKING HANDS LOSES MORE LIVES THAN THE ONE WHOSE EYE STOPS`; `AT A VERY SLOW CREEP AND A DASH THE CIRCUIT THAT LEARNED WITH STALKING HANDS CANNOT BE TOLD APART FROM THE ONE WHOSE EYE STOPS` |
| Q7 | WARY2 against RULESIZE, the scene it learned in, the score | `WITH STALKING HANDS ABOUT THE CIRCUIT THAT LEARNED WITH STALKING HANDS ESCAPES BETTER THAN THE HAND RULE THAT GOES BY SIZE`; `WITH STALKING HANDS ABOUT THE CIRCUIT THAT LEARNED WITH STALKING HANDS ESCAPES WORSE THAN THE HAND RULE THAT GOES BY SIZE`; `WITH STALKING HANDS ABOUT THE CIRCUIT THAT LEARNED WITH STALKING HANDS CANNOT BE TOLD APART FROM THE HAND RULE THAT GOES BY SIZE` |

**The page's rule, set now**: WARY2 is offered on catch-the-fly.html if, all draws together, it loses fewer than one in a hundred of the strikes met at every one of round 42's thirteen:
`THE WARY FLY HOLDS UP AND GOES ON THE PAGE`, or `THE WARY FLY DOES NOT HOLD UP AND STAYS OFF THE PAGE`. Which draw's fly goes on, if it holds, is the one of median score in the scene it learned in, the lower of the two
in the middle.

The checks: rounds 35's, 36's, 38's and 40's files as committed; every draw with the tries the rule asks for and no other, its finer training and flights, each once and as registered; every weight finite and with its
hash; and draw 1 done a second time, all three jobs, the same. If one fails nothing is weighed. The results file is committed before it is read; partial copies may be committed on the way, unread.

## 5. What was known when this was written
Rounds 38 to 42 whole. On trial lives of this scene OPEN2 and WIDE2 of draw 1 score 0.749 and 0.783. Pilots outside the round, on other lives and fewer:
draws 67, 68 and 69 (69's first try never jumped; its second was kept), 1,500 lives of this scene, 1,500 with straight strikes, 200 at each of three of the thirteen:

| | this scene: score, lost | the model there; the rule | straight strikes | the model; the rule | lost at 1.6 and a wait; at 0.05 to 1.8; at 0.05 alone |
|---|---|---|---|---|---|
| 67 | 0.95575, 0 | 0.95541; 0.95692 | 0.95680, 0 | 0.95816; 0.95840 | 0, 0, 0 |
| 68 | 0.95688, 0 | 0.95660; 0.95747 | 0.95661, 0 | 0.95722; 0.95698 | 0, 0, 0 |
| 69 | 0.95788, 0 | 0.95845; 0.95846 | 0.95789, 0 | 0.95726; 0.95731 | 0, 0, 0 |

Of the 64 draws themselves nothing in this scene is known, draw 1's two old flies apart.

## 6. What is expected (percent)
* Q1 BETTER 99. Q2 FEWER 99. Q3 CANNOT 80, MORE 20 (the model lost none there in round 42, so FEWER is as good as out). Q4 CANNOT 45, BETTER 30, WORSE 25. Q5 WORSE 70, CANNOT 25, BETTER 5. Q6 FEWER 99. Q7 WORSE 70,
  CANNOT 25, BETTER 5.
* The page's rule HOLDS 80.
* Described: some strike of the thirteen takes a WARY2 fly of some draw (85); WARY2 jumps farther off than the model in the scene it learned in, on the mean (90); 8 to 26 first tries are low (75); at most one draw ends
  with no try at 0.935 (85).
A word that does not come is said so.

## 7. The result (2027-01-01; run once in 144.7 minutes, committed unread at cd0e98cce, then read once)
**THE CHECKS HOLD.** 64 draws, each with the tries the rule asks for; draw 1 done twice the same.

| | fewer or above / more or below / equal | p | the word |
|---|---|---|---|
| Q1 | 63 / 1 / 0 | 7.0e-18 | `WITH STALKING HANDS ABOUT THE CIRCUIT THAT LEARNED WITH STALKING HANDS ESCAPES BETTER THAN THE ONE THAT LEARNED WITHOUT THEM` |
| Q2 | 64 / 0 / 0 | 1.1e-19 | `AT A POUNCE WITH NO LOOK THE CIRCUIT THAT LEARNED WITH STALKING HANDS LOSES FEWER LIVES THAN THE ONE THAT LEARNED WITHOUT THEM` |
| Q3 | 0 / 0 / 64 | 1 | `AT A POUNCE WITH NO LOOK THE CIRCUIT THAT LEARNED WITH STALKING HANDS CANNOT BE TOLD APART FROM THE MODEL SET FOR EVERY SPEED` |
| Q4 | 26 / 38 / 0 | 0.17 | `WITH STALKING HANDS ABOUT THE CIRCUIT THAT LEARNED WITH STALKING HANDS CANNOT BE TOLD APART FROM THE MODEL SET FOR EVERY SPEED` |
| Q5 | 4 / 60 / 0 | 7.4e-14 | `AT STRAIGHT STRIKES THE CIRCUIT THAT LEARNED WITH STALKING HANDS ESCAPES WORSE THAN THE ONE THAT LEARNED WITHOUT THEM` |
| Q6 | 64 / 0 / 0 | 1.1e-19 | `AT A VERY SLOW CREEP AND A DASH THE CIRCUIT THAT LEARNED WITH STALKING HANDS LOSES FEWER LIVES THAN THE ONE WHOSE EYE STOPS` |
| Q7 | 4 / 60 / 0 | 7.4e-14 | `WITH STALKING HANDS ABOUT THE CIRCUIT THAT LEARNED WITH STALKING HANDS ESCAPES WORSE THAN THE HAND RULE THAT GOES BY SIZE` |

**`THE WARY FLY HOLDS UP AND GOES ON THE PAGE`**: its worst of the thirteen is 0.366 in 100.

Strikes that took it, all draws together (WARY2; the same fly without the stalking hands, WIDE2; the model set for every speed):

| strike | WARY2 | WIDE2 | the model |
|---|---|---|---|
| the scene it learned in | 20 of 241772 | 31817 of 201514 | 0 of 239798 |
| straight in, every speed | 0 of 239892 | 7 of 231801 | 0 of 234842 |
| 0.3 to 1.6, stands 10, dashes | 0 of 18457 | 11694 of 12250 | 0 of 18117 |
| 0.15 to 1.8, dashes | 159 of 43395 | 15009 of 15009 | 0 of 43176 |
| 0.05 to 1.8, dashes | 0 of 13836 | 8881 of 8881 | 0 of 13789 |
| 0.05 to the end | 0 of 14137 | 7952 of 8671 | 0 of 14026 |
| the other eight | 0 | 0 | 0 |

* **Practice is enough.** The circuit had not lacked the means to be wary; no hand it had met had asked it to be.
* **What it costs.** It jumps at 2.24 cells on the mean where the model goes at 1.85 and the rule at 1.57, and every jump costs feeding: straight strikes score 0.9518 against WIDE2's 0.9580, which loses almost nothing there either.
* **Not every draw is safe.** The 159 are three draws' (29 with 94, 26 with 64, 44 with 1), and eleven draws lose 20 between them in the scene they learned in. The model and the hand rule lose none anywhere.
* **One number does as well.** "Jump when it looks this big" scores above the trained circuit on 60 draws of 64, by 0.006 on the mean.

What was expected and came: all twelve. Q1 to Q7 each got the word given the most; the page's rule holds; a strike of the thirteen does take some draw's fly; WARY2 goes farther off than the model; 9 first tries were low
(8 to 26); one draw ended with no try at 0.935 (at most one).

## 8. A sixth fly on catch-the-fly.html, 2027-01-01 (looked at while it was built; nothing here is a registered test)
By the rule of section 4 it is draw 1's: score 0.95627 in the scene it learned in, and no life lost of the 11375 strikes it met. Its record is copied into `brain/flyEscapeWaryPage.jsonl` (3 kB), byte for byte.
* **A hand that stays on the table does not catch it**: the gate's 20 ways and 48 of a scratch script, 300 goes each, none once.
* **Over the edge is the one way, and it is narrower**: 64 of 300 of its own landings, where the wary model falls 190 times. The wary model lets one look pass, and this fly goes on the first. A hand covers 1.2 cells in a tick and
  catches at 0.7, so a fly within 1.9 cells of the edge is caught before anything has been told it. A "fly" that jumps at whatever it sees is caught in the same places and no others. In this game no fly can do better.
