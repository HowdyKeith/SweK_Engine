// WebGLEngine/tools/ship/flyHearEngine-selfcheck.mjs -- THE GATE OF brain/flyHearEngineTiming.mjs, tools/ship/flyHearEngine.mjs and flyPageGather's `hear` (setHear, asks) (registered first:
// brain/FLY_ENGINE_VIEW_WIP.md section 29, committed at c390bf587 before any of them existed). gfx/hearSooner.mjs has its own gate.
//
//   node tools/ship/flyHearEngine-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text); flyPageGather's `hear` on node-webgpu (frame() and collect() wait through awaitHeard, the same words, the asks counted, the switch,
// its refusal before any buffer is made); the timing handle on scripted pieces; the measurement against a fake handle (hearing left off at the end, even after a throw); the forecasts T1 to T7 at their edges;
// the report; the command through a scripted page runner; and, where a browser with WebGPU exists, a small real page (booleans only) and THE REGISTERED EXPERIMENT, printed. T8 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command at --size 32 --reps 2 --warmup 1 --frames 3 --json
// and printed only: software true; the words with hearing on the same as off, alone and pipelined, in all three frames; asks at least one a frame with hearing on and none off; each way timed twice. No time.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 22 one-spot mutants (gfx/hearSooner G1-G8, flyPageGather P1-P5, flyHearEngineTiming T1-T7, flyHearEngine X1-X2), each run against gfx/hearSooner's gate
// and this one (stopped where section 7 begins): 20 red by name -- G1 2, G2 4, G3 1, G4 1, G5 4, G6 3, G7 3, G8 1, P2 2, P3 1, P4 1, P5 1, T1 2, T2 2, T3 3, T5 1, T6 1, T7 1, X1 2, X2 1 -- and TWO GREEN,
// each a finding, fixed and re-run:
//   - P1 (frame() not waiting through awaitHeard): node-webgpu had mapped before the first turn, so asking or not looked the same. A gather whose maps are held 20 ms longer now. Re-run: red.
//   - T4 (the pipelined words compared against the hearing-ON lone words): no case had the two lone sets differ. One does now. Re-run: red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyHearEngine.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyHearEngine.mjs");
const HE = await import("../../brain/flyHearEngineTiming.mjs");
const PG = await import("../../brain/flyPageGather.mjs");
const HS = await import("../../gfx/hearSooner.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const G = await import("../../brain/flyGatherWgsl.mjs");
const H = await import("./webgpuHarness.mjs");
const B = await import("./flyGatherBench.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyHearEngine-selfcheck.mjs"), secRows = []; let secName = "(setup)";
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
ok("register 29's configuration: size 256, 30 timed and 3 warm-up frames a way, 2m's moving flight of 6 (advance 1.5) and a ring of 2", eq(HE.HEAR_ENGINE_REGISTERED, { size: 256, reps: 30, warmup: 3, frames: 6, advance: 1.5, ring: 2 }) && Object.isFrozen(HE.HEAR_ENGINE_REGISTERED));
ok("register 29's thresholds 1.2 ms (T3), 2.5 ms (T4), 0.8 (T5), 1.2 ms (T6), 1.5 ms (T7); the ways Loff, Lon, Poff, Pon in that order", eq(HE.HEAR_ENGINE_THRESHOLDS, { loneOnMs: 1.2, loneOffMs: 2.5, pipeOnOverOff: 0.8, pipeOnMs: 1.2, loneOnP90Ms: 1.5 }) && eq(HE.HEAR_ENGINE_WAYS, ["Loff", "Lon", "Poff", "Pon"]) && Object.isFrozen(HE.HEAR_ENGINE_WAYS));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration; refusals by name: size 7, reps 0, frames 1", eq(R({}).opts, { size: 256, reps: 30, warmup: 3, frames: 6, hardware: false, json: false, out: null }) && [[{ "--size": "7" }, /--size 7/], [{ "--reps": "0" }, /--reps 0/], [{ "--frames": "1" }, /--frames 1/]].every(([v, re]) => R(v).ok === false && re.test(R(v).message)));
    ok("hearEngineArgs: the registered advance and ring, the rest handed through", eq(X.hearEngineArgs({ size: 1, reps: 2, warmup: 3, frames: 4, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, advance: 1.5, ring: 2, axes: [9] }));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyHearEngineTiming.mjs")', 'import("/gfx/hearSooner.mjs")', "MF.buildMovingFields(dev, flight[0].scene, 6)", "PG.createPageGather({ gpu: dev.gpu, lumaBuffer: batch.buffer, size: a.size, axes, P: flight[0].P, ring: a.ring })",
        "OT.makeOneHandle({ gpu: dev.gpu,", "const yieldTask = HS.channelYield();", "HE.makeHearEngineHandle({ one: h, gather, yieldTask })", "HE.runHearEngine(he, { reps: a.reps, warmup: a.warmup })", "yieldTask.close(); r.size = a.size; r.n = gather.n;", "fields.destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): 2m's six scenes, batch and gather, 2m's own handle, the engine's channel yield, the hearing handle and its run, everything destroyed", needs.every((x) => S.includes(x)), needs.filter((x) => !S.includes(x)).join(" | "));
    const { parseArgs } = await import("./cliArgs.mjs"), sp = X.HEAR_ENGINE_SPEC, p = parseArgs(["--sise", "64"], sp), g = parseArgs(["--size", "64", "--json"], sp);
    ok("HEAR_ENGINE_SPEC: exactly the options --frames --out --reps --size --warmup and the flags --hardware and --json, frozen; parseArgs reads --size 64 (as a number) and --json through it, and refuses a misspelt option",
        Object.isFrozen(sp) && eq(Object.keys(sp.values).sort(), ["--frames", "--out", "--reps", "--size", "--warmup"]) && eq([...sp.flags].sort(), ["--hardware", "--json"]) && g.errors.length === 0 && g.values["--size"] === 64 && g.flags.has("--json") && p.errors.some((e) => /unknown option --sise -- did you mean --size\?/.test(e)));
}

