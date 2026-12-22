# The page's jet, with the line-up, on every attack at scale 2 (backlog `bomber-page-jet`)

Keith, 2026-12-22: "lets do the next round", after `bomber.html` gave its jets the line-up and 300 s.

## What is known before this round

- **`bomber.html`'s "jet" choice now flies:**
  - the jet default (the pitch gain and the level break);
  - under `brain/bomberJetLineup.mjs` wrapJets: the slide and the LINE-UP-150 re-attack;
  - for 300 s, at the bomber's default scale 2.
- `tools/ship/bomberJetLineup-selfcheck.mjs` holds wrapJets equal to the tools' wrappers fight for fight.
- **`docs/BOMBER-DEFAULT-COLLISIONS.md`:** without the line-up (the plain fight), head-on at scale 2 with `regular` gunners, the default jet brought down 16 of 64. The gunners took 134 of 192 jets.
- **`docs/BOMBER-SCALE2-LEVELBREAK.md`:** with the line-up, the same jet brought down 30 of 32 and lost none.
- **`docs/BOMBER-DEFAULT-BEAM.md`:** on the beam at scale 2 the plain jet loses every fight.
- **The page offers four attacks** (stern, beam, head-on, mixed) and opens on the beam. The line-up has been flown head-on and astern, never on the beam or the mixed attack.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**Eight arms.** These are `tools/ship/bomberDefaultFights.mjs`'s plain fight (the jet default, `regular` gunners, scale 2, three fighters, 300 s), with a new option `lineup` that applies wrapJets before the fight. For each attack kind, stern, beam, head-on and mixed:
- **PLAIN-kind:** no line-up
- **LINEUP-kind:** wrapJets, as the page flies it

**The fights.** Fresh seeds 5801-5832 (32, fresh in the bomber line). 256 fights.

**Check, not a reading, per arm, the scale-2 rounds'.** Jet-bomber collision events equal the bombers rammed, within one. If not, the round is VOID.

**THE READINGS (fixed now), each LINEUP arm against the PLAIN arm of its kind, on the same seeds:**
1. **Jets:** "**THE LINE-UP SAVES JETS**" if jets lost to the gunners are at least 12 fewer. "**NOT SHOWN**" otherwise.
2. **Gunfire:** "**GUNFIRE WINS**" if at least 24 of 32 are shot down. "**NOT SHOWN**" otherwise.
3. **Kills:** "**THE LINE-UP BRINGS MORE DOWN**" if bombers down in all are at least 6 more. "**NOT SHOWN**" otherwise.
4. **Harm:** "**THE LINE-UP ADDS RAMS**" if bombers rammed are at least 3 more. "**NOT SHOWN**" otherwise.

**Also reported:** rounds fired, jets in jet-jet collisions, and the median time to the bomber's loss.

**Expectations (written first):**

| expectation | stern | beam | head-on | mixed |
|---|---|---|---|---|
| reading 1, THE LINE-UP SAVES JETS | 30 | 30 | 80 | 50 |
| reading 2, GUNFIRE WINS | 70 | 10 | 70 | 40 |
| reading 3, THE LINE-UP BRINGS MORE DOWN | 20 | 20 | 75 | 50 |
| reading 4, THE LINE-UP ADDS RAMS | 10 | 5 | 10 | 10 |
| not VOID | 85 | | | |

The reason, written first:
- Head-on, the line-up arena's own rounds showed it.
- Astern the jets seldom leave, so the line-up seldom acts.
- On the beam the gunners took nearly every jet before the line-up could matter.
- These are guesses.

**What it will not say.**
- It covers scale 2, `regular` gunners and the jet default.
- The page's trained-pilot choices are the trainer's, not the jet's.

**Cost:** 256 fights. The tool will be `tools/ship/bomberPageJet.mjs`. Its output, `brain/rig-results/bomber-page-jet.json`, is committed unread, then read once with `--read`.

## RESULT, read 2026-12-22 (the record was committed unread, then read once)

**Seen early, said again:** seed 15 (not a round seed) was flown while the tool was written. The line-up jet brought the bomber down head-on and in the mixed attack with no jet lost; astern and on the beam both lost every jet. That was said in the tools' commit.

**The check passed in every arm** (no bomber was rammed in any arm).

| attack | arm | shot down / 32 | jets lost to the gunners (of 96) | jets in jet-jet collisions | rounds fired | median time to the bomber's loss |
|---|---|---|---|---|---|---|
| stern | PLAIN | 15 | 52 | 2 | 1,623 | 14 s |
| | LINEUP | 13 | 61 | 0 | 1,563 | 14 s |
| beam | PLAIN | 0 | 92 | 4 | 56 | -- |
| | LINEUP | 1 | **78** | 6 | 376 | 172 s |
| head-on | PLAIN | 12 | 59 | 2 | 1,616 | 16 s |
| | LINEUP | **31** | **0** | 6 | 2,149 | 187 s |
| mixed | PLAIN | 6 | 79 | 0 | 1,257 | 15 s |
| | LINEUP | **18** | **52** | 4 | 1,881 | 187 s |

**The readings (LINEUP against PLAIN):**
- **Stern:** nothing shown. 13 against 15 down, 61 against 52 jets lost.
- **Beam:** **THE LINE-UP SAVES JETS** (92 to 78); gunfire NOT SHOWN (1 down); kills NOT SHOWN; rams NOT SHOWN.
- **Head-on:** **THE LINE-UP SAVES JETS** (59 to 0); **GUNFIRE WINS** (31 of 32); **THE LINE-UP BRINGS MORE DOWN** (12 to 31); rams NOT SHOWN.
- **Mixed:** **THE LINE-UP SAVES JETS** (79 to 52); gunfire NOT SHOWN (18); **THE LINE-UP BRINGS MORE DOWN** (6 to 18); rams NOT SHOWN.
- Not VOID.

**Expectations:**
- Came true: head-on readings 1-3 (weights 80, 70, 75); mixed readings 1 (50) and 3 (50); beam reading 1 (30); not VOID (85).
- Did not:
  - stern readings 1-3 (30, 70, 20);
  - beam readings 2 and 3 (10, 20);
  - mixed reading 2 (40).
- No arm rammed, so every rams reading stayed NOT SHOWN, as expected (5-10).

**What it shows, for the page:**
- **Head-on, the page's jet now does what the rounds said:** 31 of 32 bombers shot down, no ram, no jet lost.
- **The mixed attack is half-way:** 18 down and 52 jets lost, because one fighter in three attacks head-on.
- **On the beam, which the page opens on,** the jet still loses: 1 bomber down and 78 of 96 jets lost.
- **Astern at scale 2 the jets do badly with or without the line-up:** 13-15 down, 52-61 jets lost. At scale 4 astern they brought down all 32. At scale 2 the bomber is half the size and slower.

**Not measured, said plainly:**
- Why astern at scale 2 is so much worse than at scale 4.
- Whether the page should open jets on the head-on attack. That is a choice for Keith.
