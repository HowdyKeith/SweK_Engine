# Trainer fights unchanged by the three decisions (backlog `bomber-page-trainers`)

Keith, 2026-12-22: "lets do 1 through 5, as you suggested". This is round 5 of five.

## What is known before this round

- **The three decisions (commit `77cf6cb`) changed two engine files:**
  - `brain/bomberFight.mjs`: the 1.15x radius default, applied only when the fighter class is the jet;
  - `brain/bomberJetLineup.mjs`: `wrapPage` added.
  Between `77cf6cb^` and HEAD, no other file under `brain/`, `physics/` or `render/` changed, apart from gates and a rig record.
- **The page wraps only jet fights.** The trainer fight is not touched by `wrapPage`.
- **When the radius was first applied to all fights, trainer outcomes moved.** That is why the default is jets-only. No fight has been flown to show trainers are now exactly as they were.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**Two trees.**
- **PRE:** `brain/bomberFight.mjs` as it was at `77cf6cb^`. The tool writes it, at run time, beside the current one under a temporary name, imports it, and deletes it after. Everything else it imports is the same file in both trees.
- **NOW:** today's `brain/bomberFight.mjs`.

**The fights, flown in both trees:**
- **TRAINER:** the page's trainer fight: scale 2, `BF.SECONDS`, three fighters, `BF.build`'s default pilots, no wrapping. Gunners `perfect`, `ace`, `regular` and `green`, starts `beam`, `stern`, `head-on` and `mixed`. 16 arms.
- **OLDPAGE:** the old page's jet fight: `bomberRadiusScale` null, `JL.wrapJets`, `regular` gunners, 300 s. 4 arms.
- **JETDEFAULT:** the jet fight built with no radius option, `JL.wrapJets`, `regular` gunners, 300 s. 4 arms. This is the control: the radius default changed here, so PRE and NOW should differ.

**Seeds and size.** Fresh seeds 8901-8932. 24 arms in each of two trees, 1536 fights.

**What is recorded, per fight:** the bomber's end, each fighter's end and the tick the arena stopped on.

**THE READINGS (fixed now):**
1. "**TRAINER FIGHTS UNCHANGED**" if all 512 TRAINER fights record the same in PRE and NOW. "**NOT SHOWN**" otherwise, naming how many differ.
2. "**THE OLD PAGE IS REPRODUCED**" if all 128 OLDPAGE fights record the same in PRE and NOW. "**NOT SHOWN**" otherwise.
3. "**THE CHECK CAN SEE A CHANGE**" if at least 1 of the 128 JETDEFAULT fights records differently in PRE and NOW. "**NOT SHOWN**" otherwise.

**What the readings mean (written now):** readings 1 and 2 count only if reading 3 is shown. Without reading 3, the comparison could not see a change at all, and readings 1 and 2 read "VOID (BLIND)".

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 97 |
| Reading 2 | 97 |
| Reading 3 | 95 |

**What it will not say.**
- It covers `BF.build`'s default pilots, not every pilot in the page's box.
- It covers the hand gunner's rule, not the networks.
- It covers scale 2, the page's only scale.

**Cost:** 1536 fights (the trainer fights are 90 s). The tool will be `tools/ship/bomberPageTrainers.mjs`. Its output, `brain/rig-results/bomber-page-trainers.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-22 (`node tools/ship/bomberPageTrainers.mjs --read`)

**Pre-round notes.** Seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. The sabotages all went red by name and are in the gate's header. The record was committed unread, then read.

| group | fights | differ between PRE and NOW |
|---|---|---|
| TRAINER | 512 | **0** |
| OLDPAGE | 128 | **0** |
| JETDEFAULT (the control) | 128 | 95 |

**THE READINGS:**
1. **TRAINER FIGHTS UNCHANGED.**
2. **THE OLD PAGE IS REPRODUCED.**
3. **THE CHECK CAN SEE A CHANGE,** so 1 and 2 count.

**What it means.** The three decisions did not touch trainer fights: same ends, same stopping tick, in all 512. The old page can still be rebuilt exactly with `bomberRadiusScale` null and `JL.wrapJets`.

**Expectations:** 1 (97), 2 (97) and 3 (95) all shown.

**CORRECTION 2026-12-22 (`docs/BOMBER-TRAINER-240.md`):** the trainers here fly the PD autopilot, `BF.build`'s default, not the pilot bomber.html opens with, which is the fruit fly network trained to fight. So its result stands: it compares the same fights before and after the three decisions, with the autopilot flying them.
