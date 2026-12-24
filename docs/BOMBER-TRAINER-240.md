# Trainer fights of 240 s from every start (backlog `bomber-trainer-240`)

Keith, 2026-12-22: "Register 240 s round", after the head-on round.

## What is known before this round

- **The page's trainer fight is 90 s** (`BF.SECONDS`); its jet fight is 300 s.
- **Head-on, time makes it two-sided against `middle` gunners** (`docs/BOMBER-TRAINER-HEADON.md`): three trainers downed 14 of 64 bombers and five downed 40, all between 125 and 222 s. Against `regular` gunners, 0 of 64.
- **240 s is that round's number, taken from its record after the read.** This round tests it on fresh seeds.
- **From the beam and from behind, 90 s already decides every fight on record.** At 90 s, fights still open (the bomber and at least one trainer flying), of 32, from the trainer chance and page trainers rounds:

| gunners, trainers | beam | behind | head-on | mixed |
|---|---|---|---|---|
| `regular`, 3 | 0 | 0 | 30 | 2 |
| `middle`, 3 | 0 | 0 | 32 | 7 |
| `middle`, 5 | 0 | 0 | 32 | 5 |
| `green`, 3 | 0 | 0 | 32 | 11 |

  So a longer fight can change only the head-on and mixed starts.
- **Not flown:** the mixed start past 90 s, and `green` gunners head-on past 90 s, which the page also offers.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No engine or page change.** The page's trainer fight at scale 2, with `BF.build`'s default pilots and the hand gunner's rule, flown for **240 s** from `beam`, `stern`, `head-on` and `mixed`. Four setups:

