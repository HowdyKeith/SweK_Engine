// WebGLEngine/tools/ship/flyApart-selfcheck.mjs -- THE GATE OF brain/flyApartTiming.mjs, tools/ship/flyApart.mjs, flyPageGather.encodeParts and flyPassClock.readStamps (registered first:
// brain/FLY_ENGINE_VIEW_WIP.md section 26, committed at 85d3fb9b8 before any of them existed).
//
//   node tools/ship/flyApart-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text); encodeParts on node-webgpu (the parts make frame()'s words; its refusals); readStamps on a scripted device (node-webgpu here has no
// timestamp-query); the seven lone trips and (L) on scripted pieces (what is written, what is encoded, what is submitted, what is awaited, where the page's clock is read); the measurement against a fake handle;
// the forecasts Q1 to Q7 at their edges; the report; the command through a scripted page runner; and, where a browser with WebGPU exists, a small real page (booleans only) and THE REGISTERED EXPERIMENT,
// printed. Q8 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command at --size 32 --reps 2 --warmup 1 --frames 3 --json
// and printed only: software true; (A) the same as frame() in all three frames; (L)'s stamps in order; every way timed twice and every median finite. No time.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 21 one-spot mutants (flyPageGather E1-E4, flyPassClock S1-S4, flyApartTiming A1-A12, flyApart X1), the whole gate on each: 19 red by name -- E2 4, E3 1,
// E4 1, S1 1, S2 7, S3 1, S4 2, A1 1, A2 1, A3 1, A4 1, A5 3, A6 1, A7 1, A9 1, A10 5, A11 1, A12 1, X1 1 -- and TWO GREEN, each a finding, fixed and re-run:
//   - E1 (encodeParts running the panorama when it was not asked for): an extra panorama changes no word. A row now counts the compute passes each combination begins. Re-run: red.
//   - A8 ((L)'s count of three stamps removed): no row had an EXTRA stamp, what stamps left over from another trip would be. A row with four stamps now. Re-run: red.
// X1 (the page's gather built on the raw device, not the clock's) is red only by the script-text row, and is EQUIVALENT for this measurement: the parts handle opens every encoder through the clock's device itself,
// so the stamps land whichever device the gather was built on. Said so, not counted as a gap. Rows 60 -> 62.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyApart.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyApart.mjs");
const AT = await import("../../brain/flyApartTiming.mjs");
const PG = await import("../../brain/flyPageGather.mjs");
const PC = await import("../../brain/flyPassClock.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const G = await import("../../brain/flyGatherWgsl.mjs");
const H = await import("./webgpuHarness.mjs");
const B = await import("./flyGatherBench.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyApart-selfcheck.mjs"), secRows = []; let secName = "(setup)";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); secRows.push([secName, Math.round(t - tLast) / 1000]); secName = s; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const rejectsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const throwsWith = (f, re) => { try { f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const same = (a, b) => a.length === b.length && Array.from(a).every((v, k) => Object.is(v, b[k]));
const nextUp = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); let b = d.getBigUint64(0); b += x >= 0 ? 1n : -1n; d.setBigUint64(0, b); return d.getFloat64(0); };
const nextDown = (x) => -nextUp(-x);

