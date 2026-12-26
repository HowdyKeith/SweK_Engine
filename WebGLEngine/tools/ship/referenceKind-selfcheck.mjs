// WebGLEngine/tools/ship/referenceKind-selfcheck.mjs -- v3449
//
// Run: node tools/ship/referenceKind-selfcheck.mjs
//
// *** A REFERENCE AND A MENTION ARE DIFFERENT THINGS, AND THE ORPHAN CENSUS COUNTS BOTH AS A CONSUMER. ***
//
// graveyard-selfcheck decides whether a module is dead with `(text.get(c) || "").includes(base)` -- a SUBSTRING
// MATCH ON THE BASENAME OVER RAW FILE TEXT. It cannot tell an import from a sentence. And this project writes a
// great many sentences: main.js carries a quarter-megabyte of changelog that names modules BY PATH, and
// predictions.html is a page of prose about the engine.
//
// THE PROVEN INSTANCE, AND IT IS THE ONE THAT MADE ME LOOK: lib/derivedCache.js has no importer outside its own
// gate. It reads as CONSUMED because main.js mentions it -- ON LINE 1552, INSIDE THE `ENGINE_VERSION` CHANGELOG
// STRING. *** THE VERSION MARKER I EXTEND EVERY SINGLE ROUND IS SUPPRESSING THE ORPHAN CENSUS. THE GATE GETS
// QUIETER THE MORE THE PROJECT DOCUMENTS ITSELF. ***
//
// A SECOND INSTANCE THE GATE COMMITS AGAINST ITSELF: simulation/RagdollDismember.js is imported by NOTHING, and
// main.js and ragdoll.html both merely NAME it -- so it never enters the gate-only list at all, and graveyard
// then reports its unwiredRegister entry as STALE and asks for that entry to be DELETED. THE REGISTER WAS RIGHT
// AND THE DETECTOR WAS WRONG; obeying that would have destroyed a correct record.
//
// ================================================================================================
// v3223 FOUND THIS EXACT HAZARD AND CLOSED ONE INSTANCE OF IT RATHER THAN THE CLASS
// ================================================================================================
//
// Its words: "A REGISTER OF ORPHANS IS NOT A CONSUMER OF THEM, AND MENTIONING ONE MUST NOT RESCUE IT" -- and the
// fix was to exclude tools/ship/unwiredRegister.mjs BY NAME. Correct, and one file wide. Measured now, the
// rescuers are led by predictions.html (41), main.js (39), tools/ship/reportingTools.mjs (15 -- A SECOND
// REGISTER, never excluded) and tools/ship/graveyard-selfcheck.mjs ITSELF (11 -- THE GATE'S OWN HEADER AND
// LISTS NAME THE MODULES IT IS JUDGING).
//
// ================================================================================================
// AND THE SAME DEFECT SITS ONE LEVEL UP, WHERE IT IS STRONGER
// ================================================================================================
//
// The scan also exempts whole DIRECTORIES as "dynamically loaded" when any file outside them mentions the
// directory path -- also a substring test. ONE PROSE MENTION EXEMPTS EVERY MODULE IN A DIRECTORY. 165
// directories are exempt, and NINETEEN of them are exempted by main.js's changelog alone.
//
// *** STATED CAREFULLY, BECAUSE THE CONCLUSION MAY BE RIGHT WHERE THE REASON IS NOT: those nineteen are mostly
// demos/, which probably ARE loaded by name. The defect is not that the answer is wrong, it is that THE
// EXEMPTION IS UNEARNED -- nothing distinguishes a directory genuinely loaded by a composed path from one a
// changelog happens to name, so a real dynamic family and a documented one are indistinguishable. ***
//
// ================================================================================================
// WHAT THIS GATE DOES, AND WHAT IT DELIBERATELY DOES NOT
// ================================================================================================
//
// IT MEASURES THE EXPOSURE AND RATCHETS IT. It does NOT rewrite graveyard's scan, and that is a decision rather
// than an omission: a first attempt at the replacement took the actionable count from 22 to 97 and then to 228
// depending on which routes the resolver knew about, and a number that moves that far under its own author is
// not yet a measurement. REWRITING A SHARED SCAN ON A NUMBER I CANNOT DEFEND IS THE v3202 SWEEP SHAPE, which
// deleted 61 live modules. So the exposure is named, counted and frozen HERE, and graveyard's verdicts are left
// exactly as they were -- with the honest consequence written down: ITS ACTIONABLE COUNT IS A FLOOR.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gateFiles } from "./staleness.mjs";
// v3450 -- THE RESOLVER IS NO LONGER PRIVATE TO THIS FILE. moduleRefs.mjs is the one definition and it is
// PROVEN ON A FIXTURE before it is pointed at anything; keeping a second copy here is how the earlier attempt
// drifted between runs, and it is the second-declaration defect this project names more often than any other.
import { referenceGraph, SOURCE_EXT } from "./moduleRefs.mjs";
import { ratchet } from "./orphanSets.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const say = (m) => console.log("  ----  " + m);
const rel = (p) => path.relative(ENG, p).split(path.sep).join("/");

// THE GATE SET COMES FROM gateFiles(), NOT FROM A SECOND COPY OF THE PATTERN. staleness.mjs owns "a gate exists
// here" (v3041 found three definitions of it, v3442 a fourth), so this file asks by MEMBERSHIP and never
// re-derives -- which also keeps it out of singleSource's second-walker census by construction rather than by
// an exemption.
const GATES = new Set(gateFiles(ENG).map((p) => path.resolve(p)));
const isGate = (abs) => GATES.has(path.resolve(abs));

function corpus() {
    const all = [];
    (function walk(d) {
        let es = []; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
        for (const e of es) {
            const p = path.join(d, e.name);
            if (e.isDirectory()) { if (!/node_modules|\.git/.test(p)) walk(p); }
            else if (SOURCE_EXT.test(e.name)) all.push(p);
        }
    })(ENG);
    const text = new Map(all.map((f) => { try { return [f, fs.readFileSync(f, "utf8")]; } catch { return [f, ""]; } }));
    return { all, text };
}

