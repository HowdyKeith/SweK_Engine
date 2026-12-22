# What the line-up does on the beam before its jets die (backlog `bomber-lineup-path`)

Keith, 2026-12-22: "Register path round", after `docs/BOMBER-LINEUP-BEAM.md`.

## What is known before this round

- **Under bomber.html's line-up, from the beam at scale 2** (`docs/BOMBER-LINEUP-BEAM.md`):
  - the jets die a median 18 s in (115 s in the plain fight);
  - they spend 7.6 s inside 650 m (17.2 s);
  - they fire 42% as many rounds;
  - the rounds they do fire hit (0.99 a round).
- **From behind, the same line-up downs 26-32 of 32** (`docs/BOMBER-RADIUS-PAGE.md`).
- **Read from the code, not flown** (`brain/bomberJetLineup.mjs`):
  - **The slide:** when a jet is inside 350 m and closing faster than 40 m/s, the slide turns its heading to pass 40 m to the side.
  - **The line-up wrapper:** once a jet has been inside 600 m and is out again, it EXTENDs ahead, then LINEs UP, then hands back to the attack within 3.1 km.
  - The beam jets close at about 64 m/s (`docs/BOMBER-BEAM-CLOSING.md`). So the slide would be on through most of their run inside 350 m, steering them past the bomber, near the gunners, nose off.
- None of this has been measured.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**A diagnostic. NO CHANGE TO THE FIGHT.** Two arms: the page's jets, built as `tools/ship/bomberRadiusPage.mjs` builds them (the jet default under `JL.wrapJets`, 300 s), at scale 2 as it is, `regular` gunners, three fighters.
- **PAGE-BEAM:** the `beam` start.
- **PAGE-STERN:** the `stern` start.

**The fights.** Fresh seeds 7901-7932 (32, fresh in the bomber line). 64 fights.

**What is recorded, per jet, before each step while it and the bomber fly:**
- the range;
- the line-up wrapper's leg (`craft.reattackMode()`: `attack`, `extend` or `lineup`) and whether the jet has yet left an attack;
- whether the slide is on (`JL.slideHeading` is not null with the jet's and the bomber's states);
- after the step, whether the jet fired (`craft.last.fire`).

**At a jet's death** (`destroyed` in a step): that step's pre-step record.

**THE READINGS (fixed now):**
1. **First attack:** "**THEY DIE ON THE FIRST ATTACK**" if at least half of PAGE-BEAM's jets shot down die in their first `attack` leg, before any `extend`. "**NOT SHOWN**" otherwise.
2. **The slide at death:** "**THE SLIDE IS ON WHEN THEY DIE**" if at least half of PAGE-BEAM's jets shot down had the slide on at their death. "**NOT SHOWN**" otherwise.
3. **The slide and the gun:** "**THE SLIDE KEEPS THE GUN QUIET**" if, on PAGE-BEAM's ticks inside 650 m, the share on which the jet fires with the slide on is at most half the share with the slide off. "**NOT SHOWN**" otherwise.
4. **A beam thing:** "**THE SLIDE IS A BEAM THING**" if the share of in-range ticks with the slide on is at least twice as large in PAGE-BEAM as in PAGE-STERN. "**NOT SHOWN**" otherwise.

**Also reported, per arm:**
- bombers down and jets lost;
- jets shot down, and by leg at death;
- the median range at death;
- slide-on shares;
- firing shares, slide on and off.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THEY DIE ON THE FIRST ATTACK | 70 |
| Reading 2, THE SLIDE IS ON WHEN THEY DIE | 55 |
| Reading 3, THE SLIDE KEEPS THE GUN QUIET | 60 |
| Reading 4, THE SLIDE IS A BEAM THING | 55 |

**What it will not say.**
- It describes the line-up's beam path. It does not test switching the slide off for the beam; that would be a later round.
- It covers scale 2, `regular` gunners and the jet default.

**Cost:** 64 fights. The tool will be `tools/ship/bomberLineupPath.mjs`. Its output, `brain/rig-results/bomber-lineup-path.json`, is committed unread, then read once with `--read`.

## RESULT (read 2026-12-22)

**Valid.** Both arms flew 32 fights. The tools and gate went in as `59e7893`. The record went in unread as `b89e3c3`, then I read it once.

| page's jets, scale 2 | PAGE-BEAM | PAGE-STERN |
|---|---|---|
| bombers down | 1 of 32 | 28 of 32 |
| jets shot down | 52 | 30 |
| shot down on the first attack | **51** | 30 |
| shot down with the slide on | **5** | 29 |
| median range at death | 116 m | 114.5 m |
| median time of death | 18.5 s | 14.6 s |
| in-range ticks with the slide on | 28.1% | 31.5% |
| firing share, slide on / off | 0.030 / **0.048** | 0.216 / 0.356 |

**Readings:**
1. **THEY DIE ON THE FIRST ATTACK.** 51 of the 52 beam jets shot down die before ever leaving their first attack.
2. **NOT SHOWN.** The slide was on at only 5 of the 52 beam deaths.
3. **NOT SHOWN.** With the slide on, the beam jets fire on 3.0% of in-range ticks, against 4.8% with it off. That is 0.62 of it, not half or less.
4. **NOT SHOWN.** The slide is on about as often from the beam (28%) as from behind (31%).

**Said plainly:**
- **The slide is not what kills the page's beam jets.** I read the code as saying it would be, and I was wrong. It is on no more often than from behind, and almost never at the moment a beam jet dies.
- **The beam jets die on their first pass, about 116 m from the bomber, about 18 s in, and they hardly fire.** Even with the slide off they fire on under 5% of their in-range ticks, against 36% from behind. On their first run in from the side, they rarely line up a shot before the gunners get them.
- **Stern jets die at the same range and nearly the same time** (114.5 m, 14.6 s), but by then they have fired a lot, and 28 of 32 bombers fall.
- **What differs on the first beam pass was not measured:** the angle the jets come in at, and how fast they cross in front of the gunners. The plain fight's beam jets, without the line-up, survive that first pass and die about two minutes later (`docs/BOMBER-BEAM-LOSS.md`). The line-up's first attack is the pursuit plus the slide, so the slide earlier in the run, before the moment of death, is not ruled out either.
- **Seed 15 was seen before the round,** while writing the tool, and is pinned in the gate. It showed the same pattern: beam deaths with the slide off. It is not a round seed.
