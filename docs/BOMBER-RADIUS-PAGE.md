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

## RESULT (read 2026-12-22)

**Valid, and no arm was unflyable.** The tools and gate went in as `bbf5e63`. The record went in unread as `e8845c6`, then I read it once.

| scale 2 as it is | bombers down, 1.0 / 1.15 | fighters lost (of 96), 1.0 / 1.15 |
|---|---|---|
| page jets (line-up), beam | **0 / 0** | 63 / 63 |
| page jets, stern | 26 / 32 | 28 / 15 |
| page jets, head-on | 30 / 31 | 6 / 4 |
| trainers, beam | 0 / 0 | 96 / 96 |
| trainers, stern | 0 / 0 | 96 / 96 |
| trainers, head-on | 0 / 0 | 51 / 51 |

**Readings:**
1. **NOT SHOWN.** The page's beam is not helped: 0 against 0, with the same 63 jets lost.
2. **THE PAGE IS NO WORSE ELSEWHERE.** From behind 32 against 26, head-on 31 against 30.
3. **TRAINER OUTCOMES DO NOT MOVE.** 0 against 0 from every start, with the same trainers lost.
4. **THE PAGE STAYS TWO-SIDED.** 33 of the 96 page bombers survive at 1.15, though 32 of those are the beam's.

**What it means for the default (as written before the round):** not all four are shown. Reading 1 fails, so 1.15x radii do **not** win the page's jet beam. The default is unchanged.

**Said plainly:**
- **The page's line-up beam is a different problem from the plain fight's beam.** In the plain fight, 1.15x took the beam from 2 to 20 (`docs/BOMBER-RADIUS-SWEEP.md`). Under the line-up it stays at 0, with exactly the same jets lost at both radii. That suggests the line-up's beam jets never land the hits that bigger spheres would turn into kills. Why was not measured.
- **The page's line-up beam already lost before** (0 of 32 in the floor check's line-up arms). Bigger spheres do not reach it.
- **On the page, 1.15x mostly makes the stern easier** (26 -> 32) and leaves head-on and the trainers where they are.
- **The trainers lose every fight at scale 2,** from every start, at either radius. That was true before and stays true.
- **Seed 15 was seen before the round,** while writing the tool, and is pinned in the gate. It is not a round seed.
