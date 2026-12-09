# A re-attack that lines up on the bomber's reciprocal track first (backlog `bomber-reattack-lineup`)

Keith, 2026-12-09: "lets do the next 2 rounds as you described". This is the second of the two: a fix, registered after the heading diagnostic was read and from what it found.

## What is known before this round

- `docs/BOMBER-REATTACK-HEADING.md` RESULT (seeds 2301-2332): no re-attack is on line at 650 m.
  - The commanded heading swings there at about 0.07 rad/s, against the first pass's 0.002. That is about as fast as the jet turns at its 40 to 45 degree bank.
  - The first pass flies down the bomber's reciprocal track, about 465 m aside at 3,100 m (`brain/bomberFight.mjs`'s scripted start). Every re-attack comes in crossing it.
- At 190 m/s the measured turn of about 0.06 rad/s is a radius of about 3 km, so a reversal at that speed swings the jet about 6 km sideways.

## REGISTERED 2026-12-09, before its code and before any fight is flown

**THE RULE, LINE-UP** (stated with chosen numbers, not fitted). A pilot wrapper with four phases: ATTACK -> EXTEND -> LINE-UP -> ATTACK.
- **ATTACK -> EXTEND:** as the re-attack round. The jet comes within 600 m, then leaves past 600 m.
- **EXTEND:** fly at 190 m/s and the bomber's altitude to a point **10,000 m** ahead of the bomber and **1,500 m** to the jet's side (`tools/ship/bomberJetReattack.mjs` `extendPoint`, this geometry). Go on to LINE-UP once **9,000 m** ahead.
- **LINE-UP:** fly at **120 m/s** (a tighter reversal) at the bomber's altitude, toward a carrot. The carrot is the point on the bomber's track line **1,500 m** nearer the bomber than the jet's own position along the track. This brings the jet onto the reciprocal line and holds it there.
- **LINE-UP -> ATTACK:** hand back to the pursuit once within **3,100 m** of the bomber, the first pass's starting range. That begins the next attack, counted as the re-attack round counts it.
- Everything else is the re-attack round's: the slide, the parts trigger, HEAD-ON, the jet class, `regular` gunners, three fighters, scale 2, 300 s.

**Two arms**, each with the gunners firing and SILENT, 4 arms:
- **REATTACK:** the re-attack round's rule, its WIDE geometry
- **LINE-UP**

**The fights.** Fresh seeds 2401-2432 (32). 128 fights.

**Checks, not readings.** In SILENT LINE-UP:
1. **The re-attack happens:** at least half the jets that leave begin a second attack.
2. **The rule flies:** fewer than a quarter of the jets end on the ground or in the bomber.
3. **It lines up:** at least half the re-attacks are lined up at the hand-back: heading within 0.1 rad of the reciprocal, and within 500 m of the track line.

If any check fails, LINE-UP is VOID.

**THE READINGS (fixed now), gunners firing, LINE-UP against REATTACK on the same seeds:**
1. **The second pass:** "**ITS SECOND PASS FIRES**" if at least 10 jets fire in a re-attack; "**NOT SHOWN**" otherwise.
2. **The bomber:** "**IT BRINGS THE BOMBER DOWN**" if at least 6 more of 32 bombers are shot down; "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS JETS**" if at least 8 more jets are lost to the gunners; "**NOT SHOWN**" otherwise.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, ITS SECOND PASS FIRES | 60 |
| Reading 2, IT BRINGS THE BOMBER DOWN | 35 |
| Reading 3, IT COSTS JETS | 30 |
| Check 1, the re-attack happens | 65 |
| Check 2, the rule flies | 85 |
| Check 3, it lines up | 55 |

**What it will not say.** It covers head-on only, at scale 2, with `regular` gunners, and one line-up rule with one set of numbers. The long extension means about one re-attack per jet in 300 s.

**Cost:** 128 fights, about a minute. The tool will be `tools/ship/bomberReattackLineup.mjs`. Its output, `brain/rig-results/bomber-reattack-lineup.json`, is committed unread, then read once with `--read`.
