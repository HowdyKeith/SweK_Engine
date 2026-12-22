# Whether a looser trigger wins the scale-2 beam (backlog `bomber-beam-trigger`)

Keith, 2026-12-22: "Register trigger round", after `docs/BOMBER-BEAM-SIZE.md`.

## What is known before this round

- **The scale-2 beam is lost on the size of the bomber's hit spheres** (`docs/BOMBER-BEAM-SIZE.md`). At 53.0 m/s and 750 m:
  - a scale-2 bomber downs 0 of 32;
  - the same bomber with scale-3 spheres (radii and centres x 1.5) downs 26;
  - the gun seats change nothing.
- **A bigger sphere does two things,** and the size round did not separate them:
  - the jets' parts trigger fires when the predicted miss of some part is within `fireTolerance` x that part's radius (`brain/dogfightTask.mjs` fireControlParts; the jet guide's `fireTolerance` is 1);
  - the rounds hit a bigger target.
- **A trigger tolerance of 1.5** on scale-2 spheres fires at the same misses as 1 on scale-3 spheres, but the rounds still hit the scale-2 spheres.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No code change.** `fireTolerance` is a guide field. Nine arms on the beam fight as `tools/ship/bomberBeamSize.mjs` builds it: the jet default, `regular` gunners, three fighters, 300 s.

- **The diagnostic, at 53.0 m/s and 750 m** (the size round's conditions), beam start:
  - **HIGH-BASE:** scale 2.
  - **HIGH-LOOSE:** scale 2, every jet's guide `fireTolerance` 1.5.
  - **HIGH-PARTS:** scale 2 with scale-3 hit spheres (the size round's PARTS).
- **The default fight** (scale 2 as it is: 43.3 m/s, 500 m), starts `beam`, `stern` and `head-on`, each:
  - **BASE:** as it is.
  - **LOOSE:** every jet's guide `fireTolerance` 1.5. Nothing else changes.

**The fights.** Fresh seeds 7301-7332 (32, fresh in the bomber line). 288 fights.

**What is recorded, per fight:**
- the bomber's end (with the unflyable-arm rule of the height round: 4 or more `touchdown` or `crashed` makes an arm unflyable, and a reading that uses it "**VOID (UNFLYABLE)**");
- each jet's end;
- the rounds each jet fired.

**THE READINGS (fixed now):**
1. **The trigger:** "**THE TRIGGER IS IT**" if HIGH-LOOSE downs at least 8 more of its 32 bombers than HIGH-BASE. "**NOT SHOWN**" otherwise.
2. **All of it:** "**THE TRIGGER IS ALL OF IT**" if both of these hold. "**NOT SHOWN**" otherwise.
   - HIGH-PARTS downs at least 8 more than HIGH-BASE.
   - HIGH-LOOSE downs within 4 of HIGH-PARTS.
3. **The default beam:** "**THE DEFAULT BEAM WINS MORE**" if the default beam's LOOSE downs at least 8 more than its BASE. "**NOT SHOWN**" otherwise.
4. **The other starts:** "**NO OTHER START IS WORSE**" if, from behind and head-on in the default fight, LOOSE downs no more than 2 fewer than BASE in each. "**NOT SHOWN**" otherwise.
5. **The cost:** "**THE LOOSE TRIGGER COSTS JETS**" if, over the default fight's three starts, LOOSE loses at least 10 more jets than BASE. "**NOT SHOWN**" otherwise.

**What the readings mean for the default (written now):** if readings 3 and 4 are shown and reading 5 is not, the evidence supports a trigger tolerance of 1.5 for the bomber fight's jets. Changing the default is Keith's call, and this round does not make it.

**Also reported, per arm:**
- bombers down and their ends;
- jets lost, by how;
- the median rounds fired per jet.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THE TRIGGER IS IT | 60 |
| Reading 2, THE TRIGGER IS ALL OF IT | 35 |
| Reading 3, THE DEFAULT BEAM WINS MORE | 50 |
| Reading 4, NO OTHER START IS WORSE | 70 |
| Reading 5, THE LOOSE TRIGGER COSTS JETS | 15 |

**What it will not say.**
- It tests one tolerance (1.5). It does not search for the best tolerance.
- A looser trigger fires more rounds that miss. The rounds fired are reported, but running out of ammunition is not a reading.
- It covers `regular` gunners, the plain fight and the jet default.

**Cost:** 288 fights. The tool will be `tools/ship/bomberBeamTrigger.mjs`. Its output, `brain/rig-results/bomber-beam-trigger.json`, is committed unread, then read once with `--read`.

## RESULT (read 2026-12-22)

**Valid, and no arm was unflyable.** The tools and gate went in as `d55d7a6`. The record went in unread as `ebe5d85`, then I read it once.

| arm | bombers down | jets lost (of 96) | median rounds fired per jet |
|---|---|---|---|
| HIGH-BASE (beam, 53.0 m/s, 750 m) | 0 | 96 | 0 |
| HIGH-LOOSE (the same, trigger 1.5) | **0** | 96 | **30** |
| HIGH-PARTS (the same, scale-3 spheres) | **26** | 46 | 0 |
| default beam, BASE | 1 | 93 | 0 |
| default beam, LOOSE | **1** | 93 | **60** |
| default stern, BASE / LOOSE | 30 / 31 | 11 / 10 | 22 / 37 |
| default head-on, BASE / LOOSE | 24 / 24 | 57 / 56 | 18 / 26.5 |

**Readings:**
1. **NOT SHOWN.** The loose trigger downs no more bombers at 53.0 m/s and 750 m: 0 against 0.
2. **NOT SHOWN.** Scale-3 spheres won (26 against 0), but the loose trigger stayed 26 short of them.
3. **NOT SHOWN.** The default beam is unchanged: 1 against 1.
4. **NO OTHER START IS WORSE.** From behind 31 against 30; head-on 24 against 24.
5. **NOT SHOWN.** The loose trigger lost 2 fewer jets over the three starts.

**What it means for the default (as written before the round):** reading 3 is not shown, so the evidence does not support a looser trigger. The default is unchanged.

**Said plainly:**
- **The trigger is not it.** With a 1.5-radius tolerance the beam jets fire a median 30-60 rounds each, where they fired none, and down no more bombers. The rounds miss the scale-2 spheres.
- **So the bigger spheres win by being hit, not by firing the trigger.** The scale-2 B-29's hit spheres are too small for the jets' rounds to land on from the beam, at the ranges and angles they shoot from.
- **The HIGH-PARTS jets fire a median of 0 rounds and still down 26 bombers.** So in most fights a minority of jets do the killing. Which jets, and from where, was not measured.
- **What is left to change, if the scale-2 beam is to be won:** the spheres themselves (the B-29's hit model at scale 2), or the jets' gun (round spread, rate, or hit radius). Either changes the game more than a guide number, and either is Keith's call.
- **Seed 15 was seen before the round,** while writing the tool, and is pinned in the gate. It is not a round seed.
