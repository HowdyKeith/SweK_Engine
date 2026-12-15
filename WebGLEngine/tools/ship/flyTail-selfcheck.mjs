// WebGLEngine/tools/ship/flyTail-selfcheck.mjs -- THE GATE OF brain/flyTailTiming.mjs, tools/ship/flyTail.mjs and gpuDriven.frameViews's `clear: null` (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 32,
// committed at b947f3000 before any of them existed).
//
//   node tools/ship/flyTail-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text); frameViews' `clear: null` on the null backend (it LOADS: begin, not clear); the four ways on scripted pieces (passes, copies, what
// each submit carries); tailStats and pipeBlock; the alternated rounds against a fake handle; the forecasts W1 to W6 at their edges; the report; the command through a scripted page runner; and, where a browser
// with WebGPU exists, a small real page (counts and booleans only) and THE REGISTERED EXPERIMENT, printed. W7 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command at --size 32 --reps 2 --warmup 1 --frames 3 --json
// and printed only the counts and the words. THE FIRST SMOKE RUN FOUND A BUG OF MINE, before any time was read: A6's words DIFFERED from A1's in every frame, because each of its six frameViews calls CLEARED the
// whole atlas, so only the last face survived. frameViews gained `clear: null` (load, as frame()'s does) and A6 clears only its first pass; the second smoke run read the counts 2/7, 1/7, 1/2, 1/2 and A6 the same
// as A1 in all three frames. No time.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 14 one-spot mutants (flyTailTiming T1-T12, gpuDriven G1, flyTail X1), each gate run stopped where section 7 begins: 13 red by name -- T1 2, T2 2, T3 1,
// T4 1, T5 1, T6 1, T7 1, T8 2, T9 1, T10 1, T11 2, G1 (frameViews ignoring clear: null) red on its re-run, X1 3 -- and ONE GREEN, a finding, fixed and re-run: T12 (countWay returning TAIL_CLAIMS): every
// scripted way counted what it claimed. A gather whose submit carries two extra buffers now. Re-run: red. (G1's first spelling matched frame()'s line too and was not run; it was re-spelt on frameViews'.)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyTail.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyTail.mjs");
const TT = await import("../../brain/flyTailTiming.mjs");
const GD = await import("../../render/gpuDriven.mjs");
const D = await import("../../gfx/device.js");
const MF = await import("../../brain/flyMovingField.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyTail-selfcheck.mjs"), secRows = []; let secName = "(setup)";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); secRows.push([secName, Math.round(t - tLast) / 1000]); secName = s; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const rejectsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const throwsWith = (f, re) => { try { f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const nextUp = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); let b = d.getBigUint64(0); b += x >= 0 ? 1n : -1n; d.setBigUint64(0, b); return d.getFloat64(0); };
const nextDown = (x) => -nextUp(-x);
const I4 = () => { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; };

