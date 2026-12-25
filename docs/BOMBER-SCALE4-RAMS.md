# The first-pass rams at scale 4 (backlog `bomber-scale4-rams`)

Keith, 2026-12-21: "start with the scale-4 ram round".

## What is known before this round

- `docs/BOMBER-LINEUP150-SCALES.md` RESULT (seeds 2801-2832): with the 150 m/s line-up, 30 or 31 of 32 bombers came down at every scale.
  - At scale 4, 12 of those were RAMS, the same 12 in LINE-UP and LINE-UP-150, so they happen on the first pass, before any re-attack.
  - Reading 2 was NOT SHOWN at 4 (19 shot down against 18).
- The first pass already has the slide (`tools/ship/bomberJetSlide.mjs`): inside 350 m and closing, the jet's heading turns to pass 40 m to the side. It took the scale-2 rams from 15 to 1 (`docs/BOMBER-JET-SLIDE.md`).
  - Both numbers are scale 2's, in metres. At scale 4 the bomber spans 42.4 m against 21.2.
- The pursuit's own break (`brain/jetFight.mjs` GUIDE_JET) starts at 300 m: a turn away and a 90 m climb. Inside the slide, the slide's heading wins and the break's climb stays.

**Seen before registering, said plainly.** Seeds 9-23, odd (none a round seed), LINE-UP-150 at scale 4, looked at to find out how the rams happen.
- On seeds 15 and 23 a jet rammed the bomber on its first attack, with the slide running from 348-349 m.
- At impact it was 1.4 m and 0.8 m to the side of the bomber's centre line, 7-12 m ahead of its centre, and 5-6 m above it.
- In the 1.7 s from 350 m to impact, the slide moved the jet sideways by almost nothing. The six other seeds ended with the bomber shot down.
- That look is what the two arms below come from. No rule was tried on any seed before this was written.

## REGISTERED 2026-12-21, before its code and before any fight is flown

**Three arms**, all LINE-UP-150 (`tools/ship/bomberReattackLineup150.mjs`) at **scale 4**, HEAD-ON, gunners FIRING `regular`, the jet class, the parts trigger, three fighters, 300 s:
- **BASE:** as the scales round flew it.
- **SCALED SLIDE:** the slide's range and offset multiplied by the bomber's span over its span at scale 2, so x2 at scale 4: inside **700 m**, passing **80 m** to the side. Everything else in the slide is unchanged (closing over 40 m/s, the side chosen as before).
- **EARLY BREAK:** the pursuit's break range multiplied the same way, x2: **600 m** instead of 300. The slide is unchanged.

**The fights.** Fresh seeds 2901-2932 (32, fresh in the bomber line). 96 fights.

**Checks, not readings, per treatment arm.** If either fails, that arm is VOID.
1. **The re-attack happens:** at least half the jets that leave begin a second attack.
2. **It lines up:** at least half the hand-backs are within 0.1 rad of the reciprocal and 500 m of the line.

**THE READINGS (fixed now), each treatment against BASE on the same seeds:**
1. **The rams:** "**IT TAKES OUT THE RAMS**" if bombers rammed are at least 6 fewer than BASE's; "**NOT SHOWN**" otherwise.
2. **Gunfire:** "**GUNFIRE STILL WINS**" if at least 24 of 32 bombers are shot down by gunfire; "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS THE KILL**" if bombers down in all (shot down plus rammed) are at least 6 fewer than BASE's; "**NOT SHOWN**" otherwise.

**Also reported, not read:** rounds fired and hit on the first pass and in re-attacks, jets lost to the gunners, jets flying.

**Expectations (written first):**

| expectation | weight |
|---|---|
| SCALED SLIDE: reading 1, IT TAKES OUT THE RAMS | 60 |
| SCALED SLIDE: reading 2, GUNFIRE STILL WINS | 45 |
| SCALED SLIDE: reading 3, IT COSTS THE KILL | 30 |
| EARLY BREAK: reading 1, IT TAKES OUT THE RAMS | 50 |
| EARLY BREAK: reading 2, GUNFIRE STILL WINS | 45 |
| EARLY BREAK: reading 3, IT COSTS THE KILL | 30 |
| No arm VOID | 75 |

A reason for caution, written first: the scaled slide starts at 700 m, beyond the trigger's 650 m. So it may turn the gun off the bomber for the whole first-pass window, and the first pass may stop firing at scale 4.

