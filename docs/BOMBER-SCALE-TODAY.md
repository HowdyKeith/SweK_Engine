# The bomber's scale under today's default (backlog `bomber-scale-today`)

Keith, 2026-12-09: "1 and 2 and 5". This is #5. It informs the open `bomber-default-scale` decision.

## What is known before this round

- `docs/BOMBER-FASTER-FIGHTER.md` (2026-11-30, the SPAN trigger, 90 s, stern and beam): trainers reached the bomber only at scale 2. Jets reached it at every scale, and from scale 3 shot every bomber down from astern.
- **Since then the parts trigger is the default** (`2ddd09972`). `docs/BOMBER-JET-CLASS.md` (scale 2, 300 s):
  - jets head-on brought down 21 of 32 bombers (10 shot down, 11 rammed), and from astern 14
  - trainers brought down 0 head-on and 1 from astern
- **The bomber at scale s** (`physics/mechanics/bomber.mjs`): span 10.6 x s m, cruising at about 30 sqrt(s) m/s (43.3, 53.0, 61.2 at 2, 3, 4), at 250 x s m of height (500, 750, 1000). It always has 60 hit points. The trainer tops out at 52.8 m/s, so at scale 3 and up it cannot close from astern.

## REGISTERED 2026-12-09, before its code and before any fight is flown

**THE CHANGE: the bomber's scale, 2, 3 or 4** (`bomberFight.build`'s `scale`), across both fighter classes and both attack kinds. Everything else is the default fight: the parts trigger, `regular` gunners, three fighters, hold-fire, 300 s.

**Twelve arms** (gunners firing only): {TRAINER, JET} x {HEAD-ON, STERN} x {scale 2, 3, 4}. **Fresh seeds 1801-1816** (16 per arm), 192 fights.

**Reported per arm:** bombers down (shot down and rammed apart), fights with a hit, fighters lost to the gunners, to collisions and to the ground.

**THE READINGS (fixed now), per class, kind and scale, on bombers down of 16:**
- "**THE BOMBER HOLDS**" at 4 or fewer
- "**THE FIGHTERS WIN**" at 12 or more
- "**CONTESTED**" between

And per class and kind, **the balanced scale**: the scales at which it is CONTESTED (possibly none).

**Expectations (written first):**

| | scale 2 | scale 3 | scale 4 |
|---|---|---|---|
| TRAINER head-on | HOLDS 85 | HOLDS 90 | HOLDS 90 |
| TRAINER stern | HOLDS 85 | HOLDS 90 | HOLDS 90 |
| JET head-on | CONTESTED 50 | WINS 50 | WINS 50 |
| JET stern | CONTESTED 45 | WINS 70 | WINS 70 |

**What it will not say.**
- It is 16 seeds per arm, `regular` gunners only, and gunners firing only.
- The jet's head-on rams count as bombers down, and the report splits them out.
- What a balanced default should be is Keith's call: this measures, it does not choose.

**Cost:** 192 fights of up to 300 s, a minute or two. The tool will be `tools/ship/bomberScaleToday.mjs`. Its output, `brain/rig-results/bomber-scale-today.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-09; `brain/rig-results/bomber-scale-today.json`, 192 fights, committed unread at `203ecef51`, sha256 9392f9422e60d04b..., then read once with `--read`)

**Seen before the read, said plainly:** while building the tool, two arms on seed 9 (not a round seed). At scale 3, jets from astern brought the bomber down, and trainers never hit it. The gate pins it.

Bombers down of 16 (shot down + rammed), and the verdict:

| | scale 2 | scale 3 | scale 4 |
|---|---|---|---|
| TRAINER head-on | 0 (0+0) HOLDS | 1 (0+1) HOLDS | 1 (0+1) HOLDS |
| TRAINER stern | 0 (0+0) HOLDS | 0 HOLDS | 0 HOLDS |
| JET head-on | 12 (**7+5**) WINS | 12 (**2+10**) WINS | 14 (**1+13**) WINS |
| JET stern | 11 (11+0) **CONTESTED** | 14 (14+0) WINS | 16 (16+0) WINS |

**Balanced scales:** only JET stern at scale 2. No other class and kind is CONTESTED at any of the three scales.

**What the fights show.**
- **Trainers never bring the bomber down by gunfire at any scale.** From astern at scales 3 and 4 they cannot even catch it. They lost none to the gunners there, and hit in 1-2 fights (where those hits came from is not recorded).
- **SAID PLAINLY: the jets' head-on "wins" are mostly rams, more so as the bomber grows** (5, 10 and 13 of the downs at scales 2, 3 and 4). A bigger bomber is easier to fly into. By gunfire alone, head-on jets bring down 7, 2 and 1: fewer as the bomber grows, faster and higher.
- **From astern, jets shoot the bomber down more as it grows:** 11, 14 and 16. That is a bigger target, chased at a closing speed the jet still has.
- **For the `bomber-default-scale` decision (Keith's):** today's default, scale 2, is the only setting this sweep found CONTESTED, and only for jets from astern. Trainers hold nowhere near balance at any scale. Head-on jets win by ramming, which the jet slide round (`docs/BOMBER-JET-SLIDE.md`) shows can be removed, and then they rarely finish the bomber.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| TRAINER head-on HOLDS at 2, 3, 4 | 85, 90, 90 | **came** (all three) |
| TRAINER stern HOLDS at 2, 3, 4 | 85, 90, 90 | **came** (all three) |
| JET head-on CONTESTED at 2 | 50 | did not (WINS, with 5 rams) |
| JET head-on WINS at 3, 4 | 50, 50 | **came** (mostly rams) |
| JET stern CONTESTED at 2 | 45 | **came** (11) |
| JET stern WINS at 3, 4 | 70, 70 | **came** |

**What it does not say.** It is 16 seeds per arm, `regular` gunners and firing only. The rams are a guidance limit, not a tactic.
