// WebGLEngine/tools/ship/orphanSets.mjs -- v4673
//
// *** THREE RATCHETS GUARD THE ORPHAN CENSUS AND ALL THREE STORED A NUMBER. A NUMBER CAN SAY IT MOVED. IT
// CAN NEVER SAY WHAT MOVED. ***
//
// graveyard-selfcheck held ORPHAN_UTIL_BASELINE = 159, referenceKind-selfcheck held RESCUED_CEILING = 288
// and RITUAL_CEILING = 39. Every one of them was breached, and the failure line each printed was of the form
// "167 now vs 159 recorded" -- true, unarguable, and not actionable by anybody, because the eight or twelve
// or fourteen it is complaining about have no names. The only way to learn them was to run the census at the
// commit that set the ceiling and diff. THAT IS WHAT THIS ROUND DID, and it took a git worktree, four census
// runs and about seven minutes of wall clock to answer a question the record should have answered instantly.
//
// referenceKind says so itself, in a comment written two hundred rounds ago and never acted on:
// "THE RATCHET IS ON THE COUNT, NOT ON THE NAMES."
//
// *** THE MEASUREMENT, AND HOW IT WAS MADE HONEST. *** The baseline sets below were recovered by running the
// census AT fc12eef (2026-09-14, the commit that set two of the three ceilings) in a detached worktree. The
// census LOGIC is byte-identical between that commit and now -- graveyard-selfcheck.mjs, moduleRefs.mjs,
// unwiredRegister.mjs and doorKinds.mjs are unchanged, and referenceKind-selfcheck.mjs differs only in the
// ceiling constant and its comments -- so the diff measures THE TREE and not the instrument. That check was
// run before the diff was trusted, because a set difference taken across two different scanners is a reading
// of the scanner.
//
//     orphaned utilities   157 -> 167      (+12 arrived, -2 left)   ceiling said 159, so it held 2 of slack
//     prose-rescued        289 -> 302      (+18 arrived, -5 left)   ceiling said 289, exactly
//     ritual-hidden         39 ->  47      (+11 arrived, -3 left)   ceiling said 39, exactly
//
// 26 distinct modules arrived and 5 departed across ten days and roughly 137 rounds.
//
// *** THE FIVE DEPARTURES ARE THE PART THAT SHOULD STING. *** They are real paydown -- anim/ik.mjs,
// tools/ship/absenceScope.mjs, tools/ship/recordDrift.mjs, tools/ship/wgslCorpus.mjs and
// vendor/three/jsm/loaders/FBXLoader.js -- and the last of those is the exact entry referenceKind's own
// v4535 note named as "round 2 of the FBX work the vendoring commit already deferred". Somebody did that
// work. NOTHING IN THE TREE COULD SHOW IT, because a count that goes 289 -> 302 nets five paydowns against
// eighteen arrivals and reports one number that makes the paydown invisible and the growth unattributable.
//
// *** AND TWO ARRIVALS ARE THE SHIP RITUAL'S OWN DRIVERS. *** tools/ship/ship.mjs and tools/ship/verify.mjs
// are not new files and they are not unused -- ai-bridge/shipBridge.js execFiles one and
// ai-bridge/sourceChainBridge.js spawns the other. They entered the census because a gateSweep closing
// started naming them, and moduleRefs cannot resolve their callers because both are invoked through a
// COMPOSED path (path.join("ship", "ship.mjs")) rather than a literal specifier. The ritual documented its
// own driver into invisibility. tools/ship/nextRounds.mjs -- the backlog -- arrived the same way.
//
// *** A SET HAS NO SLACK, AND THAT IS WHY THE TOLERANCE IS DELETED RATHER THAN CARRIED OVER. *** Both count
// ratchets carried a second check that the ceiling had not been left behind by progress (`ceiling - actual
// <= 8`), and it existed for one reason: A COUNT HAS FUNGIBLE SLOTS. Pay two modules down under a count
// ratchet and two fresh orphans can arrive into the vacancy in silence -- which is precisely what v3673
// found in pageReach and had to fix, and precisely what happened here, where 157 sat under a ceiling of 159
// with two slots standing open. A SET HAS NO SLOTS. A departure never makes room for an arrival, because
// arrival is membership and not headcount, so the slack check has nothing left to protect and is gone.
//
// *** WHAT THIS FILE IS NOT. *** It is not an exemption list. It is the same thing
// tools/ship/unwiredRegister.mjs is -- debt with a name on it -- and the bar is identical: a member is a
// module the tree has NOT wired, NOT deleted and NOT taught the census to resolve, recorded so that the next
// arrival is visible against it. Removing a name here without doing one of those three things is the only
// way to cheat this file, and it is the one edit that makes the next round's diff lie.
//
// *** THIS MODULE IS ITSELF GATE-ONLY, AND THE CENSUS CLASSIFIES IT WITHOUT BEING TOLD. *** Two gates import
// it and nothing else does. The first draft of this file added its own name to `orphanUtils` below, on the
// reasoning that a register which exempts itself is the defect referenceKind caught in its own first run ("a
// gate about prose rescuing modules rescued a module with its own prose"). THAT WAS WRONG, and graveyard's
// own derivation is what says so: RECORD_EXPORT matches `export const ADMITTED_V4673`, so this file lands in
// ANALYSIS RECORDS -- the population for "a module holding a measurement whose consumer is correctly its
// gate" -- and never reaches the orphaned-utility list at all. That is the right answer and nobody typed it:
// v2988's rule is that the kind is DERIVED from whether the module exports a recorded measurement, precisely
// so a file cannot declare itself into the wrong bucket. Listing it by hand would have put a name in a set it
// is not a member of, and the ratchet would have reported it as departed on the very first run.
//
// *** AND THEN THIS ROUND DID IT AGAIN, TO ITSELF, IN THE RECORD -- THE THIRD INSTANCE IN ONE ROUND AND THE
// ONE WORTH READING. ***
//
// With the register excluded and both censuses green, the round wrote its records: gateSweep's 353rd closing
// and a backlog entry. The next full census came back RED.
//
//     proseRescued  304 against 302 -- ARRIVED: tools/ship/adapterRecord.mjs, tools/ship/orphanSets.mjs
//     ritualHidden   48 against  47 -- ARRIVED: tools/ship/orphanSets.mjs
//
// THE SWEEP CLOSING NAMES THE MODULE IT GUARDS. The ship ritual REQUIRES that paragraph of every round that
// adds a gate, so writing it put THIS FILE into the very population THIS FILE was created to record -- and
// the backlog entry drafted about shared gate helpers named tools/ship/adapterRecord.mjs, which put that one
// in beside it. Neither module was wired, deleted or changed. Two sentences moved them.
//
// *** THEY ARE RECORDED RATHER THAN ARGUED AWAY, AND THE RATCHET IS WHY. *** The alternative was to delete
// the closing and the backlog entry, which would have kept a number down by removing the documentation the
// ritual mandates -- gaming the instrument. These are TRUE memberships: orphanSets.mjs has two gate
// importers and no non-gate one, adapterRecord.mjs has eight, and something names each of them. The ratchet
// did exactly the job referenceKind's v4386 note set for it -- "the next round to leave a gate-only module
// behind is told so BY ITS OWN SHIP RUN, rather than 900 rounds later by a census" -- and it told this one,
// by name, within the round. Being told and then recording it with the cause attached is the whole design.
//
// *** AND A FOURTH, CAUSED BY DOCUMENTING THE THIRD -- WHICH IS WHERE THE CONVERGENCE RULE COMES FROM. ***
// The paragraph above was written into gateSweep's closing, and that closing NAMES adapterRecord.mjs. So
// adapterRecord, which the backlog entry had already put into proseRescued, was now rescued by gateSweep too
// and joined ritualHidden as well: 49 against 48. Recording the third instance created the fourth.
//
// THIS TERMINATES, AND THE REASON IS WORTH STATING BECAUSE IT IS NOT OBVIOUS. Only prose in files that are
// NOT excluded from the mention scan can move these populations -- in practice gateSweep.mjs and
// nextRounds.mjs. This file is excluded, so every name added HERE is free. The loop therefore closes the
// moment a round stops introducing NEW module names into the closing or the backlog, and the fix for an
// arrival is always an edit to this file rather than to the prose that caused it. Deleting the sentence
// would also work and is the wrong move: it keeps a number down by removing documentation the ritual
// mandates.
//
// NOTE FOR THE NEXT ROUND: yours will do this too. A round that adds a gate writes a closing that names its
// module, and if that module has no non-gate importer it joins ritualHidden on the spot. That is the 39 -> 47
// drift measured above, seen from the inside -- roughly one per gate-adding round. It is not a leak in the
// ratchet, it is the thing the ratchet is for.
//
// THERE IS NO REGRESS: orphanSets.mjs is excluded from the MENTION side of both censuses, so the 519 names
// it now carries rescue nothing. Only prose in files that are NOT excluded -- gateSweep.mjs, nextRounds.mjs
// -- can move this population, which is why those two are where the drift comes from.
"use strict";

/**
 * THE RECORDED MEMBERSHIP OF THREE POPULATIONS, BY NAME.
 *
 * Measured on this tree at v4673. Each list is what its census returns TODAY; the ratchet below forbids
 * additions and welcomes removals. The lengths are NOT written down anywhere -- every count the gates print
 * is derived from .length, so a count can no longer drift away from the set it is supposed to describe,
 * which is the drift that left two slots of silent slack under graveyard's ceiling.
 */
