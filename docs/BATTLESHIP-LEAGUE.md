# The league pilot's aim, trimmed (backlog `battleship-league-trim`)

Keith, 2026-12-24: "Practise league and mix", then "Register league trim". Two of the attackers' pilots on `space-battleship.html` hardly ever destroy the ship: the league-trained one, and the mix that gives it one fighter in three. Why, and can it be mended?

## What is known before this round

- **No gunners make a fight of it.** `docs/BATTLESHIP-MIDDLE.md`: the league pilot wins none of 512 against `middle` gunners and none of 256 against `regular`, and the mix none of 512 against `middle`.
- **Aiming ahead mended the autopilot, not these.** `docs/BATTLESHIP-AIM.md`: in the page's mix, whose autopilot fighters now aim 0.6 s ahead, the attackers win 9 of 512.
- **When a fighter may fire:** while it strafes (within 220 units and closing) and its network says so, which it learned from an autopilot that asks for the nose within 0.05 rad of the ship's centre, led for the round's flight.

## What was found on practice seeds, before registering

Seeds 21-52 or a part of them (not round seeds), eight fighters and `regular` gunners unless said, 120 s, from bow, beam, stern and swarm.

**The league pilot's nose settles off the ship.** While strafing (16 fights each, medians):

| pilot | nose off by | its trigger is down | rounds fired by a fighter | rolls at |
|---|---|---|---|---|
| autopilot, aiming ahead | 0.02 rad | 65 % | 10.4 | 0.1 rad/s |
| shipped | 0.03 | 57 % | 9.9 | 2.6 |
| **league-trained** | **0.06** | **29 %** | **3.4** | 5.2 |

- **It is an offset, not a lag:** the ship lies 0.027 rad to one side and 0.030 to another in the fighter's own frame, at every range from 80 to 220 units. As the fighter rolls, its nose goes round the ship and not onto it. Aiming ahead alone wins none of 32.
- **A trim takes it out.** While a fighter strafes its network is shown the ship a little to one side, by a fixed angle in the fighter's own frame. Because it rolls, the angle that works is not the offset seen: it is 0.030 about its second axis and 0.055 about its third, both negative. Between 80 and 220 units (32 fights) the nose is then 0.023 rad off where it was 0.064, and the trigger down 85 % of the time where it was 33 %.

| fighters | trim | the attackers win | the ship | neither | of |
|---|---|---|---|---|---|
| league, 8 | none | 0 | 16 | 0 | 16 |
| league, 8 | the offset as seen | 0 | 16 | 0 | 16 |
| league, 8 | **the trim** | 62 | 2 | 0 | 64 |
| league, 7 | none | 0 | 128 | 0 | 128 |
| **league, 7** | **the trim** | **84** | **44** | 0 | 128 |
| league, 7 | a fifth less of it | 20 | 44 | 0 | 64 |
| league, 7 | a fifth more | 37 | 27 | 0 | 64 |
| league, 6 | the trim | 4 | 28 | 0 | 32 |
| mix, 8 | none | 2 | 122 | 4 | 128 |
| **mix, 8** | **on its league fighters** | **70** | **57** | 1 | 128 |
| mix, 7 | on its league fighters | 26 | 102 | 0 | 128 |

- **Eight league fighters with it are too many,** so the league pilot alone would fly seven. The mix stays at eight.
- **The trim was chosen for where it puts the nose,** from a coarse search, and the numbers of fighters for who wins. With seven, trims 0.01 rad away on either axis win 14 to 25 of 32. With eight, flown with 0.35 s of aiming ahead beside, they win 29 to 31.
- **Also tried with the trim:** eight against `ace` gunners win none of 32; eight against gunners half way from `ace` to `regular`, 11 of 32; six against `middle`, 54 of 128. Aiming ahead by up to 0.4 s beside the trim changes nothing (30 or 31 of 32 with eight), and by 0.5 s it is worse (24).

These numbers were seen before registering, and the setups below were chosen from them.

## REGISTERED 2026-12-24, before its code and before any fight is flown

**No engine change and no page change.** `battleshipFight.build` as the page calls it: one ship facing its enemy, 120 s, the engine's own rotation step (RK4), `regular` gunners on the hand gunner's rule in every seat.

**THE TRIM:** while a fighter flown by the league-trained pilot strafes, its network is asked twice. For its turning and its thrust it is shown the ship's centre moved by E x r, where r is the line from the fighter to that centre and E the angle (0, -0.030, -0.055) rad in the fighter's own frame. For whether to fire it is shown the ship as it is, as today. At every other time it flies as today.

