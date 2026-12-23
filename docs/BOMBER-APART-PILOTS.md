# Keeping apart the trainers of the pilots not trained to fight (backlog `bomber-apart-pilots`)

Keith, 2026-12-23: "Register keep-apart". `bomber.html` keeps its trainers apart whichever pilot flies them. Does that suit the five pilots that were not trained to fight?

## What is known before this round

- **The rule** (`brain/bomberKeepApart.mjs`, `docs/BOMBER-KEEP-APART.md`): while a flying team-mate is within 30 m, the heading asked of a trainer's pilot is turned away from it by up to 0.15 rad. It is on the page for every trainer pilot since 2026-12-22.
- **The registered round behind it flew the two pilots trained to fight.** The fruit fly lost 12 of 768 trainers to each other with it and 100 without, and brought down more bombers.
- **The other five were only checked,** 64 fights each on the day it went on the page. They lost fewer trainers to each other (24 -> 2, 26 -> 6, 26 -> 8 of 192), but brought down one bomber or none with it and without. **That check could not say whether it helps or hurts their attack:** they flew with the trim, which silences them (`docs/BOMBER-TRAINER-SKILLS.md`), and against `regular` gunners, which stop them without the trim too.
- **Since 2026-12-23 those five fly without the trim.** With the rule on, three trainers of the PD autopilot, the fruit fly trained to fly and the GPU Brain trained to fly are fair against `middle` gunners: 281, 284 and 287 of 512 bombers down. They were not flown without the rule.
- **The trim is why it is asked:** it too went on for every pilot after a round had flown two.

## What was found on practice seeds, before registering

Seeds 21-52 (32 a start, not round seeds), or 21-36 where it says 64 fights. The page's trainers as these pilots fly them now: no trim, the gunners' lead carried on, 240 s, scale 2.

**It helps them.** Three trainers, `middle` gunners, without the rule -> with it:

| pilot | bombers down of 128 | trainers lost to each other, of 384 | rounds a team fires in a fight |
|---|---|---|---|
| PD autopilot | 65 -> 81 | 118 -> 8 | 44 -> 53 |
| fruit fly trained to fly | 57 -> 81 | 122 -> 8 | 39 -> 50 |
| GPU Brain trained to fly | 51 -> 82 | 130 -> 14 | 38 -> 51 |