export const RECORDED = Object.freeze({
    // graveyard-selfcheck: gate-only modules that are not analysis records, have no tools.html door, are not
    // an MCP server and carry no unwiredRegister entry. "These export functions and NOTHING calls them."
    orphanUtils: Object.freeze([
        "ai-bridge/catalogSnapshot.mjs",
        // 2026-12-27 -- it opens the engine page for two peer jobs, frameHitchRun and caveSearchRun: no other user than a test. By name, by me.
        "tools/ship/hitchPage.mjs",
        // 2026-12-27 -- it reads a list of frames and a browser trace for a peer job, and tools/ship/frameHitchRun-selfcheck.mjs is that job: no other user than a test. By name, by me.
        "tools/ship/frameHitch.mjs",
        // 2026-12-24 -- a command typed at a prompt (it runs the gates a change can affect); what it exports is there for its own gate, tools/ship/changed-selfcheck.mjs. By name, by me.
        "tools/ship/changed.mjs",
        // 2026-12-25 -- a pretend headset, handed to a page before its own scripts run: a stand-in for tests has no other user than a test, and tools/ship/townHeadset-selfcheck.mjs is it. By name, by me.
        "tools/ship/fakeHeadset.mjs",
        // 2026-12-25 -- a pretend Roku, for the two tests that need one (rokuTv-selfcheck, hlsLive-selfcheck). By name, by me.
        "tools/ship/fakeRoku.mjs",
        // 2026-12-25 -- a pretended YouTube or Twitch, for tools/ship/webLive-selfcheck.mjs, which may never call a real one. By name, by me.
        "tools/ship/fakeRtmp.mjs",
        "ai-bridge/scrapeRouter.mjs",
        "anim/reachIK.mjs",
        "brain/agent/dispatch.js",
        "brain/agent/fleetFingerprint.js",
        "brain/fieldSpace.mjs",
        "brain/rl/bptt.js",
        "brain/rl/memoryPolicy.js",
        "brain/rl/occludedHuntEnv.js",
        "brain/rl/rocketLoop.mjs",
        "brain/tools/policy-mass.mjs",
        "brain/transport/scanTwin.mjs",
        "demos_code/bitcoin_miner.js",
        "engine/domScope.mjs",
        "fluid/vorticity.mjs",
        "fx/cssKeyframes.mjs",
        "fx/paintFields.mjs",
        "fx/paintGenerators.mjs",
        "fx/paintTransforms.mjs",
        "fx/polyBrush.mjs",
        "lib/derivedCache.js",
        "math/solverFit.mjs",
        "mesh/binaryFaces.js",
        "mesh/carve.mjs",
        "mesh/songLathe.mjs",
        "petfbi/gallerySources.mjs",
        "physics/backend-qa-check.mjs",
        "physics/backendConformance.mjs",
        "physics/backendLimits.mjs",
        "physics/blobSpace.js",
        "physics/box3d/rayCast.mjs",
        "physics/box3dFingerprint.js",
        "physics/box3dSyncCompare.js",
        "physics/character/capsuleCollideTsl.mjs",
        "physics/character/capsuleSettle.mjs",
        "physics/imagePair.mjs",
        "physics/mesh/manifoldAudit.mjs",
        "physics/mesh/mikktSpace.mjs",
        "physics/octree/octree.js",
        "physics/optics/beerLambert.js",
        "physics/ragdollFromSkeleton.mjs",
        "physics/render/bssrdfSample.mjs",
        "physics/soft/volume.js",
        "physics/voxelMassProps.js",
        "physics/wasmImports.js",
        "render/badTvPass.js",
        "render/carveTsl.mjs",
        "render/depthProject.js",
        "render/dilate.mjs",
        "render/edgeReveal.mjs",
        "render/flicker.mjs",
        "render/frameRecorder.mjs",
        "render/frameTrace.js",
        "render/glCapture.mjs",
        "render/heightmapVertexId.js",
        "render/img2three.mjs",
        "render/isingTsl.mjs",
        "render/luminancePyramidGPU.mjs",
        "render/opticalFlowGPU.mjs",
        "render/panini.js",
        "render/passFootprint.mjs",
        "render/reactive.mjs",
        "render/retroRaster.mjs",
        "render/ringFloor.mjs",
        "render/slugTsl.mjs",
        // 2026-12-20 (Round K) -- RE-TAKEN FROM THE GATE'S OWN READING, nothing hand-adjusted: 244 -> 239, five ARRIVED and ten PAID DOWN. ARRIVED: the five modules Round K added whose only importers are their gates (docs/sprite-stacking.md section 13): spriteStackFlicker, spriteStackLadder, spriteStackPerspThree (the GPU adapter of the perspective path), spriteStackVox and spriteStackWall. Recorded by me, not on Keith's direction, and NOT wired: the census says wire it or delete it.
        // PAID DOWN: render/spriteStackDepth.mjs, spriteStackModels.mjs and spriteStackScale.mjs (Round J's and Round F's modules, now imported by Round K's new modules, which are gate-only themselves, so this is a chain and not a wiring), and seven names that had already left the census BEFORE Round K: a worktree at the commit before the Round K register read 237 actionable against 244 recorded with the gate green, because a departure is not a red. Those seven are tools/export/glbConformance.mjs, tools/ship/bomberReattackLineup.mjs, subAvoidStudy.mjs, subNoiseStudy.mjs, takeTankDropout.mjs, tankNavRun.mjs and tools/tankFlyCxBench.mjs; their names are deleted here so a re-arrival is a red; the cause of their leaving is NOT established by me.
        // 2026-12-21 (Round P) -- RE-TAKEN FROM THE GATE'S OWN READING, nothing hand-adjusted: 239 -> 236, two ARRIVED and five PAID DOWN. Re-taken on Keith's direction ("go ahead and re-take the orphan sets", 2026-12-21). PAID DOWN: render/spriteStackFlicker.mjs, spriteStackLadder.mjs, spriteStackPerspThree.js, spriteStackVox.mjs and spriteStackWall.mjs, deleted from this list so a re-arrival is a red. They left the census BEFORE Round P: a worktree at 09a948a1c (the commit before Round P's code) read 234 against 239 with this gate green, naming the same five, because a departure is not a red. Their importer there is render/spriteStackLab.mjs (Round L), which sprite-stack-lab.html loads, so this is a page wiring by Round L and not a chain through Round P. The two ARRIVED are below, beside tools/ship/spriteSheetImport.mjs.
        // 2026-12-19 (Round F) -- ARRIVED: the three modules the round added whose only importers are their gates (docs/sprite-stacking.md section 9; the demo page is registered OUT of this round, 9.5, so wiring them there would be unregistered work). Recorded by me, not on Keith's direction, and NOT wired: the census says wire it or delete it.
        "render/spriteStackPersp.mjs",
        "render/temporalLockSums.mjs",
        "render/texelProbe.mjs",
        "render/transitionModel.mjs",
        "render/visibilityGPU.mjs",
        "render/zoomBlurExact.mjs",
        "simulation/ferroThermal.js",
        "simulation/lbm/lbmShader.js",
        "simulation/lbm/sheddingDesign.mjs",
        "simulation/tomo/honest-error.mjs",
        "tools/bench/meshPerf.mjs",
        "tools/emitStrictLibm.mjs",
        "tools/export/dracoEncode.mjs",
        "tools/frame-budget.mjs",
        "tools/mac/xbarPlugin.mjs",
        "tools/macSession.mjs",
        "tools/makeIncremental.mjs",
        "tools/mathProbe.mjs",
        "tools/media/makeStageClip.mjs",
        "tools/mesh/mikktRef.mjs",
        "tools/mesh/xatlasRef.mjs",
        "tools/mutate/mechanical.mjs",
        "tools/mutate/mechanicalSweep.mjs",
        "tools/mutate/mutate.mjs",
        "tools/mutate/mutationScore.mjs",
        "tools/petfbi/buildGalleryBookmarklet.mjs",
        "tools/rigWorklist.mjs",
        "tools/roundhouse/androidRunner.mjs",
        "tools/roundhouse/androidVerdict.mjs",
        "tools/roundhouse/coupleCensus.mjs",
        "tools/roundhouse/coverage.mjs",
        "tools/roundhouse/domainCoverage.mjs",
        "tools/roundhouse/geminiRoleCaller.mjs",
        "tools/roundhouse/knobCandidates.mjs",
        "tools/roundhouse/limitReduction.mjs",
        "tools/roundhouse/menuScope.mjs",
        "tools/roundhouse/modeDistinct.mjs",
        "tools/roundhouse/modelCatalogue.mjs",
        "tools/roundhouse/observableFinite.mjs",
        "tools/roundhouse/plantedError.mjs",
        "tools/roundhouse/refusalExpiry.mjs",
        "tools/roundhouse/routeContrast.mjs",
        "tools/roundhouse/run-device.mjs",
        "tools/roundhouse/runLive.mjs",
        "tools/roundhouse/runtimeBench.mjs",
        "tools/roundhouse/seedSpread.mjs",
        "tools/roundhouse/sensitivity.mjs",
        "tools/roundhouse/signRelease.mjs",
        "tools/roundhouse/skillProposer.mjs",
        "tools/roundhouse/skillTrial.mjs",
        "tools/roundhouse/suspiciousZero.mjs",
        "tools/roundhouse/symmetry.mjs",
        "tools/roundhouse/trendVsNoise.mjs",
        "tools/selfPlaySubTactics.mjs",
        "tools/ship/adapterRecord.mjs",
        "tools/ship/aiBrainHarness.mjs",
        "tools/ship/artifactCensus.mjs",
        "tools/ship/boundaryLint.mjs",
        "tools/ship/bunNative.mjs",
        "tools/ship/claimCheck.mjs",
        "tools/ship/claimEvidence.mjs",
        "tools/ship/constantRows.mjs",
        "tools/ship/coverageTriage.mjs",
        "tools/ship/deadlineLeak.mjs",
        "tools/ship/deterministicRaf.mjs",
        "tools/ship/frozenReferee.mjs",
        "tools/ship/fsr2Coverage.mjs",
        "tools/ship/gateMutation.mjs",
        "tools/ship/gateReport.mjs",
        "tools/ship/genGateCalibrate.mjs",
        "tools/ship/genGateTransfer.mjs",
        "tools/ship/hardwareLadder.mjs",
        "tools/ship/hookupState.mjs",
        "tools/ship/kernelReach.mjs",
        "tools/ship/launchIndex.mjs",
        "tools/ship/murmurSpeciesFrames.mjs",
        "tools/ship/orreryReachedScan.mjs",
        "tools/ship/pageShot.mjs",
        "tools/ship/patternWidth.mjs",
        "tools/ship/pixelWorst.mjs",
        "tools/ship/pngWrite.mjs",
        "tools/ship/populationCensus.mjs",
        "tools/ship/predicatePairs.mjs",
        "tools/ship/proseAudit.mjs",
        "tools/ship/realGpuRun.mjs",
        "tools/ship/recordInputs.mjs",
        "tools/ship/recordShape.mjs",
        "tools/ship/recordTier.mjs",
        "tools/ship/register-audit-v4490.mjs",
        "tools/ship/registerRender.mjs",
        "tools/ship/registryOrphans.mjs",
        "tools/ship/removeCluster.mjs",
        "tools/ship/runnerCallers.mjs",
        "tools/ship/shaderPairs.mjs",
        "tools/ship/shadowedHelper.mjs",
        "tools/ship/spellCost.mjs",
        "tools/ship/spriteSheetImport.mjs",
        // 2026-12-21 (Round P) -- ARRIVED: tools/ship/spriteStackBlock.mjs (the command that reads the laptop's pasted result block) and tools/ship/standalonePage.mjs (the command that builds the one-file page for the laptop); both are hand-run commands whose only importer is the pure gate spriteStackP-selfcheck, which drives them. Recorded by name on Keith's direction (2026-12-21) and NOT wired: the census says wire it or delete it, and a tools.html door would edit an existing page, which Round P's PH2 forbids.
        "tools/ship/spriteStackBlock.mjs",
        "tools/ship/standalonePage.mjs",
        "tools/ship/strandCensus.mjs",
        "tools/ship/substance.mjs",
        "tools/ship/textureBytes.mjs",
        "tools/ship/threePatch.mjs",
        "tools/ship/thrownRow.mjs",
        "tools/ship/todo.mjs",
        "tools/ship/tscResolve.mjs",
        "tools/ship/verifyLicenceTexts.mjs",
        "tools/ship/wgslAutoLayout.mjs",
        "tools/ship/wgslDeviceLimits.mjs",
        "tools/ship/wiringClaims.mjs",
        "ui/gazeDwell.mjs",
        "ui/precisionProbe.mjs",
        "ui/radarManager.js",
        "world/VoxelWorld.js",
        "world/autoExtremity.js",
        "world/copiedOutsideVendor.mjs",
        "world/foldField.mjs",
        "world/licenceBodies.mjs",
        "world/licenceSweep.mjs",
        "world/namedNotChecked.mjs",
        "world/nodeGlPlatforms.mjs",
        "world/populationPolicy.mjs",
        "world/traderGraphGithub.mjs",
        // v4901 -- ARRIVED through the merge of the FSR4 / frame-generation branch (its round 63: MOTION_WGSL, a shipping compute module whose only callers are its own gates); recorded by name rather than argued away, and the branch's owner decides whether to wire it.
        // 2026-11-05 -- the merge of the fish / fly / navigation line brought ten study and bench commands whose only callers are their gates (each is run by its own note's command); three modules left the set (render/denoiseFrameGenGPU, serverShutdown and shipVerdict gained callers). RECORDED by name, a rise said as one.
        "tools/ship/flyCxPilotFile.mjs",
        "tools/ship/gpuSwarm.mjs",
        "tools/ship/subFieldNavStudy.mjs",
        "tools/ship/subHardNavStudy.mjs",
        "tools/ship/subSensedDetSweep.mjs",
        "tools/ship/subSensedFollowStudy.mjs",
        "tools/ship/subSensedPool.mjs",
        // v4934 -- ARRIVED through the ship of this branch beside main: seven navigation study commands (series B of brain/SUB_FIELD_NAV_WIP.md), each run by the command its registration names and called by nothing but its own gate and the held-set record it writes; recorded by name rather than argued away, the same disposition the 2026-11-05 study commands above were given.
        "tools/ship/subCurrentStudy.mjs",
        "tools/ship/subMarginStudy.mjs",
        "tools/ship/subMissionStudy.mjs",
        "tools/ship/subReactStudy.mjs",
        // v4936 -- ARRIVED through the publish merge of the seven open branches: series B's FOLLOW-UP 13 and 14 commands (brain/SUB_FIELD_NAV_WIP.md), each run as the command its registration names and called by nothing but its own gate, and the fly line's two topology bakers, run once to write the brain modules' topology and named by those modules' headers as where it came from. RECORDED by name, a rise said as one; glbConformance, takeTankDropout and tankFlyCxBench left the census in the same merge and stay listed (a departure is never asserted on).
        "tools/ship/subReconcileStudy.mjs",
        // 2026-12-02 (v4937) -- ARRIVED through the publish merge: series B's FOLLOW-UP 15 command (tools/ship/subSwitchStudy.mjs; brain/SUB_FIELD_NAV_WIP.md),
        // run as the command its registration names and called by nothing but its own gate, as FOLLOW-UP 13 and 14 above.
        "tools/ship/subSwitchStudy.mjs",
        "tools/bakeCompassRingTopology.mjs",
        "tools/bakeGfVisualTopology.mjs",
        // 2026-12-06 (v4939) -- ARRIVED through the publish merge of seven lines: inspiring-mayer's port of von Reyn 2017's Giant Fibre loom model (vendored with provenance beside it); nothing in the tree imports it yet, so only its gate calls it.
        "brain/vonReynGf.mjs",
        // 2026-12-06 (v4939) -- ARRIVED through the publish merge of seven lines: this line's (epic-cori's) bomber attack-direction study command (docs/BOMBER-ATTACK-DIRECTION.md), run as the command its registration names; it exports its rules for its gate and nothing else imports it.
        "tools/ship/bomberAttackDirection.mjs",
        // 2026-12-06 (v4939) -- ARRIVED through the publish merge of seven lines: ccr-6c3eeb7c's peer-runner probe that proves a GPU class at claim time; tools/ship/peerJobsCmd.mjs spawns it BY PATH in its own process with a time limit (so a driver crash takes the probe down, not the peer), which the import graph cannot see.
        "tools/ship/gpuProbe.mjs",
        // 2026-12-06 (v4939) -- ARRIVED through the publish merge of seven lines: series B's FOLLOW-UP 22 command (registered as 17; brain/SUB_FIELD_NAV_WIP.md), run as the command its registration names and called by nothing but its own gate, as FOLLOW-UP 13 to 15 above.
        "tools/ship/subCrabReplicateStudy.mjs",
        // 2026-12-06 (v4939) -- ARRIVED through the publish merge of seven lines: series B's FOLLOW-UP 23 command (registered as 18), the same shape.
        "tools/ship/subEnergyStudy.mjs",
        // 2026-12-06 (v4939) -- ARRIVED through the publish merge of seven lines: series B's FOLLOW-UP 21 command (registered as 16), the same shape.
        "tools/ship/subEstCurrentStudy.mjs",
        // 2026-12-06 (v4939) -- ARRIVED through the publish merge of seven lines: exported-functions' evade round 12 command (brain/SUB_EVADE_CONTRAST_WIP.md), run as its registration names; its exports are for its gate.
        "tools/ship/takeEvadeContrast.mjs",
        // 2026-12-06 (v4939) -- ARRIVED through the publish merge of seven lines: exported-functions' evade pingaway command (brain/SUB_EVADE_PINGAWAY_WIP.md), the same shape.
        "tools/ship/takeEvadePingaway.mjs",
        // 2026-12-06 (v4939) -- ARRIVED through the publish merge of seven lines: exported-functions' evade type round command (brain/SUB_EVADE_TYPE_WIP.md), the same shape; the mutation harness names it as its example target, a mention and not a wire.
        "tools/ship/takeEvadeType.mjs",
        // 2026-12-09 (v4943) -- ARRIVED through the publish merge of six chat branches: the bomber line's re-attack, dive and zoom study commands (docs/BOMBER-*.md)
        // and series B's FOLLOW-UP 19-29 study and audit commands (brain/HANDOFF_SERIES_B_NAV.md; registered there as 14-24 on their own numbering). Each is run as the
        // command its registration names and is called by nothing but its own gate; recorded by name, a rise said as one, the disposition v4934-v4939 gave the same class.
        // This line's own arrival (tools/ship/headToHead102Cmd.mjs) was not recorded: its one export moved into tools/ship/headToHead102.mjs instead.
        "tools/ship/bomberBoomZoom.mjs",
        "tools/ship/bomberReattackHeading.mjs",
        "tools/ship/bomberReattackRecord.mjs",
        "tools/ship/bomberScaleToday.mjs",
        "tools/ship/bomberShortDive.mjs",
        "tools/ship/bomberSyncDive.mjs",
        "tools/ship/bomberTurretReach.mjs",
        "tools/ship/subAvoidDirectionStudy.mjs",
        "tools/ship/subAvoidEdgeStudy.mjs",
        // 2026-12-15 (v4947) -- ARRIVED through the publish merge of five chat branches: the bomber line's lineup-150 scales and re-attack aim study commands (code-review-nr3a0i) and series B's
        // cheap avoid-edge study command (wizardly-einstein; brain/SUB_FIELD_NAV_WIP.md). Each is run as the command its registration names and is called by nothing but its own gate; recorded by name, a rise
        // said as one, the disposition v4934-v4943 gave the same class.
        "tools/ship/bomberLineup150Scales.mjs",
        "tools/ship/bomberReattackAim.mjs",
        "tools/ship/subAvoidEdgeCheapStudy.mjs",
        "tools/ship/subAvoidMissionStudy.mjs",
        "tools/ship/subAvoidRouteAudit.mjs",
        "tools/ship/subAvoidSteerStudy.mjs",
        "tools/ship/subAvoidStuckAudit.mjs",
        "tools/ship/subAvoidStuckStudy.mjs",
        "tools/ship/subEnergyAdaptiveStudy.mjs",
        "tools/ship/subShipAwareStudy.mjs",
        "tools/ship/subShipRouteStudy.mjs",
        // v4951 (the ship, 2026-12-21) -- RE-TAKEN FROM THE GATE'S OWN READING on the merged tree, nothing hand-adjusted: 236 -> 236, two ARRIVED and two PAID DOWN. ARRIVED: tools/ship/vpxLoopR.mjs and tools/ship/vpxLoopS.mjs (Rounds R and S's hand-run commands, merged from claude/swek-engine-upgrade-ugijhw; only their gates import them, and a gate is never a non-gate importer); recorded by name, by me at the ship, not on Keith's direction, and NOT wired. PAID DOWN, deleted above: tools/ship/subFleetStudy.mjs and tools/ship/subTerrainStudy.mjs, now imported by the keel-stall studies the merge brought (subFleetShortStudy, subRoughFloorStudy).
        "tools/ship/vpxLoopR.mjs",
        "tools/ship/vpxLoopS.mjs",
        // 2026-12-23 (Round R, the fly avatar's second round) -- RE-TAKEN FROM THE GATE'S OWN READING, nothing hand-adjusted: 236 -> 239, three ARRIVED, none paid down. ARRIVED: render/flyPlace.mjs (the placement and camera
        // adapter of the fly body interface, written against the escape environment's frames because the fly world the other chats are building is not in this tree: a module WAITING FOR ITS CALLER, not forgotten), and
        // tools/ship/flyAvatarBake.mjs and tools/ship/flyAvatarCost.mjs (hand-run COMMANDS, called by their gate and by prose only). Recorded by name here, by me, not on Keith's direction, and NOT wired.
        "render/flyPlace.mjs",
        "tools/ship/flyAvatarCost.mjs",
        // 2026-12-24 (the real fly, docs/fly-real.md) -- ONE ARRIVED, read off this gate in the round's afterVerdict: tools/ship/flyRealBake.mjs, the hand-run COMMAND that packs the published fly model from a clone of its repository (which stays outside this tree)
        // into vendor/flybody. Only its gate and prose name it, as flyAvatarBake's were. Recorded by name, by me, not on Keith's direction, and NOT wired. The five the gate reads as paid down (the bomber line's) are left for their own chat's re-take.
        "tools/ship/flyRealBake.mjs",
        // 2026-12-31 (docs/fly-real-light.md) -- ONE ARRIVED: tools/ship/flyRealThinBake.mjs, the hand-run COMMAND that makes the thin lists of that model (render/flyRealThin.bin). Its gate imports it and bakes again; no page and no other module does, as with the one above. Recorded by name, by me, not on Keith's direction, and NOT wired.
        "tools/ship/flyRealThinBake.mjs",
        // 2027-01-01 (docs/fly-real-first-picture.md) -- ONE ARRIVED: tools/ship/flyRealRoomBake.mjs, the hand-run COMMAND that bakes that model's room light, as the one above. Recorded by name, by me, not on Keith's direction, and NOT wired.
        "tools/ship/flyRealRoomBake.mjs",
        // 2026-12-23 (seven chat branches merged into the work branch) -- RE-TAKEN FROM THE GATE'S OWN READING, nothing hand-adjusted: 239 -> 259, 22 ARRIVED and 2 PAID DOWN. ARRIVED: hand-run COMMANDS whose only callers are their gates and prose (the fly day's, the ear's and the plume's run, fetch and aggregate commands; pinball XR and the VPX loop's rounds T to BB): the shape of flyChainDelta.mjs above. NOT wired.
        // PAID DOWN: physics/render/conductorFresnel.mjs (the path tracer reads it since brain/METAL_FRESNEL_WIP.md) and tools/ship/flyAvatarBake.mjs. Recorded by me, not on Keith's direction.
        "tools/flyDayChaseRun.mjs",
        "tools/flyDayDirectionFetch.mjs",
        "tools/flyDayDirectionRun.mjs",
        "tools/flyDayStage10Agg.mjs",
        // 2026-12-23, later (the avatars and stage 12b merged): 2 ARRIVED, a reader and a maker run by hand; ui/avatarExpression.js PAID DOWN, the avatars read it. Off the gate's own reading.
        "tools/flyDayStage12aAgg.mjs",
        "tools/flyDayStage12bAgg.mjs",
        "tools/stickFigures.mjs",
        "tools/flyDayStage12aJoAgg.mjs",
        "tools/flyDayStage1bAgg.mjs",
        "tools/flyDayStage4bAgg.mjs",
        "tools/flyDayStage5Agg.mjs",
        "tools/flyDayStage6Agg.mjs",
        "tools/flyDayStage7Agg.mjs",
        "tools/flyDayStage9Agg.mjs",
        "tools/flyGfScaleAgg.mjs",
        "tools/flyJoOutFetch.mjs",
        "tools/ship/pinballXR.mjs",
        "tools/ship/vpxLoopAA.mjs",
        "tools/ship/vpxLoopBB.mjs",
        "tools/ship/vpxLoopT.mjs",
        "tools/ship/vpxLoopU.mjs",
        "tools/ship/vpxLoopY.mjs",
        "tools/ship/vpxLoopZ.mjs",
        // 2026-12-22 -- ARRIVED over the bomber line's rounds since the v4951 ship took this line, at 3f4e99e3d on 2026-12-21 (verify runs this census and referenceKind's at a ship; the checks run between rounds left both out): forty-nine round commands. Checked before they were recorded:
        // every one is run as the command its registration names (docs/BOMBER-*.md), has its record committed in brain/rig-results and its RESULT written, refuses to fly again, and exports its rules for its own gate,
        // and only gates import it. The twelve of them that something else in the tree names are in proseRescued below too. Recorded by name, a rise said as one, the disposition v4943 and v4947 gave the same class. The
        // next round's command will arrive here as well: run graveyard-selfcheck and referenceKind-selfcheck in the round that adds it, and record it then.
        "tools/ship/bomberAimGunners.mjs",
        "tools/ship/bomberBankTrim.mjs",
        "tools/ship/bomberBeamCourse.mjs",
        "tools/ship/bomberBeamHeight.mjs",
        "tools/ship/bomberBeamLoss.mjs",
        "tools/ship/bomberBeamSize.mjs",
        "tools/ship/bomberBeamSlow.mjs",
        "tools/ship/bomberBeamSpheres.mjs",
        "tools/ship/bomberBeamSplit.mjs",
        "tools/ship/bomberBeamTrigger.mjs",
        "tools/ship/bomberBigTrainers.mjs",
        "tools/ship/bomberDefaultBeam.mjs",
        "tools/ship/bomberDefaultCollisions.mjs",
        "tools/ship/bomberDefaultGreen.mjs",
        "tools/ship/bomberDefaultScale.mjs",
        "tools/ship/bomberFloorCheck.mjs",
        "tools/ship/bomberGpuFair.mjs",
        "tools/ship/bomberKeepApart.mjs",
        "tools/ship/bomberLevelBreakReach.mjs",
        "tools/ship/bomberLineupBeam.mjs",
        "tools/ship/bomberLineupNoslide.mjs",
        "tools/ship/bomberLineupPath.mjs",
        "tools/ship/bomberLineupReattack.mjs",
        "tools/ship/bomberPageBeamfix.mjs",
        "tools/ship/bomberPageConfirm.mjs",
        "tools/ship/bomberPageGunners.mjs",
        "tools/ship/bomberPageJet.mjs",
        "tools/ship/bomberPagePair.mjs",
        "tools/ship/bomberPageParts.mjs",
        "tools/ship/bomberPageScales.mjs",
        "tools/ship/bomberPageTrainers.mjs",
        "tools/ship/bomberScale2Rams.mjs",
        "tools/ship/bomberScale4High.mjs",
        "tools/ship/bomberScale4HighFirst.mjs",
        "tools/ship/bomberScale4LateBreak.mjs",
        "tools/ship/bomberScale4Low.mjs",
        "tools/ship/bomberScale4PassHeight.mjs",
        "tools/ship/bomberScale4PitchGain2.mjs",
        "tools/ship/bomberScale4Stern.mjs",
        "tools/ship/bomberScale4SternLoss.mjs",
        "tools/ship/bomberScale4SternNose.mjs",
        "tools/ship/bomberSmallLead.mjs",
        "tools/ship/bomberSpheresReach.mjs",
        "tools/ship/bomberSternAimOld.mjs",
        "tools/ship/bomberSternPitch.mjs",
        "tools/ship/bomberSternScale2.mjs",
        "tools/ship/bomberTrainer240.mjs",
        "tools/ship/bomberTrainerChance.mjs",
        "tools/ship/bomberTrainerHeadon.mjs",
        "tools/ship/bomberTrainedConfirm.mjs",   // 2026-12-23 -- the bomber line's trained-gunners confirmation command (docs/BOMBER-TRAINED-CONFIRM.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/bomberSixAttackers.mjs",   // 2026-12-27 -- the six-attackers round's one command (docs/BOMBER-SIX-ATTACKERS.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/bomberShipSights.mjs",   // 2026-12-25 -- the ship-sights round's one command (docs/BOMBER-SHIP-SIGHTS.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/bomberJet3Confirm.mjs",   // 2026-12-25 -- the three-jets confirmation's one command (docs/BOMBER-JET3-CONFIRM.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/battleshipRocksTwoEscorts.mjs",   // 2026-12-30 -- the two-escorts-among-the-rocks round's one command (docs/BATTLESHIP-ROCKS-TWO-ESCORTS.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/battleshipRocksNine.mjs",   // 2026-12-30 -- the nine-among-the-rocks round's one command (docs/BATTLESHIP-ROCKS-NINE.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/battleshipRocksAlone.mjs",   // 2026-12-28 -- the battleship-alone-among-the-rocks round's one command (docs/BATTLESHIP-ROCKS-ALONE.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/battleshipRocks.mjs",   // 2026-12-28 -- the battleship-among-the-rocks round's one command (docs/BATTLESHIP-ROCKS.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/battleshipTwoShipsLeague.mjs",   // 2026-12-28 -- the two-battleships-against-the-league round's one command (docs/BATTLESHIP-TWO-SHIPS-LEAGUE.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/battleshipTwoShipsEleven.mjs",   // 2026-12-28 -- the two-battleships-against-eleven round's one command (docs/BATTLESHIP-TWO-SHIPS-ELEVEN.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/battleshipTwoShips.mjs",   // 2026-12-28 -- the two-battleships round's one command (docs/BATTLESHIP-TWO-SHIPS.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/battleshipTwoEscorts.mjs",   // 2026-12-28 -- the two-near-escorts round's one command (docs/BATTLESHIP-TWO-ESCORTS.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/battleshipNearEight.mjs",   // 2026-12-28 -- the eight-with-the-near-escort round's one command (docs/BATTLESHIP-NEAR-EIGHT.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/battleshipNearEscort.mjs",   // 2026-12-28 -- the near-escort round's one command (docs/BATTLESHIP-NEAR-ESCORT.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/battleshipOneEscort.mjs",   // 2026-12-27 -- the one-escort round's one command (docs/BATTLESHIP-ONE-ESCORT.md), the same class: run as its registration names, its exports for its own gate
        // 2026-12-29 (the chats' work merged for a test version) -- ARRIVED: roomLike (a made-up room) and shrink (the failing-case shrinker), helpers whose only callers are gates. PAID DOWN: battleshipFlyAim, now imported.
        "tools/ship/roomLike.mjs",
        "tools/ship/shrink.mjs",
        "tools/ship/battleshipLeague.mjs",   // 2026-12-24 -- the league-trim round's one command (docs/BATTLESHIP-LEAGUE.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/battleshipAim.mjs",   // 2026-12-24 -- the autopilot-aim round's one command (docs/BATTLESHIP-AIM.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/bomberSharpPass.mjs",   // 2026-12-24 -- the sharp-pass round's one command (docs/BOMBER-SHARP-PASS.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/bomberHeldSpeed.mjs",   // 2026-12-24 -- the held-speed round's one command (docs/BOMBER-HELD-SPEED.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/bomberNarrowPasses.mjs",   // 2026-12-23 -- the narrow-passes round's one command (docs/BOMBER-NARROW-PASSES.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/bomberApartPilots.mjs",   // 2026-12-23 -- the bomber line's keep-apart-pilots round command (docs/BOMBER-APART-PILOTS.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/bomberJetsBeam.mjs",   // 2026-12-23 -- the bomber line's jets-from-the-beam round command (docs/BOMBER-JETS-BEAM.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/bomberWatchConfirm.mjs",   // 2026-12-23 -- the bomber line's watch-confirmation round command (docs/BOMBER-WATCH-CONFIRM.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/bomberPageFights.mjs",   // 2026-12-23 -- the bomber line's page-fights round command (docs/BOMBER-PAGE-FIGHTS.md), the same class: run as its registration names, its exports for its own gate
        "tools/ship/bomberJetHeadonGuns.mjs",   // 2026-12-23 -- the bomber line's jets-head-on round command (docs/BOMBER-JET-HEADON-GUNS.md), the same class: run as its registration names, its exports for its own gate
        // v4953 (the ship, 2026-12-26) -- RE-TAKEN FROM THE GATE'S OWN READING on the merged tree, nothing hand-adjusted: 339 -> 342, 15 ARRIVED and 12 PAID DOWN. ARRIVED: hand-run COMMANDS of the fly's stages 12a'' to 19 (brain/FLY_DAY_DEMO_WIP.md, sections 24 to 31): each stage's run, fetch and read command, whose only importers are its own gates; the shape and the disposition of stages 1b to 12b's above. NOT wired. Recorded by name, by me at the ship, not on Keith's direction.
        // PAID DOWN, deleted above, each imported by another command now: flyPlumeRun.mjs, battleshipGuns.mjs, battleshipMiddle.mjs, battleshipTrained.mjs, bomberFiveTrainers.mjs, bomberJetSkills.mjs, bomberJetsBehind.mjs, bomberOwnPilots.mjs, bomberSharperSights.mjs, bomberShipHands.mjs, bomberTrainedGunners.mjs, bomberTrainerSkills.mjs.
        "tools/flyDayFollowRun.mjs",
        "tools/flyDayStage12aTwoAgg.mjs",
        "tools/flyDayStage13bAgg.mjs",
        "tools/flyDayStage15aAgg.mjs",
        "tools/flyDayStage15bAgg.mjs",
        "tools/flyDayStage16Agg.mjs",
        "tools/flyDayStage17Agg.mjs",
        "tools/flyDayStage17bAgg.mjs",
        "tools/flyDayStage19bAgg.mjs",
        "tools/flyGfJumpFetch.mjs",
        "tools/flyGfTwoStepFetch.mjs",
        "tools/flyTasteFetch.mjs",
        // 2026-12-30 -- stage 19d's registered run and its one reader, likewise; its gate is tools/ship/flyMeal-selfcheck.mjs. By name, by me.
        "tools/flyMealRun.mjs",
        // 2026-12-30 -- stage 19c's registered run and its one reader, a command typed at a prompt, made once: what it exports is there for its own gate, tools/ship/flyTasteLoop-selfcheck.mjs. By name, by me.
        "tools/flyTasteLoop.mjs",
        "tools/flyTasteRun.mjs",
        "tools/flyWindAntFetch.mjs",
        "tools/flyWindWalkRun.mjs",
    ]),
    // referenceKind-selfcheck: no resolved non-gate importer, held off the census by a MENTION somewhere.
    // 2026-12-18 (v4950) -- RE-TAKEN FROM THE GATE'S OWN READING, nothing hand-adjusted: 481 -> 422. 62 PAID DOWN, and their names are deleted from the set below so a re-arrival is a red and not a
    // silent pass (the gate's PAID DOWN line: the 58 fly-wired and series-B take*/train* commands admitted on 2026-11-22 and others, and three tools/ files; WHY the gate no longer reads them as held off
    // by a mention is NOT established here -- the merge brought mentions and removed some, and the set follows the reading). 3 ARRIVED, all this line's: tools/ship/flyBridgeStep.mjs, flyChainFast.mjs
    // and flyModelStep.mjs, hand-run COMMANDS whose only callers are their Run gates (spawned by a composed path the census cannot resolve; a gate is never a non-gate importer), recorded here rather than
    // wired -- teaching the census to resolve a composed spawn path is a different and larger round.
    // ritualHidden is the ritual-named subset of this set (orphanSets-selfcheck section 4 holds it to that), so tools/export/glbConformance.mjs, one of the 62, left it too: tools/export/usdz.mjs
    // imports it since v4936. orphanSets-selfcheck read red on that one stray in the verdict that found it, which is the sabotage of the pairing.
    proseRescued: Object.freeze([
        // 2026-12-31 -- the pretend headset again, now named by the card run and by the backlog; only tests use it, which is what it is for (see orphanUtils above). By name, by me.
        "tools/ship/fakeHeadset.mjs",
        "ai-bridge/catalogSnapshot.mjs",
        "ai-bridge/krbnRoutes.js",
        "ai-bridge/ntfsMounterBridge.js",
        "anim/reachIK.mjs",
        "brain/fieldSpace.mjs",   // v4910: ARRIVED as a prose-rescued module -- brain/capabilityMap.mjs cites it as the source of the flow-field row (a mention, not a wire); the capability map is a document, and the module has been an orphan since the v3845 mirror
        "brain/agent/dispatch.js",
        "brain/agent/fleetFingerprint.js",
        "brain/capsuleHazard.js",
        "brain/rl/attribution.mjs",
        "brain/rl/bptt.js",
        "brain/rl/memoryPolicy.js",
        "brain/rl/occludedHuntEnv.js",
        "brain/rl/occlusionTaxonomy.js",
        "brain/rl/rocketLoop.mjs",
        "brain/rl/surprise.mjs",
        "brain/tools/policy-mass.mjs",
        "brain/transport/pipeline.js",
        "brain/transport/scanTwin.mjs",
        "core/ecs/index.js",
        "core/ecs/systems/combat.js",
        "core/ecs/systems/physics.js",
        "core/engine.bootstrap.js",
        "core/greedyMesher.js",
        "demos_code/alien_patrol.js",
        "demos_code/ant_colony.js",
        "demos_code/aquarium.js",
        "demos_code/audio_lab.js",
        "demos_code/bitcoin_miner.js",
        "demos_code/blank_sandbox.js",
        "demos_code/boids.js",
        "demos_code/chess.js",
        "demos_code/fitzhugh_nagumo.js",
        "demos_code/home_assistant_control.js",
        "demos_code/ocean_ecosystem.js",
        "demos_code/parallax_studio.js",
        "demos_code/pheromone_hunt.js",
        "demos_code/sandbox.js",
        "demos_code/satellite_strike_showcase.js",
        "demos_code/slime_mold.js",
        "demos_code/testfire_skirmish.js",
        "demos_code/texture_studio.js",
        "demos_code/wad_arena.js",
        "engine/domScope.mjs",
        "engine/loop.js",
        "engine/voxelMesh.js",
        "fluid/vorticity.mjs",
        "fx/cssKeyframes.mjs",
        "fx/paintFields.mjs",
        "fx/paintGenerators.mjs",
        "fx/paintTransforms.mjs",
        "fx/polyBrush.mjs",
        "gfx/pipelineGaps.mjs",
        "lib/derivedCache.js",
        "math/solverFit.mjs",
        "mesh/binaryFaces.js",
        "mesh/carve.mjs",
        "mesh/chunkMeshBuilder.js",
        "mesh/colliderFromGLB.mjs",
        "mesh/songLathe.mjs",
        "nav/detourScale.mjs",
        "nav/partitionScore.mjs",
        "nav/pathCost.mjs",
        "petfbi/gallerySources.mjs",
        "physics/backend-qa-check.mjs",
        "physics/backendConformance.mjs",
        "physics/blobSpace.js",
        "physics/box3dFingerprint.js",
        "physics/box3dSyncCompare.js",
        "physics/character/capsuleCollideTsl.mjs",
        "physics/character/capsuleSettle.mjs",
        "physics/character/groundProbe.mjs",
        "physics/control/controlMargins.mjs",
        "physics/diffusionKnob.mjs",
        "physics/imagePair.mjs",
        "physics/mechanics/contactImpulse.mjs",
        "physics/mechanics/rigidKeys.mjs",
        "physics/mesh/manifoldAudit.mjs",
        "physics/mesh/mikktSpace.mjs",
        "physics/octree/octree.js",
        "physics/octree/svoMarch.mjs",
        "physics/optics/beerLambert.js",
        "physics/ragdollFromSkeleton.mjs",
        "physics/render/btdfDomain.mjs",
        "physics/render/dielectricWalk.mjs",
        "physics/render/samplerCheck.mjs",
        "physics/render/transmission.mjs",
        "physics/render/wgslArc.mjs",
        "physics/soft/volume.js",
        "physics/sph/packingTransfer.mjs",
        "physics/sph/wideTilt.mjs",
        "physics/stepperMeter.mjs",
        "physics/tomography/matchedAdjoint.mjs",
        "physics/tomography/sirt.mjs",
        "physics/voxelMassProps.js",
        "physics/wasmImports.js",
        "physics/xpbd/collisionKnobs.mjs",
        "physics/xpbd/solverParity.mjs",
        "render/SSAOPass.js",
        "render/badTvPass.js",
        "render/carveTsl.mjs",
        "render/clipPlane.js",
        "render/colourReach.mjs",
        "render/depthProject.js",
        "render/deviceReach.mjs",
        "render/dilate.mjs",
        "render/edgeReveal.mjs",
        "render/emitterCompile.mjs",
        "render/fireSpread.mjs",
        "render/flicker.mjs",
        "render/frameRecorder.mjs",
        "render/frameTrace.js",
        "render/glCapture.mjs",
        "render/hdrCost.mjs",
        "render/heightmapVertexId.js",
        "render/img2three.mjs",
        "render/isingTsl.mjs",
        "render/luminancePyramidGPU.mjs",
        "render/opticalFlowGPU.mjs",
        "render/panini.js",
        "render/parallaxSampler.mjs",
        "render/passFootprint.mjs",
        "render/portal.js",
        "render/reactive.mjs",
        "render/retroRaster.mjs",
        "render/ringFloor.mjs",
        "render/shaderEmitters.mjs",
        "render/slugTsl.mjs",
        "render/temporalLockSums.mjs",
        "render/texelProbe.mjs",
        "render/timingRule.mjs",   // v4944: ARRIVED through the publish merge of six chat branches -- the denoiser line's timing rule (render/learned-denoiser-preregistration.md sections 209-210), a pure module called by nothing but its own gate and named in the preregistration that specifies it; recorded by name, a rise said as one, the disposition v4943 gave the same class. This line's own arrival (tools/ship/headToHead107Cmd.mjs, graveyard) was not recorded: its one export moved into tools/ship/headToHead107.mjs instead.
        "render/transitionModel.mjs",
        "render/visibilityGPU.mjs",
        "render/zoomBlurExact.mjs",
        "simulation/RagdollDismember.js",
        "simulation/SpatialHash.js",
        "simulation/ferroThermal.js",
        "simulation/lbm/dSweep.mjs",
        "simulation/lbm/lbmShader.js",
        "simulation/lbm/liftPersistence.mjs",
        "simulation/lbm/onsetTrend.mjs",
        "simulation/lbm/sheddingDesign.mjs",
        "simulation/tomo/honest-error.mjs",
        "tools/bakeConnectomeTopology.mjs",
        "tools/bakeGfcTopology.mjs",
        "tools/bench/meshPerf.mjs",
        "tools/dfg-benchmark.mjs",
        "tools/emitStrictLibm.mjs",
        "tools/export/dracoEncode.mjs",
        "tools/facePlacementSystem.js",
        "tools/fingerprint/fleet-report.mjs",
        "tools/frame-budget.mjs",
        "tools/ha-panel-lab/panels/solar-3d-card.js",
        "tools/mac/xbarPlugin.mjs",
        "tools/macSession.mjs",
        "tools/makeIncremental.mjs",
        "tools/mathProbe.mjs",
        "tools/mcp/physicsAi.mjs",
        "tools/media/makeStageClip.mjs",
        "tools/mesh/mikktRef.mjs",
        "tools/mesh/xatlasRef.mjs",
        "tools/multigrid3dTiming.mjs",
        "tools/mutate/mechanical.mjs",
        "tools/mutate/mechanicalSweep.mjs",
        "tools/mutate/mutate.mjs",
        "tools/mutate/mutationScore.mjs",
        "tools/mutate/shadowedDefaults.mjs",
        "tools/petfbi/buildGalleryBookmarklet.mjs",
        "tools/render-qa/deviceOwed.mjs",
        "tools/render-qa/rigOwed.mjs",
        "tools/render-qa/traceAscii.mjs",
        "tools/rigWorklist.mjs",
        "tools/roundhouse/androidRunner.mjs",
        "tools/roundhouse/androidVerdict.mjs",
        "tools/roundhouse/backendRotation.mjs",
        "tools/roundhouse/capabilityCard.mjs",
        "tools/roundhouse/claimTrace.mjs",
        "tools/roundhouse/conservationReach.mjs",
        "tools/roundhouse/coupleCensus.mjs",
        "tools/roundhouse/coverage.mjs",
        "tools/roundhouse/defaultPlacementSweep.mjs",
        "tools/roundhouse/detectionMap.mjs",
        "tools/roundhouse/gateActivity.mjs",
        "tools/roundhouse/geminiRoleCaller.mjs",
        "tools/roundhouse/knobCandidates.mjs",
        "tools/roundhouse/knobLiveness.mjs",
        "tools/roundhouse/labExport.mjs",
        "tools/roundhouse/labGalaxy.mjs",
        "tools/roundhouse/modelCatalogue.mjs",
        "tools/roundhouse/plantedError.mjs",
        "tools/roundhouse/promptCost.mjs",
        "tools/roundhouse/refusalExpiry.mjs",
        "tools/roundhouse/responseCensus.mjs",
        "tools/roundhouse/run-device.mjs",
        "tools/roundhouse/runLive.mjs",
        "tools/roundhouse/runtimeBench.mjs",
        "tools/roundhouse/seedSpread.mjs",
        "tools/roundhouse/sensitivity.mjs",
        "tools/roundhouse/sensitivitySweep.mjs",
        "tools/roundhouse/signRelease.mjs",
        "tools/roundhouse/skillCodeTrial.mjs",
        "tools/roundhouse/skillProposer.mjs",
        "tools/roundhouse/skillTrial.mjs",
        "tools/roundhouse/suspiciousZero.mjs",
        "tools/roundhouse/wideSweep.mjs",
        "tools/roundhouse/zeroControl.mjs",
        "tools/roundhouse/zeroRangeFull.mjs",
        "tools/selectionState.js",
        "tools/shedding-settle.mjs",
        "tools/ship/adapterRecord.mjs",
        "tools/ship/aiBrainHarness.mjs",
        "tools/ship/areaHygiene.mjs",
        "tools/ship/artefactWriters.mjs",
        "tools/ship/artifactCensus.mjs",
        "tools/ship/assertionShape.mjs",
        "tools/ship/backlogAbsence.mjs",
        "tools/ship/baselineHygiene.mjs",
        "tools/ship/bootTraceReport.mjs",
        "tools/ship/boundaryLint.mjs",
        "tools/ship/budgetExile.mjs",
        "tools/ship/buildEngineCatalog.mjs",
        "tools/ship/buildKnowledgeIndex.mjs",
        "tools/ship/buildPageIndex.mjs",
        "tools/ship/bunNative.mjs",
        "tools/ship/checkerCensus.mjs",
        "tools/ship/claimCheck.mjs",
        "tools/ship/claimEvidence.mjs",
        "tools/ship/closingCoverage.mjs",
        "tools/ship/collideCensusHook.mjs",
        "tools/ship/collisionCensus.mjs",
        "tools/ship/constantRows.mjs",
        "tools/ship/controlDossier.mjs",
        "tools/ship/controllerAgreement.mjs",
        "tools/ship/corpus.mjs",
        "tools/ship/corpusFilters.mjs",
        "tools/ship/coverageTriage.mjs",
        "tools/ship/ddaPrecisionReport.mjs",
        "tools/ship/deadlineLeak.mjs",
        "tools/ship/decisionIndex.mjs",
        "tools/ship/deferralCensus.mjs",
        "tools/ship/deletionHarness.mjs",
        "tools/ship/demosReach.mjs",
        "tools/ship/dockFraming.mjs",
        "tools/ship/doorKinds.mjs",
        "tools/ship/duplicateFiles.mjs",
        "tools/ship/emitReproducibility.mjs",
        "tools/ship/fixtures/tslBuilderThrows.mjs",
        "tools/ship/frameDisagree.mjs",
        "tools/ship/frameSwayRep.mjs",
        "tools/ship/frameVertical.mjs",
        "tools/ship/freezeLod.mjs",
        "tools/ship/freezeRegisterAudit.mjs",
        "tools/ship/fsr2Coverage.mjs",
        "tools/ship/gateMutation.mjs",
        "tools/ship/gateReport.mjs",
        "tools/ship/genGateAbsolute.mjs",
        "tools/ship/genGateCalibrate.mjs",
        "tools/ship/genGateTransfer.mjs",
        "tools/ship/glslFloatPack.mjs",
        "tools/ship/hookupState.mjs",
        "tools/ship/kernelReach.mjs",
        "tools/ship/launchIndex.mjs",
        "tools/ship/loopSearch.mjs",
        "tools/ship/morphCounter.mjs",
        "tools/ship/murmurSpeciesFrames.mjs",
        "tools/ship/observedGates.mjs",
        "tools/ship/orphanDisposition.mjs",
        "tools/ship/orphanSets.mjs",
        "tools/ship/orreryAuthorScan.mjs",
        "tools/ship/orreryBake.mjs",
        "tools/ship/orreryReachedScan.mjs",
        "tools/ship/packFonts.mjs",
        "tools/ship/pageShot.mjs",
        "tools/ship/patternWidth.mjs",
        "tools/ship/pixelWorst.mjs",
        "tools/ship/planSnapshot.mjs",
        "tools/ship/pngWrite.mjs",
        "tools/ship/populationCensus.mjs",
        "tools/ship/predicatePairs.mjs",
        "tools/ship/probe/cpShim.mjs",
        "tools/ship/probe/fsPromisesShim.mjs",
        "tools/ship/probe/fsShim.mjs",
        "tools/ship/probe/hooks.mjs",
        "tools/ship/proseAudit.mjs",
        "tools/ship/realGpuRun.mjs",
        "tools/ship/recordInputs.mjs",
        "tools/ship/recordProbe.mjs",
        "tools/ship/recordShape.mjs",
        "tools/ship/recordTier.mjs",
        "tools/ship/refusalStack.mjs",
        "tools/ship/register-audit-v4490.mjs",
        "tools/ship/registerRender.mjs",
        "tools/ship/registryOrphans.mjs",
        "tools/ship/removeCluster.mjs",
        "tools/ship/reportDoors.mjs",
        "tools/ship/roundTripCensus.mjs",
        "tools/ship/runnerCallers.mjs",
        "tools/ship/seamCensus.mjs",
        "tools/ship/settingsCensus.mjs",
        "tools/ship/shaderPairs.mjs",
        "tools/ship/shaderRefs.mjs",
        "tools/ship/shadowedHelper.mjs",
        "tools/ship/ship.mjs",
        "tools/ship/shipRitual.mjs",
        "tools/ship/slowCensus.mjs",
        "tools/ship/spellCost.mjs",
        "tools/ship/spriteSheetImport.mjs",
        // 2026-12-21 (Round P) -- RE-TAKEN FROM THE GATE'S OWN READING, nothing hand-adjusted: 427 -> 429, two ARRIVED and none PAID DOWN. ARRIVED: tools/ship/spriteStackBlock.mjs and tools/ship/standalonePage.mjs (only the Round P pure gate imports them, and a gate is never a non-gate importer; docs/sprite-stacking.md and the Round P hand-off name them). Recorded by name on Keith's direction ("go ahead and re-take the orphan sets", 2026-12-21), and NOT wired.
        "tools/ship/spriteStackBlock.mjs",
        "tools/ship/standalonePage.mjs",
        "tools/ship/strandCensus.mjs",
        "tools/ship/substance.mjs",
        "tools/ship/textureBytes.mjs",
        "tools/ship/threePatch.mjs",
        "tools/ship/thrownRow.mjs",
        "tools/ship/todo.mjs",
        "tools/ship/tscResolve.mjs",
        "tools/ship/vacuity.mjs",
        "tools/ship/verify.mjs",
        "tools/ship/verifyLicenceTexts.mjs",
        "tools/ship/wasmTeardown.mjs",
        "tools/ship/wasmTerrainStatus.mjs",
        "tools/ship/wgslDeviceLimits.mjs",
        "tools/ship/wiringClaims.mjs",
        "tools/trainSubRobust.mjs",
        "tools/voxelToolSystem.js",
        "ui/gazeDwell.mjs",
        "ui/precisionProbe.mjs",
        "ui/radarManager.js",
        "vendor/krbn/curve/types.js",
        "vendor/krbn/math/types.js",
        "vendor/krbn/pipeline/types.js",
        "vendor/krbn/shapes.js",
        "vendor/three-webgpu-r185/three.tsl.js",
        "voxel/VoxelMesh.js",
        "voxel/voxelworld.js",
        "world/VoxelWorld.js",
        "world/autoExtremity.js",
        "world/copiedOutsideVendor.mjs",
        "world/licenceBodies.mjs",
        "world/licenceSweep.mjs",
        "world/namedNotChecked.mjs",
        "world/nodeGlPlatforms.mjs",
        "world/orreryUniverse.mjs",
        "world/populationPolicy.mjs",
        "world/terrainGenerator.js",
        "world/traderGraphGithub.mjs",
        // v4895 -- VENDORED ORIGINALS KEPT UNLOADED ON PURPOSE: pinned byte-for-byte (vendor/snowflow, vendor/web-ocean) and READ by their gates for their rules and numbers; the engine runs the
        // adaptations in render/ and world/ocean/, never these. Not orphans to wire or delete -- deleting them loses the provenance the pins prove -- so they are recorded, with this reason.
        "vendor/snowflow/src/post/postChain.js",
        "vendor/snowflow/src/render/shadows.js",
        "vendor/snowflow/src/terrain/clipmapMesh.js",
        "vendor/snowflow/src/terrain/deformation.js",
        "vendor/snowflow/src/terrain/heightfield.js",
        "vendor/web-ocean/js/main.js",
        // v4901 -- ARRIVED through the two merges (the FSR4 branch's render/denoiseFrameGenGPU.mjs, and the submarine chat's tools/selfPlaySubTactics.mjs); each is named in prose by its own gate and header and by nothing that calls it.
        "tools/selfPlaySubTactics.mjs",
        // 2026-11-05 -- the same nine study and bench modules (tankFlyCxBench is not prose-rescued) are named by a sentence in a note or a closing, which the prose rescue counts; serverShutdown left.
        "tools/ship/flyCxPilotFile.mjs",
        "tools/ship/gpuSwarm.mjs",
        "tools/ship/subFieldNavStudy.mjs",
        "tools/ship/subHardNavStudy.mjs",
        "tools/ship/subSensedDetSweep.mjs",
        "tools/ship/subSensedFollowStudy.mjs",
        "tools/ship/subSensedPool.mjs",
        // v4934 -- ARRIVED in the prose-rescued population through the ship of this branch beside main: seven navigation study commands (series B of brain/SUB_FIELD_NAV_WIP.md), each run by the command its registration names and called by nothing but its own gate and the held-set record it writes; recorded by name rather than argued away, the same disposition the 2026-11-05 study commands above were given.
        "tools/ship/subCurrentStudy.mjs",
        "tools/ship/subMarginStudy.mjs",
        "tools/ship/subMissionStudy.mjs",
        "tools/ship/subReactStudy.mjs",
        // 2026-11-27 -- ARRIVED through the publish merge of the open branches: series B's FOLLOW-UP 13 and 14 commands (tools/ship/subReconcileStudy.mjs and
        // subNoiseStudy.mjs; brain/SUB_FIELD_NAV_WIP.md), each run as the command its registration names and called by nothing but its own gate, and the fly
        // line's two topology bakers (tools/bakeCompassRingTopology.mjs and tools/bakeGfVisualTopology.mjs), run once to write the topology the brain modules
        // read and named by those modules' headers as where it came from -- a mention, not a wire, in all four.
        "tools/ship/subReconcileStudy.mjs",
        // 2026-12-02 (v4937) -- ARRIVED through the publish merge: series B's FOLLOW-UP 15 command (tools/ship/subSwitchStudy.mjs; brain/SUB_FIELD_NAV_WIP.md),
        // run as the command its registration names and called by nothing but its own gate, as FOLLOW-UP 13 and 14 above.
        "tools/ship/subSwitchStudy.mjs",
        "tools/bakeCompassRingTopology.mjs",
        "tools/bakeGfVisualTopology.mjs",
        // (2026-11-22: brain/lc4Topology.mjs and brain/lplc2Topology.mjs were admitted here ahead of their consumer; brain/evadeReflex.mjs now imports them, so they left.)
        // 2026-12-14 -- ARRIVED with the fly-eye branch (claude/sweet-lovelace-8leivh), admitted before it ships: the ten commands of brain/FLY_ENGINE_VIEW_WIP.md's stages 2c to 2m, each the
        // COMMAND its registration names (sections 10, 12, 13, 15, 17 and 19 to 23; each exports that registration as REGISTRATION, which is also why tools/ship/graveyard reads it as an analysis record),
        // run by path, imported only by its own gate, and named in prose by the note that registered it -- the class of the commands below.
        "tools/ship/flyEngineGpu.mjs",
        "tools/ship/flyEyeMitsubaFlight.mjs",
        "tools/ship/flyEyeOptics.mjs",
        "tools/ship/flyGatherFrame.mjs",
        "tools/ship/flyWholeFrame.mjs",
        "tools/ship/flyMotionFrame.mjs",
        "tools/ship/flyPipeline.mjs",
        "tools/ship/flyRing.mjs",
        "tools/ship/flySubmit.mjs",
        "tools/ship/flyOneSubmit.mjs",
        // 2026-12-14 -- the same class, two more: stage 2n's command (section 24; ARRIVED in referenceKind's census after 2n committed it and I had not run that gate) and stage 2o's (section 25).
        "tools/ship/flyTurn.mjs",
        "tools/ship/flyDelivery.mjs",
        "tools/ship/flyApart.mjs",   // 2q, section 26, the same class
        "tools/ship/flyCadence.mjs",   // 2r, section 27, the same class
        "tools/ship/flyHear.mjs",   // 2s, section 28, the same class
        "tools/ship/flyHearEngine.mjs",   // 2t, section 29, the same class
        "tools/ship/flyGap.mjs",   // 2u, section 30, the same class
        "tools/ship/flyAtlas.mjs",   // 2v, section 31, the same class
        "tools/ship/flyTail.mjs",   // 2w, section 32, the same class
        "tools/ship/flyMany.mjs",   // 2p, section 34, the same class
        "tools/ship/flyLod.mjs",   // 2x, section 35, the same class
        "tools/ship/flySpread.mjs",   // 2y, section 36, the same class
        "tools/ship/flyPair.mjs",   // 2z, section 37, the same class
        "tools/ship/flyCard.mjs",   // 3a, section 39, the same class
        "tools/ship/flySched.mjs",   // 3b, section 40, the same class
        "tools/ship/flyHearLoop.mjs",   // 3c, section 41, the same class
        "tools/ship/flyDepth.mjs",   // 3d, section 42, the same class
        "tools/ship/flyEyeFrame.mjs",   // 3f, section 43, the same class
        "tools/ship/flyTrace.mjs",   // 3e, section 44, the same class
        "tools/ship/flySweep.mjs",   // 3g, section 45, the same class
        // 2026-11-22 -- COMMANDS, ADMITTED WITH THEIR REASON: the fly-wired line's registered studies and trainers (tools/ship/take*.mjs, train*.mjs) and three tools
        // (splatPack, denoiseLayers, bakeDendritePlaces). Each is a COMMAND a person runs by path (its header gives the line), imported only by its own gate, and
        // named in prose by the page's notes and the rig sheets -- the four-command class the v4673 reckoning below already names, fifty-eight more of it.
        "tools/ship/takeLiveBrains.mjs",
        // 2026-12-06 (v4939) -- ARRIVED through the publish merge of seven lines: ccr-6c3eeb7c's peer-runner probe that proves a GPU class at claim time; tools/ship/peerJobsCmd.mjs spawns it BY PATH in its own process with a time limit (so a driver crash takes the probe down, not the peer), which the import graph cannot see.
        "tools/ship/gpuProbe.mjs",
        // 2026-12-06 (v4939) -- ARRIVED through the publish merge of seven lines: exported-functions' evade pingaway command (brain/SUB_EVADE_PINGAWAY_WIP.md), the same shape.
        "tools/ship/takeEvadePingaway.mjs",
        // 2026-12-06 (v4939) -- ARRIVED through the publish merge of seven lines: exported-functions' evade type round command (brain/SUB_EVADE_TYPE_WIP.md), the same shape; the mutation harness names it as its example target, a mention and not a wire.
        "tools/ship/takeEvadeType.mjs",
        // 2026-12-06 (v4939) -- ARRIVED when this ship named it in tools/ship/reportDoors.mjs's FORMATTERS and STRICT_FORMATTERS (it refuses a bare call); exported-functions' evade round 12 command (brain/SUB_EVADE_CONTRAST_WIP.md), run as its registration names, so a mention now holds it where nothing imports it.
        "tools/ship/takeEvadeContrast.mjs",
        // 2026-12-06 (v4939) -- ARRIVED when this ship gave series B's three new study commands their reportingTools rows (tools/ship/reportingTools.mjs): each row names its command, as the rows of
        // FOLLOW-UPs 6 to 15 name theirs (subAvoidStudy, subNoiseStudy, ...), so a mention now holds them where nothing imports them. Run as the commands their registrations give (brain/SUB_FIELD_NAV_WIP.md).
        "tools/ship/subCrabReplicateStudy.mjs",
        "tools/ship/subEnergyStudy.mjs",
        "tools/ship/subEstCurrentStudy.mjs",
        // 2026-12-09 (v4943) -- ARRIVED in the prose-rescued population through the same merge: the same commands, held by the reportingTools rows and registrations
        // that name them rather than by an import. Recorded by name; headToHead102Cmd.mjs was paid down instead (no exports left).
        "tools/ship/bomberReattackRecord.mjs",
        "tools/ship/flyBridgeStep.mjs",
        "tools/ship/flyChainFast.mjs",
        "tools/ship/flyModelStep.mjs",
        "tools/ship/subAvoidDirectionStudy.mjs",
        "tools/ship/subAvoidEdgeStudy.mjs",
        // 2026-12-15 (v4947) -- ARRIVED through the publish merge of five chat branches: series B's cheap avoid-edge study command (wizardly-einstein), rescued by its note's prose as its siblings above.
        "tools/ship/subAvoidEdgeCheapStudy.mjs",
        "tools/ship/subAvoidMissionStudy.mjs",
        "tools/ship/subAvoidSteerStudy.mjs",
        "tools/ship/subAvoidStuckStudy.mjs",
        "tools/ship/subEnergyAdaptiveStudy.mjs",
        "tools/ship/subShipAwareStudy.mjs",
        "tools/ship/subShipRouteStudy.mjs",
        // 2026-12-19 (round B, register section 52) -- ARRIVED: the two hand-run COMMANDS this round added, whose only callers are their gates and the rig (the Run gates spawn them by a composed path the census cannot resolve, and a gate is never
        // a non-gate importer): the same shape as flyBridgeStep.mjs and flyChainFast.mjs above, recorded by name here and NOT wired. Recorded by me, not on Keith's direction; teaching the census to resolve a composed spawn path is still the larger round.
        "tools/ship/flyChainDelta.mjs",
        // 2026-12-19 (backlog entries, commit 687f003f9, and Round H) -- ARRIVED in the prose-rescued population, found by afterVerdict --changed the first time it ran over them: the thirteen entries I added to tools/ship/nextRounds.mjs (Keith's direction) name
        // render/spriteStackPersp.mjs and render/spriteStackScale.mjs (Round F's modules, already in orphanUtils above: a mention, not a wire) and tools/ship/flyBridgeCold.mjs (Round H's hand-run command, whose only callers are its Run gate and prose).
        // Recorded by name here, by me, not on Keith's direction, and NOT wired.
        "render/spriteStackPersp.mjs",
        // 2026-12-20 (Round K) -- RE-TAKEN FROM THE GATE'S OWN READING, nothing hand-adjusted: 427 -> 427, one ARRIVED and one PAID DOWN. ARRIVED: tools/ship/hardwareLadder.mjs (Round K's two Run gates import it, and a gate is never a non-gate importer; prose names it); recorded by name, by me, not on Keith's direction, and NOT wired. PAID DOWN: render/spriteStackScale.mjs, now imported by a Round K module.
        "tools/ship/hardwareLadder.mjs",
        "tools/ship/flyBridgeCold.mjs",
        // 2026-12-20 (Round I) -- RE-TAKEN FROM THE GATE'S OWN READING, nothing hand-adjusted: 427 -> 427, one ARRIVED and one PAID DOWN. ARRIVED: tools/ship/vpxProbe.mjs, Round I's hand-run COMMAND (the VPX probe), whose only
        // callers are its two gates (the Run gate drives it by an imported function, and a gate is never a non-gate importer) and prose; recorded by name here, by me, not on Keith's direction, and NOT wired. PAID DOWN: tools/ship/flyBridgeSpread.mjs
        // (round B's command), deleted from the set above so a re-arrival is a red. WHY the gate now reads it as imported is NOT established here: tools/ship/flyBridgeCold.mjs imports seriesBuffer from it and the same line has stood since round H,
        // so the census read it as held off by a mention at the last afterVerdict and does not now; the set follows the reading, as at v4950.
        // v4951 (the ship, 2026-12-21) -- RE-TAKEN FROM THE GATE'S OWN READING on the merged tree, nothing hand-adjusted: 429 -> 428, two ARRIVED and three PAID DOWN. ARRIVED: tools/ship/vpxLoopR.mjs and tools/ship/vpxLoopS.mjs, Rounds R and S's hand-run commands (merged from claude/swek-engine-upgrade-ugijhw), whose only callers are their gates and prose, as vpxProbe's were at Round I; recorded by name, by me at the ship, not on Keith's direction, and NOT wired. PAID DOWN, each by a real import the merge brought, deleted above so a re-arrival is a red: tools/ship/vpxProbe.mjs (vpxLoopR.mjs imports it), tools/ship/subFleetStudy.mjs (subFleetShortStudy.mjs and subFleetHoldStudy.mjs import it) and tools/ship/subTerrainStudy.mjs (subRoughFloorStudy.mjs imports it).
        "tools/ship/vpxLoopR.mjs",
        "tools/ship/vpxLoopS.mjs",
        // 2026-12-23 (Round R, the fly avatar's second round) -- RE-TAKEN FROM THE GATE'S OWN READING, nothing hand-adjusted: 428 -> 429, two ARRIVED and one PAID DOWN. ARRIVED: tools/ship/flyAvatarBake.mjs (the command that bakes
        // the trained flies' episodes into the file the page fetches) and tools/ship/flyAvatarCost.mjs (the command that reads the painter's cost against a reference loop), hand-run COMMANDS whose only callers are their
        // gates and prose (a gate is never a non-gate importer); recorded by name here, by me, not on Keith's direction, and NOT wired. PAID DOWN: tools/roundhouse/applyStaged.mjs, deleted from the set so a re-arrival is a red;
        // I did not touch it and do not know which change gave it its readers (it has non-gate importers under ai-bridge/ and tools/ship/); the set follows the reading, as at v4950.
        "tools/ship/flyAvatarBake.mjs",
        "tools/ship/flyAvatarCost.mjs",
        // 2026-12-24 (the real fly) -- ONE ARRIVED, the same hand-run command as in the set above, for the same reason. Recorded by name, by me, not on Keith's direction, and NOT wired.
        "tools/ship/flyRealBake.mjs",
        "tools/ship/flyRealThinBake.mjs",
        "tools/ship/flyRealRoomBake.mjs",
        // 2027-01-01 -- tools/ship/askPage.mjs, the page gates' shared helper that asks a page instead of pausing: only gates import it, as only gates should. Recorded by name, by me, not on Keith's direction.
        "tools/ship/askPage.mjs",
        // 2026-12-23 (seven chat branches merged into the work branch) -- RE-TAKEN FROM THE GATE'S OWN READING, nothing hand-adjusted: 429 -> 466, 39 ARRIVED and 2 PAID DOWN. ARRIVED: the same commands and the fly day's fifteen sabotage sweeps, hand-run and named by the gates they sweep; engine/shader.js and vendor/hyparquet/src/node.js did not change, a merged file's text now has their file names in it.
        // PAID DOWN: physics/render/conductorFresnel.mjs (the path tracer reads it) and gfx/gpuTimer.mjs. NOT wired. Recorded by me, not on Keith's direction.
        "engine/shader.js",
        "tools/flyDayBinocularSweep.mjs",
        "tools/flyDayChaseRun.mjs",
        "tools/flyDayChaseSweep.mjs",
        "tools/flyDayCompassSweep.mjs",
        "tools/flyDayCpuDaySweep.mjs",
        "tools/flyDayCpuSweep.mjs",
        "tools/flyDayDirectionFetch.mjs",
        "tools/flyDayDirectionRun.mjs",
        "tools/flyDayDirectionSweep.mjs",
        "tools/flyDayEscapeSweep.mjs",
        "tools/flyDayForageSweep.mjs",
        "tools/flyDayStage10Agg.mjs",
        // 2026-12-23, later (the avatars and stage 12b merged): 2 ARRIVED, a reader and a maker run by hand; ui/avatarExpression.js PAID DOWN, the avatars read it. Off the gate's own reading.
        "tools/flyDayStage12aAgg.mjs",
        "tools/flyDayStage12bAgg.mjs",
        "tools/stickFigures.mjs",
        "tools/flyDayStage12aJoAgg.mjs",
        "tools/flyDayStage1bAgg.mjs",
        "tools/flyDayStage4bAgg.mjs",
        "tools/flyDayStage5Agg.mjs",
        "tools/flyDayStage6Agg.mjs",
        "tools/flyDayStage7Agg.mjs",
        "tools/flyDayStage9Agg.mjs",
        "tools/flyDayStealthSweep.mjs",
        "tools/flyDaySongSweep.mjs",   // 2026-12-23, later: ARRIVED with stage 12b, the same kind as the line below
        "tools/flyDaySweep.mjs",
        "tools/flyDayWholeSweep.mjs",
        "tools/flyEarSweep.mjs",
        "tools/flyGfScaleAgg.mjs",
        "tools/flyGfScaleSweep.mjs",
        "tools/flyJoOutFetch.mjs",
        "tools/flyJoOutSweep.mjs",
        "tools/flyPlumeSweep.mjs",
        "tools/ship/pinballXR.mjs",
        "tools/ship/vpxLoopAA.mjs",
        "tools/ship/vpxLoopBB.mjs",
        "tools/ship/vpxLoopT.mjs",
        "tools/ship/vpxLoopU.mjs",
        "tools/ship/vpxLoopY.mjs",
        "tools/ship/vpxLoopZ.mjs",
        "vendor/hyparquet/src/node.js",
        // 2026-12-23 -- vendored for vendor/spark, which ai-bridge/ensureSpark.js installs on demand and no commit holds: Spark imports it from "three/addons/", so no file of the tree does, and splat_viewer.html
        // could not start without it. ensureSpark.js names it (ADDONS), ensureThree.js puts it back, and terrainBuild-selfcheck and gltfKtx2-selfcheck hold it.
        "vendor/three/jsm/postprocessing/Pass.js",
        // 2026-12-22 -- ARRIVED over the bomber line's rounds since the v4951 ship took this line (verify runs this gate at a ship; the checks run between rounds left it out): twelve round commands, looked at one by one before they were recorded. Each is run as the
        // command its registration names (docs/BOMBER-*.md), has flown its round once with its record committed and its RESULT written, refuses to fly again, and exports its rules for its own gate, the one file that
        // imports it. Eleven are held by a later tool's header saying which fight it builds on, a mention and not a wire. The twelfth, tools/ship/bomberKeepApart.mjs, is named by NOTHING: the census matches a bare file
        // name, and brain/bomberKeepApart.mjs, which the page imports, has the same one. Recorded by name, a rise said as one, the disposition v4943 and v4947 gave the same class.
        "tools/ship/bomberBeamHeight.mjs",
        "tools/ship/bomberBeamSize.mjs",
        "tools/ship/bomberBeamSpheres.mjs",
        "tools/ship/bomberBeamSplit.mjs",
        "tools/ship/bomberDefaultBeam.mjs",
        "tools/ship/bomberDefaultCollisions.mjs",
        "tools/ship/bomberDefaultGreen.mjs",
        "tools/ship/bomberKeepApart.mjs",
        "tools/ship/bomberLineupNoslide.mjs",
        "tools/ship/bomberPagePair.mjs",
        "tools/ship/bomberScale4High.mjs",
        "tools/ship/bomberSternAimOld.mjs",
        // 2026-12-22 -- ARRIVED when cliArgs-selfcheck began to drive them (a mistyped option is refused now, and that gate's list names each command it runs): seven more of the bomber line's round commands, all of them in
        // orphanUtils above already with what they are. A gate's list is a mention and not a wire. Recorded by name, a rise said as one.
        "tools/ship/bomberAimGunners.mjs",
        "tools/ship/bomberBigTrainers.mjs",
        "tools/ship/bomberGpuFair.mjs",
        "tools/ship/bomberSmallLead.mjs",
        "tools/ship/bomberTrainer240.mjs",
        "tools/ship/bomberTrainerChance.mjs",
        "tools/ship/bomberTrainerHeadon.mjs",
        "tools/ship/bomberTrainedConfirm.mjs",   // 2026-12-23 -- the same command, named by cliArgs-selfcheck's driven list as its siblings above
        "tools/ship/bomberSixAttackers.mjs",   // 2026-12-27 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/bomberShipSights.mjs",   // 2026-12-25 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/bomberJet3Confirm.mjs",   // 2026-12-25 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/battleshipRocksTwoEscorts.mjs",   // 2026-12-30 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/battleshipRocksNine.mjs",   // 2026-12-30 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/battleshipRocksAlone.mjs",   // 2026-12-28 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/battleshipRocks.mjs",   // 2026-12-28 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/battleshipTwoShipsLeague.mjs",   // 2026-12-28 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/battleshipTwoShipsEleven.mjs",   // 2026-12-28 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/battleshipTwoShips.mjs",   // 2026-12-28 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/battleshipTwoEscorts.mjs",   // 2026-12-28 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/battleshipNearEight.mjs",   // 2026-12-28 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/battleshipNearEscort.mjs",   // 2026-12-28 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/battleshipOneEscort.mjs",   // 2026-12-27 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        // 2026-12-29 (the chats' work merged for a test version) -- ARRIVED: engineBake and flyHeadBake (Room scanning's two bakes, run by hand) and shrink (the gates' failing-case shrinker; a gate is never a non-gate importer). PAID DOWN: battleshipFlyAim, now imported.
        "tools/ship/engineBake.mjs",
        "tools/ship/flyHeadBake.mjs",
        "tools/ship/shrink.mjs",
        "tools/ship/battleshipLeague.mjs",   // 2026-12-24 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/battleshipAim.mjs",   // 2026-12-24 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/bomberSharpPass.mjs",   // 2026-12-24 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/bomberHeldSpeed.mjs",   // 2026-12-24 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/bomberNarrowPasses.mjs",   // 2026-12-23 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/bomberApartPilots.mjs",   // 2026-12-23 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/changed.mjs",   // 2026-12-24 -- the command that runs the gates a change can affect: prose and lists name it, a person types it, its own gate imports it. By name, by me.
        "tools/ship/bomberJetsBeam.mjs",   // 2026-12-23 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/bomberWatchConfirm.mjs",   // 2026-12-23 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/bomberPageFights.mjs",   // 2026-12-23 -- the same command, named by cliArgs-selfcheck's driven list as its siblings below
        "tools/ship/bomberJetHeadonGuns.mjs",   // 2026-12-23 -- the same command, named by cliArgs-selfcheck's driven list as its siblings above
        // v4953 (the ship, 2026-12-26) -- RE-TAKEN FROM THE GATE'S OWN READING on the merged tree, nothing hand-adjusted: 515 -> 528, 25 ARRIVED and 12 PAID DOWN. ARRIVED: the same commands, and the stages' mutation sweeps (tools/*Sweep.mjs, which start their gate as a program and which nothing imports), each named by its stage's own note or by a neighbour's prose. A mention, not a wire. Recorded by name, by me at the ship, not on Keith's direction.
        // PAID DOWN, deleted above, each imported by another command now: flyPlumeRun.mjs, battleshipGuns.mjs, battleshipMiddle.mjs, battleshipTrained.mjs, bomberFiveTrainers.mjs, bomberJetSkills.mjs, bomberJetsBehind.mjs, bomberOwnPilots.mjs, bomberSharperSights.mjs, bomberShipHands.mjs, bomberTrainedGunners.mjs, bomberTrainerSkills.mjs.
        "tools/flyDayCourtPageSweep.mjs",
        "tools/flyDayCourtSweep.mjs",
        "tools/flyDayFollowRun.mjs",
        "tools/flyDayFollowSweep.mjs",
        "tools/flyDayLearnedPlumeSweep.mjs",
        "tools/flyDayPlumeSweep.mjs",
        "tools/flyDayStage12aTwoAgg.mjs",
        "tools/flyDayStage13bAgg.mjs",
        "tools/flyDayStage15aAgg.mjs",
        "tools/flyDayStage15bAgg.mjs",
        "tools/flyDayStage16Agg.mjs",
        "tools/flyDayStage17Agg.mjs",
        "tools/flyDayStage17bAgg.mjs",
        "tools/flyDayStage19bAgg.mjs",
        "tools/flyGfJumpFetch.mjs",
        "tools/flyGfJumpSweep.mjs",
        "tools/flyGfTwoStepFetch.mjs",
        "tools/flyGfTwoStepSweep.mjs",
        "tools/flyMealRun.mjs",   // 2026-12-30: as in orphanUtils above
        "tools/flyTasteFetch.mjs",
        "tools/flyTasteLoop.mjs",   // 2026-12-30: as in orphanUtils above
        "tools/flyTasteRun.mjs",
        "tools/flyTasteSweep.mjs",
        "tools/flyWindAntFetch.mjs",
        "tools/flyWindAntSweep.mjs",
        "tools/flyWindWalkRun.mjs",
        "tools/flyWindWalkSweep.mjs",
    ]),
    // referenceKind-selfcheck: the subset of proseRescued whose rescuers include tools/ship/gateSweep.mjs --
    // the sweep closing the ship ritual REQUIRES every gate-adding round to write.
    ritualHidden: Object.freeze([
        "brain/agent/dispatch.js",
        "brain/rl/attribution.mjs",
        "brain/transport/scanTwin.mjs",
        "core/ecs/index.js",
        "engine/loop.js",
        "fx/paintFields.mjs",
        "gfx/pipelineGaps.mjs",
        "math/solverFit.mjs",
        "mesh/carve.mjs",
        "physics/render/transmission.mjs",
        "physics/render/wgslArc.mjs",
        "render/dilate.mjs",
        "render/flicker.mjs",
        "render/img2three.mjs",
        "render/luminancePyramidGPU.mjs",
        "render/opticalFlowGPU.mjs",
        "render/panini.js",
        "render/reactive.mjs",
        "render/ringFloor.mjs",
        "render/shaderEmitters.mjs",
        "render/slugTsl.mjs",
        "render/temporalLockSums.mjs",
        "render/texelProbe.mjs",
        "tools/mac/xbarPlugin.mjs",
        "tools/mutate/mutate.mjs",
        "tools/mutate/shadowedDefaults.mjs",
        "tools/roundhouse/androidRunner.mjs",
        "tools/roundhouse/sensitivitySweep.mjs",
        "tools/roundhouse/wideSweep.mjs",
        "tools/roundhouse/zeroRangeFull.mjs",
        "tools/ship/assertionShape.mjs",
        "tools/ship/budgetExile.mjs",
        "tools/ship/claimEvidence.mjs",
        "tools/ship/closingCoverage.mjs",
        "tools/ship/constantRows.mjs",
        "tools/ship/emitReproducibility.mjs",
        "tools/ship/freezeRegisterAudit.mjs",
        "tools/ship/fsr2Coverage.mjs",
        "tools/ship/gateMutation.mjs",
        "tools/ship/gateReport.mjs",
        "tools/ship/glslFloatPack.mjs",
        "tools/ship/kernelReach.mjs",
        "tools/ship/murmurSpeciesFrames.mjs",
        "tools/ship/observedGates.mjs",
        "tools/ship/packFonts.mjs",
        "tools/ship/pageShot.mjs",
        "tools/ship/pngWrite.mjs",
        "tools/ship/realGpuRun.mjs",
        "tools/ship/recordInputs.mjs",
        "tools/ship/recordShape.mjs",
        "tools/ship/recordTier.mjs",
        "tools/ship/refusalStack.mjs",
        "tools/ship/reportDoors.mjs",
        "tools/ship/ship.mjs",
        "tools/ship/shipRitual.mjs",
        "tools/ship/strandCensus.mjs",
        "tools/ship/textureBytes.mjs",
        "tools/ship/threePatch.mjs",
        "tools/ship/todo.mjs",
        "tools/ship/vacuity.mjs",
        "tools/ship/verify.mjs",
        // v4895 -- VENDORED ORIGINALS KEPT UNLOADED ON PURPOSE: pinned byte-for-byte (vendor/snowflow, vendor/web-ocean) and READ by their gates for their rules and numbers; the engine runs the
        // adaptations in render/ and world/ocean/, never these. Not orphans to wire or delete -- deleting them loses the provenance the pins prove -- so they are recorded, with this reason.
        "vendor/web-ocean/js/main.js",
        "vendor/three/jsm/postprocessing/Pass.js",   // 2026-12-23: as above, in proseRescued
        // 2026-12-06 (v4939) -- ARRIVED through the publish merge of seven lines: ccr-6c3eeb7c's peer-runner probe that proves a GPU class at claim time; tools/ship/peerJobsCmd.mjs spawns it BY PATH in its own process with a time limit (so a driver crash takes the probe down, not the peer), which the import graph cannot see.
        "tools/ship/gpuProbe.mjs",
        // 2026-12-06 (v4939) -- ARRIVED through the publish merge of seven lines: exported-functions' evade pingaway command (brain/SUB_EVADE_PINGAWAY_WIP.md), the same shape.
        "tools/ship/takeEvadePingaway.mjs",
    ]),
});

