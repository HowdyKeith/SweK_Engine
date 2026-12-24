# Whether the bomber's height or its size wins the beam (backlog `bomber-beam-height`)

Keith, 2026-12-22: "Register height round", after `docs/BOMBER-BEAM-SPLIT.md`.

## What is known before this round

- **From the beam, with the jet default** (`docs/BOMBER-BEAM-SPLIT.md`):
  - the scale-2 bomber (43.3 m/s, 500 m) downs 1 of 32 bombers;
  - the scale-3 bomber (53.0 m/s, 750 m) downs 30;
  - the scale-2 bomber at scale 3's speed (53.0 m/s, 500 m) downs 0, so the bomber's speed alone does not win.
- **The attempt to test size failed:** a scale-3 bomber held to 43.3 m/s touched down on its own in 31 of 32 fights.
- **Left:** the scale-3 bomber's size (x 1.5) and its height (750 m against 500). A scale-2 bomber at 53.0 m/s flies above its own cruise speed (43.3), so it can be flown at 750 m to separate the two.
- `brain/bomberFight.mjs` build takes `bomberSpeed` and `bomberAltitude` (`docs/BOMBER-BEAM-SPLIT.md`).

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No change to the fight's code.** Five arms, all on `tools/ship/bomberDefaultFights.mjs`'s plain fight with the beam start, built as `tools/ship/bomberBeamSplit.mjs` builds it: the jet default (`pitch-level-floor`), `regular` gunners, three fighters, 300 s.
- **BASE:** scale 2, 43.3 m/s, 500 m (as it is).
- **FAST:** scale 2, 53.0 m/s, 500 m (the split round's SPEED, flown again on these seeds).
- **HIGH:** scale 2, 53.0 m/s, 750 m.
- **HIGH-SLOW:** scale 2, 43.3 m/s, 750 m.
- **REF:** scale 3, 53.0 m/s, 750 m (as it is).

**The fights.** Fresh seeds 7101-7132 (32, fresh in the bomber line). 160 fights.

**What is recorded:**
- **Per fight:** the bomber's status (`destroyed`, `touchdown`, `crashed` or still `airborne`), and each jet's end status.
- **On every tick a jet is inside 650 m of a flying bomber:** the closing speed and the angle to the line of sight, as the split round records them.

**An arm that cannot fly:** if 4 or more of an arm's 32 bombers end `touchdown` or `crashed`, that arm is *unflyable*. Every reading that uses it is "**VOID (UNFLYABLE)**".

**THE READINGS (fixed now):**
1. **Height at speed:** "**HEIGHT WINS THE BEAM**" if HIGH downs at least 8 more of its 32 bombers than FAST. "**NOT SHOWN**" otherwise.
2. **Size:** "**SIZE WINS THE BEAM**" if REF downs at least 8 more than HIGH. "**NOT SHOWN**" otherwise.
3. **Height alone:** "**HEIGHT ALONE WINS THE BEAM**" if HIGH-SLOW downs at least 8 more than BASE. "**NOT SHOWN**" otherwise.
4. **The reference:** "**SCALE 3 STILL WINS**" if REF downs at least 16 more than BASE. "**NOT SHOWN**" otherwise.

**Also reported, per arm:**
- bombers down and the bomber's end, by kind;
- jets lost, by how;
- the median closing speed and angle inside 650 m.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, HEIGHT WINS THE BEAM | 35 |
| Reading 2, SIZE WINS THE BEAM | 60 |
| Reading 3, HEIGHT ALONE WINS THE BEAM | 25 |
| Reading 4, SCALE 3 STILL WINS | 90 |
| No arm unflyable | 75 |

**What it will not say.**
- If size wins, it does not say which part of size: the parts' radii, the seats' spacing or the span.
- It covers the beam start, the plain fight, `regular` gunners and the jet default.

**Cost:** 160 fights. The tool will be `tools/ship/bomberBeamHeight.mjs`. Its output, `brain/rig-results/bomber-beam-height.json`, is committed unread, then read once with `--read`.

## RESULT (read 2026-12-22)

**Valid, and no arm was unflyable:** every bomber in every arm either flew to the end or was shot down, and none landed or crashed on its own. The tools and gate went in as `6be40e1`. The record went in unread as `c64380d`, then I read it once.

| beam start | bomber | bombers down | jets lost (of 96) | median closing in 650 m | median angle to line of sight |
|---|---|---|---|---|---|
| BASE | scale 2, 43.3 m/s, 500 m | 0 | 96 | 64.3 m/s | 0.325 rad |
| FAST | scale 2, 53.0 m/s, 500 m | 0 | 96 | 50.6 m/s | 0.546 rad |
| HIGH | scale 2, 53.0 m/s, 750 m | 0 | 96 | 52.8 m/s | 0.507 rad |
| HIGH-SLOW | scale 2, 43.3 m/s, 750 m | 0 | 96 | 65.0 m/s | 0.306 rad |
| REF | scale 3, 53.0 m/s, 750 m | **31** | 44 | 27.6 m/s | 0.993 rad |

**Readings:**
1. **NOT SHOWN.** At scale 3's speed, flying at scale 3's height adds nothing: 0 against 0.
2. **SIZE WINS THE BEAM.** The scale-3 bomber at the same speed and height as HIGH downs 31 against 0.
3. **NOT SHOWN.** Height alone adds nothing: 0 against 0.
4. **SCALE 3 STILL WINS:** 31 against 0.

**Said plainly:**
- **The beam is won or lost on the bomber's size.** Every scale-2 bomber lost all four ways: at either speed, at either height, all 96 jets lost and no bomber down. The scale-3 bomber at the same speed and height downs 31 of 32 and loses 44 jets.
- **The jets' line changes with the bomber's size too.** Against a scale-2 bomber at 53 m/s and 750 m the jets fly about 0.51 rad off the line of sight and close at 53 m/s. Against the scale-3 bomber at the same speed and height they fly 0.99 rad off it and close at 28 m/s.
- **Which part of size matters was not tested.** Size changes the parts' radii, which set how far off the trigger may be. It also changes where the gunners sit and their reach (the gunners' 450 m is not scaled), and the span. Each would be a round of its own.
- **This rules out the fixes tried before as the main cause:** the speed floor, the bomber's speed and its height. The altitude floor (`docs/BOMBER-STERN-FLOOR.md`) did help from behind at scale 2. The beam is a different fight.
- **Seed 15 was seen before the round,** while writing the tool, and is pinned in the gate. It is not a round seed.
