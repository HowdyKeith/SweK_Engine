# The second pass from above or below (backlog `bomber-second-pass-angle`)

Keith, 2026-12-08: "Let's do that next round". This follows `docs/BOMBER-HEAD-ON-SECOND-PASS.md`: "A different re-attack was not tested either: climbing above, or coming in from the side or low."

## What is known before this round

- `docs/BOMBER-HEAD-ON-SECOND-PASS.md` RESULT (seeds 501-532, 300 s): every head-on trainer still flying at 90 s came back within 600 m (49 of 49), from behind. Every one was shot down before it fired: no round after 90 s, and 95 lost against 46 at 90 s. With the gunners silent, the second pass downed all 32 bombers.
- `docs/BOMBER-ATTACK-DIRECTION.md`: BEAM never fired either (80 lost to the gunners, 0 rounds); STERN fired a little (5 of 32 fights with a hit).
- **The gunners' arcs** (`physics/mechanics/bomber.mjs` SEATS_B29, read before registering):
  - The two upper turrets each see the upper hemisphere, and the two lower turrets the lower one.
  - The tail turret sees a cone of +-0.6 rad (34 degrees) about straight back.
  - So a trainer level behind the bomber is inside all five seats' reach: the tail's cone, and the four turrets at the edge of their hemispheres.
  - From more than 0.6 rad above (or below) the bomber's track, behind it, the tail cannot reach. Only the two upper (or the two lower) turrets can.
  - This is the arithmetic of the arcs, not a measurement. The round is what measures it.

## REGISTERED 2026-12-08, before its code and before any fight is flown

**THE ONE CHANGE, per arm: the height the second pass comes from.** It is a stated rule, chosen, not fitted.

**The rule.** A trainer's first pass is flown exactly as now. Once it has LEFT 600 m of the bomber after being within it (the second-pass round's re-entry rule), its chase is changed:
- Its pilot is asked for the bomber's altitude plus OFFSET, instead of the pursuit's altitude.
- This holds until its HORIZONTAL range to the bomber is under |OFFSET|. At that point it is at least 45 degrees above or below the bomber, outside the tail's cone.
- From then on it flies the pursuit unchanged, so it dives (or climbs) onto the bomber. The heading and airspeed the pursuit asks for are never touched.
- The rule is applied by wrapping the trainer's pilot. `brain/dogfightArena.mjs`, `dogfightTask.pursuit()` and the trigger are untouched.

**Three arms:**
- **BEHIND:** OFFSET 0, the rule never applied. This is the second-pass round's fight.
- **HIGH:** OFFSET +300 m (800 m against the bomber's 500).
- **LOW:** OFFSET -300 m (200 m; the guidance's floor is 120 m).

Each arm is flown with the gunners firing and SILENT.

**Everything else is the default fight**, as in the second-pass round:
- HEAD-ON as `bomberFight` places it, the trainer class, scale 2, three fighters.
- The `regular` gunners, hold-fire on, the parts trigger on.
- **400 s in every arm.** That is longer than the second-pass round's 300 s, because a 300 m climb costs a chasing trainer speed. It is the same length in every arm, so it is not the change between arms.

**The fights.** Fresh seeds 601-632 (32). The bomber rounds so far used 1-5, 101-108, 201-216, 301-316, 401-432 and 501-532. Six arms, 192 fights.

**A check, not a reading.** The rule changes nothing until a trainer first leaves 600 m. So each fighter's first-leave time must be the same in all three arms on a seed, to the number (firing arms with firing arms, silent with silent). If not, the round is void and says so.

**Reported per arm:**
- fights with a hit on the bomber (of 32), and fights with a hit AFTER a trainer's first leave (the second pass's hits)
- rounds hit / fired, and rounds fired on the second pass; bombers down
- fighters lost to the gunners, to collisions and to the ground; still flying at the end
- RETURNERS: trainers that left 600 m and later came back within it. How many of them fired on the second pass, and how many were lost to the gunners after coming back.

**THE READINGS (fixed now), gunners firing, HIGH and LOW each against BEHIND on the same seeds:**
1. **Guns in:** "**IT GETS TO FIRE**" if at least 10 more trainers fire at least one round on their second pass than in BEHIND; "**NOT SHOWN**" otherwise.
2. **The bomber:** "**IT HURTS THE BOMBER**" if at least 6 more of 32 fights have a second-pass hit than in BEHIND; "**NOT SHOWN**" otherwise.
3. **Survival:** "**IT LIVES LONGER**" if at least 8 fewer returners are lost to the gunners than in BEHIND; "**NOT SHOWN**" otherwise.
4. **Reported beside them, no reading:** the SILENT arms. They show whether a steep pass can hit at all with no one shooting back, so an approach that cannot aim is told from one the gunners stop.

**Expectations (written first):**

| expectation | HIGH | LOW |
|---|---|---|
| Reading 1, IT GETS TO FIRE | 55 | 50 |
| Reading 2, IT HURTS THE BOMBER | 35 | 30 |
| Reading 3, IT LIVES LONGER | 30 | 25 |

Also: SILENT HIGH downs at least 24 of 32 bombers, 50. LOW's floor leaves less room to pull out, so collisions with the ground are possible; that is reported, not read.

**What it will not say.**
- It covers the trainer class only, at scale 2, against `regular` gunners.
- Two heights are tested, not the best height, and the 45-degree release is chosen.
- No occlusion is modelled: a turret can shoot through its own bomber's wing. If the arcs are generous, the gunners are too.

**Cost:** 192 fights of up to 400 s, a minute or two on this box. The tool will be `tools/ship/bomberSecondPassAngle.mjs`. Its output, `brain/rig-results/bomber-second-pass-angle.json`, is committed unread, then read once with `--read`.
