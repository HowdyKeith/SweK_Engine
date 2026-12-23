# Which of the scale-3 bomber's differences wins the beam (backlog `bomber-beam-split`)

Keith, 2026-12-22: "lets do the next round", after `docs/BOMBER-BEAM-SLOW.md`.

## What is known before this round

- **From the beam, the jet default** downs 1-4 of 32 bombers at scale 2 and 29-31 at scale 3 (the beam rounds, `docs/BOMBER-BEAM-*.md`).
- **At scale 2 the jets fly about 19 degrees off the line of sight and close at 64 m/s. At scale 3 they fly about 62 degrees off it and close at 15-27 m/s** (`docs/BOMBER-BEAM-CLOSING.md`). Both fly the guide's 110 m/s floor.
- **Slowing the jets is not the fix:** an 80 m/s floor slowed the beam's closing to 48 m/s but won nothing, and lost every head-on fight (`docs/BOMBER-BEAM-SLOW.md`).
- **The scale-3 bomber differs from the scale-2 one in three ways** (`physics/mechanics/bomber.mjs` createBomber):
  - its size (span, parts and seats all x 1.5);
  - its cruise speed: 53.0 m/s against 43.3;
  - its height: 750 m against 500.
- `createBomber` takes `speed` and `altitude` overrides. `brain/bomberFight.mjs` build does not pass them through.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**One code change, off by default.** `build` gets two options, `bomberSpeed` and `bomberAltitude` (both null by default), passed to `createBomber`. Null gives the bomber it gives today. The fighters' start is placed at the bomber's altitude, as now.

**Four arms,** all on `tools/ship/bomberDefaultFights.mjs`'s plain fight with the beam start: the jet default (`pitch-level-floor`), `regular` gunners, three fighters, 300 s.
- **BASE:** scale 2 as it is (43.3 m/s, 500 m).
- **SPEED:** scale 2 at scale 3's speed (53.0 m/s), at 500 m.
- **SIZE:** scale 3 at scale 2's speed and height (43.3 m/s, 500 m).
- **REF:** scale 3 as it is (53.0 m/s, 750 m).

**The fights.** Fresh seeds 7001-7032 (32, fresh in the bomber line). 128 fights.

**What is recorded:**
- **Per fight:** the bomber's status, and each jet's end status.
- **On every tick a jet is inside 650 m of a flying bomber:**
  - the closing speed (`tools/ship/bomberScale4Nose2.mjs` closingOf);
  - the angle between the jet's velocity and the line of sight (`tools/ship/bomberBeamClosing.mjs` splitOf).

No check is needed: everything is read from the arena's state.

**THE READINGS (fixed now):**
1. **Speed:** "**THE BOMBER'S SPEED WINS THE BEAM**" if SPEED downs at least 8 more of its 32 bombers than BASE. "**NOT SHOWN**" otherwise.
2. **Size:** "**THE BOMBER'S SIZE WINS THE BEAM**" if SIZE downs at least 8 more of its 32 bombers than BASE. "**NOT SHOWN**" otherwise.
3. **The reference:** "**SCALE 3 STILL WINS**" if REF downs at least 16 more of its 32 bombers than BASE. "**NOT SHOWN**" otherwise. If this is not shown, the round's seeds do not reproduce the gap, and readings 1 and 2 are read with that said.
4. **The line:** "**THE WIDER LINE GOES WITH THE WIN**" if every arm that downs at least 8 more bombers than BASE has a median angle to the line of sight inside 650 m at least twice BASE's. It is also shown if no arm does (nothing to compare). "**NOT SHOWN**" otherwise.

**Also reported, per arm:**
- bombers down;
- jets lost, by how;
- the median closing speed and median angle inside 650 m.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THE BOMBER'S SPEED WINS THE BEAM | 30 |
| Reading 2, THE BOMBER'S SIZE WINS THE BEAM | 55 |
| Reading 3, SCALE 3 STILL WINS | 90 |
| Reading 4, THE WIDER LINE GOES WITH THE WIN | 60 |

**What it will not say.**
- It separates speed from size (with height kept at 500 m in both). It does not separate height from speed in REF.
- If size wins, it does not say which part of size (the parts' radii, the gunners' seats, the span).
- It covers the beam start, the plain fight, `regular` gunners and the jet default.

**Cost:** 128 fights. The tool will be `tools/ship/bomberBeamSplit.mjs`. Its output, `brain/rig-results/bomber-beam-split.json`, is committed unread, then read once with `--read`.

## NOTE ADDED 2026-12-22, before any fight of the round (seen on seed 15, not a round seed)

- **While writing the tool, on seed 15, SIZE's bomber touched down on its own.** A scale-3 airframe held to scale 2's 43.3 m/s cannot hold its height: its own cruise is 53.0 m/s.
- So the SIZE arm may not test the bomber's size alone. A bomber that lands is not `destroyed`, so it does not count as a bomber down in reading 2.
- **Nothing registered changes.** The arms, the seeds and the readings stand as written. The tool also reports how each arm's bombers ended (`bomberEnds`: airborne, destroyed, touchdown or crashed), and the RESULT reads reading 2 with that said.

## RESULT (read 2026-12-22)

**Valid.** All four arms flew 32 fights. The build options, tools and gate went in as `2f3fa3d`. The record went in unread as `979b20f`, then I read it once.

| beam start | bomber | bombers down | bomber ends | jets lost (of 96) | median closing in 650 m | median angle to line of sight |
|---|---|---|---|---|---|---|
| BASE | scale 2, 43.3 m/s, 500 m | 1 | 31 airborne, 1 destroyed | 93 | 65.6 m/s | 0.283 rad |
| SPEED | scale 2, 53.0 m/s, 500 m | **0** | 32 airborne | 96 | 48.6 m/s | 0.569 rad |
| SIZE | scale 3, 43.3 m/s, 500 m | 0 | **31 touchdown**, 1 airborne | 40 | 43.7 m/s | 0.927 rad |
| REF | scale 3, 53.0 m/s, 750 m | **30** | 30 destroyed, 2 airborne | 41 | 23.8 m/s | 0.987 rad |

**Readings:**
1. **NOT SHOWN.** At scale 3's speed, the scale-2 bomber still wins every fight: 0 down, all 96 jets lost. The faster bomber slows the closing (49 m/s) and widens the line (0.57 rad), but no kills come of it.
2. **NOT SHOWN, and the arm did not test what it was meant to.** As the note added before the round warned, 31 of SIZE's 32 bombers touched down on their own. A scale-3 airframe cannot hold its height at 43.3 m/s. So SIZE says nothing about the bomber's size.
3. **SCALE 3 STILL WINS:** 30 down against 1.
4. **THE WIDER LINE GOES WITH THE WIN.** REF, the only arm that won, flew 0.987 rad off the line of sight, 3.5 times BASE's 0.283.

**Said plainly:**
- **The bomber's speed alone does not win the beam.** That removes one of the three differences.
- **The other two, size and height, were not separated.** The SIZE arm failed, because the bomber could not fly that slowly. REF differs from SPEED in both size (x 1.5) and height (750 m against 500), and that combination wins 30 against 0.
- **A test that could separate them:** a scale-2 bomber at scale 3's speed and height (53 m/s, 750 m). That airframe can fly it, since its speed is above its own cruise. If it wins, height matters; if not, size does.
- **The wider line goes with the win,** but SPEED widened its line to 0.57 and still lost, so a wider line is not enough by itself.
- **Seed 15 was seen before the round,** while writing the tool, and is pinned in the gate. It is not a round seed.