**Seven setups,** each from `bow`, `beam`, `stern` and `swarm`:
- **LEAGUE-7:** seven fighters flown by the league-trained pilot as it is.
- **TRIM-7:** seven, with the trim.
- **LESS-7** and **MORE-7:** seven, with 0.8 and 1.2 times the trim.
- **TRIM-8:** eight, with the trim.
- **MIX:** the page's mix, eight fighters: the autopilot aiming 0.6 s ahead, the shipped pilot and the league-trained one in turn.
- **MIX-TRIM:** the same, its league fighters with the trim.

**Seeds and size.** Fresh seeds 14501-14628 (128). 28 arms, 3584 fights.

**What is recorded, per fight:** what `docs/BATTLESHIP-AIM.md` recorded: the winner, the attackers shot down, rammed and still flying, the ship's hit points left, the rounds each attacker fired and the tick it ended on.

**FAIR,** as there: from each start each side wins at least 12 of 128, and in all each side wins between 128 and 384 of 512.

**THE READINGS (fixed now):**
1. "**SEVEN TRIMMED ARE A FAIR FIGHT**" if TRIM-7 is fair. "**NOT SHOWN**" otherwise, naming what fails.
2. "**THE TRIMMED MIX IS A FAIR FIGHT**" if MIX-TRIM is fair. "**NOT SHOWN**" otherwise, naming what fails.
3. "**THE TRIM IS WHAT DOES IT**" if the attackers win at most 12 of LEAGUE-7's 512 and at most 26 of MIX's, and TRIM-7's attackers fire at least 2.5 times the rounds LEAGUE-7's do. "**NOT SHOWN**" otherwise, saying all three.
4. "**NOT ON A KNIFE'S EDGE**" if LESS-7 and MORE-7 are both fair. "**NOT SHOWN**" otherwise, naming what fails.
5. "**EIGHT ARE TOO MANY**" if TRIM-8's attackers win more than 384 of 512. "**NOT SHOWN**" otherwise, saying how many.

**What the readings mean (written now):**
- **1 and 3 shown:** the page could fly its league-trained pilot with the trim and set seven fighters when it is picked, and that fight, which the ship always wins, would be one either side can win, against the gunners the page opens with.
- **2 and 3 shown:** the page could fly the mix's league fighters with the trim, and the mix would be a fair fight with eight. This does not rest on reading 1, nor reading 1 on it.
- **1 or 2 not shown:** that choice goes on as it is; what fails says which way to move.
- **4 not shown:** the amount matters to a fifth of it. Seven would still be fair at the trim itself if 1 is shown, and any change to the ship, its gunners or the fighters would call for it to be looked at again.
- **5 shown:** the number has to go with the pilot. **Not shown:** eight may do, and the page would not need to change the number; whether they do is a question for fresh seeds.
- By the rule kept in these rounds, a pass within 2 of a limit that a change to the page would rest on is confirmed on fresh seeds first.
- Changing the page is Keith's call in every case.

**Also reported:** for each setup who wins from each start; the attackers shot down, and the ship's hit points left, by the median; the rounds fired by an attacker and how many never fire; how many fights have no winner; and the median length of a fight. For the two mixes, the rounds fired by each of its three pilots' fighters. For TRIM-8 whether it is fair.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 90 |
| Reading 2 | 95 |
| Reading 3 | 95 |
| Reading 4 | 80 |
| Reading 5 | 97 |

**What it will not say.** Other gunners, the trained hands, other numbers of attackers, two ships, escorts, rocks and the page's other options are not flown. Whether the trim helps this pilot against other fighters, on this page or another, is not measured; it was found against this ship.

**Cost:** 3584 fights, most of them about 25 s long, about five minutes. The tool will be `tools/ship/battleshipLeague.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/battleship-league.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-24 (read once, `node tools/ship/battleshipLeague.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. The tool flies the practice fights exactly (112 of 112 compared). Forty-three sabotages went red by name and are in the gate's header. The record was committed unread, then read once.

**Valid: all 3584 fights.** Nobody was rammed. Wins of 128, the ship's and the attackers', by start, against `regular` gunners:

