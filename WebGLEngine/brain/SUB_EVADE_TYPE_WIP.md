# Submarine duel: does the pingEvery effect follow the opponent? (REGISTRATION 19 of the evade reads; 2026-11-17; UNNUMBERED; A READ OF RECORDS, NO GEOMETRY IS FLOWN; REGISTERED BEFORE THE RECORDS OF ROUNDS 9 AND 10 EXIST)

Keith, 2026-11-17: "lets work through all 3" (the three candidates the HELD RESULT of `brain/SUB_EVADE_ABROAD_WIP.md` left). **This is the third: a pingEvery by opponent-type interaction.** The abroad note found the effect of league7100's value 25 following the base edge (-0.92 on DEV, -0.83 on HELD, over fourteen opponents); this note asks, **before the records of the next two rounds exist**, whether the effects of the three rounds follow a property of the opponent, in the one way a read of fourteen opponents can: a rank correlation per cell.

**What this changes in shared files, said first: nothing.** New files only: this note, `tools/ship/takeEvadeType.mjs` (the command), `tools/ship/takeEvadeType-selfcheck.mjs` (its gate), `brain/subEvadeTypeDev.json` and `brain/subEvadeTypeHeld.json`. It imports, and does not edit, `tools/ship/takeSubLeague.mjs` (`loadRuns`, `decided`, `signed`). **It flies nothing**: its data are the records of `SUB_EVADE_ABROAD_WIP.md` (`brain/subEvadeAbroadDev.json`, `brain/subEvadeAbroadHeld.json`), `SUB_EVADE_SHORT_WIP.md` (`brain/subEvadeShortDev.json`, `...Held.json`) and `SUB_EVADE_PINGAWAY_WIP.md` (`brain/subEvadePingawayDev.json`, `...Held.json`), and the boats' thetas of the files.

## 1. What is known

* **The abroad records have been read** (their numbers are in `SUB_EVADE_ABROAD_WIP.md`): league7100 with 25 and with 40 against the fourteen other boats; **the effect at 25 correlates with the base edge (the edge of the unchanged league7100 against that boat) at -0.92 (DEV) and -0.83 (HELD); at 40 at -0.60 and -0.45.** **They are the SEEN cells of this note**: their correlations are reported and labelled post-hoc and are not counted in the headline.
* **The records of rounds 9 and 10 do not exist.** Their cells are the **REGISTERED cells**: league7100 at 4.0, 6.0 and 12.0 (round 9); league7001 and exploit7204 at 16.0 and 30.0 (round 10): **7 cells**.
* **The opponents' own numbers** (the finals of the files; G's generation 0): pingEvery, trackSpeed, evadeSpeed and evadeTurn.

## 2. The question and the cells

**The question:** across the fourteen opponents of a hunter, does the effect of a pingEvery arm rise or fall with a property of the opponent: **the base edge** (how much the unchanged hunter beats it), **its pingEvery, its trackSpeed, its evadeSpeed or its evadeTurn**?

**A CELL** is one (hunter, value) of the three rounds; in a cell each of the hunter's fourteen opponents has an **effect** (the paired difference of the arm over the hunter against that opponent, the edge) and the five **features**. **The statistic:** the **Spearman rank correlation rho** (Pearson on the ranks, ties given the mean rank) of the effect with a feature over the fourteen opponents. **A feature FOLLOWS in a cell, with the sign of rho,** iff |rho| is **0.6 or more** (for fourteen points a rho of 0.54 is the two-sided 5% point and 0.65 the 1% point: 0.6 is between).

## 3. The reads and the order

* **The DEV read** reads the DEV records of rounds 8, 9 and 10; **the HELD read** (the rules are about it) reads their HELD records. **Neither flies a geometry; no set of geometries belongs to this note.** `node tools/ship/takeEvadeType.mjs dev [--write]` (free to read; `--write` records `brain/subEvadeTypeDev.json` once) and `node tools/ship/takeEvadeType.mjs held --write` (reads the HELD records once; refuses without a recorded DEV that has R0 and no failed check, without `--write`, or if its record exists).
* **The order of work:** this note (now); the command and its gate **when the DEV records of rounds 9 and 10 exist** (it can be written earlier on made-up records); the DEV read after them; **the HELD read only on Keith's word, and only after the HELD records of rounds 9 and 10 exist** (which are flown only on his word).
* **Amendments:** as in the other notes: only dated, only before the HELD read.