// ============================================================================================================================================
sec("1. THE CONSTANTS, THE OPTIONS AND THE PAGE'S SCRIPT");
ok("register 32's configuration: size 256, 5 rounds of 3 warm-up and 20 timed steps a way, 2m's moving flight of 6 and a ring of 2", eq(TT.TAIL_REGISTERED, { size: 256, rounds: 5, reps: 20, warmup: 3, frames: 6, advance: 1.5, ring: 2 }) && Object.isFrozen(TT.TAIL_REGISTERED));
ok("register 32's thresholds: the tail above 2.0 ms; V2 at most 5 percent (W3); A1 at least 2 x V2 and 5 percent (W4); the ways V2, A6, A1, A0 claiming 2/7, 1/7, 1/2, 1/2", eq(TT.TAIL_THRESHOLDS, { tailMs: 2.0, v2TailShare: 0.05, a1OverV2: 2, a1MinShare: 0.05 }) && eq(TT.TAIL_WAYS, ["V2", "A6", "A1", "A0"]) && eq(TT.TAIL_CLAIMS, { V2: { calls: 2, cbs: 7 }, A6: { calls: 1, cbs: 7 }, A1: { calls: 1, cbs: 2 }, A0: { calls: 1, cbs: 2 } }) && Object.isFrozen(TT.TAIL_CLAIMS.A0));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration; refusals by name: size 7, reps 0, frames 1", eq(R({}).opts, { size: 256, reps: 20, warmup: 3, frames: 6, hardware: false, json: false, out: null }) && [[{ "--size": "7" }, /--size 7/], [{ "--reps": "0" }, /--reps 0/], [{ "--frames": "1" }, /--frames 1/]].every(([v, re]) => R(v).ok === false && re.test(R(v).message)));
    ok("tailArgs: the registered rounds, advance and ring, the rest handed through", eq(X.tailArgs({ size: 1, reps: 2, warmup: 3, frames: 4, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, rounds: 5, advance: 1.5, ring: 2, axes: [9] }));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyTailTiming.mjs")', 'import("/render/gpuDriven.mjs")', "const atlas = dev.texture({ render: true, width: 6 * a.size, height: a.size });", "MF.buildMovingFields(dev, flight[0].scene, 6)",
        "TT.makeTailHandle({ gpu: dev.gpu, device: dev, fields, batch, gather, flight, targets, atlas, size: a.size,", "frameViews: GD.frameViews", "counts: () => ({ calls: submitted, cbs: buffers })", "TT.runTail(gh, { rounds: a.rounds, reps: a.reps, warmup: a.warmup })", "atlas.destroy();", "fields.destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): 2m's six scenes, the atlas, the engine's frameViews, the device's own counter, the tail handle and its alternated run, everything destroyed; no hearing", needs.every((x) => S.includes(x)) && !S.includes("channelYield"), needs.filter((x) => !S.includes(x)).join(" | "));
    const { parseArgs } = await import("./cliArgs.mjs"), sp = X.TAIL_SPEC, p = parseArgs(["--sise", "64"], sp), g = parseArgs(["--size", "64", "--json"], sp);
    ok("TAIL_SPEC: exactly the options --frames --out --reps --size --warmup and the flags --hardware and --json, frozen; parseArgs reads --size 64 (as a number) and --json through it, and refuses a misspelt option",
        Object.isFrozen(sp) && eq(Object.keys(sp.values).sort(), ["--frames", "--out", "--reps", "--size", "--warmup"]) && eq([...sp.flags].sort(), ["--hardware", "--json"]) && g.errors.length === 0 && g.values["--size"] === 64 && g.flags.has("--json") && p.errors.some((e) => /unknown option --sise -- did you mean --size\?/.test(e)));
}

// ============================================================================================================================================
sec("2. frameViews' `clear: null` (the null backend)");
{
    const d = D.nullBackend(), fl = MF.motionFlight({ frames: 3 }), fs1 = MF.buildMovingFields(d, fl[0].scene, 1);
    const one = [{ scene: fs1.scenes[0], viewProj: I4(), eye: fl[0].eye, viewport: [0, 0, 4, 4] }];
    d.ops.length = 0; GD.frameViews(d, one, { target: { w: 4, h: 4 }, clear: null });
    const k1 = d.ops.map((o) => o[0]);
    d.ops.length = 0; GD.frameViews(d, one, { target: { w: 4, h: 4 } });
    const k2 = d.ops.map((o) => o[0]);
    ok("clear: null LOADS (the pass begins with begin(), no clear); the default still clears (opaque black)", k1.includes("begin") && !k1.includes("clear") && k2.includes("clear") && !k2.includes("begin") && eq(d.ops.find((o) => o[0] === "clear"), ["clear", [0, 0, 0, 1]]));
    ok("with clear: null the viewport is still set after the pass begins, and the draws follow it", k1.indexOf("viewport") > k1.indexOf("begin") && k1.slice(k1.indexOf("viewport")).includes("use"));
}