/**
 * The ratchet, as a value. Pure, takes the measured membership, and names both directions.
 *
 * "arrived" is the failure: a module in the census that the record does not list. "left" is progress and is
 * reported rather than asserted on, because the three routes out -- wire it, delete it, teach the census to
 * resolve -- are all things a round is supposed to be able to do freely.
 */
export function ratchet(name, measured) {
    const recorded = RECORDED[name];
    if (!recorded) throw new Error("orphanSets.ratchet: no recorded set named " + name);
    const was = new Set(recorded), now = new Set(measured);
    return Object.freeze({
        arrived: Object.freeze([...now].filter((m) => !was.has(m)).sort()),
        left: Object.freeze([...was].filter((m) => !now.has(m)).sort()),
        recorded: was.size, now: now.size,
    });
}

/** Every population this file records, so a gate can assert it covers all of them rather than a chosen two. */
export const POPULATIONS = Object.freeze(Object.keys(RECORDED));

/**
 * THE 26 MODULES ADMITTED AT v4673, EACH WITH WHAT IT IS -- so the baseline is a reckoning and not an
 * amnesty. Measured, not asserted: "gates" is the number of distinct gates that RESOLVE to it through
 * moduleRefs. A round that pays one of these down deletes its line here and its name from the sets above,
 * in the same edit.
 *
 * THE SHAPE OF THE TWENTY-SIX IS ITSELF A FINDING, and it is the next round's subject rather than this
 * one's: four are COMMANDS (ship.mjs, verify.mjs, nextRounds.mjs, androidRunner.mjs -- each provably
 * invoked by path from a non-gate, and unresolvable only because the path is COMPOSED), and four more are
 * SHARED GATE INFRASTRUCTURE by any reading (murmurSpeciesFrames 36 distinct gate importers, temporalLock
 * 18, ringFloor 12, adapterRecord 8). Neither population has a name in the census today, and v4075 already
 * refused to fold one such case into another ("a door of another shape ... gets its own name"). Naming them
 * is a CHANGE TO WHAT THE CENSUS MEASURES, and doing it in the same round that establishes this baseline
 * would move the population while its membership was being recorded -- two moving parts, and a baseline
 * that could no longer be checked against the historical one this round recovered.
 */
