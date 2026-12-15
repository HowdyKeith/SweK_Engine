// WebGLEngine/tools/ship/flyRing-selfcheck.mjs -- THE GATE OF brain/flyRingTiming.mjs, tools/ship/flyRing.mjs and flyPipelineTiming's submitOnly/collectOne (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 21,
// committed at e57edfa71 before any of them existed).
//
//   node tools/ship/flyRing-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text); the tail summary; the depth loop and the correctness against fake handles (which ticket each step collects, the flush, the refusals);
// the two new handle methods on scripted pieces; the forecasts K1 to K6 at their edges and NOT READ where they must be; the report; the command through a scripted page runner; and, where a browser with WebGPU
// exists, a small real page (booleans only) and THE REGISTERED EXPERIMENT, printed, never asserted. K7 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command once at --size 32 --reps 2 --warmup 1 --frames 5
// --json and printed only booleans: software true, a ring of 4, at depths 1, 2 and 3 every frame collected at step k + d, its own words and not the next frame's, and every depth timed twice with p90 >= median.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 16 one-spot mutants (flyRingTiming Q1-Q12, flyPipelineTiming Q13-Q14, flyRing Q15-Q16), the whole gate on each, every red counted (42 rows): 15 red by
// name -- Q1 5, Q2 2, Q3 7, Q4 2, Q5 2, Q6 2, Q7 2, Q8 1, Q9 1, Q10 1, Q11 1, Q12 1, Q14 1, Q15 6, Q16 1 -- and Q13 green. Q13 is EQUIVALENT, said rather than covered: it wrapped submitOnly in an async function
// returning the same ticket (its label, "submitOnly collects", named an intent the edit did not carry out), so no row can tell it from the original. No row was added.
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
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyRing.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyRing.mjs");
const RT = await import("../../brain/flyRingTiming.mjs");
const PT = await import("../../brain/flyPipelineTiming.mjs");
const MF = await import("../../brain/flyMovingField.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyRing-selfcheck.mjs"), secRows = []; let secName = "(setup)";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); secRows.push([secName, Math.round(t - tLast) / 1000]); secName = s; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };
const rejectsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const throwsWith = (f, re) => { try { f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "flyRing-"));
process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true }));
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const nextUp = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); let b = d.getBigUint64(0); b += x >= 0 ? 1n : -1n; d.setBigUint64(0, b); return d.getFloat64(0); };