// ============================================================================================================================================
sec("2. flyPageGather's `hear` on node-webgpu");
{
    const OD = await B.openDevice({});
    if (OD.skipped) say("no node-webgpu device on this machine (" + OD.reason + "): the hear rows are skipped");
    else try {
        const { dev, U: NU, M: NM } = OD, N = 16, cube = B.noiseCube(N), axes = B.benchAxes(), P1 = V.makePose({ forward: [0.5, 0.2, -0.84], rollDeg: 25 });
        const lum = dev.createBuffer({ size: 4 * 6 * N * N, usage: NU.STORAGE | NU.COPY_DST | NU.COPY_SRC }); dev.queue.writeBuffer(lum, 0, G.packLuma(cube));
        const asked = []; const qp = new Proxy(dev.queue, { get(t, p) { if (p === "onSubmittedWorkDone") return () => { asked.push(1); return t.onSubmittedWorkDone(); }; if (p === "submit") return (x) => t.submit(x); const v = t[p]; return typeof v === "function" ? v.bind(t) : v; } });
        const cdev = new Proxy(dev, { get(t, p) { if (p === "queue") return qp; const v = t[p]; return typeof v === "function" ? v.bind(t) : v; } });
        const made = []; const mdev = new Proxy(cdev, { get(t, p) { if (p === "createBuffer") return (d) => { made.push(d.size); return t.createBuffer(d); }; const v = t[p]; return typeof v === "function" ? v.bind(t) : v; } });
        ok("a hear that is not null or { yieldTask } is refused by name BEFORE any buffer is made", await rejectsWith(() => PG.createPageGather({ gpu: mdev, lumaBuffer: lum, size: N, axes, P: P1, settings: { width: 128, height: 64, ss: 2 }, hear: { yieldTask: 3 }, U: NU, M: NM }), /hear must be null or \{ yieldTask \}/) && made.length === 0);
        const g = await PG.createPageGather({ gpu: cdev, lumaBuffer: lum, size: N, axes, P: P1, settings: { width: 128, height: 64, ss: 2 }, ring: 2, U: NU, M: NM });
        g.resetOut(); const ref = await g.frame(); asked.length = 0;
        ok("hear off (the default): frame() asks nothing; asks() is 0", asked.length === 0 && g.asks() === 0);
        const y = HS.channelYield(); g.setHear({ yieldTask: y });
        g.resetOut(); const w1 = await g.frame();
        ok("hear on: frame() gives the same words, and asks() equals what the queue saw (node-webgpu may have mapped before the first turn, so the count may be 0 here -- the row below makes the map wait)", same(w1, ref) && g.asks() === asked.length, `asks ${g.asks()}`);
        const a0 = g.asks(); g.resetOut(); const t1 = await g.submit(); const w2 = await g.collect(t1);
        ok("hear on: submit then collect gives the same words; collect's wait goes through awaitHeard (asks counted, never fewer than before)", same(w2, ref) && g.asks() >= a0);
        ok("setHear refuses a bad value by name; setHear(null) turns it off (a frame then asks nothing)", throwsWith(() => g.setHear("on"), /hear must be null or \{ yieldTask \}/) && await (async () => { g.setHear(null); const b = asked.length; g.resetOut(); await g.frame(); return asked.length === b; })());
        // A ticket whose map is held pending 20 ms longer: the wait MUST turn, so it must ask -- the row that proves collect goes through awaitHeard.
        const slowGather = await PG.createPageGather({ gpu: cdev, lumaBuffer: lum, size: N, axes, P: P1, settings: { width: 128, height: 64, ss: 2 }, ring: 2, hear: { yieldTask: y }, U: NU, M: NM });
        const tk = await slowGather.submit(); const realMapped = tk.mapped; tk.mapped = realMapped.then(() => new Promise((res) => setTimeout(res, 20)));
        const before = slowGather.asks(); await slowGather.collect(tk);
        ok("a collect whose map is still pending (20 ms more here) ASKS while it waits, through the gather's own `hear` given at creation", slowGather.asks() > before && asked.length > 0, `asks ${slowGather.asks() - before}`);
        // ADDED AFTER THE SWEEP (P1: frame() not waiting through awaitHeard was green -- node-webgpu had mapped before the first turn, so asking or not looked the same). A gather whose MAP_READ buffers' maps are
        // held 20 ms longer (mapAsync patched on the buffer object itself: proxying a native buffer crashed node-webgpu in an earlier round), so frame()'s wait must turn, and so must ask.
        const pdev = new Proxy(cdev, { get(t, p) { if (p === "createBuffer") return (d) => { const b = t.createBuffer(d); if (d.usage & NU.MAP_READ) { const real = b.mapAsync.bind(b); b.mapAsync = (...xs) => real(...xs).then(() => new Promise((res) => setTimeout(res, 20))); } return b; }; const v = t[p]; return typeof v === "function" ? v.bind(t) : v; } });
        const heldGather = await PG.createPageGather({ gpu: pdev, lumaBuffer: lum, size: N, axes, P: P1, settings: { width: 128, height: 64, ss: 2 }, hear: { yieldTask: y }, U: NU, M: NM });
        heldGather.resetOut(); const hb = heldGather.asks(), hw = await heldGather.frame();
        ok("frame() whose map is held pending 20 ms longer ASKS while it waits (hear given at creation), and its words are frame()'s", heldGather.asks() > hb && same(hw, ref), `asks ${heldGather.asks() - hb}`);
        heldGather.setHear(null); const hb2 = heldGather.asks(); heldGather.resetOut(); await heldGather.frame();
        ok("the same held frame() with hearing switched off asks nothing", heldGather.asks() === hb2);
        heldGather.destroy(); slowGather.destroy(); g.destroy(); y.close();
    } catch (e) { ok("the hear section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ")); }
}

