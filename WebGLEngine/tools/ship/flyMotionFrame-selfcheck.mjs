// WebGLEngine/tools/ship/flyMotionFrame-selfcheck.mjs -- THE GATE OF brain/flyMovingField.mjs, brain/flyPassClock.mjs, brain/flyMotionTiming.mjs, tools/ship/flyMotionFrame.mjs and the `timing` option of
// render/gpuDriven.mjs's frame (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 19, committed at 924ebbbf6 before any of them existed).
//
//   node tools/ship/flyMotionFrame-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text: a node gate cannot run the string); the flight's geometry; the moving field on gfx/device.js's NULL backend (its records, what setScene
// writes, its refusals); gpuDriven's timing option on the null backend; the pass clock against a SCRIPTED GPUDevice (what it passes through off, what it stamps on, the labels, the capacity, the read and its
// arithmetic); the loops against a fake handle whose clock moves by a known step; the accuracy against fixtures; the handle on scripted pieces (the order of every call in a static, moving, stamped and accuracy
// frame); the forecasts I1 to I11 at their edges and NOT READ where they must be; the report; the command through a scripted page runner (its exit codes and what it hands the page); and, where a browser with
// WebGPU exists, a small real page (booleans only) and THE REGISTERED EXPERIMENT, whose forecasts are PRINTED with HELD, MISSED or NOT READ and never asserted. I12 is this gate's own clock.
// (Section 10 runs the registered configuration -- sizes 128, 256 and 512, 12 timed frames and 3 warm-ups, a flight of 6 frames advancing 1.5 cm -- because a peer job runs a gate and not a command. It asks for the
// harness's hardware launch first and, if that page does not run, says so and reads the default launch.)
//
// DISCIPLINE: the four files, the gpuDriven edit and this gate are committed before the registered experiment is read (this gate is first run with `| grep -v '  ----  '`, so only its PASS and FAIL rows are seen).
// Before that I ran the command once at --sizes 32 --reps 1 --warmup 1 --frames 2 --json and printed only booleans: software true, timestamp-query granted, every stamped part finite and above zero, two accuracy
// frames with all 3n words written and the spare words untouched, the low-power and high-performance adapters the same, no second run. No time and no accuracy value was printed or read.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 24 one-spot mutants across the five files (flyMovingField M1-M5, flyPassClock C1-C5, flyMotionTiming T1-T10, flyMotionFrame X1-X3, gpuDriven G1), the whole
// gate run on each, every red counted (the gate at 113 rows): 22 red by name, X3 GREEN, T10 red only because the gate CRASHED. Red counts: M1 1, M2 1, M3 1, M4 2, M5 1, C1 7, C2 5, C3 2, C4 1, C5 3, T1 2, T2 1,
// T3 2, T4 4, T5 2, T6 1, T7 1, T8 1, T9 2, T10 4 (one an uncaught TypeError), X1 3, X2 2, X3 0, G1 2. Three findings, each fixed and re-run:
//   - M1 (the ball's buffer never written) was red ONLY on the null backend's row. In a real page the twin is captured THROUGH THE SAME FIELD, so a ball the card never moved is stale in the twin too and I1 and
//     I2 cannot see it: A BLIND SPOT IN THE MEASUREMENT, not only in the rows. flyMotionTiming now reads an ANSWER KEY (the scene's analytic luminance along each axis, flyEngineView.lumaAlong, with and without the
//     ball) per flight frame, and the small page asserts the twin and the frame agree with it on the ball's axes. Its bound was 0.8 at first, a guess; the small page (size 64) read 0.68 and 0.82, the ball's edges,
//     and the bound is 0.5, which a ball that never moved fails (the new ball axes show the background). Re-run: M1 2 red, the new row among them.
//   - X3 (`software` read as `=== true`) was GREEN: every scripted page said software outright. A row now hands the command a harness that says nothing. Re-run: 1 red.
//   - T10 (the previous twin never updated) ended the gate in an uncaught TypeError at the coarse row (a null vsPrev). That row reads through holds() now. Re-run: 4 red, no crash.
// Rows 113 -> 118.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyMotionFrame.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyMotionFrame.mjs");
const MF = await import("../../brain/flyMovingField.mjs");
const PC = await import("../../brain/flyPassClock.mjs");
const MT = await import("../../brain/flyMotionTiming.mjs");
const PG = await import("../../brain/flyPageGather.mjs");
const WT = await import("../../brain/flyWholeFrameTiming.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const D = await import("../../gfx/device.js");
const H = await import("./webgpuHarness.mjs");
const B = await import("./flyGatherBench.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyMotionFrame-selfcheck.mjs"), secRows = []; let secName = "(setup)";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); secRows.push([secName, Math.round(t - tLast) / 1000]); secName = s; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };
const holdsA = async (f) => { try { return !!(await f()); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };
const rejectsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const throwsWith = (f, re) => { try { f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "flyMotionFrame-"));
process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true }));
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** The double just above x, and just below it. */
const nextUp = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); let b = d.getBigUint64(0); b += x >= 0 ? 1n : -1n; d.setBigUint64(0, b); return d.getFloat64(0); };
const nextDown = (x) => -nextUp(-x);

// ============================================================================================================================================
sec("1. THE CONSTANTS, THE OPTIONS AND THE PAGE'S SCRIPT");
ok("register 19's configuration: sizes 128, 256, 512; 12 timed frames and 3 warm-ups; a flight of 6 frames advancing 1.5 cm; the accuracy at 256", eq(MT.MOTION_REGISTERED, { sizes: [128, 256, 512], reps: 12, warmup: 3, frames: 6, advance: 1.5, accuracySize: 256 }) && Object.isFrozen(MT.MOTION_REGISTERED));
ok("register 19's thresholds, in one place: W1's accuracy bounds, the factor 10 of I2, 1.25, 8 ms, 0.6, 0.2 to 1.0 ms, 2 and 2", eq(MT.MOTION_THRESHOLDS, { medianPct: 0.001, maxPct: 0.1, lateFactor: 10, movingOverStatic: 1.25, movingMs: 8, busyOverMoving: 0.6, gatherLoMs: 0.2, gatherHiMs: 1.0, bigOverSmall: 2, drawsBigOverSmall: 2 }));
ok("the flight's constants are 17's scene (P1's heading and roll, the ball at elevation 10, 6 cm, radius 1.5) with the sweep 60 to 0, 6 frames, 1.5 cm", eq(MF.MOTION_FLIGHT, { forward: [0.5, 0.2, -0.84], rollDeg: 25, ball: { azFrom: 60, azTo: 0, el: 10, dist: 6, r: 1.5 }, frames: 6, advance: 1.5 }));
ok("the stamped parts, in the order they run: the draws, the luminance passes, the panorama pass, the gather pass", eq(MT.STAMP_PARTS, ["draws", "luma", "pano", "gather"]));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    const d = R({});
    ok("no options: the registered configuration, software launch, the report printed, no file", d.ok && eq(d.opts, { sizes: [128, 256, 512], reps: 12, warmup: 3, frames: 6, advance: 1.5, accuracySize: 256, hardware: false, json: false, out: null }));
    const a = R({ "--sizes": " 64, 32 ", "--reps": "2", "--warmup": "1", "--frames": "3", "--advance": "0.5", "--out": "x.json" }, ["--json", "--hardware"]);
    ok("every option read: the sizes in the order given (spaces trimmed), the accuracy at the FIRST size when 256 is not run, the flags", a.ok && eq(a.opts, { sizes: [64, 32], reps: 2, warmup: 1, frames: 3, advance: 0.5, accuracySize: 64, hardware: true, json: true, out: "x.json" }));
    ok("with 256 among the sizes the accuracy is at 256 wherever it stands", R({ "--sizes": "512,256" }).opts.accuracySize === 256);
    const bad = [[{ "--sizes": "128,128" }, /--sizes 128,128/], [{ "--sizes": "4" }, /--sizes 4/], [{ "--sizes": "2048" }, /--sizes 2048/], [{ "--sizes": "1,2,3,4,5" }, /--sizes/], [{ "--sizes": "a" }, /--sizes a/], [{ "--sizes": "12.5" }, /--sizes 12.5/],
        [{ "--reps": "0" }, /--reps 0/], [{ "--reps": "1001" }, /--reps 1001/], [{ "--warmup": "0" }, /--warmup 0/], [{ "--frames": "1" }, /--frames 1/], [{ "--frames": "61" }, /--frames 61/], [{ "--advance": "-0.1" }, /--advance -0.1/], [{ "--advance": "3.01" }, /--advance 3.01/], [{ "--advance": "x" }, /--advance x/]];
    ok("each bad value is refused by name: a repeated size, sizes out of 8..1024, five sizes, a non-number, a fraction; reps 0 and 1001; warm-up 0; frames 1 and 61; advance below 0, above 3, not a number", bad.every(([v, re]) => { const r = R(v); return !r.ok && re.test(r.message); }), bad.filter(([v, re]) => { const r = R(v); return r.ok || !re.test(r.message); }).map(([v]) => JSON.stringify(v)).join(" "));
    ok("the edges are in range: sizes 8 and 1024, four sizes, frames 2 and 60, advance 0 and 3, warm-up 1, reps 1000", ["8", "1024", "8,16,32,64"].every((s) => R({ "--sizes": s }).ok) && R({ "--frames": "2" }).ok && R({ "--frames": "60" }).ok && R({ "--advance": "0" }).ok && R({ "--advance": "3" }).ok && R({ "--warmup": "1" }).ok && R({ "--reps": "1000" }).ok);
    ok("the spec names exactly these six options and two flags", eq(Object.keys(X.MOTION_SPEC.values).sort(), ["--advance", "--frames", "--out", "--reps", "--sizes", "--warmup"]) && eq([...X.MOTION_SPEC.flags].sort(), ["--hardware", "--json"]));
    ok("motionArgs copies the sizes and hands everything else through", holds(() => { const s = [1, 2], m = X.motionArgs({ sizes: s, reps: 3, warmup: 4, frames: 5, advance: 6, accuracySize: 7, axes: [8] }); return m.sizes !== s && eq(m, { sizes: [1, 2], reps: 3, warmup: 4, frames: 5, advance: 6, accuracySize: 7, axes: [8] }); }));
    const S = X.PAGE_SCRIPT;
    const needs = ['import("/gfx/device.js")', 'import("/brain/flyMovingField.mjs")', 'import("/brain/flyPassClock.mjs")', 'import("/brain/flyLumaPass.mjs")', 'import("/brain/flyPageGather.mjs")', 'import("/brain/flyMotionTiming.mjs")',
        "PC.createPassClock(dev.gpu)", "MF.buildMovingField(dev, flight[0].scene)", "L.createLumaPass({ gpu: clock.device, target, size })", "PG.createPageGather({ gpu: clock.device, lumaBuffer: pass.buffer, size, axes, P: flight[0].P })",
        "accuracy: size === a.accuracySize", 'open("low-power")', 'open("high-performance")', "if (low !== high)", 'backend: "webgpu", offscreen: true, powerPreference: pref', "MF.motionFlight({ frames: a.frames, advance: a.advance })",
        'addEventListener("uncapturederror"', "dev.destroy()", "dl.destroy()", "dh.destroy()", "h.destroy()", "captureLiveCubemap: C.captureLiveCubemap", "gatherCpu: G.gatherCpu"];
    ok("the page's script (read as TEXT): the engine's modules; the luminance pass and the gather built on the CLOCK's device (so their passes can be stamped); the moving field on the engine's device; the accuracy at its size only; both power preferences asked and named; the second run only when they differ; the error listener; every device destroyed", needs.every((x) => S.includes(x)), needs.filter((x) => !S.includes(x)).join(" | "));
}

