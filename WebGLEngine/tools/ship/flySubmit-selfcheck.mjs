// WebGLEngine/tools/ship/flySubmit-selfcheck.mjs -- THE GATE OF brain/flyLumaBatch.mjs, brain/flySubmitTiming.mjs, tools/ship/flySubmit.mjs and flyPageGather's submit({ prelude }) (registered first:
// brain/FLY_ENGINE_VIEW_WIP.md section 22, committed at 3eb927f3d before any of them existed).
//
//   node tools/ship/flySubmit-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text); the batched luminance pass on node-webgpu with real textures (its six faces against six runs of the single-target pass, word for
// word; one submit; the caller's buffer written; its refusals); the gather's prelude (one submit carrying both, the prelude's passes first); the three ways on scripted pieces (the order of every call, the target
// each face is drawn into, the submit counter); the loop and the measurement against a fake handle; the forecasts L1 to L6 at their edges and NOT READ where they must be; the report; the command through a scripted
// page runner; and, where a browser with WebGPU exists, a small real page (booleans and counts only) and THE REGISTERED EXPERIMENT, printed, never asserted. L7 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command once at --size 32 --reps 2 --warmup 1 --frames 3
// --json and printed only: software true, the submits counted 13, 8 and 7, V8 and V7 the same as V13 in every frame, each way timed twice with a finite median. No time was read.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 19 one-spot mutants (flyLumaBatch B1-B5, flyPageGather's prelude P1-P2, flySubmitTiming W1-W10, flySubmit X1-X2), the whole gate on each, every red counted
// (52 rows): ALL 19 red by name, none green, no crash -- B1 2, B2 2, B3 2, B4 5, B5 1, P1 3, P2 1, W1 2, W2 3, W3 3, W4 2, W5 1, W6 1, W7 6, W8 1, W9 1, W10 1, X1 3, X2 1. No row was added.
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
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flySubmit.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flySubmit.mjs");
const ST = await import("../../brain/flySubmitTiming.mjs");
const LB = await import("../../brain/flyLumaBatch.mjs");
const LP = await import("../../brain/flyLumaPass.mjs");
const PG = await import("../../brain/flyPageGather.mjs");
const MF = await import("../../brain/flyMovingField.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const G = await import("../../brain/flyGatherWgsl.mjs");
const H = await import("./webgpuHarness.mjs");
const B = await import("./flyGatherBench.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flySubmit-selfcheck.mjs"), secRows = []; let secName = "(setup)";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); secRows.push([secName, Math.round(t - tLast) / 1000]); secName = s; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };
const rejectsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const throwsWith = (f, re) => { try { f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "flySubmit-"));
process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true }));
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const same = (a, b) => a.length === b.length && Array.from(a).every((v, k) => Object.is(v, b[k]));
const nextUp = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); let b = d.getBigUint64(0); b += x >= 0 ? 1n : -1n; d.setBigUint64(0, b); return d.getFloat64(0); };

