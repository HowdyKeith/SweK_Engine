// WebGLEngine/tools/ship/flyPipeline-selfcheck.mjs -- THE GATE OF brain/flyPipelineTiming.mjs, tools/ship/flyPipeline.mjs and the ring of brain/flyPageGather.mjs (submit, collect, pending; registered first:
// brain/FLY_ENGINE_VIEW_WIP.md section 20, committed at 83f759f7f before any of them existed).
//
//   node tools/ship/flyPipeline-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text); the gather's ring on node-webgpu with real compute, through a wrapper that logs when each staging buffer's map STARTS (submit starts it
// and does not wait; collect awaits it), the words against frame()'s, the slot rotation and every refusal; the loops against a fake handle whose clock moves by a known step; the correctness measure against fakes
// that are right, a frame late, and on time when they should be late; the handle on scripted pieces (the order of every call in an itemized and a pipelined step); the forecasts J1 to J7 at their edges and NOT READ
// where they must be; the report; the command through a scripted page runner; and, where a browser with WebGPU exists, a small real page (booleans only) and THE REGISTERED EXPERIMENT, printed, never asserted.
// J8 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (this gate is first run with `| grep -v '  ----  '`). Before that I ran the command once at --size 32 --reps 2 --warmup 1
// --frames 3 --json and printed only booleans: software true, a ring of 2, each frame collected one step later and the same as its own unpipelined words and not the next frame's, every time finite. No time was read.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 20 one-spot mutants (the ring in flyPageGather R1-R8, flyPipelineTiming P1-P10, flyPipeline C1-C2), the whole gate on each, every red counted (68 rows):
// 17 red by name -- R2 5, R4 8, R5 1, R6 1, R7 7, R8 1, P1 1, P2 4, P4 2, P5 3, P6 1, P7 1, P8 1, P9 1, P10 1, C1 6, C2 1 -- and three findings, each fixed and re-run:
//   - R1 (submit AWAITING its own map) was 0 red: it would undo the pipelining and every row still passed. A row now reads the staging buffer's mapState as submit returns ("pending"). Re-run: 1 red.
//   - R3 (a slot reused without refusal) was red but ENDED THE GATE in an unhandled rejection (a map started on a mapped buffer). Unhandled rejections are now a named red row. Re-run: 3 red, no crash.
//   - P3 (the draws' and the luminance passes' times swapped) was 0 red: the fake clock moved alike for both. A row now costs a draw 10 and a luminance pass 1. Re-run: 1 red.
// Rows 68 -> 70.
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
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyPipeline.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
// ADDED AFTER THE SWEEP (R3 ended the gate in an unhandled rejection: a map started on a buffer that was still mapped). A rejection nobody awaited is a named red row, and the gate goes on.
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyPipeline.mjs");
const PT = await import("../../brain/flyPipelineTiming.mjs");
const PG = await import("../../brain/flyPageGather.mjs");
const MF = await import("../../brain/flyMovingField.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const G = await import("../../brain/flyGatherWgsl.mjs");
const H = await import("./webgpuHarness.mjs");
const B = await import("./flyGatherBench.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyPipeline-selfcheck.mjs"), secRows = []; let secName = "(setup)";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); secRows.push([secName, Math.round(t - tLast) / 1000]); secName = s; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };
const rejectsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const throwsWith = (f, re) => { try { f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "flyPipeline-"));
process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true }));
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const same = (a, b) => a.length === b.length && Array.from(a).every((v, k) => Object.is(v, b[k]));
const nextUp = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); let b = d.getBigUint64(0); b += x >= 0 ? 1n : -1n; d.setBigUint64(0, b); return d.getFloat64(0); };
const nextDown = (x) => -nextUp(-x);

