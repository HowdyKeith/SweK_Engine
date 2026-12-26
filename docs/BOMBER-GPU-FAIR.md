# A fair fight for the GPU Brain's trainers (backlog `bomber-gpu-fair`)

Keith, 2026-12-22: "Register GPU fair round", from the round suggested after the jets opened on mixed.

## What is known before this round

- **The GPU Brain's trainers are too strong for `regular` gunners.** Since their beam starters lost the trim, three of them bring down 209 of 256 bombers, where the fair rule allows 192 (`docs/BOMBER-GPU-BEAM.md`, START). Every start passed on its own, from behind on its limit: 6 of 64 survived.
- **More trainers only make it worse:** four downed 120 of 128 and five 125, a check in the same doc.
- **Better gunners have not made it fair:**
  - `ace` gunners stop them nearly every time (6 of 128 down with three trainers).
  - Five trainers against VETERAN gunners, halfway from `regular` to `ace`, are not fair: no bomber survived from behind (`docs/BOMBER-JET-FAIR.md`, reading 6).
- **For jets the answer was the number.** Two made it fair and better gunners did not.
- **Not flown in any round:** the GPU Brain with two trainers, or with three against VETERAN gunners.

## What was measured on practice seeds, before registering

Seeds 21-52 (32, not round seeds), 240 s, trainers as the page flies them. QUARTER is a skill a quarter of the way from `regular` to `ace`, VETERAN halfway. Bombers down of 32 (survivors in brackets):

| GPU Brain trainers, gunners | beam | behind | head-on | mixed | down of 128 |
|---|---|---|---|---|---|
| 1, `regular` | 0 (32) | 23 (9) | 0 (32) | 23 (9) | 46 |
| **2, `regular`** | 7 (25) | 27 (5) | 13 (19) | 23 (9) | **70** |
| 3, `regular` (the page) | 26 (6) | 29 (3) | 26 (6) | 24 (8) | 105 |
| 4, `regular` | 26 (6) | 30 (2) | 30 (2) | 27 (5) | 113 |
| 2, QUARTER | 2 (30) | 28 (4) | 4 (28) | 22 (10) | 56 |
| 3, QUARTER | 9 (23) | 30 (2) | 18 (14) | 23 (9) | 80 |
| 4, QUARTER | 18 (14) | 31 (1) | 25 (7) | 28 (4) | 102 |
| 5, QUARTER | 27 (5) | 32 (0) | 31 (1) | 28 (4) | 118 |
| **3, VETERAN** | 0 (32) | 27 (5) | 6 (26) | 11 (21) | **44** |
| 4, VETERAN | 0 (32) | 28 (4) | 16 (16) | 23 (9) | 67 |
| 5, VETERAN | 5 (27) | 29 (3) | 26 (6) | 25 (7) | 85 |

And the fruit fly trained to fight, the page's opening pilot, `regular` gunners:

| fruit fly trainers | beam | behind | head-on | mixed | down of 128 |
|---|---|---|---|---|---|
| 2 | 5 (27) | 18 (14) | 1 (31) | 19 (13) | 43 |
| 3 (the page) | 19 (13) | 23 (9) | 0 (31) | 21 (11) | 63 |

- **Better gunners do not help the bomber where it is weakest.** From behind, with three trainers, 3, 2 and 5 of 32 survive as the gunners improve. They mostly take away the beam and head-on attacks.
- **Two trainers with `regular` gunners is the only setting here, not already flown in a round, that is fair by the rule cut in half** (3 of 32 each way from every start, 32 to 96 down in all). Five against VETERAN passes it too, and then failed in its round. That is a warning about any pass on 32 seeds, and the place it failed, from behind, is where two trainers are closest to the limit.
- **Three against VETERAN gunners already looks beaten.** It was suggested for this round before this table was looked at again: its row was in `docs/BOMBER-JET-FAIR.md` already. It is flown anyway, as suggested, so that the answer rests on a round.
- **Two would not suit the fruit fly:** its beam falls from 19 to 5. If two trainers go on the page, they are for the GPU Brain.
- These numbers were seen before registering, and the setups below were chosen knowing them.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No engine or page change.** Every setup is the page's trainer fight with the GPU Brain trained to fight, at scale 2, from `beam`, `stern`, `head-on` and `mixed`:

| setup | trainers | gunners |
|---|---|---|
| **GPU3** (the page) | 3 | `regular` |
| **GPU2** | 2 | `regular` |
| **GPU3V** | 3 | VETERAN |

- **The trainers** fly as the page flies them: 240 s, the trim except for those that start on the beam, kept apart. With two, the mixed start is one from behind and one from the beam.
- **VETERAN** is the jet round's: `delay` 0.325, `sigma` 0.021, `observe` window 0.6 and sigmaRange 0.007. It is a setting chosen there, not a measurement of any gunner.

**Seeds and size.** Fresh seeds 10201-10264 (64). 12 arms, 768 fights.

**What is recorded, per fight:** the bomber's end and when, each trainer's end, the hits on the bomber and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. A fight is **open** if the bomber and at least one trainer are still flying when its time is up. The height round's unflyable-arm rule applies.

**FAIR** is the rule of the rounds before: at least 6 of 64 down and at least 6 surviving from each start, and between 64 and 192 of 256 down in all.

