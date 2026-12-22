# Whether the line-up's re-attack loses the page's beam (backlog `bomber-lineup-reattack`)

Keith, 2026-12-22: "Register re-attack round", after `docs/BOMBER-PAGE-PAIR.md`.

## What is known before this round

- **From the beam at scale 2 with 1.15x radii:**
  - the plain fight (no line-up, no slide) downs 20 of 32 (`docs/BOMBER-RADIUS-SWEEP.md`);
  - the page's line-up without the slide downs 3 (`docs/BOMBER-PAGE-PAIR.md`).
- **So the difference left is the line-up's re-attack** (`brain/bomberJetLineup.mjs` lineupPilot). Once a jet has been inside 600 m and is out again, it EXTENDs ahead at 190 m/s to 10 km ahead and 1.5 km aside. It then LINEs UP from 9 km ahead along the bomber's track, and hands back to the attack within 3.1 km.
- **Without the slide the beam jets survive far more often** (18 lost against 52), but they hardly shoot.
- How much of the fight the re-attack spends away from the bomber was not measured.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**A diagnostic. NO CHANGE TO THE FIGHT.** Four arms on the beam start at scale 2 as it is, the jet default, 300 s, `regular` gunners, three fighters:
- **REATTACK-1.15:** the line-up with no slide (as `tools/ship/bomberPagePair.mjs` builds NOSLIDE), radii x 1.15.
- **PLAIN-1.15:** the plain fight (as `tools/ship/bomberRadiusSweep.mjs` builds it), radii x 1.15.
- **REATTACK-1.0** and **PLAIN-1.0:** the same at the radii as they are. These are reported, not read.

**The fights.** Fresh seeds 8201-8232 (32, fresh in the bomber line). 128 fights.

**What is recorded:**
- **Per jet:** the rounds fired, and its end.
- **Per jet, for the re-attack arms,** on each tick that it and the bomber fly: the line-up's leg (`attack`, `extend` or `lineup`).
- **Per fight:** the bomber's end.

The height round's unflyable-arm rule applies.

**THE READINGS (fixed now), REATTACK-1.15 against PLAIN-1.15:**
1. **The beam:** "**THE RE-ATTACK LOSES THE BEAM**" if PLAIN-1.15 downs at least 8 more of its 32 bombers than REATTACK-1.15. "**NOT SHOWN**" otherwise.
2. **Survival:** "**THE RE-ATTACK KEEPS JETS ALIVE**" if REATTACK-1.15 loses at least 10 fewer jets than PLAIN-1.15. "**NOT SHOWN**" otherwise.
3. **Away:** "**THE RE-ATTACK TAKES THEM AWAY**" if at least half of REATTACK-1.15's jet-ticks (while the jet and the bomber fly) are in the `extend` or `lineup` legs. "**NOT SHOWN**" otherwise.
4. **Firing:** "**THEY FIRE LESS UNDER IT**" if REATTACK-1.15's jets fire at most half the rounds PLAIN-1.15's do. "**NOT SHOWN**" otherwise.

**Also reported, per arm:**
- bombers down;
- jets lost, by how;
- rounds fired;
- for the re-attack arms, the share of jet-ticks in each leg.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THE RE-ATTACK LOSES THE BEAM | 70 |
| Reading 2, THE RE-ATTACK KEEPS JETS ALIVE | 60 |
| Reading 3, THE RE-ATTACK TAKES THEM AWAY | 65 |
| Reading 4, THEY FIRE LESS UNDER IT | 60 |
| No arm unflyable | 90 |

**What it will not say.**
- It describes the re-attack on the beam. It does not test a different re-attack.
- The line-up was chosen for the head-on start (`docs/BOMBER-PAGE-JET.md`). This round does not fly head-on.

**Cost:** 128 fights. The tool will be `tools/ship/bomberLineupReattack.mjs`. Its output, `brain/rig-results/bomber-lineup-reattack.json`, is committed unread, then read once with `--read`.