// ============================================================================================================================================
sec("2. THE FLIGHT AND THE MOVING FIELD (gfx/device.js's null backend)");
{
    const fl = MF.motionFlight(), P0 = V.makePose({ forward: [0.5, 0.2, -0.84], rollDeg: 25 });
    ok("the flight has 6 frames, k and t from 0 to 1 in equal steps", fl.length === 6 && fl.every((v, k) => v.k === k && near(v.t, k / 5, 1e-15)));
    ok("frame 0 is P1 from the field's eye; every frame keeps P1's heading (f, l, u the same to 1e-15)", holds(() => eq(fl[0].P.eye, P0.eye) && fl.every((v) => ["f", "l", "u"].every((a) => v.P[a].every((x, i) => near(x, P0[a][i], 1e-15))))));
    ok("the eye advances along the forward axis, 1.5 cm in all, in equal steps (frame k is k x 0.3 cm on)", holds(() => fl.every((v, k) => near(dist(v.eye, P0.eye), 0.3 * k, 1e-12) && v.eye.every((e, i) => near(e, P0.eye[i] + P0.f[i] * 0.3 * k, 1e-12)) && eq(v.P.eye, v.eye))));
    ok("the ball is frame 0's bodyAt at azimuth 60 - 12k, elevation 10, 6 cm, radius 1.5: a fixed path in the world, from frame 0's pose, not one that follows the eye", holds(() => fl.every((v, k) => { const b = v.scene.balls[0], want = V.bodyAt(P0, 60 - 12 * k, 10, 6, 1.5); return v.scene.balls.length === 1 && b.r === 1.5 && b.kind === "ball" && b.c.every((x, i) => near(x, want.c[i], 1e-12)) && near(dist(b.c, P0.eye), 6, 1e-12); }) && v0BallMoves(fl)));
    function v0BallMoves(f) { return dist(f[0].scene.balls[0].c, f[5].scene.balls[0].c) > 5; }
    ok("every frame's scene has the ground", fl.every((v) => v.scene.ground === true));
    const one = MF.motionFlight({ frames: 1 }), z = MF.motionFlight({ frames: 3, advance: 0, ball: { azFrom: 30, azTo: 30, el: 0, dist: 4, r: 1 } });
    ok("one frame is the start (t 0, the eye not moved, azimuth 60); an advance of 0 keeps the eye; the ball's path is taken from the argument", holds(() => one.length === 1 && one[0].t === 0 && eq(one[0].eye, P0.eye) && one[0].scene.balls[0].c.every((x, i) => near(x, V.bodyAt(P0, 60, 10, 6, 1.5).c[i], 1e-12))
        && z.every((v) => eq(v.eye, P0.eye) && v.scene.balls[0].r === 1 && v.scene.balls[0].c.every((x, i) => near(x, V.bodyAt(P0, 30, 0, 4, 1).c[i], 1e-12)))));
    ok("refusals by name: frames 0, 1.5 and a word; an advance below 0 and not a number", [0, 1.5, "2"].every((f) => throwsWith(() => MF.motionFlight({ frames: f }), /motionFlight: frames/)) && [-1, NaN].every((a) => throwsWith(() => MF.motionFlight({ advance: a }), /motionFlight: advance/)));
    const s1 = V.makeScene({ balls: [{ c: [0, 1, 2], r: 1 }] }), s2 = V.makeScene({ balls: [{ c: [5, 1, 2], r: 2 }] }), s3 = V.makeScene({ balls: [{ c: [0, 1, 2], r: 1, kind: "marker" }] }), s4 = V.makeScene({ balls: [] }), s5 = V.makeScene({ ground: false, balls: [{ c: [0, 1, 2], r: 1 }] });
    ok("sameRows: the same ground and the same kinds in the same rows; another count, a marker for a ball, no ground, or nothing at all is not the same", MF.sameRows(s1, s2) && !MF.sameRows(s1, s3) && !MF.sameRows(s1, s4) && !MF.sameRows(s1, s5) && !MF.sameRows(s1, null) && !MF.sameRows(null, s1));
    const d = D.nullBackend(), f = MF.buildMovingField(d, fl[0].scene), want0 = V.sceneRecords(fl[0].scene);
    ok("the moving field holds frame 0's records, the same rows as sceneRecords makes (226: the ground's 225 tiles and the ball), as its CPU copy", f.count === want0.count && f.count === 226 && eq(Array.from(f.recordsNow()), Array.from(want0.records)));
    const ops0 = d.ops.length; f.setScene(fl[4].scene);
    const w = d.ops.slice(ops0), want4 = V.sceneRecords(fl[4].scene).records;
    ok("setScene writes the next scene's records ONCE into the source buffer (one write, at offset 0) and the CPU copy is the next scene's", w.length === 1 && w[0][0] === "write" && w[0][2] === 0 && eq(Array.from(f.recordsNow()), Array.from(want4)), w.map((o) => o.join(":")).join(","));
    ok("and only the ball's row moved between frames 0 and 4 (the ground's 225 tiles are the same numbers)", holds(() => { const a = want0.records, b = want4; let diff = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) diff++; return eq(Array.from(a.slice(0, 900)), Array.from(b.slice(0, 900))) && diff >= 2 && diff <= 3; }));
    ok("setScene refuses a scene with other rows, by name, and writes nothing", holds(() => { const o = d.ops.length; return [s3, s4, V.makeScene({ balls: [{ c: [0, 0, 0], r: 1 }, { c: [1, 1, 1], r: 1 }] })].every((s) => throwsWith(() => f.setScene(s), /flyMovingField.setScene: the next scene's rows are not this field's/)) && d.ops.length === o; }));
    ok("a scene with nothing to draw is refused by name", throwsWith(() => MF.buildMovingField(D.nullBackend(), V.makeScene({ ground: false, balls: [] })), /a scene with no ground and no body has nothing to draw/));
    ok("the field's scene draws on the null backend, and destroy() does not throw twice", holds(() => { f.scene.frame({ viewProj: new Float32Array(16), eye: fl[0].eye }); f.destroy(); f.destroy(); return true; }));

    // ---- gpuDriven's timing option (the one edit to a swept file) ----
    const g = MF.buildMovingField(D.nullBackend(), fl[0].scene);
    const rt = g.scene.frame({ viewProj: new Float32Array(16), eye: fl[0].eye, timing: true }), ru = g.scene.frame({ viewProj: new Float32Array(16), eye: fl[0].eye });
    ok("gpuDriven.frame({ timing: true }) returns `gpuMs` as a promise (null on the null backend, which has no card), and without timing there is no gpuMs key", typeof (rt.gpuMs && rt.gpuMs.then) === "function" && !("gpuMs" in ru));
    ok("and the promise resolves to the device frame's gpuMs (null here)", (await rt.gpuMs) === null);
    ok("timing is refused with read: true, by name", throwsWith(() => g.scene.frame({ viewProj: new Float32Array(16), eye: fl[0].eye, timing: true, read: true }), /frame\(\{ timing: true \}\) is refused with read: true/));
    let seen = null; const spy = { ...D.nullBackend() }; const realFrame = spy.frame; spy.frame = (fn, o) => { seen = o; return realFrame(fn, o); };
    const gs = MF.buildMovingField(spy, fl[0].scene); seen = null; gs.scene.frame({ viewProj: new Float32Array(16), eye: fl[0].eye, timing: true });
    const seenT = seen; seen = "unset"; gs.scene.frame({ viewProj: new Float32Array(16), eye: fl[0].eye });
    ok("the option is handed to device.frame as { timing: true }, and an untimed frame hands nothing (undefined, as before the edit)", eq(seenT, { timing: true }) && seen === undefined, JSON.stringify(seenT) + " / " + String(seen));
}

