// WebGLEngine/tools/ship/flyCadence-selfcheck.mjs -- THE GATE OF brain/flyCadenceTiming.mjs and tools/ship/flyCadence.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 27, committed at 056b2acca
// before either existed).
//
//   node tools/ship/flyCadence-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text); the trip and the words on scripted pieces (what is stamped, encoded, submitted, awaited; where the page's clock is read; how card and
// order are read from the stamps); the measurement against a fake handle; the forecasts R1 to R6 at their edges; the report; the command through a scripted page runner; and, where a browser with WebGPU exists,
// a small real page (booleans only) and THE REGISTERED EXPERIMENT, printed. R7 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command at --size 32 --reps 2 --warmup 1 --frames 3 --json
// and printed only: software true; ns 0, 1, 2, 4, 8, 16; n gathers' words the same as one gather's for every n; every timed rep's stamps in order; each n timed twice and every median finite. No time.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 17 one-spot mutants (flyCadenceTiming C1-C16, flyCadence X1), each gate run STOPPED when section 6 (the registered run, about 4 minutes on
// SwiftShader) began -- the reds counted are sections 1 to 5, the small real page included: ALL 17 RED BY NAME -- C1 (no empty pass at n = 0) 3, C2 (the gathers with the panorama) 4, C3 (one pass short) 6,
// C4 (the clock read before the finish) 1, C5 (card a sum of durations) 1, C6 (no stamp count) 2, C7 (overlap allowed) 1, C8 (latency read after the stamps) 1, C9 (words without the reset) 1, C10 (fast <=) 1,
// C11 (after = latency) 1, C12 (words against themselves) 1, C13 (R3 skipping n = 2) 1, C14 (R5 without its upper bound) 1, C15 (n up to 640) 2, C16 (prepare without the capture) 1, X1 (the page's turn handle
// a stub) 1 (the script-text row only: the words compare n against n = 1 from the same luminance, so a missing cube changes nothing they read). None green; nothing added after the sweep.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyCadence.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyCadence.mjs");
const CT = await import("../../brain/flyCadenceTiming.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyCadence-selfcheck.mjs"), secRows = []; let secName = "(setup)";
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
ok("register 27's configuration: size 256, 60 timed and 3 warm-up trips per n, n = 0, 1, 2, 4, 8, 16; the turning page's flight and ring", eq(CT.CADENCE_REGISTERED, { size: 256, reps: 60, warmup: 3, frames: 6, yawDeg: 90, ring: 2, ns: [0, 1, 2, 4, 8, 16] }) && Object.isFrozen(CT.CADENCE_REGISTERED) && Object.isFrozen(CT.CADENCE_REGISTERED.ns));
ok("register 27's thresholds: 8 (R1), 0.5 ms (R3), 2.0 ms (R4), 0 to 3.5 ms (R5), under 1.5 ms in 5 to 40 percent (R6)", eq(CT.CADENCE_THRESHOLDS, { cardGrowth: 8, flatMs: 0.5, emptyMs: 2.0, afterLoMs: 0, afterHiMs: 3.5, fastMs: 1.5, fastLo: 0.05, fastHi: 0.4 }) && Object.isFrozen(CT.CADENCE_THRESHOLDS));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration; refusals by name: size 7, reps 0, frames 1", eq(R({}).opts, { size: 256, reps: 60, warmup: 3, frames: 6, hardware: false, json: false, out: null }) && [[{ "--size": "7" }, /--size 7/], [{ "--reps": "0" }, /--reps 0/], [{ "--frames": "1" }, /--frames 1/]].every(([v, re]) => R(v).ok === false && re.test(R(v).message)));
    ok("cadenceArgs: the turning page's yaw and ring and register 19's advance, the rest handed through", eq(X.cadenceArgs({ size: 1, reps: 2, warmup: 3, frames: 4, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, yawDeg: 90, advance: 1.5, ring: 2, axes: [9] }));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyCadenceTiming.mjs")', "clock = PC.createPassClock(dev.gpu);", "PG.createPageGather({ gpu: clock.device, lumaBuffer: batch.buffer, size: a.size, axes, P: flight[0].P, ring: a.ring })",
        "TT.makeTurnHandle({ gpu: dev.gpu,", "CT.makeCadenceHandle({ gpu: dev.gpu, gather, clock, turn: h })", "CT.runCadence(dh, { reps: a.reps, warmup: a.warmup })", "r.size = a.size;", "dh.destroy()", "clock.destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): the gather built on the pass clock's device, the turn handle (its capture), the cadence handle and its run, everything destroyed", needs.every((x) => S.includes(x)), needs.filter((x) => !S.includes(x)).join(" | "));
    const { parseArgs } = await import("./cliArgs.mjs"), sp = X.CADENCE_SPEC, p = parseArgs(["--sise", "64"], sp), g = parseArgs(["--size", "64", "--json"], sp);
    ok("CADENCE_SPEC: exactly the options --frames --out --reps --size --warmup and the flags --hardware and --json, frozen; parseArgs reads --size 64 (as a number) and --json through it, and refuses a misspelt option",
        Object.isFrozen(sp) && eq(Object.keys(sp.values).sort(), ["--frames", "--out", "--reps", "--size", "--warmup"]) && eq([...sp.flags].sort(), ["--hardware", "--json"]) && g.errors.length === 0 && g.values["--size"] === 64 && g.flags.has("--json") && p.errors.some((e) => /unknown option --sise -- did you mean --size\?/.test(e)));
}

