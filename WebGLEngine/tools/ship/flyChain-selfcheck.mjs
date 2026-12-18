// WebGLEngine/tools/ship/flyChain-selfcheck.mjs -- THE GATE OF brain/flyChain.mjs (the GPU fly-eye frame into the connectome fly, end to end) and tools/ship/flyChain.mjs (registered first:
// brain/FLY_ENGINE_VIEW_WIP.md section 47, committed at dd375089c before either existed).
//
//   node tools/ship/flyChain-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants and thresholds against the register's own table; cellValues against flyGatherWgsl.unpackGather; flightViews; readNAct and readingsOfValues against M.runLattice; the LONE and the PIPELINED
// loops and the whole chain on SCRIPTED pieces and a VIRTUAL clock (so every link's time, the order of the calls, the ring's discipline, which frames are timed and what a failed step leaves behind are exact); the
// comparisons; every forecast row at its edges; the report; the command (options, the refusal of --eyemap, every exit, the page's argument, what this side grades, the page script's text) through a scripted page
// runner; and, where a browser with WebGPU exists, a SMALL real run of the command (cube 32, 12 frames: not the registered experiment, which is the command's own run at --size 256, read once, committed unread first).
// Row C15 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read. Before the gate I ran the command once at --size 32 --frames 12 --warmup 2 with every number and forecast row
// masked (grep -v the `----` and CHAIN_JSON lines): exit 0, 33 report lines, nothing on stderr. I also ran the module's key path on the last 47 frames of LOOM before writing the command: 90 spikes, first spike at
// 50.47 degrees, N_act peak 10, equal to M.runLattice's and to stage 3's own recorded numbers (11.1). I had seen no chain number before this gate's real run, and the gate's real run prints C5 and C6 for the try-out
// (read by me once there: said in the register's 47.1).
//
// SABOTAGE LOG (2026-12-18, three workers on three fresh copies of the tree; each mutant is ONE textual replacement, the gate runs to its first red row, the file is restored and its md5 checked):
//   brain/flyChain.mjs 466 mutants (constants and bounds; cellValues; flightViews; readNAct and readingsOfValues; the environment's guards; both loops, their clocks and clean-up; the comparisons; runChain; every
//   forecast row, its edge and its detail; the formatters; the report; valuesError; the registration) and tools/ship/flyChain.mjs 236 (the spec; the options; the page script's text; chainArgs; gradeOnNode; the run;
//   main's every exit; the entry-point guard). FIRST PASS (the gate at 175 rows): 75 module and 30 command mutants went RED ZERO, plus M45 (`isMain = true`), which did not go red at all: it HUNG the gate for its whole
//   240 s allowance, because importing the command started a real page. THE FINDINGS, in the order of what they showed:
//     - which pass is which: the four comparisons (pipeMosaic, pipeSmooth, loneSmooth), the values handed back and the liveness cells could each be read from the wrong pass and the scripted passes agreed, because they
//       returned the same words (RC17 RC18 RC20 RC21 RC31 to RC35). Now a scripted frame that differs in ONE pass shows which pass each reads.
//     - the Giant Fiber's input scale (LO23 PI29 R6 R9), the pipelined flights' frame count (PI28) and builds' default (RC30) were never read; a collect that fails on the FIRST frame left its ticket (PI1).
//     - guards that threw something else when they were removed (N4 N5 R1 E2 E4 E13 E16 E19 to E22 E25 E39 RC3 RC39 VE2 CC3 CV9 CV10 CV14 CN3 L3): each is now read for the NAME of the refusal, not for a throw.
//     - the forecast rows: a page that was not whole (FR6 FR7 FR8 FR15 FR25 FR33), a null first frame against a key at 0 or 1 (FR20 FR21), the details (FR18 FR27 FR44 FR48 FR54 FR63 FR75), a minimum or maximum
//       standing in for the median (FR60 FR74), PASS firing once (FR12): the fixture gave every statistic one value, so a field read from the wrong place agreed.
//     - the report: a line that took one flight's number for all three, or one variant's key reading for both (FM1 FM4 FM7 FRM5 FRM17 FRM18 FRM24 FRM29 FRM42).
//     - the command: its defaults when called with none (RN1 RN2 RN3 RN4 RN6 RN7), the three failure paths of the page (RN19 to RN21 RN24 RN31), the record's fields (RN41 RN45 RN48 RN52), the tag on its messages
//       (M44), the parser's refusal of a number option (C3 C4 C5), the default maps, units and angles of the grading (G2 G3 G6 G9 G12 G16), the entry-point guard (M45 M47: now read from the text BEFORE the import).
//   SECOND PASS (the gate at 222 rows, 47 rows added, module and command UNCHANGED, md5 d4c304c4... and 9d9c80fa...): every one of the survivors above is RED BY NAME except these TEN, declared UNOBSERVABLE:
//     LO31 `E.n + 0` (the same number); PI18 `for (t of held)` for `[...held]` (nothing in the clean-up adds to or removes from the set); PI21 the warm-up pass's step list `[]` for `null` (it is thrown away either
//     way); RC12 `pipe.clk || lone.clk` (runPipelined returns no clk); FM8 and GR2 the finite guards of inRange and of the gate's row (NaN and undefined fail the comparison anyway); FRM40 `slice(0, 14)` of a list of
//     exactly 14; FR79 C10 reads `th.chainP90` for `th.chainMedian` (both are registered at 10); VE7 errorStats(b, a) for (a, b) (it takes |a - b|); G7 the key values as typed arrays for plain arrays (only length
//     and index are read). A change that makes any of them observable (a different bound for C10's median and p90, a signed error) owes the row first.
//   THIRD PASS (2026-12-18, written AFTER the read of 47.3; register 47.4 and 47.5): the command's C5 check was corrected to the register's sentence (readingsAgree, ANGLE_TOL_DEG, `rerun.angle`, the note in main), and
//   the gate gained section 12d (the check, 23 rows), section 12c (8 rows: the hardware section's logic and, through hardwareRows, its two rows) and a scripted hardware run of 120 ms (its seconds); 253 rows in all. The module was not touched. 97 focused
//   mutants of exactly those lines (54 of the command, 43 of the gate's own helper and rows), three workers on fresh copies: 5 went RED ZERO and were gate holes, now closed and re-run RED BY NAME: a firstTheta that
//   is not a number but COERCES into one (a string of the same value, null against a hair above zero) agreed (RB4 RB5 RB6); the note was never read with ONE angle pair, only two (N2); the liveness detail's
//   recede number was the loom's because the committed record has 349 in both (R19: the row now uses distinct numbers). THREE declared not observable: N12 (the note printed after the report and before the JSON
//   line from a second place: the same output, a refactor and not a defect); R21 (the gate's own clock row weakened to `>= 0`: a gate cannot catch the weakening of its own assertion; the scripted 120 ms is read by
//   H17 H18 H21, which were red by name); R22 (13b's `for (...) ok(...)` loop dropped: the section runs only on a hardware adapter, so on this box the loop never executes; the rig's own output shows its rows or
//   does not). Every mutated file was restored md5-equal and the live tree was never mutated. (13b's rows themselves are driven in 12c from the committed SwiftShader record with its software flag turned off, and each
//   condition broken in turn: R1 R4 R7 R10 R13 R16 and the rest were red by name.)
//   The sweep's own trees are scratch (not committed). Every mutated file was restored with its md5 equal, and the live tree was never mutated.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyChain.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
// BEFORE the command is imported: it must run only as the entry point. A command that ran on import would start a real page (minutes) from inside this gate, so the check reads the text first and says so by name (sweep M45).
{
    const cmdText = fs.readFileSync(CMD, "utf8");
    if (!/\nconst isMain = process\.argv\[1\] && import\.meta\.url === pathToFileURL\(process\.argv\[1\]\)\.href;\nif \(isMain\) exitCleanly\(await main\(process\.argv\.slice\(2\), \{ out: \(l\) => console\.log\(l\), err: \(l\) => console\.error\(l\) \}\)\);/.test(cmdText)) {
        finished = true; console.log("  FAIL  the command runs only as the entry point: `const isMain = ...` and `if (isMain) exitCleanly(await main(process.argv.slice(2), { out, err }))` are what the command ends with"); process.exit(1);
    }
}
const X = await import("./flyChain.mjs");
const C = await import("../../brain/flyChain.mjs");
const B = await import("../../brain/flyEyeToFrame.mjs");
const M = await import("../../brain/flyEmdLplc2Gf.mjs");
const F = await import("../../brain/flyEyeView.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const GW = await import("../../brain/flyGatherWgsl.mjs");
const H = await import("./webgpuHarness.mjs");
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const rejectsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const throwsWith = (f, re) => { try { f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const nextUp = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); let b = d.getBigUint64(0); b += x >= 0 ? 1n : -1n; d.setBigUint64(0, b); return d.getFloat64(0); };
const nextDown = (x) => -nextUp(-x);
const read = (p) => fs.readFileSync(path.join(ENG, p), "utf8");

// ============================================================================================================================================
sec("1. THE REGISTRATION, THE CONSTANTS AND THE BOUNDS, against the register's own table");
{
    const R = C.REGISTRATION, note = read(R.note), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
    const rowOf = (id) => { const m = body.match(new RegExp("^\\| " + id + " \\|.*$", "m")); return m ? m[0] : ""; };
    ok("REGISTRATION names section 47 of the register, committed at dd375089c, with the 15 forecasts C1 to C15; frozen; the command re-exports the same", Object.isFrozen(R) && Object.isFrozen(R.forecasts) && R.section === 47 && R.registeredAt === "dd375089c" && eq(R.forecasts, Array.from({ length: 15 }, (_, i) => "C" + (i + 1))) && X.REGISTRATION === R);
    ok("the register has section 47 and a table row for every one of the 15 forecasts", head >= 0 && R.forecasts.every((id) => rowOf(id) !== ""));
    const T = C.CHAIN_THRESHOLDS, rows = Object.fromEntries(R.forecasts.map((id) => [id, rowOf(id)]));
    ok("the bounds in the code are the register's: C2 within 1, C3 within 2", T.firstFrame === 1 && T.nActPeak === 2 && /within 1 frame/.test(rows.C2) && /within 2 /.test(rows.C3));
    ok("C4's three bounds (0.02, 1.5, 4.0) are the register's", T.err.median === 0.02 && T.err.p95 === 1.5 && T.err.max === 4.0 && /median <= 0\.02, p95 <= 1\.5, max <= 4\.0/.test(rows.C4));
    ok("C7 to C9's ranges (1.5 to 3.6; 0.3 and 0.2 to 2.0; 0.5 to 3.0) are the register's", eq(T.gpu, [1.5, 3.6]) && T.mosaic === 0.3 && eq(T.smooth, [0.2, 2.0]) && eq(T.step, [0.5, 3.0]) && /1\.5 to 3\.6 ms/.test(rows.C7) && /<= 0\.3 ms/.test(rows.C8) && /0\.2 to 2\.0 ms/.test(rows.C8) && /0\.5 to 3\.0 ms/.test(rows.C9));
    ok("C10 to C14's bounds (10, 10, 20, 1.0, 1.3) and C15's 120 s are the register's", T.chainMedian === 10 && T.chainP90 === 10 && T.chainMax === 20 && T.pipeGain === 1.0 && T.pipeHide === 1.3 && T.gateSeconds === 120 && /<= 10 ms a frame/.test(rows.C10) && /<= 10 ms and its maximum <= 20 ms/.test(rows.C11) && /at least 1\.0 ms/.test(rows.C13) && /<= 1\.3 x/.test(rows.C14) && /120 s/.test(rows.C15));
    ok("the thresholds and the configuration are frozen; the configuration is the registered one: cube 256, 8 warm-up frames, ring 2, LOOM RECEDE PASS, mosaic then smooth", Object.isFrozen(T) && Object.isFrozen(T.err) && Object.isFrozen(T.gpu) && Object.isFrozen(T.smooth) && Object.isFrozen(T.step) && Object.isFrozen(C.CHAIN_REGISTERED) && Object.isFrozen(C.CHAIN_REGISTERED.stimuli) && Object.isFrozen(C.CHAIN_REGISTERED.variants) && eq(C.CHAIN_REGISTERED, { size: 256, warmup: 8, ring: 2, stimuli: ["loom", "recede", "pass"], variants: ["mosaic", "smooth"] }) && eq(C.CHAIN_LINKS, ["gpu", "bridge", "step", "whole"]));
    const src = read("brain/flyChain.mjs");
    ok("the module imports nothing of node's, so a page can load it (no `node:` import, no `process`, no `fs`)", !/from "node:/.test(src) && !/\bprocess\./.test(src) && !/\brequire\(/.test(src));
    ok("the module's header says nothing is asserted on time and the passes are one variant a pass", /NOTHING HERE ASSERTS ON TIME/.test(src) && /One variant \(mosaic or smooth\) a pass/.test(src));
}

// ============================================================================================================================================
sec("2. cellValues -- the gather's words as the eye's values");
{
    const raw = Float32Array.from([0.25, 7, 9, 0.5, 8, 9, 0.75, 6, 9, 111, 222, 333]);
    const v = C.cellValues(raw, 3);
    ok("it takes word 3k of every cell, and no other: the counts and the weights are not values; the spare words are ignored", v instanceof Float32Array && v.length === 3 && eq(Array.from(v), [0.25, 0.5, 0.75]));
    const g = GW.unpackGather(raw, 3);
    ok("it is flyGatherWgsl.unpackGather's `values`, bit for bit", Array.from(v).every((x, i) => Object.is(x, g.values[i])));
    ok("it copies: changing the words afterwards does not change the values", (() => { const r = Float32Array.from([1, 2, 3, 4, 5, 6]); const x = C.cellValues(r, 2); r[0] = 99; return x[0] === 1; })());
    ok("a plain array of words works", eq(Array.from(C.cellValues([1, 0, 0, 2, 0, 0], 2)), [1, 2]));
    ok("exactly 3n words are enough", eq(Array.from(C.cellValues(new Float32Array(6).fill(1), 2)), [1, 1]));
    ok("one word too few is refused, naming the counts", throwsWith(() => C.cellValues(new Float32Array(5), 2), /cellValues: 5 words for 2 cells -- at least 6/));
    ok("no words is refused", throwsWith(() => C.cellValues(null, 2), /cellValues: no words for 2 cells/) && throwsWith(() => C.cellValues({}, 2), /cellValues: no words/));
    ok("n must be a whole number, at least 1", throwsWith(() => C.cellValues(new Float32Array(9), 0), /cellValues: n 0 -- a whole number, at least 1/) && throwsWith(() => C.cellValues(new Float32Array(9), 1.5), /n 1\.5/));
}

// ============================================================================================================================================
sec("3. flightViews");
{
    const P0 = V.makePose(), rows = B.stimulus("loom").slice(0, 3), seen = [];
    const vs = C.flightViews(rows, P0, (P, row) => { seen.push([P, row]); return { tag: row.dist }; });
    ok("a view a row: { eye: the pose's eye, P: the pose, scene: sceneOf(P0, row) }, in order", vs.length === 3 && vs.every((v, i) => v.eye === P0.eye && v.P === P0 && v.scene.tag === rows[i].dist) && seen.every(([P, r], i) => P === P0 && r === rows[i]));
    const real = C.flightViews(rows.slice(0, 1), P0);
    ok("by default the scene is stage 3's: the ground off, one ball of radius 1.5 cm", real[0].scene.ground === false && real[0].scene.balls.length === 1 && real[0].scene.balls[0].r === 1.5);
    ok("no rows, or a pose without an eye, is refused by name", throwsWith(() => C.flightViews([], P0), /flightViews: rows/) && throwsWith(() => C.flightViews("x", P0), /flightViews: rows/) && throwsWith(() => C.flightViews(rows, null), /flightViews: P0/) && throwsWith(() => C.flightViews(rows, {}), /flightViews: P0/));
}

// ============================================================================================================================================
sec("4. readNAct AND readingsOfValues -- what runLattice does after the frames");
{
    const calls = [];
    const pieces = { gfSimulate: (nEff) => { calls.push(["gf", nEff]); return { spikes: [0.02, 0.05] }; }, readRun: (run, theta) => { calls.push(["read", run, theta]); return { tag: "read" }; } };
    const r = C.readNAct([1, 2, 3], { w: 20, h: 10, nUnits: 4, theta: [5, 6, 7, 8], pieces });
    ok("the active count is scaled to the pixel-array equivalent, w h / units, before the Giant Fiber", eq(calls[0][1], [50, 100, 150]));
    ok("the reading is stage 3's, of { spikes, nAct } and the angles; the result carries nAct, spikes and the reading", calls[1][1].spikes.length === 2 && eq(calls[1][1].nAct, [1, 2, 3]) && eq(calls[1][2], [5, 6, 7, 8]) && r.read.tag === "read" && eq(r.nAct, [1, 2, 3]) && eq(r.spikes, [0.02, 0.05]));
    ok("the default frame is the model's 200 x 150", (() => { const c = []; C.readNAct([1], { nUnits: 57, theta: [1], pieces: { gfSimulate: (e) => { c.push(e[0]); return { spikes: [] }; } } }); return Math.abs(c[0] - 30000 / 57) < 1e-9; })());
    ok("no units, no counts, or too few angles is refused by name", throwsWith(() => C.readNAct([1], { theta: [1] }), /readNAct: nUnits/) && throwsWith(() => C.readNAct([], { nUnits: 1, theta: [] }), /readNAct: nAct/) && throwsWith(() => C.readNAct([1, 2], { nUnits: 1, theta: [1] }), /readNAct: theta has 1 angles for 2 frames/) && throwsWith(() => C.readNAct([1], { nUnits: 1 }), /readNAct: theta has no angles/));
    // against the real model, on the real units: a crisp dark disc growing on the sky's grey, in the eye's own cells (a loom the model answers)
    const eye = F.makeEye(), units = (await import("./flyEyeLattice.mjs")).loadUnits("R"), map = B.makeFrameMap(eye, "smooth");
    const rows = B.stimulus("loom").slice(110), theta = rows.map((q) => q.theta);
    const vals = rows.map((q) => Array.from({ length: eye.n }, (_, k) => (Math.acos(Math.min(1, eye.dirs[3 * k] * eye.axis[0] + eye.dirs[3 * k + 1] * eye.axis[1] + eye.dirs[3 * k + 2] * eye.axis[2])) * 180 / Math.PI < q.theta / 2 ? 0.2 : 0.684)));
    const mine = C.readingsOfValues({ values: vals, map, units, theta });
    const frames = vals.map((v) => B.eyeFrame(map, v)), ref = M.runLattice(frames, units);
    ok("readingsOfValues is M.runLattice's: the same N_act series and the same spikes and the same reading, on the real model and its 57 units, and the series is not all zero", eq(mine.nAct, ref.nAct) && eq(mine.spikes, ref.spikes) && eq(mine.read, B.readRun(ref, theta)) && mine.nAct.some((v) => v > 0), `${mine.nAct.filter((v) => v > 0).length} of ${mine.nAct.length} frames with units active, ${mine.spikes.length} spikes`);
    const log = [], sp = { eyeFrame: (m, v) => { log.push("frame"); return { v }; }, createModel: (o) => { log.push("model:" + o.w + "x" + o.h + ":" + o.units.length); return { step: (f) => { log.push("step"); return { nAct: f.v[0] }; } }; }, gfSimulate: () => ({ spikes: [] }), readRun: () => ({}) };
    C.readingsOfValues({ values: [[1], [2], [3]], map: {}, units: [{ x: 1, y: 1 }], theta: [1, 2, 3], w: 8, h: 6, pieces: sp });
    ok("one model of w x h and the units, then for each value a bridge frame and a step, in that order", eq(log, ["model:8x6:1", "frame", "step", "frame", "step", "frame", "step"]));
    ok("no values is refused by name", throwsWith(() => C.readingsOfValues({ values: [], map, units, theta }), /readingsOfValues: values/));
}

// ============================================================================================================================================
sec("5. THE LONE PASS, on scripted pieces and a virtual clock");
// ids: the loom's views are 100.., recede's 200.., pass's 300..; a frame's words carry its view's id, so a frame mixed up with another shows.
const world = ({ F: nF = 4, ring = 2, n: nn = 5, hear = false } = {}) => {
    const log = []; let T = 0, serial = 0; const out = new Set();
    const rawOf = (view) => { const r = new Float32Array(3 * nn + 3); for (let k = 0; k < nn; k++) { r[3 * k] = view.id * 10 + k + 0.5; r[3 * k + 1] = 7; r[3 * k + 2] = 9; } return r; };
    const frame = {
        n: nn, hearing: hear,
        async frame(view) { if (out.size) throw new Error("frame() with a ticket outstanding"); log.push("frame:" + view.id); T += 6; return rawOf(view); },
        async submit(view) { if (out.size >= ring) throw new Error("ring full"); log.push("submit:" + view.id); T += 2; const t = { serial: serial++, view }; out.add(t); return t; },
        async collect(t) { if (!out.has(t)) throw new Error("ticket not outstanding"); log.push("collect:" + t.view.id); out.delete(t); T += 3; return rawOf(t.view); },
    };
    const pieces = {
        eyeFrame: (map, v) => { T += 1; log.push("bridge"); return { w: 2, h: 2, data: v, tag: map.kind }; },
        createModel: ({ w, h, units }) => { log.push(`model:${w}x${h}:${units.length}`); return { step(img) { T += 5; log.push("step"); return { nAct: Math.round(img.data[0]) }; } }; },
        gfSimulate: (nEff) => { T += 4; log.push("gf"); return { spikes: nEff.filter((_, i) => i % 2 === 0).map((_, i) => 0.01 * i) }; },
        readRun: (run, theta) => ({ spikes: run.spikes.length, firstFrame: run.spikes.length ? 0 : null, nActMax: Math.max(...run.nAct), theta: theta.length }),
    };
    const flights = {};
    ["loom", "recede", "pass"].forEach((k, j) => { flights[k] = { views: Array.from({ length: nF }, (_, i) => ({ id: (j + 1) * 100 + i })), theta: Array.from({ length: nF }, (_, i) => i) }; });
    return { frame, pieces, flights, now: () => T, log, out, units: [{ x: 1, y: 1 }, { x: 2, y: 2 }], maps: { mosaic: { kind: "mosaic" }, smooth: { kind: "smooth" } } };
};
const envOf = (w, o = {}) => ({ frame: w.frame, flights: w.flights, map: w.maps.mosaic, units: w.units, now: w.now, warmup: 2, pieces: w.pieces, ...o });
{
    const w = world({ F: 3 }), r = await C.runLone(envOf(w));
    const kinds = Object.keys(r.flights);
    ok("the flights come back in the registered order, LOOM RECEDE PASS, each of its frames", eq(kinds, ["loom", "recede", "pass"]) && kinds.every((k) => r.flights[k].frames === 3 && r.flights[k].nAct.length === 3 && r.flights[k].values.length === 3));
    const want = ["model:200x150:2"];
    for (let i = 0; i < 2; i++) want.push("frame:" + (100 + i), "bridge", "step");
    for (const [j, k] of ["loom", "recede", "pass"].entries()) { want.push("model:200x150:2"); for (let i = 0; i < 3; i++) want.push("frame:" + ((j + 1) * 100 + i), "bridge", "step"); want.push("gf"); }
    ok("the order of the work: a scratch model and `warmup` frames first (not timed), then for each flight a fresh model, a lone frame, the bridge and the step a frame, the Giant Fiber at the flight's end", eq(w.log, want));
    ok("each link has its own clock: the card's trip 6, the bridge 1, the step 5, and the frame 12 (the three summed), every frame of every flight, and warm-up frames are not in them", ["gpu", "bridge", "step", "whole"].every((l) => r.clk[l].length === 9) && r.clk.gpu.every((x) => x === 6) && r.clk.bridge.every((x) => x === 1) && r.clk.step.every((x) => x === 5) && r.clk.whole.every((x) => x === 12));
    ok("the Giant Fiber's time over the series is read: 4 a flight", kinds.every((k) => r.flights[k].gfMs === 4));
    ok("every frame's values are ITS OWN words' (the frame's id and the cell), in order", kinds.every((k, j) => r.flights[k].values.every((v, i) => v instanceof Float32Array && v.length === 5 && v.every((x, c) => x === Math.fround(((j + 1) * 100 + i) * 10 + c + 0.5)))));
    ok("the bridge is given the pass's own map and the cell values; the step gets the bridge's frame (N_act is the first cell's value, rounded)", r.flights.loom.nAct.every((a, i) => a === Math.round((100 + i) * 10 + 0.5)) && r.flights.pass.nAct[2] === Math.round(302 * 10 + 0.5));
    ok("the reading is readNAct's: the Giant Fiber's spikes of the scaled series and stage 3's reading of them, with the flight's angles", r.flights.loom.read.theta === 3 && r.flights.loom.read.nActMax === Math.round(102 * 10 + 0.5) && r.flights.loom.spikes.length === 2);
    let tag = null; const w3 = world({ F: 2 }); w3.pieces.eyeFrame = (map) => { tag = map.kind; return { w: 2, h: 2, data: [0] }; }; await C.runLone(envOf(w3, { map: { kind: "smooth" } }));
    ok("the map of the pass reaches the bridge: the bridge saw the map it was handed (smooth in, smooth out)", tag === "smooth");
    ok("warm-up of 1 frame is allowed; 0, a fraction, or none given is refused by name", await (async () => { const wq = world({ F: 2 }); const q = await C.runLone(envOf(wq, { warmup: 1 })); return q.clk.whole.length === 6; })() && await rejectsWith(() => C.runLone(envOf(world(), { warmup: 0 })), /runLone: warmup 0 -- a whole number, at least 1/) && await rejectsWith(() => C.runLone(envOf(world(), { warmup: 1.5 })), /warmup 1\.5/));
    ok("the default warm-up is the registered 8 frames", await (async () => { const wq = world({ F: 3 }); const e = envOf(wq); delete e.warmup; await C.runLone(e); return wq.log.filter((l) => l.startsWith("frame:")).length === 8 + 9; })());
    ok("a warm-up longer than the first flight cycles through its views", await (async () => { const wq = world({ F: 2 }); await C.runLone(envOf(wq, { warmup: 5 })); return eq(wq.log.filter((l) => l.startsWith("frame:")).slice(0, 5), ["frame:100", "frame:101", "frame:100", "frame:101", "frame:100"]); })());
    ok("the cell count defaults to the frame module's n and can be handed in", await (async () => { const wq = world({ F: 2, n: 5 }); const q = await C.runLone(envOf(wq, { n: 3 })); return q.flights.loom.values[0].length === 3; })());
    const refuse = async (what, mut, re) => ok(`a bad ${what} is refused by name`, await rejectsWith(() => C.runLone(mut(envOf(world()))), re));
    await refuse("frame (no submit)", (e) => ({ ...e, frame: { frame() {}, collect() {} } }), /runLone: frame -- a fly-eye frame module/);
    await refuse("frame (none)", (e) => ({ ...e, frame: null }), /runLone: frame/);
    await refuse("list of units", (e) => ({ ...e, units: [] }), /runLone: units/);
    await refuse("clock", (e) => ({ ...e, now: 5 }), /runLone: now -- a clock/);
    await refuse("map", (e) => ({ ...e, map: undefined }), /runLone: map -- the bridge's map/);
    await refuse("flight (no angles)", (e) => ({ ...e, flights: { ...e.flights, recede: { views: e.flights.recede.views, theta: [1] } } }), /runLone: flight recede -- \{ views, theta \}/);
    await refuse("flight (missing)", (e) => ({ ...e, flights: { loom: e.flights.loom, pass: e.flights.pass } }), /runLone: flight recede/);
    await refuse("order", (e) => ({ ...e, order: [] }), /runLone: order/);
    await refuse("environment", () => null, /runLone: an environment/);
    ok("a cell count that is not whole is refused", await rejectsWith(() => C.runLone(envOf(world(), { n: 0 })), /runLone: n \(the cells\) 0/));
    ok("a flight can be a subset: `order` names the flights run", await (async () => { const wq = world({ F: 2 }); const q = await C.runLone(envOf(wq, { order: ["pass"] })); return eq(Object.keys(q.flights), ["pass"]) && q.clk.whole.length === 2; })());
    ok("a frame that fails ends the pass with its own error", await rejectsWith(async () => { const wq = world({ F: 2 }); wq.frame.frame = async () => { throw new Error("device lost"); }; await C.runLone(envOf(wq)); }, /device lost/));
}

// ============================================================================================================================================
sec("6. THE PIPELINED PASS");
{
    const w = world({ F: 3 }), r = await C.runPipelined(envOf(w, { warmup: 1 }));
    const want = ["model:200x150:2", "submit:100", "collect:100", "bridge", "step"];
    for (const [j] of ["loom", "recede", "pass"].entries()) {
        const id = (i) => (j + 1) * 100 + i;
        want.push("model:200x150:2", "submit:" + id(0));
        for (let i = 0; i < 3; i++) { if (i + 1 < 3) want.push("submit:" + id(i + 1)); want.push("collect:" + id(i), "bridge", "step"); }
        want.push("gf");
    }
    ok("the order of the calls: the NEXT frame is SUBMITTED BEFORE the last is COLLECTED, the bridge and the step after the collect, the last frame submits nothing ahead; the Giant Fiber at the flight's end; a warm-up flight first", eq(w.log, want));
    ok("a step is one iteration: a submit 2, a collect 3, the bridge 1 and the model's step 5 = 11; the last frame of each flight (nothing to submit ahead, 9) is NOT timed: 2 timed steps a flight of 3", r.steps.length === 6 && r.steps.every((x) => x === 11));
    ok("the flight's wall time over its frames is kept: (2 + 11 + 11 + 9) / 3 = 11 for every flight, from the first submit to the last step", eq(r.wall, [11, 11, 11]) && eq(Object.values(r.flights).map((f) => f.wallMs), [33, 33, 33]));
    ok("every frame's values are ITS OWN words', collected through its own ticket, in order", Object.keys(r.flights).every((k, j) => r.flights[k].values.length === 3 && r.flights[k].values.every((v, i) => v.every((x, c) => x === Math.fround(((j + 1) * 100 + i) * 10 + c + 0.5)))));
    const wl = world({ F: 3 }), rl = await C.runLone(envOf(wl, { warmup: 1 }));
    ok("the pipelined pass's values and N_act series equal the lone pass's on the same pieces (the loops are two orders of the same work)", C.compareValues(rl.flights, r.flights).equal && C.compareNAct(rl.flights, r.flights));
    ok("the ring is never over-filled: a ring of 2 holds exactly the one frame being drawn and the one being read; a ring of 1 is refused by the scripted module at the first look-ahead", await (async () => { const w1 = world({ F: 3, ring: 1 }); return await rejectsWith(() => C.runPipelined(envOf(w1, { warmup: 1 })), /ring full/); })());
    ok("a step that throws leaves nothing outstanding: the frame in flight is collected, and the pass's own error is the one reported", await (async () => {
        const wq = world({ F: 3 }); let k = 0; wq.pieces.createModel = () => ({ step() { if (++k === 2) throw new Error("model blew up"); return { nAct: 1 }; } });
        let msg = ""; try { await C.runPipelined(envOf(wq, { warmup: 1 })); } catch (e) { msg = String(e.message); }
        return msg === "model blew up" && wq.out.size === 0;
    })());
    ok("...and a collect that also fails in the clean-up does not hide the first error", await (async () => {
        const wq = world({ F: 3 }); let k = 0, st = 0; const real = wq.frame.collect; wq.frame.collect = async (t) => { if (++k >= 3) throw new Error("collect failed too"); return real(t); };
        wq.pieces.createModel = () => ({ step() { if (++st === 2) throw new Error("model blew up"); return { nAct: 1 }; } });
        let msg = ""; try { await C.runPipelined(envOf(wq, { warmup: 1 })); } catch (e) { msg = String(e.message); }
        return msg === "model blew up" && k === 3;
    })());
    const refuse = async (what, mut, re) => ok(`a bad ${what} is refused by name`, await rejectsWith(() => C.runPipelined(mut(envOf(world()))), re));
    await refuse("frame (no collect)", (e) => ({ ...e, frame: { frame() {}, submit() {} } }), /runPipelined: frame -- a fly-eye frame module/);
    await refuse("warm-up", (e) => ({ ...e, warmup: 0 }), /runPipelined: warmup 0/);
    await refuse("map", (e) => ({ ...e, map: null }), /runPipelined: map/);
    ok("a flight of ONE frame has nothing to look ahead to: it runs, with no timed step", await (async () => { const wq = world({ F: 1 }); const q = await C.runPipelined(envOf(wq, { warmup: 1 })); return q.steps.length === 0 && q.flights.loom.values.length === 1; })());
}

// ============================================================================================================================================
sec("7. THE COMPARISONS");
{
    const mk = (vals) => ({ loom: { values: vals.map((v) => Float32Array.from(v)) }, recede: { values: [Float32Array.of(1)] }, pass: { values: [Float32Array.of(2)] } });
    const a = mk([[1, 2], [3, 4]]);
    ok("compareValues: equal passes are equal, counting every frame of every flight (4 here)", eq(C.compareValues(a, mk([[1, 2], [3, 4]])), { equal: true, frames: 4, bad: 0 }));
    ok("one differing cell makes its frame bad, and only that frame", eq(C.compareValues(a, mk([[1, 2], [3, 5]])), { equal: false, frames: 4, bad: 1 }));
    ok("-0 and 0 differ (bit for bit), and NaN equals NaN", C.compareValues(mk([[0]]), mk([[-0]])).bad === 1 && C.compareValues(mk([[NaN]]), mk([[NaN]])).equal);
    ok("a frame missing from one pass counts as a bad frame; so does a frame of another length", C.compareValues(a, mk([[1, 2]])).bad === 1 && C.compareValues(mk([[1, 2]]), a).bad === 1 && C.compareValues(mk([[1, 2]]), mk([[1]])).bad === 1);
    ok("a flight missing from a pass is refused by name", throwsWith(() => C.compareValues({ loom: a.loom }, a), /compareValues: flight recede is missing/));
    ok("compareNAct: equal series; a differing count, or a different length, is not", C.compareNAct({ loom: { nAct: [1, 2] }, recede: { nAct: [3] }, pass: { nAct: [4] } }, { loom: { nAct: [1, 2] }, recede: { nAct: [3] }, pass: { nAct: [4] } }) && !C.compareNAct({ loom: { nAct: [1, 2] }, recede: { nAct: [3] }, pass: { nAct: [4] } }, { loom: { nAct: [1, 3] }, recede: { nAct: [3] }, pass: { nAct: [4] } }) && !C.compareNAct({ loom: { nAct: [1, 2] }, recede: { nAct: [3] }, pass: { nAct: [4] } }, { loom: { nAct: [1] }, recede: { nAct: [3] }, pass: { nAct: [4] } }) && !C.compareNAct({ loom: { nAct: [1] } }, { loom: { nAct: [1] } }));
    ok("changedCells counts the cells that differ between two frames (bit for bit)", C.changedCells([1, 2, 3], [1, 5, 3]) === 1 && C.changedCells([1, 2], [3, 4]) === 2 && C.changedCells([0], [-0]) === 1 && C.changedCells([1, 2], [1, 2]) === 0 && throwsWith(() => C.changedCells([1], [1, 2]), /changedCells: 1 values against 2/) && throwsWith(() => C.changedCells(null, [1]), /changedCells: no values/));
}

// ============================================================================================================================================
sec("8. THE WHOLE CHAIN, runChain, on scripted pieces");
{
    const w = world({ F: 3 });
    const r = await C.runChain({ frame: w.frame, flights: w.flights, maps: w.maps, units: w.units, now: w.now, warmup: 2, pieces: w.pieces, builds: { frame: 12, maps: 3 } });
    const callsPerPass = w.log.filter((l) => l.startsWith("model:"));
    ok("the passes run in the registered order: mosaic LONE, mosaic PIPELINED, smooth LONE, smooth PIPELINED (a lone pass uses frame(), a pipelined one submit and collect)", (() => { const marks = w.log.filter((l) => /^(frame|submit):/.test(l)).map((l) => l.split(":")[0]); const lone = "frame", pipe = "submit"; const runs = []; for (const m of marks) if (runs[runs.length - 1] !== m) runs.push(m); return eq(runs, [lone, pipe, lone, pipe]); })() && callsPerPass.length === 16);
    ok("each pass's bridge gets ITS variant's map: every frame of the mosaic passes, then every frame of the smooth", await (async () => { const tags = []; const w2 = world({ F: 2 }); const real = w2.pieces.eyeFrame; w2.pieces.eyeFrame = (m, v) => { tags.push(m.kind); return real(m, v); }; const q = await C.runChain({ frame: w2.frame, flights: w2.flights, maps: w2.maps, units: w2.units, now: w2.now, warmup: 1, pieces: w2.pieces }); const first = tags.indexOf("smooth"); return first > 0 && tags.slice(0, first).every((t) => t === "mosaic") && tags.slice(first).every((t) => t === "smooth") && first === tags.length / 2 && q.n === 5; })());
    ok("the result: both variants, each with a lone pass (flights, link statistics) and a pipelined pass (flights, steps, wall)", eq(Object.keys(r.variants), ["mosaic", "smooth"]) && ["mosaic", "smooth"].every((v) => eq(Object.keys(r.variants[v].lone), ["flights", "links"]) && eq(Object.keys(r.variants[v].pipe), ["flights", "steps", "wall"]) && eq(Object.keys(r.variants[v].lone.links), ["gpu", "bridge", "step", "whole"]) && eq(Object.keys(r.variants[v].lone.flights), ["loom", "recede", "pass"])));
    ok("the link statistics are manyStats of the pooled clocks: 9 frames, the card 6, the bridge 1, the step 5, the frame 12; the pipelined steps 6 of 11; the wall a frame 11", ["mosaic", "smooth"].every((v) => { const L = r.variants[v].lone.links, P = r.variants[v].pipe; return L.gpu.n === 9 && L.gpu.median === 6 && L.bridge.median === 1 && L.step.median === 5 && L.whole.median === 12 && L.whole.max === 12 && P.steps.n === 6 && P.steps.median === 11 && eq(P.wall, [11, 11, 11]); }));
    ok("pooled over both lone passes: the card's trip and the model's step, 18 frames each", r.pooled.gpu.n === 18 && r.pooled.gpu.median === 6 && r.pooled.step.n === 18 && r.pooled.step.median === 5);
    ok("the passes' own flights carry nAct, the spikes, the reading and the frames, and the lone Giant Fiber time; the pipelined carry the wall time; neither carries values", ["mosaic", "smooth"].every((v) => ["loom", "recede", "pass"].every((k) => { const a = r.variants[v].lone.flights[k], b = r.variants[v].pipe.flights[k]; return eq(Object.keys(a), ["nAct", "spikes", "read", "frames", "gfMs"]) && eq(Object.keys(b), ["nAct", "spikes", "read", "frames", "wallMs"]) && a.frames === 3 && !("values" in a) && !("values" in b); })));
    ok("on identical pieces every comparison reads equal: the pipelined values against the lone (both variants), the two lone passes, and the N_act series", r.same.pipeMosaic.equal && r.same.pipeSmooth.equal && r.same.loneSmooth.equal && r.same.nActPipe === true && r.same.pipeMosaic.frames === 9);
    ok("the returned values are the LONE MOSAIC pass's, as plain arrays (JSON-clean), a frame of n cells, 3 frames a flight; builds and the frame count are passed through", eq(Object.keys(r.values), ["loom", "recede", "pass"]) && r.values.loom.length === 3 && Array.isArray(r.values.loom[0]) && r.values.loom[0].length === 5 && r.values.loom[1][2] === Math.fround(101 * 10 + 2.5) && eq(r.builds, { frame: 12, maps: 3 }) && eq(r.frames, { loom: 3, recede: 3, pass: 3 }) && r.n === 5);
    ok("the liveness summary counts the cells that differ between a flight's first and last frame (every one here)", eq(r.live, { loom: 5, recede: 5, pass: 5 }));
    ok("the result is JSON-clean and round-trips unchanged", eq(JSON.parse(JSON.stringify(r)), r));
    // a pipelined pass that differs from the lone pass in one frame of the smooth variant
    const w2 = world({ F: 3 }); let pass = 0; const realCollect = w2.frame.collect; w2.frame.collect = async (t) => { const x = await realCollect(t); if (t.view.id === 101 && ++pass === 4) x[0] += 1; return x; };
    const r2 = await C.runChain({ frame: w2.frame, flights: w2.flights, maps: w2.maps, units: w2.units, now: w2.now, warmup: 2, pieces: w2.pieces });
    ok("when ONE frame of the smooth pipelined pass differs, pipeSmooth names it (1 bad of 9) and pipeMosaic stays equal; the lone passes still agree", r2.same.pipeSmooth.bad === 1 && r2.same.pipeSmooth.equal === false && r2.same.pipeMosaic.equal === true && r2.same.loneSmooth.equal === true && r2.same.nActPipe === false);
    ok("maps missing a variant are refused by name", await rejectsWith(() => C.runChain({ frame: w.frame, flights: w.flights, maps: { mosaic: w.maps.mosaic }, units: w.units, now: w.now, pieces: w.pieces }), /runChain: maps -- \{ mosaic, smooth \}/) && await rejectsWith(() => C.runChain({ frame: w.frame, flights: w.flights, units: w.units, pieces: w.pieces }), /runChain: maps/));
}

// ============================================================================================================================================
sec("9. THE FORECASTS, every row at its edges");
const stat = (median, p90 = median, max = median, min = median, k = 10) => ({ n: k, median, p90, max, min });
const rd = (spikes, firstFrame, nActMax) => ({ spikes, firstFrame, firstTheta: firstFrame === null ? null : 40, nActMax, nActMaxFrame: 5, frames: 157 });
const good = () => {
    const links = (g, b, s, wm, w90 = wm, wmx = wm) => ({ gpu: stat(g), bridge: stat(b), step: stat(s), whole: stat(wm, w90, wmx) });
    const variant = (l, pipe) => ({ lone: { flights: { loom: { read: rd(90, 150, 10) }, recede: { read: rd(0, null, 0) }, pass: { read: rd(0, null, 0) } }, links: l }, pipe: { flights: {}, steps: stat(pipe), wall: [1, 1, 1] } });
    const eqz = { equal: true, frames: 471, bad: 0 };
    return {
        software: false, adapter: "nvidia pascal",
        page: { n: 757, frames: { loom: 157, recede: 157, pass: 157 }, variants: { mosaic: variant(links(2.0, 0.1, 1.0, 3.6), 1.4), smooth: variant(links(2.0, 0.5, 1.0, 4.0), 1.4) }, pooled: { gpu: stat(2.0), step: stat(1.0) }, same: { pipeMosaic: { ...eqz }, pipeSmooth: { ...eqz }, loneSmooth: { ...eqz }, nActPipe: true }, builds: { frame: 100, maps: 200 }, live: { loom: 14, recede: 14, pass: 30 } },
        key: { mosaic: { loom: rd(90, 150, 10), recede: rd(0, null, 0), pass: rd(0, null, 0) }, smooth: { loom: rd(90, 150, 10), recede: rd(0, null, 0), pass: rd(0, null, 0) } },
        err: { median: 0.01, p95: 1.0, max: 3.0, n: 1000 }, rerun: { equal: true, bad: [] },
    };
};
const rowOf = (r, id) => C.forecastRows(r).find((x) => x.id === id);
const heldOf = (r, id) => rowOf(r, id).held;
const edit = (f) => { const r = good(); f(r); return r; };
{
    const all = C.forecastRows(good());
    ok("fourteen rows, C1 to C14 in order; C15 is the gate's", eq(all.map((x) => x.id), Array.from({ length: 14 }, (_, i) => "C" + (i + 1))) && all.every((x) => typeof x.text === "string" && x.text.length > 10 && typeof x.detail === "string"));
    ok("on a result that satisfies every bound, every row HOLDS", all.every((x) => x.held === true), all.filter((x) => x.held !== true).map((x) => x.id).join(","));
    const soft = C.forecastRows({ ...good(), software: true });
    ok("on a SOFTWARE adapter C1 to C6 are read and C7 to C14 read NOT READ (held null), naming the adapter", soft.slice(0, 6).every((x) => x.held === true) && soft.slice(6).every((x) => x.held === null && /NOT READ: this adapter is software/.test(x.detail)));
    ok("an adapter that does not say it is software is read as software (only `false` is hardware)", C.forecastRows({ ...good(), software: undefined })[6].held === null && C.forecastRows({ ...good(), software: null })[6].held === null);
    ok("no pass and no grading at all: nothing throws, and nothing holds", C.forecastRows({ software: false }).every((x) => x.held === false) && C.forecastRows({ software: true }).slice(6).every((x) => x.held === null));
}
{   // C1
    ok("C1: a control that fires (RECEDE) misses it, in either variant", heldOf(edit((r) => { r.page.variants.smooth.lone.flights.recede.read = rd(1, 100, 1); }), "C1") === false && heldOf(edit((r) => { r.page.variants.mosaic.lone.flights.recede.read = rd(1, 100, 1); }), "C1") === false);
    ok("C1: PASS firing misses it", heldOf(edit((r) => { r.page.variants.mosaic.lone.flights.pass.read = rd(5, 100, 1); }), "C1") === false);
    ok("C1: LOOM silent misses it; ONE spike is enough", heldOf(edit((r) => { r.page.variants.smooth.lone.flights.loom.read = rd(0, null, 3); }), "C1") === false && heldOf(edit((r) => { r.page.variants.smooth.lone.flights.loom.read = rd(1, 150, 3); }), "C1") === true);
    ok("C1's detail names the spikes of each flight and variant", /mosaic: loom 90, recede 0, pass 0 spikes; smooth: loom 90, recede 0, pass 0 spikes/.test(rowOf(good(), "C1").detail));
    // C2
    const ff = (a, b) => edit((r) => { r.page.variants.mosaic.lone.flights.loom.read = rd(90, a, 10); r.key.mosaic.loom = rd(90, b, 10); });
    ok("C2: a first-spike frame 1 later or 1 earlier holds; 2 away misses (either side)", heldOf(ff(151, 150), "C2") && heldOf(ff(149, 150), "C2") && !heldOf(ff(152, 150), "C2") && !heldOf(ff(148, 150), "C2"));
    ok("C2: in either variant (the smooth one too)", heldOf(edit((r) => { r.page.variants.smooth.lone.flights.loom.read = rd(90, 153, 10); }), "C2") === false);
    ok("C2: a chain that never fires, or a key that never fires, misses it (no frame to be within one of)", !heldOf(ff(null, 150), "C2") && !heldOf(ff(150, null), "C2") && !heldOf(ff(null, null), "C2"));
    // C3
    const pk = (a, b) => edit((r) => { r.page.variants.smooth.lone.flights.loom.read = rd(90, 150, a); r.key.smooth.loom = rd(90, 150, b); });
    ok("C3: the N_act peak 2 above or below holds; 3 away misses", heldOf(pk(12, 10), "C3") && heldOf(pk(8, 10), "C3") && !heldOf(pk(13, 10), "C3") && !heldOf(pk(7, 10), "C3"));
    ok("C3: in the mosaic variant too, and a missing key misses it", heldOf(edit((r) => { r.page.variants.mosaic.lone.flights.loom.read = rd(90, 150, 14); }), "C3") === false && heldOf(edit((r) => { delete r.key.mosaic; }), "C3") === false);
    // C4
    ok("C4: each bound at its edge holds, and a hair above misses (median 0.02, p95 1.5, max 4.0)", heldOf(edit((r) => { r.err = { median: 0.02, p95: 1.5, max: 4.0, n: 9 }; }), "C4") && !heldOf(edit((r) => { r.err.median = nextUp(0.02); }), "C4") && !heldOf(edit((r) => { r.err.p95 = nextUp(1.5); }), "C4") && !heldOf(edit((r) => { r.err.max = nextUp(4.0); }), "C4") && !heldOf(edit((r) => { r.err = null; }), "C4"));
    ok("C4's detail prints the three numbers and the count", /median 0\.010, p95 1\.000, max 3\.000 over 1000 values/.test(rowOf(good(), "C4").detail));
    // C5, C6
    ok("C5: equal holds; unequal or missing misses, naming what differed", heldOf(good(), "C5") && !heldOf(edit((r) => { r.rerun = { equal: false, bad: ["smooth-pass"] }; }), "C5") && /differ: smooth-pass/.test(rowOf(edit((r) => { r.rerun = { equal: false, bad: ["smooth-pass"] }; }), "C5").detail) && !heldOf(edit((r) => { r.rerun = null; }), "C5") && !heldOf(edit((r) => { r.rerun = { bad: [] }; }), "C5"));
    ok("C6: both pipelined passes equal holds; either unequal misses; the detail counts the frames", !heldOf(edit((r) => { r.page.same.pipeMosaic = { equal: false, frames: 471, bad: 2 }; }), "C6") && !heldOf(edit((r) => { r.page.same.pipeSmooth = { equal: false, frames: 471, bad: 1 }; }), "C6") && !heldOf(edit((r) => { delete r.page.same.pipeSmooth; }), "C6") && /mosaic 0 of 471 frames differ, smooth 0 of 471/.test(rowOf(good(), "C6").detail));
    ok("C6 does not read the lone-against-lone or N_act flags (those are printed)", heldOf(edit((r) => { r.page.same.loneSmooth = { equal: false, frames: 1, bad: 1 }; r.page.same.nActPipe = false; }), "C6") === true);
}
{   // timing rows
    const at = (path, v) => edit((r) => { const k = path.split("."); let o = r; for (const p of k.slice(0, -1)) o = o[p]; o[k[k.length - 1]] = v; });
    const hit = (id, r) => heldOf(r, id);
    ok("C7: 1.5 and 3.6 hold; a hair outside misses", hit("C7", at("page.pooled.gpu", stat(1.5))) && hit("C7", at("page.pooled.gpu", stat(3.6))) && !hit("C7", at("page.pooled.gpu", stat(nextDown(1.5)))) && !hit("C7", at("page.pooled.gpu", stat(nextUp(3.6)))));
    ok("C8: the mosaic bridge at 0.3 holds, a hair over misses; the smooth bridge at 0.2 and 2.0 holds, outside misses", hit("C8", at("page.variants.mosaic.lone.links.bridge", stat(0.3))) && !hit("C8", at("page.variants.mosaic.lone.links.bridge", stat(nextUp(0.3)))) && hit("C8", at("page.variants.smooth.lone.links.bridge", stat(0.2))) && hit("C8", at("page.variants.smooth.lone.links.bridge", stat(2.0))) && !hit("C8", at("page.variants.smooth.lone.links.bridge", stat(nextDown(0.2)))) && !hit("C8", at("page.variants.smooth.lone.links.bridge", stat(nextUp(2.0)))));
    ok("C9: 0.5 and 3.0 hold; a hair outside misses", hit("C9", at("page.pooled.step", stat(0.5))) && hit("C9", at("page.pooled.step", stat(3.0))) && !hit("C9", at("page.pooled.step", stat(nextDown(0.5)))) && !hit("C9", at("page.pooled.step", stat(nextUp(3.0)))));
    ok("C10: a median of 10 holds in both variants; a hair over in EITHER misses", hit("C10", edit((r) => { r.page.variants.mosaic.lone.links.whole = stat(10); r.page.variants.smooth.lone.links.whole = stat(10); })) && !hit("C10", at("page.variants.mosaic.lone.links.whole", stat(nextUp(10)))) && !hit("C10", at("page.variants.smooth.lone.links.whole", stat(nextUp(10)))));
    ok("C11: p90 10 and max 20 hold; a hair over either misses, in either variant", hit("C11", at("page.variants.smooth.lone.links.whole", stat(3, 10, 20))) && !hit("C11", at("page.variants.smooth.lone.links.whole", stat(3, nextUp(10), 20))) && !hit("C11", at("page.variants.mosaic.lone.links.whole", stat(3, 10, nextUp(20)))) && !hit("C11", at("page.variants.mosaic.lone.links.whole", stat(3, nextUp(10), 5))));
    ok("C12: the card's trip strictly above the bridge and the step holds; EQUAL to either misses; either variant", !hit("C12", edit((r) => { r.page.variants.mosaic.lone.links.step = stat(2.0); })) && !hit("C12", edit((r) => { r.page.variants.smooth.lone.links.bridge = stat(2.0); })) && hit("C12", edit((r) => { r.page.variants.mosaic.lone.links.step = stat(nextDown(2.0)); })) && !hit("C12", edit((r) => { r.page.variants.smooth.lone.links.gpu = stat(0.9); })));
    ok("C13: a gain of exactly 1.0 holds; a hair under misses; either variant", hit("C13", edit((r) => { r.page.variants.mosaic.lone.links.whole = stat(4); r.page.variants.mosaic.pipe.steps = stat(3); r.page.variants.smooth.lone.links.whole = stat(4); r.page.variants.smooth.pipe.steps = stat(3); })) && !hit("C13", edit((r) => { r.page.variants.mosaic.lone.links.whole = stat(4); r.page.variants.mosaic.pipe.steps = stat(nextUp(3)); })) && !hit("C13", edit((r) => { r.page.variants.smooth.lone.links.whole = stat(4); r.page.variants.smooth.pipe.steps = stat(nextUp(3)); })));
    ok("C14: a pipelined median of exactly 1.3 x (bridge + step) holds; a hair over misses; either variant", hit("C14", edit((r) => { for (const v of ["mosaic", "smooth"]) { r.page.variants[v].lone.links.bridge = stat(0.5); r.page.variants[v].lone.links.step = stat(0.5); r.page.variants[v].pipe.steps = stat(1.3 * 1); } })) && !hit("C14", edit((r) => { r.page.variants.mosaic.lone.links.bridge = stat(0.5); r.page.variants.mosaic.lone.links.step = stat(0.5); r.page.variants.mosaic.pipe.steps = stat(nextUp(1.3 * 1)); })) && !hit("C14", edit((r) => { r.page.variants.smooth.lone.links.bridge = stat(0.5); r.page.variants.smooth.lone.links.step = stat(0.5); r.page.variants.smooth.pipe.steps = stat(nextUp(1.3 * 1)); })));
    ok("the timing rows' details print the numbers they read", /2\.00 ms \(min 2\.00, max 2\.00\)/.test(rowOf(good(), "C7").detail) && /mosaic 0\.100, smooth 0\.500 ms/.test(rowOf(good(), "C8").detail) && /1\.000 ms \(min 1\.000, max 1\.00\)/.test(rowOf(good(), "C9").detail) && /mosaic 3\.60, smooth 4\.00 ms/.test(rowOf(good(), "C10").detail) && /mosaic p90 3\.60, max 3\.60; smooth p90 4\.00, max 4\.00 ms/.test(rowOf(good(), "C11").detail) && /mosaic: gpu 2\.00, bridge 0\.10, step 1\.00; smooth: gpu 2\.00, bridge 0\.50, step 1\.00 ms/.test(rowOf(good(), "C12").detail) && /mosaic: 3\.60 lone, 1\.40 pipelined; smooth: 4\.00 lone, 1\.40 pipelined ms/.test(rowOf(good(), "C13").detail) && /mosaic: 1\.40 against 1\.43; smooth: 1\.40 against 1\.95 ms/.test(rowOf(good(), "C14").detail));
    const g = C.gateRow(120), g2 = C.gateRow(nextUp(120));
    ok("C15 (the gate's own row): 120 s holds, a hair over misses, a number that is not one misses; its text names the bound", g.id === "C15" && g.held === true && g2.held === false && C.gateRow(NaN).held === false && C.gateRow(Infinity).held === false && /120 s or less/.test(g.text) && /120\.0 s/.test(g.detail));
}

// ============================================================================================================================================
sec("10. valuesError, and THE REPORT");
{
    const a = { loom: [[0.5, 0.25], [0.1, 0.9]], recede: [[0.2, 0.2]], pass: [[0.3, 0.4]] }, b = { loom: [[0.5, 0.26], [0.1, 0.9]], recede: [[0.2, 0.2]], pass: [[0.3, 0.4]] };
    const e = C.valuesError(a, b);
    ok("valuesError is V.errorStats over every flight's frames and cells, percent of full scale (one cell off by 0.01 = 1 percent, over 8 values)", e.n === 8 && Math.abs(e.max - 1) < 1e-9 && e.median === 0 && Math.abs(e.mean - 0.125) < 1e-9);
    ok("a flight with another count of frames, or a frame of another length, is refused by name", throwsWith(() => C.valuesError({ ...a, loom: [[1]] }, b), /valuesError: flight loom has 1 frames of values against the key's 2/) && throwsWith(() => C.valuesError({ ...a, pass: [[1]] }, b), /valuesError: flight pass frame 0 has 1 values against the key's 2/) && throwsWith(() => C.valuesError({ loom: a.loom }, b), /valuesError: flight recede/));
    const r = good(); r.hear = true; r.size = 256;
    const mkV = (v) => ({ lone: { flights: Object.fromEntries(["loom", "recede", "pass"].map((k) => [k, { read: rd(k === "loom" ? 90 : 0, k === "loom" ? 150 : null, k === "loom" ? 10 : 0), gfMs: 3 }])), links: { gpu: stat(2, 3, 4, 1), bridge: stat(0.1, 0.1, 0.2, 0.1), step: stat(1, 1.1, 2, 0.9), whole: stat(3.2, 3.5, 5, 3) } }, pipe: { flights: {}, steps: stat(1.4, 1.6, 3), wall: [1.4, 1.5, 1.4] } });
    r.page.variants = { mosaic: mkV("mosaic"), smooth: mkV("smooth") };
    const lines = C.formatReport(r), text = lines.join("\n");
    ok("every line begins with the gate's `----` marker, so a reader can mask a run", lines.length > 20 && lines.every((l) => l.startsWith("  ----  ")));
    ok("the header names the adapter, hardware or SOFTWARE, the cube, the cells, the hearing and every flight's frames", /adapter: nvidia pascal \(hardware\); cube 256; 757 cells; hearing on; flights loom 157, recede 157, pass 157 frames/.test(text) && /\(SOFTWARE\)/.test(C.formatReport({ ...r, software: true }).join("\n")) && /hearing off/.test(C.formatReport({ ...r, hear: false }).join("\n")));
    ok("the builds are printed (built once: frame 100.0 ms, maps 200.0 ms)", /built once: frame 100\.0 ms, maps 200\.0 ms/.test(text) && !/built once/.test(C.formatReport({ ...r, page: { ...r.page, builds: null } }).join("\n")));
    ok("each variant prints its lone links (median, min, max), the frame's median, p90 and max over its frames, its pipelined steps and wall, and its Giant Fiber time", ["MOSAIC", "SMOOTH"].every((v) => new RegExp(v + " LONE, ms median \\(min, max\\): gpu 2\\.00 \\(1\\.00, 4\\.00\\), bridge 0\\.100 \\(0\\.100, 0\\.200\\), step 1\\.000 \\(0\\.900, 2\\.00\\); the frame 3\\.20, p90 3\\.50, max 5\\.00 over 10 frames").test(text) && new RegExp(v + " PIPELINED, ms: step median 1\\.40, p90 1\\.60, max 3\\.00 over 10 steps; wall a frame by flight 1\\.40, 1\\.50, 1\\.40").test(text) && new RegExp(v + " the Giant Fiber over the series, ms a flight: loom 3\\.00, recede 3\\.00, pass 3\\.00").test(text)));
    ok("each flight prints the chain's reading beside the key path's (spikes, first frame, N_act peak), and `none` for a flight that never fires", /mosaic loom: chain 90 spikes, first frame 150 \(40\.0 degrees\), N_act peak 10 at 5; key path 90 spikes, first frame 150, N_act peak 10/.test(text) && /smooth recede: chain 0 spikes, first frame none \(- degrees\), N_act peak 0 at 5; key path 0 spikes, first frame none, N_act peak 0/.test(text));
    ok("a key path not read is said so", /key path not read/.test(C.formatReport({ ...r, key: undefined }).join("\n")));
    ok("the pooled medians, the values' error, the comparisons, the liveness and the node's re-run are printed", /pooled over both lone passes: gpu median 2\.00, step median 1\.000 ms/.test(text) && /against the key's \(percent of full scale\): median 0\.010, p95 1\.000, max 3\.000, over 1000 values/.test(text) && /the pipelined values against the lone: mosaic 0 of 471 frames differ, smooth 0 of 471; the two lone passes 0 of 471; N_act series pipelined against lone equal/.test(text) && /liveness: cells that differ between a flight's first and last frame: loom 14, recede 14, pass 30 of 757/.test(text) && /re-run of the page's values: equal/.test(text));
    ok("a comparison that differs is printed as DIFFER (the series and the re-run, with the names)", /pipelined against lone DIFFER/.test(C.formatReport({ ...r, page: { ...r.page, same: { ...r.page.same, nActPipe: false } } }).join("\n")) && /re-run of the page's values: DIFFER mosaic-loom, smooth-pass/.test(C.formatReport({ ...r, rerun: { equal: false, bad: ["mosaic-loom", "smooth-pass"] } }).join("\n")) && /re-run of the page's values: not made/.test(C.formatReport({ ...r, rerun: null }).join("\n")));
    ok("the 14 forecast lines read HELD, MISSED or NOT READ with the text and the numbers; the values' error line is left out when there is none", lines.filter((l) => /FORECAST C\d+: /.test(l)).length === 14 && /FORECAST C1: HELD -- the six chain flights/.test(text) && /FORECAST C7: NOT READ/.test(C.formatReport({ ...r, software: true }).join("\n")) && /FORECAST C12: (HELD|MISSED)/.test(text) && !/against the key's \(percent/.test(C.formatReport({ ...r, err: null }).join("\n")));
    ok("the liveness line is left out of a page that has none", !/liveness/.test(C.formatReport({ ...r, page: { ...r.page, live: undefined } }).join("\n")));
}

// ============================================================================================================================================
sec("11. THE COMMAND, through a scripted page runner");
{
    const o0 = X.readOptions({}, new Set());
    ok("the options' defaults are the registered ones: cube 256, 157 frames, 8 warm-up frames, software, no JSON, no file", o0.ok && eq(o0.opts, { size: 256, frames: 157, warmup: 8, hardware: false, json: false, out: null }));
    ok("each option is read; the flags too", eq(X.readOptions({ "--size": "64", "--frames": "12", "--warmup": "2", "--out": "x.json" }, new Set(["--hardware", "--json"])).opts, { size: 64, frames: 12, warmup: 2, hardware: true, json: true, out: "x.json" }));
    const bad = (v, re) => { const r = X.readOptions(v, new Set()); return !r.ok && re.test(r.message); };
    ok("a bad option is refused, naming it and its range", bad({ "--size": "7" }, /--size 7 -- a whole number from 8 to 1024/) && bad({ "--size": "1025" }, /--size 1025/) && bad({ "--size": "64.5" }, /--size 64\.5/) && bad({ "--frames": "1" }, /--frames 1 -- a whole number from 2 to 157/) && bad({ "--frames": "158" }, /--frames 158/) && bad({ "--warmup": "0" }, /--warmup 0 -- a whole number from 1 to 1000/) && bad({ "--warmup": "1001" }, /--warmup 1001/));
    ok("the edges are accepted: size 8 and 1024, frames 2 and 157, warm-up 1 and 1000", [["--size", "8"], ["--size", "1024"], ["--frames", "2"], ["--frames", "157"], ["--warmup", "1"], ["--warmup", "1000"]].every(([k, v]) => X.readOptions({ [k]: v }, new Set()).ok));
    ok("the spec is frozen and names the options and flags; the page's allowance is 30 minutes; a flight is 157 frames and so is stage 3's", Object.isFrozen(X.CHAIN_SPEC) && eq(Object.keys(X.CHAIN_SPEC.values), ["--size", "--frames", "--warmup", "--out"]) && eq(X.CHAIN_SPEC.flags, ["--json", "--hardware"]) && X.CHAIN_PAGE_TIMEOUT_MS === 1800000 && X.FLIGHT_FRAMES === 157 && B.stimulus("loom").length === 157 && B.stimulus("pass").length === 157);
    ok("chainArgs hands the page the units' x and y only, and the hearing as a boolean", eq(X.chainArgs({ size: 64, frames: 12, warmup: 2, hear: 1, units: [{ x: 1, y: 2, bodyId: 9, azimuth: 3 }] }), { size: 64, frames: 12, warmup: 2, hear: true, units: [{ x: 1, y: 2 }] }));
    ok("rowsOf is stage 3's rows, cut to the frames asked", eq(X.rowsOf("loom", 5), B.stimulus("loom").slice(0, 5)) && X.rowsOf("pass").length === 157 && eq(X.rowsOf("recede", 3), B.stimulus("recede").slice(0, 3)));
}
{   // gradeOnNode and main on a scripted page
    const FR = 3, nn = 5, w = world({ F: FR, n: nn });
    const eye = { n: nn }, units = w.units;
    const keyVals = (k) => B.stimulus(k).slice(0, FR).map((_, i) => Array.from({ length: nn }, (_, c) => 0.25 + 0.01 * ((i + c + k.length) % 7)));
    const kit0 = { keyValues: (e, rows) => keyVals(["loom", "recede", "pass"].find((k) => eq(rows, B.stimulus(k).slice(0, FR)))).map((v) => Float32Array.from(v)), maps: () => w.maps, pieces: w.pieces };
    const pageOf = async (tweakValues = (v) => v) => {
        const wp = world({ F: FR, n: nn });
        const page = await C.runChain({ frame: wp.frame, flights: wp.flights, maps: wp.maps, units: wp.units, now: wp.now, warmup: 1, pieces: wp.pieces });
        page.cone = { gather: { fwhmDeg: 5, cutFwhm: 2 }, eye: { fwhmDeg: 5, cutFwhm: 2 } }; page.hearing = false; page.size = 32;
        return tweakValues(page);
    };
    const page = await pageOf();
    const g = X.gradeOnNode({ page, eye, units, frames: FR, kit: kit0 });
    ok("gradeOnNode: the key path is read for every variant and flight; the re-run of the page's values equals the page's, in all six (variant, flight) pairs", eq(Object.keys(g.key), ["mosaic", "smooth"]) && eq(Object.keys(g.key.mosaic), ["loom", "recede", "pass"]) && g.rerun.equal === true && eq(g.rerun.bad, []));
    ok("gradeOnNode: the values' error is valuesError of the page's values against the key's, over 3 flights x 3 frames x 5 cells", g.err.n === 45 && g.err.max > 0, `max ${g.err.max.toFixed(3)}`);
    ok("the key path reads the KEY's values: its reading is readingsOfValues of the key's, with this flight's angles", (() => { const kv = kit0.keyValues(eye, X.rowsOf("loom", FR)); const want = C.readingsOfValues({ values: kv, map: w.maps.smooth, units, theta: X.rowsOf("loom", FR).map((q) => q.theta), pieces: w.pieces }).read; return eq(g.key.smooth.loom, want); })());
    const pBad = await pageOf((pg) => { pg.variants.smooth.lone.flights.pass.nAct = pg.variants.smooth.lone.flights.pass.nAct.map((x, i) => (i === 1 ? x + 1 : x)); return pg; });
    const gBad = X.gradeOnNode({ page: pBad, eye, units, frames: FR, kit: kit0 });
    ok("gradeOnNode: one N_act count that differs in one (variant, flight) is named, and C5's input reads not equal", gBad.rerun.equal === false && eq(gBad.rerun.bad, ["smooth-pass"]));
    const pSp = await pageOf((pg) => { pg.variants.mosaic.lone.flights.loom.spikes = [9]; return pg; });
    ok("...so is one spike that differs, and one reading that differs", eq(X.gradeOnNode({ page: pSp, eye, units, frames: FR, kit: kit0 }).rerun.bad, ["mosaic-loom"]) && eq(X.gradeOnNode({ page: await pageOf((pg) => { pg.variants.smooth.lone.flights.recede.read = { ...pg.variants.smooth.lone.flights.recede.read, nActMax: 99 }; return pg; }), eye, units, frames: FR, kit: kit0 }).rerun.bad, ["smooth-recede"]));
    // main
    const outs = [], errs = [], io = (kit, extra = {}) => ({ out: (l) => outs.push(l), err: (l) => errs.push(l), kit, ...extra });
    const runPageOk = (pg, o = {}) => async (req) => { runPageOk.last = req; return { ok: true, adapter: { vendor: "nvidia", architecture: "pascal" }, software: false, pageErrors: [], result: { r: JSON.parse(JSON.stringify(pg)), errs: [] }, ...o }; };
    const kitFor = (pg, o = {}, more = {}) => ({ runPage: runPageOk(pg, o), units: () => units, eye: () => eye, hardwareArgs: ["--hw"], ...kit0, ...more });
    outs.length = 0; errs.length = 0;
    const code = await X.main(["--frames", String(FR), "--hardware"], io(kitFor(await pageOf())));
    const text = outs.join("\n");
    ok("main: a good run exits 0 and prints the report, the forecast lines and one CHAIN_JSON line", code === 0 && errs.length === 0 && /FORECAST C1: /.test(text) && outs.filter((l) => l.startsWith("CHAIN_JSON ")).length === 1);
    ok("main: the page was asked with the registered script, the page allowance, the options' size, frames, warm-up, hearing ON for --hardware, the hardware launch arguments, and the units as x and y", (() => { const q = runPageOk.last; return q.script === X.PAGE_SCRIPT && q.timeoutMs === X.CHAIN_PAGE_TIMEOUT_MS && q.args.size === 256 && q.args.frames === FR && q.args.warmup === 8 && q.args.hear === true && eq(q.launchArgs, ["--hw"]) && eq(q.args.units, [{ x: 1, y: 1 }, { x: 2, y: 2 }]) && q.engineRoot === ENG; })());
    const json = JSON.parse(outs.find((l) => l.startsWith("CHAIN_JSON ")).slice(11));
    ok("the JSON line carries the grading and the page's summaries but NOT its values; it names the adapter, software false, hearing, the size and the frames", json.page && !("values" in json.page) && json.key && json.err && json.rerun && json.adapter === "nvidia pascal" && json.software === false && json.hear === false && json.size === 32 && json.frames === FR && json.shortened === true);
    outs.length = 0; await X.main(["--frames", String(FR)], io(kitFor(await pageOf())));
    ok("without --hardware the launch is the harness's default (no launch arguments) and hearing is OFF", runPageOk.last.launchArgs === undefined && runPageOk.last.args.hear === false);
    ok("a shortened run says so, first, in the report", /SHORTENED: 3 frames a flight, not the registered 157; this is a try-out/.test(outs[0]));
    outs.length = 0; errs.length = 0;
    const c2 = await X.main(["--frames", String(FR), "--json"], io(kitFor(await pageOf())));
    ok("--json prints the JSON line only", c2 === 0 && outs.length === 1 && outs[0].startsWith("CHAIN_JSON "));
    const written = []; outs.length = 0;
    const c3 = await X.main(["--frames", String(FR), "--out", "r.json"], io(kitFor(await pageOf()), { writeFile: (p, s) => written.push([p, s]) }));
    ok("--out writes the same record, pretty-printed, with a final newline", c3 === 0 && written.length === 1 && written[0][0] === "r.json" && /\n$/.test(written[0][1]) && eq(JSON.parse(written[0][1]).adapter, "nvidia pascal") && /^\{\n /.test(written[0][1]));
    errs.length = 0;
    const c4 = await X.main(["--frames", String(FR), "--out", "r.json"], io(kitFor(await pageOf()), { writeFile: () => { throw new Error("disk full ".repeat(40)); } }));
    ok("a file that cannot be written exits 1, after the report, naming the file; the error is cut to 200 characters", c4 === 1 && errs.length === 1 && /could not write --out r\.json: disk full/.test(errs[0]) && errs[0].length < 260);
    const refuse = async (argv, re, expectCode = 2) => { errs.length = 0; outs.length = 0; const c = await X.main(argv, io(kitFor(page))); return c === expectCode && errs.some((l) => re.test(l)) && outs.length === 0; };
    ok("--eyemap is REFUSED by name, in both spellings, before anything runs (exit 2): Zhao's values stay outside the repository", await refuse(["--eyemap", "m.json"], /--eyemap is not taken in this round.*Zhao's values stay outside the repository/) && await refuse(["--eyemap=m.json"], /--eyemap is not taken in this round/));
    ok("the refusal does not even start the page", await (async () => { let called = false; const kit = kitFor(page); kit.runPage = async () => { called = true; return {}; }; await X.main(["--eyemap", "x"], io(kit)); return called === false; })());
    ok("an unknown option, or a bad value, exits 2 with the parser's or the option's refusal", await refuse(["--bogus"], /flyChain/) && await refuse(["--size", "3"], /--size 3 -- a whole number from 8 to 1024/) && await refuse(["--frames"], /flyChain/));
    errs.length = 0; const c5 = await X.main(["--frames", String(FR)], io({ ...kitFor(page), runPage: async () => ({ skipped: true, reason: "no browser" }) }));
    ok("a page the harness skipped exits 3, naming the reason", c5 === 3 && /no WebGPU page here: no browser/.test(errs[0]));
    errs.length = 0; const c5b = await X.main(["--frames", String(FR)], io({ ...kitFor(page), runPage: async () => ({ skipped: true }) }));
    ok("...and says so when no reason was given", c5b === 3 && /no reason given/.test(errs[0]));
    errs.length = 0; const c6 = await X.main(["--frames", String(FR)], io({ ...kitFor(page), runPage: async () => ({ ok: false, reason: "page died" }) }));
    ok("a page that failed exits 3 with its reason; one that returned nothing says so; a page error is used when there is no reason; the message is cut to 400", c6 === 3 && /the chain's run did not run: page died/.test(errs[0]) && (errs.length = 0, await X.main([], io({ ...kitFor(page), runPage: async () => ({ ok: true, result: null }) }))) === 3 && /the page returned nothing/.test(errs[0]) && (errs.length = 0, await X.main([], io({ ...kitFor(page), runPage: async () => ({ ok: false, pageErrors: ["boom", "bang"] }) }))) === 3 && /boom \| bang/.test(errs[0]) && (errs.length = 0, await X.main([], io({ ...kitFor(page), runPage: async () => ({ ok: false, reason: "x".repeat(900) }) }))) === 3 && errs[0].length < 460);
    errs.length = 0; const c7 = await X.main(["--frames", String(FR)], io(kitFor(page, { result: { r: JSON.parse(JSON.stringify(page)), errs: ["device lost", "oom"] } })));
    ok("a device that reported errors exits 3, naming them", c7 === 3 && /the device reported errors: device lost \| oom/.test(errs[0]));
    const cone = async (c) => { errs.length = 0; const pg = await pageOf((p) => { p.cone = c; return p; }); return [await X.main(["--frames", String(FR)], io(kitFor(pg))), errs[0] || ""]; };
    const [cA, mA] = await cone({ gather: { fwhmDeg: 6, cutFwhm: 2 }, eye: { fwhmDeg: 5, cutFwhm: 2 } });
    const [cB, mB] = await cone({ gather: { fwhmDeg: 5, cutFwhm: 3 }, eye: { fwhmDeg: 5, cutFwhm: 2 } });
    const [cC, mC] = await cone(undefined);
    ok("a card whose cone is not the eye's (the FWHM, or the cut) ends the run with exit 3 and says the question is registered again, not answered; a page that reports no cone is the same", cA === 3 && cB === 3 && cC === 3 && /the card's cone is not the eye's: the gather's FWHM 6 and cut 2 against the eye's 5 and 2.*registered again, not answered/.test(mA) && /FWHM 5 and cut 3 against the eye's 5 and 2/.test(mB) && /not the eye's/.test(mC));
    ok("the result of a run names whether the page ran SOFTWARE: an adapter that does not say is read as software", await (async () => { outs.length = 0; await X.main(["--frames", String(FR), "--json"], io(kitFor(await pageOf(), { software: undefined }))); const j = JSON.parse(outs[0].slice(11)); return j.software === true; })());
    // ---- rows the sweep asked for (each names the mutants it was written to kill)
    ok("the messages carry the command's tag: [flyChain] ... on every refusal and failure [M44]", (errs.length = 0, await X.main(["--eyemap", "m"], io(kitFor(page)))) === 2 && /^\[flyChain\] --eyemap is not taken/.test(errs[0]) && (errs.length = 0, await X.main([], io({ ...kitFor(page), runPage: async () => ({ skipped: true, reason: "r" }) }))) === 3 && /^\[flyChain\] no WebGPU page here/.test(errs[0]) && (errs.length = 0, await X.main([], io({ ...kitFor(page), runPage: async () => ({ ok: false, reason: "r" }) }))) === 3 && /^\[flyChain\] the chain's run did not run/.test(errs[0]));
    ok("a number option that is not a number is refused BY THE PARSER (it needs a positive number and got ...), for --size, --frames and --warmup, exit 2 [C3 C4 C5]", await (async () => { const all = []; for (const o of ["--size", "--frames", "--warmup"]) { errs.length = 0; const c = await X.main([o, "abc"], io(kitFor(page))); all.push(c === 2 && new RegExp(o + ' needs a positive number and got "abc"').test(errs.join("\n"))); } return all.every(Boolean); })());
    ok("readOptions can be called with nothing, or with values only: the defaults and no flags [O27 O28]", (() => { try { return X.readOptions(undefined).ok === true && X.readOptions({}).opts.hardware === false && X.readOptions({}).opts.json === false; } catch (e) { return false; } })());
    // the page's own argument and the command's defaults, through a scripted runner that records what it was asked and skips
    const LU = (await import("./flyEyeLattice.mjs")).loadUnits;
    let asked = null; const grab = async (q) => { asked = q; return { skipped: true, reason: "x" }; };
    await X.runChain({ kit: { runPage: grab, eye: () => ({}) } });
    ok("runChain's defaults are the registered ones: cube 256, 157 frames, 8 warm-up frames, hearing OFF, software launch (no launch arguments), the engine's own folder, the 30-minute allowance, the RIGHT lobe's 57 units as x and y [RN1 RN2 RN3 RN4 RN7]", asked.args.size === 256 && asked.args.frames === 157 && asked.args.warmup === 8 && asked.args.hear === false && asked.launchArgs === undefined && asked.engineRoot === ENG && asked.timeoutMs === 1800000 && asked.args.units.length === 57 && eq(asked.args.units, LU("R").map((u) => ({ x: u.x, y: u.y }))));
    await X.runChain({ hardware: true, kit: { runPage: grab, eye: () => ({}) } });
    ok("--hardware's launch arguments are the harness's own HARDWARE_ARGS by default, and hearing is on [RN6]", H.HARDWARE_ARGS.length > 0 && eq(asked.launchArgs, [...H.HARDWARE_ARGS]) && asked.args.hear === true);
    const failOf = async (rr) => X.runChain({ kit: { runPage: async () => rr, eye: () => ({}), units: () => units } });
    const f1 = await failOf({ ok: false, reason: "refused", result: { r: { cone: { gather: { fwhmDeg: 5, cutFwhm: 2 }, eye: { fwhmDeg: 5, cutFwhm: 2 } } }, errs: [] } });
    const f2 = await failOf({ ok: true, result: { errs: [] } }), f3 = await failOf({ ok: false, error: "kaboom" });
    ok("a page that says it did not run is failed with ITS reason even when it returned a result; one with no `r` says it returned nothing; an `error` is used when there is no reason [RN19 RN20 RN21 RN24]", f1.failed === true && f1.reason === "refused" && f2.failed === true && /the page returned nothing/.test(f2.reason) && f3.failed === true && f3.reason === "kaboom");
    const f4 = await failOf({ ok: true, result: { r: {}, errs: ["x".repeat(500)] } });
    ok("the device's errors are cut to 400 characters [RN31]", f4.failed === true && f4.reason.length === 400 && f4.reason.startsWith("the device reported errors: xxx"));
    const j1 = JSON.parse((outs.length = 0, await X.main(["--frames", String(FR), "--json", "--hardware"], io(kitFor(await pageOf(), { pageErrors: ["warn one"] }))), outs[0]).slice(11)), j2 = JSON.parse((outs.length = 0, await X.main(["--frames", String(FR), "--json"], io(kitFor(await pageOf()))), outs[0]).slice(11));
    ok("the record says it ran and did not fail (skipped false, failed false), whether hardware was asked, and the page's own errors, verbatim [RN41 RN45 RN52]", j1.skipped === false && j1.failed === false && j1.hardwareAsked === true && eq(j1.pageErrors, ["warn one"]) && j2.hardwareAsked === false && eq(j2.pageErrors, []));
    // 157 frames is the registered flight, not a try-out; shortened only below it
    const w157 = world({ F: 157, n: nn }), page157 = await C.runChain({ frame: w157.frame, flights: w157.flights, maps: w157.maps, units: w157.units, now: w157.now, warmup: 1, pieces: w157.pieces });
    page157.cone = { gather: { fwhmDeg: 5, cutFwhm: 2 }, eye: { fwhmDeg: 5, cutFwhm: 2 } }; page157.hearing = false; page157.size = 32;
    const kit157 = { runPage: async () => ({ ok: true, adapter: { vendor: "v", architecture: "a" }, software: true, pageErrors: [], result: { r: JSON.parse(JSON.stringify(page157)), errs: [] } }), eye: () => ({}), units: () => w157.units, maps: () => w157.maps, pieces: w157.pieces, keyValues: (e, rows) => rows.map((_, i) => Float32Array.from({ length: nn }, (_, c) => 0.25 + 0.01 * ((i + c) % 7))) };
    const r157 = await X.runChain({ frames: 157, kit: kit157 });
    ok("a run of the registered 157 frames is NOT shortened (the shortened flag is for fewer) [RN48]", r157.failed === false && r157.frames === 157 && r157.shortened === false && X.FLIGHT_FRAMES === 157);
    // which maps and units the grading uses: a model whose answer depends on the map's kind and the units' count, handed in as the pieces, with the command's DEFAULT maps
    const kind2 = { eyeFrame: (m, v) => ({ w: 2, h: 2, data: [v[0] + (m.kind === "smooth" ? 1000 : 0)] }), createModel: ({ units: u }) => ({ step: (img) => ({ nAct: Math.round(img.data[0]) + 7 * u.length }) }), gfSimulate: () => ({ spikes: [] }), readRun: (run, theta) => ({ theta: theta.slice(), nActMax: Math.max(...run.nAct), spikes: run.spikes.length }) };
    const w2k = world({ F: FR, n: nn }); for (const k of ["loom", "recede", "pass"]) w2k.flights[k] = { ...w2k.flights[k], theta: X.rowsOf(k, FR).map((q) => q.theta) };
    const page2 = await C.runChain({ frame: w2k.frame, flights: w2k.flights, maps: w2k.maps, units: w2k.units, now: w2k.now, warmup: 1, pieces: kind2 });
    const g2 = X.gradeOnNode({ page: page2, eye: F.makeEye(), units: w2k.units, frames: FR, kit: { keyValues: kit0.keyValues, pieces: kind2 } });
    const wantKey = (v, k) => C.readingsOfValues({ values: kit0.keyValues(eye, X.rowsOf(k, FR)), map: { kind: v }, units: w2k.units, theta: X.rowsOf(k, FR).map((q) => q.theta), pieces: kind2 }).read;
    const keyOk = ["mosaic", "smooth"].every((v) => ["loom", "recede", "pass"].every((k) => eq(g2.key[v][k], wantKey(v, k)))), gap = g2.key.smooth.loom.nActMax - g2.key.mosaic.loom.nActMax, thetaOk = eq(g2.key.mosaic.loom.theta, X.rowsOf("loom", FR).map((q) => q.theta));
    ok("gradeOnNode with its DEFAULT maps: mosaic is mosaic and smooth is smooth in the key path and in the re-run; the units and the flight's own angles reach the reading [G2 G3 G6 G9 G12 G16]", keyOk && g2.rerun.equal === true && gap >= 999 && thetaOk, `key ${keyOk}, re-run ${JSON.stringify(g2.rerun)}, smooth minus mosaic peak ${gap}, angles ${thetaOk}`);
}

// ============================================================================================================================================
sec("12. THE PAGE SCRIPT, read as text (a page cannot be run by a node gate; the real run below runs it)");
{
    const s = X.PAGE_SCRIPT;
    ok("it is an async function of one argument, and it loads the engine's own modules from its origin: the device, the eye, the bridge, the frame module, the chain, the gather's settings", /^async \(a\) => \{/.test(s) && ["/gfx/device.js", "/brain/flyEngineView.mjs", "/brain/flyEyeView.mjs", "/brain/flyEyeToFrame.mjs", "/brain/flyEyeFrame.mjs", "/brain/flyChain.mjs", "/brain/flyGatherWgsl.mjs"].every((m) => s.includes('await import("' + m + '")')));
    ok("the device is the engine's WebGPU device, offscreen", /requestDevice\(cv, \{ backend: "webgpu", offscreen: true \}\)/.test(s));
    ok("the device's errors are listened for (guarded: a device with no listener does not end the page)", /if \(dev\.gpu && dev\.gpu\.addEventListener\) dev\.gpu\.addEventListener\("uncapturederror"/.test(s) && /errs\.push\(String\(e\.error && e\.error\.message\)\.slice\(0, 300\)\)/.test(s));
    ok("the eye is stage 3's generic eye and the pose is makePose(); the flights are stage 3's stimuli cut to the frames asked, a view a row", /const eye = F\.makeEye\(\), P0 = V\.makePose\(\), flights = \{\}/.test(s) && /for \(const k of CH\.CHAIN_REGISTERED\.stimuli\)/.test(s) && /B\.stimulus\(k\)\.slice\(0, a\.frames\)/.test(s) && /views: CH\.flightViews\(rows, P0\), theta: rows\.map\(\(r\) => r\.theta\)/.test(s));
    ok("the cone check reads the gather's settings and the eye's: FWHM and cut of both", /const gs = GW\.gatherSettings\(\), cone = \{ gather: \{ fwhmDeg: gs\.fwhmDeg, cutFwhm: gs\.cutFwhm \}, eye: \{ fwhmDeg: F\.EYE\.fwhmDeg, cutFwhm: F\.EYE\.cutFwhm \} \}/.test(s));
    ok("the frame module is built on the eye's own directions, the first pose, the cube asked for, the hearing asked for (a.hear), the registered ring, and the loom's first scene", /EF\.createFlyEyeFrame\(\{ device: dev, scene: flights\.loom\.views\[0\]\.scene, axes: Float64Array\.from\(eye\.dirs\), P: P0, size: a\.size, hear: a\.hear, ring: CH\.CHAIN_REGISTERED\.ring \}\)/.test(s));
    ok("both maps are built once, the build times kept, and the chain is run with the units, the warm-up and the builds", /maps = \{ mosaic: B\.makeFrameMap\(eye, "mosaic"\), smooth: B\.makeFrameMap\(eye, "smooth"\) \}/.test(s) && /CH\.runChain\(\{ frame, flights, maps, units: a\.units, warmup: a\.warmup, builds: \{ frame: t1 - t0, maps: t2 - t1 \} \}\)/.test(s) && /const t0 = performance\.now\(\);\s+frame = await EF/.test(s) && /const t1 = performance\.now\(\);\s+const maps/.test(s) && /const t2 = performance\.now\(\);\s+const r = await/.test(s));
    ok("the cone, the hearing and the cube are returned with the result, and the page returns { r, errs }", /r\.cone = cone; r\.hearing = frame\.hearing; r\.size = a\.size;/.test(s) && /return \{ r, errs \};/.test(s));
    ok("the frame and the device are destroyed in a finally, each guarded", /finally \{\s+try \{ if \(frame\) frame\.destroy\(\); \} catch \(e\) \{\}\s+try \{ dev\.destroy\(\); \} catch \(e\) \{\}\s+\}/.test(s));
    ok("the page script holds no Zhao value and no file read: no `eyemap`, no `readFile`, no `fetch(`", !/eyemap/i.test(s) && !/readFile|fetch\(/.test(s));
    const src = read("tools/ship/flyChain.mjs");
    ok("the command's header says nothing is asserted on time, that --hardware turns hearing on, that --eyemap is refused, and that --frames is a try-out", /NOTHING IS ASSERTED ON TIME/.test(src) && /--hardware passes the harness's hardware arguments AND turns the module's hearing on/.test(src) && /--eyemap is REFUSED by name/.test(src) && /not the registered experiment|shortened run says so/.test(src));
}

// ============================================================================================================================================
sec("12b. THE ROWS THE SWEEP ASKED FOR (each row names, in its brackets, the mutants it was written to kill; the header's sabotage log says what each did)");
{
    const gfIn = [];
    const pq = { eyeFrame: () => ({}), createModel: () => ({ step: () => ({ nAct: 5 }) }), gfSimulate: (e) => { gfIn.push(e.slice()); return { spikes: [] }; }, readRun: () => ({}) };
    // ---- readNAct, readingsOfValues
    ok("readNAct refuses a count list that is not an array (a typed array, an object with a length) [N5]", throwsWith(() => C.readNAct(Float32Array.of(1, 2), { nUnits: 1, theta: [1, 2], pieces: pq }), /readNAct: nAct/) && throwsWith(() => C.readNAct({ length: 1 }, { nUnits: 1, theta: [1], pieces: pq }), /readNAct: nAct/));
    ok("zero units is refused by name, with the bound in the message [N4]", throwsWith(() => C.readNAct([1], { nUnits: 0, theta: [1], pieces: pq }), /readNAct: nUnits 0 -- a whole number, at least 1/));
    ok("readingsOfValues refuses values that are not an array [R1]", throwsWith(() => C.readingsOfValues({ values: { length: 1 }, map: {}, units: [{ x: 1, y: 1 }], theta: [1], pieces: pq }), /readingsOfValues: values/));
    gfIn.length = 0; C.readingsOfValues({ values: [[3]], map: {}, units: [{ x: 1, y: 1 }, { x: 2, y: 2 }], theta: [1], w: 8, h: 6, pieces: pq });
    ok("readingsOfValues scales the active count by ITS w x h over the units' count: 5 x 48 / 2 = 120 [R6 R9]", eq(gfIn[0], [120]));
    // ---- the environment's guards
    const rl = async (mut) => { try { await C.runLone(mut(envOf(world({ F: 2 })))); return "ran"; } catch (e) { return String((e && e.message) || e); } };
    const lf = (e, k, f) => ({ ...e, flights: { ...e.flights, [k]: { ...e.flights[k], ...f } } });
    const cases = [
        ["an environment that is a string", () => "text", /^runLone: an environment \{ frame, flights, map, units \}/, "E2 E39"],
        ["units that are not a list (an object with a length)", (e) => ({ ...e, units: { length: 2 } }), /^runLone: units/, "E13"],
        ["an order that is not a list (a string)", (e) => ({ ...e, order: "loom" }), /^runLone: order/, "E16"],
        ["flights that are not there", (e) => ({ ...e, flights: undefined }), /^runLone: flight loom/, "E19"],
        ["views that are not a list (an object with a length)", (e) => lf(e, "loom", { views: { length: 2 } }), /^runLone: flight loom/, "E20"],
        ["a flight with no views", (e) => lf(e, "loom", { views: [], theta: [] }), /^runLone: flight loom/, "E21"],
        ["angles that are not a list (a string)", (e) => lf(e, "loom", { theta: "012" }), /^runLone: flight loom/, "E22"],
        ["a map that is not an object (a string)", (e) => ({ ...e, map: "mosaic" }), /^runLone: map/, "E25"],
    ];
    for (const [what, mut, re, ids] of cases) ok(`runLone refuses ${what}, by name [${ids}]`, re.test(await rl(mut)));
    ok("runPipelined refuses a frame module with no frame() [E4]; runChain names itself in its refusals: the environment, the frame, a map that is not an object [E39 RC39 RC3]", await rejectsWith(() => C.runPipelined(envOf(world(), { frame: { submit() {}, collect() {} } })), /^runPipelined: frame -- a fly-eye frame module/) && await rejectsWith(() => C.runChain(null), /^runChain: an environment \{ frame, flights, maps, units \}/) && await rejectsWith(() => { const w = world(); return C.runChain({ frame: null, flights: w.flights, maps: w.maps, units: w.units }); }, /^runChain: frame/) && await rejectsWith(() => { const w = world(); return C.runChain({ frame: w.frame, flights: w.flights, maps: { mosaic: w.maps.mosaic, smooth: "smooth" }, units: w.units, pieces: w.pieces }); }, /^runChain: maps/));
    ok("the module's default clock is performance.now, in the source (Date.now has a millisecond grain) [E36]", /now = \(\) => performance\.now\(\)/.test(read("brain/flyChain.mjs")));
    // ---- the comparisons' edges
    const mk = (vals) => ({ loom: { values: vals.map((v) => Float32Array.from(v)) }, recede: { values: [Float32Array.of(1)] }, pass: { values: [Float32Array.of(2)] } });
    ok("compareValues: a frame with MORE cells than its partner is bad (either way round), and two bad frames count as two [CV9 CV10 CV14]", C.compareValues(mk([[1]]), mk([[1, 2]])).bad === 1 && C.compareValues(mk([[1, 2]]), mk([[1]])).bad === 1 && C.compareValues(mk([[1], [2]]), mk([[3], [4]])).bad === 2);
    const na = (l) => ({ loom: { nAct: l }, recede: { nAct: [3] }, pass: { nAct: [4] } });
    ok("compareNAct: a series that is the PREFIX of the other is not equal, either way round [CN3]", !C.compareNAct(na([1, 2]), na([1, 2, 3])) && !C.compareNAct(na([1, 2, 3]), na([1, 2])) && C.compareNAct(na([1, 2]), na([1, 2])));
    ok("changedCells with no second frame is refused BY NAME, not by a TypeError [CC3]", throwsWith(() => C.changedCells([1], undefined), /changedCells: 1 values against no/));
    ok("valuesError: a key flight that is not an array is refused by name, `none` for the key's frames [VE2]", throwsWith(() => C.valuesError({ loom: [[1]], recede: [[1]], pass: [[1]] }, { loom: [[1]], recede: "x", pass: [[1]] }), /valuesError: flight recede has 1 frames of values against the key's none/));
    ok("the list of links is frozen and is the four clocks [L3]", Object.isFrozen(C.CHAIN_LINKS) && eq(C.CHAIN_LINKS, ["gpu", "bridge", "step", "whole"]));
    // ---- the loops: a collect that fails at the first frame, and the Giant Fiber's input
    ok("a collect that fails at the FIRST frame leaves nothing outstanding either: the ticket in hand is collected in the clean-up, and the error is the collect's own [PI1]", await (async () => {
        const wq = world({ F: 3 }); let k = 0; const real = wq.frame.collect; wq.frame.collect = async (t) => { if (++k === 1) throw new Error("first collect failed"); return real(t); };
        let msg = ""; try { await C.runPipelined(envOf(wq, { warmup: 1 })); } catch (e) { msg = String(e.message); }
        return msg === "first collect failed" && wq.out.size === 0;
    })());
    gfIn.length = 0;
    const wg = world({ F: 3 }), realGf = wg.pieces.gfSimulate; wg.pieces.gfSimulate = (e) => { gfIn.push(e.slice()); return realGf(e); };
    const lone = await C.runLone(envOf(wg, { warmup: 1 })), loneIn = gfIn.splice(0), pipe = await C.runPipelined(envOf(wg, { warmup: 1 })), pipeIn = gfIn.splice(0);
    ok("the Giant Fiber is given the active counts scaled by 200 x 150 over the units' count (2 units: x 15000), flight by flight, in the lone pass and in the pipelined one [LO23 PI29]", loneIn.length === 3 && pipeIn.length === 3 && loneIn.every((e, j) => e.every((x, i) => x === Object.values(lone.flights)[j].nAct[i] * 15000)) && pipeIn.every((e, j) => e.every((x, i) => x === Object.values(pipe.flights)[j].nAct[i] * 15000)));
    // ---- runChain: which pass is which. A scripted frame whose words differ in ONE pass (0 lone mosaic, 1 pipelined mosaic, 2 lone smooth, 3 pipelined smooth), by counting the switches between frame() and submit()
    const passWorld = (fn, o = {}) => {
        const w = world(o); let pass = -1, last = null; const f0 = w.frame.frame, s0 = w.frame.submit, c0 = w.frame.collect;
        w.frame.frame = async (view) => { if (last !== "frame") pass++; last = "frame"; const x = await f0(view); fn(x, view.id, pass); return x; };
        w.frame.submit = async (view) => { if (last !== "submit") pass++; last = "submit"; const t = await s0(view); t.pass = pass; return t; };
        w.frame.collect = async (t) => { const x = await c0(t); fn(x, t.view.id, t.pass); return x; };
        return w;
    };
    const chainOf = (w, extra = {}) => C.runChain({ frame: w.frame, flights: w.flights, maps: w.maps, units: w.units, now: w.now, warmup: 2, pieces: w.pieces, ...extra });
    const mat = [], vals = [];
    for (let bad = 0; bad < 4; bad++) {
        const w = passWorld((x, id, p) => { if (p === bad && id === 201) x[0] += 1; }, { F: 3 }), r = await chainOf(w);
        mat.push([r.same.pipeMosaic.bad, r.same.pipeSmooth.bad, r.same.loneSmooth.bad]); vals.push(r.values.recede[1][0]);
    }
    ok("each comparison reads ITS two passes: one different frame in the lone mosaic pass shows in pipeMosaic and loneSmooth; in the pipelined mosaic pass, in pipeMosaic only; in the lone smooth pass, in pipeSmooth and loneSmooth; in the pipelined smooth pass, in pipeSmooth only [RC17 RC18 RC20 RC21]", eq(mat, [[1, 0, 1], [1, 0, 0], [0, 1, 1], [0, 1, 0]]), JSON.stringify(mat));
    ok("the values handed back are the LONE MOSAIC pass's (the different frame is there only when it is in that pass) [RC34 RC35]", eq(vals, [Math.fround(2011.5), Math.fround(2010.5), Math.fround(2010.5), Math.fround(2010.5)]), JSON.stringify(vals));
    const cs = [0, 3, 1, 2, 5];
    const wl = passWorld((x, id, p) => { const c = p === 2 && id % 100 === 0 ? 5 : cs[id % 100]; for (let k = 0; k < 6; k++) x[3 * k] = 50 + (k < c ? 1 : 0); }, { F: 5, n: 6 });
    const rl2 = await chainOf(wl);
    ok("liveness is read from the lone MOSAIC pass, its FIRST and its LAST frame: 5 cells (not the 2 of the second frame, not the 2 of the last but one, not the smooth pass's 0) [RC31 RC32 RC33]", eq(rl2.live, { loom: 5, recede: 5, pass: 5 }), JSON.stringify(rl2.live));
    ok("builds are null when none are handed in; every flight of every pass says how many frames it ran [RC30 PI28]", rl2.builds === null && ["mosaic", "smooth"].every((v) => ["loom", "recede", "pass"].every((k) => rl2.variants[v].pipe.flights[k].frames === 5 && rl2.variants[v].lone.flights[k].frames === 5)));
    // ---- the forecasts of a page that is not whole, and the details
    const safe = (r) => { try { const rows = C.forecastRows(r); return ["C1", "C2", "C3", "C7", "C8", "C9", "C10", "C11", "C12", "C13", "C14"].every((id) => rows.find((x) => x.id === id).held === false); } catch (e) { return false; } };
    ok("a page missing a variant, a variant's pipelined pass, or a variant's lone pass: nothing throws, and C1 to C3 and C7 to C14 do not hold [FR6 FR7 FR8 FR15 FR25 FR33]", [edit((r) => { delete r.page.variants.smooth; }), edit((r) => { delete r.page.variants.mosaic.pipe; }), edit((r) => { delete r.page.variants.smooth.lone; })].every(safe));
    ok("C1: ONE spike in PASS misses it [FR12]", heldOf(edit((r) => { r.page.variants.mosaic.lone.flights.pass.read = rd(1, 100, 1); }), "C1") === false);
    const ff2 = (a, b) => edit((r) => { r.page.variants.mosaic.lone.flights.loom.read = rd(90, a, 10); r.key.mosaic.loom = rd(90, b, 10); });
    ok("C2: a chain that never fires against a key that fires at frame 1 or 0, or the reverse, misses it (a null is not a frame) [FR20 FR21]", !heldOf(ff2(null, 1), "C2") && !heldOf(ff2(1, null), "C2") && !heldOf(ff2(null, 0), "C2") && !heldOf(ff2(0, null), "C2"));
    ok("C1's detail names each flight's OWN spikes [FR18]", /mosaic: loom 90, recede 2, pass 3 spikes/.test(rowOf(edit((r) => { r.page.variants.mosaic.lone.flights.recede.read = rd(2, 100, 1); r.page.variants.mosaic.lone.flights.pass.read = rd(3, 100, 1); }), "C1").detail));
    ok("C2's detail is the chain's first frame against the KEY's first frame [FR27]", rowOf(good(), "C2").detail === "mosaic: 150 against 150; smooth: 150 against 150" && rowOf(edit((r) => { r.page.variants.mosaic.lone.flights.loom.read = rd(90, 151, 10); r.key.mosaic.loom = rd(90, 150, 7); }), "C2").detail === "mosaic: 151 against 150; smooth: 150 against 150");
    ok("the details of a missing piece say so: C4 `no values to compare`, C5 `no re-run`, C6 `no comparison` [FR44 FR48 FR54]", rowOf(edit((r) => { r.err = null; }), "C4").detail === "no values to compare" && rowOf(edit((r) => { r.rerun = null; }), "C5").detail === "no re-run" && rowOf(edit((r) => { delete r.page.same.pipeSmooth; }), "C6").detail === "no comparison");
    const g7 = edit((r) => { r.page.pooled.gpu = stat(2.0, 9, 8, 0.1); r.page.pooled.step = stat(1.0, 9, 8, 0.1); });
    ok("C7 and C9 read the MEDIAN only: a minimum and a maximum outside the range do not move them; their details print the minimum and the maximum in their own places [FR60 FR74 FR63 FR75]", heldOf(g7, "C7") === true && heldOf(g7, "C9") === true && rowOf(g7, "C7").detail === "2.00 ms (min 0.10, max 8.00)" && rowOf(g7, "C9").detail === "1.000 ms (min 0.100, max 8.00)");
    ok("the seconds print with two decimals below 10 and one from 10 up, negatives by their size [FM1 FM4]", C.gateRow(10).detail === "10.0 s" && C.gateRow(9.999).detail === "10.00 s" && C.gateRow(-50).detail === "-50.0 s" && C.gateRow(-5).detail === "-5.00 s");
    ok("a detail whose number is missing prints `undefined` and does not throw [FM7]", (() => { try { return /median undefined, p95 undefined, max undefined over 3 values/.test(C.forecastRows({ ...good(), err: { n: 3 } }).find((x) => x.id === "C4").detail); } catch (e) { return false; } })());
    // ---- the report, with numbers that differ from flight to flight and from comparison to comparison
    const rep = good(); rep.hear = true; rep.size = 256;
    for (const v of ["mosaic", "smooth"]) for (const [k, ms] of [["loom", 3], ["recede", 5], ["pass", 7]]) rep.page.variants[v].lone.flights[k].gfMs = ms;
    rep.page.frames = { loom: 157, recede: 100, pass: 50 }; rep.page.same = { pipeMosaic: { equal: false, frames: 471, bad: 1 }, pipeSmooth: { equal: false, frames: 471, bad: 2 }, loneSmooth: { equal: false, frames: 471, bad: 3 }, nActPipe: true };
    const txt = C.formatReport(rep).join("\n");
    ok("the report prints each flight's own frame count, each flight's own Giant Fiber time, and each comparison's own bad count [FRM5 FRM17 FRM29]", /flights loom 157, recede 100, pass 50 frames/.test(txt) && /MOSAIC the Giant Fiber over the series, ms a flight: loom 3\.00, recede 5\.00, pass 7\.00/.test(txt) && /mosaic 1 of 471 frames differ, smooth 2 of 471; the two lone passes 3 of 471/.test(txt));
    const rep2 = good(); rep2.hear = true; rep2.size = 256; rep2.key.smooth.loom = rd(77, 120, 9); rep2.key.smooth.pass = rd(3, 130, 4);
    const txt2 = C.formatReport(rep2).join("\n");
    ok("the report prints a key-path line for every flight of every variant (6), and each variant's line carries ITS OWN key reading [FRM18 FRM42]", (txt2.match(/; key path \d+ spikes/g) || []).length === 6 && /smooth loom: chain 90 spikes, first frame 150 \(40\.0 degrees\), N_act peak 10 at 5; key path 77 spikes, first frame 120, N_act peak 9/.test(txt2) && /smooth pass: chain 0 spikes, first frame none \(- degrees\), N_act peak 0 at 5; key path 3 spikes, first frame 130, N_act peak 4/.test(txt2) && /mosaic loom: chain 90 spikes.*key path 90 spikes, first frame 150, N_act peak 10/.test(txt2));
    ok("the page's canvas is 64 x 64 (a choice, pinned: a device is asked for on it) [S10]", /cv\.width = 64; cv\.height = 64;/.test(X.PAGE_SCRIPT));
}

// ============================================================================================================================================
sec("12d. THE C5 CHECK AS THE REGISTER WRITES IT (register 47.4, written after the read: the page's and node's first-spike angle may differ in the last bits, nothing else may) -- rows written for the corrected lines, swept after");
{
    const A = X.readingsAgree, base = { spikes: 90, firstT: 1.5205, firstFrame: 152, firstTheta: 50.47123468196501, nActMax: 10, nActMaxFrame: 156, frames: 157 };
    const near = { ...base, firstTheta: 50.471234681965 }, seven = (d) => ({ ...base, firstTheta: base.firstTheta + d });
    ok("ANGLE_TOL_DEG is 1e-9 degrees, and the registered case (50.47123468196501 against 50.471234681965) is within it", X.ANGLE_TOL_DEG === 1e-9 && Math.abs(base.firstTheta - near.firstTheta) <= X.ANGLE_TOL_DEG && base.firstTheta !== near.firstTheta);
    ok("readingsAgree: two equal readings agree exactly (same, no angle note)", eq(A(base, { ...base }), { same: true, angle: false }));
    ok("readingsAgree: the registered case -- equal but for a last-bit firstTheta -- agrees WITH the angle note, in either order", eq(A(base, near), { same: true, angle: true }) && eq(A(near, base), { same: true, angle: true }));
    ok("readingsAgree: a firstTheta off by exactly the tolerance agrees (<=), above it does not, below zero counts the same", eq(A({ ...base, firstTheta: 0 }, { ...base, firstTheta: 1e-9 }), { same: true, angle: true }) && eq(A({ ...base, firstTheta: 1e-9 }, { ...base, firstTheta: 0 }), { same: true, angle: true }) && eq(A({ ...base, firstTheta: 0 }, { ...base, firstTheta: 1.01e-9 }), { same: false, angle: false }) && eq(A({ ...base, firstTheta: 0 }, { ...base, firstTheta: -1e-9 }), { same: true, angle: true }) && eq(A(base, seven(1e-6)), { same: false, angle: false }));
    ok("readingsAgree: another field that differs does not agree, however close firstTheta is -- firstFrame, spikes, firstT, nActMax, nActMaxFrame, frames", ["firstFrame", "spikes", "firstT", "nActMax", "nActMaxFrame", "frames"].every((k) => eq(A(base, { ...near, [k]: base[k] + 1 }), { same: false, angle: false })) && eq(A({ ...base, extra: 1 }, near), { same: false, angle: false }));
    ok("readingsAgree: a firstTheta that is null, missing or not a number agrees only with an exactly equal reading", eq(A({ ...base, firstTheta: null }, { ...base, firstTheta: null }), { same: true, angle: false }) && eq(A({ ...base, firstTheta: null }, base), { same: false, angle: false }) && eq(A(base, { ...base, firstTheta: null }), { same: false, angle: false }) && eq(A({ ...base, firstTheta: NaN }, { ...base, firstTheta: 0 }), { same: false, angle: false }) && eq(A({ ...base, firstTheta: "50" }, base), { same: false, angle: false }) && eq(A({ spikes: 0 }, { spikes: 0 }), { same: true, angle: false }));
    ok("readingsAgree: a firstTheta that is not a NUMBER is not coerced into one -- a string of the same value, null against a hair above zero, on either side [RB4 RB5 RB6]", eq(A({ ...base, firstTheta: String(base.firstTheta) }, near), { same: false, angle: false }) && eq(A(near, { ...base, firstTheta: String(base.firstTheta) }), { same: false, angle: false }) && eq(A({ ...base, firstTheta: null }, { ...base, firstTheta: 1e-12 }), { same: false, angle: false }) && eq(A({ ...base, firstTheta: 1e-12 }, { ...base, firstTheta: null }), { same: false, angle: false }) && eq(A({ ...base, firstTheta: "0" }, { ...base, firstTheta: 1e-12 }), { same: false, angle: false }) && eq(A({ ...base, firstTheta: 1e-12 }, { ...base, firstTheta: "0" }), { same: false, angle: false }));
    ok("readingsAgree: nothing and nothing agree; nothing and a reading do not; the arguments are not changed", eq(A(null, null), { same: true, angle: false }) && eq(A(null, base), { same: false, angle: false }) && eq(A(base, undefined), { same: false, angle: false }) && eq(A({ ...base, firstTheta: 0 }, null), { same: false, angle: false }) && (() => { const a = { ...base }, b = { ...near }; A(a, b); return eq(a, base) && eq(b, near); })());
    // gradeOnNode on a scripted page whose readings carry firstTheta
    const FR = 3, nn = 5, w = world({ F: FR, n: nn }), eye = { n: nn }, units = w.units;
    const keyVals = (k) => B.stimulus(k).slice(0, FR).map((_, i) => Array.from({ length: nn }, (_, c) => 0.25 + 0.01 * ((i + c + k.length) % 7)));
    const kitT = { keyValues: (e, rows) => keyVals(["loom", "recede", "pass"].find((k) => eq(rows, B.stimulus(k).slice(0, FR)))).map((v) => Float32Array.from(v)), maps: () => w.maps, pieces: { ...w.pieces, readRun: (run, theta) => ({ ...w.pieces.readRun(run, theta), firstTheta: theta[0] }) } };
    const pageT = async (bumps = {}) => {
        const wp = world({ F: FR, n: nn });
        const pg = await C.runChain({ frame: wp.frame, flights: wp.flights, maps: wp.maps, units: wp.units, now: wp.now, warmup: 1, pieces: wp.pieces });
        pg.cone = { gather: { fwhmDeg: 5, cutFwhm: 2 }, eye: { fwhmDeg: 5, cutFwhm: 2 } }; pg.hearing = false; pg.size = 32;
        for (const v of ["mosaic", "smooth"]) for (const k of ["loom", "recede", "pass"]) { const L = pg.variants[v].lone.flights[k]; L.read = { ...L.read, firstTheta: X.rowsOf(k, FR)[0].theta }; if (bumps[v + "-" + k]) L.read = bumps[v + "-" + k](L.read); }
        return pg;
    };
    const grade = async (bumps) => X.gradeOnNode({ page: await pageT(bumps), eye, units, frames: FR, kit: kitT });
    const g0 = await grade({});
    ok("gradeOnNode: readings equal in every pair, firstTheta included, are equal with nothing in `angle`", g0.rerun.equal === true && eq(g0.rerun.bad, []) && eq(g0.rerun.angle, []));
    const g1 = await grade({ "mosaic-loom": (r) => ({ ...r, firstTheta: r.firstTheta + 1e-12 }) });
    ok("gradeOnNode: ONE pair whose firstTheta is a last bit off is equal and is NAMED in `angle` -- the registered case", g1.rerun.equal === true && eq(g1.rerun.bad, []) && eq(g1.rerun.angle, ["mosaic-loom"]));
    const g2 = await grade({ "mosaic-loom": (r) => ({ ...r, firstTheta: r.firstTheta + 1e-12 }), "smooth-pass": (r) => ({ ...r, firstTheta: r.firstTheta - 1e-10 }) });
    ok("...two pairs are both named, in the order graded (mosaic before smooth, loom before pass)", eq(g2.rerun.angle, ["mosaic-loom", "smooth-pass"]) && g2.rerun.equal === true);
    const g3 = await grade({ "smooth-recede": (r) => ({ ...r, firstTheta: r.firstTheta + 1e-6 }) });
    ok("gradeOnNode: a firstTheta off by 1e-6 is NOT within the allowance -- named in `bad`, not in `angle`, and C5's input reads not equal", g3.rerun.equal === false && eq(g3.rerun.bad, ["smooth-recede"]) && eq(g3.rerun.angle, []));
    const g4 = await grade({ "mosaic-pass": (r) => ({ ...r, firstTheta: r.firstTheta + 1e-12, nActMax: r.nActMax + 1 }) });
    ok("gradeOnNode: a last-bit firstTheta TOGETHER WITH another field that differs is bad, not an angle note", g4.rerun.equal === false && eq(g4.rerun.bad, ["mosaic-pass"]) && eq(g4.rerun.angle, []));
    const g5 = await grade({ "mosaic-loom": (r) => ({ ...r, firstTheta: r.firstTheta + 1e-12 }), "smooth-loom": (r) => ({ ...r, firstTheta: r.firstTheta + 1e-6 }) });
    ok("gradeOnNode: one pair an angle note and another bad are told apart in the same run", eq(g5.rerun.angle, ["mosaic-loom"]) && eq(g5.rerun.bad, ["smooth-loom"]) && g5.rerun.equal === false);
    const pN = await pageT({}); pN.variants.smooth.lone.flights.loom.nAct = pN.variants.smooth.lone.flights.loom.nAct.map((x, i) => (i === 0 ? x + 1 : x)); pN.variants.smooth.lone.flights.loom.read.firstTheta += 1e-12;
    const g6 = X.gradeOnNode({ page: pN, eye, units, frames: FR, kit: kitT });
    ok("gradeOnNode: a last-bit angle does not excuse an N_act that differs (bad, not angle)", eq(g6.rerun.bad, ["smooth-loom"]) && eq(g6.rerun.angle, []));
    const pS = await pageT({}); pS.variants.mosaic.lone.flights.recede.spikes = [0.5]; pS.variants.mosaic.lone.flights.recede.read.firstTheta += 1e-12;
    const g7 = X.gradeOnNode({ page: pS, eye, units, frames: FR, kit: kitT });
    ok("...nor a spike that differs", eq(g7.rerun.bad, ["mosaic-recede"]) && eq(g7.rerun.angle, []));
    // C5 as the module grades it, with the angle list present
    const fr5 = (rerun) => C.forecastRows({ software: true, page: { variants: {} }, key: {}, err: null, rerun }).find((q) => q.id === "C5");
    ok("C5 (module): equal with an angle list HOLDS and says equal; not equal still misses and names the pairs", fr5({ equal: true, bad: [], angle: ["mosaic-loom"] }).held === true && fr5({ equal: true, bad: [], angle: ["mosaic-loom"] }).detail === "equal" && fr5({ equal: false, bad: ["smooth-loom"], angle: ["mosaic-loom"] }).held === false && /smooth-loom/.test(fr5({ equal: false, bad: ["smooth-loom"], angle: [] }).detail));
    // main prints the note and the JSON carries the list
    const outs = [], errs = [], io = (kit) => ({ out: (l) => outs.push(l), err: (l) => errs.push(l), kit });
    const runPageOf = (pg) => async () => ({ ok: true, adapter: { vendor: "nvidia", architecture: "pascal" }, software: false, pageErrors: [], result: { r: JSON.parse(JSON.stringify(pg)), errs: [] } });
    const kitFor = (pg) => ({ runPage: runPageOf(pg), units: () => units, eye: () => eye, hardwareArgs: ["--hw"], ...kitT });
    const pg1 = await pageT({ "mosaic-loom": (r) => ({ ...r, firstTheta: r.firstTheta + 1e-12 }), "smooth-pass": (r) => ({ ...r, firstTheta: r.firstTheta + 1e-12 }) });
    const c1 = await X.main(["--frames", String(FR), "--hardware"], io(kitFor(pg1)));
    const note = outs.filter((l) => /NOTE: the first-spike angle differs in its last bits/.test(l));
    ok("main: a run with angle pairs exits 0, prints ONE note naming them with the allowance and the register entry, and the C5 line HOLDS", c1 === 0 && note.length === 1 && /within 1e-9 degrees\) in mosaic-loom, smooth-pass: /.test(note[0]) && /N_act and the spikes are equal \(register 47\.4\)/.test(note[0]) && outs.some((l) => /FORECAST C5: HELD/.test(l)));
    ok("...the note comes after the report's own lines, and the JSON line carries `rerun.angle`", outs.indexOf(note[0]) > outs.findIndex((l) => /FORECAST C1: /.test(l)) && eq(JSON.parse(outs.find((l) => l.startsWith("CHAIN_JSON ")).slice(11)).rerun.angle, ["mosaic-loom", "smooth-pass"]));
    outs.length = 0; await X.main(["--frames", String(FR), "--hardware"], io(kitFor(await pageT({ "smooth-recede": (r) => ({ ...r, firstTheta: r.firstTheta - 1e-12 }) }))));
    ok("main: ONE angle pair is enough for the note, and it names that pair alone [N2 N4]", outs.filter((l) => /NOTE: the first-spike angle/.test(l)).length === 1 && /in smooth-recede: the page and node/.test(outs.find((l) => /NOTE: the first-spike angle/.test(l)) || ""));
    outs.length = 0; const c2 = await X.main(["--frames", String(FR), "--hardware"], io(kitFor(await pageT({}))));
    ok("main: a run with no angle pair prints NO note", c2 === 0 && !outs.some((l) => /NOTE: the first-spike angle/.test(l)) && eq(JSON.parse(outs.find((l) => l.startsWith("CHAIN_JSON ")).slice(11)).rerun.angle, []));
    outs.length = 0; const c3 = await X.main(["--frames", String(FR), "--hardware", "--json"], io(kitFor(pg1)));
    ok("main --json prints no report and so no note, and still the JSON line", c3 === 0 && outs.length === 1 && outs[0].startsWith("CHAIN_JSON "));
    outs.length = 0; await X.main(["--frames", String(FR), "--hardware"], io(kitFor(await pageT({ "mosaic-loom": (r) => ({ ...r, firstTheta: r.firstTheta + 1e-6 }) }))));
    ok("main: a pair that is bad (not an angle) prints no angle note and C5 MISSES, naming it", !outs.some((l) => /NOTE: the first-spike angle/.test(l)) && outs.some((l) => /FORECAST C5: MISSED/.test(l) && /mosaic-loom/.test(l)));
}

// ============================================================================================================================================
sec("12c. THE HARDWARE SECTION'S LOGIC (section 13b), driven by a scripted page runner: the section itself runs only where a hardware adapter is");
// What section 13b does, as a function of the command's runChain, so a scripted one can drive every branch here: a SMALL probe launch asks the harness for the hardware arguments; only an adapter that is not software
// gets the registered experiment (cube 256, 157 frames a flight, 8 warm-up frames, the hardware arguments, hearing on). On this box's Linux the hardware arguments reach SwiftShader, so the probe says software and stops.
const registeredOnHardware = async (runChain) => {
    const probe = await runChain({ size: 32, frames: 4, warmup: 1, hardware: true });
    if (probe.skipped || probe.failed) return { made: false, why: `no hardware launch here (${probe.reason})` };
    if (probe.software !== false) return { made: false, why: `the hardware launch ran on a SOFTWARE adapter (${probe.adapter})` };
    const t0 = performance.now(), r = await runChain({ size: C.CHAIN_REGISTERED.size, frames: X.FLIGHT_FRAMES, warmup: C.CHAIN_REGISTERED.warmup, hardware: true });
    return { made: true, r, secs: (performance.now() - t0) / 1000 };
};
// The rows of section 13b as data, so a scripted record can drive them here: [name, condition, detail], for a registered run's record r and the seconds it took.
const hardwareRows = (r, regSecs) => [
    ["the registered run ran on a named hardware adapter: cube 256, 757 cells, 157 frames a flight, no shortening, no page error", r.skipped === false && r.failed === false && r.software === false && typeof r.adapter === "string" && r.adapter.length > 0 && r.size === 256 && r.page.n === 757 && eq(r.page.frames, { loom: 157, recede: 157, pass: 157 }) && r.shortened === false && eq(r.pageErrors, []), `${r.adapter}; hearing ${r.hear ? "on" : "off"}; ${regSecs.toFixed(1)} s`],
    ["LIVENESS at the registered size: the LOOM's last frame's values differ from its first's in at least 10 cells, and PASS's too", r.page.live.loom >= 10 && r.page.live.pass >= 10, `loom ${r.page.live.loom}, recede ${r.page.live.recede}, pass ${r.page.live.pass}`],
];
{
    const nn2 = 5, wref = world({ F: 2, n: nn2 });
    const scripted = (how) => { const asks = []; const kit = {
        eye: () => ({}), units: () => wref.units, maps: () => wref.maps, pieces: wref.pieces, keyValues: (e, rows) => rows.map((_, i) => Float32Array.from({ length: nn2 }, (_, c) => 0.25 + 0.01 * ((i + c) % 7))),
        runPage: async (req) => {
            if (how === "skipped") return { skipped: true, reason: "no gpu" };
            if (how === "failed") return { ok: false, reason: "page died" };
            const wq = world({ F: req.args.frames, n: nn2 }), pg = await C.runChain({ frame: wq.frame, flights: wq.flights, maps: wq.maps, units: wq.units, now: wq.now, warmup: req.args.warmup, pieces: wq.pieces });
            pg.cone = { gather: { fwhmDeg: 5, cutFwhm: 2 }, eye: { fwhmDeg: 5, cutFwhm: 2 } }; pg.hearing = req.args.hear; pg.size = req.args.size;
            return { ok: true, adapter: { vendor: "nvidia", architecture: "pascal" }, software: how === "software", pageErrors: [], result: { r: JSON.parse(JSON.stringify(pg)), errs: [] } };
        } };
        return { asks, run: async (o) => { asks.push(o); if (how === "hardware" && o.size === 256) await new Promise((res) => setTimeout(res, 120)); return X.runChain({ ...o, kit }); } }; };
    const sw = scripted("software"), g1 = await registeredOnHardware(sw.run);
    ok("a hardware launch that ran on a SOFTWARE adapter stops after the probe: nothing registered is made, and the reason names the adapter", g1.made === false && /the hardware launch ran on a SOFTWARE adapter \(nvidia pascal\)/.test(g1.why) && sw.asks.length === 1 && eq(sw.asks[0], { size: 32, frames: 4, warmup: 1, hardware: true }));
    const sk = scripted("skipped"), g2 = await registeredOnHardware(sk.run), fl = scripted("failed"), g3 = await registeredOnHardware(fl.run);
    ok("a hardware launch the harness skipped, or a page that failed, stops after the probe and says why", g2.made === false && /no hardware launch here \(no gpu\)/.test(g2.why) && sk.asks.length === 1 && g3.made === false && /no hardware launch here \(page died\)/.test(g3.why) && fl.asks.length === 1);
    const hw = scripted("hardware"), g4 = await registeredOnHardware(hw.run);
    ok("a hardware adapter gets the REGISTERED experiment: cube 256, 157 frames, 8 warm-up frames, the hardware arguments, after a probe of cube 32; it is not shortened; its clock is a number", g4.made === true && hw.asks.length === 2 && eq(hw.asks[1], { size: 256, frames: 157, warmup: 8, hardware: true }) && g4.r.failed === false && g4.r.frames === 157 && g4.r.shortened === false && g4.r.size === 256 && g4.r.software === false && g4.r.hardwareAsked === true && Number.isFinite(g4.secs) && g4.secs >= 0.1 && g4.secs < 1);
    // the rows of 13b, on a registered-size record: the committed SwiftShader read of the command (software flag turned off for the row), and each condition broken in turn
    const recFile = path.join(ENG, "brain", "flyChain.reading.json");
    if (!fs.existsSync(recFile)) ok("the committed registered SwiftShader record is there for the rows of 13b to be driven by", false, recFile);
    else {
        const rec = JSON.parse(fs.readFileSync(recFile, "utf8")), hw = () => ({ ...JSON.parse(JSON.stringify(rec)), software: false }), failed = (r) => hardwareRows(r, 12.3).filter(([, c]) => !c).length;
        const good = hardwareRows(hw(), 12.3);
        ok("13b's rows: two rows, both HOLD on a registered-size record (the committed SwiftShader one, its software flag turned off), the detail names the adapter, hearing and the seconds", good.length === 2 && good.every(([, c]) => c === true) && /^google swiftshader; hearing off; 12\.3 s$/.test(good[0][2]) && /^loom 349, recede 349, pass 175$/.test(good[1][2]));
        const brk = (f) => { const r = hw(); f(r); return failed(r); };
        const live3 = hw(); live3.page.live = { loom: 11, recede: 7, pass: 13 };
        ok("...and the liveness detail names each flight's own number [R19]", hardwareRows(live3, 1)[1][2] === "loom 11, recede 7, pass 13" && hardwareRows(live3, 1)[1][1] === true);
        ok("...each condition of the first row, broken alone, turns it red: skipped, failed, software, no adapter name, an empty one, size 255, 756 cells, a flight of 156 frames, shortened, a page error", [(r) => { r.skipped = true; }, (r) => { r.failed = true; }, (r) => { r.software = true; }, (r) => { delete r.adapter; }, (r) => { r.adapter = ""; }, (r) => { r.size = 255; }, (r) => { r.page.n = 756; }, (r) => { r.page.frames.pass = 156; }, (r) => { r.shortened = true; }, (r) => { r.pageErrors = ["x"]; }].every((f) => brk(f) === 1));
        ok("...and the liveness row: LOOM at 9 changed cells is red, PASS at 9 is red, both at 10 hold", brk((r) => { r.page.live.loom = 9; }) === 1 && brk((r) => { r.page.live.pass = 9; }) === 1 && brk((r) => { r.page.live.loom = 10; r.page.live.pass = 10; }) === 0 && brk((r) => { r.page.live.recede = 0; }) === 0);
    }
    ok("and its record prints (the report's lines and the forecasts' lines, C7 to C14 graded on a hardware adapter) without a verdict being asserted", (() => { const lines = C.formatReport(g4.r); return lines.length > 20 && lines.every((l) => l.startsWith("  ----  ")) && C.forecastRows(g4.r).every((x) => typeof x.held === "boolean"); })());
}

// ============================================================================================================================================
sec("13. A SMALL REAL RUN of the command (cube 32, 12 frames, 2 warm-up frames: a try-out, NOT the registered experiment)");
try {
    const browserWhy = H.webgpuSkipReason();
    if (browserWhy) say(`no browser with WebGPU here (${browserWhy}): the real run is skipped`);
    else {
        const t0 = performance.now(), p = run(["--size", "32", "--frames", "12", "--warmup", "2"]), secs = (performance.now() - t0) / 1000;
        ok("the command ran to the end (exit 0) with nothing on stderr", p.status === 0 && p.stderr === "", `${secs.toFixed(1)} s; ${String(p.stderr).slice(0, 200)}`);
        const jl = String(p.stdout).split("\n").find((l) => l.startsWith("CHAIN_JSON ")), j = jl ? JSON.parse(jl.slice(11)) : null;
        ok("it printed one CHAIN_JSON line, and it parses", !!j);
        ok("the report says it is shortened, and every report line carries the marker", /SHORTENED: 12 frames a flight/.test(p.stdout) && String(p.stdout).split("\n").filter((l) => l && !l.startsWith("CHAIN_JSON")).every((l) => l.startsWith("  ----  ")));
        if (j) {
            ok("it ran the engine's own page on a named adapter, at cube 32, with 757 cells and 12 frames a flight", typeof j.adapter === "string" && j.adapter.length > 0 && typeof j.software === "boolean" && j.size === 32 && j.page.n === 757 && eq(j.page.frames, { loom: 12, recede: 12, pass: 12 }), `${j.adapter}, software ${j.software}`);
            ok("no page error, no values in the record, and hearing is off on this software launch", eq(j.pageErrors, []) && !("values" in j.page) && j.hear === false);
            ok("every pass has its clocks: 36 lone frames a variant and 33 timed pipelined steps (the last frame of a flight is not timed)", ["mosaic", "smooth"].every((v) => j.page.variants[v].lone.links.whole.n === 36 && j.page.variants[v].pipe.steps.n === 33 && j.page.variants[v].lone.links.gpu.min > 0));
            ok("LIVENESS: the LOOM's last frame's values differ from its first's in at least 10 cells, and PASS's too (a chain that hands back the same words every frame cannot pass)", j.page.live.loom >= 10 && j.page.live.pass >= 10, `loom ${j.page.live.loom}, recede ${j.page.live.recede}, pass ${j.page.live.pass} of 757`);
            ok("the key path was read for every variant and flight, and the values' error has its 12 x 3 x 757 values", ["mosaic", "smooth"].every((v) => ["loom", "recede", "pass"].every((k) => j.key[v][k] && j.key[v][k].frames === 12)) && j.err.n === 3 * 12 * 757);
            ok("C7 to C14 read NOT READ on a software adapter, and C1 to C6 are graded true or false (their verdicts are printed, not asserted)", j.software === false || (() => { const rows = C.forecastRows(j); return rows.slice(0, 6).every((x) => typeof x.held === "boolean") && rows.slice(6).every((x) => x.held === null); })());
            say("the try-out's own C5 and C6 lines (a shortened run; read once here, said in the register's 47.1):");
            for (const l of String(p.stdout).split("\n")) if (/FORECAST C[56]:/.test(l)) console.log(l);
        }
        const p2 = run(["--eyemap", "m.json"]);
        ok("the real command refuses --eyemap by name and exits 2", p2.status === 2 && /--eyemap is not taken in this round/.test(p2.stderr));
        const p3 = run(["--size", "3"]);
        ok("the real command refuses a bad size and exits 2", p3.status === 2 && /--size 3/.test(p3.stderr));
    }
} catch (e) { ok("the small real run ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("13b. THE REGISTERED EXPERIMENT (cube 256, 157 frames a flight, four passes), on a HARDWARE adapter only, printed (a software adapter's registered read is the command's own run, committed unread)");
let regSecs = 0;
try {
    const why13b = H.webgpuSkipReason();
    if (why13b) say(`no browser with WebGPU here (${why13b}): the registered run is not made by this gate`);
    else {
        const g = await registeredOnHardware((o) => X.runChain(o));
        if (!g.made) say(`${g.why}: the registered run is not made by this gate (its software read is the command's own run, node tools/ship/flyChain.mjs)`);
        else {
            regSecs = g.secs; const r = g.r;
            for (const [name, cond, detail] of hardwareRows(r, regSecs)) ok(name, cond, detail);
            say(`the registered experiment, launched with the harness's hardware arguments (hearing on), ${regSecs.toFixed(1)} s of this gate's clock, and the forecasts of section 47 of brain/FLY_ENGINE_VIEW_WIP.md:`);
            for (const l of C.formatReport(r)) console.log(l);
            ok("the registered forecasts were graded and printed (a verdict is not asserted)", C.forecastRows(r).every((x) => typeof x.held === "boolean"));
            console.log("CHAIN_JSON " + JSON.stringify(r));
        }
    }
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("14. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000, row = C.gateRow(secs);
    say(`forecast C15: ${row.held ? "HELD" : "MISSED"} -- ${row.text}   ${row.detail}${regSecs > 0 ? ` (of which the registered hardware run of 13b: ${regSecs.toFixed(1)} s; graded on the whole clock, as registered)` : ""} (the section 14 line is the last the gate prints before its verdict)`);
    ok("C15 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