// ============================================================================================================================================
sec("1. THE CONSTANTS, THE OPTIONS AND THE PAGE'S SCRIPT");
ok("register 22's configuration: size 256, 30 timed and 3 warm-up frames, a flight of 6, a ring of 2", eq(ST.SUBMIT_REGISTERED, { size: 256, reps: 30, warmup: 3, frames: 6, advance: 1.5, ring: 2 }) && Object.isFrozen(ST.SUBMIT_REGISTERED));
ok("register 22's thresholds 0.75, 0.85, 2.0 ms; the ways V13, V8, V7 claiming 13, 8 and 7 submits", eq(ST.SUBMIT_THRESHOLDS, { sevenOverThirteen: 0.75, eightOverThirteen: 0.85, sevenMs: 2.0 }) && eq(ST.WAYS, ["V13", "V8", "V7"]) && eq(ST.CLAIMED_SUBMITS, { V13: 13, V8: 8, V7: 7 }));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration; every option read", eq(R({}).opts, { size: 256, reps: 30, warmup: 3, frames: 6, hardware: false, json: false, out: null }) && eq(R({ "--size": "64", "--reps": "2", "--warmup": "1", "--frames": "2", "--out": "o" }, ["--json", "--hardware"]).opts, { size: 64, reps: 2, warmup: 1, frames: 2, hardware: true, json: true, out: "o" }));
    ok("refusals by name: size 7, reps 0, warm-up 0, frames 1 and 61", [[{ "--size": "7" }, /--size 7/], [{ "--reps": "0" }, /--reps 0/], [{ "--warmup": "0" }, /--warmup 0/], [{ "--frames": "1" }, /--frames 1/], [{ "--frames": "61" }, /--frames 61/]].every(([v, re]) => { const r = R(v); return !r.ok && re.test(r.message); }));
    ok("submitArgs: the registered advance and ring, the rest handed through", eq(X.submitArgs({ size: 1, reps: 2, warmup: 3, frames: 4, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, advance: 1.5, ring: 2, axes: [9] }));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyLumaBatch.mjs")', 'import("/brain/flySubmitTiming.mjs")', "const q = dev.gpu.queue, realSubmit = q.submit.bind(q); let submitted = 0; q.submit = (x) => { submitted++; return realSubmit(x); };",
        "[0, 1, 2, 3, 4, 5].map(() => dev.texture({ render: true, width: a.size, height: a.size }))", "LB.createLumaBatch({ gpu: dev.gpu, targets, size: a.size, buffer: pass.buffer })", "PG.createPageGather({ gpu: dev.gpu, lumaBuffer: pass.buffer, size: a.size, axes, P: flight[0].P, ring: a.ring })",
        "submits: () => submitted", "ST.runSubmit(h, { size: a.size, reps: a.reps, warmup: a.warmup })", "batch.destroy()", "gather.destroy()", "dev.destroy()", 'addEventListener("uncapturederror"'];
    ok("the page's script (as TEXT): the submit counter on the device's own queue, six targets, the batch writing the pass's buffer, the gather on that buffer with the ring, everything destroyed", needs.every((x) => S.includes(x)), needs.filter((x) => !S.includes(x)).join(" | "));
}

// ============================================================================================================================================
// ADDED BEFORE THE BRANCH SHIPS (definitionGates: an export no gate named), 2026-12-14 -- the row exercises the symbol it names.
{ const { parseArgs } = await import("./cliArgs.mjs"), sp = X.SUBMIT_SPEC, p = parseArgs(["--sise", "64"], sp), g = parseArgs(["--size", "64", "--json"], sp);
  ok("SUBMIT_SPEC: exactly the options --frames --out --reps --size --warmup and the flags --hardware and --json, frozen; parseArgs reads --size 64 (as a number) and --json through it, and refuses a misspelt option with the nearest named", Object.isFrozen(sp) && Object.keys(sp.values).sort().join(" ") === "--frames --out --reps --size --warmup" && [...sp.flags].sort().join(" ") === "--hardware --json" && g.errors.length === 0 && g.values["--size"] === 64 && g.flags.has("--json") && /did you mean --size/.test(p.errors.join("|"))); }

