// WebGLEngine/tools/ship/flyLod-selfcheck.mjs -- THE GATE OF brain/flyLodTiming.mjs, tools/ship/flyLod.mjs and buildMovingFields' `coarse` (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 35, committed at
// 9b68f54cf before any of them existed).
//
//   node tools/ship/flyLod-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text); buildMovingFields' two levels on the null backend, and the CPU twin's instances per level for the registered field at frame 0;
// maxConeChange and fleetLevels; runLod against a fake handle; the forecasts L1 to L7 at their edges; the report; the command through a scripted page runner; and, where a browser with WebGPU exists, a small real
// page (counts and booleans only) and THE REGISTERED EXPERIMENT, printed. L8 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command once at --size 32 --reps 1 --warmup 1 --lone 1
// --frames 2, the times masked. IT SHOWED MORE THAN COUNTS: the counts (1/2 for every way; ball instances F1 [1059], F2 [26, 1033]) AND, at size 32, the picture rows -- the largest cone-average change F2 against F1
// 0.144 and 0.0253 against F1 against B 0.419 and 0.357, so L3 would MISS in frame 0 at size 32. Size 32 is not the registered size and L3 was NOT changed after it; section 35.1 says so beside the read.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 21 one-spot mutants (flyMovingField F1-F5, flyLodTiming L1-L14, flyLod X1-X2), each gate run stopped where section 6 begins: ALL 21 RED BY NAME --
// F1 2, F2 2, F3 1, F4 1, F5 1, L1 1, L2 1, L3 2, L4 1, L5 4, L6 1, L7 1, L8 1, L9 1, L10 1, L11 2, L12 2, L13 1, L14 2, X1 2, X2 1. No green mutant, so no finding. X2 (the page reading the GROUND fleet's levels)
// is red on the page's text alone: the ground also comes in two levels summing to F1's, so the small page's row would not tell them apart; the text row is what guards it.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyLod.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyLod.mjs");
const MT = await import("../../brain/flyManyTiming.mjs");
const LT = await import("../../brain/flyLodTiming.mjs");
const D = await import("../../gfx/device.js");
const C = await import("../../render/liveCubeCapture.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const MF = await import("../../brain/flyMovingField.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyLod-selfcheck.mjs"), secRows = []; let secName = "(setup)";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); secRows.push([secName, Math.round(t - tLast) / 1000]); secName = s; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const rejectsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const throwsWith = (f, re) => { try { f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const nextUp = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); let b = d.getBigUint64(0); b += x >= 0 ? 1n : -1n; d.setBigUint64(0, b); return d.getFloat64(0); };
const nextDown = (x) => -nextUp(-x);



// ============================================================================================================================================
sec("1. THE CONSTANTS, THE OPTIONS AND THE PAGE'S SCRIPT");
ok("register 35's configuration: size 256, 1024 bodies, 3 rounds of 2 warm-up, 10 pipelined and 4 lone steps a way, 2m's flight of 6, a ring of 2, the coarse level subdiv 2 below r / d 0.05", eq(LT.LOD_REGISTERED, { size: 256, bodies: 1024, rounds: 3, reps: 10, warmup: 2, lone: 4, frames: 6, advance: 1.5, ring: 2, coarse: { subdiv: 2, threshold: 0.05 } }) && Object.isFrozen(LT.LOD_REGISTERED) && Object.isFrozen(LT.LOD_REGISTERED.coarse));
ok("the ways B, F1, F2 and their fields (1 body; 1024; 1024 with the coarse level); the thresholds (L2 a tenth; L3 a tenth; L4 2.6 to 4.6; L5 1.5; L6 0.5; L7 2 x); one frame claims 1 call, 2 buffers; 2p's flight, ring and rounds kept",
    eq(LT.LOD_WAYS, ["B", "F1", "F2"]) && eq(LT.LOD_FIELDS, { B: { bodies: 1, coarse: null }, F1: { bodies: 1024, coarse: null }, F2: { bodies: 1024, coarse: { subdiv: 2, threshold: 0.05 } } }) && LT.LOD_FIELDS.F2.coarse === LT.LOD_REGISTERED.coarse &&
    eq(LT.LOD_THRESHOLDS, { fineShare: 0.1, pictureShare: 0.1, f1Lo: 2.6, f1Hi: 4.6, gain: 1.5, overB: 0.5, p90OverMedian: 2 }) && eq(LT.LOD_CLAIM, { calls: 1, cbs: 2 }) && ["frames", "advance", "ring", "rounds", "reps", "warmup", "lone", "size"].every((k) => LT.LOD_REGISTERED[k] === MT.MANY_REGISTERED[k]) && LT.LOD_REGISTERED.bodies === MT.MANY_REGISTERED.ladder.at(-1));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration; refusals by name: size 7, reps 0, frames 1, lone 0", eq(R({}).opts, { size: 256, reps: 10, warmup: 2, frames: 6, lone: 4, hardware: false, json: false, out: null }) && [[{ "--size": "7" }, /--size 7/], [{ "--reps": "0" }, /--reps 0/], [{ "--frames": "1" }, /--frames 1/], [{ "--lone": "0" }, /--lone 0/]].every(([v, re]) => R(v).ok === false && re.test(R(v).message)));
    ok("lodArgs: the registered rounds, bodies, advance and ring, the rest handed through", eq(X.lodArgs({ size: 1, reps: 2, warmup: 3, frames: 4, lone: 5, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, lone: 5, rounds: 3, bodies: 1024, advance: 1.5, ring: 2, axes: [9] }));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyLodTiming.mjs")', 'import("/brain/flyManyTiming.mjs")', "MT.stillBalls(a.bodies - 1, { eye: [...flight[0].eye] })", "flights[w] = MT.manyFlight(flight, d.bodies, stills); fields[w] = MF.buildMovingFields(dev, flights[w][0].scene, 6, { coarse: d.coarse });",
        "const atlas = dev.texture({ render: true, width: 6 * a.size, height: a.size });", "MT.makeManyHandle({ gpu: dev.gpu, device: dev, ladder: [...LT.LOD_WAYS], fields, flights, batch, gather, targets, atlas, size: a.size,", "frameViews: GD.frameViews", "counts: () => ({ calls: submitted, cbs: buffers })",
        'LT.runLod(h, { levels: (w) => LT.fleetLevels(fields[w].scenes, "ball"), n: gather.n, rounds: a.rounds, reps: a.reps, warmup: a.warmup, lone: a.lone })', "atlas.destroy();", "fields[k].destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): 2p's still balls, one field of six scenes per way with its levels, the atlas, the engine's frameViews, the device's own counter, the run with the ball fleet's levels, everything destroyed; no hearing", needs.every((x) => S.includes(x)) && !S.includes("channelYield"), needs.filter((x) => !S.includes(x)).join(" | "));
    const { parseArgs } = await import("./cliArgs.mjs"), sp = X.LOD_SPEC, p = parseArgs(["--lon", "2"], sp), g = parseArgs(["--lone", "2", "--json"], sp);
    ok("LOD_SPEC: exactly the options --frames --lone --out --reps --size --warmup and the flags --hardware and --json, frozen; parseArgs reads --lone 2 and refuses a misspelt option",
        Object.isFrozen(sp) && eq(Object.keys(sp.values).sort(), ["--frames", "--lone", "--out", "--reps", "--size", "--warmup"]) && eq([...sp.flags].sort(), ["--hardware", "--json"]) && g.errors.length === 0 && g.values["--lone"] === 2 && p.errors.some((e) => /unknown option --lon -- did you mean --lone\?/.test(e)));
}

