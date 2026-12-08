# The head-on trainers' second pass (backlog `bomber-head-on-second-pass`)

Keith, 2026-12-08: "turn on the parts trigger by default, then do 1"; "Start round 1".

## What is known before this round

- `docs/BOMBER-ATTACK-DIRECTION.md` RESULT (seeds 401-432): HEAD-ON lost 52 of 96 trainers to the gunners against STERN's 80, and had a hit in 6 of 32 fights against STERN's 5.
  - 40 HEAD-ON trainers were still flying at 90 s, within 600 m of the bomber for a median of 13.6 s, and only 1 of them fired.
  - With the gunners silent, the same 6 fights had the same 52 hits. The one pass is the limit.
  - "No trainer came back for a second pass within the fight's 90 s."
- The parts trigger has been the bomber fight's default since `2ddd09972` (Keith, 2026-12-08). This round flies it as the default; the attack-direction round flew the same trigger by name.

## A CORRECTION TO THE BACKLOG'S PREMISE, FOUND BEFORE REGISTERING (by reading the code, not by flying)

The backlog said: "head-on trainers make one pass and leave", and asked for ONE change: "the trainers turn back after the pass".

**They already turn back.** In `brain/dogfightArena.mjs` a hunting fighter steers every tick by `dogfightTask.pursuit()` toward its nearest enemy still flying. The pursuit breaks away only inside 140 m while closing fast, and resumes as the range opens. At long range it asks for `speedLimits[1]` = 52 m/s, the trainer's top speed (52.8 m/s level). So after a head-on pass a trainer turns round and chases at full speed. No rule stops it.

**What it cannot do in 90 s is catch up.**
- The pass closes at the two speeds added, about 90 m/s.
- The turn back takes the trainer about 40 s at the guidance's bank. The bomber flies on at 43.3 m/s meanwhile.
- Behind it, the trainer closes at only about 52 - 43.3 = 9 m/s.

So a turn-back trainer is a stern attacker that arrives late. A second HEAD-ON pass would need the trainer to get back ahead of a bomber it overtakes at 9 m/s. In any fight length worth flying, it cannot. This is arithmetic on numbers already in the code, said plainly; this round does not test it.

So the change this round can make is TIME: let the fight run long enough for the turn back that is already flown to arrive.

## REGISTERED 2026-12-08, before its code and before any fight is flown

**THE ONE CHANGE: the fight's length, 90 s to 300 s** (`bomberFight.build`'s `seconds`).
- The guidance, the pilots, the trigger and the placement are untouched.
- 300 s is chosen, not fitted. It is about two turn-backs and chases by the arithmetic above, and it is not tuned to any fight.

**Everything else is the default fight:**
- HEAD-ON as `bomberFight` places it (900-1,100 m ahead, the reciprocal heading), the trainer class, the bomber at scale 2, three fighters.
- The `regular` gunners, hold-fire on, and the parts trigger (now the default).

**The fights.** Fresh seeds 501-532 (32). The bomber rounds so far used 1-5, 101-108, 201-216, 301-316 and 401-432.

