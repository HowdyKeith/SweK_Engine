# Fire and break away: boom and zoom (backlog `bomber-boom-zoom`)

Keith, 2026-12-09: "lets do the next round". This follows `docs/BOMBER-GUN-DIVE.md`.

## What is known before this round

- `docs/BOMBER-GUN-DIVE.md` RESULT (seeds 1001-1032): the DIVE law points a returning trainer's nose and gun down the line of sight to the bomber. Released 300 m out and 300 m up, 37 of 39 returners fired on the second pass, a median of 2.4 s after release.
  - 144 of their 148 rounds hit, in 23 of 32 fights. No bomber came down: the most any fight landed was 21 hits against its 60 hit points.
  - All 39 returners were lost, a median of 6.7 s after their first second-pass round, at 194 m out and 57 m above. After its burst a trainer keeps pursuing, down into the guns.

## REGISTERED 2026-12-09, before its code and before any fight is flown

**THE ONE CHANGE: a BREAK-AWAY RULE after the dive.** It is stated, with chosen numbers, not fitted.

1. **DIVE:** after release the trainer flies the gun-dive round's DIVE law, unchanged.
2. **BREAK:** the trainer breaks off its dive at the first tick that either:
   - it has fired at least one round in this dive and its slant range to the bomber is under **BREAK_RANGE = 250 m**, or
   - its slant range is under **150 m**, whether it has fired or not.
3. **ZOOM:** from the break, its pilot is the dive law's pitch channel with a FIXED flight-path angle of **+0.3 rad** (the law's upper clamp, about a 17-degree climb).
   - Its heading is the heading it had at the break, turned **0.6 rad away from the side the bomber is on**.
   - Its roll, yaw and throttle are the autopilot's, asking for 52 m/s.
   - It zooms until its slant range is over **600 m**.
4. **AGAIN:** it is then HELD at the bomber's altitude + 300 m (the height rule's hold), released under 300 m horizontally into a new DIVE, and so on until the fight ends. Every dive after the first is the same.

The rule is the run pilot given to the dive-shape tool's `heightRule`. The gun-dive tool's `diveLaw` is imported, unchanged. Two small hooks are added to `tools/ship/bomberDiveShape.mjs`, each defaulting to what it did before:
- the run pilot is also handed the craft
- a craft may carry its own extra record (the dives it started and the rounds it fired in each)

`brain/dogfightArena.mjs`, the pursuit, the autopilot and the trigger are untouched.

**Two arms:**
- **DIVE:** the gun-dive round's, unchanged.
- **BOOM:** DIVE plus the break-away rule.

Each arm is flown with the gunners firing and SILENT. Everything else is the gun-dive round's: HEAD-ON, the trainer class, scale 2, three fighters, the `regular` gunners, the parts trigger, 400 s.

**The fights.** Fresh seeds 1101-1132 (32). The bomber rounds so far used 1-5, 101-108, 201-216, 301-316, 401-432, 501-532, 601-632, 701-732, 801-832, 901-932 and 1001-1032. Four arms, 128 fights.

**Checks, not readings:**
1. **The first pass** is the same in both arms on every seed, or the round is void.
2. **The break happens:** in SILENT BOOM at least half of the released trainers break at least once, or BOOM is VOID.
3. **The rule flies:** in SILENT BOOM fewer than a quarter of the released trainers end on the ground or in the bomber, or BOOM is VOID.

**Reported per arm:** the gun-dive round's report, plus for BOOM each trainer's dives started, the dives in which it fired, and the median seconds from a break to the next release.