// ============================================================================================================================================
sec("1. THE CONSTANTS, THE OPTIONS AND THE PAGE'S SCRIPT");
ok("register 20's configuration: size 256, 20 timed frames and 3 warm-ups, a flight of 6 advancing 1.5 cm, a ring of 2", eq(PT.PIPE_REGISTERED, { size: 256, reps: 20, warmup: 3, frames: 6, advance: 1.5, ring: 2 }) && Object.isFrozen(PT.PIPE_REGISTERED));
ok("register 20's thresholds: 0.6, 3 ms, a half, 1.0 ms, 15 percent", eq(PT.PIPE_THRESHOLDS, { pipedOverMoving: 0.6, pipedMs: 3, waitShare: 0.5, drawsMs: 1.0, itemizedTol: 0.15 }));
ok("the itemized steps in order: W, D, L, G, R, U", eq(PT.ITEM_PARTS, ["W", "D", "L", "G", "R", "U"]));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration", eq(R({}).opts, { size: 256, reps: 20, warmup: 3, frames: 6, hardware: false, json: false, out: null }));
    ok("every option read", eq(R({ "--size": "64", "--reps": "2", "--warmup": "1", "--frames": "3", "--out": "o" }, ["--json", "--hardware"]).opts, { size: 64, reps: 2, warmup: 1, frames: 3, hardware: true, json: true, out: "o" }));
    const bad = [[{ "--size": "7" }, /--size 7/], [{ "--size": "1025" }, /--size 1025/], [{ "--reps": "0" }, /--reps 0/], [{ "--warmup": "0" }, /--warmup 0/], [{ "--frames": "1" }, /--frames 1/], [{ "--frames": "61" }, /--frames 61/], [{ "--size": "12.5" }, /--size 12.5/]];
    ok("each bad value is refused by name, and the edges (size 8 and 1024, frames 2 and 60) are in range", bad.every(([v, re]) => { const r = R(v); return !r.ok && re.test(r.message); }) && ["8", "1024"].every((s) => R({ "--size": s }).ok) && R({ "--frames": "2" }).ok && R({ "--frames": "60" }).ok);
    ok("the spec names exactly these five options and two flags", eq(Object.keys(X.PIPE_SPEC.values).sort(), ["--frames", "--out", "--reps", "--size", "--warmup"]) && eq([...X.PIPE_SPEC.flags].sort(), ["--hardware", "--json"]));
    ok("pipeArgs: the flight's advance and the ring are the registered ones, the rest handed through", eq(X.pipeArgs({ size: 1, reps: 2, warmup: 3, frames: 4, axes: [5] }), { size: 1, reps: 2, warmup: 3, frames: 4, advance: 1.5, ring: 2, axes: [5] }));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyPipelineTiming.mjs")', 'import("/brain/flyMovingField.mjs")', "MF.buildMovingField(dev, flight[0].scene)", "L.createLumaPass({ gpu: dev.gpu, target, size: a.size })",
        "PG.createPageGather({ gpu: dev.gpu, lumaBuffer: pass.buffer, size: a.size, axes, P: flight[0].P, ring: a.ring })", "PT.makePipeHandle({ field, pass, gather, flight,", "PT.runPipe(h, { size: a.size, reps: a.reps, warmup: a.warmup })",
        "MF.motionFlight({ frames: a.frames, advance: a.advance })", 'addEventListener("uncapturederror"', "gather.destroy()", "pass.destroy()", "field.destroy()", "dev.destroy()", 'backend: "webgpu", offscreen: true'];
    ok("the page's script (as TEXT): the moving field, the luminance pass and the gather WITH THE RING on the engine's device, the registered run, the error listener, everything destroyed", needs.every((x) => S.includes(x)), needs.filter((x) => !S.includes(x)).join(" | "));
}