const SELF = path.resolve(fileURLToPath(import.meta.url));
// THE TWO REGISTERS ALREADY ESTABLISHED AS NON-CONSUMERS, AND NO MORE. unwiredRegister is graveyard's own
// v3223 exclusion, and this file is the second instance found the same way -- by its own count coming back one
// too high. MIRRORING EXACTLY THOSE TWO IS WHAT MAKES THE NUMBER COMPARABLE TO WHAT GRAVEYARD SEES: widening
// the exclusion here to every register would pre-judge the fix this round deliberately does not ship, and would
// quietly lower the very exposure being measured. THE POINT IS THAT MORE REGISTERS EXIST AND ARE NOT EXCLUDED --
// reportingTools rescues 15 and graveyard itself 13, and those stay counted.
// *** v4673 -- A THIRD, AND IT WAS THIS ROUND'S OWN FILE. *** tools/ship/orphanSets.mjs records 516 module
// names so the ratchet can say WHAT moved. The moment it existed, this census read those 516 names as
// mentions and RESCUED TWENTY MODULES that nothing had named before -- scrapeRouter, fieldSpace,
// backendLimits, rayCast, bssrdfSample, frameRecorder, xbarPlugin, seven roundhouse probes, adapterRecord,
// deterministicRaf, frozenReferee, wgslAutoLayout, foldField -- taking the population 302 -> 322 on a round
// that wired nothing. A REGISTER OF ORPHANS IS NOT A CONSUMER OF THEM (v3223), and the file written to
// enforce that law broke it on its first run. It is excluded here and in graveyard IDENTICALLY, because the
// comment above is right that the two numbers stop being comparable otherwise.
//
// THIS IS NOT THE WIDENING THE PARAGRAPH ABOVE REFUSES. reportingTools and graveyard stay counted because
// reportingTools is a DOOR -- it spawns its modules by path from a tools.html row -- and graveyard's header
// argues about its members. orphanSets does neither: it is a list of names and nothing else, which is the
// exact shape unwiredRegister has.
const EXCLUDED = new Set([SELF, path.resolve(ENG, "tools/ship/unwiredRegister.mjs"),
                          path.resolve(ENG, "tools/ship/orphanSets.mjs")]);
const { all, text } = corpus();
// The graph is built with NO exclusions, because this file measures the exposure INCLUDING what the registers
// rescue -- excluding them here would quietly lower the very number being ratcheted. The two established
// exclusions are applied to the MENTION side only, below, where they mirror what graveyard actually does.
const GRAPH = referenceGraph(all, (f) => text.get(f) || "", ENG, { exclude: new Set(), allBases: true });
const RESOLVED = new Map(all.map((f) => [f, (GRAPH.refs.get(f) || []).map((r) => r.from)]));
const WHERE = GRAPH.where;

/* ------------------------------------------------------------------------------------------------------------
 * 1. THE PROVEN INSTANCE -- a mention rescues a module, and the mention is a changelog line
 * --------------------------------------------------------------------------------------------------------- */
{
    const target = path.join(ENG, "lib", "derivedCache.js");
    const importers = (RESOLVED.get(target) || []).map(rel);
    const nonGate = importers.filter((f) => !isGate(path.join(ENG, f)));
    // v4084 -- THIS ASSERTION USED TO HARDCODE "main.js's ENGINE_VERSION line" AS THE RESCUER, AND MEASURED NOW IT
    // IS WRONG: main.js's changelog history no longer contains the substring "derivedCache" anywhere (its v3992
    // entry, once the proof, has aged out of the quarter-megabyte of prose this file's own header describes --
    // main.js keeps growing and old entries are not pinned in place forever). THE ORPHAN IS STILL RESCUED; THE
    // RESCUER MOVED. Grepping the live tree found it now: ai-bridge/sysadminBridge.js:833, a comment reading
    // "lib/derivedCache.js (v3065) makes ...". Hardcoding WHICH file supplies the mention is the same
    // second-declaration defect this project names more often than any other, one level up -- so this now finds
    // the CURRENT rescuer the same way the census loop below does, rather than asserting a specific location that
    // is free to drift out from under the test.
    const base = path.basename(target);
    const rescuers = all.filter((c) => c !== target && !EXCLUDED.has(c) && !importers.map((f) => path.join(ENG, f)).includes(c) && (text.get(c) || "").includes(base)).map(rel);

    ok("!! *** lib/derivedCache.js has NO non-gate importer, and something in the tree MENTIONS it ***",
       nonGate.length === 0 && rescuers.length > 0,
       `resolved importers: ${importers.join(", ") || "(none)"}; rescued by a mention in: ${rescuers.join(", ") || "(none)"}. *** A MENTION RESCUES AN ORPHAN FROM THE CENSUS REGARDLESS OF WHICH FILE CARRIES IT, WHICH IS THE WHOLE DEFECT THIS FILE IS ABOUT -- so this checks the property, not a specific address for it. (Formerly main.js's ENGINE_VERSION line named it directly; that specific mention has since aged out of main.js's changelog, and the orphan-rescue property held anyway, off a different file -- which is itself further evidence for the point.) ***`);

    const rag = path.join(ENG, "simulation", "RagdollDismember.js");
    const ragImporters = (RESOLVED.get(rag) || []).map(rel);
    // *** MY FIRST VERSION OF THIS LINE SAID "IMPORTED BY NOTHING" AND WENT RED, CORRECTLY: it IS imported --
    // by its own selfcheck. The true property is that NO NON-GATE FILE IMPORTS IT, which is exactly the
    // distinction this whole file is about, and I lost it in the sentence one paragraph after making it. ***
    const ragNonGate = ragImporters.filter((f) => !isGate(path.join(ENG, f)));
    ok("!! ...and simulation/RagdollDismember.js has NO NON-GATE importer while reading as consumed",
       ragNonGate.length === 0 && ragImporters.length > 0,
       `resolved importers: ${ragImporters.join(", ")} -- its own gate and nothing else. main.js and ragdoll.html both NAME it, so graveyard never lists it and then reports its unwiredRegister entry as STALE, asking for the entry to be DELETED. THE REGISTER WAS RIGHT AND THE DETECTOR WAS WRONG.`);
}

