// WebGLEngine/tools/ship/flyChainFast-selfcheck.mjs -- THE GATE OF brain/flyChainFast.mjs (the chain run three times in one page: reference, fast model, reference) and tools/ship/flyChainFast.mjs (registered first:
// brain/FLY_ENGINE_VIEW_WIP.md section 49, committed at 001e985c8 before either existed).
//
//   node tools/ship/flyChainFast-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants and bounds against the register's own table and against 47.6's printed numbers; the swept files this round stands on, by md5 (brain/flyChain.mjs, tools/ship/flyChain.mjs,
// brain/flyModelFast.mjs: this round does not edit them); asFlights and compareRuns; runTriple on a scripted chain (the order of the three runs, which pieces each gets, what comes back, what is compared with what) and
// on the real chain loops over a scripted frame module and a VIRTUAL clock; pairedOf; every forecast row at its edges; the report; the command (options, the refusal of --eyemap, every exit, the page's argument, what this
// side grades -- the FAST page's values through the REFERENCE model in node) through a scripted page runner; the page script's text; and, where a browser with WebGPU exists, a SMALL real run of the command (cube 32,
// 12 frames: not the registered experiment, which is the command's own run at --size 256, read once, committed unread first). Row F15 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read. Before the gate I ran the command once at --size 32 --frames 12 --warmup 2 with every number and forecast row masked
// (grep -v the `----` and FASTCHAIN_JSON lines): exit 0, 32 report lines, nothing on stderr. I had seen no number of the fast chain before this gate's real run, and the real run prints F1 to F4 for the try-out (read
// by me once there: said in the register's 49.1).
//
// SABOTAGE LOG. 524 mutants, each applied to a scratch copy of one file with the gate stopped at its first FAIL row, and the file restored md5-equal after every part: 116 of tools/ship/flyChainFast.mjs (the
// command: options, the refusal of --eyemap, the page script, the run, the exit codes, the note) and 408 of brain/flyChainFast.mjs (the registered constants, compareRuns, runTriple, pairedOf, the 14 forecast
// rows and their texts and details, the clock row, the report). THE FIRST SWEEP, against this gate at 168 rows, LEFT 63 MUTANTS GREEN (15 command, 48 module). That was the finding and it is why this gate has
// 25 more rows (168 to 193): the green ones were (1) statistics every fixture made equal, so a median read as a p90, a max or a min did not show (F501 F502 F1204 Q14 Q18 Q28); (2) report and detail text with
// two numbers or two places that were equal in the fixture, so swapping them did not show (M04 M18 M32 M39 M40 M41 M44 M52 F110 F204 F314 F315 F506 F605 F1314 F1412, and the F11 mean read as R3's alone, F1103);
// (3) guards for a page or a run that lacks a part (C24 C25 C26 W04 W06 W09 W10 W11 W12 W13 W14 W15 M53 M54 M55) -- no fixture lacked one; (4) the tolerance's own edge and readings that are not finite numbers
// (E04 E05 E08 E09 G02); (5) an empty environment's pieces (R05); and in the command (6) the page script's offscreen flag, the default units (right side, not left), the hearing and the size as the PAGE says
// them, every fallback in the skipped and failed reasons, a page that says not-ok or has no run or no cone, a page that does not say whether its adapter is software, and the NOTE line printed for an empty
// list (PS22 RN05 RN36 RN37 RN13 RN14 RN16 RN17 RN22 RN34 MN22). Those 63 were re-run against the 193-row gate: 55 WENT RED BY NAME, 8 STAY GREEN and are declared unobservable, each with its reason:
//   PS17  `catch (e) { throw e; } finally` is try/finally in the language: the same behaviour.        PS27  a declared and unused `zz = 0`.
//   MN04  mapArg is `--eyemap` or starts with `--eyemap=`, so `split("=")[0]` is `--eyemap` in both: the same text.
//   MN26  `r.rerun &&` before the angle note: gradeOnNode always sets `rerun` on this path and the command has no injection point for it, so the guard cannot be reached (it copies the chain command's line).
//   F103 and W17  two guards of the same condition (`has`): nA() answers { equal: false } when `has` is false and F1's held and detail are both guarded as well, so each alone changes nothing; the pair removed
//         TOGETHER goes red (run as X01: the gate ended in an uncaught exception at a page with no comparisons).
//   F1308  `Number.isFinite(x) &&` in near(): NaN and plus or minus Infinity fail |x - ref| / ref <= 0.25 anyway.        R40  `models` starts as {} and every one of the three names is written before it is returned.
// Not mutated: the gate's own helpers and fixtures (world(), named(), scriptedKit(), runOfFlights(), good()), nor section 12 (the registered experiment, on a hardware adapter only) and section 13 (the clock).
"use strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyChainFast.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
// BEFORE the command is imported: it must run only as the entry point (a command that ran on import would start a real page from inside this gate).
{
    const cmdText = fs.readFileSync(CMD, "utf8");
    if (!/\nconst isMain = process\.argv\[1\] && import\.meta\.url === pathToFileURL\(process\.argv\[1\]\)\.href;\nif \(isMain\) exitCleanly\(await main\(process\.argv\.slice\(2\), \{ out: \(l\) => console\.log\(l\), err: \(l\) => console\.error\(l\) \}\)\);/.test(cmdText)) {
        finished = true; console.log("  FAIL  the command runs only as the entry point: `const isMain = ...` and `if (isMain) exitCleanly(await main(process.argv.slice(2), { out, err }))` are what the command ends with"); process.exit(1);
    }
}
const X = await import("./flyChainFast.mjs");
const XC = await import("./flyChain.mjs");
const CF = await import("../../brain/flyChainFast.mjs");
const C = await import("../../brain/flyChain.mjs");
const FM = await import("../../brain/flyModelFast.mjs");
const B = await import("../../brain/flyEyeToFrame.mjs");
const H = await import("./webgpuHarness.mjs");
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const rejectsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const throwsWith = (f, re) => { try { f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const read = (p) => fs.readFileSync(path.join(ENG, p), "utf8");
const nextUp = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); let b = d.getBigUint64(0); b += x >= 0 ? 1n : -1n; d.setBigUint64(0, b); return d.getFloat64(0); };
const md5 = (p) => crypto.createHash("md5").update(fs.readFileSync(path.join(ENG, p))).digest("hex");
const VS = ["mosaic", "smooth"], KS = ["loom", "recede", "pass"];

