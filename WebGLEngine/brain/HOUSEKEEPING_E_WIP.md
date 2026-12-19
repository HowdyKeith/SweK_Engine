# HOUSEKEEPING ROUND E -- the debts I have been carrying (registered 2026-12-19 before any of it is run or changed)

Keith asked for it ("lets do 1 through 4", after "Suggest rounds"). It is the first of four rounds and the only one that changes tooling, so it is registered
on its own, small, and every item has a pass condition written here before the item is touched. No threshold is moved and no red is registered or budgeted
to get green: a red is fixed, or said, with its reason.

## 0. What I know before starting, and what I do not

* `gateReach-selfcheck` is red at the published main as well as here, one row: the physics census is recorded at 588 and the tree has **608**. I ran the
  census's own compare (read only): `GREW, 20 added, every one named, totals reconcile exactly` -- physics/learned +14 (the NeDO lab line, 2026-12-08 to
  2026-12-16: clothPairsWgsl, datWgsl, nedoClothProposer, nedoF32, nedoLabScene, nedoNet, nedoNetFast, nedoNetSimd, nedoResident, nedoResidentContact,
  nedoSolver, nedoWgsl, nedoWgslFused, nedoWgslWide), physics/mechanics +4 (depthCharge, hedgehog, kgun, surfaceShip: the sub-vs-ship line, 2026-11-28 to
  11-30), physics/xpbd +2 (clothSelfContact, incrementalPotential). Each has at least one gate naming it (searched by name). None arrived with a round that ran
  this gate, which is over the quick sweep's 3,000 ms budget (11 s), which is how a red goes unread.
* `orphanScan-selfcheck` and the full `afterVerdict --changed` were NOT run for Rounds C and D. I said so in both closing reports. Their results are not known.
* The timing record has `orphanScan-selfcheck` at 31,530 ms (I measured about 400 s once) and `moduleRefs-selfcheck` at 77,472 ms (I measured 1.9 s once).
  Both are stale readings, not measured here today.
* `ringFloorCost-selfcheck` went red in a verdict under load and I called it a false red without a count; I do not have its red rate alone or under load.
* **I listed a `startsWith` defect in `tools/ship/takeLplc2Population.mjs` in earlier reports and did not record what it is.** The only `startsWith` in that file is
  the eye-map guard, written seven times: `emReal === root || emReal.startsWith(root + path.sep)`, with `emReal` from `fs.realpathSync`. My candidate is that on a
  case-insensitive filesystem (win32, default macOS) a differently-cased spelling of a path inside the repository passes it, so the guard that keeps Zhao's
  values outside the repository could be bypassed by spelling. That is a hypothesis from reading, not a thing I have seen fail.

## 1. The items, each with its pass condition

| id | item | pass condition (written now) | forecast |
|---|---|---|---|
| E1 | re-record the physics census 588 -> 608 with the reason | `populationCensus.mjs --write` run AFTER the compare above (it is), the gate's header history gets one entry naming the 20 modules, their areas, the dates, that they are gated and that none came from this round; `gateReach-selfcheck` green; `population-census.json` differs from before only in the 20 added modules and the totals | 97 |
| E2a | run `orphanScan-selfcheck` on this tree | exits 0 (its baseline holds); if red, the added candidates are named and each is fixed or said | 80 |
| E2b | run `afterVerdict --changed` against main | every selected gate green; each red named, and fixed or said (NOT registered, NOT budgeted) | 55 |
| E3 | re-time `orphanScan` and `moduleRefs` with `sweepRotation --gate <name> --write` | each entry rewritten with a fresh `at`, or the rotation's own refusal (a held outlier) is quoted; `sweepCoverage`, `declaredCost`, `budgetExile`, `staleness` still green after | orphanScan reads at least 5x its old figure 85; moduleRefs reads at most 10 s 80; both written (not held) 60 |
| E4 | `ringFloorCost-selfcheck`: its red rate alone (20 runs) and with 4 busy loops beside it (20 runs) | the two counts printed. If under load it goes red at least once and alone it never does, I add a re-measurement of the red section ALONE inside the gate (as `sweepRotation` retries a cap alone) and sabotage it: the floor made 3x costlier must STAY red after the re-measurement, or the re-measurement is wrong and is removed | red at least once under load 60; zero reds alone 85 |
| E5 | the `startsWith` defect | step 1 is a demonstration: a pure helper `insideRepo(p, root, platform)` with a case-fold on win32 and darwin, and a failing case for the current expression on a folded spelling. If I cannot demonstrate a defect I DROP the item and say so (not "fixed"). If I can, the seven sites call the helper, a gate row drives the helper per platform (as `hardwareArgsFor` is driven), sabotaged | demonstrable on a case-folded win32 spelling 55 |