// ============================================================================================================================================
sec("1. THE CONSTANTS, THE OPTIONS AND THE PAGE'S SCRIPT");
ok("register 26's configuration: size 256, 40 timed and 3 warm-up trips of each kind, the turning flight of 6 and 90 degrees, a ring of 2", eq(AT.APART_REGISTERED, { size: 256, reps: 40, warmup: 3, frames: 6, yawDeg: 90, ring: 2 }) && Object.isFrozen(AT.APART_REGISTERED));
ok("register 26's thresholds 0.8 (Q2), 0.8 (Q3), 1.0 ms (Q4), 0.5 (Q5), 1.5 ms (Q6), 0.6 ms (Q7); the seven ways A, B, C, P, G, K, W in that order and what each ends on", eq(AT.APART_THRESHOLDS, { noWriteOverA: 0.8, noCopyOverA: 0.8, copyMs: 1.0, passOverA: 0.5, startGapMs: 1.5, writeMs: 0.6 }) && eq(AT.APART_WAYS, ["A", "B", "C", "P", "G", "K", "W"]) && eq(AT.ENDS_ON, { A: "map", B: "map", C: "done", P: "done", G: "done", K: "map", W: "done" }) && Object.isFrozen(AT.ENDS_ON));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration; refusals by name: size 7, reps 0, frames 1", eq(R({}).opts, { size: 256, reps: 40, warmup: 3, frames: 6, hardware: false, json: false, out: null }) && [[{ "--size": "7" }, /--size 7/], [{ "--reps": "0" }, /--reps 0/], [{ "--frames": "1" }, /--frames 1/]].every(([v, re]) => R(v).ok === false && re.test(R(v).message)));
    ok("apartArgs: the registered yaw and ring and register 19's advance, the rest handed through", eq(X.apartArgs({ size: 1, reps: 2, warmup: 3, frames: 4, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, yawDeg: 90, advance: 1.5, ring: 2, axes: [9] }));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyApartTiming.mjs")', "clock = PC.createPassClock(dev.gpu);", "PG.createPageGather({ gpu: clock.device, lumaBuffer: batch.buffer, size: a.size, axes, P: flight[0].P, ring: a.ring })",
        "MF.turnFlight({ frames: a.frames, yawDeg: a.yawDeg })", "TT.makeTurnHandle({ gpu: dev.gpu,", "AT.makeApartHandle({ gpu: dev.gpu, gather, clock, turn: h, flight })", "AT.runApart(dh, { reps: a.reps, warmup: a.warmup })", "r.size = a.size;", "dh.destroy()", "clock.destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): the gather built on the pass clock's device, the turning flight, the turn handle (its capture), the parts handle and its run, everything destroyed", needs.every((x) => S.includes(x)), needs.filter((x) => !S.includes(x)).join(" | "));
    const { parseArgs } = await import("./cliArgs.mjs"), sp = X.APART_SPEC, p = parseArgs(["--sise", "64"], sp), g = parseArgs(["--size", "64", "--json"], sp);
    ok("APART_SPEC: exactly the options --frames --out --reps --size --warmup and the flags --hardware and --json, frozen; parseArgs reads --size 64 (as a number) and --json through it, and refuses a misspelt option",
        Object.isFrozen(sp) && eq(Object.keys(sp.values).sort(), ["--frames", "--out", "--reps", "--size", "--warmup"]) && eq([...sp.flags].sort(), ["--hardware", "--json"]) && g.errors.length === 0 && g.values["--size"] === 64 && g.flags.has("--json") && p.errors.some((e) => /unknown option --sise -- did you mean --size\?/.test(e)));
}