// ============================================================================================================================================
sec("3. THE FOUR WAYS, on scripted pieces");
const scripted = () => {
    const log = []; let serial = 0, calls = 0, cbs = 0, t = 0;
    const scenes = [0, 1, 2, 3, 4, 5].map((i) => ({ frame(o) { log.push(["draw", i, o.target, o.defer ? "deferred" : "direct"]); if (o.defer) o.defer.push("cb" + i); else { calls++; cbs++; } } }));
    const fields = { scenes, setScene(s) { log.push(["scene", s]); } };
    const batch = { encode(e) { log.push(["batchEncode"]); } };
    const gather = { ring: 2, setPose(P) { log.push(["pose", P]); },
        async submit(o = {}) { const enc = { copyTextureToTexture(a, b, sz) { log.push(["copy", a.texture, a.origin.x, b.texture, sz[0]]); } }; log.push(["submit", o.before ? o.before.slice() : null]); if (o.prelude) o.prelude(enc); calls++; cbs += 1 + (o.before ? o.before.length : 0); return { serial: serial++ }; },
        async collect(tk) { log.push(["collect", tk.serial]); return Float32Array.from([tk.serial]); } };
    const gpu = { queue: { submit(x) { log.push(["queueSubmit", x.slice()]); calls++; cbs += x.length; } } };
    const targets = [0, 1, 2, 3, 4, 5].map((f) => ({ gpu: "TEX" + f })), atlas = { gpu: "ATLAS", w: 24, h: 4 };
    const frameViews = (device, views, o) => { log.push(["frameViews", views.map((v) => [scenes.indexOf(v.scene), v.viewport]), o.target === atlas, o.clear, o.defer ? "deferred" : "direct"]); if (o.defer) o.defer.push("FV" + log.length); else { calls++; cbs++; } };
    const fl = MF.motionFlight({ frames: 3 });
    const env = { gpu, device: "DEV", fields, batch, gather, flight: fl, targets, atlas, size: 4, near: 1, far: 2, background: [0.5, 0.5, 0.5, 1], faceViewProj: (eye, f) => ["vp", eye, f], frameViews, counts: () => ({ calls, cbs }), now: () => t++ };
    return { log, env, kinds: () => log.map((e) => e[0]).join(",") };
};
{
    const s = scripted();
    ok("makeTailHandle refuses: an empty flight, not six targets, not six scenes, an atlas not 6S x S, a gather without ring >= 2, no frameViews, no counter",
        throwsWith(() => TT.makeTailHandle({ ...s.env, flight: [] }), /at least one frame/) && throwsWith(() => TT.makeTailHandle({ ...s.env, targets: [] }), /six targets/) && throwsWith(() => TT.makeTailHandle({ ...s.env, fields: { scenes: [] } }), /six scenes/) &&
        throwsWith(() => TT.makeTailHandle({ ...s.env, atlas: { gpu: "A", w: 24, h: 5 } }), /the atlas must be 24 x 4/) && throwsWith(() => TT.makeTailHandle({ ...s.env, gather: { ring: 1 } }), /ring >= 2/) && throwsWith(() => TT.makeTailHandle({ ...s.env, frameViews: null }), /frameViews/) && throwsWith(() => TT.makeTailHandle({ ...s.env, counts: null }), /counts\(\)/));
    const h = TT.makeTailHandle(s.env), fvs = () => s.log.filter((e) => e[0] === "frameViews"), cps = () => s.log.filter((e) => e[0] === "copy"), sub = () => s.log.find((e) => e[0] === "submit");
    s.log.length = 0; await h.submitWay("V2", 1);
    ok("(V2): six draws into the six targets, deferred, submitted in their own call; the gather's submit with the batch, nothing before, no copy", s.kinds() === "scene," + "draw,".repeat(6) + "queueSubmit,pose,submit,batchEncode" && sub()[1] === null && cps().length === 0);
    s.log.length = 0; await h.submitWay("A6", 1);
    ok("(A6): SIX frameViews of ONE view each (face f, viewport [f S, 0, S, S]) into the atlas, deferred; the FIRST clears to the background, the next five LOAD (clear null)", fvs().length === 6 && fvs().every((e, f) => eq(e[1], [[f, [f * 4, 0, 4, 4]]]) && e[2] === true && e[4] === "deferred") && eq(fvs()[0][3], [0.5, 0.5, 0.5, 1]) && fvs().slice(1).every((e) => e[3] === null));
    ok("(A6): the gather's ONE submit carries the six atlas frames before its own; its prelude: six copies (the atlas at f S into target f) THEN the batch", sub()[1].length === 6 && cps().length === 6 && cps().every((c, f) => c[1] === "ATLAS" && c[2] === f * 4 && c[3] === "TEX" + f && c[4] === 4) && s.log.findIndex((e) => e[0] === "batchEncode") > s.log.lastIndexOf(cps()[5]));
    s.log.length = 0; await h.submitWay("A1", 2);
    ok("(A1): ONE frameViews of the six views into the atlas, cleared to the background; the gather's submit carries it before its own; six copies then the batch", fvs().length === 1 && eq(fvs()[0][1], [0, 1, 2, 3, 4, 5].map((f) => [f, [f * 4, 0, 4, 4]])) && eq(fvs()[0][3], [0.5, 0.5, 0.5, 1]) && sub()[1].length === 1 && cps().length === 6);
    s.log.length = 0; await h.submitWay("A0", 0);
    ok("(A0): A1 WITHOUT the copies -- one frameViews of six views, its frame before the gather's, the batch alone in the prelude", fvs().length === 1 && fvs()[0][1].length === 6 && sub()[1].length === 1 && cps().length === 0 && s.log.some((e) => e[0] === "batchEncode"));
    const cs = scripted(), ch = TT.makeTailHandle(cs.env), counted = {}; for (const w of TT.TAIL_WAYS) counted[w] = await ch.countWay(w);
    ok("countWay reads the counter: V2 2/7, A6 1/7, A1 1/2, A0 1/2 -- what TAIL_CLAIMS says", eq(counted, TT.TAIL_CLAIMS));
    // ADDED AFTER THE SWEEP (T12: countWay returning TAIL_CLAIMS was green -- every scripted way counts what it claims). A gather whose submit carries two extra buffers.
    { const sc = scripted(), g0 = sc.env.gather; let extra = 0; const counts = () => { const c = sc.env.counts(); return { calls: c.calls, cbs: c.cbs + extra }; };
      const hh = TT.makeTailHandle({ ...sc.env, gather: { ...g0, async submit(o) { const t = await g0.submit(o); extra += 2; return t; } }, counts });
      ok("countWay reads the device's counter, not TAIL_CLAIMS: a gather submit carrying two extra buffers makes A1 count 1 call and 4 buffers", eq(await hh.countWay("A1"), { calls: 1, cbs: 4 })); }
    ok("an unknown way, and a frame outside the flight, are refused by name", await rejectsWith(() => h.submitWay("A2", 0), /way A2 -- one of V2, A6, A1, A0/) && await rejectsWith(() => h.raw("A1", 3), /frame 3 -- 0 to 2/));
}

