# The stern attack at scale 4, the re-run (backlog `bomber-scale4-stern`)

Keith, 2026-12-22: "Register stern re-run", after `docs/BOMBER-SCALE4-DIRECTION.md`.

## What is known before this round, said plainly

- **The direction round's STERN and STERN SHARP arms were VOID.** No jet ever left the bomber. The checks carried over from the head-on rounds asked for jets that leave, start a second attack and line up, which a stern attack that stays behind never does.
- **Seen in the VOID arms** (seeds 4201-4232, not readings):

  | arm | shot down | rammed | first-attack rounds | jets lost to the gunners (of 96) |
  |---|---|---|---|---|
  | STERN (fighting gains) | 32 | 0 | 2,293 | 10 |
  | STERN SHARP | 10 | 0 | 1,407 | 73 |
  | BASE (head-on, for comparison) | 18 | 12 | 1,305 | 0 |

- That is why the expectations below are not blind. It is said here so it is not hidden.
- **The arena is unchanged from the direction round:** the line-up arena's kind option, LINE-UP-150 at scale 4, the slide, gunners FIRING `regular`, the jet class, the parts trigger, three fighters, 300 s.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**Three arms** (`tools/ship/bomberScale4Direction.mjs` armArena, imported):
- **BASE:** head-on, the fighting gains
- **STERN:** the stern start, the fighting gains
- **STERN SHARP:** the stern start, the sharp gains

**The fights.** Fresh seeds 4301-4332 (32, fresh in the bomber line). 96 fights.

**Check, not a reading, per treatment arm, fit for an attack that may not come round again.**
- **The jets reach the bomber:** at least half of the arm's 96 jets fire at least one round in their first attack.
- If not, that arm is VOID.
- The head-on re-attack checks are not used.

**THE READINGS (fixed now), the direction round's five, each treatment against BASE on the same seeds:**
1. **The rams:** "**IT TAKES OUT THE RAMS**" if bombers rammed are at least 6 fewer than BASE's. "**NOT SHOWN**" otherwise.
2. **Gunfire:** "**GUNFIRE STILL WINS**" if at least 24 of 32 are shot down. "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS THE KILL**" if bombers down in all are at least 6 fewer than BASE's. "**NOT SHOWN**" otherwise.
4. **The first pass:** "**THE FIRST PASS FIRES**" if its first-attack rounds fired are at least half of BASE's. "**NOT SHOWN**" otherwise.
5. **The gunners:** "**THE GUNNERS TAKE THE JETS**" if jets lost to the gunners are at least 12 more than BASE's. "**NOT SHOWN**" otherwise.

**Also reported:**
- first-attack rounds fired and hit;
- the jets that fired in their first attack;
- jets that left;
- jets on the ground;
- the median time to the bomber's loss.

**Expectations (written first, after seeing the VOID arms):**

| expectation | weight |
|---|---|
| STERN: reading 1, IT TAKES OUT THE RAMS | 80 |
| STERN: reading 2, GUNFIRE STILL WINS | 75 |
| STERN: reading 3, IT COSTS THE KILL | 10 |
| STERN: reading 4, THE FIRST PASS FIRES | 80 |
| STERN: reading 5, THE GUNNERS TAKE THE JETS | 25 |
| STERN SHARP: reading 1, IT TAKES OUT THE RAMS | 70 |
| STERN SHARP: reading 2, GUNFIRE STILL WINS | 15 |
| STERN SHARP: reading 3, IT COSTS THE KILL | 60 |
| STERN SHARP: reading 4, THE FIRST PASS FIRES | 70 |
| STERN SHARP: reading 5, THE GUNNERS TAKE THE JETS | 75 |
| No arm VOID | 85 |

**What it will not say.**
- It covers scale 4, `regular` gunners, the jet class and one stern geometry.
- It does not say why the sharp gains fare worse astern.
- It changes no default.

**Cost:** 96 fights, about a minute. The tool will be `tools/ship/bomberScale4Stern.mjs`. Its output, `brain/rig-results/bomber-scale4-stern.json`, is committed unread, then read once with `--read`.

## RESULT, read 2026-12-22 (the record was committed unread, then read once)

**Not blind, said again:** the VOID direction round's stern numbers were seen before this registration and are in it. Seed 15 flies here exactly as in that round.

**The check passed in both arms:** 72 (STERN) and 86 (STERN SHARP) of 96 jets fired in their first attack.

| arm | shot down | rammed | first attack: fired / hit | jets lost to the gunners (of 96) | median time to the bomber's loss |
|---|---|---|---|---|---|
| BASE (head-on) | 21 | 11 | 1,446 / 1,354 | 0 | 193 s |
| STERN | **32** | **0** | 2,269 / 1,927 | 11 | **16 s** |
| STERN SHARP | 11 | 0 | 1,438 / 1,378 | **72** | 18 s |

**The readings:**
- **STERN:**
  - **IT TAKES OUT THE RAMS** (11 to 0).
  - **GUNFIRE STILL WINS** (32 of 32).
  - The cost NOT SHOWN (32 down against 32).
  - **THE FIRST PASS FIRES** (2,269 rounds against 1,446).
  - The gunners NOT SHOWN (11 jets lost against 0; the bar was 12).
- **STERN SHARP:** IT TAKES OUT THE RAMS (11 to 0); gunfire NOT SHOWN (11); IT COSTS THE KILL (32 to 11); THE FIRST PASS FIRES (1,438); **THE GUNNERS TAKE THE JETS** (72 of 96).
- No arm is VOID.

**Expectations:**
- Came true:
  - STERN readings 1 (weight 80), 2 (75) and 4 (80);
  - STERN SHARP readings 1 (70), 3 (60), 4 (70) and 5 (75);
  - no VOID (85).
- Did not: STERN readings 3 (10) and 5 (25); STERN SHARP reading 2 (15).
- Reading 5 for STERN missed its bar by one jet.

**What it shows.**
- **From astern, the fighting-gains jets bring down every bomber by gunfire, without a ram, on their first attack:**
  - a median of 16 s into the fight, against head-on BASE's 193 s;
  - 11 jets lost of 96, against BASE's 0.
- That is the result twelve head-on rounds at scale 4 did not find. The trade there was between clearing the bomber and pointing the fixed gun at it, and a stern chase does not have it: the jet follows the bomber's own path.
- **The sharp gains astern are the worst of both.** They bring down a third of the bombers, and the gunners take three quarters of the jets. Why the tight height loop costs so much from behind is not measured.
- This repeats the VOID run's numbers on fresh seeds: 32/0/10 and 10/0/73 there, 32/0/11 and 11/0/72 here.

**Not measured, said plainly:**
- Why STERN SHARP loses its jets.
- Stern attacks against `perfect` gunners.
- Other scales.
- Re-attacks from astern; every jet here stayed on its first attack.

No default is changed.
