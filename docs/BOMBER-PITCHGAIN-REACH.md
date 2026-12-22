# The pitch gain at other scales and against better gunners (backlog `bomber-pitchgain-reach`)

Keith, 2026-12-22: "lets do the next round", after `docs/BOMBER-SCALE4-PITCHGAIN2.md` and "Not yet" to changing the default.

## What is known before this round

- **The pitch-gain re-run** (4801-4832), head-on at scale 4, `regular` gunners. PITCH (AUTOPILOT_JET_FIGHT with kVsPitch 0.36, everything else unchanged):
  - brought down 32 of 32 by gunfire on the first pass;
  - no ram and no jet lost;
  - a median of 14 s, against BASE's 24 shot down and 7 rams.
- **Astern at scale 4** (`docs/BOMBER-SCALE4-STERNSWING.md`), STERN PITCH brought down 32 and lost 1 jet, against the fighting gains' 9.
- **Smaller scales:**
  - `docs/BOMBER-LINEUP150-SCALES.md` flew LINE-UP-150 at scales 2, 3 and 4 with the fighting gains.
  - `docs/BOMBER-SCALE-TODAY.md`: plain head-on jets win at every scale, but mostly by rams at 3 and 4.
- **`perfect` gunners** (`brain/bomberFight.mjs` GUNNERS): a 0.25 s delay and 0.012 rad of aim error, against `regular`'s 0.4 s and 0.03 rad.
- Nothing with the pitch gain has been flown at scales 2 or 3, or against `perfect` gunners.
- **Keith has not changed the default.** This round is evidence for that decision, not the decision.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**One new option, defaulting to every earlier round.** The line-up arena (`tools/ship/bomberReattackLineup.mjs` armArena) takes the gunners' preset as an option; its default stays `regular`.

