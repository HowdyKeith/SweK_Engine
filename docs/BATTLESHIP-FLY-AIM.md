# The fruit fly gunner's aim, put right (backlog `battleship-fly-aim`)

Keith, 2026-12-24: "Practise sharper sight", then "Register aim fix". With the trained fruit fly at all the guns of `space-battleship.html`, a sharper sight makes the ship lose more. Why, and can it be mended?

## What is known before this round

- **The trained fruit fly has four fair fights** (`docs/BATTLESHIP-TRAINED.md`), all at `middle`, with one fighter fewer than usual but against the shipped pilot. The trained GPU Brain has four with the usual numbers, but nine of the shipped pilot's at `regular`.
- **It did worse with a sharper sight on practice seeds:** at `ace` the ship won 4 of 32 against the autopilot's eight, and at `regular` 10.
- **What such a network does** (`brain/seatGunnerPolicy.mjs`): the sight says where to point and the network adds a correction of up to 0.05 rad on each axis, and works the trigger.
- **How it was trained:** behind the `green` sight, whose hand shakes by 0.06 rad.

## What was found on practice seeds, before registering

Seeds 21-28 (32 fights) or 21-52 (128), 120 s, from bow, beam, stern and swarm, the attackers as the page flies them.

**Its correction is all but the same whatever it sees.** Of its 860 weights 13 differ from the hand gunner's rule, and three of them make the correction: 0.030 rad up, always, and about 0.01 to one side, which moves a little. The GPU Brain's is 0.009 up and 0.003 to one side.

**Taken out, a sharper sight helps.** The autopilot's eight, 32 fights each, the ship's wins and the attackers':

| hand | `ace` | `regular` | `middle` | `green` |
|---|---|---|---|---|
| fruit fly as it is | 4, 28 | 10, 22 | 7, 24 | 0, 29 |
| **with the correction out** | **32, 0** | **28, 4** | **16, 16** | 1, 30 |
| the hand gunner's rule | 32, 0 | 16, 16 | 2, 29 | 0, 32 |
| the rule with that correction put in | 1, 31 | 2, 30 | | |

- **Why:** a shaky hand spreads the rounds, and some hit wherever it points. A steady one sends them all to the same place beside the target. At the sight it was trained behind the correction cost next to nothing.
- **It is the part upward that does it:** that alone out, the ship wins 32 of 32 at `ace`; the part to the side alone out, 5.
- **The GPU Brain's does no harm to speak of:** with it out the ship wins 13 of 32 at `middle` and 27 at `regular`, and with it in 10 and 27.

**With it out the fruit fly has fair fights at the GPU Brain's settings,** 128 fights each:

| attackers | sight | the ship wins | the attackers win | neither |
|---|---|---|---|---|
| autopilot, 8 | `middle` | 56 | 71 | 1 |
| mix, 8 | `middle` | 48 | 80 | 0 |
| league-trained, 7 | `middle` | 40 | 88 | 0 |
| shipped, 9 | `regular` | 86 | 42 | 0 |

- **Passed over, 128 fights each:** the shipped pilot's ten at `regular` (49 for the ship, 79) and nine at `middle` (45, 83), both fair too; nine at `regular` are the GPU Brain's.

These numbers were seen before registering, and the setups below were chosen from them.

## REGISTERED 2026-12-24, before its code and before any fight is flown

**No engine change and no page change.** `battleshipFight.build` as the page calls it: one ship facing its enemy, 120 s, the engine's own rotation step (RK4), one hand in every seat. The attackers as the page flies them.

**THE FIX:** the trained fruit fly's three weights that make its correction are set to nought: the two output biases of the yaw and the pitch, and the weight from its first hidden unit to the yaw. Its seats then point where the sight says. Everything else, its trigger with it, is as trained.

