# Why a lined-up re-attack still misses: the gun against the trigger's own aim (backlog `bomber-reattack-aim`)

Keith, 2026-12-13: "main has been updated. lets try that". The diagnostic the line-up round named.

## What is known before this round

- `docs/BOMBER-REATTACK-LINEUP.md` RESULT (seeds 2401-2432): every LINE-UP re-attack lined up on the bomber's reciprocal track (46 of 46), and none fired.
  - On seed 11, while building, a lined-up jet held 0.018 to 0.019 rad off the line of sight to the bomber's centre, at 116 to 126 m/s. Its predicted miss stayed at 3 to 4 part radii.
- The first pass starts at 141 m/s or more, and its approach gets the predicted miss down to 0.07 (`docs/BOMBER-REATTACK-APPROACH.md`).
- The jet's gun is boresighted to its trim angle of attack at 150 m/s, 0.012 rad (`brain/jetFight-selfcheck.mjs` row 1). A slower jet flies at a higher angle of attack, so its gun points further above its flight path. That this is the cause is a guess. It is what this round tests.
- The line of sight to the bomber's centre is not what the trigger asks. The trigger (`brain/dogfightTask.mjs` `fireControlParts`) compares the gun with each part's own lead solution (`G.aimSolution`) and takes the part with the smallest miss relative to its radius.

## REGISTERED 2026-12-13, before its code and before anything is run

**NO CHANGE TO THE FIGHT.** Gunners SILENT. Two arms:
- **LINE-UP:** the line-up round's rule (`tools/ship/bomberReattackLineup.mjs` `armArena`, imported)
- **REATTACK:** the re-attack round's rule, WIDE

**Fresh seeds 2601-2632**, 64 fights.

**On every tick of every attack's approach window** (within 650 m and closing; first passes included as the control), recorded:
- the trigger's chosen part, and that part's lead solution
- the gun's angle from that solution, split into azimuth and elevation (signed; positive elevation means the gun is ABOVE the solution)
- the jet's airspeed and angle of attack

**Per attack:**
- the rounds fired
- the window's length
- at the window's BEST tick (its smallest miss ratio): the ratio, the part, the azimuth and elevation parts, the airspeed and the angle of attack
- the window's median airspeed and angle of attack

**Checks, not readings.** If either fails, the record is VOID.
1. The recorder's trigger agrees with the arena's on every tick.
2. On every window tick, the miss rebuilt from the chosen part's solution equals the trigger's own, to 1e-6 m.

**Each attack's AIM STOP**, where it did not fire:
- **NEVER CLOSING IN RANGE:** no window tick
- **OFF IN ELEVATION:** at the best tick, |elevation| is larger than |azimuth|
- **OFF IN AZIMUTH:** otherwise

**ONE NAMED OUTCOME, THE SPEED GUESS** (fixed now). In LINE-UP, re-attacks against first passes, the outcome is "**SUPPORTED**" if all of these hold; "**NOT SUPPORTED**" otherwise:
- (a) the re-attacks' main stop is OFF IN ELEVATION, with the gun ABOVE the solution in most of those
- (b) at the best tick, the re-attacks' median airspeed is at least **10 m/s** lower than the first passes'
- (c) at the best tick, the re-attacks' median angle of attack is at least **0.01 rad** higher than the first passes'

**It reports per arm, for re-attacks and first passes apart:**
- the stops
- the main stop
- the share above the solution
- the medians at the best tick

**Expectations (written first):**

| expectation | weight |
|---|---|
| THE SPEED GUESS is SUPPORTED | 45 |
| LINE-UP re-attacks' main stop is OFF IN ELEVATION | 55 |
| LINE-UP re-attacks' main stop is OFF IN AZIMUTH | 40 |
| LINE-UP re-attacks' median airspeed at the best tick is under 130 m/s | 70 |
| REATTACK re-attacks have the same main stop as LINE-UP's | 50 |

**What it will not say.** It names which way the gun is off and what the jet's speed and angle of attack are when it is. It does not fix it. A fix (for example, LINE-UP at 150 m/s, the boresight's speed) is a later round.

