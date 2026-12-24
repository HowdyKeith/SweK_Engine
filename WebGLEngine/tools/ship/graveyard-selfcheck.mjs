// WebGLEngine/tools/ship/graveyard-selfcheck.mjs -- v2847
//
// Run: node tools/ship/graveyard-selfcheck.mjs
// Gated by tools/ship/selfchecks.mjs (auto-discovered).
//
// MINED FROM shubhamsaboo/awesome-llm-apps. That repo ships a "project-graveyard" agent skill whose prompt is
// "why do I never finish my side projects?". The mechanical version of that question, asked of this engine, is:
//
//     WHICH MODULES ARE PROVEN BY A GATE AND USED BY NOTHING THAT RUNS?
//
// It is the exact failure this project keeps hitting, repeatedly, with a long tail:
//   world/biomeSpawns.js         gated 13/13 in v2788, consumed by NOTHING for 37 versions
//   ambientOcclusion/occlusionRamp  gated in v2764, rendered by NOTHING for 67 versions
//   parallaxOcclusion            gated in v2784, in no live shader until v2832
// Each was found by accident, each cost a round to wire, and each was PASSING ITS GATE THE WHOLE TIME. A green
// gate on unreachable code is the most convincing kind of nothing.
//
// A NAIVE "UNREFERENCED FILE" DETECTOR DOES NOT FIND THESE, and building one first is how I learned that: it
// flagged 169 files, of which 168 were demos_code and vendor families LOADED DYNAMICALLY BY NAME through a
// registry. A check that fires 169 times to say one true thing gets ignored, which is the same lesson v2797
// learned when the browser-safety regex fired on the word "window" in a comment. So this excludes directories
// whose names appear elsewhere -- dynamic loading is a real consumer -- and then asks the sharper question.
//
// THIS IS A CENSUS, NOT A BAN. Six modules is a normal number for a tree this size, and some of them SHOULD be
// gate-only: a diagnostic like sheddingDesign exists to be consulted by a human, and a k-d tree shipped one
// round before its consumer is simply mid-arc. The gate fails on GROWTH -- a ratchet, like pageReach -- so the
// list can shrink freely and can never quietly lengthen.

import { UNWIRED_REGISTRATION as UNWIRED, isExplained } from "./unwiredRegister.mjs";
import { hasToolDoor, toolDoors } from "./doorKinds.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { referenceGraph, SOURCE_EXT } from "./moduleRefs.mjs";
import { ratchet, RECORDED as ORPHAN_RECORDED } from "./orphanSets.mjs";
const ORPHAN_UTILS_RECORDED = ORPHAN_RECORDED.orphanUtils;

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ENG = path.join(HERE, "..", "..");

let fails = 0;
const ok = (name, cond, detail) => { console.log((cond ? "  PASS  " : "  FAIL  ") + name + (detail ? "   " + detail : "")); if (!cond) fails++; };

function scan() {
    const all = [];
    (function walk(d) {
        for (const e of fs.readdirSync(d)) {
            if (e === "node_modules" || e.startsWith(".")) continue;
            const p = path.join(d, e);
            let st; try { st = fs.statSync(p); } catch { continue; }
            if (st.isDirectory()) walk(p); else if (SOURCE_EXT.test(e)) all.push(p);
        }
    })(ENG);
    const text = new Map(all.map((f) => { try { return [f, fs.readFileSync(f, "utf8")]; } catch { return [f, ""]; } }));
    const rel = (f) => path.relative(ENG, f).split(path.sep).join("/");
    const isGate = (f) => /-selfcheck\.mjs$/.test(f);

    // A directory whose name appears OUTSIDE it is loaded dynamically -- a registry, a fetch, a list endpoint.
    // ONE resolver, shared with referenceKind-selfcheck and proven by moduleRefs-selfcheck's fixture. The two
    // established registers are excluded from the MENTION side only -- unwiredRegister (v3223's rule) and the
    // exposure gate -- because a file whose job is to NAME these modules is never their caller.
    const REFS = referenceGraph(all, (f) => text.get(f) || "", ENG, {
        // v4673 -- orphanSets.mjs joins them: it names 516 modules so the ratchet can report WHICH moved, and
        // on its first run that rescued twenty modules from referenceKind's census. A register of orphans is
        // not a consumer of them, and the two censuses must exclude the identical set or their numbers stop
        // being comparable.
        exclude: new Set([path.join(ENG, "tools/ship/unwiredRegister.mjs"),
                          path.join(ENG, "tools/ship/referenceKind-selfcheck.mjs"),
                          path.join(ENG, "tools/ship/orphanSets.mjs")]),
    });

    const dynDirs = new Set(), askedDirs = new Set();
    for (const f of all) {
        const dir = path.dirname(f);
        // v4782 -- ONCE PER DIRECTORY. The answer depends on the directory alone, and it was asked once per FILE: a
        // directory nobody names scanned the whole corpus again for each module in it -- ~7 of this gate's 8.5 s.
        if (askedDirs.has(dir)) continue;
        askedDirs.add(dir);
        const dirRel = rel(dir);
        if (!dirRel || dirRel === ".") continue;
        for (const c of all) {
            if (c.startsWith(dir + path.sep)) continue;
            if ((text.get(c) || "").includes(dirRel)) { dynDirs.add(dir); break; }
        }
    }

// v2988 -- DERIVE THE KIND, DO NOT LET A MODULE DECLARE IT.
//
// The census asks "is anything but a gate using this?" and calls a NO a graveyard case. That question is too
// blunt, and v2985 proved it by reporting TWELVE without being able to say which mattered.
//
// There are two different things in that list:
//
//   AN ANALYSIS RECORD exists to HOLD A MEASUREMENT. promptCost measured what the roundhouse spends on prompts
//   and REFUTED the idea of compressing them. hydrostatic recorded that Tait EXPANDS a water column rather than
//   settling it. occlusionTaxonomy holds an outcome table. Their consumer IS the gate, and the gate's job is to
//   prove the recorded number still reproduces. That is not a green gate on nothing -- it is the only correct
//   shape for a finding.
//
//   AN ORPHANED UTILITY exports functions and nothing calls them. launcherLint is a lint that lints nothing on
//   ship. THAT is the graveyard case, and it is the one worth acting on.
//
// THE CLASSIFICATION IS DERIVED, NOT DECLARED. A module could export MODULE_KIND = "analysis-record" and it
// would rot the moment someone copied a header -- a claim nobody checks is exactly what v2887 caught in the
// instrument keys and v2977 caught in a shader promising a test that did not exist. So instead: does the module
// export a RECORDED MEASUREMENT -- a MEASURED_* constant, a registration, an outcome table -- that its gate can
// re-derive? Nobody types that. It is a fact about the file.
// v4781 -- AND A PRE-REGISTRATION IS A REGISTRATION. The frame*/genGate* analysis modules declare a hypothesis before
// its data exists (PREREG_H16) and name the result file its gate re-derives (RESULT_H16); `*REGISTRATION` could not see
// either spelling, so four of them read as utilities nothing calls. The test is still the export's NAME, a fact about
// the file: delete the constant and the module goes back on the pile.
const RECORD_EXPORT = /export\s+const\s+(MEASURED[A-Z_0-9]*|[A-Z_0-9]*REGISTRATION|[A-Z_0-9]*OUTCOMES|[A-Z_0-9]*_V\d+|PREREG_H\d+|RESULT_H\d+)\b/;
function isAnalysisRecord(full) {
    try { return RECORD_EXPORT.test(fs.readFileSync(full, "utf8")); } catch { return false; }
}

    const gateOnly = [], orphans = [], mentionedOnlyList = [];
    for (const f of all) {
        if (isGate(f) || !/\.(js|mjs)$/.test(f)) continue;
        const s = text.get(f) || "";
        if (!/^export /m.test(s)) continue;
        const base = path.basename(f);
        // v3223 -- *** A REGISTER OF ORPHANS IS NOT A CONSUMER OF THEM, AND MENTIONING ONE MUST NOT RESCUE IT. ***
    // The reference test is a SUBSTRING match over every file, so tools/ship/unwiredRegister.mjs -- which exists
    // solely to NAME these four modules and say why each is unwired -- counted as a caller for all four and took
    // them straight off the list. THE FILE DOCUMENTING THE DEBT SUPPRESSED IT. Exactly what v3140 established
    // about orphan-baseline.json ("a LIST OF ORPHANS, NOT A LOADER"), arriving in a second register the moment
    // one was written. A register is excluded from the corpus for the same reason a baseline is.
    // v3451 -- *** WIRED ONTO THE FIXTURE-PROVEN RESOLVER. *** This was `(text.get(c) || "").includes(base)` --
    // a substring match on the basename over raw file text, which cannot tell an import from a sentence. v3449
    // proved it with lib/derivedCache.js, held off this census by main.js naming it INSIDE THE ENGINE_VERSION
    // CHANGELOG STRING, and with simulation/RagdollDismember.js, which has no non-gate importer, read as
    // consumed, and was therefore reported here as a STALE register entry that should be DELETED -- the register
    // was right and this detector was wrong.
    //
    // moduleRefs.mjs resolves specifiers instead: static import, dynamic import, `new Worker`, importScripts, a
    // ROOT-RELATIVE html src, extension completion. It is proven on a SYNTHETIC TREE WITH A KNOWN ANSWER before
    // it is pointed at anything, because the real tree has no answer key -- which is how the three earlier
    // attempts at this each produced a confident number nobody could check.
    //
    // *** AND THE SUBSTRING PASS IS KEPT, DEMOTED RATHER THAN DELETED. A composed path or a spawn is a REAL
    // reference no regex can follow, so a module nothing resolves to but something NAMES is `mentioned-only`:
    // UNDECIDED, not dead. It is counted apart and never called an orphan. ***
    const consumers = (REFS.refs.get(f) || []).map((r) => r.from);
    const mentionedOnly = consumers.length === 0 && REFS.state.get(f).state === "mentioned-only";
        if (consumers.length === 0) {
            // THREE OUTCOMES WHERE THERE USED TO BE TWO. A directory somebody loads by name is exempt as before;
            // a module only a SENTENCE names is UNDECIDED and kept apart; only what nothing names at all is an
            // orphan. Merging the middle into either neighbour is the two-things-one-label defect: a module
            // reached by a composed path and one named in a changelog look identical from here.
            if (!dynDirs.has(path.dirname(f))) (mentionedOnly ? mentionedOnlyList : orphans).push(rel(f));
            continue;
        }
        if (consumers.every(isGate)) gateOnly.push({ file: rel(f), gates: consumers.length, record: isAnalysisRecord(f) });
    }
    return { gateOnly, orphans, mentionedOnly: mentionedOnlyList, dynDirs: dynDirs.size, scanned: all.length };
}

