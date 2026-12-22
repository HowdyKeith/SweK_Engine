# The new jet default's collisions with each other, at scale 2 (backlog `bomber-default-collisions`)

Keith, 2026-12-22: "lets do the next 3 rounds" (the third of three).

## What is known before this round

- **The jet default changed on 2026-12-22** (`docs/BOMBER-JET-DEFAULT.md`): the pitch gain and the level break. `bomber.html` flies the plain fight (`BF.build`, no line-up wrapper).
- **Jets hitting jets at scale 2** (LINE-UP arena, 32 seeds each):
  - 8, 8 and 2 jets per arm without spacing (`docs/BOMBER-SCALE2-RAMS.md`, `-SPACING.md`, `-LEVELBREAK.md`);
  - with spacing (the spacing round's aim parts: centre, left and right wing tips), 4 in one round and 10 in another.
- On 32 seeds these counts move too much to read.
- Nothing has been flown on the plain fight.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**Two arms, the plain fight** (`BF.build`, head-on, scale 2, `regular`, the jet class at **the default**, three fighters, the parts trigger, 300 s):
- **DEFAULT**
- **DEFAULT SPACED:** each fighter's aimPart set to `tools/ship/bomberFighterSpacing.mjs` AIM_PARTS before the fight

**The fights.** Fresh seeds **5701-5764 (64**, fresh in the bomber line), twice as many as before. 128 fights.

**Check, not a reading, the scale-2 rounds'.** The jet-bomber collision events recorded must equal the bombers rammed, within one, per arm. If not, the round is VOID.

**THE READINGS (fixed now), DEFAULT SPACED against DEFAULT on the same 64 seeds:**
1. **Jets on jets:** "**SPACING CUTS THE JET COLLISIONS**" if its jets in jet-jet collisions are at most half, and at least 6 fewer. "**NOT SHOWN**" otherwise.
2. **The rams:** "**SPACING CUTS THE RAMS**" if bombers rammed are at least 4 fewer. "**NOT SHOWN**" otherwise.
3. **Gunfire:** "**GUNFIRE WINS**" if at least 48 of 64 are shot down. "**NOT SHOWN**" otherwise.
4. **The cost:** "**IT COSTS THE KILL**" if bombers down in all are at least 10 fewer. "**NOT SHOWN**" otherwise.

**Also reported:** DEFAULT's own counts on 64 seeds (the size of the problem), rounds fired, and the median time to the bomber's loss.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, SPACING CUTS THE JET COLLISIONS | 40 |
| Reading 2, SPACING CUTS THE RAMS | 15 |
| Reading 3, GUNFIRE WINS | 75 |
| Reading 4, IT COSTS THE KILL | 25 |
| not VOID | 85 |

**What it will not say.** It covers scale 2, head-on, `regular` gunners, the default, and one spacing.

**Cost:** 128 fights. The tool will be `tools/ship/bomberDefaultCollisions.mjs`. Its output, `brain/rig-results/bomber-default-collisions.json`, is committed unread, then read once with `--read`.

## RESULT, read 2026-12-22 (the record was committed unread, then read once)

**Seen early, said again:** seed 15 (not a round seed) was flown while the tools were written. On it, the default lost all three jets to the gunners and left the bomber flying. That was said in the tools' commit.

**The check passed** (no bomber was rammed in either arm).

| arm (64 fights) | shot down | rammed | jets in jet-jet collisions | jets lost to the gunners (of 192) | rounds fired |
|---|---|---|---|---|---|
| DEFAULT | 16 | 0 | 10 | **134** | 3,002 |
| DEFAULT SPACED | 6 | 0 | 16 | **158** | 1,986 |

**The readings:**
- Jets on jets NOT SHOWN: 16 against 10, more.
- Rams NOT SHOWN: 0 and 0.
- Gunfire NOT SHOWN: 6 of 64.
- **IT COSTS THE KILL:** 16 down to 6.
- Not VOID.

**Expectations:**
- Came true: reading 4 (weight 25); not VOID (85).
- Did not: reading 1 (40), reading 2 (15), reading 3 (75).

**What it shows, and it matters for `bomber.html`, said plainly:**
- **On the plain fight at scale 2, the default jet loses.**
  - It brought down 16 of 64 bombers, all by gunfire, with no ram.
  - The gunners took 134 of its 192 jets.
- Scale 2 is the bomber's default scale (`physics/mechanics/bomber.mjs` DEFAULT_SCALE), so **this is what the page's new "jet" choice shows by default.**
- **The rounds behind the default change flew the LINE-UP-150 arena,** the line-up re-attack and the slide. There at scale 2 the same jet brought down 30 of 32 and lost none. On the plain fight it has neither, and it stays under the gunners.
- **Spacing makes it worse here:** 6 bombers down and 158 jets lost.
- The jet-jet collisions are 10 of 192 jets without spacing.

**Not measured, said plainly:**
- The old jet on the plain fight at scale 2 with `regular` gunners. The green round has it with `green`: 21 down, 17 by ram, 29 jets lost.
- Whether the page should fly the line-up wrapper for jets, or a larger scale. Both are decisions for Keith.