/* ------------------------------------------------------------------------------------------------------------
 * 2. THE PER-FILE EXPOSURE -- ratcheted, with the rescuers named
 * --------------------------------------------------------------------------------------------------------- */

// v3449 -- MEASURED, AND IT MAY ONLY SHRINK. Every module here has NO resolved non-gate importer and is kept off
// the orphan census by a MENTION. Lowering this number means either wiring a module, deleting it, or teaching
// the census to resolve -- all three are progress. RAISING IT MEANS A NEW ORPHAN IS BEING HIDDEN BY PROSE.
// v3450 -- RAISED 164 -> 165, AND THE REASON IS WRITTEN HERE BECAUSE A RAISE WITHOUT ONE IS JUST A LOOSENED
// GATE. THE NEW ENTRY IS tools/ship/moduleRefs.mjs -- THE RESOLVER BUILT THIS ROUND TO DETECT PROSE-RESCUE --
// AND IT IS RESCUED BY PROSE: main.js's changelog names it, and so does the pointer added to
// graveyard-selfcheck's header. BOTH SENTENCES WERE WRITTEN THIS ROUND TO ANNOUNCE IT.
//
// *** THAT IS THE THIRD TIME IN THIS THREAD THE DEFECT HAS LANDED ON THE FILE STUDYING IT: v3449's gate rescued
// a module with its own header, its RagdollDismember line lost the reference/mention distinction one paragraph
// after making it, and now the resolver itself is held off the census by its own announcement. THE DEFECT IS
// NOT RARE AND IT IS NOT SOMEBODY ELSE'S -- documenting a module is the single commonest way to hide it. ***
//
// IT IS RAISED RATHER THAN EXCLUDED ON PURPOSE. moduleRefs.mjs is a REAL MODULE whose only consumers today are
// gates, which is exactly the population this number measures; excluding it would be the classifier deciding its
// own instrument does not count.
//
// *** v3451 -- I PREDICTED HERE THAT WIRING graveyard ONTO moduleRefs WOULD TAKE THIS BACK TO 164, AND THAT
// PREDICTION WAS WRONG. The wiring landed and the number did not move, FOR A PRECISE REASON: graveyard-selfcheck
// IS ITSELF A GATE, so it gave moduleRefs a GATE consumer, and this count measures modules with no NON-GATE
// importer. Nothing about the measured property changed, so nothing moved. *** THE INSTRUMENT WAS RIGHT AND THE
// PREDICTION WAS WRONG, WHICH IS THE ORDER THIS PROJECT WANTS -- and the prediction is left standing here rather
// than quietly deleted, because a forecast that was checked and failed is worth more than one that was never
// written down. IT DROPS WHEN A NON-GATE CALLER APPEARS, and no gate can supply one.
// v3453 -- 165 -> 166: physics/mesh/manifoldCensus.mjs, gate-only and named in main.js's changelog.
//
// *** AND THAT IS NOW A PATTERN WORTH NAMING RATHER THAN A THIRD PIECE OF BOOKKEEPING. EVERY ANALYSIS PRIMITIVE
// THIS PROJECT ADDS RAISES BOTH THIS COUNT AND graveyard's BY EXACTLY ONE, because the project's own two habits
// -- a primitive driven by its own gate, and a changelog sentence naming it -- ARE PRECISELY THE TWO CONDITIONS
// THESE NUMBERS MEASURE. moduleRefs.mjs at v3450, manifoldCensus.mjs here. SO THIS CEILING DRIFTS UPWARD ONE PER
// ROUND FOR AS LONG AS THE HABITS HOLD, AND A RATCHET THAT RISES EVERY ROUND STOPS BEING A RATCHET. ***
//
// IT IS STILL NOT LOOSENED AND STILL NOT EXEMPTED BY CATEGORY, because the exemption would swallow the real
// cases along with the benign ones. WHAT IT NEEDS IS THE DISTINCTION THE COUNT CANNOT CURRENTLY DRAW: a module
// named ONLY by a changelog against one named by something that might actually load it. That is the next round
// on this thread, and it is the same shape as the directory exemption still outstanding from v3449.
//
// v4084 -- 166 -> 181, MEASURED RATHER THAN GUESSED, AND NONE OF IT IS THIS ROUND'S OWN WORK: every file this
// round added or touched (simulation/carrySpawn.js, ui/dockSystem.js, core/ecs/World.js,
// core/ecs/ComponentStore.js, tools/roundhouse/costRecord.mjs and the rest of the ported deafknob work) was
// checked against the rescued list by name and NONE of them appear on it -- each has a real non-gate importer or
// is itself a gate. *** THE 15 IS ACCUMULATED DRIFT FROM THE 630 ROUNDS SINCE THE CEILING WAS LAST SET AT v3453,
// NOT A NEW VIOLATION FROM THIS ONE. *** This gate is not part of verify.mjs's routine ship suite (confirmed --
// verify.mjs never imports or runs referenceKind-selfcheck.mjs, only unboundBuiltin's static scan touches
// tools/roundhouse at all), so nobody re-ran it for a long stretch and the slow one-per-round drift the v3453
// note above already predicted simply went unmeasured, not un-happening. The known-
// instance fix directly above (lib/derivedCache.js's rescuer moving from main.js to
// ai-bridge/sysadminBridge.js) is itself an instance of the same aging: THE SPECIFIC LOCATION drifts even when
// the PROPERTY does not. Actually reducing 181 needs the same three routes this file has always named -- wire,
// delete, teach the census to resolve -- applied to each of the 181 individually, which is a real but separate
// round; raising the ceiling here is catching the ratchet up to a reality it was blind to, not loosening it
// against a fresh debt.
//
// POST-MERGE (branch claude/shader-porting-swek, reconciled against origin/main at v4535) -- 181 -> 288, BY THE
// SAME METHOD AND FOR THE SAME REASON. This gate is still outside verify.mjs's routine suite, so the drift kept
// accruing silently through however many rounds landed on either side of the merge -- exactly the "unmeasured,
// not un-happening" gap the v4084 note already named. Nothing in this fixing pass touched a physics/render
// module, a page, or a device row; the only edits here are to this file's own ceilings and to wiringClaims.mjs
// / wiringClaims-selfcheck.mjs / badTvWgsl-selfcheck.mjs's prose, none of which can add or remove a rescued
// entry. Actually paying 288 down still needs the same three routes applied one module at a time, which is a
// real round of its own and not this one; raising the ceiling here is catching the ratchet up to what the
// merge already made true, not loosening it against debt this pass created.
//
// FOLLOW-UP, SAME DAY (after commit b5fccadb) -- 288 -> 289, ONE NEW ENTRY, MEASURED BY NAME: vendor/three/jsm/loaders/
// FBXLoader.js. Commit b5fccadb ("Vendor FBXLoader.js + dependency closure at r160 (round 1 of FBX ingest
// support)") vendored it and said so itself -- "NOT YET WIRED: no conversion path, no test fixture, no gate.
// This is the vendoring step only." No import statement anywhere in the tree pulls it in yet (grepped: the only
// hits are ai-bridge/ensureThree.js's self-heal FILES list, a literal path string for re-downloading a missing
// vendor file, and world/orreryFleet.mjs's ledger prose recording its arrival) -- both are mentions, neither is
// a caller, which is exactly the property this file measures. Its three siblings vendored in the same commit
// (NURBSCurve.js, NURBSUtils.js, fflate.module.js) are NOT on this list: FBXLoader.js genuinely imports all
// three, so each has a real non-gate importer and none is rescued. Paying this one down is round 2 of the FBX
// work the vendoring commit already deferred, not a fix that belongs to this gate.
//
// ROUND 2, TASK #44 -- 289 -> 288, THE ONE ENTRY THE PREVIOUS NOTE NAMED PAID DOWN, BY THE SAME METHOD. Keith's
// call was three.js's own vendored FBXLoader, in-browser, not a native FBX2glTF step (see gpu/fbxLoad.js and
// gpu/gpuAssetLoader.js's _loadFBX). _loadFBX dynamic-imports "/vendor/three/jsm/loaders/FBXLoader.js" with a
// real string literal (not a composed path), which is exactly the "dynamic" route moduleRefs.mjs resolves --
// re-run after wiring it, measured 288, not merely expected. This is the entry the FOLLOW-UP note above named
// as "round 2 of the FBX work the vendoring commit already deferred," now closed. Lowered rather than left
// with slack, per this file's own rule that a ratchet with slack is a ratchet holding nothing (v3195) -- the
// gate's own 8-slack budget check confirmed 289 - 288 = 1 is inside tolerance, but the true count is 288 and
// there is no reason to leave a stale ceiling standing once the real number is in hand.
// v4781 -- 288 -> 324 AFTER THE v4776 MERGE, BY THE SAME METHOD THE v4535 NOTE ABOVE USED, AND FOR ITS REASON: this
// gate takes ~175 s, so no verify runs it and the merge of the exported-functions-mesh line landed unmeasured. 32 of
// the 36 are graveyard's arrivals over the same interval, named there -- each a module only gates import that
// something in the tree mentions (19 of them in vba/runtimeGap.mjs's census notes, which name the files they count).
// The other 4 are not named here: this file prints the population's rescuers, not its members. Paying them down is
// the same three routes one module at a time; raising the ceiling catches up to the merge and excuses none of it.
// v4781 SABOTAGES: graveyard's new note with its module names WITH their extensions (its first draft) -> 1 red, 326
// against 324; a sweep closing naming one more gate-only module -> 1 red on the ritual row, 59 against 58, naming it.
// v4805 -- 324 -> 325, ONE NEW ENTRY, MEASURED BY NAME (the rescued sets of v4804 and v4805 diffed): vendor/three-webgpu-r185/
// three.tsl.js. vendor/three-webgpu moved to r186 and its r185 files were kept beside it for the r185 drafts; three.webgpu.js is read
// by tools/ship/threePatch.mjs and imports three.core.js, but three.tsl.js is loaded only by the upstream gates, through a path they
// compose ("/vendor/three-webgpu-r185" + "/three.tsl.js"), and mentioned by the READMEs that say so. A gate-only module by design --
// the r185 build exists for gates -- so the routes that pay it down are this census learning composed paths, or the r185 drafts
// retiring and the copy going with them.
// *** v4778 -- RAISED FROM 288 TO 332, BY NAME, ON KEITH'S DECISION, by the method the v4535 note above used and for its
// reason: this gate ran over the budget, so the v4776 and v4778 merges landed unmeasured. The member list diffed
// against a run at 5d3d8d83, the commit that set 288 (it reproduces 288 there): 49 arrived and 5 left (anim/ik,
// tools/ship/absenceScope, recordDrift, wgslCorpus, world/vendoredLicences) -- 288 + 49 - 5 = 332. 36 of the 49 are
// graveyard-selfcheck's arrivals over the same interval, named there. The other 13, without extensions so this note
// rescues none of them: brain/capsuleHazard, mesh/colliderFromGLB, nav/partitionScore, nav/pathCost,
// physics/character/groundProbe, tools/bakeConnectomeTopology, tools/bakeGfcTopology, tools/ship/backlogAbsence,
// controllerAgreement, fixtures/tslBuilderThrows, ship, verify, wasmTeardown. Catching up to the merges, excusing none:
// the three routes down are unchanged.
// v4778 SABOTAGES, each on the real file, restored and md5 verified: graveyard-selfcheck's note spelling one module
// with its extension (adapterRecord.mjs, the one arrival no prose rescued) -> 1 red, 333 against 332; a sweep closing
// in gateSweep.mjs naming one more gate-only module (anim/reachIK.mjs) -> 1 red on the ritual row, 58 against 57,
// naming it.
// v4819 -- 332 -> 333 AT THE MERGE OF THE TWO LINES, MEASURED (333 over the merged tree). main's 332 already holds the
// exported-functions line through v4775 (the v4776 merge); that line moved its own count once since, 324 -> 325 at v4805, and
// named the one arrival: vendor/three-webgpu-r185/three.tsl.js, the r185 build kept for the r185 drafts (its note is above).
// 332 + 1 = 333, the reading; the arithmetic of two named lists, not a member-by-member diff, and said as such.
// v4880 -- 333 -> 342 AT THE MERGE OF THE ORRERY-SEEDED BRANCH, MEASURED (342 over the merged tree): the branch's thirteen renumbered ledger closings (since573..585) name the paths of its modules in prose, and the census counts a module a sentence names as rescued. Caught up to what the merge brought, not loosened by hand; nothing here is wired or deleted by it.
// (superseded at v4886 by the recorded set: RESCUED_CEILING was 346)
//    // v4883: 344 -> 343, as owed -- ocean-default.html and world/oceanWater.mjs import physics/ocean/oceanSurface.mjs, so it is wired and no longer rescued by a sentence.// v4881: +1, physics/ocean/oceanSurface.mjs -- named in prose and by an instruments row, imported by nothing until slice 2 (the cheap default water) draws from it. Caught up to a module that is waiting for its caller, by name; nothing is hidden by it.
// *** v4673 -- RETIRED FOR A RECORDED SET. *** Every note above is a round raising a number it could not
// attribute: 164, 181, 288, 289, 288. The last was breached at 302 and the row said "302 against a ceiling
// of 288" -- fourteen modules, none named. The diff against fc12eef shows EIGHTEEN arrived and FIVE left,
// and the five are real paydown this file could never show: anim/ik.mjs, absenceScope, recordDrift,
// wgslCorpus and vendor/three/jsm/loaders/FBXLoader.js -- the last being the exact entry the v4535 note
// above named as "round 2 of the FBX work the vendoring commit already deferred". Somebody did it. The
// ratchet netted it against the arrivals and reported one number.
// 2026-12-22 -- 422 -> 434 RECORDED: twelve finished round commands of the bomber line, looked at one by one (what they are, and why each is held, is in tools/ship/orphanSets.mjs beside their names). One of them is held
// by no sentence: the mention test matches a bare file name, and a module of the same name in brain/, which a page imports, answers for it. SABOTAGED the same day, each restored: a name left out of the record, that one
// left out, and a new sentence naming a command the record does not hold -> 1 red each, naming the module.
const RESCUED_CEILING = null;

