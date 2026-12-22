# No slide and 1.15x radii together on the page (backlog `bomber-page-pair`)

Keith, 2026-12-22: "lets do the next round", after `docs/BOMBER-LINEUP-NOSLIDE.md` ("Not yet" to removing the slide).

## What is known before this round

- **Two candidates for the page's jets are open, each tried alone at scale 2:**
  - **Removing the slide** (`docs/BOMBER-LINEUP-NOSLIDE.md`): as many or more bombers down from every start (beam 1 -> 7), and fewer jets lost (90 -> 38 over the three).
  - **1.15x hit-sphere radii** (`docs/BOMBER-RADIUS-PAGE.md`): nothing for the page's beam (0 -> 0), the stern easier (26 -> 32), head-on unchanged.
- **Why 1.15x did nothing for the page's beam** (`docs/BOMBER-LINEUP-BEAM.md`): under the line-up the beam jets die about 18 s in and fire little, so bigger spheres had no rounds to catch. Without the slide fewer of them die.
- **Not flown:** both changes together.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No code change.** Nine arms: the page's jets at scale 2 as it is, the jet default, 300 s, `regular` gunners, three fighters, starts `beam`, `stern` and `head-on`, each:
- **TODAY:** as bomber.html flies them (`JL.wrapJets`), radii as they are.
- **NOSLIDE:** the line-up with no slide (as `tools/ship/bomberLineupNoslide.mjs` builds it), radii as they are.
- **PAIR:** the line-up with no slide, radii x 1.15 (`bomberRadiusScale`).

**The fights.** Fresh seeds 8101-8132 (32, fresh in the bomber line). 288 fights.

**What is recorded, per fight:** the bomber's end, and each jet's end. The height round's unflyable-arm rule applies.

**THE READINGS (fixed now):**
1. **The beam:** "**THE PAIR WINS THE PAGE'S BEAM**" if beam PAIR downs at least 8 more of its 32 bombers than beam TODAY. "**NOT SHOWN**" otherwise.
2. **The radius's part:** "**THE RADIUS ADDS TO NO SLIDE**" if beam PAIR downs at least 4 more than beam NOSLIDE. "**NOT SHOWN**" otherwise.
3. **The other starts:** "**NO OTHER START IS WORSE**" if, from behind and head-on, PAIR downs no more than 2 fewer than TODAY in each. "**NOT SHOWN**" otherwise.
4. **Two-sided:** "**THE PAGE STAYS TWO-SIDED**" if, over the three starts, at least 10 of PAIR's 96 bombers survive. "**NOT SHOWN**" otherwise.

**What the readings mean for the page (written now):** if readings 1, 3 and 4 are shown, the pair is a candidate for the page's jets. It wins the beam, is no worse elsewhere, and keeps the fight two-sided. Reading 2 says whether the radius earns its part. Changing the page or the default is Keith's call.

**Also reported, per arm:**
- bombers down;
- jets lost, by how.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THE PAIR WINS THE PAGE'S BEAM | 50 |
| Reading 2, THE RADIUS ADDS TO NO SLIDE | 45 |
| Reading 3, NO OTHER START IS WORSE | 85 |
| Reading 4, THE PAGE STAYS TWO-SIDED | 55 |
| No arm unflyable | 90 |

**What it will not say.**
- 1.15x radii would change trainer fights' hit counts too (not their outcomes, `docs/BOMBER-RADIUS-PAGE.md`). This round does not fly trainers.
- It covers scale 2, `regular` gunners and the jet default.

**Cost:** 288 fights. The tool will be `tools/ship/bomberPagePair.mjs`. Its output, `brain/rig-results/bomber-page-pair.json`, is committed unread, then read once with `--read`.
