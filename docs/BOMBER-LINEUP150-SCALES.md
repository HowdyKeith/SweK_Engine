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