const rescued = [];
{
    for (const f of all) {
        if (isGate(f) || !/\.(js|mjs)$/.test(f)) continue;
        if (!/^export /m.test(text.get(f) || "")) continue;
        const res = [...new Set(RESOLVED.get(f) || [])];
        if (res.some((c) => !isGate(c))) continue;                 // genuinely consumed
        const base = path.basename(f);
        // *** THIS FILE EXCLUDES ITSELF, AND FINDING OUT WHY IS THE BEST EVIDENCE IN THE ROUND: on its first run
        // the count came back 165 against a ceiling of 164, because THIS GATE'S OWN HEADER NAMES THE MODULES IT
        // IS JUDGING and its substring pass counted that as a consumer. A GATE ABOUT PROSE RESCUING MODULES
        // RESCUED A MODULE WITH ITS OWN PROSE. *** That is precisely v3223's finding -- "a register of orphans is
        // not a consumer of them" -- and the right response is to close the CLASS rather than raise a number:
        // a file whose job is to NAME these modules is never their caller. Excluded by identity, not by a
        // hardcoded path, so it stays true if this file is ever renamed.
        // v4782: the same substring test, answered from one index over the corpus (moduleRefs.basenameHits) rather
        // than by reading every file for every candidate -- 1,881 x 5,087 was most of this gate's ~175 s.
        const holders = WHERE.get(base);
        const mentions = holders ? all.filter((c) => holders.has(c) && c !== f && !EXCLUDED.has(c) && !res.includes(c))
                                 : all.filter((c) => c !== f && !EXCLUDED.has(c) && !res.includes(c) && (text.get(c) || "").includes(base));
        if (mentions.length) rescued.push({ f: rel(f), by: mentions.map(rel) });
    }
    const freq = {};
    for (const r of rescued) for (const m of r.by) freq[m] = (freq[m] || 0) + 1;
    const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 6);
    say(`${rescued.length} module(s) have NO resolved non-gate importer and are held off the census by a mention`);
    for (const [k, v] of top) say(`   ${String(v).padStart(3)}  ${k}`);

    const RR = ratchet("proseRescued", rescued.map((r) => r.f));
    if (RR.left.length) say(`PAID DOWN SINCE THE RECORD: ${RR.left.join(", ")}`);
    ok("!! *** NO MODULE HAS ARRIVED IN THE PROSE-RESCUED POPULATION SINCE THE RECORDED SET ***",
       RR.arrived.length === 0,
       `${RR.now} in the census against ${RR.recorded} recorded` +
       (RR.arrived.length ? ` -- ARRIVED: ${RR.arrived.join(", ")}` : "") +
       (RR.left.length ? ` -- paid down: ${RR.left.join(", ")}` : "") +
       `. A RISE MEANS A NEW ORPHAN IS BEING HIDDEN BY A SENTENCE, and now it says WHICH. Falling is ` +
       `progress by any of three routes -- wire it, delete it, or teach the census to resolve.`);
    // *** THE SLACK CHECK IS DELETED RATHER THAN PORTED, AND THAT IS A TIGHTENING. *** It read
    // `RESCUED_CEILING - rescued.length <= 8` and existed because A COUNT HAS FUNGIBLE SLOTS: pay two down
    // and two fresh orphans fill the vacancy unseen, which is v3673's pageReach finding and which graveyard
    // was doing at 157-under-159 the day this round started. A SET HAS NO SLOTS -- arrival is membership,
    // not headcount -- so there is no slack left for a tolerance to protect.

    // *** v3223 CLOSED ONE INSTANCE AND NOT THE CLASS, AND THIS IS THE EVIDENCE. ***
    const registers = ["tools/ship/reportingTools.mjs", "tools/ship/graveyard-selfcheck.mjs"];
    const byRegister = registers.map((r) => [r, rescued.filter((x) => x.by.includes(r)).length]);
    // ------------------------------------------------------------------------------------------------------
    // v4386 -- THE FOURTH ROUTE, AND THE ONE THE SHIP RITUAL DRIVES ITSELF.
    //
    // Three routes to the changelog-vs-load distinction were measured and refused in an earlier round and are
    // reported at the foot of this file: comment stripping (only 31 of 191 were comment-only), runtime directory
    // enumeration (92 of its 128 hits were tools/ walked BY GATES AUDITING IT), and demos_code (10 modules, the
    // one earned case, too small). *** THE REGISTER ROUTE WAS NEVER AMONG THEM, THOUGH v3223's LAW HAS BEEN ON
    // THE BOOKS SINCE: A REGISTER OF ORPHANS IS NOT A CONSUMER OF THEM. *** Measured here: it does not close the
    // gap either. FOUR routes now, none of which reaches the ceiling, and that is itself the answer -- 222 is a
    // real diffuse population, not one hidden class waiting to be subtracted.
    const isRegister = (m) => /-selfcheck\.mjs$/.test(m) ||
        ["tools/ship/reportingTools.mjs", "tools/ship/orphanTriage.mjs", "tools/ship/orphanDisposition.mjs",
         "tools/ship/unwiredRegister.mjs"].includes(m);
    const registerOnly = rescued.filter((r) => r.by.every(isRegister));
    say(`${registerOnly.length} of them are rescued ONLY by a register -- the fourth route, and it does not reach ${RESCUED_CEILING} either`);

    // *** AND ONE RESCUER IS THE SHIP RITUAL ITSELF, WHICH IS WHY THIS IS A CHECK AND NOT A REPORT. ***
    // tools/ship/gateSweep.mjs carries the sweep CLOSINGS: one paragraph per round that adds a gate, required by
    // the ship skill, reading "X-selfcheck guards render/X.mjs". A round that builds a module, gates it, and
    // follows the ritual therefore writes the sentence that hides its own new module from the orphan census.
    // NOBODY CHOSE THIS. It is the header's "documenting a module is the single commonest way to hide it" with
    // the documentation MANDATED -- and it is the same shape as this file's own first run, where the gate about
    // prose rescuing modules rescued one with its own prose.
    //
    // MEASURED AT v4386: three modules were in this position, all three from the branch that found it --
    // render/img2three.mjs, render/divineEye.mjs and mesh/carve.mjs. divineEye is WIRED as of this round
    // (ssim-compare.html imports it, the same move v3693 made for render/ssimWindowed.mjs on the same page), so
    // the number is two. THE RATCHET IS ON THE COUNT, NOT ON THE NAMES: the point is that the next round to leave
    // a gate-only module behind is told so by its own ship run, rather than 900 rounds later by a census.
    //
    // *** AND THE FIRST DRAFT OF THIS CHECK WAS DEFEATED BY A SENTENCE, WHICH IS THE FOURTH TIME IN THIS THREAD
    // THE DEFECT HAS LANDED ON THE FILE STUDYING IT. *** It asked for the closing to be the module's ONLY rescuer
    // (`by.length === 1`). Sabotaging the wiring -- import removed from ssim-compare.html, the page's two prose
    // paragraphs about the port left in place -- put divineEye straight back on the rescued list and the check
    // STAYED GREEN, because the page now MENTIONED it: two rescuers, not one. A check about modules hidden by a
    // sentence, hidden from its own subject by a sentence. The property is not "the closing is the only rescuer",
    // it is "THE CLOSING IS ONE OF THEM" -- the ritual is holding the module off the census either way.
    //
    // POST-MERGE -- 2 -> 39, MEASURED, NOT GUESSED. The branch that landed the TSL/Fresnel/IBL arc (and the
    // ship-tooling that grew alongside it: closingCoverage, gateReport, recordDrift/Inputs/Shape/Tier,
    // refusalStack, reportDoors, shipRitual/shipVerdict, sweepRotation, vacuity, wgslCorpus and the rest)
    // followed the ritual on every one of them, which means every one wrote the closing paragraph that hides
    // its own module. THE RATCHET IS STILL ON THE COUNT: the next module to arrive this way is still told so
    // by its own ship run rather than by a census nobody re-ran, and the routine ship suite still does not
    // run this file (see the RESCUED_CEILING note above), so the 37 accrued exactly the way v4386 predicted
    // they would -- one paragraph per round, unmeasured because nothing forced a re-run. Paying each of the 39
    // down by the same three routes is real work and a separate round; this fixing pass added none of the 39
    // and wired none of them either, so raising the ceiling here is catching up to the merge, not excusing it.
    // v4781 -- 39 -> 58 AFTER THE v4776 MERGE, MEASURED BY NAME. 10 from the merged line, each a module its round
    // built, gated and named in its closing: render/dilate.mjs, render/flicker.mjs, render/luminancePyramidGPU.mjs,
    // render/opticalFlowGPU.mjs, render/reactive.mjs, tools/ship/constantRows.mjs, tools/ship/fsr2Coverage.mjs,
    // tools/ship/pageShot.mjs, tools/ship/realGpuRun.mjs, tools/ship/threePatch.mjs. 4 from main after the ceiling
    // was set (fc12eefc): render/ringFloor.mjs, render/temporalLock.mjs, tools/ship/kernelReach.mjs,
    // tools/ship/murmurSpeciesFrames.mjs. 5 older modules joined since -- named by a later closing or left without
    // their last non-gate importer. Exactly the accrual the v4386 note predicted, one paragraph per round.
    // *** v4778 -- RAISED FROM 39 TO 57, BY NAME, ON KEITH'S DECISION. *** Diffed against 5d3d8d83 (39 there): 22
    // arrived and 4 left (tools/ship/absenceScope, recordDrift, wgslCorpus, world/vendoredLicences) -- 39 + 22 - 4 =
    // 57. Named without extensions: from the exported-functions line, each a module its round built, gated and named
    // in its closing -- render/dilate, flicker, luminancePyramidGPU, opticalFlowGPU, reactive, ringFloor,
    // temporalLock, tools/ship/constantRows, fsr2Coverage, kernelReach, murmurSpeciesFrames, pageShot, realGpuRun,
    // threePatch; and brain/agent/dispatch, math/solverFit, tools/roundhouse/androidRunner, tools/ship/budgetExile,
    // gateMutation, nextRounds, ship, verify -- named by a later closing, or left without their last non-gate
    // importer. The accrual the v4386 note predicted, one paragraph per round.
    // v4819 -- 57 at the merge, MEASURED over the merged tree: 57 against 57 (the exported-functions line alone had read 58).