// ============================================================================================================================================
sec("2. THE ENGINE'S EDITS: flyPageGather.encodeParts (node-webgpu) and flyPassClock.readStamps (a scripted device)");
{
    const OD = await B.openDevice({});
    if (OD.skipped) say("no node-webgpu device on this machine (" + OD.reason + "): the encodeParts rows are skipped");
    else try {
        const { dev, U: NU, M: NM } = OD, N = 16, cube = B.noiseCube(N), axes = B.benchAxes(), P0 = V.makePose({}), P1 = V.makePose({ forward: [0.5, 0.2, -0.84], rollDeg: 25 });
        const lum = dev.createBuffer({ size: 4 * 6 * N * N, usage: NU.STORAGE | NU.COPY_DST | NU.COPY_SRC }); dev.queue.writeBuffer(lum, 0, G.packLuma(cube));
        const calls = []; const qp = new Proxy(dev.queue, { get(t, p) { if (p === "submit") return (x) => { calls.push(x.length); return t.submit(x); }; const v = t[p]; return typeof v === "function" ? v.bind(t) : v; } });
        const cdev = new Proxy(dev, { get(t, p) { if (p === "queue") return qp; const v = t[p]; return typeof v === "function" ? v.bind(t) : v; } });
        const g = await PG.createPageGather({ gpu: cdev, lumaBuffer: lum, size: N, axes, P: P1, settings: { width: 128, height: 64, ss: 2 }, ring: 2, U: NU, M: NM });
        g.resetOut(); const ref = await g.frame();
        const st = dev.createBuffer({ size: 4 * g.outWords, usage: NU.COPY_DST | NU.MAP_READ });
        const read = async () => { await st.mapAsync(NM.READ); const w = new Float32Array(st.getMappedRange().slice(0)); st.unmap(); return w; };
        g.resetOut(); calls.length = 0; { const e = dev.createCommandEncoder(); g.encodeParts(e, { copyTo: st }); dev.queue.submit([e.finish()]); }
        const w1 = await read();
        ok("encodeParts (all three) into the caller's encoder: the gather submits NOTHING itself, and the copied words are frame()'s", calls.length === 0 && same(w1, ref) && w1.some((x) => x !== PG.PAGE_SENTINEL));
        g.resetOut(); { const e = dev.createCommandEncoder(); g.encodeParts(e, { gather: false }); dev.queue.submit([e.finish()]); } { const e = dev.createCommandEncoder(); g.encodeParts(e, { pano: false, copyTo: st }); dev.queue.submit([e.finish()]); }
        const w2 = await read();
        ok("the panorama alone, then the gather and the copy in a second submit: frame()'s words again (the parts are the frame's passes, in two submits)", same(w2, ref));
        g.resetOut(); { const e = dev.createCommandEncoder(); g.encodeParts(e, { pano: false, gather: false, copyTo: st }); dev.queue.submit([e.finish()]); }
        const w3 = await read();
        ok("the copy alone after resetOut: the output's sentinel words, every one (no pass ran)", w3.every((x) => x === PG.PAGE_SENTINEL));
        g.setPose(P0); g.resetOut(); { const e = dev.createCommandEncoder(); g.encodeParts(e, { copyTo: st }); dev.queue.submit([e.finish()]); }
        const w4 = await read(); g.setPose(P1);
        ok("the parts read the pose written before them: another pose gives other words", !same(w4, ref));
        const small = dev.createBuffer({ size: 16, usage: NU.COPY_DST | NU.MAP_READ });
        ok("refusals by name, nothing encoded: no part asked for; a copyTo smaller than the output; an enc that is not an encoder", throwsWith(() => g.encodeParts(dev.createCommandEncoder(), { pano: false, gather: false }), /no part asked for/) && throwsWith(() => g.encodeParts(dev.createCommandEncoder(), { copyTo: small }), /copyTo holds 16 bytes -- the output is/) && throwsWith(() => g.encodeParts({}, {}), /enc is not a command encoder/));
        // ADDED AFTER THE SWEEP (E1: the panorama pass run when it was not asked for was green -- an extra panorama changes no word). The compute passes each combination begins, counted.
        const passCount = (parts) => { let c = 0; const e = dev.createCommandEncoder(), pe = new Proxy(e, { get(t, p) { if (p === "beginComputePass") return (d) => { c++; return t.beginComputePass(d); }; const v = t[p]; return typeof v === "function" ? v.bind(t) : v; } }); g.encodeParts(pe, parts); e.finish(); return c; };
        ok("encodeParts begins exactly the passes asked for: both 2, the panorama alone 1, the gather alone 1, the copy alone 0", passCount({}) === 2 && passCount({ gather: false }) === 1 && passCount({ pano: false }) === 1 && passCount({ pano: false, gather: false, copyTo: st }) === 0);
        ok("frame() after the parts: unchanged, the same words", same(await (async () => { g.resetOut(); return g.frame(); })(), ref));
        g.destroy(); st.destroy(); small.destroy();
    } catch (e) { ok("the encodeParts section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ")); }
    // readStamps on a scripted device: the stamps are whatever the test puts in the query set's slots.
    let slots = [];
    const sdev = { features: { has: (f) => f === "timestamp-query" }, created: [], queue: { submit() {} },
        createQuerySet(o) { return { o, destroy() {} }; },
        createBuffer(o) { const b = { size: o.size, async mapAsync() {}, getMappedRange() { const a = new BigUint64Array(o.size / 8); slots.slice(0, a.length).forEach((x, i) => { a[i] = x; }); return a.buffer; }, unmap() {}, destroy() {} }; sdev.created.push(b); return b; },
        createCommandEncoder() { return { beginComputePass(d) { return { d, end() {} }; }, resolveQuerySet() {}, copyBufferToBuffer() {}, finish() { return "CB"; } }; } };
    const clk = PC.createPassClock(sdev, { U: { QUERY_RESOLVE: 1, COPY_SRC: 2, COPY_DST: 4, MAP_READ: 8 }, M: { READ: 1 } });
    const passes = (labels) => { clk.labels(labels); clk.on(); const e = clk.device.createCommandEncoder(); for (let i = 0; i < labels.length; i++) e.beginComputePass().end(); clk.off(); };
    passes(["lead", "pano", "gather"]); slots = [5_000_000n, 5_100_000n, 7_100_000n, 7_200_000n, 7_250_000n, 7_650_000n];
    const s1 = await clk.readStamps();
    ok("readStamps: one { label, begin, end } a pass, in the order begun, in ms from the EARLIEST stamp (5,000,000 ns -> 0): lead 0 to 0.1, pano 2.1 to 2.2, gather 2.25 to 2.65", eq(s1.map((x) => x.label), ["lead", "pano", "gather"]) && [[0, 0.1], [2.1, 2.2], [2.25, 2.65]].every(([b, e], i) => Math.abs(s1[i].begin - b) < 1e-12 && Math.abs(s1[i].end - e) < 1e-12));
    ok("readStamps clears what it read: a second call with no pass since returns []", eq(await clk.readStamps(), []));
    passes(["a", "b"]); slots = [9_000_000n, 8_000_000n, 3_000_000n, 3_500_000n];
    const s2 = await clk.readStamps();
    ok("a pass whose end is before its begin is { begin: NaN, end: NaN } (kept, not dropped), and the base is the earliest GOOD stamp (pass b from 0)", s2.length === 2 && Number.isNaN(s2[0].begin) && Number.isNaN(s2[0].end) && s2[1].begin === 0 && s2[1].end === 0.5);
    passes(["x"]); slots = [1n, 2n];
    ok("read() is unchanged beside it: durations summed per label (1 ns -> 1e-6 ms)", eq(Object.keys(await clk.read()), ["x"]));
}

