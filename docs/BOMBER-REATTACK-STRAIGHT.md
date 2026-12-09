# A re-attack from nearly dead ahead (backlog `bomber-reattack-straight`)

Keith, 2026-12-09: "lets do both". This is the geometry change.

## What is known before this round

- `docs/BOMBER-JET-REATTACK.md` RESULT (seeds 1901-1932): every jet re-attacked (108 re-attacks), and none fired. Each turned in from 3,000 m ahead and 1,500 m aside, about 27 degrees off the bomber's nose. The scripted first pass starts within about 8 degrees, and it fires.
  - Extending wide kept the jets out of the turrets' reach: 25 lost against 47.
- Whether the turn-in angle is the cause is what `docs/BOMBER-REATTACK-RECORD.md` measures, registered alongside this round and independent of it.

## REGISTERED 2026-12-09, before its code and before any fight is flown

**THE ONE CHANGE: the re-attack's turn-in geometry.** It is stated, with chosen numbers, not fitted.
- The jet extends to a point **5,500 m** ahead of the bomber and **500 m** to its side (was 3,500 and 1,500), and turns in at **5,000 m** ahead (was 3,000).
- That turn-in is atan(500 / 5,000), about **5.7 degrees** off the nose: inside the first pass's 8.
- 500 m aside is still beyond the turrets' 400 m (`docs/BOMBER-TURRET-REACH.md`). The extra 2,000 m ahead gives the 1,000 m-radius turn back room to straighten.
- Everything else in the rule is the re-attack round's (190 m/s, the bomber's altitude, the slide, leaving at 600 m). It is applied by `tools/ship/bomberJetReattack.mjs`'s re-attack pilot, given this geometry as a new optional argument whose default reproduces that round. That round's gate must stay green.

**Two arms:** REATTACK (the re-attack round's) and REATTACK-STRAIGHT, each with the gunners firing and SILENT. Everything else as the re-attack round: HEAD-ON, the jet class, the parts trigger, `regular` gunners, three fighters, scale 2, 300 s.

**The fights.** Fresh seeds 2101-2132 (32). Four arms, 128 fights.

**Checks, not readings:**
1. **The re-attack happens:** in SILENT REATTACK-STRAIGHT at least half the jets that leave begin a second attack.
2. **The rule flies:** in SILENT REATTACK-STRAIGHT fewer than a quarter of the jets end on the ground or in the bomber.

If either fails, REATTACK-STRAIGHT is VOID.

**THE READINGS (fixed now), gunners firing, REATTACK-STRAIGHT against REATTACK on the same seeds:**
1. **The second pass:** "**ITS SECOND PASS FIRES**" if at least 10 jets fire in a re-attack; "**NOT SHOWN**" otherwise.
2. **The bomber:** "**IT BRINGS THE BOMBER DOWN**" if at least 6 more of 32 bombers are shot down; "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS JETS**" if at least 8 more jets are lost to the gunners; "**NOT SHOWN**" otherwise. Flying in 500 m aside instead of 1,500 m may bring them nearer the turrets.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, ITS SECOND PASS FIRES | 55 |
| Reading 2, IT BRINGS THE BOMBER DOWN | 40 |
| Reading 3, IT COSTS JETS | 30 |
| Check 1, the re-attack happens | 75 |
| Check 2, the rule flies | 85 |

**What it will not say.** It covers head-on only, at scale 2, with `regular` gunners, and one straighter geometry.

**Cost:** 128 fights, a minute. The tool will be `tools/ship/bomberReattackStraight.mjs`. Its output, `brain/rig-results/bomber-reattack-straight.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-09; `brain/rig-results/bomber-reattack-straight.json`, 128 fights, committed unread at `404356bcf`, sha256 1c4f15ca32121f07..., then read once with `--read`)

**Seen before the read, said plainly:**
- While building the tool, seed 11 (not in the round's set).
- There, REATTACK-STRAIGHT also fired 0 rounds in re-attacks (rounds per attack `[0,0,0]`, `[22,0,0]`, `[24,0,0]`), and the bomber survived.
- The gate pins that fight. That early look suggested reading 1 would fail, and it did.
- The re-attack round's gate stayed green with the geometry made an argument.

**Both checks pass:**
- check 1, the re-attack happens: 53 of 57 silent jets that left began a second attack
- check 2, the rule flies: 2 of 96 on the ground or in the bomber

| arm | rounds hit | hits after a first re-attack began | bombers shot down | rammed | jets lost to the gunners | jets flying at the end | re-attacks | jets firing in a re-attack |
|---|---|---|---|---|---|---|---|---|
| REATTACK | 1461 | **0** | 7 | 2 | **31** | 49 | 132 | **0** |
| REATTACK-STRAIGHT | 1461 | **0** | 7 | 2 | **0** | 74 | 102 | **0** |
| SILENT REATTACK | 1461 | 0 | 7 | 2 | 0 | 80 | 165 | 0 |
| SILENT REATTACK-STRAIGHT | 1461 | 0 | 7 | 2 | 0 | 74 | 102 | 0 |

**READING 1 (the second pass): NOT SHOWN.** 0 jets fired in any of 102 re-attacks, turning in at about 5.7 degrees off the nose.

**READING 2 (the bomber): NOT SHOWN.** 7 against 7. No re-attack fired, so every bomber's fate was settled on the first pass, which is the same in all four arms.

**READING 3 (the cost): NOT SHOWN.** It cost no jets. The registered bar asked whether it would cost *more* jets.

**A CORRECTION, said plainly.** The re-attack round's RESULT offered a guess: the 27-degree turn-in might be why the re-attack does not fire. It was labelled as a reading of the geometry, not a finding. It is now refuted. A re-attack lined up within 6 degrees of head-on, inside the first pass's 8, fires no more than the 27-degree one. The cause is not the angle of the turn-in.

**Not registered, said plainly as an observation.**
- With the gunners firing, the straight re-attack lost **0** jets to the gunners against REATTACK's **31**, on the same seeds.
- It finished with **74** jets flying against 49.
- The 22 straight-arm jets not flying are the same in the firing and SILENT arms, so the gunners took none of them.
- The likeliest reading: the wide 1,500 m extension brings the returning jets past the turrets on their way around, and the straight 500 m one, 2,000 m further ahead, does not. That is not measured.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| Reading 1, ITS SECOND PASS FIRES | 55 | did not (0 of 102) |
| Reading 2, IT BRINGS THE BOMBER DOWN | 40 | did not (7 against 7) |
| Reading 3, IT COSTS JETS | 30 | did not (0 against 31) |
| Check 1, the re-attack happens | 75 | **came** (53 of 57) |
| Check 2, the rule flies | 85 | **came** (2 of 96) |

**What it does not say.**
- It does not say why the re-attack does not fire. The recorder (`docs/BOMBER-REATTACK-RECORD.md`) finds the gun about 78 degrees off while the jet is within 650 m, on a mostly opening range.
- The next question is the approach itself, which neither round separates out: on the closing ticks before the pass, where does the gun point, and what does the trigger predict?
- It covers head-on only, at scale 2, with `regular` gunners.
