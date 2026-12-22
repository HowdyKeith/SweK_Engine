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
