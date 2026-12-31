# Release preparation, open item 3 -- 2026-12-30

Branch `claude/release-prep-records-and-gates`, from `claude/busy-wozniak-3g5zgb` with
`b97ef8cac` (the backlog handoff) merged in. Items 1, 2 and 4 were left alone; nothing
was published and no version number was touched.

The evidence is beside this file: `sweep-2026-12-30-phase1.tsv` (every gate) and
`sweep-2026-12-30-phase2.tsv` (every candidate re-run alone). Both are
`code<TAB>ms<TAB>gate`.

## 1. The record checks -- PASS

`node tools/ship/recordDrift.mjs` first exited 1 with one stale row: 54 new gates owed
`sweep-timings.json` a runtime, a capture stamp and a kind. After part 2 below it exits 0
and all seven rows read ok. Re-run after the two record rebuilds in part 4: still 0.

    ok   assertionShape census  gates 3490 vs 3490, copies 3301 vs 3301
    ok   record censuses        200 records; frozenRecords 200, recordReach 200
    ok   sweep closings         0 with no closing name, 0 duplicate claims
    ok   knowledge index        3490 gates, rebuilt and byte-identical
    ok   instrument registry    no module with reportLines lacks an entry
    ok   sweep timings          every gate has a timing, a stamp and a kind, across 6 records
    ok   runtimeGap census      all thirteen rows agree, 8755 files

## 2. Times for the new gates -- DONE, 72 of them

This box OWNS the shared record (`boxId()` and the record's `host` are both
`linux-x64-4c-16gb-46f962`, `canonicalId` match true), so no foreign-write redirect
applied. `node tools/ship/boxTimings.mjs --record missing --times 1 --cap-s 300` found
**72** gates with no reading in the shared record OR this box's -- the 54 `recordDrift`
named plus 18 whose readings were in no record at all -- and timed each one ALONE.

46 ms to 63.8 s. **None capped.** Slowest: flySwarm 63790, flyKeys 58332, flyGlide 52340,
roomPaint 50712, flyRide 45258 ms.

**44 of the 72 are over the 3,000 ms quick-sweep budget**, so only the full sweep ever
runs them. One pass, not the ring's three: each gate has a reading, a stamp and a kind,
which is what the record was owed.

## 3. The full set of gates -- DONE, both phases

Phase 1, the documented method (`xargs -P 8` over every gate, 180 s each, appending
verdicts as they land), 3,490 gates:

    3316  exit 0
     144  cut at the 180 s limit (code 124) -- did not finish, not a verdict
      30  exit 1
     ----
     174  candidates

Phase 2, `gateSweep.mjs --phase2`, every candidate re-run ALONE with a 3,700 s budget so
even the slowest finishes. **No candidate hit that budget.**

    145  GREEN run alone -- FALSE REDS FROM THE PARALLELISM (83% of what phase 1 flagged)
     29  RED confirmed serially

For scale, v4279's full sweep had 7 false reds in 46 candidates (15%). This one has 145 in
174. The box is 4-core and phase 1 runs 8-way, so contention is heavier here; the serial
pass is what makes the number real, and it moved 83% of the answer.

## 4. The 29 confirmed reds