// ============================================================================================================================================
sec("1. THE CONSTANTS, THE OPTIONS, THE PAGE'S SCRIPT AND THE TAIL SUMMARY");
ok("register 21's configuration: size 256, 30 timed frames and 3 warm-ups, a flight of 6, a ring of 4, depths 1, 2, 3", eq(RT.RING_REGISTERED, { size: 256, reps: 30, warmup: 3, frames: 6, advance: 1.5, ring: 4, depths: [1, 2, 3] }) && Object.isFrozen(RT.RING_REGISTERED));
ok("register 21's thresholds: 0.8, 0.6, 0.85, 2.0 ms", eq(RT.RING_THRESHOLDS, { twoOverOne: 0.8, tailTwoOverOne: 0.6, threeOverTwo: 0.85, twoMs: 2.0 }));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration; every option read", eq(R({}).opts, { size: 256, reps: 30, warmup: 3, frames: 6, hardware: false, json: false, out: null }) && eq(R({ "--size": "64", "--reps": "2", "--warmup": "1", "--frames": "5", "--out": "o" }, ["--json", "--hardware"]).opts, { size: 64, reps: 2, warmup: 1, frames: 5, hardware: true, json: true, out: "o" }));
    ok("refusals by name: size 7 and 1025, reps 0, warm-up 0, frames 4 (the deepest depth must collect inside the loop) and 61", [[{ "--size": "7" }, /--size 7/], [{ "--size": "1025" }, /--size 1025/], [{ "--reps": "0" }, /--reps 0/], [{ "--warmup": "0" }, /--warmup 0/], [{ "--frames": "4" }, /--frames 4/], [{ "--frames": "61" }, /--frames 61/]].every(([v, re]) => { const r = R(v); return !r.ok && re.test(r.message); }) && R({ "--frames": "5" }).ok);
    ok("ringArgs: the registered advance, ring and depths (a copy), the rest handed through", holds(() => { const a = X.ringArgs({ size: 1, reps: 2, warmup: 3, frames: 5, axes: [9] }); return eq(a, { size: 1, reps: 2, warmup: 3, frames: 5, advance: 1.5, ring: 4, depths: [1, 2, 3], axes: [9] }) && a.depths !== RT.RING_REGISTERED.depths; }));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyRingTiming.mjs")', "PG.createPageGather({ gpu: dev.gpu, lumaBuffer: pass.buffer, size: a.size, axes, P: flight[0].P, ring: a.ring })", "RT.runRing(h, { size: a.size, reps: a.reps, warmup: a.warmup, depths: a.depths })", "PT.makePipeHandle({ field, pass, gather, flight,", 'addEventListener("uncapturederror"', "gather.destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): the gather with the ring handed in, the registered depths, the error listener, everything destroyed", needs.every((x) => S.includes(x)), needs.filter((x) => !S.includes(x)).join(" | "));
}
{
    const t = RT.tailSummary([5, 1, 4, 2, 3, 10, 9, 8, 7, 6]);
    ok("tailSummary: median, the 90th percentile as the ceil(0.9 n)-th smallest (the 9th of 10), min and max", t.n === 10 && t.median === 5.5 && t.p90 === 9 && t.min === 1 && t.max === 10);
    ok("the 90th percentile of 30 is the 27th smallest; of 1 is the one; no times are refused", RT.tailSummary(Array.from({ length: 30 }, (_, i) => i + 1)).p90 === 27 && RT.tailSummary([4]).p90 === 4 && throwsWith(() => RT.tailSummary([]), /tailSummary: no times/));
}

// ============================================================================================================================================
// ADDED BEFORE THE BRANCH SHIPS (definitionGates: an export no gate named), 2026-12-14 -- the row exercises the symbol it names.
{ const { parseArgs } = await import("./cliArgs.mjs"), sp = X.RING_SPEC, p = parseArgs(["--sise", "64"], sp), g = parseArgs(["--size", "64", "--json"], sp);
  ok("RING_SPEC: exactly the options --frames --out --reps --size --warmup and the flags --hardware and --json, frozen; parseArgs reads --size 64 (as a number) and --json through it, and refuses a misspelt option with the nearest named", Object.isFrozen(sp) && Object.keys(sp.values).sort().join(" ") === "--frames --out --reps --size --warmup" && [...sp.flags].sort().join(" ") === "--hardware --json" && g.errors.length === 0 && g.values["--size"] === 64 && g.flags.has("--json") && /did you mean --size/.test(p.errors.join("|"))); }

