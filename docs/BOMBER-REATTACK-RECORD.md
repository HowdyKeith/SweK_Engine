# Why the jet's re-attack never fires (backlog `bomber-reattack-record`)

Keith, 2026-12-09: "lets do both". This is the cheap one: a diagnostic.

## What is known before this round

- `docs/BOMBER-JET-REATTACK.md` RESULT (seeds 1901-1932): every jet that left re-attacked, 108 re-attacks with the gunners firing and 135 silent. None fired.
  - Each re-attack turns in from 3,000 m ahead and 1,500 m aside, about 27 degrees off the bomber's nose. The first pass starts within about 8 degrees.
  - That the angle is the cause was a reading of the geometry, not measured.
- `docs/BOMBER-JET-SECOND-PASS.md`: the first-pass returners' stop was IN RANGE, GUN OFF. Its recorder (`tools/ship/bomberJetSecondPass.mjs` `triggerView`) is checked tick by tick against the arena's trigger.

## REGISTERED 2026-12-09, before its code and before anything is run

**NO CHANGE TO THE FIGHT.** The re-attack round's SLIDE+REATTACK arm exactly (`tools/ship/bomberJetReattack.mjs` `armArena`, imported), with the gunners firing and SILENT. **Fresh seeds 2001-2032**, 64 fights.

**RECORDED, for every re-attack** (each jet's second and later attacks):
- at the turn-in: the jet's angle off the bomber's nose (the angle between the bomber's track and the line from the bomber to the jet), and its range
- while within the trigger's 650 m, on each tick:
  - `triggerView`'s closest miss ratio, gun angle off the line of sight, closing speed and break
  - whether the SLIDE is steering it (inside 350 m and closing; `tools/ship/bomberJetSlide.mjs` `slideHeading`)
- the rounds it fired

**A check, not a reading:** the recorder's trigger agrees with the arena's on every tick, or the record is VOID.

**Each re-attack's STOP**, where it did not fire:
- **NEVER IN RANGE:** no tick within 650 m
- **IN RANGE, SLIDING:** over half its in-range ticks under the slide
- **IN RANGE, BREAKING:** over half in the break
- **IN RANGE, GUN OFF:** otherwise

**No readings.** It reports the MAIN STOP per arm, the median angle off the nose at the turn-in, and the median closest miss ratio and gun angle.

**Expectations (written first):**
- IN RANGE, GUN OFF is the main stop: 45
- IN RANGE, SLIDING: 20
- NEVER IN RANGE: 25
- IN RANGE, BREAKING: 10
- The median angle off the nose at the turn-in is between 20 and 35 degrees: 70

**Cost:** 64 fights, seconds. The tool will be `tools/ship/bomberReattackRecord.mjs`. Its output, `brain/rig-results/bomber-reattack-record.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-09; `brain/rig-results/bomber-reattack-record.json`, 64 fights, committed unread at `404356bcf`, sha256 5887ef31b404d52b..., then read once with `--read`)

**Seen before the read, said plainly:**
- While building the tool, seed 11 (not in the round's set).
- Its first re-attack turned in 0.47 rad (27 degrees) off the nose at 3,370 m.
- It stopped IN RANGE, GUN OFF: about 9.5 s within 650 m, the gun about 1.36 rad off, the range opening, about a quarter of the ticks under the slide.
- The gate pins that fight. That early look pointed at the reading below.

**The check passes.** The recorder's trigger agrees with the arena's on all 1,206,468 ticks.

| arm | re-attacks | fired | IN RANGE, GUN OFF | IN RANGE, SLIDING | NEVER IN RANGE | IN RANGE, BREAKING | turn-in, median | within 650 m, median | closest miss ratio | gun off the line of sight | closing | under the slide |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| SLIDE+REATTACK | 172 | **0** | **152** | 18 | 2 | 0 | 26.6 deg at 3,359 m | 8.9 s | 3.49 | **1.369 rad (78 deg)** | **-7.4 m/s** | 0.25 |
| SILENT | 215 | **0** | **213** | 0 | 2 | 0 | 26.6 deg at 3,358 m | 8.9 s | 3.48 | 1.372 rad | -7.8 m/s | 0.25 |

**MAIN STOP: IN RANGE, GUN OFF**, in both arms.
- The re-attacking jet spends about 9 s within 650 m of the bomber, but with its gun pointed about 78 degrees away from it.
- The range is, on the median tick, *opening*, not closing.
- The trigger's best predicted miss stays at about 3.5 times the part's radius; it fires at 1.
- It is not the slide (a quarter of the ticks) and not the break (no re-attack over half).

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| IN RANGE, GUN OFF is the main stop | 45 | **came** |
| IN RANGE, SLIDING | 20 | did not (18 of 172) |
| NEVER IN RANGE | 25 | did not (2) |
| IN RANGE, BREAKING | 10 | did not (0) |
| median turn-in between 20 and 35 degrees off the nose | 70 | **came** (26.6) |

**What it does not say.**
- It does not say why the gun is off. The medians are over all in-range ticks, which an opening range shows are mostly after the jet has passed the bomber or drawn alongside it, so the short closing part of the approach is not separated out.
- It does not say whether the 27-degree turn-in is the cause. `docs/BOMBER-REATTACK-STRAIGHT.md`, flown beside this, answers that: it is not.
