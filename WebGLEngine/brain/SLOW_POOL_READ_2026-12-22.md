# The slow gates, read once (2026-12-22)

Keith, 2026-12-22: "Read the slow gates", then "we do want to do all 4 suggested rounds". This is the first of the four.

## 1. Why (written BEFORE the run)

The quick sweep runs the gates recorded under 3,000 ms. The rest are read by the rotation, a slice at a time, and by `afterVerdict` where a rule names them. On 2026-12-22 `winPathLint-selfcheck` (7.4 s) was found red in v4951 by hand:
29 lines had come in with merged branches, and its last reading was 2026-11-27. How many more are like that is not known.

**The pool, from the records, before any run.** 3,097 gates. 1,001 are recorded at 3,000 ms or more: 953 with exit 0 (9.5 h of recorded time) and 48 that were cut off by a cap and so have no verdict. None is recorded red. 362 of the
readings date from 2026-11-27, 93 from 2026-09-09. Some gates have no recorded time at all; they were in neither the sweep I ran today nor the pool, and they are read here too.

**Seen before this was written:** the `winPathLint` red above (fixed at 5f7b9c583); 2,073 gates under the line all green today; the handful of slow gates I ran by hand this week (`headToHead119`, `headToHead134`, `recordDrift`, `redCensus`'s neighbours) green.

## 2. The set

* **A, recorded green:** the 953.
* **B, no verdict:** the 48 capped ones.
* **C, never timed:** every gate the sweep's record does not hold.

`gateMutation-selfcheck` is left out: it edits other gates.

## 3. The run

* Four workers, each in its OWN full copy of the repository at one commit, so a gate that writes to the tree cannot disturb another or leave damage in the working tree. At most two browser gates at once.
* Cap: six times the recorded time, at least 180 s, for A; 600 s for B and C. A gate cut off is NOT READ, never red.
* After every gate the copy's `git status` is read; a changed tree is recorded against that gate and put back.
* **A red** is a finished run with a non-zero exit. Every red is read again alone, in the working tree, when nothing else is running. Only what is red there too is a finding.
* The times are contended and are written into no record. A gate that was fixed is timed again alone, by the rotation.

## 4. What is done with a red

The cause is found and mended in the gate, the record or the code, whichever is wrong. No red is registered, no limit is moved without a cited reason. A red in a file that belongs to another chat is reported and left.
For each red: would today's ship steps (`afterVerdict`, with `--changed`) have named it? That count decides whether the ship needs another step; the step, if any, is written down before it is built.

## 5. Predictions (before the run)

| | Prediction | Confidence |
|---|---|---|
| Q1 | At least one of A is red alone in the working tree | 90 |
| Q2 | At least five of A are | 60 |
| Q3 | At least fifteen of A are | 20 |
| Q4 | More than half of A's reds are a count or a record a merge moved, not a fault in behaviour | 75 |
| Q5 | At least one red, in any set, is a real fault in engine code | 35 |
| Q6 | At least 30 of B finish inside 600 s | 60 |
| Q7 | At least one of B or C that finishes is red | 65 |
| Q8 | At least one gate leaves the tree changed | 50 |
| Q9 | At most a third of A's reds were named by `afterVerdict`'s plan | 65 |

## 6. What this does not say

One reading, on Linux with a software GPU. A gate green here can be red on Windows or on a real card, and a gate that prints SKIP was not read at all; the skips are listed.

## 7. RESULT (2026-12-23)

**What ran.** 1,023 gates, once each, 16.0 hours of gate time in about four hours. **Not as clean as section 3 says:** for the first 100 seconds or so the runner let four browser gates run together, and other gates, comparisons and sabotage runs of mine shared the machine for much of the read. That makes false reds likelier. It does not make a red gate green.

| Set | Gates | Green | Red | Cut off |
|---|---|---|---|---|
| A, recorded green | 953 | 933 | 18 | 2 |
| B, no verdict | 48 | 43 | 2 | 3 |
| C, never timed | 22 | 22 | 0 | 0 |

**Read again alone.** Of the 18 red in A, 12 were green alone at the first try: statedRuntime, tslPhysics, fsrFrameGenLayerCost, flyBrainPage, compassView, snowCoarse, flyGatherWgsl, flyGatherBench, flyEngineView, effectMerge, splatRendererGPU, flightLights. The two that were cut off are green too, denoiseUpscaleGPU in 114 s and subShipGame in 721 s against 86 s on record. **Six of A are findings, and snowCoarse makes seven:** it had crashed, not failed, and more runs showed that load was not the reason.

| Gate | Cause | Mended in |
|---|---|---|
| tools/ship/copiedOutsideVendor (A) | render/tsncDecode.js carries borrowed code and was not on the notice list | the list and the notice |
| render/movingScenes (A) | red since v4949: a refusal and a row still held the old list of rounds | the page's message and the row |
| tools/ship/cameraPages, gpuTimerAuto, glTimerCheck (A) | the sandbox's Chromium 158 hides the GPU timer extension on the software GPU unless a developer flag is given; 153 did not | the gates pass the flag |
| tools/ship/flyEscapeShow (A) | Chromium 158 blends the crossings of grid lines twice; the row counted those pixels | the row counts inside the lens lines only |
| render/snowCoarse (A) | crashes in half its runs, 6 of 12: the GPU instance is a local variable, which V8 may collect after its last use although the function is still running | tools/ship/headlessGpu.mjs holds every instance; 0 of 16 after |
| tools/ship/doorKinds (B) | red since 2026-11-16: four tools with no reason on file. Its record said "timeout at 90 s"; it takes 19 | four reasons |
| tools/ship/toolFrontDoor (B) | orphanScan, and baselineHygiene which calls it, outlast the 120 s given to each tool | orphanScan: 455 s to under 10 s of work, the same output |

**toolFrontDoor, read once more:** one row was red, from the new helper in orphanScan: the row takes a tool's first function by name, and that was no longer the one its main block calls. It now takes the one the main block calls. Green whole after that, 312 s, all 66 tools inside the cap.

**The three of B that were cut off:** labResults had one red row when it was cut: the optics convergence baseline predates a change of method (8d85dc8c5, 2026-11-23). The baseline was taken again on Linux and the gate is green alone in 837 s; the Windows value is marked unread. levelClaim: green, in 644 s beside other work and in 916 s in another run. libmSensitivity: **red, and it stays red.** It finished in 26 minutes with one row red, "the chaotic quantity amplifies hardest". That is not new: it was measured on 2026-11-29 (99effdd31), where the cause is written down (two error fractions kept to four figures come out above chaos) and a standing-red entry at ship time was decided. Nothing was changed here.

**What snowCoarse's crash leads to.** v4691 had found this fault and mended it for the shared helpers; some fifty gates and commands make their own instance, several with a comment saying it is kept reachable, and most did not keep it. Among them are the rig's timing commands. The known crash of a process that ends while it holds a device is the same fault: 40 of 40 runs with the instance let go, 0 of 40 with it held. With every instance held, the 158 gates that use the shared helper, the gather bench or the real-GPU runner were run again, two at a time: 155 green, three red, no crash. graveyard and referenceKind named the fly avatar's new modules: the copies they ran in held that round half done, before its page called them, and both are green on the branch as it is now. cliArgs was a real miss of mine: the onset round's command, takeLplc2FlashOnset, was not on its list of commands to drive. Added; green.

**Two gates left the tree changed.** bz-bridge wrote its state into the repository and now writes to a temporary directory. traderPolicy rewrote its two results files and now does so only with `--write`; the numbers had moved because world/orrery.json was baked again with 37 bodies in place of 32.

**Not wholly read.** 25 gates printed a line saying something was skipped: tsncDecode, murmurSpecies8, afterVerdict, fleetMask, opticalFlowTsl, frameDirtyProbes, gateReport, headToHead109, stabilityBind, flyWholeFrame, flyTurn, flyOneSubmit, denoiseUpscaleGPU, flyMotionFrame, flyEngineGpu, flyAtlas, denoiseCompile, flyChainDeltaRun, peerJobs, conv2d, flyEyeLattice, denoiseDevice, denoiseTiming, hydrostatic, flyEyeOptics.

**Predictions.** Q1 right. Q2 right (seven). Q3 did not happen, as forecast at 20. **Q4 wrong:** two of the seven are a list a merge or a new round moved; four are the browser having changed under the gates, which I had not thought of; one is the crash. Q5 did not happen: no fault in engine code, forecast at 35; the crash was in the tool that runs the gates. Q6 right (45 of 48). Q7 right. Q8 right (two). Q9 right, and starker than forecast: v4951's own plan named none of the seven.

**What the ship would need.** Three holes, and one step does not close them:

1. *A changed module's slow gates.* `--changed` could also name the slow gates that import a changed module directly. At v4951 that is 22 more gates and 9 minutes. It would have caught movingScenes, at v4949. **Wrong, found on 2026-12-23 when the step was built:** movingScenes loads its modules through a helper and imports none by a relative path, and 9 minutes was the cost of one small release (7 to 339 minutes over twelve). See brain/SHIP_STEPS_2026-12-23.md section 3b.
2. *Gates that walk the whole tree.* 45 more and 34 minutes a ship. It would have caught copiedOutsideVendor.
3. *The machine changes.* Nothing in a diff points at a new browser. A read of the browser gates when the browser's version changes would have caught four of the seven.

A gate that crashes now and then is a fourth, and only repeated runs show it.

Also: a record of "timed out" is a gate nobody has read. doorKinds sat red behind one for five weeks. All 48 were tried here with a longer cap.

Nothing of this is built. The recommendation is the first and the third; the choice is Keith's.

**The mended and unread gates timed again (2026-12-23), one at a time on a quiet machine.** 24 gates, all green. This container is not the box that owns sweep-timings.json, so the rotation wrote none of these there; the ship's own sweep still reads the old numbers for them until the owner's box, or a decision, replaces them. Seconds:

tools/ship/headlessGpu 1.9, tools/ship/doorKinds 16.3, tools/ship/copiedOutsideVendor 5.3, render/movingScenes 20.0, bz/tools/bz-bridge 23.2, tools/ship/traderPolicy 44.4, tools/ship/flyEscapeShow 6.6, tools/ship/cameraPages 29.4, tools/ship/gpuTimerAuto 150.8, tools/ship/gpuTimerGL 6.1, tools/ship/glTimerCheck 10.4, render/snowCoarse 8.2, tools/ship/orphanScan 7.2, tools/ship/baselineHygiene 4.2, tools/ship/gateQuality 1.2, tools/ship/orphanResidue 0.0, tools/ship/recordProvenance 0.3, tools/ship/recordShape 1.5, tools/ship/deadImportScan 2.4, render/denoiseUpscaleGPU 106.9, tools/ship/toolFrontDoor 236.8, tools/ship/subShipGame 681.4, tools/roundhouse/labResults 589.4, physics/sph/levelClaim 664.7.