## 4. The rules (MY CHOICES, said; Keith may set them differently)

* **R0 (the premise):** the six records of the read (the DEV or the HELD of rounds 8, 9 and 10) exist, list **no failed check**, and have the cells (abroad: league7100 at 25 and 40; short: league7100 at 4, 6, 12; pingaway: league7001 and exploit7204 at 16 and 30), **each with 14 finite effects**. On DEV, if R0 fails the HELD read is not made by this registration.
* **RT1 THE FOLLOWING:** for each feature, over the **7 registered cells**: k+ = the cells in which it FOLLOWS with a positive rho, k- = with a negative rho.
* **RT2 THE TYPE:** a feature is **"A TYPE"** iff **k+ or k- is 6 or more of the 7 and the other is 0**. **THE HEADLINE:** **"TYPE: <the features that are a TYPE, in the order baseEdge, pingEvery, trackSpeed, evadeSpeed, evadeTurn>"** or **"NO TYPE"**.
* **What the bar costs, said before the read:** one correlation of this size is decided by chance in about 2.5% of the cases (two-sided). **But the seven cells are not seven independent draws**: they share their opponents and features, the three cells of one hunter (and the two values of the others) have nearly the same effects, and the features are correlated with each other (the base edge itself depends on the opponent's evade numbers). **"A TYPE" is therefore a weaker statement than 6 of 7 correlations would be, and I read it as a pattern across cells, not as seven tests.** A feature that follows is read with its own correlation with the base edge (reported for each hunter).
* **Reported with the read, not in a rule:** every rho (7 registered cells and the 2 seen cells, five features); k+ and k- for the registered cells and **also with the two seen cells**; **each feature's rank correlation with the base edge for each hunter**; the opponents' features; the forecast quantities as yes/no. **Any reading of why is post-hoc and labelled.**
* **Checks that void the read, said and not weighed. Every one is an identity or a file's own number:** each record's `checks` is empty; each record's `set` is the one read (`dev` or `held`); each cell has the 14 opponents of its hunter (the fifteen boats but the hunter) in the order of `BOATS`, each once; every rho is in [-1, 1]; **the features are the finals' numbers of the files** (an opponent's pingEvery of league7001 is 4, of league7100 8.3 ...: read from the thetas, G from generation 0).

## 5. Forecasts, written before any record of rounds 9 and 10 exists (probabilities, mine)

| forecast | probability |
|---|---|
| R0 holds on DEV | **88** |
| R0 holds on HELD | **88** |
| the HELD headline is "NO TYPE" | **45** |
| "TYPE" includes baseEdge | **38** |
| "TYPE" includes pingEvery | **12** |
| "TYPE" includes trackSpeed | **12** |
| "TYPE" includes evadeSpeed | **8** |
| "TYPE" includes evadeTurn | **8** |
| the base edge FOLLOWS (|rho| 0.6 or more) in at least 4 of the 7 registered cells | **55** |

Why these: **the abroad cells are the only data**: the base edge followed strongly at 25 and moderately at 40 for league7100; the base edge is itself a result of how well the opponent evades and tracks, so it carries most of the opponent's properties at once, which is why I put it ahead of the single numbers (38 against 8 to 12); but **seven cells of three kinds of hunter and values on both sides of the hunter's own (round 9 is below and above league7100's 8.30) is a harder test than the one seen cell**, and the sign of the base-edge correlation need not be the same for a shorter interval and for a longer one, which a headline of "NO TYPE" would show (45). R0 is a failure of a file's existence or a failed check, not of an effect: 88 allows for a round whose DEV record is void.

## 6. What a result would not say

* **A mechanism, or that the property is what drives the effect** (fourteen opponents, five correlated features, seven dependent cells); **anything about a boat other than the fifteen**; **anything about a hunter other than league7100, league7001 and exploit7204** or a value other than those of the three rounds.
* **A TYPE that is the base edge alone:** the base edge is the unchanged hunter's own result against the opponent, so it is a reading of the pair and not of the opponent.

## 7. Cost

No flights: the command reads six records and the thetas; its gate and a sabotage pass are the work.

## AMENDMENT A (2026-12-05; written after the command `tools/ship/takeEvadeType.mjs` and its gate `tools/ship/takeEvadeType-selfcheck.mjs` were written, BEFORE the command has read any real record, and before any HELD read)

**0. Why this amendment is dated 2026-12-05 and not 2026-11-17.** This note was registered on 2026-11-17 and shipped on main as a document with v4927; its command was never built. Keith said "build round 11" on 2026-12-05. **Nothing in sections 1 to 7 is changed by this amendment; it says how the registration is read by the code, where the sentence left a choice, before data.**

**1. What is built.** `node tools/ship/takeEvadeType.mjs dev [--write]` (free to read; `--write` records `brain/subEvadeTypeDev.json` once) and `held --write` (refuses without a recorded DEV that has R0 and no failed check, without `--write`, if `brain/subEvadeTypeHeld.json` exists, or while a HELD record it needs is missing). **There is no smoke mode: nothing is flown.** It reads records and the files' thetas and imports no duel or tournament module.

**2. How the registration is read (said before data).** (a) **"The six records of the read" (section 4, R0): a read reads THREE records** (the DEV or the HELD of rounds 8, 9 and 10); six exist in all. R0 is about the three of the read. (b) **The statistic is computed exactly:** the ranks are kept doubled, as integers, so Sxy, Sxx and Syy are exact, and **"|rho| is 0.6 or more" is tested as 25 Sxy^2 >= 9 Sxx Syy**: a rho that is exactly 0.6 FOLLOWS (a float rho of 0.5999999999999999 would not decide it). (c) **A rho that is not defined (a constant vector, a value that is not finite) voids the read** by the registered check "every rho is in [-1, 1]"; it is not "does not follow". It cannot happen on the real records (each feature has 6 to 14 distinct values over a hunter's fourteen opponents; the effects are continuous). (d) **R0 and the void-checks overlap** (a record's `checks` is in both): whenever R0 fails a check fails too (a cell that is missing, not of 14 opponents or not finite fails the order or the rho check); R0 is what the HELD gate reads from the DEV record (`rules.replicates`), the checks are what voids a read. (e) **"Each feature's rank correlation with the base edge for each hunter" is reported per round and hunter** (league7100 appears in two rounds with two sets' base edges; each is its own measurement, from its own record). (f) **"The base edge FOLLOWS in at least 4 of the 7 registered cells" counts either sign** (k+ plus k-). (g) The headline lists the features separated by `, `. (h) **The seen cells are in the report and in a second k (with the seen cells); the headline and RT2 use the 7 registered cells only.**

**3. What the gate reads of the real records, said.** The gate builds made-up records (a synthetic world of five feature permutations with |rho| below 0.21 against each other, and records built from the files' real thetas) and **reads the three real DEV records only for their structure** (the nine cells with the fourteen opponents of each hunter in the order of BOATS and the files' evadeSpeed and evadeTurn, no check, premise R0): **no rho and no headline of a real record is printed by the gate.**

**4. What I already know, said before the read (the DEV notes of the three rounds report base-edge correlations, post-hoc and labelled).** `SUB_EVADE_ABROAD_WIP.md`: league7100's effect at 25.0 against the base edge **-0.92 (DEV), -0.83 (HELD); at 40.0 -0.60 and -0.45**. `SUB_EVADE_SHORT_WIP.md`: **+0.88 at 4.0, +0.72 at 6.0, +0.01 at 12.0** (the DEV note's own correlation, Pearson). `SUB_EVADE_PINGAWAY_WIP.md`: **Pearson -0.95 and -0.86 (league7001 at 16.0 and 30.0), -0.95 and -0.88 (exploit7204); Spearman -0.58, -0.67, -0.49 and -0.47**: by this note's statistic the base edge would FOLLOW in only one of those four cells on DEV. **So the base edge's role has been seen on the DEV records of all three rounds, as a Pearson correlation in two of them; the other four features have not been looked at in any round.** The forecasts of section 5 were written before any of this and stand as written. **The DEV read is free; the rules are about HELD.**

**5. What is not changed:** the cells, the five features, the statistic, the bar (0.6), the type rule (6 of the 7 with the other sign at 0), the headline wording, the forecasts and their probabilities, the checks, the order of work (the DEV read now; the HELD read only on Keith's word and only after the HELD records of rounds 9 and 10 exist).

## FREE DEV READ (2026-12-05; `node tools/ship/takeEvadeType.mjs dev`, no `--write`: NOTHING IS RECORDED; exit 0, no check failed)

**Process, said plainly.** Keith said "build round 11" (2026-12-05). The command and its gate are built (the gate's sabotage log is in its header: three passes, the last 534 mutants, 469 red, 58 crash, 7 alive, all equivalent). **The DEV read is free by section 3 and has no smoke mode (nothing is flown), so I ran it once on the three real DEV records to see that the command works on them and to disclose it before any HELD read (Amendment A item 4 said what I already knew).** **It is not recorded: `dev --write` (once, `brain/subEvadeTypeDev.json`) and the HELD read wait for Keith's word, and the HELD read also waits for the HELD record of the short round (135001 to 135096), which is not flown.** The numbers are the command's.

**R0 holds** (the three DEV records list no failed check; the nine cells have 14 finite effects each). **RT2 THE HEADLINE: "NO TYPE".** No feature follows in 6 of the 7 registered cells with one sign: **k+ 0, k- 1 for the base edge (pingaway league7001 at 30.0: rho -0.666), k+ 0, k- 0 for pingEvery, trackSpeed and evadeSpeed, k+ 0, k- 1 for evadeTurn (short at 4.0: rho -0.620)**; with the two seen cells the base edge FOLLOWS in 2 of 9 (also abroad at 25.0: -0.631) and evadeTurn in 1.

| cell (registered unless said) | baseEdge | pingEvery | trackSpeed | evadeSpeed | evadeTurn |
|---|---|---|---|---|---|
| short league7100 at 4.0 | +0.477 | +0.071 | +0.110 | -0.314 | **-0.620** |
| short league7100 at 6.0 | +0.349 | +0.088 | +0.156 | -0.367 | -0.594 |
| short league7100 at 12.0 | -0.033 | +0.370 | +0.177 | -0.073 | +0.108 |
| pingaway league7001 at 16.0 | -0.578 | +0.035 | -0.392 | +0.427 | +0.594 |
| pingaway league7001 at 30.0 | **-0.666** | -0.143 | -0.295 | +0.255 | +0.568 |
| pingaway exploit7204 at 16.0 | -0.490 | -0.129 | -0.587 | +0.308 | +0.523 |
| pingaway exploit7204 at 30.0 | -0.473 | -0.157 | -0.523 | +0.211 | +0.598 |
| abroad league7100 at 25.0 (SEEN) | **-0.631** | -0.195 | -0.177 | +0.284 | +0.563 |
| abroad league7100 at 40.0 (SEEN) | -0.345 | -0.343 | -0.551 | +0.226 | +0.585 |

**The forecast quantities on this read:** NO TYPE yes; TYPE includes baseEdge, pingEvery, trackSpeed, evadeSpeed, evadeTurn all no; **the base edge FOLLOWS in at least 4 of the 7 registered cells: no (1)**. **Scored on this read** (the DEV read, not the HELD read the rules are about): "R0 holds on DEV" (88): **TRUE**. The others stand as written for HELD; **on this read two would be wrong as the larger side: "the HELD headline is NO TYPE" (45: a TYPE was the likelier outcome, the read is NO TYPE) and "the base edge FOLLOWS in at least 4 of 7" (55: it follows in 1)**; the five "TYPE includes ..." forecasts (38, 12, 12, 8, 8: all under 50, none included) would be right.

**What the read shows beyond the registered reading (POST-HOC, labelled, not a rule of this note, and not counted):**
* **evadeTurn is the feature that comes closest, with the sign of the side of the hunter's own value, and the bar of 0.6 cuts it:** over the six cells whose value is above the hunter's own pingEvery (the four pingaway cells and the two seen cells) its rho is **+0.523 to +0.598** (**+0.598** at exploit7204 30.0 is 0.002 under the bar and **+0.594** at league7001 16.0 is 0.006 under it; no cell above the hunter's own value is at or over it), and over short at 4.0 and 6.0 (below league7100's own 8.30) it is **-0.620 and -0.594**; it is +0.108 at 12.0. **Seven of the nine cells have an evadeTurn rho between 0.52 and 0.60 in size, within 0.08 under the bar; one (-0.620) is across it; one (+0.108) is far from it. "NO TYPE" is a statement about the bar and not about an absent pattern.**
* **The base edge and evadeTurn describe the same split of the boats.** In all four (record, hunter) lists of the three DEV records **the four boats with the lowest base edge all have an evadeTurn of 2.65 or more (league7100 2.70, league7001 2.80, league7103 2.80, exploit7200 2.80, exploit7204 2.65) and the ten others have 2.58 or less (the largest is exploit7202, 2.58)**, the fourth boat's base edge is +1.13 to +1.66 and the fifth's +2.42 to +2.54 (a gap of 0.85 to 1.30), and the other ten are all at +2.42 or more. The two clusters of `SUB_EVADE_PINGAWAY_WIP.md` (four boats below +1.5 and ten above +2.4) **are the boats that turn best and the boats that do not**, which is why evadeTurn correlates with the base edge at **-0.57, -0.75, -0.69 and -0.82** (the reported base-edge lines of this read) and why a rank statistic over fourteen opponents, which cannot see a threshold between two clusters, reads it as 0.5 to 0.6 and not as a step.
* **No mechanism is read.** A hunter's longer interval helping against boats that turn well and costing against boats that do not is a description of fifteen boats and one threshold, not an explanation; nothing here says that evadeTurn is the cause (the other features of the opponents were not looked at across the two clusters).

**What this does to the HELD read: nothing is changed.** The rules (NO TYPE or the TYPE list at 0.6 and 6 of 7) stand as registered; **a post-hoc threshold read (evadeTurn at about 2.6) is a different question and would be a new registration, not an amendment of this one.**

**Update 2026-12-06 (a dated line, not an amendment; no rule is changed).** The HELD set of the short round (135001 to 135096) was flown on 2026-12-06 (`SUB_EVADE_SHORT_WIP.md`, HELD RESULT; same headline as its DEV, no effect decided), so **the HELD records of all three rounds this read needs now exist** (`subEvadeAbroadHeld.json`, `subEvadeShortHeld.json`, `subEvadePingawayHeld.json`). **The HELD read (`held --write`, once) and the recording of the DEV read (`dev --write`, once) still wait for Keith's word.**

## DEV RECORDED AND HELD RESULT (2026-12-06; `node tools/ship/takeEvadeType.mjs dev --write`, then `held --write`, once each; exit 0 both, no check failed; records `brain/subEvadeTypeDev.json` and `brain/subEvadeTypeHeld.json`; nothing is flown)

**Process, said plainly.** Keith said "lets do the next round" (2026-12-06). **That could have meant this round's reads or a new round, and the HELD read is once-only, so I asked; he chose "Run round 11" (record DEV, then read HELD once), which is his word for the HELD read.** The DEV record written is **identical to the free read of the section above** (the same 39 lines, NO TYPE: `dev --write` is deterministic). The HELD read reads the HELD records of the abroad, short and pingaway rounds (`brain/subEvadeAbroadHeld.json`, `subEvadeShortHeld.json`, `subEvadePingawayHeld.json`); the numbers below are the command's.

**R0 holds on HELD** (the three HELD records list no failed check; the nine cells have 14 finite effects each). **RT2 THE HEADLINE: "NO TYPE".** The rule needs one sign in 6 or more of the 7 registered cells; **k+ and k- on HELD: baseEdge 0 and 2 (short at 12.0: -0.675; pingaway exploit7204 at 16.0: -0.714), pingEvery 0 and 0, trackSpeed 0 and 0, evadeSpeed 0 and 0, evadeTurn 3 and 0** (pingaway league7001 at 16.0 +0.601, exploit7204 at 16.0 +0.700 and at 30.0 +0.625). With the two seen cells: baseEdge 0 and 3 (abroad at 25.0: -0.723), evadeTurn 3 and 0.

| cell (registered unless said) | baseEdge | pingEvery | trackSpeed | evadeSpeed | evadeTurn |
|---|---|---|---|---|---|
| short league7100 at 4.0 | +0.301 | +0.416 | +0.003 | -0.275 | -0.338 |
| short league7100 at 6.0 | +0.081 | +0.127 | -0.182 | -0.222 | -0.183 |
| short league7100 at 12.0 | **-0.675** | -0.056 | -0.156 | +0.301 | +0.572 |
| pingaway league7001 at 16.0 | -0.442 | -0.157 | -0.238 | +0.218 | **+0.601** |
| pingaway league7001 at 30.0 | -0.429 | -0.143 | -0.238 | +0.207 | +0.585 |
| pingaway exploit7204 at 16.0 | **-0.714** | +0.106 | -0.543 | +0.328 | **+0.700** |
| pingaway exploit7204 at 30.0 | -0.525 | -0.129 | -0.555 | +0.279 | **+0.625** |
| abroad league7100 at 25.0 (SEEN) | **-0.723** | -0.319 | -0.033 | +0.218 | +0.519 |
| abroad league7100 at 40.0 (SEEN) | -0.429 | -0.431 | -0.540 | -0.002 | +0.360 |

**The forecasts of section 5, scored as the larger side on HELD (the set the rules are about; a forecast at 50 is not counted; none is):**

| forecast | probability | result |
|---|---|---|
| R0 holds on DEV | 88 | **right** |
| R0 holds on HELD | 88 | **right** |
| the HELD headline is "NO TYPE" | 45 | **wrong** (it is NO TYPE: a TYPE was the likelier outcome) |
| "TYPE" includes baseEdge | 38 | **right** (it does not) |
| "TYPE" includes pingEvery | 12 | **right** |
| "TYPE" includes trackSpeed | 12 | **right** |
| "TYPE" includes evadeSpeed | 8 | **right** |
| "TYPE" includes evadeTurn | 8 | **right** |
| the base edge FOLLOWS in at least 4 of the 7 registered cells | 55 | **wrong** (2) |

**7 of 9 right as the larger side; the two misses are the two the free DEV read had shown** (NO TYPE at 45 and the base edge at 55), and the same on DEV and HELD.

**What this says, inside the registered reading and no further.** **No feature of the five is a TYPE for the pingEvery effect on either set**: the base edge follows in 1 of 7 (DEV) and 2 of 7 (HELD) cells, evadeTurn in 1 and 3, and pingEvery, trackSpeed and evadeSpeed in none. **The registered answer is NO TYPE on both; the rule needed 6 of 7.** It says nothing about a mechanism, a boat other than the fifteen, a hunter other than the three, a value other than those of the three rounds, or the five features' interactions.

**What the two reads show beyond the registered reading (POST-HOC, labelled, not a rule of this note, and not counted):**
* **evadeTurn is the one feature with a stable sign in the longer-interval cells, and the bar cuts it.** In the four pingaway cells its rho is **positive in all eight reads (DEV +0.594, +0.568, +0.523, +0.598; HELD +0.601, +0.585, +0.700, +0.625), 0.52 to 0.70, and at or over 0.6 in 3 of the 8** (all on HELD); in the shorter-interval cells of the short round its rho does not keep a sign (DEV -0.620, -0.594, +0.108; HELD -0.338, -0.183, +0.572). **The registered 6 of 7 is therefore missed by three cells on HELD and by six on DEV, and by rho values that sit 0.002 to 0.04 under the bar in five of the seven pingaway reads that are not over it.**
* **The two clusters replicate on the HELD records:** in all four (record, hunter) lists **the four boats with the lowest base edge have an evadeTurn of 2.65 or more, and the other ten 2.58 or less** (the same boats as on DEV: league7100, league7001, league7103, exploit7200, exploit7204), with the fourth boat's base edge +1.16 to +1.88 and the fifth's +2.47 to +2.76. **The correlation of evadeTurn with the base edge is -0.84, -0.76, -0.72 and -0.70 on HELD (DEV -0.57, -0.75, -0.69, -0.82): the eight reads are -0.57 to -0.84.** pingEvery correlates with the base edge at -0.65 and -0.56 for the two comparators on HELD (DEV -0.35 and -0.44; not at the bar of 0.6 on DEV).
* **What a rank statistic cannot see:** a threshold between two clusters with noise inside each. **A contrast of the effect between the boats with an evadeTurn of 2.65 or more and the others is a different question from this note's, chosen after seeing these records, and would be a new registration on new geometries; it is not an amendment of this one and nothing here counts it.** No mechanism is read.
