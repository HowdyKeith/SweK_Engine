# A jet break-off that does not ram (backlog `bomber-jet-break`)

Keith, 2026-12-09: "lets do the natural next step". This follows `docs/BOMBER-JET-CLASS.md`.

## What is known before this round

- `docs/BOMBER-JET-CLASS.md` RESULT (seeds 1401-1432): head-on jets brought down 21 of 32 bombers, 10 by gunfire and **11 by flying into the bomber**. The rams happened with the gunners silent too.
  - The jet's second pass never fired (0 of 33).
- **Why it rams, read from the code before registering:**
  - The jet's guidance (`brain/jetFight.mjs` `GUIDE_JET`) breaks off only inside `breakRange` 300 m of the bomber's centre while closing faster than 40 m/s. It then turns 0.9 rad away and asks for 90 m of height.
  - Head-on, the closure is the two speeds added, about 185 m/s, so it breaks about 1.6 s before it would reach the bomber.
  - A 140 m/s jet banked to its 1.1 rad limit moves sideways about 0.5 x 19 m/s^2 x 1.6^2, roughly 24 m, in that time, less the time to roll in. The bomber's span at scale 2 is 21 m.
  - This is arithmetic on the code's numbers, not a measurement.

## REGISTERED 2026-12-09, before its code and before any fight is flown

**THE ONE CHANGE: the jet's `breakRange`, 300 m to 400 m**, for the fighters of the BREAK arms (each fighter's `guide`, a copy of `GUIDE_JET` with that one field changed).
- At 185 m/s of closure, 400 m is about 2.2 s, roughly 46 m of sideways travel.
- The jet's trigger fires out to 650 m (`GUIDE_JET.maxRange`), so a head-on pass's firing window shrinks from about 1.9 s (650 to 300 m) to about 1.35 s (650 to 400 m). That is the cost this round measures.
- 400 m is chosen from that arithmetic, not fitted. Nothing else in the guidance, the pilot, the trigger or `brain/dogfightArena.mjs` changes.

**Everything else** is the jet-class round's: HEAD-ON, the jet class, the parts trigger, the `regular` gunners, three fighters, scale 2, 300 s.

**The fights.** Fresh seeds 1501-1532 (32). The bomber rounds so far used 1-5, 101-108, 201-216, 301-316, 401-432, 501-532, 601-632, 701-732, 801-832, 901-932, 1001-1032, 1101-1132, 1201-1232, 1301-1303 and 1401-1432.

**Four arms, 128 fights:** {JET as built, JET-BREAK400} x {gunners firing, SILENT}. Head-on only: the stern jets did not ram.

**A check, not a reading:** every fighter of a BREAK arm carries `breakRange` 400 and every other `GUIDE_JET` field unchanged; every fighter of a JET arm carries `GUIDE_JET` itself. If not, the round is void.

**Reported per arm:**
- bombers down, split into SHOT DOWN (destroyed by hits) and RAMMED (a jet in the bomber)
- fights with a hit; rounds hit / fired
- jets lost to the gunners, to collisions, still flying
- jets firing after first leaving 600 m

**THE READINGS (fixed now), gunners firing, JET-BREAK400 against JET on the same seeds:**
1. **The rams:** "**IT STOPS RAMMING**" if its bombers rammed are at most a quarter of JET's and at least 5 fewer; "**NOT SHOWN**" otherwise.
2. **The gunfire:**
   - "**IT SHOOTS DOWN AT LEAST AS MANY**" if its bombers shot down are at least JET's minus 2
   - "**IT SHOOTS DOWN FEWER**" otherwise
3. **The second pass:** "**ITS SECOND PASS FIRES**" if at least 10 of its jets fire after first leaving 600 m; "**NOT SHOWN**" otherwise.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, IT STOPS RAMMING | 75 |
| Reading 2, IT SHOOTS DOWN AT LEAST AS MANY | 55 |
| Reading 3, ITS SECOND PASS FIRES | 25 |

**What it will not say.**
- It covers head-on only, at scale 2, with `regular` gunners.
- It tests one break range. A break timed by closure (range over closing speed) would suit both head-on and stern, and is not tested.

**Cost:** 128 fights of up to 300 s, under a minute. The tool will be `tools/ship/bomberJetBreak.mjs`. Its output, `brain/rig-results/bomber-jet-break.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-09; `brain/rig-results/bomber-jet-break.json`, 128 fights, committed unread at `2660640a5`, sha256 d939211247b20be3..., then read once with `--read`)

**Seen before the read, said plainly:** while building the tool, the four arms on seed 9 (the gate's seed, not a round seed). Breaking at 400 m cut the hits from 58 to 37. With the gunners silent, the BREAK jets all flew on. The gate pins these.

**The check holds:** every BREAK fighter carried `breakRange` 400 and nothing else changed; every JET fighter carried `GUIDE_JET`.

| arm | fights with a hit | rounds hit / fired | bombers shot down | **rammed** | jets lost to the gunners | jets in the bomber | jets flying at the end | came back / fired after leaving |
|---|---|---|---|---|---|---|---|---|
| JET | 32/32 | 1539 / 1653 | **13** | **11** | 20 | 11 | 61 | 20 / 0 |
| JET-BREAK400 | 32/32 | 1247 / 1301 | **1** | **0** | **85** | 0 | 3 | 87 / 0 |
| SILENT JET | 32/32 | 1539 / 1653 | 13 | 11 | 0 | 11 | 75 | 20 / 0 |
| SILENT JET-BREAK400 | 32/32 | 1247 / 1301 | 1 | 0 | 0 | 0 | 80 | 87 / 0 |

**READING 1 (the rams): IT STOPS RAMMING** (11 to 0).

**READING 2 (the gunfire): IT SHOOTS DOWN FEWER** (13 to 1).

**READING 3 (the second pass): NOT SHOWN** (0 of 87 returners fired).

**What the fights show.**
- **The ram and the kill come from the same thing: pressing in to 300 m.** Breaking at 400 m stops every ram, but shortens the head-on firing window enough that the jets land about 39 hits a fight (1,247 across 32), short of the bomber's 60. One bomber came down by gunfire, against 13.
  - JET's 13 were shot down; its 11 rams are other fights, where a jet flew in before the hits reached 60.
- **The bomber surviving costs the jets.** When the bomber goes down, the fight ends with the jets still flying (61 in JET). When it survives, the jets come round again and again (87 returns) without firing, and the gunners pick them off: 85 lost, against 20.
- **The jet's second pass never fires**, in either arm: 0 of 107 returners. Why is not measured. A guess, not a finding: the pursuit brings it back behind the bomber, and its guidance does not get its gun on before it passes or breaks.
- **As before, the gunners do not decide the bomber's fate:** the firing and SILENT arms are identical in hits and bombers down.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| Reading 1, IT STOPS RAMMING | 75 | **came** (11 to 0) |
| Reading 2, IT SHOOTS DOWN AT LEAST AS MANY | 55 | did not (13 to 1) |
| Reading 3, ITS SECOND PASS FIRES | 25 | did not (0) |

**What it does not say.**
- It covers head-on only, at scale 2, with `regular` gunners, and one break range.
- Between 300 m (13 shot down, 11 rams) and 400 m (1 shot down, no rams) there may be a range that keeps most of the kills and drops most of the rams. A break timed by closure (range over closing speed), or a pass offset to one side of the bomber rather than a later break, are the next ways to try. None is registered.
- What makes the jet's second pass fail to fire is not measured.
