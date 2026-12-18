# The line-up flown at the gun's speed (backlog `bomber-reattack-lineup150`)

Keith, 2026-12-13: "yes", to the fix the aim round pointed to.

## What is known before this round

- `docs/BOMBER-REATTACK-AIM.md` RESULT (seeds 2601-2632): lined-up re-attacks are OFF IN ELEVATION, 61 of 61, with the gun 0.014 rad ABOVE the lead solution.
  - They fly at 115 m/s and 0.033 rad angle of attack. The first passes, which fire, fly at 131 m/s and 0.019. The jet's gun is boresighted for 0.012, its trim at 150 m/s.
  - The REATTACK re-attacks reach the same 0.033 at 137 m/s, from turning load. So the cause is angle of attack, from flying slow or from turning.
- `docs/BOMBER-REATTACK-LINEUP.md`: LINE-UP's approach is straight. It lined up 46 of 46 at 120 m/s.
- After the hand-back the pursuit asks for the bomber's speed plus 0.04 per metre beyond 300 m (`brain/dogfightTask.mjs` `pursuit`, `speedGain`). At 3,100 m that is about 155 m/s, falling to its 110 floor by about 2,000 m.
  - A 120 m/s line-up hands back well under that. A 150 m/s line-up hands back at about what the pursuit asks.
  - The first pass starts at 141 m/s or more.

## REGISTERED 2026-12-13, before its code and before any fight is flown

**THE ONE CHANGE: the LINE-UP phase flies at 150 m/s, not 120.** Everything else in the rule is the line-up round's (`tools/ship/bomberReattackLineup.mjs`, given the speed as an argument whose default keeps 120): 10,000 / 1,500 / 9,000, extending at 190 m/s, the carrot at 1,500 m, the hand-back at 3,100 m, the slide.

**Two arms**, each with the gunners firing and SILENT, 4 arms:
- **LINE-UP:** the line-up round's, 120 m/s
- **LINE-UP-150**

Everything else as before: HEAD-ON, the jet class, the parts trigger, `regular` gunners, three fighters, scale 2, 300 s.

**The fights.** Fresh seeds 2701-2732 (32, fresh in the bomber line). 128 fights.

**Checks, not readings.** In SILENT LINE-UP-150:
1. **The re-attack happens:** at least half the jets that leave begin a second attack.
2. **The rule flies:** fewer than a quarter of the jets end on the ground or in the bomber.
3. **It lines up:** at least half the hand-backs are within 0.1 rad of the reciprocal and 500 m of the line. A faster reversal is a wider one, so this can fail.

If any check fails, LINE-UP-150 is VOID.

**THE READINGS (fixed now), gunners firing, LINE-UP-150 against LINE-UP on the same seeds:**
1. **The second pass:** "**ITS SECOND PASS FIRES**" if at least 10 jets fire in a re-attack; "**NOT SHOWN**" otherwise.
2. **The bomber:** "**IT BRINGS THE BOMBER DOWN**" if at least 6 more of 32 bombers are shot down; "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS JETS**" if at least 8 more jets are lost to the gunners; "**NOT SHOWN**" otherwise.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, ITS SECOND PASS FIRES | 55 |
| Reading 2, IT BRINGS THE BOMBER DOWN | 30 |
| Reading 3, IT COSTS JETS | 20 |
| Check 1, the re-attack happens | 65 |
| Check 2, the rule flies | 85 |
| Check 3, it lines up | 50 |

**What it will not say.** It covers head-on only, at scale 2, with `regular` gunners, and one speed. Whether it fires because of a lower angle of attack is not measured here. A fired re-attack says only that the fix worked.

**Cost:** 128 fights, about a minute. The tool will be `tools/ship/bomberReattackLineup150.mjs`. Its output, `brain/rig-results/bomber-reattack-lineup150.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-13; `brain/rig-results/bomber-reattack-lineup150.json`, 128 fights, committed unread at `70a9410b0`, sha256 7e2a156d62249626..., then read once with `--read`)

**Seen before the read, said plainly:**
- While building the tool, seed 11 (not in the round's set).
- There, LINE-UP-150's jet 2 fired 20 rounds in its re-attack, and the bomber went down (60 hits against LINE-UP's 46). It was the first re-attack seen to fire in this line.
- The gate pins that fight. That early look pointed at readings 1 and 2.

**All three checks pass:**
- check 1, the re-attack happens: 65 of 71 silent jets that left began a second attack
- check 2, the rule flies: 1 of 96
- check 3, **it lines up: 65 of 65** hand-backs, even with the wider reversal

| arm | rounds hit | hits after a first re-attack began | bombers shot down | rammed | jets lost to the gunners | jets flying at the end | re-attacks (lined up) | jets firing in a re-attack (rounds) |
|---|---|---|---|---|---|---|---|---|
| LINE-UP (120 m/s) | 1472 | **0** | **6** | 1 | 0 | 85 | 65 (65) | **0 (0)** |
| LINE-UP-150 | 1890 | **418** | **28** | 1 | 0 | 85 | 65 (65) | **34 (567)** |
| SILENT LINE-UP | 1472 | 0 | 6 | 1 | 0 | 85 | 65 (65) | 0 (0) |
| SILENT LINE-UP-150 | 1890 | 418 | 28 | 1 | 0 | 85 | 65 (65) | 34 (567) |

**READING 1 (the second pass): ITS SECOND PASS FIRES.** 34 jets fired in a re-attack, 567 rounds, against LINE-UP's 0. This is the first time a re-attack has fired in this whole line of rounds.

**READING 2 (the bomber): IT BRINGS THE BOMBER DOWN.** 28 of 32 bombers shot down, against 6, by gunfire. Rams are 1 in each arm. The re-attacks landed 418 hits after the first one began, from 567 rounds fired in re-attacks.

**READING 3 (the cost): NOT SHOWN.** No jet was lost to the gunners in either arm. 85 were flying at the end in both.

**What it shows.**
- **One number fixed the re-attack: the line-up speed.** The same straight line-up at 120 m/s fired nothing. At 150 m/s, the speed the jet's gun is boresighted for, it fires and kills.
- That is what the aim round's result predicted: a slow jet flies nose-high, so its gun points over the bomber.
- **Said plainly:** this round did not measure the angle of attack, so that the fix worked *through* the angle of attack is the aim round's reading, not this one's.
- **The gunners make no difference here.** The firing and SILENT arms are identical to the round, and no jet was lost in either. The long extension keeps the jets out of the turrets' reach, as in the straight and line-up rounds.
- **Not measured:** why 31 of the 65 re-attacks did not fire. The jets fly in close company, so the likeliest reading is that the bomber was already down, or a friend was in line, when the later ones arrived.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| Reading 1, ITS SECOND PASS FIRES | 55 | **came** (34) |
| Reading 2, IT BRINGS THE BOMBER DOWN | 30 | **came** (28 against 6) |
| Reading 3, IT COSTS JETS | 20 | did not (0 against 0) |
| Check 1, the re-attack happens | 65 | **came** (65 of 71) |
| Check 2, the rule flies | 85 | **came** (1 of 96) |
| Check 3, it lines up | 50 | **came** (65 of 65) |

**What it does not say.**
- It covers head-on only, at scale 2, with `regular` gunners, one line-up speed and one geometry. Other scales and gunner crews are untried.
- The rule takes about 2.5 minutes from the first pass to the second, so a 300 s fight holds about one re-attack per jet.
