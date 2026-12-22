# The page's line-up without the slide (backlog `bomber-lineup-noslide`)

Keith, 2026-12-22: "Register no-slide round", after `docs/BOMBER-LINEUP-PATH.md`.

## What is known before this round

- **Under bomber.html's line-up from the beam at scale 2** (`docs/BOMBER-LINEUP-PATH.md`, `-BEAM.md`):
  - the jets die on their first attack (51 of 52), about 116 m from the bomber and 18 s in;
  - they hardly fire on that pass (4.8% of in-range ticks with the slide off);
  - the slide was on at only 5 of the deaths. Whether the slide earlier in the run put them there is not ruled out.
- **The plain fight's beam jets, with neither the slide nor the line-up,** survive the first pass and die about two minutes in (`docs/BOMBER-BEAM-LOSS.md`).
- **The slide** (`brain/bomberJetLineup.mjs` slidePilot) was built for head-on: inside 350 m and closing faster than 40 m/s, pass 40 m aside. `wrapJets` puts the line-up wrapper over the slide. `lineupPilot` can be used without it.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No code change.** Six arms: the page's jets at scale 2 as it is, the jet default, 300 s, `regular` gunners, three fighters, starts `beam`, `stern` and `head-on`, each:
- **LINEUP:** as bomber.html flies them (`JL.wrapJets`: the line-up over the slide).
- **NOSLIDE:** the same line-up with no slide (`JL.lineupPilot` over the jet's own pilot).

**The fights.** Fresh seeds 8001-8032 (32, fresh in the bomber line). 192 fights.

**What is recorded:**
- **Per fight:** the bomber's end, and each jet's end.
- **Per jet:** the time it is destroyed or collides.

The height round's unflyable-arm rule applies.

**THE READINGS (fixed now):**
1. **The beam:** "**NO SLIDE WINS THE PAGE'S BEAM**" if beam NOSLIDE downs at least 8 more of its 32 bombers than beam LINEUP. "**NOT SHOWN**" otherwise.
2. **The first pass:** "**WITHOUT THE SLIDE THEY OUTLIVE THE FIRST PASS**" if beam NOSLIDE's median time of death (jets that die) is at least twice beam LINEUP's. "**NOT SHOWN**" otherwise.
3. **Head-on:** "**THE SLIDE EARNS ITS PLACE HEAD-ON**" if either of these holds. "**NOT SHOWN**" otherwise.
   - Head-on NOSLIDE downs at least 4 fewer bombers than LINEUP.
   - It loses at least 10 more jets.
4. **The stern:** "**THE STERN IS NO WORSE WITHOUT IT**" if stern NOSLIDE downs no more than 2 fewer than LINEUP. "**NOT SHOWN**" otherwise.

**What the readings mean for the page (written now):** if readings 1 and 4 are shown, the page's jets would do better on the beam and no worse from behind without the slide. If reading 3 is also shown, the slide belongs on the head-on start only. Changing the page is Keith's call.

**Also reported, per arm:**
- bombers down;
- jets lost, by how;
- the median time of death.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, NO SLIDE WINS THE PAGE'S BEAM | 35 |
| Reading 2, WITHOUT THE SLIDE THEY OUTLIVE THE FIRST PASS | 45 |
| Reading 3, THE SLIDE EARNS ITS PLACE HEAD-ON | 60 |
| Reading 4, THE STERN IS NO WORSE WITHOUT IT | 70 |
| No arm unflyable | 90 |

**What it will not say.**
- It covers scale 2, `regular` gunners, the jet default and radii as they are.
- It does not try other slide settings.

**Cost:** 192 fights. The tool will be `tools/ship/bomberLineupNoslide.mjs`. Its output, `brain/rig-results/bomber-lineup-noslide.json`, is committed unread, then read once with `--read`.