// ============================================================================================================================================
sec("2. THE GATHER'S RING, on node-webgpu with real compute (a wrapper logs when each staging buffer's map starts)");
{
    const OD = await B.openDevice({});
    if (OD.skipped) say("no node-webgpu device on this machine (" + OD.reason + "): this section is skipped; every other section ran");
    else try {
        const { dev, U: NU, M: NM } = OD, N = 32, cube = B.noiseCube(N), axes = B.benchAxes(), nAx = axes.length / 3, S = { width: 256, height: 128, ss: 2 }, P0 = V.makePose({});
        const log = []; let bufId = 0;
        // the buffer itself is handed to native calls (bind groups, copies), so it is NOT wrapped in a Proxy (node-webgpu crashed on one): its mapAsync is replaced on the object, logging, then calling the original
        const byId = [], wrapBuf = (b) => { const id = bufId++, orig = b.mapAsync.bind(b); byId[id] = b; b.mapAsync = (...a) => { log.push("map:" + id); return orig(...a); }; return b; };
        const queue = new Proxy(dev.queue, { get(t, p) { if (p === "submit") return (x) => { log.push("submit"); return t.submit(x); }; const v = t[p]; return typeof v === "function" ? v.bind(t) : v; } });
        const gdev = new Proxy(dev, { get(t, p) { if (p === "createBuffer") return (d) => wrapBuf(t.createBuffer(d)); if (p === "queue") return queue; const v = t[p]; return typeof v === "function" ? v.bind(t) : v; } });
        const luma = dev.createBuffer({ size: 4 * 6 * N * N, usage: NU.STORAGE | NU.COPY_DST }); dev.queue.writeBuffer(luma, 0, G.packLuma(cube));
        ok("ring is refused below 1, above 8, and not whole, by name, before anything is made", await rejectsWith(() => PG.createPageGather({ gpu: dev, lumaBuffer: luma, size: N, axes, P: P0, ring: 0, U: NU, M: NM }), /ring 0 -- a whole number from 1 to 8/) && await rejectsWith(() => PG.createPageGather({ gpu: dev, lumaBuffer: luma, size: N, axes, P: P0, ring: 9, U: NU, M: NM }), /ring 9/) && await rejectsWith(() => PG.createPageGather({ gpu: dev, lumaBuffer: luma, size: N, axes, P: P0, ring: 1.5, U: NU, M: NM }), /ring 1.5/));
        const g1 = await PG.createPageGather({ gpu: dev, lumaBuffer: luma, size: N, axes, P: P0, settings: S, U: NU, M: NM }), ref = await g1.frame();
        ok("ring 1 is today's gather: ring 1, frame() works, and submit then collect gives frame()'s words exactly", g1.ring === 1 && same(await g1.collect(await g1.submit()), ref) && g1.pending() === 0);
        {   // 2026-12-30: the rain garden's page sends its second frame while the first one's error check is still out; both were given the same slot and the page stopped. SABOTAGED: the slot taken after the check again -> red by this name.
            const two = await PG.createPageGather({ gpu: dev, lumaBuffer: luma, size: N, axes, P: P0, settings: S, ring: 2, U: NU, M: NM }), t = await Promise.allSettled([two.submit(), two.submit()]), good = t.every((x) => x.status === "fulfilled");
            const got = good ? await Promise.all(t.map((x) => two.collect(x.value))) : [];
            ok("!! two first frames sent at once, neither waited for, each get a slot of their own and the same answer as a frame alone", good && t[0].value.slot !== t[1].value.slot && got.every((v) => v.length === ref.length && v.every((x, i) => Object.is(x, ref[i]))), t.map((x) => x.reason?.message || "slot " + x.value.slot).join(" | ")); two.destroy();
        }
        const g = await PG.createPageGather({ gpu: gdev, lumaBuffer: luma, size: N, axes, P: P0, settings: S, ring: 2, U: NU, M: NM });
        const staging = [];
        log.length = 0; const t0 = await g.submit(); const afterSubmit = log.slice();
        ok("submit(): one submit, then the slot's map STARTED at once (before submit returns), not awaited; ticket 0 in slot 0; one pending", afterSubmit.length === 2 && afterSubmit[0] === "submit" && /^map:\d+$/.test(afterSubmit[1]) && t0.serial === 0 && t0.slot === 0 && g.pending() === 1, afterSubmit.join(","));
        staging.push(afterSubmit[1]);
        // ADDED AFTER THE SWEEP (R1, submit awaiting its own map, was 0 red: it would undo the pipelining and nothing here said so)
        ok("submit() does NOT wait for its map: when it returns, that staging buffer's mapState is still \"pending\" (a submit that awaited the map would hand back a buffer already mapped)", byId[+afterSubmit[1].slice(4)].mapState === "pending", String(byId[+afterSubmit[1].slice(4)].mapState));
        log.length = 0; const t1 = await g.submit(); staging.push(log[1]);
        ok("the next submit goes to slot 1, a DIFFERENT staging buffer, while slot 0's answer is still out; two pending", t1.serial === 1 && t1.slot === 1 && staging[0] !== staging[1] && g.pending() === 2, staging.join(" "));
        ok("a third submit with both slots out is refused by name (slot 0 still holds ticket 0), and nothing is submitted", await (async () => { log.length = 0; const r = await rejectsWith(() => g.submit(), /submit: staging slot 0 still holds ticket 0 -- collect it first \(ring 2\)/); return r && log.length === 0; })());
        ok("frame() is refused while tickets are out, naming how many", await rejectsWith(() => g.frame(), /frame: 2 pipelined ticket\(s\) not collected/));
        ok("collecting out of order is allowed (each ticket is its own slot): ticket 1, then ticket 0, each frame()'s words, and nothing pending after", await (async () => { const w1 = await g.collect(t1), w0 = await g.collect(t0); return same(w1, ref) && same(w0, ref) && g.pending() === 0; })());
        ok("collect refuses a ticket collected already, a ticket from nowhere and no ticket, by name", await rejectsWith(() => g.collect(t0), /collect: ticket 0 is not the one staging slot 0 holds/) && await rejectsWith(() => g.collect({ serial: 9, slot: 1 }), /ticket 9 is not the one staging slot 1 holds/) && await rejectsWith(() => g.collect(null), /collect: no ticket/));
        log.length = 0; const t2 = await g.submit();
        ok("the slots rotate by serial: ticket 2 is slot 0 again, the same staging buffer as ticket 0", t2.serial === 2 && t2.slot === 0 && log[1] === staging[0]);
        await g.collect(t2);
        // the answer follows the input: a pose change between two submits
        const P1 = V.makePose({ forward: [0.5, 0.2, -0.84], rollDeg: 25 });
        const a = await g.submit(); g.setPose(P1); const b = await g.submit();
        const wa = await g.collect(a), wb = await g.collect(b); g.setPose(P1); const refB = await g.frame();
        ok("each ticket's words are its OWN frame's: a pose written between two submits changes the second answer only (queue order), and the second is frame()'s with that pose", same(wa, ref) && same(wb, refB) && !same(wa, wb));
        ok("the words are real: 3n + 3, every one of the 3n differs from the sentinel, the spare words untouched", wa.length === 3 * nAx + 3 && Array.from(wa.slice(0, 3 * nAx)).every((v) => v !== PG.PAGE_SENTINEL) && [0, 1, 2].every((i) => wa[3 * nAx + i] === PG.PAGE_SENTINEL));
        g.destroy(); g1.destroy(); luma.destroy();
    } catch (e) { ok("the ring section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ")); }
}