// ============================================================================================================================================
sec("3. THE PASS CLOCK, against a scripted GPUDevice");
{
    const mkGpu = ({ ts = true, stamps = null } = {}) => {
        const log = [], gpu = {
            features: new Set(ts ? ["timestamp-query"] : []), log, sets: [], tag: "real",
            createQuerySet(d) { const q = { d, destroyed: 0, destroy() { this.destroyed++; } }; this.sets.push(q); log.push(["querySet", d.type, d.count]); return q; },
            createBuffer(d) { const b = { d, destroyed: 0, destroy() { this.destroyed++; }, async mapAsync(m) { log.push(["map", m]); }, getMappedRange() { return BigUint64Array.from(stamps || []).buffer; }, unmap() { log.push(["unmap"]); } }; log.push(["buffer", d.size, d.usage]); return b; },
            createCommandEncoder(d) { const self = this; return { tag: "enc", self, beginComputePass(desc) { log.push(["pass", desc]); return { end() {} }; }, resolveQuerySet(q, a, c, b, o) { log.push(["resolve", a, c, o]); }, copyBufferToBuffer(a, ao, b, bo, size) { log.push(["copy", size]); }, finish() { return "cmd"; } }; },
            queue: { submit(x) { log.push(["submit", x.length]); }, tag: "queue" },
            method() { return this && this.tag; },
        };
        return gpu;
    };
    const UQ = { QUERY_RESOLVE: 512, COPY_SRC: 4, COPY_DST: 8, MAP_READ: 1 }, MQ = { READ: 1 };
    ok("refusals by name: no device; a capacity that is odd, below 2, or not whole", throwsWith(() => PC.createPassClock(null), /gpu is not a GPUDevice/) && [3, 0, 2.5].every((c) => throwsWith(() => PC.createPassClock(mkGpu(), { capacity: c }), /capacity/)));
    ok("the default capacity is 256 stamps (16 frames of 8 passes between reads)", PC.PASS_CLOCK_CAPACITY === 256);
    const g = mkGpu(), c = PC.createPassClock(g, { U: UQ, M: MQ });
    ok("supported: the device's own features say timestamp-query; a device without it is not supported and on() refuses by name", c.supported === true && holds(() => { const c2 = PC.createPassClock(mkGpu({ ts: false }), { U: UQ, M: MQ }); return c2.supported === false && throwsWith(() => c2.on(), /no "timestamp-query"/); }));
    ok("the wrapped device passes every other call through to the REAL device (its own `this`), and its fields (queue) are the real ones", c.device.method() === "real" && c.device.queue === g.queue && c.device.features === g.features);
    const desc = { label: "x" }; c.device.createCommandEncoder().beginComputePass(desc);
    ok("OFF: a compute pass is begun with the caller's own descriptor object, untouched, and no query set is made", g.log.at(-1)[0] === "pass" && g.log.at(-1)[1] === desc && !("timestampWrites" in desc) && g.sets.length === 0 && c.isOn() === false && c.pending() === 0);
    c.on(); c.labels("luma");
    const e = c.device.createCommandEncoder(); for (let k = 0; k < 6; k++) e.beginComputePass(k === 0 ? desc : undefined);
    c.labels(["pano", "gather"]); const e2 = c.device.createCommandEncoder(); e2.beginComputePass({}); e2.beginComputePass({}); e2.beginComputePass({});
    const passes = g.log.filter((x) => x[0] === "pass").slice(1);
    ok("ON: one timestamp query set of 256 is made on the first on(), and each pass gets stamps 2i and 2i+1 in order, spelled beginningOfPassWriteIndex / endOfPassWriteIndex, on that set", g.sets.length === 1 && g.sets[0].d.type === "timestamp" && g.sets[0].d.count === 256 && passes.length === 9
        && passes.every((p, i) => p[1].timestampWrites && p[1].timestampWrites.querySet === g.sets[0] && p[1].timestampWrites.beginningOfPassWriteIndex === 2 * i && p[1].timestampWrites.endOfPassWriteIndex === 2 * i + 1));
    ok("the caller's descriptor is COPIED, not written (its label kept, the original object left without stamps)", passes[0][1] !== desc && passes[0][1].label === "x" && !("timestampWrites" in desc));
    ok("the labels: six passes under \"luma\", then pano, gather, and the last label repeating (gather) for a third pass; pending() counts 9", c.pending() === 9);
    c.off(); c.device.createCommandEncoder().beginComputePass({}); ok("off again: the next pass is not stamped and pending() stays 9", !("timestampWrites" in g.log.filter((x) => x[0] === "pass").at(-1)[1]) && c.pending() === 9);
    c.on();
    // read: the stamps are 2 per pass; luma passes 1 ms each (1e6 ns), pano 0.5, gather 0.25 and 0.125
    const ns = []; for (let i = 0; i < 6; i++) ns.push(BigInt(10_000_000 * i), BigInt(10_000_000 * i + 1_000_000)); ns.push(100_000_000n, 100_500_000n, 200_000_000n, 200_250_000n, 300_000_000n, 300_125_000n);
    const g2 = mkGpu({ stamps: ns }), c2 = PC.createPassClock(g2, { U: UQ, M: MQ }); c2.on(); c2.labels("luma");
    const e3 = c2.device.createCommandEncoder(); for (let k = 0; k < 6; k++) e3.beginComputePass({}); c2.labels(["pano", "gather"]); e3.beginComputePass({}); e3.beginComputePass({}); e3.beginComputePass({});
    const got = await c2.read(), L = g2.log;
    ok("read(): milliseconds SUMMED per label from the stamp pairs: luma 6 x 1 = 6, pano 0.5, gather 0.25 + 0.125 = 0.375", eq(got, { luma: 6, pano: 0.5, gather: 0.375 }), JSON.stringify(got));
    const iRes = L.findIndex((x) => x[0] === "resolve"), iCopy = L.findIndex((x) => x[0] === "copy"), iSub = L.findIndex((x) => x[0] === "submit"), iMap = L.findIndex((x) => x[0] === "map");
    ok("it resolves exactly the 18 stamps taken (0..17) into a resolve buffer of 9 x 16 bytes, copies 144 bytes to a staging buffer, submits once, then maps it for reading", L[iRes][1] === 0 && L[iRes][2] === 18 && L[iRes][3] === 0 && L[iCopy][1] === 144 && iRes < iCopy && iCopy < iSub && iSub < iMap && L[iMap][1] === MQ.READ
        && L.filter((x) => x[0] === "buffer").slice(-2).map((x) => [x[1], x[2]]).every((x, k) => x[0] === 144 && x[1] === (k === 0 ? UQ.QUERY_RESOLVE | UQ.COPY_SRC : UQ.COPY_DST | UQ.MAP_READ)));
    ok("read() clears: pending() is 0 after it, and a read with nothing taken returns {} without touching the device", holds(() => c2.pending() === 0) && eq(await c2.read(), {}) && g2.log.length === L.length);
    ok("after a read the stamps start from 0 again", holds(() => { c2.device.createCommandEncoder().beginComputePass({}); const p = g2.log.filter((x) => x[0] === "pass").at(-1)[1].timestampWrites; return p.beginningOfPassWriteIndex === 0 && p.endOfPassWriteIndex === 1; }));
    const g3 = mkGpu(), c3 = PC.createPassClock(g3, { capacity: 4, U: UQ, M: MQ }); c3.on(); const e4 = c3.device.createCommandEncoder(); e4.beginComputePass({}); e4.beginComputePass({});
    ok("over capacity: the pass that would overflow throws by name (a clock of 4 stamps holds 2 passes)", throwsWith(() => e4.beginComputePass({}), /3 stamped passes since the last read, and the clock holds 2 -- read\(\) more often/));
    ok("an empty label list means \"compute\"; a single label may be a non-array", holds(() => { const gq = mkGpu({ stamps: [0n, 1000000n, 0n, 2000000n] }), cq = PC.createPassClock(gq, { U: UQ, M: MQ }); cq.on(); cq.labels([]); const eq1 = cq.device.createCommandEncoder(); eq1.beginComputePass({}); cq.labels("x"); eq1.beginComputePass({}); return cq.read().then((r) => eq(r, { compute: 1, x: 2 })); }) && eq(await (async () => { const gq = mkGpu({ stamps: [0n, 1000000n, 0n, 2000000n] }), cq = PC.createPassClock(gq, { U: UQ, M: MQ }); cq.on(); cq.labels([]); const eq1 = cq.device.createCommandEncoder(); eq1.beginComputePass({}); cq.labels("x"); eq1.beginComputePass({}); return cq.read(); })(), { compute: 1, x: 2 }));
    ok("a pass whose end stamp is BEFORE its begin is dropped (render/gpuTimer.durationsOf), and an equal pair reads 0, not dropped", eq(await (async () => { const gq = mkGpu({ stamps: [5n, 3n, 7n, 7n] }), cq = PC.createPassClock(gq, { U: UQ, M: MQ }); cq.on(); cq.labels(["a", "b"]); const e5 = cq.device.createCommandEncoder(); e5.beginComputePass({}); e5.beginComputePass({}); return cq.read(); })(), { b: 0 }));
    ok("the staging and resolve buffers are destroyed after each read, and destroy() destroys the query set once and switches the clock off", holds(() => { c2.destroy(); c2.destroy(); return g2.sets[0].destroyed === 1 && c2.isOn() === false; }));
}

