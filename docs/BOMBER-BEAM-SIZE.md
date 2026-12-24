# Which part of the bomber's size wins the beam (backlog `bomber-beam-size`)

Keith, 2026-12-22: "Register size round", after `docs/BOMBER-BEAM-HEIGHT.md`.

## What is known before this round

- **The beam is won or lost on the bomber's size** (`docs/BOMBER-BEAM-HEIGHT.md`). With the jet default:
  - every scale-2 bomber downed 0 of 32 and lost all 96 jets, at 43.3 or 53.0 m/s and at 500 or 750 m;
  - the scale-3 bomber at 53.0 m/s and 750 m downed 31.
- **Size changes, in `physics/mechanics/bomber.mjs` createBomber:**
  - **the hit spheres** (`parts`): centres and radii x k. Rounds hit them, and the jets' parts trigger fires against them.
  - **the gun seats** (`seats`): mounts x k, and their reach.
  - **the airframe** (`spec`, `model`, the span), and the arena scales the bomber's pilot by `scale`.
  - The gunners' range (450 m) and the bomber's hit points do not change.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**Two code changes, off by default.**
- `createBomber` gets `partsScale` and `seatsScale` (null by default). When set, the parts' or the seats' layout uses that scale's k instead of the bomber's. Null gives the bomber it gives today.
- `brain/bomberFight.mjs` build passes them as `bomberPartsScale` and `bomberSeatsScale` (null by default).

**Five arms,** all on the beam fight as `tools/ship/bomberBeamHeight.mjs` builds it: the jet default, `regular` gunners, three fighters, 300 s, every bomber at 53.0 m/s and 750 m.
- **HIGH:** scale 2.
- **PARTS:** a scale-2 bomber with scale-3 hit spheres.
- **SEATS:** a scale-2 bomber with scale-3 gun seats.
- **BOTH:** a scale-2 bomber with scale-3 hit spheres and gun seats.
- **REF:** scale 3.

**The fights.** Fresh seeds 7201-7232 (32, fresh in the bomber line). 160 fights.

**What is recorded:** as in the height round.
- **Per fight:** the bomber's end, and each jet's end.
- **Inside 650 m of a flying bomber:** the closing speed and the angle to the line of sight.

**An arm that cannot fly:** as in the height round. If 4 or more bombers end `touchdown` or `crashed`, the arm is unflyable, and every reading that uses it is "**VOID (UNFLYABLE)**".

**THE READINGS (fixed now):**
1. **Hit spheres:** "**THE HIT SPHERES WIN THE BEAM**" if PARTS downs at least 8 more of its 32 bombers than HIGH. "**NOT SHOWN**" otherwise.
2. **Seats:** "**THE GUN SEATS WIN THE BEAM**" if SEATS downs at least 8 more than HIGH. "**NOT SHOWN**" otherwise.
3. **All of it:** "**SPHERES AND SEATS ARE ALL OF IT**" if both of these hold. "**NOT SHOWN**" otherwise.
   - REF downs at least 16 more than HIGH.
   - BOTH downs within 4 of REF.
4. **The reference:** "**SCALE 3 STILL WINS**" if REF downs at least 16 more than HIGH. "**NOT SHOWN**" otherwise.

**Also reported, per arm:**
- bombers down and their ends;
- jets lost, by how;
- the median closing speed and angle inside 650 m.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THE HIT SPHERES WIN THE BEAM | 60 |
| Reading 2, THE GUN SEATS WIN THE BEAM | 20 |
| Reading 3, SPHERES AND SEATS ARE ALL OF IT | 50 |
| Reading 4, SCALE 3 STILL WINS | 90 |
| No arm unflyable | 85 |

**What it will not say.**
- If BOTH falls short of REF, the rest lies in the airframe, the scaled pilot or the span, which this round does not separate.
- Bigger hit spheres make both the jets' trigger and their rounds' hits easier. This round does not separate the two.
- It covers the beam start, the plain fight, `regular` gunners and the jet default.

**Cost:** 160 fights. The tool will be `tools/ship/bomberBeamSize.mjs`. Its output, `brain/rig-results/bomber-beam-size.json`, is committed unread, then read once with `--read`.

## RESULT (read 2026-12-22)

**Valid, and no arm was unflyable.** The layout options, tools and gate went in as `07848f7`. The record went in unread as `bcf3e43`, then I read it once.

| beam start, 53.0 m/s and 750 m | bombers down | jets lost (of 96) | median closing in 650 m | median angle to line of sight |
|---|---|---|---|---|
| HIGH (scale 2) | 0 | 96 | 54.3 m/s | 0.42 rad |
| PARTS (scale 2, scale-3 hit spheres) | **26** | 47 | 30.1 m/s | 0.855 rad |
| SEATS (scale 2, scale-3 gun seats) | 0 | 96 | 54.2 m/s | 0.425 rad |
| BOTH (scale 2, scale-3 spheres and seats) | **27** | 46 | 28.4 m/s | 0.88 rad |
| REF (scale 3) | 27 | 49 | 40.4 m/s | 0.718 rad |

**Readings:**
1. **THE HIT SPHERES WIN THE BEAM:** 26 against 0.
2. **NOT SHOWN.** The gun seats alone change nothing: 0 against 0, and the same jets lost.
3. **SPHERES AND SEATS ARE ALL OF IT.** BOTH downs 27, the same as REF, and REF is 27 ahead of HIGH.
4. **SCALE 3 STILL WINS:** 27 against 0.

**Said plainly:**
- **The scale-2 beam is lost on the size of the bomber's hit spheres.** With scale-3 spheres (radii and centres x 1.5) on a scale-2 airframe, the jets down 26 of 32. That matches scale 3 itself, so the airframe, the scaled pilot and the span account for nothing measurable here.
- **The jets' line follows the spheres too.** Against the bigger spheres they fly about 0.86 rad off the line of sight and close at 30 m/s, against 0.42 rad and 54 m/s against the scale-2 spheres. This round does not show why. A trigger that fires sooner changes when the jets shoot, and a jet that is shooting may fly a different course, but that is not measured.
- **Which effect of the spheres matters was not separated.** A bigger sphere makes the jets' trigger fire at a larger miss (it fires within one radius) and makes their rounds hit at a larger miss. A trigger tolerance changed alone (`fireTolerance`, today 1 radius) would test the first.
- **What this means for the game:** at scale 2 the B-29's hit spheres are small enough that the jets' trigger, aiming at them from the beam, almost never fires, and the gunners win. Either the spheres or the jets' trigger would be the place to change. That is Keith's call. This round changes nothing in the default.
- **Seed 15 was seen before the round,** while writing the tool, and is pinned in the gate. It is not a round seed.