// ============================================================================================================================================
sec("3. THE LOOPS AND THE CORRECTNESS, against a fake handle (its clock moves 1 ms per reading; every call logged)");
const fakeHandle = ({ F = 3, late = 1, rawOf = (k) => Float32Array.from([k, k + 0.5]), itemized = null } = {}) => {
    let t = 0, serial = 0; const log = [], out = new Map();
    return { log, F, n: 2, ring: 2, now: () => t++,
        async movingFrame(k) { log.push("M" + k); },
        async itemizedFrame(k) { log.push("I" + k); return itemized ? itemized(k) : { W: 0.1, D: 1 + k, L: 0.3, G: 0.2, R: 2, U: 0.3, total: 3.9 + k }; },
        // a pipelined step submits frame k (a ticket), then collects `prev`. `late` = 1 is right; 0 hands back the frame just submitted instead of prev's.
        async pipeStep(k, prev) { log.push("P" + k + (prev ? "<" + prev.k : "")); const ticket = { s: serial++, k }; out.set(ticket.s, ticket); let raw = null; if (prev) { out.delete(prev.s); raw = rawOf(late === 1 ? prev.k : k); } return { ticket, raw }; },
        async flush(ticket) { log.push("flush" + (ticket ? ticket.k : "-")); if (ticket) out.delete(ticket.s); return ticket ? rawOf(ticket.k) : null; },
        async rawFrame(k) { log.push("R" + k); return rawOf(k); },
        pending: () => out.size };
};
{
    const h = fakeHandle(), m = await PT.timeMoving(h, { reps: 4, warmup: 2 });
    ok("(M): frame i draws flight frame i mod F through warm-ups and timed frames; each timed frame 1 ms", eq(h.log, ["M0", "M1", "M2", "M0", "M1", "M2"]) && m.n === 4 && m.median === 1);
    const hi = fakeHandle(), it = await PT.timeItemized(hi, { reps: 3, warmup: 1 });
    ok("(I): each step and the total summarized over the TIMED frames only (warm-up frame 0 dropped: frames 1, 2, 0)", eq(hi.log, ["I0", "I1", "I2", "I0"]) && eq(Object.keys(it), ["W", "D", "L", "G", "R", "U", "total"]) && it.D.n === 3 && it.D.min === 1 && it.D.max === 3 && it.D.median === 2 && it.total.median === 4.9 && it.R.median === 2);
    const hp = fakeHandle(), p = await PT.timePipelined(hp, { reps: 3, warmup: 1 });
    ok("(P): step i submits flight frame i mod F and collects the PREVIOUS step's ticket (none at step 0); the last ticket is flushed after the loop; nothing left pending", eq(hp.log, ["P0", "P1<0", "P2<1", "P0<2", "flush0"]) && p.n === 3 && p.median === 1 && hp.pending() === 0, hp.log.join(","));
    const hx = fakeHandle(); hx.pipeStep = async (k, prev) => { hx.log.push("P" + k); if (k === 1) throw new Error("the step failed (a test)"); return { ticket: { s: k, k }, raw: null }; };
    ok("a step that throws still flushes the ticket before it, and the error comes out with its own message", await rejectsWith(() => PT.timePipelined(hx, { reps: 3, warmup: 0 }), /the step failed \(a test\)/) && hx.log.at(-1) === "flush0");
    ok("the loops refuse reps below 1 and a fractional warm-up, by name", await rejectsWith(() => PT.timeMoving(fakeHandle(), { reps: 0 }), /timeMoving: reps 0/) && await rejectsWith(() => PT.timeItemized(fakeHandle(), { warmup: 0.5 }), /timeItemized: warmup 0.5/) && await rejectsWith(() => PT.timePipelined(fakeHandle(), { reps: -1 }), /timePipelined: reps -1/) && await rejectsWith(() => PT.runPipe(fakeHandle(), { reps: 1.5 }), /runPipe: reps 1.5/));
    const hc = fakeHandle({ F: 4 }), c = await PT.measurePipeCorrectness(hc);
    ok("correctness, a right pipeline: all F frames unpipelined first, then pipelined; frame k collected at step k+1 (the last by the flush, at F), its own words, not the next frame's", eq(hc.log, ["R0", "R1", "R2", "R3", "P0", "P1<0", "P2<1", "P3<2", "flush3"]) && c.frames.every((x) => x.collectedAt === x.k + 1 && x.sameAsOwn === true && x.sameAsNext === (x.k < 3 ? false : null)));
    const c0 = await PT.measurePipeCorrectness(fakeHandle({ F: 3, late: 0 }));
    ok("a pipeline that hands back the frame JUST SUBMITTED (no lag): frames 0 and 1 read as NOT their own and AS the next frame's", c0.frames[0].sameAsOwn === false && c0.frames[0].sameAsNext === true && c0.frames[1].sameAsOwn === false);
    const cs = await PT.measurePipeCorrectness(fakeHandle({ F: 3, rawOf: () => Float32Array.from([1, 2]) }));
    ok("a flight whose frames are all alike: every frame is its own AND the next's (J2 must then miss: the check cannot tell the lag)", cs.frames.every((x) => x.sameAsOwn) && cs.frames[0].sameAsNext === true);
    ok("word for word means Object.is: a NaN matches a NaN and -0 does not match 0", (await PT.measurePipeCorrectness(fakeHandle({ F: 2, rawOf: (k) => Float32Array.from([NaN, k]) }))).frames[0].sameAsOwn === true && (await (async () => { let i = 0; const hz = fakeHandle({ F: 2, rawOf: (k) => Float32Array.from([(i++ < 2 ? 0 : -0), k]) }); return (await PT.measurePipeCorrectness(hz)).frames[0].sameAsOwn; })()) === false);
    const hr = fakeHandle(), rr = await PT.runPipe(hr, { size: 64, reps: 1, warmup: 1 });
    ok("runPipe: the correctness first (untimed), then (M), (I), (P), in that order; the size, ring, n, frames, reps and warm-up handed through", hr.log.join(",") === "R0,R1,R2,P0,P1<0,P2<1,flush2,M0,M1,I0,I1,P0,P1<0,flush1" && rr.size === 64 && rr.ring === 2 && rr.n === 2 && rr.frames === 3 && rr.reps === 1 && rr.warmup === 1, hr.log.join(","));
}