// ============================================================================================================================================
sec("1. THE REGISTRATION, THE CONSTANTS AND THE BOUNDS, against the register's own table");
{
    const R = CF.REGISTRATION, note = read(R.note), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
    const rowOf = (id) => { const m = body.match(new RegExp("^\\| " + id + " \\|.*$", "m")); return m ? m[0] : ""; };
    ok("REGISTRATION names section 49 of the register, committed at 001e985c8, with the 15 forecasts F1 to F15; frozen; the command re-exports the same", Object.isFrozen(R) && Object.isFrozen(R.forecasts) && R.section === 49 && R.registeredAt === "001e985c8" && R.note === "brain/FLY_ENGINE_VIEW_WIP.md" && eq(R.forecasts, Array.from({ length: 15 }, (_, i) => "F" + (i + 1))) && X.REGISTRATION === R);
    ok("the register has section 49 and a table row for every one of the 15 forecasts", head >= 0 && R.forecasts.every((id) => rowOf(id) !== ""));
    const T = CF.FASTCHAIN_THRESHOLDS, rows = Object.fromEntries(R.forecasts.map((id) => [id, rowOf(id)]));
    ok("F5's range (0.45 to 1.0) and F6's ratio (2.0) are the register's", eq(T.step, [0.45, 1.0]) && T.ratio === 2.0 && /is 0\.45 to 1\.0 ms/.test(rows.F5) && /is at least 2\.0 \|/.test(rows.F6));
    ok("F7's ranges (2.0 to 3.2 mosaic, 3.2 to 4.6 smooth) are the register's", eq(T.chainMosaic, [2.0, 3.2]) && eq(T.chainSmooth, [3.2, 4.6]) && /2\.0 to 3\.2 ms \(mosaic\) and 3\.2 to 4\.6 ms \(smooth\)/.test(rows.F7));
    ok("F8's gain (1.0), F9's p90 and maximum (5.5, 9.0) and F11's gain (0.7) are the register's", T.gain === 1.0 && T.p90 === 5.5 && T.max === 9.0 && T.pipeGain === 0.7 && /at least 1\.0 ms below/.test(rows.F8) && /p90 is at most 5\.5 ms and its maximum at most 9\.0 ms/.test(rows.F9) && /at least 0\.7 ms below/.test(rows.F11));
    ok("F12's bound (1.5), F13's 25 percent, F14's 15 percent and F15's 150 s are the register's", T.cardBound === 1.5 && T.reproduce === 0.25 && T.drift === 0.15 && T.gateSeconds === 150 && /at most 1\.5 ms/.test(rows.F12) && /within 25 percent of 3\.8 ms \(mosaic\) and 5\.1 ms \(smooth\)/.test(rows.F13) && /within 15 percent of each other/.test(rows.F14) && /150 s or less/.test(rows.F15));
    const r47 = note.slice(note.search(/^### 47\.6 /m), note.search(/^### 47\.7 /m));
    ok("REF47 is 47.6's printed reading: the lone medians 3.80 and 5.10 ms, LOOM's 90 spikes, first frames 152 and 150, N_act peaks 10 and 11", CF.REF47.loneMedian.mosaic === 3.8 && CF.REF47.loneMedian.smooth === 5.1 && CF.REF47.loom.mosaic.spikes === 90 && CF.REF47.loom.smooth.spikes === 90 && CF.REF47.loom.mosaic.firstFrame === 152 && CF.REF47.loom.smooth.firstFrame === 150 && CF.REF47.loom.mosaic.nActMax === 10 && CF.REF47.loom.smooth.nActMax === 11
        && /median 3\.80 ms \(mosaic\), 5\.10 ms \(smooth\)/.test(r47) && /loom 90, recede 0, pass 0 spikes/.test(r47) && /152 against 152 \(mosaic\), 150 against 150 \(smooth\)/.test(r47) && /10 against 10, 11 against 11/.test(r47));
    ok("the thresholds, REF47 and the configuration are frozen; the configuration is R1, F, R3 and the lone and pipelined passes", Object.isFrozen(T) && Object.isFrozen(T.step) && Object.isFrozen(T.chainMosaic) && Object.isFrozen(T.chainSmooth) && Object.isFrozen(CF.REF47) && Object.isFrozen(CF.REF47.loneMedian) && Object.isFrozen(CF.REF47.loom) && Object.isFrozen(CF.REF47.loom.mosaic) && Object.isFrozen(CF.FASTCHAIN_REGISTERED) && Object.isFrozen(CF.FASTCHAIN_REGISTERED.runs) && Object.isFrozen(CF.FASTCHAIN_REGISTERED.passes) && eq(CF.FASTCHAIN_REGISTERED, { runs: ["R1", "F", "R3"], passes: ["lone", "pipe"] }));
    const src = read("brain/flyChainFast.mjs");
    ok("the module imports nothing of node's, so a page can load it (no `node:` import, no `process`, no `fs`)", !/from "node:/.test(src) && !/\bprocess\./.test(src) && !/\brequire\(/.test(src));
    ok("the module's header says nothing is asserted on time; the command's says --eyemap is refused", /NOTHING HERE ASSERTS ON TIME/.test(src) && /--eyemap is REFUSED by name/.test(read("tools/ship/flyChainFast.mjs")));
    ok("the swept files this round stands on are unchanged (md5): brain/flyChain.mjs, tools/ship/flyChain.mjs, brain/flyModelFast.mjs -- an edit owes its own sweep first", md5("brain/flyChain.mjs") === "d4c304c40edf2cd084f3efb74967bf89" && md5("tools/ship/flyChain.mjs") === "6e8b2d06ac94e5e31d4fcce44e9bc930" && md5("brain/flyModelFast.mjs") === "5cd4dfa2e59be48e720c911f2d712588");
    ok("the command takes the chain command's options, bridge, grading and readings, not copies: it imports them from ./flyChain.mjs, and its options ARE the chain's", /import \{ CHAIN_SPEC, CHAIN_PAGE_TIMEOUT_MS, FLIGHT_FRAMES, ANGLE_TOL_DEG, readOptions, chainArgs, gradeOnNode \} from "\.\/flyChain\.mjs";/.test(read("tools/ship/flyChainFast.mjs")) && X.FASTCHAIN_SPEC === XC.CHAIN_SPEC && X.FLIGHT_FRAMES === 157 && X.CHAIN_PAGE_TIMEOUT_MS === XC.CHAIN_PAGE_TIMEOUT_MS);
}

// scripted run results ---------------------------------------------------------------------------------------------------------------------------------------
const flightOf = (tag) => ({ nAct: [1, 2, tag], spikes: [0.01 * tag], read: { spikes: tag, firstFrame: tag, nActMax: tag, tag }, frames: 3 });
const runOfFlights = (tagOf = (v, p, k) => 1) => ({ variants: Object.fromEntries(VS.map((v) => [v, Object.fromEntries(["lone", "pipe"].map((p) => [p, { flights: Object.fromEntries(KS.map((k) => [k, flightOf(tagOf(v, p, k))])) }]))])) });

// ============================================================================================================================================
sec("2. asFlights AND compareRuns");
{
    ok("asFlights wraps each flight's frames as { values }, in the registered order, and is empty-safe", eq(CF.asFlights({ loom: [1], recede: [2], pass: [3] }), { loom: { values: [1] }, recede: { values: [2] }, pass: { values: [3] } }) && eq(Object.keys(CF.asFlights({})), KS) && CF.asFlights(null).loom.values === null && eq(Object.keys(CF.asFlights({ a: [1] }, ["a"])), ["a"]));
    const a = runOfFlights(), b = runOfFlights();
    const same = CF.compareRuns(a, b);
    ok("two identical runs: equal, 12 flights compared (2 variants x lone and pipelined x 3 flights), nothing differs", same.equal === true && same.compared === 12 && eq(same.bad, []));
    const one = (mut) => { const r = runOfFlights(); mut(r); return CF.compareRuns(a, r); };
    ok("one flight differs in N_act: it is named, by variant, pass and flight, and only it", eq(one((r) => { r.variants.smooth.pipe.flights.recede.nAct[1] = 3; }).bad, ["smooth-pipe-recede"]) && one((r) => { r.variants.smooth.pipe.flights.recede.nAct[1] = 3; }).equal === false);
    ok("...in the spikes alone", eq(one((r) => { r.variants.mosaic.lone.flights.pass.spikes[0] += 1e-9; }).bad, ["mosaic-lone-pass"]));
    ok("...in the reading alone", eq(one((r) => { r.variants.mosaic.pipe.flights.loom.read.firstFrame += 1; }).bad, ["mosaic-pipe-loom"]));
    const th = (x) => ({ variants: { mosaic: { lone: { flights: { loom: { nAct: [1], spikes: [], read: { firstTheta: x } } } } } } });
    ok("...in the reading's first-spike angle by the last bit of a double: exact text, no tolerance here (two equal angles are equal)", CF.compareRuns(th(40), th(nextUp(40)), ["mosaic"], ["loom"]).bad.includes("mosaic-lone-loom") && !CF.compareRuns(th(40), th(40), ["mosaic"], ["loom"]).bad.includes("mosaic-lone-loom"));
    ok("the list is in the order variants x passes x flights", eq(one((r) => { r.variants.smooth.pipe.flights.loom.nAct = []; r.variants.mosaic.pipe.flights.pass.nAct = []; r.variants.mosaic.lone.flights.recede.nAct = []; }).bad, ["mosaic-lone-recede", "mosaic-pipe-pass", "smooth-pipe-loom"]));
    ok("a flight missing from the second run, a variant missing, a pass missing: each counts as differing and does not throw", eq(one((r) => { delete r.variants.smooth.lone.flights.pass; }).bad, ["smooth-lone-pass"]) && one((r) => { delete r.variants.smooth; }).bad.length === 6 && one((r) => { delete r.variants.mosaic.pipe; }).bad.length === 3);
    ok("...and missing from the FIRST run too; and no run at all differs in every flight", eq(CF.compareRuns({ variants: { mosaic: {}, smooth: {} } }, a).bad.length, 12) && CF.compareRuns(null, a).bad.length === 12 && CF.compareRuns(a, undefined).compared === 12 && CF.compareRuns(null, null).bad.length === 12);
    const noVariant = { variants: {} }, noFlights = { variants: { mosaic: { lone: {}, pipe: {} }, smooth: { lone: {}, pipe: {} } } };
    ok("a run with no entry for a variant, or no flights under a pass, differs in every flight and does not throw, whichever side it is on", [noVariant, noFlights].every((z) => eq(CF.compareRuns(z, a).bad.length, 12) && eq(CF.compareRuns(a, z).bad.length, 12) && eq(CF.compareRuns(z, z).bad.length, 12)));
    ok("variants and flights can be handed in: one variant, one flight, one comparison", CF.compareRuns(a, b, ["smooth"], ["pass"]).compared === 2 && CF.compareRuns(a, b, ["smooth"], ["pass"]).equal === true);
    ok("the comparison is symmetric: the first and second argument give the same answer", eq(CF.compareRuns(a, runOfFlights((v, p, k) => (k === "pass" ? 2 : 1))), CF.compareRuns(runOfFlights((v, p, k) => (k === "pass" ? 2 : 1)), a)));
}

// ============================================================================================================================================
sec("3. runTriple, on a SCRIPTED chain: the order of the three runs, which pieces each gets, what comes back, what is compared with what");
const chainResult = (tag, over = {}) => ({
    n: 5, frames: { loom: 3, recede: 3, pass: 3 }, ...runOfFlights(() => 1), pooled: { gpu: { median: 1 }, step: { median: 2 } }, same: { pipeMosaic: { equal: true } }, builds: { frame: tag }, live: { loom: tag },
    values: { loom: [[1, 2], [3, 4]], recede: [[5, 6]], pass: [[7, 8]] }, tag, ...over,
});
{
    const calls = [], log = [];
    const chain = async (env) => { const i = calls.length; calls.push(env); log.push("start" + i); await new Promise((r) => setTimeout(r, 15)); log.push("end" + i); return chainResult(i, over(i)); };
    const over = () => ({});
    const envIn = { chain, frame: { id: "frame" }, flights: { id: "flights" }, maps: { id: "maps" }, units: [1, 2], warmup: 3, builds: { frame: 9 }, now: () => 0, pieces: { gfSimulate: "gf0", readRun: "rr0" } };
    const r = await CF.runTriple(envIn);
    ok("the chain runs three times, ONE AT A TIME, in the registered order (each starts after the last ended)", calls.length === 3 && eq(log, ["start0", "end0", "start1", "end1", "start2", "end2"]));
    ok("the first and third runs get no model factory of their own (the chain's reference), the second the fast model's createFastModel", calls[0].pieces.createModel === undefined && calls[2].pieces.createModel === undefined && calls[1].pieces.createModel === FM.createFastModel);
    ok("every run gets the environment's own pieces beneath (the Giant Fiber and the reading) and every other field of the environment, but not the triple's own", calls.every((c) => c.pieces.gfSimulate === "gf0" && c.pieces.readRun === "rr0" && c.frame === envIn.frame && c.flights === envIn.flights && c.maps === envIn.maps && c.units === envIn.units && c.warmup === 3 && c.builds === envIn.builds && c.now === envIn.now) && calls.every((c) => !("chain" in c) && !("refPieces" in c) && !("fastPieces" in c)));
    ok("the result is the FAST (second) run's own: its tag, builds, live, values", r.tag === 1 && r.builds.frame === 1 && r.live.loom === 1 && r.values.loom[1][0] === 3);
    ok("the references are under `ref`, R1 the first run and R3 the third, without their values or builds", r.ref.R1.live.loom === 0 && r.ref.R3.live.loom === 2 && !("values" in r.ref.R1) && !("values" in r.ref.R3) && !("builds" in r.ref.R1) && !("tag" in r.ref.R3) && eq(Object.keys(r.ref.R1), ["n", "frames", "variants", "pooled", "same", "live"]));
    ok("`models` names the factory each run used: the chain's own is `reference`, the fast one is createFastModel", eq(r.models, { R1: "reference", F: "createFastModel", R3: "reference" }));
    ok("identical readings and values: every comparison reads equal, 12 flights each, 4 frames of values", r.vs.nAct.R1.equal && r.vs.nAct.R3.equal && r.vs.nAct.R1.compared === 12 && r.vs.values.R1.equal && r.vs.values.R3.equal && r.vs.values.R1.frames === 4 && r.vs.refs.equal);
    const seen = []; await CF.runTriple({ chain: async (env) => { seen.push(env.pieces); return chainResult(0); } });
    ok("with no pieces in the environment, the first and third runs get an EMPTY set and the second only the fast model's factory", eq(Object.keys(seen[0]), []) && eq(Object.keys(seen[2]), []) && eq(Object.keys(seen[1]), ["createModel"]));
    ok("the result is JSON-clean and round-trips unchanged", eq(JSON.parse(JSON.stringify(r)), r));
}
{
    // which comparison reads which run
    const withChain = async (overs) => { let i = 0; return CF.runTriple({ chain: async () => chainResult(i, overs[i++]) }); };
    const flights = (v) => ({ loom: v, recede: [[5, 6]], pass: [[7, 8]] });
    const rv = await withChain([{ values: flights([[1, 2], [3, 4]]) }, { values: flights([[1, 2], [3, 5]]) }, { values: flights([[1, 2], [3, 4]]) }]);
    ok("the fast run's values against R1's and R3's, each its own: F differs from both in one frame; the two references agree", rv.vs.values.R1.bad === 1 && rv.vs.values.R3.bad === 1 && rv.vs.values.R1.equal === false);
    const rv1 = await withChain([{ values: flights([[1, 2], [3, 9]]) }, {}, {}]);
    ok("R1 alone differs: F against R1 reads 1 bad frame, against R3 none", rv1.vs.values.R1.bad === 1 && rv1.vs.values.R3.bad === 0 && rv1.vs.values.R3.equal === true);
    const rv3 = await withChain([{}, {}, { values: flights([[9, 2], [3, 4]]) }]);
    ok("R3 alone differs: F against R3 reads 1 bad frame, against R1 none", rv3.vs.values.R3.bad === 1 && rv3.vs.values.R1.bad === 0 && rv3.vs.values.R1.equal === true);
    const bump = () => { const r = runOfFlights(() => 1); r.variants.smooth.pipe.flights.loom.nAct[0] = 99; return r; };
    const rn = await withChain([{}, bump(), {}]);
    ok("F's N_act differs in one flight: F against R1 and against R3 both name it, and the two references still agree", eq(rn.vs.nAct.R1.bad, ["smooth-pipe-loom"]) && eq(rn.vs.nAct.R3.bad, ["smooth-pipe-loom"]) && rn.vs.refs.equal === true);
    const rr1 = await withChain([bump(), {}, {}]);
    ok("R1 alone differs: it is F against R1 and R1 against R3 that name it; F against R3 is equal", eq(rr1.vs.nAct.R1.bad, ["smooth-pipe-loom"]) && rr1.vs.nAct.R3.equal === true && eq(rr1.vs.refs.bad, ["smooth-pipe-loom"]));
    const rr3 = await withChain([{}, {}, bump()]);
    ok("R3 alone differs: it is F against R3 and R1 against R3 that name it", eq(rr3.vs.nAct.R3.bad, ["smooth-pipe-loom"]) && rr3.vs.nAct.R1.equal === true && eq(rr3.vs.refs.bad, ["smooth-pipe-loom"]));
    ok("the strip keeps each reference run's own fields (R1's from the first, R3's from the third)", (await withChain([{ n: 11, pooled: { step: { median: 1.1 } } }, { n: 12 }, { n: 13, pooled: { step: { median: 1.3 } } }])).ref.R1.n === 11 && (await withChain([{ n: 11 }, { n: 12 }, { n: 13, pooled: { step: { median: 1.3 } } }])).ref.R3.pooled.step.median === 1.3);
}
{
    // custom pieces: refPieces to R1 and R3, fastPieces to F, both over the environment's pieces
    const seen = []; const chain = async (env) => { seen.push(env.pieces); return chainResult(0); };
    const refP = { createModel: function refModel() {}, readRun: "refRead" }, fastP = { createModel: function fastModel() {}, gfSimulate: "fastGf" };
    const r = await CF.runTriple({ chain, refPieces: refP, fastPieces: fastP, pieces: { gfSimulate: "base", eyeFrame: "baseBridge" } });
    ok("refPieces go to R1 and R3, fastPieces to F, each laid over the environment's pieces", seen[0].createModel === refP.createModel && seen[2].createModel === refP.createModel && seen[1].createModel === fastP.createModel && seen[0].readRun === "refRead" && seen[1].readRun === undefined && seen[1].gfSimulate === "fastGf" && seen[0].gfSimulate === "base" && seen[2].gfSimulate === "base" && seen.every((p) => p.eyeFrame === "baseBridge"));
    ok("`models` follows: the names of the factories that ran, per run", eq(r.models, { R1: "refModel", F: "fastModel", R3: "refModel" }));
    ok("a model given in the environment's own pieces runs in the references unless refPieces says otherwise, and the default fast model is not used when fastPieces is given", await (async () => { const s2 = []; await CF.runTriple({ chain: async (e) => { s2.push(e.pieces.createModel); return chainResult(0); }, pieces: { createModel: function baseModel() {} }, fastPieces: {} }); return s2[0].name === "baseModel" && s2[1].name === "baseModel" && s2[2].name === "baseModel"; })());
    ok("a failing run ends the triple with its own error, and nothing after it runs", await (async () => { let k = 0; try { await CF.runTriple({ chain: async () => { if (++k === 2) throw new Error("device lost"); return chainResult(0); } }); return false; } catch (e) { return /device lost/.test(e.message) && k === 2; } })());
    ok("an environment that is not an object, or a chain that is not a function, is refused by name", await rejectsWith(() => CF.runTriple(null), /runTriple: an environment/) && await rejectsWith(() => CF.runTriple("x"), /runTriple: an environment/) && await rejectsWith(() => CF.runTriple({ chain: 5 }), /runTriple: chain -- a function/));
}

// ============================================================================================================================================
sec("4. runTriple ON THE REAL CHAIN LOOPS, over a scripted frame module and a virtual clock");
// ids: the loom's views are 100.., recede's 200.., pass's 300..; a frame's words carry its view's id.
const world = ({ F: nF = 3, ring = 2, n: nn = 5, hear = false } = {}) => {
    const log = []; let T = 0, serial = 0; const out = new Set();
    const rawOf = (view) => { const r = new Float32Array(3 * nn + 3); for (let k = 0; k < nn; k++) { r[3 * k] = view.id * 10 + k + 0.5; r[3 * k + 1] = 7; r[3 * k + 2] = 9; } return r; };
    const frame = {
        n: nn, hearing: hear,
        async frame(view) { if (out.size) throw new Error("frame() with a ticket outstanding"); log.push("frame:" + view.id); T += 6; return rawOf(view); },
        async submit(view) { if (out.size >= ring) throw new Error("ring full"); log.push("submit:" + view.id); T += 2; const t = { serial: serial++, view }; out.add(t); return t; },
        async collect(t) { if (!out.has(t)) throw new Error("ticket not outstanding"); log.push("collect:" + t.view.id); out.delete(t); T += 3; return rawOf(t.view); },
    };
    const named = (name, stepCost, bump = 0) => { const f = ({ w, h, units }) => { log.push(`${name}:${w}x${h}:${units.length}`); return { step(img) { T += stepCost; log.push("step:" + name); return { nAct: Math.round(img.data[0]) + bump }; } }; }; Object.defineProperty(f, "name", { value: name }); return f; };
    const pieces = {
        eyeFrame: (map, v) => { T += 1; log.push("bridge"); return { w: 2, h: 2, data: v, tag: map.kind }; },
        gfSimulate: (nEff) => { T += 4; log.push("gf"); return { spikes: nEff.filter((_, i) => i % 2 === 0).map((_, i) => 0.01 * i) }; },
        readRun: (run, theta) => ({ spikes: run.spikes.length, firstFrame: run.spikes.length ? 0 : null, nActMax: Math.max(...run.nAct), theta: theta.length }),
    };
    const flights = {};
    KS.forEach((k, j) => { flights[k] = { views: Array.from({ length: nF }, (_, i) => ({ id: (j + 1) * 100 + i })), theta: Array.from({ length: nF }, (_, i) => i) }; });
    return { frame, pieces, flights, now: () => T, log, out, named, units: [{ x: 1, y: 1 }, { x: 2, y: 2 }], maps: { mosaic: { kind: "mosaic" }, smooth: { kind: "smooth" } } };
};
const tripleEnv = (w, o = {}) => ({ frame: w.frame, flights: w.flights, maps: w.maps, units: w.units, now: w.now, warmup: 2, pieces: w.pieces, builds: { frame: 12, maps: 3 }, ...o });
{
    const w = world({ F: 3 }), refM = w.named("refmodel", 5), fastM = w.named("fastmodel", 1);
    const r = await CF.runTriple(tripleEnv(w, { refPieces: { createModel: refM }, fastPieces: { createModel: fastM } }));
    const made = w.log.filter((l) => /^(refmodel|fastmodel):/.test(l)).map((l) => l.split(":")[0]);
    ok("the model factories run in the order of the triple: the reference's models, then the fast model's, then the reference's again (a run makes 16: per variant a lone and a pipelined pass, each a scratch model and one a flight)", eq(made, [...Array(16).fill("refmodel"), ...Array(16).fill("fastmodel"), ...Array(16).fill("refmodel")]));
    ok("the steps run in the same order, a model's own steps in its own run", (() => { const s = w.log.filter((l) => /^step:/.test(l)).map((l) => l.slice(5)); const k = s.length / 3; return k > 0 && Number.isInteger(k) && s.slice(0, k).every((x) => x === "refmodel") && s.slice(k, 2 * k).every((x) => x === "fastmodel") && s.slice(2 * k).every((x) => x === "refmodel"); })());
    ok("the fast run's step clock is the fast model's own cost (1) and the references' the reference's (5): the links are timed per run, not pooled across the triple", r.variants.mosaic.lone.links.step.median === 1 && r.ref.R1.variants.mosaic.lone.links.step.median === 5 && r.ref.R3.variants.smooth.lone.links.step.median === 5 && r.pooled.step.median === 1 && r.ref.R1.pooled.step.median === 5);
    ok("with a fast model that gives the reference's numbers every comparison is equal: readings, N_act and the card's values (a scripted card gives the same words every run)", r.vs.nAct.R1.equal && r.vs.nAct.R3.equal && r.vs.refs.equal && r.vs.values.R1.equal && r.vs.values.R3.equal && r.vs.values.R1.frames === 9);
    ok("`models` and the builds are the triple's: the names that ran; builds as handed in", eq(r.models, { R1: "refmodel", F: "fastmodel", R3: "refmodel" }) && eq(r.builds, { frame: 12, maps: 3 }));
    ok("the result is the chain's own shape for the fast run, so the chain command's grading takes it: values (plain arrays), the variants with both passes, pooled, same, live", ["loom", "recede", "pass"].every((k) => Array.isArray(r.values[k]) && r.values[k].length === 3) && eq(Object.keys(r.variants), VS) && eq(Object.keys(r.pooled), ["gpu", "step"]) && eq(Object.keys(r.live), KS) && r.same.pipeMosaic.equal === true);
    ok("the whole result is JSON-clean", eq(JSON.parse(JSON.stringify(r)), r));
}
{
    const w = world({ F: 3 }), refM = w.named("refmodel", 5), badM = w.named("fastmodel", 1, 1);
    const r = await CF.runTriple(tripleEnv(w, { refPieces: { createModel: refM }, fastPieces: { createModel: badM } }));
    ok("a fast model that is one active unit off is caught: F differs from both references in all 12 flights, and the references agree with each other", r.vs.nAct.R1.equal === false && r.vs.nAct.R3.equal === false && r.vs.nAct.R1.bad.length === 12 && r.vs.refs.equal === true);
    ok("...and the card's values are still equal (the model change cannot reach the card)", r.vs.values.R1.equal === true && r.vs.values.R3.equal === true);
    const w2 = world({ F: 3 }), flip = { n: 0 }; const real = w2.frame.frame; w2.frame.frame = async (v) => { const x = await real(v); if (v.id === 101 && ++flip.n === 6) x[0] += 1; return x; };
    const r2 = await CF.runTriple(tripleEnv(w2, { refPieces: { createModel: w2.named("refmodel", 5) }, fastPieces: { createModel: w2.named("fastmodel", 1) } }));
    ok("a card that gives ONE different frame in the fast run (the sixth time view 101 is drawn in a lone pass: the fast run's mosaic flight) shows as ONE frame in the values against R1 and against R3", r2.vs.values.R1.bad === 1 && r2.vs.values.R3.bad === 1 && r2.vs.values.R1.equal === false);
}

// ============================================================================================================================================
sec("5. pairedOf: each number from the right run, variant, link and pass");
const stat = (median, p90 = median, max = median, min = median, k = 10) => ({ n: k, median, p90, max, min });
// links distinct per link, variant and run: base + variant offset (mosaic 0, smooth 10) + run offset (R1 0.1, R3 0.3, F 0.5)
const st5 = (m) => stat(m, m + 0.07, m + 0.13, m - 0.05);   // every statistic distinct: a median read as a p90, a max or a min would show
const RUNOFF = { R1: 0.1, R3: 0.3, F: 0.5 }, LINKB = { gpu: 1, bridge: 2, step: 3, whole: 6 };
const runWith = (name) => ({ n: 757, frames: { loom: 157, recede: 157, pass: 157 }, variants: Object.fromEntries(VS.map((v, vi) => [v, {
    lone: { flights: {}, links: Object.fromEntries(Object.entries(LINKB).map(([l, b]) => [l, st5(b + 10 * vi + RUNOFF[name])])) },
    pipe: { flights: {}, steps: st5(20 + 10 * vi + RUNOFF[name]), wall: [1, 1, 1] } }])), pooled: { gpu: st5(40 + RUNOFF[name]), step: st5(30 + RUNOFF[name]) }, same: { pipeMosaic: { equal: true, frames: 471, bad: 0 }, pipeSmooth: { equal: true, frames: 471, bad: 0 }, loneSmooth: { equal: true, frames: 471, bad: 0 }, nActPipe: true }, live: {} });
const triple = () => ({ ...runWith("F"), ref: { R1: runWith("R1"), R3: runWith("R3") }, vs: { nAct: { R1: { equal: true, compared: 12, bad: [] }, R3: { equal: true, compared: 12, bad: [] } }, values: { R1: { equal: true, frames: 471, bad: 0 }, R3: { equal: true, frames: 471, bad: 0 } }, refs: { equal: true, compared: 12, bad: [] } } });
{
    const P = CF.pairedOf(triple()), near = (a, b) => Math.abs(a - b) < 1e-9;
    ok("per variant, per lone link: r1 from R1, r3 from R3, fast from the page's own, ref their mean (every number distinct, so a link or a variant read from the wrong place shows)", VS.every((v, vi) => Object.entries(LINKB).every(([l, b]) => { const t = P[v].lone[l]; return near(t.r1, b + 10 * vi + 0.1) && near(t.r3, b + 10 * vi + 0.3) && near(t.fast, b + 10 * vi + 0.5) && near(t.ref, b + 10 * vi + 0.2); })));
    ok("the pipelined step medians likewise: R1's, R3's, the fast run's, and the mean", VS.every((v, vi) => { const t = P[v].pipe; return near(t.r1, 20 + 10 * vi + 0.1) && near(t.r3, 20 + 10 * vi + 0.3) && near(t.fast, 20 + 10 * vi + 0.5) && near(t.ref, 20 + 10 * vi + 0.2); }));
    ok("the pooled step medians: R1's, R3's, the fast run's, their mean; the ratio is the reference mean over the fast", near(P.step.r1, 30.1) && near(P.step.r3, 30.3) && near(P.step.fast, 30.5) && near(P.step.ref, 30.2) && near(P.step.ratio, 30.2 / 30.5));
    const t = triple(); t.ref.R1.pooled.step = stat(2.0); t.ref.R3.pooled.step = stat(2.2); t.pooled.step = stat(0.7);
    ok("a ratio of reference to fast: (2.0 + 2.2) / 2 over 0.7 is 3", Math.abs(CF.pairedOf(t).step.ratio - 3) < 1e-12);
    const z = triple(); z.pooled.step = stat(0);
    ok("a fast step median of 0 (below the clock) gives NaN, not infinity", Number.isNaN(CF.pairedOf(z).step.ratio));
    const neg = triple(); neg.pooled.step = stat(-1);
    ok("a fast step median below 0 gives NaN too", Number.isNaN(CF.pairedOf(neg).step.ratio));
}

// ============================================================================================================================================
sec("6. THE FORECASTS, every row at its edges");
const rd = (spikes, firstFrame, nActMax) => ({ spikes, firstFrame, firstTheta: firstFrame === null ? null : 40, nActMax, nActMaxFrame: 5, frames: 157 });
const good = () => {
    // fast: mosaic gpu 1.6 bridge 0.1 step 0.7 frame 2.4 (p90 3.1, max 7.0); smooth 1.9, 1.3, 0.7, 3.8 (4.9, 8.5). references: 3.8 / 3.9 mosaic, 5.1 / 5.2 smooth. Pipelined: fast 1.4 / 2.8, reference 3.1 / 3.8.
    const lone = (g, b, s, w, p, m) => ({ flights: { loom: { read: rd(90, g === 1.6 ? 152 : 150, g === 1.6 ? 10 : 11) }, recede: { read: rd(0, null, 0) }, pass: { read: rd(0, null, 0) } }, links: { gpu: stat(g), bridge: stat(b), step: stat(s), whole: stat(w, p, m) } });
    const refRun = (m, s, pm, ps) => ({ variants: { mosaic: { lone: { flights: {}, links: { whole: stat(m), gpu: stat(1.6), bridge: stat(0.1), step: stat(2.0) } }, pipe: { flights: {}, steps: stat(pm), wall: [1, 1, 1] } }, smooth: { lone: { flights: {}, links: { whole: stat(s), gpu: stat(1.9), bridge: stat(1.3), step: stat(2.0) } }, pipe: { flights: {}, steps: stat(ps), wall: [1, 1, 1] } } }, pooled: { step: stat(2.0) } });
    return {
        software: false, adapter: "nvidia pascal",
        page: { n: 757, frames: { loom: 157, recede: 157, pass: 157 }, variants: { mosaic: { lone: lone(1.6, 0.1, 0.7, 2.4, 3.1, 7.0), pipe: { flights: {}, steps: stat(1.4), wall: [1, 1, 1] } }, smooth: { lone: lone(1.9, 1.3, 0.7, 3.8, 4.9, 8.5), pipe: { flights: {}, steps: stat(2.8), wall: [1, 1, 1] } } },
            pooled: { gpu: stat(1.75), step: stat(0.7) }, same: { pipeMosaic: { equal: true, frames: 471, bad: 0 }, pipeSmooth: { equal: true, frames: 471, bad: 0 }, loneSmooth: { equal: true, frames: 471, bad: 0 }, nActPipe: true },
            ref: { R1: refRun(3.8, 5.1, 3.1, 3.8), R3: refRun(3.9, 5.2, 3.1, 3.8) },
            vs: { nAct: { R1: { equal: true, compared: 12, bad: [] }, R3: { equal: true, compared: 12, bad: [] } }, values: { R1: { equal: true, frames: 471, bad: 0 }, R3: { equal: true, frames: 471, bad: 0 } }, refs: { equal: true, compared: 12, bad: [] } }, builds: { frame: 100, maps: 200 }, live: { loom: 14, recede: 14, pass: 30 } },
        key: { mosaic: { loom: rd(90, 152, 10), recede: rd(0, null, 0), pass: rd(0, null, 0) }, smooth: { loom: rd(90, 150, 11), recede: rd(0, null, 0), pass: rd(0, null, 0) } },
        err: { median: 0.01, p95: 1.0, max: 3.0, n: 1000 }, rerun: { equal: true, bad: [] },
    };
};
const rowOf = (r, id) => CF.forecastRows(r).find((x) => x.id === id);
const heldOf = (r, id) => rowOf(r, id).held;
const edit = (f) => { const r = good(); f(r); return r; };
const setF = (r, v, f) => { f(r.page.variants[v].lone.links); };
{
    const rows = CF.forecastRows(good());
    ok("the table has F1 to F14 in order, each with an id, a text and a boolean verdict on a hardware record (F15 is the gate's own clock)", eq(rows.map((x) => x.id), Array.from({ length: 14 }, (_, i) => "F" + (i + 1))) && rows.every((x) => typeof x.text === "string" && x.text.length > 20 && typeof x.held === "boolean" && typeof x.detail === "string"));
    ok("the fixture holds every row: all of F1 to F14 HELD on the registered numbers", rows.every((x) => x.held === true), rows.filter((x) => !x.held).map((x) => x.id).join(" "));
    const soft = CF.forecastRows(edit((r) => { r.software = true; }));
    ok("on a SOFTWARE adapter F1 to F4 are graded and F5 to F14 read NOT READ (held null, the detail says why)", soft.slice(0, 4).every((x) => typeof x.held === "boolean") && soft.slice(4).every((x) => x.held === null && /NOT READ: this adapter is software/.test(x.detail)) && soft.length === 14);
    ok("a record that does not say whether the adapter is software is read as software; only `software: false` is hardware", CF.forecastRows(edit((r) => { delete r.software; })).slice(4).every((x) => x.held === null) && CF.forecastRows(edit((r) => { r.software = null; })).slice(4).every((x) => x.held === null) && CF.forecastRows(edit((r) => { r.software = false; })).slice(4).every((x) => typeof x.held === "boolean"));
    const none = CF.forecastRows({ software: false });
    ok("a record with no page grades every row without throwing: F1 to F4 and F5 to F14 all MISSED, the detail says there is nothing to compare", none.length === 14 && none.every((x) => x.held === false) && /no comparison/.test(none[0].detail) && /no re-run/.test(none[1].detail) && /no comparison/.test(none[3].detail) && /no pass/.test(none[4].detail));
    const noThrow = (mut) => { try { return CF.forecastRows(edit(mut)); } catch (e) { return null; } };
    const allRed = (rows) => rows !== null && rows.length === 14 && rows.every((x) => x.id === "F2" || x.held === false);
    ok("a page without `variants`, with no smooth variant, whose R1 has no smooth variant or whose R3 has no mosaic one, grades without throwing: every row but F2 (the node's own re-run) is MISSED", allRed(noThrow((r) => { delete r.page.variants; })) && allRed(noThrow((r) => { delete r.page.variants.smooth; })) && allRed(noThrow((r) => { delete r.page.ref.R1.variants.smooth; })) && allRed(noThrow((r) => { delete r.page.ref.R3.variants.mosaic; })) && allRed(noThrow((r) => { delete r.page.ref.R1; })) && allRed(noThrow((r) => { delete r.page.variants.mosaic.lone; })) && allRed(noThrow((r) => { delete r.page.variants.smooth.pipe; })));
    ok("a re-run that is not equal and names no pairs reads `differ:` with nothing after it, and does not throw", rowOf(edit((r) => { r.rerun = { equal: false }; }), "F2").detail === "differ: " && heldOf(edit((r) => { r.rerun = { equal: false }; }), "F2") === false);
    ok("a page without its references or its comparisons is the same: no throw, MISSED", CF.forecastRows(edit((r) => { delete r.page.ref; })).every((x) => x.held === false || x.id === "F2") && CF.forecastRows(edit((r) => { delete r.page.vs; })).filter((x) => /^F(1|4|5|6|7|8|9|10|11|12|13|14)$/.test(x.id)).every((x) => x.held === false) && CF.forecastRows(edit((r) => { delete r.page.ref.R3; })).filter((x) => x.id !== "F2" && x.id !== "F3").every((x) => x.held === false));
}
{   // F1 and F2, F3, F4
    ok("F1: a difference against R1 alone, or against R3 alone, turns it red; both equal holds", heldOf(edit((r) => { r.page.vs.nAct.R1 = { equal: false, compared: 12, bad: ["smooth-pipe-loom"] }; }), "F1") === false && heldOf(edit((r) => { r.page.vs.nAct.R3 = { equal: false, compared: 12, bad: ["smooth-pipe-loom"] }; }), "F1") === false && heldOf(good(), "F1") === true);
    ok("F1's detail names up to four differing flights against R3 as well, and not a fifth", rowOf(edit((r) => { r.page.vs.nAct.R3 = { equal: false, compared: 12, bad: ["a", "b", "c", "d", "e"] }; }), "F1").detail.includes("against R3 7 of 12 (differ: a, b, c, d)") && !/\be\b/.test(rowOf(edit((r) => { r.page.vs.nAct.R3 = { equal: false, compared: 12, bad: ["a", "b", "c", "d", "e"] }; }), "F1").detail.split("against R3")[1]));
    ok("F1's detail counts the equal flights against each reference and names up to four that differ, each against its own reference", (() => { const d = rowOf(edit((r) => { r.page.vs.nAct.R1 = { equal: false, compared: 12, bad: ["a", "b", "c", "d", "e"] }; r.page.vs.nAct.R3 = { equal: false, compared: 12, bad: ["x"] }; }), "F1").detail; return /against R1 7 of 12 equal \(differ: a, b, c, d\); against R3 11 of 12 \(differ: x\)/.test(d); })() && /against R1 12 of 12 equal; against R3 12 of 12$/.test(rowOf(good(), "F1").detail));
    ok("F1 reads `equal` as exactly true: a record whose `equal` is another truthy value is red, and the verdict is a boolean", heldOf(edit((r) => { r.page.vs.nAct.R1 = { equal: "yes", compared: 12, bad: [] }; }), "F1") === false && heldOf(edit((r) => { r.page.vs.nAct.R3 = { equal: 1, compared: 12, bad: [] }; }), "F1") === false && heldOf(edit((r) => { delete r.page.vs.nAct; }), "F1") === false);
    ok("F2: the node's re-run equal holds; not equal, missing, or a non-true value is red; the detail names the pairs", heldOf(good(), "F2") === true && heldOf(edit((r) => { r.rerun = { equal: false, bad: ["mosaic-loom"] }; }), "F2") === false && heldOf(edit((r) => { delete r.rerun; }), "F2") === false && heldOf(edit((r) => { r.rerun.equal = 1; }), "F2") === false && /differ: mosaic-loom, smooth-pass/.test(rowOf(edit((r) => { r.rerun = { equal: false, bad: ["mosaic-loom", "smooth-pass"] }; }), "F2").detail) && rowOf(good(), "F2").detail === "equal" && rowOf(edit((r) => { delete r.rerun; }), "F2").detail === "no re-run");
    const f3 = (mut) => heldOf(edit(mut), "F3");
    ok("F3's detail gives RECEDE's spikes and PASS's spikes each in its own place (3 and 5, not the other way round)", rowOf(edit((r) => { r.page.variants.mosaic.lone.flights.recede.read.spikes = 3; r.page.variants.mosaic.lone.flights.pass.read.spikes = 5; }), "F3").detail.startsWith("mosaic: loom 90 spikes, first 152, peak 10; recede 3, pass 5; smooth:"));
    ok("F3: LOOM's 90 spikes, in both variants (89 and 91 are red, in each variant alone)", f3((r) => { r.page.variants.mosaic.lone.flights.loom.read.spikes = 89; }) === false && f3((r) => { r.page.variants.mosaic.lone.flights.loom.read.spikes = 91; }) === false && f3((r) => { r.page.variants.smooth.lone.flights.loom.read.spikes = 89; }) === false && f3((r) => { r.page.variants.smooth.lone.flights.loom.read.spikes = 91; }) === false);
    ok("F3: the first-spike frame, 152 mosaic and 150 smooth (each one off, in its own variant, is red; the other variant's number in the wrong place is red)", f3((r) => { r.page.variants.mosaic.lone.flights.loom.read.firstFrame = 151; }) === false && f3((r) => { r.page.variants.mosaic.lone.flights.loom.read.firstFrame = 153; }) === false && f3((r) => { r.page.variants.smooth.lone.flights.loom.read.firstFrame = 149; }) === false && f3((r) => { r.page.variants.smooth.lone.flights.loom.read.firstFrame = 151; }) === false && f3((r) => { r.page.variants.mosaic.lone.flights.loom.read.firstFrame = 150; r.page.variants.smooth.lone.flights.loom.read.firstFrame = 152; }) === false);
    ok("F3: the N_act peak, 10 mosaic and 11 smooth (one off, or the two swapped, is red)", f3((r) => { r.page.variants.mosaic.lone.flights.loom.read.nActMax = 9; }) === false && f3((r) => { r.page.variants.mosaic.lone.flights.loom.read.nActMax = 11; }) === false && f3((r) => { r.page.variants.smooth.lone.flights.loom.read.nActMax = 10; }) === false && f3((r) => { r.page.variants.smooth.lone.flights.loom.read.nActMax = 12; }) === false);
    ok("F3: RECEDE or PASS firing once, in either variant, is red; a flight whose reading is missing is red and does not throw", f3((r) => { r.page.variants.mosaic.lone.flights.recede.read.spikes = 1; }) === false && f3((r) => { r.page.variants.smooth.lone.flights.recede.read.spikes = 1; }) === false && f3((r) => { r.page.variants.mosaic.lone.flights.pass.read.spikes = 1; }) === false && f3((r) => { r.page.variants.smooth.lone.flights.pass.read.spikes = 1; }) === false && f3((r) => { delete r.page.variants.mosaic.lone.flights.pass.read; }) === false && f3((r) => { delete r.page.variants.smooth.lone.flights.loom.read; }) === false);
    ok("F3's detail names LOOM's spikes, first frame and peak and the controls' spikes, per variant", rowOf(good(), "F3").detail === "mosaic: loom 90 spikes, first 152, peak 10; recede 0, pass 0; smooth: loom 90 spikes, first 150, peak 11; recede 0, pass 0");
    ok("F4 reads `equal` as exactly true too", heldOf(edit((r) => { r.page.vs.values.R1 = { equal: "yes", frames: 471, bad: 0 }; }), "F4") === false);
    ok("F4: the fast run's values equal R1's: equal holds, not equal is red, R3's inequality alone does not turn it red, the detail has both counts", heldOf(good(), "F4") === true && heldOf(edit((r) => { r.page.vs.values.R1 = { equal: false, frames: 471, bad: 2 }; }), "F4") === false && heldOf(edit((r) => { r.page.vs.values.R3 = { equal: false, frames: 471, bad: 2 }; }), "F4") === true && rowOf(edit((r) => { r.page.vs.values.R1 = { equal: false, frames: 471, bad: 2 }; r.page.vs.values.R3 = { equal: false, frames: 471, bad: 5 }; }), "F4").detail === "2 of 471 frames differ (against R3: 5)" && heldOf(edit((r) => { delete r.page.vs.values; }), "F4") === false);
}
{   // F5 and F6
    const f5 = (m) => heldOf(edit((r) => { r.page.pooled.step = stat(m, m + 1, m + 2, m - 0.3); }), "F5");
    ok("F5's detail: the median in three decimals, then the min in three and the max in two, each from its own place", rowOf(edit((r) => { r.page.pooled.step = stat(0.7, 0.9, 1.4, 0.3); }), "F5").detail === "0.700 ms (min 0.300, max 1.40)");
    ok("F5's range, 0.45 to 1.0 ms, at its edges: both ends hold, a hair outside is red, NaN is red", f5(0.45) === true && f5(1.0) === true && f5(0.449) === false && f5(1.001) === false && f5(NaN) === false && f5(0.7) === true && f5(0) === false);
    ok("F5 reads the POOLED step median of the fast run (not a link's, not a reference's)", heldOf(edit((r) => { r.page.variants.mosaic.lone.links.step = stat(5); r.page.variants.smooth.lone.links.step = stat(5); r.page.ref.R1.pooled.step = stat(5); }), "F5") === true && /^0\.700 ms \(min 0\.700, max 0\.70\)$/.test(rowOf(good(), "F5").detail));
    const f6 = (a, b, f) => heldOf(edit((r) => { r.page.ref.R1.pooled.step = stat(a); r.page.ref.R3.pooled.step = stat(b); r.page.pooled.step = stat(f); }), "F6");
    ok("F6's ratio of 2.0 at its edge: exactly 2 holds (1.4 over 0.7), a hair under is red, a bigger ratio holds", f6(1.4, 1.4, 0.7) === true && f6(1.39, 1.39, 0.7) === false && f6(2.1, 2.1, 0.7) === true && f6(1.4, 1.4, 0.7000001) === false);
    ok("F6 uses the MEAN of the two references' medians: (1.0 and 1.8) is 1.4, which holds, where either alone would not (1.0) or would (1.8); and the fast run in the divisor", f6(1.0, 1.8, 0.7) === true && f6(1.0, 1.0, 0.7) === false && f6(1.8, 1.0, 0.7) === true && f6(2.0, 2.0, 1.0) === true && f6(2.0, 2.0, 1.1) === false);
    ok("F6: a fast median of 0 (the clock cannot see it) is red, not an infinite ratio", f6(2.0, 2.0, 0) === false && /^NaN x/.test(rowOf(edit((r) => { r.page.pooled.step = stat(0); }), "F6").detail));
    ok("F6's detail: the ratio, the reference mean, R1's and R3's and the fast median", rowOf(edit((r) => { r.page.ref.R1.pooled.step = stat(1.2); r.page.ref.R3.pooled.step = stat(1.6); r.page.pooled.step = stat(0.7); }), "F6").detail === "2.00 x (reference 1.400 ms from 1.200 and 1.600, fast 0.700 ms)");
}
{   // F7, F8, F9, F10
    const f7 = (v, m) => heldOf(edit((r) => { r.page.variants[v].lone.links.whole = stat(m, 1, 1); }), "F7");
    ok("F7's mosaic range, 2.0 to 3.2 ms: both ends hold, a hair outside is red (the smooth variant at its own good number)", f7("mosaic", 2.0) === true && f7("mosaic", 3.2) === true && f7("mosaic", 1.99) === false && f7("mosaic", 3.21) === false);
    ok("F7's smooth range, 3.2 to 4.6 ms: both ends hold, a hair outside is red (and 2.5, mosaic's good number, is red for smooth)", f7("smooth", 3.2) === true && f7("smooth", 4.6) === true && f7("smooth", 3.19) === false && f7("smooth", 4.61) === false && f7("smooth", 2.5) === false && f7("mosaic", 3.8) === false);
    ok("F7's detail names both medians", rowOf(good(), "F7").detail === "mosaic 2.40, smooth 3.80 ms");
    const f8 = (a, b, v, fast) => heldOf(edit((r) => { r.page.ref.R1.variants[v].lone.links.whole = stat(a); r.page.ref.R3.variants[v].lone.links.whole = stat(b); r.page.variants[v].lone.links.whole = stat(fast); }), "F8");
    ok("F8's gain of 1.0 ms at its edge: 3.8 against 2.8 holds (the subtraction is 0.9999999999999996, and the register says at least 1.0), 0.99 is red, in each variant alone", f8(3.8, 3.8, "mosaic", 2.8) === true && f8(3.8, 3.8, "smooth", 2.8) === true && f8(3.8, 3.8, "mosaic", 2.81) === false && f8(3.8, 3.8, "smooth", 2.81) === false && f8(3.8, 3.8, "mosaic", 2.0) === true);
    ok("F8 uses the mean of the two references: 4.0 and 3.6 against 2.8 holds; 3.0 and 4.6 (mean 3.8) holds; neither alone decides", f8(4.0, 3.6, "mosaic", 2.8) === true && f8(3.0, 4.6, "mosaic", 2.8) === true && f8(3.0, 3.0, "mosaic", 2.8) === false && f8(4.6, 3.0, "smooth", 2.81) === false);
    ok("F8's detail: fast, the paired reference, and R1 and R3, per variant", rowOf(good(), "F8").detail === "mosaic: 2.40 against 3.85 (R1 3.80, R3 3.90); smooth: 3.80 against 5.15 (R1 5.10, R3 5.20) ms");
    const f9 = (v, p, m) => heldOf(edit((r) => { r.page.variants[v].lone.links.whole = stat(2.4, p, m); }), "F9");
    ok("F9: the p90 bound 5.5 ms and the maximum bound 9.0 ms, each at its edge, each variant alone (p90 and maximum are not swapped)", f9("mosaic", 5.5, 9.0) === true && f9("mosaic", 5.6, 9.0) === false && f9("mosaic", 5.5, 9.1) === false && f9("smooth", 5.5, 9.0) === true && f9("smooth", 5.6, 9.0) === false && f9("smooth", 5.5, 9.1) === false && f9("mosaic", 9.0, 5.5) === false && f9("mosaic", 3, 20) === false);
    ok("F9's detail: p90 and max of each variant", rowOf(good(), "F9").detail === "mosaic p90 3.10, max 7.00; smooth p90 4.90, max 8.50 ms");
    const f10 = (v, g, b, s) => heldOf(edit((r) => { r.page.variants[v].lone.links.gpu = stat(g); r.page.variants[v].lone.links.bridge = stat(b); r.page.variants[v].lone.links.step = stat(s); }), "F10");
    ok("F10: the card's trip must be STRICTLY above the bridge and above the step, in each variant (equal to either is red)", f10("mosaic", 1.6, 0.1, 0.7) === true && f10("mosaic", 0.7, 0.1, 0.7) === false && f10("mosaic", 0.1, 0.1, 0.05) === false && f10("smooth", 1.9, 1.3, 0.7) === true && f10("smooth", 1.3, 1.3, 0.7) === false && f10("smooth", 1.9, 1.3, 1.9) === false && f10("smooth", 1.0, 1.3, 0.7) === false && f10("mosaic", 1.0, 0.1, 1.5) === false);
    ok("F10 reads the lone links of the FAST run (a reference run's step of 2.0 does not turn it red)", heldOf(good(), "F10") === true && /^mosaic: gpu 1\.60, bridge 0\.10, step 0\.70; smooth: gpu 1\.90, bridge 1\.30, step 0\.70 ms$/.test(rowOf(good(), "F10").detail));
}
{   // F11, F12, F13, F14
    const f11 = (a, b, v, fast) => heldOf(edit((r) => { r.page.ref.R1.variants[v].pipe.steps = stat(a); r.page.ref.R3.variants[v].pipe.steps = stat(b); r.page.variants[v].pipe.steps = stat(fast); }), "F11");
    ok("F11's gain of 0.7 ms at its edge: 3.1 against 2.4 holds, 2.41 is red, in each variant alone", f11(3.1, 3.1, "mosaic", 2.4) === true && f11(3.1, 3.1, "smooth", 2.4) === true && f11(3.1, 3.1, "mosaic", 2.41) === false && f11(3.1, 3.1, "smooth", 2.41) === false);
    ok("F11 uses the mean of the two references' pipelined medians, and the pipelined STEP median (not the wall time)", f11(3.0, 3.2, "mosaic", 2.4) === true && f11(2.5, 3.1, "mosaic", 2.1) === true && f11(2.5, 2.5, "mosaic", 2.0) === false && heldOf(edit((r) => { r.page.variants.mosaic.pipe.wall = [0.1, 0.1, 0.1]; r.page.variants.smooth.pipe.wall = [0.1, 0.1, 0.1]; r.page.variants.mosaic.pipe.steps = stat(3.0); }), "F11") === false);
    ok("F11's detail: fast, the paired reference, R1 and R3, per variant", rowOf(good(), "F11").detail === "mosaic: 1.40 against 3.10 (R1 3.10, R3 3.10); smooth: 2.80 against 3.80 (R1 3.80, R3 3.80) ms");
    ok("F11 reads the MEAN of the two references, not R1's alone or R3's alone: one reference far above and the other far below, the fast run short of the mean by less than the gain, is red either way round", f11(2.0, 3.4, "mosaic", 2.5) === false && f11(3.4, 2.0, "mosaic", 2.5) === false && f11(2.0, 3.4, "mosaic", 1.9) === true);
    const f12 = (m, s = 9) => heldOf(edit((r) => { r.page.variants.mosaic.pipe.steps = stat(m, m + 1, m + 2, m - 0.3); r.page.variants.smooth.pipe.steps = stat(s); }), "F12");
    ok("F12: the fast pipelined MOSAIC median at most 1.5 ms: 1.5 holds, a hair over is red; the smooth variant's median is not asked", f12(1.5) === true && f12(1.51) === false && f12(1.0) === true && f12(1.0, 99) === true && f12(2.0, 1.0) === false);
    ok("F12's detail: the mosaic median, and the smooth one beside it", rowOf(good(), "F12").detail === "1.40 ms (smooth 2.80)");
    const f13 = (v, who, x) => heldOf(edit((r) => { r.page.ref[who].variants[v].lone.links.whole = stat(x); }), "F13");
    ok("F13: each reference run within 25 percent of 3.8 ms (mosaic): 4.75 and 2.85 hold, a hair outside is red, for R1 and for R3 alone", f13("mosaic", "R1", 4.75) === true && f13("mosaic", "R1", 2.85) === true && f13("mosaic", "R1", 4.76) === false && f13("mosaic", "R1", 2.84) === false && f13("mosaic", "R3", 4.75) === true && f13("mosaic", "R3", 2.85) === true && f13("mosaic", "R3", 4.76) === false && f13("mosaic", "R3", 2.84) === false);
    ok("F13: within 25 percent of 5.1 ms (smooth): 6.375 and 3.825 hold, a hair outside is red, for R1 and R3 alone; the mosaic number is red for smooth", f13("smooth", "R1", 6.375) === true && f13("smooth", "R1", 3.825) === true && f13("smooth", "R1", 6.38) === false && f13("smooth", "R1", 3.82) === false && f13("smooth", "R3", 6.375) === true && f13("smooth", "R3", 3.825) === true && f13("smooth", "R3", 6.38) === false && f13("smooth", "R3", 3.82) === false && f13("smooth", "R1", 3.8) === false);
    ok("F13's detail: R1 and R3 per variant", rowOf(good(), "F13").detail === "mosaic: R1 3.80, R3 3.90; smooth: R1 5.10, R3 5.20 ms");
    const f14 = (v, a, b) => heldOf(edit((r) => { r.page.ref.R1.variants[v].lone.links.whole = stat(a); r.page.ref.R3.variants[v].lone.links.whole = stat(b); }), "F14");
    ok("F14: R1 and R3 within 15 percent of each other, measured against their MEAN: 2.15 and 1.85 are exactly 15 percent apart and hold, 2.16 and 1.85 are red, in either order, in each variant (the mean, not the smaller or the larger, is the denominator)", f14("mosaic", 2.15, 1.85) === true && f14("mosaic", 1.85, 2.15) === true && f14("mosaic", 2.16, 1.85) === false && f14("smooth", 2.15, 1.85) === true && f14("smooth", 1.85, 2.16) === false);
    ok("F14: equal runs hold; a 20 percent gap is red; the F13 numbers are not asked of it (R1 and R3 both far from 47.6's but close to each other hold F14)", f14("mosaic", 4, 4) === true && f14("mosaic", 4, 5) === false && f14("smooth", 9, 9.1) === true);
    ok("F14's detail: R1, R3 and their gap in percent of the mean, per variant", rowOf(good(), "F14").detail === "mosaic: 3.80 and 3.90 (2.60 percent); smooth: 5.10 and 5.20 (1.94 percent)");
    ok("the texts of F13 and F14 carry their tolerances in percent as registered: 25 percent of 3.8 ms and 5.1 ms, and 15 percent of each other", /within 25 percent of 3\.8 ms \(mosaic\) and 5\.1 ms \(smooth\)/.test(rowOf(good(), "F13").text) && /within 15 percent of each other \(of their mean\)/.test(rowOf(good(), "F14").text));
    ok("F13 and F14 read the REFERENCE runs' whole-frame medians, not the fast run's (the fast run at 99 changes neither)", heldOf(edit((r) => { r.page.variants.mosaic.lone.links.whole = stat(99); }), "F13") === true && heldOf(edit((r) => { r.page.variants.mosaic.lone.links.whole = stat(99); }), "F14") === true);
}
{   // the tolerance's own edges, and readings that are not finite numbers
    const EPS = 1e-9, f5 = (m) => heldOf(edit((r) => { r.page.pooled.step = stat(m); }), "F5"), held = (id, mut) => heldOf(edit(mut), id);
    ok("the tolerance on a bound is 1e-9 and INCLUSIVE: 0.45 less 1e-9 and 1.0 plus 1e-9 are inside F5's range; two billionths outside either end is not", f5(0.45 - EPS) === true && f5(1.0 + EPS) === true && f5(0.45 - 2 * EPS) === false && f5(1.0 + 2 * EPS) === false);
    ok("an infinite reading is never evidence: a ratio of Infinity (F6, fast median 5e-324) or a gain of Infinity (F8, both references infinite) does not clear a lower bound; -Infinity does not clear an upper one (F9's p90, F12's median)", held("F6", (r) => { r.page.pooled.step = stat(5e-324); }) === false && held("F8", (r) => { r.page.ref.R1.variants.mosaic.lone.links.whole = stat(Infinity); r.page.ref.R3.variants.mosaic.lone.links.whole = stat(Infinity); }) === false && held("F9", (r) => { r.page.variants.mosaic.lone.links.whole = stat(2.4, -Infinity, 7.0); }) === false && held("F12", (r) => { r.page.variants.mosaic.pipe.steps = stat(-Infinity); }) === false);
    ok("F15's clock is not evidence when it is infinite either way, or NaN", CF.gateRow(-Infinity).held === false && CF.gateRow(Infinity).held === false && CF.gateRow(NaN).held === false);
    ok("...and a reading that is NaN is not evidence either", held("F5", (r) => { r.page.pooled.step = stat(NaN); }) === false && held("F9", (r) => { r.page.variants.mosaic.lone.links.whole = stat(2.4, NaN, 7.0); }) === false);
}
{
    const g = CF.gateRow(150);
    ok("F15, the gate's clock: 150 s holds, a hair over is red, NaN is red; the id, the text with the 150 s, the detail in seconds", g.held === true && g.id === "F15" && /runs in 150 s or less here/.test(g.text) && g.detail === "150.0 s" && CF.gateRow(150.01).held === false && CF.gateRow(NaN).held === false && CF.gateRow(10).held === true && CF.gateRow(undefined).held === false && CF.gateRow(9.5).detail === "9.50 s" && CF.gateRow(10).held === true);
}

// ============================================================================================================================================
sec("7. THE REPORT");
{
    const r = good(); r.page.models = { R1: "reference", F: "createFastModel", R3: "reference" };
    r.page.variants.mosaic.lone.links.step = stat(0.7); r.page.ref.R1.variants.mosaic.lone.links.step = stat(2.1); r.page.ref.R3.variants.mosaic.lone.links.step = stat(2.3);
    r.page.variants.mosaic.pipe.wall = [1.25, 1.5, 1.75]; r.page.ref.R1.variants.mosaic.pipe.wall = [3.25, 3.5, 3.75]; r.page.ref.R3.variants.mosaic.pipe.wall = [4.25, 4.5, 4.75];
    r.page.ref.R1.pooled.step = stat(2.0); r.page.ref.R3.pooled.step = stat(2.2); r.hear = true; r.size = 256; r.software = false;
    r.page.vs.nAct.R1 = { equal: false, compared: 12, bad: ["mosaic-lone-loom"] }; r.page.vs.values.R1 = { equal: false, frames: 471, bad: 3 }; r.page.vs.values.R3 = { equal: false, frames: 471, bad: 4 };
    r.page.vs.nAct.R3 = { equal: false, compared: 12, bad: ["smooth-pipe-pass", "mosaic-lone-pass"] }; r.page.vs.refs = { equal: false, compared: 12, bad: ["smooth-lone-recede"] };
    r.page.same.pipeMosaic = { equal: false, frames: 471, bad: 2 }; r.page.same.pipeSmooth = { equal: false, frames: 471, bad: 5 };
    r.page.frames = { loom: 157, recede: 120, pass: 90 }; r.page.variants.mosaic.lone.links.gpu = stat(1.6, 1.6, 1.6, 1.6, 9); r.key.mosaic.recede = rd(2, 7, 1);   // every number its own: frames per flight, the link counts, the key's spikes
    const L = CF.formatReport(r), text = L.join("\n");
    ok("every report line carries the marker; the first names the adapter, the cube, the cells, the hearing, the flights and the three runs", L.every((l) => l.startsWith("  ----  ")) && /adapter: nvidia pascal \(hardware\); cube 256; 757 cells; hearing on; flights loom 157, recede 120, pass 90 frames; the chain run three times in one page: R1 \(reference\), F \(fast\), R3 \(reference\)/.test(L[0]));
    ok("the models line names the model each run used; the builds line the builds", /the model each run used: R1 reference, F createFastModel, R3 reference/.test(text) && /built once: frame 100\.0 ms, maps 200\.0 ms/.test(text));
    ok("each variant's LONE line: every link as fast | R1 | R3, each number from its own run; the fast frame's p90, max and count", /MOSAIC LONE medians, ms \(fast \| R1 \| R3\): gpu 1\.600 \| 1\.600 \| 1\.600, bridge 0\.100 \| 0\.100 \| 0\.100, step 0\.700 \| 2\.100 \| 2\.300; the frame 2\.400 \| 3\.800 \| 3\.900; fast frame p90 3\.10, max 7\.00 over 10 frames/.test(text) && /SMOOTH LONE medians, ms \(fast \| R1 \| R3\): gpu 1\.900 \| 1\.900 \| 1\.900, bridge 1\.300 \| 1\.300 \| 1\.300, step 0\.700 \| 2\.000 \| 2\.000; the frame 3\.800 \| 5\.100 \| 5\.200; fast frame p90 4\.90, max 8\.50 over 10 frames/.test(text));
    ok("each variant's PIPELINED line: the step medians as fast | R1 | R3 and the wall a frame by flight of each run, in its own place", /MOSAIC PIPELINED step median, ms \(fast \| R1 \| R3\): 1\.400 \| 3\.100 \| 3\.100; wall a frame by flight: fast 1\.25, 1\.50, 1\.75; R1 3\.25, 3\.50, 3\.75; R3 4\.25, 4\.50, 4\.75/.test(text) && /SMOOTH PIPELINED step median, ms \(fast \| R1 \| R3\): 2\.800 \| 3\.800 \| 3\.800; wall a frame by flight: fast 1\.00, 1\.00, 1\.00/.test(text));
    ok("the pooled step line: fast | R1 | R3 and the paired ratio", /the model's step pooled over both lone passes, ms \(fast \| R1 \| R3\): 0\.700 \| 2\.000 \| 2\.200; paired ratio 3\.00 x/.test(text));
    ok("a reading line for every variant and flight (six), the fast chain's against the key path's, each variant's own key", L.filter((l) => /^  ----  (mosaic|smooth) (loom|recede|pass): fast chain/.test(l)).length === 6 && /mosaic loom: fast chain 90 spikes, first frame 152 \(40\.0 degrees\), N_act peak 10 at 5; key path 90 spikes, first frame 152, N_act peak 10/.test(text) && /smooth loom: fast chain 90 spikes, first frame 150 \(40\.0 degrees\), N_act peak 11 at 5; key path 90 spikes, first frame 150, N_act peak 11/.test(text) && /mosaic recede: fast chain 0 spikes, first frame none \(- degrees\)[^\n]*key path 2 spikes, first frame 7/.test(text));
    ok("the equality lines: the fast run's readings against R1 and R3 (with the differing flights named), R1 against R3; the values against R1 and R3 and the pipelined against lone", /the fast run's readings against R1: 11 of 12 equal \(DIFFER mosaic-lone-loom\); against R3: 10 of 12 equal \(DIFFER smooth-pipe-pass, mosaic-lone-pass\); R1 against R3: 11 of 12 equal/.test(text) && /the fast run's card values against R1's: 3 of 471 frames differ; against R3's: 4 of 471; pipelined against lone in the fast run: mosaic 2, smooth 5 frames differ/.test(text));
    ok("the values' error and the node's re-run lines", /the card's values against the key's \(percent of full scale\): median 0\.010, p95 1\.000, max 3\.000, over 1000 values/.test(text) && /the node's re-run of the fast page's values through the reference model: equal/.test(text) && /re-run of the fast page's values through the reference model: DIFFER mosaic-loom, smooth-pass/.test(CF.formatReport({ ...r, rerun: { equal: false, bad: ["mosaic-loom", "smooth-pass"] } }).join("\n")) && /through the reference model: not made/.test(CF.formatReport({ ...r, rerun: null }).join("\n")));
    ok("every forecast row prints as its id, its verdict, its text and, after three spaces, its own detail", CF.forecastRows(r).every((x) => L.includes(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`)) && CF.forecastRows(r).length === 14);
    const safe = (pg) => { try { return CF.formatReport({ ...r, page: pg }); } catch (e) { return null; } }, lacks = (pg) => { const q = safe(pg); return q !== null && !q.some((l) => /LONE medians|PIPELINED step|the fast run's readings against R1|card values against R1/.test(l)); };
    ok("a page without R3, without R1, without the comparisons or without any references reports without throwing, and leaves the paired and equality lines out", lacks({ ...r.page, ref: { R1: r.page.ref.R1 } }) && lacks({ ...r.page, ref: { R3: r.page.ref.R3 } }) && lacks({ ...r.page, vs: undefined }) && lacks({ ...r.page, ref: undefined }));
    ok("the 14 forecast rows print last, each HELD, MISSED or NOT READ with its text and detail", L.filter((l) => /FORECAST F\d+:/.test(l)).length === 14 && /FORECAST F1: MISSED -- /.test(text) && /FORECAST F2: HELD -- /.test(text) && /FORECAST F6: HELD -- /.test(text) && L.slice(-14).every((l) => /FORECAST F\d+:/.test(l)) && CF.formatReport({ ...r, software: true }).filter((l) => /FORECAST F(5|9|14): NOT READ/.test(l)).length === 3);
    ok("without the key or the error the lines say so and do not throw; without the references the paired lines are left out", (() => { const q = CF.formatReport({ ...r, key: null, err: null }).join("\n"); const q2 = CF.formatReport({ ...r, page: { ...r.page, ref: undefined } }); return /key path not read/.test(q) && !/the card's values against the key's/.test(q) && !q2.some((l) => /LONE medians/.test(l)) && q2.some((l) => /FORECAST F1/.test(l)); })());
}

// ============================================================================================================================================
sec("8. THE COMMAND, through a scripted page runner");
const nn2 = 5;
const keyValues = (e, rows) => rows.map((_, i) => Float32Array.from({ length: nn2 }, (_, c) => 0.25 + 0.01 * ((i + c) % 7)));
const scriptedKit = (how, o = {}) => {
    const wref = world({ F: 2, n: nn2 }), asks = [];
    const kit = {
        eye: () => ({}), units: () => wref.units, maps: () => wref.maps, pieces: o.nodePieces || { ...wref.pieces, createModel: wref.named("refmodel", 0) }, keyValues, hardwareArgs: ["--hw-arg"],
        runPage: async (req) => {
            asks.push(req);
            if (how === "skipped") return o.noReason ? { skipped: true } : { skipped: true, reason: "no gpu" };
            if (how === "failed") return o.failWith || { ok: false, reason: "page died" };
            if (how === "empty") return { ok: true, result: null };
            const wq = world({ F: req.args.frames, n: nn2 }), refM = wq.named("refmodel", 5), fastM = wq.named("createFastModel", 1, o.bump || 0);
            const pg = await CF.runTriple({ frame: wq.frame, flights: wq.flights, maps: wq.maps, units: wq.units, now: wq.now, warmup: req.args.warmup, pieces: wq.pieces, refPieces: { createModel: refM }, fastPieces: { createModel: fastM } });
            pg.cone = o.cone || { gather: { fwhmDeg: 5, cutFwhm: 2 }, eye: { fwhmDeg: 5, cutFwhm: 2 } }; if (o.noCone) delete pg.cone; pg.hearing = "hearing" in o ? o.hearing : req.args.hear; pg.size = "size" in o ? o.size : req.args.size;
            return { ok: true, adapter: { vendor: "nvidia", architecture: "pascal" }, software: "softwareFlag" in o ? o.softwareFlag : how === "software", pageErrors: o.pageErrors || [], result: { r: JSON.parse(JSON.stringify(pg)), errs: o.errs || [] } };
        },
    };
    return { kit, asks };
};
{
    const s = scriptedKit("hardware"), r = await X.runChainFast({ size: 32, frames: 4, warmup: 2, hardware: true, kit: s.kit });
    ok("the page is asked for the chain's argument (size, frames, warm-up, hearing as asked, the units' positions), this command's script, the chain's allowance, the engine root, and the hardware arguments when hardware is asked", s.asks.length === 1 && eq(s.asks[0].args, { size: 32, frames: 4, warmup: 2, hear: true, units: [{ x: 1, y: 1 }, { x: 2, y: 2 }] }) && s.asks[0].script === X.PAGE_SCRIPT && s.asks[0].timeoutMs === 1800000 && s.asks[0].engineRoot === ENG && eq(s.asks[0].launchArgs, ["--hw-arg"]));
    ok("the record: not skipped, not failed, the adapter named, hardware (software false), hearing as the page said, size, frames, not shortened at 4 of 157? (it IS shortened)", r.skipped === false && r.failed === false && r.adapter === "nvidia pascal" && r.software === false && r.hardwareAsked === true && r.hear === true && r.size === 32 && r.frames === 4 && r.shortened === true && eq(r.pageErrors, []));
    ok("the page's values are NOT in the record; the page's own fields are (variants, references, comparisons, models)", !("values" in r.page) && eq(Object.keys(r.page.variants), VS) && eq(Object.keys(r.page.ref), ["R1", "R3"]) && eq(Object.keys(r.page.vs), ["nAct", "values", "refs"]) && eq(r.page.models, { R1: "refmodel", F: "createFastModel", R3: "refmodel" }));
    ok("this side graded the FAST page: the key path for every variant and flight, the values' error over 3 x 4 x 5 values, and the re-run of the page's values through the REFERENCE model in node, equal", KS.every((k) => VS.every((v) => r.key[v][k] && r.key[v][k].theta === 4)) && r.err.n === 3 * 4 * nn2 && r.rerun.equal === true && eq(r.rerun.bad, []));
    const sb = scriptedKit("hardware", { bump: 1 }), rb = await X.runChainFast({ size: 32, frames: 4, warmup: 2, kit: sb.kit });
    ok("a fast model that is one active unit off in the page: the node's re-run through the REFERENCE model differs in every pair, and F1's comparison in the page says so too", rb.rerun.equal === false && rb.rerun.bad.length === 6 && rb.page.vs.nAct.R1.equal === false && rb.page.vs.refs.equal === true && CF.forecastRows(rb).find((x) => x.id === "F1").held === false && CF.forecastRows(rb).find((x) => x.id === "F2").held === false);
    const sd = scriptedKit("software"), rd2 = await X.runChainFast({ kit: sd.kit });
    ok("by default: cube 256, 157 flights' frames, 8 warm-up frames, hearing OFF, no hardware arguments; a software adapter says so; not shortened", sd.asks[0].args.size === 256 && sd.asks[0].args.frames === 157 && sd.asks[0].args.warmup === 8 && sd.asks[0].args.hear === false && !("launchArgs" in sd.asks[0]) && rd2.software === true && rd2.hardwareAsked === false && rd2.shortened === false && rd2.hear === false);
    const sk = scriptedKit("skipped"), rs = await X.runChainFast({ kit: sk.kit });
    ok("a skipped page is a skipped record with the reason, nothing graded", rs.skipped === true && rs.reason === "no gpu" && !("page" in rs));
    const fl = scriptedKit("failed"), rf = await X.runChainFast({ kit: fl.kit }), em = await X.runChainFast({ kit: scriptedKit("empty").kit });
    ok("a page that failed, or returned nothing, is a failed record with the reason", rf.failed === true && rf.reason === "page died" && em.failed === true && /the page returned nothing/.test(em.reason));
    const de = await X.runChainFast({ kit: scriptedKit("hardware", { errs: ["lost 1", "lost 2"] }).kit });
    ok("device errors from the page are a failure that names them", de.failed === true && /the device reported errors: lost 1 \| lost 2/.test(de.reason));
    const cn = await X.runChainFast({ kit: scriptedKit("hardware", { cone: { gather: { fwhmDeg: 5, cutFwhm: 2 }, eye: { fwhmDeg: 4, cutFwhm: 2 } } }).kit }), cn2 = await X.runChainFast({ kit: scriptedKit("hardware", { cone: { gather: { fwhmDeg: 5, cutFwhm: 2 }, eye: { fwhmDeg: 5, cutFwhm: 3 } } }).kit });
    ok("a cone that is not the eye's (the FWHM or the cut) is a failure that names both", cn.failed === true && /the card's cone is not the eye's: the gather's FWHM 5 and cut 2 against the eye's 4 and 2/.test(cn.reason) && cn2.failed === true && /cut 2 against the eye's 5 and 3/.test(cn2.reason));
    const pe = await X.runChainFast({ frames: 4, kit: scriptedKit("hardware", { pageErrors: ["a console error"] }).kit });
    ok("the page's errors are carried in the record", eq(pe.pageErrors, ["a console error"]));
    const nr = await X.runChainFast({ kit: scriptedKit("skipped", { noReason: true }).kit });
    ok("a skipped page that gave no reason says so in words", nr.skipped === true && nr.reason === "no reason given");
    const ff = (failWith) => X.runChainFast({ kit: scriptedKit("failed", { failWith }).kit });
    ok("a failed page names its reason; failing that its error; failing that its page errors, joined; failing that it says the page returned nothing", (await ff({ ok: false, reason: "R", error: "E", pageErrors: ["P"] })).reason === "R" && (await ff({ ok: false, error: "E", pageErrors: ["P"] })).reason === "E" && (await ff({ ok: false, pageErrors: ["P1", "P2"] })).reason === "P1 | P2" && (await ff({ ok: false })).reason === "the page returned nothing");
    ok("a page that says it is not ok is a failure even with a result in hand; a page that is ok but has no run in its result is a failure too; an ok page whose result is missing altogether is a failure", (await ff({ ok: false, reason: "threw", result: { r: { cone: {} }, errs: [] } })).failed === true && (await ff({ ok: true, result: { errs: [] } })).failed === true && (await ff({ ok: true })).failed === true);
    const rsz = await X.runChainFast({ frames: 4, kit: scriptedKit("software", { size: 48 }).kit });
    ok("the record's cube size is what the PAGE says it ran at (48), not what was asked (256 by default)", rsz.size === 48 && rsz.failed === false);
    const nc = await X.runChainFast({ frames: 4, kit: scriptedKit("hardware", { noCone: true }).kit });
    ok("a page that returns no cone is a failure with the cone's message, not an exception", nc.failed === true && /the card's cone is not the eye's: the gather's FWHM undefined/.test(nc.reason));
    const sf = await X.runChainFast({ frames: 4, kit: scriptedKit("hardware", { softwareFlag: undefined }).kit }), sg = await X.runChainFast({ frames: 4, kit: scriptedKit("hardware", { softwareFlag: null }).kit });
    ok("a page that does not say whether its adapter is software is read as software; only `false` is hardware", sf.software === true && sg.software === true);
    const hr = await X.runChainFast({ frames: 4, hardware: true, kit: scriptedKit("hardware", { hearing: false }).kit }), hs = await X.runChainFast({ frames: 4, hardware: false, kit: scriptedKit("software", { hearing: true }).kit });
    ok("hearing in the record is what the PAGE says it did, not what was asked: hardware asked and the page says off is off, software asked and the page says on is on", hr.hear === false && hr.hardwareAsked === true && hs.hear === true && hs.hardwareAsked === false);
    const LU = (await import("./flyEyeLattice.mjs")).loadUnits, dk = scriptedKit("skipped"); delete dk.kit.units; delete dk.kit.eye;
    await X.runChainFast({ frames: 4, kit: dk.kit });
    const rightUnits = LU("R").map((u) => ({ x: u.x, y: u.y })), leftUnits = LU("L").map((u) => ({ x: u.x, y: u.y }));
    ok("by default the page is given the model's RIGHT-side units (57 of them), not the left's", rightUnits.length === 57 && eq(dk.asks[0].args.units, rightUnits) && !eq(rightUnits, leftUnits));
}
{
    const out = [], errs = [], files = {}, io = (kit) => ({ out: (l) => out.push(l), err: (l) => errs.push(l), writeFile: (p, t) => { files[p] = t; }, kit });
    const reset = () => { out.length = 0; errs.length = 0; for (const k of Object.keys(files)) delete files[k]; };
    let code = await X.main(["--size", "32", "--frames", "4", "--warmup", "2"], io(scriptedKit("software").kit));
    ok("a run prints the report, the SHORTENED line first, then the report's lines, then one FASTCHAIN_JSON line that parses; exit 0", code === 0 && /SHORTENED: 4 frames a flight, not the registered 157; this is a try-out and not register 49's experiment/.test(out[0]) && out.filter((l) => l.startsWith("FASTCHAIN_JSON ")).length === 1 && out[out.length - 1].startsWith("FASTCHAIN_JSON ") && !!JSON.parse(out[out.length - 1].slice(15)).page && out.slice(0, -1).every((l) => l.startsWith("  ----  ")) && errs.length === 0);
    ok("the report in the output is the module's, for this record (the three runs, the 14 forecasts)", out.some((l) => /the chain run three times in one page/.test(l)) && out.filter((l) => /FORECAST F\d+:/.test(l)).length === 14);
    reset(); code = await X.main(["--frames", "4", "--warmup", "2"], io(scriptedKit("software").kit));
    ok("an ordinary run prints no NOTE line: the angle note is for a re-run that differs in the angle's last bits, and an empty list of such pairs is not one", code === 0 && out.length > 20 && !out.some((l) => /NOTE:/.test(l)));
    reset(); code = await X.main(["--size", "32", "--frames", "4", "--warmup", "2", "--json"], io(scriptedKit("software").kit));
    ok("--json prints the JSON line only", code === 0 && out.length === 1 && out[0].startsWith("FASTCHAIN_JSON "));
    reset(); code = await X.main(["--frames", "4", "--warmup", "2", "--out", "/x/y.json"], io(scriptedKit("software").kit));
    ok("--out writes the record, pretty-printed with a final newline, to the path given", code === 0 && Object.keys(files).join() === "/x/y.json" && /\n$/.test(files["/x/y.json"]) && JSON.parse(files["/x/y.json"]).page.n === 5 && JSON.parse(files["/x/y.json"]).adapter === "nvidia pascal" && /\n {1}"skipped"/.test(files["/x/y.json"]));
    reset(); const bad = io(scriptedKit("software").kit); bad.writeFile = () => { throw new Error("disk full"); }; code = await X.main(["--frames", "4", "--warmup", "2", "--out", "/x/y.json"], bad);
    ok("a file that cannot be written exits 1 after printing the report, naming the path and the reason", code === 1 && errs.some((l) => /\[flyChainFast\] could not write --out \/x\/y\.json: disk full/.test(l)) && out.some((l) => l.startsWith("FASTCHAIN_JSON ")));
    reset(); code = await X.main(["--frames", "4"], io(scriptedKit("skipped").kit));
    ok("no page here: exit 3, one line on stderr with the reason, nothing on stdout", code === 3 && eq(errs, ["[flyChainFast] no WebGPU page here: no gpu"]) && out.length === 0);
    reset(); code = await X.main(["--frames", "4"], io(scriptedKit("failed").kit));
    ok("a failed page: exit 3 with the reason", code === 3 && eq(errs, ["[flyChainFast] the chain's run did not run: page died"]) && out.length === 0);
    for (const argv of [["--eyemap", "m.json"], ["--eyemap=m.json"], ["--frames", "4", "--eyemap"]]) { reset(); code = await X.main(argv, io(scriptedKit("software").kit)); ok(`${argv.join(" ")} is refused by name, exit 2, and no page was asked`, code === 2 && errs.length === 1 && /\[flyChainFast\] --eyemap is not taken in this round: the chain runs the generic eye only, and Zhao's values stay outside the repository \(register 49; Keith 2026-11-30\)/.test(errs[0]) && out.length === 0); }
    reset(); const sz = scriptedKit("software"); code = await X.main(["--size", "3"], io(sz.kit));
    ok("a bad size is refused, exit 2, by name, and no page was asked", code === 2 && errs.some((l) => /flyChainFast/.test(l) && /--size 3/.test(l)) && sz.asks.length === 0);
    reset(); code = await X.main(["--bogus"], io(scriptedKit("software").kit));
    ok("an option the command does not take is refused, exit 2, by the tool's own name", code === 2 && errs.some((l) => /flyChainFast/.test(l) && /--bogus/.test(l)));
    reset(); code = await X.main(["--frames", "1"], io(scriptedKit("software").kit));
    ok("--frames 1 (the chain's own bound is 2) and --warmup 0 are refused; --hardware asks the hardware arguments", code === 2 && (await X.main(["--warmup", "0"], io(scriptedKit("software").kit))) === 2 && await (async () => { const sh = scriptedKit("hardware"); const c = await X.main(["--hardware", "--frames", "3"], io(sh.kit)); return c === 0 && sh.asks[0].args.hear === true && eq(sh.asks[0].launchArgs, ["--hw-arg"]); })());
    // the angle note: the node's re-run differs from the page's by the last bits of the first-spike angle
    reset(); const pageRead = (run, theta) => ({ spikes: run.spikes.length, firstFrame: run.spikes.length ? 0 : null, firstTheta: 40, nActMax: Math.max(...run.nAct), theta: theta.length });
    const angleKit = scriptedKit("software"); const wp = world({ F: 2, n: nn2 }); wp.pieces.readRun = pageRead;
    const nodePieces = { ...wp.pieces, createModel: wp.named("refmodel", 0), readRun: (run, theta) => ({ ...pageRead(run, theta), firstTheta: 40 + 1e-12 }) };
    const kit2 = { ...angleKit.kit, pieces: nodePieces, runPage: async (req) => { const wq = world({ F: req.args.frames, n: nn2 }); wq.pieces.readRun = pageRead; const pg = await CF.runTriple({ frame: wq.frame, flights: wq.flights, maps: wq.maps, units: wq.units, now: wq.now, warmup: req.args.warmup, pieces: wq.pieces, refPieces: { createModel: wq.named("refmodel", 5) }, fastPieces: { createModel: wq.named("createFastModel", 1) } }); pg.cone = { gather: { fwhmDeg: 5, cutFwhm: 2 }, eye: { fwhmDeg: 5, cutFwhm: 2 } }; pg.hearing = false; pg.size = 32; return { ok: true, adapter: { vendor: "x", architecture: "y" }, software: true, pageErrors: [], result: { r: JSON.parse(JSON.stringify(pg)), errs: [] } }; } };
    code = await X.main(["--frames", "4", "--warmup", "2"], io(kit2));
    ok("when the node's re-run differs only in the first-spike angle's last bits (the two engines' Math), the check holds and the report adds a NOTE naming the pairs; --json adds no note", code === 0 && out.some((l) => /NOTE: the first-spike angle differs in its last bits \(within 1e-9 degrees\) in .*mosaic-loom/.test(l) && /register 47\.4/.test(l)) && JSON.parse(out[out.length - 1].slice(15)).rerun.equal === true);
}

// ============================================================================================================================================
sec("9. THE PAGE SCRIPT, read as text (a page cannot be run by a node gate; the real run below runs it)");
{
    const S = X.PAGE_SCRIPT;
    ok("it is the source of an async function of one argument, and it parses", /^async \(a\) => \{/.test(S) && (() => { try { new Function("return " + S); return true; } catch (e) { return false; } })());
    ok("it runs the TRIPLE: the pure module is loaded from the engine's origin and runTriple is what runs, not runChain", /const CF = await import\("\/brain\/flyChainFast\.mjs"\);/.test(S) && /await CF\.runTriple\(\{ frame, flights, maps, units: a\.units, warmup: a\.warmup, builds: \{ frame: t1 - t0, maps: t2 - t1 \} \}\)/.test(S) && !/CH\.runChain\(/.test(S));
    ok("it builds the frame module as the chain does: the eye's directions as axes, the pose, the cube size, hearing as asked, the registered ring of 2", /createFlyEyeFrame\(\{ device: dev, scene: flights\.loom\.views\[0\]\.scene, axes: Float64Array\.from\(eye\.dirs\), P: P0, size: a\.size, hear: a\.hear, ring: CH\.CHAIN_REGISTERED\.ring \}\)/.test(S));
    ok("it builds the three flights from the registered stimuli, the first a.frames rows of each, and both bridge maps from the generic eye", /for \(const k of CH\.CHAIN_REGISTERED\.stimuli\) \{ const rows = B\.stimulus\(k\)\.slice\(0, a\.frames\);/.test(S) && /makeFrameMap\(eye, "mosaic"\)/.test(S) && /makeFrameMap\(eye, "smooth"\)/.test(S) && /const eye = F\.makeEye\(\)/.test(S));
    ok("it asks for an OFFSCREEN WebGPU device of its own, and keeps the device's uncaptured errors", /requestDevice\(cv, \{ backend: "webgpu", offscreen: true \}\)/.test(S) && /errs\.push\(/.test(S) && /dev\.gpu\.addEventListener\("uncapturederror"/.test(S));
    ok("it returns the cone, the hearing and the size with the result, and the device's errors beside it", /r\.cone = cone; r\.hearing = frame\.hearing; r\.size = a\.size;/.test(S) && /return \{ r, errs \};/.test(S) && /uncapturederror/.test(S) && /cone = \{ gather: \{ fwhmDeg: gs\.fwhmDeg, cutFwhm: gs\.cutFwhm \}, eye: \{ fwhmDeg: F\.EYE\.fwhmDeg, cutFwhm: F\.EYE\.cutFwhm \} \}/.test(S));
    ok("it destroys the frame and the device whatever happens", /finally \{\s*try \{ if \(frame\) frame\.destroy\(\); \} catch \(e\) \{\}\s*try \{ dev\.destroy\(\); \} catch \(e\) \{\}/.test(S));
    const imports = [...S.matchAll(/import\("(\/[^"]+)"\)/g)].map((m) => m[1]);
    ok("every module it imports from the engine's origin is a file in the tree", imports.length === 8 && imports.every((p) => fs.existsSync(path.join(ENG, p))), imports.join(" "));
    ok("the pure module it runs imports its pieces from the engine's own files, and the model factory comes from brain/flyModelFast.mjs", /import \* as FM from "\.\/flyModelFast\.mjs";/.test(read("brain/flyChainFast.mjs")) && /createModel: FM\.createFastModel/.test(read("brain/flyChainFast.mjs")));
    ok("the page script names no eye map and no file of Zhao's", !/eyemap|zhao|\.json"/i.test(S));
}

// ============================================================================================================================================
sec("10. THE REGISTERED RECORD'S ROWS (section 13b's logic), driven by a scripted page runner: the section itself runs only where a hardware adapter is");
const registeredOnHardware = async (runChainFast) => {
    const probe = await runChainFast({ size: 32, frames: 4, warmup: 1, hardware: true });
    if (probe.skipped || probe.failed) return { made: false, why: `no hardware launch here (${probe.reason})` };
    if (probe.software !== false) return { made: false, why: `the hardware launch ran on a SOFTWARE adapter (${probe.adapter})` };
    const t0 = performance.now(), r = await runChainFast({ size: C.CHAIN_REGISTERED.size, frames: X.FLIGHT_FRAMES, warmup: C.CHAIN_REGISTERED.warmup, hardware: true });
    return { made: true, r, secs: (performance.now() - t0) / 1000 };
};
const hardwareRows = (r, regSecs) => [
    ["the registered run ran on a named hardware adapter: cube 256, 757 cells, 157 frames a flight, no shortening, no page error", r.skipped === false && r.failed === false && r.software === false && typeof r.adapter === "string" && r.adapter.length > 0 && r.size === 256 && r.page.n === 757 && eq(r.page.frames, { loom: 157, recede: 157, pass: 157 }) && r.shortened === false && eq(r.pageErrors, []), `${r.adapter}; hearing ${r.hear ? "on" : "off"}; ${regSecs.toFixed(1)} s`],
    ["the three runs used the models they were meant to: the reference, the FAST model (createFastModel), the reference", eq(r.page.models, { R1: "reference", F: "createFastModel", R3: "reference" }), `R1 ${r.page.models && r.page.models.R1}, F ${r.page.models && r.page.models.F}, R3 ${r.page.models && r.page.models.R3}`],
    ["LIVENESS at the registered size: the LOOM's last frame's values differ from its first's in at least 10 cells, and PASS's too", r.page.live.loom >= 10 && r.page.live.pass >= 10, `loom ${r.page.live.loom}, recede ${r.page.live.recede}, pass ${r.page.live.pass}`],
];
{
    const wref = world({ F: 2, n: nn2 });
    const scripted = (how) => { const asks = []; const sk = scriptedKit(how === "hardware" ? "software" : how); const kit = { ...sk.kit, runPage: async (req) => { asks.push(req.args); const res = await sk.kit.runPage(req); if (how === "hardware" && res.ok) res.software = false; return res; } };
        return { asks, run: async (o) => { if (how === "hardware" && o.size === 256) await new Promise((res) => setTimeout(res, 120)); return X.runChainFast({ ...o, kit }); } }; };
    const sw = scripted("software"), g1 = await registeredOnHardware(sw.run);
    ok("a hardware launch that ran on a SOFTWARE adapter stops after the probe: nothing registered is made, and the reason names the adapter", g1.made === false && /the hardware launch ran on a SOFTWARE adapter \(nvidia pascal\)/.test(g1.why) && sw.asks.length === 1 && eq(sw.asks[0].size, 32));
    const sk = scripted("skipped"), g2 = await registeredOnHardware(sk.run), fl = scripted("failed"), g3 = await registeredOnHardware(fl.run);
    ok("a launch the harness skipped, or a page that failed, stops after the probe and says why", g2.made === false && /no hardware launch here \(no gpu\)/.test(g2.why) && sk.asks.length === 1 && g3.made === false && /no hardware launch here \(page died\)/.test(g3.why) && fl.asks.length === 1);
    const hw = scripted("hardware"), g4 = await registeredOnHardware(hw.run);
    ok("a hardware adapter gets the REGISTERED experiment: cube 256, 157 frames, 8 warm-up frames, hearing on, after a probe of cube 32; not shortened; its clock is a number", g4.made === true && hw.asks.length === 2 && hw.asks[1].size === 256 && hw.asks[1].frames === 157 && hw.asks[1].warmup === 8 && hw.asks[1].hear === true && g4.r.failed === false && g4.r.frames === 157 && g4.r.shortened === false && g4.r.size === 256 && g4.r.software === false && g4.r.hardwareAsked === true && Number.isFinite(g4.secs) && g4.secs >= 0.1 && g4.secs < 600);
    const recFile = path.join(ENG, "brain", "flyChainFast.reading.json");
    if (!fs.existsSync(recFile)) say("the committed registered SwiftShader record (brain/flyChainFast.reading.json) is not there yet: its rows are added when it is");
    else {
        const rec = JSON.parse(fs.readFileSync(recFile, "utf8")), hwr = () => ({ ...JSON.parse(JSON.stringify(rec)), software: false }), failed = (r) => hardwareRows(r, 12.3).filter(([, c]) => !c).length, good3 = hardwareRows(hwr(), 12.3);
        ok("the section's rows: three rows, all HOLD on a registered-size record (the committed SwiftShader one, its software flag turned off); the detail names the adapter, hearing, the seconds, the models, and each flight's own liveness number", good3.length === 3 && good3.every(([, c]) => c === true) && /^google swiftshader; hearing off; 12\.3 s$/.test(good3[0][2]) && /^R1 reference, F createFastModel, R3 reference$/.test(good3[1][2]) && /^loom \d+, recede \d+, pass \d+$/.test(good3[2][2]));
        const brk = (f) => { const r = hwr(); f(r); return failed(r); };
        ok("...each condition of the first row, broken alone, turns it red: skipped, failed, software, no adapter name, an empty one, size 255, 756 cells, a flight of 156 frames, shortened, a page error", [(r) => { r.skipped = true; }, (r) => { r.failed = true; }, (r) => { r.software = true; }, (r) => { delete r.adapter; }, (r) => { r.adapter = ""; }, (r) => { r.size = 255; }, (r) => { r.page.n = 756; }, (r) => { r.page.frames.pass = 156; }, (r) => { r.shortened = true; }, (r) => { r.pageErrors = ["x"]; }].every((f) => brk(f) >= 1));
        ok("...the models row: the fast model in the wrong run, a reference where the fast one should be, and a missing field are each red", brk((r) => { r.page.models.F = "reference"; }) === 1 && brk((r) => { r.page.models.R3 = "createFastModel"; }) === 1 && brk((r) => { r.page.models.R1 = "createFastModel"; }) === 1 && brk((r) => { delete r.page.models; }) >= 1);
        ok("...and the liveness row: LOOM at 9 changed cells is red, PASS at 9 is red, both at 10 hold", brk((r) => { r.page.live.loom = 9; }) === 1 && brk((r) => { r.page.live.pass = 9; }) === 1 && brk((r) => { r.page.live.loom = 10; r.page.live.pass = 10; }) === 0 && brk((r) => { r.page.live.recede = 0; }) === 0);
        const live3 = hwr(); live3.page.live = { loom: 11, recede: 7, pass: 13 };
        ok("...and its detail names each flight's own number", hardwareRows(live3, 1)[2][2] === "loom 11, recede 7, pass 13" && hardwareRows(live3, 1)[2][1] === true);
    }
    ok("and a record prints (the report's lines and the forecasts' lines, F5 to F14 graded on a hardware adapter) without a verdict being asserted", (() => { const lines = CF.formatReport(g4.r); return lines.length > 20 && lines.every((l) => l.startsWith("  ----  ")) && CF.forecastRows(g4.r).every((x) => typeof x.held === "boolean"); })());
}

// ============================================================================================================================================
sec("11. A SMALL REAL RUN of the command (cube 32, 12 frames, 2 warm-up frames: a try-out, NOT the registered experiment)");
try {
    const browserWhy = H.webgpuSkipReason();
    if (browserWhy) say(`no browser with WebGPU here (${browserWhy}): the real run is skipped`);
    else {
        const t0 = performance.now(), p = run(["--size", "32", "--frames", "12", "--warmup", "2"]), secs = (performance.now() - t0) / 1000;
        ok("the command ran to the end (exit 0) with nothing on stderr", p.status === 0 && p.stderr === "", `${secs.toFixed(1)} s; ${String(p.stderr).slice(0, 200)}`);
        const jl = String(p.stdout).split("\n").find((l) => l.startsWith("FASTCHAIN_JSON ")), j = jl ? JSON.parse(jl.slice(15)) : null;
        ok("it printed one FASTCHAIN_JSON line, and it parses", !!j && String(p.stdout).split("\n").filter((l) => l.startsWith("FASTCHAIN_JSON ")).length === 1);
        ok("the report says it is shortened, and every report line carries the marker", /SHORTENED: 12 frames a flight/.test(p.stdout) && String(p.stdout).split("\n").filter((l) => l && !l.startsWith("FASTCHAIN_JSON")).every((l) => l.startsWith("  ----  ")));
        if (j) {
            ok("it ran the engine's own page on a named adapter, at cube 32, with 757 cells and 12 frames a flight", typeof j.adapter === "string" && j.adapter.length > 0 && typeof j.software === "boolean" && j.size === 32 && j.page.n === 757 && eq(j.page.frames, { loom: 12, recede: 12, pass: 12 }), `${j.adapter}, software ${j.software}`);
            ok("THE FAST MODEL REALLY RAN IN THE PAGE: the three runs used the reference, createFastModel, the reference", eq(j.page.models, { R1: "reference", F: "createFastModel", R3: "reference" }), JSON.stringify(j.page.models));
            ok("no page error, no values in the record, and hearing is off on this software launch", eq(j.pageErrors, []) && !("values" in j.page) && j.hear === false);
            ok("every run has its clocks: 36 lone frames a variant and 33 timed pipelined steps (the last frame of a flight is not timed), in the fast run and in each reference run", [j.page, j.page.ref.R1, j.page.ref.R3].every((q) => VS.every((v) => q.variants[v].lone.links.whole.n === 36 && q.variants[v].pipe.steps.n === 33 && q.variants[v].lone.links.gpu.min > 0)));
            ok("LIVENESS: the LOOM's last frame's values differ from its first's in at least 10 cells, and PASS's too (a chain that hands back the same words every frame cannot pass)", j.page.live.loom >= 10 && j.page.live.pass >= 10, `loom ${j.page.live.loom}, recede ${j.page.live.recede}, pass ${j.page.live.pass} of 757`);
            ok("the key path was read for every variant and flight, and the values' error has its 12 x 3 x 757 values", VS.every((v) => KS.every((k) => j.key[v][k] && j.key[v][k].frames === 12)) && j.err.n === 3 * 12 * 757);
            ok("the three runs ran the same 12 flights of 2 variants x 2 passes: 12 readings compared against each reference", j.page.vs.nAct.R1.compared === 12 && j.page.vs.nAct.R3.compared === 12 && j.page.vs.refs.compared === 12 && j.page.vs.values.R1.frames === 36);
            const rows = CF.forecastRows(j);
            ok("F5 to F14 read NOT READ on a software adapter (or are graded on a hardware one), and F1 to F4 are graded true or false", j.software === false || (rows.slice(0, 4).every((x) => typeof x.held === "boolean") && rows.slice(4).every((x) => x.held === null)));
            ok("THE EQUALITY ROWS HOLD in the try-out: F1 (the fast run's readings equal both references' in the page), F2 (the node's re-run through the reference equals the page's), F4 (the card's values equal R1's)", rows.filter((x) => ["F1", "F2", "F4"].includes(x.id)).every((x) => x.held === true), rows.filter((x) => ["F1", "F2", "F4"].includes(x.id)).map((x) => `${x.id} ${x.held}`).join(", "));
            say("the try-out's own F1 to F4 lines (a shortened run; read once here, said in the register's 49.1):");
            for (const l of String(p.stdout).split("\n")) if (/FORECAST F[1-4]:/.test(l)) console.log(l);
        }
        const p2 = run(["--eyemap", "m.json"]);
        ok("the real command refuses --eyemap by name and exits 2", p2.status === 2 && /--eyemap is not taken in this round/.test(p2.stderr));
        const p3 = run(["--size", "3"]);
        ok("the real command refuses a bad size and exits 2", p3.status === 2 && /--size 3/.test(p3.stderr));
    }
} catch (e) { ok("the small real run ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("12. THE REGISTERED EXPERIMENT (cube 256, 157 frames a flight, three chain runs), on a HARDWARE adapter only, printed (a software adapter's registered read is the command's own run, committed unread)");
let regSecs = 0;
try {
    const why = H.webgpuSkipReason();
    if (why) say(`no browser with WebGPU here (${why}): the registered run is not made by this gate`);
    else {
        const g = await registeredOnHardware((o) => X.runChainFast(o));
        if (!g.made) say(`${g.why}: the registered run is not made by this gate (its software read is the command's own run, node tools/ship/flyChainFast.mjs)`);
        else {
            regSecs = g.secs; const r = g.r;
            for (const [name, cond, detail] of hardwareRows(r, regSecs)) ok(name, cond, detail);
            say(`the registered experiment, launched with the harness's hardware arguments (hearing on), ${regSecs.toFixed(1)} s of this gate's clock, and the forecasts of section 49 of brain/FLY_ENGINE_VIEW_WIP.md:`);
            for (const l of CF.formatReport(r)) console.log(l);
            ok("the registered forecasts were graded and printed (a verdict is not asserted)", CF.forecastRows(r).every((x) => typeof x.held === "boolean"));
            console.log("FASTCHAIN_JSON " + JSON.stringify(r));
        }
    }
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("13. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000, row = CF.gateRow(secs);
    say(`forecast F15: ${row.held ? "HELD" : "MISSED"} -- ${row.text}   ${row.detail}${regSecs > 0 ? ` (of which the registered hardware run of section 12: ${regSecs.toFixed(1)} s; graded on the whole clock, as registered)` : ""} (the section 13 line is the last the gate prints before its verdict)`);
    ok("F15 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