- **Without it a third of the trainers fly into each other, nearly always before firing.** Of 371 trainers lost in collisions 338 had not fired a round, and 302 were lost between 15 and 60 s.
- **By start it helps from the beam and behind** (16 -> 25 and 19 -> 26 of 32 for the PD autopilot; the other two gain 9 to 13 in each), and changes little head-on (0 to +4) and mixed (0 to +2).
- **With five trainers** (64 fights each) it goes 39 -> 56, 38 -> 57 and 39 -> 55 down of 64, which is too many for `middle` gunners. The page sets three.
- **Against the gunners the page opens with** (FLYNET, the fruit fly's network trained for this bomber, behind the `green` sight; 64 fights each) it changes little: 7 -> 7, 4 -> 5 and 11 -> 13 down of 64. Those gunners shoot most trainers down first.
- **The two pilots on hand weights fly the PD autopilot's fights exactly,** with the rule and without (128 of 128 the same), so what is flown for it holds for them.

These numbers were seen before registering, and the setups below were chosen from them. They say the page is likely right as it is, so this round is more likely to confirm it than to change it.

## REGISTERED 2026-12-23, before its code and before any fight is flown

**No engine change and no page change.** Three trainers without the trim, the gunners' lead carried on, 240 s, scale 2, from `beam`, `stern`, `head-on` and `mixed`. Each of three pilots with the rule (**APART**, the page) and without it (**FREE**), against two sets of gunners:

| setups | pilot | gunners |
|---|---|---|
| **PD**, **PDFREE** | PD autopilot | `middle`, the rule at the guns |
| **FLYER**, **FLYERFREE** | fruit fly trained to fly | `middle`, the rule at the guns |
| **GFLYER**, **GFLYERFREE** | GPU Brain trained to fly | `middle`, the rule at the guns |
| **PDNET**, **PDNETFREE** | PD autopilot | the page's opening ones: FLYNET, `green` |
| **FLYERNET**, **FLYERNETFREE** | fruit fly trained to fly | the same |
| **GFLYERNET**, **GFLYERNETFREE** | GPU Brain trained to fly | the same |

**Seeds and size.** Fresh seeds 12101-12228 (128). 48 arms, 6144 fights.

**What is recorded, per fight:** the bomber's end and when, each trainer's end, how many trainers were lost in a collision before firing, the rounds the trainers fired, the hits on the bomber, the hits its gunners landed, the rounds they fired and the tick it stopped on.

**How things are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. **Lost to each other** is trainers lost in collisions, less one for each rammed bomber. An arm is unflyable with 8 bombers fallen (touchdown or crashed).

**FAIR,** as in the rounds before: at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all.

**THE READINGS (fixed now):**
1. "**IT KEEPS THEM APART**" if each of PD, FLYER and GFLYER loses to each other at most a quarter as many of 1536 trainers as without the rule. "**NOT SHOWN**" otherwise, naming the pilots that fail.
2. "**IT HELPS THE PD AUTOPILOT**" if PD downs at least 32 more of 512 bombers than PDFREE. "**IT HURTS THE PD AUTOPILOT**" if at least 32 fewer. "**NO CLEAR DIFFERENCE**" otherwise, saying both.
3. The same for **THE FRUIT FLY TRAINED TO FLY**, FLYER against FLYERFREE.
4. The same for **THE GPU BRAIN TRAINED TO FLY**, GFLYER against GFLYERFREE.
5. "**THEIR FIGHTS ARE FAIR**" if PD, FLYER and GFLYER are each fair. "**NOT SHOWN**" otherwise, naming what fails.
6. "**IT DOES NOT RAM**" if, over PD, FLYER and GFLYER together, no more than 6 more of 1536 bombers are rammed than without the rule. "**NOT SHOWN**" otherwise, saying both.
7. "**NO HARM AGAINST THE OPENING GUNNERS**" if, over the three pilots together, no more than 24 fewer of 1536 bombers go down with the rule than without. "**NOT SHOWN**" otherwise, saying both.

**What the readings mean (written now):**
- **No pilot hurt, with 1, 6 and 7 shown:** the page is right to keep every pilot's trainers apart, and nothing changes.
- **A pilot hurt:** the page should fly that pilot without the rule, as it now does with the trim. For 2 it covers the two pilots on hand weights, which fly the same fights.
- **5 not shown for a pilot:** the gunners box calls `middle` the fair fight for these pilots, and that sentence should change.
- **1 not shown:** the rule stops fewer crashes for that pilot than for the fruit fly trained to fight. It stays unless it also hurts.
- **6 or 7 not shown:** say what it costs, and leave the choice open.
- By the rule kept in these rounds, a result within 2 of a limit that a change to the page would rest on is confirmed on fresh seeds first.
- Changing the page is Keith's call in every case.

**Also reported, per arm:** bombers down, survived and rammed; trainers lost, by how; how many collided before firing; the rounds the trainers fired; hits landed by the gunners; the median length of a fight; and whether PDFREE, FLYERFREE and GFLYERFREE are fair.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 97 |
| Reading 2, that it helps | 85 |
| Reading 3, that it helps | 95 |
| Reading 4, that it helps | 97 |
| Reading 5 | 92 |
| Reading 6 | 96 |
| Reading 7 | 97 |
| No arm unflyable | 95 |

**What it will not say.** Other distances and turns are not tried, nor other numbers of trainers. The two pilots trained to fight are not flown again. `regular`, `ace` and `green` gunners with the rule at the guns are not flown.

**Cost:** 6144 fights of up to 240 s, about eleven minutes. The tool will be `tools/ship/bomberApartPilots.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-apart-pilots.json`, is committed unread, then read once with `--read`.