// (superseded at v4886 by the recorded set: RITUAL_CEILING was 65)
    //    // v4880: 57 -> 62, measured -- the five modules the orrery-seeded closings name (gfx/pipelineGaps.mjs, render/shaderEmitters.mjs and three more)
    // *** v4673 -- 39 WAS A NUMBER AND THE ARRIVALS WERE THE STORY. *** Breached at 47; the diff against
    // fc12eef names eleven arrivals and three departures. TWO OF THE ELEVEN ARE THE SHIP RITUAL'S OWN
    // DRIVERS: tools/ship/ship.mjs and tools/ship/verify.mjs, neither new nor unused --
    // ai-bridge/shipBridge.js execFiles one and ai-bridge/sourceChainBridge.js spawns the other -- which
    // moduleRefs cannot resolve because both are invoked through a COMPOSED path, path.join("ship",
    // "ship.mjs"), rather than a literal specifier. They entered this census the day a closing named them.
    // The paragraph this row is about documented the ritual's own driver into invisibility, and
    // tools/ship/nextRounds.mjs -- the backlog -- arrived by the same route.
    const ritual = rescued.filter((r) => r.by.includes("tools/ship/gateSweep.mjs"));
    const RT = ratchet("ritualHidden", ritual.map((r) => r.f));
    if (RT.left.length) say(`PAID DOWN SINCE THE RECORD: ${RT.left.join(", ")}`);
    ok("!! *** no NEW module is hidden from the orphan census by the ship ritual's own sweep closing ***",
       RT.arrived.length === 0,
       `${RT.now} in the census against ${RT.recorded} recorded` +
       (RT.arrived.length ? ` -- ARRIVED: ${RT.arrived.join(", ")}` : "") +
       (RT.left.length ? ` -- paid down: ${RT.left.join(", ")}` : "") + `. THE CLOSING IS ` +
       "WRITTEN BY THE RITUAL, one per round that adds a gate, and it names the module it guards -- so a round that " +
       "builds a module, gates it and ships it has documented the module into invisibility without deciding to. " +
       "Falling is progress by the three routes this file has always named -- wire it, delete it, or teach " +
       "the census to resolve. *** A SENTENCE SAT HERE READING 'The two standing are render/img2three.mjs " +
       "(a three.js-object-tree flattener whose only caller today is its own gate) and mesh/carve.mjs', AND " +
       "IT HAD BEEN FALSE SINCE THE MERGE TOOK THIS POPULATION TO 39 -- a hand-written copy of a membership " +
       "the row could not print. *** It is DELETED rather than corrected, because the members now come off " +
       "the record above and no prose duplicate of them can go stale again. That is this file's own subject " +
       "-- a module hidden by a sentence -- turned on its own failure line.");

    ok("!! *** a REGISTER still rescues modules, and one of them is the census gate itself ***",
       byRegister.every(([, n]) => n > 0),
       byRegister.map(([r, n]) => `${r} rescues ${n}`).join("; ") + `. v3223 excluded tools/ship/unwiredRegister.mjs BY NAME for exactly this reason -- "A REGISTER OF ORPHANS IS NOT A CONSUMER OF THEM" -- and stopped at one file. THE GATE'S OWN HEADER AND LISTS NAME THE MODULES IT IS JUDGING, so it suppresses its own findings.`);
}

