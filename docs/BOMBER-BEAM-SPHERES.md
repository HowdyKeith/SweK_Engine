# Whether bigger hit spheres win the scale-2 beam in the default fight (backlog `bomber-beam-spheres`)

Keith, 2026-12-22: "Bigger hit spheres", after `docs/BOMBER-BEAM-TRIGGER.md`.

## What is known before this round

- **The scale-2 beam is lost on the size of the B-29's hit spheres,** at 53.0 m/s and 750 m (`docs/BOMBER-BEAM-SIZE.md`, `-TRIGGER.md`):
  - scale-3 spheres (`partsScale` 3, centres and radii x 1.5) on a scale-2 bomber take the beam from 0 to 26 of 32;
  - a looser trigger fires 30-60 rounds a jet and wins nothing, so the bigger spheres win by being hit.
- **Not yet flown:**
  - bigger spheres in the default fight itself (scale 2 at 43.3 m/s and 500 m);
  - bigger radii with the centres left where they are;
  - the trainer class (the fight bomber.html opens on).
- **Changing the B-29's hit spheres would change every bomber fight,** trainers and jets, at that scale. Gates that pin those fights would move.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**Two code changes, off by default.**
- `createBomber` gets `radiusScale` (null by default): every part's radius is multiplied by it, and the centres are unchanged. Null gives the bomber as it is.
- `brain/bomberFight.mjs` build passes it as `bomberRadiusScale` (null by default).

**Eleven arms,** all at scale 2 as it is (43.3 m/s, 500 m), `regular` gunners, three fighters.
- **Jets** (the jet default, `tools/ship/bomberDefaultFights.mjs`'s 300 s), starts `beam`, `stern` and `head-on`, each:
  - **BASE:** as it is;
  - **RADII:** `bomberRadiusScale` 1.5;
  - **PARTS:** `bomberPartsScale` 3.
- **Trainers** (the trainer class at its default, `BF.SECONDS`), the `beam` start:
  - **TRAINER-BASE**
  - **TRAINER-RADII**

**The fights.** Fresh seeds 7401-7432 (32, fresh in the bomber line). 352 fights.

**What is recorded, per fight:**
- the bomber's end;
- each fighter's end.

The height round's unflyable-arm rule applies: 4 or more `touchdown` or `crashed` makes an arm unflyable, and a reading that uses it "**VOID (UNFLYABLE)**".

**THE READINGS (fixed now):**
1. **The beam:** "**BIGGER SPHERES WIN THE BEAM**" if the jets' beam RADII downs at least 8 more of its 32 bombers than BASE. "**NOT SHOWN**" otherwise.
2. **The radii:** "**THE RADII ARE ENOUGH**" if both of these hold. "**NOT SHOWN**" otherwise.
   - The jets' beam PARTS downs at least 8 more than BASE.
   - RADII downs within 4 of PARTS.
3. **The other starts:** "**THE OTHER STARTS GET EASIER TOO**" if, over the jets' stern and head-on, RADII downs at least 4 more bombers than BASE. "**NOT SHOWN**" otherwise.
4. **Trainers:** "**TRAINERS GAIN TOO**" if TRAINER-RADII downs at least 4 more than TRAINER-BASE. "**NOT SHOWN**" otherwise.

**What the readings mean for the default (written now):**
- If reading 1 is shown, a scale-2 B-29 with 1.5x sphere radii wins the jets' beam.
- Whether to make it the default is Keith's call, and this round does not make it. It would change the bomber's hit model in every fight at that scale. Readings 3 and 4 say how far, and the gates that pin those fights would have to be re-pinned, saying why.

**Also reported, per arm:**
- bombers down and their ends;
- fighters lost, by how.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, BIGGER SPHERES WIN THE BEAM | 60 |
| Reading 2, THE RADII ARE ENOUGH | 50 |
| Reading 3, THE OTHER STARTS GET EASIER TOO | 40 |
| Reading 4, TRAINERS GAIN TOO | 45 |
| No arm unflyable | 90 |

**What it will not say.**
- It tests one radius factor (1.5). It does not search for the best.
- Bigger spheres also change where the bomber can be hit at all (they overlap more). This round does not look at which parts are hit.
- It covers `regular` gunners and the plain fight. The page's line-up is not flown.

**Cost:** 352 fights. The tool will be `tools/ship/bomberBeamSpheres.mjs`. Its output, `brain/rig-results/bomber-beam-spheres.json`, is committed unread, then read once with `--read`.

## RESULT (read 2026-12-22)

**Valid, and no arm was unflyable.** The radius option, tools and gate went in as `a3ded1e`. The record went in unread as `5575dd3`, then I read it once.

| scale 2 as it is (43.3 m/s, 500 m) | bombers down: BASE / RADII / PARTS | fighters lost (of 96): BASE / RADII / PARTS |
|---|---|---|
| jets, beam | 3 / **31** / 31 | 89 / **18** / 18 |
| jets, stern | 29 / **32** / 32 | 13 / **3** / 3 |
| jets, head-on | 22 / **27** / 27 | 62 / **22** / 20 |
| trainers, beam | 0 / 0 / (not flown) | 96 / 96 / (not flown) |

**Readings:**
1. **BIGGER SPHERES WIN THE BEAM.** Radii x 1.5 take the jets' beam from 3 to 31 of 32 bombers down.
2. **THE RADII ARE ENOUGH.** RADII downs 31, the same as scale-3 spheres (PARTS 31). Moving the centres adds nothing.
3. **THE OTHER STARTS GET EASIER TOO:** +3 from behind and +5 head-on, +8 together.
4. **NOT SHOWN.** The trainers' beam is unchanged: 0 against 0, all 96 trainers lost both ways, with the same losses by kind.

**What it means for the default (as written before the round):**
- **Reading 1 is shown:** a scale-2 B-29 with 1.5x sphere radii wins the jets' beam, and the jets lose far fewer aircraft at every start (109 lost over three starts against 164).
- **The trainers' beam fight does not move.** The trainers lose that fight either way.
- **Making it the default would change the bomber's hit model in every fight at scale 2.** That includes the gunner-training rigs, the page and the gates that pin those fights. They would have to be re-pinned, saying why. That is Keith's call. Nothing has changed in the default.

**Said plainly:**
- **This is the fix the beam rounds were looking for.** The scale-2 beam was lost because the jets' rounds could not land on the small spheres. 1.5x radii, centres unchanged, make the beam about as winnable as from behind.
- **It also makes the bomber easier from behind and head-on.** The jets' fight against the B-29 at scale 2 becomes a lopsided win: 90 of 96 bombers down over the three starts, against 54.
- **Only the trainers' beam was flown for trainers.** That trainers are unchanged there says nothing about the trainers from behind or head-on.
- **Bigger spheres overlap more,** and which parts are hit was not looked at. Engine kills and the bomber's damage model may change in ways this round does not show.
- **Seed 15 was seen before the round,** while writing the tool, and is pinned in the gate. It is not a round seed.
