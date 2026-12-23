# A first attack that is not head-on, at scale 4 (backlog `bomber-scale4-direction`)

Keith, 2026-12-22: "Try a non head-on attack", after `docs/BOMBER-SCALE4-HIGHFIRST.md`.

## What is known before this round

- **Ten scale-4 head-on rounds:**
  - Every rule that keeps a sharp-gains jet out of the bomber fires a first pass of about 130 to 320 rounds, against BASE's 1,250 to 1,430.
  - Its kills come from the re-attacks.
  - BASE's first pass fires and hits, and rams 7 to 14 of 32.
  - With the gun fixed along the path, clearing a 10 m hull and pointing at it from 300 m head-on has looked like one trade.
- **`brain/bomberFight.mjs` scenario has three starting kinds**, scaled by the fighter class's distance:
  - **stern:** 400-600 behind the bomber, within 120 of its track, the bomber's heading;
  - **beam:** 500-700 to one side, 0-200 behind, heading at the bomber;
  - **head-on:** 900-1,100 ahead, the reciprocal.
- **The line-up re-attack** (`tools/ship/bomberReattackLineup.mjs` lineupPilot) extends, then lines up on the bomber's reciprocal. So every RE-attack is head-on whatever the first was.
- **The slide** (`tools/ship/bomberJetSlide.mjs`) aims 40 m to one side inside 350 m while closing. It is in every arm here, as it was in the series.
- **At scale 2 with trainers** (`docs/BOMBER-ATTACK-DIRECTION.md`), the gunners shot down 80 of 96 trainers astern and all 96 on the beam. Head-on lost 52. Jets at scale 4 have not been flown from the stern or the beam.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**The only change is the scenario kind the fight is built from.** The line-up arena takes it as an option; its default stays head-on, so every earlier round is unchanged. Everything else is the sharp round's arena: LINE-UP-150 at scale 4, the slide, gunners FIRING `regular`, the jet class, the parts trigger, three fighters, 300 s.