**THE READINGS (fixed now):**
1. "**TWO TRAINERS MAKE IT FAIR**" if GPU2 is fair. "**NOT SHOWN**" otherwise, naming what fails.
2. "**VETERAN GUNNERS MAKE IT FAIR**" if GPU3V is fair. "**NOT SHOWN**" otherwise, naming what fails.
3. "**TODAY'S FIGHT IS NOT FAIR**" if GPU3 is not fair, naming what fails. "**TODAY'S FIGHT IS FAIR**" otherwise.
4. "**NO START GETS LESS EVEN**" if, from every start, GPU2's bombers down are no more than 6 further from 32 of 64 than GPU3's. "**NOT SHOWN**" otherwise, naming the starts. (A fair total can hide one start traded for another, as the page's did before the beam fix.)
5. "**TWO TRAINERS RUN TO A FINISH**" if at most 25 of GPU2's 256 fights are open at 240 s. "**NOT SHOWN**" otherwise, saying how many.

**What the readings mean (written now):**
- **1, 3, 4 and 5 shown:** choosing the GPU Brain trained to fight could set the page to two trainers, as choosing the jet does. That needs no new setting. The other pilots would keep three.
- **1 shown and 4 not:** two trainers are fair by evening the total while a start gets worse. That start is named, and the case for the change is weaker.
- **1 not shown because of the attack from behind:** the number does not fix it. One trainer is no answer, since it wins nothing from the beam or head-on, so the page is better left alone.
- **2 shown and 1 not:** a fair fight would need a new gunner skill on the page. **Both shown:** two trainers are to be preferred, because they need nothing new.
- **3 "fair":** the 209 was the high side of the draw, and there is less to fix.
- **A pass within 2 of a limit** should be confirmed on fresh seeds before it goes on the page.
- Changing the page is Keith's call in every case.

**Also reported, per arm:** bombers down, survived and rammed; trainers lost, by how; the median length of a fight.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 72 |
| Reading 2 | 3 |
| Reading 3, not fair | 92 |
| Reading 4 | 78 |
| Reading 5 | 97 |
| No arm unflyable | 95 |

**What it will not say.** It covers scale 2 and the GPU Brain trained to fight. The page's other GPU Brain pilots (untrained, and trained only to fly) bring down almost nothing with three trainers and are not flown. Two trainers in a mixed start leave the head-on attack out.

**Cost:** 768 fights of up to 240 s. The tool will be `tools/ship/bomberGpuFair.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-gpu-fair.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-22 (read once, `node tools/ship/bomberGpuFair.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. On it, three trainers downed the bomber from every start, two did from every start but the beam, and so did three against VETERAN gunners. Seventeen sabotages went red by name and are in the gate's header. The record was committed unread, then read once.

**Valid: all 768 fights.** No arm was unflyable, no bomber was rammed and no fight was open at 240 s.

Bombers shot down of 64 (survivors in brackets):

| setup | beam | behind | head-on | mixed | down of 256 | fair? |
|---|---|---|---|---|---|---|
| GPU3: 3 trainers, `regular` (the page) | 48 (16) | 57 (7) | 53 (11) | 53 (11) | **211** | no |
| **GPU2: 2 trainers, `regular`** | 14 (50) | 54 (10) | 28 (36) | 49 (15) | **145** | **yes** |
| GPU3V: 3 trainers, VETERAN | 2 (62) | 50 (14) | 14 (50) | 24 (40) | 90 | no |

**THE READINGS:**
1. **TWO TRAINERS MAKE IT FAIR.** The closest start to a limit is behind, 10 surviving where 6 are needed.
2. **NOT SHOWN: VETERAN GUNNERS DO NOT MAKE IT FAIR.** From the beam 2 bombers of 64 go down, 6 needed.
3. **TODAY'S FIGHT IS NOT FAIR:** 211 down in all, 192 allowed. Every start passes on its own.
4. **NO START GETS LESS EVEN.** Distance from an even 32 of 64, three trainers -> two: beam 16 -> 18, behind 25 -> 22, head-on 21 -> 4, mixed 21 -> 17.
5. **TWO TRAINERS RUN TO A FINISH:** no fight of 256 was open at 240 s.

**What it means (per the meaning written first).**
- **1, 3, 4 and 5 are shown,** so choosing the GPU Brain trained to fight could set the page to two trainers, as choosing the jet does. That needs no new setting, and the other pilots would keep three.
- **No pass is within 2 of a limit,** so by the rule written first it needs no confirmation.
- **2 is not shown,** so VETERAN gunners still have no use on the page.
- Changing the page is Keith's call.

**Fair is not even, start by start.** Head-on is close to an even fight (28 of 64 down). From behind the trainers still win 54 of 64, and mixed 49. From the beam the fight changes hands: three trainers win 48 of 64 and two win 14. The page opens on a beam attack, so with two GPU Brain trainers its bomber would usually live there.

**Expectations against the outcome:**
- Reading 1 (72): shown.
- Reading 2 (3): not shown.
- Reading 3, not fair (92): yes.
- Reading 4 (78): shown.
- Reading 5 (97): shown.
- No arm unflyable (95): held.

**Keith's call, 2026-12-22:** "Use two for GPU Brain". Picking the GPU Brain trained to fight in bomber.html's fighter-pilot list now sets the number of fighters to two, and leaving it for another pilot sets three. Coming back from the jet with that pilot still chosen sets two as well. The number can be changed after and stays, through a change of attack too, and switching between any other pilots leaves it alone. The page still opens with three fruit fly trainers. Only the page changes: `BF.build` still builds three fighters unless told otherwise, so finished rounds reproduce. Where this doc calls GPU3 "the page", it means the page before this change.

**Changed since (2026-12-23, Keith: "Use three with trained"):** against a gunners' hand trained for this bomber the page gives this pilot three trainers; two are for the other hands. `docs/BOMBER-TRAINED-GUNNERS.md` has the numbers.