**What it will not say.** It covers head-on only, scale 4 only, `regular` gunners, and two candidate rules at one setting each.

**Cost:** 96 fights, about a minute. The tool will be `tools/ship/bomberScale4Rams.mjs`. Its output, `brain/rig-results/bomber-scale4-rams.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-21; `brain/rig-results/bomber-scale4-rams.json`, 96 fights, committed unread at `a2e1cdcf2`, sha256 2778460cf1f19df1..., then read once with `--read`)

**Seen before the read, said plainly:**
- Besides the look written into the registration, both rules were flown after registering, while building the tool, on seeds 15 and 23 (the two ram seeds, not round seeds).
- On both, both rules took the ram out, the bomber survived, and first-pass fire mostly stopped. The gate pins seed 15.
- That early look pointed at readings 2 and 3 as they came out.

**Both checks pass in both treatments:**
- SCALED SLIDE: 67 of 69 jets that left re-attacked, all 67 hand-backs lined up.
- EARLY BREAK: 92 of 96, all 92 lined up.

| arm | bombers shot down | rammed | down in all | first pass: rounds fired / hits | re-attacks: jets firing / rounds | hits in all | jets lost to the gunners |
|---|---|---|---|---|---|---|---|
| BASE | **19** | **13** | 32 | 1420 / **1354** | 18 / 350 | 1634 | 0 |
| SCALED SLIDE | **0** | 9 | 9 | 556 / 454 | 62 / 699 | 713 | 0 |
| EARLY BREAK | **0** | **0** | 0 | 194 / 192 | 82 / 345 | 537 | 0 |

**SCALED SLIDE:**
- Reading 1, the rams: **NOT SHOWN** (9 against 13, 4 fewer, short of 6).
- Reading 2, gunfire: **NOT SHOWN** (0 shot down).
- Reading 3, the cost: **IT COSTS THE KILL** (9 down against 32).

**EARLY BREAK:**
- Reading 1, the rams: **IT TAKES OUT THE RAMS** (0 against 13).
- Reading 2, gunfire: **NOT SHOWN** (0 shot down).
- Reading 3, the cost: **IT COSTS THE KILL** (0 down against 32).

**What it shows.**
- **At scale 4 the rams and the kills come from the same thing: pressing the head-on run home.**
  - BASE's first pass lands 1,354 hits (about 42 a fight, against a 60 hp bomber) between 650 m, where the trigger opens, and the pass.
  - Both rules that clear the bomber start inside that window or beyond it. The early break at 600 m leaves 50 m of it, and first-pass fire falls from 1,420 rounds to 194. The scaled slide starts at 700 m, turns the gun off line, and fire falls to 556.
  - With the first pass gone, not one bomber of 64 was shot down.
- **The line-up re-attack, which won at scale 2, does not carry a scale-4 fight alone.**
  - More jets survive to re-attack in the treatments (62 and 82 firing, against 18), but their hits come to about 8 to 11 a fight.
  - Each jet gets about one re-attack in 300 s.
- **So the trade is real, and on this measurement there is no free fix.**
  - At scale 4 the head-on jets either ram or do not kill.
  - A rule that clears the bomber without giving up the 650-to-300 m window, for example a late break that goes over or under it rather than to the side, is the untried candidate. It would be a new round.
- **The gunners took no jet in any arm,** as in every line-up round.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| SCALED SLIDE: IT TAKES OUT THE RAMS | 60 | did not (4 fewer) |
| SCALED SLIDE: GUNFIRE STILL WINS | 45 | did not (0) |
| SCALED SLIDE: IT COSTS THE KILL | 30 | **came** |
| EARLY BREAK: IT TAKES OUT THE RAMS | 50 | **came** (0 rams) |
| EARLY BREAK: GUNFIRE STILL WINS | 45 | did not (0) |
| EARLY BREAK: IT COSTS THE KILL | 30 | **came** |
| No arm VOID | 75 | **came** |

The caution written first, that the scaled slide might turn the gun off the bomber for the first-pass window, is what happened, and the early break did the same by a different route.

**What it does not say.**
- It covers head-on, scale 4, `regular` gunners, one setting of each rule, and 300 s.
- A longer fight might let the re-attacks finish what they start. That is not measured.
- For `bomber-default-scale`: at scale 4, head-on jets bring the bomber down only by ramming or by the pressed-home first pass that also rams. A ram-free head-on attack did not win there.
