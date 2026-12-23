# The page's fights that no round has flown as they are now (backlog `bomber-page-fights`)

Keith, 2026-12-23: "Register page fights", from the round suggested after "Turn on both" changed the gunners in every fight on `bomber.html`.

## What is known before this round

Since `docs/BOMBER-JET-HEADON-GUNS.md` the page's gunners carry their lead on until it settles, in every fight, and see jets out to 900 m instead of 450. That round flew the page's fights against FLYNET, the fruit fly's gunner network, and two jets against the rule. It did not fly these:

| fight on the page | last round | with the gunners as they were |
|---|---|---|
| 2 jets, GPUNET | JETSG, `docs/BOMBER-TRAINED-CONFIRM.md` | 347 of 512 bombers down, fair |
| 3 GPU Brain trainers, GPUNET | BRAING, the same | 199 of 512, fair |
| 3 fruit fly trainers, GPUNET | MLP3, `docs/BOMBER-TRAINED-GUNNERS.md` | 61 of 256, **not fair**: 64 needed |
| 4 fruit fly trainers, GPUNET | MLP4, the same | 144 of 256, fair |
| 2 GPU Brain trainers, the rule | GPU2, `docs/BOMBER-GPU-FAIR.md` | 145 of 256, fair |

GPUNET is the GPU Brain's gunner network trained for this bomber. The page sets every number of fighters in the table by itself but the fourth fruit fly trainer, which a person has to choose.

## Seen on practice seeds, before registering

Seeds 21-52 (32, not round seeds), the page's own fights with today's gunners. Bombers down of 32 (survivors in brackets):

| fight | beam | behind | head-on | mixed | down of 128 |
|---|---|---|---|---|---|
| 2 jets, GPUNET | 8 (24) | 23 (9) | 22 (10) | 18 (14) | 71 |
| 3 GPU Brain trainers, GPUNET | 7 (25) | 18 (14) | 19 (12) | 9 (23) | 53 |
| 3 fruit fly trainers, GPUNET | 6 (26) | 12 (20) | 7 (23) | 11 (21) | 36 |
| 4 fruit fly trainers, GPUNET | 19 (13) | 21 (11) | 12 (16) | 23 (9) | 75 |
| 2 GPU Brain trainers, the rule | 7 (25) | 27 (5) | 13 (19) | 23 (9) | 70 |

With the lead as it was, the last of these also gave 70, with the same number from every start. These numbers were seen before registering. The fights were not chosen from them: they are the page's own, and the fourth fruit fly trainer is there because three missed last time.

## REGISTERED 2026-12-23, before its code and before any fight is flown

**No engine change and no page change.** Every setup is the page's own fight at scale 2, from `beam`, `stern`, `head-on` and `mixed`, with the lead carried on:

| setup | fighters | sight, hand | reach |
|---|---|---|---|
| **JETG** | 2 jets | `green`, GPUNET | 900 m |
| **BRAING** | 3 GPU Brain trainers | `green`, GPUNET | 450 m |
| **FLY3G** | 3 fruit fly trainers | `green`, GPUNET | 450 m |
| **FLY4G** | 4 fruit fly trainers | `green`, GPUNET | 450 m |
| **GPU2R** | 2 GPU Brain trainers | `regular`, the rule | 450 m |

- Jets and trainers fly as in the head-on guns round: the jets' line-up and 300 s; the trainers' trim, 240 s and the turn away from a team-mate, with no trim for a GPU Brain trainer that starts on the beam.
- The lead and the reach are said in every setup, so that the round reproduces whatever the defaults become.

**Seeds and size.** Fresh seeds 10801-10928 (128). 20 arms, 2560 fights.

**What is recorded, per fight:** the bomber's end and when, each fighter's end, the hits on the bomber, the hits its gunners landed, the rounds they fired and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. An arm is unflyable with 8 bombers fallen (touchdown or crashed).

**FAIR,** as in the two rounds before: at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all.

**THE READINGS (fixed now):**
1. "**THE GPU BRAIN'S GUNNERS SUIT THE JETS**" if JETG is fair. "**NOT SHOWN**" otherwise, naming what fails.
2. "**THEY SUIT THREE GPU BRAIN TRAINERS**" if BRAING is fair. "**NOT SHOWN**" otherwise, naming what fails.
3. "**THEY SUIT THREE FRUIT FLY TRAINERS**" if FLY3G is fair. "**NOT SHOWN**" otherwise, naming what fails.
4. "**THEY SUIT FOUR FRUIT FLY TRAINERS**" if FLY4G is fair. "**NOT SHOWN**" otherwise, naming what fails.
5. "**FOUR IS THE EVENER NUMBER AGAINST THEM**" if FLY4G's bombers down are at least 20 closer to 256 of 512 than FLY3G's. "**NOT SHOWN**" otherwise, saying both.
6. "**TWO GPU BRAIN TRAINERS SUIT THE RULE**" if GPU2R is fair. "**NOT SHOWN**" otherwise, naming what fails.

**What the readings mean (written now):**
- **This is the check.** A pass counts whatever its margin, and the margin is said.
- **1, 2 and 6 shown:** those fights stay as the page sets them.
- **1, 2 or 6 not shown:** the page sets up a one-sided fight there, and what fails says which side it favours. The number of fighters is the first thing to change.
- **3 shown:** three trainers can stay for the fruit fly whichever trained hand is picked. If it passes by fewer than 8 of 512, two rounds will have landed on the limit, one on each side, and the fight should be called borderline and not even.
- **3 not shown, 4 and 5 shown:** four trainers would suit the fruit fly while GPUNET is picked, as three suit the GPU Brain's trainers while a trained hand is.
- **3 and 4 both not shown:** no whole number of fruit fly trainers suits those gunners, and the page could say so.
- Changing the page is Keith's call in every case.

