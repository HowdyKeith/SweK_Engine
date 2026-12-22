# Whether the 250 m floor holds up across scales and attacks (backlog `bomber-floor-check`)

Keith, 2026-12-22: "Register floor check", after `docs/BOMBER-STERN-FLOOR.md`.

## What is known before this round

- **Astern at scale 2,** lowering every jet's guide `minAltitude` from 500 to 250 (`docs/BOMBER-STERN-FLOOR.md`):
  - took bombers down from 9 to 26 of 32;
  - took jets lost from 70 to 21 of 96, none to the ground;
  - brought the nose from +0.0177 to -0.0040 rad.
  - The 500 m floor is the scale-2 bomber's own cruise height, so it held the guide's ask on 64% of closing in-range ticks.
- **Not tested:** the other scales, beam and head-on, bomber.html's line-up, or what the lower floor does to a jet breaking off downward.
- **Read from the code:** the bomber cruises at 750 m at scale 3 and 1000 m at scale 4. The 500 m floor can still bite there only on a downward break-off (90 m below the jet) or a jet far below the bomber.
- No fight has been flown on this round, and no seed of it has been looked at.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**A check before a default change. No change to the default in this round.**

**Twelve conditions,** each flown as **BASE** (as it is) and **FLOOR** (every jet's guide `minAltitude` 250 instead of 500, nothing else). All use `tools/ship/bomberDefaultFights.mjs`'s fight: the default jet, `regular` gunners, three fighters, 300 s.
- **Plain fight:** scales 2, 3 and 4, each with `stern`, `beam` and `head-on` starts. Nine conditions.
- **bomber.html's line-up** (`lineup: true`, brain/bomberJetLineup.mjs wrapJets): scale 2, with `stern`, `beam` and `head-on`. Three conditions.

**The fights.** Fresh seeds 6401-6432 (32, fresh in the bomber line). 24 arms, 768 fights.

**What is recorded, per fight:**
- the bomber's status;
- each jet's end status (airborne, or lost, with how, ground included);
- on the stern round's ticks (a jet and the bomber fly, the jet has rounds, is in its trigger range and closing; before the step): noseOf's signed pitch error, whether the trigger would fire, and whether the floor holds the ask (the stern floor round's floorHolds).

**Check, not a reading, the stern round's.** At least **99%** of recorded ticks per arm must agree with the arena's own trigger (`craft.last.fire || craft.last.held`). If not, the round is VOID.

**THE READINGS (fixed now):**
1. **Above scale 2:** "**NOTHING CHANGES ABOVE SCALE 2**" if, in every one of the six scale-3 and scale-4 conditions, FLOOR's bombers down are within 2 of BASE's and its jets lost within 3 of BASE's. "**NOT SHOWN**" otherwise.
2. **At scale 2:** "**SCALE 2 GAINS ON EVERY ATTACK**" if both of these hold. "**NOT SHOWN**" otherwise.
   - In each of the three scale-2 plain conditions, FLOOR downs at least as many bombers as BASE.
   - Over the three together, FLOOR downs at least 8 more.
3. **The cost:** "**NO CONDITION COSTS JETS**" if in none of the twelve conditions FLOOR loses 5 or more jets than BASE. "**NOT SHOWN**" otherwise.
4. **The page:** "**THE PAGE GAINS**" if, over the three line-up conditions together, FLOOR downs at least 4 more bombers than BASE. "**NOT SHOWN**" otherwise.

**What the readings mean for the default (written now):** if readings 1, 2 and 3 are all shown, the evidence supports changing the bomber fight's jet guide to `minAltitude` 250. That change is still Keith's call, and this round does not make it.

**Also reported, per condition and arm:**
- bombers down;
- jets lost, by how, and jets into the ground;
- the share of recorded ticks where the floor holds the ask;
- the median signed and absolute pitch error;
- the trigger ticks.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, NOTHING CHANGES ABOVE SCALE 2 | 70 |
| Reading 2, SCALE 2 GAINS ON EVERY ATTACK | 55 |
| Reading 3, NO CONDITION COSTS JETS | 60 |
| Reading 4, THE PAGE GAINS | 50 |
| Not VOID | 85 |

**What it will not say.**
- It tests one floor (250). It does not search for the best floor.
- It covers `regular` gunners and the default jet. It does not cover the old (`fighting`) jet or jet-against-jet fights, which use their own guide.
- It does not test the mixed start.

**Cost:** 768 fights. The tool will be `tools/ship/bomberFloorCheck.mjs`. Its output, `brain/rig-results/bomber-floor-check.json`, is committed unread, then read once with `--read`.
