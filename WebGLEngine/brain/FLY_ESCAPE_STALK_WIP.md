# Escape round 42: do the flies trained at every speed hold up against a pounce and a very slow creep (registered 2027-01-01, before any of them was flown at either)

Library `tools/ship/flyEscapeStalk.mjs`, command `tools/ship/takeFlyEscapeStalk.mjs`, gate `tools/ship/flyEscapeStalk-selfcheck.mjs`, results `brain/flyEscapeStalkRound.jsonl`.

## 1. What is asked
Round 40's flies, trained at every speed from 0.15 to 1.2 cells a tick, lose few lives to a strike that comes straight in at either end. Round 41 found a strike that stops at 1.6 cells and then dashes to catch the
earlier trained fly 98 times in 100; and on catch-the-fly.html a hand that creeps at 0.05 to 1.8 cells and dashes beat all four flies. Neither is a strike the new flies trained on. Do they hold up, and does one of
them go on the page? **Nothing is trained.**

## 2. The flies
Seven ways. As committed: HELD2, MODELOPEN, OPEN2 and SHOWN (rounds 36 and 38), WIDE2 (round 40's, after its finer steps). And the two settings for every speed of round 40: MODELWIDE, the published model at 1.5 mV
and 40 ms, and RULEWIDE, "jump when the rate reads 2.5". HELD2 has the eye that stops at 29 degrees, all others the open one.

## 3. The strikes
Thirteen: round 41's ten as they were (creeping at 0.3; eight stops of 10 ticks from 1.6 to 4.4 cells; one dash from 2.8 without a stand), and three slower: creeping at 0.15 to 1.8 cells and dashing at once at 1.2;
creeping at 0.05 to 1.8 and dashing at once; and creeping at 0.05 to the end. From 1.6 and from 1.8 a dash of 1.2 lands before the fly looks again, so only a fly that has jumped by then is safe: that is how the
scene is made and no finding. A life is 160 ticks at the ten and 640 at the three, because a strike begins 12 to 16 cells off and a creep of 0.05 takes up to 320 ticks. The flies are not told the time.
Each draw has 250 lives of its own, mixedLives(2,050,000,000 + 10,000 k, 250), the same for every way and strike.

## 4. The questions
The exact sign test is over the 64 draws, ties left out, two-sided, on lives lost. Six tests at 0.01 each, no correction across them.

| | weighed | the words |
|---|---|---|
| Q1 | WIDE2 against OPEN2, creeping at 0.3, standing 10 ticks at 1.6, dashing | `AT A POUNCE WITH NO LOOK THE CIRCUIT TRAINED AT EVERY SPEED LOSES FEWER LIVES THAN THE ONE TRAINED AT THE OLD SPEEDS`; `AT A POUNCE WITH NO LOOK THE CIRCUIT TRAINED AT EVERY SPEED LOSES MORE LIVES THAN THE ONE TRAINED AT THE OLD SPEEDS`; `AT A POUNCE WITH NO LOOK THE CIRCUIT TRAINED AT EVERY SPEED CANNOT BE TOLD APART FROM THE ONE TRAINED AT THE OLD SPEEDS` |
| Q2 | WIDE2 against HELD2, creeping at 0.3, standing 10 ticks at 1.6, dashing | `AT A POUNCE WITH NO LOOK THE CIRCUIT TRAINED AT EVERY SPEED LOSES FEWER LIVES THAN THE ONE WHOSE EYE STOPS`; `AT A POUNCE WITH NO LOOK THE CIRCUIT TRAINED AT EVERY SPEED LOSES MORE LIVES THAN THE ONE WHOSE EYE STOPS`; `AT A POUNCE WITH NO LOOK THE CIRCUIT TRAINED AT EVERY SPEED CANNOT BE TOLD APART FROM THE ONE WHOSE EYE STOPS` |
| Q3 | WIDE2 against RULEWIDE, creeping at 0.3, standing 10 ticks at 1.6, dashing | `AT A POUNCE WITH NO LOOK THE CIRCUIT TRAINED AT EVERY SPEED LOSES FEWER LIVES THAN THE HAND RULE SET FOR THEM`; `AT A POUNCE WITH NO LOOK THE CIRCUIT TRAINED AT EVERY SPEED LOSES MORE LIVES THAN THE HAND RULE SET FOR THEM`; `AT A POUNCE WITH NO LOOK THE CIRCUIT TRAINED AT EVERY SPEED CANNOT BE TOLD APART FROM THE HAND RULE SET FOR THEM` |
| Q4 | WIDE2 against HELD2, creeping at 0.05 to 1.8, dashing | `AT A VERY SLOW CREEP AND A DASH THE CIRCUIT TRAINED AT EVERY SPEED LOSES FEWER LIVES THAN THE ONE WHOSE EYE STOPS`; `AT A VERY SLOW CREEP AND A DASH THE CIRCUIT TRAINED AT EVERY SPEED LOSES MORE LIVES THAN THE ONE WHOSE EYE STOPS`; `AT A VERY SLOW CREEP AND A DASH THE CIRCUIT TRAINED AT EVERY SPEED CANNOT BE TOLD APART FROM THE ONE WHOSE EYE STOPS` |
| Q5 | WIDE2 against MODELWIDE, creeping at 0.05 to 1.8, dashing | `AT A VERY SLOW CREEP AND A DASH THE CIRCUIT TRAINED AT EVERY SPEED LOSES FEWER LIVES THAN THE MODEL SET FOR THEM`; `AT A VERY SLOW CREEP AND A DASH THE CIRCUIT TRAINED AT EVERY SPEED LOSES MORE LIVES THAN THE MODEL SET FOR THEM`; `AT A VERY SLOW CREEP AND A DASH THE CIRCUIT TRAINED AT EVERY SPEED CANNOT BE TOLD APART FROM THE MODEL SET FOR THEM` |
| Q6 | WIDE2 against HELD2, creeping at 0.05 to the end | `AT A VERY SLOW CREEP ALONE THE CIRCUIT TRAINED AT EVERY SPEED LOSES FEWER LIVES THAN THE ONE WHOSE EYE STOPS`; `AT A VERY SLOW CREEP ALONE THE CIRCUIT TRAINED AT EVERY SPEED LOSES MORE LIVES THAN THE ONE WHOSE EYE STOPS`; `AT A VERY SLOW CREEP ALONE THE CIRCUIT TRAINED AT EVERY SPEED CANNOT BE TOLD APART FROM THE ONE WHOSE EYE STOPS` |

**The page's rule, set now.** The new fly goes on catch-the-fly.html if WIDE2 loses fewer than one in ten of the strikes met at the pounce from 1.6, all draws together, and Q4 does not say that it loses more than the
page's hardest. `THE NEW FLY HOLDS UP AND GOES ON THE PAGE`; otherwise `THE NEW FLY DOES NOT HOLD UP AND STAYS OFF THE PAGE`, and the page is left as it is.

The checks: rounds 35's, 36's, 38's and 40's files as committed; 64 draws, each once, of its own flies, settings and lives; every strike accounted for; draw 1 done a second time the same to the bit. If one fails
nothing is weighed. The results are committed before they are read.

## 5. What was known when this was written
Rounds 38 to 41 whole. Round 40 says where flies jump at a strike of 0.15: WIDE2 at 0.91 cells, RULEWIDE at 0.89, MODELOPEN at 1.63, HELD2 at 1.77, MODELWIDE at 2.21. So at the slower creeps WIDE2 should still sit
at 1.8 cells, and MODELWIDE should have gone. Round 41: at the pounce from 1.6 OPEN2 lost 98.28 percent, SHOWN 70.07, MODELOPEN and HELD2 none. On the page, one draw: the fly HELD2 was caught 285 times of 300 by the
creep of 0.05. No fly of the three new ways has been flown at any strike that stops.

## 6. What is expected (percent)
* Q1 FEWER 80, CANNOT 15, MORE 5. Q2 MORE 90, CANNOT 9, FEWER 1. Q3 CANNOT 50, MORE 30, FEWER 20. Q4 CANNOT 45, MORE 50, FEWER 5. Q5 MORE 92, CANNOT 7, FEWER 1. Q6 MORE 80, CANNOT 15, FEWER 5.
* The page's rule: does not hold up 88.
* Described: WIDE2 loses 30 to 90 percent at the pounce from 1.6 (65); none from any stop at 2.0 or more (70); over 90 percent at the creep of 0.15 and the dash from 1.8 (80); MODELWIDE loses under 1 percent at
  every one of the thirteen (60).
A word that does not come is said so.

## 7. The result (read once, 2027-01-01, from `brain/flyEscapeStalkRound.jsonl` as committed unread at 811c76b28; sha256 83f1338d1861...)
The checks held: the four earlier files as committed; 64 draws, each flown seven ways at thirteen strikes on its own 250 lives; every strike accounted for; draw 1 done twice the same. 5.1 minutes.

* **Q1, the pounce from 1.6, WIDE2 against OPEN2**: fewer on 22, more on 3, equal on 39; exact two-sided p 1.6e-4.
  `AT A POUNCE WITH NO LOOK THE CIRCUIT TRAINED AT EVERY SPEED LOSES FEWER LIVES THAN THE ONE TRAINED AT THE OLD SPEEDS`
* **Q2, the same, WIDE2 against HELD2**: fewer on 0, more on 64; p 1.1e-19.
  `AT A POUNCE WITH NO LOOK THE CIRCUIT TRAINED AT EVERY SPEED LOSES MORE LIVES THAN THE ONE WHOSE EYE STOPS`
* **Q3, the same, WIDE2 against RULEWIDE**: fewer on 23, more on 6, equal on 35; p 0.0023.
  `AT A POUNCE WITH NO LOOK THE CIRCUIT TRAINED AT EVERY SPEED LOSES FEWER LIVES THAN THE HAND RULE SET FOR THEM`
* **Q4, 0.05 to 1.8 and a dash, WIDE2 against HELD2**: equal on 64, for both lose every strike; p 1.
  `AT A VERY SLOW CREEP AND A DASH THE CIRCUIT TRAINED AT EVERY SPEED CANNOT BE TOLD APART FROM THE ONE WHOSE EYE STOPS`
* **Q5, the same, WIDE2 against MODELWIDE**: fewer on 0, more on 64; p 1.1e-19.
  `AT A VERY SLOW CREEP AND A DASH THE CIRCUIT TRAINED AT EVERY SPEED LOSES MORE LIVES THAN THE MODEL SET FOR THEM`
* **Q6, 0.05 to the end, WIDE2 against HELD2**: fewer on 0, more on 61, equal on 3; p 8.7e-19.
  `AT A VERY SLOW CREEP ALONE THE CIRCUIT TRAINED AT EVERY SPEED LOSES MORE LIVES THAN THE ONE WHOSE EYE STOPS`

**The page's rule**: `THE NEW FLY DOES NOT HOLD UP AND STAYS OFF THE PAGE`. WIDE2 loses 95.05 percent of the strikes at the pounce from 1.6, where under 10 was asked. The page is left as it is.

**Described, not tested**: the share of the strikes met that caught the fly.

| | 0.3 to the end | from 1.6 | 2.0 | 2.4 | 2.8 | 3.2 | 3.6 | 4.0 | 4.4 | 2.8, no stand | 0.15, from 1.8 | 0.05, from 1.8 | 0.05 to the end |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| HELD2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 51.91% | 100.00% | 0 |
| MODELOPEN | 0 | 0 | 0 | 100.00% | 100.00% | 0 | 100.00% | 100.00% | 0 | 100.00% | 93.52% | 100.00% | 0 |
| OPEN2 | 1.62% | 98.29% | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| SHOWN | 0 | 70.17% | 0 | 0 | 26.29% | 0 | 0 | 26.18% | 0 | 24.59% | 100.00% | 100.00% | 3.09% |
| WIDE2 | 0 | 95.05% | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 100.00% | 100.00% | 92.22% |
| MODELWIDE | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| RULEWIDE | 0 | 99.90% | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 100.00% | 100.00% | 100.00% |

**Against the expectations**: Q1 FEWER (80) **came**. Q2 MORE (90) **came**. Q3 CANNOT (50) **did not**: FEWER. Q4 MORE (50) **did not**: CANNOT. Q5 MORE (92) **came**. Q6 MORE (80) **came**. The page's rule (88) **came**.
Described: 30 to 90 percent from 1.6 (65) **did not**: 95.05; none from 2.0 or more (70) **came**; over 90 percent at 0.15 from 1.8 (80) **came**: all; MODELWIDE under 1 percent everywhere (60) **came**: none at all.
Eight of eleven.

**What it says, and what it does not.**
* **Training at every speed mends straight strikes and not the pounce.** From 1.6 the new fly is a little safer than the old (95.05 percent lost for 98.29), on 22 draws of 64. Like the old one it goes by how fast
  a hand grows, and a hand that creeps or stands hardly grows, so it is still sitting when the dash can no longer be seen coming.
* **It is caught by a creep of 0.05 without any dash**, 92.22 percent, on 61 draws. That speed is a third of the slowest it trained on.
* **Q4 had no room to answer**: every one of the trained and shown flies loses every strike of that kind. In this scene HELD2 does too, where on the page its one fly got away 15 times in 300.
* **The model set for every speed lost no life to any of the thirteen**, 243,122 strikes met. It goes by size with a delay, and at a slow hand it has gone by 2.2 cells, outside the reach of a dash. The price is in round 40:
  0.95742 a life at every speed against WIDE2's 0.95810, one tick of feeding in some five lives.
* It was not asked against all others here, and its two numbers were chosen on strikes that come straight in.

**Looked at afterwards, in the page's game, and not a test**: 300 goes at the model set for every speed with each of 40 scripted hands (steady at seven speeds from 0.02 to 1.2; creeping at 0.02, 0.05 or 0.15 to six
places from 1.89 to 3.0 and dashing; coming in fast to five places, standing 1, 3 or 10 ticks, and dashing). None caught it once.

## 8. A fifth fly on catch-the-fly.html, 2027-01-01 (looked at while it was built; nothing here is a registered test)
The model set for every speed (1.5 mV, 40 ms) is on the page as "the wary model". It jumps at 1.91 cells on average from the scene's own strikes (the early one 3.23, the first model 1.21).
* **A hand that stays on the table does not catch it**: 20 ways of 300 goes each, none once: straight in at five speeds, creeping and dashing, standing and dashing, going round it, rocking in and out, and waiting
  where it comes down. The first model is caught by 15 of the 20.
* **One way does.** A hand that leaves the table and comes in flat out over the nearest edge reaches a fly within 3.1 cells of that edge before it has answered its first look: 93 of 93 from 3 cells or less, 0 of 111 from
  more than 3.1. Over its own landings that is 190 goes of 300, and the other flies fall to it too (trained 188, shown 155, model 269, early 189).
* So it is not "the one nobody has caught", as section 7 would have had it. This is the game's table and not the scene: every strike of the scene is seen from 12 cells off or more. The hint says the way, and the game was not changed
  to close it.
