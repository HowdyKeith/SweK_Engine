# The page's trainers against bigger bombers (backlog `bomber-big-trainers`)

Keith, 2026-12-22: collisions first, then "Bigger bombers. I haven't flown the fruit fly with trim at scales 3 and 4." This is the second of the two.

## What is known before this round

- **`docs/BOMBER-DEFAULT-SCALE.md` found no scale that serves both fighter classes,** because trainers downed 0 of 128 bombers at scales 2, 3 and 4. Those trainers were flown by the autopilot, with the old aim, for 90 s. The page's pilots are trained ones, with the trim, for 240 s. So that finding does not speak for the page.
- **At scale 2 the page's trainers win about four fights in ten** (113 of 256 in `docs/BOMBER-SMALL-LEAD.md`).
- **A bigger bomber is faster and an easier target.** It cruises at about 30 x sqrt(scale) m/s plus 2 %: 43 at scale 2, 53 at 3, 61 at 4. A trainer tops out near 53 m/s level. So at 4 it cannot catch the bomber from behind, and at 3 only just or not at all.
- **Jets win at every scale** (113, 121 and 105 of 128 bombers down at 2, 3 and 4 in the default scale round).
- **No fight of this round's kind has been flown at scale 3 or 4,** and no practice seeds were used to set it up.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No engine or page change.** The page's trainer fight as it is at registration (three trainers, the trim, `regular` gunners, 240 s) from `beam`, `stern`, `head-on` and `mixed`, at scales **2**, **3** and **4**, for two pilots: **FLY** (the fruit fly trained to fight, the page's opening pilot) and **GPU** (the GPU Brain trained to fight).

**Seeds and size.** Fresh seeds 9901-9964 (64). 24 arms, 1536 fights.

**What is recorded, per fight:** the bomber's end and when, each trainer's end, the hits on the bomber and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. The height round's unflyable-arm rule applies.

**THE READINGS (fixed now):**
1. "**THE PAGE'S TRAINERS CAN WIN AT s**", one reading each for s = 3 and 4, if FLY downs at least 24 of 256 bombers there. "**NOT SHOWN**" otherwise.
2. "**THE GPU BRAIN CAN WIN AT s**", the same for GPU.
3. "**SCALE 2 IS THE EVENEST**" if FLY's bombers down at scale 2 are closer to 128 of 256 than at 3 and at 4. "**SCALE s IS THE EVENEST**" otherwise.
4. "**FROM BEHIND IS LOST AT 4**" if FLY downs at most 2 of 64 bombers from behind at scale 4. "**NOT SHOWN**" otherwise.
5. "**A SCALE ABOVE 2 SERVES THE PAGE: <scales>**", naming s = 3 or 4 where FLY has at least 6 of 64 down and 6 surviving from each of the beam, behind and mixed starts and between 64 and 192 of 256 down in all. "**NO SCALE ABOVE 2 SERVES THE PAGE**" if neither does.

**What the readings mean (written now):**
- **3 says scale 2 and 5 names none:** the default scale stays 2, now on the page's own pilots.
- **5 names a scale:** the page could offer a bigger bomber to trainers as well as jets. Moving the default, or adding a scale box, is Keith's call, with the re-fit cost the default scale round names.
- **1 shown and 5 not:** trainers can win there, but not from every start.

**Also reported, per arm:** bombers down, survived and rammed; trainers lost, by how.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 at 3 | 45 |
| Reading 1 at 4 | 25 |
| Reading 2 at 3 | 65 |
| Reading 2 at 4 | 45 |
| Reading 3, scale 2 | 85 |
| Reading 4 | 90 |
| Reading 5 names none | 88 |
| No arm unflyable | 85 |

**What it will not say.** It covers `regular` gunners and radii as they are for trainers at every scale. Jets are not flown.

**Cost:** 1536 fights. The tool will be `tools/ship/bomberBigTrainers.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-big-trainers.json`, is committed unread, then read once with `--read`.
