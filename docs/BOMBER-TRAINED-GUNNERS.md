# The gunners trained for this bomber, against today's fighters (backlog `bomber-trained-gunners`)

Keith, 2026-12-22: "lets do the next round". This one was picked because the page offers it and nothing had measured it.

## What is known before this round

- **The page lets a person choose who works the guns.** Its "gunners' hand" box offers the hand gunner's rule (the default) or a network in every seat, behind the same sight. Two of the networks were trained for this bomber on 2026-11-30, behind the **green** sight (`docs/BOMBER-GUNNER-TRAINING.md`). They learned mostly to fire: about ten times as many rounds as the rule.
- **They were judged on 12 fights,** against the trainers of that day: 90 s fights, the PD autopilot, no trim, no keeping apart, no jets. Every one of those has changed on the page since.
- **The page's opening fight still has no fair start head-on.** With the rule and `regular` gunners, the fruit fly's trainers down about 1 bomber in 12 there. The other three starts are fair.
- **Each of the page's three fights has needed its own number** to be fair against the rule on the `regular` sight: the GPU Brain two trainers (`docs/BOMBER-GPU-FAIR.md`), the jets two (`docs/BOMBER-JET-FAIR.md`), and the fruit fly three, fair but for head-on.
- **Not flown in any round:** any network hand against today's trainers or jets.

## What was measured on practice seeds, before registering

Seeds 21-52 (32, not round seeds), the page's fights as it flies them today. FLYNET is the fruit fly's network and GPUNET the GPU Brain's, both trained for this bomber. (Seeds 21-23 were the training's audit fights; no search saw them.) Bombers down of 32, survivors in brackets:

| fighters | sight, hand | beam | behind | head-on | mixed | down of 128 |
|---|---|---|---|---|---|---|
| **3 fruit fly trainers** | `regular`, the rule (the page) | 19 (13) | 23 (9) | 0 (31) | 21 (11) | **63** |
| | `regular`, FLYNET | 0 | 0 | 0 | 0 | 0 |
| | `regular`, GPUNET | 0 | 0 | 0 | 0 | 0 |
| | `green`, the rule | 32 (0) | 32 (0) | 27 (2) | 32 (0) | 123 |
| | **`green`, FLYNET** | 12 (20) | 14 (18) | 7 (23) | 11 (21) | **44** |
| | **`green`, GPUNET** | 6 (26) | 12 (20) | 6 (24) | 11 (21) | **35** |
| 4 fruit fly trainers | **`green`, FLYNET** | 25 (7) | 22 (10) | 13 (16) | 24 (8) | **84** |
| | **`green`, GPUNET** | 19 (13) | 21 (11) | 12 (16) | 23 (9) | **75** |
| 5 fruit fly trainers | `green`, FLYNET | 29 (3) | 28 (4) | 24 (6) | 29 (3) | 110 |
| | `green`, GPUNET | 28 (4) | 28 (4) | 23 (7) | 29 (3) | 108 |
| 2 GPU Brain trainers | `regular`, the rule (the page) | 7 (25) | 27 (5) | 13 (19) | 23 (9) | 70 |
| | `regular`, FLYNET | 0 | 1 | 0 | 2 | 3 |
| | `green`, FLYNET | 0 (32) | 9 (23) | 8 (24) | 5 (27) | 22 |
| **3 GPU Brain trainers** | **`green`, FLYNET** | 9 (23) | 20 (12) | 21 (10) | 10 (22) | **60** |
| | `green`, GPUNET | 6 (26) | 18 (14) | 19 (12) | 9 (23) | 52 |
| 4 GPU Brain trainers | `green`, FLYNET | 19 (13) | 25 (7) | 28 (3) | 24 (8) | 96 |
| **2 jets** | `regular`, the rule (the page) | 11 (21) | 25 (7) | 27 (5) | 22 (10) | 85 |
| | `regular`, FLYNET | 3 (29) | 20 (12) | 27 (5) | 13 (19) | 63 |
| | **`green`, FLYNET** | 9 (23) | 23 (9) | 27 (5) | 24 (8) | **83** |
| | `green`, GPUNET | 11 (21) | 27 (5) | 27 (5) | 22 (10) | 87 |