// ============================================================================================================================================
sec("4. THE LOOPS, against a fake handle (its clock moves 1 ms per reading; every call logged)");
const fakeHandle = ({ F = 3, timestamps = true, n: nAx = 4, frameRaw = null, keyOf = () => ({ key: new Float64Array(nAx), keyNoBall: new Float64Array(nAx) }) } = {}) => {
    let t = 0; const log = [];
    const ms = (k) => ({ wall: 10 + k, draws: 1 + k, luma: 2, pano: 0.5, gather: 0.25, busy: 3.75 + k });
    return { log, F, n: nAx, size: 64, settings: { width: 1024, height: 512, ss: 2 }, buildMs: 7, uploadMs: 8, timestamps, now: () => t++,
        holdStatic() { log.push("hold"); }, async staticFrame() { log.push("S"); }, async movingFrame(k) { log.push("M" + k); }, async stampedFrame(k) { log.push("T" + k); return ms(k); },
        async accuracyFrame(k) { log.push("A" + k); return frameRaw(k); }, keyOf };
};
{
    const h = fakeHandle(), st = await MT.timeStatic(h, { reps: 4, warmup: 2 });
    ok("(S): holdStatic once BEFORE the loop, then warm-up + timed static frames; each timed frame 1 ms on the fake's clock", eq(h.log, ["hold", "S", "S", "S", "S", "S", "S"]) && st.n === 4 && st.median === 1 && st.min === 1 && st.max === 1);
    const h2 = fakeHandle(), mv = await MT.timeMoving(h2, { reps: 5, warmup: 2 });
    ok("(M): frame i of the loop draws flight frame i mod F through the warm-ups AND the timed frames (F = 3: 0 1 2 0 1 2 0), with no holdStatic", eq(h2.log, ["M0", "M1", "M2", "M0", "M1", "M2", "M0"]) && mv.n === 5 && mv.median === 1);
    const h3 = fakeHandle(), sp = await MT.timeStamped(h3, { reps: 4, warmup: 1 });
    ok("(T): stamped frames cycle the flight too, and each part is summarized over the TIMED frames only (warm-up frame 0 dropped: frames 1, 2, 0, 1)", eq(h3.log, ["T0", "T1", "T2", "T0", "T1"]) && eq(Object.keys(sp), ["wall", "draws", "luma", "pano", "gather", "busy"]) && sp.draws.n === 4 && sp.draws.min === 1 && sp.draws.max === 3 && sp.draws.median === 2 && sp.wall.median === 11 && sp.luma.median === 2 && sp.busy.median === 4.75, JSON.stringify(sp.draws));
    ok("the loops refuse reps below 1 and a fractional or negative warm-up, by name, and call nothing", await rejectsWith(() => MT.timeStatic(fakeHandle(), { reps: 0 }), /timeStatic: reps 0/) && await rejectsWith(() => MT.timeMoving(fakeHandle(), { reps: 1, warmup: -1 }), /timeMoving: warmup -1/) && await rejectsWith(() => MT.timeStamped(fakeHandle(), { reps: 1.5 }), /timeStamped: reps 1.5/) && await rejectsWith(() => MT.runSize(fakeHandle(), { warmup: 0.5 }), /runSize: warmup 0.5/));
    const raw = (k) => { const w = new Float32Array(15).fill(PG.PAGE_SENTINEL); for (let i = 0; i < 12; i++) w[i] = 0.1 * k + 0.01 * i; return w; };
    const h4 = fakeHandle({ frameRaw: (k) => ({ raw: raw(k), gpu: { values: [0.1, 0.2, 0.3, 0.4], pixels: [1, 1, 1, 1] }, twin: { values: [0.1, 0.2, 0.3, 0.4 + k], pixels: [1, 1, 1, 1] } }) });
    const rs = await MT.runSize(h4, { reps: 2, warmup: 1, accuracy: true });
    ok("runSize: the static loop, the moving loop, the stamped loop, then the accuracy, in that order; the build times and the size handed through", eq(h4.log, ["hold", "S", "S", "S", "M0", "M1", "M2", "T0", "T1", "T2", "A0", "A1", "A2"]) && rs.size === 64 && rs.n === 4 && rs.frames === 3 && eq(rs.build, { pipelinesMs: 7, uploadMs: 8 }) && rs.timestamps === true && rs.accuracy.frames.length === 3);
    const h5 = fakeHandle({ timestamps: false }), r5 = await MT.runSize(h5, { reps: 1, warmup: 1 });
    ok("without timestamps no stamped frame is run and `stamped` is null; without accuracy asked there is no accuracy key", r5.stamped === null && !h5.log.some((x) => x[0] === "T") && !("accuracy" in r5) && r5.timestamps === false);
}

