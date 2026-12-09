# The jet comes round for another head-on pass (backlog `bomber-jet-reattack`)

Keith, 2026-12-09: "lets do the next round". This follows `docs/BOMBER-JET-SLIDE.md` and `docs/BOMBER-JET-SECOND-PASS.md`.

## What is known before this round

- **`docs/BOMBER-JET-SLIDE.md`:** steering to pass 40 m aside inside 350 m stops the head-on jet's rams (15 to 1) and keeps its gunfire (about 40 hits a fight on the first pass). But that is short of the bomber's 60 hit points, so only 5 of 32 bombers came down. With the bomber surviving, the jets came back 70 times, never fired, and lost 68 to the gunners.
- **`docs/BOMBER-JET-SECOND-PASS.md`:** the returning jet's stop is IN RANGE, GUN OFF (29 of 29).
  - It returns from behind the bomber. With the gunners silent, it circles in range with its gun pointing away and the range opening.
  - A reading of the code, not measured: the jet's turn radius at 140 m/s and its 1.1 rad bank limit is about v^2 / (g tan 1.1) = 1,000 m, wider than its 650 m trigger range.
- **The head-on pass is the one that fires.** At three times the bomber's speed (140-190 m/s against 43), a jet can get back in front of it: it gains about 147 m/s at its top speed.

## REGISTERED 2026-12-09, before its code and before any fight is flown

**THE ONE CHANGE: a RE-ATTACK RULE after each head-on pass.** It is stated, with chosen numbers, not fitted. Every arm also flies the slide round's SLIDE (imported, unchanged), so the rams stay off.