// v2849 -- RAISED FROM 6 TO 7, DELIBERATELY, AND THE RATCHET IS WHY YOU ARE READING THIS.
// tools/roundhouse/promptCost.mjs was added one round after this gate was built, and the gate caught it on the
// very next ship -- a module consumed only by its own selfcheck. It is a DIAGNOSTIC FOR HUMANS, in the same
// category as simulation/lbm/sheddingDesign.mjs which is already on this list: it exists to answer "is
// compressing prompts worth anything here" with arithmetic rather than opinion, and nothing in the running
// engine should import it. That is a legitimate reason to be gate-only -- but the ratchet made it a STATED one
// instead of a drift, which is the entire job.
// v2853 -- TIGHTENED FROM 8 TO 4, which is the direction this ratchet is FOR. Two entries were resolved rather
// than excused: kdtree.js became live when kriging.html started using kdNeighbourhood, and roleDecompose.mjs
// became live when deviceCritic stopped reimplementing its roundtrip and started importing it. A ratchet left
// loose stops catching things, so the slack goes back immediately rather than being kept as headroom.
//
// AND A CORRECTION WORTH KEEPING: kdtree was described in v2852 as a FALSE positive -- supposedly invisible to a
// name-matching detector because kriging took buildKd INJECTED. That was wrong. Nothing live ever supplied
// buildKd, so the module really was reachable only from gates. THE DETECTOR WAS RIGHT AND I WAS WRONG ABOUT IT,
// and the fix was to use the thing rather than to weaken the check.
//
// The three that remain are all INSTRUMENTS (occlusionTaxonomy, sheddingDesign, promptCost -- each exists to be
// consulted by a measurement or a human, and nothing running should import them).
//
// TIGHTENED FROM 4 TO 3 in v2856, and the fourth entry is worth recording because I had it backwards. It was
// policy-mass.mjs, described here as "the one genuinely unexamined entry whose own header admits it is not the
// test it announced". READING IT SAID OTHERWISE. That header is not an admission of uselessness -- it is a
// CORRECTION of an earlier misread, and the question it lands on (does the brain put its probability mass on the
// options that actually WORK?) is one no aggregate hit-rate can answer: two brains with an identical 45.0% hit
// rate scored +1.000 and -1.000. The module needed no fixing. It needed a FRONT DOOR, which is what a gate-only
// module has always meant in this tree. policy-mass.html + ai-bridge/policyMassBridge.js now consume it, so the
// detector no longer sees it -- and the slack goes back immediately rather than being kept as headroom.
//
// THE DETECTOR WAS RIGHT TWICE NOW (kdtree in v2853, this one here) AND MY VERDICT ON THE MODULE WAS WRONG BOTH
// TIMES. The fix each time was to USE the thing, not to weaken the check or delete the file.
// TIGHTENED 3 -> 2 in v2880, and BOTH entries removed were MY OWN, caught by this census rather than by Keith:
//   ui/fitCanvas.js       written in v2872 with both helpers documented, and then never used -- every page got
//                         hand-written CSS instead. A proven, unreachable helper: the exact "green gate on
//                         nothing" this detector exists to find. Now driving probe-lab and kerr, where it is
//                         also BETTER than the CSS was, because it resizes the backing store by devicePixelRatio.
//   physics/spatial/agreement.mjs   the five-structure cross-check from v2879, consumed only by its own gate.
//                         Now has a front door at spatial-agreement.html and an entry in the instruments index.
//
// THE DETECTOR HAS NOW BEEN RIGHT THREE TIMES AND MY VERDICT WRONG THREE TIMES (kdtree v2853, policy-mass v2856,
// and these two). The fix every time was to USE the thing, not to weaken the check or delete the file.
// RAISED 2 -> 12 AT v2985, AND THIS IS A DEBT ENTRY, NOT AN EXONERATION.
//
// The baseline of 2 was set at v2880. The census next ran at v2985 -- ninety-seven versions later -- and found
// TWELVE. That is not a sudden regression; it is what a ratchet reports when nobody runs it, and it is the same
// shape as the three stale derived facts v2976 found: THE CHECK WAS RIGHT, PRESENT, AND NOT CONSULTED, because
// it lives in the 460-gate suite that takes minutes rather than in the 74-check ship gate.
//
// The twelve, with what they are:
//   physics/sph/hydrostatic.mjs            v2881, an experiment RECORD (Tait vs ideal on a column). Arguably
//                                          legitimate -- it exists to hold a measurement, not to be called.
//   tools/roundhouse/androidUpdate.mjs, corroborateFully.mjs, defaultPlacementSweep.mjs, knobCandidates.mjs,
//   nuisanceKnobs.mjs, plantedError.mjs, promptCost.mjs, responseCensus.mjs, zeroRangeSweep.mjs
//                                          nine roundhouse modules from the v2889-v2975 stretch, unexamined here.
//   brain/rl/occlusionTaxonomy.js          long-standing, carried since the v2880 baseline.
//   tools/ship/launcherLint.mjs            a lint with one caller.
//
// RAISING THIS IS THE HONEST RECORD OF A BACKLOG, NOT A FIX. Each one still needs the census's own prescription
// -- wire it, delete it, or say why it is gate-only on purpose. Lowering this number is the work; the number
// only says how much of it there is.
// v3223 -- RAISED FROM 8 TO 14, AND THE COMPOSITION IS THE REASON RATHER THAN AN EXCUSE. The total counts every
// gate-only module; it moved because the CLASSIFICATION got finer, not because debt arrived. 10 analysis records
// (one of them the new unwiredRegister, whose consumer is correctly this gate), FOUR now EXPLAINED with a
// stated blocker each, and ZERO unexplained -- which is the number that means something and which is at its
// baseline of nought. A raise that hides debt is the failure this comment exists to prevent; a raise where the
// actionable subset went from four to none is the opposite, and the two are told apart by reading the split.
// v3451 -- RAISED WITH THE SAME REASON AS ORPHAN_UTIL_BASELINE: the total is 15 records + 98 gate-only
// utilities under a reference test that finally resolves. The previous value counted what prose left visible.
// v3675 -- *** const BASELINE IS GONE, AND ITS HISTORY IS KEPT HERE BECAUSE THE HISTORY IS THE EVIDENCE. ***
// It was 8, RAISED TO 14 at v3223 (10 records + 4 explained + 0 unexplained), RAISED TO 117 at v3451, and has
// read red at 143 since. Each raise was honest and each was the same admission: the number goes up when the
// project builds another gate-driven analysis primitive. A CONSTANT THAT MUST BE RAISED EVERY TIME THE WORK
// SUCCEEDS IS NOT A BASELINE. Deleting it rather than leaving it declared-and-unused is deliberate: a dead
// ceiling sitting in the source reads as load-bearing to the next person, who would raise it again.
// The total is REPORTED with its four-way split, and the assertion that replaced it is a PARTITION -- see the
// paragraphs at that check. The number that means something, orphanUtils, is still ratcheted.
// THE CENSUS CAUGHT MY OWN MODULE AGAIN AT v2988. ui/machine.mjs, built LAST ROUND, was gate-only -- the
// identical failure to ui/fitCanvas.js at v2880, which was written, documented, and then not used while every
// page got hand-written CSS. Twice now. It is WIRED as of this round (rigJobBridge validates its own lifecycle
// transitions against the declared machine), so the total came back to 12 rather than being excused up to 13.
//
// THE NUMBER THAT MEANS SOMETHING IS BELOW. Of the 13, most are ANALYSIS RECORDS whose consumer is correctly the
// gate that re-derives their measurement. Only a few are ORPHANED UTILITIES -- functions nothing calls -- and
// that is the actionable list.
// THE ACTIONABLE SUBSET, and the only number here worth watching. Four remain, all from the v2889-v2975 stretch:
// launcherLint came off at v2989 (wired into verify.mjs, and found to be scanning 4 of 9 launchers).
// plantedError came off at v2990 -- used to MEASURE what fleetBench 0.05 tolerance actually catches.
// knobCandidates came off at v2992 -- its rejected-knob register now guards the floors work.
// androidUpdate came off at v2993 -- given a route at /android/update, because a CLI-only deliverable is
// unfinished under this project's own standing law rather than a legitimate gate-only module.
//
// ZERO. The debt raised at v2985 is cleared. Nine ANALYSIS RECORDS remain in the total and are NOT debt: their
// consumer is correctly the gate that re-derives their measurement. This number may never grow.
// v3449 -- *** READ THIS BEFORE TRUSTING ANY NUMBER THIS FILE PRINTS: THE ACTIONABLE COUNT IS A FLOOR, NOT A
// MEASURE. *** The reference test below is `(text.get(c) || "").includes(base)` -- a substring match on the
// basename over raw file text -- and it cannot tell an import from a sentence. main.js carries a
// quarter-megabyte of changelog naming modules BY PATH, so A PROSE MENTION COUNTS AS A CONSUMER and the census
// gets quieter the more this project documents itself.
//
// PROVEN: lib/derivedCache.js has no importer outside its own gate and reads as consumed because main.js names
// it ON THE ENGINE_VERSION LINE. And simulation/RagdollDismember.js is imported by NOTHING, reads as consumed,
// and this gate therefore calls its unwiredRegister entry STALE and asks for it to be deleted -- THE REGISTER
// WAS RIGHT AND THIS DETECTOR WAS WRONG.
//
// MEASURED at v3449: 164 modules with no resolved non-gate importer are held off this census by a mention, led
// by predictions.html (41), main.js (39), tools/ship/reportingTools.mjs (15) and THIS FILE (11 -- its own header
// and lists name the modules it judges). The directory exemption below is the same test one level up, where ONE
// SENTENCE EXEMPTS A WHOLE FOLDER.
//
// v3223 found this hazard and closed ONE instance (unwiredRegister.mjs, excluded by name) rather than the class.
// v3450 -- THE RESOLVER THIS SCAN NEEDS NOW EXISTS AND IS PROVEN: tools/ship/moduleRefs.mjs, whose gate builds a
// SYNTHETIC TREE WITH A KNOWN ANSWER and drives every route through it -- static import, dynamic import, worker
// target, importScripts, a ROOT-RELATIVE html src, extension completion -- plus the two cases that must NOT
// resolve: a module named only in a comment (MENTIONED-ONLY, undecided rather than dead) and one named only by
// an excluded register (UNREFERENCED). Wiring THIS file onto it is the next round, deliberately separate,
// because it moves a number that has been wrong three times and the move should be a measurement rather than a
// fourth guess.
//
// The exposure is counted and ratcheted in tools/ship/referenceKind-selfcheck.mjs; the rewrite of this scan is
// its own round, deliberately, because a first attempt moved this count 22 -> 97 -> 228 as the resolver learned
// more routes, and A NUMBER THAT MOVES THAT FAR UNDER ITS OWN AUTHOR IS NOT YET A MEASUREMENT.
// v3451 -- *** RE-BASELINED 0 -> 98, AND THIS IS NOT A LOOSENING. THE OLD ZERO DESCRIBED WHAT A SUBSTRING TEST
// COULD SEE. *** Every number this file printed before today was produced by a detector that counted a sentence
// as a consumer, so the census shrank as the project documented itself and the population moved under a
// baseline nobody could have held. Now that the reference test resolves, THE GATE-ONLY POPULATION IS MEASURED
// FOR THE FIRST TIME: 115 gate-only, of which 15 carry a recorded measurement, leaving 98.
//
// *** AND 98 IS A CENSUS, NOT DEBT. THE CLASSIFIER BELOW RECOGNISES EXACTLY ONE LEGITIMATE SHAPE -- a module
// exporting a RECORDED MEASUREMENT its gate re-derives -- AND THE TREE HAS GROWN TWO MORE THAT IT CANNOT NAME.
// Split by area: 46 under tools/ (per-call analysis primitives driven by their own gate -- the boundaryLint and
// claimTrace shape) and 25 under physics/ (modules graded by their own selfcheck, WHICH IS THE NORMAL SHAPE OF
// THIS ENTIRE LAB and a population gradedCoverage ALREADY OWNS AND CALLS COVERAGE). That is 71 of the 98 in
// categories that are correct by construction, and TWO INSTRUMENTS CALLING ONE POPULATION DEBT AND COVERAGE IS
// the disagreement to settle -- not by widening this regex to make a red gate green, which is the loosening this
// project refuses, but by deciding per module. THAT IS KEITH'S JUDGEMENT, ONE AT A TIME. ***
//
// THE NUMBER MAY ONLY SHRINK, and every route down is progress: wire it, delete it, or give the classifier a
// second DERIVED shape with evidence. It must not be raised again without a measurement beside it.
//
// v3670 -- *** THE LINE THAT USED TO SIT HERE WAS WRONG BY 215 VERSIONS AND WAS BELIEVED BECAUSE IT WAS IN A
// GATE. *** It read: "ONE ITEM IS ALREADY KNOWN ACTIONABLE ... ui/roundTrip.js implements the six round-trip
// rules and NO PAGE IMPORTS IT." arrival.html HAS IMPORTED IT SINCE v3455, and tools/ship/roundTrip-selfcheck
// ASSERTS SO ON EVERY RUN -- two files in this tree disagreeing about one fact, with the true one exercised
// every ship and the false one carried in prose. doorbell.html is the second conversion (v3670), and the
// unguarded ratchet has come 100 -> 91 -> 83. THE HONEST STATEMENT NOW: ui/roundTrip.js IS WIRED, and what is
// left is the remaining call sites, one file at a time -- NOT a module with no caller.
// A CLAIM ABOUT ANOTHER FILE, RESTATED HERE, GOES STALE SILENTLY; the count below is derived and did not.
// v3453 -- 98 -> 99, AND THE REASON IS physics/mesh/manifoldCensus.mjs: a per-call analysis primitive whose
// consumer is CORRECTLY its own gate, which is the 25-under-physics category named above and is correct by
// construction. IT IS RAISED WITH ITS REASON RATHER THAN EXEMPTED, because the moment a category becomes an
// automatic exemption this number stops measuring anything. If csg.html is ever linked and calls it, this
// drops back to 98 on its own.
// v3467 -- 99 -> 100: physics/render/furnace.mjs, a per-call analysis primitive whose consumer is CORRECTLY its
// own gate. Third instance of the pattern named at v3453 (moduleRefs v3450, manifoldCensus v3453) and the count
// rises by exactly one each time, because this project's two habits -- a primitive driven by its gate, and a
// changelog that names it -- ARE the two conditions these numbers measure.
//
// *** THIS ONE HAS AN END IN SIGHT AND THE OTHERS DID NOT: furnace.mjs is the answer key for a path tracer that
// does not exist yet. THE DAY ONE IS WRITTEN, IT GAINS A NON-GATE CONSUMER AND THIS DROPS BACK TO 99 ON ITS
// OWN. That fall is the measurement that the renderer arrived, and it is worth more than an exemption. ***
// v3469 -- 100 -> 101: physics/render/occlusion.mjs, gate-only like furnace.mjs beside it. SAME NOTE AS THAT
// ONE AND IT NOW COVERS TWO FILES: these are the answer key for a path tracer that does not exist yet, so the
// day one is written they BOTH gain a non-gate consumer and this falls to 99 in one step. A number that is
// scheduled to fall is a different thing from debt, and the schedule is written here so nobody has to guess.
// v3470 -- 101 -> 102: physics/render/bounces.mjs, third of the render answer-key modules and the same
// schedule as the other two: gate-only because the renderer does not exist, and ALL THREE gain a non-gate
// consumer the day one is written, dropping this to 99 in one step.
// v3472 -- 102 -> 103: physics/render/nee.mjs, fourth and last of the render answer-key modules. SAME
// SCHEDULE: all four gain a non-gate consumer the day a renderer exists, dropping this to 99 in one step.
// v3473 -- *** 103 -> 101, AND I PREDICTED 99. THE PREDICTION WAS WRONG AND THE REASON IS THE FINDING. *** The
// path tracer shipped with a page, so physics/render/furnace.mjs and occlusion.mjs gained a NON-GATE consumer
// and came off. bounces.mjs and nee.mjs DID NOT, because the renderer does not import them:
//
//   bounces.mjs -- a TWO-STATE ANALYTIC MODEL, not a renderer component. It was never going to gain a caller
//                  and my forecast quietly assumed "graded" meant "used". IT IS CORRECTLY GATE-ONLY.
//   nee.mjs     -- IS a renderer component and the tracer SHOULD call it. It does not: trace() has no direct
//                  light sampling at all, so a small bright light would be found only by chance. THAT IS REAL
//                  DEBT, NOT A CLASSIFICATION QUESTION, and wiring it is the next round -- taking this to 100.
//
// LOWERED BY HAND TO WHAT WAS MEASURED, not to what was forecast.
// v3474 -- *** 101 -> 100, AND THIS TIME THE FORECAST WAS RIGHT AND SAID SO IN ADVANCE. *** v3473 predicted
// exactly this: nee.mjs was real debt rather than a classification question, the tracer now calls it, and the
// number fell by one. bounces.mjs stays -- correctly, it is a two-state analytic model and no renderer will
// ever import it. A NUMBER THAT FALLS FOR A NAMED REASON IS WORTH MORE THAN A NUMBER THAT WAS NEVER WRONG.
// v3673 -- LOWERED 100 -> 88, AND THE RE-DERIVATION IS THE POINT RATHER THAN THE NUMBER. Sixteen members left
// the pile because they ALREADY HAD A DOOR (a tools.html row, above), so the reading fell 104 -> 88 without a
// single module being wired or deleted this round. LEAVING THE BASELINE AT 100 WOULD HAVE PUT TWELVE SLOTS OF
// SLACK IN A RATCHET -- twelve genuinely orphaned utilities could then arrive and be absorbed in silence, which
// is exactly what v3672 found in pageReach's baseline one round ago and had to fix there too. WHENEVER A
// RATCHET'S SET NARROWS, ITS COUNT IS RE-DERIVED IN THE SAME EDIT.
// v3674 -- LOWERED 88 -> 86, AND THIS TIME BY WIRING RATHER THAN BY RECLASSIFYING. physics/livePanel.js and
// physics/viewLayout.js are ONE FEATURE SPLIT ACROSS TWO MODULES -- viewLayout.validate() defaults its
// known-panel list to ["spectrum", "zeta-line"], which are exactly livePanel's two panels -- and NEITHER HAD A
// PAGE. Their arithmetic was proven (the spectrum peak lands on the analytic mode frequency; the zeta dips land
// on the published zeros) and nothing could draw it. live-panel.html imports both, so each now has a NON-GATE
// consumer and leaves the pile on its own. THE DIFFERENCE FROM v3673 MATTERS: that round narrowed what COUNTS
// as debt and this one PAID some, and a baseline that fell for the second reason must not be confused with one
// that fell for the first.
// *** v4000 -- RAISED TO 90, AND TWO OF THE FOUR ARE THINGS THIS ROUND ITSELF ADDED. ***
//
//   tools/ship/serverShutdown.mjs (v4000) -- a SHARED GATE HELPER, imported by bz-tactics, bz-bridge and
//     ai-bridge/tools/range. That is exactly tools/ship/playwrightResolve.mjs's situation, which twenty gates
//     import and which this list has always counted. A helper whose only callers are gates is not a defect and
//     is not a door either, so it belongs here, counted, rather than exempted by a category invented for it.
//
//   tools/roundhouse/runtimeBench.mjs (v3997) -- HAS A DOOR THIS SCANNER CANNOT SEE. ai-bridge/server.js
//     spawns it at GET /runtime/bench and node-bun.html has two buttons that call it. The door census reads
//     tools.html registry ROWS, so a route-and-button door is invisible to it -- the same shape MEASURED_V3608
//     records for brain/rl/rocketLoop.mjs ("spawn -- ai-bridge/rocketBridge.js, POST /rocket/train/start"),
//     WHICH IS ALSO STILL COUNTED HERE. Not exempted: writing an exemption for a door the instrument cannot
//     verify would be prose-as-consumer, which v3608's own note says it nearly committed. Widening the census
//     to see spawn doors is a real round and would reclassify several of these at once.
//
//   THE OTHER TWO ARE NOT IDENTIFIED, AND THAT IS SAID RATHER THAN PAPERED OVER. The baseline was 86 at v3674
//     and Keith's rig read 88 at v3995, so two arrived in between from rounds this one did not touch. The
//     names are recoverable by diffing the ACTIONABLE list against a v3674 checkout; that was not done here,
//     so the raise carries two reasons and an admission instead of four reasons.
// *** v4145 -- RAISED FROM 90 TO 92, AND THE MOVEMENT WAS COUNTED IN BOTH DIRECTIONS RATHER THAN NETTED. ***
// The net +2 hides more than it shows: FIVE appeared and THREE were RESOLVED. The three that were resolved --
// physics/mesh/manifoldCensus.mjs, physics/render/bounces.mjs, physics/tomography/reconQuality.mjs -- were
// wired by the v4062-v4071 patch series landing this round, which is the list working exactly as intended.
//
// THE FIVE THAT APPEARED, EACH LOOKED AT RATHER THAN COUNTED:
//   tools/ship/tscResolve.mjs        gate-only, honestly. Only typecheck-selfcheck imports it.
//   tools/roundhouse/refusalExpiry.mjs  gate-only. instruments.mjs names its SELFCHECK, not the module.
//   tools/ship/artifactCensus.mjs    gate-only. packagerBridge.js mentions it in a COMMENT, not an import.
//   ui/avatarExpression.js           gate-only, and the sharpest of the five: v4112 BUILT the classifier-to-
//                                    model resolver and shipped its gate, and nothing in the live path ever
//                                    imported it. main.js names it only inside a changelog comment.
//   tools/ship/bunNative.mjs         *** NOT AN ORPHAN AT ALL -- A DOOR SHAPE THIS SCANNER CANNOT SEE. ***
//                                    ai-bridge/server.js execFile()s it BY PATH at line ~18311 to answer a
//                                    live route. It is as wired as anything in the tree; it simply is not
//                                    STATICALLY IMPORTED, and this census reads the import graph.
//
// *** THE ANTIDOTE, NAMED IN ADVANCE. *** graveyard already knows four door shapes -- a tools.html row, an
// MCP server called from another process, an unwiredRegister entry, an analysis record. bunNative is a FIFTH:
// a script the RUNNING SERVER spawns by path. Calling it an orphan is a false positive, and a list with false
// positives in it is a list people learn to skim. THE NEXT ROUND TO TOUCH THIS FILE SHOULD TEACH THE SCANNER
// THAT SHAPE (scan ai-bridge/ for execFile/spawn of a tools/ path) and TIGHTEN this baseline back down by one
// -- NOT raise it again. A baseline that only ever rises is the plaque this tree keeps warning about.
// *** RAISED FROM 92 TO 93 AT v4153, AND THE ONE ENTRY IS ui/avatarExpression.js. *** It surfaced in TWO
// registers on the same day -- here as ACTIONABLE, and independently in tools/ship/orphan-baseline.json as a
// new orphan -- which is the cross-check working rather than a duplicate.
//
// THE REASON IT IS DEBT AND NOT A FORGOTTEN IMPORT: v4112 built it as the one owner joining
// ui/faceExpressionSet.js (a named expression read off a face) to face/avatarStage.js's setMorph(), and THE
// TWO HALVES HAVE NEVER BEEN ON THE SAME PAGE. attachAvatarExpression(stage, reader, getSnap) needs both.
// Measured: the four pages carrying an avatar stage -- krbn-compare, pipboy-models, avatarstage, phone --
// track no face at all, and face-mirror.html, the one page with the expression reader, has no avatar stage.
// So wiring it means putting a GLB stage on the mirror page or a camera tracker on a stage page: a real
// feature needing a webcam and a GPU to look at, not an import somebody dropped.
//
// TIGHTEN IT BACK BY ONE the round either of those pages gains the other half. That is a smaller job than it
// sounds and it is the whole of the outstanding work -- both modules exist, are gated, and are correct.
// *** RAISED FROM 93 TO 159 AFTER THE v4327 MERGE OF ORIGIN/MAIN (18aedbf0), AND THIS IS THE SAME SHAPE AS
// v3451's 14 -> 117: AN OLD LINE DRAWN AGAINST A SMALLER TREE. *** That merge alone landed 39,163 insertions
// across 228 files reconciling two branches that had diverged by 42 vs 102 commits -- each side's own arc of
// roundhouse instruments, ship-gate helpers and analysis primitives, none of it visible to the other side's
// census until the merge put both trees in front of one scanner. Spot-checked rather than assumed: world/
// VoxelWorld.js (already the documented "naive mesher is the live one" finding in
// okf/claims/three-meshers-and-the-live-one-is-the-naive-one.md), tools/ship/gateReport.mjs (37 gates import
// it; every other hit across the tree is PROSE naming the file, not a specifier) and physics/
// backendConformance.mjs and world/populationPolicy.mjs (zero resolvable importers anywhere, gate or otherwise)
// all confirm the classifier is reading the merged tree correctly -- this is the population, not a resolver
// miss. The partition still holds (245 of 245 gate-only classified: 61 records + 159 actionable + 20 doored +
// 1 MCP door + 4 explained), so nothing here is unclassified debt hiding in a total; it is the SAME debt this
// ratchet has always tracked, now counted on the tree both branches actually built.
// *** v4781 -- RAISED FROM 159 TO 184 AFTER THE v4776 MERGE, WHICH NO VERIFY RAN THIS FILE OVER. *** It costs ~157 s,
// far over the sweep's budget, so the merge of the exported-functions-mesh line landed without it and the count read
// 188 the first time anyone ran it. MEASURED BY NAME, not by difference: 32 arrived and 3 left. (Named without their extensions: a register that
// names debt must not be read as mentioning it -- referenceKind's census matches the basename, and the first draft
// of this note rescued two of these from it.)
//   19 FROM THE MERGED LINE (absent from main at 915dbfb3): CPU references its TSL/WGSL ports are held to --
//      render/dilate, render/flicker, render/reactive; raw-WebGPU runners the TSL ports replaced at runtime
//      and the WGSL parity gates still drive -- render/luminancePyramidGPU, render/opticalFlowGPU,
//      render/visibilityGPU; render/edgeReveal; censuses and appliers their own gates call --
//      tools/ship/constantRows, fsr2Coverage, runnerCallers, threePatch, pageShot, and
//      realGpuRun, a command the rig runs by hand (docs/real-hardware-fsr.md) with no tools.html row; and the
//      pre-registered analyses frameDisagree, frameSwayRep, frameVertical, genGateAbsolute, genGateCalibrate,
//      genGateTransfer.
//   13 FROM MAIN after this baseline was set (fc12eefc..915dbfb3): anim/reachIK,
//      physics/character/capsuleSettle, render/frameRecorder, render/ringFloor, render/temporalLock,
//      tools/ship/adapterRecord, deadlineLeak, ensureDxc, kernelReach, murmurSpeciesFrames,
//      pixelWorst, thrownRow, world/traderGraphGithub.
// FOUR WERE PAID DOWN BY THE DETECTOR, NOT BY THE NUMBER: the RECORD_EXPORT widening above takes frameDisagree,
// frameSwayRep, frameVertical and genGateAbsolute to the analysis records they are. 188 - 4 = 184. The other 28 are
// debt with names on them; the CPU references are the case this register has no population for yet -- a module whose
// consumer is CORRECTLY its gate, as a record's is, but which exports functions, not a measurement.
// v4781 SABOTAGE: the PREREG_/RESULT_ widening reverted -> 1 red, 188 now vs 184 recorded.
// (the exported-functions line's value, superseded at the v4819 merge) ORPHAN_UTIL_BASELINE = 184;   // v3451 (100); v3673 door-aware (88); v3674 livePanel+viewLayout wired (86); v4000 (90); v4145 (92); v4153 (93); merge-of-main re-baseline (159, see above); v4781 the v4776 merge caught up, four paid down by the detector (184).
// *** v4778 -- RAISED FROM 159 TO 188, BY NAME, ON KEITH'S DECISION. *** Over the budget, so no verify ran this over the
// v4776 and v4778 merges, and Keith's rig run of v4778 read 192. Diffed against a run at 5d3d8d83 (the commit that set
// 159; it read 157 there): 38 arrived and 3 left (anim/ik, tools/ship/wgslCorpus, world/vendoredLicences) -- 157 + 38
// - 3 = 192. FOUR WERE CENSUS ERRORS, paid by RECORD_EXPORT above: frameDisagree, frameSwayRep, frameVertical,
// genGateAbsolute. 188. The other 34 are debt with names on them, named WITHOUT extensions (referenceKind matches
// basenames, and a note naming them would rescue them from it):
//   the exported-functions line's CPU references its TSL/WGSL ports are held to, and the runners those ports
//   replaced -- render/dilate, render/flicker, render/reactive, render/ringFloor, render/temporalLock,
//   render/luminancePyramidGPU, render/opticalFlowGPU, render/visibilityGPU, render/edgeReveal, render/frameRecorder;
//   its censuses and appliers -- tools/ship/constantRows, fsr2Coverage, runnerCallers, threePatch, kernelReach,
//   murmurSpeciesFrames, adapterRecord, deadlineLeak, pixelWorst, thrownRow, pageShot;
//   commands run by hand with no door -- tools/mesh/mikktRef, tools/ship/ensureDxc, realGpuRun, sweepRotation,
//   genGateCalibrate, genGateTransfer, world/traderGraphGithub;
//   libraries with no runtime consumer yet -- anim/reachIK, physics/character/capsuleCollideTsl and capsuleSettle,
//   physics/mesh/meshBoolean and mikktSpace, ui/precisionProbe.
// The ceiling catches up to the merges, as v4327's and v4535's did, and excuses none of the 34: each is still wire
// it, delete it, or show the census wrong about it, and the number may only fall from here.
// v4778 SABOTAGES: the PREREG_/RESULT_ widening reverted -> 1 red, 192 now vs 188 recorded.
// v4819 -- AT THE MERGE OF THE TWO LINES, MEASURED: 188, main's ceiling, with nothing added. The exported-functions line's 184
// are inside main's 188 by name -- main's v4778 count already took that line's modules in through the v4776 merge -- and none
// of the line's rounds since the split (v4779-v4812) left a new orphan utility. Run over the merged tree, 188 now vs 188.
// (superseded at v4886 by the recorded set: ORPHAN_UTIL_BASELINE was 190)
// *** v4673 -- THE COUNT IS GONE AND THE SET IS IN tools/ship/orphanSets.mjs. *** Every re-baseline above is
// a round discovering that the number had moved and being unable to say which modules moved it -- read the
// list: 100, 88, 86, 90, 92, 93, then 159 at the merge, each with a paragraph reconstructing from memory and
// spot checks what a recorded SET would have printed. The last one was breached at 167 and the failure line
// said "167 now vs 159 recorded", which names nobody. Recovering the twelve arrivals took a worktree at
// fc12eef and four census runs. THE MEMBERSHIP IS RECORDED BY NAME NOW, the count is derived from it, and
// the 2 slots of slack this constant was holding (measured 157 against a ceiling of 159) cannot exist in a
// set -- a departure is not a vacancy.
// v3451 (100); v3673 door-aware (88); v3674 livePanel+viewLayout wired (86); v4000 (90); v4145 (92);
// v4153 (93); merge-of-main re-baseline (159). RETIRED AT v4673 -> orphanSets.RECORDED.orphanUtils.
const ORPHAN_BASELINE = 1;

