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
