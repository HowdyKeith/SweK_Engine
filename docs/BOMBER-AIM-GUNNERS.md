# The trainers' better aim against each gunner skill (backlog `bomber-aim-gunners`)

Keith, 2026-12-22: "Register aim & gunners", the first of five rounds suggested after the head-on aim round.

## What is known before this round

- **The pilot is the one bomber.html opens with:** the fruit fly network trained to fight.
- **Correcting the trainers' aim works** (`docs/BOMBER-HEADON-AIM.md`; `regular` gunners, 240 s, bombers down of 256): 48 as the page is, 106 with the lead (`leadTime` 3), 110 with the trim (`alphaTrim`), 183 with both.
- **Both may be too much for `regular` gunners.** From the beam 6 of 64 bombers survived.
- **Not flown:** the fruit fly against `perfect` or `ace` gunners in any page-length fight, with or without the corrections.
- **`middle` and `green` gunners are left out.** As the page is, the fruit fly already downs 122 of 128 against `middle` (the check in `docs/BOMBER-TRAINER-240.md`), and `green` is easier still. Better aim can only make those more one-sided.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No engine or page change.** The page's trainer fight as it opens (three trainers, the fruit fly trained to fight, scale 2, 240 s) from `beam`, `stern`, `head-on` and `mixed`. Four guides, as the head-on aim round set them, against three gunner skills:
- **Guides:** BASE (the page today), LEAD, TRIM, BOTH.
- **Gunners:** `perfect`, `ace`, `regular`.

**Seeds and size.** Fresh seeds 9501-9532 (32). 48 arms, 1536 fights.

**What is recorded, per fight:** the bomber's end and when, each trainer's end, the hits on the bomber and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. The height round's unflyable-arm rule applies.

**A FAIR PAIRING (fixed now)** is a guide and a gunner skill where both hold:
- **every start is a contest:** from each of the four starts, at least 3 of 32 bombers are down and at least 3 survive;
- **neither side runs away with it:** over the four starts, between 32 and 96 of 128 bombers are down.

**THE READINGS (fixed now):**
1. "**A CORRECTED AIM HAS A FAIR PAIRING: <pairings>**", naming every fair pairing of LEAD, TRIM or BOTH. "**NO CORRECTED AIM HAS A FAIR PAIRING**" if there is none.
2. "**THE EVENEST IS <pairing>**": of the pairings named in reading 1, the one with bombers down closest to 64 of 128; on a tie, the one with fewer rammed, then the one listed first (guides LEAD, TRIM, BOTH; gunners `perfect`, `ace`, `regular`). "**NONE**" if reading 1 names none.
3. "**TODAY'S AIM HAS NO FAIR PAIRING**" if BASE is fair with none of the three skills. "**TODAY'S AIM IS FAIR WITH <skills>**" otherwise.
4. "**BETTER GUNNERS STILL MATTER**" if, with BOTH, `regular` gunners lose at least 16 more of 128 bombers to gunfire than `ace` ones do. "**NOT SHOWN**" otherwise.
5. "**BOTH BEATS EVEN PERFECT GUNNERS**" if, with BOTH against `perfect` gunners, more than 64 of 128 bombers are down. "**NOT SHOWN**" otherwise.

**What the readings mean (written now):**
- **Reading 2 names a pairing with `regular` gunners:** the page could take that aim and keep its default gunners.
- **It names one with `ace` or `perfect`:** the page could take that aim only by making better gunners the default too, or the fight a person sees first would not be the even one.
- **Reading 1 names none:** no pairing here is fair from every start, and the start that fails says what is left to fix.
- Either way, changing the page is Keith's call.

**Also reported, per arm:** bombers down, survived and rammed; trainers lost, by how; and, for each pairing that is not fair, which start or total fails. Head-on rammings are reported by guide, since the head-on aim round found 4 of 64 with BOTH against 1 with BASE.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 names at least one | 65 |
| Reading 2 names a pairing with BOTH | 45 |
| Reading 2 names a pairing with `regular` gunners | 30 |
| Reading 3, today's aim has none | 80 |
| Reading 4 | 85 |
| Reading 5 | 25 |
| No arm unflyable | 90 |

**What it will not say.**
- It covers one trained pilot, the hand gunner's rule and scale 2.
- With 32 fights a start, a start close to 3 down or 3 surviving could fall either way on other seeds. A pairing chosen for the page should be confirmed on fresh seeds first.

**Cost:** 1536 fights of up to 240 s. The tool will be `tools/ship/bomberAimGunners.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-aim-gunners.json`, is committed unread, then read once with `--read`.
