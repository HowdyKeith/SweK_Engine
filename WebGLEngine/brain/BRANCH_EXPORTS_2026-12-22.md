# The exports no gate names (2026-12-22)

Keith, 2026-12-22: "we do want to do all 4 suggested rounds". This is the fourth, the backlog item `name-branch-exports`: definitionGates' three ceilings were raised at nearly every ship since v4934 and stand at 561 (functions), 1,721 (every shape) and 1,402 (no gate that imports the module names it).
The item asks for each to be named by a row that exercises it, or, where it only passes another module's definition on, pointed at the original.

## 1. REGISTERED (before any file is changed)

**What the 1,721 are, counted first** (the gate's own census, then a search of every tracked code file outside vendor/):

| | count |
|---|---|
| nothing outside the module reads the name | 809 |
| a pass-through (`export const kwOf = H57.kwOf`) that another file reads | about 221 |
| a definition of its own that another file reads | about 680 |
| in files this session may not edit | 21, over 10 files |

"Nothing reads it" means: no tracked .js, .mjs, .cjs or .html file that mentions the module's name also contains the export's name. No file on the list is being edited on another branch with work not yet on main (seven branches looked at today).

**Step 1: take back the export.** A name nothing outside its module reads loses the word `export`; the code stays as it is and runs in the same order. Left alone: files on the do-not-edit list; a module whose exports are listed by a gate (`Object.keys(module)`) or passed on by `export *`; a name that would then be used
nowhere at all (listed, and handled by hand).
**Said plainly: this makes nothing better tested.** It takes out of the public surface what nobody uses, so that the count holds only what another file can be hurt by.

**Step 2: a pass-through is counted once, where it is defined.** The census learns one rule: `export const NAME = X.NAME`, where X is an imported module of this tree that exports NAME, is not a second definition. It is left out of the count; the original keeps its own entry, named or not.
A different name on the two sides, or a module that does not export it, is still a definition. The rule gets its own fixtures and is sabotaged.

**Step 3: rows for what other files depend on most.** Every remaining export that no importing gate names and that five or more other files read (55 by the first count) gets a row in its module's own gate that drives it, and each row is broken once to see it go red. What cannot be driven honestly is listed with the reason, not mentioned in a comment to satisfy the count.

**The ceilings** go down to what is then measured, step by step. The rest stays as debt, listed by name in this file's result.

**Checks.** Before and after step 1, every gate that imports a changed module directly is run, and the two results are compared: exit code and every PASS or FAIL line, less numbers that vary by themselves. `importHealth` and `exportResolve` check that every import in the tree still finds its name.

**Predictions.**

| | Prediction | Confidence |
|---|---|---|
| E1 | step 1 changes no gate's rows | 80 |
| E2 | at least one name was read in a way the search missed (an import check or a gate says so) | 45 |
| E3 | every shape: 900 to 960 after step 1 | 70 |
| E4 | every shape: 730 or less after step 2 | 65 |
| E5 | functions: below 412, the ceiling before v4934, after step 1 | 75 |
| E6 | no importing gate names it: below 669, the ceiling before v4934, after step 2 | 80 |
| E7 | a row of step 3 finds a definition that is wrong | 10 |

## 2. RESULT

| | functions, no gate names them | every shape | no gate that imports the module names it |
|---|---|---|---|
| before | 561 | 1,721 | 1,402 |
| step 1, 718 exports taken back | 385 | 1,003 | 684 |
| step 1, and 25 aliases nothing used removed | 385 | 978 | 659 |
| after step 2 (a pass-through counted once) | 385 | 798 | 542 |
| after step 3 (rows for 55 names) | **351** | **740** | **484** |

The three ceilings in tools/ship/definitionGates-selfcheck.mjs stand at the last row. They stood at 412 and 669 (first and third columns) before v4934.

**Said again: steps 1 and 2 made nothing better tested.** They took 923 of the 981 names off the count, because nothing outside used them or because they were counted twice. Only step 3's rows (55 names registered, 58 off the count) test anything that was not tested before.

**Step 3 found two statements that were not true, and both are put right.**

* world/surfaceProbe.mjs told its reader "a different count in each of 6 boots". Its own record has 148 twice: five different counts in six boots.
* tools/ship/pagePlacements.mjs listed settings.html among the pages that use the tunnel's status route. v4039 moved that control to server.html. The entry is gone, so **settings.html no longer shows in server.html's Mac System panel**; it still has its place elsewhere on the page, and one line brings it back.

Three smaller ones on the way: the split-sum report said its bias and scale "must not exceed 1" where at its sample count they do, by up to 2 parts in 10,000; the microsurface report's sample count can now be passed in; and importClosure's gate had picked "the first gate of its record" as its example, which step 1 made stale, so it now picks a current one.

### The checks

Every gate that imports a changed module directly: 579 of them. **378 quick ones were run on the tree before step 1 and on the tree after it**, and their exit codes and PASS/FAIL lines compared with the numbers taken out. 375 are the same. The three that differ:

* tools/ship/importClosure-selfcheck.mjs: **a row went red, and step 1 caused it.** The row took the first gate of its record as an example of a current entry, and step 1 had edited a file that gate reads. Mended in the gate: it now looks for a current entry.
* tools/ship/headToHead145-selfcheck.mjs: "faster" became "slower than real time" in a passing row that times a page. Two other jobs were running.
* tools/ship/headlessGpu-selfcheck.mjs: a passing row whose subject is a crash; the crash ended as SIGSEGV instead of SIGABRT, which the row itself says varies.

**The other 201 import one too and are slow.** They were run at f1274ca14 and compared with the slow-gate read (brain/SLOW_POOL_READ_2026-12-22.md), by exit code and FAIL lines: that read did not keep the PASS lines, so for them the comparison is weaker than registered. Both runs shared the machine with other work. 191 are green in both. None of the other ten is red because of this round:

* Red before and green after, mended meanwhile or slow before: flyEscapeShow, toolFrontDoor, splatRendererGPU, levelClaim.
* Red in both runs and green alone at 22e07e670 or after it: compassView, flyGatherWgsl, flyGatherBench. snowCoarse crashed in both, for a reason found since and mended.
* **Green before and red after:** spriteStackPRun waited 30 s for a click on a busy machine and is green alone. inputSets says that its record of what each gate reads is out of date; every commit ages that record and each ship takes it again.

The eight slow gates that were given new rows are among the runs and are green. **One gate this round did break is not an importer, so neither comparison had it:** deadImportScan took a fixture in definitionGates' gate for a broken import. Mended there.

**Every read of another module in the tree, by a real parser:** 145,215 reads (`import { x }` and `X.x`) in 7,882 files, tried against the modules as they are now. 72 find no such export; they are CommonJS modules or a local variable of the same name, and none is one of the names taken back.
The same check over the seven branches of the last month that are not on main yet: none of them reads a name that is gone.

importHealth and exportResolve: exit 0, no red. A real parser finds none of the 718 names dead inside its own module.

"Read by five or more other files" was measured as "that many files import the module and contain the word", which counts a little too many.

### The predictions

| | Prediction | Confidence | |
|---|---|---|---|
| E1 | step 1 changes no gate's rows | 80 | **wrong**: one row, importClosure's, mended |
| E2 | a name was read in a way the search missed | 45 | wrong: none, by the parser check above |
| E3 | every shape: 900 to 960 after step 1 | 70 | **wrong**: 978. I had counted 809 names as free to take back; 743 were. The other 66 are the three groups listed below (23, 8 and 35) |
| E4 | every shape: 730 or less after step 2 | 65 | **wrong**: 798. The same 66, and 180 pass-throughs where I had counted about 221. Step 3 brings it to 740, still above |
| E5 | functions: below 412 after step 1 | 75 | right: 385 |
| E6 | no importing gate: below 669 after step 2 | 80 | right: 542 |
| E7 | a row of step 3 finds a definition that is wrong | 10 | **it happened, twice**: the two above. I gave it one chance in ten |

### What the census itself does not see (found on the way, not mended)

It reads source with patterns, one statement at the start of a line. Against a real parser over the same files it misses 479 exports (several on one line, or in an export list at the foot of a file) and counts 39 names that are not exports. The ceilings are therefore of what it sees.
A census by parser would raise all three numbers on the day it is built; that is a round of its own, and nobody has asked for it.

### Left as it is, by reason

* **Exports read as a whole** (a gate lists the module's keys, or another module passes everything on): 23 names. Taking one back would change what is listed.
* **Files this session may not edit:** 8 names in the pinball and planner files.
* **Measurements kept in the code as a record**, read by nobody: MEASURED_v2851 (occlusionTaxonomy), MEASURED_V2991 (floors), MEASURED_V3596 (vibrationKnob), MEASURED_V3597 (centrifugeKnob), SIGMA_BAR and MEASURED_V3598 (diffusionKnob), MEASURED_V3810 (maxwellSpeed), V3812 (debye), V3814 (bec), V3815 (fermi), V3816 (sackurTetrode), V3817 (chemicalPotential), V3818 (paramagnet), MEASURED_AT_V4427 (blobField), ADDED_AT_V4405 (rigidFloat), GRAVEYARD_CHURN_V3542 (stability), H125_CONTACT_REL (headToHead132).
* **Used nowhere, not even inside their module, and left for whoever owns the file:** FEIGENBAUM_ALPHA (logistic), projectOnPlane (terrainWalk), PLANT_DOWNWARD (cartPole), gridUnsafeFor (microfacet), draftOf and coupledMomentum (rigidFloat), BETA_EXPONENT (ising), closestOnBox (rigidCouple), makeRagdollDismember (RagdollDismember), joinFleet (peerReport), DUEL_DT (box3dBothShips), placementLines (defaultPlacementSweep), addNote (labTour), allSpecifiers (deadImportScan), ALL_ROOTS (gateReach), CONFIGS (gpuCrossover), MARKER_KINDS (shipVerdict), initOdometers (odometer).

### The debt, by name

740 names in 362 modules that no gate names; a star marks the 484 that no gate importing the module names either, by the census of 2026-12-22.

* tools/ship/redCensus.mjs (26): standingReds, driveReds, cheapSubset, RED_AT_V4408_GATES*, RED_AT_V4408, RED_AT_V4424_GATES*, RED_AT_V4424, RED_AT_V4476_GATES*, RED_AT_V4476, RED_AT_V4484_GATES*, RED_AT_V4484, RED_AT_V4531_GATES*, RED_AT_V4531, RED_AT_V4535_GATES*, RED_AT_V4535, RED_AT_V4557_GATES*, RED_AT_V4557, RED_AT_V4568_GATES*, RED_AT_V4568, RED_AT_V4562_GATES*, RED_AT_V4562, RED_AT_V4622_GATES*, RED_AT_V4622*, FIXED_SINCE_V4408, MEASURED_OUT_OF_SLOW, MOMENTS
* physics/render/microfacet.mjs (14): G1aniso, G2aniso, visibleNormalDirPdfAniso, gridUnsafeFor*, visibleNormalDirPdf, Daniso, lambdaAniso, visibleBounceWeightAniso, sampledFurnace*, directionalAlbedoSampled, directionalAlbedoSplit, vanDerCorput16, sampleVisibleNormal, visibleBounceWeight
* brain/agent/arena.js (13): makeRng, makeArena, threatAt*, greedyPolicy, runEpisode, flowTacticFrom, flowTacticPerTick, makeBandit4*, solveArenaFlowPerTickSync*, perTickFlowTrace*, solveArenaFlow, solveArenaFlowPerTick, runLadderAsync
* physics/raceKnob.mjs (12): setModule*, isReady, driverOf, keyRun*, adjudicate, propose, replay, replayRecord, ready, KNOB, KEY_SEEDS, SCORE_SEED
* tools/ship/headToHead123.mjs (9): nedoResidual*, SCENE*, ITERS*, STEPS*, ROUNDS*, CONVERGED_BAR*, KEY*, FIXED_BAR*, NEGATIVE*
* brain/subFieldNav.mjs (8): HULL_HALF, ROUTE_MARGIN*, MARGINS, FREE_H*, BLOCKED_H*, IMPASS_DH*, SECONDS*, BLOCK_LINE*
* tools/roundhouse/plantedCoverage.mjs (8): declaredControlMode*, declaredCensus*, declaredPlantIdeal, probeModePlant, probeLiveness*, probeModePlantDirection, plantDirectionCensus, ERRORISH_FIELD*
* tools/ship/headToHead170.mjs (8): runArm*, report*, TOL_HZ*, TOL_FRAC*, FIG3_NEED*, FIG5_NEED*, SPARE_IR_MIN*, SPARE_BITTER_MAX*
* tools/ship/headToHead120.mjs (7): emulatedNetwork*, report*, LOW*, HIGH*, CM*, GPU_LARGEST*, H118_F32*
* tools/ship/headToHead125.mjs (7): contactCase*, contactsOf*, sheetScene*, timingAt*, WARMUP*, CHECK_STEPS*, CHECK_ITERS*
* tools/ship/headToHead126.mjs (7): contactIdentity*, sheetModel, REPS, WARMUP*, ITERATIONS*, STEPS, LOAD_SHARE*
* tools/ship/headToHead166.mjs (7): run151*, run154*, run155*, run157*, report*, partA*, PARTS*
* ai-bridge/chunkVerify.mjs (6): verifiedPrefix*, resumePlan*, spliceRanges*, chunkAudit*, resumeRanges*, HASH*
* brain/gunnerPolicy.mjs (6): nearestOther*, evaluate, TRAIN_SEEDS, HELD_OUT_SEEDS, SHELL_CANDIDATES*, KEY_SECONDS*
* brain/switchboard.mjs (6): surveyArms, flyingArms, SE_FACTOR, LAYERS*, TICK, SETTLE
* physics/xpbd/rigidCouple.js (6): qRotate*, worldInvInertiaApply*, faceConstraint*, closestOnBox*, qIntegrate*, ADDED_AT_V4403*
* render/ringFloor.mjs (6): makeFloorPool, pushFloor, pooledFloor, marginsFromFloor, EPS_F32, ARITHMETIC_ULPS
* render/temporalLock.mjs (6): ringCoverage, ridgeMarginBounds, coherentRidgesCPU, depthRidgesCPU, gateLocks, activeMask
* tools/ship/vpxLoop.mjs (6): loadL600, formatReport, runLoop, main, LOOP_SPEC*, LIMITS
* brain/conv2d.mjs (5): unpackF16*, conv2dCpuStoreF16*, conv2dCpuStoreF16Fma*, f16roundTZ*, f16Bracket*
* physics/mechanics/rigidBody6dof.mjs (5): orientationDefault, setOrientationDefault, orientationOf, ORIENTATION_DEFAULT, ORIENTATION_ENV
* render/denoiseScenes.mjs (5): SPLITS_FRAMEGEN*, SPLITS_FRAMEGEN_LF*, SPLITS_FRAMEGEN_DISPLAY*, SPLITS_FRAMEGEN_LARGE*, SPLITS_FRAMEGEN_HOLES*
* tools/roundhouse/skillbook.mjs (5): proofStrength, requiredN, refine, inheritedEvidence, Z_MIN
* tools/ship/headToHead135.mjs (5): report, runPaired*, runFree*, SCENES, STEPS
* tools/ship/orphanTriage.mjs (5): gateSubjects*, reportLines, NOT_A_LAUNCHER*, MAIN_SELF*, MAIN_ENTRY*
* tools/ship/vpxLoopR.mjs (5): formatReportR, runLoopR, main, LOOP_R_SPEC*, LIMITS_R
* tools/ship/vpxLoopS.mjs (5): formatReportS, runLoopS, main, LOOP_S_SPEC*, LIMITS_S
* ev/shipDebris.mjs (4): fadeAt*, spriteSize, fireballSize*, MEASURED_AT_V4421*
* physics/render/specularIBLWgsl.mjs (4): storageFetchWgsl*, specularIBLCoreWgsl*, SPECULAR_IBL_HELPERS_WGSL*, TEXTURE_FETCH_WGSL*
* render/learnedUpscale.mjs (4): tapsOf*, upscaleChain*, upscaleExample*, UP_TRAIN*
* tools/krbn/sceneMeshes.js (4): fleshMesh*, splatMesh*, ragdollMesh*, KRBN_NATIVE*
* tools/ship/deadImportScan.mjs (4): specifiersIn, exportedNames, unresolvedNamedImports, allSpecifiers*
* tools/ship/headToHead118.mjs (4): rng*, distances*, checksOf*, report*
* tools/ship/headToHead169.mjs (4): ALONE_MAX_HZ*, DRIVE_HZ*, RELEASE_X*, RELEASE_HZ*
* tools/ship/headToHead41.mjs (4): penMean, NEW_TRAIN, scoreMean, lostBoth*
* brain/deciderAdvisor.mjs (3): stateOf*, SCHEMA*, MODES*
* fx/fsr/fsr.js (3): easuSet*, easuTap*, RCAS_EPS
* physics/apsidalKnob.mjs (3): measure, BLACK_HOLE, MEASURED_V4586*
* physics/character/terrainWalk.mjs (3): functionGround, autoGround*, projectOnPlane*
* physics/hmc/inference.js (3): oscillatorData*, oscillatorTarget*, centralInterval*
* physics/hologramKnob.mjs (3): measure, LAMBDA*, MEASURED_V4586*
* physics/langevin/langevin.js (3): makeRng*, ouStep*, workIncrement*
* physics/mpm/gpuKernel.mjs (3): PARTICLE_FLOATS, PF, PROBES*
* physics/render/pathTracerGpu.mjs (3): powerOfTwo*, MAX_DEPTH, EPS
* physics/render/splitSumWgsl.mjs (3): packPrefilterCase*, SPLIT_SUM_HELPERS_WGSL*, ANALYTIC_ENV_WGSL*
* physics/spellAmmo.mjs (3): applyHit*, pickupHash*, ammoHash*
* physics/sph/rigidFloat.mjs (3): draftOf*, coupledMomentum*, ADDED_AT_V4405*
* physics/statmech/binderBudget.js (3): measurePair*, bracketOf*, crossingOf*
* render/subAquariumSim.mjs (3): compassSpecOf, surveyStations, SURVEY
* tools/krbn/krbnCompare.js (3): rayThroughScreen, backProjectHit, baryPoint*
* tools/krbn/strokeLift.js (3): classifyRenderStrokes*, liftStrokesRigged*, poseRiggedStrokes*
* tools/ledger/ledger.mjs (3): keyFor*, loadLedger*, saveLedger*
* tools/roundhouse/androidVerdict.mjs (3): loadTranscript*, gradePersistence, verdictLines*
* tools/roundhouse/seedSpread.mjs (3): sqrtNScaling, respondsToSeed, DEFAULT_SEEDS
* tools/roundhouse/tunnelCandidates.mjs (3): candidateLines*, ingestRegistry, survivingPruned
* tools/roundhouse/tunnelRotator.mjs (3): recordAttemptResult, DEFAULT_BACKOFF_MIN, MAX_BACKOFF_MIN
* tools/ship/flyEscapeSides.mjs (3): sideShares*, checkRecords, V5_GF*
* tools/ship/headToHead127.mjs (3): QUIET*, POLL_S*, GIVE_UP_S*
* tools/ship/headToHead131.mjs (3): drapeAt20*, steps*, STEPS*
* tools/ship/headToHead137.mjs (3): witnesses*, report*, STEPS*
* tools/ship/headToHead14.mjs (3): pairOf*, gainOf*, gainsOf*
* tools/ship/headToHead146.mjs (3): report*, FOUND*, SETS*
* tools/ship/headToHead147.mjs (3): report*, FOUND*, SETS*
* tools/ship/headToHead150.mjs (3): report*, FOUND*, SETS*
* tools/ship/headToHead16.mjs (3): bestNetwork, REFERENCE_ID*, IDENT_ID*
* tools/ship/headToHead165.mjs (3): testPart*, readOn*, report*
* tools/ship/headToHead167.mjs (3): report*, NEEDS_ANN*, DROPPED*
* tools/ship/headToHead17.mjs (3): REFERENCE_ID*, IDENT_ID*, H16_ID*
* tools/ship/headToHead27.mjs (3): penPair, scoreMean, unpenGainAt
* tools/ship/headToHead28.mjs (3): A_IDS, scoreMean, lostBoth*
* tools/ship/headToHead36.mjs (3): penMean, scoreMean, lostBoth*
* tools/ship/headToHead38.mjs (3): penMean, scoreMean*, lostBoth*
* tools/ship/headToHead39.mjs (3): penMean*, scoreMean, lostBoth*
* tools/ship/headToHead51.mjs (3): penMean, scoreMean*, lostBoth*
* tools/ship/headlessGpu.mjs (3): storageWords, runWgslComputeToTextureNative, LIVENESS_SENTINEL
* tools/ship/pinball8.mjs (3): MAX_STEPS*, PinballEnvV*, NO_CORRECTION
* tools/ship/refusalStack.mjs (3): ownRepoOf, isOwnRepoPath, ENG
* tools/ship/staleness.mjs (3): countGateFiles, isFreshAll*, fixDerivedAsync*
* tools/ship/takeEvadeAbroad.mjs (3): statusAt*, effectStatus*, stepStatus*
* tools/ship/treeRead.mjs (3): textOf, reportLines, SOURCE_EXT
* ai-bridge/deviceWorker.mjs (2): offThreadDevice, callInWorker*
* brain/agent/fleet.js (2): taskTime*, schedRoundRobin
* brain/pilot6dofMlp.mjs (2): WIDTH*, HIDDEN*
* ev/esShipLabels.js (2): makeShipLabels*, LABEL_CHARS*
* fx/fracture/debrisPhysics.js (2): readDebris*, applyXf*
* gfx/frontDoor.mjs (2): webgpuDiagnosis*, ADDED_AT_V4407*
* physics/crypto/secp256k1.mjs (2): pointDouble*, B*
* physics/diffusionKnob.mjs (2): SIGMA_BAR*, MEASURED_V3598*
* physics/mpm/mpmDevice.mjs (2): packParticles*, STAGES
* physics/percolation/percolation.js (2): makeRng*, makeUF*
* physics/render/pathTracer.mjs (2): cameraBasis, pixelRay
* physics/render/splitSum.mjs (2): hammersley*, sampleGgxHalf*
* physics/slick.mjs (2): someoneOnMyOil, KIND_ACID
* physics/sync/kuramoto.js (2): makeKuramoto*, orderParameter*
* physics/vibrationKnob.mjs (2): STEPS*, MEASURED_V3596*
* physics/xpbd/kktResidual.mjs (2): DT*, GRAVITY*
* render/blobField.mjs (2): META_EPS*, MEASURED_AT_V4427*
* render/denoiseDevice.mjs (2): capSkip*, SET_CAP_MS*
* render/temporalRejectGPU.mjs (2): DISOC_STAT_ORDER*, RECT_STAT_ORDER*
* simulation/life/paramecium.js (2): headings3, moldReflex3
* tools/bench/fleetBench.mjs (2): CORRECTNESS_TOL, CORRECTNESS_FLOOR
* tools/export/glbConformance.mjs (2): COMPONENT*, MODE*
* tools/roundhouse/deviceLedger.mjs (2): fleetLines*, DEVICE_LEDGER_KIND*
* tools/roundhouse/deviceModes.mjs (2): deviceModeTable, CANDIDATE_MODES*
* tools/roundhouse/joltGyroDefault.mjs (2): undampedControl*, stableSpins*
* tools/roundhouse/labExport.mjs (2): isObservable*, unwatchedKinds*
* tools/roundhouse/libmSensitivity.mjs (2): diffObservables, withPerturbedLibm
* tools/roundhouse/meshMerge.mjs (2): mergePerfLedgers, regradeMerged
* tools/roundhouse/ollamaRoleCaller.mjs (2): proposerSys, EVALUATOR_SCHEMA*
* tools/roundhouse/orientationStep.mjs (2): cDeterminism, RANK*
* tools/roundhouse/quantumBind.mjs (2): quantumDefaults*, buildQuantum
* tools/ship/artefactWriters.mjs (2): noComments, toolFiles
* tools/ship/changedPaths.mjs (2): refusalLines*, NORMALISED*
* tools/ship/claimEvidence.mjs (2): isGate*, classify*
* tools/ship/doorKinds.mjs (2): toolDoors, hasToolDoor
* tools/ship/duplicateFiles.mjs (2): walk*, reportLines*
* tools/ship/floors.mjs (2): reportLines, MEASURED_V2991*
* tools/ship/flyGainDirectionGate.mjs (2): checkRecords*, N_LIVES*
* tools/ship/flyGainHomedCost.mjs (2): lifeOf, setWord*
* tools/ship/flyGainWayHome.mjs (2): lifeOf, setWord*
* tools/ship/headToHead119.mjs (2): verdictOf*, H103_ONE*
* tools/ship/headToHead121.mjs (2): report*, NEW*
* tools/ship/headToHead128.mjs (2): report*, CONTROL*
* tools/ship/headToHead129.mjs (2): contactIdentity*, report*
* tools/ship/headToHead132.mjs (2): readOn*, H125_CONTACT_REL*
* tools/ship/headToHead136.mjs (2): runPaired*, runFree*
* tools/ship/headToHead138.mjs (2): report*, STEPS*
* tools/ship/headToHead145.mjs (2): serve*, ROWS_V783*
* tools/ship/headToHead149.mjs (2): report*, SUGAR_FOUND*
* tools/ship/headToHead15.mjs (2): pairOf*, gainOf
* tools/ship/headToHead154.mjs (2): report*, SUGAR_FOUND*
* tools/ship/headToHead160.mjs (2): report*, SUGAR_FOUND*
* tools/ship/headToHead162.mjs (2): report*, SUGAR_FOUND*
* tools/ship/headToHead23.mjs (2): pairLitScore*, scoreMean*
* tools/ship/headToHead25.mjs (2): pairAt*, scoreMean*
* tools/ship/headToHead29.mjs (2): scoreMean*, lostBoth*
* tools/ship/headToHead30.mjs (2): scoreMean, lostBoth
* tools/ship/headToHead32.mjs (2): scoreMean, lostBoth
* tools/ship/headToHead40.mjs (2): scoreMean, lostBoth*
* tools/ship/headToHead45.mjs (2): scoreMean*, lostBoth*
* tools/ship/headToHead50.mjs (2): scoreMean, lostBoth*
* tools/ship/headToHead55.mjs (2): scoreMean, lostBoth*
* tools/ship/headToHead58.mjs (2): scoreMean, lostBoth*
* tools/ship/headToHead61.mjs (2): scoreMean, lostBoth
* tools/ship/headToHead75.mjs (2): twinsOf, lostBoth
* tools/ship/importPosition.mjs (2): depends, DEPENDS*
* tools/ship/moduleHistory.mjs (2): entryNames*, inflateEntry*
* tools/ship/pinball10.mjs (2): PRIOR_CHAMP*, NO_CORRECTION
* tools/ship/pinball12.mjs (2): PinballEnv12*, GROUPS*
* tools/ship/plannerConfirm.mjs (2): flyArm*, blockStats*
* tools/ship/plannerHeadroom.mjs (2): flyArm*, KINDS*
* tools/ship/plannerStations.mjs (2): pilotOf*, flyArm
* tools/ship/sourceScan.mjs (2): argOf, codeLines
* tools/ship/sweepCoverage.mjs (2): doorCandidates, ROTATION_BOUNDARY_RETIRED_V4535*
* tools/ship/takeEvadeTop.mjs (2): statusAt*, stepOf*
* tools/ship/takeSubShipMateStation.mjs (2): fight, GAME_CHANGE
* tools/ship/takeSubShipPairStation.mjs (2): fight, GAME_CHANGE
* tools/strictMath.mjs (2): strictAtan*, STRICT_LOG2_MIN*
* tools/subHeadingEstimator.mjs (2): NF, YAW_FEATURE
* ui/morphDigits.js (2): morphNumberSvg, initMorphNumbers*
* ui/odometer.js (2): mountOdometer*, initOdometers*
* ui/webgpuProbe.mjs (2): showOriginBanner, originHelpHtml
* world/buildingTopple.mjs (2): standingCount*, reservedMesh*
* brain/astar/astar.js (1): MinHeap*
* brain/bench/bandit.mjs (1): makeBandit*
* brain/lifShiuWgsl.mjs (1): WG*
* brain/rl/occlusionTaxonomy.js (1): MEASURED_v2851*
* brain/shipHelmReact.mjs (1): REACT_DEFAULTS*
* brain/subShipCoTrain.mjs (1): HARD_MATE_STATION*
* brain/transport/primeTransport.js (1): scatter
* engine/quadricDecimate.js (1): createQuadricDecimator*
* ev/flightModel3d.js (1): angleDiffDeg*
* ev/tools/es-arena.mjs (1): CLASSES*
* fx/anime4k/anime4k.js (1): Anime4KGPU*
* fx/fsr/fsrGPU.js (1): rangeOf*
* fx/spritemesh/blueprint.js (1): toSVG*
* mesh/greedyMesh3d.js (1): solidFromBlocks*
* physics/blobKelvin.js (1): SLIP_DRAG*
* physics/blobThermal.js (1): EINSTEIN_AXIS_FACTOR*
* physics/centrifugeKnob.mjs (1): MEASURED_V3597*
* physics/chaos/logistic.js (1): FEIGENBAUM_ALPHA*
* physics/control/cartPole.mjs (1): PLANT_DOWNWARD*
* physics/control/controlStability.mjs (1): ES_TURN_SCALE
* physics/gyroKnob.mjs (1): INERTIA*
* physics/hmc/hmc.js (1): hmcStep*
* physics/impactKnob.mjs (1): MEASURED_V4586*
* physics/learned/clothPairsWgsl.mjs (1): PAIR_FNS*
* physics/md/maxwellSpeed.mjs (1): MEASURED_V3810*
* physics/mesh/meshBoolean.mjs (1): EMBED_SLIVER
* physics/proposers.mjs (1): SCORE_IS_A_REWARD
* physics/render/bssrdfSample.mjs (1): reportLines*
* physics/render/dielectricWalk.mjs (1): reportLines
* physics/render/furnace.mjs (1): EXPECTED_COSINE
* physics/render/microfacetSampleWgsl.mjs (1): PATTERN
* physics/render/microfacetWgsl.mjs (1): lobeWgsl
* physics/render/microsurfaceWalk.mjs (1): sampleHeight
* physics/render/principled.mjs (1): alphaOf
* physics/render/specularProbeLit.mjs (1): specularBind*
* physics/soft/fleshSph.js (1): DT
* physics/sph/materialKnobs.mjs (1): CANDIDATES*
* physics/sph/poolFixture.mjs (1): CELL_H
* physics/sph/stability.mjs (1): GRAVEYARD_CHURN_V3542*
* physics/statmech/ising.js (1): BETA_EXPONENT*
* physics/statmech/paramagnet.mjs (1): MEASURED_V3818*
* physics/thermal/bec.mjs (1): MEASURED_V3814*
* physics/thermal/blackbody.mjs (1): MEASURED_V3811*
* physics/thermal/chemicalPotential.mjs (1): MEASURED_V3817*
* physics/thermal/debye.mjs (1): MEASURED_V3812*
* physics/thermal/fermi.mjs (1): MEASURED_V3815*
* physics/thermal/sackurTetrode.mjs (1): MEASURED_V3816*
* physics/tomography/adjoint.mjs (1): PHANTOM
* physics/turret.mjs (1): ALIGN_TOL*
* physics/whiteDwarf.js (1): R_SUN_KM*
* physics/xpbd/smallSteps.mjs (1): reportLines*
* physics/xpbd/solverParity.mjs (1): GRAVITY*
* render/blobRecorder.js (1): recordCanvas*
* render/denoiseUpscaleGPU.mjs (1): easuQuadWgsl*
* render/gifRecorder.js (1): recordGif*
* render/learnedUpscaleStudy.mjs (1): UPSCALE_SEEDS*
* render/perceptual.mjs (1): dims
* render/sweptSpine.js (1): tangents
* simulation/RagdollDismember.js (1): makeRagdollDismember*
* tools/fingerprint/attest.mjs (1): peerVerify*
* tools/fingerprint/peerReport.mjs (1): joinFleet*
* tools/groundtruth/traceField.js (1): makeSceneArith*
* tools/makeIncremental.mjs (1): loadManifest*
* tools/mesh/xatlasRef.mjs (1): makeRecord*
* tools/mutate/shadowedDefaults.mjs (1): ERASED_AT_V4394*
* tools/pageReach.mjs (1): allPages
* tools/render-qa/traceAscii.mjs (1): reportLines*
* tools/render/render.js (1): sliceRows*
* tools/render/renderCluster.js (1): renderClusterAsync
* tools/roundhouse/assumptions.mjs (1): DPHI_CROSSOVER*
* tools/roundhouse/backendRotation.mjs (1): LOADER*
* tools/roundhouse/blackHoleBind.mjs (1): BH_MODES
* tools/roundhouse/box3dHybridShips.mjs (1): measure*
* tools/roundhouse/corroborate.mjs (1): measurePortabilityAsync
* tools/roundhouse/corroborationCensus.mjs (1): KEYED_RE
* tools/roundhouse/curriculum.mjs (1): refusedPlants*
* tools/roundhouse/defaultPlacementSweep.mjs (1): placementLines*
* tools/roundhouse/errorSign.mjs (1): NA_SENTINEL*
* tools/roundhouse/externalLinalg.mjs (1): reportLines*
* tools/roundhouse/isingBind.mjs (1): buildIsing
* tools/roundhouse/jobQueue.mjs (1): DEFAULT_LEASE_MS*
* tools/roundhouse/keplerBind.mjs (1): buildKepler
* tools/roundhouse/khBind.mjs (1): buildKH
* tools/roundhouse/labTour.mjs (1): addNote*
* tools/roundhouse/lighthouse.mjs (1): rosterLines*
* tools/roundhouse/magmapTaichi.mjs (1): prepareTaichi*
* tools/roundhouse/manifoldCensusBind.mjs (1): reportLines*
* tools/roundhouse/observableRange.mjs (1): NA_SENTINEL*
* tools/roundhouse/opticsBind.mjs (1): buildOptics
* tools/roundhouse/peerMetrics.mjs (1): metricLines*
* tools/roundhouse/reconQualityBind.mjs (1): reportLines*
* tools/roundhouse/renderBounceBind.mjs (1): reportLines*
* tools/roundhouse/roundhouse.mjs (1): anthropicCaller*
* tools/roundhouse/shedOnset.mjs (1): findOnset*
* tools/roundhouse/sixdofBox3d.mjs (1): recordOf*
* tools/roundhouse/skillCode.mjs (1): runSkillAsync
* tools/roundhouse/stabilityBind.mjs (1): stabilityDefaults
* tools/roundhouse/strokeMorphBind.mjs (1): reportLines*
* tools/ship/budgetExile.mjs (1): STALE_EXILE_V4473*
* tools/ship/corpusFilters.mjs (1): noComments*
* tools/ship/ddaPrecisionReport.mjs (1): rationalRays*
* tools/ship/demosReach.mjs (1): DEMOS*
* tools/ship/deterministicRaf.mjs (1): RAF_SHIM_NAIVE*
* tools/ship/deviceInstrumentMap.mjs (1): pagesImportingPhysics*
* tools/ship/dockFraming.mjs (1): DEFAULTS*
* tools/ship/flyBridgeCold.mjs (1): CHILD_MS*
* tools/ship/flyEscapeGfModel.mjs (1): checkRecords
* tools/ship/flyEscapeHold.mjs (1): ALPHA*
* tools/ship/flyEscapeMemoryStep.mjs (1): failTest
* tools/ship/flyEscapeRfFail.mjs (1): mcnemar*
* tools/ship/flyEscapeTakeoffLong.mjs (1): ALPHA*
* tools/ship/flyEscapeW90Rescue.mjs (1): mcnemar
* tools/ship/flyGainCeiling.mjs (1): setWord*
* tools/ship/flyGainLenDirOverlap.mjs (1): BASES*
* tools/ship/frozenRecords.mjs (1): importedAs*
* tools/ship/gateBudget.mjs (1): TIMING_KIND
* tools/ship/gateReach.mjs (1): ALL_ROOTS*
* tools/ship/gateSweep.mjs (1): REGRESSIONS_REPAIRED
* tools/ship/gpuCrossover.mjs (1): CONFIGS*
* tools/ship/headToHead130.mjs (1): SHEETS*
* tools/ship/headToHead134.mjs (1): median*
* tools/ship/headToHead140.mjs (1): readOn*
* tools/ship/headToHead142.mjs (1): CAP*
* tools/ship/headToHead143.mjs (1): CAP*
* tools/ship/headToHead144.mjs (1): RATE*
* tools/ship/headToHead148.mjs (1): report*
* tools/ship/headToHead151.mjs (1): armOf
* tools/ship/headToHead152.mjs (1): FOUND*
* tools/ship/headToHead155.mjs (1): report*
* tools/ship/headToHead156.mjs (1): report*
* tools/ship/headToHead157.mjs (1): report*
* tools/ship/headToHead158.mjs (1): SUGAR_FOUND*
* tools/ship/headToHead159.mjs (1): SUGAR_FOUND*
* tools/ship/headToHead161.mjs (1): report*
* tools/ship/headToHead163.mjs (1): report*
* tools/ship/headToHead164.mjs (1): report*
* tools/ship/headToHead168.mjs (1): report*
* tools/ship/headToHead22.mjs (1): scoreMean*
* tools/ship/headToHead26.mjs (1): scoreMean*
* tools/ship/headToHead42.mjs (1): LAST*
* tools/ship/headToHead64.mjs (1): twinsOf*
* tools/ship/headToHead66.mjs (1): twinsOf*
* tools/ship/headToHead71.mjs (1): twinsOf*
* tools/ship/headToHead74.mjs (1): twinsOf*
* tools/ship/headToHead76.mjs (1): twinsOf*
* tools/ship/headToHead77.mjs (1): twinsOf*
* tools/ship/headToHead78.mjs (1): twinsOf*
* tools/ship/headToHead79.mjs (1): twinsOf*
* tools/ship/headToHead80.mjs (1): twinsOf*
* tools/ship/headToHead82.mjs (1): twinsOf*
* tools/ship/hostScale.mjs (1): passState*
* tools/ship/moduleRefs.mjs (1): SHADER_EXT
* tools/ship/orphanScan.mjs (1): walk
* tools/ship/pagePlacements.mjs (1): EMPTY
* tools/ship/pageSections.mjs (1): CHIP_PINNED
* tools/ship/patchBase.mjs (1): topLevelNames*
* tools/ship/patternWidth.mjs (1): KINDS*
* tools/ship/pinball6.mjs (1): BASE
* tools/ship/pinball7.mjs (1): PRIOR
* tools/ship/pinball9.mjs (1): NO_CORRECTION
* tools/ship/plannerBaseline.mjs (1): flyArm*
* tools/ship/plannerBudget.mjs (1): assemble*
* tools/ship/plannerGate.mjs (1): gatedScore*
* tools/ship/plannerNoise.mjs (1): pilotOf*
* tools/ship/playwrightResolve.mjs (1): DXC_FAULT
* tools/ship/quickSweep.mjs (1): KIND
* tools/ship/shipVerdict.mjs (1): MARKER_KINDS*
* tools/ship/sixdofPageFight.mjs (1): DETERMINISM_PAIR*
* tools/ship/subAvoidDirectionStudy.mjs (1): pilot*
* tools/ship/subAvoidEdgeStudy.mjs (1): pilot*
* tools/ship/subAvoidMissionStudy.mjs (1): pilot*
* tools/ship/subAvoidSteerStudy.mjs (1): pilot*
* tools/ship/subAvoidStuckStudy.mjs (1): pilot*
* tools/ship/subAvoidStudy.mjs (1): pilot
* tools/ship/subCurrentStudy.mjs (1): pilot*
* tools/ship/subEnergyAdaptiveStudy.mjs (1): pilot*
* tools/ship/subFleetStudy.mjs (1): pilot
* tools/ship/subMarginStudy.mjs (1): pilot*
* tools/ship/subMissionStudy.mjs (1): pilot*
* tools/ship/subShipAwareStudy.mjs (1): pilot*
* tools/ship/subShipRouteStudy.mjs (1): pilot*
* tools/ship/subTerrainStudy.mjs (1): pilot
* tools/ship/takeEvadePing.mjs (1): statusAt*
* tools/ship/takeSubShipHardMate.mjs (1): LEADS*
* tools/ship/takeSubShipHardMate2.mjs (1): LEADS*
* tools/ship/takeSubShipHhSub.mjs (1): GAME_CHANGE*
* tools/ship/takeSubShipHhSub2.mjs (1): GAME_CHANGE*
* tools/ship/takeSubTournament.mjs (1): recordOf*
* tools/ship/train6dofMlp.mjs (1): parseArgs
* tools/ship/versionPreflight.mjs (1): REPO*
* tools/ship/wgslAutoLayout.mjs (1): usesAutoLayout*
* tools/strictExpErf.mjs (1): STRICT*
* tools/tankFlyCxBench.mjs (1): CIRCUIT_FILE*
* ui/avatarSwitch.js (1): setExtraModes
* ui/brainSvg.js (1): mountBrainSvg*
* ui/oceanSea.mjs (1): SEA_PATH*
* ui/svgPath.mjs (1): KNOWN*
* world/planetSurface.js (1): surfaceRadiusAt*
* world/procPlanet.js (1): surfaceColor
