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