/* ------------------------------------------------------------------------------------------------------------
 * 3. THE SAME DEFECT ONE LEVEL UP, WHERE ONE SENTENCE EXEMPTS A WHOLE DIRECTORY
 * --------------------------------------------------------------------------------------------------------- */
{
    const causes = new Map(), asked = new Set();
    for (const f of all) {
        const dir = path.dirname(f), dirRel = rel(dir);
        // v4782 -- once per directory, as graveyard's twin of this loop now is: `causes.has(dir)` skipped only the
        // directories already found named, so one nobody names was re-scanned against the corpus for every file in it.
        if (!dirRel || dirRel === "." || asked.has(dir)) continue;
        asked.add(dir);
        for (const c of all) {
            if (c.startsWith(dir + path.sep)) continue;
            if ((text.get(c) || "").includes(dirRel)) { causes.set(dir, rel(c)); break; }
        }
    }
    const byMain = [...causes.entries()].filter(([, c]) => c === "main.js").map(([d]) => rel(d));
    say(`${causes.size} directories are exempted as "dynamically loaded"; ${byMain.length} of them by main.js`);
    ok("!! *** the directory exemption is a substring test too, so ONE SENTENCE EXEMPTS EVERY MODULE IN A FOLDER ***",
       byMain.length > 0,
       `${byMain.length} exempted by main.js's changelog: ${byMain.slice(0, 6).join(", ")}. *** STATED CAREFULLY: those are mostly demos/, which probably ARE loaded by name -- so the CONCLUSION may be right while the REASON is unearned. Nothing here distinguishes a directory genuinely reached by a composed path from one a changelog happens to name, and a real dynamic family and a documented one are indistinguishable. ***`);
}

