// WebGLEngine/tools/ship/flyDelivery-selfcheck.mjs -- THE GATE OF brain/flyDeliveryTiming.mjs and tools/ship/flyDelivery.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 25, committed at 279d21090
// before either existed).
//
//   node tools/ship/flyDelivery-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text); the three round trips on scripted pieces (what is submitted, what is awaited, where the clock is read, when the pass clock is on);
// the measurement against a fake handle; the forecasts O1 to O6 at their edges; the report; the command through a scripted page runner; and, where a browser with WebGPU exists, a small real page (booleans and
// counts only) and THE REGISTERED EXPERIMENT, printed. O7 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command at --size 32 --reps 2 --warmup 1 --frames 3 --json
// and printed only: software true; the words the same with the clock on and off in all three frames; R-card above zero in every rep; each round trip timed twice. No time and no done-first share.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 19 one-spot mutants (flyDeliveryTiming D1-D17, flyDelivery X1-X2), the whole gate on each: 17 red by name -- D1 1, D3 4, D4 1, D5 1, D6 4, D7 1, D8 1,
// D10 1, D11 1, D12 1, D13 1, D14 1, D15 1, D16 1, D17 5, X1 4 (the gather built on the raw device: no stamps, and the small real page's R-card row goes red), X2 6 -- and TWO GREEN, each a finding, fixed and re-run:
//   - D2 (the empty round trip not AWAITING onSubmittedWorkDone): the scripted queue's promise resolved at once and logged nothing when it did, so the order could not tell. It resolves a microtask later now
//     and logs it; the (E) row asks for the clock read after it. Re-run: 1 red.
//   - D9 (the panorama's missing stamp read as 0): the row dropped only the gather's stamp. It drops each in turn now. Re-run: 1 red.
// Rows stay 47 (two rows tightened, none added).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyDelivery.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyDelivery.mjs");
const DT = await import("../../brain/flyDeliveryTiming.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyDelivery-selfcheck.mjs"), secRows = []; let secName = "(setup)";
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
ok("register 25's configuration: size 256, 40 timed and 3 warm-up round trips, the turn frame's flight of 6 and 90 degrees, a ring of 2", eq(DT.DELIVERY_REGISTERED, { size: 256, reps: 40, warmup: 3, frames: 6, yawDeg: 90, ring: 2 }) && Object.isFrozen(DT.DELIVERY_REGISTERED));
ok("register 25's thresholds: 0.1 ms slack and 90 percent (O2), 0.5 ms (O3, O4), 0.6 (O5), 1.0 ms (O6); the tiny read-back 16 bytes", eq(DT.DELIVERY_THRESHOLDS, { doneSlackMs: 0.1, doneFirstShare: 0.9, emptyMs: 0.5, waitMs: 0.5, tinyOverMap: 0.6, emptySpreadMs: 1.0 }) && Object.isFrozen(DT.DELIVERY_THRESHOLDS) && DT.TINY_BYTES === 16);
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration; refusals by name: size 7, reps 0, frames 1", eq(R({}).opts, { size: 256, reps: 40, warmup: 3, frames: 6, hardware: false, json: false, out: null }) && [[{ "--size": "7" }, /--size 7/], [{ "--reps": "0" }, /--reps 0/], [{ "--frames": "1" }, /--frames 1/]].every(([v, re]) => R(v).ok === false && re.test(R(v).message)));
    ok("deliveryArgs: the registered yaw and ring and register 19's advance, the rest handed through", eq(X.deliveryArgs({ size: 1, reps: 2, warmup: 3, frames: 4, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, yawDeg: 90, advance: 1.5, ring: 2, axes: [9] }));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyDeliveryTiming.mjs")', 'import("/brain/flyPassClock.mjs")', "clock = PC.createPassClock(dev.gpu);", "PG.createPageGather({ gpu: clock.device, lumaBuffer: batch.buffer, size: a.size, axes, P: flight[0].P, ring: a.ring })",
        "MF.turnFlight({ frames: a.frames, yawDeg: a.yawDeg })", "TT.makeTurnHandle({ gpu: dev.gpu,", "DT.makeDeliveryHandle({ gpu: dev.gpu, turn: h, gather, clock })", "DT.runDelivery(dh, { reps: a.reps, warmup: a.warmup })", "r.size = a.size;", "dh.destroy()", "clock.destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): the gather built on the pass clock's device, the turning flight, the turn handle, the delivery handle and its run, everything destroyed", needs.every((x) => S.includes(x)), needs.filter((x) => !S.includes(x)).join(" | "));
    const { parseArgs } = await import("./cliArgs.mjs"), sp = X.DELIVERY_SPEC, p = parseArgs(["--sise", "64"], sp), g = parseArgs(["--size", "64", "--json"], sp);
    ok("DELIVERY_SPEC: exactly the options --frames --out --reps --size --warmup and the flags --hardware and --json, frozen; parseArgs reads --size 64 (as a number) and --json through it, and refuses a misspelt option",
        Object.isFrozen(sp) && eq(Object.keys(sp.values).sort(), ["--frames", "--out", "--reps", "--size", "--warmup"]) && eq([...sp.flags].sort(), ["--hardware", "--json"]) && g.errors.length === 0 && g.values["--size"] === 64 && g.flags.has("--json") && p.errors.some((e) => /unknown option --sise -- did you mean --size\?/.test(e)));
}