## 2. What each miss would say

E1 missed (red after the re-record): the census compare and the gate disagree about the population, which is a defect in the census tool and not a growth. E2a or
E2b red: the rounds I added to the tree left something unreachable or a record stale and I did not know it. E3 held outlier: the rotation's rule for a box that
is not the record's owner stopped it and I report that and leave the stale figures stale (a stale reading said plainly beats an overwrite the rule refused).
E4 zero reds under load: the false red is not reproducible with four busy loops and I say that without fixing something I cannot see. E5 undemonstrable: dropped.

## 3. What is NOT in this round

`nextRounds.mjs` (not mine to edit). The full sweep. `takeLplc2Population.mjs` beyond the eye-map guard. Older gates statically importing their tools, `--warmup 0`
being unreachable from some command lines, five tools with `process.exit` and no main guard, and a `// Run:` line for Run gates: noted in earlier reports and
still not done; they are not this round's items and I do not hide them by omission.

## 4. ADDENDUM (written after E2a and E2b were run, before E6 is touched): what they found

* **E2a HELD**: `orphanScan-selfcheck` ran 0 FAIL in a serial run of about 7 minutes (and again green inside E2b).
* **E2b: 85 of 88 gates green, 3 RED** (about 20 minutes): `gateSweep-selfcheck` ("7 STILL UNSWEPT"), `recordDrift-selfcheck` (4 stale derived records) and
  `timingKind-selfcheck`. I forecast 55 percent for "all green"; it was not. **One cause**: the seven gates that Rounds B, C and D added
  (`flyChainDelta`, `flyChainDeltaRun`, `flyBridgeSpread`, `flyBridgeSpreadRun`, `spriteStack`, `spriteStackRun`, `pinball11`) left four derived records stale,
  which `recordDrift.mjs` names and which I did not ask it about when I closed those rounds ("asked before the verify, not after": I ran the knowledge index, staleness,
  orreryFleet and gateReport re-bakes, and not this tool):
  (a) `gateSweep.mjs`: no closing names the seven;
  (b) `sweep-timings.json`: the seven have no runtime, capture stamp or kind;
  (c) `assertionShape.mjs`'s census pin: gates 3048 -> 3055, copies 2963 -> 2970 (the same shape as the dated lines above it);
  (d) `vba/runtimeGap.mjs`'s twelve-row capability census: files 7517 -> 7533, ES modules 7163 -> 7179, closures as values 6893 -> 6908, async/await 3011 -> 3020,
  typed arrays 2233 -> 2243, Promises 892 -> 894, performance.now 391 -> 398, WebGL 225 -> 226 (the figures `recordDrift` printed).