// ============================================================================================================================================
sec("2. buildMovingFields' TWO LEVELS (the null backend) AND THE CPU TWIN'S INSTANCES PER LEVEL");
const fl6 = MF.motionFlight({ frames: 6 }), stills = MT.stillBalls(1023, { eye: [...fl6[0].eye] }), f1024 = MT.manyFlight(fl6, 1024, stills);
{
    const d = D.nullBackend(), one = MF.buildMovingFields(d, fl6[0].scene, 2), two = MF.buildMovingFields(d, fl6[0].scene, 2, { coarse: { subdiv: 2, threshold: 0.05 } });
    const lv = (F, name) => F.scenes[0].fleets.find((x) => x.name === name).order;
    ok("without `coarse`: one level per fleet, no threshold (as before: the ball at subdiv 4, 5120 triangles)", one.scenes.every((s) => s.lodCount === 1) && eq(lv(one, "ball").lods.map((l) => [l.name, l.triangles]), [["only", 5120]]) && eq(lv(one, "ball").thresholds, []));
    ok("with `coarse: { subdiv 2, threshold 0.05 }`: every scene two levels, the one threshold 0.05; the ball and the marker FINE (5120) at level 0 and COARSE (320) at level 1", two.scenes.every((s) => s.lodCount === 2) && ["ball", "marker"].every((n) => eq(lv(two, n).lods.map((l) => [l.name, l.triangles]), [["fine", 5120], ["coarse", 320]]) && eq(lv(two, n).thresholds, [0.05])));
    ok("the ground tile is its one mesh at both levels (the same object), so the ground draws the same at either", (() => { const o = lv(two, "ground").lods; return o.length === 2 && o[0].lod.mesh === o[1].lod.mesh && o[0].triangles === lv(one, "ground").lods[0].triangles; })());
    ok("the coarse ball is the field's colour at subdiv 2, the fine one the field's ball at subdiv 4", (() => { const o = lv(two, "ball").lods; return o[0].lod.mesh.subdiv === 4 && o[1].lod.mesh.subdiv === 2 && eq(o[1].lod.mesh.color, o[0].lod.mesh.color) && eq(o[0].lod.mesh.color, [255 / 255, 40 / 255, 40 / 255, 1]); })());
    ok("refused by name: a coarse subdiv of 4 (not below the fine one), -1, 1.5; a threshold of 0, NaN, missing", [4, -1, 1.5].every((s) => throwsWith(() => MF.buildMovingFields(d, fl6[0].scene, 1, { coarse: { subdiv: s, threshold: 0.05 } }), new RegExp("coarse subdiv " + s + " -- a whole number from 0 to 3"))) && [0, NaN, undefined].every((t) => throwsWith(() => MF.buildMovingFields(d, fl6[0].scene, 1, { coarse: { subdiv: 2, threshold: t } }), /coarse threshold .* -- a positive number/)));
    const twin = async (co) => { const F = MF.buildMovingFields(d, f1024[0].scene, 6, { coarse: co }); for (let k = 0; k < 6; k++) F.scenes[k].frame({ viewProj: C.faceViewProj(f1024[0].eye, k, { near: V.FIELD.near, far: V.FIELD.far }), eye: f1024[0].eye, clear: [0, 0, 0, 1] }); return LT.fleetLevels(F.scenes, "ball"); };
    const t1 = await twin(null), t2 = await twin({ subdiv: 2, threshold: 0.05 });
    say(`the CPU twin, frame 0 of the registered field, ball instances per level over the six faces: F1 ${JSON.stringify(t1)}, F2 ${JSON.stringify(t2)}`);
    const near = f1024[0].scene.balls.filter((b) => b.r / Math.hypot(b.c[0] - f1024[0].eye[0], b.c[1] - f1024[0].eye[1], b.c[2] - f1024[0].eye[2]) >= 0.05).length;
    ok("the CPU twin's cull of the registered field (frame 0): F2's instances in all equal F1's; its fine instances are at least the bodies at r / d >= 0.05 (" + near + ", the moving ball among them) and fewer than twice them (a body can show on two faces)", t1.length === 1 && t2.length === 2 && t2[0] + t2[1] === t1[0] && t2[0] >= near && t2[0] < 2 * near);
}
{
    const a = new Float32Array([0.5, 9, 9, 0.2, 9, 9, 0.9, 9, 9]), b = new Float32Array([0.5, 1, 1, 0.25, 1, 1, 0.6, 1, 1]);
    ok("maxConeChange: the largest |a[3k] - b[3k]| over k < n, the pixel and weight words ignored (0.3 here; 0.05 over the first two axes)", Math.abs(LT.maxConeChange(a, b, 3) - 0.3) < 1e-6 && Math.abs(LT.maxConeChange(a, b, 2) - 0.05) < 1e-6 && LT.maxConeChange(a, a, 3) === 0);
    ok("maxConeChange: a NaN anywhere reads NaN, not 0; refusals by name: n 0, a gather too short", Number.isNaN(LT.maxConeChange(new Float32Array([NaN, 0, 0]), new Float32Array(3), 1)) && throwsWith(() => LT.maxConeChange(a, b, 0), /n 0/) && throwsWith(() => LT.maxConeChange(a, b, 4), /at least 12 words/));
    const sc = (c) => ({ async readCountsByFleet() { return [{ name: "ground", counts: [99, 99] }, { name: "ball", counts: c }]; } });
    ok("fleetLevels: the named fleet's counts per level summed over the scenes (the ground's ignored); refusals by name: no scenes, a fleet not there", eq(await LT.fleetLevels([sc([1, 2]), sc([3, 4]), sc([0, 5])]), [4, 11]) && await rejectsWith(() => LT.fleetLevels([]), /at least one scene/) && await rejectsWith(() => LT.fleetLevels([sc([1])], "marker"), /no fleet marker/));
}

