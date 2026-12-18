// WebGLEngine/tools/ship/flyOneSubmit-selfcheck.mjs -- THE GATE OF brain/flyOneSubmitTiming.mjs, tools/ship/flyOneSubmit.mjs, flyMovingField.buildMovingFields, flyPageGather's submit({ before }) and the `defer`
// option of gfx/device.js's frame and gpuDriven's frame (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 23, committed at c795aed01 before any of them existed).
//
//   node tools/ship/flyOneSubmit-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text); the gather's `before` on node-webgpu (one call carrying the caller's command buffers, ahead of the gather's); the six scenes on one
// records buffer (gfx/device.js's null backend); gpuDriven's `defer` handed to the device and its refusals; the three ways and the hazard probe on scripted pieces (which scene and target each face uses, where the
// deferred command buffers go); the loop and the measurement against a fake handle; the forecasts M1 to M6 at their edges; the report; the command through a scripted page runner; and, where a browser with WebGPU
// exists, a small real page (counts and booleans only: THE DEVICE'S OWN deferred submits, and the hazard made on purpose differing from V7) and THE REGISTERED EXPERIMENT, printed. M7 is this gate's own clock.
// gfx/device.js's `defer` runs only in a page (its WebGPU backend needs navigator.gpu): the small real page is where it is exercised, by the counts (2 and 1 calls carrying 7 command buffers) and the words.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command at --size 32 --reps 2 --warmup 1 --frames 3 --json
// and printed only: software true; calls 7, 2, 1 carrying 7, 7, 7 command buffers; V2 and V1 the same as V7 in every frame; the hazard (one scene for all faces) DIFFERING in all three frames; each way timed twice.
//
// THE ENGINE'S GATES (before the sweep): all 167 gates that import gfx/device.js, render/gpuDriven.mjs, flyPageGather or flyMovingField were run, three at a time. Four were red. backendParity (3 rows),
// deviceReach (2) and harnessLiveness (1) are red WITH THE SAME ROWS at c795aed01, before any 2m code: the fly-eye WGSL kernels of earlier rounds on this branch, not this edit. deviceUnused (1 row, a late
// bind-group refusal) was red ONCE under the three-way load and is green alone, twice at HEAD and twice at c795aed01: load-dependent, said so, not this edit.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 20 one-spot mutants (gfx/device.js D1-D3, gpuDriven G1-G2, flyPageGather P1-P3, flyMovingField F1-F2, flyOneSubmitTiming O1-O8, flyOneSubmit X1-X2), the whole
// gate on each, every red counted (48 rows): 16 red by name -- D1 2, D2 4, G1 3, G2 1, P1 2, P2 2, P3 1, F2 1, O1 2, O2 3, O3 4, O4 2, O6 1, O7 1, X1 2, X2 1 -- and FOUR GREEN, each a finding, fixed and re-run:
//   - D3 (gfx/device.js letting defer through with a read): the device's WebGPU side runs only in a page and no page asked. A probe page now checks the refusals and what a deferred frame does. Re-run: 1 red.
//   - F1 (the six scenes each given a COPY of the records, not the shared buffer): the ball never moved and nothing saw it. The measurement now draws frame 0 with the last frame's bodies and the small page
//     asserts it differs ("the ball moves"). Re-run: 1 red.
//   - O5 (the command-buffer count fixed at 7) and O8 (the correctness compared against V2, not V7): every fake way agreed. Rows with a way that differs now. Re-run: 1 red each.
// Rows 48 -> 53. The timing module gained rawWithLastBall and ballMoves AFTER the sweep and BEFORE the registered read.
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
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyOneSubmit.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyOneSubmit.mjs");
const OT = await import("../../brain/flyOneSubmitTiming.mjs");
const PG = await import("../../brain/flyPageGather.mjs");
const MF = await import("../../brain/flyMovingField.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const G = await import("../../brain/flyGatherWgsl.mjs");
const D = await import("../../gfx/device.js");
const H = await import("./webgpuHarness.mjs");
const B = await import("./flyGatherBench.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyOneSubmit-selfcheck.mjs"), secRows = []; let secName = "(setup)";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); secRows.push([secName, Math.round(t - tLast) / 1000]); secName = s; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };
const rejectsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const throwsWith = (f, re) => { try { f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "flyOneSubmit-"));
process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true }));
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const same = (a, b) => a.length === b.length && Array.from(a).every((v, k) => Object.is(v, b[k]));
const nextUp = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); let b = d.getBigUint64(0); b += x >= 0 ? 1n : -1n; d.setBigUint64(0, b); return d.getFloat64(0); };

