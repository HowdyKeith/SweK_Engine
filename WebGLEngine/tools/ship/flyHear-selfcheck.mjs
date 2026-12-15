// WebGLEngine/tools/ship/flyHear-selfcheck.mjs -- THE GATE OF brain/flyHearTiming.mjs and tools/ship/flyHear.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 28, committed at 1f881b8d4 before
// either existed).
//
//   node tools/ship/flyHear-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text, the MessageChannel yield included); the six ways on scripted pieces (what each poke sends, how often, where the page's clock is
// read, the cap on a map that never resolves); the measurement against a fake handle; the forecasts S1 to S6 at their edges; the report; the command through a scripted page runner; and, where a browser with
// WebGPU exists, a small real page (booleans only) and THE REGISTERED EXPERIMENT, printed. S7 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command at --size 32 --reps 2 --warmup 1 --frames 3 --json
// and printed only: software true; every way's words the same as (A)'s in all three frames; every poking way's median pokes at least 1; each way timed twice and every median finite. No time.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 15 one-spot mutants (flyHearTiming H1-H14, flyHear X1), each gate run STOPPED where section 6 (the registered run) begins: ALL 15 RED BY NAME --
// H1 (E sending a command buffer) 1, H2 (D sending nothing) 1, H3 (W's word fixed) 1, H4 (P without its pass) 1, H5 (the clock read after the unmap) 6, H6 (the clock read after the submit) 2, H7 (Y poking) 2,
// H8 (the pokes lost for all but E) 4, H9 (words without the reset) 1, H10 (words always the same) 1, H11 (fastestPoker counting A and Y) 1, H12 (S2 one-sided) 1, H13 (S6 over the pokers only) 1, H14 (S1
// without its poke check) 1, X1 (the page yielding by setTimeout) 1. None green; nothing added after the sweep.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyHear.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyHear.mjs");
const HT = await import("../../brain/flyHearTiming.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyHear-selfcheck.mjs"), secRows = []; let secName = "(setup)";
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
ok("register 28's configuration: size 256, 40 timed and 3 warm-up trips a way, the turning page's flight and ring", eq(HT.HEAR_REGISTERED, { size: 256, reps: 40, warmup: 3, frames: 6, yawDeg: 90, ring: 2 }) && Object.isFrozen(HT.HEAR_REGISTERED));
ok("register 28's thresholds 0.5 ms (S2), 0.6 (S3 to S5), 1.5 ms (S6); the ways A, Y, E, D, W, P in that order, the pokers E, D, W, P; a cap of 100000 turns", eq(HT.HEAR_THRESHOLDS, { yieldSameMs: 0.5, fasterOverA: 0.6, fastestMs: 1.5 }) && eq(HT.HEAR_WAYS, ["A", "Y", "E", "D", "W", "P"]) && eq(HT.POKERS, ["E", "D", "W", "P"]) && HT.POKE_CAP === 100000 && Object.isFrozen(HT.POKERS));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration; refusals by name: size 7, reps 0, frames 1", eq(R({}).opts, { size: 256, reps: 40, warmup: 3, frames: 6, hardware: false, json: false, out: null }) && [[{ "--size": "7" }, /--size 7/], [{ "--reps": "0" }, /--reps 0/], [{ "--frames": "1" }, /--frames 1/]].every(([v, re]) => R(v).ok === false && re.test(R(v).message)));
    ok("hearArgs: the turning page's yaw and ring and register 19's advance, the rest handed through", eq(X.hearArgs({ size: 1, reps: 2, warmup: 3, frames: 4, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, yawDeg: 90, advance: 1.5, ring: 2, axes: [9] }));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyHearTiming.mjs")', "const ch = new MessageChannel(), waiters = []; ch.port1.onmessage = () => { const w = waiters.shift(); if (w) w(); };", "const yieldTask = () => new Promise((res) => { waiters.push(res); ch.port2.postMessage(0); });",
        "TT.makeTurnHandle({ gpu: dev.gpu,", "HT.makeHearHandle({ gpu: dev.gpu, gather, turn: h, flight, yieldTask })", "HT.runHear(dh, { reps: a.reps, warmup: a.warmup })", "ch.port1.close();", "r.size = a.size;", "dh.destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): a MessageChannel yield (no setTimeout clamp), the turn handle (its capture), the hearing handle and its run, everything destroyed", needs.every((x) => S.includes(x)) && !/setTimeout/.test(S), needs.filter((x) => !S.includes(x)).join(" | "));
    const { parseArgs } = await import("./cliArgs.mjs"), sp = X.HEAR_SPEC, p = parseArgs(["--sise", "64"], sp), g = parseArgs(["--size", "64", "--json"], sp);
    ok("HEAR_SPEC: exactly the options --frames --out --reps --size --warmup and the flags --hardware and --json, frozen; parseArgs reads --size 64 (as a number) and --json through it, and refuses a misspelt option",
        Object.isFrozen(sp) && eq(Object.keys(sp.values).sort(), ["--frames", "--out", "--reps", "--size", "--warmup"]) && eq([...sp.flags].sort(), ["--hardware", "--json"]) && g.errors.length === 0 && g.values["--size"] === 64 && g.flags.has("--json") && p.errors.some((e) => /unknown option --sise -- did you mean --size\?/.test(e)));
}

