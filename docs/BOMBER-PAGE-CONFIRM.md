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
