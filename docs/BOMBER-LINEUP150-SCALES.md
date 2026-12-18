# The 150 m/s line-up at scales 2, 3 and 4 (backlog `bomber-lineup150-scales`)

Keith, 2026-12-13: "lets do the next round". This is whether the re-attack fix holds beyond the scale it was found at. It bears on the open `bomber-default-scale` question.

## What is known before this round

- `docs/BOMBER-REATTACK-LINEUP150.md` RESULT (seeds 2701-2732, scale 2): the line-up at 150 m/s fired in re-attacks.
  - 34 jets fired, against 0 at 120 m/s.
  - 28 of 32 bombers were shot down, against 6.
  - No jets were lost.
  - It lined up 65 of 65.
- `docs/BOMBER-SCALE-TODAY.md` RESULT: plain head-on jets win at every scale, but mostly by RAMS at 3 and 4 (2+10 and 1+13 of 16).
  - Those jets flew without the slide. The line-up rule includes it.
- At scale s the bomber spans about 10.6·s m, cruises at about 30√s m/s and flies at about 250·s m. So at 3 and 4 it is bigger, faster and higher.
  - The line-up's numbers are in metres and do not scale.

## REGISTERED 2026-12-13, before its code and before any fight is flown

**NO CHANGE TO EITHER RULE.** LINE-UP (120 m/s) and LINE-UP-150, exactly as the last round (`tools/ship/bomberReattackLineup.mjs`). Its arena is given the scale as a new optional argument whose default keeps 2. Gunners FIRING, `regular`. Everything else as before: HEAD-ON, the jet class, the parts trigger, three fighters, 300 s.

**Six arms:** {LINE-UP, LINE-UP-150} at scales {2, 3, 4}.

**The fights.** Fresh seeds 2801-2832 (32, fresh in the bomber line). 192 fights.

**Checks, not readings, per scale, in LINE-UP-150.** If any fails, that scale's readings are VOID.
1. **The re-attack happens:** at least half the jets that leave begin a second attack.
2. **The rule flies:** fewer than a quarter of the jets end on the ground or in the bomber.
3. **It lines up:** at least half the hand-backs are within 0.1 rad of the reciprocal and 500 m of the line.

**THE READINGS (fixed now), per scale s, LINE-UP-150 against LINE-UP at the same scale and seeds:**
1. **The second pass, at s:** "**ITS SECOND PASS FIRES**" if at least 10 jets fire in a re-attack; "**NOT SHOWN**" otherwise.
2. **The bomber, at s:** "**IT BRINGS THE BOMBER DOWN**" if at least 6 more of 32 bombers are shot down; "**NOT SHOWN**" otherwise.

Scale 2 is a replication on fresh seeds. Scales 3 and 4 are the new question.

**Also reported, not read:** rams, jets lost to the gunners, jets flying, rounds in re-attacks, hits after a first re-attack began.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Scale 2: reading 1 ITS SECOND PASS FIRES | 80 |
| Scale 2: reading 2 IT BRINGS THE BOMBER DOWN | 70 |
| Scale 3: reading 1 ITS SECOND PASS FIRES | 60 |
| Scale 3: reading 2 IT BRINGS THE BOMBER DOWN | 40 |
| Scale 4: reading 1 ITS SECOND PASS FIRES | 55 |
| Scale 4: reading 2 IT BRINGS THE BOMBER DOWN | 35 |
| Scale 4: check 3, it lines up | 55 |
| No scale VOID | 50 |

**What it will not say.** It covers head-on only, with `regular` gunners. The line-up's numbers are kept at their scale-2 values, not scaled.

