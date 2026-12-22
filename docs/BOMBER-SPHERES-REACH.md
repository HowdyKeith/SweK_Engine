# What 1.5x hit-sphere radii do beyond the jets' beam (backlog `bomber-spheres-reach`)

Keith, 2026-12-22: "lets do the next round", after `docs/BOMBER-BEAM-SPHERES.md` ("Not yet" to the default).

## What is known before this round

- **In the default scale-2 fight, radii x 1.5** (centres kept, `bomberRadiusScale` 1.5; `docs/BOMBER-BEAM-SPHERES.md`):
  - take the jets' beam from 3 to 31 of 32 bombers down;
  - from behind 29 -> 32, head-on 22 -> 27;
  - the jets lose far fewer aircraft.
  - The trainers' beam is unchanged (0 and 0).
- **Not flown:** trainers from behind and head-on.
- **Not looked at:** which parts the jets' rounds land on. Bigger spheres overlap more, so engine kills and the damage model may move.
- **The arena's hit events** carry the part hit (`brain/dogfightArena.mjs`, `hit` with `part`), and engine kills are their own event (`engine`).

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No code change.** Ten arms, all at scale 2 as it is (43.3 m/s, 500 m), `regular` gunners, three fighters, built as `tools/ship/bomberBeamSpheres.mjs` builds them.
- **Trainers** (the trainer class at its default, `BF.SECONDS`), `stern` and `head-on`, each BASE and RADII (`bomberRadiusScale` 1.5).
- **Jets** (the jet default, 300 s), `beam`, `stern` and `head-on`, each BASE and RADII.

**The fights.** Fresh seeds 7501-7532 (32, fresh in the bomber line). 320 fights.

**What is recorded, per fight:**
- the bomber's end, and each fighter's end;
- every enemy hit on the bomber (a `hit` event, not friendly), by the kind of part hit (`engine` or not);
- the engine kills (`engine` events), and the bomber's engines running at the end.

The height round's unflyable-arm rule applies.

**THE READINGS (fixed now):**
1. **Trainers from behind:** "**TRAINERS GAIN FROM BEHIND**" if trainer stern RADII downs at least 4 more of its 32 bombers than BASE. "**NOT SHOWN**" otherwise.
2. **Trainers head-on:** "**TRAINERS GAIN HEAD-ON**" if trainer head-on RADII downs at least 4 more than BASE. "**NOT SHOWN**" otherwise.
3. **Engines:** "**MORE HITS LAND ON ENGINES**" if, over the three jet starts, the share of enemy hits on the bomber that land on an engine part is at least 1.5 times as large under RADII as under BASE. "**NOT SHOWN**" otherwise.

**Also reported, per arm:**
- bombers down and their ends;
- fighters lost;
- enemy hits on the bomber (all, and on engines);
- engine kills, and the median engines running at the end.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, TRAINERS GAIN FROM BEHIND | 35 |
| Reading 2, TRAINERS GAIN HEAD-ON | 30 |
| Reading 3, MORE HITS LAND ON ENGINES | 35 |
| No arm unflyable | 90 |

**What it will not say.**
- Whether 1.5x radii should be the default. That is Keith's call.
- It covers `regular` gunners and the plain fight. The page's line-up and other gunner settings are not flown.

**Cost:** 320 fights. The tool will be `tools/ship/bomberSpheresReach.mjs`. Its output, `brain/rig-results/bomber-spheres-reach.json`, is committed unread, then read once with `--read`.

## NOTE ADDED 2026-12-22, before any fight of the round (seen on seed 15, not a round seed)

- **On seed 15 no hit landed on an engine in any arm,** so both engine shares were 0. Read literally, "at least 1.5 times as large" is true of 0 against 0.
- **Reading 3 is read as meaning larger:** it is shown only if RADII's engine share is at least 1.5 times BASE's **and** larger than it. 0 against 0 is "NOT SHOWN".
- Nothing else registered changes.

## RESULT (read 2026-12-22)

**Valid, and no arm was unflyable.** The tools, gate and pre-round note went in as `064808a`. The record went in unread as `40ebe81`, then I read it once.

| scale 2 as it is | bombers down, BASE / RADII | fighters lost (of 96), BASE / RADII | enemy hits on the bomber, BASE / RADII | of them on engines, BASE / RADII |
|---|---|---|---|---|
| trainers, stern | 0 / 0 | 96 / 96 | 54 / 91 | 1 / 0 |
| trainers, head-on | 0 / 0 | 57 / 57 | 53 / 105 | 19 / 38 |
| jets, beam | 2 / **29** | 91 / 24 | 588 / 1,918 | 0 / 3 |
| jets, stern | 27 / 32 | 17 / 1 | 1,842 / 1,930 | 0 / 0 |
| jets, head-on | 25 / 30 | 59 / 14 | 1,800 / 1,914 | 0 / 0 |

Engine kills: 2 and 2 in the trainers' head-on arms, none anywhere else. Every bomber ended with all four engines running (median).

**Readings:**
1. **NOT SHOWN.** Trainers from behind: 0 against 0.
2. **NOT SHOWN.** Trainers head-on: 0 against 0.
3. **MORE HITS LAND ON ENGINES, by the letter only.** Pooled over the jets' three starts, the engine share is 0 of 5,230 hits under BASE and 3 of 5,762 under RADII (0.05%). That is larger and more than 1.5 times larger, so the registered rule shows it. **It means nothing:** the jets almost never hit an engine either way. The note added before the round covered 0 against 0, but not 0 against 3. I am reporting the reading as the rule gives it and saying so.

**Said plainly:**
- **For trainers, 1.5x radii change no outcome.** No trainer fight downs a bomber, from behind or head-on, either way. The trainers do land about twice as many hits (53-54 -> 91-105), but the bomber's 60 hit points outlast them.
- **The jets' gain repeats on fresh seeds:** beam 2 -> 29 (the spheres round: 3 -> 31), stern 27 -> 32, head-on 25 -> 30, with far fewer jets lost (167 -> 39 over the three starts).
- **Bigger radii do not move the damage model's engines.** The jets' rounds land on the fuselage and wing roots, not the engines, at either radius. Engine kills are as rare as before.
- **So a 1.5x-radius default would change the jets' fight a great deal and the trainers' outcomes not at all** (on the starts flown). It would still change the trainers' hit counts, and any gate that pins those would move. Keith's call. The default is unchanged.
- **Seed 15 was seen before the round,** while writing the tool, and is pinned in the gate. It is not a round seed.
