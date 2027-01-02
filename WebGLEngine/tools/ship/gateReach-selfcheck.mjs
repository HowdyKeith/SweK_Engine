// WebGLEngine/tools/ship/gateReach-selfcheck.mjs — v3318
//
// Run: node tools/ship/gateReach-selfcheck.mjs   (11.0 s — MEASURED v4571, was ~5.8s at v3941; it builds the import graph. OVER the 3,000 ms sweep budget, which is why its red went unread)
// Gated by tools/ship/selfchecks.mjs (tree walk).
//
// gradedCoverage reports "50 of 124 physics modules WITH A SELFCHECK are reachable from a device bind". True,
// useful, and its denominator is SELF-SELECTING: a module with no sibling selfcheck cannot appear as uncovered,
// because it is not counted at all. This measures the population that one cannot see.
//
// AND A SIBLING FILE IS NOT THE CRITERION. simulation/em/fdtd1d.js has no sibling selfcheck and is thoroughly
// gated -- by physicsSuite, three directories away. A filename heuristic would have called it ungated and been
// wrong, which is why this walks the import graph instead.

import { RENDER_ROOTS, reach, reachLines, physicsModules, PHYSICS_ROOTS } from "./gateReach.mjs";
import { readCensus } from "./populationCensus.mjs";

let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const r = reach();

// ---- 1. THE DENOMINATOR IS THE WHOLE POPULATION -----------------------------------------------------------------
{
    ok("!! the population counted is EVERY physics module, not only those with a sibling gate",
       r.total > 300,
       r.total + " modules across " + PHYSICS_ROOTS.join(", ") + " — gradedCoverage's 124 counts only those with a sibling selfcheck, which cannot show what it excludes");
    ok("!! reachability is read from the IMPORT GRAPH, so a gate three directories away still counts",
       r.gated > 150 && r.fraction > 0.4,
       r.gated + " of " + r.total + " (" + (r.fraction * 100).toFixed(1) + "%) reachable from at least one of " + r.gates + " gates");
}

// ---- 2. THE CASE THAT PROVES THE FILENAME HEURISTIC WRONG -----------------------------------------------------------
{
    const mods = physicsModules();
    ok("simulation/em/fdtd1d.js is in the population",
       mods.includes("simulation/em/fdtd1d.js"));
    ok("!! ...and it counts as GATED despite having no sibling selfcheck (physicsSuite imports it)",
       !r.ungated.includes("simulation/em/fdtd1d.js"),
       "a sibling-file test would have called this ungated and been wrong — it is one of the best-gated modules in the tree");
}

// ---- 3. THE NUMBER IS REPORTED AS A DENOMINATOR, NOT AS A VERDICT ------------------------------------------------------
{
    ok("!! the ungated count is stated WITHOUT claiming they are defects",
       r.ungated.length > 0 && reachLines(r).some((l) => /DENOMINATOR, NOT A VERDICT/.test(l)),
       r.ungated.length + " modules reach no gate. Many are loaders, meshers and glue, and a solver needs " +
       "self-consistency rather than an answer key — gradedCoverage says the same of its own number and it is " +
       "just as true here. What this buys is knowing the size of the unexamined population");
    ok("...and the two measurements are not confused for each other",
       r.total !== 124,
       "'we grade 50 of 124' and 'we grade " + r.gated + " of " + r.total + ", and " + r.ungated.length +
       " have never been looked at' are both true and read very differently");
}

// ---- 4. IT DOES NOT SILENTLY DRIFT ------------------------------------------------------------------------------------
{
    // a floor, not a target: if coverage collapses, this fires. Deliberately loose -- the point is to notice a
    // cliff, not to ratchet a percentage that nobody chose.
    ok("physics coverage has not collapsed (floor at 40%, currently " + (r.fraction * 100).toFixed(1) + "%)",
       r.fraction > 0.4,
       "a floor to catch a cliff, not a ratchet toward a number nobody chose — a coverage target would invite " +
       "gating loaders to move it");
}

