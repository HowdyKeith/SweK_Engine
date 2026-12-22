// WebGLEngine/tools/ship/flyBridgeSpread-selfcheck.mjs -- THE GATE OF brain/flyBridgeSpread.mjs (one fresh node process's measurement of the bridge's three copies, and the rows S1 to S5 over K of them) and tools/ship/flyBridgeSpread.mjs
// (the command that starts K fresh processes). Registered first: brain/FLY_ENGINE_VIEW_WIP.md section 52 part B, committed at 1cd90f557 before either file existed.
//
// Run: node tools/ship/flyBridgeSpread-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the files this round stands on and does not edit, by md5 (the bridge module, the bridge command, the chain module); the calibration loop (against its recurrence written out a second way); the rotation of the order; measureProcess
// on a SCRIPTED clock and scripted copies (the order the copies were made in, the frames each was given, the pass medians, the calibration before and after, the ratios, every refusal); the REAL copies on a real series (rows 140 to 155 of the
// loom through the answer key's path: reference, tuned and delta bit-equal, the words packRaw makes equal the bridge command's rawOf); Spearman's rank correlation on known cases; every forecast row S1 to S5 at its edges; the report; and the command
// (the key path read once, K children started one after another with the same input, the child's refusals, exits 0, 1, 2 and 3, --eyemap refused by name) through scripted children, then ONE real child process. The real K processes
// and the registered measurement are tools/ship/flyBridgeSpreadRun-selfcheck.mjs's. NOTHING HERE ASSERTS ON TIME.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read. I did not run the command before this gate was written.
// SABOTAGE LOG (38 sabotages: each written, run against this gate, restored md5-identical, logged only after it was run): ALL 38 RED BY NAME. (red rows in brackets)
//   module: B1 the calibration recurrence changes [1]; B2 the calibration reads the clock, not the difference [2]; B3 the order rotates by twice the index [6]; B4 one pass too many [7]; B5 a copy loses the first frame [6]; B6 every process uses order 0 [6]; B7 no
//     calibration after [1]; B8 the tuned ratio is upside down [1]; B9 the median is the minimum [2]; B10 ties take their first rank [1]; B11 the rank correlation is its absolute value [2]; B12 S1 is strict [1]; B13 S2 is inclusive [1]; B14 S3 uses 0.6 [1]; B15 S4 is
//     graded where S1 held [1]; B16 S4 asks 0.5 [1]; B17 S5 is graded off the rig [1]; B18 S5 allows 200 s [1]; B19 packRaw's count word is 0 [1]; B20 the default delta is the tuned bridge [1]; B21 the registration names another commit [1]; B22 the bound on the spread moves [2].
//   command: X1 --eyemap taken [2]; X2 the child number is not offset [2]; X3 the option's number is not offset back [3]; X4 every frame written at the start of the buffer [1]; X5 the key path reads one frame too many [1]; X6 a failed child does not stop the run [1];
//     X7 a failed run exits 0 [1]; X8 the registered passes count as shortened [1]; X9 the child allowance is not passed on [1]; X10 the child record carries index 0 [2]; X11 the child does not check its input [2]; X12 an unwritable --out exits 0 [1]; X13 the command runs
//     on import [1]; X14 --json prints the report anyway [1]; X15 the child is not told its passes [1]. Pin: P3 a pinned file gains a newline [1].
//   rows written after definitionGates named two exports no gate named (SPREAD_SPEC, runSpread), each swept: Z4 the spread spec loses --passes [4 red, one of them an uncaught exception, because the spec change makes every option fail]; Z5 runSpread defaults to 7 processes [1]; Z6 runSpread defaults to 2 passes [1].
// WHAT THE SWEEPS FOUND, said plainly. (a) A REAL DEFECT in the command, found by the gate's first run: the argument parser refuses a child option of 0 ("needs a positive number"), so process 0 of the real command could not start; my first real-child row used index 1 and
// passed over it. The child option is now the process's number from 1, and a row starts the first real child. (b) The first sweep had two zero-red sabotages: B7 (the scripted clock read the same before and after, so a calibration copied from `before` looked right; the
// clock now ticks twice as fast once the copies are done) and a sabotage of the Run gate whose precedence left the shortened flag true; X4's first pattern was not in the file. All were rewritten and went red on the re-run. (c) Bit-equality cannot tell the three copies
// apart (that is the point of the bridge), so the default copies' identity is read from the factories' own text, and the rank-correlation bound is held at 0.5 against 0.6 by a case of exactly 0.5.
"use strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyBridgeSpread.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
// BEFORE the command is imported: it must run only as the entry point (a command that ran on import would start real processes from inside this gate).
{
    const cmdText = fs.readFileSync(CMD, "utf8");
    if (!/\nconst isMain = process\.argv\[1\] && import\.meta\.url === pathToFileURL\(process\.argv\[1\]\)\.href;\nif \(isMain\) exitCleanly\(await main\(process\.argv\.slice\(2\), \{ out: \(l\) => console\.log\(l\), err: \(l\) => console\.error\(l\) \}\)\);/.test(cmdText)) {
        finished = true; console.log("  FAIL  the command runs only as the entry point: `const isMain = ...` and `if (isMain) exitCleanly(await main(process.argv.slice(2), { out, err }))` are what the command ends with"); process.exit(1);
    }
}
const X = await import("./flyBridgeSpread.mjs");
const XS = await import("./flyBridgeStep.mjs");
const LU = await import("./flyEyeLattice.mjs");
const BS = await import("../../brain/flyBridgeSpread.mjs");
const BX = await import("../../brain/flyBridgeFast.mjs");
const C = await import("../../brain/flyChain.mjs");
const B = await import("../../brain/flyEyeToFrame.mjs");
const F = await import("../../brain/flyEyeView.mjs");

