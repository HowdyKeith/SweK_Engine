# Who flies the bomber (backlog `bomber-own-pilots`)

Keith, 2026-12-23: "Register bomber pilots". `bomber.html` has a box, "bomber flies", that offers seven pilots for the bomber itself. Can each of them fly it, and does the fight stay fair?

## What is known before this round

- **The seven are the ones offered for the trainers:** the PD autopilot (the page's own choice), the fruit fly and the GPU Brain on hand weights, both trained to fly, and both trained to fight. All of them learned, or were written, on the trainer; the arena scales what it hands them (`physics/mechanics/froudeScale.mjs`).
- **The bomber is told to hold its heading, its height and its speed.** It does not manoeuvre.
- **Every round of this line flew it with the PD autopilot.** No round has flown another pilot there.

## What was found on practice seeds, before registering

Seeds 21-52 (32 a start, not round seeds). The page's opening fight (three fruit fly trainers trained to fight) and its two jets, both against the gunners it opens with (FLYNET behind the `green` sight), everything as the page builds it now. Bombers shot down of 32 (survivors in brackets), and bombers that **fell**: hit the ground without being shot down.

| bomber's pilot | fighters | beam | behind | head-on | mixed | down of 128 | fell |
|---|---|---|---|---|---|---|---|
| PD autopilot (the page) | trainers | 12 (20) | 14 (18) | 8 (22) | 11 (21) | **45** | 0 |
| | jets | 12 (20) | 16 (16) | 14 (18) | 16 (16) | **58** | 0 |
| fruit fly, hand weights | trainers | 12 (20) | 14 (18) | 8 (22) | 11 (21) | **45** | 0 |
| | jets | 12 (20) | 16 (16) | 14 (18) | 16 (16) | **58** | 0 |
| GPU Brain, hand weights | trainers | 12 (20) | 14 (18) | 8 (22) | 11 (21) | **45** | 0 |
| | jets | 12 (20) | 16 (16) | 14 (18) | 16 (16) | **58** | 0 |
| fruit fly trained to fly | trainers | 10 (22) | 16 (16) | 9 (23) | 14 (18) | **49** | 0 |
| | jets | 12 (20) | 16 (16) | 13 (19) | 17 (15) | **58** | 0 |
| GPU Brain trained to fly | trainers | 9 (23) | 13 (19) | 11 (21) | 13 (19) | **46** | 0 |
| | jets | 12 (20) | 19 (13) | 13 (19) | 19 (13) | **63** | 0 |
| **fruit fly trained to fight** | trainers | 0 (7) | 0 (9) | 1 (2) | 0 (0) | 1 | **109** |
| | jets | 0 (0) | 4 (24) | 0 (1) | 2 (0) | 6 | **97** |
| GPU Brain trained to fight | trainers | 28 (4) | 21 (11) | 1 (31) | 20 (12) | 70 | 0 |
| | jets | 0 (32) | 19 (13) | 17 (15) | 11 (21) | 47 | 0 |

- **The fruit fly trained to fight flies the bomber into the ground.** It sinks from 500 m and hits it at 41.4 s, in every fight that lasts that long, whether or not anything has hit it. The bombers it does not drop are the ones whose fight ends sooner. The page does the same: in two fights of three tried there the bomber crashed without a hit on it, and the page called it a win for the fighters.
- **Five of the seven fly the page's fight, or near it.** The two on hand weights fly the PD autopilot's fight against trainers to the tick (128 of 128), and against jets with the same ends.
- **The GPU Brain trained to fight stays up, 28 m off its height, and its fights are lopsided:** trainers bring it down nearly always from the beam and almost never head-on, and jets never from the beam.

These numbers were seen before registering, and the setups below were chosen from them.

## REGISTERED 2026-12-23, before its code and before any fight is flown

**No engine change and no page change.** Every fight as the page builds it now, at scale 2, from `beam`, `stern`, `head-on` and `mixed`, against FLYNET behind the `green` sight. Two fights:
- **OPEN,** the page's opening one: three trainers flown by the fruit fly trained to fight, with the trim, kept apart, 240 s.
- **JETS:** two jets as the page builds them, 300 s, their aim in a turn corrected, `JL.wrapPage` by each jet's start, met from 900 m and watched for 1.5 s.

Each with every pilot the page offers for the bomber: **PD** (the page's own), **HAND** and **GPUHAND** (hand weights), **FLYER** and **GFLYER** (trained to fly), **FIGHTER** and **GFIGHTER** (trained to fight), the fruit fly's and the GPU Brain's in each pair.

**Seeds and size.** Fresh seeds 12701-12828 (128). 56 arms, 7168 fights.

**What is recorded, per fight:** the bomber's end and when, how far it strayed from its first height while it flew, each fighter's end, the hits on the bomber, the hits its gunners landed, the rounds they fired and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision; **fell** is on the ground without being shot down (touchdown or crashed). A rammed or fallen bomber is neither down nor a survivor. In the rounds before, an arm with 8 fallen voided its readings; here falling is what is read, and voids nothing.

**FAIR,** as in the rounds before: at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all.

**THE READINGS (fixed now):**
1. "**THE FRUIT FLY TRAINED TO FIGHT CANNOT FLY THE BOMBER**" if at least 512 of FIGHTER's 1024 bombers fall. "**NOT SHOWN**" otherwise, saying how many.
2. "**NOBODY ELSE DROPS IT**" if each of the other six drops at most 2 of its 1024. "**NOT SHOWN**" otherwise, naming the pilots and how many.
3. "**FIVE PILOTS KEEP THE FIGHT FAIR**" if PD, HAND, GPUHAND, FLYER and GFLYER are each fair in OPEN and in JETS. "**NOT SHOWN**" otherwise, naming what fails.
4. "**THE GPU BRAIN TRAINED TO FIGHT MAKES IT UNEVEN**" if GFIGHTER is not fair in OPEN or not in JETS, naming what fails. "**NOT SHOWN**" otherwise.
5. "**FOUR FLY THE AUTOPILOT'S FIGHT, NEAR ENOUGH**" if HAND, GPUHAND, FLYER and GFLYER each bring OPEN's bombers down and JETS' within 48 of 512 of PD's. "**NOT SHOWN**" otherwise, saying both for the ones that fail.

**What the readings mean (written now):**
- **1 shown:** the page offers a pilot that loses the bomber by itself and counts it as the fighters' win. It should not go on doing so: the page could stop offering it for the bomber, or say what it does in the box. It stays for the trainers, where it is the page's own choice.
- **2 not shown:** the same for whoever else drops it.
- **3 and 5 shown:** those five can stay as they are, and what this line of rounds found with the PD autopilot at the bomber holds for them, near enough.
- **3 not shown for one of them:** the page could say so.
- **4 shown:** that pilot can fly the bomber and does not leave a fair fight. The page could say so, or stop offering it.
- By the rule kept in these rounds, a pass within 2 of a limit that a change to the page would rest on is confirmed on fresh seeds first.
- Changing the page is Keith's call in every case.

**Also reported, per arm:** bombers down, survived, rammed and fallen; when the fallen fell; the median and the most the bomber strayed from its height; fighters lost, by how; hits landed by the gunners; and the median length of a fight.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 99 |
| Reading 2 | 96 |
| Reading 3 | 88 |
| Reading 4 | 98 |
| Reading 5 | 92 |

**What it will not say.** Why the fruit fly trained to fight sinks is not measured, nor whether another height or speed would suit it. Other gunners, sights, pilots of the trainers and numbers of fighters are not flown. It covers scale 2.

**Cost:** 7168 fights of up to 300 s, about ten minutes. The tool will be `tools/ship/bomberOwnPilots.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-own-pilots.json`, is committed unread, then read once with `--read`.