// ============================================================================================================================================
sec("3. THE SEVEN LONE TRIPS AND (L), on scripted pieces (the page's clock moves 1 ms per reading)");
const scripted = ({ stamps = null } = {}) => {
    const log = []; let t = 0, on = false;
    const now = () => { log.push("now"); return t++; };
    const gpu = { queue: { submit(x) { log.push(["submit", x.length]); }, onSubmittedWorkDone() { log.push("done?"); return Promise.resolve().then(() => log.push("doneOK")); } },
        createBuffer(o) { log.push(["createBuffer", o.size, o.usage]); return { size: o.size, mapAsync() { log.push("map?"); return Promise.resolve().then(() => log.push("mapOK")); }, getMappedRange() { return Float32Array.from([7, 8]).buffer; }, unmap() { log.push("unmap"); }, destroy() { log.push("destroyStage"); } }; } };
    const clock = { supported: true, on() { on = true; log.push("clockOn"); }, off() { on = false; log.push("clockOff"); }, labels(l) { log.push(["labels", l]); },
        device: { createCommandEncoder() { return { beginComputePass() { log.push(["emptyPass", on]); return { end() {} }; }, finish() { return "CB"; } }; } },
        async readStamps() { log.push("readStamps"); return stamps || [{ label: "lead", begin: 0, end: 0.1 }, { label: "pano", begin: 2.1, end: 2.2 }, { label: "gather", begin: 2.25, end: 2.65 }]; } };
    const gather = { outWords: 2, setPose(P) { log.push(["pose", P]); }, encodeParts(e, parts) { log.push(["parts", JSON.stringify({ pano: parts.pano !== false, gather: parts.gather !== false, copy: !!parts.copyTo }), on]); }, resetOut() { log.push("resetOut"); }, async frame() { log.push("frame"); return Float32Array.from([7, 8]); } };
    const turn = { async capture(k) { log.push(["capture", k]); } };
    const flight = [{ P: "P0" }, { P: "P1" }, { P: "P2" }];
    return { log, env: { gpu, gather, clock, turn, flight, now, U: { COPY_DST: 4, MAP_READ: 8 }, M: { READ: 1 } } };
};
const parts = (p, g, c) => JSON.stringify({ pano: p, gather: g, copy: c });
{
    const s = scripted();
    ok("makeApartHandle refuses: no onSubmittedWorkDone, a gather without encodeParts, a clock without timestamp-query or readStamps, no turn handle, an empty flight", throwsWith(() => AT.makeApartHandle({ ...s.env, gpu: { queue: {} } }), /onSubmittedWorkDone/) && throwsWith(() => AT.makeApartHandle({ ...s.env, gather: {} }), /encodeParts/) && throwsWith(() => AT.makeApartHandle({ ...s.env, clock: { supported: false, readStamps() {} } }), /timestamp-query and readStamps/) && throwsWith(() => AT.makeApartHandle({ ...s.env, clock: { supported: true } }), /readStamps/) && throwsWith(() => AT.makeApartHandle({ ...s.env, turn: null }), /turn is flyTurnTiming's handle/) && throwsWith(() => AT.makeApartHandle({ ...s.env, flight: [] }), /at least one frame/));
    const h = AT.makeApartHandle(s.env), body = () => s.log.filter((x) => x[0] !== "createBuffer");
    const expect = {
        A: ["now", ["pose", "P1"], ["parts", parts(true, true, true), false], ["submit", 1], "map?", "mapOK", "now", "unmap"],
        B: ["now", ["parts", parts(true, true, true), false], ["submit", 1], "map?", "mapOK", "now", "unmap"],
        C: ["now", ["pose", "P1"], ["parts", parts(true, true, false), false], ["submit", 1], "done?", "doneOK", "now"],
        P: ["now", ["pose", "P1"], ["parts", parts(true, false, false), false], ["submit", 1], "done?", "doneOK", "now"],
        G: ["now", ["parts", parts(false, true, false), false], ["submit", 1], "done?", "doneOK", "now"],
        K: ["now", ["parts", parts(false, false, true), false], ["submit", 1], "map?", "mapOK", "now", "unmap"],
        W: ["now", ["pose", "P1"], ["submit", 0], "done?", "doneOK", "now"],
    };
    const got = {}; for (const w of AT.APART_WAYS) { s.log.length = 0; const ms = await h.way(w, 1); got[w] = { log: body(), ms }; }
    for (const w of AT.APART_WAYS) ok(`way ${w}: ${{ A: "the pose, all three parts in ONE command buffer, the map awaited", B: "(A) without the pose write", C: "the pose and the two passes, no copy, the done signal awaited", P: "the pose and the panorama alone, done", G: "the gather alone, no pose, done", K: "the copy alone, no pose, the map", W: "the pose and an EMPTY submit, done" }[w]}; the page's clock read before the first call and after the resolution (and before the unmap): 1 ms here`, eq(got[w].log, expect[w]) && got[w].ms === 1, JSON.stringify(got[w].log));
    ok("the staging buffer is made ONCE, COPY_DST | MAP_READ, outWords * 4 bytes, and reused", await (async () => { const sc = scripted(), hh = AT.makeApartHandle(sc.env); await hh.way("A", 0); await hh.way("K", 0); await hh.way("B", 0); const made = sc.log.filter((x) => x[0] === "createBuffer"); return eq(made, [["createBuffer", 8, 12]]); })());
    ok("an unknown way, and a frame outside the flight, are refused by name", await rejectsWith(() => h.way("Z", 0), /way Z -- one of A, B, C, P, G, K, W/) && await rejectsWith(() => h.way("A", 3), /frame 3 -- 0 to 2/));
    const sl = scripted(), hl = AT.makeApartHandle(sl.env), L = await hl.lead(2);
    ok("(L): labels lead, pano, gather; the clock ON; an EMPTY pass in its own command buffer, submitted ALONE; then the pose and all three parts stamped and submitted at once; the clock OFF; the map; then the stamps", eq(sl.log.filter((x) => x[0] !== "createBuffer"), [["labels", ["lead", "pano", "gather"]], "clockOn", ["emptyPass", true], ["submit", 1], ["pose", "P2"], ["parts", parts(true, true, true), true], ["submit", 1], "clockOff", "map?", "mapOK", "unmap", "readStamps"]));
    ok("(L): the start gap is the panorama's begin minus the empty pass's end (2.0), the inter-pass gap the gather's begin minus the panorama's end (0.05); in order", Math.abs(L.startGap - 2.0) < 1e-12 && Math.abs(L.interGap - 0.05) < 1e-12 && L.ordered === true);
    const lo = async (st) => AT.makeApartHandle(scripted({ stamps: st }).env).lead(0);
    ok("(L) not in order: a panorama beginning before the empty pass ended; a gather before the panorama ended; a NaN stamp; a missing pass -- each reads ordered false", (await lo([{ label: "lead", begin: 0, end: 1 }, { label: "pano", begin: 0.5, end: 2 }, { label: "gather", begin: 2, end: 3 }])).ordered === false && (await lo([{ label: "lead", begin: 0, end: 1 }, { label: "pano", begin: 1, end: 2 }, { label: "gather", begin: 1.5, end: 3 }])).ordered === false && (await lo([{ label: "lead", begin: 0, end: NaN }, { label: "pano", begin: 1, end: 2 }, { label: "gather", begin: 2, end: 3 }])).ordered === false && (await lo([{ label: "lead", begin: 0, end: 1 }, { label: "pano", begin: 1, end: 2 }])).ordered === false);
    // ADDED AFTER THE SWEEP (A8: the count of three stamps removed was green -- no row had an EXTRA stamp, which is what stamps left over from another trip would look like).
    ok("(L) with a fourth stamp (a pass more than the three) reads ordered false, even when the three named ones are in order", (await lo([{ label: "lead", begin: 0, end: 1 }, { label: "pano", begin: 1, end: 2 }, { label: "gather", begin: 2, end: 3 }, { label: "gather", begin: 3, end: 4 }])).ordered === false);
    ok("(L): a stamp of 0 gap is in order (equal is allowed)", (await lo([{ label: "lead", begin: 0, end: 1 }, { label: "pano", begin: 1, end: 2 }, { label: "gather", begin: 2, end: 3 }])).ordered === true);
    const sw = scripted(), hw = AT.makeApartHandle(sw.env), wa = await hw.fullWords(1), wf = await hw.frameWords(1);
    ok("fullWords(k): the output reset to the sentinel, then (A) of frame k, then its words read; frameWords(k): the output reset, pose k, frame()", eq(sw.log.filter((x) => x[0] !== "createBuffer").slice(0, 2), ["resetOut", "now"]) && sw.log.filter((x) => x === "resetOut").length === 2 && eq(sw.log.slice(-3), ["resetOut", ["pose", "P1"], "frame"]) && eq(Array.from(wa), [7, 8]) && eq(Array.from(wf), [7, 8]));
    const sc = scripted(), hc = AT.makeApartHandle(sc.env); await hc.capture(); const capLog = sc.log.slice(); await hc.way("A", 0); sc.log.length = 0; hc.destroy(); hc.destroy();
    ok("capture(): the turn handle's capture of frame 0 and nothing else; destroy(): the staging buffer once", eq(capLog, [["capture", 0]]) && eq(sc.log, ["destroyStage"]));
}

// ============================================================================================================================================
sec("4. THE MEASUREMENT, against a fake handle");
const fakeHandle = ({ F = 3, wayMs = (w, i) => ({ A: 3, B: 3, C: 3, P: 2, G: 2, K: 1, W: 0.5 }[w] + i), leadOf = () => ({ startGap: 2, interGap: 0.01, ordered: true }), full = (k) => [k], frm = (k) => [k] } = {}) => {
    const log = [], cnt = {}; let li = 0;
    return { log, F, async capture() { log.push("CAP"); }, async fullWords(k) { log.push("FW" + k); return Float32Array.from(full(k)); }, async frameWords(k) { log.push("FR" + k); return Float32Array.from(frm(k)); },
        async way(w, k) { log.push(w + k); cnt[w] = (cnt[w] || 0) + 1; return wayMs(w, cnt[w] - 1); }, async lead(k) { log.push("L" + k); return leadOf(li++); } };
};
{
    const h = fakeHandle(), r = await AT.runApart(h, { reps: 2, warmup: 1 });
    ok("runApart: the capture; per frame (A)'s words then frame()'s; then each way A, B, C, P, G, K, W in its own block of warmup + reps, frame i mod F; then (L)'s block", h.log.join() === "CAP,FW0,FR0,FW1,FR1,FW2,FR2,A0,A1,A2,B0,B1,B2,C0,C1,C2,P0,P1,P2,G0,G1,G2,K0,K1,K2,W0,W1,W2,L0,L1,L2");
    ok("the warm-ups are dropped: (A)'s kept values are 4 and 5 (the fake adds the call's index), every way's n is 2", r.ways.A.min === 4 && r.ways.A.max === 5 && AT.APART_WAYS.every((w) => r.ways[w].n === 2) && r.startGap.n === 2);
    ok("sameAsFrame per frame; one frame differing reads as different there only", eq(r.sameAsFrame, [true, true, true]) && eq((await AT.runApart(fakeHandle({ full: (k) => [k === 2 ? 9 : k] }), { reps: 1, warmup: 0 })).sameAsFrame, [true, true, false]));
    const r2 = await AT.runApart(fakeHandle({ leadOf: (i) => [{ startGap: 9, interGap: 1, ordered: true }, { startGap: 1, interGap: 2, ordered: true }, { startGap: 5, interGap: 3, ordered: false }][i] }), { reps: 2, warmup: 1 });
    ok("(L): the start and inter-pass gaps summarized over the TIMED reps only (the warm-up's 9 and 1 dropped); ordered is false when any timed rep is out of order", r2.startGap.min === 1 && r2.startGap.max === 5 && r2.interGap.min === 2 && r2.ordered === false);
    ok("ordered true when every timed rep is in order, even if a warm-up was not", (await AT.runApart(fakeHandle({ leadOf: (i) => ({ startGap: 1, interGap: 1, ordered: i > 0 }) }), { reps: 2, warmup: 1 })).ordered === true);
    ok("refusals by name: reps 0; warmup -1", await rejectsWith(() => AT.runApart(fakeHandle(), { reps: 0 }), /runApart: reps 0/) && await rejectsWith(() => AT.runApart(fakeHandle(), { warmup: -1 }), /runApart: warmup -1/));
}

// ============================================================================================================================================
sec("5. THE FORECASTS AND THE REPORT");
const S_ = (median, p90 = median, min = median, max = p90) => ({ n: 40, median, p90, min, max });
const W_ = (o = {}) => ({ A: S_(3.4), B: S_(3.3), C: S_(3.2), P: S_(2.8), G: S_(3.0), K: S_(0.7), W: S_(0.4), ...o });
const mkR = (o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, reps: 40, warmup: 3, frames: 6, sameAsFrame: Array(6).fill(true), ordered: true, ways: W_(), startGap: S_(2.2), interGap: S_(0.01), ...o });
const row = (r, id) => AT.forecastRows(r).find((x) => x.id === id);
{
    ok("seven rows Q1 to Q7, graded on this hardware fixture; on software (or no flag) Q2 to Q7 NOT READ", eq(AT.forecastRows(mkR()).map((x) => x.id), ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7"]) && AT.forecastRows(mkR()).every((x) => typeof x.held === "boolean") && [true, undefined].every((sw) => AT.forecastRows(mkR({ software: sw })).filter((x) => x.held === null).map((x) => x.id).join() === "Q2,Q3,Q4,Q5,Q6,Q7"));
    ok("Q1: the same words and the stamps in order holds; one frame differing, the stamps out of order, or no frames misses", row(mkR(), "Q1").held === true && row(mkR({ sameAsFrame: [true, false, true, true, true, true] }), "Q1").held === false && row(mkR({ ordered: false }), "Q1").held === false && row(mkR({ sameAsFrame: [] }), "Q1").held === false);
    ok("Q2 at its edge: (B) exactly 0.8 x (A) holds, a double below misses", row(mkR({ ways: W_({ A: S_(2), B: S_(1.6) }) }), "Q2").held === true && row(mkR({ ways: W_({ A: S_(2), B: S_(nextDown(1.6)) }) }), "Q2").held === false);
    ok("Q3 at its edge: (C) exactly 0.8 x (A) holds, a double below misses", row(mkR({ ways: W_({ A: S_(2), C: S_(1.6) }) }), "Q3").held === true && row(mkR({ ways: W_({ A: S_(2), C: S_(nextDown(1.6)) }) }), "Q3").held === false);
    ok("Q4 at its edge: (K) 1.0 ms holds, a double above misses", row(mkR({ ways: W_({ K: S_(1.0) }) }), "Q4").held === true && row(mkR({ ways: W_({ K: S_(nextUp(1.0)) }) }), "Q4").held === false);
    ok("Q5 at its edges: (P) and (G) each exactly 0.5 x (A) holds; either a double below misses", row(mkR({ ways: W_({ A: S_(2), P: S_(1), G: S_(1) }) }), "Q5").held === true && row(mkR({ ways: W_({ A: S_(2), P: S_(nextDown(1)), G: S_(1) }) }), "Q5").held === false && row(mkR({ ways: W_({ A: S_(2), P: S_(1), G: S_(nextDown(1)) }) }), "Q5").held === false);
    ok("Q6 at its edge: the start gap 1.5 ms holds, a double below misses; it reads the START gap, not the inter-pass one", row(mkR({ startGap: S_(1.5), interGap: S_(0) }), "Q6").held === true && row(mkR({ startGap: S_(nextDown(1.5)), interGap: S_(9) }), "Q6").held === false);
    ok("Q7 at its edge: (W) 0.6 ms holds, a double above misses", row(mkR({ ways: W_({ W: S_(0.6) }) }), "Q7").held === true && row(mkR({ ways: W_({ W: S_(nextUp(0.6)) }) }), "Q7").held === false);
    const L = AT.formatReport(mkR());
    ok("the report: `----` lines; the adapter; the seven ways in order, each with median and p90; the two gaps; the words and the order; the seven forecasts last", L.every((l) => l.startsWith("  ----  ")) && /each trip submitted and awaited alone/.test(L[0]) && /^  ----  \(A\) THE WHOLE FRAME.*median 3.40/.test(L[1]) && /^  ----  \(W\) THE WRITE ALONE.*median 0.40/.test(L[7]) && /START GAP.*median 2.20/.test(L[8]) && /INTER-PASS GAP.*median 0.01/.test(L[9]) && /frame 5 the same; \(L\)'s stamps in order in every rep: true/.test(L[10]) && eq(L.slice(-7).map((l) => (l.match(/FORECAST (Q\d)/) || [])[1]), ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7"]));
}

// ============================================================================================================================================
sec("6. THE COMMAND, through a scripted page runner, and as a child process");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen) => async (o) => { seen.push(o); const r = mkR(); delete r.adapter; delete r.software; return { ok: true, adapter: { vendor: "google", architecture: "swiftshader" }, software: true, pageErrors: [], result: { r, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run exits 0, prints the report then one APART_JSON line, writes --out as the same object; the page gets the options, yaw, ring and axes, and the hardware launch arguments", (await X.main(["--size", "64", "--hardware", "--out", "o"], a.io)) === 0 && /^APART_JSON /.test(a.o.out.at(-1)) && a.o.out.slice(0, -1).every((l) => l.startsWith("  ----  ")) && eq(JSON.parse(a.o.out.at(-1).slice(11)), JSON.parse(a.o.file[1])) && eq(seen[0].args, { size: 64, reps: 40, warmup: 3, frames: 6, yawDeg: 90, advance: 1.5, ring: 2, axes: [1] }) && eq(seen[0].launchArgs, ["--hw"]) && seen[0].script === X.PAGE_SCRIPT);
    const swOf = async (sw) => { const c = io({ runPage: async () => { const r = await good([])({}); if (sw === undefined) delete r.software; else r.software = sw; return r; }, axes: () => [] }); await X.main(["--json"], c.io); return JSON.parse(c.o.out[0].slice(11)).software; };
    ok("software: true when the harness says true or nothing, false only when it says false; --json prints the APART_JSON line alone", (await swOf(true)) === true && (await swOf(undefined)) === true && (await swOf(false)) === false);
    const cases = [[async () => ({ skipped: true, reason: "none" }), /no WebGPU page here: none/], [async () => ({ ok: false, error: "boom" }), /the parts did not run: boom/], [async () => ({ ok: true, result: { r: {}, errs: ["lost"] } }), /the device reported errors: lost/]];
    const res = []; for (const [rp, re] of cases) { const c = io({ runPage: rp, axes: () => [] }); res.push((await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0); }
    ok("exit 3 on no browser, a failed page, a device error; exit 2 on a bad option; exit 1 on a failed --out write after the APART_JSON line", res.every(Boolean) && (await X.main(["--frames", "1"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2 && await (async () => { const c = io({ runPage: good([]), axes: () => [] }); c.io.writeFile = () => { throw new Error("disk"); }; return (await X.main(["--out", "x"], c.io)) === 1 && /^APART_JSON /.test(c.o.out.at(-1)) && c.o.err.some((l) => /could not write --out x: disk/.test(l)); })());
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real page and section 7 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "2", "--warmup", "1", "--frames", "3", "--json"]), jc = JSON.parse((rc.stdout.match(/^APART_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real page (size 32, a flight of 3) exits 0 with an APART_JSON line, no page error", rc.status === 0 && !!jc && jc.pageErrors.length === 0, rc.stderr.slice(0, 200));
        if (jc) {
            ok("in that page the parts make the frame: (A)'s words equal frame()'s in all three frames", eq(jc.sameAsFrame, [true, true, true]));
            ok("in that page the CARD'S stamps of (L) come back in order in every rep: the empty pass, then the panorama, then the gather (stamps across two submits are comparable)", jc.ordered === true);
            ok("every way timed twice, the gaps read twice, every summary finite", AT.APART_WAYS.every((w) => jc.ways[w].n === 2 && Number.isFinite(jc.ways[w].median)) && jc.startGap.n === 2 && Number.isFinite(jc.startGap.median) && Number.isFinite(jc.interGap.median) && jc.size === 32);
        }
    }
}

// ============================================================================================================================================
sec("7. THE REGISTERED EXPERIMENT (size 256; seven lone trips and the card's gap; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runApartFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runApartFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran in a page and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean", `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 40 timed trips of each of the seven kinds and of (L), the words checked in all 6 frames", r.size === 256 && AT.APART_WAYS.every((w) => r.ways[w].n === 40) && r.startGap.n === 40 && r.interGap.n === 40 && r.sameAsFrame.length === 6);
    ok("every summary finite, min <= median <= p90 <= max; no page error", [...AT.APART_WAYS.map((w) => r.ways[w]), r.startGap, r.interGap].every((t) => [t.min, t.median, t.p90, t.max].every(Number.isFinite) && t.min <= t.median && t.median <= t.p90 && t.p90 <= t.max) && r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 26 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of AT.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", AT.forecastRows(r).every((x) => (r.software && /^Q[2-7]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("8. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast Q8: ${secs <= 120 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 120 s (the section 8 line is the last the gate prints before its verdict)`);
    ok("Q8 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, and the command's and the timing module's headers name the same section and commit",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\*\\*" + id + "\\*\\*").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && ["tools/ship/flyApart.mjs", "brain/flyApartTiming.mjs"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").split("\n")[0].includes(`section ${R.section} (committed at ${R.registeredAt}`))); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
