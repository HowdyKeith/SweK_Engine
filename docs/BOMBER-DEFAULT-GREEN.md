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
