# What would give the trainers a chance: more of them, or easier gunners (backlog `bomber-trainer-chance`)

Keith, 2026-12-22: "Register trainer round", after the five follow-up rounds.

## What is known before this round

- **Three trainers never bring the bomber down against `regular` gunners.** 0 of 128 at scale 2, and 0 of 128 at scales 3 and 4 (`docs/BOMBER-DEFAULT-SCALE.md`). 344 of 384 trainers were lost at scale 2.
- **Against `green` gunners they do** (`docs/BOMBER-PAGE-TRAINERS.md`): 32 of 32 from the beam, 32 from behind, 20 mixed, 0 head-on. So between `regular` and `green` the fight goes from hopeless to nearly certain, except head-on.
- **How the trainers fly has been tried, and it is not enough.** Rounds changed the trigger, the spacing, the direction, and the second pass (high, low, dives, dives together, breaking and diving again). Some got more rounds onto the bomber. None made a difference to whether it came down with `regular` gunners firing: at most 1 bomber was lost in any arm (1 of 16 in the parts-trigger round, its base arm too; 1 of 32 head-on in the second-pass round, and that one was rammed, not shot down -- corrected 2026-12-22 from its record; this line first said the ramming was a second bomber), and none in the others.
- **With the gunners silent, three trainers from behind or the beam down every bomber** (`docs/BOMBER-ATTACK-DIRECTION.md`). The gunners are what stops them.
- **Not tried in any round:** more than three trainers, or gunners between `regular` and `green`. bomber.html lets a person choose 1 to 5 fighters; it has no gunner skill between those two.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No engine or page change.** `BF.build` already takes any number of fighters and a gunner options object.

**The fight.** The page's trainer fight: scale 2, `BF.SECONDS` (90 s), `BF.build`'s default pilots, the hand gunner's rule, no wrapping, starts `beam`, `stern`, `head-on` and `mixed`. Five setups:

| setup | trainers | gunners |
|---|---|---|
| **REG-3** | 3 | `regular` (the page's default fight) |
| **REG-5** | 5, the page's most | `regular` |
| **REG-8** | 8, more than the page allows | `regular` |
| **MID-3** | 3 | MIDDLE |
| **MID-5** | 5 | MIDDLE |

**MIDDLE** is halfway between `regular` and `green` in every number: `delay` 0.5, `sigma` 0.045, `observe` window 0.55 and sigmaRange 0.015. It is a setting chosen here, not a measurement of any gunner.

**Seeds and size.** Fresh seeds 9001-9032. 20 arms, 640 fights.

**What is recorded, per fight:** the bomber's end, each trainer's end, the hits on the bomber, and the tick the arena stopped on. The height round's unflyable-arm rule applies.

**How bombers are counted (said here because the last rounds' tools got it wrong):**
- **down:** shot down (`destroyed`);
- **survived:** still airborne at the end;
- **rammed:** lost in a collision. It is neither of the above, and is reported on its own.

**THE READINGS (fixed now). Counts are over the four starts, out of 128:**
1. "**FIVE TRAINERS HAVE A CHANCE**" if REG-5 downs at least 12.
2. "**EIGHT TRAINERS HAVE A CHANCE**" if REG-8 downs at least 12.
3. "**MIDDLE GUNNERS MAKE IT TWO-SIDED**" if, in MID-3, at least 12 bombers are down and at least 12 survive.
4. "**MIDDLE GUNNERS AND FIVE MAKE IT TWO-SIDED**" if the same holds in MID-5.
5. "**HEAD-ON STAYS HOPELESS**" if the four setups other than REG-3 down at most 3 of their 128 head-on bombers between them.

Any reading that is not met reads "**NOT SHOWN**".

**What the readings mean (written now):**
- **1 shown:** the page already has a trainer fight worth watching, by setting five fighters. The default number could move; Keith's call.
- **2 shown and 1 not:** numbers work, but only past what the page allows.
- **3 or 4 shown:** a gunner skill between `regular` and `green` would give the page a two-sided trainer fight. Adding it to the page is Keith's call.
- **None of 1 to 4 shown:** neither lever is the answer at these sizes.
- **5 shown:** whatever else helps, head-on needs its own fix. In 90 s most trainers pass once and do not come back (`docs/BOMBER-HEAD-ON-SECOND-PASS.md`: a median of 135 s to return).

**Also reported, per arm:** bombers down, survived and rammed; trainers lost, by how; the share of trainers lost to collisions with each other; fights with a hit.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 25 |
| Reading 2 | 50 |
| Reading 3 | 50 |
| Reading 4 | 55 |
| Reading 5 | 85 |
| REG-3 downs at most 3 of 128 | 95 |
| No arm unflyable | 95 |

**What it will not say.**
- It covers scale 2 and the page's default pilots, not the trained brains in the page's box.
- One middle skill is flown, so it does not find where between `regular` and `green` the fight turns.
- More trainers also means more team-mates to collide with. Spacing is not added, so a failure of REG-5 or REG-8 may be collisions; the trainers' ends will show it.

**Cost:** 640 fights. The tool will be `tools/ship/bomberTrainerChance.mjs`, and it can fly the seeds in parallel shares, since each fight depends only on its seed and arm. Its output, `brain/rig-results/bomber-trainer-chance.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-22 (read once, `node tools/ship/bomberTrainerChance.mjs --read`)

**Pre-round notes.** Seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. On it, MID-3 and MID-5 had already downed bombers. Nine sabotages went red by name and are in the gate's header. The record was committed unread, then read once.

**Valid: all 640 fights.** No arm was unflyable and no bomber was rammed.

Bombers shot down of 32:

| setup | beam | behind | head-on | mixed | down of 128 | survived |
|---|---|---|---|---|---|---|
| REG-3 | 0 | 0 | 0 | 0 | **0** | 128 |
| REG-5 | 0 | 1 | 0 | 0 | **1** | 127 |
| REG-8 | 0 | 1 | 0 | 2 | **3** | 125 |
| MID-3 | 9 | 14 | 0 | 18 | **41** | 87 |
| MID-5 | 17 | 17 | 0 | 21 | **55** | 73 |

What happened to the trainers:

| setup | flown | shot down | collided | still flying | fights with a hit on the bomber |
|---|---|---|---|---|---|
| REG-3 | 384 | 291 | 50 (13 %) | 43 | 24 |
| REG-5 | 640 | 388 | 144 (23 %) | 108 | 33 |
| REG-8 | 1024 | 470 | 355 (35 %) | 199 | 46 |
| MID-3 | 384 | 111 | 122 (32 %) | 151 | 76 |
| MID-5 | 640 | 112 | 274 (43 %) | 254 | 91 |

**THE READINGS:**
1. **NOT SHOWN:** five trainers against `regular` gunners down 1 of 128. 12 needed.
2. **NOT SHOWN:** eight down 3.
3. **MIDDLE GUNNERS MAKE IT TWO-SIDED:** 41 down, 87 survive.
4. **MIDDLE GUNNERS AND FIVE MAKE IT TWO-SIDED:** 55 down, 73 survive.
5. **HEAD-ON STAYS HOPELESS:** 0 of 128.

**What it means (per the meaning written first).**
- **The gunners' skill is the lever, not the number of trainers.** A skill between `regular` and `green` would give the page a two-sided trainer fight. Adding one is Keith's call.
- **The page's own number box does not do it.** Setting five fighters against `regular` gunners changes almost nothing, so there is no case here for moving the default of three.
- **Head-on needs its own fix.** No setup downed a bomber from head-on. Trainers do land hits there (9 to 17 fights of 32), but never enough, and in 90 s most do not come back.

**What the trainers' ends add.**
- **More trainers are partly spent on each other.** The gunners shoot down more as well, but collisions rise from 13 % at three trainers to 35 % at eight. This round does not say how eight would do if they kept apart.
- **Against MIDDLE gunners, collisions cost the trainers more than the gunners do** (122 against 111 with three; 274 against 112 with five).

**Expectations against the outcome:**
- Reading 1 (25): not shown.
- Reading 2 (50): not shown.
- Reading 3 (50): shown.
- Reading 4 (55): shown.
- Reading 5 (85): shown.
- REG-3 downs at most 3 (95): held, 0.
- No arm unflyable (95): held.

**Keith's call, 2026-12-22:** "Add middle gunners". `BF.GUNNERS.middle` is this round's MIDDLE, and bomber.html's gunners box offers it between `regular` and `green`. `regular` stays the default, so no existing fight changes.

**Jets against middle gunners (a check, not a registered round).** The page's jet fight on the gunners round's seeds, 8601-8632, already flown with the other skills:

| gunners | beam | behind | head-on | mixed | down of 128 | survived | jets lost |
|---|---|---|---|---|---|---|---|
| regular | 23 | 31 | 31 | 31 | 116 | 11 | 65 |
| **middle** | 30 | 32 | 31 | 32 | **125** | 2 | 24 |
| green | 31 | 32 | 31 | 32 | 126 | 1 | 13 |

(One head-on bomber was rammed at each skill.) Middle gunners make a fair fight for the trainers only. Against jets they are close to `green`, and the box's tooltip says so.

**CORRECTION 2026-12-22 (`docs/BOMBER-TRAINER-240.md`):** the trainers here fly the PD autopilot, `BF.build`'s default, not the pilot bomber.html opens with, which is the fruit fly network trained to fight. So what it says of the page's default trainer fight, and of `middle` gunners giving "the trainers" a fair fight, holds for the autopilot only.