**Four arms:**
- **BASE:** head-on, the fighting gains (the sharp round's BASE)
- **STERN:** the stern start, the fighting gains
- **BEAM:** the beam start, the fighting gains
- **STERN SHARP:** the stern start, the sharp gains (kAltVs 1.0, kVsPitch 0.36)

**The fights.** Fresh seeds 4201-4232 (32, fresh in the bomber line). 128 fights.

**Checks, not readings, per treatment arm, the scale-4 ram round's.** If either fails, that arm is VOID.
1. At least half the jets that leave begin a second attack.
2. At least half the hand-backs line up.

**THE READINGS (fixed now), each treatment against BASE on the same seeds:**
1. **The rams:** "**IT TAKES OUT THE RAMS**" if bombers rammed are at least 6 fewer than BASE's. "**NOT SHOWN**" otherwise.
2. **Gunfire:** "**GUNFIRE STILL WINS**" if at least 24 of 32 are shot down. "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS THE KILL**" if bombers down in all are at least 6 fewer than BASE's. "**NOT SHOWN**" otherwise.
4. **The first pass:** "**THE FIRST PASS FIRES**" if its first-attack rounds fired are at least half of BASE's. "**NOT SHOWN**" otherwise.
5. **The gunners:** "**THE GUNNERS TAKE THE JETS**" if jets lost to the gunners are at least 12 more than BASE's (of 96). "**NOT SHOWN**" otherwise.

**Also reported:** first-pass and re-attack rounds fired and hit, and jets on the ground.

**Expectations (written first):**

| expectation | weight |
|---|---|
| STERN: reading 1, IT TAKES OUT THE RAMS | 40 |
| STERN: reading 2, GUNFIRE STILL WINS | 35 |
| STERN: reading 3, IT COSTS THE KILL | 30 |
| STERN: reading 4, THE FIRST PASS FIRES | 60 |
| STERN: reading 5, THE GUNNERS TAKE THE JETS | 50 |
| BEAM: reading 1, IT TAKES OUT THE RAMS | 50 |
| BEAM: reading 2, GUNFIRE STILL WINS | 20 |
| BEAM: reading 3, IT COSTS THE KILL | 50 |
| BEAM: reading 4, THE FIRST PASS FIRES | 30 |
| BEAM: reading 5, THE GUNNERS TAKE THE JETS | 50 |
| STERN SHARP: reading 1, IT TAKES OUT THE RAMS | 45 |
| STERN SHARP: reading 2, GUNFIRE STILL WINS | 35 |
| STERN SHARP: reading 3, IT COSTS THE KILL | 30 |
| STERN SHARP: reading 4, THE FIRST PASS FIRES | 55 |
| STERN SHARP: reading 5, THE GUNNERS TAKE THE JETS | 50 |
| No arm VOID | 70 |

The reason, written first:
- From astern, the closing speed is the difference of the two speeds, not their sum. The fixed gun has seconds on the bomber rather than one, but the tail gunner has the same seconds on the jet.
- The beam is a crossing shot, which the trainers never made.
- These are guesses.

**What it will not say.**
- It covers scale 4, `regular` gunners, the jet class, and one starting geometry per kind.
- The re-attacks stay head-on.
- It changes no default.

**Cost:** 128 fights, about a minute and a half. The tool will be `tools/ship/bomberScale4Direction.mjs`. Its output, `brain/rig-results/bomber-scale4-direction.json`, is committed unread, then read once with `--read`.

## RESULT, read 2026-12-22 (the record was committed unread, then read once)

**Seen early, said again:** seed 15 (not a round seed) was flown while the tool was written. STERN shot the bomber down on its first attack (68 rounds); BEAM lost all three jets without firing; STERN SHARP shot it down and lost one jet. That was said in the tools' commit before the round was flown.

| arm | shot down | rammed | first attack: fired / hit | re-attack fired | jets that left | jets lost to the gunners (of 96) | checks |
|---|---|---|---|---|---|---|---|
| BASE (head-on) | 18 | 12 | 1,305 / 1,257 | 377 | 34 | 0 | -- |
| STERN | **32** | **0** | 2,293 / 1,927 | 0 | **0** | 10 | **fail: VOID** |
| BEAM | 0 | 0 | 199 / 199 | 162 | 6 | **88** | both pass |
| STERN SHARP | 10 | 0 | 1,407 / 1,348 | 0 | **0** | **73** | **fail: VOID** |

**STERN and STERN SHARP are VOID.** No jet in either arm ever left the bomber, so no jet began a second attack and there were no hand-backs. The scale-4 ram round's checks were written for head-on passes that end and come round again. A stern attack that stays behind the bomber until the fight ends cannot pass them. That flaw is in this registration, not the fight. Readings are not changed after a read, so both arms stay VOID.

**The readings:**
- **BEAM:** IT TAKES OUT THE RAMS (12 to 0); gunfire NOT SHOWN (0); IT COSTS THE KILL (30 to 0); first pass NOT SHOWN (199 against 1,305); **THE GUNNERS TAKE THE JETS (88 of 96, against 0)**.
- **STERN, STERN SHARP:** VOID.

**Expectations:**
- Came true: BEAM readings 1 (weight 50), 3 (50) and 5 (50).
- Did not: BEAM readings 2 (20) and 4 (30); no VOID (70).
- Every STERN and STERN SHARP expectation is unread.

**Seen in the VOID arms, said plainly and not readings:**
- **STERN** (the fighting gains, from astern) brought down **all 32 bombers by gunfire with no ram**, firing 2,293 first-attack rounds. It lost 10 of 96 jets to the gunners.
- **STERN SHARP** brought down 10 and lost **73 jets**. Why the sharp gains fare so much worse astern is not measured.

**What it shows.**
- **The beam is the trainers' result again:** the gunners took 88 of 96 jets, and no bomber came down.
- The stern numbers would answer the question this series has asked, all kills and no rams, if they could be read. They cannot, because of how the checks were written.

**What a re-run needs, registered first on fresh seeds:** checks that fit a stern attack. For example, that the fight runs its course and that the jets reach gun range, not that they leave and come round again.