for (const l of reachLines(r)) console.log("        " + l);
// ---- v3350: THE RENDER POPULATION -------------------------------------------------------------------------
// Added because a question about render/rasterProbe.js had no tool: this file's subject knew the right method
// and its population stopped at physics/.
{
    const RAYMARCH_ARC = ["voxel/voxelDDA.js", "render/voxelRaymarchShader.js", "render/voxelRaymarchPass.js",
                          "render/voxelVolumeStream.js", "render/depthProject.js", "render/rasterProbe.js",
                          "render/parallaxOcclusion.js"];
    const r = reach(RENDER_ROOTS), p = reach();
    console.log("  ----  render/voxel/world/mesh: " + r.gated + " of " + r.total + " reachable from a gate (" +
        (r.fraction * 100).toFixed(1) + "%), against physics " + (p.fraction * 100).toFixed(1) + "%");

    // *** THE NUMBER IS SINGLE-SOURCED, AND IT WAS NOT. *** The check compared against 345 while the message
    // read "expected 341" -- the figure was hardcoded into the string when the pin was first written and never
    // moved with it. So the gate would fire correctly and then TELL YOU THE WRONG EXPECTED VALUE, which is a
    // worse failure than the one it exists to catch: it sends the reader looking for six phantom modules. One
    // constant now, used by both.
    //
    //   328 -> pinned at some earlier round
    //   338 -> found on arrival at v3406, unexplained, gate red and had been for a while
    //   341 -> v3410: plus hall.js, waveguide.js, buckling.js
    //   342 -> arrived at v3425 with one module added upstream
    //   345 -> v3426: plus beerLambert.js, oscillation.js, halo.js
    //   347 -> v3428: plus lensing.js, friedmann.js
    //   348 -> Keith's patch: plus jeans.js
    //   349 -> v3431: AND physics/mechanics/poisson.mjs, which that patch could not know about because its base
    //          was v3428. *** THE PATCH SAID 348 AND THE TREE SAYS 349, AND THAT GAP IS THE VERSION COLLISION
    //          SHOWING UP AS A NUMBER: two rounds both called v3429, each counting a population the other had
    //          already grown. THE RATCHET CAUGHT IT, which is the whole point of a count that must be
    //          ACCOUNTED FOR rather than merely updated. ***
    //   351 -> v3432: plus physics/mesh/csg.mjs and physics/mesh/dualContour.mjs
    //   383 -> v3552: found RED ON ARRIVAL in the shipped v3551, 32 modules above the pin. Not from this round --
    //          no physics module was added by it. The population now sits at 383 across physics/xpbd 34,
    //          simulation/lbm 18, simulation/tomo 13, physics/sph 12, physics/blackhole 11, physics/md 11.
    //
    // *** AND THIS IS THE SECOND TIME IT HAS ARRIVED RED, WHICH IS THE MORE USEFUL FACT. *** It was red on arrival
    // at v3406 too (338 against a pinned 328). v3410 improved the MESSAGE -- it now names the command and asks for
    // the reason -- and single-sourcing at v3528 stopped it reporting a stale expected value. Neither change
    // touched the underlying dynamic: THE PIN STILL REQUIRES A HUMAN TO NOTICE, and between rounds nobody does.
    // A better mechanism would record the population automatically at ship time and diff it, so the number moves
    // with the tree and only an UNEXPLAINED move is a failure. That is a real round and it is not this one; what
    // is recorded here is that improving the wording of an ignored signal did not make it less ignored.
    // *** RETIRED AT v3553. THIS PIN IS NOW A DERIVED VALUE, NOT A TYPED ONE. ***
    // It went RED ON ARRIVAL twice -- 338 against 328 at v3406, 383 against 351 at v3551 -- because it needed a
    // human to remember a number between rounds. v3410 improved its message and v3528 single-sourced it, and
    // neither changed that. tools/ship/populationCensus.mjs now RECORDS the population at ship time and diffs it,
    // so the number moves with the tree and only an UNEXPLAINED move fails.
    // The check is kept here rather than deleted, because gateReach's ROOTS still must not change silently -- but
    // the count comes from the record now, so this can no longer go stale on its own.
    const rec = readCensus();
    const EXPECTED_POPULATION = rec ? rec.total : null;

    // *** THIS PIN WAS RED ON ARRIVAL AT v3406, AND HAD BEEN FOR A WHILE. *** It expected 328 and the tree
    // contained 338: ten physics modules had been added since somebody last looked, and the gate said so on
    // every run without anybody reading it. The check is not wrong -- catching a silently changed population is
    // exactly its job, and the population HAD silently changed -- but a pin that goes red and stays red stops
    // being a signal and becomes wallpaper.
    //
    // So the number is updated WITH ITS HISTORY, and the failure message now says what to do about it. It is
    // expected to move whenever a physics module is added; what it must not do is move without anyone noticing.
    //   328 -> pinned at some earlier round
    //   338 -> found on arrival at v3406, unexplained, gate red
    //   341 -> v3410: plus hall.js, waveguide.js, buckling.js from this session's rounds
    //   342 -> arrived at v3425 with one module added upstream, unexplained here but ACCOUNTED: the pin was
    //          still reading 341, so it was one round from going stale again.
    //   345 -> v3426: plus beerLambert.js, oscillation.js, halo.js. Counted by diffing the population
    //          against the shipped tree rather than by raising the number until it passed.
    //   418 -> pinned at some round between v3426 and v3904, history not recorded here
    //   464 -> v3927. RED SINCE BEFORE v3904 AND NOBODY SAW IT, because this gate had never been timed and so
    //          nothing in the ritual ran it (v3924 found nineteen in that state). Counted the way this comment
    //          demands rather than raised until it passed: populationCensus.compare() reports GREW, 46 added,
    //          0 REMOVED, reconciles:true, every one named -- physics +2, em +9, md +2, mechanics +2, mesh +8,
    //          sph +1, statmech +1, thermal +7, fluid +1, mpm +13. A population that only grew, in areas that
    //          are obviously live work, is the case this pin is designed to WAVE THROUGH ONCE COUNTED; a
    //          removal or a failure to reconcile would have been the other kind and is what the check is for.
    //   471 -> v4000. Counted the same way, and the answer is the small clean one: populationCensus.compare()
    //          reports GREW, 7 ADDED, 0 REMOVED, reconciles:true. Every one named, and every one a module a
    //          recent round built -- physics/control/cartPole.mjs (v3995, LQR), physics/ecology/
    //          lotkaVolterra.mjs (v3994, predator-prey), physics/nuclear/{kinetics,reactorControl,xenon}.mjs,
    //          physics/quantum/bell.mjs, physics/stellar/laneEmden.mjs. A population that ONLY GREW, in areas
    //          that are obviously live work, is what this pin exists to wave through once somebody has looked.
    //          THE RECORD IS NOT EDITED UNTIL IT PASSES: population-census.json was RE-RECORDED with
    //          writeCensus() after compare() had been read, and the diff is reproducible by anyone who doubts
    //          this line. The number lives in data rather than in source precisely so that updating it is an
    //          act somebody has to perform on purpose.
    //   472 -> v4145. The smallest possible instance of this pin doing its job, counted the same way rather
    //          than raised until it passed: populationCensus.compare() reports GREW, 1 ADDED, 0 REMOVED,
    //          reconciles:true. The one module is simulation/carrySpawn.js, from v4082 -- the "Spawn (drag to
    //          place)" button Keith asked for, hanging an asset off the cursor with sway. It is real live
    //          work, it is imported by ui/assetSpawnPanel.js and main.js, and it already carries its own
    //          carrySpawn-selfcheck.mjs. GROWTH ONLY, IN AN AREA THAT IS OBVIOUSLY LIVE, which is exactly the
    //          case this pin exists to wave through ONCE SOMEBODY HAS LOOKED. A removal, or a diff that failed
    //          to reconcile, would have been the other kind and is the reason the pin is worth its noise.
    //          Re-recorded with writeCensus() AFTER compare() had been read, never before.
    //   520 -> v4571. FOUND RED IN THE KILLED BUCKET v4568 OPENED, not by anybody watching: this gate costs
    //          11.0 s against a 3,000 ms sweep budget, so no ship-time step has run it and the pin had been
    //          reporting 472 against a moving tree for however long that took. THE THIRD TIME IT HAS ARRIVED
    //          RED and the first time the reason was that nothing ran it at all, which is the failure mode
    //          this comment predicted in 2 different words at v3552 -- "a pin that goes red and stays red
    //          stops being a signal and becomes wallpaper" -- and then went one worse: a pin nobody runs is
    //          not even wallpaper.
    //          Counted the way this comment demands rather than raised until it passed: compare() reports
    //          GREW, 48 ADDED, 0 REMOVED, reconciles:true, every one named. TWENTY are physics/render's path
    //          tracer and microfacet arc (principled, subsurface, transmission, splitSum, rtPipeline,
    //          pathTracerGpu and their Wgsl twins); THREE are physics/mesh from this session's own rounds
    //          (meshCSG, uvLscm, uvUnwrap); FOUR are the vehicle arc (vehicle, raceCar, raceKnob,
    //          wheelJoint); THREE physics/box3d (jointDrive, rayCast, sensorTrigger); THREE physics/xpbd
    //          (rigidCouple, smallSteps, xpbdWgsl); TWO physics/crypto (secp256k1, bitcoinAddress); and
    //          physics/character/terrainWalk.mjs and simulation/wallFollow.mjs, both built in this session.
    //          GROWTH ONLY, IN AREAS THAT ARE OBVIOUSLY LIVE WORK, which is the case this pin exists to wave
    //          through ONCE SOMEBODY HAS LOOKED. A removal, or a diff that failed to reconcile, would have
    //          been the other kind. Re-recorded with writeCensus() AFTER compare() had been read, never
    //          before.
    //   521 -> recorded some round between v4571 and this pass, history not written down here -- the JSON
    //          record (tools/ship/population-census.json) already read 521 before this pass touched it.
    //   529 -> this maintenance pass, found RED because nothing had run this gate again since 521 was
    //          recorded and eight more physics/render modules landed in the meantime. Counted the way this
    //          comment demands rather than raised until it passed: `node tools/ship/populationCensus.mjs
    //          --write`'s own compare() (read BEFORE writing) reports GREW, 8 ADDED, 0 REMOVED,
    //          reconciles:true, every one named -- physics/render/fresnelF82.mjs, fresnelF82Wgsl.mjs,
    //          specularIBLSample.mjs, specularIBLWgsl.mjs, specularProbeBake.mjs, specularProbeCapture.mjs,
    //          specularProbeLit.mjs, splitSumWgsl.mjs -- the fresnel/specular-IBL probe arc, all eight real
    //          files with real content, all physics/render (already the arc's biggest area at 32). GROWTH
    //          ONLY, IN AN AREA THAT IS OBVIOUSLY LIVE WORK, which is exactly the case this pin exists to
    //          wave through once somebody has looked. Re-recorded with writeCensus() AFTER compare() had
    //          been read, never before.
    //   542 -> v4663, found RED THE SAME WAY AGAIN -- nothing had run this gate since 529 was recorded,
    //          because at 11.2 s it is outside the 3,000 ms sweep and only a hand run reaches it. That is
    //          now the SECOND consecutive pin update whose cause is 'the guard does not run', and it is
    //          worth saying that the comment above predicted it and the prediction did not stop it.
    //          Counted the way this comment demands rather than raised until it passes: compare(), read
    //          BEFORE writing, reports GREW, 13 ADDED, 0 REMOVED, reconciles:true, totals splitting
    //          physics +7, physics/character +5, simulation +1 -- physics/apsidalKnob, hologramKnob,
    //          impactKnob, labHome, slick, spellAmmo, turret; the capsule character arc
    //          (capsuleGround, capsuleMove, capsuleSettle, fallBody, groundProbe); and
    //          simulation/OceanPopulation. GROWTH ONLY, IN AREAS THAT ARE LIVE WORK. Re-recorded with
    //          --write AFTER compare() had been read, never before.
    //   558 -> v4778 -- 542 -> 558 at the rtx merge: the sixteen physics modules the rtx line
    //          (claude/shader-porting-swek-ozgvb0) built. compare(), read BEFORE writing, reports GREW, 16
    //          ADDED, 0 REMOVED, reconciles:true, totals splitting physics/mesh +7, physics/mechanics +5,
    //          physics/character +2, physics +1, physics/render +1 -- the BVH-CSG arc (bvhPairOverlap,
    //          triTriIntersect, triClip, meshPointClassify, triFragmentAccumulate, meshBoolean) and
    //          mesh/mikktSpace; the 6DOF and flight arc (mechanics/rigidBody6dof, rigidBody6dofCollision,
    //          rigidBody6dofWeapon, aeroSurface, aircraftAssembly) and physics/obbManifold.js;
    //          character/capsuleCollide and capsuleCollideTsl; render/lcgConstants. ATTRIBUTED, NOT ASSUMED:
    //          a git archive of 978d26e3 (main before the merge) measures 542 and UNCHANGED against the
    //          record, every one of the sixteen is absent there and present at the rtx tip ea420f4b, and
    //          HEAD's population is exactly 978d26e3's union the rtx tip's -- nothing the post-merge fix
    //          commits added, nothing lost. Re-recorded with --write AFTER compare() had been read.
    //   559 -> v4816 -- found RED by the kinematic-wiring round, which ran this gate because kinematic.js changed;
    //          nothing at v4816 had. compare(), read BEFORE writing, reports GREW, 1 ADDED, 0 REMOVED,
    //          reconciles:true: physics/render/rtCpuCache.mjs, the rtPipeline f64 reference cache (fdcd7395,
    //          tier-2), absent at main 16219a44 and at fdcd7395's parent. Growth only, live work, and
    //          gated in rtPipeline-selfcheck. Re-recorded with --write AFTER compare() had been read.
    //   560 -> v4871 -- found RED by the full serial re-take (2026-10-16), which runs every gate, where nothing since
    //          v4866 had run this one. compare(), read BEFORE writing, reports GREW, 1 ADDED, 0 REMOVED,
    //          reconciles:true: physics/mechanics/flightModel6dof.mjs, real flight's trainer (be0c27bd, v4866, on
    //          main), gated in its own flightModel6dof-selfcheck. Growth only, live work. Re-recorded with --write
    //          AFTER compare() had been read.
    //   579 -> v4879 -- found RED at the merge of the BVH-CSG arc, which is the first thing to run this gate since v4871. compare(), read
    //          BEFORE writing, reports GREW, 19 ADDED, 0 REMOVED, reconciles:true: physics/mechanics +12 (the submarine and rotorcraft
    //          lines and the guns arc, v4874 to v4877: bomber, capitalShip, flightGuns, froudeScale, gunSeats, rotorcraftModel6dof,
    //          subActuators, subHulls, subModel6dof, subSonar, subTorpedo and terrain, each gated in its own selfcheck) and physics/mesh +7 (the
    //          arc's blastEngine, exactArrangement, exactPredicates, implicitPoints, manifoldAudit, triContact and triArrangement, each gated
    //          in its own selfcheck). Growth only, live work. Re-recorded with --write AFTER compare() had been read.
    //   587 -> 2026-11-04, the merge of the box3d line (tier-2-keys-patch) into the publish branch: compare(), read BEFORE writing, reported GREW, 8 ADDED, 0 REMOVED, reconciles:true: physics/jolt/joltArena.js and physics/mechanics +7 (atmosphereISA, implicitGyro, multirotorModel6dof, rigidBody6dofBox3d, rigidBody6dofBox3dScheme, rigidBody6dofEuler, and subNeeds from the needs-and-limits line, each gated in its own selfcheck). Growth only, live work. Re-recorded with --write AFTER compare() had been read. (The record carried 579 from v4879; the intervening 580 and later entries were on other lines.)
    //   588 -> v4924 -- found RED on the first read of the merged tree at v4923. compare(), read BEFORE writing, reported GREW, 1 ADDED, 0 REMOVED,
    //          reconciles:true: physics/mechanics/shipContactBox3d.mjs, the box3d contact tick of the hybrid ship stepper (e30f8c215, 2026-11-04, the
    //          box3d-hybrid-ship-stepper round), gated in tools/roundhouse/box3dHybridShips-selfcheck. Growth only, live work, not from the v4924 round, which
    //          added no physics module. Re-recorded with populationCensus.mjs --write AFTER compare() had been read.
    //   580 -> v4881 -- compare(), read BEFORE writing, reports GREW, 1 ADDED, 0 REMOVED, reconciles:true: physics/ocean/oceanSurface.mjs, the
    //          CPU sea the physics stands on (slice 1 of ocean-optin-surface), gated in its own oceanSurface-selfcheck. Growth only, live work.
    //          Re-recorded with --write AFTER compare() had been read.
    //   608 -> 2026-12-19 (Round E, the housekeeping round) -- found RED at the published main, which the 588 had stood against since v4924: this gate
    //          costs 11 s, is over the quick sweep's 3,000 ms budget, and no ship-time step runs it. compare(), read BEFORE writing, reported GREW,
    //          20 ADDED, 0 REMOVED, reconciles:true: physics/learned +14 (the NeDO lab line, 2026-12-08 to 2026-12-16: clothPairsWgsl, datWgsl,
    //          nedoClothProposer, nedoF32, nedoLabScene, nedoNet, nedoNetFast, nedoNetSimd, nedoResident, nedoResidentContact, nedoSolver, nedoWgsl,
    //          nedoWgslFused, nedoWgslWide), physics/mechanics +4 (depthCharge, hedgehog, kgun and surfaceShip, the sub-vs-ship line, 2026-11-28 to
    //          2026-11-30) and physics/xpbd +2 (clothSelfContact, incrementalPotential). ATTRIBUTED BY COMMIT DATE (git log --diff-filter=A on each)
    //          AND BY GATE (each is named in at least one selfcheck, found by name). Growth only, live work, none of it from this round. The census
    //          file differs from before in exactly those 20 module names and the four totals. Re-recorded with populationCensus.mjs --write AFTER
    //          compare() had been read.
    //   613 -> 2026-12-22 (H182's build) -- found RED by that round's run over the gates its shared code touches; main b0f6c22f6 (v4951) read 608 and was
    //          green. compare(), read BEFORE writing, reported GREW, 5 ADDED, 0 REMOVED, reconciles:true: physics/learned +5, all from this branch since
    //          v4951 -- nedoWgslTiled (H176), nedoResidentPairs (H177), nedoSoftBody and nedoRigid (H178) and nedoBodiesLab (their lab scenes) -- each named
    //          in at least one selfcheck. Growth only, live work. Re-recorded with populationCensus.mjs --write AFTER compare() had been read.
    //   614 -> 2026-12-23 (H187's build) -- compare(), read BEFORE writing, reported GREW, 1 ADDED, 0 REMOVED, reconciles:true: physics/learned +1,
    //          nedoBoxContact (where two boxes touch), named in headToHead187-selfcheck. Growth only, live work.
    //   615 -> 2026-12-23 (H188's build) -- compare(), read BEFORE writing, reported GREW, 1 ADDED, 0 REMOVED, reconciles:true: physics/learned +1,
    //          nedoResidentTets (a soft block's elasticity in the device step), named in headToHead188-selfcheck. Growth only, live work.
    //   616 -> 2026-12-23 (H190's build) -- compare(), read BEFORE writing, reported GREW, 1 ADDED, 0 REMOVED, reconciles:true: physics/learned +1,
    //          nedoResidentChain (the card forming a cloth step's next start), named in headToHead190-selfcheck. Growth only, live work.
    //   617 -> 2026-12-24 (the evening's colors) -- compare(), read BEFORE writing, reported GREW, 1 ADDED, 0 REMOVED, reconciles:true: simulation +1,
    //          pictureTint (the gentle tint of rain, snow, night and water), checked by its own pictureTint-selfcheck. Growth only, live work.
    //   619 -> 2026-12-24 (H194's build) -- compare(), read BEFORE writing, reported GREW, 3 ADDED, 0 REMOVED, reconciles:true: physics/learned +3,
    //          nedoRigidFast (the rigid energy in flat arrays, so L-BFGS can be the reference at 48 bodies), nedoRigidWgsl (the rigid network as a
    //          kernel, 17 stages) and nedoRigidDevice (its 17 dispatches in one submission, and the iterations on the card), all three named in
    //          headToHead194-selfcheck rows 11 and 11b. Growth only, live work.
    //   621 -> 2026-12-26 (every open branch merged for one publish) -- the 616 of v4952 with the two entries above joined (pictureTint, and the three nedoRigid modules) and one that no branch had
    //          recorded: physics/labBench.mjs (the physics lab's experiments, moved out of its page so that Avatar Town runs the same ones), graded by physics/labScenes-selfcheck and townLab-selfcheck.
    //          compare() on the joined record: 1 ADDED (labBench), 0 REMOVED. Growth only, live work.
    //   622 -> 2026-12-30 (v4954) -- simulation/botSight.mjs (bots cannot see through a hill), graded by simulation/botSight-selfcheck. 1 ADDED, 0 REMOVED. Growth only, live work.
    //   623 -> 2027-01-01 (the roundhouse's three dearest solvers) -- compare(), read before writing, GREW: simulation/lbm/lbmStep.mjs (the lattice's step as WebAssembly), graded by
    //          tools/ship/sameSolvers-selfcheck. 1 ADDED, 0 REMOVED. Growth only, live work.
    //
    // *** AND THE ROW HAD A DEFECT OF ITS OWN, WHICH IS WHY IT NOW ASKS THE MODULE RATHER THAN THE DISK. ***
    // It read the record with fs.readFileSync("tools/ship/population-census.json") -- A RELATIVE PATH -- so
    // its verdict depended on the CWD it was run from. Run from anywhere but the engine root the read threw,
    // EXPECTED_POPULATION was null, and the row failed reporting "expected null and found 520": a gate saying
    // the population changed when what actually changed was where you were standing. MEASURED, not reasoned
    // about -- run from /tmp it fails on a tree it passes on from here. populationCensus.readCensus() has
    // always resolved against the module's own location, so the fix is to call it, which is the same
    // single-sourcing this comment demanded of the expected value at v3528.
    ok("!! the default population is ACCOUNTED FOR -- it may grow, but not silently",
        p.roots.join(",") === "physics,simulation,fluid" && p.total === EXPECTED_POPULATION,
        "expected " + EXPECTED_POPULATION + " (from the recorded census) and found " + p.total + ". A tool that silently changed what it counts would make every " +
        "earlier figure incomparable -- so when this fires, count what was added and update the pin WITH THE " +
        "REASON, rather than raising the number until it passes");

    ok("!! *** every module in the ray-march arc is gated, and TWO OF THEM HAVE NO SIBLING SELFCHECK ***",
        RAYMARCH_ARC.every((m) => !r.ungated.includes(m)),
        "rasterProbe is graded by compositeDepth-selfcheck and voxelVolumeStream by rleRegionVolume-selfcheck, " +
        "neither of which carries its name. I SEARCHED BY FILENAME AND REPORTED BOTH UNGATED -- the exact error " +
        "this file's subject documents at v3318: a sibling file is not the criterion, the import graph is");

    ok("...and the render population is a DENOMINATOR, not a verdict",
        r.ungated.length > 0 && r.total > r.gated,
        r.ungated.length + " unreached. Renderers, loaders and glue are legitimately ungatable from a module " +
        "graph, exactly as the physics figure says of solvers. What it buys is knowing the size of the " +
        "unexamined population, which for render/ nobody could state before");
}

console.log(fails ? ("[gateReach-selfcheck] FAILED " + fails) : "[gateReach-selfcheck] all passed");
process.exit(fails ? 1 : 0);