* **E6, the item this adds**: close the four. (a) is a new closing `since660` in `gateSweep.mjs` naming the seven, honestly claimable only after each is RUN green
  ALONE and serially on this tree -- which is also how (b) is done: `node tools/ship/sweepRotation.mjs --gate <gate> --cap-s 600 --write` for each, as v4950's
  closing did for its 58, with its own refusal (a held outlier, a cap) quoted if it refuses. (c) and (d) are read off the gates' own counts with a dated line each
  that says what moved them, as the lines above do. **Pass**: `gateSweep`, `recordDrift`, `timingKind`, `assertionShape`, `runtimeGap` and `sweepCoverage` /
  `declaredCost` / `budgetExile` / `staleness` green, and `afterVerdict --changed` re-run is 88 of 88 (any red named, and fixed or said). Forecast 85 that it is
  88 of 88 on the re-run (the rotation's writes touch the record the 51 timing-record gates read, which is how E2b found three reds in the first place).
* Records made by me, not on Keith's direction, said here as everywhere: the sweep closing, the timings, the two census pins, the census re-record of E1.

## 5. RESULT (written after the work, scored against section 1; nothing above this line was changed after the code)

| id | forecast | what happened | scored |
|---|---|---|---|
| E1 | 97 | `population-census.json` 588 -> 608 after the compare (20 added: physics/learned +14 NeDO line, mechanics +4, xpbd +2, each dated, all gated, none from this round); `gateReach-selfcheck` green | HELD |
| E2a | 80 | `orphanScan-selfcheck` 0 FAIL, about 7 minutes serial | HELD |
| E2b | 55 | `afterVerdict --changed`: 85 of 88 green, 3 RED (gateSweep, recordDrift, timingKind), one cause (four derived records stale after Rounds B, C, D) | MISSED |
| E3 | 85 / 80 / 60 | orphanScan 31530 -> 410383 ms (13.0 x, the rotation flags it "materially slower" and stays over budget); moduleRefs 77472 -> 1563 ms (back under budget, 1.6 s); both written, no refusal | HELD, HELD, HELD |
| E4 | 60 / 85 | `ringFloorCost-selfcheck` alone 0 of 20 red; with four busy loops beside it 1 of 20 red; so a false red under load existed and none alone | HELD, HELD |
| E5 | 55 | the case-spelling bypass of `startsWith` demonstrated on `path.win32` strings; fixed (seven sites call one `insideRoot`, `path.relative`) | HELD |
| E6 (added) | 85 (that the re-run is all green) | first re-run: 82 of 84 green, 2 RED (below); third full pass after both fixes: **84 of 84 green** | MISSED on the first pass, then met |

**E3, said exactly.** The seven gates of Rounds B, C and D (flyChainDelta, flyChainDeltaRun, flyBridgeSpread, flyBridgeSpreadRun, spriteStack, spriteStackRun, pinball11)
were each re-timed alone with `sweepRotation --gate ... --cap-s 600 --write` (561, 4965, 8918, 2385, 10822, 1412, 59838 ms); flyBridgeSpreadRun's 1412 ms is its skip
of the registered rig run on Linux, not a measurement of the run. The `gateSweep.mjs` closing `since660` (swept 7, green 7) says what was and was not claimed.

**E4, said exactly.** The fix is a re-measurement of the flatness row's first reading when it misses the 0.35 line (`flatConfirmed`), red only if the second also misses,
with sabotages K1-K6 logged in the gate (K5's first draft went 0 red because a quiet run never retries; the live row's injectable first reading was added for it, and
its first assertion was itself flaky 8 of 60 under load and now asserts wiring only). **What is still not clean:** over 120 loaded runs of the changed gate the flatness
row stayed red once (both readings 1.38 x; a re-measurement does not rescue a box that is slow for both) and one other run went red on section 1's error-bar row, a
row I did not touch. I did not widen the line or add a third reading to chase it.

**E5, said exactly.** Deviation from the registered plan: the helper is one non-exported line inside `takeLplc2Population.mjs` (that file is export-free on purpose), the gate
(`brain/lplc2Population-selfcheck.mjs`) reads that line out of the command's source and runs it against `path.win32` and `path.posix`, and counts the seven sites; there is
no new gate file. Sabotages P1-P8 are logged in the gate (P4's first version went 0 red: it removed a branch that was redundant, and the branch was deleted). **Unverified here:**
that `fs.realpathSync` on win32 returns the case the caller typed (Node's documented behaviour; this box is Linux). The fix is correct either way.

**E6, the two reds the first re-run found, both on records my E3 re-times moved.** (a) `observedGates-selfcheck`: the ledger was 7 gates behind -> `observedGates.mjs --write`
(lag 0). (b) `slowCensus-selfcheck`: moduleRefs, now measured at 1.6 s, was still in `redCensus.UNCONFIRMED_SLOW`, so "every register gate is skipped over the budget"
read 59 of 60 -> moved out by the register's own documented exit (`MEASURED_OUT_OF_SLOW`, the way orphanDisposition left at v4571). The 33 gates that read `redCensus`: all green.
`orrery-fleet.json` was also re-baked once (the E5 edit moved two importers' byte sizes), found by `budgetExile` on a live exit-1 reading. The selected set was 84 gates, not
88: what it selects is what the branch has changed and what reads the timing record, and that moved.

**Records and edits made by me and NOT on Keith's direction, said here as everywhere:** the census re-record (E1), the `since660` closing, the seven timings and the two
re-times, the two census pins (assertionShape, runtimeGap), the ringFloorCost change, the takeLplc2Population change, the observed-gates ledger write, the redCensus
exit of moduleRefs, the orrery-fleet re-bake.

**Found and NOT fixed (not caused here; each said once and left):**
* `winPathLint-selfcheck` and `winPathLintCmd` are RED on this branch and on origin/main: rule W4 (a `path.relative` printed with no normalisation) reads **28** against a
  baseline of 0 since 2026-12-10. The 28 sites are other chats' files from 2026-12-13 to 12-18 (headToHead137 to 165 Cmd, three bomber tools, flywireFetch). None is mine, none
  is in this round's changed set, and removing 28 lines across 28 other files by marking them `win32-ok` is a decision I leave to Keith; the next verdict will name them as new reds.
* `orreryPost-selfcheck`: its row "CONTROL: the page is PAUSED" flakes: 3 red runs in 16 (1 of 4, then 1 of 10 alone, and once inside `budgetExile`'s live read). Not touched.
* `budgetExile` still prints "17 of the 378 exiles exit non-zero ... 17 on no register at all" (a described line; the gate passes).