// ============================================================================================================================================
sec("4. THE HANDLE, on scripted pieces");
{
    const log = [], fl = MF.motionFlight({ frames: 3 }); let t = 0, serial = 0;
    const field = { scene: { frame(o) { log.push(["draw", o.eye, o.viewProj, o.read, o.target]); } }, setScene(s) { log.push(["scene", s]); } };
    const pass = { run(f) { log.push(["luma", f]); } };
    const gather = { n: 2, ring: 2, setPose(P) { log.push(["pose", P]); }, async submit() { log.push(["submit"]); return { serial: serial++ }; }, async collect(tk) { log.push(["collect", tk.serial]); return Float32Array.from([tk.serial, 0, 0, 0, 0, 0, 0, 0, 0]); }, unpack: (raw) => { log.push(["unpack", raw[0]]); return {}; }, pending: () => 0 };
    const env = { field, pass, gather, flight: fl, near: 0.1, far: 900, background: [0, 0, 0, 1], target: "TGT", faceViewProj: (eye, f, o) => ["vp", eye, f, o.near, o.far], now: () => t++ };
    ok("makePipeHandle refuses an empty flight, a gather without submit and collect, and a ring below 2, by name", throwsWith(() => PT.makePipeHandle({ ...env, flight: [] }), /a flight of at least one frame/) && throwsWith(() => PT.makePipeHandle({ ...env, gather: { ...gather, submit: undefined } }), /needs submit\(\) and collect\(\)/) && throwsWith(() => PT.makePipeHandle({ ...env, gather: { ...gather, ring: 1 } }), /ring is 1 -- a pipelined read-back holds two tickets/));
    const h = PT.makePipeHandle(env);
    ok("the handle's fields: F, n and ring", h.F === 3 && h.n === 2 && h.ring === 2);
    log.length = 0; await h.movingFrame(1);
    ok("(M): frame k's scene, six times draw and luminance, pose k, submit, collect THAT ticket at once, unpack", log.map((x) => x[0]).join(",") === "scene," + "draw,luma,".repeat(6) + "pose,submit,collect,unpack" && log[0][1] === fl[1].scene && log.find((x) => x[0] === "pose")[1] === fl[1].P && log.filter((x) => x[0] === "draw").every((x, f) => x[1] === fl[1].eye && eq(x[2], ["vp", fl[1].eye, f, 0.1, 900]) && x[3] === false && x[4] === "TGT"));
    log.length = 0; t = 0; const it = await h.itemizedFrame(2);
    ok("(I): the same calls in the same order as (M), nothing added", log.map((x) => x[0]).join(",") === "scene," + "draw,luma,".repeat(6) + "pose,submit,collect,unpack");
    ok("(I)'s clock: W, then each face's draw and luminance (D and L summed over six), then G (pose and submit), R (the collect), U (the unpack); on a clock of 1 per reading: W 1, D 6, L 6, G 1, R 1, U 1, total 23 (24 readings: t0, t1, three a face, t2 to t5)", eq(it, { W: 1, D: 6, L: 6, G: 1, R: 1, U: 1, total: 23 }), JSON.stringify(it));
    // ADDED AFTER THE SWEEP (P3, D and L swapped, was 0 red: the clock above moves the same for a draw as for a luminance pass). Here a draw costs 10 and a luminance pass 1.
    { let t2 = 0; const h2 = PT.makePipeHandle({ ...env, now: () => t2++, field: { ...field, scene: { frame() { t2 += 10; } } }, pass: { run() { t2 += 1; } } }); const i2 = await h2.itemizedFrame(0);
      ok("(I) keeps the draws and the luminance passes apart: with a draw costing 10 and a luminance pass 1 on the clock, D is 6 x 11 and L is 6 x 2", i2.D === 66 && i2.L === 12, JSON.stringify(i2)); }
    log.length = 0; const s0 = await h.pipeStep(0, null);
    ok("a pipelined step with nothing to collect: draw and submit frame k, no collect, raw null", log.map((x) => x[0]).join(",") === "scene," + "draw,luma,".repeat(6) + "pose,submit" && s0.raw === null);
    log.length = 0; const s1 = await h.pipeStep(1, s0.ticket);
    ok("a pipelined step: frame k drawn and SUBMITTED FIRST, then the previous ticket collected and unpacked; it returns the new ticket and the previous frame's words", log.map((x) => x[0]).join(",") === "scene," + "draw,luma,".repeat(6) + "pose,submit,collect,unpack" && log.find((x) => x[0] === "collect")[1] === s0.ticket.serial && s1.raw[0] === s0.ticket.serial && s1.ticket.serial === s0.ticket.serial + 1);
    log.length = 0; const fw = await h.flush(s1.ticket), fn = await h.flush(null);
    ok("flush collects a ticket (no unpack), and flushing nothing does nothing", fw[0] === s1.ticket.serial && fn === null && log.map((x) => x[0]).join(",") === "collect");
    log.length = 0; const rw = await h.rawFrame(2);
    ok("rawFrame: frame k drawn, submitted and collected at once, its raw words (no unpack)", log.map((x) => x[0]).join(",") === "scene," + "draw,luma,".repeat(6) + "pose,submit,collect" && rw.length === 9);
}

