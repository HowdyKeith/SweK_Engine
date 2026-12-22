# The page's jet, with the line-up, on every attack at scale 2 (backlog `bomber-page-jet`)

Keith, 2026-12-22: "lets do the next round", after `bomber.html` gave its jets the line-up and 300 s.

## What is known before this round

- **`bomber.html`'s "jet" choice now flies:**
  - the jet default (the pitch gain and the level break);
  - under `brain/bomberJetLineup.mjs` wrapJets: the slide and the LINE-UP-150 re-attack;
  - for 300 s, at the bomber's default scale 2.
- `tools/ship/bomberJetLineup-selfcheck.mjs` holds wrapJets equal to the tools' wrappers fight for fight.
- **`docs/BOMBER-DEFAULT-COLLISIONS.md`:** without the line-up (the plain fight), head-on at scale 2 with `regular` gunners, the default jet brought down 16 of 64. The gunners took 134 of 192 jets.
- **`docs/BOMBER-SCALE2-LEVELBREAK.md`:** with the line-up, the same jet brought down 30 of 32 and lost none.
- **`docs/BOMBER-DEFAULT-BEAM.md`:** on the beam at scale 2 the plain jet loses every fight.
- **The page offers four attacks** (stern, beam, head-on, mixed) and opens on the beam. The line-up has been flown head-on and astern, never on the beam or the mixed attack.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**Eight arms.** These are `tools/ship/bomberDefaultFights.mjs`'s plain fight (the jet default, `regular` gunners, scale 2, three fighters, 300 s), with a new option `lineup` that applies wrapJets before the fight. For each attack kind, stern, beam, head-on and mixed:
- **PLAIN-kind:** no line-up
- **LINEUP-kind:** wrapJets, as the page flies it

**The fights.** Fresh seeds 5801-5832 (32, fresh in the bomber line). 256 fights.

**Check, not a reading, per arm, the scale-2 rounds'.** Jet-bomber collision events equal the bombers rammed, within one. If not, the round is VOID.

**THE READINGS (fixed now), each LINEUP arm against the PLAIN arm of its kind, on the same seeds:**
1. **Jets:** "**THE LINE-UP SAVES JETS**" if jets lost to the gunners are at least 12 fewer. "**NOT SHOWN**" otherwise.
2. **Gunfire:** "**GUNFIRE WINS**" if at least 24 of 32 are shot down. "**NOT SHOWN**" otherwise.
3. **Kills:** "**THE LINE-UP BRINGS MORE DOWN**" if bombers down in all are at least 6 more. "**NOT SHOWN**" otherwise.
4. **Harm:** "**THE LINE-UP ADDS RAMS**" if bombers rammed are at least 3 more. "**NOT SHOWN**" otherwise.

**Also reported:** rounds fired, jets in jet-jet collisions, and the median time to the bomber's loss.

**Expectations (written first):**

| expectation | stern | beam | head-on | mixed |
|---|---|---|---|---|
| reading 1, THE LINE-UP SAVES JETS | 30 | 30 | 80 | 50 |
| reading 2, GUNFIRE WINS | 70 | 10 | 70 | 40 |
| reading 3, THE LINE-UP BRINGS MORE DOWN | 20 | 20 | 75 | 50 |
| reading 4, THE LINE-UP ADDS RAMS | 10 | 5 | 10 | 10 |
| not VOID | 85 | | | |

The reason, written first:
- Head-on, the line-up arena's own rounds showed it.
- Astern the jets seldom leave, so the line-up seldom acts.
- On the beam the gunners took nearly every jet before the line-up could matter.
- These are guesses.

**What it will not say.**
- It covers scale 2, `regular` gunners and the jet default.
- The page's trained-pilot choices are the trainer's, not the jet's.

**Cost:** 256 fights. The tool will be `tools/ship/bomberPageJet.mjs`. Its output, `brain/rig-results/bomber-page-jet.json`, is committed unread, then read once with `--read`.
