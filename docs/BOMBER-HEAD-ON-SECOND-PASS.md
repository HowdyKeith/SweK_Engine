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
