# Whether the angle-of-attack trim puts the nose low in a bank (backlog `bomber-bank-trim`)

Keith, 2026-12-22: "lets do the next round", after `docs/BOMBER-FLOOR-CHECK.md` and the 250 m floor default.

## What is known before this round

- **At scale 2, with the 250 m floor** (`docs/BOMBER-FLOOR-CHECK.md`, FLOOR arms; now the default):
  - from behind: 30 of 32 bombers down, and the nose sits slightly low (-0.0037 rad);
  - beam: 2 of 32 down, 93 of 96 jets lost; the nose sits low (-0.0123), with the trigger on 4% of closing in-range ticks;
  - head-on: 24 of 32 down; the nose sits low (-0.0112).
- **Read from the code, not flown:**
  - The jet guide has `alphaTrim` on (`brain/dogfightTask.mjs` pursuit). It lowers the altitude ask by range x (angle of attack + the gun's boresight, -0.012 rad on JET_GUN).
  - That offset lies along the aircraft's lift direction. With the wings level it is vertical. In a bank of angle phi only cos(phi) of it is vertical, but the trim lowers the ask by all of it.
  - A turning jet pulls a higher angle of attack, so the trim would lower the ask too far: nose low, most on attacks that turn the most.
- No fight has been flown on this idea, and no seed of this round has been looked at.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**One code change, off by default.** `pursuit` gets a guide option `alphaTrimBank`. When it is true, the trim is multiplied by cos(bank) (`F.attitude(me).bank`). No guide sets it, so every fight outside this round's BANK arms is unchanged.

**Four arms.** All use `tools/ship/bomberDefaultFights.mjs`'s plain fight at **scale 2**: the jet default (`pitch-level-floor`), `regular` gunners, three fighters, 300 s.
- **BEAM-BASE** and **HEAD-BASE:** beam and head-on starts, as they are.
- **BEAM-BANK** and **HEAD-BANK:** the same, with every jet's guide given `alphaTrimBank: true`. Nothing else changes.

**The fights.** Fresh seeds 6501-6532 (32, fresh in the bomber line). 128 fights.

**What is recorded,** on the stern rounds' ticks (a jet and the bomber fly, the jet has rounds, is in its trigger range and is closing; before the step):
- noseOf's signed pitch error;
- whether the trigger would fire;
- the jet's bank (`F.attitude`).

Per fight: the bomber's status, and each jet's end status.

**Check, not a reading, the stern rounds'.** At least **99%** of recorded ticks per arm must agree with the arena's own trigger (`craft.last.fire || craft.last.held`). If not, the round is VOID.

**Banked and level ticks:** a tick is *banked* if |bank| is at least 0.5 rad, and *level* if |bank| is at most 0.2 rad. Beam and head-on are pooled for readings 1 and 2.

**THE READINGS (fixed now):**
1. **In BASE:** "**THE NOSE SITS LOW WHEN BANKED**" if both of these hold. "**NOT SHOWN**" otherwise.
   - The median signed pitch error on banked ticks is -0.006 rad or lower.
   - On level ticks it is at most half that size, either way.
2. **The trim:** "**THE BANK TRIM LIFTS THE NOSE**" if BANK's median signed pitch error on banked ticks is at most half the size of BASE's, and BASE's is below 0. "**NOT SHOWN**" otherwise.
3. **The bombers:** "**MORE BOMBERS GO DOWN**" if the BANK arms down at least 4 more of their 64 bombers than the BASE arms. "**NOT SHOWN**" otherwise.
4. **The cost:** "**THE BANK TRIM COSTS JETS**" if the BANK arms lose at least 5 more of their 192 jets than the BASE arms. "**NOT SHOWN**" otherwise.

**Also reported, per arm:**
- bombers down and jets lost, by how;
- the share of ticks that are banked;
- the median signed and absolute pitch error, all ticks and banked;
- the trigger ticks.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THE NOSE SITS LOW WHEN BANKED | 60 |
| Reading 2, THE BANK TRIM LIFTS THE NOSE | 55 |
| Reading 3, MORE BOMBERS GO DOWN | 40 |
| Reading 4, THE BANK TRIM COSTS JETS | 20 |
| Not VOID | 85 |

**What it will not say.**
- It does not test the trim's horizontal part. In a bank, sin(phi) of the offset is sideways, and nothing aims it.
- If reading 2 is shown and reading 3 is not, the beam's losses have another cause. This round does not look for it.
- It covers scale 2, `regular` gunners and the default jet.

**Cost:** 128 fights. The tool will be `tools/ship/bomberBankTrim.mjs`. Its output, `brain/rig-results/bomber-bank-trim.json`, is committed unread, then read once with `--read`.
