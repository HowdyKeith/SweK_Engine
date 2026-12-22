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

## RESULT, read 2026-12-22 (the record was committed unread, then read once)

**Seen early, said again:** seed 15 (not a round seed) was flown while the tools were written. That was said in the tools' commit.

**The check passed in every arm** (no bomber was rammed on the beam).

| arm | shot down | rammed | jets lost to the gunners (of 96) | jets collided | rounds fired | median time to the bomber's loss |
|---|---|---|---|---|---|---|
| OLD-S2 | 0 | 0 | 96 | 0 | 12 | -- |
| NEW-S2 | 0 | 0 | 92 | 4 | 16 | -- |
| OLD-S4 | 5 | 0 | 87 | 4 | 504 | 120 s |
| NEW-S4 | **27** | 0 | **56** | 4 | 1,859 | 121 s |

**The readings:**
- **S2:** rams NOT SHOWN, gunfire NOT SHOWN (0), cost NOT SHOWN, gunners NOT SHOWN. At scale 2 on the beam both jets lose every fight.
- **S4:** rams NOT SHOWN (0 against 0); **GUNFIRE WINS** (27 against 5); cost NOT SHOWN; gunners NOT SHOWN (56 against 87: 31 fewer, not more).
- Not VOID.

**Expectations:**
- Came true: S4 reading 2 (weight 15); not VOID (85).
- Did not: every other expectation (S2: 20, 15, 20, 25; S4: 20, 20, 25). The 15 on S4 gunfire was a large miss the other way: the new jet won on the beam at scale 4.

**What it shows.**
- **At scale 4 on the beam, the new default brings down 27 of 32 where the old jet brought down 5,** and loses 56 jets of 96 against 87. That is still a heavy cost, but the first beam result in this tree with the bombers coming down.
- **At scale 2 on the beam, nothing changes:** every bomber flies on, and the gunners take 92-96 of 96 jets.