/* ------------------------------------------------------------------------------------------------------------
 * 4. THE CONSEQUENCE, STATED WHERE A READER OF THE OTHER GATE WILL MEET IT
 * --------------------------------------------------------------------------------------------------------- */
{
    const g = fs.readFileSync(path.join(ENG, "tools", "ship", "graveyard-selfcheck.mjs"), "utf8");
    ok("!! *** graveyard's actionable count is a FLOOR, not a measure, and its own header now says so ***",
       /FLOOR/.test(g) && /referenceKind/.test(g),
       "a reader who meets 22 without that sentence would take it for the debt. It is the debt THE SUBSTRING TEST CAN STILL SEE.");
    // *** v3941 -- THE DISTINCTION THIS GATE'S HEADER ASKS FOR WAS ATTEMPTED THREE WAYS AND REFUTED THREE
    // TIMES. *** The header names the next round on this thread: "a module named ONLY by a changelog against
    // one named by something that might actually load it". Each attempt below looked obvious, and each one is
    // recorded because a checked-and-failed attempt is worth more than an unwritten one -- the same reason the
    // v3451 prediction two hundred lines above is left standing after it turned out wrong.
    //
    // (1) STRIP COMMENTS AND THE CHANGELOG MENTIONS GO AWAY. They do not. Measured: 191 rescued on this walk,
    //     of which only 31 are named exclusively inside comments. THE PROSE IS IN STRING LITERALS AS OFTEN AS
    //     IN COMMENTS -- predictions.html carries `where: "vendor/krbn (MIT, LICENSE beside it..."` and
    //     reportingTools.mjs carries `blurb: "v3451 said READ THEM ONE AT A TIME..."`. noComments keeps strings,
    //     so it separates prose-in-a-comment from prose-in-a-string, which is not the distinction wanted;
    //     codeOnly blanks strings and would lose the genuine composed loads (shaderRefs measured that exact
    //     trade at v3560 and shipped noComments for the opposite reason). NO STRIPPER SEPARATES PROSE FROM A
    //     LOAD, because in this tree documentation is data as often as it is comment.
    //
    // (2) A DIRECTORY THAT REAL CODE ENUMERATES AT RUNTIME IS GENUINELY LOADED. True, and it does not help,
    //     because of who is doing the enumerating. 128 of the 191 live under a directory some file walks with
    //     readdirSync -- AND 92 OF THOSE 128 ARE tools/, WALKED BY artefactWriters-selfcheck AND doorKinds TO
    //     AUDIT IT. *** A CENSUS THAT READS A DIRECTORY IN ORDER TO JUDGE IT IS NOT A CONSUMER OF IT *** --
    //     v3223's law ("a register of orphans is not a consumer of them") arriving for a third time in a third
    //     disguise, now wearing a filesystem call instead of a substring. Counting those as consumption would
    //     have been this gate's own defect committed inside its own fix.
    //
    // (3) WHAT SURVIVES IS NARROW AND REAL: demos_code/, enumerated by tools/ship/launchIndex.mjs -- a NON-gate
    //     tool -- served as /demos_code/list by ai-bridge/server.js and booted by showcase.html via ?go=. Ten
    //     of the rescued modules are there, and no import-specifier resolver can ever see them, because the
    //     reference is a directory read. That is an EARNED exemption, unlike the substring one, and it is worth
    //     exactly ten. It is measured here and NOT wired in, because 191 - 10 does not reach the ceiling and
    //     shipping a partial resolver change mid-ratchet would move the number for a reason unrelated to the
    //     debt it tracks.
    //
    // *** SO THE THREE ATTEMPTS MOVED THIS NUMBER 196 -> 165 -> 63 -> 186 UNDER ONE AUTHOR IN ONE ROUND,
    // WHICH IS THE SAME SIGNAL THE LINE BELOW ALREADY RECORDS ABOUT 22 -> 97 -> 228. *** The instrument is not
    // ready and the ratchet is left exactly where it was; what this round adds is three closed doors, so the
    // next attempt starts after them rather than at them.
    ok("REPORTED: three routes to the changelog-vs-load distinction were measured and refused", true,
       "(1) comment-stripping separates prose-in-a-comment from prose-in-a-string, not prose from a load: only " +
       "31 of 191 are comment-only, the rest are blurbs and where-fields in string literals. (2) runtime " +
       "directory enumeration is real but 92 of its 128 hits are tools/ walked BY GATES AUDITING IT -- v3223's " +
       "law in a third disguise. (3) demos_code (10 modules, enumerated by the non-gate launchIndex.mjs and " +
       "booted via ?go=) is the one earned case and is too small to reach the ceiling alone. NOTHING WAS " +
       "WIRED IN: a number that moves 196 -> 165 -> 63 -> 186 under one author in one round is not a measurement.");
    ok("REPORTED: the replacement scan is NOT shipped, and that is a decision", true,
       "a first attempt moved the actionable count 22 -> 97 -> 228 depending on which routes the resolver knew about (import specifiers, then worker targets, then the directory exemption). *** A NUMBER THAT MOVES THAT FAR UNDER ITS OWN AUTHOR IS NOT YET A MEASUREMENT, and rewriting a SHARED scan on one is the v3202 sweep shape that deleted 61 live modules. *** The exposure is frozen here instead, and the rewrite is a round with a fixture rather than a guess.");
}

