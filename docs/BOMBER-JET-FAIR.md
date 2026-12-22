# A fairer jet fight: fewer jets, or better gunners (backlog `bomber-jet-fair`)

Keith, 2026-12-22: "Register jet round", from the rounds suggested after the trainers kept apart.

## What is known before this round

- **The page's jet fight is one-sided from every start but the beam.** Three jets against `regular` gunners, over the four rounds that have flown it: 46 of 128 bombers survived from the beam and 10 of 384 from behind, head-on and mixed.
- **Better gunners barely help there.** Against `ace` gunners 37 of 128 bombers survived, 32 of them from the beam (`docs/BOMBER-PAGE-GUNNERS.md`).
- **Not flown in any round:** fewer than three jets, or a gunner skill between `regular` and `ace`. The page lets a person choose 1 to 5 fighters.
- **The GPU Brain has the same gap.** With four or five of its trainers the bomber nearly always falls when its gunners are `regular` and nearly never when they are `ace` (the check in `docs/BOMBER-GPU-BEAM.md`: 125 and 12 of 128 down with five).

## What was measured on practice seeds, before registering

Seeds 21-52 (32, not round seeds). VETERAN is the skill halfway between `regular` and `ace` in every number. Bombers down of 32 (survivors in brackets):

| fight | beam | behind | head-on | mixed | down of 128 |
|---|---|---|---|---|---|
| 3 jets, `regular` (the page) | 21 (11) | 30 (2) | 31 (1) | 32 (0) | 114 |
| 3 jets, VETERAN | 12 (20) | 27 (5) | 31 (1) | 32 (0) | 102 |
| 3 jets, `ace` | 2 (30) | 27 (5) | 31 (1) | 29 (3) | 89 |
| **2 jets, `regular`** | 11 (21) | 25 (7) | 27 (5) | 22 (10) | **85** |
| **2 jets, VETERAN** | 3 (29) | 20 (12) | 27 (5) | 13 (19) | **63** |
| 2 jets, `ace` | 0 (32) | 19 (13) | 27 (5) | 6 (26) | 52 |
| 1 jet, any of the three | 0 | 5 | 0 | 5 | 10 |
| GPU Brain, 3 trainers, VETERAN | 0 | 27 | 6 | 11 | 44 |
| **GPU Brain, 5 trainers, VETERAN** | 5 | 29 | 26 | 25 | **85** |

- One jet is hopeless whatever the gunners, and three stay one-sided whatever the gunners. Two are the only number with a contest from every start.
- The fruit fly's trainers do not want VETERAN gunners: 2 of 128 down with three, 25 with five.
- These numbers were seen before registering, and the setups below were chosen from them.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No engine or page change.** Every setup is the page's own fight, at scale 2, from `beam`, `stern`, `head-on` and `mixed`:

| setup | fighters | gunners |
|---|---|---|
| **JET3** (the page) | 3 jets | `regular` |
| **JET2** | 2 jets | `regular` |
| **JET3V** | 3 jets | VETERAN |
| **JET2V** | 2 jets | VETERAN |
| **GPU5V** | 5 trainers, the GPU Brain trained to fight | VETERAN |

- **Jets** fly as the page builds them: the jet default, 300 s, no radius option (so 1.15x), then `JL.wrapPage` by each jet's start. With two fighters the mixed start is one from behind and one from the beam.
- **The trainers** fly as the page does: 240 s, the trim except for the GPU Brain's beam starters, kept apart.
- **VETERAN:** `delay` 0.325, `sigma` 0.021, `observe` window 0.6 and sigmaRange 0.007. It is a setting chosen here, not a measurement of any gunner.

**Seeds and size.** Fresh seeds 10101-10164 (64). 20 arms, 1280 fights.

**What is recorded, per fight:** the bomber's end and when, each fighter's end, the hits on the bomber and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. A fight is **open** if the bomber and at least one fighter are still flying when its time is up. The height round's unflyable-arm rule applies.

**FAIR** is the rule of the rounds before: at least 6 of 64 down and at least 6 surviving from each start, and between 64 and 192 of 256 down in all.

**THE READINGS (fixed now):**
1. "**TWO JETS MAKE IT FAIR**" if JET2 is fair. "**NOT SHOWN**" otherwise, naming what fails.
2. "**VETERAN GUNNERS MAKE IT FAIR: <setups>**", naming JET3V, JET2V or both. "**VETERAN GUNNERS DO NOT**" if neither is fair, saying what fails in each.
3. "**THE EVENEST JET FIGHT IS <setup>**": of JET2, JET3V and JET2V, the fair one with bombers down closest to 128 of 256; on a tie, the one listed first. "**NONE**" if none is fair.
4. "**TODAY'S JET FIGHT IS NOT FAIR**" if JET3 is not fair, naming what fails. "**TODAY'S JET FIGHT IS FAIR**" otherwise.
5. "**TWO JETS RUN TO A FINISH**" if at most 25 of JET2's 256 fights are open at 300 s. "**NOT SHOWN**" otherwise, saying how many.
6. "**VETERAN GUNNERS SUIT FIVE GPU BRAINS**" if GPU5V is fair. "**NOT SHOWN**" otherwise, naming what fails.