// ============================================================================================================================================
sec("3. runLod against a fake handle (its clock moves per way)");
const fakeHandle = ({ ladder = ["B", "F1", "F2"], F = 3, msOf = () => 1, wordsOf = (w, k, i) => [k, 0, 0] } = {}) => {
    const log = []; let t = 0, s = 0; const drawn = {};
    return { log, ladder, F, now() { return t; }, async submit(w, k) { log.push("S" + w + ":" + k); t += msOf(w); return { s: s++, k, w }; }, async collect(tk) { log.push("C" + tk.k); return [tk.k]; }, async flush(tk) { log.push("F" + (tk ? tk.k : "-")); return null; },
        async raw(w, k) { const key = w + ":" + k; drawn[key] = (drawn[key] || 0) + 1; log.push("R" + key); return Float32Array.from(wordsOf(w, k, drawn[key])); }, async count(w) { log.push("N" + w); return { ...LT.LOD_CLAIM }; } };
};
{
    const levels = (log) => async (w) => { log.push("L" + w); return w === "F2" ? [1, 9] : [10]; };
    const h = fakeHandle({ msOf: (w) => ({ B: 1, F1: 4, F2: 2 }[w]), wordsOf: (w, k) => [w === "B" ? 0 : w === "F1" ? 0.5 : 0.52, 0, 0] }), r = await LT.runLod(h, { levels: levels(h.log), n: 1, rounds: 2, reps: 2, warmup: 1, lone: 1 });
    ok("runLod: every way counted and its levels read straight after its frame (B, F1, F2); then every way's frames in order; then F2's frames again; then rounds alternating B, F1, F2",
        h.log.slice(0, 6).join() === "NB,LB,NF1,LF1,NF2,LF2" && h.log.slice(6, 15).join() === "RB:0,RB:1,RB:2,RF1:0,RF1:1,RF1:2,RF2:0,RF2:1,RF2:2" && h.log.slice(15, 18).join() === "RF2:0,RF2:1,RF2:2" &&
        eq(h.log.filter((x) => x[0] === "S").map((x) => x.slice(1, x.indexOf(":"))).filter((x, i, a) => i === 0 || x !== a[i - 1]), ["B", "F1", "F2", "B", "F1", "F2"]));
    ok("per way: the pipelined steps pooled (4) and the lone (2), a median per round; F1 at 4 ms, F2 at 2, B at 1; the counts and the levels as read", LT.LOD_WAYS.every((w) => r.pipe[w].n === 4 && r.alone[w].n === 2 && r.perRound[w].length === 2) && r.pipe.F1.median === 4 && r.pipe.F2.median === 2 && r.pipe.B.median === 1 && eq(r.levels, { B: [10], F1: [10], F2: [1, 9] }) && eq(r.counted.F2, LT.LOD_CLAIM));
    ok("the picture per frame: F2 against F1 (0.02) and F1 against B (0.5), from word 0 of each axis; F2 repeats in every frame", r.change.length === 3 && r.change.every((c) => Math.abs(c.f2f1 - 0.02) < 1e-6 && c.f1b === 0.5) && eq(r.repeat, [true, true, true]));
    const r2 = await LT.runLod(fakeHandle({ wordsOf: (w, k, i) => [w === "F2" && k === 1 && i === 2 ? 0.7 : 0, 0, 0] }), { levels: async () => [1], n: 1, rounds: 1, reps: 1, warmup: 0, lone: 1 });
    ok("repeat marks only the frame F2 drew differently the second time (frame 1)", eq(r2.repeat, [true, false, true]));
    ok("refusals by name: rounds 0, reps 0, warmup -1, lone 0, n 0, no levels, a handle whose ladder is not B, F1, F2", await rejectsWith(() => LT.runLod(fakeHandle(), { levels: async () => [1], n: 1, rounds: 0 }), /runLod: rounds 0/) && await rejectsWith(() => LT.runLod(fakeHandle(), { levels: async () => [1], n: 1, reps: 0 }), /reps 0/) &&
        await rejectsWith(() => LT.runLod(fakeHandle(), { levels: async () => [1], n: 1, warmup: -1 }), /warmup -1/) && await rejectsWith(() => LT.runLod(fakeHandle(), { levels: async () => [1], n: 1, lone: 0 }), /lone 0/) && await rejectsWith(() => LT.runLod(fakeHandle(), { levels: async () => [1], n: 0 }), /n 0/) &&
        await rejectsWith(() => LT.runLod(fakeHandle(), { n: 1 }), /levels\(way\)/) && await rejectsWith(() => LT.runLod(fakeHandle({ ladder: ["B", "F2", "F1"] }), { levels: async () => [1], n: 1 }), /ladder must be B, F1, F2/) && await rejectsWith(() => LT.runLod(fakeHandle({ ladder: ["B", "F1", "F2", "X"] }), { levels: async () => [1], n: 1 }), /ladder must be B, F1, F2/));
}

