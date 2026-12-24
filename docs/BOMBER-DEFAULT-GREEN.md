# The new jet default against green gunners (backlog `bomber-default-green`)

Keith, 2026-12-22: "lets do the next 3 rounds" (the first of three).

## What is known before this round

- **The jet default changed on 2026-12-22** (`docs/BOMBER-JET-DEFAULT.md`). `brain/bomberFight.mjs`'s jet class flies:
  - the pitch gain (`jetBomberPilot`, kVsPitch 0.36);
  - the level break (GUIDE_JET_BOMBER, levelBand 3).
- `jet: "fighting"` is the old jet.
- **The evidence behind the change came from the LINE-UP-150 arena** (`tools/ship/bomberReattackLineup.mjs`: the line-up re-attack wrapper and the slide). `bomber.html` flies the **plain** fight: `BF.build`, with no wrapper.
  - These rounds fly the plain fight, as the page does, at 300 s.
  - Nothing has been flown on the plain fight with the new default.
- **`green` gunners** (`brain/bomberFight.mjs` GUNNERS) are the worst preset. The trainer page's own stern fights lose bombers only to them.
- No jet fight has been flown against `green` gunners.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**Four arms, the plain fight** (`BF.build`, head-on, the jet class, three fighters, the parts trigger, 300 s), `green` gunners:
- **OLD-S2:** scale 2, `jet: "fighting"`
- **NEW-S2:** scale 2, the default
- **OLD-S4:** scale 4, `jet: "fighting"`
- **NEW-S4:** scale 4, the default

**The fights.** Fresh seeds 5501-5532 (32, fresh in the bomber line). 128 fights.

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
| reading 1, THE NEW JET RAMS LESS | 30 | 50 |
| reading 2, GUNFIRE WINS | 80 | 80 |
| reading 3, IT COSTS THE KILL | 10 | 10 |
| reading 4, THE GUNNERS TAKE MORE JETS | 5 | 5 |
| not VOID | 85 | |

**What it will not say.** It covers head-on and two scales; the default is already changed.

**Cost:** 128 fights. The tool will be `tools/ship/bomberDefaultGreen.mjs`. Its output, `brain/rig-results/bomber-default-green.json`, is committed unread, then read once with `--read`.

## RESULT, read 2026-12-22 (the record was committed unread, then read once)

**Seen early, said again:** seed 15 (not a round seed) was flown while the tools were written. Head-on on that seed, `green` gunners changed nothing. That was said in the tools' commit.

**The check passed in every arm.**

| arm | shot down | rammed | down in all | jets lost to the gunners (of 96) | jets in jet-jet collisions | rounds fired |
|---|---|---|---|---|---|---|
| OLD-S2 | 4 | 17 | 21 | 29 | 2 | 1,450 |
| NEW-S2 | 5 | **0** | 5 | **40** | 16 | 1,358 |
| OLD-S4 | 8 | 20 | 28 | 15 | 6 | 1,456 |
| NEW-S4 | **26** | **6** | 32 | **0** | 0 | 2,075 |

**The readings:**
- **S2:** THE NEW JET RAMS LESS (17 to 0); gunfire NOT SHOWN (5); **IT COSTS THE KILL** (21 to 5); the gunners NOT SHOWN (40 against 29: 11 more, short of 12).
- **S4:** THE NEW JET RAMS LESS (20 to 6); **GUNFIRE WINS** (26); cost NOT SHOWN (32 against 28); gunners NOT SHOWN (0 against 15).
- Not VOID.

**Expectations:**
- Came true: S2 reading 1 (weight 30) and reading 3 (10); S4 reading 1 (50) and reading 2 (80); not VOID (85).
- Did not: S2 reading 2 (80) and reading 4 (5); S4 reading 3 (10) and reading 4 (5).

**What it shows.**
- **At scale 4, on the plain fight against `green` gunners, the new default is far better than the old jet:**
  - 26 shot down and 6 rams, against 8 and 20;
  - no jet lost, against 15.
- **At scale 2 it is not.** Both jets do badly on the plain fight: the old brings 21 bombers down, 17 of them by ram, and the new 5. The new jet takes the rams out, and the kills go with them. The gunners took 40 jets of 96.
- `docs/BOMBER-DEFAULT-COLLISIONS.md` found the same at scale 2 with `regular` gunners.