**What the readings mean (written now):**
- **1, 4 and 5 shown:** the page could start its jet fights with two jets and keep its default gunners. That needs no new setting.
- **3 names JET2V:** two jets with a new skill would be more even still, at the price of adding one. If JET2 is fair too, that price has to be worth it.
- **6 shown:** VETERAN would give the page something it lacks, a fair fight for five of its strongest trainers, whatever 2 says.
- **2 and 6 both not shown:** the page does not need the skill.
- **A pass within 2 of a limit** should be confirmed on fresh seeds before it goes on the page. The aim and gunners round's "fair" passed on the limit and did not hold.
- Changing the page is Keith's call in every case.

**Also reported, per arm:** bombers down, survived and rammed; fighters lost, by how; the median length of a fight.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 80 |
| Reading 2 names JET2V | 45 |
| Reading 2 names JET3V | 5 |
| Reading 3 names JET2 | 50 |
| Reading 4, not fair | 95 |
| Reading 5 | 65 |
| Reading 6 | 40 |
| No arm unflyable | 90 |

**What it will not say.** It covers scale 2. Two jets in a mixed start leave the head-on attack out. Four and five jets are not flown: three are already too many.

**Cost:** 1280 fights of up to 300 s. The tool will be `tools/ship/bomberJetFair.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-jet-fair.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-22 (read once, `node tools/ship/bomberJetFair.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. On it, two jets with `regular` gunners downed the bomber from every start but behind. Fourteen sabotages went red by name and are in the gate's header; one first went unnoticed and the gate was extended. The record was committed unread, then read once.

**Valid: all 1280 fights.** No arm was unflyable and no bomber was rammed.

Bombers shot down of 64 (survivors in brackets):

| fight | beam | behind | head-on | mixed | down of 256 | open at the end | fair? |
|---|---|---|---|---|---|---|---|
| 3 jets, `regular` (the page) | 45 (19) | 61 (3) | 62 (2) | 63 (1) | **231** | 3 | no |
| **2 jets, `regular`** | 22 (42) | 46 (18) | 55 (9) | 42 (22) | **165** | 7 | **yes** |
| 3 jets, VETERAN | 25 (39) | 58 (6) | 62 (2) | 58 (6) | 203 | 7 | no |
| **2 jets, VETERAN** | 8 (56) | 39 (25) | 55 (9) | 17 (47) | **119** | 6 | **yes** |
| 5 GPU Brain trainers, VETERAN | 18 (46) | 64 (0) | 49 (15) | 44 (20) | 175 | 0 | no |

**THE READINGS:**
1. **TWO JETS MAKE IT FAIR.** The closest start is head-on, 9 surviving where 6 are needed.
2. **VETERAN GUNNERS MAKE IT FAIR: jet2v.** With three jets they do not: head-on, 2 survive, and 203 are down in all.
3. **THE EVENEST JET FIGHT IS jet2v:** 119 of 256 down, 9 from even, against jet2's 165, 37 from even.
4. **TODAY'S JET FIGHT IS NOT FAIR:** 3, 2 and 1 survive from behind, head-on and mixed, and 231 are down in all.
5. **TWO JETS RUN TO A FINISH:** 7 of 256 fights are open at 300 s.
6. **NOT SHOWN: VETERAN GUNNERS DO NOT SUIT FIVE GPU BRAINS.** From behind, no bomber survives.

**What it means (per the meaning written first).**
- **1, 4 and 5 are shown,** so the page could start its jet fights with two jets and keep its default gunners. That needs no new setting. It is the number that matters: two jets fix what better gunners could not.
- **JET2V is more even still,** at the price of a new skill. But JET2 is fair without it, and JET2V passes from the beam with 8 down, within 2 of the limit, so by the rule written first it would need confirming before it went on the page.
- **6 is not shown,** so VETERAN has no second use on the page. Five GPU Brain trainers have no fair setting still.
- Changing the page is Keith's call.

**One thing to know about head-on with two jets.** Of the 9 bombers that survive there, 6 were still under attack when the 300 s ran out. The page's jet fights end at 300 s, so the result stands for the page; a longer fight would likely tip head-on further to the jets.

**Expectations against the outcome:**
- Reading 1 (80): shown.
- Reading 2 names JET2V (45): yes. JET3V (5): no.
- Reading 3 names JET2 (50): **no**, JET2V.
- Reading 4, not fair (95): yes.
- Reading 5 (65): shown.
- Reading 6 (40): not shown.
- No arm unflyable (90): held.

**Keith's call, 2026-12-22:** "Start with two jets". Picking the jet in bomber.html's class list now sets the number of fighters to two, and picking the trainer sets it to three. The number can be changed after and stays, through a change of attack too. The gunners stay `regular`, and VETERAN is not added. Only the page changes: `BF.build` still builds three fighters unless told otherwise, so finished rounds reproduce.

**The page and Node can end a long jet fight a tick apart.** Found while gating this: Chrome's and Node's arithmetic part in the last digits, and over three minutes of a jet fight that grows to centimetres. Sixteen head-on fights (seeds 1-8, two and three jets) flown on the module's own code in both ended at most one tick apart, all with the same winner, the same hits and the same aircraft lost. It does not touch the round, which was flown in Node throughout.

**Keith's second call, 2026-12-22:** "Open on mixed". Picking the jet now opens on the mixed attack: with two jets, one from behind and one from the beam. It had opened head-on since "Switch to head-on" (`docs/BOMBER-JET-DEFAULT.md`), chosen when three jets won there and lost the beam. With two jets, head-on is the bomber's worst start (9 of 64 survive) and mixed leaves it 22. The attack can still be changed after. No new fights were flown for this: the numbers are this round's.
