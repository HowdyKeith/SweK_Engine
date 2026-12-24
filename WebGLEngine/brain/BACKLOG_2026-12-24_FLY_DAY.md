# The fly day's stages: the backlog through stage 15, and past it (2026-12-24; UNNUMBERED; writing only)

Keith, 2026-12-24: "lets backlog all Stages through Stage 15. Can we see past Stage 15?" Before that, on 2026-12-23: "i wonder what stage 13 and stage 14 could
look like? I do have another chat working on a environment for these flies to fly in, in case you were wondering. and another chat making the fly model", and
"did we have any ideas for stage 13 and 14 and maybe even stage 15?"

**Writing only.** The stages' states below were read from `brain/FLY_DAY_DEMO_WIP.md` (the design note, which registers each stage before its code) and from the tree at
`b2d529269` on `claude/inspiring-mayer-9mdcut`. No engine code was run for this note, and **nothing below is registered**: each stage gets its own registration in the
design note, with forecasts, before any of its code, as stages 1 to 12 did. Papers are cited from memory where it says so, and are not checked. Whether the data a stage
needs exists is **unchecked** unless a file in the tree is named. The other chats' flight environment and fly model are not on this branch: what is said of them is
Keith's words only.

## Where the day stands

- **Done (registered, built, gated, swept, run, read once):** stages 1, 1b and the Giant Fiber scale round (sections 6 to 8), 2 to 10 (sections 9 to 18), 12a (21,
  re-registered in 21.9 and read again in 21.11), 12a′ (23) and 12b (22, read in 22.8: HEARD SUPPORTED, SAFE NOT SUPPORTED; the left Giant Fiber spiked on all 100
  days, with the passer singing).
- **11a, the measured plume (section 19): BLOCKED at the converter (19.7).** The deposit's file holds `/dataset2` at (3600, 406, 216), not the code's `/dataset_1` at
  (3600, 216, 406). No value was read. Going on needs an amendment, registered before any value is read; whether to amend is Keith's call.
- **12a″, the two-step check (section 24, registered at 2414fcdbf): BUILDING.** The extract, the module, the fetch tool and the reader are written, not yet gated.
  Next: the gate and its sweep, 24.7, the fetch (committed unread), the one read (24.8).

## The backlog through stage 15 (OPEN unless stated)

| stage | the question | what it stands on | what is open | ready? |
|---|---|---|---|---|
| **11a** the plume (section 19) | Does the published plume-navigation model, ported, find the source in the measured plume? | the port and its gate (19.5); the deposit's file, in scratch, sha256 a45d85c0… (19.7) | Keith's call on the amendment (19.7) | waits on Keith |
| **11b** the plume act in the day (section 20, not written) | The plume act in the day and on the page | 11a | 11a's read | waits on 11a |
| **12a″** the two-step check (section 24) | Does JO-A reach the Giant Fiber in two steps, and with which sign? | the three male-CNS tables in scratch; `jo-outputs.json`, `ear-circuit.json`, `giant-fiber-input-signs.json` | the build's gate and sweep; then the fetch and the read | building now |
| **13** courtship | Does the day's male follow a moving female and sing to her, and does she slow for the song? | the chase's LC10a circuit (stage 4a: the 275 LC10a cells of each eye onto AOTU019 and AOTU025, then DNa02); 12b's song and ear; the pC1 cells in 12a's circuit | the female (a rule, or a second model); the arousal that turns the chase into courtship (P1 cells: in the male CNS, unchecked); the song choice (Coen et al. 2014's model, from memory); her slowing (Clemens et al. 2015, from memory). **12b found that the passer's song set off the left Giant Fiber on every day, so in the model as it stands a fly near a singer takes off, and courtship keeps a singer beside a listener. 12a″'s read says whether the wiring holds an inhibition that 12b's model leaves out** (an inference) | after 12a″'s read |
| **14** flight in the other chat's environment | In flight, does the fly turn in saccades away from expansion (Tammero and Dickinson 2002, from memory), and does the plume act surge upwind and cast when it loses the odour (van Breugel and Dickinson 2014, from memory)? | the loom circuits in `vendor/male-cns` (LC4, LPLC2, LC6, LC16); stage 7's direction; 11a's model | the other chat's flight environment and fly model (not on this branch); the interface between this tree's circuit outputs and that chat's flight model (none defined); 11a | waits on the other chats and on 11a |
| **15** one of three (Keith picks) | (1) **Learning that links forage and plume:** the mushroom body learns which odour is food in the forage act, and the plume act then follows only that odour's plume. (2) **The body:** the male CNS's descending neurons (DNa02 and the Giant Fibers are already in 12a's circuit) drive the other chat's fly model. (3) **Antenna grooming** through the JO cells that do not hear (Hampel et al. 2015, from memory) | (1) stage 3's forage learning, `vendor/male-cns/mushroom-body-circuit.json` and `pn-kc-circuit.json`, 11a; (2) the other chat's fly model; (3) the 534 other JO cells in 12a's circuit (21.1's count) | (1) 11a; (2) the other chat's model and an interface; (3) the grooming circuit's cells and a published account of it, unchecked | (1) after 11a; (2) after the other chat; (3) data unchecked. My pick, said before: (1) |

## Past stage 15 (ideas only: nothing checked, nothing registered, no forecast)

The male CNS release is a whole nervous system, the nerve cord too: the Giant Fibers' input types that 24.1 lists include nerve-cord interneurons (IN00A062) and
ascending neurons (AN12B001, AN19A038), so the nerve cord's cells are in the tables already in scratch (an inference from those names, read by the nerve cord's naming as I recall it). That makes the first two below
the readiest: their data is in hand.