**Four arms over the same 32 seeds, 128 fights:**
- HEAD-ON 90 s, gunners firing
- HEAD-ON 300 s, gunners firing
- the same two with the gunners SILENT (the bomber's seats never fire)

**A check, not a reading.** The fight is deterministic. The 300 s fight at 90 s must be the 90 s fight's end, to the number: the same fighters down, the same hits, the same rounds fired. The tool records the long fight at t = 90 s and compares. If they differ, the round is void and says so.

**Reported per arm:**
- fights with a hit on the bomber (of 32), rounds hit / fired, bombers down
- fighters lost to the gunners, to collisions and to the ground; fighters still flying at the end
- **RE-ENTRIES:** fighters that were within 600 m of the bomber, went beyond 600 m, and came back within 600 m. Also how soon after leaving, as the median seconds.
- hits landed after t = 90 s

**THE READINGS (fixed now), gunners firing, HEAD-ON 300 s against HEAD-ON 90 s on the same seeds:**
1. **The turn back:** "**THEY COME BACK**" if at least half of the trainers still flying at 90 s re-enter 600 m before 300 s; "**NOT SHOWN**" otherwise.
2. **The bomber:** "**THE SECOND PASS HURTS THE BOMBER**" if the 300 s arm has a hit in at least 6 more of 32 fights than the 90 s arm (the attack-direction round's bar); "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS THE TRAINERS**" if the 300 s arm loses at least 8 more of 96 trainers to the gunners than the 90 s arm (the attack-direction round's bar); "**NOT SHOWN**" otherwise.
4. **Reported beside them, no reading:** the SILENT arms. They separate what the second pass could do with no one shooting back from what the gunners stop.

**Expectations (written first):**
- Reading 1, THEY COME BACK: 75.
- Reading 2, THE SECOND PASS HURTS THE BOMBER: 30. The second pass is a stern attack, and stern lost 80 of 96 to these gunners and hit in 5 of 32.
- Reading 3, IT COSTS THE TRAINERS: 70.
- SILENT HEAD-ON 300 s downs more bombers than SILENT HEAD-ON 90 s: 60. SILENT STERN downed all 32.

**What it will not say.** It covers the trainer class only, at scale 2, against `regular` gunners. A second HEAD-ON pass is not tested, for the reason above. And a longer fight is not a better tactic: if the trainers come back, they come back as stern attackers.

**Cost:** 128 fights. The longest arm is 300 s, so a few minutes on this box. The tool will be `tools/ship/bomberSecondPass.mjs`. Its output, `brain/rig-results/bomber-head-on-second-pass.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-08; `brain/rig-results/bomber-head-on-second-pass.json`, 128 fights, committed unread at `79dc975e9`, sha256 2b2bed5362d0f656..., then read once with `--read`)

**Seen before the read, said plainly:** while building the tool, a trial on seed 1, which is not a round seed, had one trainer come back and be shot down at 182 s. That was the only fight flown before the record.

**The determinism check holds.** Every 300 s fight at 90 s is its 90 s fight's end, to the number: 64 pairs, firing and silent. The round is not void.

| arm | fights with a hit | rounds hit / fired | bomber down | to the gunners | collided | still flying | flying at 90 s | came back within 600 m |
|---|---|---|---|---|---|---|---|---|
| HEAD-ON 90 s | 11/32 | 113/120 | 1 | 46 | 1 (bomber) | 49 | 49 | 0 |
| HEAD-ON 300 s | 11/32 | 113/120 | 1 | 95 | 1 (bomber) | 0 | 49 | **49** |
| SILENT 90 s | 11/32 | 113/122 | 1 | 0 | 2 (fighter), 1 (bomber) | 93 | 93 | 0 |
| SILENT 300 s | **32/32** | 1873/2225 | **32** | 0 | 18 (fighter), 1 (bomber) | 77 | 93 | 89 |

Hits after 90 s: none with the gunners firing; 1,760 with them silent. Nobody hit the ground.

**READING 1 (the turn back): THEY COME BACK.** All 49 trainers still flying at 90 s re-entered 600 m. They came back at a median of 135 s, after a median of 118 s out of reach.

**READING 2 (the bomber): NOT SHOWN.** It was 11 fights with a hit against 11; the bar was 6 more.

**READING 3 (the cost): IT COSTS THE TRAINERS.** 95 lost to the gunners against 46, so 49 more. The bar was 8.

**What the fights show.**
- **Every trainer that came back was shot down before it fired.** Not one round was fired after 90 s with the gunners firing. The 49 returners fell a median of 35 s after coming back within 600 m, at a median of 169 s.
- The second pass is the stern attack the registration predicted: a slow chase from behind, inside the tail and upper turrets' reach. These gunners stop it as they stopped STERN and BEAM in the attack-direction round. Every hit in the 300 s fights is a hit from the first, head-on pass.
- **With the gunners silent, the second pass brings down every bomber.** Down in 32 of 32 against 1 of 32 at 90 s, with 1,760 hits after 90 s. So nothing stops the returning trainers from shooting except the gunners. The longer fight also brought 16 more fighter-with-fighter collisions with no one shooting back.
- HEAD-ON had a hit in 11 of 32 fights on these seeds, against 6 of 32 on seeds 401-432. That gap is between seed sets, not arms; it is not a reading.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| Reading 1 THEY COME BACK | 75 | **came** (49 of 49) |
| Reading 2 THE SECOND PASS HURTS THE BOMBER | 30 | did not (11 against 11) |
| Reading 3 IT COSTS THE TRAINERS | 70 | **came** (95 against 46) |
| SILENT 300 s downs more bombers than SILENT 90 s | 60 | **came** (32 against 1) |

**What it does not say.**
- It covers the trainer class only, at scale 2, against `regular` gunners.
- A second HEAD-ON pass was not tested. The registration gives the reason: this trainer cannot get back ahead of the bomber.
- A different re-attack was not tested either: climbing above, or coming in from the side or low. Nothing here says the gunners stop those.
