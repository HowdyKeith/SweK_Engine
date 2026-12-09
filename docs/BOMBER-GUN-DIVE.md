# A dive that points the gun (backlog `bomber-gun-dive`)

Keith, 2026-12-09: "lets do the next round". This follows `docs/BOMBER-SHORT-DIVE.md`.

## What is known before this round

- Five rounds of second passes (`docs/BOMBER-HEAD-ON-SECOND-PASS.md` through `docs/BOMBER-SHORT-DIVE.md`): no returning head-on trainer has fired one second-pass round with the gunners firing.
- Held 300 m above the bomber, a trainer is not lost on the approach. Held 150 m above, every one is, at about 300 m slant range. In the dive the upper turrets stop it, at about 265 m.
- **The trainer's "dive" is the PD autopilot's altitude law** (`brain/autopilotFlight.mjs`): a climb RATE of at most 4 m/s, or 12 m/s in the dive-shape round's STEEPER. It never points the nose, and so the fixed gun, down at the bomber.
  - The trigger fires out to 450 m (`dogfightTask.MAX_RANGE`), but only along the gun's axis.
  - This is a reading of the code, said in the short-dive RESULT, not a measurement.

## REGISTERED 2026-12-09, before its code and before any fight is flown

**THE ONE CHANGE: a DIVE LAW for the pitch channel after release.** It is a stated law with chosen gains, not fitted.

- From release on, the trainer's pilot is the PD autopilot (`AF.guidance` and `AF.lawsFrom`) with ONE channel replaced: the pitch stick.
- The default pitch law asks for a climb rate. The dive law asks for a FLIGHT-PATH ANGLE:

  `pitch = upright * (stickTrim + kBankInv * invCos + K_GAMMA * (gammaCmd - gamma)) - kQ * pitchRate`

  - `gammaCmd` is the elevation of the line of sight from the trainer to the bomber's centre: `atan2(bomber z - trainer z, horizontal range)`, clamped to [-1.1, +0.3] rad.
  - `K_GAMMA` = 1.5 stick per radian.
  - Every other term, and the roll, yaw and throttle laws, are the autopilot's, unchanged, with their default gains. The pursuit's heading and airspeed are used unchanged.
- So in the vertical the trainer flies pure pursuit at the bomber, and its nose and gun come down onto it. The lead is left to the pursuit's heading. The trigger, `dogfightTask.fireControlParts`, is untouched.
- The law is written in the round's tool and passed to `tools/ship/bomberSecondPassAngle.mjs`'s `heightRule` as its run pilot. `brain/autopilotFlight.mjs` itself is not changed.

**Three arms:**
- **HIGH:** the dive-shape round's. Held at +300 m, released under 300 m horizontally, the default pilot after release.
- **DIVE:** HIGH's hold and release, with the dive law after release. Against HIGH, the change is the pilot.
- **DIVE-FAR:** the dive law, released under **450 m** horizontally. That is a slant of 541 m at 34 degrees, outside the roughly 300 m where the upper turrets were seen to kill, so the dive starts outside that reach. Against DIVE that is one change; against HIGH, two, and the readings say so.

Each arm is flown with the gunners firing and SILENT.

**Everything else** is the dive-shape round's: HEAD-ON, the trainer class, scale 2, three fighters, the `regular` gunners, the parts trigger, 400 s.

**The fights.** Fresh seeds 1001-1032 (32). The bomber rounds so far used 1-5, 101-108, 201-216, 301-316, 401-432, 501-532, 601-632, 701-732, 801-832 and 901-932. Six arms, 192 fights.

**Checks, not readings:**
1. **The first pass** is the same in the three arms on every seed, or the round is void.
2. **The dive happens:** in each SILENT arm at least half of the trainers that come back are released, or that arm is VOID.
3. **The law flies:** in each SILENT dive arm, fewer than a quarter of the released trainers end on the ground or in the bomber. If not, the law is unflyable for this trainer, and that arm is VOID.

**Reported per arm:** the dive-shape round's report, plus each released trainer's fastest airspeed in the run.

**THE READINGS (fixed now), gunners firing, DIVE and DIVE-FAR each against HIGH:**
1. **Guns in:** "**IT GETS TO FIRE**" if at least 10 more trainers fire on their second pass.
2. **The bomber:** "**IT HURTS THE BOMBER**" if at least 6 more of 32 fights have a second-pass hit.
3. **Survival:** "**IT LIVES LONGER**" if at least 8 fewer returners are lost to the gunners.
4. **Reported beside them, no reading:** DIVE-FAR against DIVE, and the SILENT arms.

Otherwise each reading is "**NOT SHOWN**". A VOID arm's readings are "VOID".

**Expectations (written first):**

| expectation | DIVE | DIVE-FAR |
|---|---|---|
| Reading 1, IT GETS TO FIRE | 45 | 55 |
| Reading 2, IT HURTS THE BOMBER | 25 | 35 |
| Reading 3, IT LIVES LONGER | 10 | 15 |
| Check 3, the law flies | 75 | 75 |

Also: SILENT DIVE's median run, from release to its first second-pass round, is under half of SILENT HIGH's: 70.

**What it will not say.**
- It covers the trainer class only, at scale 2, against `regular` gunners, with one dive law and one set of gains.
- A dive that pulls out and climbs away (boom and zoom) is not flown: after the run the pursuit continues.
- No structural limit is modelled, so a dive's speed is not capped by the airframe.

