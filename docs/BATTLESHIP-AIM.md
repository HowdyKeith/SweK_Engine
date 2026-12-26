# The autopilot's fighters aim ahead (backlog `battleship-autopilot-aim`)

Keith, 2026-12-24: "Practise fighters aim", then "Register fighters aim". `space-battleship.html` opens with the PD autopilot's eight fighters against `regular` gunners, and the ship wins nearly every time. The fighters hardly fire. Why, and can it be mended?

## What is known before this round

- **They cannot win at any gunner setting.** `docs/BATTLESHIP-GUNS.md`: none of 256 fights against `regular` gunners and none against `green`. `docs/BATTLESHIP-MIDDLE.md`: none of 512 against `middle`, with 1.8 rounds fired by a fighter and 2344 of 4096 that never fired. The shipped pilot's fighters fire 9.9.
- **When a fighter may fire** (`brain/spaceArena.mjs`, `brain/autopilot6dof.mjs`): while it **strafes**, which is within 220 units of the ship and closing, and while its nose is within 0.05 rad of the ship's centre (led for the round's flight) and nearer than 300. Within 220 units its thrust is cut and it drifts past.
- **How it steers its nose:** a torque of kp times the angle it is off, less kd times its turn rate, with kp 6 and kd critically damped (2 √6). It has no term for a target whose bearing turns.

## What was found on practice seeds, before registering

Seeds 21-52 or a part of them (not round seeds), eight fighters and `regular` gunners unless said, 120 s, from bow, beam, stern and swarm.

**The nose lags.** Such a controller trails a turning bearing by kd/kp = 0.82 s of its turning. While the fighters strafe (16 fights each):

| range | the bearing turns, rad/s | the autopilot's nose is off by | its trigger is down | the shipped pilot's nose | its trigger |
|---|---|---|---|---|---|
| 160-200 | 0.05 | 0.06 rad | 18 % | 0.01 rad | 97 % |
| 120-160 | 0.08 | 0.04 | 29 % | 0.02 | 94 % |
| 80-120 | 0.16 | 0.09 | 0 % | 0.04 | 28 % |
| 40-80 | 0.37 | 0.21 | 0 % | 0.12 | 0 % |

**Aiming ahead of the bearing mends it.** While a fighter strafes its nose is asked for where the ship will be seen a little later. The trigger's rule is today's.

| aimed ahead by | the ship wins | the attackers win | neither | of | rounds fired by a fighter |
|---|---|---|---|---|---|
| nothing (today) | 16 | 0 | 0 | 16 | 2.0 |
| 0.2 s | 32 | 0 | 0 | 32 | 4.4 |
| 0.3 s | 32 | 0 | 0 | 32 | 6.0 |
| 0.4 s | 32 | 0 | 0 | 32 | 7.6 |
| 0.5 s | 31 | 1 | 0 | 32 | 9.1 |
| 0.55 s | 92 | 36 | 0 | 128 | 9.6 |
| **0.6 s** | **68** | **60** | 0 | 128 | 10.1 |
| 0.65 s | 42 | 86 | 0 | 128 | 10.4 |
| 0.7 s | 14 | 50 | 0 | 64 | 10.6 |
| 0.8 s | 0 | 16 | 0 | 16 | 10.6 |

- **At 0.6 s it is even from every start:** the attackers win 12, 12, 22 and 14 of 32.
- **It is chosen for that,** and is not the whole of the lag. With all of it (0.8 s) six fighters win 18 of 64 and seven 47 of 64, and the six win 10 from astern and 2 or 3 from each other start.

**Other ideas, 16 fights each:** a trigger that asks whether the round would pass through any part of the ship, 0 wins; a trigger twice as wide, 0; a controller four times as stiff, 6. The first of those triggers with the nose aimed 0.8 s ahead wins 15, and without it 16.

**It is the autopilot's alone.** The league pilot's fighters aimed 0.3, 0.6 or 0.9 s ahead win none of 32 each. In the mix, with its autopilot fighters aimed 0.6 s ahead, the attackers win none of 32, and leave the ship 312 hit points of 1500 where they left 834.

These numbers were seen before registering, and the setups below were chosen from them.

## REGISTERED 2026-12-24, before its code and before any fight is flown

**No engine change and no page change.** `battleshipFight.build` as the page calls it: one ship facing its enemy, eight attackers, 120 s, the engine's own rotation step (RK4), `regular` gunners on the hand gunner's rule in every seat.