| stage | the question | what it stands on | what is open |
|---|---|---|---|
| **16** the jump's motor end | Does the Giant Fiber reach the jump muscle's motor neuron (TTMn) directly, and the flight muscles' (DLMn) through PSI, as the classic escape pathway has it (from memory)? A wiring check like 12a′ and 12a″ | the same three tables, no download | whether the release names those cells (unchecked). **The Giant Fiber's synapses onto TTMn and PSI are partly electrical (from memory), and the tables count chemical synapses only, so a small count would not say the path is weak** |
| **17** wind from the antenna | The plume act's upwind direction from the JO cells that sense the antenna's deflection, not handed to it | 12a's circuit (its other JO cells); 11a | 11a; which JO subgroups carry wind (from memory: JO-C and JO-E), unchecked |
| **18** the male sings back | The song made by the male's own song command and the nerve cord's song circuit (pIP10, from memory), heard by a second fly's ear (12b): two brains in one scene | the male CNS (a male's, so its song circuit should be in it: unchecked); 12b; 13 | the song circuit's cells in the release, and how wing vibration becomes sound in the model |
| **19** taste and feeding | Shiu et al. (Nature 2024, from memory) ran the LIF model this tree runs (`brain/lifShiuWgsl.mjs`) on the FlyWire brain and found sugar-sensing neurons drive the proboscis motor neuron MN9 and bitter ones hold it back. The same test on the male CNS would test the model on a second animal's wiring | the model; the three tables | whether the release labels the taste neurons by receptor (unchecked); FlyWire's data is not in the tree |
| **20** the day's clock | The fly rests at midday and at night, its activity following the clock neurons (LNv, LNd, DN1 to DN3, from memory) | stage 4b's day clock; the tables | the molecular clock is not in any connectome: it needs a published oscillator model (none in the tree) |
| **21** the whole fly | The brain (this tree's circuits), the body (another chat's fly model) and the world (another chat's flight environment) in one closed loop: the end that stages 14 and 15 (2) lead to | 14; 15 (2) | everything at the seams between the three chats' work |

## What this note does not say

- No stage above is registered, and no forecast is made. A stage is defined in the design note when it is registered, and Keith can redirect any of it.
- The readiness column is a reading of what each stage needs, not a promise of order. Whether a release labels the cells a stage needs is unchecked for every stage
  that does not name a file in the tree.
- Nothing here was run, fetched or downloaded for this note.