// ============================================================================================================================================
sec("4. tailStats, pipeBlock and the alternated rounds, against a fake handle (its clock moves 1 ms per reading)");
{
    const st = TT.tailStats([1, 1, 1, 1, 1, 1, 1, 1, 2, 2.5]);
    ok("tailStats: median 1, p90 2 (the 9th of 10), p99 2.5, min 1, max 2.5; the tail share counts steps STRICTLY above 2.0 ms (one of ten: 2.0 is not in it)", st.n === 10 && st.median === 1 && st.p90 === 2 && st.p99 === 2.5 && st.min === 1 && st.max === 2.5 && st.tailShare === 0.1);
    ok("tailStats: an even count's median is the mean of the middle two; no steps refused by name", TT.tailStats([1, 3]).median === 2 && throwsWith(() => TT.tailStats([]), /tailStats: no steps/));
}
const fakeHandle = ({ F = 3, msOf = () => 1, wordsOf = (w, k) => [k] } = {}) => {
    const log = []; let t = 0, s = 0, cur = null;
    return { log, F, now() { return t; }, async submitWay(w, k) { log.push(w + k); cur = w; t += msOf(w); return { s: s++, k, w }; }, async collect(tk) { log.push("C" + tk.k); return [tk.k]; }, async flush(tk) { log.push("F" + (tk ? tk.k : "-")); return null; },
        async raw(w, k) { log.push("R" + w + k); return Float32Array.from(wordsOf(w, k)); }, async countWay(w) { log.push("N" + w); return TT.TAIL_CLAIMS[w]; } };
};
{
    const hp = fakeHandle(), b = await TT.pipeBlock(hp, "A1", { reps: 3, warmup: 1 });
    ok("pipeBlock: submit frame i mod F, collect the one before; the warm-up dropped; the last flushed", eq(hp.log, ["A10", "A11", "C0", "A12", "C1", "A10", "C2", "F0"]) && b.length === 3);
    const h = fakeHandle({ msOf: (w) => ({ V2: 1, A6: 2.5, A1: 3, A0: 1 }[w]) }), r = await TT.runTail(h, { rounds: 2, reps: 2, warmup: 1 });
    const blocks = h.log.filter((x) => /^[A-Z][0-9A-Z]?\d$/.test(x) && !x.startsWith("R") && !x.startsWith("N") && !x.startsWith("C") && !x.startsWith("F")).map((x) => x.slice(0, 2)).filter((x, i, a) => i === 0 || x !== a[i - 1]);
    ok("runTail: each way counted; A6's words then A1's per frame; then ROUNDS that alternate the ways V2, A6, A1, A0, V2, A6, A1, A0 (two rounds here)", h.log.slice(0, 4).join() === "NV2,NA6,NA1,NA0" && h.log.slice(4, 10).join() === "RA60,RA10,RA61,RA11,RA62,RA12" && eq(blocks, ["V2", "A6", "A1", "A0", "V2", "A6", "A1", "A0"]));
    ok("per way: the rounds' timed steps POOLED (2 rounds x 2 = 4), their tail share (A6 at 2.5 ms and A1 at 3: all above 2.0; V2 and A0 none); a median per round", TT.TAIL_WAYS.every((w) => r.per[w].n === 4 && r.perRound[w].length === 2) && r.per.A1.tailShare === 1 && r.per.A6.tailShare === 1 && r.per.V2.tailShare === 0 && r.per.A0.tailShare === 0 && r.per.A1.median === 3);
    ok("sameA6A1 per frame; one frame of A6 differing reads as different there only", eq(r.sameA6A1, [true, true, true]) && eq((await TT.runTail(fakeHandle({ wordsOf: (w, k) => [w === "A6" && k === 2 ? 9 : k] }), { rounds: 1, reps: 1, warmup: 0 })).sameA6A1, [true, true, false]));
    ok("refusals by name: rounds 0, reps 0, warmup -1", await rejectsWith(() => TT.runTail(fakeHandle(), { rounds: 0 }), /runTail: rounds 0/) && await rejectsWith(() => TT.runTail(fakeHandle(), { reps: 0 }), /runTail: reps 0/) && await rejectsWith(() => TT.runTail(fakeHandle(), { warmup: -1 }), /runTail: warmup -1/));
}

