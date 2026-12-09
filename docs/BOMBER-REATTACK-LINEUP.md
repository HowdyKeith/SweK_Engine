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

## RESULT (2026-12-09; `brain/rig-results/bomber-reattack-lineup.json`, 128 fights, committed unread at `ce027ef9b`, sha256 13c37318e09d111b..., then read once with `--read`)

**Seen before the read, said plainly:**
- While building the tool, seed 11 (not in the round's set).
- There, LINE-UP handed back lined up (0.05 rad off the reciprocal, 55 m off the line) and still fired 0 rounds in the re-attack.
- A trace of one jet there showed it steady on the line, but the predicted miss was stuck at about 4 part radii:

  | range | gun off the line of sight | predicted miss |
  |---|---|---|
  | 2,900 m | 0.025 rad | - |
  | 1,000 m | 0.014 rad | - |
  | 578 m | 0.018 rad | 3.98 part radii |
  | 418 m | 0.019 rad | 3.21 part radii |

  Then the slide turned it away. It flew at 116 to 126 m/s, against the first pass's 141 or more.
- The gate pins the fight, not the trace. The rule was flown as registered.

**All three checks pass:**
- check 1, the re-attack happens: 46 of 48 silent jets that left began a second attack
- check 2, the rule flies: 3 of 96
- check 3, **it lines up: 46 of 46** hand-backs within 0.1 rad of the reciprocal and 500 m of the line

| arm | rounds hit | hits after a first re-attack began | bombers shot down | rammed | jets lost to the gunners | jets flying at the end | re-attacks | jets firing in a re-attack |
|---|---|---|---|---|---|---|---|---|
| REATTACK | 1533 | **0** | 11 | 3 | **25** | 58 | 117 | **0** |
| LINE-UP | 1533 | **0** | 11 | 3 | **0** | 83 | 46 | **0** |
| SILENT REATTACK | 1533 | 0 | 11 | 3 | 0 | 83 | 136 | 0 |
| SILENT LINE-UP | 1533 | 0 | 11 | 3 | 0 | 83 | 46 | 0 |

**READING 1 (the second pass): NOT SHOWN.** 0 of 46 lined-up re-attacks fired a round.

**READING 2 (the bomber): NOT SHOWN.** 11 against 11. As in every re-attack round, every bomber's fate is settled on the first pass.

**READING 3 (the cost): NOT SHOWN.** It cost no jets.

**What it shows.**
- **Lining up is not enough.** The fix did what it was built to do, for every re-attack. The diagnostic's cause, the swinging command of a crossing approach, is removed. The gun still never comes onto a part.
- So there is a second cause, and it is not the heading. On seed 11 the jet held steady on the line with the gun 0.018 to 0.019 rad off the line of sight and a predicted miss of 3 to 4 part radii. The first pass's window median is 0.012 rad and its smallest miss 0.07 (`docs/BOMBER-REATTACK-APPROACH.md`).
- The candidate is unmeasured, said as a guess: **speed.** LINE-UP hands back at 120 m/s, and the earlier re-attacks come in after hard turns that bleed speed. A slower jet flies at a higher angle of attack, so its nose, and the gun on it, sits further from its flight path. The first pass starts at 141 m/s and above.
- **Not registered, said plainly as an observation.** As with the straight round, the long extension lost **0** jets to the gunners against REATTACK's 25, with 83 flying against 58.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| Reading 1, ITS SECOND PASS FIRES | 60 | did not (0 of 46) |
| Reading 2, IT BRINGS THE BOMBER DOWN | 35 | did not (11 against 11) |
| Reading 3, IT COSTS JETS | 30 | did not (0 against 25) |
| Check 1, the re-attack happens | 65 | **came** (46 of 48) |
| Check 2, the rule flies | 85 | **came** (3 of 96) |
| Check 3, it lines up | 55 | **came** (46 of 46) |

**What it does not say.**
- It does not say why a lined-up jet still misses.
- The next measurement compares the gun with the trigger's own aim solution, not the line of sight, on the approach of lined-up re-attacks against first passes. It would split that miss into azimuth and elevation, with the airspeed and angle of attack beside it.
- It covers head-on only, at scale 2, with `regular` gunners, and one line-up rule.