| setup | trainers | gunners |
|---|---|---|
| **REG-3** (the page's default) | 3 | `regular` |
| **MID-3** | 3 | `middle` |
| **MID-5** | 5 | `middle` |
| **GRN-3** | 3 | `green` |

**Seeds and size.** Fresh seeds 9301-9332. 16 arms, 512 fights. Each fight is read twice: as it stood at 90 s (today's page) and at its end.

**A check, not a reading.** For the first 4 seeds of each arm, the fight is also flown at 90 s. Its end must be the 240 s fight as it stood at 90 s: the same crafts flying, the same hits, the same tick. If any differs, the round is VOID.

**What is recorded, per fight:** the bomber's end and when, each trainer's end and when, the hits on the bomber and the tick the fight stopped on, with all but the times also as they stood at 90 s.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. The height round's unflyable-arm rule applies.

**THE READINGS (fixed now):**
1. "**EVERY START IS TWO-SIDED AT 240 S**" if, in MID-3 at 240 s, each of the four starts has at least 3 of its 32 bombers down and at least 3 survived. "**NOT SHOWN**" otherwise, naming the starts that fail.
2. The same for MID-5, with "**(FIVE)**" added.
3. "**THE BEAM AND BEHIND DO NOT CHANGE**" if, in all four setups, every beam and stern fight has the same crafts flying at 240 s as at 90 s. "**NOT SHOWN**" otherwise, counting those that differ.
4. "**THE DEFAULT FIGHT STAYS HOPELESS**" if REG-3 at 240 s downs at most 3 of 128. "**NOT SHOWN**" otherwise.
5. "**GREEN GUNNERS LOSE NEARLY EVERY BOMBER**" if fewer than 12 of GRN-3's 128 bombers survive at 240 s. "**NOT SHOWN**" otherwise.

**What the readings mean (written now):**
- **1 shown, and 3:** 240 s gives the page's `middle` trainer fight a contest from every start and leaves the beam and behind as they are. That is the case for lengthening the page. Keith's call.
- **1 not shown because a start has too few down:** 240 s is not enough there. **Because too few survive:** the length overshoots there.
- **4 shown:** a person who changes nothing on the page still sees the trainers lose, only for longer when they start head-on. The default gunners would be a separate decision.
- **5 shown:** at 240 s `green` stops being a contest, and `middle` is the skill to recommend.

**Also reported, per arm:** bombers down, survived and rammed at 90 and 240 s; fights still open at 90 and at 240 s; the median length of the fight; trainers lost, by how.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 75 |
| Reading 2 | 80 |
| Reading 3 | 85 |
| Reading 4 | 90 |
| Reading 5 | 65 |
| The 90 s check holds | 97 |
| No arm unflyable | 95 |

**What it will not say.**
- `perfect` and `ace` gunners are not flown. They are stronger than `regular`, which has stopped the trainers at every length so far.
- It covers the page's default pilots, not the trained brains in the page's box, and scale 2 only.
- It does not say whether a person wants to watch four minutes; the page's speed box goes to 8x.

**Cost:** 512 fights of up to 240 s, plus 64 of 90 s for the check. The tool will be `tools/ship/bomberTrainer240.mjs`, and it can fly the seeds in parallel shares. Its output, `brain/rig-results/bomber-trainer-240.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-22 (read once, `node tools/ship/bomberTrainer240.mjs --read`)

**Pre-round notes.** Seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. It agreed with the trainer chance, page trainers and head-on rounds wherever the fights are the same. On it, `green` gunners lost the bomber from every start, head-on included. Eleven sabotages went red by name and are in the gate's header. The record was committed unread, then read once.

**Valid.** All 512 fights, and all 64 of the 90 s fights were the long fight at 90 s. No arm was unflyable. One bomber was rammed (MID-5, head-on).

Bombers shot down of 32, at 90 s -> at 240 s:

| setup | beam | behind | head-on | mixed | down of 128 | survived at 240 s |
|---|---|---|---|---|---|---|
| REG-3 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> **0** | 128 |
| MID-3 | 15 -> 15 | 17 -> 17 | 0 -> **8** | 18 -> 18 | 50 -> **58** | 70 |
| MID-5 | 17 -> 17 | 18 -> 18 | 0 -> **20** | 19 -> 19 | 54 -> **74** | 53 |
| GRN-3 | 32 -> 32 | 32 -> 32 | 0 -> **32** | 26 -> 30 | 90 -> **126** | 2 |

Fights still open, of 128: REG-3 24 at 90 s, MID-3 39, MID-5 36, GRN-3 38. **At 240 s, none in any setup.** The median head-on fight lasts 166 s (REG-3) to 206 s (MID-5); the median of every other start is 41 to 63 s.

**THE READINGS:**
1. **EVERY START IS TWO-SIDED AT 240 S.** The closest is head-on, 8 down and 24 surviving.
2. **EVERY START IS TWO-SIDED AT 240 S (FIVE).** The closest is head-on, 11 surviving.
3. **THE BEAM AND BEHIND DO NOT CHANGE:** 0 of 256 fights differ.
4. **THE DEFAULT FIGHT STAYS HOPELESS:** 0 of 128.
5. **GREEN GUNNERS LOSE NEARLY EVERY BOMBER:** 2 of 128 survive.

**What it means (per the meaning written first).**
- **Readings 1 and 3 together are the case for lengthening the page.** At 240 s the `middle` trainer fight is a contest from every start, and the beam and behind stay exactly as they are. Keith's call.
- **It is head-on that changes.** In the mixed start the open fights run on to an end, but with `middle` gunners no more bombers fall.
- **The default fight stays hopeless.** With `regular` gunners a longer head-on fight only takes longer to lose. The page's default skill would be a separate decision.
- **`green` stops being a contest at 240 s,** so `middle` is the skill to recommend.

**Expectations against the outcome:** readings 1 (75), 2 (80), 3 (85), 4 (90) and 5 (65) all shown; the 90 s check (97) held; none unflyable (95) held.

**Keith's call, 2026-12-22:** "Make them 240 s". bomber.html's trainer fights are now 240 s (`TRAINER_SECONDS`). `BF.SECONDS` stays 90, so the finished rounds still reproduce.

## CORRECTION 2026-12-22, found while making that change: these are not the page's default pilots

**What was wrong.** This registration, and those of the default scale, page trainers, trainer chance and trainer head-on rounds, fly `BF.build`'s default pilot, the PD autopilot, and call it the page's. It is not. When bomber.html opens, its trainers fly **the fruit fly network trained to fight**. The autopilot is one choice in the page's box. Every number in those rounds stands, for the autopilot. What they say about "the page's default fight" does not. The jet rounds are not affected: jets fly their own autopilot on the page too.

**A check on the page's trained pilots (not a registered round).** Three trainers, this round's seeds 9301-9332, bombers shot down of 32 at 90 s -> at 240 s:

| pilot, gunners | beam | behind | head-on | mixed | down of 128 at 240 s | fights open at 90 s |
|---|---|---|---|---|---|---|
| **fruit fly, `regular` (the page as it opens)** | 8 -> 8 | 12 -> 12 | 0 -> 0 | 5 -> 5 | **25** | 15 |
| fruit fly, `middle` | 32 -> 32 | 32 -> 32 | 17 -> 28 | 29 -> 30 | **122** | 14 |
| GPU Brain, `regular` | 21 -> 21 | 17 -> 17 | 0 -> 2 | 8 -> 8 | **48** | 28 |
| GPU Brain, `middle` | 29 -> 29 | 31 -> 31 | 0 -> 32 | 27 -> 28 | **120** | 34 |

(Fruit fly, head-on: one bomber rammed at each skill, and against `middle` 2 fights still open at 240 s.)

**What changes in what these rounds say:**
- **The page's default trainer fight is not hopeless.** The fruit fly downs 25 of 128 against `regular` gunners. Only head-on is: 0 of 32.
- **`middle` gunners suit the PD autopilot only.** Against the trained pilots they lose nearly every bomber. The gunners box's tooltip said otherwise and is corrected.
- **240 s does less for the page as it opens.** Against `regular` gunners it lets the fruit fly's open head-on fights finish, and no more bombers fall. It makes head-on a contest for the autopilot against `middle` gunners. As before, no beam or stern fight changes for either pilot.

**Keith's call after the correction, 2026-12-22:** "Keep 240 s". The page's trainer fights stay 240 s, decided with the trained pilots' numbers above in hand.