**AIMING AHEAD by T:** while a fighter strafes, the autopilot steers its nose for the ship's centre moved by T times the part of the ship's velocity against the fighter that is across the line of sight, led for the round's flight as today. Whether it fires is judged by today's rule, against today's point. At every other time it flies as today.

**Five setups,** each from `bow`, `beam`, `stern` and `swarm`:
- **PAGE:** the autopilot as it is.
- **AHEAD:** the autopilot aiming ahead by 0.6 s.
- **AHEAD-55** and **AHEAD-65:** by 0.55 s and by 0.65 s.
- **MIX-AHEAD:** the page's mix of three, its autopilot fighters aiming ahead by 0.6 s.

**Seeds and size.** Fresh seeds 14301-14428 (128). 20 arms, 2560 fights.

**What is recorded, per fight:** what `docs/BATTLESHIP-MIDDLE.md` recorded: the winner, the attackers shot down, rammed and still flying, the ship's hit points left, the rounds each attacker fired and the tick it ended on.

**FAIR,** as there: from each start each side wins at least 12 of 128, and in all each side wins between 128 and 384 of 512.

**THE READINGS (fixed now):**
1. "**A FAIR FIGHT AGAINST REGULAR GUNNERS**" if AHEAD is fair. "**NOT SHOWN**" otherwise, naming what fails.
2. "**NEARLY EVERY FIGHT HAS A WINNER**" if at most 26 of AHEAD's 512 have none. "**NOT SHOWN**" otherwise, saying how many.
3. "**THEY FIRE**" if AHEAD's attackers fire at least three times the rounds PAGE's do, and at most 410 of its 4096 never fire. "**NOT SHOWN**" otherwise, saying both.
4. "**NOT ON A KNIFE'S EDGE**" if AHEAD-55 and AHEAD-65 are both fair. "**NOT SHOWN**" otherwise, naming what fails.
5. "**TODAY'S IS NO FIGHT**" if PAGE's attackers win at most 12 of 512. "**NOT SHOWN**" otherwise, saying how many.

**What the readings mean (written now):**
- **1, 2 and 5 shown:** the page could fly the autopilot's fighters so, and its opening fight, which the ship nearly always wins, would be one either side can win, with the same fighters, the same number and the same gunners.
- **1 not shown:** the page goes on as it is; what fails says which way to move the amount.
- **3 shown:** the reason is the one given above.
- **4 not shown:** the amount matters to a twentieth of a second. It would still be fair at 0.6 s if 1 is shown, and any change to the ship, its gunners or the fighters would call for it to be looked at again.
- By the rule kept in these rounds, a pass within 2 of a limit that a change to the page would rest on is confirmed on fresh seeds first.
- Changing the page is Keith's call in every case.

**Also reported:** for each setup who wins from each start; the attackers shot down, and the ship's hit points left, by the median; the rounds fired by an attacker and how many never fire; and the median length of a fight. For MIX-AHEAD whether it is fair.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 94 |
| Reading 2 | 97 |
| Reading 3 | 97 |
| Reading 4 | 82 |
| Reading 5 | 98 |

**What it will not say.** Other gunners, the trained hands, other numbers of attackers, two ships, escorts, rocks and the page's other options are not flown. How the autopilot would do against other fighters with this, on this page or another, is not measured.

**Cost:** 2560 fights, most of them about 25 s long, about three minutes. The tool will be `tools/ship/battleshipAim.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/battleship-aim.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-24 (read once, `node tools/ship/battleshipAim.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. The tool flies the practice fights exactly (112 of 112 compared). Thirty-three sabotages went red by name and are in the gate's header. The record was committed unread, then read once.

**Valid: all 2560 fights.** Nobody was rammed. Wins of 128, the ship's and the attackers', by start, against `regular` gunners:

