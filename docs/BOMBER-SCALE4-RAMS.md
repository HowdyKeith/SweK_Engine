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
