# Why no gunner can hit a jet head-on (backlog `bomber-jet-headon-guns`)

Keith, 2026-12-23: "Register jets head-on", from the round suggested after the page opened with the trained gunners.

## What is known before this round

- **Head-on, the gunners make no difference to the jets.** In `docs/BOMBER-TRAINED-CONFIRM.md` all 128 head-on fights ended the same way, on the same tick, whichever of three kinds of gunner was at the guns, and not one jet was shot down in 384 fights. The page's old gunners fired a median of 2 rounds.
- **Head-on is the bomber's worst start against jets:** 14 of 128 survive.

## What was found on practice seeds, before registering

Seeds 21-52 (32, not round seeds), two jets as the page flies them. The changes below were tried in a scratch copy of the engine, which is not in the repository.

**What happens.** The jets come straight at the bomber, closing at about 170 m/s. They open fire at about 500 m and stop at about 245 m, pass within 20 m, fly on, and come back for a second pass nearly three minutes later (traced on seed 21). The gunners' sight reaches 450 m, so a jet is inside it for under 3 s each way. The gunners fire nothing.

**Why: the sight's lead calculation gives up on fast targets.** `flightGuns.aimSolution` finds how far ahead to aim by repeating one step until the answer settles, for at most 40 steps. Its own note says why that should do: "the muzzle speed is several times any closing speed here". It was written for the trainers. When a target closes or leaves at more than about half the round's 300 m/s, 40 steps are too few, and it answers that no round can reach the target. A gun at rest, a target straight ahead:

| target closing at | the answer at 100 m, 200 m and 300 m | the right answer |
|---|---|---|
| 140 m/s | 0.227, 0.455, 0.682 s | the same |
| 160 m/s | **none, none, none** | 0.217, 0.435, 0.652 s |
| 250 m/s | **none, none, none** | 0.182, 0.364, 0.545 s |

With a jet inside 450 m head-on, the calculation gave no answer about five times in six, coming or going, for every one of the five seats.

**What stands in the way after that.** One change at a time, head-on, with the calculation as it is and carried on until it settles (FIXED). Bombers down of 32, and jets shot down of 64:

| gunners | as it is | FIXED |
|---|---|---|
| `regular`, the rule | 27, 0 jets | 25, 3 jets |
| ... reach 900 m instead of 450 | 27, 0 | **21, 29** |
| ... turrets three times as fast | 27, 0 | 17, 33 |
| `green`, FLYNET (the page) | 27, 0 | 27, 0 |
| ... reach 900 m | 27, 0 | **21, 29** |
| ... turrets three times as fast | 27, 0 | 26, 6 |
| `ace`, the rule | 27, 0 | 15, 36 |
| ... reach 900 m | 27, 0 | 2, 60 |
| ... turrets three times as fast | 23, 10 | 1, 61 |

- **While the calculation gives up, almost nothing else helps:** of the changes tried, only `ace` gunners with turrets three times as fast shoot any jet down. Fixing it alone does little for the page's gunners, because by then there is too little time left. Fixed and seeing further, they shoot jets down.
- A jet's own gun fires at 800 m/s and is not affected.

**And from the other starts,** two jets, bombers down of 32 (survivors in brackets):

| gunners | beam | behind | head-on | mixed | down of 128 | jets shot down |
|---|---|---|---|---|---|---|
| `green`, FLYNET, as it is (the page) | 9 (23) | 23 (9) | 27 (5) | 24 (8) | 83 | 90 |
| ... FIXED | 9 (23) | 25 (7) | 27 (5) | 24 (8) | 85 | 88 |
| ... **FIXED, 900 m** | 5 (27) | 22 (10) | 21 (11) | 19 (13) | **67** | 153 |
| ... FIXED, 700 m | 6 (26) | 22 (10) | 25 (7) | 19 (13) | 72 | 134 |
| `regular`, the rule, as it is | 11 (21) | 25 (7) | 27 (5) | 22 (10) | 85 | 93 |
| ... **FIXED, 900 m** | 9 (23) | 21 (11) | 21 (11) | 20 (12) | **71** | 138 |

Three trainers against `green`, FLYNET, FIXED: the fruit fly 45 of 128 down (44 as it is), the GPU Brain 60 (60). The calculation can fail there too, when a noisy sight guesses a trainer's speed far too high, so fights change in detail and hardly in outcome.

These numbers were seen before registering, and the setups below were chosen from them.

## REGISTERED 2026-12-23, before its code and before any fight is flown

