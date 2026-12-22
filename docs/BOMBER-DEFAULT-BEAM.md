# The new jet default on the beam (backlog `bomber-default-beam`)

Keith, 2026-12-22: "lets do the next 3 rounds" (the second of three).

## What is known before this round

- **The jet default changed on 2026-12-22** (`docs/BOMBER-JET-DEFAULT.md`). `brain/bomberFight.mjs`'s jet class flies:
  - the pitch gain (`jetBomberPilot`, kVsPitch 0.36);
  - the level break (GUIDE_JET_BOMBER, levelBand 3).
- `jet: "fighting"` is the old jet.
- **The evidence behind the change came from the LINE-UP-150 arena** (`tools/ship/bomberReattackLineup.mjs`: the line-up re-attack wrapper and the slide). `bomber.html` flies the **plain** fight: `BF.build`, with no wrapper.
  - These rounds fly the plain fight, as the page does, at 300 s.
  - Nothing has been flown on the plain fight with the new default.
- **The beam, on the LINE-UP arena** (`docs/BOMBER-SCALE4-DIRECTION.md`, the old jet, scale 4, `regular`):
  - 0 of 32 bombers came down;
  - the gunners took 88 of 96 jets;
  - the first attack fired 199 rounds.
- At scale 2 with trainers, the gunners took all 96 on the beam (`docs/BOMBER-ATTACK-DIRECTION.md`).
- The new default has not been flown on the beam.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**Four arms, the plain fight** (`BF.build`, the **beam** start, the jet class, three fighters, the parts trigger, 300 s), `regular` gunners:
- **OLD-S2:** scale 2, `jet: "fighting"`
- **NEW-S2:** scale 2, the default
- **OLD-S4:** scale 4, `jet: "fighting"`
- **NEW-S4:** scale 4, the default

**The fights.** Fresh seeds 5601-5632 (32, fresh in the bomber line). 128 fights.

**Check, not a reading, per arm, the scale-2 rounds'.** The jet-bomber collision events recorded must equal the bombers rammed, within one. If not, the round is VOID.

The checks that need re-attacks or first-attack fire are not used. They voided arms whose jets finished on the first pass, or never fired.

**THE READINGS (fixed now), each NEW arm against the OLD arm of its condition, on the same seeds:**
1. **The rams:** "**THE NEW JET RAMS LESS**" if bombers rammed are at least 3 fewer. "**NOT SHOWN**" otherwise.
2. **Gunfire:** "**GUNFIRE WINS**" if at least 24 of 32 are shot down. "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS THE KILL**" if bombers down in all are at least 6 fewer. "**NOT SHOWN**" otherwise.
4. **The gunners:** "**THE GUNNERS TAKE MORE JETS**" if jets lost to the gunners are at least 12 more. "**NOT SHOWN**" otherwise.

**Also reported:** rounds fired, jets in jet-jet collisions, jets collided, and the median time to the bomber's loss.

**Expectations (written first):**

| expectation | S2 | S4 |
|---|---|---|
| reading 1, THE NEW JET RAMS LESS | 20 | 20 |
| reading 2, GUNFIRE WINS | 15 | 15 |
| reading 3, IT COSTS THE KILL | 20 | 20 |
| reading 4, THE GUNNERS TAKE MORE JETS | 25 | 25 |
| not VOID | 85 | |

The reason, written first: the beam's losses came from the crossing approach under the gunners, which neither the pitch gain nor the level break changes. This is a guess.

**What it will not say.** It covers the beam, `regular` gunners and two scales.

**Cost:** 128 fights. The tool will be `tools/ship/bomberDefaultBeam.mjs`. Its output, `brain/rig-results/bomber-default-beam.json`, is committed unread, then read once with `--read`.