**THE READINGS (fixed now), gunners firing, BOOM against DIVE on the same seeds:**
1. **Survival:** "**IT LIVES LONGER**" if at least 8 fewer returners are lost to the gunners; "**NOT SHOWN**" otherwise.
2. **Passes:** "**IT COMES BACK AGAIN**" if at least 10 trainers fire in two or more dives (DIVE's trainers cannot, so the bar is against 0); "**NOT SHOWN**" otherwise.
3. **The bomber:** "**IT BRINGS THE BOMBER DOWN**" if at least 4 more of 32 bombers are down; "**NOT SHOWN**" otherwise.
4. **Reported beside them, no reading:** second-pass rounds hit, fights with a second-pass hit, and the SILENT arms.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, IT LIVES LONGER | 45 |
| Reading 2, IT COMES BACK AGAIN | 35 |
| Reading 3, IT BRINGS THE BOMBER DOWN | 20 |
| Check 2, the break happens | 85 |
| Check 3, the rule flies | 75 |

**What it will not say.**
- It covers the trainer class only, at scale 2, against `regular` gunners.
- It tests one break range, one zoom angle and one turn-away.
- A zoom at 17 degrees is gentle beside a real fighter's. The trainer's speed out of a 70 m/s dive is what it zooms on.

**Cost:** 128 fights of up to 400 s, about a minute. The tool will be `tools/ship/bomberBoomZoom.mjs`. Its output, `brain/rig-results/bomber-boom-zoom.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-09; `brain/rig-results/bomber-boom-zoom.json`, 128 fights, committed unread at `aa9cae9bf`, sha256 191106e87d8e7490..., then read once with `--read`)

**Seen before the read, said plainly:** building the tool, the four arms on seed 9 (the gate's seed, not a round seed). That run found a counting bug before any round fight was flown: the first pass's rounds were counted as the first dive's, which could trigger an early break. It was fixed at `7feacc44b`, and the gate guards it (sabotage S3). On seed 9, BOOM's returners fired, broke, and were still shot down about 4 s after breaking.

**All three checks pass:**
- check 1, the first pass, in 64 groups
- check 2, the break happens: 88 of 88 released trainers in SILENT BOOM broke
- check 3, the rule flies: none on the ground or in the bomber

**A reporting flaw in the tool, said plainly.** The `--read` line's "dives" counts every craft's dive counter, and that counter starts at 1 for every craft, whether or not it was ever released. So "dives 106" (BOOM) and "272" (SILENT BOOM) overstate the dives. The true numbers, from the same record:
- BOOM: 45 first dives and 10 re-dives
- SILENT BOOM: 88 first dives and 176 re-dives

No reading uses the count.

| arm | returners fired on the second pass | fights with a second-pass hit | second-pass rounds hit / fired | bomber down | returners lost to the gunners | re-dives | fired in two or more dives |
|---|---|---|---|---|---|---|---|
| DIVE | 44 of 46 | 28/32 | 176 / 176 | 0 | 46 of 46 | - | 0 |
| BOOM | 45 of 46 | 28/32 | 188 / 189 | 0 | **46 of 46** | 10 | **9** |
| SILENT DIVE | 87 of 88 | 32/32 | 1813 / 2363 | **31** | - | - | 0 |
| SILENT BOOM | 88 of 88 | 32/32 | **512** / 513 | **0** | - | 176 | 82 |

Both firing arms lost 94 trainers to the gunners and 2 to collisions.

**READING 1 (survival): NOT SHOWN.** 46 of 46 returners were lost in BOOM, against 46 in DIVE.

**READING 2 (passes): NOT SHOWN.** 9 trainers fired in two or more dives, one short of the bar of 10.

**READING 3 (the bomber): NOT SHOWN.** 0 bombers down against 0.

**What the fights show.**
- **The break does not save the trainer.** 40 of BOOM's 45 released trainers broke off after their burst; the other 5 were lost before breaking.
  - They were shot down a median of 4.9 s after the break, while zooming away inside the turrets' reach.
  - Release to loss went from 9.1 s (DIVE) to 11.4 s (BOOM).
  - The 10 that came round for a second dive were all lost too.
- **With no one shooting back, breaking away costs the attack most of its fire.**
  - SILENT BOOM's trainers fired a median of 4 rounds in their first dive. Then, re-diving inside 250 m with a round already counted, they broke after a median of 1 round per dive.
  - So SILENT BOOM landed 512 second-pass hits and brought down no bomber. SILENT DIVE, pressing in, landed 1,813 and brought down 31 of 32.
  - The rule as registered breaks at the first round inside 250 m. That is about one second's burst.
- So against these gunners pressing the attack is what brings the bomber down, and only with the gunners silent. Breaking away buys about 2 s of life and loses the fire.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| Reading 1, IT LIVES LONGER | 45 | did not |
| Reading 2, IT COMES BACK AGAIN | 35 | did not (9 against the bar of 10) |
| Reading 3, IT BRINGS THE BOMBER DOWN | 20 | did not |
| Check 2, the break happens | 85 | **came** |
| Check 3, the rule flies | 75 | **came** |

**What it does not say.**
- It covers the trainer class only, at scale 2, against `regular` gunners.
- It tests one break rule, and that rule breaks after about one round. A longer burst before the break (a fixed count, or a time) is the change it points to. Whether a trainer can survive the zoom at all inside about 300 m of these turrets is the harder question. It is not registered.