// ============================================================================================================================================
sec("4. THE FORECASTS AND THE REPORT");
const S_ = (median, o = {}) => ({ n: 30, median, p90: median * 1.2, min: median / 2, max: median * 3, ...o });
const mkR = (o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, ways: ["B", "F1", "F2"], rounds: 3, reps: 10, warmup: 2, lone: 4, frames: 6, counted: { B: { calls: 1, cbs: 2 }, F1: { calls: 1, cbs: 2 }, F2: { calls: 1, cbs: 2 } }, levels: { B: [2], F1: [1059], F2: [26, 1033] },
    repeat: Array(6).fill(true), change: Array(6).fill({ f2f1: 0.01, f1b: 0.4 }), pipe: { B: S_(1.3), F1: S_(3.6), F2: S_(1.6) }, alone: { B: S_(4.2), F1: S_(4.2), F2: S_(4.2) }, perRound: { B: [1, 1, 1], F1: [1, 1, 1], F2: [1, 1, 1] }, ...o });
const P = (o) => ({ ...mkR().pipe, ...o });
const row = (r, id) => LT.forecastRows(r).find((x) => x.id === id);
{
    ok("seven rows L1 to L7, all held at the point estimates; on software (or no flag) L4 to L7 NOT READ", eq(LT.forecastRows(mkR()).map((x) => x.id), ["L1", "L2", "L3", "L4", "L5", "L6", "L7"]) && LT.forecastRows(mkR()).every((x) => x.held === true) && [true, undefined].every((sw) => LT.forecastRows(mkR({ software: sw })).filter((x) => x.held === null).map((x) => x.id).join() === "L4,L5,L6,L7"));
    ok("L1: one way at 1/3 misses; a way not counted misses", row(mkR({ counted: { ...mkR().counted, F2: { calls: 1, cbs: 3 } } }), "L1").held === false && row(mkR({ counted: { B: { calls: 1, cbs: 2 }, F1: { calls: 1, cbs: 2 } } }), "L1").held === false);
    ok("L2 at its edges: fine exactly a tenth of F1's total holds, one more misses; a total one off misses; F2 with one level, or F1 with two, misses; none at all misses",
        row(mkR({ levels: { B: [1], F1: [100], F2: [10, 90] } }), "L2").held === true && row(mkR({ levels: { B: [1], F1: [100], F2: [11, 89] } }), "L2").held === false && row(mkR({ levels: { B: [1], F1: [100], F2: [10, 91] } }), "L2").held === false &&
        row(mkR({ levels: { B: [1], F1: [100], F2: [100] } }), "L2").held === false && row(mkR({ levels: { B: [1], F1: [10, 90], F2: [10, 90] } }), "L2").held === false && row(mkR({ levels: { B: [0], F1: [0], F2: [0, 0] } }), "L2").held === false);
    ok("L3 at its edge: a change exactly a tenth of F1's from B holds, a double above misses (in one frame); one frame not repeating misses; no frames misses",
        row(mkR({ change: [...Array(5).fill({ f2f1: 0.01, f1b: 0.4 }), { f2f1: 0.1 * 0.4, f1b: 0.4 }] }), "L3").held === true && row(mkR({ change: [...Array(5).fill({ f2f1: 0.01, f1b: 0.4 }), { f2f1: nextUp(0.1 * 0.4), f1b: 0.4 }] }), "L3").held === false &&
        row(mkR({ change: [{ f2f1: 0.1 * 0.4, f1b: 0.4 }] , repeat: [true] }), "L3").held === true && row(mkR({ repeat: [true, true, false, true, true, true] }), "L3").held === false && row(mkR({ change: [], repeat: [] }), "L3").held === false && row(mkR({ change: [{ f2f1: NaN, f1b: 0.4 }], repeat: [true] }), "L3").held === false);
    ok("L4 at its edges: 2.6 and 4.6 hold; a double outside either misses", [2.6, 4.6].every((m) => row(mkR({ pipe: P({ F1: S_(m) }) }), "L4").held === true) && [nextDown(2.6), nextUp(4.6)].every((m) => row(mkR({ pipe: P({ F1: S_(m) }) }), "L4").held === false));
    ok("L5 at its edge: F2 at F1 - 1.5 holds, a double above misses", row(mkR({ pipe: P({ F1: S_(3.5), F2: S_(2.0) }) }), "L5").held === true && row(mkR({ pipe: P({ F1: S_(3.5), F2: S_(nextUp(2.0)) }) }), "L5").held === false);
    ok("L6 at its edge: F2 at B + 0.5 holds, a double above misses", row(mkR({ pipe: P({ B: S_(1), F2: S_(1.5) }) }), "L6").held === true && row(mkR({ pipe: P({ B: S_(1), F2: S_(nextUp(1.5)) }) }), "L6").held === false);
    ok("L7 at its edge: F2's p90 at 2 x its median holds, a double above misses (F1's p90 is not read)", row(mkR({ pipe: P({ F2: S_(1.5, { p90: 3 }) }) }), "L7").held === true && row(mkR({ pipe: P({ F2: S_(1.5, { p90: nextUp(3) }) }) }), "L7").held === false && row(mkR({ pipe: P({ F1: S_(3.6, { p90: 100 }) }) }), "L7").held === true);
    const L = LT.formatReport(mkR());
    ok("the report: `----` lines; the adapter, the ways and the coarse level; the counts and the levels; each way's pipelined and lone summaries; the picture per frame; the seven forecasts last",
        L.every((l) => l.startsWith("  ----  ")) && /B, F1 and F2 \(subdiv 2 below r \/ d 0.05\), ALTERNATED in 3 rounds: 2 warm-up and 10 pipelined steps, then 4 lone, per way/.test(L[0]) && /B 1\/2; F1 1\/2; F2 1\/2; ball instances per level over the six faces, frame 0: B \[2\], F1 \[1059\], F2 \[26,1033\]/.test(L[1]) &&
        /^  ----  \(F2\) 1024 bodies, two levels: pipelined median 1.60, p90 1.92, max 4.80 \(min 0.80\) ms of 30; lone median 4.20/.test(L[4]) && /frame 0 0.0100 \(0.400\); frame 1/.test(L[5]) && eq(L.slice(-7).map((l) => (l.match(/FORECAST (L\d)/) || [])[1]), ["L1", "L2", "L3", "L4", "L5", "L6", "L7"]));
}

