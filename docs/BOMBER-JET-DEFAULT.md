# The bomber fight's jet default, changed (2026-12-22)

Keith, 2026-12-22: "Change the default", after `docs/BOMBER-LEVELBREAK-REACH.md`.

## What changed

**`brain/bomberFight.mjs`'s jet class** now flies the default setting **`pitch-level`**:
- **The pilot:** `autopilotFlight.jetBomberPilot`, AUTOPILOT_JET_BOMBER. That is the fighting gains (AUTOPILOT_JET_FIGHT) with **kVsPitch 0.36** (was 0.12), nothing else.
- **The guide:** `bomberFight.GUIDE_JET_BOMBER`, GUIDE_JET with **levelBand 3**.
  - `dogfightTask.pursuit` reads levelBand as a climb on the break when the jet is within 3 m of the opponent's height.
  - Outside the band, the break is as it was: away from the opponent by side.

**What did not change:**
- `jet: "fighting"` (`bomberFight.JET_SETTINGS.fighting`) is the jet as it was: `jetFightPilot` and GUIDE_JET.
- **Every finished round's tool now passes it,** so each reproduces its committed record. These are the tools that build jet fights:
  - `tools/ship/bomberJetClass.mjs`
  - `bomberJetSecondPass.mjs`
  - `bomberJetBreak.mjs`
  - `bomberJetSlide.mjs`
  - `bomberJetReattack.mjs`
  - `bomberScaleToday.mjs`
  - `bomberScaleSweepCmd.mjs`
  - `bomberReattackLineup.mjs` (and through it every LINE-UP round, the scale-4 series included)
- **Jet-against-jet fights** keep `jetFightPilot` and GUIDE_JET: `brain/jetFight.mjs`, `dogfight.html`, the dogfight league training. The evidence was against a bomber, and the level band is about a bomber's height.
- **The trainer class** is untouched.
- **No other guide sets levelBand,** so no other fight's break moves.

**Who sees it:** `bomber.html`, and anything else that builds a jet bomber fight without naming a setting.

## The evidence it rests on

| round | condition | shot down / 32 | rammed | jets lost |
|---|---|---|---|---|
| `BOMBER-SCALE4-PITCHGAIN2` | pitch gain, head-on, scale 4 | 32 | 0 | 0 |
| `BOMBER-PITCHGAIN-REACH` | pitch gain, scale 3 / scale 4 with perfect gunners | 32 / 32 | 0 / 0 | 0 / 0 |
| `BOMBER-SCALE2-LEVELBREAK` | pitch + level, head-on, scale 2 | 30 | 0 | 0 |
| `BOMBER-LEVELBREAK-SCALES` | pitch + level, scales 3 / 4 | 31 / 32 | 0 / 0 | 0 / 0 |
| `BOMBER-LEVELBREAK-REACH` | pitch + level, astern scale 4 / scale 2 perfect / scale 4 perfect | 32 / 30 / 32 | 0 / 0 / 0 | 2 / 0 / 0 |

Against the old jet on the same seeds:
- head-on it rammed 4-14 of 32 at scales 2-4;
- the pitch gain alone rammed 4-7 at scale 2.

**`tools/ship/bomberJetDefault-selfcheck.mjs`** holds that the new default *is* the measured combination, fight for fight: the single-gain round's pitch pilot under `bomberScale2LevelBreak.mjs` levelPilot. It also holds that the old jet is still there under `jet: "fighting"`.

## Not measured, said plainly

- **Jet-against-jet collisions** remain: 2-6 jets of 96 in the rounds above, varying between seed sets.
- **Not flown:** trainer-class fighters (unchanged anyway), `green` gunners, the beam, and attack mixes.
- **`bomber.html`'s own fights were not re-run in a browser for this change.** Its page gate is listed with the others in the commit.
