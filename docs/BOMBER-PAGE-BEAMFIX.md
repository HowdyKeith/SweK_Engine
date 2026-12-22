# The page's jets without the line-up on the beam (backlog `bomber-page-beamfix`)

Keith, 2026-12-22: "Register beam fix round", after `docs/BOMBER-LINEUP-REATTACK.md`.

## What is known before this round

- **On the page's beam at scale 2,** the line-up's re-attack loses (`docs/BOMBER-LINEUP-REATTACK.md`):
  - with 1.15x radii the plain fight downs 23 of 32 and the line-up 3;
  - the line-up's jets spend 84% of the fight extending or lining up.
- **The line-up was chosen because it wins head-on** (`docs/BOMBER-PAGE-JET.md`), and it does well from behind.
- **Each fighter's start is known:** `BF.build`'s `scenario.fighters[i].kind`. In the `mixed` start, fighters 1, 2, 3 start stern, beam and head-on.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No code change.** Twelve arms: the page's jets at scale 2 as it is, the jet default, 300 s, `regular` gunners, three fighters, starts `beam`, `stern`, `head-on` and `mixed`, each:
- **TODAY:** as bomber.html flies them (`JL.wrapJets` on every jet), radii as they are.
- **FIX-1.0:** every jet whose own start is `beam` flies the plain fight (no line-up, no slide); every other jet as today. Radii as they are.
- **FIX-1.15:** the same, with radii x 1.15 (`bomberRadiusScale`).

On the stern and head-on starts, FIX-1.0 is TODAY by construction (no jet starts on the beam). It is flown and checked as a control.

**The fights.** Fresh seeds 8301-8332 (32, fresh in the bomber line). 384 fights.

**What is recorded, per fight:** the bomber's end, and each jet's end. The height round's unflyable-arm rule applies.

**THE READINGS (fixed now):**
1. **The beam:** "**THE FIX WINS THE PAGE'S BEAM**" if beam FIX-1.15 downs at least 8 more of its 32 bombers than beam TODAY. "**NOT SHOWN**" otherwise.
2. **The radius:** "**THE RADIUS IS NEEDED**" if beam FIX-1.15 downs at least 8 more than beam FIX-1.0. "**NOT SHOWN**" otherwise.
3. **The other starts:** "**NO OTHER START IS WORSE**" if, from behind, head-on and mixed, FIX-1.15 downs no more than 2 fewer than TODAY in each. "**NOT SHOWN**" otherwise.
4. **Two-sided:** "**THE PAGE STAYS TWO-SIDED**" if, over the four starts, at least 12 of FIX-1.15's 128 bombers survive. "**NOT SHOWN**" otherwise.

**What the readings mean for the page (written now):** if readings 1, 3 and 4 are shown, FIX-1.15 is a candidate for the page and the default. It would mean the page's jets drop the line-up on the beam, and the scale-2 B-29 gets 1.15x radii. Reading 2 says whether the radius is needed for it. Changing either is Keith's call.

**Also reported, per arm:**
- bombers down;
- jets lost, by how.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THE FIX WINS THE PAGE'S BEAM | 70 |
| Reading 2, THE RADIUS IS NEEDED | 75 |
| Reading 3, NO OTHER START IS WORSE | 80 |
| Reading 4, THE PAGE STAYS TWO-SIDED | 55 |
| No arm unflyable | 90 |

**What it will not say.**
- It does not fly trainers (their outcomes did not move at 1.15x, `docs/BOMBER-RADIUS-PAGE.md`), other gunner settings or other scales.
- The FIX arms keep the slide on the non-beam jets, as today. The no-slide finding (`docs/BOMBER-LINEUP-NOSLIDE.md`) is a separate decision.

**Cost:** 384 fights. The tool will be `tools/ship/bomberPageBeamfix.mjs`. Its output, `brain/rig-results/bomber-page-beamfix.json`, is committed unread, then read once with `--read`.