Also seen, three fruit fly trainers: the `middle` sight with FLYNET 16 down and with GPUNET 5; `ace` with either hand 0; the battleship's two networks on `regular` 0 and 1, on `green` 40 and 23.

- **Behind the page's default sight, a trained hand ends the trainers' chances.** It sees well and fires ten times as much.
- **Behind the green sight it was trained for, it makes the fruit fly's fight one from every start,** head-on included.
- **One set of gunners might suit every fight on the page:** the green sight with FLYNET, against three trainers of either pilot and two jets.
- These numbers were seen before registering, and the setups below were chosen from them.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No engine or page change.** Every setup is the page's own fight, at scale 2, from `beam`, `stern`, `head-on` and `mixed`:

| setup | fighters | sight | hand |
|---|---|---|---|
| **PAGE** (the page's opening fight) | 3 fruit fly trainers | `regular` | the rule |
| **FLY3** | 3 fruit fly trainers | `green` | FLYNET |
| **MLP3** | 3 fruit fly trainers | `green` | GPUNET |
| **FLY4** | 4 fruit fly trainers | `green` | FLYNET |
| **MLP4** | 4 fruit fly trainers | `green` | GPUNET |
| **FLY3R** | 3 fruit fly trainers | `regular` | FLYNET |
| **BRAIN3** | 3 GPU Brain trainers | `green` | FLYNET |
| **JET2** | 2 jets | `green` | FLYNET |

- **The trainers** fly as the page flies them: 240 s, the trim except for the GPU Brain's that start on the beam, kept apart. Both pilots are the ones trained to fight.
- **The jets** fly as the page builds them: the jet default, 300 s, no radius option (so 1.15x), then `JL.wrapPage` by each jet's start.
- **The hands** are the page's own files: FLYNET is `brain/bomberSeatGunnerWeights.json`, GPUNET is `brain/bomberSeatGunnerMlpWeights.json`, given to `BF.build` as its `network` as the page gives them. No network is trained or changed.

**Seeds and size.** Fresh seeds 10301-10364 (64). 32 arms, 2048 fights.

**What is recorded, per fight:** the bomber's end and when, each fighter's end, the hits on the bomber, the rounds its gunners fired and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. The height round's unflyable-arm rule applies.

**FAIR** is the rule of the rounds before: at least 6 of 64 down and at least 6 surviving from each start, and between 64 and 192 of 256 down in all.

**THE READINGS (fixed now):**
1. "**TRAINED GUNNERS MAKE THE FRUIT FLY'S FIGHT FAIR: <setups>**", naming each of FLY3, MLP3, FLY4 and MLP4 that is fair. "**NOT SHOWN**" if none is, saying what fails in each.
2. "**HEAD-ON OPENS UP**" if FLY3 downs at least 6 more of 64 head-on bombers than PAGE. "**NOT SHOWN**" otherwise.
3. "**THE EVENEST IS <setup>**": of FLY3, MLP3, FLY4 and MLP4, the fair one with bombers down closest to 128 of 256; on a tie, the one listed first. "**NONE**" if none is fair.
4. "**THE SAME GUNNERS SUIT THE GPU BRAIN**" if BRAIN3 is fair. "**NOT SHOWN**" otherwise, naming what fails.
5. "**THE SAME GUNNERS SUIT THE JETS**" if JET2 is fair. "**NOT SHOWN**" otherwise, naming what fails.
6. "**ON THE DEFAULT SIGHT THE TRAINERS ARE HOPELESS**" if FLY3R downs at most 12 of 256. "**NOT SHOWN**" otherwise, saying how many.
7. "**TODAY'S OPENING FIGHT IS NOT FAIR**" if PAGE is not fair, naming what fails. "**TODAY'S OPENING FIGHT IS FAIR**" otherwise.

**What the readings mean (written now):**
- **1 names FLY3, and 4 and 5 are shown:** one set of gunners would suit every fight on the page, with three trainers for either pilot and two jets. The page could open with the green sight and FLYNET, and the GPU Brain would go back to three trainers while they are chosen. That is the largest change this round could argue for, and it changes what a person meets first: the gunners would be networks that spray, not the rule.
- **1 names FLY3 or FLY4 and 4 or 5 is not shown:** the trained gunners suit the opening fight and not the others. They would be better offered as a pair to choose than as the default.
- **6 shown:** the page's box lets a person pick a hand that makes the trainers hopeless without saying so. Picking a hand trained for this bomber could set the sight to `green`, the one it was trained behind, whatever the other readings say.
- **2 not shown with 1 shown:** head-on passes without having moved much, so the claim is the weaker one.
- **7 "fair":** head-on is close to a coin toss there (about 5 of 64, 6 needed), and one pass would not make it fair.
- **A pass within 2 of a limit** should be confirmed on fresh seeds before it goes on the page.
- Changing the page is Keith's call in every case.

**Also reported, per arm:** bombers down, survived and rammed; fighters lost, by how; the median length of a fight and the median rounds fired by the gunners.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 names FLY3 | 85 |
| Reading 1 names MLP3 | 55 |
| Reading 1 names FLY4 | 80 |
| Reading 1 names MLP4 | 88 |
| Reading 2 | 70 |
| Reading 3 names MLP4 | 60 |
| Reading 4 | 90 |
| Reading 5 | 78 |
| Reading 6 | 97 |
| Reading 7, not fair | 60 |
| No arm unflyable | 92 |

**What it will not say.** It covers scale 2. The networks reward firing, and rounds are free: whether a crew would fire like that is not asked. The battleship's networks and the `middle`, `ace` and `perfect` sights are not flown.

**Cost:** 2048 fights of up to 300 s. The tool will be `tools/ship/bomberTrainedGunners.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-trained-gunners.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-22 (read once, `node tools/ship/bomberTrainedGunners.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. On it the bomber lived through every FLY3 and FLY3R fight and went down in half of the page's. Twenty-one sabotages went red by name and are in the gate's header; one of them showed a gate row trusting the tool's own file names, and the row was tightened before the round. The record was committed unread, then read once.

**Valid: all 2048 fights.** No arm was unflyable and no bomber was rammed.

Bombers shot down of 64 (survivors in brackets):

| setup | beam | behind | head-on | mixed | down of 256 | rounds a fight | fair? |
|---|---|---|---|---|---|---|---|
| PAGE: 3 fruit fly, `regular`, the rule | 43 (21) | 42 (22) | **3** (61) | 34 (30) | 122 | about 450 | no |
| **FLY3: 3 fruit fly, `green`, FLYNET** | 27 (37) | 26 (38) | **18** (46) | 23 (41) | **94** | about 2300 | **yes** |
| MLP3: 3 fruit fly, `green`, GPUNET | 14 (50) | 21 (43) | 11 (53) | 15 (49) | 61 | about 2200 | no |
| **FLY4: 4 fruit fly, `green`, FLYNET** | 45 (19) | 42 (22) | 35 (29) | 50 (14) | **172** | about 2500 | **yes** |
| **MLP4: 4 fruit fly, `green`, GPUNET** | 33 (31) | 39 (25) | 26 (38) | 46 (18) | **144** | about 2500 | **yes** |
| FLY3R: 3 fruit fly, `regular`, FLYNET | 2 (62) | 2 (62) | 0 (64) | 0 (64) | 4 | about 1600 | no |
| **BRAIN3: 3 GPU Brain, `green`, FLYNET** | 14 (50) | 36 (28) | 42 (22) | 27 (37) | **119** | about 2100 | **yes** |
| **JET2: 2 jets, `green`, FLYNET** | 22 (42) | 57 (7) | 55 (9) | 46 (18) | **180** | 135 to 1240 | **yes** |

(Rounds are the medians of the four starts, rounded.)

**THE READINGS:**
1. **TRAINED GUNNERS MAKE THE FRUIT FLY'S FIGHT FAIR: FLY3, FLY4, MLP4.** MLP3 misses by 3 bombers in all: 61 down, 64 needed.
2. **HEAD-ON OPENS UP:** 3 of 64 down on the page, 18 with FLY3.
3. **THE EVENEST IS MLP4:** 144 of 256 down, 16 from even.
4. **THE SAME GUNNERS SUIT THE GPU BRAIN:** 119 of 256 down, 9 from even.
5. **THE SAME GUNNERS SUIT THE JETS,** narrowly: from behind 7 bombers survive, 6 needed.
6. **ON THE DEFAULT SIGHT THE TRAINERS ARE HOPELESS:** 4 of 256 bombers down.
7. **TODAY'S OPENING FIGHT IS NOT FAIR:** head-on, 3 of 64 down.

**What it means (per the meaning written first).**
- **1 names FLY3, and 4 and 5 are shown:** one set of gunners suits every fight on the page, with three trainers for either pilot and two jets. The page could open with the green sight and FLYNET. **For the jets that needs confirming first:** their pass is within 2 of a limit, and from behind these gunners do worse than the page's own (7 survive, against 18 in `docs/BOMBER-JET-FAIR.md`).
- **6 is shown,** so whatever else is decided, picking a hand trained for this bomber could set the sight to `green`. Today the page lets a person end the trainers' chances with one box and does not say so.
- **FLY3's four starts are the most alike in the round:** 27, 26, 18 and 23 of 64 down. It leans to the bomber (94 of 256). A fourth trainer turns it round (172).
- **The gunners fire about five times as much,** and shoot down more trainers: 637 of 768 with FLY3, 548 on the page.
- Changing the page is Keith's call.

**Expectations against the outcome:**
- Reading 1 names FLY3 (85), FLY4 (80) and MLP4 (88): yes. MLP3 (55): **no**.
- Reading 2 (70): shown.
- Reading 3 names MLP4 (60): yes.
- Reading 4 (90) and 5 (78): shown.
- Reading 6 (97): shown.
- Reading 7, not fair (60): yes.
- No arm unflyable (92): held.

**Keith's call, 2026-12-23:** "Pair with green sight". In bomber.html's gunners' hand list, picking either hand trained for this bomber now sets the gunners' sight to `green`, and leaving them for another hand sets it back to `regular`. A sight set after stays, through a change of attack and between the two trained hands; switching between any other hands leaves it alone. The page still opens with the rule and `regular` gunners, and the battleship's two hands, trained for another ship, do not move the sight.

**Since later on 2026-12-23** the two hands trained in the battleship bring `green` as well ("Pair with green", `docs/BOMBER-SHIP-HANDS.md`).

**What this leaves as it was:** the number of fighters. With the GPU Brain trained to fight the page sets two trainers, which is fair against the rule. Against the trained hand and the green sight two are too few on practice seeds (22 of 128 bombers down, none from the beam), and three are fair (BRAIN3).

**Keith's second call, 2026-12-23:** "Use three with trained". While a hand trained for this bomber is picked, the GPU Brain trained to fight now gets three trainers, and two otherwise, whichever of the two choices is made last and when coming back from the jet. A number set after stays. The gunners' hand moves no other pilot's number, nor the jets'. BRAIN3 is the evidence for the fruit fly's network (119 of 256 bombers down, fair). For the GPU Brain's own gunner network there are only the practice seeds above: 52 of 128 down, and fair by the rule cut in half.

**Keith's third call, 2026-12-23:** "Open with trained", after `docs/BOMBER-TRAINED-CONFIRM.md` settled the jets. bomber.html now opens with FLYNET at the guns and the green sight: this round's FLY3 fight. In its three other fights the numbers are as set above: the GPU Brain trained to fight gets three trainers and the jets two, against these gunners unless another hand is picked.
- **A link still says what it means.** One that names a hand gets it, one that names a sight and no hand keeps the rule, and one that names neither opens as the page does.
- **If FLYNET's file does not load,** the page opens as it did before: the rule and `regular` gunners.
- **The opening fight itself** (beam, seed 1) is close: the gunners shoot down two of the three trainers, and the last brings the bomber down at 27 s.
- **The bomber's card names who works the guns.** It had said "hand rule" whoever did.
- `BF.DEFAULT_GUNNERS` stays `regular` and `BF.build` still gives every seat the rule unless told otherwise, so finished rounds reproduce.

**Added 2026-12-23:** MLP3, which missed being fair here by 3 bombers, was flown again with the page's gunners as they are now, the lead carried on: 146 of 512 down, fair (`docs/BOMBER-PAGE-FIGHTS.md`).