const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const sec = (s) => console.log("\n" + s);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const md5 = (p) => crypto.createHash("md5").update(fs.readFileSync(path.join(ENG, p))).digest("hex");
const KINDS = ["reference", "tuned", "delta"];
const bitsOf = (a) => new Uint32Array(a.buffer, a.byteOffset, a.length);
const sameBits = (a, b) => { const x = bitsOf(a), y = bitsOf(b); if (x.length !== y.length) return false; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false; return true; };
const throws = (fn) => { try { fn(); return ""; } catch (e) { return String((e && e.message) || e); } };

sec("1. THE FILES THIS ROUND STANDS ON ARE NOT EDITED (md5), AND THE REGISTRATION IS WHAT SECTION 52 SAYS");
{
    const PIN = { "brain/flyBridgeFast.mjs": "b8122f857bc2f30ad111b60d03cd91fa", "tools/ship/flyBridgeStep.mjs": "8b3a7c4d4a16834ae5d5a8326a87bf14", "brain/flyChain.mjs": "d4c304c40edf2cd084f3efb74967bf89" };
    const off = Object.entries(PIN).filter(([p, h]) => md5(p) !== h).map(([p]) => p);
    ok("!! brain/flyBridgeFast.mjs, tools/ship/flyBridgeStep.mjs and brain/flyChain.mjs are the files the bridge and chain gates swept (this round edits none of them)", off.length === 0, off.length ? "CHANGED: " + off.join(", ") : "3 files, md5-identical");
    const wip = fs.readFileSync(path.join(ENG, "brain", "FLY_ENGINE_VIEW_WIP.md"), "utf8"), s52 = wip.split(/^## 52\. /m)[1] || "";
    ok("section 52 of the register holds the rows S1 to S5 and names its second build", ["S1", "S2", "S3", "S4", "S5"].every((id) => new RegExp("\\| " + id + " \\|").test(s52)) && /tools\/ship\/flyBridgeSpread\.mjs/.test(s52));
    const t = BS.SPREAD_THRESHOLDS, r = BS.SPREAD_REGISTERED;
    ok("!! the bounds are the register's table: reference max over min 1.3, tuned 2.0 x, delta 0.5 x, rank correlation 0.6, 150 s", t.refMaxOverMin === 1.3 && t.tunedOverRef === 2.0 && t.deltaOverRef === 0.5 && t.rankCorr === 0.6 && t.gateSeconds === 150 && Object.isFrozen(t), JSON.stringify(t));
    ok("the experiment is K = 8 fresh processes, the smooth variant over the loom's 157 frames, 3 passes a copy, in the copies reference, tuned, delta", r.processes === 8 && r.variant === "smooth" && r.stimulus === "loom" && r.frames === 157 && r.passes === 3 && eq(r.kinds, KINDS) && Number.isInteger(r.iterations) && Object.isFrozen(r), JSON.stringify(r));
    ok("the registration names section 52, its commit and S1 to S5; the command carries the same one", BS.REGISTRATION.section === 52 && BS.REGISTRATION.registeredAt === "1cd90f557" && eq(BS.REGISTRATION.forecasts, ["S1", "S2", "S3", "S4", "S5"]) && X.REGISTRATION === BS.REGISTRATION && X.FLIGHT_FRAMES === 157);
}

sec("2. THE CALIBRATION LOOP AND THE ORDER");
{
    let acc = 0; for (let i = 0; i < 1000; i++) acc = acc * 0.999999 + i * 1e-6;
    let t = 0; const c = BS.calibrate(1000, () => (t += 7));
    ok("calibrate(1000) returns the loop's result (the recurrence written out here, bit for bit) and the clock's difference in ms", c.acc === acc && c.ms === 7, `acc ${c.acc}, ms ${c.ms}`);
    const real = BS.calibrate(200000);
    ok("on the real clock a loop of 200000 steps has a finite positive time and a finite result", Number.isFinite(real.ms) && real.ms >= 0 && Number.isFinite(real.acc));
    ok("a calibration of no steps, or of 1.5, is refused by name", /calibrate: iterations 0/.test(throws(() => BS.calibrate(0))) && /calibrate: iterations 1.5/.test(throws(() => BS.calibrate(1.5))));
    ok("the order is the copies rotated by the process's index: 0 starts with the reference, 1 with tuned, 2 with delta, 3 is 0 again; every order has all three; an index of -1 is refused", eq(BS.orderFor(0), ["reference", "tuned", "delta"]) && eq(BS.orderFor(1), ["tuned", "delta", "reference"]) && eq(BS.orderFor(2), ["delta", "reference", "tuned"]) && eq(BS.orderFor(3), BS.orderFor(0)) && eq(BS.orderFor(7), BS.orderFor(1)) && /orderFor: index -1/.test(throws(() => BS.orderFor(-1))));
}

sec("3. measureProcess ON A SCRIPTED CLOCK AND SCRIPTED COPIES");
const scripted = (base, passes, nRaw) => {
    // the clock ticks 0.5 a reading; once every copy has run its calls it ticks 1.0, so that the calibration AFTER (1.0) reads differently from the one BEFORE (0.5)
    let t = 0, done = 0; const step = 0.5, total = 3 * passes * nRaw, log = { made: [], seen: { reference: [], tuned: [], delta: [] } }, make = {};
    for (const k of KINDS) make[k] = (map) => { log.made.push(k); let calls = 0; return (raw) => { t += base[k] * (1 + Math.floor(calls++ / nRaw)); done++; log.seen[k].push(raw); return raw; }; };
    return { now: () => (t += done >= total ? 2 * step : step), make, log, step };
};
{
    const raws = Array.from({ length: 5 }, (_, i) => Float32Array.from([i, i + 1, i + 2])), base = { reference: 1.0, tuned: 2.0, delta: 0.25 }, map = { n: 1 };
    const S = scripted(base, 3, raws.length), r = BS.measureProcess({ index: 1, map, raws, passes: 3, iterations: 10, now: S.now, make: S.make });
    ok("the copies were made in the process's rotated order (index 1: tuned, delta, reference), and the record says so", eq(S.log.made, ["tuned", "delta", "reference"]) && eq(r.order, ["tuned", "delta", "reference"]), S.log.made.join(","));
    ok("each copy was given the SAME frames in the same order, passes times over (5 frames x 3 passes = 15 calls each), the frames' own objects", KINDS.every((k) => S.log.seen[k].length === 15 && S.log.seen[k].every((raw, i) => raw === raws[i % 5])));
    ok("the pooled median of a copy is the middle pass's (the 3 passes take 1x, 2x, 3x the base): reference 2 x 1.0 + 0.5, tuned 2 x 2.0 + 0.5, delta 2 x 0.25 + 0.5; the pass medians are 1x, 2x, 3x", r.kinds.reference.median === 2.5 && r.kinds.tuned.median === 4.5 && r.kinds.delta.median === 1.0 && eq(r.kinds.reference.passMedians, [1.5, 2.5, 3.5]) && eq(r.kinds.delta.passMedians, [0.75, 1.0, 1.25]) && KINDS.every((k) => r.kinds[k].n === 15), JSON.stringify(KINDS.map((k) => r.kinds[k].median)));
    ok("the calibration was read before (0.5) and after (1.0, the scripted clock ticks twice as fast once the copies are done), with its mean; the ratios are tuned over reference and delta over reference", r.calibration.before === 0.5 && r.calibration.after === 1 && r.calibration.mean === 0.75 && Number.isFinite(r.calibration.sink) && r.ratios.tunedOverRef === 4.5 / 2.5 && r.ratios.deltaOverRef === 1.0 / 2.5 && r.frames === 5 && r.passes === 3 && r.index === 1, JSON.stringify(r.ratios));
    const slow = scripted({ reference: 1, tuned: 1, delta: 1 }, 1, 5), slow2 = scripted({ reference: 1, tuned: 1, delta: 1 }, 1, 5), a = BS.measureProcess({ index: 0, map, raws, passes: 1, iterations: 10, now: slow.now, make: slow.make }), b = BS.measureProcess({ index: 2, map, raws, passes: 1, iterations: 10, now: slow2.now, make: slow2.make });
    ok("the process's index only rotates the order: index 0 and index 2 give the same timings on the same scripted copies", a.kinds.reference.median === b.kinds.reference.median && eq(a.order, KINDS) && eq(b.order, ["delta", "reference", "tuned"]));
    const mk = (o) => () => BS.measureProcess({ index: 0, map, raws, make: S.make, ...o });
    ok("every refusal is by name: no environment, no map, one frame, a copy missing, a negative index, no passes, no clock", /measureProcess: an environment/.test(throws(() => BS.measureProcess(null))) && /measureProcess: map/.test(throws(mk({ map: null }))) && /measureProcess: raws/.test(throws(mk({ raws: [raws[0]] }))) && /measureProcess: make\.delta/.test(throws(mk({ make: { reference: S.make.reference, tuned: S.make.tuned } }))) && /measureProcess: index -1/.test(throws(mk({ index: -1 }))) && /measureProcess: passes 0/.test(throws(mk({ passes: 0 }))) && /measureProcess: now/.test(throws(mk({ now: 3 }))));
}

sec("4. THE REAL COPIES, ON A REAL SERIES (rows 140 to 155 of the loom, the answer key's path, the smooth map)");
{
    const eye = F.makeEye(), map = B.makeFrameMap(eye, "smooth"), kv = LU.keyValues(eye, B.stimulus("loom").slice(140, 156)).map((v) => Float32Array.from(v)), raws = kv.map((v) => BS.packRaw(v));
    ok("packRaw's words are the bridge command's rawOf's, bit for bit, and the value is the first word of three", kv.every((v, i) => sameBits(raws[i], XS.rawOf(v))) && raws[0].length === 3 * map.n && raws[3][3 * 5] === kv[3][5] && raws[3][3 * 5 + 1] === 1 && raws[3][3 * 5 + 2] === 1);
    const dm = BS.defaultMake(), ref = dm.reference(map), tun = dm.tuned(map), del = dm.delta(map);
    let badT = 0, badD = 0, badR = 0;
    for (const raw of raws) { const r = ref(raw), t = tun(raw), d = del(raw), direct = B.eyeFrame(map, C.cellValues(raw, map.n)); if (!sameBits(r.data, t.data)) badT++; if (!sameBits(r.data, d.data)) badD++; if (!sameBits(r.data, direct.data) || r.w !== direct.w || r.h !== direct.h) badR++; }
    ok("!! over 16 real frames the default copies agree bit for bit: tuned and delta equal the reference, and the reference is the chain's own bridge (eyeFrame of cellValues), and each factory is built by the bridge it is named for (read from the factory's own text: bit-equality cannot tell the three apart, which is the point of the bridge)", badT === 0 && badD === 0 && badR === 0 && eq(Object.keys(dm), KINDS) && /eyeFrame/.test(String(dm.reference)) && /createTunedBridge/.test(String(dm.tuned)) && /createDeltaBridge/.test(String(dm.delta)), `tuned ${badT}, delta ${badD}, reference ${badR} of 16 differ`);
    const rec = BS.measureProcess({ index: 2, map, raws, passes: 2, iterations: 20000 });
    ok("a real measureProcess (real copies, the real clock, 20000 calibration steps, 2 passes) has finite positive medians, 32 calls a copy, its rotated order, and survives a JSON round trip", KINDS.every((k) => rec.kinds[k].median > 0 && Number.isFinite(rec.kinds[k].median) && rec.kinds[k].n === 32) && eq(rec.order, BS.orderFor(2)) && Number.isFinite(rec.calibration.mean) && eq(JSON.parse(JSON.stringify(rec)), rec), KINDS.map((k) => `${k} ${rec.kinds[k].median.toFixed(3)} ms`).join(", ") + " (said, not asserted)");
}

sec("5. SPEARMAN, AND THE ROWS S1 TO S5 AT THEIR EDGES");
const rec = (i, ref, tun, del, cal) => ({ index: i, order: BS.orderFor(i), calibration: { before: cal, after: cal, mean: cal }, kinds: { reference: { median: ref }, tuned: { median: tun }, delta: { median: del } } });
const set = (refs, tuns, dels, cals) => ({ processes: refs.map((x, i) => rec(i, x, tuns[i], dels[i], cals[i])) });
const rowOf = (r, id) => BS.spreadRows(r).find((x) => x.id === id);
{
    const near = (a, b) => Math.abs(a - b) < 1e-9;
    ok("Spearman: identical ranks give 1, reversed give -1, [1,2,3,4] against [1,3,2,4] gives 0.8, ties take their mean rank ([1,1,2,3] against [1,2,3,4] gives 4.5 / sqrt(22.5)), a series that does not vary or fewer than 3 values give null", near(BS.spearman([1, 2, 3], [10, 20, 30]), 1) && near(BS.spearman([1, 2, 3], [9, 5, 1]), -1) && near(BS.spearman([1, 2, 3, 4], [1, 3, 2, 4]), 0.8) && near(BS.spearman([1, 1, 2, 3], [1, 2, 3, 4]), 4.5 / Math.sqrt(22.5)) && BS.spearman([2, 2, 2], [1, 2, 3]) === null && BS.spearman([1, 2], [1, 2]) === null && BS.spearman([1, 2, 3], [1, 2]) === null);
    const flat = [1, 1, 1, 1], ones = (k) => Array(k).fill(1), ok8 = (xs) => set(xs, xs.map((x) => x * 1.1), xs.map((x) => x * 0.3), ones(xs.length));
    ok("S1's edge: max over min of 1.3 HOLDS, 1.31 MISSES; one process alone cannot be graded (MISSED, 'no processes')", rowOf(ok8([1, 1.3, 1.15, 1.2]), "S1").held === true && rowOf(ok8([1, 1.31, 1.15, 1.2]), "S1").held === false && rowOf(ok8([1]), "S1").held === false && /no processes/.test(rowOf(ok8([1]), "S1").detail));
    ok("S2's edge: every tuned/reference below 2.0 HOLDS (1.999), exactly 2.0 in one process MISSES (the bound is 'at 2.0 or more')", rowOf(set(flat, flat.map((x) => x * 1.999), flat.map((x) => x * 0.3), ones(4)), "S2").held === true && rowOf(set(flat, [1, 1, 2.0, 1], flat.map((x) => x * 0.3), ones(4)), "S2").held === false && rowOf(set(flat, [1, 1, 4.2, 1], flat.map((x) => x * 0.3), ones(4)), "S2").held === false);
    ok("S3's edge: delta at 0.5 x the reference in every process HOLDS, 0.51 x in one process MISSES", rowOf(set(flat, flat, flat.map((x) => x * 0.5), ones(4)), "S3").held === true && rowOf(set(flat, flat, [0.5, 0.5, 0.51, 0.5], ones(4)), "S3").held === false);
    const spreadSet = (cals) => set([1, 2, 3, 4], [1, 2, 3, 4].map((x) => x * 1.1), [1, 2, 3, 4].map((x) => x * 0.3), cals);
    ok("S4 is NOT READ where S1 held (null, with the reason), and is graded where S1 missed", rowOf(set(flat, flat, flat, [5, 6, 7, 8]), "S4").held === null && /NOT READ: S1 held/.test(rowOf(set(flat, flat, flat, [5, 6, 7, 8]), "S4").detail) && typeof rowOf(spreadSet([1, 2, 3, 4]), "S4").held === "boolean");
    ok("S4's edge: a calibration that moves with the reference (rank correlation 1) HOLDS; rank correlation 0.6 HOLDS ([1,2,3,4,5] against [2,1,3,5,4] is 0.8: 0.6 is reached at [1,2,3,4,5] against [3,1,2,5,4]), anti-correlated or flat calibration MISSES",
        rowOf(spreadSet([1, 2, 3, 4]), "S4").held === true && (() => { const r = set([1, 2, 3, 4, 5], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5].map((x) => x * 0.3), [3, 1, 2, 5, 4]); return Math.abs(BS.spearman([3, 1, 2, 5, 4], [1, 2, 3, 4, 5]) - 0.6) < 1e-9 && rowOf(r, "S4").held === true; })() && rowOf(spreadSet([4, 3, 2, 1]), "S4").held === false && (() => { const r = set([1, 2, 3, 4, 5], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5].map((x) => x * 0.3), [3, 2, 1, 5, 4]); return Math.abs(BS.spearman([3, 2, 1, 5, 4], [1, 2, 3, 4, 5]) - 0.5) < 1e-9 && rowOf(r, "S4").held === false; })() && rowOf(spreadSet([2, 2, 2, 2]), "S4").held === false && /undefined/.test(rowOf(spreadSet([2, 2, 2, 2]), "S4").detail));
    const g = (s, p) => BS.gateRow(s, p);
    ok("S5 is graded on the rig only: 150 s on win32 HOLDS, 150.001 MISSES, and on linux it is NOT READ with the clock printed", g(150, "win32").held === true && g(150.001, "win32").held === false && g(10, "linux").held === null && /NOT READ: this is linux/.test(g(10, "linux").detail) && /10\.0 s/.test(g(10, "linux").detail) && g(1, "win32").id === "S5");
    const rows = BS.spreadRows(set([1, 1.2], [1.1, 1.3], [0.3, 0.4], [1, 1]));
    ok("spreadRows gives S1 to S4 in order, each with a text, a detail and held true, false or null", eq(rows.map((x) => x.id), ["S1", "S2", "S3", "S4"]) && rows.every((x) => typeof x.text === "string" && typeof x.detail === "string" && (x.held === true || x.held === false || x.held === null)));
    const none = BS.spreadRows({}), bad = BS.spreadRows({ processes: [{ index: 0 }, null, rec(1, 1, 1, 1, 1)] });
    ok("a record with no processes, or with entries that carry no copies, grades every graded row MISSED and does not throw", none.every((x) => x.held === false) && bad.every((x) => x.held === false));
}

