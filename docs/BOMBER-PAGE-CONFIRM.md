# The page's new jet setup, flown whole (backlog `bomber-page-confirm`)

Keith, 2026-12-22: "Register confirmation", after the three decisions (`docs/BOMBER-JET-DEFAULT.md`, commit `77cf6cb`).

## What is known before this round

- **bomber.html's jets now fly** `JL.wrapPage`, with 1.15x hit-sphere radii in jet fights at scale 2 (`BF.DEFAULT_RADIUS_SCALE`):
  - the line-up without the slide;
  - none for a jet starting on the beam.
- **Each part was measured, but not all together:**
  - beam jets off the line-up plus 1.15x, with the slide kept on the other jets (`docs/BOMBER-PAGE-BEAMFIX.md`: beam 0 -> 15 of 32);
  - no slide at radii as they were (`docs/BOMBER-LINEUP-NOSLIDE.md`).
- **The page as it was** is `JL.wrapJets` (the line-up over the slide) at radii as they were.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No code change.** Eight arms: the page's jet fight at scale 2, the jet default, 300 s, `regular` gunners, three fighters, starts `beam`, `stern`, `head-on` and `mixed`, each:
- **NEW:** exactly as bomber.html now builds it: `BF.build` with no radius option, then `JL.wrapPage` by each jet's start.
- **OLD:** the page as it was: `bomberRadiusScale` null, then `JL.wrapJets`.

**The fights.** Fresh seeds 8401-8432 (32, fresh in the bomber line). 256 fights.

**What is recorded, per fight:** the bomber's end, and each jet's end. The height round's unflyable-arm rule applies.

**THE READINGS (fixed now):**
1. **The beam:** "**THE NEW PAGE WINS MORE BEAMS**" if beam NEW downs at least 8 more of its 32 bombers than beam OLD. "**NOT SHOWN**" otherwise.
2. **The other starts:** "**NO START IS WORSE**" if, from behind, head-on and mixed, NEW downs no more than 2 fewer than OLD in each. "**NOT SHOWN**" otherwise.
3. **Two-sided:** "**THE NEW PAGE STAYS TWO-SIDED**" if, over the four starts, at least 12 of NEW's 128 bombers survive. "**NOT SHOWN**" otherwise.
4. **The cost:** "**IT COSTS NO JETS**" if, over the four starts, NEW loses no more than 5 more jets than OLD. "**NOT SHOWN**" otherwise.

**What the readings mean (written now):** if readings 1-3 are shown, the page's new setup does what its parts promised, flown whole. If reading 1 or 2 is not shown, the combination behaves differently from its parts, and the decisions should be looked at again. Keith's call.

**Also reported, per arm:**
- bombers down;
- jets lost, by how.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THE NEW PAGE WINS MORE BEAMS | 65 |
| Reading 2, NO START IS WORSE | 80 |
| Reading 3, THE NEW PAGE STAYS TWO-SIDED | 55 |
| Reading 4, IT COSTS NO JETS | 50 |
| No arm unflyable | 90 |

**What it will not say.**
- Trainer fights are not flown: their setup did not change.
- It covers scale 2 and `regular` gunners, the page's defaults.

**Cost:** 256 fights. The tool will be `tools/ship/bomberPageConfirm.mjs`. Its output, `brain/rig-results/bomber-page-confirm.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-22 (read once, `node tools/ship/bomberPageConfirm.mjs --read`)

**Pre-round notes.**
- **Seed 15 was flown when the tool was written,** to pin the gate. It is not a round seed. Every OLD arm ended as the beam-fix round's TODAY, and beam NEW ended as that round's FIX-1.15. NEW downed every start's bomber on it.
- **Seven sabotages went red by name before the round.** They are logged in the gate's header.
- **A planted-reading error was fixed before those sabotages.** The planted world gave 5 more jets lost where its row said 6.
- **The record was committed unread,** then read once.

**Valid: all 256 fights.** No arm was unflyable (no bomber touched down or crashed).

| start | NEW bombers down | OLD bombers down | NEW jets lost | OLD jets lost |
|---|---|---|---|---|
| beam | **23** of 32 | 1 | 40 (38 shot down, 2 collided) | 55 (47, 8) |
| behind | 31 | 28 | 4 | 29 |
| head-on | 32 | 30 | 4 (all collisions) | 8 (all collisions) |
| mixed | 32 | 26 | 23 | 42 |
| **all four** | **118** of 128 | 85 | **71** | **134** |

**THE READINGS:**
1. **THE NEW PAGE WINS MORE BEAMS:** 23 against 1, so +22. It needed +8.
2. **NO START IS WORSE:** every other start is better under NEW (behind +3, head-on +2, mixed +6).
3. **NOT SHOWN:** 10 of NEW's 128 bombers survive. It needed 12. The survivors are 9 from the beam and 1 from behind; none survive head-on or in the mixed start.
4. **IT COSTS NO JETS:** NEW loses 63 fewer jets than OLD, 71 against 134.

**What it means (per the meaning written first).**
- **Readings 1 and 2 are shown,** so the combination does not behave worse than its parts. It does better than the parts measured separately:
  - from the beam 23, against 15 in the beam-fix round (different seeds);
  - from behind 31, head-on 32 and mixed 32.
- **Reading 3 is not shown.** With every start but the beam above 30 of 32, the new page's jet fight is close to one-sided for the jets: the bomber gets away about 1 time in 13. That is the open question, and it is Keith's call:
  - keep it, since the page is a demonstration of the jets;
  - or give the bomber something back, for example by trying the radius below 1.15 at the page's starts.
- **Reading 4 says the jets are also safer.** NEW loses about half as many jets: most of the old losses were the slide and the line-up flying jets into the gunners from behind and on the beam.

**Expectations against the outcome:**
- Reading 1 (65): shown.
- Reading 2 (80): shown.
- Reading 3 (55): **not shown**.
- Reading 4 (50): shown.
- No arm unflyable (90): held.

**What it does not say.**
- Trainer fights were not flown.
- It covers scale 2 and `regular` gunners only.
- It does not say which of the three changes makes the page one-sided; this round flew them only together.

**Keith's call, 2026-12-22:** "Keep it as is". The page keeps the new setup: no slide, no line-up for beam-start jets, and 1.15x radii in jet fights. The page accepts that the fights are close to one-sided.