| setup | bow | beam | stern | swarm | the ship, of 512 | the attackers | neither | fair? |
|---|---|---|---|---|---|---|---|---|
| **PAGE** (today's) | 127, 0 | 127, 0 | 125, 0 | 127, 0 | 506 | **0** | 6 | no |
| **AHEAD** (0.6 s) | 93, 35 | 82, 46 | 62, 65 | 74, 54 | **311** | **200** | 1 | **yes** |
| AHEAD-55 | 108, 20 | 102, 26 | 90, 37 | 103, 25 | 403 | 108 | 1 | **no** |
| AHEAD-65 | 69, 59 | 46, 82 | 32, 96 | 38, 90 | 185 | 327 | 0 | yes |
| MIX-AHEAD | 126, 2 | 127, 1 | 120, 4 | 126, 2 | 499 | 9 | 4 | no |

| setup | rounds fired by an attacker | attackers that never fired, of 4096 | ship's hit points left, of 1500, median by start |
|---|---|---|---|
| **PAGE** | 1.7 | 2372 | 1284 to 1392 |
| **AHEAD** | 10.0 | 138 | 0 to 132 |
| AHEAD-55 | 9.4 | 142 | 114 to 240 |
| AHEAD-65 | 10.4 | 137 | 0 to 6 |
| MIX-AHEAD | 8.3 | 125 | 294 to 384 |

**THE READINGS:**
1. **A FAIR FIGHT AGAINST REGULAR GUNNERS:** 200 wins to the ship's 311. Closest: 35 from the bow, where 12 are asked.
2. **NEARLY EVERY FIGHT HAS A WINNER:** one of 512 has none.
3. **THEY FIRE:** 40,890 rounds against 6,993, almost six times as many, and 138 of 4096 never fire.
4. "Not on a knife's edge": **NOT SHOWN.** At 0.55 s the attackers win 108 of 512, where 128 are asked. At 0.65 s the fight is fair, and the attackers' more often than not.
5. **TODAY'S IS NO FIGHT:** the attackers win none of 512.

**What it means (per the meaning written first).**
- **1, 2 and 5 are shown:** the page could fly the autopilot's fighters so, and its opening fight would be one either side can win, with the same fighters, the same number and the same gunners. No pass is near a limit.
- **3 is shown:** the reason is the lag. Taken out, or most of it, the fighters fire as the shipped pilot's do.
- **4 is not shown:** the amount matters to a twentieth of a second. It is fair at 0.6 s; any change to the ship, its gunners or the fighters would call for it to be looked at again.
- Changing the page is Keith's call.

**Also seen (no reading rests on it):**
- **The practice seeds flattered it a little:** 60 of 128 there, 200 of 512 here (47 % and 39 %). The even point is between 0.6 and 0.65 s. It was not looked for after the read, and 0.6 s is what the round showed.
- **The mix stays the ship's fight:** 9 of 512, where it won none of 512 against weaker gunners in `docs/BATTLESHIP-MIDDLE.md`.

**The expectations were right on four of five.** Reading 4 failed at 82.

## KEITH'S CALL 2026-12-24: "Put it on the page"

**On `space-battleship.html` the autopilot's fighters aim 0.6 s ahead while they strafe.** The rule is `brain/fighterAimAhead.mjs`, which this round's tool now flies too, so the page and the round cannot drift apart.
- **Where:** where the page's autopilot flies the attackers alone, its place in the mix, and where it stands in for a pilot that is off or did not load.
- **Not:** the escorts, which chase fighters and do not strafe; the navigation layer, which has its own steering; and the network written from the autopilot, which stays the autopilot as it was. The box says which of the two aims ahead.
- **The page opens as it did,** on the autopilot, eight fighters and `regular` gunners. That fight is now one either side can win.
- **The brain window** shows an autopilot's fighter the point it steers for, not the ship, while it strafes.
- **The notes on the gunners and the pilots** had said that only the shipped pilot can destroy the ship. They now say `regular` gunners are the fair fight for the autopilot, and `middle` for the shipped pilot.
- **Nothing else flies it:** `brain/spaceArena.mjs` and `brain/battleshipFight.mjs` are as they were, and so is every other page.

**Against the page's other gunners it was only practised,** 32 fights each on practice seeds 21-28, for the wording of the notes. No round rests on it:

| gunners | the attackers win | the ship | neither |
|---|---|---|---|
| `regular` | 16 | 16 | 0 |
| `middle` | 29 | 2 | 1 |
| `green` | 32 | 0 | 0 |
| `ace` | 0 | 32 | 0 |
| `regular`, the trained fruit fly at the guns | 22 | 10 | 0 |
| `regular`, the trained GPU Brain at the guns | 5 | 27 | 0 |
| `green`, the trained fruit fly | 29 | 0 | 3 |
| `green`, the trained GPU Brain | 31 | 1 | 0 |