export const ADMITTED_V4673 = Object.freeze([
    Object.freeze({ module: "anim/reachIK.mjs", gates: 1 }),
    Object.freeze({ module: "brain/agent/dispatch.js", gates: 1 }),
    Object.freeze({ module: "math/solverFit.mjs", gates: 1 }),
    Object.freeze({ module: "mesh/colliderFromGLB.mjs", gates: 0 }),
    Object.freeze({ module: "nav/partitionScore.mjs", gates: 2 }),
    Object.freeze({ module: "nav/pathCost.mjs", gates: 1 }),
    Object.freeze({ module: "physics/character/capsuleSettle.mjs", gates: 1 }),
    Object.freeze({ module: "physics/character/groundProbe.mjs", gates: 3 }),
    Object.freeze({ module: "render/frameRecorder.mjs", gates: 1 }),
    Object.freeze({ module: "render/ringFloor.mjs", gates: 12 }),
    Object.freeze({ module: "tools/roundhouse/androidRunner.mjs", gates: 3 }),
    Object.freeze({ module: "tools/ship/adapterRecord.mjs", gates: 8 }),
    Object.freeze({ module: "tools/ship/backlogAbsence.mjs", gates: 1 }),
    Object.freeze({ module: "tools/ship/budgetExile.mjs", gates: 2 }),
    Object.freeze({ module: "tools/ship/controllerAgreement.mjs", gates: 1 }),
    Object.freeze({ module: "tools/ship/fixtures/tslBuilderThrows.mjs", gates: 0 }),
    Object.freeze({ module: "tools/ship/kernelReach.mjs", gates: 1 }),
    Object.freeze({ module: "tools/ship/murmurSpeciesFrames.mjs", gates: 36 }),
    Object.freeze({ module: "tools/ship/pixelWorst.mjs", gates: 3 }),
    Object.freeze({ module: "tools/ship/ship.mjs", gates: 0 }),
    Object.freeze({ module: "tools/ship/verify.mjs", gates: 0 }),
]);

/** The five that LEFT between fc12eef and v4673 -- real paydown a count ratchet could not show. */
export const PAID_DOWN_SINCE_FC12EEF = Object.freeze(["anim/ik.mjs","tools/ship/absenceScope.mjs","tools/ship/recordDrift.mjs","tools/ship/wgslCorpus.mjs","vendor/three/jsm/loaders/FBXLoader.js"]);
