# The correction before the turn and after it (registration)

**Registered 2026-12-04, before any code of this round exists.** Keith, of the rounds suggested after the gated-tally
round: "Let's do 2 then 1, then 3 ... and let's do item 5"; this is the first, the backlog's `fly-gain-set-off`: why the
corrected fly sets off better on the lives the own tally homes poorly, and why it gives part of the lead back late.

The way-home round found the gain and the cost are both made in the first 100 ticks home, and the corrected fly's lead at
1,200 larger than its whole final gain. The gated-tally round found that disagreement at the turn does not pick out the
lives the correction costs. **This round splits the correction in time, into the part laid before the turn and the part
laid after it, and asks whether correcting only after the turn finds home better than the full correction.**

## 1. What was measured before this note (scratch code; not committed)
On SCOPING lives (400000001 + 7919 k, k < 150; the way-home round's, never to be one of a round's), four committed flies
(HOMEP draw 1, COURSE64 draw 2, HOME16 draw 3, H16BYC draw 4), four ways: the own tally, the corrected tally (g 2, tau 175),
**BEFORE** (corrected until the turn, g 0 from it) and **AFTER** (g 0 until the turn, g 2 from it). Lives cut at the median
of the four flies' mean own home (not two ways round). Gain over own, LOW half / HIGH half / all:
* corrected: +0.116 / -0.096 / +0.010
* BEFORE: +0.049 / -0.094 / -0.023
* AFTER: +0.072 / -0.007 / +0.033

So on these lives **the cost on the homed lives is laid before the turn**, and the gain on the others is laid partly
before and partly after (+0.049 and +0.072, together +0.121 against the full +0.116). **The set-off lead is BEFORE's**:
the distance at 1,100 over the turn's on the LOW half is own 1.109, corrected 0.977, BEFORE 1.037, AFTER 1.144 -- AFTER is
behind at 1,100 and makes its gain later. |the tally's aim| at the turn differs little between ways (LOW 0.577 own, 0.531
corrected), and the corrected tally's aim is the smaller on about half the lives at the turn and at 1,100 alike.

## 2. The ways, the flies, the lives
* **The tally**: `brain/rl/splitTally.mjs`, brain/rl/correctingTally.mjs's corrected tally with one change: g is gB on
  the ticks whose observation's clock reads below HOME_AT (1,000) and gA from HOME_AT on. The memory (each tick's step,
  decaying by exp(-1 / tau)) is kept on every tick whatever g is, so AFTER re-lays steps taken before the turn when the
  compass corrects after it. **OWN** (0, 0) is brain/rl/homingFly.mjs's HomingFly to the bit; **CORR** (2, 2) is
  CorrectingTally(g 2, tau 175) to the bit; **BEFORE** (2, 0); **AFTER** (0, 2). Tau 175 throughout.
* **The flies**: C26, the 48 committed flies (HOMEP, COURSE64, HOME16, H16BYC, draws 1 to 12), 26-type scene, each flown
  the four ways a life at a time. A life's home is the many-lives round's to the bit. Beside each home, each way: **the
  distance from home at tick 1,100 over the distance at the turn**, rounded to 4 decimals.
* **The lives**: **J1** = 450000001 + 7919 k and **J2** = 460000001 + 7919 k, k < 1,200; none of any earlier fly round's,
  nor of any round's SCOPING lives.
* **The tie**: on J1 also the first 3 of fly-tally-correct's HELD lives, OWN's and CORR's homes the audit's committed
  homes to the bit. **The recheck**: HOMEP draw 1 on J1's first 50 lives flown a second time, everything the same.

## 3. The reading (alpha 0.01; the checks first)
A life's difference is its mean over the 48 flies. The many-lives round's rule on each set: Student's t and a percentile
99% bootstrap (100,000 resamples, mulberry32 seed 20261210, one stream: S1 on J1, S1 on J2, S2 on J1, S2 on J2); a set's
word BETTER if both say BETTER, WORSE if both say WORSE, else CANNOT.
* **S1: AFTER less CORR.** **CORRECTING ONLY AFTER THE TURN FINDS HOME BETTER THAN THE FULL CORRECTION** if BETTER on both
  sets; **... WORSE THAN THE FULL CORRECTION** if WORSE on both; else **CANNOT BE TOLD**.
* **S2: AFTER less OWN.** **CORRECTING ONLY AFTER THE TURN FINDS HOME BETTER THAN THE FLY'S OWN** if BETTER on both;
  **WORSE** if WORSE on both; else **CANNOT BE TOLD**.
* **The checks**: every fly once on each set with its committed weights; a home in [0, 1] and a distance that is finite and
  not below 0 for every life all four ways; the tie the audit's committed homes to the bit; the audit's file as committed;
  the recheck the same.
* **Described**: on each set, each way's mean gain over OWN; lives cut at the median of their 48-fly OWN home (a tie HIGH),
  each half's gain of CORR, BEFORE and AFTER over OWN and each way's E100 (OWN's distance at 1,100 less the way's); BEFORE
  less OWN's t on each set.

## 4. Expectations, written before the code
S1 BETTER on both sets: 55 (+0.023 on 150 scoping lives of four flies). S1 WORSE on both: 10. S2 BETTER on both: 85.
Described: the HIGH half's AFTER gain within 0.02 of 0 on both sets, 65; the LOW half's E100 of BEFORE above AFTER's on
both sets, 80.