// ============================================================================================================================================
sec("5. THE COMMAND, through a scripted page runner, and a small real run");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen) => async (o) => { seen.push(o); const r = mkR(); delete r.adapter; delete r.software; return { ok: true, adapter: { vendor: "google", architecture: "swiftshader" }, software: true, pageErrors: [], result: { r, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run exits 0, prints the report then one LOD_JSON line, writes --out as the same object; the page gets the options, rounds, bodies, advance, ring and axes, and the hardware launch arguments", (await X.main(["--size", "64", "--lone", "3", "--hardware", "--out", "o"], a.io)) === 0 && /^LOD_JSON /.test(a.o.out.at(-1)) && a.o.out.slice(0, -1).every((l) => l.startsWith("  ----  ")) && eq(JSON.parse(a.o.out.at(-1).slice(9)), JSON.parse(a.o.file[1])) && eq(seen[0].args, { size: 64, reps: 10, warmup: 2, frames: 6, lone: 3, rounds: 3, bodies: 1024, advance: 1.5, ring: 2, axes: [1] }) && eq(seen[0].launchArgs, ["--hw"]) && seen[0].script === X.PAGE_SCRIPT);
    const swOf = async (sw) => { const c = io({ runPage: async () => { const r = await good([])({}); if (sw === undefined) delete r.software; else r.software = sw; return r; }, axes: () => [] }); await X.main(["--json"], c.io); return JSON.parse(c.o.out[0].slice(9)).software; };
    ok("software: true when the harness says true or nothing, false only when it says false; --json prints the LOD_JSON line alone", (await swOf(true)) === true && (await swOf(undefined)) === true && (await swOf(false)) === false);
    const cases = [[async () => ({ skipped: true, reason: "none" }), /no WebGPU page here: none/], [async () => ({ ok: false, error: "boom" }), /the level-of-detail run did not run: boom/], [async () => ({ ok: true, result: { r: {}, errs: ["lost"] } }), /the device reported errors: lost/]];
    const res = []; for (const [rp, re] of cases) { const c = io({ runPage: rp, axes: () => [] }); res.push((await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0); }
    ok("exit 3 on no browser, a failed page, a device error; exit 2 on a bad option; exit 1 on a failed --out write after the LOD_JSON line", res.every(Boolean) && (await X.main(["--frames", "1"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2 && await (async () => { const c = io({ runPage: good([]), axes: () => [] }); c.io.writeFile = () => { throw new Error("disk"); }; return (await X.main(["--out", "x"], c.io)) === 1 && /^LOD_JSON /.test(c.o.out.at(-1)) && c.o.err.some((l) => /could not write --out x: disk/.test(l)); })());
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real page and section 6 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "1", "--warmup", "1", "--lone", "1", "--frames", "2", "--json"]), jc = JSON.parse((rc.stdout.match(/^LOD_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real page (size 32, a flight of 2) exits 0 with a LOD_JSON line, no page error", rc.status === 0 && !!jc && jc.pageErrors.length === 0, rc.stderr.slice(0, 200));
        if (jc) {
            ok("in that page THE DEVICE'S OWN QUEUE counted 1 call and 2 buffers for every way", LT.LOD_WAYS.every((w) => eq(jc.counted[w], LT.LOD_CLAIM)), JSON.stringify(jc.counted));
            ok("in that page the GPU's cull read F1's ball instances in one level and F2's in two summing to them; F2 repeated in both frames (the picture rows are not asserted at size 32)", jc.levels.F1.length === 1 && jc.levels.F2.length === 2 && jc.levels.F2[0] + jc.levels.F2[1] === jc.levels.F1[0] && eq(jc.repeat, [true, true]) && jc.change.length === 2, JSON.stringify(jc.levels));
            ok("three rounds ran; every way pooled 3 pipelined and 3 lone steps, every median finite", jc.rounds === 3 && LT.LOD_WAYS.every((w) => jc.pipe[w].n === 3 && jc.alone[w].n === 3 && Number.isFinite(jc.pipe[w].median) && Number.isFinite(jc.alone[w].median) && jc.perRound[w].length === 3) && jc.size === 32);
        }
    }
}

// ============================================================================================================================================
sec("6. THE REGISTERED EXPERIMENT (size 256; B, F1, F2 alternated in 3 rounds; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runLodFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runLodFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran in a page and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean", `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 1515 axes, the ways B, F1, F2, 3 rounds, each way 30 pipelined and 12 lone steps, the picture in all 6 frames", r.size === 256 && r.n === 1515 && eq(r.ways, LT.LOD_WAYS) && r.rounds === 3 && LT.LOD_WAYS.every((w) => r.pipe[w].n === 30 && r.alone[w].n === 12) && r.change.length === 6 && r.repeat.length === 6);
    ok("every summary finite, min <= median <= p90 <= max; no page error", LT.LOD_WAYS.every((w) => [r.pipe[w], r.alone[w]].every((t) => [t.min, t.median, t.p90, t.max].every(Number.isFinite) && t.min <= t.median && t.median <= t.p90 && t.p90 <= t.max)) && r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 35 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of LT.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", LT.forecastRows(r).every((x) => (r.software && /^L[4-7]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("7. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast L8: ${secs <= 180 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 180 s (the section 7 line is the last the gate prints before its verdict)`);
    ok("L8 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, and the command's and the timing module's headers name the same section and commit",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\*\\*" + id + "\\*\\*").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && ["tools/ship/flyLod.mjs", "brain/flyLodTiming.mjs"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").split("\n")[0].includes(`section ${R.section} (committed at ${R.registeredAt}`))); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
