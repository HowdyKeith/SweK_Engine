# Which of the three changes makes the page one-sided (backlog `bomber-page-parts`)

Keith, 2026-12-22: "lets do 1 through 5, as you suggested". This is round 4 of five.

## What is known before this round

- **The three decisions were flown only all together** (`docs/BOMBER-PAGE-CONFIRM.md`): NEW downed 118 of 128 bombers and OLD 85. 10 of NEW's bombers survived. Keith kept the page as is.
- **Not measured:** each change alone on the old page, and the new page without its radius.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**The fight.** The page's jet fight at scale 2, the jet default, 300 s, `regular` gunners, three fighters, starts `beam`, `stern`, `head-on` and `mixed`. Six arms each:
- **OLD:** `bomberRadiusScale` null, `JL.wrapJets`.
- **+RADIUS:** `bomberRadiusScale` 1.15, `JL.wrapJets`.
- **+NOSLIDE:** `bomberRadiusScale` null, the line-up without the slide on every jet (`JL.lineupPilot` alone).
- **+BEAMOFF:** `bomberRadiusScale` null, the line-up over the slide on every jet whose own start is not the beam, and none for a beam-start jet.
- **NEW-1.0:** `bomberRadiusScale` null, `JL.wrapPage` by each jet's start.
- **NEW:** no radius option (1.15x), `JL.wrapPage`. This is the page as built.

24 arms.

**Seeds and size.** Fresh seeds 8801-8832. 768 fights.

**What is recorded, per fight:** the bomber's end and each jet's end. The height round's unflyable-arm rule applies.

**Gains.** A change's gain is its arm's bombers downed over the four starts, minus OLD's. G is NEW's gain.

**THE READINGS (fixed now):**
1. "**ONE CHANGE CARRIES IT: <change>**" if the largest of the three single gains (+RADIUS, +NOSLIDE, +BEAMOFF) is at least G/2. It names that change. "**NO ONE CHANGE CARRIES IT**" otherwise. VOID if G <= 0.
2. "**<change> ALONE WINS THE BEAM**", for each single change whose beam arm downs at least 8 more of 32 than beam OLD. "**NO CHANGE ALONE WINS THE BEAM**" if none does.
3. "**WITHOUT THE RADIUS IT IS TWO-SIDED**" if at least 12 of NEW-1.0's 128 bombers survive. "**NOT SHOWN**" otherwise.
4. "**WITHOUT THE RADIUS THE BEAM IS LOST**" if beam NEW-1.0 downs at least 8 fewer than beam NEW. "**NOT SHOWN**" otherwise.

**What the readings mean (written now):**
- If readings 3 and 4 are both shown, the radius is both the beam fix and the cause of the one-sidedness. Giving the bomber back its chance would cost the beam.
- If reading 3 is shown and reading 4 is not, the radius could go and the page would keep its beam and become two-sided.

**Also reported, per arm:** bombers down; jets lost, by how.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 names a change | 45 |
| Some change alone wins the beam | 25 |
| Reading 3 | 45 |
| Reading 4 | 80 |
| No arm unflyable | 90 |

**What it will not say.**
- It covers scale 2 and `regular` gunners only.
- Pairs of changes, other than NEW-1.0, are not flown.

**Cost:** 768 fights. The tool will be `tools/ship/bomberPageParts.mjs`. Its output, `brain/rig-results/bomber-page-parts.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-22 (`node tools/ship/bomberPageParts.mjs --read`)

**Pre-round notes.** Seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. The sabotages all went red by name and are in the gate's header. The record was committed unread, then read. No arm was unflyable. A planted-reading error in the gate was fixed before the sabotages.

**A correction made after the read.** The tool counted every bomber not shot down as a survivor, so a bomber lost in a collision counted. The registration says "survive". The tool now counts only bombers still airborne at the end, with a gate row that goes red under the old count. The registered rule did not change. Nothing changes here: no bomber was rammed in this round.

Bombers shot down of 32:

| arm | beam | behind | head-on | mixed | total | gain on OLD | jets lost |
|---|---|---|---|---|---|---|---|
| OLD | 0 | 24 | 29 | 26 | 79 | | 135 |
| +RADIUS | 1 | 29 | 30 | 30 | 90 | +11 | 115 |
| +NOSLIDE | 2 | 27 | 26 | 26 | 81 | +2 | 71 |
| +BEAMOFF | 1 | 24 | 29 | 17 | 71 | **-8** | 179 |
| NEW-1.0 | 1 | 27 | 26 | 21 | 75 | **-4** | 169 |
| **NEW** | **16** | 31 | 29 | 32 | **108** | **+29** | 95 |

**THE READINGS:**
1. **NO ONE CHANGE CARRIES IT:** the largest, the radius, gives 11 of 29.
2. **NO CHANGE ALONE WINS THE BEAM.**
3. **WITHOUT THE RADIUS IT IS TWO-SIDED:** 53 of 128 survive.
4. **WITHOUT THE RADIUS THE BEAM IS LOST:** 1 against 16.

**What it means.**
- **As registered, for 3 and 4 together:** the radius is both the beam fix and what makes the page hard on the bomber. Taking it away gives the bomber its chance and costs the beam.
- **The changes need each other.** Beam-start jets off the line-up lose ground without the radius (-8), and the radius alone does nothing on the beam (1).

**Not registered, worth knowing.** NEW itself left 20 survivors here, over the confirmation round's line of 12. Over the four rounds that have now flown this exact fight (confirmation, gunners, default scale, this one), survivors were 10, 11, 15 and 20: 56 of 512, about 1 in 9. The page sits near that line rather than clearly below it.

**Expectations:** 1 names a change (45) no; some change alone wins the beam (25) no; 3 (45) shown; 4 (80) shown; none unflyable (90) held.