## 5. What it would and would not mean
S1 BETTER would say these flies find home better if their tally lays the compass's corrections only on the way home than
all life long: the correction laid on the way out is what costs the homed lives. It would not say why the correction laid
before the turn costs them, nor that a fly does this, nor that it holds outside these flies and this scene. CANNOT BE TOLD
would say the two are within what two sets of 1,200 lives can tell. Nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
96 jobs (48 flies on two sets, four ways) plus the recheck, about 12 minutes each: about five hours on four cores.
`node tools/ship/takeFlyGainSetOff.mjs run [--jobs N]` -> `brain/flyGainSetOffRound.jsonl`, committed byte for byte
before `node tools/ship/takeFlyGainSetOff.mjs read`. The verdict will be section 7, "The result".

## 7. The result (read once, 2026-12-04, from `brain/flyGainSetOffRound.jsonl` as committed unread at 9af3410eb)
97 records, sha256 11040ccad322b273737000a35355bb9ecb93418268f775cb32da110d7cacf0d5; **two starts**: the container
restarted at 04:39 with 73 records written, and `run` went on from the file (24 jobs, 84.9 minutes). Every record is one
job's whole output, and a job's homes depend on nothing but its fly and its lives, so the restart changes no record; the
re-flight in the gate's verdict section checks two of them to the bit. The checks hold: the audit's file as committed, 48
flies on both sets once each with their committed weights, a home and a distance for every life all four ways, the tie
lives the audit's homes to the bit, HOMEP draw 1 the same twice.

**S1: CANNOT BE TOLD. S2: CORRECTING ONLY AFTER THE TURN FINDS HOME BETTER THAN THE FLY'S OWN.**
* **S1, AFTER less CORR**: J1 +0.0119 (t 1.97, 99% [-0.0036, +0.0278]) CANNOT; J2 -0.0022 (t -0.35, 99% [-0.0184,
  +0.0140]) CANNOT.
* **S2, AFTER less OWN**: J1 +0.0368 (t 9.22, 99% [+0.0265, +0.0471]) BETTER; J2 +0.0328 (t 8.55, 99% [+0.0230,
  +0.0427]) BETTER.

Described (J1 / J2):
* Gain over OWN, all lives: CORR +0.0248 / +0.0350; BEFORE -0.0198 / -0.0075 (t -3.22 / -1.20); AFTER +0.0368 / +0.0328.
* LOW half: gain CORR +0.1345 / +0.1519, BEFORE +0.0539 / +0.0732, AFTER +0.0800 / +0.0714; E100 CORR +0.0867 / +0.0849,
  BEFORE +0.0511 / +0.0425, AFTER +0.0275 / +0.0280.
* HIGH half: gain CORR -0.0849 / -0.0819, BEFORE -0.0935 / -0.0882, AFTER -0.0065 / -0.0058; E100 CORR -0.0640 / -0.0970,
  BEFORE -0.0694 / -0.0897, AFTER -0.0083 / -0.0089.

**The expectations, against what came.** S1 BETTER on both sets, 55: **did not come** (J1 +0.012, J2 -0.002). S1 WORSE on
both, 10: did not come. S2 BETTER on both, 85: came. The HIGH half's AFTER gain within 0.02 of 0 on both sets, 65: came
(-0.0065, -0.0058). The LOW half's E100 of BEFORE above AFTER's on both sets, 80: came (0.0511 / 0.0275, 0.0425 / 0.0280).

**What the described numbers add.** The scoping's split holds on 2,400 fresh lives of 48 flies. **The cost on the homed
lives is laid before the turn**: BEFORE costs the HIGH half as much as the full correction (-0.094 / -0.088 against -0.085
/ -0.082), AFTER almost nothing (-0.006 on both sets). **The gain on the others is laid in both parts, and the two parts
add**: BEFORE + AFTER on the LOW half is +0.134 / +0.145 against CORR's +0.135 / +0.152. The set-off lead (E100) on the LOW
half is mostly BEFORE's, as the scoping said; AFTER makes its gain later in the return. So AFTER keeps a little over half
of the LOW half's gain and almost none of the HIGH half's cost, and over all lives that comes to about the full
correction's mean gain, not more: the trade the gated round found with a gate (K1 CANNOT, K2 BETTER), found here with a
clock.

**What it means.** On these flies the correction laid on the way out is where the cost on the homed lives comes from, and
a tally corrected only on the way home finds home better than the fly's own on both sets. **What it does not mean**: it
does not say AFTER is better than the full correction (S1 could not be told); it does not say why the correction laid on
the way out costs the homed lives, nor that a fly corrects its tally only on the way home, nor that it holds outside these
flies and this scene. Nothing here is of the animal.

**Added 2026-12-23, after `brain/FLY_GAIN_EVEN_CUT_WIP.md` was read (its section 8).** S1 and S2 are over all lives and stand. The
described halves are cut on OWN. Cut on the mean of the two homes, BEFORE costs both halves on both sets (J1 LOW -0.020 HIGH
-0.019, J2 -0.001 and -0.014), and the full correction and AFTER harm neither. So "the cost on the homed lives is laid before the
turn" should be read as: the correction laid before the turn costs a little whichever lives it is on, and the gain is made after
it. The words above stay as they were read.