// ============================================================================================================================================
sec("2. THE THREE ROUND TRIPS, on scripted pieces (the page's clock moves 1 ms per reading; the device answers in microtasks)");
const scripted = ({ cardOf = () => ({ pano: 0.25, gather: 0.5 }), supported = true, failSubmit = false } = {}) => {
    const log = []; let t = 0, serial = 0;
    const now = () => { log.push("now"); return t++; };
    const buf = (o) => ({ ...o, async mapAsync(m) { log.push(["map", o.size, m]); }, unmap() { log.push(["unmap", o.size]); }, destroy() { log.push(["destroy", o.size]); } });
    const gpu = { queue: { submit(x) { log.push(["submit", x.length]); }, onSubmittedWorkDone() { log.push("done?"); return Promise.resolve().then(() => log.push("doneOK")); } },   /* ADDED AFTER THE SWEEP (D2): it resolves a microtask later, and says so */
        createBuffer(o) { log.push(["createBuffer", o.size, o.usage]); return buf(o); },
        createCommandEncoder() { return { copyBufferToBuffer(a, ao, b, bo, n) { log.push(["copy", a.usage, b.usage, n]); }, finish() { return "CB"; } }; } };
    let on = false; const clock = { supported, on() { on = true; log.push("clockOn"); }, off() { on = false; log.push("clockOff"); }, labels(l) { log.push(["labels", l]); }, async read() { log.push("read"); return cardOf(); } };
    const turn = { F: 3, async capture(k) { log.push(["capture", k]); }, async submitWay(w, k) { log.push(["submitWay", w, k, on]); if (failSubmit) throw new Error("boom"); return { serial: serial++, k, mapped: Promise.resolve().then(() => log.push("mapped")) }; } };
    const gather = { async collect(tk) { log.push(["collect", tk.serial]); return Float32Array.from([tk.k, on ? 1 : 0]); } };
    return { log, env: { gpu, turn, gather, clock, now, U: { COPY_SRC: 4, COPY_DST: 8, MAP_READ: 1 }, M: { READ: 1 } } };
};
{
    const s = scripted();
    ok("makeDeliveryHandle refuses: a queue without onSubmittedWorkDone, a turn handle without submitWay or capture, a clock without timestamp-query", throwsWith(() => DT.makeDeliveryHandle({ ...s.env, gpu: { queue: {} } }), /onSubmittedWorkDone/) && throwsWith(() => DT.makeDeliveryHandle({ ...s.env, turn: { capture() {} } }), /turn is flyTurnTiming's handle/) && throwsWith(() => DT.makeDeliveryHandle({ ...scripted({ supported: false }).env }), /no timestamp-query/));
    const h = DT.makeDeliveryHandle(s.env);
    s.log.length = 0; const e = await h.empty();
    ok("(E): the clock read, an EMPTY submit, onSubmittedWorkDone AWAITED (the clock read only after it resolves), the clock read: 1 ms here", eq(s.log, ["now", ["submit", 0], "done?", "doneOK", "now"]) && e === 1);
    s.log.length = 0; const c1 = await h.tiny();
    ok("(C): two 16-byte buffers made once (COPY_SRC|COPY_DST, COPY_DST|MAP_READ); the clock read; ONE command buffer copying 16 bytes, submitted; the map awaited; the clock read; then unmapped", eq(s.log, [["createBuffer", 16, 12], ["createBuffer", 16, 9], "now", ["copy", 12, 9, 16], ["submit", 1], ["map", 16, 1], "now", ["unmap", 16]]) && c1 === 1);
    s.log.length = 0; await h.tiny();
    ok("(C) again: the same two buffers, none made", !s.log.some((x) => x[0] === "createBuffer"));
    s.log.length = 0; const st = await h.stamped(2);
    const idx = (p) => s.log.findIndex(p), noMap = () => s.log.filter((x) => x !== "mapped");   // the scripted map resolves in a microtask, so it may log at any point after the submit
    ok("(R) stamped: labels pano and gather; the clock ON for the turn frame's submit (frame k, way R) and OFF right after; the page's clock read before that submit", eq(noMap().slice(0, 5), [["labels", ["pano", "gather"]], "clockOn", "now", ["submitWay", "R", 2, true], "clockOff"]));
    ok("(R) stamped: done and map watched after the submit, the page's clock read when EACH resolves; then the ticket collected; then the stamps read; card = pano + gather", idx((x) => x === "done?") > idx((x) => x[0] === "submitWay") && idx((x) => x === "mapped") > idx((x) => x[0] === "submitWay") && idx((x) => x[0] === "collect") > idx((x) => x === "mapped") && s.log.at(-1) === "read" && st.card === 0.75 && eq(Array.from(st.raw), [2, 0]));
    ok("(R) stamped: done and map are ms from the reading before the submit (one reading each, after it), so both are at least 1 here and differ by the readings between", st.done >= 1 && st.map >= 1 && st.done !== st.map && Number.isInteger(st.done) && Number.isInteger(st.map));
    const sf = scripted({ failSubmit: true }), hf = DT.makeDeliveryHandle(sf.env);
    ok("(R) stamped: a submit that throws leaves the clock OFF", await rejectsWith(() => hf.stamped(0), /boom/) && sf.log.includes("clockOff") && sf.log.indexOf("clockOff") > sf.log.indexOf("clockOn"));
    // ADDED AFTER THE SWEEP (D9: the panorama's missing stamp read as 0 was green -- the row dropped only the gather's). Each pass's stamp missing in turn.
    const cardWithout = async (keep) => DT.makeDeliveryHandle(scripted({ cardOf: () => keep }).env).stamped(0).then((x) => x.card);
    ok("(R) stamped: a missing stamp -- the panorama's or the gather's -- makes R-card NaN, not a smaller number", Number.isNaN(await cardWithout({ pano: 0.25 })) && Number.isNaN(await cardWithout({ gather: 0.5 })));
    s.log.length = 0; const pl = await h.plain(1);
    ok("(R) plain: the turn frame with the clock OFF, its words collected; no stamps read", eq(s.log.filter((x) => x !== "mapped"), [["submitWay", "R", 1, false], ["collect", 1]]) && eq(Array.from(pl), [1, 0]));
    s.log.length = 0; await h.capture();
    ok("capture(): the turn handle's capture of frame 0", eq(s.log, [["capture", 0]]));
    s.log.length = 0; h.destroy(); h.destroy();
    ok("destroy(): the two buffers, once", eq(s.log, [["destroy", 16], ["destroy", 16]]));
}

// ============================================================================================================================================
sec("3. THE MEASUREMENT, against a fake handle");
const fakeHandle = ({ F = 3, rOf = (i) => ({ done: 1, map: 2, card: 0.5 }), wordsOn = (k) => [k], wordsOff = (k) => [k] } = {}) => {
    const log = []; let e = 0, c = 0, r = 0;
    return { log, F, async capture() { log.push("CAP"); }, async plain(k) { log.push("P" + k); return Float32Array.from(wordsOff(k)); },
        async stamped(k) { log.push("S" + k); const x = rOf(Math.max(0, r++ - F));   /* the correctness pass's F calls all take rep 0; the timed reps count from 0 */ return { ...x, raw: Float32Array.from(wordsOn(k)) }; },
        async empty() { log.push("E"); return 10 + e++; }, async tiny() { log.push("C"); return 20 + c++; } };
};
{
    const h = fakeHandle(), r = await DT.runDelivery(h, { reps: 2, warmup: 1 });
    ok("runDelivery: the capture; per frame the words off then on; then (E), (C) and (R) each warmup + reps, alone and in that order; (R) cycles the flight", h.log.join() === "CAP,P0,S0,P1,S1,P2,S2,E,E,E,C,C,C,S0,S1,S2");
    ok("the warm-ups are dropped: (E) 11 and 12 kept, (C) 21 and 22", r.empty.n === 2 && r.empty.min === 11 && r.empty.max === 12 && r.tiny.min === 21 && r.tiny.max === 22);
    ok("the words: the same with the clock on and off in every frame here; one frame differing reads as different there only", eq(r.sameWords, [true, true, true]) && eq((await DT.runDelivery(fakeHandle({ wordsOn: (k) => [k === 1 ? 9 : k] }), { reps: 1, warmup: 0 })).sameWords, [true, false, true]));
    const rr = await DT.runDelivery(fakeHandle({ rOf: (i) => [{ done: 1, map: 3, card: 0.5 }, { done: 2, map: 4, card: 1.5 }, { done: 9, map: 5, card: 0.25 }][i % 3] }), { reps: 3, warmup: 0 });
    ok("R-done, R-map, R-card summarized over the timed reps; R-wait is map - card REP BY REP (2.5, 2.5, 4.75), not the difference of medians", eq([rr.rDone.median, rr.rMap.median, rr.rCard.median], [2, 4, 0.5]) && eq([rr.rWait.min, rr.rWait.median, rr.rWait.max], [2.5, 2.5, 4.75]));
    ok("doneFirst: the share of reps whose done came no later than map + 0.1 ms (two of three here)", Math.abs(rr.doneFirst - 2 / 3) < 1e-15);
    const edge = await DT.runDelivery(fakeHandle({ rOf: (i) => (i === 0 ? { done: 2.1, map: 2, card: 1 } : { done: nextUp(2.1), map: 2, card: 1 }) }), { reps: 2, warmup: 0 });
    ok("doneFirst at its edge: done exactly map + 0.1 counts, a double later does not", edge.doneFirst === 0.5);
    ok("cardPositive: true when every timed rep's card is above zero; one rep at 0 makes it false", r.cardPositive === true && (await DT.runDelivery(fakeHandle({ rOf: (i) => ({ done: 1, map: 2, card: i === 1 ? 0 : 1 }) }), { reps: 2, warmup: 0 })).cardPositive === false);
    ok("refusals by name: reps 0; warmup -1", await rejectsWith(() => DT.runDelivery(fakeHandle(), { reps: 0 }), /runDelivery: reps 0/) && await rejectsWith(() => DT.runDelivery(fakeHandle(), { warmup: -1 }), /runDelivery: warmup -1/));
}

// ============================================================================================================================================
sec("4. THE FORECASTS AND THE REPORT");
const S_ = (median, p90 = median, min = median, max = p90) => ({ n: 40, median, p90, min, max });
const mkR = (o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, reps: 40, warmup: 3, frames: 6, sameWords: Array(6).fill(true), cardPositive: true, doneFirst: 1,
    empty: S_(1, 2, 0.5, 3), tiny: S_(1.2), rDone: S_(1.4), rMap: S_(1.5), rCard: S_(0.45), rWait: S_(1.05), ...o });
const row = (r, id) => DT.forecastRows(r).find((x) => x.id === id);
{
    ok("six rows O1 to O6, graded on this hardware fixture; on software (or no flag) O3 to O6 NOT READ", eq(DT.forecastRows(mkR()).map((x) => x.id), ["O1", "O2", "O3", "O4", "O5", "O6"]) && DT.forecastRows(mkR()).every((x) => typeof x.held === "boolean") && [true, undefined].every((sw) => DT.forecastRows(mkR({ software: sw })).filter((x) => x.held === null).map((x) => x.id).join() === "O3,O4,O5,O6"));
    ok("O1: the same words and every card above zero holds; one frame differing, a zero card, or no frames misses", row(mkR(), "O1").held === true && row(mkR({ sameWords: [true, false, true, true, true, true] }), "O1").held === false && row(mkR({ cardPositive: false }), "O1").held === false && row(mkR({ sameWords: [] }), "O1").held === false);
    ok("O2 at its edge: 90 percent holds, a double below misses", row(mkR({ doneFirst: 0.9 }), "O2").held === true && row(mkR({ doneFirst: nextDown(0.9) }), "O2").held === false);
    ok("O3 at its edge: (E)'s median 0.5 ms holds, a double below misses", row(mkR({ empty: S_(0.5, 2, 0, 3) }), "O3").held === true && row(mkR({ empty: S_(nextDown(0.5), 2, 0, 3) }), "O3").held === false);
    ok("O4 at its edge: R-wait's median 0.5 ms holds, a double below misses; it reads R-wait, not R-map", row(mkR({ rWait: S_(0.5) }), "O4").held === true && row(mkR({ rWait: S_(nextDown(0.5)), rMap: S_(9) }), "O4").held === false);
    ok("O5 at its edge: (C) exactly 0.6 x R-map holds, a double below misses", row(mkR({ tiny: S_(0.6), rMap: S_(1) }), "O5").held === true && row(mkR({ tiny: S_(nextDown(0.6)), rMap: S_(1) }), "O5").held === false);
    ok("O6 at its edge: (E)'s p90 - min exactly 1.0 ms holds, a hair less misses; it reads p90 and min", row(mkR({ empty: S_(1, 1.5, 0.5, 9) }), "O6").held === true && row(mkR({ empty: S_(1, nextDown(1.5), 0.5, 9) }), "O6").held === false);
    const L = DT.formatReport(mkR());
    ok("the report: `----` lines; the adapter; (E), (C), R-done, R-map, R-card and R-wait each with median and p90; the done-first share and the words; the six forecasts last", L.every((l) => l.startsWith("  ----  ")) && /each round trip submitted and awaited alone/.test(L[0]) && /\(E\) THE EMPTY ROUND TRIP.*median 1.00, 90th percentile 2.00 \(min 0.50, max 3.00\)/.test(L[1]) && /\(C\) THE TINY READ-BACK \(16 bytes/.test(L[2]) && /R-wait \(R-map - R-card, rep by rep\): median 1.05/.test(L[6]) && /in 100.0 percent of reps; .*frame 5 the same/.test(L[7]) && eq(L.slice(-6).map((l) => (l.match(/FORECAST (O\d)/) || [])[1]), ["O1", "O2", "O3", "O4", "O5", "O6"]));
}

// ============================================================================================================================================
sec("5. THE COMMAND, through a scripted page runner, and as a child process");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen) => async (o) => { seen.push(o); const r = mkR(); delete r.adapter; delete r.software; return { ok: true, adapter: { vendor: "google", architecture: "swiftshader" }, software: true, pageErrors: [], result: { r, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run exits 0, prints the report then one DELIVERY_JSON line, writes --out as the same object; the page gets the options, yaw, ring and axes, and the hardware launch arguments", (await X.main(["--size", "64", "--hardware", "--out", "o"], a.io)) === 0 && /^DELIVERY_JSON /.test(a.o.out.at(-1)) && a.o.out.slice(0, -1).every((l) => l.startsWith("  ----  ")) && eq(JSON.parse(a.o.out.at(-1).slice(14)), JSON.parse(a.o.file[1])) && eq(seen[0].args, { size: 64, reps: 40, warmup: 3, frames: 6, yawDeg: 90, advance: 1.5, ring: 2, axes: [1] }) && eq(seen[0].launchArgs, ["--hw"]) && seen[0].script === X.PAGE_SCRIPT);
    const swOf = async (sw) => { const c = io({ runPage: async () => { const r = await good([])({}); if (sw === undefined) delete r.software; else r.software = sw; return r; }, axes: () => [] }); await X.main(["--json"], c.io); return JSON.parse(c.o.out[0].slice(14)).software; };
    ok("software: true when the harness says true or nothing, false only when it says false; --json prints the DELIVERY_JSON line alone", (await swOf(true)) === true && (await swOf(undefined)) === true && (await swOf(false)) === false);
    const cases = [[async () => ({ skipped: true, reason: "none" }), /no WebGPU page here: none/], [async () => ({ ok: false, error: "boom" }), /the delivery run did not run: boom/], [async () => ({ ok: true, result: { r: {}, errs: ["lost"] } }), /the device reported errors: lost/]];
    const res = []; for (const [rp, re] of cases) { const c = io({ runPage: rp, axes: () => [] }); res.push((await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0); }
    ok("exit 3 on no browser, a failed page, a device error; exit 2 on a bad option; exit 1 on a failed --out write after the DELIVERY_JSON line", res.every(Boolean) && (await X.main(["--frames", "1"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2 && await (async () => { const c = io({ runPage: good([]), axes: () => [] }); c.io.writeFile = () => { throw new Error("disk"); }; return (await X.main(["--out", "x"], c.io)) === 1 && /^DELIVERY_JSON /.test(c.o.out.at(-1)) && c.o.err.some((l) => /could not write --out x: disk/.test(l)); })());
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real page and section 6 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "2", "--warmup", "1", "--frames", "3", "--json"]), jc = JSON.parse((rc.stdout.match(/^DELIVERY_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real page (size 32, a flight of 3) exits 0 with a DELIVERY_JSON line, no page error", rc.status === 0 && !!jc && jc.pageErrors.length === 0, rc.stderr.slice(0, 200));
        if (jc) {
            ok("in that page the stamps change nothing: the turn frame's words with the pass clock on equal them with it off, in all three frames", eq(jc.sameWords, [true, true, true]));
            ok("in that page every stamped rep's R-card is above zero (the device grants timestamp-query and the stamps land on the gather's passes)", jc.cardPositive === true);
            ok("every round trip timed twice, every summary finite, R-wait = what R-map and R-card leave (its min within R-map's max)", [jc.empty, jc.tiny, jc.rDone, jc.rMap, jc.rCard, jc.rWait].every((s) => s.n === 2 && [s.min, s.median, s.p90, s.max].every(Number.isFinite)) && jc.rWait.min <= jc.rMap.max && jc.size === 32);
        }
    }
}

// ============================================================================================================================================
sec("6. THE REGISTERED EXPERIMENT (size 256; the empty round trip, the tiny read-back and the stamped turn frame, each alone; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runDeliveryFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runDeliveryFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran in a page and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean", `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 40 timed round trips of each kind, the words checked in all 6 frames", r.size === 256 && [r.empty, r.tiny, r.rDone, r.rMap, r.rCard, r.rWait].every((s) => s.n === 40) && r.sameWords.length === 6);
    ok("every summary finite, min <= median <= p90 <= max; no page error", [r.empty, r.tiny, r.rDone, r.rMap, r.rCard, r.rWait].every((t) => [t.min, t.median, t.p90, t.max].every(Number.isFinite) && t.min <= t.median && t.median <= t.p90 && t.p90 <= t.max) && r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 25 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of DT.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", DT.forecastRows(r).every((x) => (r.software && /^O[3-6]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("7. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast O7: ${secs <= 120 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 120 s (the section 7 line is the last the gate prints before its verdict)`);
    ok("O7 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, and the command's and the timing module's headers name the same section and commit",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\*\\*" + id + "\\*\\*").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && ["tools/ship/flyDelivery.mjs", "brain/flyDeliveryTiming.mjs"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").split("\n")[0].includes(`section ${R.section} (committed at ${R.registeredAt}`))); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