**Also reported, per arm:** bombers down, survived and rammed; fighters lost, by how; hits landed by the gunners; the median length of a fight and the median rounds fired.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 96 |
| Reading 2 | 95 |
| Reading 3 | 50 |
| Reading 4 | 95 |
| Reading 5 | 96 |
| Reading 6 | 94 |
| If reading 3 fails, it fails on too few down in all | 90 |
| No arm unflyable | 94 |

**What it will not say.** The page also offers other pilots, the battleship's two gunner networks, other sights and other numbers of fighters; none of those are flown. The opening fight as it was before 2026-12-23, three fruit fly trainers against the rule, is already known not to be fair (head-on, 3 of 64 down) and is not flown again.

**Cost:** 2560 fights of up to 300 s, about four minutes. The tool will be `tools/ship/bomberPageFights.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-page-fights.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-23 (read once, `node tools/ship/bomberPageFights.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. On it the bomber went down in 13 of the 20 fights. Twenty-six sabotages went red by name and are in the gate's header. The record was committed unread, then read once.

**Valid: all 2560 fights.** No arm was unflyable. Two bombers were rammed, both by fruit fly trainers head-on.

Bombers shot down of 128 (survivors in brackets):

| setup | beam | behind | head-on | mixed | down of 512 | fair? |
|---|---|---|---|---|---|---|
| **JETG: 2 jets, GPUNET** | 45 (83) | 86 (42) | 94 (34) | 66 (62) | **291** | **yes** |
| **BRAING: 3 GPU Brain trainers, GPUNET** | 17 (111) | 71 (57) | 66 (62) | 34 (94) | **188** | **yes** |
| **FLY3G: 3 fruit fly trainers, GPUNET** | 31 (97) | 43 (85) | 29 (98) | 43 (85) | **146** | **yes** |
| **FLY4G: 4 fruit fly trainers, GPUNET** | 64 (64) | 78 (50) | 63 (64) | 88 (40) | **293** | **yes** |
| **GPU2R: 2 GPU Brain trainers, the rule** | 29 (99) | 101 (27) | 58 (70) | 86 (42) | **274** | **yes** |

**THE READINGS:**
1. **THE GPU BRAIN'S GUNNERS SUIT THE JETS.** Closest: head-on, 34 surviving where 12 are needed.
2. **THEY SUIT THREE GPU BRAIN TRAINERS.** Closest: the beam, 17 down where 12 are needed.
3. **THEY SUIT THREE FRUIT FLY TRAINERS.** Closest: 146 down in all where 128 are needed.
4. **THEY SUIT FOUR FRUIT FLY TRAINERS.** Closest: mixed, 40 surviving.
5. **FOUR IS THE EVENER NUMBER AGAINST THEM:** 293 of 512 down, 37 from even, against 146, 110 from even.
6. **TWO GPU BRAIN TRAINERS SUIT THE RULE.** Closest: from behind, 27 surviving.

**What it means (per the meaning written first).**
- **1, 2 and 6 are shown:** those fights stay as the page sets them.
- **3 is shown, by 18 of 512:** three trainers can stay for the fruit fly whichever trained hand is picked. That is outside the 8 that would have made it borderline. It still leans to the bomber, which lives through 365 of 512.
- **5 is shown:** four trainers would make that fight nearly even. Nothing needs it, since three are fair.
- **The page's fights in this doc now all have a fair round behind them** with the gunners as they are.
- Changing the page is Keith's call.

**Against the rounds before,** on other seeds and with the lead as it was:

| fight | before | now |
|---|---|---|
| 2 jets, GPUNET | 347 of 512 | 291 of 512 |
| 3 GPU Brain trainers, GPUNET | 199 of 512 | 188 of 512 |
| 3 fruit fly trainers, GPUNET | 61 of 256, not fair | 146 of 512, fair |
| 4 fruit fly trainers, GPUNET | 144 of 256 | 293 of 512 |
| 2 GPU Brain trainers, the rule | 145 of 256 | 274 of 512 |

The jets lose ground, as they did against FLYNET with the longer reach. The trainers' fights are much as they were. This round does not say whether three fruit fly trainers pass now because of the lead or because the seeds are others: 61 of 256 is 24%, 146 of 512 is 29%, and the limit is 25%.

**Expectations against the outcome:**
- Readings 1 (96), 2 (95), 4 (95), 5 (96) and 6 (94): shown.
- Reading 3 (50): shown.
- If reading 3 fails, on too few down in all (90): did not arise.
- No arm unflyable (94): held.

**Keith's call, 2026-12-23:** "Keep three trainers". Against the GPU Brain's gunners the fruit fly keeps three trainers, as `bomber.html` already sets, so nothing on the page changed. Three are fair (FLY3G, 146 of 512 down). Four were the evener number (FLY4G, 293) and were not taken; a person can still set four in the page's fighters box, and that fight is fair too.

**Later the same day:** the page's gunners began to watch jets for 1.5 s (`docs/BOMBER-JETS-BEHIND.md`), so JETG is no longer the page's fight. GWATCH there is: 190 of 512 bombers down, fair. (And later still GAIM of `docs/BOMBER-JETS-BEAM.md`, when the jets' aim was corrected: 260 of 512, fair.) The trainers' four fights here are still the page's.
