# Why the page's line-up beam jets never score (backlog `bomber-lineup-beam`)

Keith, 2026-12-22: "Register line-up round", after `docs/BOMBER-RADIUS-PAGE.md`.

## What is known before this round

- **From the beam at scale 2, with the jet default** (`docs/BOMBER-RADIUS-PAGE.md`, `-SWEEP.md`):
  - in the plain fight, 1.15x hit-sphere radii take the bombers down from 2 to 20 of 32;
  - under bomber.html's line-up (`brain/bomberJetLineup.mjs` wrapJets: the slide, then LINE-UP-150, 300 s) the same change leaves the beam at 0 of 32, with the same 63 jets lost.
- **Under the line-up from behind and head-on** the jets do well (26-32 and 30-31 of 32).
- **Not measured:** what the line-up's beam jets do differently. Whether they fire, whether their rounds hit, how long they spend in range, and when they die.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**A diagnostic. NO CHANGE TO THE FIGHT.** Four arms, the beam start at scale 2 as it is (43.3 m/s, 500 m), `regular` gunners, three fighters, the jet default, 300 s:
- **PAGE-1.15:** the page's line-up, radii x 1.15.
- **PLAIN-1.15:** the plain fight, radii x 1.15.
- **PAGE-1.0** and **PLAIN-1.0:** the same at the radii as they are. These are reported, not read.

The page arms are built as `tools/ship/bomberRadiusPage.mjs` builds them, and the plain arms as `tools/ship/bomberRadiusSweep.mjs` does.

**The fights.** Fresh seeds 7801-7832 (32, fresh in the bomber line). 128 fights.

**What is recorded, per jet:**
- the rounds fired (the gun's count);
- the enemy hits it lands on the bomber (`hit` events with that shooter);
- the time it spends inside 650 m of the flying bomber;
- the time it dies (`destroyed` or `collided`), if it does.

Per fight: the bomber's end. The height round's unflyable-arm rule applies.

**THE READINGS (fixed now), PAGE-1.15 against PLAIN-1.15:**
1. **Firing:** "**THE LINE-UP JETS FIRE LESS**" if PAGE-1.15's jets fire in all at most half the rounds PLAIN-1.15's do. "**NOT SHOWN**" otherwise.
2. **Hitting:** "**THE LINE-UP JETS HIT LESS PER ROUND**" if both of these hold. "**NOT SHOWN**" otherwise.
   - PAGE-1.15's jets fire at least 100 rounds in all.
   - Their hits per round fired are at most half PLAIN-1.15's.
3. **Dying:** "**THE LINE-UP JETS DIE SOONER**" if PAGE-1.15's median time of death (jets that die) is at most half PLAIN-1.15's. "**NOT SHOWN**" otherwise.
4. **Range:** "**THE LINE-UP JETS STAY OUT OF RANGE**" if PAGE-1.15's median time per jet inside 650 m is at most half PLAIN-1.15's. "**NOT SHOWN**" otherwise.

**Also reported, per arm:**
- bombers down;
- jets lost, by how;
- rounds fired;
- hits;
- the median time in range;
- the median time of death.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THE LINE-UP JETS FIRE LESS | 55 |
| Reading 2, THE LINE-UP JETS HIT LESS PER ROUND | 35 |
| Reading 3, THE LINE-UP JETS DIE SOONER | 40 |
| Reading 4, THE LINE-UP JETS STAY OUT OF RANGE | 45 |
| No arm unflyable | 90 |

**What it will not say.**
- It describes how the line-up beam differs. It does not test a change to the line-up.
- It covers the beam start, scale 2, `regular` gunners and the jet default.

**Cost:** 128 fights. The tool will be `tools/ship/bomberLineupBeam.mjs`. Its output, `brain/rig-results/bomber-lineup-beam.json`, is committed unread, then read once with `--read`.
