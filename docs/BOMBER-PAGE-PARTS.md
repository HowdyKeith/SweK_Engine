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
