# Why the jet's second pass never fires (backlog `bomber-jet-second-pass`)

Keith, 2026-12-09: "1 and 2 and 5". This is #2, a diagnostic.

## What is known before this round

- In two jet rounds (`docs/BOMBER-JET-CLASS.md`, `docs/BOMBER-JET-BREAK.md`), 0 of 140 jets that came back within 600 m of the bomber fired after their first pass, firing or silent. Why was guessed, not measured.
- **Not the magazine, very likely:** a jet carries 300 rounds (`JET_GUN.magazine`, 20 s at 15 a second) and fires about 16-25 on its first pass. That is recorded here, not assumed.

## REGISTERED 2026-12-09, before its code and before anything is run

**NO CHANGE TO THE FIGHT.** The jet-class round's HEAD-ON jet fight exactly: the jet class as built, the parts trigger, `regular` gunners, three fighters, scale 2, 300 s. It is flown with the gunners firing and SILENT; silent, more jets come back and for longer.

**RECORDED**, for every jet from the tick it first leaves 600 m of the bomber (after being within it) until it is lost or the fight ends:
- its ammunition at the leave
- whether it comes back within 600 m, and within the trigger's range (`GUIDE_JET.maxRange` 650 m)
- **while within 650 m:**
  - the trigger's CLOSEST MISS RATIO: the smallest `miss / (fireTolerance x part radius)` that `dogfightTask.fireControlParts` computes, where at most 1 would fire
  - the median angle between its gun axis and the line of sight to the bomber
  - the median closing speed
  - the seconds spent there
- whether the pursuit was in its BREAK (inside 300 m and closing over 40 m/s) for most of those ticks

**A check, not a reading:** the recorder must agree with the fight. Every round a jet fires after its leave is a tick on which the trigger said fire, and none happens on a tick the recorder says it did not. If not, the record is VOID.

**The fights.** Fresh seeds 1701-1732 (32). Two arms, 64 fights.

**No readings.** It reports what stops the trigger. With the expectations below, its RESULT names the stop as one of:
- **AMMUNITION:** most returners have none left
- **NEVER IN RANGE:** most never come within 650 m
- **IN RANGE, GUN OFF:** in range, but the closest miss ratio stays well over 1 and the gun axis is off the line of sight
- **IN RANGE, BREAKING:** in range, but almost only while the pursuit's break is turning it away

**Expectations (written first):**
- IN RANGE, GUN OFF is the main stop: 50
- IN RANGE, BREAKING: 25
- NEVER IN RANGE: 15
- AMMUNITION: 5

**Cost:** 64 fights, seconds. The tool will be `tools/ship/bomberJetSecondPass.mjs`. Its output, `brain/rig-results/bomber-jet-second-pass.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-09; `brain/rig-results/bomber-jet-second-pass.json`, 64 fights, committed unread at `203ecef51`, sha256 07b856b407025217..., then read once with `--read`)

**Seen before the read, said plainly:** while building the tool, seed 9 (not a diagnostic seed). Every returner was IN RANGE, GUN OFF, and its first-pass bursts lasted 0.9-1.7 s. The gate pins these.

**The check holds:** the recorder's trigger agrees with the arena's on all 378,042 ticks.

| arm | jets | left 600 m | came back | fired after leaving | **MAIN STOP** | ammunition at the leave (median) | median s within 650 m after leaving | closest miss ratio (median; at most 1 fires) | gun off the line of sight (median) | closing speed (median) | share of ticks in the break |
|---|---|---|---|---|---|---|---|---|---|---|---|
| firing | 96 | 29 | 29 | 0 | **IN RANGE, GUN OFF (29 of 29)** | 284 of 300 | 7.2 s | 7.76 | 0.086 rad (4.9 degrees) | 80.3 m/s | 0.38 |
| silent | 96 | 29 | 29 | 0 | **IN RANGE, GUN OFF (29 of 29)** | 284 of 300 | 59.6 s | 3.46 | 2.395 rad (137 degrees) | -43.7 m/s (opening) | 0.19 |

**Bursts (added at code time after Keith's remark, report only):** 120 bursts in each arm, at a median of **0.85 s** (about 13 rounds at 15 a second). The trigger already fires the jets in short bursts, all of them on the first pass.

**What the record shows.**
- **Not the magazine:** a median of 284 of 300 rounds is left at the leave.
- **Not out of range:** every returner spends seconds within the trigger's 650 m. That is a median of 7.2 s with the gunners firing, and almost a minute with them silent.
- **Not mainly the break:** under half its in-range ticks are in the pursuit's break.
- **IN RANGE, GUN OFF is the stop**, but it is two different failures:
  - **With the gunners firing**, the returning jet is closing at about 80 m/s with its gun only about 5 degrees off the bomber. Yet the trigger's closest miss is still nearly 8 times the part's radius. At 400 m, 5 degrees is about 35 m off a target whose parts are a few metres across. The pursuit flies the jet near the bomber, not along a firing line onto it.
  - **With the gunners silent**, the jets that come back spend a minute in range with their guns pointing AWAY (137 degrees off) and the range OPENING. They are circling near the bomber, not attacking it.
- **What it points to, a reading, not a finding:** the jet's second pass needs its gun put on the bomber, as the gun dive did for the trainer. The jet's pursuit, built for a duel, does not do it after the first pass.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| IN RANGE, GUN OFF is the main stop | 50 | **came** (29 of 29, both arms) |
| IN RANGE, BREAKING | 25 | did not |
| NEVER IN RANGE | 15 | did not |
| AMMUNITION | 5 | did not |