sec("2. THE DEPTH LOOP AND THE CORRECTNESS, against a fake handle (its clock moves 1 ms per reading)");
const fakeHandle = ({ F = 6, ring = 4, rawOf = (k) => Float32Array.from([k, k + 0.5]), wrongSlot = false } = {}) => {
    let t = 0, serial = 0; const log = [], out = new Set();
    return { log, F, ring, n: 2, now: () => t++,
        async submitOnly(k) { log.push("S" + k); const tk = { s: serial++, k }; out.add(tk.s); return tk; },
        async collectOne(tk) { log.push("C" + tk.k); out.delete(tk.s); return rawOf(wrongSlot ? tk.k + 1 : tk.k); },
        async flush(tk) { log.push("F" + (tk ? tk.k : "-")); if (tk) out.delete(tk.s); return tk ? rawOf(tk.k) : null; },
        async rawFrame(k) { log.push("R" + k); return rawOf(k); }, pending: () => out.size };
};
{
    const h = fakeHandle({ F: 3 }), s = await RT.timeDepth(h, 2, { reps: 4, warmup: 1 });
    ok("depth 2: each step submits flight frame i mod F; once 2 tickets wait, the OLDEST is collected in the same step; the 2 left are flushed after the loop, oldest first; nothing pending", eq(h.log, ["S0", "S1", "S2", "C0", "S0", "C1", "S1", "C2", "F0", "F1"]) && h.pending() === 0, h.log.join(","));
    ok("each timed step is 1 ms on the fake's clock, the warm-up dropped, and the tail summary's fields", s.n === 4 && s.median === 1 && s.p90 === 1 && s.min === 1 && s.max === 1);
    const h1 = fakeHandle({ F: 3 }); await RT.timeDepth(h1, 1, { reps: 2, warmup: 1 });
    ok("depth 1 is 20's pipelined loop: submit, then collect the one before", eq(h1.log, ["S0", "S1", "C0", "S2", "C1", "F2"]));
    const hx = fakeHandle(); hx.submitOnly = async (k) => { hx.log.push("S" + k); if (k === 2) throw new Error("the submit failed (a test)"); return { s: k, k }; };
    ok("a step that throws flushes every ticket still waiting, oldest first, before the error comes out", await rejectsWith(() => RT.timeDepth(hx, 3, { reps: 4, warmup: 0 }), /the submit failed \(a test\)/) && eq(hx.log.slice(-2), ["F0", "F1"]));
    ok("refusals by name: a depth below 1 or not whole; a depth the gather's ring cannot hold (depth 3 on a ring of 3); reps 0", await rejectsWith(() => RT.timeDepth(fakeHandle(), 0), /timeDepth: depth 0/) && await rejectsWith(() => RT.timeDepth(fakeHandle(), 1.5), /depth 1.5/) && await rejectsWith(() => RT.timeDepth(fakeHandle({ ring: 3 }), 3), /depth 3 needs a ring of at least 4 \(the gather's is 3\)/) && await rejectsWith(() => RT.timeDepth(fakeHandle(), 1, { reps: 0 }), /timeDepth: reps 0/));
    const un = Array.from({ length: 6 }, (_, k) => Float32Array.from([k, k + 0.5]));
    const hc = fakeHandle(), c = await RT.depthCorrectness(hc, 3, un);
    ok("correctness at depth 3: frame k collected at step k + 3 (the last three by the flush, at steps 6, 7, 8), each its own words, none the next frame's", c.d === 3 && c.frames.every((x) => x.collectedAt === x.k + 3 && x.sameAsOwn === true && x.sameAsNext === (x.k < 5 ? false : null)) && eq(hc.log, ["S0", "S1", "S2", "S3", "C0", "S4", "C1", "S5", "C2", "F3", "F4", "F5"]));
    const cw = await RT.depthCorrectness(fakeHandle({ wrongSlot: true }), 2, un);
    ok("a ring that hands back the NEXT frame's words: frames read as not their own and as the next frame's", cw.frames[0].sameAsOwn === false && cw.frames[0].sameAsNext === true);
    const hr = fakeHandle({ F: 5 }), r = await RT.runRing(hr, { size: 64, reps: 1, warmup: 1, depths: [1, 2] });
    ok("runRing: the flight unpipelined ONCE, then the correctness at each depth, then each depth timed, in that order; the fields handed through", hr.log.slice(0, 5).join() === "R0,R1,R2,R3,R4" && r.correctness.map((x) => x.d).join() === "1,2" && r.timing.map((x) => x.d).join() === "1,2" && r.size === 64 && r.ring === 4 && r.frames === 5 && r.reps === 1 && r.warmup === 1 && eq(r.depths, [1, 2]) && r.timing.every((x) => x.n === 1));
    ok("runRing refuses a depth the ring cannot hold before running anything", await (async () => { const h2 = fakeHandle({ ring: 2 }); const bad = await rejectsWith(() => RT.runRing(h2, { depths: [1, 2] }), /runRing: depth 2 needs a ring of at least 3/); return bad && h2.log.length === 0; })());
}

// ============================================================================================================================================
sec("3. THE TWO NEW HANDLE METHODS, on scripted pieces");
{
    const log = [], fl = MF.motionFlight({ frames: 3 }); let serial = 0;
    const gather = { n: 2, ring: 4, setPose() { log.push("pose"); }, async submit() { log.push("submit"); return { serial: serial++ }; }, async collect(tk) { log.push("collect" + tk.serial); return Float32Array.from([tk.serial]); }, unpack: (raw) => { log.push("unpack" + raw[0]); return {}; }, pending: () => 0 };
    const h = PT.makePipeHandle({ field: { scene: { frame() { log.push("draw"); } }, setScene() { log.push("scene"); } }, pass: { run() { log.push("luma"); } }, gather, flight: fl, near: 1, far: 2, background: [0, 0, 0, 1], target: "T", faceViewProj: () => [], now: () => 0 });
    const tk = await h.submitOnly(1);
    ok("submitOnly(k): frame k drawn and submitted, nothing collected; the ticket", log.join(",") === "scene," + "draw,luma,".repeat(6) + "pose,submit" && tk.serial === 0);
    log.length = 0; const raw = await h.collectOne(tk);
    ok("collectOne(ticket): that ticket collected and unpacked; its raw words", log.join(",") === "collect0,unpack0" && raw[0] === 0);
}

// ============================================================================================================================================
sec("4. THE FORECASTS AND THE REPORT");
const T_ = (d, median, p90) => ({ d, n: 30, median, p90, min: median / 2, max: p90 * 2 });
const C_ = (d, F = 6, o = {}) => ({ d, frames: Array.from({ length: F }, (_, k) => ({ k, collectedAt: k + d, sameAsOwn: true, sameAsNext: k < F - 1 ? false : null, ...(o[k] || {}) })) });
const mkR = (o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, ring: 4, n: 1515, frames: 6, reps: 30, warmup: 3, depths: [1, 2, 3], correctness: [C_(1), C_(2), C_(3)], timing: [T_(1, 2.5, 5), T_(2, 1.6, 2.5), T_(3, 1.2, 1.8)], ...o });
const row = (r, id) => RT.forecastRows(r).find((x) => x.id === id);
const withT = (d, m, p) => mkR({ timing: mkR().timing.map((t) => (t.d === d ? T_(d, m, p) : t)) });
{
    const rows = RT.forecastRows(mkR());
    ok("six rows, K1 to K6; on this hardware fixture each graded", eq(rows.map((x) => x.id), ["K1", "K2", "K3", "K4", "K5", "K6"]) && rows.every((x) => typeof x.held === "boolean"));
    ok("on software (or no flag) K3 to K6 are NOT READ; K1 and K2 graded", [true, undefined].every((sw) => { const r = RT.forecastRows(mkR({ software: sw })); return r.filter((x) => /^K[3-6]$/.test(x.id)).every((x) => x.held === null && /software/.test(x.detail)) && r.filter((x) => /^K[12]$/.test(x.id)).every((x) => x.held === true); }));
    ok("K1: every frame its own at every depth holds; one frame at one depth not its own misses; a depth missing misses", row(mkR(), "K1").held === true && row(mkR({ correctness: [C_(1), C_(2, 6, { 4: { sameAsOwn: false } }), C_(3)] }), "K1").held === false && row(mkR({ correctness: [C_(1), C_(2)] }), "K1").held === false);
    ok("K2: collected at step k + d; collected a step early at one depth misses; the next frame's words misses; a depth missing misses", row(mkR(), "K2").held === true && row(mkR({ correctness: [C_(1), C_(2, 6, { 1: { collectedAt: 2 } }), C_(3)] }), "K2").held === false && row(mkR({ correctness: [C_(1, 6, { 0: { sameAsNext: true } }), C_(2), C_(3)] }), "K2").held === false && row(mkR({ correctness: [C_(1), C_(3)] }), "K2").held === false);
    ok("K3 at its edge: (P2)'s median exactly 0.8 x (P1)'s holds, the next double up misses", row(withT(2, 2, 2.5), "K3").held === true && row(withT(2, nextUp(2), 2.5), "K3").held === false);
    ok("K4 at its edge: (P2)'s p90 exactly 0.6 x (P1)'s holds (3 against 5), the next double up misses; it reads p90, not the median", row(withT(2, 1.6, 3), "K4").held === true && row(withT(2, 1.6, nextUp(3)), "K4").held === false && row(withT(2, 100, 3), "K4").held === true);
    ok("K5 at its edge: (P3)'s median exactly 0.85 x (P2)'s holds, the next double up misses", row(withT(3, 0.85 * 1.6, 1.8), "K5").held === (0.85 * 1.6 <= 0.85 * 1.6) && row(withT(3, nextUp(0.85 * 1.6), 1.8), "K5").held === false);
    ok("K6 at its edge: (P2)'s median 2.0 ms holds, the next double up misses", row(withT(2, 2, 2.5), "K6").held === true && row(withT(2, nextUp(2), 2.5), "K6").held === false);
    ok("a depth not timed makes the rows that need it NOT READ, saying which", holds(() => { const r = mkR({ timing: [T_(1, 2.5, 5), T_(2, 1.6, 2.5)] }); return row(r, "K5").held === null && /depth 3 not run/.test(row(r, "K5").detail) && typeof row(r, "K3").held === "boolean"; }));
    const L = RT.formatReport(mkR());
    ok("the report: every line a `----` line; the adapter, size, ring; each depth's median, p90, min and max; the correctness per depth; the six forecasts last", L.every((l) => l.startsWith("  ----  ")) && /adapter: nvidia pascal \(hardware\); size 256, 1515 axes, the gather's ring 4/.test(L[0]) && /\(P1\) 1 FRAME IN FLIGHT: median 2\.50, 90th percentile 5\.00/.test(L[1]) && /\(P2\) 2 FRAMES IN FLIGHT: median 1\.60, 90th percentile 2\.50/.test(L[2]) && /correctness, 3 in flight: frame 0 at step 3; frame 1 at step 4/.test(L[6]) && eq(L.slice(-6).map((l) => (l.match(/FORECAST (K\d): /) || [])[1]), ["K1", "K2", "K3", "K4", "K5", "K6"]));
    ok("the report names a frame that is not its own, or the next frame's", /frame 0 at step 1 NOT ITS OWN THE NEXT FRAME'S/.test(RT.formatReport(mkR({ correctness: [C_(1, 6, { 0: { sameAsOwn: false, sameAsNext: true } }), C_(2), C_(3)] })).join("\n")));
}

// ============================================================================================================================================
sec("5. THE COMMAND, through a scripted page runner, and as a child process");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen) => async (o) => { seen.push(o); const r = mkR(); delete r.adapter; delete r.software; return { ok: true, adapter: { vendor: "google", architecture: "swiftshader" }, software: true, pageErrors: [], result: { r, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run exits 0, prints the report then one RING_JSON line, writes --out as the same object", (await X.main(["--size", "64", "--frames", "5", "--hardware", "--out", "o"], a.io)) === 0 && a.o.out.some((l) => /FORECAST K1: /.test(l)) && /^RING_JSON /.test(a.o.out.at(-1)) && eq(JSON.parse(a.o.file[1]), JSON.parse(a.o.out.at(-1).slice(10))));
    ok("the page is handed the options, the ring, the depths and the axes, with the hardware launch arguments when --hardware", eq(seen[0].args, { size: 64, reps: 30, warmup: 3, frames: 5, advance: 1.5, ring: 4, depths: [1, 2, 3], axes: [1] }) && seen[0].script === X.PAGE_SCRIPT && eq(seen[0].launchArgs, ["--hw"]));
    const swOf = async (sw) => { const c = io({ runPage: async () => { const r = await good([])({}); if (sw === undefined) delete r.software; else r.software = sw; return r; }, axes: () => [] }); await X.main(["--json"], c.io); return JSON.parse(c.o.out[0].slice(10)).software; };
    ok("software: true when the harness says true or nothing, false only when it says false; the adapter named", (await swOf(true)) === true && (await swOf(undefined)) === true && (await swOf(false)) === false && JSON.parse(a.o.out.at(-1).slice(10)).adapter === "google swiftshader");
    const cases = [[async () => ({ skipped: true, reason: "none" }), /no WebGPU page here: none/], [async () => ({ ok: false, error: "boom" }), /did not run: boom/], [async () => ({ ok: true, result: { r: {}, errs: ["lost"] } }), /the device reported errors: lost/]];
    const res = []; for (const [rp, re] of cases) { const c = io({ runPage: rp, axes: () => [] }); res.push((await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0); }
    ok("exit 3, said on stderr: no browser, a failed page, a device error; exit 2 on a bad option before the page is asked", res.every(Boolean) && (await X.main(["--frames", "4"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2);
    const c3 = io({ runPage: good([]), axes: () => [] }); c3.io.writeFile = () => { throw new Error("disk full"); };
    ok("a failed --out write exits 1 after the RING_JSON line, naming the failure", (await X.main(["--out", "x"], c3.io)) === 1 && /^RING_JSON /.test(c3.o.out.at(-1)) && c3.o.err.some((l) => /could not write --out x: disk full/.test(l)));
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real page and section 6 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "2", "--warmup", "1", "--frames", "5", "--json"]), jc = JSON.parse((rc.stdout.match(/^RING_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real page (size 32, a flight of 5, 2 frames a depth) exits 0 with a RING_JSON line, a ring of 4, depths 1, 2, 3", rc.status === 0 && jc && jc.ring === 4 && eq(jc.depths, [1, 2, 3]), rc.stderr.slice(0, 200));
        if (jc) ok("in that page every depth is right and exactly d frames late, and every depth was timed (finite, p90 >= median)", jc.correctness.every((c) => c.frames.every((x) => x.collectedAt === x.k + c.d && x.sameAsOwn && x.sameAsNext !== true)) && jc.timing.every((t) => t.n === 2 && Number.isFinite(t.median) && t.p90 >= t.median) && jc.pageErrors.length === 0);
    }
}

// ============================================================================================================================================
sec("6. THE REGISTERED EXPERIMENT (size 256, 1, 2 and 3 frames in flight; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runRingFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runRingFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran in a page and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean", `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 1515 axes, a ring of 4, a flight of 6, depths 1, 2, 3 each with 30 timed frames", r.size === 256 && r.n === 1515 && r.ring === 4 && r.frames === 6 && eq(r.depths, [1, 2, 3]) && r.timing.every((t) => t.n === 30) && r.correctness.length === 3);
    ok("every time finite, min <= median <= p90 <= max; no page error", r.timing.every((t) => [t.min, t.median, t.p90, t.max].every(Number.isFinite) && t.min <= t.median && t.median <= t.p90 && t.p90 <= t.max) && r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 21 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of RT.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", RT.forecastRows(r).every((x) => (r.software && /^K[3-6]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("7. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast K7: ${secs <= 120 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 120 s (the section 7 line is the last the gate prints before its verdict)`);
    ok("K7 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
// ADDED BEFORE THE BRANCH SHIPS (graveyard: a command nothing imports is an analysis record when it holds its registration), 2026-12-14.
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, the command's own header names the same section and commit, and it is frozen",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\b" + id + "\\b").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && fs.readFileSync(path.join(ENG, "tools/ship/flyRing.mjs"), "utf8").split("\n")[0].includes("section " + R.section), R.forecasts.filter((id) => !new RegExp("\\b" + id + "\\b").test(body)).join(" ") || "all present"); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