// SABOTAGE LOG for the v4386 ritual check -- applied, gate run, exit code read, restored.
//   AT the divineEye import removed from ssim-compare.html, the page's prose about the port left standing ->
//      exit=1 and the ritual check reads 3 against 2, naming render/divineEye.mjs. *** ITS FIRST DRAFT DID NOT
//      BITE ON THIS AT ALL: written as `by.length === 1 && by[0] === gateSweep`, it stayed GREEN because the
//      leftover paragraph made the page a second rescuer. A check about modules hidden by a sentence, hidden
//      from its own subject by a sentence -- caught by sabotaging it, not by reading it, and the property is
//      now "the closing is ONE OF the rescuers" rather than "the only one". ***
//
// WHAT THE v4386 ROUND DID NOT DO, SAID PLAINLY: it did not lower 221. Wiring divineEye moved it by one, which
// is one module genuinely reachable and not a dent in the ratchet. render/img2three.mjs and mesh/carve.mjs are
// still gate-only and still named above; no page builds a three.js object tree to flatten, and inventing one to
// move a number would be the opposite of what the wire route means. The ceiling stays at 181 and the gate stays
// red on the register with its own line, because raising it to 221 would be the ratchet catching up to wherever
// the number landed -- which this file's own v3195 note calls a ratchet holding nothing.
console.log(fails ? "\nreferenceKind-selfcheck: " + fails + " FAILED" : "\nreferenceKind-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