**Cost:** 192 fights of up to 400 s, about a minute. The tool will be `tools/ship/bomberGunDive.mjs`. Its output, `brain/rig-results/bomber-gun-dive.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-09; `brain/rig-results/bomber-gun-dive.json`, 192 fights, committed unread at `2c7a6aa4d`, sha256 31ffebc8ec31d055..., then read once with `--read`)

**Seen before the read, said plainly:** while building the tool, the six arms on seed 9 (the gate's seed, not a round seed). In DIVE two returners fired 4 rounds each on the second pass and landed 8 hits, and both were still shot down. The gate pins that.

**All three checks pass:**
- check 1, the first pass, in 64 groups
- check 2, the dive happens: HIGH 84 of 84, DIVE 81 of 84, DIVE-FAR 80 of 84 released
- check 3, the law flies: no trainer on the ground or in the bomber in any arm

| arm | fired on the second pass | fights with a second-pass hit | second-pass rounds hit / fired | bomber down | returners lost to the gunners | median loss range, height | median run (release to first round or loss) | median top speed in the run |
|---|---|---|---|---|---|---|---|---|
| HIGH | 0 | 0/32 | 0 / 0 | 0 | 37 of 39 | 258 m, +207 m | 24.4 s | 51.9 m/s |
| **DIVE** | **37 of 39** | **23/32** | **144 / 148** | 0 | 39 of 39 | 194 m, +57 m | **2.4 s** | 70.3 m/s |
| DIVE-FAR | 0 | 0/32 | 0 / 0 | 0 | 39 of 39 | 234 m, +42 m | 14.5 s | 65.7 m/s |
| SILENT HIGH | 33 | 31/32 | 1759 / 2038 | 31 | - | - | 82.1 s | 51.9 m/s |
| SILENT DIVE | **81** | 32/32 | 1811 / 2384 | 32 | - | - | **2.4 s** | 70.3 m/s |
| SILENT DIVE-FAR | 35 | 32/32 | 1811 / 1908 | 32 | - | - | 26.6 s | 65.7 m/s |

- Fights with any hit: 15 of 32 for HIGH and DIVE-FAR, 27 for DIVE.
- Rounds hit / fired: 109 / 110 for HIGH and DIVE-FAR, 253 / 258 for DIVE.

**READING 1 (guns in):** DIVE **IT GETS TO FIRE** (37 against 0); DIVE-FAR **NOT SHOWN** (0 against 0).

**READING 2 (the bomber):** DIVE **IT HURTS THE BOMBER** (23 fights with a second-pass hit against 0); DIVE-FAR **NOT SHOWN** (0 against 0).

**READING 3 (survival):** DIVE **NOT SHOWN** (39 lost against 37); DIVE-FAR **NOT SHOWN** (39 against 37).

**What the fights show.**
- **Pointing the gun was what the second pass was missing.** For the first time in six rounds, returning trainers fired with the gunners firing: 37 of 39 in DIVE.
  - They fired a median of 2.4 s after release. Released 300 m out and 300 m up, the trainer is at 424 m slant, inside the trigger's 450 m, so the dive law's nose-down puts the gun on the bomber at once.
  - 144 of their 148 rounds hit, in 23 of 32 fights.
- **It hurt the bomber, but did not bring it down.** The most any DIVE fight landed in all was 21 hits (median 8), against the bomber's 60 hit points. That covers both passes.
- **The trainers still died.** All 39 returners were lost, a median of 6.7 s after their first second-pass round. They fell at a median of 194 m out and 57 m above, low in the dive.
  - So this law trades the trainer for a burst. It does not save it.
- **DIVE-FAR never fired.** Released 450 m out, at a 541 m slant beyond the trigger's 450 m, it dove for a median of 14.5 s. It was lost a median of 234 m out and only 42 m above, without a round.
  - With the gunners silent it fired in only 35 of 80 runs (DIVE 81), taking a median of 26.6 s to do so (DIVE 2.4 s).
  - So diving from farther out brought the trainer down nearly to the bomber's height before it could aim. Why, the round does not show: a reading of the geometry is that a pure-pursuit line of sight flattens as the range closes from a shallow start. That is not measured.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| DIVE reading 1, IT GETS TO FIRE | 45 | **came** (37) |
| DIVE reading 2, IT HURTS THE BOMBER | 25 | **came** (23) |
| DIVE reading 3, IT LIVES LONGER | 10 | did not |
| DIVE-FAR reading 1, IT GETS TO FIRE | 55 | did not (0) |
| DIVE-FAR reading 2, IT HURTS THE BOMBER | 35 | did not |
| DIVE-FAR reading 3, IT LIVES LONGER | 15 | did not |
| DIVE check 3, the law flies | 75 | **came** (0 crashed) |
| DIVE-FAR check 3, the law flies | 75 | **came** (0 crashed) |
| SILENT DIVE's run under half of SILENT HIGH's | 70 | **came** (2.4 s against 82.1 s) |

**What it does not say.**
- It covers the trainer class only, at scale 2, against `regular` gunners, with one dive law and one set of gains.
- After its burst the trainer keeps pursuing rather than diving away. A dive that fires and then breaks off and extends (boom and zoom) is the obvious next change: it may keep the burst and save the trainer. It is not registered.
