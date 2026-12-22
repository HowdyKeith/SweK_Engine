# Whether a lower speed floor wins the scale-2 beam (backlog `bomber-beam-slow`)

Keith, 2026-12-22: "Register a fix round", after `docs/BOMBER-BEAM-CLOSING.md`.

## What is known before this round

- **From the beam at scale 2,** with the jet default:
  - the jets reach 650 m on time, but close at 64 m/s (27 at scale 3), make one pass without a shot, and die about two minutes later (`docs/BOMBER-BEAM-COURSE.md`, `-LOSS.md`);
  - 1-4 of 32 bombers go down.
- **Inside 650 m the arena asks the guide's 110 m/s floor on every tick** (`docs/BOMBER-BEAM-CLOSING.md`). The scale-2 jets fly at about 19 degrees to the line of sight. So their closing is nearly 110 minus the bomber's 43 m/s.
- **The guide breaks off** inside 300 m when closing faster than 40 m/s.
- **Read from the code, not flown:**
  - The jet's fighting pilot names 110 m/s as its slow end, with 4.5 degrees of angle of attack in a hard turn (`brain/autopilotFlight.mjs`).
  - Its asked climb rate falls off below 140 m/s, down to a quarter at 65 m/s (`vsLow`).
  - It has an angle-of-attack limiter at 0.13 rad. How the jet flies at 80 m/s in a fight has not been measured.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**One change, in one arm per start: the speed floor.** All arms use `tools/ship/bomberDefaultFights.mjs`'s plain fight at **scale 2**: the jet default (`pitch-level-floor`), `regular` gunners, three fighters, 300 s.
- **Starts:** `beam`, `stern` and `head-on`.
- **BASE:** as it is (speed limits 110-190 m/s).
- **SLOW:** every jet's guide has `speedLimits` [80, 190]. Nothing else changes. A jet flying straight at the bomber would then close at about 37 m/s, under the break-off's 40.

Six arms.

**The fights.** Fresh seeds 6901-6932 (32, fresh in the bomber line). 192 fights.

**What is recorded:**
- **Per fight:** the bomber's status, and each jet's end status (ground is `crashed` or `touchdown`).
- **On the beam arms,** on every tick a jet is inside 650 m of a flying bomber: the closing speed (`tools/ship/bomberScale4Nose2.mjs` closingOf) and the jet's speed.

No check is needed: everything is read from the arena's state.

**THE READINGS (fixed now):**
1. **The beam:** "**THE BEAM WINS MORE**" if BEAM-SLOW downs at least 8 more of its 32 bombers than BEAM-BASE. "**NOT SHOWN**" otherwise.
2. **The closing:** "**THE BEAM CLOSES SLOWER**" if BEAM-SLOW's median closing speed inside 650 m is at least 15 m/s below BEAM-BASE's. "**NOT SHOWN**" otherwise.
3. **The other starts:** "**NO OTHER START IS WORSE**" if, from behind and head-on, SLOW downs no more than 2 fewer bombers than BASE in each. "**NOT SHOWN**" otherwise.
4. **The cost:** "**THE LOWER FLOOR COSTS JETS**" if, over the three starts, SLOW loses at least 10 more jets than BASE, or at least 5 more to the ground. "**NOT SHOWN**" otherwise.

**What the readings mean for the default (written now):** if readings 1 and 3 are shown and reading 4 is not, the evidence supports a lower speed floor for the bomber fight's jets at scale 2. Whether it should apply at every scale would need its own check, like the altitude floor's. Changing the default is Keith's call, and this round does not make it.

**Also reported, per arm:**
- bombers down;
- jets lost, by how, and to the ground;
- on the beam arms, the median closing speed and the median jet speed inside 650 m.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THE BEAM WINS MORE | 35 |
| Reading 2, THE BEAM CLOSES SLOWER | 70 |
| Reading 3, NO OTHER START IS WORSE | 55 |
| Reading 4, THE LOWER FLOOR COSTS JETS | 35 |

**What it will not say.**
- It tests one floor (80 m/s) at one scale. It does not search for the best floor.
- It does not change the approach line.
- It covers `regular` gunners, the plain fight and the jet default.

**Cost:** 192 fights. The tool will be `tools/ship/bomberBeamSlow.mjs`. Its output, `brain/rig-results/bomber-beam-slow.json`, is committed unread, then read once with `--read`.

## RESULT (read 2026-12-22)

**Valid.** All six arms flew 32 fights. The tools and gate went in as `76df2fc`. The record went in unread as `92fabee`, then I read it once.

| scale 2 | bombers down, BASE -> SLOW | jets lost (of 96), BASE -> SLOW | to the ground |
|---|---|---|---|
| beam | 1 -> **0** | 94 -> 96 | 0 / 0 |
| stern | 30 -> 31 | 21 -> 20 | 0 / 0 |
| head-on | 26 -> **0** | 56 -> **96** | 0 / 0 |

On the beam, inside 650 m: median closing 64.5 -> **48.2 m/s**; median jet speed 112.7 -> 101.7 m/s.

**Readings:**
1. **NOT SHOWN.** The beam did not win more: 0 bombers down against 1.
2. **THE BEAM CLOSES SLOWER.** The median closing fell by 16.3 m/s, past the 15 m/s bar.
3. **NOT SHOWN.** Head-on collapsed: 0 bombers down against 26. From behind was unchanged (31 against 30).
4. **THE LOWER FLOOR COSTS JETS.** SLOW lost 41 more jets over the three starts (212 against 171), almost all of them head-on. None reached the ground.

**What it means for the default (as written before the round):** reading 1 is not shown, reading 3 is not shown, and reading 4 is. The evidence is against a lower speed floor. The default is unchanged.

**Said plainly:**
- **Slowing the jets is not the fix.** It slowed the beam's closing (to 48 m/s; the jets flew about 102 m/s, not 80), but no shots came of it, and the gunners got every beam jet.
- **Head-on, the slow floor is a disaster:** every jet lost, no bomber down. Why was not measured. A slower jet spends longer in the gunners' reach on the way in, which fits, but that is a guess.
- **No jet hit the ground,** so the 80 m/s floor did not make the jets fall out of the sky. They were shot down.
- **The beam problem is still open.** Closing speed alone is not it: at 48 m/s the beam jets still did not get the bomber. What else differs from scale 3 (where they close at 27 m/s, across the line of sight, and win) was not tested.
- **Seed 15 was seen before the round,** while writing the tool, and is pinned in the gate. It showed the head-on loss (one kill lost) and the slower beam closing. It is not a round seed.