sec("2. THE BATCHED LUMINANCE PASS AND THE GATHER'S PRELUDE, on node-webgpu with real compute");
{
    const OD = await B.openDevice({});
    if (OD.skipped) say("no node-webgpu device on this machine (" + OD.reason + "): this section is skipped; every other section ran");
    else try {
        const { dev, U: NU, M: NM } = OD, N = 16;
        // six textures, each a different pattern (face f's texel (i, j) = ((i + 3f) mod 16, (j * 5 + f) mod 16, (i * j + f) mod 16) / 16)
        const texs = [0, 1, 2, 3, 4, 5].map((f) => {
            const t = dev.createTexture({ size: [N, N], format: "rgba8unorm", usage: 0x04 | 0x02 | 0x10 }), px = new Uint8Array(N * N * 4);
            for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = 4 * (j * N + i); px[o] = 16 * ((i + 3 * f) % 16); px[o + 1] = 16 * ((j * 5 + f) % 16); px[o + 2] = 16 * ((i * j + f) % 16); px[o + 3] = 255; }
            dev.queue.writeTexture({ texture: t }, px, { bytesPerRow: N * 4 }, [N, N]); return { gpu: t, view: t.createView() };
        });
        // the single-target pass, once per face, each on its own texture, all writing one buffer (the pass made on texture 0 owns the buffer; a pass per texture writes its own; their faces are gathered by face)
        const singles = []; for (let f = 0; f < 6; f++) singles.push(await LP.createLumaPass({ gpu: dev, target: texs[f], size: N, U: NU, M: NM }));
        for (let f = 0; f < 6; f++) singles[f].run(f);
        const want = new Float32Array(LP.lumaWords(N)); for (let f = 0; f < 6; f++) { const all = await singles[f].readBack(); want.set(all.subarray(f * N * N, (f + 1) * N * N), f * N * N); }
        let subs = 0; const qp = new Proxy(dev.queue, { get(t, p) { if (p === "submit") return (x) => { subs++; return t.submit(x); }; const v = t[p]; return typeof v === "function" ? v.bind(t) : v; } });
        const cdev = new Proxy(dev, { get(t, p) { if (p === "queue") return qp; const v = t[p]; return typeof v === "function" ? v.bind(t) : v; } });
        const batch = await LB.createLumaBatch({ gpu: cdev, targets: texs, size: N, U: NU, M: NM });
        subs = 0; batch.run(); const runSubs = subs;
        const got = await (async () => { const st = dev.createBuffer({ size: batch.words * 4, usage: NU.MAP_READ | NU.COPY_DST }), e = dev.createCommandEncoder(); e.copyBufferToBuffer(batch.buffer, 0, st, 0, batch.words * 4); dev.queue.submit([e.finish()]); await st.mapAsync(NM.READ); const o = new Float32Array(st.getMappedRange().slice(0)); st.unmap(); st.destroy(); return o; })();
        ok("the batch's six faces are the single-target pass's six faces, word for word (each face read from its own texture; the six patterns differ)", same(got, want) && !same(want.subarray(0, N * N), want.subarray(N * N, 2 * N * N)) && batch.words === 6 * N * N);
        ok("run() is ONE submit for all six faces", runSubs === 1, String(runSubs));
        const ext = dev.createBuffer({ size: 4 * 6 * N * N, usage: NU.STORAGE | NU.COPY_SRC | NU.COPY_DST }), b2 = await LB.createLumaBatch({ gpu: dev, targets: texs, size: N, buffer: ext, U: NU, M: NM });
        ok("with a buffer handed in, the batch writes THAT buffer (it is the batch's buffer)", b2.buffer === ext);
        const encLog = []; b2.encode({ beginComputePass() { encLog.push("pass"); return { setPipeline() { encLog.push("pipe"); }, setBindGroup(i, g) { encLog.push("bind"); }, dispatchWorkgroups(x, y) { encLog.push(`d${x}x${y}`); }, end() { encLog.push("end"); } }; } });
        ok("encode(enc): six compute passes into the CALLER's encoder, each pipeline, bind group, the luminance pass's dispatch (2 x 2 for 16), end; no submit", encLog.join(",") === Array(6).fill("pass,pipe,bind,d2x2,end").join(","));
        ok("refusals by name: not six targets, a target without a view, a bad size, a buffer too small", await rejectsWith(() => LB.createLumaBatch({ gpu: dev, targets: texs.slice(0, 5), size: N, U: NU, M: NM }), /six targets, one per face \(5 given\)/) && await rejectsWith(() => LB.createLumaBatch({ gpu: dev, targets: [...texs.slice(0, 5), {}], size: N, U: NU, M: NM }), /target 5 needs a view/)
            && await rejectsWith(() => LB.createLumaBatch({ gpu: dev, targets: texs, size: 0, U: NU, M: NM }), /size 0/) && await rejectsWith(() => LB.createLumaBatch({ gpu: dev, targets: texs, size: N, buffer: dev.createBuffer({ size: 16, usage: NU.STORAGE }), U: NU, M: NM }), /holds 16 bytes; six faces of 16 x 16 need 6144/));
        let destroyed = 0; const fakeBuf = { size: 1e6, destroy() { destroyed++; } }; const b3 = await LB.createLumaBatch({ gpu: dev, targets: texs, size: N, buffer: dev.createBuffer({ size: 4 * 6 * N * N, usage: NU.STORAGE }), U: NU, M: NM });
        ok("destroy() leaves a buffer it was handed alone", holds(() => { const real = b3.buffer; let gone = false; const d0 = real.destroy.bind(real); real.destroy = () => { gone = true; d0(); }; b3.destroy(); return gone === false; }) && destroyed === 0 && fakeBuf.size > 0);
        // the gather's prelude
        const cube = B.noiseCube(N), axes = B.benchAxes(), P0 = V.makePose({}), lum = dev.createBuffer({ size: 4 * 6 * N * N, usage: NU.STORAGE | NU.COPY_DST | NU.COPY_SRC });
        dev.queue.writeBuffer(lum, 0, G.packLuma(cube));
        const g = await PG.createPageGather({ gpu: cdev, lumaBuffer: lum, size: N, axes, P: P0, settings: { width: 128, height: 64, ss: 2 }, ring: 2, U: NU, M: NM }), ref = await g.frame();
        subs = 0; const order = []; const t = await g.submit({ prelude: (enc) => { order.push("prelude"); const p = enc.beginComputePass(); p.end(); } }); const preSubs = subs; const w = await g.collect(t);
        ok("submit({ prelude }): the prelude runs on the gather's OWN encoder, the whole goes in ONE submit, and the answer is frame()'s", order.join() === "prelude" && preSubs === 1 && same(w, ref), `submits ${preSubs}`);
        // the prelude comes FIRST: a prelude that overwrites the luminance with zeros makes the gather read zeros
        const tz = await g.submit({ prelude: (enc) => enc.clearBuffer(lum) }), wz = await g.collect(tz), uz = g.unpack(wz);
        ok("the prelude's work comes BEFORE the gather's passes: a prelude that clears the luminance buffer gives an all-zero picture", uz.values.every((x) => x === 0) && !same(wz, ref));
        ok("submit with a prelude that is not a function is refused by name, before anything is submitted", await (async () => { subs = 0; const r = await rejectsWith(() => g.submit({ prelude: 5 }), /prelude must be a function of the encoder/); return r && subs === 0 && g.pending() === 0; })());
        g.destroy(); batch.destroy(); b2.destroy(); for (const s of singles) s.destroy();
    } catch (e) { ok("the device section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ")); }
}

