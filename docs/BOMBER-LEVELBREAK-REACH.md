# The level break astern and against perfect gunners (backlog `bomber-levelbreak-reach`)

Keith, 2026-12-22: "lets do the next round", after `docs/BOMBER-LEVELBREAK-SCALES.md` and "Not yet" to the default.

## What is known before this round

- **Pitch gain plus LEVEL BREAK, head-on, `regular` gunners** (`docs/BOMBER-SCALE2-LEVELBREAK.md`, `docs/BOMBER-LEVELBREAK-SCALES.md`):
  - 30, 31 and 32 of 32 by gunfire at scales 2, 3 and 4;
  - no ram on the bomber and no jet lost.
  - At scales 3 and 4, LEVEL BREAK changed no outcome.
- **The pitch gain alone:**
  - astern at scale 4 (`docs/BOMBER-SCALE4-STERNSWING.md`, STERN PITCH): 32 down, 1 jet lost;
  - head-on at scale 4 with `perfect` gunners (`docs/BOMBER-PITCHGAIN-REACH.md`): 32 down, 0 rams, 0 jets lost.
- **Not flown:**
  - LEVEL BREAK astern, or with `perfect` gunners;
  - the pitch gain at scale 2 with `perfect` gunners.
- **Keith has not changed the default.** This round is evidence for that decision.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**Three conditions, each flown with PITCH (the pitch gain alone) and PITCH LEVEL (with `tools/ship/bomberScale2LevelBreak.mjs` levelPilot).** All use LINE-UP-150 on the line-up arena, the slide, the jet class, the parts trigger, three fighters, 300 s, using the arena's kind and gunners options:
- **STERN:** the stern start, scale 4, `regular`
- **S2P:** head-on, scale 2, `perfect`
- **S4P:** head-on, scale 4, `perfect`

**Six arms:** pitch-stern, level-stern, pitch-s2p, level-s2p, pitch-s4p, level-s4p.

**The fights.** Fresh seeds 5401-5432 (32, fresh in the bomber line). 192 fights.

**Checks, not readings, per arm.** If either fails, that arm is VOID.
1. Jet-bomber collision events equal the bombers rammed, within one.
2. At least half the arm's jets fire in their first attack.

**THE READINGS (fixed now), each LEVEL arm against the PITCH arm of its condition:**
1. **Harm:** "**THE LEVEL BREAK ADDS RAMS**" if bombers rammed are at least 3 more. "**NOT SHOWN**" otherwise.
2. **Gunfire:** "**GUNFIRE STILL WINS**" if at least 24 of 32 are shot down. "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS THE KILL**" if bombers down in all are at least 6 fewer. "**NOT SHOWN**" otherwise.
4. **The gunners:** "**THE GUNNERS TAKE MORE JETS**" if jets lost to the gunners are at least 12 more. "**NOT SHOWN**" otherwise.

**Also reported, per arm:**
- shot down, rammed, jets lost and collided;
- first-attack and re-attack rounds;
- the targets LEVEL changed;
- the median time to the bomber's loss.

**Expectations (written first):**

| expectation | STERN | S2P | S4P |
|---|---|---|---|
| reading 1, THE LEVEL BREAK ADDS RAMS | 15 | 15 | 15 |
| reading 2, GUNFIRE STILL WINS | 80 | 60 | 80 |
| reading 3, IT COSTS THE KILL | 10 | 20 | 10 |
| reading 4, THE GUNNERS TAKE MORE JETS | 10 | 20 | 10 |
| no arm VOID | 85 | | |

The reason, written first:
- Astern, the jet follows the bomber's height, so the 3 m band may hold it for long stretches.
- Whether a climb there costs aim is unknown.
- `perfect` gunners at scale 2 have not met the pitch gain at all.
- These are guesses.

**What it will not say.**
- It covers three conditions, the pitch gain and one band.
- It changes no default.

**Cost:** 192 fights, about two and a half minutes. The tool will be `tools/ship/bomberLevelBreakReach.mjs`. Its output, `brain/rig-results/bomber-levelbreak-reach.json`, is committed unread, then read once with `--read`.

## RESULT, read 2026-12-22 (the record was committed unread, then read once)

**Seen early, said again:** seeds 15 and 22 (not round seeds) were flown while the tool was written. LEVEL BREAK acted only head-on, turning a scale-2 ram into a kill on 22. That was said in the tools' commit before the round was flown.

**The checks passed in all six arms.** The fewest jets firing in their first attack was STERN's 66 of 96: astern, the first jet often brings the bomber down before the others fire.

| condition | arm | shot down | rammed | jets lost to the gunners | jets collided | first attack fired | targets LEVEL changed | median time to the bomber's loss |
|---|---|---|---|---|---|---|---|---|
| STERN (scale 4, regular) | PITCH | 32 | 0 | 2 | 0 | 2,358 | -- | 14.1 s |
| | LEVEL | 32 | 0 | 2 | 0 | 2,357 | 22 | 14.1 s |
| S2P (scale 2, perfect) | PITCH | 24 | **6** | 0 | 12 | 1,435 | -- | 184 s |
| | LEVEL | **30** | **0** | 0 | 6 | 1,409 | 125 | 186 s |
| S4P (scale 4, perfect) | PITCH | 32 | 0 | 0 | 0 | 2,112 | -- | 14.3 s |
| | LEVEL | 32 | 0 | 0 | 4 | 2,089 | 370 | 14.3 s |

**The readings (each LEVEL arm against its condition's PITCH):**
- **STERN:** harm NOT SHOWN; GUNFIRE STILL WINS (32); cost NOT SHOWN; gunners NOT SHOWN (2 against 2).
- **S2P:** harm NOT SHOWN (0 against 6); GUNFIRE STILL WINS (30); cost NOT SHOWN (30 against 30); gunners NOT SHOWN.
- **S4P:** harm NOT SHOWN; GUNFIRE STILL WINS (32); cost NOT SHOWN; gunners NOT SHOWN.
- No arm is VOID.

**Expectations:** reading 2 came true in all three conditions (weights 80, 60, 80), and no arm was VOID (85). Readings 1, 3 and 4 were expected not to show (weights 10-20) and did not.

**What it shows.**
- **LEVEL BREAK costs nothing where it is not needed.**
  - Astern it acted on 22 ticks and changed no outcome.
  - At scale 4 against `perfect` gunners it acted on 370 and changed no outcome.
- **Where it is needed, it works against `perfect` gunners too.** At scale 2 it took the rams from 6 to 0 and brought down 30 by gunfire instead of 24, with no jet lost.
- **`perfect` gunners took no pitch-gain jet in any head-on arm,** and 2 of 96 astern, the same with and without LEVEL BREAK.
- **Across every round flown,** pitch gain plus LEVEL BREAK has brought down 30-32 of 32 by gunfire with no ram on the bomber:
  - head-on at scales 2, 3 and 4 with `regular` gunners;
  - astern at scale 4;
  - head-on at scales 2 and 4 with `perfect` gunners.
  - It lost no jets head-on, and 2 of 96 astern.
- **What remains is the jets' collisions with each other:** 6 of 96 at scale 2 here, 4 at scale 4.

**Not measured, said plainly:**
- The jet-jet collisions, which vary between seed sets.
- Trainer-class fighters and `green` gunners.
- The default is not changed: that is Keith's decision.