// ============================================================================================================================================
sec("2. THE TRIP AND THE WORDS, on scripted pieces (the page's clock moves 1 ms per reading)");
const scripted = ({ stampsOf = (labels) => labels.map((label, i) => ({ label, begin: 0.5 * i, end: 0.5 * i + 0.4 })) } = {}) => {
    const log = []; let t = 0, on = false, labels = [], begun = 0;
    const now = () => { log.push("now"); return t++; };
    const gpu = { queue: { submit(x) { log.push(["submit", x.length]); }, onSubmittedWorkDone() { log.push("done?"); return Promise.resolve().then(() => log.push("doneOK")); } },
        createBuffer(o) { log.push(["createBuffer", o.size, o.usage]); return { size: o.size, mapAsync() { log.push("map?"); return Promise.resolve().then(() => log.push("mapOK")); }, getMappedRange() { return Float32Array.from([7, 8]).buffer; }, unmap() { log.push("unmap"); }, destroy() { log.push("destroyStage"); } }; } };
    const clock = { supported: true, on() { on = true; begun = 0; log.push("clockOn"); }, off() { on = false; log.push("clockOff"); }, labels(l) { labels = l; log.push(["labels", l]); },
        device: { createCommandEncoder() { log.push("encoder"); return { beginComputePass() { log.push(["emptyPass", on]); if (on) begun++; return { end() {} }; }, finish() { log.push("finish"); return "CB"; } }; } },
        async readStamps() { log.push("readStamps"); const n = begun; begun = 0; return stampsOf(Array.from({ length: n }, (_, i) => labels[Math.min(i, labels.length - 1)])); } };
    const gather = { outWords: 2, encodeParts(e, parts) { log.push(["parts", JSON.stringify(parts), on]); if (on && parts.pano === false && parts.gather !== false) begun++; }, resetOut() { log.push("resetOut"); } };
    const turn = { async capture(k) { log.push(["capture", k]); } };
    return { log, env: { gpu, gather, clock, turn, now, U: { COPY_DST: 4, MAP_READ: 8 }, M: { READ: 1 } } };
};
{
    const s = scripted();
    ok("makeCadenceHandle refuses: no onSubmittedWorkDone, a gather without encodeParts, a clock without timestamp-query or readStamps, no turn handle", throwsWith(() => CT.makeCadenceHandle({ ...s.env, gpu: { queue: {} } }), /onSubmittedWorkDone/) && throwsWith(() => CT.makeCadenceHandle({ ...s.env, gather: {} }), /encodeParts/) && throwsWith(() => CT.makeCadenceHandle({ ...s.env, clock: { supported: false, readStamps() {} } }), /timestamp-query and readStamps/) && throwsWith(() => CT.makeCadenceHandle({ ...s.env, turn: null }), /turn is flyTurnTiming's handle/));
    const h = CT.makeCadenceHandle(s.env);
    s.log.length = 0; await h.prepare();
    ok("prepare(): the cube captured; the panorama alone, unstamped, submitted; the done signal awaited", eq(s.log, [["capture", 0], "encoder", ["parts", JSON.stringify({ gather: false }), false], "finish", ["submit", 1], "done?", "doneOK"]));
    s.log.length = 0; const t0 = await h.trip(0);
    ok("trip(0): label empty; the clock ON for ONE empty pass and OFF after; the command buffer finished; THEN the page's clock read, ONE submit, the done signal awaited, the clock read; then the stamps", eq(s.log, [["labels", ["empty"]], "clockOn", "encoder", ["emptyPass", true], "clockOff", "finish", "now", ["submit", 1], "done?", "doneOK", "now", "readStamps"]) && t0.latency === 1 && Math.abs(t0.card - 0.4) < 1e-12 && t0.ordered === true);
    s.log.length = 0; const t3 = await h.trip(3);
    const p3 = s.log.filter((x) => x[0] === "parts");
    ok("trip(3): label gather; THREE gather passes (encodeParts with pano off) into one encoder while the clock is on, no empty pass, one submit", eq(s.log[0], ["labels", ["gather"]]) && p3.length === 3 && p3.every((x) => x[1] === JSON.stringify({ pano: false }) && x[2] === true) && !s.log.some((x) => x[0] === "emptyPass") && s.log.filter((x) => x[0] === "submit").length === 1);
    ok("trip(3): card is the LAST pass's end minus the FIRST pass's begin (1.4 here: 0 to 1.4), not a sum of durations (1.2)", Math.abs(t3.card - 1.4) < 1e-12 && t3.ordered === true);
    const ord = async (st, nn = 3) => CT.makeCadenceHandle(scripted({ stampsOf: () => st }).env).trip(nn);
    const good3 = [{ label: "gather", begin: 0, end: 1 }, { label: "gather", begin: 1, end: 2 }, { label: "gather", begin: 2, end: 3 }];
    ok("ordered is false for: an overlap (a pass beginning before the one before ended); one stamp too few; one too many; a NaN; an end before its begin -- and true for back-to-back passes", (await ord(good3)).ordered === true && (await ord([good3[0], { label: "gather", begin: 0.5, end: 2 }, good3[2]])).ordered === false && (await ord(good3.slice(0, 2))).ordered === false && (await ord([...good3, { label: "gather", begin: 3, end: 4 }])).ordered === false && (await ord([good3[0], { label: "gather", begin: NaN, end: 2 }, good3[2]])).ordered === false && (await ord([good3[0], { label: "gather", begin: 2, end: 1.5 }, good3[2]])).ordered === false);
    ok("no stamps at all: card NaN and ordered false", await (async () => { const x = await ord([], 1); return Number.isNaN(x.card) && x.ordered === false; })());
    ok("n refused by name: -1, 1.5, 65", await rejectsWith(() => h.trip(-1), /n -1 -- a whole number of gather passes from 0 to 64/) && await rejectsWith(() => h.trip(1.5), /n 1.5/) && await rejectsWith(() => h.trip(65), /n 65/));
    s.log.length = 0; const w = await h.words(2);
    ok("words(n): the output reset to the sentinel; n gather passes and the copy into the staging buffer in ONE encoder, unstamped; one submit; the map; the words", eq(s.log.filter((x) => x[0] !== "createBuffer"), ["resetOut", "encoder", ["parts", JSON.stringify({ pano: false }), false], ["parts", JSON.stringify({ pano: false }), false], ["parts", JSON.stringify({ pano: false, gather: false, copyTo: {} }).replace("{}", JSON.stringify({ size: 8 })), false], "finish", ["submit", 1], "map?", "mapOK", "unmap"]) && eq(Array.from(w), [7, 8]));
    ok("words(0) is refused by name (no gather pass writes the output)", await rejectsWith(() => h.words(0), /words of n 0 -- at least one gather pass/));
    const sm = scripted(), hm = CT.makeCadenceHandle(sm.env); await hm.words(1); await hm.words(4); hm.destroy(); hm.destroy();
    ok("the staging buffer is made ONCE (COPY_DST | MAP_READ, outWords * 4 bytes) and destroyed once", eq(sm.log.filter((x) => x[0] === "createBuffer"), [["createBuffer", 8, 12]]) && sm.log.filter((x) => x === "destroyStage").length === 1);
}

// ============================================================================================================================================
sec("3. THE MEASUREMENT, against a fake handle");
const fakeHandle = ({ tripOf = (nn, i) => ({ latency: 3 + i, card: 0.5 * nn, ordered: true }), wordsOf = () => [1, 2] } = {}) => {
    const log = [], cnt = {};
    return { log, async prepare() { log.push("PREP"); }, async words(nn) { log.push("W" + nn); return Float32Array.from(wordsOf(nn)); },
        async trip(nn) { log.push("T" + nn); cnt[nn] = (cnt[nn] || 0) + 1; return tripOf(nn, cnt[nn] - 1); } };
};
{
    const h = fakeHandle(), r = await CT.runCadence(h, { reps: 2, warmup: 1, ns: [0, 1, 4] });
    ok("runCadence: prepare; one gather's words, then each n >= 1's (n = 1 again); then each n's trips in its own block of warmup + reps, in ns order", h.log.join() === "PREP,W1,W1,W4,T0,T0,T0,T1,T1,T1,T4,T4,T4");
    ok("the warm-ups are dropped: latency 4 and 5 kept (the fake adds the call's index); after = latency - card rep by rep (n = 4: 2 and 3)", r.per.every((x) => x.latency.n === 2 && x.latency.min === 4 && x.latency.max === 5) && r.per[2].after.min === 2 && r.per[2].after.max === 3 && eq(r.per.map((x) => x.n), [0, 1, 4]));
    ok("sameWords per n >= 1 against n = 1; one n differing reads as different there only", eq(r.sameWords, { 1: true, 4: true }) && eq((await CT.runCadence(fakeHandle({ wordsOf: (nn) => (nn === 4 ? [1, 3] : [1, 2]) }), { reps: 1, warmup: 0, ns: [1, 2, 4] })).sameWords, { 1: true, 2: true, 4: false }));
    const fr = await CT.runCadence(fakeHandle({ tripOf: (nn, i) => ({ latency: [1.4, 1.5, 3][i], card: 0, ordered: true }) }), { reps: 3, warmup: 0, ns: [1] });
    ok("fast: the share of timed reps with latency STRICTLY under 1.5 ms (1.4 counts, 1.5 does not): one in three", Math.abs(fr.per[0].fast - 1 / 3) < 1e-15);
    ok("ordered is false when any TIMED rep is out of order, and stays true when only a warm-up was", (await CT.runCadence(fakeHandle({ tripOf: (nn, i) => ({ latency: 1, card: 0, ordered: i !== 2 }) }), { reps: 2, warmup: 1, ns: [1] })).ordered === false && (await CT.runCadence(fakeHandle({ tripOf: (nn, i) => ({ latency: 1, card: 0, ordered: i !== 0 }) }), { reps: 2, warmup: 1, ns: [1] })).ordered === true);
    ok("ns with only 0: no words asked for, sameWords empty", await (async () => { const hh = fakeHandle(), rr = await CT.runCadence(hh, { reps: 1, warmup: 0, ns: [0] }); return eq(rr.sameWords, {}) && !hh.log.some((x) => x.startsWith("W")); })());
    ok("refusals by name: reps 0; warmup -1; an empty ns; an n of 65 in ns (before anything runs)", await rejectsWith(() => CT.runCadence(fakeHandle(), { reps: 0 }), /runCadence: reps 0/) && await rejectsWith(() => CT.runCadence(fakeHandle(), { warmup: -1 }), /runCadence: warmup -1/) && await rejectsWith(() => CT.runCadence(fakeHandle(), { ns: [] }), /ns -- at least one/) && await (async () => { const hh = fakeHandle(); return (await rejectsWith(() => CT.runCadence(hh, { ns: [1, 65] }), /n 65/)) && hh.log.length === 0; })());
}

// ============================================================================================================================================
sec("4. THE FORECASTS AND THE REPORT");
const S_ = (median, p90 = median, min = median, max = p90) => ({ n: 60, median, p90, min, max });
const P_ = (nn, lat, card, fast = 0.2) => ({ n: nn, latency: S_(lat), card: S_(card), after: S_(lat - card), fast });
const per0 = () => [P_(0, 2.8, 0.01), P_(1, 3.0, 0.38), P_(2, 3.0, 0.76), P_(4, 3.0, 1.52), P_(8, 3.5, 3.04), P_(16, 7.5, 6.1)];
const mkR = (o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, reps: 60, warmup: 3, ns: [0, 1, 2, 4, 8, 16], sameWords: { 1: true, 2: true, 4: true, 8: true, 16: true }, ordered: true, per: per0(), ...o });
const withP = (nn, p) => per0().map((x) => (x.n === nn ? p : x));
const row = (r, id) => CT.forecastRows(r).find((x) => x.id === id);
{
    ok("six rows R1 to R6, graded on this hardware fixture; on software (or no flag) R3 to R6 NOT READ", eq(CT.forecastRows(mkR()).map((x) => x.id), ["R1", "R2", "R3", "R4", "R5", "R6"]) && CT.forecastRows(mkR()).every((x) => typeof x.held === "boolean") && [true, undefined].every((sw) => CT.forecastRows(mkR({ software: sw })).filter((x) => x.held === null).map((x) => x.id).join() === "R3,R4,R5,R6"));
    ok("R1 at its edge: card at 16 exactly 8 x at 1 holds, a double below misses; the stamps out of order misses", row(mkR({ per: withP(16, P_(16, 7, 3.04)) }), "R1").held === true && row(mkR({ per: withP(16, P_(16, 7, nextDown(3.04))) }), "R1").held === false && row(mkR({ ordered: false }), "R1").held === false);
    ok("R2: every n the same holds; one differing misses; none misses", row(mkR(), "R2").held === true && row(mkR({ sameWords: { 1: true, 2: false } }), "R2").held === false && row(mkR({ sameWords: {} }), "R2").held === false);
    ok("R3 at its edge: a span of 0.5 ms across n = 1, 2, 4 holds, a double over misses; it reads all three", row(mkR({ per: withP(4, P_(4, 3.5, 1.52)) }), "R3").held === true && row(mkR({ per: withP(4, P_(4, nextUp(3.5), 1.52)) }), "R3").held === false && row(mkR({ per: withP(2, P_(2, 2.4, 0.76)) }), "R3").held === false);
    ok("R4 at its edge: the empty pass's latency 2.0 holds, a double below misses", row(mkR({ per: withP(0, P_(0, 2.0, 0)) }), "R4").held === true && row(mkR({ per: withP(0, P_(0, nextDown(2.0), 0)) }), "R4").held === false);
    ok("R5 at its edges: after at n = 16 of 0 and of 3.5 hold; a hair below 0, or above 3.5, misses; it reads after, not latency", [0, 3.5].every((a) => row(mkR({ per: withP(16, { ...P_(16, 9, 6), after: S_(a) }) }), "R5").held === true) && [-Number.MIN_VALUE, nextUp(3.5)].every(   /* nextDown(0) through -0 lands on +MIN_VALUE: the double below 0 is -MIN_VALUE */ (a) => row(mkR({ per: withP(16, { ...P_(16, 1, 0), after: S_(a) }) }), "R5").held === false));
    ok("R6 at its edges: 5 and 40 percent hold; a double outside either misses", [0.05, 0.4].every((x) => row(mkR({ per: withP(1, P_(1, 3, 0.38, x)) }), "R6").held === true) && [nextDown(0.05), nextUp(0.4)].every((x) => row(mkR({ per: withP(1, P_(1, 3, 0.38, x)) }), "R6").held === false));
    ok("an n the run did not time reads NOT READ by name (R1 without n = 16; R4 without n = 0), on any adapter", /n = 16 not timed/.test(row(mkR({ per: per0().filter((x) => x.n !== 16) }), "R1").detail) && row(mkR({ per: per0().filter((x) => x.n !== 16) }), "R1").held === null && row(mkR({ per: per0().filter((x) => x.n !== 0) }), "R4").held === null);
    const L = CT.formatReport(mkR());
    ok("the report: `----` lines; the adapter; one line per n with latency, card, after and the fast share; the words and the order; the six forecasts last", L.every((l) => l.startsWith("  ----  ")) && /n gather passes in one command buffer, each trip alone/.test(L[0]) && /^  ----  n = 0 \(one EMPTY pass\): latency 2.80/.test(L[1]) && /^  ----  n = 16: latency 7.50 .*card 6.10 .*after 1.40 .*under 1.5 ms in 20.0 percent/.test(L[6]) && /n 16 the same; every timed rep's stamps in order: true/.test(L[7]) && eq(L.slice(-6).map((l) => (l.match(/FORECAST (R\d)/) || [])[1]), ["R1", "R2", "R3", "R4", "R5", "R6"]));
}

// ============================================================================================================================================
sec("5. THE COMMAND, through a scripted page runner, and as a child process");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen) => async (o) => { seen.push(o); const r = mkR(); delete r.adapter; delete r.software; return { ok: true, adapter: { vendor: "google", architecture: "swiftshader" }, software: true, pageErrors: [], result: { r, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run exits 0, prints the report then one CADENCE_JSON line, writes --out as the same object; the page gets the options, yaw, ring and axes, and the hardware launch arguments", (await X.main(["--size", "64", "--hardware", "--out", "o"], a.io)) === 0 && /^CADENCE_JSON /.test(a.o.out.at(-1)) && a.o.out.slice(0, -1).every((l) => l.startsWith("  ----  ")) && eq(JSON.parse(a.o.out.at(-1).slice(13)), JSON.parse(a.o.file[1])) && eq(seen[0].args, { size: 64, reps: 60, warmup: 3, frames: 6, yawDeg: 90, advance: 1.5, ring: 2, axes: [1] }) && eq(seen[0].launchArgs, ["--hw"]) && seen[0].script === X.PAGE_SCRIPT);
    const swOf = async (sw) => { const c = io({ runPage: async () => { const r = await good([])({}); if (sw === undefined) delete r.software; else r.software = sw; return r; }, axes: () => [] }); await X.main(["--json"], c.io); return JSON.parse(c.o.out[0].slice(13)).software; };
    ok("software: true when the harness says true or nothing, false only when it says false; --json prints the CADENCE_JSON line alone", (await swOf(true)) === true && (await swOf(undefined)) === true && (await swOf(false)) === false);
    const cases = [[async () => ({ skipped: true, reason: "none" }), /no WebGPU page here: none/], [async () => ({ ok: false, error: "boom" }), /the cadence run did not run: boom/], [async () => ({ ok: true, result: { r: {}, errs: ["lost"] } }), /the device reported errors: lost/]];
    const res = []; for (const [rp, re] of cases) { const c = io({ runPage: rp, axes: () => [] }); res.push((await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0); }
    ok("exit 3 on no browser, a failed page, a device error; exit 2 on a bad option; exit 1 on a failed --out write after the CADENCE_JSON line", res.every(Boolean) && (await X.main(["--frames", "1"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2 && await (async () => { const c = io({ runPage: good([]), axes: () => [] }); c.io.writeFile = () => { throw new Error("disk"); }; return (await X.main(["--out", "x"], c.io)) === 1 && /^CADENCE_JSON /.test(c.o.out.at(-1)) && c.o.err.some((l) => /could not write --out x: disk/.test(l)); })());
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real page and section 6 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "2", "--warmup", "1", "--frames", "3", "--json"]), jc = JSON.parse((rc.stdout.match(/^CADENCE_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real page (size 32) exits 0 with a CADENCE_JSON line, no page error", rc.status === 0 && !!jc && jc.pageErrors.length === 0, rc.stderr.slice(0, 200));
        if (jc) {
            ok("in that page n gather passes give one gather's words for every n (1, 2, 4, 8, 16)", eq(jc.sameWords, { 1: true, 2: true, 4: true, 8: true, 16: true }));
            ok("in that page every timed rep's stamps are in order and as many as its passes (the card's clock sees each repeated pass)", jc.ordered === true);
            ok("every n timed twice, every summary finite", eq(jc.ns, [0, 1, 2, 4, 8, 16]) && jc.per.every((x) => x.latency.n === 2 && [x.latency.median, x.card.median, x.after.median].every(Number.isFinite)) && jc.size === 32);
        }
    }
}

// ============================================================================================================================================
sec("6. THE REGISTERED EXPERIMENT (size 256; n = 0 to 16 gather passes a trip, each alone; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runCadenceFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runCadenceFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran in a page and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean", `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, n = 0, 1, 2, 4, 8, 16, each 60 timed trips", r.size === 256 && eq(r.ns, [0, 1, 2, 4, 8, 16]) && r.per.every((x) => x.latency.n === 60 && x.card.n === 60));
    ok("every summary finite, min <= median <= p90 <= max; no page error", r.per.every((x) => [x.latency, x.card, x.after].every((t) => [t.min, t.median, t.p90, t.max].every(Number.isFinite) && t.min <= t.median && t.median <= t.p90 && t.p90 <= t.max)) && r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 27 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of CT.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", CT.forecastRows(r).every((x) => (r.software && /^R[3-6]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("7. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast R7: ${secs <= 120 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 120 s (the section 7 line is the last the gate prints before its verdict)`);
    ok("R7 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, and the command's and the timing module's headers name the same section and commit",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\*\\*" + id + "\\*\\*").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && ["tools/ship/flyCadence.mjs", "brain/flyCadenceTiming.mjs"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").split("\n")[0].includes(`section ${R.section} (committed at ${R.registeredAt}`))); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