// ============================================================================================================================================
sec("2. THE SIX WAYS, on scripted pieces (the page's clock moves 1 ms per reading; the map resolves on the third yield)");
const scripted = ({ resolveAfter = 3 } = {}) => {
    const log = []; let t = 0, ticks = 0, resolveMap = null;
    const now = () => { log.push("now"); return t++; };
    const mkBuf = (o) => ({ size: o.size, mapAsync() { log.push("map?"); return new Promise((res) => { resolveMap = () => { log.push("mapOK"); res(); }; if (resolveAfter === 0) resolveMap(); }); }, getMappedRange() { return Float32Array.from([7, 8]).buffer; }, unmap() { log.push("unmap"); }, destroy() { log.push(["destroy", o.size]); } });
    const gpu = { queue: { submit(x) { log.push(["submit", x.length]); }, onSubmittedWorkDone() { log.push("done?"); return Promise.resolve(); }, writeBuffer(b, o, d) { log.push(["write", b.size, d.byteLength, d[0]]); } },
        createBuffer(o) { log.push(["createBuffer", o.size, o.usage]); return mkBuf(o); }, createCommandEncoder() { log.push("encoder"); return { beginComputePass() { log.push("emptyPass"); return { end() {} }; }, finish() { log.push("finish"); return "CB"; } }; } };
    const gather = { outWords: 2, setPose(P) { log.push(["pose", P]); }, encodeParts(e, parts) { log.push(["parts", JSON.stringify(Object.keys(parts))]); }, resetOut() { log.push("resetOut"); } };
    const yieldTask = async () => { log.push("yield"); ticks++; if (resolveAfter > 0 && ticks === resolveAfter && resolveMap) resolveMap(); };
    const turn = { async capture(k) { log.push(["capture", k]); } };
    return { log, env: { gpu, gather, turn, flight: [{ P: "P0" }, { P: "P1" }, { P: "P2" }], yieldTask, now, U: { COPY_DST: 4, MAP_READ: 8 }, M: { READ: 1 } }, ticks: () => ticks };
};
{
    const s = scripted();
    ok("makeHearHandle refuses: a queue without onSubmittedWorkDone or writeBuffer, a gather without encodeParts, no turn handle, an empty flight, no yieldTask", throwsWith(() => HT.makeHearHandle({ ...s.env, gpu: { queue: { onSubmittedWorkDone() {} } } }), /writeBuffer/) && throwsWith(() => HT.makeHearHandle({ ...s.env, gather: {} }), /encodeParts/) && throwsWith(() => HT.makeHearHandle({ ...s.env, turn: null }), /turn is flyTurnTiming's handle/) && throwsWith(() => HT.makeHearHandle({ ...s.env, flight: [] }), /at least one frame/) && throwsWith(() => HT.makeHearHandle({ ...s.env, yieldTask: null }), /yieldTask/));
    const body = (log) => log.filter((x) => x[0] !== "createBuffer");
    const tripOf = async (w) => { const sc = scripted({ resolveAfter: w === "A" ? 0 : 3 }), h = HT.makeHearHandle(sc.env); const r = await h.trip(w, 1); return { r, log: body(sc.log), sc }; };
    const head = ["encoder", ["pose", "P1"], ["parts", JSON.stringify(["copyTo"])], "finish", "now", ["submit", 1], "map?"];
    const A = await tripOf("A");
    ok("(A) (its map resolving at once here): an encoder; the pose written; the panorama, gather and copy in that encoder; the command buffer finished; THEN the clock read and the ONE submit; the map started and awaited -- no yield, no poke; then the clock and the unmap", eq(A.log, [...head, "mapOK", "now", "unmap"]) && A.r.pokes === 0 && A.r.ms === 1);
    const Y = await tripOf("Y");
    ok("(Y): yield until the map resolves (three yields here), sending NOTHING; pokes 0; the clock read after the map resolves, before the unmap", eq(Y.log, [...head, "yield", "yield", "yield", "mapOK", "now", "unmap"]) && Y.r.pokes === 0 && Y.r.ms === 1);
    const E = await tripOf("E");
    ok("(E): each turn an EMPTY submit (no command buffer) then a yield, until the map resolves: three pokes", eq(E.log.slice(7), [["submit", 0], "yield", ["submit", 0], "yield", ["submit", 0], "yield", "mapOK", "now", "unmap"]) && E.r.pokes === 3);
    const D = await tripOf("D");
    ok("(D): each turn onSubmittedWorkDone() -- called, NOT awaited -- then a yield: three pokes", eq(D.log.slice(7), ["done?", "yield", "done?", "yield", "done?", "yield", "mapOK", "now", "unmap"]) && D.r.pokes === 3);
    const W = await tripOf("W");
    ok("(W): each turn a 4-byte write into the 16-byte scratch buffer (its word counting up: 1, 2, 3), then a yield: three pokes; the scratch made once, COPY_DST", eq(W.log.slice(7), [["write", 16, 4, 1], "yield", ["write", 16, 4, 2], "yield", ["write", 16, 4, 3], "yield", "mapOK", "now", "unmap"]) && W.r.pokes === 3 && eq(W.sc.log.filter((x) => x[0] === "createBuffer"), [["createBuffer", 8, 12], ["createBuffer", 16, 4]]));
    const P = await tripOf("P");
    ok("(P): each turn a new encoder with ONE empty compute pass, submitted, then a yield: three pokes", eq(P.log.slice(7), ["encoder", "emptyPass", "finish", ["submit", 1], "yield", "encoder", "emptyPass", "finish", ["submit", 1], "yield", "encoder", "emptyPass", "finish", ["submit", 1], "yield", "mapOK", "now", "unmap"]) && P.r.pokes === 3);
    const s0 = scripted({ resolveAfter: 0 }), h0 = HT.makeHearHandle(s0.env), r0 = await h0.trip("E", 0);
    ok("a map already resolved when the loop starts: one poke and one yield, not none (the loop's check comes after a turn)", r0.pokes === 1 && s0.ticks() === 1);
    const sn = scripted({ resolveAfter: -1 }), hn = HT.makeHearHandle(sn.env);
    ok("a map that never resolves is refused by name after 100000 turns (not an endless loop), for a poking way and for (Y)", await rejectsWith(() => hn.trip("D", 0), /way D waited 100000 turns and the map never resolved/) && await rejectsWith(() => HT.makeHearHandle(scripted({ resolveAfter: -1 }).env).trip("Y", 0), /way Y waited 100000 turns/));
    ok("an unknown way, and a frame outside the flight, are refused by name before anything is sent", await (async () => { const sc = scripted(), h = HT.makeHearHandle(sc.env); const a = await rejectsWith(() => h.trip("Z", 0), /way Z -- one of A, Y, E, D, W, P/); const b = await rejectsWith(() => h.trip("A", 3), /frame 3 -- 0 to 2/); return a && b && !sc.log.some((x) => x[0] === "submit"); })());
    const sw = scripted(), hw = HT.makeHearHandle(sw.env), ww = await hw.words("W", 2);
    ok("words(w, k): the output reset to the sentinel, frame k submitted and waited for way w (its pokes sent), its words read", sw.log[0] === "resetOut" && eq(body(sw.log).slice(1, 3), ["encoder", ["pose", "P2"]]) && sw.log.some((x) => x[0] === "write") && eq(Array.from(ww), [7, 8]));
    const sd = scripted(), hd = HT.makeHearHandle(sd.env); await hd.trip("W", 0); await hd.capture(); sd.log.length = 0; hd.destroy(); hd.destroy();
    ok("capture(): the turn handle's; destroy(): the staging and the scratch buffer, once each", eq(sd.log, [["destroy", 8], ["destroy", 16]]));
}

// ============================================================================================================================================
sec("3. THE MEASUREMENT, against a fake handle");
const fakeHandle = ({ F = 3, tripOf = (w, i) => ({ ms: { A: 3, Y: 3, E: 3, D: 2, W: 1.5, P: 1.4 }[w] + i, pokes: HT.POKERS.includes(w) ? 5 : 0 }), wordsOf = (w, k) => [k] } = {}) => {
    const log = [], cnt = {};
    return { log, F, async capture() { log.push("CAP"); }, async words(w, k) { log.push("W" + w + k); return Float32Array.from(wordsOf(w, k)); },
        async trip(w, k) { log.push(w + k); cnt[w] = (cnt[w] || 0) + 1; return tripOf(w, cnt[w] - 1); } };
};
{
    const h = fakeHandle(), r = await HT.runHear(h, { reps: 2, warmup: 1 });
    ok("runHear: the capture; (A)'s words per frame; every other way's per frame; then each way's trips in its own block of warmup + reps, frame i mod F, in HEAR_WAYS order", h.log.join() === "CAP,WA0,WA1,WA2,WY0,WY1,WY2,WE0,WE1,WE2,WD0,WD1,WD2,WW0,WW1,WW2,WP0,WP1,WP2,A0,A1,A2,Y0,Y1,Y2,E0,E1,E2,D0,D1,D2,W0,W1,W2,P0,P1,P2");
    ok("the warm-ups are dropped: (A)'s kept 4 and 5; the pokes summarized per way (5 for a poker, 0 for A and Y)", r.per.A.ms.min === 4 && r.per.A.ms.max === 5 && HT.HEAR_WAYS.every((w) => r.per[w].ms.n === 2 && r.per[w].pokes.median === (HT.POKERS.includes(w) ? 5 : 0)));
    ok("sameWords: each way but (A) against (A), frame by frame; one frame of (P) differing reads as different there only", eq(Object.keys(r.sameWords), ["Y", "E", "D", "W", "P"]) && Object.values(r.sameWords).every((v) => eq(v, [true, true, true])) && eq((await HT.runHear(fakeHandle({ wordsOf: (w, k) => [w === "P" && k === 1 ? 9 : k] }), { reps: 1, warmup: 0 })).sameWords.P, [true, false, true]));
    ok("refusals by name: reps 0; warmup -1", await rejectsWith(() => HT.runHear(fakeHandle(), { reps: 0 }), /runHear: reps 0/) && await rejectsWith(() => HT.runHear(fakeHandle(), { warmup: -1 }), /runHear: warmup -1/));
}

// ============================================================================================================================================
sec("4. THE FORECASTS AND THE REPORT");
const S_ = (median, p90 = median, min = median, max = p90) => ({ n: 40, median, p90, min, max });
const PER = (o = {}) => { const base = { A: 3.0, Y: 3.0, E: 3.0, D: 2.0, W: 1.5, P: 1.4, ...o }; const out = {}; for (const w of HT.HEAR_WAYS) out[w] = { ms: S_(base[w]), pokes: S_(HT.POKERS.includes(w) ? 7 : 0) }; return out; };
const sw6 = () => ({ Y: Array(6).fill(true), E: Array(6).fill(true), D: Array(6).fill(true), W: Array(6).fill(true), P: Array(6).fill(true) });
const mkR = (o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, reps: 40, warmup: 3, frames: 6, sameWords: sw6(), per: PER(), ...o });
const row = (r, id) => HT.forecastRows(r).find((x) => x.id === id);
{
    ok("six rows S1 to S6, graded on this hardware fixture; on software (or no flag) S2 to S6 NOT READ", eq(HT.forecastRows(mkR()).map((x) => x.id), ["S1", "S2", "S3", "S4", "S5", "S6"]) && HT.forecastRows(mkR()).every((x) => typeof x.held === "boolean") && [true, undefined].every((sw) => HT.forecastRows(mkR({ software: sw })).filter((x) => x.held === null).map((x) => x.id).join() === "S2,S3,S4,S5,S6"));
    ok("S1: all the same and every poker poking holds; one frame differing, a way missing from sameWords, or a poker whose median pokes is 0, misses", row(mkR(), "S1").held === true && row(mkR({ sameWords: { ...sw6(), D: [true, true, false, true, true, true] } }), "S1").held === false && row(mkR({ sameWords: (({ W, ...rest }) => rest)(sw6()) }), "S1").held === false && row(mkR({ per: { ...PER(), E: { ms: S_(3), pokes: S_(0) } } }), "S1").held === false);
    ok("S2 at its edges: (Y) 0.5 ms above or below (A) holds; a double beyond either misses", [2.5, 3.5].every((y) => row(mkR({ per: PER({ Y: y }) }), "S2").held === true) && [nextDown(2.5), nextUp(3.5)].every((y) => row(mkR({ per: PER({ Y: y }) }), "S2").held === false));
    ok("fastestPoker: the poker with the smallest median, the first in E, D, W, P order on a tie; A and Y never", HT.fastestPoker(mkR()) === "P" && HT.fastestPoker(mkR({ per: PER({ D: 1.0, W: 1.0, P: 1.0 }) })) === "D" && HT.fastestPoker(mkR({ per: PER({ A: 0.1, Y: 0.1 }) })) === "P");
    ok("S3 at its edge: the fastest poker exactly 0.6 x (A) holds, a double above misses; it reads the FASTEST poker", row(mkR({ per: PER({ A: 2, E: 9, D: 9, W: 1.2, P: 9 }) }), "S3").held === true && row(mkR({ per: PER({ A: 2, E: 9, D: 9, W: nextUp(1.2), P: 9 }) }), "S3").held === false);
    ok("S4 at its edge: (D) exactly 0.6 x (A) holds, a double above misses", row(mkR({ per: PER({ A: 2, D: 1.2 }) }), "S4").held === true && row(mkR({ per: PER({ A: 2, D: nextUp(1.2) }) }), "S4").held === false);
    ok("S5 at its edge: (P) exactly 0.6 x (A) holds, a double above misses", row(mkR({ per: PER({ A: 2, P: 1.2 }) }), "S5").held === true && row(mkR({ per: PER({ A: 2, P: nextUp(1.2) }) }), "S5").held === false);
    ok("S6 at its edge: the fastest of ALL six ways at 1.5 ms holds, a double above misses; (A) or (Y) count too", row(mkR({ per: PER({ A: 9, Y: 9, E: 9, D: 9, W: 9, P: 1.5 }) }), "S6").held === true && row(mkR({ per: PER({ A: 9, Y: 9, E: 9, D: 9, W: 9, P: nextUp(1.5) }) }), "S6").held === false && row(mkR({ per: PER({ A: 1.5, Y: 9, E: 9, D: 9, W: 9, P: 9 }) }), "S6").held === true);
    const L = HT.formatReport(mkR());
    ok("the report: `----` lines; the adapter; the six ways in order with their medians and, for the pokers, the pokes a trip; the words; the six forecasts last", L.every((l) => l.startsWith("  ----  ")) && /waited for six ways/.test(L[0]) && /^  ----  \(A\) AWAIT THE MAP: median 3.00/.test(L[1]) && !/pokes/.test(L[1]) && /^  ----  \(P\) POKE: AN EMPTY PASS: median 1.40.*pokes a trip: median 7.00/.test(L[6]) && /P the same in all 6/.test(L[7]) && eq(L.slice(-6).map((l) => (l.match(/FORECAST (S\d)/) || [])[1]), ["S1", "S2", "S3", "S4", "S5", "S6"]));
}

// ============================================================================================================================================
sec("5. THE COMMAND, through a scripted page runner, and as a child process");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen) => async (o) => { seen.push(o); const r = mkR(); delete r.adapter; delete r.software; return { ok: true, adapter: { vendor: "google", architecture: "swiftshader" }, software: true, pageErrors: [], result: { r, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run exits 0, prints the report then one HEAR_JSON line, writes --out as the same object; the page gets the options, yaw, ring and axes, and the hardware launch arguments", (await X.main(["--size", "64", "--hardware", "--out", "o"], a.io)) === 0 && /^HEAR_JSON /.test(a.o.out.at(-1)) && a.o.out.slice(0, -1).every((l) => l.startsWith("  ----  ")) && eq(JSON.parse(a.o.out.at(-1).slice(10)), JSON.parse(a.o.file[1])) && eq(seen[0].args, { size: 64, reps: 40, warmup: 3, frames: 6, yawDeg: 90, advance: 1.5, ring: 2, axes: [1] }) && eq(seen[0].launchArgs, ["--hw"]) && seen[0].script === X.PAGE_SCRIPT);
    const swOf = async (sw) => { const c = io({ runPage: async () => { const r = await good([])({}); if (sw === undefined) delete r.software; else r.software = sw; return r; }, axes: () => [] }); await X.main(["--json"], c.io); return JSON.parse(c.o.out[0].slice(10)).software; };
    ok("software: true when the harness says true or nothing, false only when it says false; --json prints the HEAR_JSON line alone", (await swOf(true)) === true && (await swOf(undefined)) === true && (await swOf(false)) === false);
    const cases = [[async () => ({ skipped: true, reason: "none" }), /no WebGPU page here: none/], [async () => ({ ok: false, error: "boom" }), /the hearing run did not run: boom/], [async () => ({ ok: true, result: { r: {}, errs: ["lost"] } }), /the device reported errors: lost/]];
    const res = []; for (const [rp, re] of cases) { const c = io({ runPage: rp, axes: () => [] }); res.push((await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0); }
    ok("exit 3 on no browser, a failed page, a device error; exit 2 on a bad option; exit 1 on a failed --out write after the HEAR_JSON line", res.every(Boolean) && (await X.main(["--frames", "1"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2 && await (async () => { const c = io({ runPage: good([]), axes: () => [] }); c.io.writeFile = () => { throw new Error("disk"); }; return (await X.main(["--out", "x"], c.io)) === 1 && /^HEAR_JSON /.test(c.o.out.at(-1)) && c.o.err.some((l) => /could not write --out x: disk/.test(l)); })());
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real page and section 6 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "2", "--warmup", "1", "--frames", "3", "--json"]), jc = JSON.parse((rc.stdout.match(/^HEAR_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real page (size 32, a flight of 3) exits 0 with a HEAR_JSON line, no page error", rc.status === 0 && !!jc && jc.pageErrors.length === 0, rc.stderr.slice(0, 200));
        if (jc) {
            ok("in that page every way gives (A)'s words in all three frames (the pokes disturb nothing)", Object.values(jc.sameWords).length === 5 && Object.values(jc.sameWords).every((v) => eq(v, [true, true, true])));
            ok("in that page every poking way sent at least one poke a trip (median), and (A) and (Y) none", HT.POKERS.every((w) => jc.per[w].pokes.median >= 1) && jc.per.A.pokes.max === 0 && jc.per.Y.pokes.max === 0);
            ok("every way timed twice, every median finite", HT.HEAR_WAYS.every((w) => jc.per[w].ms.n === 2 && Number.isFinite(jc.per[w].ms.median)) && jc.size === 32);
        }
    }
}

// ============================================================================================================================================
sec("6. THE REGISTERED EXPERIMENT (size 256; the lone turn frame waited for six ways; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runHearFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runHearFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran in a page and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean", `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, each of the six ways 40 timed trips, the words checked in all 6 frames", r.size === 256 && HT.HEAR_WAYS.every((w) => r.per[w].ms.n === 40) && Object.values(r.sameWords).every((v) => v.length === 6));
    ok("every time finite, min <= median <= p90 <= max; no page error", HT.HEAR_WAYS.every((w) => { const t = r.per[w].ms; return [t.min, t.median, t.p90, t.max].every(Number.isFinite) && t.min <= t.median && t.median <= t.p90 && t.p90 <= t.max; }) && r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 28 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of HT.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", HT.forecastRows(r).every((x) => (r.software && /^S[2-6]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("7. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast S7: ${secs <= 120 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 120 s (the section 7 line is the last the gate prints before its verdict)`);
    ok("S7 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, and the command's and the timing module's headers name the same section and commit",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\*\\*" + id + "\\*\\*").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && ["tools/ship/flyHear.mjs", "brain/flyHearTiming.mjs"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").split("\n")[0].includes(`section ${R.section} (committed at ${R.registeredAt}`))); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