// ============================================================================================================================================
sec("5. THE ACCURACY");
{
    const N = 5, mkRaw = ({ unwritten = -1, spare = false, long = false } = {}) => { const w = new Float32Array(3 * N + 3 + (long ? 1 : 0)).fill(PG.PAGE_SENTINEL); for (let i = 0; i < 3 * N; i++) if (i !== unwritten) w[i] = 0.5; if (spare) w[3 * N + 1] = 0; return w; };
    const vals = (k) => ({ values: [0.1, 0.2, 0.3, 0.4, 0.9].map((x, i) => x + (i === 2 ? k * 0.01 : 0)), pixels: [3, 3, 3, 3, 7] });
    const h = fakeHandle({ F: 3, n: N, frameRaw: (k) => ({ raw: mkRaw(k === 1 ? { unwritten: 4 } : k === 2 ? { spare: true } : {}), gpu: vals(k), twin: vals(k === 2 ? 2.5 : k) }) });
    const A = await MT.measureMotionAccuracy(h), fr = A.frames;
    ok("one accuracy frame per flight frame, in order; frame 0 has no previous twin (vsPrev null)", A.n === N && fr.length === 3 && fr.map((x) => x.k).join() === "0,1,2" && fr[0].vsPrev === null && fr[1].vsPrev !== null);
    ok("vsOwn is bodyAccuracy of the frame against ITS twin; vsPrev against the PREVIOUS frame's twin (frame 1 is 0.01 off frame 0's at one axis: 1 percent of full scale)", holds(() => fr[0].vsOwn.max === 0 && fr[1].vsOwn.max === 0 && near(fr[1].vsPrev.max, 1, 1e-9) && eq(fr[1].vsPrev, WT.bodyAccuracy(vals(1), vals(0))) && near(fr[2].vsOwn.max, 0.5, 1e-9)));
    ok("liveness per frame: written counts the 3n words that are not the sentinel (frame 1 misses one), the spare words read as untouched only when all 3 are the sentinel (frame 2 wrote one)", fr[0].written === 15 && fr[0].spareUntouched && fr[1].written === 14 && fr[1].spareUntouched && fr[2].written === 15 && !fr[2].spareUntouched && fr.every((x) => x.words === 18));
    // ADDED AFTER THE SWEEP (M1): the answer key's ball axes. Key values 0.9 on axes 1 and 3 (the ball) and 0.2 elsewhere; without the ball 0.2 everywhere. The twin agrees on axis 1 only (0.85), the frame on both (0.9, 0.95).
    const hk = fakeHandle({ F: 1, n: N, keyOf: () => ({ key: Float64Array.from([0.2, 0.9, 0.2, 0.9, 0.2]), keyNoBall: new Float64Array(N).fill(0.2) }), frameRaw: () => ({ raw: mkRaw(), gpu: { values: [0.2, 0.9, 0.2, 0.95, 0.2], pixels: [1, 1, 1, 1, 1] }, twin: { values: [0.2, 0.85, 0.2, 0.5, 0.2], pixels: [1, 1, 1, 1, 1] } }) });
    const bk = (await MT.measureMotionAccuracy(hk)).frames[0].ball;
    ok("the answer key (added after the sweep): a ball axis is one where the key with and without the ball differ by more than 0.1 (2 of 5 here); the twin within 0.1 of the key on 1 of them, the frame on both", eq(MT.BALL_KEY, { ballDiff: 0.1, ballTol: 0.1 }) && bk.axes === 2 && bk.twinAgree === 0.5 && bk.gpuAgree === 1, JSON.stringify(bk));
    ok("with no ball axis the fractions are 0, not NaN", holds(() => { const b = fr[0].ball; return b.axes === 0 && b.twinAgree === 0 && b.gpuAgree === 0; }));
    const h2 = fakeHandle({ F: 1, n: N, frameRaw: () => ({ raw: mkRaw({ long: true }), gpu: vals(0), twin: vals(0) }) });
    ok("a read one word too long is not untouched spare words (the length is part of the check)", (await MT.measureMotionAccuracy(h2)).frames[0].spareUntouched === false);
}

// ============================================================================================================================================
sec("6. THE HANDLE, on scripted pieces");
{
    const log = [], fl = MF.motionFlight({ frames: 3 }), axes = [1, 0, 0, 0, 1, 0];
    let t = 0;
    const field = { scene: { frame(o) { log.push(["draw", o.eye, o.viewProj, o.clear, o.read, o.target, o.timing]); return o.timing ? { gpuMs: Promise.resolve({ total: 0.5 }) } : {}; } }, setScene(s) { log.push(["scene", s]); }, destroy() { log.push(["fieldDestroy"]); } };
    const pass = { buffer: "LUMA", words: 4, run(f) { log.push(["luma", f]); }, destroy() { log.push(["lumaDestroy"]); } };
    const gather = { n: 2, settings: { width: 1, height: 1, ss: 1 }, buildMs: 1, uploadMs: 2, setPose(P) { log.push(["pose", P]); }, async frame() { log.push(["gather"]); return new Float32Array([0.1, 1, 1, 0.2, 1, 1, PG.PAGE_SENTINEL, PG.PAGE_SENTINEL, PG.PAGE_SENTINEL]); }, unpack: (raw) => ({ values: [raw[0], raw[3]], pixels: [raw[1], raw[4]], weight: [1, 1] }), resetOut() { log.push(["reset"]); }, destroy() { log.push(["gatherDestroy"]); } };
    const clock = { supported: true, on() { log.push(["on"]); }, off() { log.push(["off"]); }, labels(l) { log.push(["labels", l]); }, async read() { log.push(["read"]); return { luma: 1.5, pano: 0.25, gather: 0.125 }; }, destroy() { log.push(["clockDestroy"]); } };
    const gpu = { queue: { writeBuffer(b, o, d) { log.push(["write", b, o, Array.from(d)]); } } };
    const env = { gpu, device: "DEV", field, pass, gather, clock, flight: fl, axes, size: 64, near: 0.1, far: 900, background: [0, 0, 0, 1], target: "TGT", faceViewProj: (eye, f, o) => ["vp", eye, f, o.near, o.far], captureLiveCubemap: async (d, sc, eye, o) => { log.push(["capture", d, sc, eye, o]); return "CUBE"; }, gatherCpu: (cube, P, ax) => { log.push(["twin", cube, P, ax]); return { values: [0.1, 0.2], pixels: [1, 1], weight: [1, 1] }; }, now: () => t++ };
    ok("makeMotionHandle refuses an empty flight by name", throwsWith(() => MT.makeMotionHandle({ ...env, flight: [] }), /a flight of at least one frame/));
    const h = MT.makeMotionHandle(env);
    ok("the handle's fields: F the flight's length, n, the size, the build times and settings from the gather, timestamps from the clock", h.F === 3 && h.n === 2 && h.size === 64 && h.buildMs === 1 && h.uploadMs === 2 && h.timestamps === true && eq(h.settings, gather.settings));
    log.length = 0; await h.movingFrame(2);
    const kinds = log.map((x) => x[0]).join(",");
    ok("a moving frame: frame k's scene written FIRST, then six times draw a face and run the luminance pass on it, then pose k, then the gather -- in that order, nothing else", kinds === "scene,draw,luma,draw,luma,draw,luma,draw,luma,draw,luma,draw,luma,pose,gather", kinds);
    ok("its draws use frame k's EYE for every face (the view-projection made from eye k and face f with the field's near and far), the background, read false, the target, and no timing", holds(() => log.filter((x) => x[0] === "draw").every((x, f) => x[1] === fl[2].eye && eq(x[2], ["vp", fl[2].eye, f, 0.1, 900]) && eq(x[3], [0, 0, 0, 1]) && x[4] === false && x[5] === "TGT" && x[6] === undefined) && log[0][1] === fl[2].scene && log.find((x) => x[0] === "pose")[1] === fl[2].P && log.filter((x) => x[0] === "luma").map((x) => x[1]).join() === "0,1,2,3,4,5"));
    log.length = 0; h.holdStatic(); await h.staticFrame();
    ok("the static frame: holdStatic writes frame 0's scene; the frame itself writes no scene, draws from frame 0's eye, pose 0, the gather", log[0][0] === "scene" && log[0][1] === fl[0].scene && log.slice(1).map((x) => x[0]).join() === "draw,luma,draw,luma,draw,luma,draw,luma,draw,luma,draw,luma,pose,gather" && log.filter((x) => x[0] === "draw").every((x) => x[1] === fl[0].eye) && log.find((x) => x[0] === "pose")[1] === fl[0].P);
    log.length = 0; const ms = await h.stampedFrame(1);
    const k2 = log.map((x) => x[0]).join(",");
    ok("a stamped frame: the clock ON before anything, the labels \"luma\" before the draws, [\"pano\", \"gather\"] before the gather, the clock OFF after the gather, THEN the stamps read", k2 === "on,scene,labels," + "draw,luma,".repeat(6) + "pose,labels,gather,off,read" && eq(log[2][1], "luma") && eq(log.filter((x) => x[0] === "labels")[1][1], ["pano", "gather"]), k2);
    ok("its draws ask for timing: true, and the parts are the stamps: draws the six frames' totals summed (6 x 0.5 = 3), luma 1.5, pano 0.25, gather 0.125, busy their sum 4.875; the wall clock read before on() and after the unpack (1 ms on the fake)", log.filter((x) => x[0] === "draw").every((x) => x[6] === true) && ms.draws === 3 && ms.luma === 1.5 && ms.pano === 0.25 && ms.gather === 0.125 && ms.busy === 4.875 && ms.wall === 1, JSON.stringify(ms));
    const clockBad = { ...clock, async read() { return { luma: 1 }; } }, hb = MT.makeMotionHandle({ ...env, clock: clockBad, field: { ...field, scene: { frame: (o) => ({ gpuMs: Promise.resolve(o.eye === fl[0].eye ? null : { total: 1 }) }) } } });
    const mb = await hb.stampedFrame(0);
    ok("a missing stamp is NaN, not 0: a draw whose gpuMs is null and a part the clock did not read make the part and busy NaN", Number.isNaN(mb.draws) && Number.isNaN(mb.pano) && Number.isNaN(mb.gather) && Number.isNaN(mb.busy) && mb.luma === 1);
    const throwing = MT.makeMotionHandle({ ...env, gather: { ...gather, async frame() { throw new Error("the gather failed (a test)"); } } });
    log.length = 0; const thr = await rejectsWith(() => throwing.stampedFrame(0), /the gather failed \(a test\)/);
    ok("a stamped frame whose gather throws switches the clock OFF before the error comes out, and reads nothing", thr && log.at(-1)[0] === "off" && !log.some((x) => x[0] === "read"));
    log.length = 0; const a = await h.accuracyFrame(1);
    const k3 = log.map((x) => x[0]).join(",");
    ok("an accuracy frame: the output reset and the luminance buffer filled with the sentinel BEFORE the frame, then the moving frame k, then the engine's capture of THAT scene from eye k, then the twin with pose k and the axes", k3 === "reset,write,scene," + "draw,luma,".repeat(6) + "pose,gather,capture,twin", k3);
    ok("the poison is the luminance pass's own buffer at offset 0, pass.words sentinels; the capture is on the engine's device, the field's scene, eye k, the size, near, far and background; the twin is gatherCpu(cube, P_k, axes)", holds(() => { const w = log.find((x) => x[0] === "write"), c = log.find((x) => x[0] === "capture"), tw = log.find((x) => x[0] === "twin"); return w[1] === "LUMA" && w[2] === 0 && eq(w[3], [PG.PAGE_SENTINEL, PG.PAGE_SENTINEL, PG.PAGE_SENTINEL, PG.PAGE_SENTINEL]) && c[1] === "DEV" && c[2] === field.scene && c[3] === fl[1].eye && eq(c[4], { size: 64, near: 0.1, far: 900, background: [0, 0, 0, 1] }) && tw[1] === "CUBE" && tw[2] === fl[1].P && tw[3] === axes; }));
    ok("the accuracy frame returns the raw words, the unpacked frame and the twin", a.raw.length === 9 && eq(a.gpu.values, [a.raw[0], a.raw[3]]) && eq(a.twin.values, [0.1, 0.2]));
    ok("keyOf(k) (added after the sweep): the scene's analytic luminance along each axis from eye k with pose k, with the bodies and with none (the ground kept), and it touches no device", holds(() => { const kk = h.keyOf(2), v = fl[2], bare = V.makeScene({ ground: true, balls: [] }); const n0 = log.length;
        return kk.key.length === 2 && [0, 1].every((i) => { const dd = V.toWorld(v.P, axes.slice(3 * i, 3 * i + 3)); return kk.key[i] === V.lumaAlong(v.scene, v.eye, dd) && kk.keyNoBall[i] === V.lumaAlong(bare, v.eye, dd); }) && log.length === n0; }));
    log.length = 0; h.destroy();
    ok("destroy(): the gather, the luminance pass, the field and the clock, each once", log.map((x) => x[0]).join() === "gatherDestroy,lumaDestroy,fieldDestroy,clockDestroy");
}