// ============================================================================================================================================
sec("1. THE CONSTANTS, THE OPTIONS AND THE PAGE'S SCRIPT");
ok("register 23's configuration: size 256, 30 timed and 3 warm-up frames, a flight of 6, a ring of 2", eq(OT.ONE_REGISTERED, { size: 256, reps: 30, warmup: 3, frames: 6, advance: 1.5, ring: 2 }) && Object.isFrozen(OT.ONE_REGISTERED));
ok("register 23's thresholds 0.75, 0.8, 1.3 ms; the ways V7, V2, V1 claiming 7, 2, 1 calls each carrying 7 command buffers", eq(OT.ONE_THRESHOLDS, { oneOverSeven: 0.75, twoOverSeven: 0.8, oneMs: 1.3 }) && eq(OT.WAYS, ["V7", "V2", "V1"]) && eq(OT.CLAIMED, { V7: { calls: 7, cbs: 7 }, V2: { calls: 2, cbs: 7 }, V1: { calls: 1, cbs: 7 } }));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration; refusals by name: size 7, reps 0, frames 1", eq(R({}).opts, { size: 256, reps: 30, warmup: 3, frames: 6, hardware: false, json: false, out: null }) && [[{ "--size": "7" }, /--size 7/], [{ "--reps": "0" }, /--reps 0/], [{ "--frames": "1" }, /--frames 1/]].every(([v, re]) => { const r = R(v); return !r.ok && re.test(r.message); }));
    ok("oneArgs: the registered advance and ring, the rest handed through", eq(X.oneArgs({ size: 1, reps: 2, warmup: 3, frames: 4, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, advance: 1.5, ring: 2, axes: [9] }));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyOneSubmitTiming.mjs")', "let buffers = 0; q.submit = (x) => { submitted++; buffers += x.length; return realSubmit(x); };", "MF.buildMovingFields(dev, flight[0].scene, 6)", "LB.createLumaBatch({ gpu: dev.gpu, targets, size: a.size })",
        "PG.createPageGather({ gpu: dev.gpu, lumaBuffer: batch.buffer, size: a.size, axes, P: flight[0].P, ring: a.ring })", "counts: () => ({ calls: submitted, cbs: buffers })", "OT.runOneSubmit(h, { size: a.size, reps: a.reps, warmup: a.warmup })", "fields.destroy()", "batch.destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): the calls AND the command buffers counted on the device's own queue, six scenes on one records buffer, six targets, the batch, the gather on the batch's buffer, everything destroyed", needs.every((x) => S.includes(x)), needs.filter((x) => !S.includes(x)).join(" | "));
}

// ============================================================================================================================================
// ADDED BEFORE THE BRANCH SHIPS (definitionGates: an export no gate named), 2026-12-14 -- the row exercises the symbol it names.
{ const { parseArgs } = await import("./cliArgs.mjs"), sp = X.ONE_SPEC, p = parseArgs(["--sise", "64"], sp), g = parseArgs(["--size", "64", "--json"], sp);
  ok("ONE_SPEC: exactly the options --frames --out --reps --size --warmup and the flags --hardware and --json, frozen; parseArgs reads --size 64 (as a number) and --json through it, and refuses a misspelt option with the nearest named", Object.isFrozen(sp) && Object.keys(sp.values).sort().join(" ") === "--frames --out --reps --size --warmup" && [...sp.flags].sort().join(" ") === "--hardware --json" && g.errors.length === 0 && g.values["--size"] === 64 && g.flags.has("--json") && /did you mean --size/.test(p.errors.join("|"))); }

