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
