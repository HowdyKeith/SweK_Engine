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

## RESULT 2026-12-23 (read once, `node tools/ship/bomberJetHeadonGuns.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. On it PAGE and FIX lost the bomber from every start but behind, and BOTH only in the mixed one. The option was built as registered. With it off, all 307 gates that reach the two engine files pass, so nothing flown before moves. Nine sabotages of the option and twenty-two of the tool went red by name; two first went unnoticed, and the gates were extended before the round. The record was committed unread, then read once.

**Valid: all 4096 fights.** No arm was unflyable. Three bombers were rammed, all by trainers head-on.

Bombers shot down of 128 (survivors in brackets):

| setup | beam | behind | head-on | mixed | down of 512 | jets shot down head-on, of 256 | fair? |
|---|---|---|---|---|---|---|---|
| PAGE: 2 jets, `green`, FLYNET | 39 (89) | 112 (16) | 109 (19) | 86 (42) | **346** | 0 | yes |
| FIX: the lead carried on | 39 (89) | 112 (16) | 108 (20) | 86 (42) | 345 | 2 | yes |
| REACH: 900 m, the lead as it is | 29 (99) | 91 (37) | 109 (19) | 68 (60) | 297 | 0 | yes |
| **BOTH** | 30 (98) | 90 (38) | **79** (49) | 68 (60) | **267** | **118** | **yes** |
| RULE: 2 jets, `regular`, the rule | 33 (95) | 99 (29) | 109 (19) | 72 (56) | 313 | 0 | yes |
| **RULEBOTH** | 29 (99) | 94 (34) | **68** (60) | 63 (65) | **254** | **134** | **yes** |
| FLY3FIX: 3 fruit fly trainers, the fix alone | 62 (66) | 64 (64) | 38 (88) | 49 (79) | 213 | | yes |
| BRAIN3FIX: 3 GPU Brain trainers, the fix alone | 40 (88) | 85 (43) | 89 (38) | 51 (77) | 265 | | yes |

**THE READINGS:**
1. **THE CALCULATION IS WHAT SILENCES THE GUNS.** Head-on, seeing twice as far shoots down no jet while the calculation gives up, and 118 of 256 once it does not.
2. **FIXING IT ALONE CHANGES LITTLE:** 109 and 108 of 128 bombers down head-on.
3. **HEAD-ON OPENS UP FOR THE BOMBER:** 109 down on the page, 79 with both.
4. **THE JET FIGHT STAYS FAIR.** Closest: the beam, 30 down where 12 are needed.
5. **THE JET FIGHT IS MORE EVEN:** 267 of 512 down, 11 from even, against 346, 90 from even.
6. **THE RULE'S GUNNERS GAIN TOO:** head-on 109 to 68, and 254 of 512 in all, 2 from even.
7. **THE FIX LEAVES THE TRAINERS' FIGHTS FAIR.** Closest: the fruit fly head-on, 38 down.

**What it means (per the meaning written first).**
- **1 is shown:** the cause is a fault in the engine and not a property of the fight. It is worth mending whatever else is decided.
- **3, 4 and 5 are shown:** the page's jets could meet gunners with the fix and a 900 m reach. It is the evenest jet fight of any round, and no start is near a limit.
- **7 is shown:** the fix could be on for every fight of the bomber's.
- **Each change has its own part.** The longer reach is what helps from behind, from the beam and in the mixed start (REACH). The fix adds nothing there and is what opens head-on: BOTH against REACH, 30 fewer bombers down in all, every one of them head-on, give or take one.
- Making either the default, for the page or for the engine, is Keith's call.

**Expectations against the outcome:**
- Readings 1 (96), 2 (80), 3 (85), 4 (82), 5 (96), 6 (75) and 7 (90): shown.
- No arm unflyable (94): held.

## KEITH'S CALL 2026-12-23: "Turn on both"

**On `bomber.html`, both are on.**
- **The lead is carried on in every fight**, against jets and trainers, for the rule's gunners and every network.
- **Gunners see jets out to 900 m.** Trainers they still see at 450 m.
- **A gun seat's window leads a fast target as its gunner does.** It used to say "out of reach" and draw no aiming mark, and would have gone on saying it while the gunner fired. `render/flightViews.mjs` `gunsight` took a `full` option for this, off by default.

**The engine's own defaults are as they were**, so every finished round still reproduces.

**The page's fights are now the round's:** two jets are BOTH behind a trained hand and RULEBOTH behind the rule, and the trainers behind a trained hand are FLY3FIX and BRAIN3FIX. The page gate flies one fight of each against this round's tool.

**One of the page's fights was not in the round:** two GPU Brain trainers against the rule's `regular` gunners. It was flown afterwards on the practice seeds, 21 to 52, with and without the lead carried on: 70 of 128 bombers down either way, and the same number from every start. That is practice, not a registered result.

**Seen on the way, practice only (seeds 21 to 28, 8 fights a row):** the trained fruit fly gunners pull the trigger while the gun is still swinging onto its target. The rule's do not.

| two jets | firing time more than 10 degrees off the lead | median |
|---|---|---|
| FLYNET, from the beam, the page before | 61% | 16 degrees |
| FLYNET, from the beam, BOTH | 51% | 10 degrees |
| FLYNET, head-on, BOTH | 40% | 7 degrees |
| the rule, from the beam, RULEBOTH | 2% | 3 degrees |
| the rule, head-on, RULEBOTH | 9% | 3 degrees |

It came with the training and not with this change. On the page it shows as FIRE lit in a gunner's window with no aiming mark in view. Whether holding the trigger until the gun is near its lead helps the trained gunners has not been tried.