sec("2. THE ENGINE'S EDITS: the gather's `before` (node-webgpu), six scenes on one records buffer and gpuDriven's `defer` (the null backend)");
{
    const OD = await B.openDevice({});
    if (OD.skipped) say("no node-webgpu device on this machine (" + OD.reason + "): the gather's rows are skipped");
    else try {
        const { dev, U: NU, M: NM } = OD, N = 16, cube = B.noiseCube(N), axes = B.benchAxes(), P0 = V.makePose({});
        const lum = dev.createBuffer({ size: 4 * 6 * N * N, usage: NU.STORAGE | NU.COPY_DST | NU.COPY_SRC }); dev.queue.writeBuffer(lum, 0, G.packLuma(cube));
        const calls = []; const qp = new Proxy(dev.queue, { get(t, p) { if (p === "submit") return (x) => { calls.push(x.length); return t.submit(x); }; const v = t[p]; return typeof v === "function" ? v.bind(t) : v; } });
        const cdev = new Proxy(dev, { get(t, p) { if (p === "queue") return qp; const v = t[p]; return typeof v === "function" ? v.bind(t) : v; } });
        const g = await PG.createPageGather({ gpu: cdev, lumaBuffer: lum, size: N, axes, P: P0, settings: { width: 128, height: 64, ss: 2 }, ring: 2, U: NU, M: NM }), ref = await g.frame();
        const mkCb = (fn) => { const e = dev.createCommandEncoder(); fn(e); return e.finish(); };
        calls.length = 0; const t1 = await g.submit({ before: [mkCb(() => {}), mkCb(() => {})] }); const w1 = await g.collect(t1);
        ok("submit({ before }): ONE submit call carrying the caller's two command buffers and the gather's (3), and the answer is frame()'s", eq(calls, [3]) && same(w1, ref), JSON.stringify(calls));
        const t2 = await g.submit({ before: [mkCb((e) => e.clearBuffer(lum))] }), u2 = g.unpack(await g.collect(t2));
        ok("the caller's command buffers run BEFORE the gather's: one that clears the luminance buffer gives an all-zero picture", u2.values.every((x) => x === 0));
        dev.queue.writeBuffer(lum, 0, G.packLuma(cube));
        ok("before that is not an array is refused by name, before anything is submitted", await (async () => { calls.length = 0; const r = await rejectsWith(() => g.submit({ before: "x" }), /before must be an array of command buffers/); return r && calls.length === 0 && g.pending() === 0; })());
        const t3 = await g.submit({ before: [], prelude: (e) => {} }), w3 = await g.collect(t3);
        ok("an empty before with a prelude is one ordinary call, frame()'s answer", same(w3, ref));
        g.destroy();
    } catch (e) { ok("the gather's section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ")); }
    const fl = MF.motionFlight();
    const d = D.nullBackend(), fs6 = MF.buildMovingFields(d, fl[0].scene, 6);
    ok("buildMovingFields: six gpuDriven scenes, the field's 226 rows, the CPU copy frame 0's records", fs6.scenes.length === 6 && fs6.count === 226 && eq(Array.from(fs6.recordsNow()), Array.from(V.sceneRecords(fl[0].scene).records)) && new Set(fs6.scenes).size === 6);
    const o0 = d.ops.length; fs6.setScene(fl[3].scene); const w = d.ops.slice(o0);
    ok("setScene writes the ONE records buffer ONCE for all six scenes", w.length === 1 && w[0][0] === "write" && eq(Array.from(fs6.recordsNow()), Array.from(V.sceneRecords(fl[3].scene).records)));
    ok("refusals by name: a count of 0 or a fraction; a scene with nothing to draw; a next scene with other rows (nothing written)", [0, 1.5].every((c) => throwsWith(() => MF.buildMovingFields(D.nullBackend(), fl[0].scene, c), /count/)) && throwsWith(() => MF.buildMovingFields(D.nullBackend(), V.makeScene({ ground: false, balls: [] }), 2), /nothing to draw/) && holds(() => { const o = d.ops.length; return throwsWith(() => fs6.setScene(V.makeScene({ balls: [] })), /rows are not this field's/) && d.ops.length === o; }));
    ok("each scene draws on the null backend the same 226 instances, and destroy() does not throw twice", holds(() => fs6.scenes.every((sc) => sc.frame({ viewProj: new Float32Array(16), eye: fl[0].eye }).count === 226)) && holds(() => { fs6.destroy(); fs6.destroy(); return true; }));
    let seen = "unset"; const spy = { ...D.nullBackend() }, real = spy.frame; spy.frame = (fn, o) => { seen = o; return real(fn, o); };
    const one = MF.buildMovingField(spy, fl[0].scene), list = [];
    one.scene.frame({ viewProj: new Float32Array(16), eye: fl[0].eye, defer: list }); const seenD = seen;
    seen = "unset"; one.scene.frame({ viewProj: new Float32Array(16), eye: fl[0].eye }); const seenN = seen;
    ok("gpuDriven.frame({ defer }) hands { defer: <that list> } to device.frame; without it nothing is handed (undefined, as before)", seenD && seenD.defer === list && Object.keys(seenD).join() === "defer" && seenN === undefined);
    ok("gpuDriven refuses defer with read: true and with timing, by name", throwsWith(() => one.scene.frame({ viewProj: new Float32Array(16), eye: fl[0].eye, defer: [], read: true }), /frame\(\{ defer \}\) is refused with read: true/) && throwsWith(() => one.scene.frame({ viewProj: new Float32Array(16), eye: fl[0].eye, defer: [], timing: true }), /frame\(\{ defer \}\) is refused with timing/));
}

// ============================================================================================================================================
sec("3. THE THREE WAYS AND THE HAZARD PROBE, on scripted pieces");
{
    const log = [], fl = MF.motionFlight({ frames: 3 }); let serial = 0, calls = 0, cbs = 0;
    const scenes = [0, 1, 2, 3, 4, 5].map((i) => ({ frame(o) { log.push(["draw", i, o.target, o.eye, o.viewProj[2], o.defer || null]); if (o.defer) o.defer.push("cb" + i); else { calls++; cbs++; } } }));
    const fields = { scenes, setScene(s) { log.push(["scene", s]); } };
    const batch = { buffer: {}, encode(e) { log.push(["batchEncode", e]); } };
    const gather = { n: 2, ring: 2, setPose(P) { log.push(["pose", P]); }, async submit(o) { log.push(["submit", o.prelude ? "prelude" : "", o.before || null]); if (o.prelude) o.prelude("ENC"); calls++; cbs += 1 + (o.before ? o.before.length : 0); return { serial: serial++ }; }, async collect(t) { return Float32Array.from([t.serial]); }, unpack: () => ({}) };
    const gpu = { queue: { submit(x) { log.push(["queueSubmit", x.slice()]); calls++; cbs += x.length; } } };
    const targets = ["T0", "T1", "T2", "T3", "T4", "T5"];
    const env = { gpu, fields, batch, gather, flight: fl, targets, near: 1, far: 2, background: [0, 0, 0, 1], faceViewProj: (eye, f) => ["vp", eye, f], counts: () => ({ calls, cbs }), now: () => 0 };
    ok("makeOneHandle refuses: an empty flight, not six targets, not six scenes, a ring below 2, no counter", throwsWith(() => OT.makeOneHandle({ ...env, flight: [] }), /at least one frame/) && throwsWith(() => OT.makeOneHandle({ ...env, targets: targets.slice(1) }), /six targets/) && throwsWith(() => OT.makeOneHandle({ ...env, fields: { ...fields, scenes: scenes.slice(1) } }), /six scenes, one per face/) && throwsWith(() => OT.makeOneHandle({ ...env, gather: { ...gather, ring: 1 } }), /ring is 1/) && throwsWith(() => OT.makeOneHandle({ ...env, counts: null }), /counts\(\)/));
    const h = OT.makeOneHandle(env), kinds = () => log.map((e) => e[0]).join(",");
    log.length = 0; await h.submitWay("V7", 1);
    ok("V7: frame k's scene; face f drawn by SCENE f into TARGET f from eye k, each submitted (no defer); pose k; the gather's submit with the batch as its prelude and nothing before", kinds() === "scene," + "draw,".repeat(6) + "pose,submit,batchEncode" && log.filter((e) => e[0] === "draw").every((e, f) => e[1] === f && e[2] === targets[f] && e[3] === fl[1].eye && e[4] === f && e[5] === null) && log.find((e) => e[0] === "submit")[2] === null);
    log.length = 0; await h.submitWay("V2", 2);
    const l2 = log.filter((e) => e[0] === "draw").map((e) => e[5]);
    ok("V2: the six draws DEFERRED into one list (scene f, target f), that list submitted in ONE queue call carrying the six, THEN pose k and the gather's submit with the prelude and nothing before", kinds() === "scene," + "draw,".repeat(6) + "queueSubmit,pose,submit,batchEncode" && l2.every((x) => x === l2[0] && Array.isArray(x)) && eq(log.find((e) => e[0] === "queueSubmit")[1], ["cb0", "cb1", "cb2", "cb3", "cb4", "cb5"]) && log.find((e) => e[0] === "submit")[2] === null);
    log.length = 0; await h.submitWay("V1", 0);
    ok("V1: the six draws deferred, NOT submitted on their own; pose k; the gather's ONE submit carrying them as `before` (in face order) with the prelude", kinds() === "scene," + "draw,".repeat(6) + "pose,submit,batchEncode" && eq(log.find((e) => e[0] === "submit")[2], ["cb0", "cb1", "cb2", "cb3", "cb4", "cb5"]) && !log.some((e) => e[0] === "queueSubmit"));
    log.length = 0; await h.submitWay("V1one", 0);
    ok("the hazard probe V1one: V1 with SCENE 0 drawing all six faces (each into its own target), deferred into the gather's one submit", log.filter((e) => e[0] === "draw").every((e, f) => e[1] === 0 && e[2] === targets[f] && e[4] === f) && eq(log.find((e) => e[0] === "submit")[2], ["cb0", "cb0", "cb0", "cb0", "cb0", "cb0"]));
    ok("countWay: calls and command buffers across one frame: V7 7 and 7, V2 2 and 7, V1 1 and 7", eq(await h.countWay("V7"), { calls: 7, cbs: 7 }) && eq(await h.countWay("V2"), { calls: 2, cbs: 7 }) && eq(await h.countWay("V1"), { calls: 1, cbs: 7 }));
    // ADDED AFTER THE SWEEP (O5: a count of command buffers fixed at 7 was green: every way carries 7). A gather whose submit carries two extra buffers must count as 9.
    { const g2 = { ...gather, async submit(o) { if (o.prelude) o.prelude("ENC"); calls++; cbs += 3 + (o.before ? o.before.length : 0); return { serial: serial++ }; } }; const h2 = OT.makeOneHandle({ ...env, gather: g2 });
      ok("countWay reads the command buffers the counter saw, not a constant: a gather submit carrying two extra makes V7 7 calls and 9 buffers", eq(await h2.countWay("V7"), { calls: 7, cbs: 9 })); }
    ok("an unknown way is refused by name", await rejectsWith(() => h.submitWay("V3", 0), /way V3 -- one of V7, V2, V1/));
}

// ============================================================================================================================================
sec("4. THE LOOP AND THE MEASUREMENT, against a fake handle (its clock moves 1 ms per reading)");
const fakeHandle = ({ F = 3, wordsOf = (w, k) => Float32Array.from([k, w === "V1one" ? 9 : 0.5]), counts = { V7: { calls: 7, cbs: 7 }, V2: { calls: 2, cbs: 7 }, V1: { calls: 1, cbs: 7 } } } = {}) => {
    let t = 0, s = 0; const log = [];
    return { log, F, n: 2, ring: 2, now: () => t++,
        async submitWay(w, k) { log.push(w + ":" + k); return { s: s++, w, k }; }, async collectOne(tk) { log.push("C" + tk.k); return wordsOf(tk.w, tk.k); },
        async rawWay(w, k) { log.push("R" + w + k); return wordsOf(w, k); }, async countWay(w) { log.push("N" + w); return counts[w]; }, async flush(tk) { log.push("F" + (tk ? tk.k : "-")); return tk ? wordsOf(tk.w, tk.k) : null; },
        async rawWithLastBall() { log.push("BALL"); return wordsOf("V7", F - 1); } };
};
{
    const h = fakeHandle(), s = await OT.timeWay(h, "V1", { reps: 3, warmup: 1 });
    ok("timeWay: submit frame i mod F, then collect the one before; the last flushed after the loop; each step 1 ms", eq(h.log, ["V1:0", "V1:1", "C0", "V1:2", "C1", "V1:0", "C2", "F0"]) && s.n === 3 && s.median === 1);
    const hr = fakeHandle(), r = await OT.runOneSubmit(hr, { size: 64, reps: 1, warmup: 1 });
    ok("runOneSubmit: counted (V7, V2, V1), then the flight each way, then the hazard probe, then the ball check, then each way timed, in that order", hr.log.slice(0, 16).join() === "NV7,NV2,NV1,RV70,RV71,RV72,RV20,RV21,RV22,RV10,RV11,RV12,RV1one0,RV1one1,RV1one2,BALL" && r.timing.map((x) => x.way).join() === "V7,V2,V1" && r.size === 64);
    ok("the ball check (added after the sweep, F1): frame 0 with the last frame's bodies against frame 0 -- different here (the fake's words follow the frame)", r.ballMoves === true && (await OT.runOneSubmit(fakeHandle({ wordsOf: () => Float32Array.from([1]) }), { reps: 1, warmup: 1 })).ballMoves === false && (await OT.runOneSubmit(fakeHandle({ F: 1 }), { reps: 1, warmup: 1 })).ballMoves === null);
    // ADDED AFTER THE SWEEP (O8: the comparison made against V2 instead of V7 was green: every fake way agreed). Here V2 differs at frame 1 and V1 does not.
    const r3 = await OT.runOneSubmit(fakeHandle({ wordsOf: (w, k) => Float32Array.from([k, w === "V2" && k === 1 ? 0.1 : 0.5]) }), { reps: 1, warmup: 1 });
    ok("the correctness compares each way against V7: a V2 that differs from V7 at frame 1 reads as different there, and V1 (which matches V7) reads as the same everywhere", eq(r3.correctness, [{ way: "V2", frames: [true, false, true] }, { way: "V1", frames: [true, true, true] }]));
    ok("the correctness (V2 and V1 against V7, all the same here) and the hazard (V1one against V7: different in every frame here)", eq(r.correctness, [{ way: "V2", frames: [true, true, true] }, { way: "V1", frames: [true, true, true] }]) && eq(r.hazard, [true, true, true]));
    const r2 = await OT.runOneSubmit(fakeHandle({ wordsOf: (w, k) => Float32Array.from([k, w === "V1" && k === 2 ? 0.1 : 0.5]) }), { reps: 1, warmup: 1 });
    ok("a way that differs in one frame reads as different there only; a hazard probe that matches V7 reads as not different", eq(r2.correctness[1], { way: "V1", frames: [true, true, false] }) && eq(r2.hazard, [false, false, false]));
    ok("refusals: an unknown way to timeWay; reps 0", await rejectsWith(() => OT.timeWay(fakeHandle(), "V9"), /timeWay: way V9/) && await rejectsWith(() => OT.runOneSubmit(fakeHandle(), { reps: 0 }), /runOneSubmit: reps 0/));
}

// ============================================================================================================================================
sec("5. THE FORECASTS AND THE REPORT");
const T_ = (way, median, p90) => ({ way, n: 30, median, p90, min: median / 2, max: p90 * 2 });
const mkR = (o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, ring: 2, n: 1515, frames: 6, reps: 30, warmup: 3, counted: { V7: { calls: 7, cbs: 7 }, V2: { calls: 2, cbs: 7 }, V1: { calls: 1, cbs: 7 } }, correctness: [{ way: "V2", frames: Array(6).fill(true) }, { way: "V1", frames: Array(6).fill(true) }], hazard: Array(6).fill(true), timing: [T_("V7", 1.75, 2), T_("V2", 1.1, 1.4), T_("V1", 0.95, 1.2)], ...o });
const row = (r, id) => OT.forecastRows(r).find((x) => x.id === id);
{
    ok("six rows M1 to M6, graded on this hardware fixture; on software (or no flag) M3 to M6 NOT READ", eq(OT.forecastRows(mkR()).map((x) => x.id), ["M1", "M2", "M3", "M4", "M5", "M6"]) && OT.forecastRows(mkR()).every((x) => typeof x.held === "boolean") && [true, undefined].every((sw) => OT.forecastRows(mkR({ software: sw })).filter((x) => /^M[3-6]$/.test(x.id)).every((x) => x.held === null)));
    ok("M1: all the same holds; one frame of V1 different misses; a way missing misses", row(mkR(), "M1").held === true && row(mkR({ correctness: [{ way: "V2", frames: Array(6).fill(true) }, { way: "V1", frames: [true, false, true, true, true, true] }] }), "M1").held === false && row(mkR({ correctness: [{ way: "V2", frames: Array(6).fill(true) }] }), "M1").held === false);
    ok("M2: 7/7, 2/7, 1/7 holds; a call count off, or a command-buffer count off, for any way misses; a way not counted misses", row(mkR(), "M2").held === true && row(mkR({ counted: { V7: { calls: 7, cbs: 7 }, V2: { calls: 3, cbs: 7 }, V1: { calls: 1, cbs: 7 } } }), "M2").held === false && row(mkR({ counted: { V7: { calls: 7, cbs: 7 }, V2: { calls: 2, cbs: 7 }, V1: { calls: 1, cbs: 6 } } }), "M2").held === false && row(mkR({ counted: { V7: { calls: 7, cbs: 7 }, V2: { calls: 2, cbs: 7 } } }), "M2").held === false);
    ok("M3 at its edge: (V1) exactly 0.75 x (V7) holds, a double up misses", row(mkR({ timing: [T_("V7", 2, 2), T_("V2", 1, 1), T_("V1", 1.5, 1)] }), "M3").held === true && row(mkR({ timing: [T_("V7", 2, 2), T_("V2", 1, 1), T_("V1", nextUp(1.5), 1)] }), "M3").held === false);
    ok("M4 at its edge: (V2) exactly 0.8 x (V7) holds, a double up misses", row(mkR({ timing: [T_("V7", 2, 2), T_("V2", 1.6, 1), T_("V1", 1, 1)] }), "M4").held === true && row(mkR({ timing: [T_("V7", 2, 2), T_("V2", nextUp(1.6), 1), T_("V1", 1, 1)] }), "M4").held === false);
    ok("M5 at its edge: (V1) 1.3 ms holds, a double up misses", row(mkR({ timing: [T_("V7", 2, 2), T_("V2", 1, 1), T_("V1", 1.3, 1)] }), "M5").held === true && row(mkR({ timing: [T_("V7", 2, 2), T_("V2", 1, 1), T_("V1", nextUp(1.3), 1)] }), "M5").held === false);
    ok("M6 at its edge: (V1)'s p90 equal to (V7)'s holds, a double above misses; it reads p90", row(mkR({ timing: [T_("V7", 2, 2), T_("V2", 1, 1), T_("V1", 9, 2)] }), "M6").held === true && row(mkR({ timing: [T_("V7", 2, 2), T_("V2", 1, 1), T_("V1", 1, nextUp(2))] }), "M6").held === false);
    const L = OT.formatReport(mkR());
    ok("the report: `----` lines; adapter, six scenes; the calls and buffers counted; each way's median and p90; the correctness; the hazard line; the six forecasts last", L.every((l) => l.startsWith("  ----  ")) && /six targets, six scenes/.test(L[0]) && /V7 7 submit calls carrying 7 command buffers; V2 2 submit calls carrying 7 command buffers; V1 1 submit calls carrying 7/.test(L[1]) && /\(V7\) 7 SUBMIT CALLS A FRAME: median 1\.75/.test(L[2]) && /\(V1\) 1 SUBMIT CALL A FRAME: median 0\.95/.test(L[4]) && L.some((l) => /the hazard, made on purpose .*frame 0 DIFFERS from V7/.test(l)) && eq(L.slice(-6).map((l) => (l.match(/FORECAST (M\d): /) || [])[1]), ["M1", "M2", "M3", "M4", "M5", "M6"]));
}

// ============================================================================================================================================
sec("6. THE COMMAND, through a scripted page runner, and as a child process");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen) => async (o) => { seen.push(o); const r = mkR(); delete r.adapter; delete r.software; return { ok: true, adapter: { vendor: "google", architecture: "swiftshader" }, software: true, pageErrors: [], result: { r, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run exits 0, prints the report then one ONE_JSON line, writes --out as the same object; the page gets the options, ring and axes, and the hardware launch arguments", (await X.main(["--size", "64", "--hardware", "--out", "o"], a.io)) === 0 && /^ONE_JSON /.test(a.o.out.at(-1)) && eq(JSON.parse(a.o.file[1]), JSON.parse(a.o.out.at(-1).slice(9))) && eq(seen[0].args, { size: 64, reps: 30, warmup: 3, frames: 6, advance: 1.5, ring: 2, axes: [1] }) && eq(seen[0].launchArgs, ["--hw"]));
    const swOf = async (sw) => { const c = io({ runPage: async () => { const r = await good([])({}); if (sw === undefined) delete r.software; else r.software = sw; return r; }, axes: () => [] }); await X.main(["--json"], c.io); return JSON.parse(c.o.out[0].slice(9)).software; };
    ok("software: true when the harness says true or nothing, false only when it says false", (await swOf(true)) === true && (await swOf(undefined)) === true && (await swOf(false)) === false);
    const cases = [[async () => ({ skipped: true, reason: "none" }), /no WebGPU page here: none/], [async () => ({ ok: false, error: "boom" }), /the one-submit frame did not run: boom/], [async () => ({ ok: true, result: { r: {}, errs: ["lost"] } }), /the device reported errors: lost/]];
    const res = []; for (const [rp, re] of cases) { const c = io({ runPage: rp, axes: () => [] }); res.push((await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0); }
    ok("exit 3 on no browser, a failed page, a device error; exit 2 on a bad option; exit 1 on a failed --out write after the ONE_JSON line", res.every(Boolean) && (await X.main(["--frames", "1"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2 && await (async () => { const c = io({ runPage: good([]), axes: () => [] }); c.io.writeFile = () => { throw new Error("disk full"); }; return (await X.main(["--out", "x"], c.io)) === 1 && /^ONE_JSON /.test(c.o.out.at(-1)); })());
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real page and section 7 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "2", "--warmup", "1", "--frames", "3", "--json"]), jc = JSON.parse((rc.stdout.match(/^ONE_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real page (size 32, a flight of 3) exits 0 with a ONE_JSON line", rc.status === 0 && !!jc, rc.stderr.slice(0, 200));
        if (jc) {
            ok("in that page gfx/device.js's DEFER works: the device's own queue saw 7, 2 and 1 submit calls, each way carrying 7 command buffers", eq(jc.counted, { V7: { calls: 7, cbs: 7 }, V2: { calls: 2, cbs: 7 }, V1: { calls: 1, cbs: 7 } }), JSON.stringify(jc.counted));
            ok("and with six scenes V2 and V1 give V7's words in every frame", jc.correctness.every((c) => c.frames.length === 3 && c.frames.every(Boolean)));
            ok("THE HAZARD IS REAL: with ONE scene for all six deferred faces the frame differs from V7 in every frame (which is what makes the row above a test of the six scenes)", jc.hazard.length === 3 && jc.hazard.every(Boolean));
            ok("every way was timed twice (finite), no page error", jc.timing.every((t) => t.n === 2 && Number.isFinite(t.median)) && jc.pageErrors.length === 0);
            ok("THE BALL MOVES (added after the sweep, F1): frame 0 drawn with the last frame's bodies differs from frame 0 -- the six scenes read the one records buffer setScene writes", jc.ballMoves === true);
        }
    }
}

    // ADDED AFTER THE SWEEP (D3: gfx/device.js letting `defer` through with a read was green: its WebGPU side runs only in a page, and no page asked). A page of its own: the refusals, and what a deferred frame does.
    if (!browserWhy) try {
        const pr = await H.runInEngineOrigin({ engineRoot: ENG, timeoutMs: 120000, args: {}, script: `async () => {
            const { requestDevice } = await import("/gfx/device.js");
            const cv = document.createElement("canvas"); cv.width = 8; cv.height = 8;
            const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true });
            const q = dev.gpu.queue, real = q.submit.bind(q); let calls = 0; q.submit = (x) => { calls++; return real(x); };
            const t = dev.texture({ render: true, width: 8, height: 8 }), out = {};
            const msg = (f) => { try { f(); return "no error"; } catch (e) { return String(e.message); } };
            out.read = msg(() => dev.frame(({ pass }) => pass.clear([0, 0, 0, 1]), { target: t, defer: [], read: true }));
            out.notArray = msg(() => dev.frame(({ pass }) => pass.clear([0, 0, 0, 1]), { target: t, defer: "x" }));
            const list = [], c0 = calls; dev.frame(({ pass }) => pass.clear([0, 0, 0, 1]), { target: t, defer: list }); out.deferredCalls = calls - c0; out.pushed = list.length;
            const c1 = calls; q.submit(list); out.submittedCalls = calls - c1;
            const c2 = calls; dev.frame(({ pass }) => pass.clear([0, 0, 0, 1]), { target: t }); out.plainCalls = calls - c2;
            dev.destroy(); return out; }` });
        const o = pr.result || {};
        ok("in a page, gfx/device.js's frame({ defer }): refused with read and with a non-array, by name; a deferred frame pushes ONE command buffer and submits nothing; submitting the list is one call; a plain frame still submits once", pr.ok && /frame\(\{ defer \}\) is refused with read/.test(o.read || "") && /takes an array the command buffer is pushed onto/.test(o.notArray || "") && o.deferredCalls === 0 && o.pushed === 1 && o.submittedCalls === 1 && o.plainCalls === 1, JSON.stringify(o).slice(0, 300));
    } catch (e) { ok("the defer probe page ran", false, String(e && e.message).slice(0, 200)); }

// ============================================================================================================================================
sec("7. THE REGISTERED EXPERIMENT (size 256, 7, 2 and 1 submit calls a frame, one frame in flight; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runOneSubmitFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runOneSubmitFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran in a page and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean", `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 1515 axes, a ring of 2, a flight of 6, each way 30 timed frames, the hazard probed in all 6 frames", r.size === 256 && r.n === 1515 && r.ring === 2 && r.frames === 6 && r.timing.length === 3 && r.timing.every((t) => t.n === 30) && r.correctness.every((c) => c.frames.length === 6) && r.hazard.length === 6);
    ok("every time finite, min <= median <= p90 <= max; no page error", r.timing.every((t) => [t.min, t.median, t.p90, t.max].every(Number.isFinite) && t.min <= t.median && t.median <= t.p90 && t.p90 <= t.max) && r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 23 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of OT.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", OT.forecastRows(r).every((x) => (r.software && /^M[3-6]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("8. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast M7: ${secs <= 120 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 120 s (the section 8 line is the last the gate prints before its verdict)`);
    ok("M7 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
// ADDED BEFORE THE BRANCH SHIPS (graveyard: a command nothing imports is an analysis record when it holds its registration), 2026-12-14.
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, the command's own header names the same section and commit, and it is frozen",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\b" + id + "\\b").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && fs.readFileSync(path.join(ENG, "tools/ship/flyOneSubmit.mjs"), "utf8").split("\n")[0].includes("section " + R.section), R.forecasts.filter((id) => !new RegExp("\\b" + id + "\\b").test(body)).join(" ") || "all present"); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