**Nine setups,** each from `bow`, `beam`, `stern` and `swarm`:
- **With the fix:** **FIX-PD** (the autopilot's eight), **FIX-MIX** (eight of the mix) and **FIX-LEAGUE** (the league-trained pilot's seven) at `middle`, and **FIX-SHIPPED** (the shipped pilot's nine) at `regular`; and against the autopilot's eight **FIX-REGULAR** and **FIX-ACE,** at those sights.
- **As it is,** against the autopilot's eight: **FLY-REGULAR** and **FLY-ACE.**
- **RULE-OFF:** the hand gunner's rule with the fruit fly's correction put in, against the autopilot's eight at `regular`.

**Seeds and size.** Fresh seeds 14901-15028 (128). 36 arms, 4608 fights.

**What is recorded, per fight:** what `docs/BATTLESHIP-TRAINED.md` recorded, and the rounds the ship fired and the damage it did.

**FAIR,** as there: from each start each side wins at least 12 of 128, and in all each side wins between 128 and 384 of 512.

**THE READINGS (fixed now):**
1. "**THE MENDED FRUIT FLY'S FOUR ARE FAIR FIGHTS**" if FIX-PD, FIX-MIX, FIX-LEAGUE and FIX-SHIPPED are all fair. "**NOT SHOWN**" otherwise, naming which are not and what fails.
2. "**MENDED, A SHARPER SIGHT HELPS IT**" if the ship wins at least 51 of 512 more in FIX-REGULAR than in FIX-PD, and at least 51 more in FIX-ACE than in FIX-REGULAR. "**NOT SHOWN**" otherwise, saying all three.
3. "**AS IT IS, A SHARPER SIGHT HURTS IT**" if the ship wins at least 26 of 512 fewer in FLY-ACE than in FLY-REGULAR. "**NOT SHOWN**" otherwise, saying both.
4. "**THE CORRECTION IS WHAT DOES IT**" if the ship wins at most 128 of 512 in RULE-OFF. The rule without it wins 311 of 512 of the same fight (`docs/BATTLESHIP-AIM.md`). "**NOT SHOWN**" otherwise, saying how many.
5. "**NEARLY EVERY FIGHT HAS A WINNER**" if in each of the four of reading 1 at most 64 of 512 have none. "**NOT SHOWN**" otherwise, naming which and how many.

**What the readings mean (written now):**
- **1, 2 and 5 shown:** the page could fly the trained fruit fly with the fix and give it the GPU Brain's sights and numbers, one set for both hands, and the box for the gunners' skill would do for it what it says.
- **1 not shown:** the page keeps the fruit fly as it is, with the four fair fights it has. The fix and those four do not go together, and one pair that fails is enough to leave it.
- **3 and 4 shown:** the reason is the one given above. **Either not shown:** the fix may still be worth having, by 1 and 2, but why it works is not settled.
- By the rule kept in these rounds, a pass within 2 of a limit that a change to the page would rest on is confirmed on fresh seeds first.
- Changing the page is Keith's call in every case.

**Also reported:** for each setup who wins from each start, and whether it is fair; the damage the ship does per hundred rounds; the attackers shot down, and the ship's hit points left, by the median; and the median length of a fight.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 86 |
| Reading 2 | 97 |
| Reading 3 | 88 |
| Reading 4 | 96 |
| Reading 5 | 97 |

**What it will not say.** The fix in the turrets, the mounts or single seats alone, `green`, two ships, escorts, rocks and the page's other options are not flown. `bomber.html` offers this same file as the battleship's hand, and the fruit fly trained for the bomber has a constant correction of its own, 0.028 rad up and 0.024 to one side; neither is measured here.

**Cost:** 4608 fights, most of them about 25 s long and a network in most seats, about fifteen minutes. The tool will be `tools/ship/battleshipFlyAim.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/battleship-fly-aim.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-24 (read once, `node tools/ship/battleshipFlyAim.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. The tool flies the practice fights exactly (144 of 144 compared). Forty sabotages went red by name and are in the gate's header. The record was committed unread, then read once.

**Valid: all 4608 fights.** Nobody was rammed. Wins of 128, the ship's and the attackers', by start:

| setup | bow | beam | stern | swarm | the ship, of 512 | the attackers | neither | fair? |
|---|---|---|---|---|---|---|---|---|
| **FIX-PD** (8, `middle`) | 66, 56 | 74, 53 | 53, 74 | 74, 53 | 267 | 236 | 9 | **yes** |
| **FIX-MIX** (8, `middle`) | 64, 63 | 75, 53 | 49, 78 | 63, 65 | 251 | 259 | 2 | **yes** |
| **FIX-LEAGUE** (7, `middle`) | 57, 71 | 61, 67 | 35, 92 | 59, 69 | 212 | 299 | 1 | **yes** |
| **FIX-SHIPPED** (9, `regular`) | 94, 34 | 94, 34 | 77, 51 | 84, 44 | 349 | 163 | 0 | **yes** |
| FIX-REGULAR (8) | 110, 18 | 116, 11 | 99, 29 | 110, 18 | 435 | 76 | 1 | no |
| FIX-ACE (8) | 128, 0 | 128, 0 | 128, 0 | 128, 0 | 512 | 0 | 0 | no |
| FLY-REGULAR (8) | 60, 63 | 63, 62 | 35, 92 | 51, 76 | 209 | 293 | 10 | yes |
| FLY-ACE (8) | 30, 91 | 26, 95 | 7, 113 | 13, 107 | 76 | 406 | 30 | no |
| RULE-OFF (8, `regular`) | 8, 100 | 11, 92 | 5, 110 | 4, 110 | 28 | 412 | 72 | no |

| setup | damage the ship does per hundred rounds | attackers shot down, median by start | ship's hit points left, of 1500, median by start | length, median by start |
|---|---|---|---|---|
| **FIX-PD** | 54 | 3 to 8 | 0 to 60 | 20 to 24 s |
| **FIX-MIX** | 52 | 3 to 8 | 0 to 42 | 20 to 24 s |
| **FIX-LEAGUE** | 49 | 2 to 4 | 0 | 20 to 21 s |
| **FIX-SHIPPED** | 71 | 9 | 60 to 150 | 23 to 24 s |
| FIX-REGULAR | 72 | 8 | 150 to 294 | 23 to 24 s |
| FIX-ACE | 93 | 8 | 1446 to 1500 | 17 to 19 s |
| FLY-REGULAR | 45 | 2 to 7 | 0 to 6 | 20 to 24 s |
| FLY-ACE | 37 | 2 | 0 | 19 to 20 s |
| RULE-OFF | 90 | 1 to 2 | 0 | 19 to 20 s |

**THE READINGS:**
1. **THE MENDED FRUIT FLY'S FOUR ARE FAIR FIGHTS.** Closest: the shipped pilot's nine win 163, where 128 are asked, and 34 from the bow and the beam, where 12 are.
2. **MENDED, A SHARPER SIGHT HELPS IT:** the ship wins 267 of 512 at `middle`, 435 at `regular` and 512 at `ace`.
3. **AS IT IS, A SHARPER SIGHT HURTS IT:** 209 at `regular` and 76 at `ace`.
4. **THE CORRECTION IS WHAT DOES IT:** the hand gunner's rule with it wins 28 of 512, where the rule alone wins 311 of the same fight.
5. **NEARLY EVERY FIGHT HAS A WINNER:** at most 9 of 512 have none, where 64 were allowed.

**What it means (per the meaning written first).**
- **1, 2 and 5 are shown:** the page could fly the trained fruit fly with the fix and give it the GPU Brain's sights and numbers, one set for both hands, and the box for the gunners' skill would do for it what it says. No pass is near a limit.
- **3 and 4 are shown:** the reason is the one given above. The network always points to one side of where its sight says, which a shaky hand hides and a steady one does not.
- Changing the page is Keith's call.

**Also seen (no reading rests on it):**
- **The four are a little nearer to even than the GPU Brain's at the same settings:** the ship wins 267, 251, 212 and 349 here, and 243, 229, 177 and 329 there (`docs/BATTLESHIP-TRAINED.md`).
- **As it is, the fruit fly at `regular` against the autopilot's eight is a fair fight too** (209 to 293). `docs/BATTLESHIP-TRAINED.md` passed it over for `middle` and seven.

**The expectations were right on all five** (86, 97, 88, 96, 97).

## KEITH'S CALL 2026-12-24: "Put it on the page"

**On `space-battleship.html` the trained fruit fly flies with the fix,** wherever it is picked: at all the guns, in the turrets, the mounts or a single seat. The rule is `brain/flyGunnerAim.mjs`, which this round's tool now flies too, so the page and the round cannot drift apart.
- **One set of pairs for both trained hands,** the GPU Brain's, which are this round's four. The fruit fly's own four from `docs/BATTLESHIP-TRAINED.md`, found with its aim as it was, are gone from the page with that aim.
- **It is put on that file as the page loads it,** and on no other: an imported gunner flies as it comes, and so does the GPU Brain, whose own correction is small and did no harm in practice.
- **The list says "its aim put right",** with the file's own hash and score, and the note on it says what was wrong.
- **The page opens as it did,** on the rule, the autopilot, eight fighters and `regular` gunners.
- **`bomber.html` offers this same file as the battleship's hand and flies it as it was.** The fix was not flown there.
