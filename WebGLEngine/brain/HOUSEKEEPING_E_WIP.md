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