// ============================================================================================================================================
sec("5. THE FORECASTS AND THE REPORT");
const S_ = (median, tailShare, o = {}) => ({ n: 100, median, p90: median * 1.2, p99: median * 2, min: median / 2, max: median * 3, tailShare, ...o });
const PER = (o = {}) => ({ V2: S_(1.2, 0.03), A6: S_(1.15, 0.12), A1: S_(1.0, 0.12), A0: S_(0.95, 0.05), ...o });
const mkR = (o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, rounds: 5, reps: 20, warmup: 3, frames: 6, counted: { ...TT.TAIL_CLAIMS }, sameA6A1: Array(6).fill(true), per: PER(), perRound: Object.fromEntries(TT.TAIL_WAYS.map((w) => [w, [1, 1, 1, 1, 1]])), ...o });
const row = (r, id) => TT.forecastRows(r).find((x) => x.id === id);
{
    ok("six rows W1 to W6, graded on this hardware fixture; on software (or no flag) W3 to W6 NOT READ", eq(TT.forecastRows(mkR()).map((x) => x.id), ["W1", "W2", "W3", "W4", "W5", "W6"]) && TT.forecastRows(mkR()).every((x) => typeof x.held === "boolean") && [true, undefined].every((sw) => TT.forecastRows(mkR({ software: sw })).filter((x) => x.held === null).map((x) => x.id).join() === "W3,W4,W5,W6"));
    ok("W1: all the same holds; one frame differing misses; none misses", row(mkR(), "W1").held === true && row(mkR({ sameA6A1: [true, false, true, true, true, true] }), "W1").held === false && row(mkR({ sameA6A1: [] }), "W1").held === false);
    ok("W2: the four claims hold; any one count off misses; a way not counted misses", row(mkR(), "W2").held === true && row(mkR({ counted: { ...TT.TAIL_CLAIMS, A6: { calls: 1, cbs: 2 } } }), "W2").held === false && row(mkR({ counted: { V2: TT.TAIL_CLAIMS.V2, A1: TT.TAIL_CLAIMS.A1, A0: TT.TAIL_CLAIMS.A0 } }), "W2").held === false);
    ok("W3 at its edge: V2's tail share 5 percent holds, a double above misses", row(mkR({ per: PER({ V2: S_(1.2, 0.05) }) }), "W3").held === true && row(mkR({ per: PER({ V2: S_(1.2, nextUp(0.05)) }) }), "W3").held === false);
    ok("W4 at its edges: A1 exactly 2 x V2 and at least 5 percent holds; a double below 2 x misses; 2 x V2 but under 5 percent misses", row(mkR({ per: PER({ V2: S_(1.2, 0.04), A1: S_(1, 0.08) }) }), "W4").held === true && row(mkR({ per: PER({ V2: S_(1.2, 0.04), A1: S_(1, nextDown(0.08)) }) }), "W4").held === false && row(mkR({ per: PER({ V2: S_(1.2, 0.01), A1: S_(1, 0.04) }) }), "W4").held === false);
    ok("W5 at its edge: A0 a double below A1 holds, equal misses", row(mkR({ per: PER({ A1: S_(1, 0.1), A0: S_(1, nextDown(0.1)) }) }), "W5").held === true && row(mkR({ per: PER({ A1: S_(1, 0.1), A0: S_(1, 0.1) }) }), "W5").held === false);
    ok("W6 at its edge: A6 equal to A1 holds, a double below misses", row(mkR({ per: PER({ A1: S_(1, 0.1), A6: S_(1, 0.1) }) }), "W6").held === true && row(mkR({ per: PER({ A1: S_(1, 0.1), A6: S_(1, nextDown(0.1)) }) }), "W6").held === false);
    const L = TT.formatReport(mkR());
    ok("the report: `----` lines; the adapter and the rounds; the counts; the four ways with median, p90, p99, max, the tail share and the round medians; the words; the six forecasts last", L.every((l) => l.startsWith("  ----  ")) && /ALTERNATED in 5 rounds of 3 warm-up and 20 timed/.test(L[0]) && /V2 2\/7; A6 1\/7; A1 1\/2; A0 1\/2/.test(L[1]) && /^  ----  \(A1\) one pass, the atlas, copies: median 1.00, p90 1.20, p99 2.00, max 3.00.*above 2 ms in 12.0 percent of 100; round medians 1.00/.test(L[4]) && /frame 5 the same/.test(L[6]) && eq(L.slice(-6).map((l) => (l.match(/FORECAST (W\d)/) || [])[1]), ["W1", "W2", "W3", "W4", "W5", "W6"]));
}

