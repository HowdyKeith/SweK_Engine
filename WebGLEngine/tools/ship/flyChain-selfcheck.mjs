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
// SABOTAGE LOG: (written after the sweep)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyChain.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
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
sec("14. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000, row = C.gateRow(secs);
    say(`forecast C15: ${row.held ? "HELD" : "MISSED"} -- ${row.text}   ${row.detail} (the section 14 line is the last the gate prints before its verdict)`);
    ok("C15 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
