# 1.15x hit-sphere radii on the page's line-up and for trainers (backlog `bomber-radius-page`)

Keith, 2026-12-22: "lets do the next round", after `docs/BOMBER-RADIUS-SWEEP.md` ("Not yet" to a 1.15x default).

## What is known before this round

- **In the plain jets' fight at scale 2, radii x 1.15** (`docs/BOMBER-RADIUS-SWEEP.md`):
  - win the beam (2 -> 20 of 32);
  - keep 22 of 96 bombers alive over the three starts.
- **Not flown at 1.15:**
  - the line-up that bomber.html's jets fly (`brain/bomberJetLineup.mjs` wrapJets, 300 s);
  - the trainers. At 1.5 no trainer outcome moved, from the beam, behind or head-on (`docs/BOMBER-BEAM-SPHERES.md`, `-REACH.md`).

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No code change.** Twelve arms, all at scale 2 as it is (43.3 m/s, 500 m), `regular` gunners, three fighters.
- **Page jets:** the jet default under `JL.wrapJets`, 300 s, as bomber.html builds them.
- **Trainers:** the trainer class at its default, `BF.SECONDS`.
- **Each, from** `beam`, `stern` and `head-on`, at radius factors **1.0** (as it is) and **1.15** (`bomberRadiusScale`).

**The fights.** Fresh seeds 7701-7732 (32, fresh in the bomber line). 384 fights.

**What is recorded, per fight:** the bomber's end, and each fighter's end. The height round's unflyable-arm rule applies.

**THE READINGS (fixed now):**
1. **The page's beam:** "**THE PAGE'S BEAM WINS MORE**" if the page jets' beam at 1.15 downs at least 8 more of its 32 bombers than at 1.0. "**NOT SHOWN**" otherwise.
2. **The page's other starts:** "**THE PAGE IS NO WORSE ELSEWHERE**" if, from behind and head-on, the page jets at 1.15 down no more than 2 fewer than at 1.0 in each. "**NOT SHOWN**" otherwise.
3. **Trainers:** "**TRAINER OUTCOMES DO NOT MOVE**" if, for each of the trainers' three starts, the bombers down at 1.15 are within 2 of those at 1.0. "**NOT SHOWN**" otherwise.
4. **Two-sided:** "**THE PAGE STAYS TWO-SIDED**" if, over the page jets' three starts at 1.15, at least 10 of the 96 bombers survive. "**NOT SHOWN**" otherwise.

**What the readings mean for the default (written now):** if readings 1-4 are all shown, 1.15x radii would win the page's jet beam, leave the page's other jet starts and every trainer start where they are, and keep the page's jet fight two-sided. Whether to make it the default is Keith's call.

**Also reported, per arm:**
- bombers down and their ends;
- fighters lost, by how.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THE PAGE'S BEAM WINS MORE | 50 |
| Reading 2, THE PAGE IS NO WORSE ELSEWHERE | 85 |
| Reading 3, TRAINER OUTCOMES DO NOT MOVE | 75 |
| Reading 4, THE PAGE STAYS TWO-SIDED | 60 |
| No arm unflyable | 90 |

**What it will not say.**
- It does not fly the mixed start, other gunner settings or other scales.
- Changing the default would still re-pin the gates that pin scale-2 fights.

**Cost:** 384 fights. The tool will be `tools/ship/bomberRadiusPage.mjs`. Its output, `brain/rig-results/bomber-radius-page.json`, is committed unread, then read once with `--read`.