**Three conditions, each flown with BASE (the fighting gains) and PITCH (kVsPitch 0.36 alone, the single-gain round's pilot)**, all head-on, LINE-UP-150, the slide, the jet class, the parts trigger, three fighters, 300 s:
- **S2:** scale **2**, `regular` gunners
- **S3:** scale **3**, `regular` gunners
- **S4P:** scale **4**, **`perfect`** gunners

**Six arms:** base-s2, pitch-s2, base-s3, pitch-s3, base-s4p, pitch-s4p.

**The fights.** Fresh seeds 4901-4932 (32, fresh in the bomber line). 192 fights.

**Check, not a reading, per PITCH arm, the stern re-run's.** At least half of the arm's 96 jets must fire at least one round in their first attack. If not, that arm is VOID. BASE arms are baselines and carry no check.

**THE READINGS (fixed now), each PITCH arm against the BASE arm of its own condition, the direction round's five:**
1. **The rams:** "**IT TAKES OUT THE RAMS**" if bombers rammed are at least 6 fewer than BASE's. "**NOT SHOWN**" otherwise. It cannot show where BASE rams fewer than 6.
2. **Gunfire:** "**GUNFIRE STILL WINS**" if at least 24 of 32 are shot down. "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS THE KILL**" if bombers down in all are at least 6 fewer than BASE's. "**NOT SHOWN**" otherwise.
4. **The first pass:** "**THE FIRST PASS FIRES**" if its first-attack rounds fired are at least half of BASE's. "**NOT SHOWN**" otherwise.
5. **The gunners:** "**THE GUNNERS TAKE THE JETS**" if jets lost to the gunners are at least 12 more than BASE's. "**NOT SHOWN**" otherwise.

**Also reported:**
- first-attack and re-attack rounds;
- jets that fired in their first attack;
- the median time to the bomber's loss.

**Expectations (written first):**

| expectation | S2 | S3 | S4P |
|---|---|---|---|
| reading 1, IT TAKES OUT THE RAMS | 20 | 50 | 55 |
| reading 2, GUNFIRE STILL WINS | 70 | 70 | 55 |
| reading 3, IT COSTS THE KILL | 15 | 15 | 25 |
| reading 4, THE FIRST PASS FIRES | 75 | 75 | 70 |
| reading 5, THE GUNNERS TAKE THE JETS | 10 | 10 | 35 |
| no PITCH arm VOID | 80 | | |

The reason, written first:
- At scale 2 the bomber is smaller and slower and BASE rams little, so reading 1 has little room.
- `perfect` gunners shoot sooner and straighter, so a pass that lasts longer costs more jets.
- These are guesses.

**What it will not say.**
- It covers head-on, LINE-UP-150, the jet class, and three conditions.
- It changes no default.

**Cost:** 192 fights, about two and a half minutes. The tool will be `tools/ship/bomberPitchGainReach.mjs`. Its output, `brain/rig-results/bomber-pitchgain-reach.json`, is committed unread, then read once with `--read`.

## RESULT, read 2026-12-22 (the record was committed unread, then read once)

**Seen early and found, said again:**
- Seed 15 (not a round seed) was flown while the tool was written. Every PITCH arm shot the bomber down.
- Head-on on that seed, `perfect` gunners changed nothing at scale 4. The option was shown to reach the seats astern, where `perfect` takes a jet `regular` does not.
- Both were said in the tools' commit before the round was flown.

**The checks passed:** 83, 93 and 93 of 96 PITCH jets fired in their first attack.

| condition | arm | shot down | rammed | first attack: fired / hit | jets lost to the gunners | jets collided | median time to the bomber's loss |
|---|---|---|---|---|---|---|---|
| S2 (scale 2, regular) | BASE | 24 | 5 | 1,619 / 1,570 | 0 | 15 | 181 s |
| | PITCH | 26 | **5** | 1,592 / 1,505 | 0 | 13 | **16 s** |
| S3 (scale 3, regular) | BASE | 29 | 3 | 1,424 / 1,385 | 0 | -- | 189 s |
| | PITCH | **32** | **0** | 2,110 / 1,895 | 0 | 0 | **15 s** |
| S4P (scale 4, perfect) | BASE | 22 | 8 | 1,381 / 1,320 | 0 | -- | 193 s |
| | PITCH | **32** | **0** | 2,129 / 1,897 | **0** | 2 | **14 s** |

**The readings:**
- **S2:** rams NOT SHOWN (5 and 5; BASE rammed under 6, so it could not show); GUNFIRE STILL WINS (26); cost NOT SHOWN; THE FIRST PASS FIRES; gunners NOT SHOWN.
- **S3:** rams NOT SHOWN (0 against BASE's 3, which could not show); GUNFIRE STILL WINS (32); cost NOT SHOWN; THE FIRST PASS FIRES; gunners NOT SHOWN.
- **S4P:** **IT TAKES OUT THE RAMS** (8 to 0); GUNFIRE STILL WINS (32); cost NOT SHOWN; THE FIRST PASS FIRES; gunners NOT SHOWN (0 jets lost against `perfect` gunners).
- No arm is VOID.

**Expectations:**
- Came true:
  - reading 2 in all three conditions (weights 70, 70, 55);
  - reading 4 in all three (75, 75, 70);
  - S4P reading 1 (55);
  - no VOID (80).
- Did not:
  - reading 1 at S2 (20) and S3 (50);
  - reading 3 anywhere (15, 15, 25);
  - reading 5 anywhere (10, 10, 35).
- The S4P gunners expectation (35) was wrong: `perfect` gunners took no PITCH jet.

**What it shows.**
- **At scales 3 and 4, against `regular` and `perfect` gunners, PITCH repeats the scale-4 result:**
  - every bomber by gunfire on the first pass;
  - no ram, no jet lost;
  - about 15 s into the fight, against BASE's three minutes.
- **At scale 2 it does not:**
  - PITCH rams 5 of 32, as BASE does, with 13 jets collided;
  - it brings bombers down sooner (16 s) but no more of them by gunfire than BASE.
- The scale-2 bomber is about half the span. The rams there are not the scale-4 kind this series studied, and the pitch gain does not remove them.
- **For the default decision:**
  - PITCH has done no worse than the fighting gains in any condition flown.
  - It does better at scales 3 and 4, head-on and astern.
  - At scale 2 it rams as often as the fighting gains do.

**Not measured, said plainly:**
- What the scale-2 rams are.
- Trainer-class fighters, `green` gunners, other attack directions at scales 2 and 3.

The default is not changed.