// ============================================================================================================================================
sec("5. THE FORECASTS AND THE REPORT");
const S_ = (m) => ({ n: 20, median: m, min: m, max: m });
const corr = (F = 6, o = {}) => ({ frames: Array.from({ length: F }, (_, k) => ({ k, collectedAt: k + 1, sameAsOwn: true, sameAsNext: k < F - 1 ? false : null, ...(o[k] || {}) })) });
const item = (o = {}) => Object.fromEntries([...PT.ITEM_PARTS, "total"].map((p) => [p, S_({ W: 0.05, D: 1.2, L: 0.3, G: 0.15, R: 2.8, U: 0.3, total: 4.8, ...o }[p])]));
const mkR = (o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, ring: 2, n: 1515, frames: 6, reps: 20, warmup: 3, moving: S_(5), itemized: item(), pipelined: S_(2.2), correctness: corr(), ...o });
const row = (r, id) => PT.forecastRows(r).find((x) => x.id === id);
{
    const rows = PT.forecastRows(mkR());
    ok("seven rows, J1 to J7 in order; on this hardware fixture each is graded", eq(rows.map((x) => x.id), ["J1", "J2", "J3", "J4", "J5", "J6", "J7"]) && rows.every((x) => typeof x.held === "boolean" && x.detail.length > 0));
    ok("on software (or a flag left out) J3 to J7 are NOT READ, saying so; J1 and J2 graded", [true, undefined].every((sw) => { const r = PT.forecastRows(mkR({ software: sw })); return r.filter((x) => /^J[3-7]$/.test(x.id)).every((x) => x.held === null && /NOT READ: this adapter is software/.test(x.detail)) && r.filter((x) => /^J[12]$/.test(x.id)).every((x) => x.held === true); }));
    ok("J1: every frame its own words holds; ONE frame not its own misses; no frames at all misses", row(mkR(), "J1").held === true && row(mkR({ correctness: corr(6, { 3: { sameAsOwn: false } }) }), "J1").held === false && row(mkR({ correctness: { frames: [] } }), "J1").held === false);
    ok("J2: collected one step later, its own, not the next frame's -- holds; collected at the SAME step, or the same as the next frame's, or a flight of one frame, misses", row(mkR(), "J2").held === true && row(mkR({ correctness: corr(6, { 2: { collectedAt: 2 } }) }), "J2").held === false && row(mkR({ correctness: corr(6, { 0: { sameAsNext: true } }) }), "J2").held === false && row(mkR({ correctness: corr(1) }), "J2").held === false);
    ok("J3 at its edge: (P) exactly 0.6 x (M) holds, the next double up misses", row(mkR({ moving: S_(5), pipelined: S_(3) }), "J3").held === true && row(mkR({ moving: S_(5), pipelined: S_(nextUp(3)) }), "J3").held === false);
    ok("J4 at its edge: (P) 3 ms holds, the next double up misses", row(mkR({ pipelined: S_(3) }), "J4").held === true && row(mkR({ pipelined: S_(nextUp(3)) }), "J4").held === false);
    ok("J5 at its edge: R exactly half the total holds, a double below misses; it reads the ITEMIZED total, not (M)", row(mkR({ itemized: item({ R: 2.5, total: 5 }), moving: S_(100) }), "J5").held === true && row(mkR({ itemized: item({ R: nextDown(2.5), total: 5 }) }), "J5").held === false);
    ok("J6 at its edge: D exactly 1.0 ms holds, a double below misses", row(mkR({ itemized: item({ D: 1 }) }), "J6").held === true && row(mkR({ itemized: item({ D: nextDown(1) }) }), "J6").held === false);
    ok("J7 at its edges: (I)'s total within 15 percent of (M) either side holds (4.25 and 5.75 against 5), just outside misses", [[4.25, true], [5.75, true], [4.24, false], [5.76, false]].every(([tot, want]) => row(mkR({ moving: S_(5), itemized: item({ total: tot }) }), "J7").held === want));
    const L = PT.formatReport(mkR());
    ok("the report: every line a `----` line; the adapter, size, axes and ring; (M), (I) by step with its total, (P); the correctness frame by frame; the seven forecasts last, in order", L.every((l) => l.startsWith("  ----  ")) && /adapter: nvidia pascal \(hardware\); size 256, 1515 axes, a ring of 2 staging buffers; a flight of 6 frames; 3 warm-up and 20 timed frames each loop/.test(L[0])
        && /\(M\) THE MOVING FRAME .*median 5\.00/.test(L[1]) && /\(I\) THE ITEMIZED FRAME: W 0\.05, D 1\.20, L 0\.30, G 0\.15, R 2\.80, U 0\.30 ms/.test(L[2]) && /\(P\) THE PIPELINED FRAME .*median 2\.20/.test(L[3]) && /frame 0 collected at step 1, its own words; frame 1/.test(L[4])
        && eq(L.slice(-7).map((l) => (l.match(/FORECAST (J\d): (HELD|MISSED|NOT READ) -- /) || [])[1]), ["J1", "J2", "J3", "J4", "J5", "J6", "J7"]));
    ok("the report says SOFTWARE on software, and names a frame that is not its own or is the next frame's too", holds(() => { const Ls = PT.formatReport(mkR({ software: true, correctness: corr(3, { 0: { sameAsOwn: false, sameAsNext: true } }) })); return /\(SOFTWARE\)/.test(Ls[0]) && /frame 0 collected at step 1, NOT its own words, THE NEXT FRAME'S TOO/.test(Ls[4]); }));
}

// ============================================================================================================================================
sec("6. THE COMMAND, through a scripted page runner, and as a child process");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen) => async (o) => { seen.push(o); return { ok: true, adapter: { vendor: "google", architecture: "swiftshader" }, software: true, pageErrors: [], result: { r: mkR({ software: undefined, adapter: undefined }), errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1, 0, 0], hardwareArgs: ["--hw"] });
    const code = await X.main(["--size", "64", "--reps", "2", "--warmup", "1", "--frames", "3", "--hardware", "--out", "o.json"], a.io);
    ok("a good run exits 0, prints the report then one PIPE_JSON line, and writes --out as the same object", code === 0 && a.o.out.some((l) => /FORECAST J1: /.test(l)) && /^PIPE_JSON /.test(a.o.out.at(-1)) && eq(JSON.parse(a.o.file[1]), JSON.parse(a.o.out.at(-1).slice(10))));
    ok("the page is handed the options, the registered advance and ring, the axes and the script, with the hardware launch arguments when --hardware", eq(seen[0].args, { size: 64, reps: 2, warmup: 1, frames: 3, advance: 1.5, ring: 2, axes: [1, 0, 0] }) && seen[0].script === X.PAGE_SCRIPT && eq(seen[0].launchArgs, ["--hw"]));
    const j = JSON.parse(a.o.out.at(-1).slice(10));
    ok("the json: the adapter named by the harness, software from the harness, hardwareAsked, and the page's run", j.adapter === "google swiftshader" && j.software === true && j.hardwareAsked === true && j.size === 256 && j.ring === 2);
    const swOf = async (sw) => { const c = io({ runPage: async () => { const r = await good([])({}); if (sw === undefined) delete r.software; else r.software = sw; return r; }, axes: () => [] }); await X.main(["--json"], c.io); return JSON.parse(c.o.out[0].slice(10)).software; };
    ok("software: true when the harness says true or nothing, false only when it says false", (await swOf(true)) === true && (await swOf(undefined)) === true && (await swOf(false)) === false);
    const s2 = []; const b = io({ runPage: good(s2), axes: () => [] }); await X.main(["--json"], b.io);
    ok("--json prints only the PIPE_JSON line; without --hardware no launch arguments; the defaults are the registered configuration", b.o.out.length === 1 && !("launchArgs" in s2[0]) && s2[0].args.size === 256 && s2[0].args.reps === 20 && s2[0].args.warmup === 3 && s2[0].args.frames === 6);
    const cases = [[async () => ({ skipped: true, reason: "none" }), /no WebGPU page here: none/], [async () => ({ ok: false, error: "boom" }), /did not run: boom/], [async () => ({ ok: true, result: { r: {}, errs: ["lost"] } }), /the device reported errors: lost/], [async () => ({ ok: true, result: {}, pageErrors: ["p"] }), /did not run: p/]];
    const res = []; for (const [rp, re] of cases) { const c = io({ runPage: rp, axes: () => [] }); res.push((await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0); }
    ok("exit 3, said on stderr, nothing on stdout: no browser, a failed page, a device error, a page that returned no run", res.every(Boolean), res.join(","));
    ok("a bad option exits 2 before the page is asked for anything", (await X.main(["--size", "7"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2 && (await X.main(["--bogus"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2);
    const c3 = io({ runPage: good([]), axes: () => [] }); c3.io.writeFile = () => { throw new Error("disk full"); };
    ok("a failed --out write exits 1 after the report and the PIPE_JSON line, naming the failure", (await X.main(["--out", "x"], c3.io)) === 1 && /^PIPE_JSON /.test(c3.o.out.at(-1)) && c3.o.err.some((l) => /could not write --out x: disk full/.test(l)));
    const ch = run(["--frames", "1"]);
    ok("as a child process: a bad option exits 2 and names it", ch.status === 2 && /--frames 1/.test(ch.stderr) && !/PIPE_JSON/.test(ch.stdout));
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real page and section 7 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "2", "--warmup", "1", "--frames", "3", "--json"]), jc = JSON.parse((rc.stdout.match(/^PIPE_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real page (size 32, a flight of 3, 2 frames each loop) exits 0 with a PIPE_JSON line, a ring of 2", rc.status === 0 && jc && jc.size === 32 && jc.ring === 2 && jc.frames === 3, rc.stderr.slice(0, 200));
        if (jc) {
            ok("in that page the pipelined read-back is right and one frame late: every frame collected one step later, its own words, not the next frame's", jc.correctness.frames.length === 3 && jc.correctness.frames.every((x) => x.collectedAt === x.k + 1 && x.sameAsOwn === true && x.sameAsNext !== true));
            ok("every time finite and at least 0, min <= median <= max, n = 2", [jc.moving, jc.pipelined, ...Object.values(jc.itemized)].every((d) => Number.isFinite(d.median) && d.median >= 0 && d.min <= d.median && d.median <= d.max && d.n === 2) && jc.pageErrors.length === 0);
        }
    }
}

// ============================================================================================================================================
sec("7. THE REGISTERED EXPERIMENT (size 256, a ring of 2, the flight in motion; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runPipeline({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runPipeline({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran in a page and named its adapter; the software flag is a boolean", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean", `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 1515 axes, a ring of 2, a flight of 6, 20 timed frames and 3 warm-ups each loop", r.size === 256 && r.n === 1515 && r.ring === 2 && r.frames === 6 && r.reps === 20 && r.warmup === 3 && r.moving.n === 20 && r.pipelined.n === 20 && r.itemized.total.n === 20 && r.correctness.frames.length === 6);
    ok("every time is finite and at least 0, min <= median <= max", [r.moving, r.pipelined, ...Object.values(r.itemized)].every((d) => Number.isFinite(d.median) && d.median >= 0 && d.min <= d.median && d.median <= d.max));
    ok("the page reported no page error and the report is JSON-clean", r.pageErrors.length === 0 && eq(JSON.parse(JSON.stringify(r)), r), r.pageErrors.join(" | ").slice(0, 200));
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 20 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of PT.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", PT.forecastRows(r).every((x) => (r.software && /^J[3-7]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("8. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast J8: ${secs <= 120 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 120 s (the section 8 line is the last the gate prints before its verdict)`);
    ok("J8 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
// ADDED BEFORE THE BRANCH SHIPS (graveyard: a command nothing imports is an analysis record when it holds its registration), 2026-12-14.
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, the command's own header names the same section and commit, and it is frozen",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\b" + id + "\\b").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && fs.readFileSync(path.join(ENG, "tools/ship/flyPipeline.mjs"), "utf8").split("\n")[0].includes("section " + R.section), R.forecasts.filter((id) => !new RegExp("\\b" + id + "\\b").test(body)).join(" ") || "all present"); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
