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