// ============================================================================================================================================
sec("3. THE TIMING HANDLE, on scripted pieces (the page's clock moves 1 ms per reading)");
const scripted = () => {
    const log = []; let t = 0, hearOn = null, asks = 0, s = 0;
    const now = () => t++;
    const gather = { setHear(h) { hearOn = h; log.push(["hear", h ? "on" : "off"]); }, asks: () => asks };
    const one = { F: 3, now,
        async rawWay(w, k) { log.push(["raw", w, k]); if (hearOn) asks += 2; return Float32Array.from([k, hearOn ? 1 : 1]); },
        async submitWay(w, k) { log.push(["submit", w, k]); return { s: s++, k }; },
        async collectOne(tk) { log.push(["collect", tk.k]); if (hearOn) asks++; return Float32Array.from([tk.k, 1]); },
        async flush(tk) { log.push(["flush", tk ? tk.k : null]); if (hearOn) asks++; return tk ? Float32Array.from([tk.k, 1]) : null; } };
    return { log, env: { one, gather, yieldTask: async () => {}, now } };
};
{
    const s = scripted();
    ok("makeHearEngineHandle refuses: no rawWay/submitWay handle, a gather without setHear or asks, no yieldTask", throwsWith(() => HE.makeHearEngineHandle({ ...s.env, one: {} }), /one is flyOneSubmitTiming's handle/) && throwsWith(() => HE.makeHearEngineHandle({ ...s.env, gather: { setHear() {} } }), /setHear and asks/) && throwsWith(() => HE.makeHearEngineHandle({ ...s.env, yieldTask: null }), /yieldTask/));
    const h = HE.makeHearEngineHandle(s.env);
    h.hearing(true); h.hearing(false);
    ok("hearing(on): the gather's setHear with { yieldTask } (the handle's own yield), hearing(false) with null", eq(s.log, [["hear", "on"], ["hear", "off"]]));
    s.log.length = 0; h.hearing(true); const L = await h.lone(2);
    ok("lone(k): way V2 of frame k through 2m's rawWay (submit, then collect); ms from before it to the words in hand (1 here); asks the gather counted across it (2 here)", eq(s.log.slice(1), [["raw", "V2", 2]]) && L.ms === 1 && L.asks === 2);
    s.log.length = 0; const pw = await h.pipelinedWords();
    ok("pipelinedWords(): one frame in flight over the flight: submit 0, submit 1, collect 0, submit 2, collect 1, flush 2 -- each frame's words in order", eq(s.log, [["submit", "V2", 0], ["submit", "V2", 1], ["collect", 0], ["submit", "V2", 2], ["collect", 1], ["flush", 2]]) && eq(pw.map((w) => w[0]), [0, 1, 2]));
    s.log.length = 0; const P = await h.pipelined({ reps: 2, warmup: 1 });
    ok("pipelined({ reps, warmup }): 2m's own timeWay over way V2 (submit i mod F, collect the one before, flush), and the asks over the whole loop", s.log.filter((x) => x[0] === "submit").map((x) => x[1] + x[2]).join() === "V20,V21,V22" && P.summary.n === 2 && P.asks === 3);
}

// ============================================================================================================================================
sec("4. THE MEASUREMENT, against a fake handle");
const fakeHandle = ({ F = 3, wordsOn = (k) => [k], pipeWords = () => [[0], [1], [2]], boom = false } = {}) => {
    const log = []; let on = false, li = 0;
    return { log, F, hearing(x) { on = x; log.push(x ? "ON" : "OFF"); },
        async loneWords(k) { log.push("LW" + k); return Float32Array.from(on ? wordsOn(k) : [k]); }, async pipelinedWords() { log.push("PW"); return pipeWords().map((w) => Float32Array.from(w)); },
        async lone(k) { log.push("L" + k); if (boom) throw new Error("boom"); li++; return { ms: (on ? 1 : 3) + li * 0, asks: on ? 30 : 0 }; },
        async pipelined({ reps, warmup }) { log.push("P" + reps + "/" + warmup); return { summary: { n: reps, median: on ? 1.1 : 1.6, p90: 2, min: 1, max: 2 }, asks: on ? 10 * (reps + warmup) : 0 }; } };
};
{
    const h = fakeHandle(), r = await HE.runHearEngine(h, { reps: 2, warmup: 1 });
    ok("runHearEngine: off, the lone words; on, the lone words; the pipelined words; then Loff (off), Lon (on), Poff (off), Pon (on); hearing OFF at the end", h.log.join() === "OFF,LW0,LW1,LW2,ON,LW0,LW1,LW2,PW,OFF,L0,L1,L2,ON,L0,L1,L2,OFF,P2/1,ON,P2/1,OFF");
    ok("the lone ways keep the timed reps only (n 2), the pipelined ways are timeWay's own summaries; asks: the median a frame alone, the loop's total over its frames pipelined (30 / 3 = 10)", r.per.Loff.n === 2 && r.per.Lon.n === 2 && r.per.Poff.median === 1.6 && r.per.Pon.median === 1.1 && r.asks.Lon === 30 && r.asks.Loff === 0 && r.asks.Pon === 10 && r.asks.Poff === 0);
    ok("sameLone and samePipelined: each frame on against off; one differing reads as different there only", eq(r.sameLone, [true, true, true]) && eq(r.samePipelined, [true, true, true]) && eq((await HE.runHearEngine(fakeHandle({ wordsOn: (k) => [k === 1 ? 9 : k] }), { reps: 1, warmup: 0 })).sameLone, [true, false, true]) && eq((await HE.runHearEngine(fakeHandle({ pipeWords: () => [[0], [1], [5]] }), { reps: 1, warmup: 0 })).samePipelined, [true, true, false]));
    // ADDED AFTER THE SWEEP (T4: the pipelined words compared against the hearing-ON lone words was green -- no case had the two lone sets differ). Here the lone words with hearing on differ at frame 1
    // and the pipelined ones do not: compared against hearing OFF (as registered), the pipelined frame 1 reads the same.
    ok("samePipelined compares against the hearing-OFF lone words: a lone-on frame differing leaves the pipelined frame the same", eq((await HE.runHearEngine(fakeHandle({ wordsOn: (k) => [k === 1 ? 9 : k] }), { reps: 1, warmup: 0 })).samePipelined, [true, true, true]));
    ok("a pipelined flight that returns fewer frames reads as different for the missing ones", eq((await HE.runHearEngine(fakeHandle({ pipeWords: () => [[0], [1]] }), { reps: 1, warmup: 0 })).samePipelined, [true, true, false]));
    const hb = fakeHandle({ boom: true });
    ok("a measurement that throws still leaves hearing OFF", await rejectsWith(() => HE.runHearEngine(hb, { reps: 1, warmup: 0 }), /boom/) && hb.log.at(-1) === "OFF");
    ok("refusals by name: reps 0; warmup -1", await rejectsWith(() => HE.runHearEngine(fakeHandle(), { reps: 0 }), /runHearEngine: reps 0/) && await rejectsWith(() => HE.runHearEngine(fakeHandle(), { warmup: -1 }), /runHearEngine: warmup -1/));
}

// ============================================================================================================================================
sec("5. THE FORECASTS AND THE REPORT");
const S_ = (median, p90 = median, min = median, max = p90) => ({ n: 30, median, p90, min, max });
const PER = (o = {}) => ({ Loff: S_(3.0), Lon: S_(1.0, 1.2), Poff: S_(1.6), Pon: S_(1.1), ...o });
const mkR = (o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, n: 1515, reps: 30, warmup: 3, frames: 6, sameLone: Array(6).fill(true), samePipelined: Array(6).fill(true), per: PER(), asks: { Loff: 0, Lon: 30, Poff: 0, Pon: 12 }, ...o });
const row = (r, id) => HE.forecastRows(r).find((x) => x.id === id);
{
    ok("seven rows T1 to T7, graded on this hardware fixture; on software (or no flag) T3 to T7 NOT READ", eq(HE.forecastRows(mkR()).map((x) => x.id), ["T1", "T2", "T3", "T4", "T5", "T6", "T7"]) && HE.forecastRows(mkR()).every((x) => typeof x.held === "boolean") && [true, undefined].every((sw) => HE.forecastRows(mkR({ software: sw })).filter((x) => x.held === null).map((x) => x.id).join() === "T3,T4,T5,T6,T7"));
    ok("T1: all the same holds; one lone or one pipelined frame differing misses; a shorter pipelined list misses; none misses", row(mkR(), "T1").held === true && row(mkR({ sameLone: [true, false, true, true, true, true] }), "T1").held === false && row(mkR({ samePipelined: [true, true, true, true, true, false] }), "T1").held === false && row(mkR({ samePipelined: [true, true] }), "T1").held === false && row(mkR({ sameLone: [], samePipelined: [] }), "T1").held === false);
    ok("T2: asks on >= 1 and off 0 holds; Lon or Pon at 0.99, or Loff or Poff above 0, misses", row(mkR(), "T2").held === true && row(mkR({ asks: { Loff: 0, Lon: 1, Poff: 0, Pon: 1 } }), "T2").held === true && [{ Lon: 0.99 }, { Pon: 0.99 }, { Loff: 1 }, { Poff: 0.5 }].every((d) => row(mkR({ asks: { Loff: 0, Lon: 30, Poff: 0, Pon: 12, ...d } }), "T2").held === false));
    ok("T3 at its edge: (Lon) 1.2 ms holds, a double above misses", row(mkR({ per: PER({ Lon: S_(1.2) }) }), "T3").held === true && row(mkR({ per: PER({ Lon: S_(nextUp(1.2)) }) }), "T3").held === false);
    ok("T4 at its edge: (Loff) 2.5 ms holds, a double below misses", row(mkR({ per: PER({ Loff: S_(2.5) }) }), "T4").held === true && row(mkR({ per: PER({ Loff: S_(nextDown(2.5)) }) }), "T4").held === false);
    ok("T5 at its edge: (Pon) exactly 0.8 x (Poff) holds, a double above misses", row(mkR({ per: PER({ Poff: S_(2), Pon: S_(1.6) }) }), "T5").held === true && row(mkR({ per: PER({ Poff: S_(2), Pon: S_(nextUp(1.6)) }) }), "T5").held === false);
    ok("T6 at its edge: (Pon) 1.2 ms holds, a double above misses", row(mkR({ per: PER({ Pon: S_(1.2) }) }), "T6").held === true && row(mkR({ per: PER({ Pon: S_(nextUp(1.2)) }) }), "T6").held === false);
    ok("T7 at its edge: (Lon)'s p90 1.5 ms holds, a double above misses; it reads the p90, not the median", row(mkR({ per: PER({ Lon: S_(0.5, 1.5) }) }), "T7").held === true && row(mkR({ per: PER({ Lon: S_(0.5, nextUp(1.5)) }) }), "T7").held === false);
    const L = HE.formatReport(mkR());
    ok("the report: `----` lines; the adapter; the four ways in order with median, p90 and asks a frame; the words; the seven forecasts last", L.every((l) => l.startsWith("  ----  ")) && /2m's full frame, way V2, six scenes/.test(L[0]) && /^  ----  \(Loff\) V2 ALONE, hearing off: median 3.00/.test(L[1]) && /^  ----  \(Pon\) V2 PIPELINED, hearing ON: median 1.10.*asks a frame 12.0/.test(L[4]) && /alone frame 0 the same.*pipelined frame 0 the same/.test(L[5]) && eq(L.slice(-7).map((l) => (l.match(/FORECAST (T\d)/) || [])[1]), ["T1", "T2", "T3", "T4", "T5", "T6", "T7"]));
}

// ============================================================================================================================================
sec("6. THE COMMAND, through a scripted page runner, and as a child process");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen) => async (o) => { seen.push(o); const r = mkR(); delete r.adapter; delete r.software; return { ok: true, adapter: { vendor: "google", architecture: "swiftshader" }, software: true, pageErrors: [], result: { r, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run exits 0, prints the report then one HEAR_ENGINE_JSON line, writes --out as the same object; the page gets the options, advance, ring and axes, and the hardware launch arguments", (await X.main(["--size", "64", "--hardware", "--out", "o"], a.io)) === 0 && /^HEAR_ENGINE_JSON /.test(a.o.out.at(-1)) && a.o.out.slice(0, -1).every((l) => l.startsWith("  ----  ")) && eq(JSON.parse(a.o.out.at(-1).slice(17)), JSON.parse(a.o.file[1])) && eq(seen[0].args, { size: 64, reps: 30, warmup: 3, frames: 6, advance: 1.5, ring: 2, axes: [1] }) && eq(seen[0].launchArgs, ["--hw"]) && seen[0].script === X.PAGE_SCRIPT);
    const swOf = async (sw) => { const c = io({ runPage: async () => { const r = await good([])({}); if (sw === undefined) delete r.software; else r.software = sw; return r; }, axes: () => [] }); await X.main(["--json"], c.io); return JSON.parse(c.o.out[0].slice(17)).software; };
    ok("software: true when the harness says true or nothing, false only when it says false; --json prints the HEAR_ENGINE_JSON line alone", (await swOf(true)) === true && (await swOf(undefined)) === true && (await swOf(false)) === false);
    const cases = [[async () => ({ skipped: true, reason: "none" }), /no WebGPU page here: none/], [async () => ({ ok: false, error: "boom" }), /the hearing run did not run: boom/], [async () => ({ ok: true, result: { r: {}, errs: ["lost"] } }), /the device reported errors: lost/]];
    const res = []; for (const [rp, re] of cases) { const c = io({ runPage: rp, axes: () => [] }); res.push((await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0); }
    ok("exit 3 on no browser, a failed page, a device error; exit 2 on a bad option; exit 1 on a failed --out write after the HEAR_ENGINE_JSON line", res.every(Boolean) && (await X.main(["--frames", "1"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2 && await (async () => { const c = io({ runPage: good([]), axes: () => [] }); c.io.writeFile = () => { throw new Error("disk"); }; return (await X.main(["--out", "x"], c.io)) === 1 && /^HEAR_ENGINE_JSON /.test(c.o.out.at(-1)) && c.o.err.some((l) => /could not write --out x: disk/.test(l)); })());
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real page and section 7 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "2", "--warmup", "1", "--frames", "3", "--json"]), jc = JSON.parse((rc.stdout.match(/^HEAR_ENGINE_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real page (size 32, a flight of 3) exits 0 with a HEAR_ENGINE_JSON line, no page error", rc.status === 0 && !!jc && jc.pageErrors.length === 0, rc.stderr.slice(0, 200));
        if (jc) {
            ok("in that page hearing changes no word: V2's words with it on equal them off, alone and pipelined, in all three frames", eq(jc.sameLone, [true, true, true]) && eq(jc.samePipelined, [true, true, true]));
            ok("in that page the engine's wait ASKED with hearing on (at least once a frame, alone and pipelined) and never with it off", jc.asks.Lon >= 1 && jc.asks.Pon >= 1 && jc.asks.Loff === 0 && jc.asks.Poff === 0);
            ok("every way timed twice, every median finite", HE.HEAR_ENGINE_WAYS.every((w) => jc.per[w].n === 2 && Number.isFinite(jc.per[w].median)) && jc.size === 32);
        }
    }
}

// ============================================================================================================================================
sec("7. THE REGISTERED EXPERIMENT (size 256; 2m's V2 alone and pipelined, hearing off and on; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runHearEngineFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runHearEngineFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran in a page and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean", `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 1515 axes, each of the four ways 30 timed frames, the words checked in all 6 frames", r.size === 256 && r.n === 1515 && HE.HEAR_ENGINE_WAYS.every((w) => r.per[w].n === 30) && r.sameLone.length === 6 && r.samePipelined.length === 6);
    ok("every time finite, min <= median <= p90 <= max; no page error", HE.HEAR_ENGINE_WAYS.every((w) => { const t = r.per[w]; return [t.min, t.median, t.p90, t.max].every(Number.isFinite) && t.min <= t.median && t.median <= t.p90 && t.p90 <= t.max; }) && r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 29 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of HE.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", HE.forecastRows(r).every((x) => (r.software && /^T[3-7]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("8. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast T8: ${secs <= 120 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 120 s (the section 8 line is the last the gate prints before its verdict)`);
    ok("T8 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, and the command's and the timing module's headers name the same section and commit",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\*\\*" + id + "\\*\\*").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && ["tools/ship/flyHearEngine.mjs", "brain/flyHearEngineTiming.mjs"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").split("\n")[0].includes(`section ${R.section} (committed at ${R.registeredAt}`))); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