**Cost:** 64 fights, under a minute. The tool will be `tools/ship/bomberReattackAim.mjs`. Its output, `brain/rig-results/bomber-reattack-aim.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-13; `brain/rig-results/bomber-reattack-aim.json`, 64 fights, committed unread at `83e9e3b1e`, sha256 729b6fe1af9a307d..., then read once with `--read`)

**Seen before the read, said plainly:**
- While building the tool, seed 11 (not in the round's set).
- There, the LINE-UP re-attacks were OFF IN ELEVATION, the gun about 0.014 rad ABOVE the solution, at 115 m/s and an angle of attack of 0.033. The first passes flew at about 132 m/s and 0.018.
- The speed guess read SUPPORTED there. The gate pins that fight.
- The REATTACK re-attacks there were nose-high at 136 m/s, which the round below confirms.
- Also said plainly: these seeds are fresh in the bomber line. The submarine series uses seeds from 2601 in a different arena.

**Both checks pass:**
- the recorder's trigger agrees with the arena's on all 1,136,974 ticks
- the miss rebuilt from the chosen part matches the trigger's own on all 50,765 window ticks

| | attacks | fired | OFF IN ELEVATION (gun above) | OFF IN AZIMUTH | never closing | best miss ratio | at best: azimuth / elevation | airspeed | angle of attack |
|---|---|---|---|---|---|---|---|---|---|
| first passes (both arms) | 96 | **87** | 4 (4) | 5 | 0 | **0.083** | 0.0002 / 0.0001 rad | **131.2 m/s** | **0.019** |
| LINE-UP re-attacks | 61 | **0** | **61 (61)** | 0 | 0 | **2.61** | 0.0016 / **0.0141** rad | **115.0 m/s** | **0.033** |
| REATTACK re-attacks | 179 | **0** | **177 (177)** | 0 | 2 | **3.47** | 0.0021 / **0.0092** rad | **136.6 m/s** | **0.033** |

**THE SPEED GUESS: SUPPORTED.** In LINE-UP all three conditions hold:
- (a) every re-attack is OFF IN ELEVATION, with the gun above the solution, 61 of 61
- (b) 16 m/s slower than the first passes
- (c) 0.013 rad more angle of attack

**What it shows, and one thing the named outcome does not.**
- **A lined-up re-attack misses because its gun points high.** The azimuth error is gone (0.0016 rad). The gun rides 0.014 rad above the lead solution: about 4.7 m at the best tick's 331 m, 2.6 part radii.
  - The jet's gun is boresighted for 0.012 rad of angle of attack, its trim at 150 m/s. The first passes fly at 0.019 and the re-attacks at 0.033, so the re-attacks' gun sits 0.014 rad above where the first pass's does.
  - That 0.014 is the elevation error to the fourth decimal.
- **But speed is not the whole of it, said plainly.** The REATTACK re-attacks fly *faster* than the first passes (136.6 against 131.2 m/s) and still sit at the same 0.033 angle of attack, OFF IN ELEVATION 177 of 177.
  - Their extra angle of attack comes from load. They arrive still turning, banked about 45 degrees (`docs/BOMBER-REATTACK-HEADING.md`), and a banked turn needs lift.
  - So the cause is **angle of attack**. LINE-UP gets it from flying slow, REATTACK from turning. The registered speed guess is right for LINE-UP only.
- Why the pursuit's own angle-of-attack trim on the commanded altitude does not take this out is not measured.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| THE SPEED GUESS is SUPPORTED | 45 | **came** |
| LINE-UP re-attacks' main stop is OFF IN ELEVATION | 55 | **came** (61 of 61) |
| LINE-UP re-attacks' main stop is OFF IN AZIMUTH | 40 | did not (0) |
| LINE-UP re-attacks' median airspeed at the best tick is under 130 m/s | 70 | **came** (115.0) |
| REATTACK re-attacks have the same main stop as LINE-UP's | 50 | **came** (177 of 179) |

**What it does not say.**
- It does not fix the miss. The fix it points to is a LINE-UP flown at the boresight's 150 m/s, which is straight and unloaded and so should come in near 0.012 rad.
- It covers head-on only, at scale 2, with the gunners silent.
