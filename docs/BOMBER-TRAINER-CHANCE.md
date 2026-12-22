# What would give the trainers a chance: more of them, or easier gunners (backlog `bomber-trainer-chance`)

Keith, 2026-12-22: "Register trainer round", after the five follow-up rounds.

## What is known before this round

- **Three trainers never bring the bomber down against `regular` gunners.** 0 of 128 at scale 2, and 0 of 128 at scales 3 and 4 (`docs/BOMBER-DEFAULT-SCALE.md`). 344 of 384 trainers were lost at scale 2.
- **Against `green` gunners they do** (`docs/BOMBER-PAGE-TRAINERS.md`): 32 of 32 from the beam, 32 from behind, 20 mixed, 0 head-on. So between `regular` and `green` the fight goes from hopeless to nearly certain, except head-on.
- **How the trainers fly has been tried, and it is not enough.** Rounds changed the trigger, the spacing, the direction, and the second pass (high, low, dives, dives together, breaking and diving again). Some got more rounds onto the bomber. None made a difference to whether it came down with `regular` gunners firing: at most 1 bomber was lost in any arm (1 of 16 in the parts-trigger round, its base arm too; 1 of 32 head-on in the second-pass round, where one bomber was also rammed), and none in the others.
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