**None of them can be this branch's doing.** It changes exactly two files against the
handoff base -- `tools/ship/nextRounds.mjs` (backlog data) and
`sweep-timings.linux-x64-4c-16gb-46f962.json` (part 2's readings). The only red that reads
either is `definitionGates`, and its growth list names `ai-bridge/chunkVerify.mjs` and
`ai-bridge/deviceWorker.mjs` and nothing from `nextRounds.mjs` (checked: 0 mentions).

### Fixed here (1 of the 29, plus 1 I caused and fixed)

- **buildEngineCatalog** -- `engine-catalog.json`'s builtinDemos no longer matched a live
  parse of `main.js`. Its own failure names the remedy. Rebuilt with its builder,
  47 -> 48 demos, gate passes.
- **launchIndex** (NOT one of the 29 -- it was green in the sweep). The rebuild above
  turned it red: 645 entries shipped against 646 computed. The hazard the ritual warns
  about, a gate graded against the record from before a write. `launchIndex.mjs --write`,
  0 genuine name collisions, gate passes. `discovery` and `ritualCoherence`, the other two
  readers, stayed green.

### Not gradable on this box (3)

The checkout is SHALLOW (`git rev-parse --is-shallow-repository` = true, 15 boundary
entries, 2460 commits). The ritual's own note (v4838) says `orreryFleet` and `budgetExile`
read git history and "read RED whatever the tree holds" on such a clone, and must be
reported NOT GRADED rather than red. `git fetch --unshallow` is the remedy and **it cannot
run here**: GitHub answers 403, "GitHub authentication required", which is why work is
moving by bundle at all.

- **orreryFleet** -- 55277 ms. Also reports `male-cns: fleet 88, ejecta baseline 87` and
  ambiguous commit prefixes naming 0 commits, which is the shallow history.
- **budgetExile** -- 140667 ms.
- **orrery** -- 3658 ms, `firstSeen returns a date from git (null)`. Same family.

Grade these three on a full clone before the release goes out.

### Did not reproduce (1)

- **flyGlide** -- phase 2 recorded it red at 53126 ms; run alone again afterwards it
  exits 0. A flake, twice green. Worth a third reading on the rig.

### One unfinished file, three reds

`tools/flyTasteLoop.mjs` (new, from the bitter-taste round) is the single root cause of:

- **graveyard** -- "356 in the census against 355 recorded -- ARRIVED:
  tools/flyTasteLoop.mjs. These export functions and NOTHING calls them -- wire it, or
  delete it."
- **headToHead168** -- C3, "stray tools/flyTasteLoop.mjs". That gate pins which files may
  import `brain/lifShiuWgsl.mjs` (the Brian2-rule library). New fly code importing it is
  what H168's rule WANTS, so the `KEEP` list ought to name it -- but only once the file is
  wired. **I did not widen `KEEP`**: if the answer to graveyard is "delete it", the entry
  would be stale on arrival. Wiring it settles both; deleting it settles both.
- **orreryEjecta** -- `male-cns 88 dependants, ARRIVED: rain-garden-flight.html,
  tools/flyTasteLoop.mjs`.

### Content left mid-flight (6)

- **pageReach** -- NEW INVISIBLE PAGES: `room-corners.html`, `room-fly.html`,
  `room-headset.html`. They exist and `server.html` mentions none. Link them, or baseline
  them WITH A REASON.
- **registerResidue** -- `rain-garden-flight.html` is in neither list.
- **gateReport** -- ARRIVALS `flyViews-selfcheck.mjs` and `roomHeadset-selfcheck.mjs` each
  print a table of numbers and emit no report.
- **flyCourseLift** -- the registration and the tally-share round's results file are the
  SAME commit (26c9608d1), so the pattern was not named before the lives it is read on.
- **citedSources** -- the debt is 53 against a baseline of 51. Importing the two means
  inventing `grantorHoldsRights`, `licenceExists` and a `why` for each: judgements, not
  mechanics. 5 of the cited sources are (A)GPL reciprocal (NVForever,
  moonlight-vplus, ws-scrcpy-web, gradscii-art, Anti-Dump-Index).
- **definitionGates** -- the exported-symbol census grew to 391 / 855, naming
  `ai-bridge/chunkVerify.mjs` and `ai-bridge/deviceWorker.mjs`.

### Tree-growth ratchets (3)

Frozen numbers the tree has outgrown. Each needs a re-freeze with a reason, not a
widening.

- **runtimeGap** -- 8108 / 86 = 94x against v4462's frozen 167x.
- **constantRows** -- 126 of 130 contain `import.meta`.
- **inputSets** -- 1034 skippable, 1110 would run.

### Browser and page gates (4)

This box runs Chromium on SwiftShader, and the session that shipped v4943 already measured
three WebGPU gates failing here for that reason. Re-read these on the rig before treating
any as a defect.

- **flyRide** -- "IN THE HEADSET YOU SIT BEHIND THE FLY": both eyes, and the land coming
  along, fail.
- **flyRainLife** -- the page opens with a trained fly roaming, and the check fails.
- **songButton** -- "something must happen when the button is pressed with nothing filled in".
- **farGround** -- CRASHES rather than failing a row:
  `ReferenceError: voxelFly is not defined` at `farGround-selfcheck.mjs:158`. A real
  defect in the gate or in what it evals, not a threshold.

### The rest (4)

- **wasmDoors** -- `walkerParity-selfcheck.mjs` and `skipReading-selfcheck.mjs` (both via
  `gateSweep.mjs`) each have 1 `process.exit()` and no measurement. Remedy named: run
  under the hook (`WT.measureExit`) and convert the exit, or record the bail-outs in
  `DOORS_AT_V4840`.
- **traderGraph** -- `UNNAMED: repos/howdykeith/swek_engine/contributors -- the proxy
  reworded and tools/ship/refusalStack.mjs must be re-taken`. Its own CONTROL row also
  reports that `rate_limit` answers 200 with an AUTHENTICATED limit of 15000, so that
  control "has always been measured" against the wrong thing. Environment-shaped: this
  box reaches GitHub through a proxy that now answers 403.
- **tvpipeBridge** -- the bridge loads and serves every `/tv/` route before anything else
  in the block.
- **winPathGuard** -- 1 Windows-fragile path idiom.

### Roundhouse (2)

- **libmSensitivity** -- 1041541 ms, and its own failure text says the finding is not a
  defect: "top amplifier is adjoint.identity.shippedErrFrac at 4.89e+20 output ulps per
  input ulp -- which is what a period-doubling cascade DOES to a perturbation, not a
  defect". The check, not the physics, is what needs settling.
- **claimTrace** -- 246003 ms, `no gate has NEW untraceable claims -- APPEARED:
  chemicalPotentialBind (1)`. One new claim in the roundhouse needs a trace.

## 5. What was deliberately NOT done

- **No register was widened and no red was parked.** `redCensus.ALL_REGISTERED` is still
  empty and `standingReds()` still reads `{reds: [], capped: 13}`.
- **The orrery records were not re-baked.** The ritual bakes them AFTER the version bump,
  which is item 4, and their gates cannot be graded on this shallow clone anyway.
- **`KEEP` in headToHead168 was not widened** -- see above.
- **Nothing was published.** No version number, no changelog entry, no release.

## 6. ADDED 2026-12-30, after the report above: which reds are REGRESSIONS

Every red above was re-run at the published `v4953` (0102ac3c9) in a worktree on this same
box. That splits the 29 into reds the published version already has and reds this branch
introduces. **It also corrects part 4**: `flyRainLife` is NOT a SwiftShader red, and
`flyGlide` and `flyRide` are not branch-introduced.

### Green at v4953, red on this branch -- 19, of which 1 is fixed here

farGround, pageReach, graveyard, buildEngineCatalog (FIXED), headToHead168, citedSources,
tvpipeBridge, wasmDoors, registerResidue, inputSets, reportFresh, winPathGuard,
definitionGates, runtimeGap, constantRows, songButton, orreryEjecta, gateReport,
flyRainLife.

**18 are still red, and the published version does not have them.** They arrived with the
work joined into `claude/busy-wozniak-3g5zgb`. The next version cannot ship past them the
way v4953 shipped past its four, because v4953 was ALL GREEN on both Windows computers and
these are not environment-shaped: they are censuses, records and page links that moved
when files arrived.

### Red at v4953 too -- 6, pre-existing

- **traderGraph** -- the proxy's rewording. Environment, not the tree.
- **orrery** -- the shallow history, same as the two below.
- **flyCourseLift** -- the registration and results share a commit, a historical fact that
  will not change by itself.
- **flyRide** -- red at v4953 on this box as well. The browser attribution stands for this
  one.
- **flyGlide** -- red at v4953, green twice when run alone on this branch. Unstable in both
  directions; its reading is what needs settling, not the tree.
- **claimTrace** -- red at v4953 with the same message, `APPEARED: chemicalPotentialBind
  (1)`. The roundhouse claim needs a trace; it is not this branch's doing.

### Not gradable on this box -- 2

orreryFleet, budgetExile. Shallow checkout, and `git fetch --unshallow` cannot run while
GitHub answers 403.

### Already tracked with a decided disposition -- 1

**libmSensitivity** is `libm-prediction-2-adjoint` in the backlog, MEASURED 2026-11-29: two
of the top amplifiers are artefacts of a four-figure record and the real finding underneath
is a knife-edge at Math.round, not chaos. Its disposition is a register entry at ship time.
`v4953-left-red-checks` also names it, and postChain, as red on v4952 and run by no ship
step.

## 7. ADDED after GitHub came back: the shallow clone, and what it was hiding

`git fetch --unshallow` succeeded (10,285 commits, no shallow boundary, .git 1.8 G). That removes the v4838
cause for the three gates section 4 could only call NOT GRADED. All four git-reading gates were then graded
properly, and the answer splits two ways:

  orrery-selfcheck        exit 0, 0 reds  -- "firstSeen returns null" was the shallow clone, not a defect
  traderGraph-selfcheck   exit 0, 0 reds  -- its red was the proxy answering 403 during the outage
  orreryFleet-selfcheck   exit 1, 1 red   -- REAL: male-cns fleet 88, ejecta baseline 87
  budgetExile-selfcheck   exit 1, 3 reds  -- REAL, and a meta-gate: it reports the three below live

So two of the three were environment and two were genuine. Both genuine ones are now fixed, and the fix was a
record rebuild, not a widening:

  * world/orreryEjecta.mjs carried male-cns at 86 names with a DUPLICATE (lines 809 and 891). EJECTA_BASELINE
    reads the array's LENGTH while dependantsOf() returns DISTINCT paths, so the duplicate made the count
    right by accident and masked an arrival. Two dependants had really arrived and both are real:
    rain-garden-flight.html names vendor/male-cns/giant-fiber-visual-retinotopy.json, and tools/flyTasteLoop.mjs
    names vendor/male-cns/taste-circuit.json. Record now 88 distinct, no duplicate.
  * registerResidue then named rain-garden-flight.html as linked but unplaced; it is placed in the fruit fly
    brain section of tools/ship/pageSections.mjs, and the three room-*.html pages pageReach found invisible are
    linked from server.html and declared UNPLACED with reasons. budgetExile went green with them.

Measured at v4953 in a worktree: orreryFleet exit 0 and orreryEjecta exit 0, male-cns fleet 83. Both are
therefore REGRESSIONS carried in by the merge, which moves them out of section 6's "not gradable" row.

## 8. definitionGates -- A CORRECTION, and the real cause

Section 4 said definitionGates' three reds were about ai-bridge/chunkVerify.mjs and ai-bridge/deviceWorker.mjs.
THAT WAS WRONG, and the mistake was mine: the gate prints `.slice(0, 6)` of each census and ends the line with
" ...", so the names it shows are THE HEAD OF THE WHOLE CENSUS, sorted -- not the arrivals. Line 264 of the gate
says so in as many words. I read a truncated listing as a delta.

The counts are what matters: 391 against a frozen 389, 855 against 851, 541 against 538. To name the actual
arrivals the gate was copied into two scratch worktrees -- one at v4953, one at HEAD -- patched to dump each
census, run in both, and the sets diffed. The arrivals are four, and nothing left:

  tools/ship/peerJobs.mjs:queueTrouble          (tree-wide, all-shapes)
  tools/ship/peerJobsBundle.mjs:plain           (tree-wide, all-shapes, owned)
  tools/ship/peerJobsBundle.mjs:BRANCH          (all-shapes, owned)
  tools/ship/peerJobsBundle.mjs:SHOWN           (all-shapes, owned)

Both modules came in on the Avatar Town line (6da30ea4b and 226284eaf, 2026-12-28, the rig runner's bundle
work); neither is in my own ccr branch, so section 4's conclusion that the reds are not this branch's doing
still holds -- it was right about the branch and wrong about the files.

FIXED by giving the four exports real gate coverage, with no baseline touched. They are not incidental
spellings: BRANCH is the whole of what stops a bundle pushing anywhere but claude/*, plain is what keeps a
hostile bundle's branch names and git's own words from carrying terminal escapes or bidi overrides into the
rig's console, and queueTrouble decides whether a failed git command is the peer's own trouble or the world's.
peerJobsBundle-selfcheck gained five rows and peerJobs-selfcheck five; definitionGates then read 0 reds.

## 9. Running total on this branch

Cleared: buildEngineCatalog, launchIndex, farGround, orreryEjecta, orreryFleet, registerResidue, budgetExile,
pageReach, pageIndex, frontDoor, reportFresh, gateReport, headToHead168, definitionGates (14 fixed), plus
orrery and traderGraph which needed no fix once the clone was deep.

Still open, each its own piece of work: graveyard (tools/flyTasteLoop.mjs exports functions whose only caller
is its own gate, and the census discounts gate callers by design -- wiring or deleting it is the Avatar Town
chat's call, and the ritual's own "commit the runner before its run" leaves exactly this state); citedSources
(debt 53 against 51, five (A)GPL reciprocal entries each needing a judgement); runtimeGap and
constantRows (see section 10); wasmDoors; winPathGuard; songButton; tvpipeBridge; flyRainLife; claimTrace; and the four red at
v4953 as well (flyCourseLift, flyRide, flyGlide, libmSensitivity).

## 10. inputSets -- CLEARED by re-recording; runtimeGap -- a claim, not a stale number

inputSets was a stale probe record, not an outgrown number. `node tools/ship/recordInputs.mjs --workers 4 --write`
re-probed 2301 gates in 614 s. Skippable went 1034 -> 1402 and would-run 1110 -> 901, so the gate passes with no
bound touched. The eight other gates run against the new record (baselineHygiene, exactHash, importClosure, poolWatch,
recordProvenance, recordShape, recordReach, sweepCoverage) pass, and recordDrift exits 0.
Six paths moved during the pass (gates' own scratch files, host-timings.local.json, install-history.json). The 10
gates that read one are refused, so they always run; that is the safe direction.

runtimeGap asserts closures / threads > 100 ("two orders of magnitude") and the tree reads 8108 / 86 = 94. The claim
itself no longer holds. Changing the bound or the wording is a decision about backlog item #129 and was not made here.

## 11. After v4954 reached main: most of the list above is settled there

Main (826e72c15) already holds this branch up to a2a9c9785 and its own fixes for most of what sections 7 to 10 list as
open. Run against main in a worktree, green: runtimeGap (its limit is 50 there), constantRows, graveyard, wasmDoors,
winPathGuard, songButton, tvpipeBridge, flyCourseLift, flyGlide, definitionGates, headToHead168, inputSets, pageReach,
registerResidue, orreryEjecta, gateReport, and flyRainLife (alone; it timed out beside three others).
Where both lines had fixed the same thing, main's version was taken. What this branch still adds to main:

  * peerJobsBundle.mjs: what GitHub said when it could not be asked was printed on the rig's console as it came, escape
    codes and all. It goes through plain() now. One row was added; five breaks, four of which main's own row let
    through and one of which was this fault, are each red by name.
  * citedSources: NVForever has a register entry (GPL-3.0-or-later, licence opened, nothing taken; that its makers hold
    the rights rests on their own LEGAL.md). The debt is 51 again. The (A)GPL row counts sources with no entry.
  * orrery-fleet.json and orrery-reached.json scanned again. The fleet record was stale on main (flyRide's test).

Red on main and not mendable here: reportFresh, for gate-reports/engineCardRun-selfcheck.json. That gate only runs on a
real graphics card, in a rig job that asks for it.

claimTrace was red on main as well, for chemicalPotentialBind: its header's own RUNNING TIME (~0.84 s, restated
2026-12-26) was read as a physics number to be traced, because it has two decimals. It says ~0.8 s now; claimTrace and
statedRuntime both pass.

gateReach was red on main too: simulation/botSight.mjs had come in without the module count being recorded (621 to 622).
Recorded, with the reason. libmSensitivity ended red after about 40 minutes, on the row v4953 was red on: its prediction 2.