sec("6. THE REPORT");
{
    const r = { ...set([1, 1.1, 1.2], [1.1, 1.2, 1.3], [0.3, 0.3, 0.3], [30, 31, 29]), platform: "test", nodeVersion: "v0", frames: 157, passes: 3 };
    r.processes.forEach((p) => { p.kinds.reference.passMedians = [1, 1, 1]; p.ratios = { tunedOverRef: 1.1, deltaOverRef: 0.3 }; });
    const L = BS.formatSpread(r), text = L.join("\n");
    ok("every line carries the `  ----  ` marker; one line a process (3), the four S rows print as FORECAST lines, and the header names the processes, the platform and the calibration", L.every((l) => l.startsWith("  ----  ")) && L.filter((l) => /process \d:/.test(l)).length === 3 && ["S1", "S2", "S3", "S4"].every((id) => new RegExp("FORECAST " + id + ": (HELD|MISSED|NOT READ)").test(text)) && /3 fresh node processes/.test(text) && /on test/.test(text) && /calibration loop/.test(text), L.length + " lines");
    ok("each process line names its order, its calibration before and then after, its three medians and its ratios", /process 1: order tuned > delta > reference; calibration 31\.0 then 31\.0 ms; reference 1\.100, tuned 1\.200, delta 0\.300 ms \(tuned over reference 1\.10, delta 0\.30\)/.test(text));
}