**Cost:** 192 fights, two or three minutes. The tool will be `tools/ship/bomberLineup150Scales.mjs`. Its output, `brain/rig-results/bomber-lineup150-scales.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-13; `brain/rig-results/bomber-lineup150-scales.json`, 192 fights, committed unread at `b4bec587b`, sha256 8f39b859df893c39..., then read once with `--read`)

**Seen before the read, said plainly:**
- While building the tool, seed 11 (not in the round's set).
- There, at scales 3 and 4 the 120 m/s line-up also fired in its re-attacks, and at 4 both arms brought the bomber down.
- The gate pins that fight. That early look suggested reading 2 might not show at the larger scales. It did not at 4.

**All checks pass at every scale.** No scale is VOID.

| scale | the re-attack happens | the rule flies (ground or in the bomber) | it lines up |
|---|---|---|---|
| 2 | 61 of 65 | 3 of 96 | 61 of 61 |
| 3 | 55 of 57 | 3 of 96 | 55 of 55 |
| 4 | 48 of 48 | 12 of 96 | 48 of 48 |

| arm | rounds hit | hits after a first re-attack began | bombers shot down | rammed | bombers down in all | jets lost to the gunners | re-attacks | jets firing in a re-attack (rounds) |
|---|---|---|---|---|---|---|---|---|
| LINE-UP, scale 2 | 1393 | 0 | **6** | 3 | 9 | 0 | 61 | **0 (0)** |
| LINE-UP-150, scale 2 | 1874 | 481 | **27** | 3 | **30** | 0 | 61 | **36 (622)** |
| LINE-UP, scale 3 | 1718 | 267 | **21** | 3 | 24 | 0 | 55 | **34 (313)** |
| LINE-UP-150, scale 3 | 1852 | 401 | **27** | 3 | **30** | 0 | 55 | **31 (538)** |
| LINE-UP, scale 4 | 1664 | 341 | 18 | **12** | 30 | 0 | 48 | **31 (447)** |
| LINE-UP-150, scale 4 | 1679 | 356 | 19 | **12** | **31** | 0 | 48 | **25 (458)** |

**The readings:**

| scale | Reading 1, the second pass | Reading 2, the bomber |
|---|---|---|
| 2 | **ITS SECOND PASS FIRES** (36 jets) | **IT BRINGS THE BOMBER DOWN** (27 against 6) |
| 3 | **ITS SECOND PASS FIRES** (31) | **IT BRINGS THE BOMBER DOWN** (27 against 21, **exactly at the bar of 6**) |
| 4 | **ITS SECOND PASS FIRES** (25) | **NOT SHOWN** (19 against 18) |

**What it shows.**
- **Scale 2 replicates on fresh seeds.** The 120 m/s line-up fires nothing in its re-attacks. At 150 m/s 36 jets fire, and 27 bombers are shot down against 6. That is almost the last round to the bomber (27 against 28).
- **At scales 3 and 4 the 120 m/s line-up fires too.** 34 and 31 jets fired, where at scale 2 none did. So the fix matters less as the bomber grows.
  - The likeliest reading, not measured: the gun's nose-high error is a fixed angle, so a few metres at these ranges. The bomber's parts grow with the scale, so the same error is fewer part radii, and the trigger lets more rounds go.
  - At 150 m/s the re-attacks still fire more rounds: 538 against 313 at scale 3, about the same at 4.
- **At scale 4 the first pass's rams decide much of it.** 12 bombers rammed in both arms, identical, so these come before any re-attack. Those 12 rams are the 12 jets in the bomber that the flies check counts.
  - With the 150 m/s line-up, 30 or 31 of 32 bombers come down at every scale. At 2 and 3 that is almost all by gunfire. At 4 it is 19 by gunfire and 12 by rams.
- **No jets were lost to the gunners anywhere.** The long extension keeps them out of reach at every scale.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| Scale 2: reading 1 ITS SECOND PASS FIRES | 80 | **came** |
| Scale 2: reading 2 IT BRINGS THE BOMBER DOWN | 70 | **came** |
| Scale 3: reading 1 ITS SECOND PASS FIRES | 60 | **came** |
| Scale 3: reading 2 IT BRINGS THE BOMBER DOWN | 40 | **came** (at the bar) |
| Scale 4: reading 1 ITS SECOND PASS FIRES | 55 | **came** |
| Scale 4: reading 2 IT BRINGS THE BOMBER DOWN | 35 | did not |
| Scale 4: check 3, it lines up | 55 | **came** (48 of 48) |
| No scale VOID | 50 | **came** |

**What it does not say.**
- It covers head-on only, with `regular` gunners, and the line-up's numbers at their scale-2 values.
- For `bomber-default-scale` it adds one fact. With this re-attack, jets bring down 30 or 31 of 32 bombers at every scale tried, so the bomber holds at none of them. At 4 the rams are a large share.
- Whether the rams at 4 can be taken out, and whether a better gunner crew changes any of this, is untried.