| setup | bow | beam | stern | swarm | the ship, of 512 | the attackers | neither | fair? |
|---|---|---|---|---|---|---|---|---|
| **LEAGUE-7** (as it is) | 128, 0 | 128, 0 | 127, 0 | 128, 0 | 511 | **0** | 1 | no |
| **TRIM-7** | 61, 67 | 58, 70 | 43, 84 | 45, 83 | **207** | **304** | 1 | **yes** |
| LESS-7 (0.8 of it) | 115, 13 | 106, 22 | 89, 38 | 101, 27 | 411 | 100 | 1 | **no** |
| MORE-7 (1.2 of it) | 68, 60 | 67, 61 | 44, 83 | 61, 67 | 240 | 271 | 1 | yes |
| TRIM-8 | 14, 113 | 14, 114 | 5, 123 | 12, 116 | 45 | 466 | 1 | no |
| **MIX** (the page's) | 126, 2 | 125, 3 | 123, 3 | 127, 1 | 501 | **9** | 2 | no |
| **MIX-TRIM** | 75, 52 | 78, 50 | 55, 73 | 66, 61 | **274** | **236** | 2 | **yes** |

| setup | rounds fired by an attacker | attackers that never fired | attackers shot down, median by start | ship's hit points left, of 1500, median by start | length, median by start |
|---|---|---|---|---|---|
| **LEAGUE-7** | 3.2 | 115 of 3584 | 7 | 1140 to 1176 | 23 to 24 s |
| **TRIM-7** | 11.8 | 99 | 3 to 5 | 0 | 20 to 21 |
| LESS-7 | 11.2 | 99 | 7 | 114 to 186 | 23 to 24 |
| MORE-7 | 11.7 | 100 | 3 to 7 | 0 to 15 | 20 to 22 |
| TRIM-8 | 10.9 | 91 of 4096 | 2 to 3 | 0 | 19 |
| **MIX** | 8.2 | 116 | 8 | 312 to 384 | 24 to 25 |
| **MIX-TRIM** | 10.1 | 110 | 4 to 8 | 0 to 60 | 21 to 23 |

In the mixes a fighter fired, by its pilot: the autopilot's 10.3 and 9.8, the shipped pilot's 9.5 and 9.4, and the league pilot's **3.3 without the trim and 11.8 with it.**

**THE READINGS:**
1. **SEVEN TRIMMED ARE A FAIR FIGHT:** 304 wins to the ship's 207. Closest: the ship's 43 from astern, where 12 are asked.
2. **THE TRIMMED MIX IS A FAIR FIGHT:** 236 wins to the ship's 274. Closest: 50 from the beam.
3. **THE TRIM IS WHAT DOES IT:** without it seven win none of 512 and the mix 9, and with it seven fire 42,355 rounds against 11,577, 3.7 times as many.
4. "Not on a knife's edge": **NOT SHOWN.** With 0.8 of the trim the attackers win 100 of 512, where 128 are asked. With 1.2 of it the fight is fair.
5. **EIGHT ARE TOO MANY:** they win 466 of 512.

**What it means (per the meaning written first).**
- **1 and 3 are shown:** the page could fly its league-trained pilot with the trim and set seven fighters when it is picked, and a fight the ship always wins would be one either side can win, against the gunners the page opens with.
- **2 and 3 are shown:** the page could fly the mix's league fighters with the trim, and the mix would be a fair fight with its eight. No pass is near a limit.
- **4 is not shown:** the amount matters to a fifth of it, on the side of less. Any change to the ship, its gunners or the fighters would call for it to be looked at again.
- **5 is shown:** the number has to go with the pilot.
- Changing the page is Keith's call.

**Also seen (no reading rests on it):**
- **The practice seeds flattered both a little:** 66 % there and 59 % here for the seven, 55 % and 46 % for the mix. Both came nearer to even.
- **Once trimmed the league pilot fires the most in the mix:** 11.8 rounds a fighter, where the autopilot and the shipped pilot beside it fire 9.8 and 9.4. Hits were not recorded.

**The expectations were right on four of five.** Reading 4 failed at 80.

## KEITH'S CALL 2026-12-24: "Put it on the page"

**On `space-battleship.html` the league-trained pilot flies with the trim,** alone and in the mix. The rule is `brain/fighterTrimAim.mjs`, which this round's tool now flies too, so the page and the round cannot drift apart.
- **Picking that pilot sets seven fighters,** and leaving it puts back the number that was there. A number picked by hand while it flies stays.
- **Only where the round flew it:** nothing is set while a trained or an imported hand works any of the guns, or under the navigation layer, which sets the pilot aside. The two networks on hand weights are the rule written out, and count as the rule. The trim itself is that pilot's always, whoever works the guns.
- **A link that names the pilot and no number** (`?f=league`) opens with seven too. One that names a number gets it.
- **The mix keeps its eight fighters.** Two of them are this pilot's.
- **Nobody else is trimmed:** not the shipped pilot, whose nose is on the ship, nor an imported one, which flies as it comes.
- **The brain window** shows a trimmed fighter's network what it is shown: the point a little to one side of the ship for its turning, and its trigger's word on the ship as it is.
- **The list and the hover notes** say that its aim is trimmed, that picking it sets seven, and that `regular` gunners are the fair fight for it and for the mix. They had said that those two hardly ever destroy the ship.
- **The page opens as it did,** on the autopilot, eight fighters and `regular` gunners.
- **Nothing else flies it:** the 6DOF page's own league-trained pilot, fighter against fighter, flies as it did.
- **Later the same day a trained hand at all the guns got pairs of its own** (`docs/BATTLESHIP-TRAINED.md`): with one, picking this pilot sets `middle` gunners and seven fighters (six for the fruit fly, until `docs/BATTLESHIP-FLY-AIM.md`), where nothing was set before.