// ============================================================================================================================================
sec("3. THE THREE WAYS, on scripted pieces");
{
    const log = [], fl = MF.motionFlight({ frames: 3 }); let serial = 0, subs = 0;
    const field = { scene: { frame(o) { log.push(["draw", o.target, o.eye, o.viewProj[2]]); subs++; } }, setScene(s) { log.push(["scene", s]); } };
    const buffer = { id: "LUMA" }, pass = { buffer, run(f) { log.push(["luma", f]); subs++; } };
    const batch = { buffer, run() { log.push(["batchRun"]); subs++; }, encode(enc) { log.push(["batchEncode", enc]); } };
    const gather = { n: 2, ring: 2, setPose(P) { log.push(["pose", P]); }, async submit(o) { log.push(["submit", o && o.prelude ? "prelude" : "none"]); if (o && o.prelude) o.prelude("ENC"); subs++; return { serial: serial++ }; }, async collect(t) { log.push(["collect", t.serial]); return Float32Array.from([t.serial]); }, unpack: () => ({}) };
    const targets = ["T0", "T1", "T2", "T3", "T4", "T5"];
    const env = { field, pass, batch, gather, flight: fl, target: "ONE", targets, near: 1, far: 2, background: [0, 0, 0, 1], faceViewProj: (eye, f) => ["vp", eye, f], submits: () => subs, now: () => 0 };
    ok("makeSubmitHandle refuses: an empty flight, not six targets, a batch writing another buffer, a ring below 2, no submit counter", throwsWith(() => ST.makeSubmitHandle({ ...env, flight: [] }), /at least one frame/) && throwsWith(() => ST.makeSubmitHandle({ ...env, targets: targets.slice(1) }), /six targets/) && throwsWith(() => ST.makeSubmitHandle({ ...env, batch: { ...batch, buffer: {} } }), /the batch must write the single-target pass's buffer/) && throwsWith(() => ST.makeSubmitHandle({ ...env, gather: { ...gather, ring: 1 } }), /ring is 1/) && throwsWith(() => ST.makeSubmitHandle({ ...env, submits: null }), /submits\(\) counts/));
    const h = ST.makeSubmitHandle(env);
    const k = (x) => log.map((e) => e[0]).join(",");
    log.length = 0; await h.submitWay("V13", 1);
    ok("V13: frame k's scene, then six times draw a face INTO THE ONE TARGET and run its luminance pass, then pose k, then the gather's plain submit", k() === "scene," + "draw,luma,".repeat(6) + "pose,submit" && log.filter((e) => e[0] === "draw").every((e, f) => e[1] === "ONE" && e[2] === fl[1].eye && e[3] === f) && log.find((e) => e[0] === "submit")[1] === "none" && log.find((e) => e[0] === "pose")[1] === fl[1].P);
    log.length = 0; await h.submitWay("V8", 2);
    ok("V8: frame k's scene, six draws, face f INTO TARGET f, then the batch's own submit, then pose k, then the gather's plain submit", k() === "scene," + "draw,".repeat(6) + "batchRun,pose,submit" && log.filter((e) => e[0] === "draw").every((e, f) => e[1] === targets[f] && e[3] === f) && log.find((e) => e[0] === "submit")[1] === "none");
    log.length = 0; await h.submitWay("V7", 0);
    ok("V7: frame k's scene, six draws into the six targets, pose k, then the gather's submit WITH a prelude that encodes the batch into the gather's encoder (the batch is not submitted alone)", k() === "scene," + "draw,".repeat(6) + "pose,submit,batchEncode" && log.find((e) => e[0] === "submit")[1] === "prelude" && log.find((e) => e[0] === "batchEncode")[1] === "ENC" && !log.some((e) => e[0] === "batchRun"));
    ok("countWay: the device's submits across one frame made that way, by the counter (the scripted pieces count a draw, a luminance run, a batch run and a gather submit as one each: 13, 8 and 7)", (await h.countWay("V13")) === 13 && (await h.countWay("V8")) === 8 && (await h.countWay("V7")) === 7);
    ok("an unknown way is refused by name", await rejectsWith(() => h.submitWay("V9", 0), /way V9 -- one of V13, V8, V7/) && await rejectsWith(() => ST.timeWay(h, "V9"), /timeWay: way V9/));
    log.length = 0; const raw = await h.rawWay("V8", 1);
    ok("rawWay: the frame made that way, submitted and collected at once (no unpack): its raw words", k() === "scene," + "draw,".repeat(6) + "batchRun,pose,submit,collect" && raw.length === 1);
}

// ============================================================================================================================================
sec("4. THE LOOP AND THE MEASUREMENT, against a fake handle (its clock moves 1 ms per reading)");
const fakeHandle = ({ F = 3, wordsOf = (w, k) => Float32Array.from([k, 0.5]), counts = { V13: 13, V8: 8, V7: 7 } } = {}) => {
    let t = 0, s = 0; const log = [];
    return { log, F, n: 2, ring: 2, now: () => t++,
        async submitWay(w, k) { log.push(w + ":" + k); return { s: s++, w, k }; }, async collectOne(tk) { log.push("C" + tk.k); return wordsOf(tk.w, tk.k); },
        async rawWay(w, k) { log.push("R" + w + k); return wordsOf(w, k); }, async countWay(w) { log.push("N" + w); return counts[w]; }, async flush(tk) { log.push("F" + (tk ? tk.k : "-")); return tk ? wordsOf(tk.w, tk.k) : null; } };
};
{
    const h = fakeHandle(), s = await ST.timeWay(h, "V7", { reps: 3, warmup: 1 });
    ok("timeWay: one frame in flight -- submit frame i mod F made that way, then collect the one before; the last flushed after the loop; each step 1 ms; the tail summary", eq(h.log, ["V7:0", "V7:1", "C0", "V7:2", "C1", "V7:0", "C2", "F0"]) && s.n === 3 && s.median === 1 && s.p90 === 1);
    const hx = fakeHandle(); hx.submitWay = async (w, k) => { hx.log.push(w + ":" + k); if (k === 2) throw new Error("the submit failed (a test)"); return { s: k, w, k }; };
    ok("a step that throws flushes the ticket before it, and the error comes out", await rejectsWith(() => ST.timeWay(hx, "V13", { reps: 3, warmup: 0 }), /the submit failed \(a test\)/) && hx.log.at(-1) === "F1");
    ok("refusals: reps 0, a fractional warm-up", await rejectsWith(() => ST.timeWay(fakeHandle(), "V13", { reps: 0 }), /timeWay: reps 0/) && await rejectsWith(() => ST.runSubmit(fakeHandle(), { warmup: 0.5 }), /runSubmit: warmup 0.5/));
    const hr = fakeHandle(), r = await ST.runSubmit(hr, { size: 64, reps: 1, warmup: 1 });
    ok("runSubmit: the submits counted (V13, V8, V7), then the flight made each way (all of V13's frames, then V8's, then V7's), then each way timed, in that order", hr.log.slice(0, 12).join() === "NV13,NV8,NV7,RV130,RV131,RV132,RV80,RV81,RV82,RV70,RV71,RV72" && r.timing.map((x) => x.way).join() === "V13,V8,V7" && eq(r.counted, { V13: 13, V8: 8, V7: 7 }) && r.size === 64 && r.ring === 2 && r.frames === 3);
    ok("the correctness: V8 and V7 against V13, frame by frame, word for word: all the same here", eq(r.correctness, [{ way: "V8", frames: [true, true, true] }, { way: "V7", frames: [true, true, true] }]));
    const r2 = await ST.runSubmit(fakeHandle({ wordsOf: (w, k) => Float32Array.from([k, w === "V7" && k === 1 ? 0.25 : 0.5]) }), { reps: 1, warmup: 1 });
    ok("a way that differs in one word of one frame reads as different in that frame only", eq(r2.correctness[1], { way: "V7", frames: [true, false, true] }) && r2.correctness[0].frames.every(Boolean));
}

// ============================================================================================================================================
sec("5. THE FORECASTS AND THE REPORT");
const T_ = (way, median, p90) => ({ way, n: 30, median, p90, min: median / 2, max: p90 * 2 });
const mkR = (o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, ring: 2, n: 1515, frames: 6, reps: 30, warmup: 3, counted: { V13: 13, V8: 8, V7: 7 }, correctness: [{ way: "V8", frames: Array(6).fill(true) }, { way: "V7", frames: Array(6).fill(true) }], timing: [T_("V13", 2.5, 3), T_("V8", 1.6, 2), T_("V7", 1.4, 1.8)], ...o });
const row = (r, id) => ST.forecastRows(r).find((x) => x.id === id);
const withT = (w, m, p) => mkR({ timing: mkR().timing.map((t) => (t.way === w ? T_(w, m, p) : t)) });
{
    const rows = ST.forecastRows(mkR());
    ok("six rows L1 to L6; graded on this hardware fixture", eq(rows.map((x) => x.id), ["L1", "L2", "L3", "L4", "L5", "L6"]) && rows.every((x) => typeof x.held === "boolean"));
    ok("on software (or no flag) L3 to L6 NOT READ; L1 and L2 graded", [true, undefined].every((sw) => { const r = ST.forecastRows(mkR({ software: sw })); return r.filter((x) => /^L[3-6]$/.test(x.id)).every((x) => x.held === null && /software/.test(x.detail)) && r.filter((x) => /^L[12]$/.test(x.id)).every((x) => x.held === true); }));
    ok("L1: all the same holds; one frame of V7 different misses; a way missing or with no frames misses", row(mkR(), "L1").held === true && row(mkR({ correctness: [{ way: "V8", frames: Array(6).fill(true) }, { way: "V7", frames: [true, true, false, true, true, true] }] }), "L1").held === false && row(mkR({ correctness: [{ way: "V8", frames: Array(6).fill(true) }] }), "L1").held === false && row(mkR({ correctness: [{ way: "V8", frames: [] }, { way: "V7", frames: [true] }] }), "L1").held === false);
    ok("L2: 13, 8, 7 holds; any other count for any way misses", row(mkR(), "L2").held === true && [{ V13: 12, V8: 8, V7: 7 }, { V13: 13, V8: 7, V7: 7 }, { V13: 13, V8: 8, V7: 8 }].every((c) => row(mkR({ counted: c }), "L2").held === false));
    ok("L3 at its edge: (V7) exactly 0.75 x (V13) holds, the next double up misses", row(mkR({ timing: [T_("V13", 4, 5), T_("V8", 3, 4), T_("V7", 3, 4)] }), "L3").held === true && row(mkR({ timing: [T_("V13", 4, 5), T_("V8", 3, 4), T_("V7", nextUp(3), 4)] }), "L3").held === false);
    ok("L4 at its edge: (V8) exactly 0.85 x (V13) holds, the next double up misses", row(mkR({ timing: [T_("V13", 2, 5), T_("V8", 0.85 * 2, 4), T_("V7", 1, 4)] }), "L4").held === true && row(mkR({ timing: [T_("V13", 2, 5), T_("V8", nextUp(0.85 * 2), 4), T_("V7", 1, 4)] }), "L4").held === false);
    ok("L5 at its edge: (V7) 2.0 ms holds, the next double up misses", row(withT("V7", 2, 3), "L5").held === true && row(withT("V7", nextUp(2), 3), "L5").held === false);
    ok("L6 at its edge: (V7)'s p90 equal to (V13)'s holds, a double above misses; it reads p90, not the median", row(withT("V7", 100, 3), "L6").held === true && row(withT("V7", 1, nextUp(3)), "L6").held === false);
    ok("a way not timed makes the rows that need it NOT READ, saying which", holds(() => { const r = mkR({ timing: [T_("V13", 2.5, 3), T_("V8", 1.6, 2)] }); return row(r, "L3").held === null && /V7 not timed/.test(row(r, "L3").detail) && typeof row(r, "L4").held === "boolean"; }));
    const L = ST.formatReport(mkR());
    ok("the report: `----` lines; the adapter and ring; the submits counted; each way's median, p90, min, max; the correctness per way; the six forecasts last", L.every((l) => l.startsWith("  ----  ")) && /adapter: nvidia pascal \(hardware\); size 256, 1515 axes, the gather's ring 2 \(one frame in flight\)/.test(L[0]) && /submits counted in one unpipelined frame: V13 13, V8 8, V7 7/.test(L[1]) && /\(V13\) 13 SUBMITS A FRAME: median 2\.50, 90th percentile 3\.00/.test(L[2]) && /\(V7\) 7 SUBMITS A FRAME: median 1\.40/.test(L[4]) && /correctness, V8 against V13: frame 0 the same/.test(L[5]) && eq(L.slice(-6).map((l) => (l.match(/FORECAST (L\d): /) || [])[1]), ["L1", "L2", "L3", "L4", "L5", "L6"]));
    ok("the report names a frame that differs", /frame 2 DIFFERS/.test(ST.formatReport(mkR({ correctness: [{ way: "V8", frames: [true, true, false] }, { way: "V7", frames: [true, true, true] }] })).join("\n")));
}

// ============================================================================================================================================
sec("6. THE COMMAND, through a scripted page runner, and as a child process");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen) => async (o) => { seen.push(o); const r = mkR(); delete r.adapter; delete r.software; return { ok: true, adapter: { vendor: "google", architecture: "swiftshader" }, software: true, pageErrors: [], result: { r, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run exits 0, prints the report then one SUBMIT_JSON line, writes --out as the same object", (await X.main(["--size", "64", "--hardware", "--out", "o"], a.io)) === 0 && a.o.out.some((l) => /FORECAST L1: /.test(l)) && /^SUBMIT_JSON /.test(a.o.out.at(-1)) && eq(JSON.parse(a.o.file[1]), JSON.parse(a.o.out.at(-1).slice(12))));
    ok("the page is handed the options, the ring and the axes, with the hardware launch arguments when --hardware", eq(seen[0].args, { size: 64, reps: 30, warmup: 3, frames: 6, advance: 1.5, ring: 2, axes: [1] }) && seen[0].script === X.PAGE_SCRIPT && eq(seen[0].launchArgs, ["--hw"]));
    const swOf = async (sw) => { const c = io({ runPage: async () => { const r = await good([])({}); if (sw === undefined) delete r.software; else r.software = sw; return r; }, axes: () => [] }); await X.main(["--json"], c.io); return JSON.parse(c.o.out[0].slice(12)).software; };
    ok("software: true when the harness says true or nothing, false only when it says false", (await swOf(true)) === true && (await swOf(undefined)) === true && (await swOf(false)) === false);
    const cases = [[async () => ({ skipped: true, reason: "none" }), /no WebGPU page here: none/], [async () => ({ ok: false, error: "boom" }), /the submits did not run: boom/], [async () => ({ ok: true, result: { r: {}, errs: ["lost"] } }), /the device reported errors: lost/]];
    const res = []; for (const [rp, re] of cases) { const c = io({ runPage: rp, axes: () => [] }); res.push((await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0); }
    ok("exit 3 on no browser, a failed page, a device error; exit 2 on a bad option before the page is asked", res.every(Boolean) && (await X.main(["--frames", "1"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2);
    const c3 = io({ runPage: good([]), axes: () => [] }); c3.io.writeFile = () => { throw new Error("disk full"); };
    ok("a failed --out write exits 1 after the SUBMIT_JSON line", (await X.main(["--out", "x"], c3.io)) === 1 && /^SUBMIT_JSON /.test(c3.o.out.at(-1)) && c3.o.err.some((l) => /could not write --out x: disk full/.test(l)));
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real page and section 7 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "2", "--warmup", "1", "--frames", "3", "--json"]), jc = JSON.parse((rc.stdout.match(/^SUBMIT_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real page (size 32, a flight of 3) exits 0 with a SUBMIT_JSON line", rc.status === 0 && !!jc, rc.stderr.slice(0, 200));
        if (jc) {
            ok("in that page the device's own submits are 13, 8 and 7 for the three ways", eq(jc.counted, { V13: 13, V8: 8, V7: 7 }), JSON.stringify(jc.counted));
            ok("and V8 and V7 give V13's words in every frame, and every way was timed twice (finite)", jc.correctness.every((c) => c.frames.length === 3 && c.frames.every(Boolean)) && jc.timing.every((t) => t.n === 2 && Number.isFinite(t.median)) && jc.pageErrors.length === 0);
        }
    }
}

// ============================================================================================================================================
sec("7. THE REGISTERED EXPERIMENT (size 256, 13, 8 and 7 submits a frame, one frame in flight; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runSubmitFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runSubmitFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran in a page and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean", `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 1515 axes, a ring of 2, a flight of 6, each way 30 timed frames", r.size === 256 && r.n === 1515 && r.ring === 2 && r.frames === 6 && r.timing.length === 3 && r.timing.every((t) => t.n === 30) && r.correctness.every((c) => c.frames.length === 6));
    ok("every time finite, min <= median <= p90 <= max; no page error", r.timing.every((t) => [t.min, t.median, t.p90, t.max].every(Number.isFinite) && t.min <= t.median && t.median <= t.p90 && t.p90 <= t.max) && r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 22 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of ST.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", ST.forecastRows(r).every((x) => (r.software && /^L[3-6]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("8. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast L7: ${secs <= 120 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 120 s (the section 8 line is the last the gate prints before its verdict)`);
    ok("L7 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
// ADDED BEFORE THE BRANCH SHIPS (graveyard: a command nothing imports is an analysis record when it holds its registration), 2026-12-14.
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, the command's own header names the same section and commit, and it is frozen",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\b" + id + "\\b").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && fs.readFileSync(path.join(ENG, "tools/ship/flySubmit.mjs"), "utf8").split("\n")[0].includes("section " + R.section), R.forecasts.filter((id) => !new RegExp("\\b" + id + "\\b").test(body)).join(" ") || "all present"); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
