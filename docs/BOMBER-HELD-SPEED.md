# Can the fruit fly trained to fight fly the bomber after all? (backlog `bomber-held-speed`)

Keith, 2026-12-23: "lets do all 4 rounds", the third of the four suggested. `docs/BOMBER-OWN-PILOTS.md` found that the fruit fly trained to fight flies the bomber into the ground, and the page stopped offering it. Why does it sink, and would a small correction let the page offer it again?

## What is known before this round

- **The bomber's pilot is told three things:** hold this heading, this height (500 m) and this speed (43.3 m/s). It does not manoeuvre.
- **It is shown a trainer's world.** The bomber is a trainer at twice the size, and the arena scales what its pilot sees (`physics/mechanics/froudeScale.mjs`): 43.3 m/s at the bomber's size is 30.6 m/s to its pilot. That is slow. The pilots trained to fly learned on 41 to 49 m/s, and in the trainers' fights the pilot is asked for the speed that closes on its opponent.
- **Training for the fight does not teach a pilot to keep the speed it is asked for:** speed is not in that score, and `brain/dogfightTask.mjs` notes of the first pilot trained on it that it had learned to ignore it.
- **813 of its 1024 bombers fell,** all at 41.4 s, 178 of them without a hit on them. No other pilot dropped one.

## What was found on practice seeds, before registering

**Why it sinks.** Asked for the bomber's speed it lets the bomber slow down by about a tenth, sinks, rocks from side to side and loses it. Asked for more height it sinks just the same. Asked for more speed it does not:

| asked for, above what the bomber is told (m/s, the pilot's own) | one bomber flying alone for 240 s |
|---|---|
| +0 | hits the ground at 41.4 s |
| +7 | hits the ground at 113 s |
| **+8** | holds 500 to 502 m, at 45.6 m/s |
| +9, +10, +12 | holds, at 48.8, 51.4 and 55.8 m/s |

**A fixed amount is not enough in a fight.** With +8, 8 of 256 bombers still hit the ground, at 131 to 144 s. In every one of the eight an engine had been shot out. With three engines the bomber slows again, and the pilot does nothing about it.

**So the amount is adjusted as it flies.** It starts at 8 m/s and is raised by 0.1 m/s every second for each metre a second the bomber is too slow, and lowered the same way when it is too fast, between 0 and 20. Seeds 21-52 (32 a start, not round seeds), the two fights of `docs/BOMBER-OWN-PILOTS.md`. Bombers shot down of 32:

| bomber's pilot | fight | beam | behind | head-on | mixed | down of 128 | fell | furthest off its height |
|---|---|---|---|---|---|---|---|---|
| PD autopilot (the page) | trainers | 12 | 14 | 8 | 11 | **45** | 0 | 25 m |
| | jets | 12 | 16 | 14 | 16 | **58** | 0 | 25 m |
| fruit fly trained to fight, +8 | trainers | 12 | 13 | 6 | 13 | 44 | **5** | on the ground |
| | jets | 5 | 13 | 13 | 13 | 44 | **3** | on the ground |
| **fruit fly trained to fight, adjusted** | trainers | 13 | 12 | 9 | 17 | **51** | 0 | 3 m |
| | jets | 10 | 14 | 14 | 18 | **56** | 0 | 4 m |

- Adjusted, it flies the bomber at 43.4 m/s against the 43.3 it is told, with four engines or three.
- Starting the adjustment from 0 does not do: the bomber drops 88 m before it catches up (one seed, adjusted at three times the rate).
- **The GPU Brain trained to fight is not helped by it.** It flies too fast, not too slow. Slowed to the bomber's speed the same way, and its height corrected too, it lost the bomber in 2 or 3 of 16 fights on two seeds, by the rate, one of them each time without a hit. It is not flown here.

These numbers were seen before registering, and the setups below were chosen from them.

## REGISTERED 2026-12-24, before its code and before any fight is flown

**No engine change and no page change.** The two fights of `docs/BOMBER-OWN-PILOTS.md` as its tool builds them, at scale 2, from `beam`, `stern`, `head-on` and `mixed`, against FLYNET behind the `green` sight: **OPEN** (three trainers flown by the fruit fly trained to fight, 240 s) and **JETS** (two jets, 300 s). Each with three pilots at the bomber:
- **PD:** the PD autopilot, the page's own.
- **FIXED:** the fruit fly trained to fight, asked for 8 m/s more than the bomber is told, in the pilot's own metres.
- **HELD:** the same, the amount starting at 8 m/s and adjusted as above: 30 times a second, by 0.1 of the shortfall in speed per second, between 0 and 20 m/s.

**Seeds and size.** Fresh seeds 13701-13828 (128). 24 arms, 3072 fights.

**What is recorded, per fight:** what `docs/BOMBER-OWN-PILOTS.md` recorded, the bomber's average speed while it flew and the engines it had left.

**How bombers are counted:** as there. Down is shot down, survived is still airborne, rammed is lost in a collision, **fell** is on the ground without being shot down. Falling is what is read here and voids nothing.

**FAIR,** as in the rounds before: at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all.

**THE READINGS (fixed now):**
1. "**HELD KEEPS THE BOMBER UP**" if at most 2 of HELD's 1024 bombers fall. "**NOT SHOWN**" otherwise, saying how many.
2. "**A FAIR FIGHT**" if HELD is fair in OPEN and in JETS. "**NOT SHOWN**" otherwise, naming what fails.
3. "**THE AUTOPILOT'S FIGHT, NEAR ENOUGH**" if HELD brings OPEN's bombers down and JETS' within 48 of 512 of PD's. "**NOT SHOWN**" otherwise, saying both.
4. "**A FIXED AMOUNT IS NOT ENOUGH**" if at least 12 of FIXED's 1024 bombers fall. "**NOT SHOWN**" otherwise, saying how many.
5. "**IT IS THE LOST ENGINE**" if at least 9 in 10 of FIXED's fallen bombers had fewer than four engines left. "**NOT SHOWN**" otherwise, saying how many. "**NOTHING TO READ**" if none fell.

**What the readings mean (written now):**
- **1 and 2 shown:** the page can offer the fruit fly trained to fight for the bomber again, with its speed held this way, and say so in the box. Whether it should is Keith's call.
- **3 shown as well:** what these rounds found with the PD autopilot at the bomber holds for it too, near enough.
- **1 not shown:** the page goes on without it.
- **4 and 5 shown:** the adjusting is needed, and the reason is the one given above.
- By the rule kept in these rounds, a pass within 2 of a limit that a change to the page would rest on is confirmed on fresh seeds first. For reading 1 that is meant of the falls themselves: one or two of 1024 is a pass.

**Also reported, per arm:** bombers down, survived, rammed and fallen; when the fallen fell; how many had lost an engine; the median and the most the bomber strayed from its height; its median speed; and the median length of a fight.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 94 |
| Reading 2 | 90 |
| Reading 3 | 85 |
| Reading 4 | 93 |
| Reading 5 | 96 |

**What it will not say.** Whether another starting amount or rate is better is not measured. Other gunners, sights, numbers of fighters and scales are not flown, nor are winds. It does not say how the pilot would fly the bomber if it were trained on it.

**Cost:** 3072 fights of up to 300 s, about five minutes. The tool will be `tools/ship/bomberHeldSpeed.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-held-speed.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-24 (read once, `node tools/ship/bomberHeldSpeed.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. Thirty-eight sabotages went red by name and are in the gate's header. The record was committed unread, then read once.

**Valid: all 3072 fights.** Bombers shot down of 128 (survivors in brackets):

| bomber's pilot | fight | beam | behind | head-on | mixed | down of 512 | rammed | fell | furthest off its height | fair? |
|---|---|---|---|---|---|---|---|---|---|---|
| **PD** (the page) | OPEN | 54 (74) | 60 (68) | 39 (89) | 50 (78) | **203** | 0 | 0 | 25 m | **yes** |
| | JETS | 60 (68) | 72 (56) | 65 (63) | 75 (53) | **272** | 0 | 0 | 25 m | **yes** |
| **FIXED** | OPEN | 66 (62) | 66 (62) | 29 (92) | 57 (71) | **218** | 1 | **6** | on the ground | yes, but it drops bombers |
| | JETS | 14 (114) | 69 (59) | 60 (51) | 45 (83) | **188** | 0 | **17** | on the ground | yes, but it drops bombers |
| **HELD** | OPEN | 60 (68) | 62 (66) | 36 (91) | 60 (68) | **218** | 1 | **0** | 3 m | **yes** |
| | JETS | 46 (82) | 71 (57) | 72 (56) | 68 (60) | **257** | 0 | **0** | 4 m | **yes** |

**THE READINGS:**
1. **HELD KEEPS THE BOMBER UP:** none of 1024 falls.
2. **A FAIR FIGHT,** against trainers and against jets. Closest: head-on in OPEN, 36 down where 12 are needed.
3. **THE AUTOPILOT'S FIGHT, NEAR ENOUGH:** 218 down against 203, and 257 against 272.
4. **A FIXED AMOUNT IS NOT ENOUGH:** 23 of 1024 fall, all after 131 s.
5. **IT IS THE LOST ENGINE:** all 23 had lost one.

**What it means (per the meaning written first).**
- **1 and 2 are shown:** the page can offer the fruit fly trained to fight for the bomber again, with its speed held this way, and say so in the box. No pass is near a limit.
- **3 is shown as well:** what these rounds found with the PD autopilot at the bomber holds for it too, near enough.
- **4 and 5 are shown:** the adjusting is needed, and the reason is the one given above.
- Changing the page is Keith's call.

**Also seen (no reading rests on it):** HELD keeps the bomber closer to its height than the autopilot does once an engine is gone, 4 m at most against 25.

**The expectations were right on all five** (94, 90, 85, 93, 96).

## KEITH'S CALL 2026-12-24: "Make all three"

**On `bomber.html`, the "bomber flies" box offers the fruit fly trained to fight again,** marked "its speed held". It flies HELD: `brain/bomberHoldSpeed.mjs`, which this round's tool flies too.
- **A link that asks for it** (`?b=dogfight`) gets it. Since the day before it had got the autopilot and a reason.
- **The bomber's card says its speed is held,** and its brain window shows the speed the pilot is asked for, not the one the bomber is told.
- **Each fight starts the amount afresh,** at 8 m/s.
- **As a pilot for the trainers nothing about its speed changes.** There it flies the sharper turn of `docs/BOMBER-SHARP-PASS.md`, which came to the page the same day.
- **The two together** were not flown in either round. On the practice seeds (21-52, head-on and mixed, 64 fights) no bomber fell, 15 of them with an engine out.
- The GPU Brain trained to fight stays in the list as an uneven fight.