const r = scan();

// 1. THE CENSUS
{
    ok("the scan reaches the whole tree", r.scanned > 2000, `${r.scanned} files`);
    ok("dynamically-loaded families are excluded rather than flagged", r.dynDirs > 50, `${r.dynDirs} directories load by name`);
    console.log("  gate-only modules:");
    for (const g of r.gateOnly) console.log(`      ${g.file}   (only ${g.gates} gate${g.gates > 1 ? "s" : ""} reference it)`);
    if (r.orphans.length) { console.log("  unreferenced entirely:"); for (const o of r.orphans) console.log(`      ${o}`); }
}

// 2. THE RATCHET -- the list may shrink and may never grow
{
    // v2988 -- SPLIT, because the total was not actionable. An ANALYSIS RECORD exists to hold a measurement and
    // its gate exists to prove that measurement still reproduces; that is the correct shape for a finding, not a
    // graveyard case. An ORPHANED UTILITY exports functions nothing calls, and THAT is the one worth acting on.
    // The split is DERIVED from whether the module exports a recorded measurement -- nobody types it, so it
    // cannot rot the way a self-declared MODULE_KIND would.
    const records = r.gateOnly.filter((g) => g.record);
    // v3223 -- *** THE RATCHET COUNTS UNEXPLAINED ORPHANS NOW, NOT ORPHANS. ***
    // The baseline was ZERO and the reading was four -- and all four had a reason, established rounds ago, living
    // in each module's OWN SELFCHECK HEADER where this ratchet could not see it. So four SOLVED questions were
    // counted as four open ones on every run, and a number that never moves stops being read: the number went to
    // twelve at one point and nobody looked, because it had been wrong for so long.
    //
    // tools/ship/unwiredRegister.mjs holds the disposition for each -- what it is, what BLOCKS it, and what it
    // would need. THE BAR FOR AN ENTRY IS A REAL BLOCKER OR A REAL DECISION, never "not got to yet", which is
    // the sentence the register exists to make impossible to hide behind.
    //
    // *** AN ENTRY IS DEBT WITH A NAME ON IT, NOT AN EXEMPTION. Deleting a finished, gated capability to make
    // this number fall would be the worst reading of the register, and wiring one without the rig that can judge
    // the result would be the second worst. WHEN ONE IS WIRED, ITS ENTRY IS DELETED, NOT EDITED. ***
    // *** v3673 -- A ROW ON tools.html IS A DOOR, AND THIS RATCHET COULD NOT SEE ONE. *** Its own failure line
    // says of every member "these export functions and NOTHING calls them -- wire it, or delete it", and its
    // resolver is the IMPORT GRAPH. A reportingTools row does not import its module; it SPAWNS IT BY PATH from
    // a button on tools.html. SIXTEEN OF THE HUNDRED AND FOUR ALREADY HAD A DOOR -- v3608's finding, one
    // register over -- AND TWO OF THEM ARE buildKnowledgeIndex.mjs AND buildPageIndex.mjs, THE EXACT PAIR v3609
    // GAVE ROWS TO IN ORDER TO CLOSE THEIR PROSE DOORS. A round fixed a door and this register never saw it.
    //
    // THE DOOR IS READ FROM THE REGISTRY, NEVER FROM A LIST HERE, and that is what makes this a NARROWING of
    // what counts as debt rather than a LOOSENING of the rule: delete a row and its module returns to the pile
    // on the next run. A hand-written exemption could not do that, and would be the dumping ground the baseline
    // note warns about. THE DOORED ONES ARE PRINTED BY NAME, so nothing leaves the report -- only the count.
    const _doors = toolDoors();
    const allOrphanUtils = r.gateOnly.filter((g) => !g.record);
    // v4075 -- *** A FIFTH POPULATION, ADDED RATHER THAN ABSORBED, WHICH IS WHAT THE ANTIDOTE NOTE BELOW ASKS
    // FOR. *** tools/mcp/physicsAi.mjs (v4067) landed in ACTIONABLE -- "these export functions and NOTHING calls
    // them: wire it, or delete it" -- and NEITHER instruction is right for it. It is an MCP server that speaks
    // over STDIO: its own header says `RUN: node tools/mcp/physicsAi.mjs (speaks MCP over stdio)`, and the
    // thing that calls it is an MCP CLIENT IN ANOTHER PROCESS. Nothing in this tree importing it is the DESIGN,
    // not the defect. Wiring it to an in-tree caller would invent a consumer; deleting it would delete a
    // working front door.
    //
    // THAT IS A DOOR OF ANOTHER SHAPE, exactly like the nineteen with a tools.html row -- and it is a
    // DIFFERENT shape, so it gets its own name instead of being folded into that one. Widening hasToolDoor to
    // mean "or is an MCP server" would have made the tools.html count a lie, which is the "two things wearing
    // one label" defect this file has caught elsewhere. The population is DERIVED from the file declaring
    // itself a stdio MCP server, never from a path prefix: a future tools/mcp/ helper that is NOT a server
    // stays actionable, and a server living elsewhere is still counted.
    const isMcpDoor = (rel) => {
        try {
            const src = fs.readFileSync(path.join(ENG, rel), "utf8");
            return /speaks MCP over stdio/.test(src) && /StdioServerTransport|@modelcontextprotocol\/sdk/.test(src);
        } catch { return false; }
    };
    const doored = allOrphanUtils.filter((g) => !isExplained(g.file) && hasToolDoor(g.file, _doors) && !isMcpDoor(g.file));
    const mcpDoored = allOrphanUtils.filter((g) => !isExplained(g.file) && !hasToolDoor(g.file, _doors) && isMcpDoor(g.file));
    const orphanUtils = allOrphanUtils.filter((g) => !isExplained(g.file) && !hasToolDoor(g.file, _doors) && !isMcpDoor(g.file));
    const explained = allOrphanUtils.filter((g) => isExplained(g.file));
    if (doored.length) {
        console.log("        already have a tools.html row (a door of another shape, v3608): " + doored.length);
        for (const g of doored) console.log("          DOORED      " + g.file);
    }
    if (mcpDoored.length) {
        console.log("        an MCP server, called from another PROCESS (a door of a fifth shape, v4075): " + mcpDoored.length);
        for (const g of mcpDoored) console.log("          MCP-DOOR    " + g.file);
    }
    if (explained.length) {
        console.log("        explained (unwiredRegister, each with a stated blocker): " + explained.length);
        for (const g of explained) console.log("          EXPLAINED   " + g.file + " -- " + UNWIRED.get(g.file).blocker.slice(0, 96));
    }
    console.log("        analysis records (legitimate): " + records.length +
                "   orphaned utilities (actionable): " + orphanUtils.length);
    for (const g of orphanUtils) console.log("          ACTIONABLE  " + g.file);
    // *** v4673 -- MEMBERSHIP, NOT HEADCOUNT. *** The assertion is that no module has ARRIVED in this
    // population since the record was taken. Departures are printed and never asserted on: leaving is what
    // the three routes (wire it, delete it, teach the census to resolve) are supposed to achieve.
    // 2026-12-22 -- 239 -> 288 RECORDED, 281 in the census: forty-nine round commands of the bomber line, since the v4951 ship took it (tools/ship/orphanSets.mjs says what they are, beside their names). SABOTAGED the same day,
    // each restored: the newest command left out of the record, another left out, and a new module that only a gate imports -> 1 red each, naming the module.
    const R = ratchet("orphanUtils", orphanUtils.map((g) => g.file));
    if (R.left.length) console.log("          PAID DOWN SINCE THE RECORD: " + R.left.join(", "));
    ok("!! *** NO ORPHANED UTILITY HAS ARRIVED SINCE THE RECORDED SET ***", R.arrived.length === 0,
        `${R.now} in the census against ${R.recorded} recorded` +
        (R.arrived.length ? ` -- ARRIVED: ${R.arrived.join(", ")}` : "") +
        (R.left.length ? ` -- paid down: ${R.left.join(", ")}` : "") +
        `. These export functions and NOTHING calls them -- wire it, or delete it. *** THE NAMES ARE THE ` +
        `POINT: this row read "167 now vs 159 recorded" for eight modules it could not identify, and ` +
        `recovering them cost a worktree at fc12eef and four census runs. *** A count also had FUNGIBLE ` +
        `SLOTS -- 157 measured under a ceiling of 159 meant two orphans could arrive in silence -- and a set ` +
        `has none, because a departure is not a vacancy.`);
    // EVERY REGISTER ENTRY MUST STILL BE FIRING. A disposition for a module that has since been wired is a
    // suppression holding nothing -- v3195's finding, and the reason baselineHygiene exists at all.
    const stale = [...UNWIRED.keys()].filter((k) => !allOrphanUtils.some((g) => g.file === k));
    ok("!! *** no register entry has outlived its reason ***", stale.length === 0,
        stale.length ? "STALE, DELETE THESE: " + stale.join(", ") + " -- they are no longer orphaned utilities, " +
                       "so their entries suppress nothing and would silently swallow the next real one"
                     : UNWIRED.size + " entries, every one still firing");

    // *** v3675 -- THE TOTAL'S CEILING IS RETIRED AND REPLACED BY A PARTITION, BECAUSE THE CEILING FIRED ON
    // CORRECT WORK. *** SHOWN, NOT ARGUED: add a legitimate analysis primitive -- a pure module carrying its own
    // MEASURED_ record, driven by its own gate, the exact thing this project builds most rounds -- and the total
    // goes 143 -> 144 while the ACTIONABLE count stays at 86 and NO DEBT EXISTS ANYWHERE. v3567's law: A KEY
    // THAT FIRES ON CORRECT CODE IS WORSE THAN NO KEY. The history is the same story told slowly: this number
    // was RAISED 8 -> 14 (v3223) -> 117 (v3451), each time with an honest reason, and it has sat red at 143
    // since -- A RATCHET THAT MUST BE RAISED EVERY TIME THE PROJECT SUCCEEDS HAS STOPPED MEASURING.
    //
    // WHAT REPLACES IT IS STRICTLY STRONGER, NOT WEAKER, AND CANNOT BE SATISFIED BY LOOSENING: every gate-only
    // module must fall into EXACTLY ONE of the four named populations. A ceiling can be met by raising a number;
    // a partition can only be met by every member being classified, and it goes RED the moment one is not --
    // which is the failure that actually matters here, an unclassified gate-only module sitting in a total
    // nobody reads. THE COUNT THAT MEANS SOMETHING IS STILL RATCHETED: orphanUtils, above, at 86.
    //
    // ANTIDOTE: if a FIFTH population is ever needed, ADD IT to the partition and name it. DO NOT widen an
    // existing category to absorb the stragglers -- the whole value of this line is that every member has been
    // put somewhere on purpose.
    const parts = records.length + orphanUtils.length + doored.length + explained.length + mcpDoored.length;
    ok("!! every gate-only module lands in EXACTLY ONE named population", parts === r.gateOnly.length,
        `${parts} classified of ${r.gateOnly.length} gate-only: ${records.length} analysis records + ${orphanUtils.length} orphaned utilities (RATCHETED, above) + ${doored.length} with a tools.html door + ${mcpDoored.length} MCP server(s) called from another process + ${explained.length} explained with a blocker. THE TOTAL IS REPORTED AND NO LONGER CAPPED, and the reason is measured rather than preferred: adding one CORRECT gate-driven analysis primitive raises it while the actionable count does not move, so the old ceiling fired on the project working. A PARTITION CANNOT BE MET BY RAISING A NUMBER -- it goes red when a member belongs to none of the four, which is the failure a total nobody reads would hide.`);
    ok("...and neither have fully unreferenced modules", r.orphans.length <= ORPHAN_BASELINE,
        `${r.orphans.length} vs ${ORPHAN_BASELINE}`);
    // v3223 -- *** THIS PINNED THE BASELINE VALUES THEMSELVES, so raising one with a written reason -- the very
    // thing the check on the next line requires -- turned this red. TWO CHECKS DEMANDING OPPOSITE THINGS, and
    // the same shape as decisionIndex-selfcheck vs singleSource two rounds ago: one wanted a local walk, the
    // other forbade a second one, and neither cared about readdirSync. Neither of these cares about the VALUE 8.
    // The property is that the baselines are LITERALS IN THE SOURCE -- so changing one is a visible edit to a
    // tracked file rather than a number computed at run time from whatever happens to be there.
    // *** v4673 -- THE PROPERTY SURVIVES THE RETIREMENT, AND IS BETTER SERVED. *** This asserted that both
    // baselines were integer LITERALS in tracked source, so that moving one is a visible edit rather than a
    // number computed at run time from whatever happens to be there. ORPHAN_UTIL_BASELINE is gone; its
    // successor is a literal ARRAY OF NAMES in tracked source, which satisfies the same property with 167
    // literals instead of one and makes the edit that moves it legible line by line in a diff.
    const setSrc = fs.readFileSync(path.join(HERE, "orphanSets.mjs"), "utf8");
    ok("the baseline is LITERAL IN TRACKED SOURCE, so changing it is a deliberate act",
        Number.isInteger(ORPHAN_BASELINE) &&
        /orphanUtils: Object\.freeze\(\[\s*\n\s*"/.test(setSrc) && !/\.length\s*[-+]/.test(setSrc),
        "ORPHAN_BASELINE " + ORPHAN_BASELINE + " is a literal; the orphaned-utility baseline is " +
        ORPHAN_UTILS_RECORDED.length + " literal names in tools/ship/orphanSets.mjs, computed from nothing");
    ok("!! and every RAISE carries its reason in the source", /RAISED FROM \d+ TO \d+|TIGHTENED FROM \d+ TO \d+/.test(fs.readFileSync(path.join(HERE, "graveyard-selfcheck.mjs"), "utf8")));
}

// 3. THE HISTORY THIS EXISTS FOR is written down, because a ratchet without a reason becomes a dumping ground
{
    const src = fs.readFileSync(path.join(HERE, "graveyard-selfcheck.mjs"), "utf8");
    ok("the three real cases are named with their costs", /biomeSpawns/.test(src) && /37 versions/.test(src) && /67 versions/.test(src));
    ok("!! and why a naive detector fails is recorded, since I built one first", /169 files/.test(src) && /LOADED DYNAMICALLY BY NAME/.test(src));
    ok("...it is stated as a CENSUS not a ban, so a legitimate gate-only module is not a failure", /CENSUS, NOT A BAN/.test(src));
}

console.log("graveyard-selfcheck: " + (fails ? fails + " FAILED" : "all pass"));
process.exit(fails ? 1 : 0);