1. **ATTACK:** the jet flies its pursuit as built, with the slide inside 350 m. This is the first pass, and every later attack.
2. **EXTEND:** when it has left 600 m of the bomber after being within it, its target becomes a point **EXTEND_AHEAD = 3,500 m** ahead of the bomber along its track and **EXTEND_SIDE = 1,500 m** to the side the jet is on.
   - Heading: the bearing to that point. Airspeed: **190 m/s** (the jet guidance's top). Altitude: the bomber's.
   - It holds this until it is at least **TURN_IN = 3,000 m** ahead of the bomber along its track.
3. **TURN IN, ATTACK AGAIN:** it then flies its pursuit (with the slide) again, a new head-on pass, and so on.

1,500 m to the side keeps it well out of the turrets' reach (`docs/BOMBER-TURRET-REACH.md`: nothing killed beyond 400 m) while it overtakes. 3,000 m ahead leaves room for a 1,000 m-radius turn back. Applied by wrapping each jet's pilot. `brain/dogfightArena.mjs`, `dogfightTask.pursuit`, `GUIDE_JET` and the trigger are untouched.

**Two arms:** SLIDE (the slide round's JET-SLIDE, unchanged) and SLIDE+REATTACK, each with the gunners firing and SILENT.

**Everything else** is the slide round's: HEAD-ON, the jet class, the parts trigger, `regular` gunners, three fighters, scale 2, 300 s.

**The fights.** Fresh seeds 1901-1932 (32). Four arms, 128 fights.

**Checks, not readings:**
1. **The re-attack happens:** in SILENT SLIDE+REATTACK at least half of the jets that leave 600 m begin a second attack. If not, the arm is VOID.
2. **The rule flies:** in SILENT SLIDE+REATTACK fewer than a quarter of the jets end on the ground or in the bomber, or the arm is VOID.

**Reported per arm:**
- bombers shot down and rammed
- rounds hit / fired, and the rounds hit in a second or later attack
- jets lost to the gunners, collided and flying
- attacks per jet
- jets firing in a second or later attack

**THE READINGS (fixed now), gunners firing, SLIDE+REATTACK against SLIDE on the same seeds:**
1. **The bomber:** "**IT BRINGS THE BOMBER DOWN**" if at least 6 more of 32 bombers are SHOT DOWN; "**NOT SHOWN**" otherwise.
2. **The second pass:** "**ITS SECOND PASS FIRES**" if at least 10 jets fire in a second or later attack; "**NOT SHOWN**" otherwise.
3. **Survival:** "**IT LIVES LONGER**" if at least 8 fewer jets are lost to the gunners; "**NOT SHOWN**" otherwise.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, IT BRINGS THE BOMBER DOWN | 55 |
| Reading 2, ITS SECOND PASS FIRES | 65 |
| Reading 3, IT LIVES LONGER | 50 |
| Check 1, the re-attack happens | 80 |
| Check 2, the rule flies | 85 |

**What it will not say.**
- It covers head-on only, at scale 2, with `regular` gunners.
- It tests one extension (3,500 m ahead, 1,500 m aside).
- The bomber flies straight and level on its script. A bomber that turns toward the jets is not modelled.

**Cost:** 128 fights of up to 300 s, a minute. The tool will be `tools/ship/bomberJetReattack.mjs`. Its output, `brain/rig-results/bomber-jet-reattack.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-09; `brain/rig-results/bomber-jet-reattack.json`, 128 fights, committed unread at `e83866bda`, sha256 2c7b097bb1c613f3..., then read once with `--read`)

**Seen before the read, said plainly:** while building the tool, seeds 8 to 15 (none in the round's set). On seeds 11 and 15 the bomber survived the first pass, and the jets re-attacked three more times each without firing a round. On the others the bomber went down on the first pass. The gate pins seed 11. That early look suggested reading 2 would fail, and it did.

**Both checks pass:**
- check 1, the re-attack happens: 49 of 49 silent jets that left 600 m began a second attack
- check 2, the rule flies: 2 of 96 on the ground or in the bomber

| arm | rounds hit / fired | hits after a first re-attack began | bombers shot down | rammed | jets lost to the gunners | jets flying at the end | re-attacks begun | jets firing in a re-attack |
|---|---|---|---|---|---|---|---|---|
| SLIDE | 1544 / 1606 | - | 13 | 2 | **47** | 43 | - | - |
| SLIDE+REATTACK | 1544 / 1606 | **0** | 13 | 2 | **25** | 61 | 108 | **0** |
| SILENT SLIDE | 1544 / 1606 | - | 13 | 2 | 0 | 86 | - | - |
| SILENT SLIDE+REATTACK | 1544 / 1606 | 0 | 13 | 2 | 0 | 86 | 135 | 0 |

**A reporting note, said plainly:** the `--read` line's "attacks" (204 and 231) counts every jet's first attack. The re-attacks proper are 204 - 96 = 108 and 231 - 96 = 135, as in the table.

**READING 1 (the bomber): NOT SHOWN.** 13 against 13: no re-attack fired, so the bomber's outcomes are identical to SLIDE's, to the round.

**READING 2 (the second pass): NOT SHOWN.** 0 jets fired in a re-attack, of 108 re-attacks (135 silent).

**READING 3 (survival): IT LIVES LONGER.** 25 lost to the gunners against 47. Unlike the sync-dive round's, this is real: 61 jets are still flying at the end against 43, and collisions are 10 against 6.

**What the fights show.**
- **Extending wide saves the jets.** Flown out 1,500 m to the side and ahead, beyond the turrets' 400 m, the jets stop circling inside the gunners' reach. That circling cost the slide round 68 jets and this round's SLIDE 47.
- **But the re-attack head-on pass does not fire, and it is not the first pass.** The first head-on pass from the scripted start fires and lands about 48 hits a fight here (1,544 across 32). Every re-attack, from 3,000 m ahead and 1,500 m to the side, fired nothing.
  - Why is not measured. A reading of the geometry, not a finding: the re-attack comes in at about 27 degrees off the bomber's nose (atan(1,500 / 3,000)), with a long curving pursuit. The first pass starts within about 8 degrees of head-on (465 m aside at 3,100 m). The jet's pursuit and lead may never line its gun up on a crossing target before the slide or the break turns it.
    - **2026-12-09, later: REFUTED.** A re-attack turning in 5.7 degrees off the nose fired 0 of 102 too (`docs/BOMBER-REATTACK-STRAIGHT.md` RESULT). The recorder found the gun about 78 degrees off while in range (`docs/BOMBER-REATTACK-RECORD.md` RESULT).
- **As before, the gunners do not decide the bomber's fate:** the firing and SILENT arms are identical in hits and bombers down.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| Reading 1, IT BRINGS THE BOMBER DOWN | 55 | did not |
| Reading 2, ITS SECOND PASS FIRES | 65 | did not (0 of 108) |
| Reading 3, IT LIVES LONGER | 50 | **came** (25 against 47) |
| Check 1, the re-attack happens | 80 | **came** (49 of 49) |
| Check 2, the rule flies | 85 | **came** |

**What it does not say.**
- It covers head-on only, at scale 2, with `regular` gunners, and one extension.
- Next, not registered:
  - a re-attack that turns in from nearly dead ahead: a smaller side offset, or turning in farther out so it lines up straight
  - or the second-pass recorder run on the re-attacks, to measure why their trigger never fires, before changing the geometry