**One engine change, off unless asked for.** `flightGuns.aimSolution` gets an option to carry on past 40 steps until the answer settles to the same 1e-12, or the time of flight passes 30 s (then none, as now). `gunSeats.handGunner` gets an option, `fullLead`, that asks for it. The first 40 steps are today's, so every answer given today is given to the bit, and with the option off nothing that has been flown changes. The reach is `handGunner`'s own `maxRange`; a network hand is told the same reach, as `BF.build` tells it now. **No page change.**

Every setup is the page's own fight, at scale 2, from `beam`, `stern`, `head-on` and `mixed`:

| setup | fighters | sight, hand | lead | reach |
|---|---|---|---|---|
| **PAGE** | 2 jets | `green`, FLYNET | as it is | 450 m |
| **FIX** | 2 jets | `green`, FLYNET | FIXED | 450 m |
| **REACH** | 2 jets | `green`, FLYNET | as it is | 900 m |
| **BOTH** | 2 jets | `green`, FLYNET | FIXED | 900 m |
| **RULE** | 2 jets | `regular`, the rule | as it is | 450 m |
| **RULEBOTH** | 2 jets | `regular`, the rule | FIXED | 900 m |
| **FLY3FIX** | 3 fruit fly trainers | `green`, FLYNET | FIXED | 450 m |
| **BRAIN3FIX** | 3 GPU Brain trainers | `green`, FLYNET | FIXED | 450 m |

**Seeds and size.** Fresh seeds 10601-10728 (128). 32 arms, 4096 fights.

**What is recorded, per fight:** the bomber's end and when, each fighter's end, the hits on the bomber, the hits its gunners landed, the rounds they fired and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. An arm is unflyable with 8 bombers fallen.

**FAIR,** as in the round before: at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all.

**THE READINGS (fixed now):**
1. "**THE CALCULATION IS WHAT SILENCES THE GUNS**" if, head-on, REACH shoots down at most 5 of 256 jets and BOTH at least 40. "**NOT SHOWN**" otherwise, saying both.
2. "**FIXING IT ALONE CHANGES LITTLE**" if, head-on, FIX downs within 8 of 128 bombers of PAGE. "**NOT SHOWN**" otherwise, saying both.
3. "**HEAD-ON OPENS UP FOR THE BOMBER**" if, head-on, BOTH loses at least 12 fewer of 128 bombers than PAGE. "**NOT SHOWN**" otherwise, saying both.
4. "**THE JET FIGHT STAYS FAIR**" if BOTH is fair. "**NOT SHOWN**" otherwise, naming what fails.
5. "**THE JET FIGHT IS MORE EVEN**" if BOTH's bombers down are closer to 256 of 512 than PAGE's. "**NOT SHOWN**" otherwise.
6. "**THE RULE'S GUNNERS GAIN TOO**" if RULEBOTH is fair and, head-on, loses at least 12 fewer of 128 bombers than RULE. "**NOT SHOWN**" otherwise, saying what fails.
7. "**THE FIX LEAVES THE TRAINERS' FIGHTS FAIR**" if FLY3FIX and BRAIN3FIX are both fair. "**NOT SHOWN**" otherwise, naming what fails in which.

**What the readings mean (written now):**
- **1 shown:** the cause is a fault in the engine and not a property of the fight. It is worth mending whatever the other readings say.
- **3, 4 and 5 shown:** the page's jets could meet gunners with the fix and a 900 m reach.
- **4 not shown because the beam downs too few:** the gunners are then too strong there, and 700 m, or the fix alone, would be the next thing to try.
- **7 shown:** the fix could be on for every fight of the bomber's. **Not shown:** for jets only.
- **2 not shown:** the fix alone moves the jets' fight, and the page's jets would need judging on FIX.
- Making the option the default, for the page or for the engine, is Keith's call. The finished rounds' tools would then have to ask for the old behaviour, as they do for the trigger and the hit spheres.

**Also reported, per arm:** bombers down, survived and rammed; fighters lost, by how; hits landed by the gunners; the median length of a fight and the median rounds fired.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 96 |
| Reading 2 | 80 |
| Reading 3 | 85 |
| Reading 4 | 82 |
| Reading 5 | 96 |
| Reading 6 | 75 |
| Reading 7 | 90 |
| No arm unflyable | 94 |

**What it will not say.** It covers scale 2. A 900 m reach against trainers is not flown, nor are faster turrets. The same calculation aims the space battleship's guns and other ships', which have not been looked at: whether fast targets silence them too is a question of its own.

**Cost:** 4096 fights of up to 300 s, about six minutes. The tool will be `tools/ship/bomberJetHeadonGuns.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-jet-headon-guns.json`, is committed unread, then read once with `--read`.