sec("7. THE COMMAND: THE KEY PATH ONCE, K CHILDREN ONE AFTER ANOTHER WITH THE SAME INPUT, EVERY EXIT");
{
    const nCells = 757, valuesFor = (rows) => rows.map((_, i) => Float32Array.from({ length: nCells }, (_, k) => ((k * 7 + i * 13) % 100) / 100));
    const scriptRec = (i, o = {}) => { const S = scripted({ reference: 1.0, tuned: 2.0, delta: 0.25 }, 1, 2); return BS.measureProcess({ index: i, map: { n: nCells }, raws: [Float32Array.of(1), Float32Array.of(2)], passes: 1, iterations: 10, now: S.now, make: S.make, ...o }); };
    const mkKit = (extra = {}) => { const k = { keyCalls: [], asks: [], keyValues(e, rows) { this.keyCalls.push(rows.length); return valuesFor(rows); }, eye: () => F.makeEye(), platform: "testOS", nodeVersion: "v-test", spawnChild(i, o) { this.asks.push({ i, frames: o.frames, passes: o.passes, bytes: o.input.length, sum: crypto.createHash("md5").update(o.input).digest("hex"), childMs: o.childMs }); return { status: 0, stdout: "noise\nSPREADCHILD_JSON " + JSON.stringify(scriptRec(i)) + "\n", stderr: "" }; }, ...extra }; return k; };
    const run = async (argv, kit, extra = {}) => { const lines = [], errs = [], code = await X.main(argv, { out: (l) => lines.push(l), err: (l) => errs.push(l), kit, ...extra }); return { code, lines, errs, json: (() => { const l = lines.find((x) => x.startsWith("SPREAD_JSON ")); return l ? JSON.parse(l.slice(12)) : null; })() }; };
    const kit = mkKit(), a = await run(["--processes", "3", "--frames", "6", "--passes", "1"], kit);
    ok("!! the command ran to exit 0 on three scripted children, said it was SHORTENED, printed the report and one SPREAD_JSON line that parses with 3 processes, indices 0 to 2 in the rotated orders", a.code === 0 && a.lines.some((l) => /SHORTENED: 3 of 3 processes, 6 frames, 1 passes/.test(l)) && !!a.json && a.json.processes.length === 3 && eq(a.json.processes.map((p) => p.index), [0, 1, 2]) && eq(a.json.processes.map((p) => p.order[0]), ["reference", "tuned", "delta"]) && a.json.shortened === true && a.json.platform === "testOS" && a.json.nodeVersion === "v-test" && a.lines.filter((l) => /FORECAST S/.test(l)).length === 4, `exit ${a.code}; ${a.lines.length} lines`);
    ok("the key path was read ONCE, for the loom's first 6 frames; the three children were started in order with the same input (6 x 757 float32 = 18168 bytes, one md5), --frames and --passes passed on, and the child allowance is the command's", eq(kit.keyCalls, [6]) && eq(kit.asks.map((x) => x.i), [0, 1, 2]) && kit.asks.every((x) => x.frames === 6 && x.passes === 1 && x.bytes === 6 * nCells * 4 && x.sum === kit.asks[0].sum && x.childMs === X.CHILD_MS), JSON.stringify(kit.asks.map((x) => x.bytes)));
    const inBuf = (() => { const b = X.seriesBuffer(valuesFor([0, 1])); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); })(), v2 = valuesFor([0, 1]);
    ok("the buffer is the series, frame after frame, as float32: frame 1's cell 5 is at 757 + 5", inBuf.length === 2 * nCells && inBuf[nCells + 5] === Math.fround(v2[1][5]) && inBuf[3] === Math.fround(v2[0][3]));
    const reg = await run([], mkKit());
    ok("with no options it is the REGISTERED run: 8 processes, 157 frames, 3 passes, and it does not say SHORTENED", reg.code === 0 && reg.json.processes.length === 8 && reg.json.frames === 157 && reg.json.passes === 3 && reg.json.shortened === false && !reg.lines.some((l) => /SHORTENED/.test(l)));
    const fail = (mk) => { let calls = 0; return mkKit({ spawnChild(i, o) { calls++; return i === 1 ? mk() : { status: 0, stdout: "SPREADCHILD_JSON " + JSON.stringify(scriptRec(i)) + "\n", stderr: "" }; } }); };
    const fs1 = await run(["--processes", "3", "--frames", "4", "--passes", "1"], fail(() => ({ status: 1, stdout: "", stderr: "boom\nmore" })));
    const fs2 = await run(["--processes", "3", "--frames", "4", "--passes", "1"], fail(() => ({ status: 0, stdout: "no line here", stderr: "" })));
    const fs3 = await run(["--processes", "3", "--frames", "4", "--passes", "1"], fail(() => ({ status: null, signal: "SIGTERM", stdout: "", stderr: "" })));
    const fs4 = await run(["--processes", "3", "--frames", "4", "--passes", "1"], fail(() => ({ status: 0, stdout: "SPREADCHILD_JSON {not json", stderr: "" })));
    const fs5 = await run(["--processes", "3", "--frames", "4", "--passes", "1"], fail(() => ({ error: new Error("spawn ENOENT"), status: null, stdout: "", stderr: "" })));
    ok("exit 3 when a child exits non-zero, prints no line, gets no answer in time, prints a line that does not parse, or cannot be started; the processes before it are kept and printed, the later ones are not started, and a STOPPED line says which and why",
        [fs1, fs2, fs3, fs4, fs5].every((x) => x.code === 3 && x.json && x.json.failed === true && x.json.processes.length === 1 && x.lines.some((l) => /STOPPED: process 1/.test(l))) && /exit 1.*boom/.test(fs1.json.why) && /no SPREADCHILD_JSON line/.test(fs2.json.why) && /no answer in \d+ ms \(SIGTERM\)/.test(fs3.json.why) && /does not parse/.test(fs4.json.why) && /ENOENT/.test(fs5.json.why), [fs1, fs2, fs3, fs4, fs5].map((x) => x.code + "/" + x.json.processes.length).join(" "));
    const noMap = await run(["--eyemap", "m.json"], {}), noMap2 = await run(["--eyemap=m.json"], {}), bp = await run(["--processes", "1"], {}), bf = await run(["--frames", "1"], {}), bpa = await run(["--passes", "0"], {}), unk = await run(["--procesess", "3"], {}), both = await run(["--child", "1", "--processes", "3"], {});
    ok("exit 2 for --eyemap (both spellings, by name: Zhao's values stay outside the repository), for 1 process, 1 frame, 0 passes, a mistyped option with the nearest spelling, and --child together with --processes", noMap.code === 2 && noMap2.code === 2 && /--eyemap is not taken/.test(noMap.errs.join()) && bp.code === 2 && /--processes 1/.test(bp.errs.join()) && bf.code === 2 && /--frames 1/.test(bf.errs.join()) && bpa.code === 2 && /--passes needs a positive number and got "0"/.test(bpa.errs.join()) && unk.code === 2 && /did you mean --processes/.test(unk.errs.join()) && both.code === 2 && /hidden option/.test(both.errs.join()), [noMap, bp, bf, bpa, unk, both].map((x) => x.code).join(","));
    const unw = await run(["--processes", "2", "--frames", "4", "--passes", "1", "--out", "/no/such/dir/r.json"], mkKit(), { writeFile: () => { throw new Error("EACCES"); } });
    ok("a report that could not be written to --out exits 1 (the report was printed first)", unw.code === 1 && unw.lines.some((l) => /FORECAST S1/.test(l)) && /could not write --out/.test(unw.errs.join()));
    const js = await run(["--processes", "2", "--frames", "4", "--passes", "1", "--json"], mkKit());
    ok("--json prints only the SPREAD_JSON line", js.code === 0 && js.lines.length === 1 && js.lines[0].startsWith("SPREAD_JSON "));
    // the option spec, and the parent's own entry point (runSpread) with its registered defaults
    ok("the option spec names the five options and the one flag the command reads, and is frozen", eq(Object.keys(X.SPREAD_SPEC.values), ["--processes", "--frames", "--passes", "--out", "--child"]) && eq(X.SPREAD_SPEC.flags, ["--json"]) && Object.isFrozen(X.SPREAD_SPEC));
    const dk = mkKit(), dr = await X.runSpread({ kit: dk });
    ok("runSpread with no arguments is the REGISTERED run: 8 processes asked for and made, 157 frames, 3 passes, not shortened, not failed, the key path read once for 157 frames", dr.requested === 8 && dr.processes.length === 8 && dr.frames === 157 && dr.passes === 3 && dr.shortened === false && dr.failed === false && dr.why === null && eq(dk.keyCalls, [157]) && dk.asks.length === 8, `${dr.processes.length} processes`);
    // the child, in this process, with scripted pieces
    const frames = 4, vals = valuesFor(Array.from({ length: frames })), flat = new Float32Array(frames * nCells); vals.forEach((v, i) => flat.set(v, i * nCells));
    const capture = []; const spyMake = { reference: () => (raw) => { capture.push(raw); return raw; }, tuned: () => (raw) => raw, delta: () => (raw) => raw };
    const lines = [], errs = [], code = X.childMain({ child: 2, frames, passes: 1 }, { out: (l) => lines.push(l), err: (l) => errs.push(l), stdin: () => Buffer.from(flat.buffer), kit: { measure: { iterations: 100, make: spyMake } } });
    const rj = lines.length === 1 && lines[0].startsWith("SPREADCHILD_JSON ") ? JSON.parse(lines[0].slice(17)) : null;
    ok("the child takes frames x 757 float32 on stdin, makes the card's words from each frame (packRaw, bit for bit: the reference copy was handed them in order), runs measureProcess with its index (2: delta first) and prints ONE SPREADCHILD_JSON line", code === 0 && !!rj && rj.index === 2 && eq(rj.order, BS.orderFor(2)) && rj.frames === frames && capture.length === frames && capture.every((raw, i) => sameBits(raw, BS.packRaw(vals[i]))), `exit ${code}; captured ${capture.length}`);
    const short = X.childMain({ child: 0, frames, passes: 1 }, { out: () => {}, err: (l) => errs.push(l), stdin: () => Buffer.alloc(100), kit: {} }), none = X.childMain({ child: 0, frames, passes: 1 }, { out: () => {}, err: (l) => errs.push(l), stdin: () => { throw new Error("EAGAIN"); }, kit: {} });
    ok("a child with the wrong number of bytes on stdin, or none, refuses with exit 2 and says what it expected", short === 2 && none === 2 && errs.some((l) => /expected 4 x 757 float32 values on stdin \(12112 bytes\), got 100/.test(l)) && errs.some((l) => /could not read its values on stdin/.test(l)), errs.slice(-2).join(" | ").slice(0, 200));
    // ONE real child process, started the way the command starts them
    const r0 = X.realSpawn(0, { frames, passes: 1, input: Buffer.from(flat.buffer), childMs: 120000 }), l0 = String(r0.stdout).split("\n").filter((l) => l.startsWith("SPREADCHILD_JSON "));
    ok("THE FIRST REAL CHILD (index 0, started as the command starts it): exit 0, one SPREADCHILD_JSON line, index 0 and the order reference > tuned > delta (the argument parser refuses a child option of 0, so the command numbers its children from 1: the first run of this gate used index 1 only and passed over a command whose first process could not start)", r0.status === 0 && l0.length === 1 && JSON.parse(l0[0].slice(17)).index === 0 && eq(JSON.parse(l0[0].slice(17)).order, ["reference", "tuned", "delta"]), `exit ${r0.status}; ${String(r0.stderr).slice(0, 120)}`);
    const o1 = X.readOptions({ "--child": 1 }, new Set()), o0 = X.readOptions({ "--child": 0 }, new Set()), o64 = X.readOptions({ "--child": 64 }, new Set()), o65 = X.readOptions({ "--child": 65 }, new Set());
    ok("--child is the process's number from 1: 1 is index 0, 64 is index 63, 0 and 65 are refused", o1.ok && o1.opts.child === 0 && o64.ok && o64.opts.child === 63 && !o0.ok && !o65.ok && X.readOptions({}, new Set()).opts.child === null);
    const t0 = performance.now(), rr = X.realSpawn(1, { frames, passes: 1, input: Buffer.from(flat.buffer), childMs: 120000 }), secs = (performance.now() - t0) / 1000;
    const jl = String(rr.stdout).split("\n").filter((l) => l.startsWith("SPREADCHILD_JSON ")), rrec = jl.length === 1 ? JSON.parse(jl[0].slice(17)) : null;
    ok("ONE REAL CHILD PROCESS (a fresh node, started as the command starts it, index 1, 4 frames, 1 pass): exit 0, nothing on stderr, one SPREADCHILD_JSON line, the order tuned > delta > reference, 4 calls a copy, finite positive medians and a finite calibration", rr.status === 0 && rr.stderr === "" && !!rrec && eq(rrec.order, ["tuned", "delta", "reference"]) && KINDS.every((k) => rrec.kinds[k].n === 4 && rrec.kinds[k].median > 0) && Number.isFinite(rrec.calibration.mean) && rrec.calibration.before > 0, `${secs.toFixed(1)} s; calibration ${rrec && rrec.calibration.before.toFixed(1)} then ${rrec && rrec.calibration.after.toFixed(1)} ms (said, not asserted)`);
    const p2 = spawnSync(process.execPath, [CMD, "--eyemap", "m.json"], { cwd: ENG, encoding: "utf8", timeout: 60000 });
    ok("the real command, run as a process, refuses --eyemap and exits 2 without starting a child", p2.status === 2 && /--eyemap is not taken/.test(p2.stderr) && !/SPREADCHILD/.test(p2.stdout));
}

say(`this gate's own cost: ${((performance.now() - T_START) / 1000).toFixed(1)} s (nothing here asserts on it); the real K processes and the registered run are the Run gate's`);
finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