// ============================================================================================================================================
sec("6. THE COMMAND, through a scripted page runner, and a small real run");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen) => async (o) => { seen.push(o); const r = mkR(); delete r.adapter; delete r.software; return { ok: true, adapter: { vendor: "google", architecture: "swiftshader" }, software: true, pageErrors: [], result: { r, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run exits 0, prints the report then one TAIL_JSON line, writes --out as the same object; the page gets the options, rounds, advance, ring and axes, and the hardware launch arguments", (await X.main(["--size", "64", "--hardware", "--out", "o"], a.io)) === 0 && /^TAIL_JSON /.test(a.o.out.at(-1)) && a.o.out.slice(0, -1).every((l) => l.startsWith("  ----  ")) && eq(JSON.parse(a.o.out.at(-1).slice(10)), JSON.parse(a.o.file[1])) && eq(seen[0].args, { size: 64, reps: 20, warmup: 3, frames: 6, rounds: 5, advance: 1.5, ring: 2, axes: [1] }) && eq(seen[0].launchArgs, ["--hw"]) && seen[0].script === X.PAGE_SCRIPT);
    const swOf = async (sw) => { const c = io({ runPage: async () => { const r = await good([])({}); if (sw === undefined) delete r.software; else r.software = sw; return r; }, axes: () => [] }); await X.main(["--json"], c.io); return JSON.parse(c.o.out[0].slice(10)).software; };
    ok("software: true when the harness says true or nothing, false only when it says false; --json prints the TAIL_JSON line alone", (await swOf(true)) === true && (await swOf(undefined)) === true && (await swOf(false)) === false);
    const cases = [[async () => ({ skipped: true, reason: "none" }), /no WebGPU page here: none/], [async () => ({ ok: false, error: "boom" }), /the tail run did not run: boom/], [async () => ({ ok: true, result: { r: {}, errs: ["lost"] } }), /the device reported errors: lost/]];
    const res = []; for (const [rp, re] of cases) { const c = io({ runPage: rp, axes: () => [] }); res.push((await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0); }
    ok("exit 3 on no browser, a failed page, a device error; exit 2 on a bad option; exit 1 on a failed --out write after the TAIL_JSON line", res.every(Boolean) && (await X.main(["--frames", "1"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2 && await (async () => { const c = io({ runPage: good([]), axes: () => [] }); c.io.writeFile = () => { throw new Error("disk"); }; return (await X.main(["--out", "x"], c.io)) === 1 && /^TAIL_JSON /.test(c.o.out.at(-1)) && c.o.err.some((l) => /could not write --out x: disk/.test(l)); })());
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real page and section 7 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "2", "--warmup", "1", "--frames", "3", "--json"]), jc = JSON.parse((rc.stdout.match(/^TAIL_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real page (size 32, a flight of 3) exits 0 with a TAIL_JSON line, no page error", rc.status === 0 && !!jc && jc.pageErrors.length === 0, rc.stderr.slice(0, 200));
        if (jc) {
            ok("in that page THE DEVICE'S OWN QUEUE counted V2 2/7, A6 1/7, A1 1/2, A0 1/2", eq(jc.counted, TT.TAIL_CLAIMS), JSON.stringify(jc.counted));
            ok("in that page A6 -- six passes into the atlas, the first clearing and the next five loading -- gives A1's words in all three frames", eq(jc.sameA6A1, [true, true, true]));
            ok("five rounds ran; every way pooled 10 steps (5 x 2), every median finite", jc.rounds === 5 && TT.TAIL_WAYS.every((w) => jc.per[w].n === 10 && Number.isFinite(jc.per[w].median) && jc.perRound[w].length === 5) && jc.size === 32);
        }
    }
}

// ============================================================================================================================================
sec("7. THE REGISTERED EXPERIMENT (size 256; V2, A6, A1, A0 pipelined, alternated in 5 rounds; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runTailFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runTailFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran in a page and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean", `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 1515 axes, 5 rounds, each way 100 pooled timed steps, the words compared in all 6 frames", r.size === 256 && r.n === 1515 && r.rounds === 5 && TT.TAIL_WAYS.every((w) => r.per[w].n === 100) && r.sameA6A1.length === 6);
    ok("every summary finite, min <= median <= p90 <= p99 <= max; no page error", TT.TAIL_WAYS.every((w) => { const t = r.per[w]; return [t.min, t.median, t.p90, t.p99, t.max].every(Number.isFinite) && t.min <= t.median && t.median <= t.p90 && t.p90 <= t.p99 && t.p99 <= t.max; }) && r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 32 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of TT.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", TT.forecastRows(r).every((x) => (r.software && /^W[3-6]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("8. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast W7: ${secs <= 120 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 120 s (the section 8 line is the last the gate prints before its verdict)`);
    ok("W7 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, and the command's and the timing module's headers name the same section and commit",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\*\\*" + id + "\\*\\*").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && ["tools/ship/flyTail.mjs", "brain/flyTailTiming.mjs"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").split("\n")[0].includes(`section ${R.section} (committed at ${R.registeredAt}`))); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