// ============================================================================================================================================
sec("7. THE FORECASTS AND THE REPORT");
const S_ = (m) => ({ n: 12, median: m, min: m, max: m });
const mkSize = (size, { S = 6, M = 6.5, busy = 1.5, draws = 0.6, luma = 0.4, pano = 0.3, gather = 0.2, ts = true, acc = null } = {}) => ({ size, n: 1515, frames: 6, settings: { width: 1024, height: 512, ss: 2 }, build: { pipelinesMs: 9, uploadMs: 3 }, timestamps: ts, static: S_(S), moving: S_(M),
    stamped: ts ? { wall: S_(M + 1), draws: S_(draws), luma: S_(luma), pano: S_(pano), gather: S_(gather), busy: S_(busy) } : null, ...(acc ? { accuracy: acc } : {}) });
const accOf = ({ own = [1e-6, 0.02], prev = 0.5, frames = 3, written = 3 * 1515, spare = true } = {}) => ({ n: 1515, frames: Array.from({ length: frames }, (_, k) => ({ k, vsOwn: { median: own[0], p95: own[0], max: own[1], same: 1, dMax: 0 }, vsPrev: k ? { median: 0.1, p95: 0.2, max: prev, same: 0.9, dMax: 3 } : null, written, words: 3 * 1515 + 3, spareUntouched: spare, ball: { axes: 20, twinAgree: 1, gpuAgree: 0.95 } })) });
const mkR = (o = {}) => ({ adapter: "nvidia pascal", software: false, frames: 6, advance: 1.5, accuracySize: 256, adapters: { low: "a", high: "a" }, second: null, sizes: [mkSize(128, { M: 5 }), mkSize(256, { acc: accOf() }), mkSize(512, { M: 9, draws: 2 })], ...o });
const row = (r, id) => MT.forecastRows(r).find((x) => x.id === id);
const withSize = (size, patch) => mkR({ sizes: mkR().sizes.map((z) => (z.size === size ? { ...z, ...patch(z) } : z)) });
{
    const r = mkR(), rows = MT.forecastRows(r);
    ok("eleven rows, I1 to I11 in order, each with a text and a detail; on this hardware fixture every one is graded", eq(rows.map((x) => x.id), ["I1", "I2", "I3", "I4", "I5", "I6", "I7", "I8", "I9", "I10", "I11"]) && rows.every((x) => typeof x.held === "boolean" && x.text.length > 0 && x.detail.length > 0));
    const soft = MT.forecastRows(mkR({ software: true }));
    ok("on a software adapter I5 to I11 are NOT READ, saying so; I1 to I4 are graded", soft.filter((x) => /^I([5-9]|1[01])$/.test(x.id)).every((x) => x.held === null && /NOT READ: this adapter is software/.test(x.detail)) && soft.filter((x) => /^I[1-4]$/.test(x.id)).every((x) => typeof x.held === "boolean"));
    ok("an adapter whose software flag is missing counts as software (nothing is claimed for an adapter the harness did not describe)", row(mkR({ software: undefined }), "I5").held === null);
    const accR = (a) => withSize(256, () => ({ accuracy: a }));
    ok("I1 at its edges: median exactly 0.001 and max exactly 0.1 hold; the next double above either misses, in one frame", row(accR(accOf({ own: [0.001, 0.1] })), "I1").held === true && row(accR(accOf({ own: [nextUp(0.001), 0.05] })), "I1").held === false && row(accR(accOf({ own: [0, nextUp(0.1)] })), "I1").held === false
        && holds(() => { const a = accOf(); a.frames[2].vsOwn.max = 0.11; return row(accR(a), "I1").held === false; }));
    ok("I2 at its edge: the previous frame's max exactly 10 x the own max holds, a double below misses; read in EVERY frame k >= 1", row(accR(accOf({ own: [0, 0.02], prev: 0.2 })), "I2").held === true && row(accR(accOf({ own: [0, 0.02], prev: nextDown(0.2) })), "I2").held === false
        && holds(() => { const a = accOf({ own: [0, 0.02], prev: 0.5 }); a.frames[2].vsPrev.max = 0.1; return row(accR(a), "I2").held === false; }));
    ok("I2 with a flight of one frame is NOT READ, saying why", holds(() => { const x = row(accR(accOf({ frames: 1 })), "I2"); return x.held === null && /a flight of one frame has no previous frame/.test(x.detail); }));
    ok("I3: all 3n words and untouched spare words in every frame; one word short, or a spare word written, in one frame misses", row(r, "I3").held === true && row(accR(accOf({ written: 3 * 1515 - 1 })), "I3").held === false && holds(() => { const a = accOf(); a.frames[1].spareUntouched = false; return row(accR(a), "I3").held === false; }));
    ok("I1 to I3 are NOT READ when no size carries the accuracy (the accuracy size not run), saying which size", holds(() => { const x = mkR({ accuracySize: 64 }); return ["I1", "I2", "I3"].every((id) => row(x, id).held === null && /no accuracy was measured at size 64/.test(row(x, id).detail)); }));
    ok("I4: every stamped part above zero at every size holds; ONE part at 0 in one size misses; a size with no stamps misses (it is a forecast that the stamps exist)", row(r, "I4").held === true && row(withSize(512, (z) => ({ stamped: { ...z.stamped, pano: S_(0) } })), "I4").held === false && row(withSize(128, () => ({ timestamps: false, stamped: null })), "I4").held === false && row(mkR({ sizes: [] }), "I4").held === false);
    const at256 = (patch) => withSize(256, (z) => patch(z));
    ok("I5 at its edge: (M) exactly 1.25 x (S) holds, the next double up misses", row(at256(() => ({ static: S_(8), moving: S_(10) })), "I5").held === true && row(at256(() => ({ static: S_(8), moving: S_(nextUp(10)) })), "I5").held === false);
    ok("I6 at its edge: (M) 8 ms holds, the next double up misses; it reads size 256, not another size", row(at256(() => ({ moving: S_(8) })), "I6").held === true && row(at256(() => ({ moving: S_(nextUp(8)) })), "I6").held === false && row(withSize(512, () => ({ moving: S_(100) })), "I6").held === true);
    ok("I7 at its edge: busy exactly 0.6 x (M) holds, a double up misses", row(at256((z) => ({ moving: S_(10), stamped: { ...z.stamped, busy: S_(6) } })), "I7").held === true && row(at256((z) => ({ moving: S_(10), stamped: { ...z.stamped, busy: S_(nextUp(6)) } })), "I7").held === false);
    ok("I8 at its edges: pano + gather exactly 0.2 and exactly 1.0 hold; a little under 0.2 and a little over 1.0 miss; the draws and luma are not in it", [[0.1, 0.1, true], [0.5, 0.5, true], [0.1, 0.0999, false], [0.5, 0.5001, false]].every(([p, g, want]) => row(at256((z) => ({ stamped: { ...z.stamped, pano: S_(p), gather: S_(g), draws: S_(50), luma: S_(50) } })), "I8").held === want));
    ok("I9 at its edge: (M) at 512 exactly 2 x (M) at 128 holds, a double up misses", row(mkR({ sizes: [mkSize(128, { M: 5 }), mkSize(256, { acc: accOf() }), mkSize(512, { M: 10 })] }), "I9").held === true && row(mkR({ sizes: [mkSize(128, { M: 5 }), mkSize(256, { acc: accOf() }), mkSize(512, { M: nextUp(10) })] }), "I9").held === false);
    ok("I10 at its edge: the draws at 512 exactly 2 x those at 128 hold, a double down misses", row(mkR({ sizes: [mkSize(128, { draws: 0.5 }), mkSize(256, { acc: accOf() }), mkSize(512, { draws: 1 })] }), "I10").held === true && row(mkR({ sizes: [mkSize(128, { draws: 0.5 }), mkSize(256, { acc: accOf() }), mkSize(512, { draws: nextDown(1) })] }), "I10").held === false);
    ok("I11: the two adapters' names equal holds, different misses; a missing name is NOT READ", row(r, "I11").held === true && row(mkR({ adapters: { low: "a", high: "b" } }), "I11").held === false && row(mkR({ adapters: { low: null, high: "b" } }), "I11").held === null);
    ok("a size not run makes its rows NOT READ with the reason (no 256: I5 to I8; no 512: I9 and I10), never a crash", holds(() => { const x = mkR({ sizes: [mkSize(128), mkSize(512)], accuracySize: 128 }), y = mkR({ sizes: [mkSize(128), mkSize(256, { acc: accOf() })] });
        return ["I5", "I6", "I7", "I8"].every((id) => row(x, id).held === null && /size 256 not run/.test(row(x, id).detail)) && ["I9", "I10"].every((id) => row(y, id).held === null && /size 512 not run/.test(row(y, id).detail)); }));
    ok("and a hardware size with no stamps makes I7, I8 and I10 NOT READ (no stamps), while I5, I6 and I9 are still graded", holds(() => { const x = mkR({ sizes: mkR().sizes.map((z) => ({ ...z, timestamps: false, stamped: null })) }); return ["I7", "I8", "I10"].every((id) => row(x, id).held === null && /no stamps/.test(row(x, id).detail)) && ["I5", "I6", "I9"].every((id) => typeof row(x, id).held === "boolean"); }));
    const L = MT.formatReport(r);
    ok("the report: every line a `----` line; the adapter and both power preferences named; per size its build, (S), (M), (T) on the card, busy, the stamped wall clock and the OVERHEAD as (M) minus busy, labelled as two loops' medians", L.every((l) => l.startsWith("  ----  ")) && /adapter: nvidia pascal \(hardware\); low-power: a; high-performance: a; the flight: 6 frames, the eye advancing 1.5 cm/.test(L[0])
        && [128, 256, 512].every((z) => L.some((l) => l.includes(`size ${z}: (S) THE STATIC FRAME median`)) && L.some((l) => l.includes(`size ${z}: (M) THE MOVING FRAME median`)) && L.some((l) => l.includes(`size ${z}: (T) THE STAMPED FRAME, on the card: draws median`))) && L.some((l) => /size 256: \(T\) GPU busy median 1\.50 .*OVERHEAD, \(M\)'s median minus GPU busy's median \(two loops' medians\): 5\.00 ms/.test(l)));
    ok("the report's accuracy lines: one per flight frame at the accuracy size, frame 0 with no previous twin", L.filter((l) => /size 256, flight frame \d/.test(l)).length === 3 && L.some((l) => /flight frame 0: .*against the previous frame's twin \(none\)/.test(l)) && !L.some((l) => /size 128, flight frame/.test(l)));
    ok("the report ends with the eleven forecasts, HELD, MISSED or NOT READ, in order", eq(L.slice(-11).map((l) => (l.match(/FORECAST (I\d+): (HELD|MISSED|NOT READ) -- /) || [])[1]), ["I1", "I2", "I3", "I4", "I5", "I6", "I7", "I8", "I9", "I10", "I11"]));
    const Ls = MT.formatReport(mkR({ software: true, sizes: [mkSize(64, { ts: false })], second: { adapter: "b", size: 64, moving: S_(3) }, accuracySize: 64 }));
    ok("software, no stamps and a second adapter: SOFTWARE said, (T) not run said, the second adapter's (M) printed", /\(SOFTWARE\)/.test(Ls[0]) && Ls.some((l) => /size 64: \(T\) not run: no timestamp-query/.test(l)) && Ls.some((l) => /the SECOND adapter \(b\), size 64: \(M\) median 3\.00/.test(l)));
}

// ============================================================================================================================================
sec("8. THE COMMAND, through a scripted page runner, and as a child process");
const browserWhy = H.webgpuSkipReason();
{
    const goodPage = (seen) => async (o) => { seen.push(o); return { ok: true, adapter: { vendor: "google", architecture: "swiftshader" }, software: true, pageErrors: [], result: { sizes: [mkSize(256, { acc: accOf(), ts: true })], adapters: { low: "x", high: "x" }, second: null, errs: [], timestampsGranted: true } }; };
    const io = (kit) => { const o = { out: [], err: [], kit }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: goodPage(seen), axes: () => [1, 0, 0], hardwareArgs: ["--hw"] });
    const code = await X.main(["--sizes", "256", "--reps", "2", "--warmup", "1", "--frames", "3", "--advance", "0.5", "--hardware", "--out", "o.json"], a.io);
    ok("a good run exits 0, prints the report then one MOTION_JSON line, and writes --out as the same object", code === 0 && a.o.out.some((l) => /FORECAST I1: /.test(l)) && /^MOTION_JSON /.test(a.o.out.at(-1)) && a.o.file && a.o.file[0] === "o.json" && eq(JSON.parse(a.o.file[1]), JSON.parse(a.o.out.at(-1).slice(12))));
    ok("the page is handed the options, the accuracy size, the axes and the page script, with the hardware launch arguments when --hardware", seen.length === 1 && eq(seen[0].args, { sizes: [256], reps: 2, warmup: 1, frames: 3, advance: 0.5, accuracySize: 256, axes: [1, 0, 0] }) && seen[0].script === X.PAGE_SCRIPT && eq(seen[0].launchArgs, ["--hw"]) && seen[0].timeoutMs > 0);
    const j = JSON.parse(a.o.out.at(-1).slice(12));
    ok("the json carries the adapter's name, software, hardwareAsked, the flight, the sizes, both adapters, the second run and whether stamps were granted", j.adapter === "google swiftshader" && j.software === true && j.hardwareAsked === true && j.frames === 3 && j.advance === 0.5 && j.accuracySize === 256 && j.sizes.length === 1 && eq(j.adapters, { low: "x", high: "x" }) && j.second === null && j.timestampsGranted === true);
    // ADDED AFTER THE SWEEP (X3 was 0 red): a harness that does not say `software` is NOT hardware (nothing is claimed for an adapter it did not describe); only an explicit false is hardware
    const swOf = async (sw) => { const c = io({ runPage: async () => { const r = await goodPage([])({}); if (sw === undefined) delete r.software; else r.software = sw; return r; }, axes: () => [] }); await X.main(["--json"], c.io); return JSON.parse(c.o.out[0].slice(12)).software; };
    ok("the json's software flag: true when the harness says true or says nothing, false only when it says false", (await swOf(true)) === true && (await swOf(undefined)) === true && (await swOf(false)) === false);
    const s2 = []; const b = io({ runPage: goodPage(s2), axes: () => [] }); await X.main(["--json"], b.io);
    ok("--json prints only the MOTION_JSON line; without --hardware no launch arguments are handed; the defaults are the registered configuration", b.o.out.length === 1 && /^MOTION_JSON /.test(b.o.out[0]) && !("launchArgs" in s2[0]) && eq(s2[0].args.sizes, [128, 256, 512]) && s2[0].args.reps === 12 && s2[0].args.warmup === 3 && s2[0].args.frames === 6);
    const cases = [[async () => ({ skipped: true, reason: "no browser" }), /no WebGPU page here: no browser/], [async () => ({ ok: false, error: "boom" }), /the moving frame did not run: boom/], [async () => ({ ok: true, result: { sizes: [], errs: ["lost"] } }), /the device reported errors: lost/], [async () => ({ ok: true, result: null, pageErrors: ["p1", "p2"] }), /did not run: p1 \| p2/]];
    const res = [];
    for (const [runPage, re] of cases) { const c = io({ runPage, axes: () => [] }); res.push((await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0); }
    ok("exit 3, said on stderr, nothing on stdout: no browser; a page that failed; a device error; a page that returned nothing (its page errors named)", res.every(Boolean), res.join(","));
    const c2 = io({ runPage: async () => { throw new Error("must not run"); } });
    ok("a bad option exits 2 before the page is asked for anything, naming the option", (await X.main(["--sizes", "7"], c2.io)) === 2 && c2.o.err.some((l) => /--sizes 7/.test(l)) && (await X.main(["--bogus"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2);
    const c3 = io({ runPage: goodPage([]), axes: () => [] }); c3.io.writeFile = () => { throw new Error("disk full"); };
    ok("a failed --out write exits 1 AFTER the report and the MOTION_JSON line are printed, naming the failure", (await X.main(["--out", "x"], c3.io)) === 1 && /^MOTION_JSON /.test(c3.o.out.at(-1)) && c3.o.err.some((l) => /could not write --out x: disk full/.test(l)));
    const ch = run(["--sizes", "9,9"]);
    ok("as a child process: a bad option exits 2 and names it, and nothing is run", ch.status === 2 && /--sizes 9,9/.test(ch.stderr) && !/MOTION_JSON/.test(ch.stdout), ch.stderr.slice(0, 160));
    if (browserWhy) say("no browser with WebGPU on this machine (" + browserWhy + "): the command's real runs and section 10 are skipped; every other section ran");
    else {
        const rc = run(["--sizes", "64,24", "--reps", "1", "--warmup", "1", "--frames", "2", "--json"]), jc = JSON.parse((rc.stdout.match(/^MOTION_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real page (sizes 64 and 24, 1 frame, a flight of 2) exits 0 with a MOTION_JSON line: two sizes, the accuracy at the FIRST size only (256 not run), 2 flight frames", rc.status === 0 && jc && jc.sizes.length === 2 && jc.sizes[0].size === 64 && !!jc.sizes[0].accuracy && !("accuracy" in jc.sizes[1]) && jc.sizes[0].accuracy.frames.length === 2, rc.stderr.slice(0, 200));
        if (jc) {
            const z = jc.sizes[0], A = z.accuracy;
            ok("in that page every accuracy frame wrote all 3n words and left the spare words alone", A.frames.every((x) => x.written === 3 * A.n && x.words === 3 * A.n + 3 && x.spareUntouched));
            ok("the device was granted timestamp-query (gfx/device.js asks for it by default) and both sizes ran the stamped loop with every part finite and at least 0", jc.timestampsGranted === true && jc.sizes.every((s) => s.timestamps && s.stamped && MT.STAMP_PARTS.every((p) => Number.isFinite(s.stamped[p].median) && s.stamped[p].median >= 0)));
            ok("every wall time is finite and positive, min <= median <= max, n = 1", jc.sizes.every((s) => [s.static, s.moving].every((d) => Number.isFinite(d.median) && d.median > 0 && d.min <= d.median && d.median <= d.max && d.n === 1)));
            // GUARDED AFTER THE SWEEP (T10 ended the gate in an uncaught TypeError here, a null vsPrev): read through holds()
            ok("a COARSE check that the picture is the moving scene (not I1 or I2): each frame within 1 percent of full scale of its own twin at every body axis, and frame 1 further from frame 0's twin than from its own", holds(() => A.frames.every((x) => x.vsOwn.max <= 1) && A.frames[1].vsPrev.max > A.frames[1].vsOwn.max));
            // ADDED AFTER THE SWEEP (M1, the ball's buffer never written, was green here: the twin is captured through the same field, so it was stale too). The ANSWER KEY is the scene's own analytic luminance.
            // THE BOUND, SAID PLAINLY: first written as 0.8, a guess; this page (size 64, NOT the registered configuration) read 0.68 and 0.82 for its two frames -- the ball's EDGES, where a cone average and a point key
            // differ. A ball the card never moved shows the background on the new ball axes (near 0 away from the overlap of the two positions), so 0.5 still separates the two; M1 was re-run against it (19.2).
            ok("THE BALL IS WHERE THE SCENE SAYS, in every flight frame: the answer key has ball axes, and on at least half of them both the twin and the frame are within 0.1 of the key (a ball the card never moved fails this)", holds(() => A.frames.every((x) => x.ball && x.ball.axes > 0 && x.ball.twinAgree >= 0.5 && x.ball.gpuAgree >= 0.5)), A.frames.map((x) => x.ball ? `${x.ball.axes}:${x.ball.twinAgree.toFixed(2)}/${x.ball.gpuAgree.toFixed(2)}` : "none").join(" "));
            ok("the two adapters were named, and the page reported no page error", typeof jc.adapters.low === "string" && typeof jc.adapters.high === "string" && jc.pageErrors.length === 0);
        }
    }
}

// ============================================================================================================================================
sec("9. NOTHING ELSE MOVED: the field without motion is the field");
{
    const d = D.nullBackend(), fl = MF.motionFlight(), a = MF.buildMovingField(d, fl[0].scene), d2 = D.nullBackend(), b = V.buildField(d2, fl[0].scene);
    ok("the moving field and flyEngineView.buildField draw the same counts of instances on the null backend (the same rows, the same fleets)", holds(() => { const x = a.scene.frame({ viewProj: new Float32Array(16), eye: fl[0].eye }), y = b.frame({ viewProj: new Float32Array(16), eye: fl[0].eye }); return x.count === y.count && x.fleetCount === y.fleetCount && x.lodCount === y.lodCount && x.count === 226; }));
}

// ============================================================================================================================================
sec("10. THE REGISTERED EXPERIMENT (sizes 128, 256, 512; the flight in motion; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runMotionFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runMotionFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran in a page and named its adapter; the software flag is a boolean", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean", `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: sizes 128, 256 and 512, 12 timed frames each loop, 1515 axes, the panorama 1024 x 512, a flight of 6 frames, the accuracy at 256 only", eq(r.sizes.map((z) => z.size), [128, 256, 512]) && r.sizes.every((z) => z.static.n === 12 && z.moving.n === 12 && z.n === 1515 && z.frames === 6 && z.settings.width === 1024 && z.settings.height === 512 && (z.size === 256) === !!z.accuracy) && r.frames === 6 && r.advance === 1.5);
    ok("every wall time is finite and positive, min <= median <= max", r.sizes.every((z) => [z.static, z.moving].every((d) => Number.isFinite(d.median) && d.median > 0 && d.min <= d.median && d.median <= d.max)));
    ok("the page reported no page error and the report is JSON-clean", r.pageErrors.length === 0 && eq(JSON.parse(JSON.stringify(r)), r), r.pageErrors.join(" | ").slice(0, 200));
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 19 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of MT.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted: a missed forecast is printed)", MT.forecastRows(r).every((x) => (r.software && /^I([5-9]|1[01])$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("11. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast I12: ${secs <= 180 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 180 s (the section 11 line is the last the gate prints before its verdict)`);
    ok("I12 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
// ADDED BEFORE THE BRANCH SHIPS (graveyard: a command nothing imports is an analysis record when it holds its registration), 2026-12-14.
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, the command's own header names the same section and commit, and it is frozen",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\b" + id + "\\b").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && fs.readFileSync(path.join(ENG, "tools/ship/flyMotionFrame.mjs"), "utf8").split("\n")[0].includes("section " + R.section), R.forecasts.filter((id) => !new RegExp("\\b" + id + "\\b").test(body)).join(" ") || "all present"); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
