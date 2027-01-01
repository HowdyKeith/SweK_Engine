// WebGLEngine/tools/ship/flyMany-selfcheck.mjs -- THE GATE OF brain/flyManyTiming.mjs and tools/ship/flyMany.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 34, committed at f4ed87df8 before
// either existed).
//
//   node tools/ship/flyMany-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text); the still balls and the many-body flight (pure); the frame on scripted pieces (one frameViews of six views, the copies, what the
// submit carries, the counter); manyStats, pipeBlock, loneSteps and the alternated rounds against a fake handle; the forecasts M1 to M8 at their edges; the report; the command through a scripted page runner;
// and, where a browser with WebGPU exists, a small real page (counts and booleans only) and THE REGISTERED EXPERIMENT, printed. M9 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command once at --size 32 --reps 1 --warmup 1 --lone 1
// --frames 2 and read only the counts (1/2 at every N) and the words (each N repeating in both frames; 1024 differing from 1 in both), the times masked. Before section 34 was written, one scratch sizing run
// (section 34 says its numbers) chose the ladder.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 22 one-spot mutants (flyManyTiming M1-M20, flyMany X1-X2), each gate run stopped where section 7 begins: ALL 22 RED BY NAME -- M1 1, M2 2, M3 2,
// M4 2, M5 2, M6 2, M7 2, M8 1, M9 2, M10 3, M11 2, M12 1, M13 1, M14 1, M15 1, M16 1, M17 1, M18 1, M19 1, M20 1, X1 6, X2 2. No green mutant, so no finding. (M16, count returning MANY_CLAIM, was guarded
// from the start by the extra-buffers row 2w's sweep taught.)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyMany.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyMany.mjs");
const MT = await import("../../brain/flyManyTiming.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const MF = await import("../../brain/flyMovingField.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyMany-selfcheck.mjs"), secRows = []; let secName = "(setup)";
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
ok("register 34's configuration: size 256, the ladder 1, 16, 128, 1024, 3 rounds of 2 warm-up, 10 pipelined and 4 lone steps per N, 2m's moving flight of 6, a ring of 2", eq(MT.MANY_REGISTERED, { size: 256, ladder: [1, 16, 128, 1024], rounds: 3, reps: 10, warmup: 2, lone: 4, frames: 6, advance: 1.5, ring: 2 }) && Object.isFrozen(MT.MANY_REGISTERED) && Object.isFrozen(MT.MANY_REGISTERED.ladder));
ok("register 34's still balls (seed 12345, +-110 cm, 12 cm clear of the eye, radius 0.5 to 1.5) and thresholds (M4 0.8 to 1.4; M5 +0.2; M6 1.5 x; M7 +1.0; M8 2 x); one frame claims 1 call, 2 buffers",
    eq(MT.MANY_STILLS, { seed: 12345, spread: 110, clear: 12, rMin: 0.5, rMax: 1.5 }) && eq(MT.MANY_THRESHOLDS, { oneLo: 0.8, oneHi: 1.4, fewOver: 0.2, topOverOne: 1.5, loneGrowth: 1.0, p90OverMedian: 2 }) && eq(MT.MANY_CLAIM, { calls: 1, cbs: 2 }) && [MT.MANY_STILLS, MT.MANY_THRESHOLDS, MT.MANY_CLAIM].every(Object.isFrozen));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration; refusals by name: size 7, reps 0, frames 1, lone 0", eq(R({}).opts, { size: 256, reps: 10, warmup: 2, frames: 6, lone: 4, hardware: false, json: false, out: null }) && [[{ "--size": "7" }, /--size 7/], [{ "--reps": "0" }, /--reps 0/], [{ "--frames": "1" }, /--frames 1/], [{ "--lone": "0" }, /--lone 0/]].every(([v, re]) => R(v).ok === false && re.test(R(v).message)));
    ok("manyArgs: the registered rounds, ladder, advance and ring, the rest handed through", eq(X.manyArgs({ size: 1, reps: 2, warmup: 3, frames: 4, lone: 5, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, lone: 5, rounds: 3, ladder: [1, 16, 128, 1024], advance: 1.5, ring: 2, axes: [9] }));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyManyTiming.mjs")', 'import("/render/gpuDriven.mjs")', "MT.stillBalls(Math.max(...a.ladder) - 1, { eye: [...flight[0].eye] })", "flights[N] = MT.manyFlight(flight, N, stills); fields[N] = MF.buildMovingFields(dev, flights[N][0].scene, 6);",
        "const atlas = dev.texture({ render: true, width: 6 * a.size, height: a.size });", "MT.makeManyHandle({ gpu: dev.gpu, device: dev, ladder: a.ladder, fields, flights, batch, gather, targets, atlas, size: a.size,", "frameViews: GD.frameViews", "counts: () => ({ calls: submitted, cbs: buffers })",
        "MT.runMany(h, { rounds: a.rounds, reps: a.reps, warmup: a.warmup, lone: a.lone })", "atlas.destroy();", "fields[k].destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): one field of six scenes per N from the seeded still balls, the atlas, the engine's frameViews, the device's own counter, the run, everything destroyed; no hearing", needs.every((x) => S.includes(x)) && !S.includes("channelYield"), needs.filter((x) => !S.includes(x)).join(" | "));
    const { parseArgs } = await import("./cliArgs.mjs"), sp = X.MANY_SPEC, p = parseArgs(["--lon", "2"], sp), g = parseArgs(["--lone", "2", "--json"], sp);
    ok("MANY_SPEC: exactly the options --frames --lone --out --reps --size --warmup and the flags --hardware and --json, frozen; parseArgs reads --lone 2 (as a number) and refuses a misspelt option",
        Object.isFrozen(sp) && eq(Object.keys(sp.values).sort(), ["--frames", "--lone", "--out", "--reps", "--size", "--warmup"]) && eq([...sp.flags].sort(), ["--hardware", "--json"]) && g.errors.length === 0 && g.values["--lone"] === 2 && g.flags.has("--json") && p.errors.some((e) => /unknown option --lon -- did you mean --lone\?/.test(e)));
}

// ============================================================================================================================================
sec("2. THE STILL BALLS AND THE MANY-BODY FLIGHT (pure)");
{
    const fl = MF.motionFlight({ frames: 3 }), eye = [...fl[0].eye], big = MT.stillBalls(1023, { eye }), small = MT.stillBalls(15, { eye });
    ok("stillBalls: 1023 balls; the same call gives the same list; the first 15 of 1023 are the 15-ball list (one sequence for every N)", big.length === 1023 && eq(MT.stillBalls(1023, { eye }), big) && eq(big.slice(0, 15), small));
    ok("every ball rests on the ground (y = r), radius 0.5 to 1.5, x and z within +-110, at least 12 cm from the eye's start in x and z", big.every((b) => b.c[1] === b.r && b.r >= 0.5 && b.r <= 1.5 && Math.abs(b.c[0]) <= 110 && Math.abs(b.c[2]) <= 110 && Math.hypot(b.c[0] - eye[0], b.c[2] - eye[2]) >= 12));
    const near = MT.stillBalls(200, { eye, spread: 20, clear: 0 }).filter((b) => Math.hypot(b.c[0] - eye[0], b.c[2] - eye[2]) < 12).length;
    ok("the clearance is what keeps them away: with clear 0 in a 20 cm square, some fall within 12 cm (" + near + " of 200); another seed gives another list", near > 0 && !eq(MT.stillBalls(5, { eye, seed: 1 }), MT.stillBalls(5, { eye })));
    ok("the first ball, worked by hand from the generator (Numerical Recipes' constants from 12345): r, x, z", (() => { let s = 12345; const nx = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; const r = 0.5 + nx(), x = -110 + 220 * nx(), z = -110 + 220 * nx(); return Math.hypot(x - eye[0], z - eye[2]) >= 12 && eq(big[0], { c: [x, r, z], r }); })());
    ok("stillBalls refuses by name: a count of -1, no eye, a square not wider than the clearance, a radius range upside down", throwsWith(() => MT.stillBalls(-1, { eye }), /count -1/) && throwsWith(() => MT.stillBalls(1, {}), /eye/) && throwsWith(() => MT.stillBalls(1, { eye, spread: 5, clear: 5 }), /wider than the clearance/) && throwsWith(() => MT.stillBalls(1, { eye, rMin: 2, rMax: 1 }), /radius 2 to 1/));
    const f16 = MT.manyFlight(fl, 16, big), f1 = MT.manyFlight(fl, 1, big);
    ok("manyFlight: every frame keeps its eye and pose; row 0 is the frame's own moving ball, then the first N - 1 still balls; N 1 is motionFlight's scene", f16.length === 3 && f16.every((v, k) => v.eye === fl[k].eye && v.P === fl[k].P && v.scene.balls.length === 16 && eq(v.scene.balls[0], fl[k].scene.balls[0]) && eq(v.scene.balls.slice(1).map((b) => [b.c, b.r]), big.slice(0, 15).map((b) => [b.c, b.r]))) && f1.every((v, k) => eq(v.scene, fl[k].scene)));
    ok("the 16-body scene's records: the 225 ground tiles then 16 bodies, all balls; the flight frames share their rows (setScene accepts them)", V.sceneRecords(f16[0].scene).count === 225 + 16 && f16.every((v) => MF.sameRows(f16[0].scene, v.scene)) && v16kinds(f16));
    ok("manyFlight refuses by name: N 0, and too few still balls", throwsWith(() => MT.manyFlight(fl, 0, big), /N 0/) && throwsWith(() => MT.manyFlight(fl, 17, small), /16 still balls needed, 15 given/));
}
function v16kinds(f) { return f[0].scene.balls.every((b) => b.kind === "ball"); }

// ============================================================================================================================================
sec("3. THE FRAME, on scripted pieces");
const scripted = (ladder = [1, 4]) => {
    const log = []; let serial = 0, calls = 0, cbs = 0, t = 0;
    const fl = MF.motionFlight({ frames: 3 }), stills = MT.stillBalls(3, { eye: [...fl[0].eye] });
    const fields = {}, flights = {};
    for (const N of ladder) { flights[N] = MT.manyFlight(fl, N, stills); const scenes = [0, 1, 2, 3, 4, 5].map((i) => ({ N, i })); fields[N] = { scenes, setScene(s) { log.push(["scene", N, s.balls.length]); } }; }
    const batch = { encode() { log.push(["batchEncode"]); } };
    const gather = { ring: 2, setPose(P) { log.push(["pose", P]); },
        async submit(o = {}) { const enc = { copyTextureToTexture(a, b, sz) { log.push(["copy", a.texture, a.origin.x, b.texture, sz[0]]); } }; log.push(["submit", o.before ? o.before.slice() : null]); if (o.prelude) o.prelude(enc); calls++; cbs += 1 + (o.before ? o.before.length : 0); return { serial: serial++ }; },
        async collect(tk) { log.push(["collect", tk.serial]); return Float32Array.from([tk.serial]); } };
    const targets = [0, 1, 2, 3, 4, 5].map((f) => ({ gpu: "TEX" + f })), atlas = { gpu: "ATLAS", w: 24, h: 4 };
    const frameViews = (device, views, o) => { log.push(["frameViews", views.map((v) => [v.scene.N, v.scene.i, v.viewport, v.viewProj]), o.target === atlas, o.clear, o.defer ? "deferred" : "direct", device]); if (o.defer) o.defer.push("FV" + log.length); else { calls++; cbs++; } };
    const env = { gpu: {}, device: "DEV", ladder, fields, flights, batch, gather, targets, atlas, size: 4, near: 1, far: 2, background: [0.5, 0.5, 0.5, 1], faceViewProj: (eye, f, o) => ["vp", eye, f, o.near, o.far], frameViews, counts: () => ({ calls, cbs }), now: () => t++ };
    return { log, env, fl };
};
{
    const s = scripted();
    ok("makeManyHandle refuses: no ladder, not six targets, an N without a six-scene field, an N without a flight, flights of different lengths, an atlas not 6S x S, a gather without ring >= 2, no frameViews, no counter",
        throwsWith(() => MT.makeManyHandle({ ...s.env, ladder: [] }), /a ladder of at least one N/) && throwsWith(() => MT.makeManyHandle({ ...s.env, targets: [] }), /six targets/) && throwsWith(() => MT.makeManyHandle({ ...s.env, ladder: [1, 4, 9] }), /N 9 needs a field of six scenes/) &&
        throwsWith(() => MT.makeManyHandle({ ...s.env, flights: { 1: s.env.flights[1] } }), /N 4 needs a flight/) && throwsWith(() => MT.makeManyHandle({ ...s.env, flights: { ...s.env.flights, 4: s.env.flights[4].slice(1) } }), /N 4's flight has 2 frames, N 1's 3/) &&
        throwsWith(() => MT.makeManyHandle({ ...s.env, atlas: { gpu: "A", w: 24, h: 5 } }), /the atlas must be 24 x 4/) && throwsWith(() => MT.makeManyHandle({ ...s.env, gather: { ring: 1 } }), /ring >= 2/) && throwsWith(() => MT.makeManyHandle({ ...s.env, frameViews: null }), /frameViews/) && throwsWith(() => MT.makeManyHandle({ ...s.env, counts: null }), /counts\(\)/));
    const h = MT.makeManyHandle(s.env), fvs = () => s.log.filter((e) => e[0] === "frameViews"), cps = () => s.log.filter((e) => e[0] === "copy"), sub = () => s.log.find((e) => e[0] === "submit");
    s.log.length = 0; await h.submit(4, 2);
    ok("submit(N 4, frame 2): N 4's field set to its flight's frame 2 (4 bodies); ONE frameViews of N 4's six scenes, viewport [f S, 0, S, S], each face's viewProj at frame 2's eye with near and far, into the atlas, cleared to the background, deferred, on the device",
        eq(s.log[0], ["scene", 4, 4]) && fvs().length === 1 && eq(fvs()[0][1], [0, 1, 2, 3, 4, 5].map((f) => [4, f, [f * 4, 0, 4, 4], ["vp", s.env.flights[4][2].eye, f, 1, 2]])) && fvs()[0][2] === true && eq(fvs()[0][3], [0.5, 0.5, 0.5, 1]) && fvs()[0][4] === "deferred" && fvs()[0][5] === "DEV");
    ok("then the pose of frame 2; the gather's ONE submit carries the atlas frame before its own; its prelude: six copies (the atlas at f S into target f) THEN the batch", eq(s.log.find((e) => e[0] === "pose"), ["pose", s.env.flights[4][2].P]) && sub()[1].length === 1 && cps().length === 6 && cps().every((c, f) => c[1] === "ATLAS" && c[2] === f * 4 && c[3] === "TEX" + f && c[4] === 4) && s.log.findIndex((e) => e[0] === "batchEncode") > s.log.lastIndexOf(cps()[5]));
    s.log.length = 0; await h.submit(1, 0);
    ok("submit(N 1, frame 0) draws N 1's own scenes with its one body, not N 4's", eq(s.log[0], ["scene", 1, 1]) && fvs()[0][1].every((v) => v[0] === 1));
    const cs = scripted(), ch = MT.makeManyHandle(cs.env);
    ok("count reads the counter: one lone frame at N 1 and at N 4 is 1 call carrying 2 buffers", eq(await ch.count(1), { calls: 1, cbs: 2 }) && eq(await ch.count(4), { calls: 1, cbs: 2 }));
    { const sc = scripted(), g0 = sc.env.gather; let extra = 0; const counts = () => { const c = sc.env.counts(); return { calls: c.calls, cbs: c.cbs + extra }; };
      const hh = MT.makeManyHandle({ ...sc.env, gather: { ...g0, async submit(o) { const t = await g0.submit(o); extra += 2; return t; } }, counts });
      ok("count reads the device's counter, not MANY_CLAIM: a gather submit carrying two extra buffers counts 1 call and 4 buffers", eq(await hh.count(4), { calls: 1, cbs: 4 })); }
    ok("raw submits and collects: the words of that frame; an N not on the ladder, and a frame outside the flight, are refused by name", eq(Array.from(await h.raw(4, 1)), [2]) && await rejectsWith(() => h.submit(9, 0), /N 9 -- one of 1, 4/) && await rejectsWith(() => h.raw(1, 3), /frame 3 -- 0 to 2/));
}

// ============================================================================================================================================
sec("4. manyStats, pipeBlock, loneSteps and the alternated rounds, against a fake handle");
{
    const st = MT.manyStats([1, 1, 1, 1, 1, 1, 1, 1, 2, 2.5]);
    ok("manyStats: median 1, p90 2 (the 9th of 10), min 1, max 2.5, n 10; an even count's median is the mean of the middle two; no steps refused by name", st.n === 10 && st.median === 1 && st.p90 === 2 && st.min === 1 && st.max === 2.5 && MT.manyStats([1, 3]).median === 2 && throwsWith(() => MT.manyStats([]), /manyStats: no steps/));
}
const fakeHandle = ({ ladder = [1, 4], F = 3, msOf = () => 1, wordsOf = (N, k, i) => [k] } = {}) => {
    const log = []; let t = 0, s = 0; const drawn = {};
    return { log, ladder, F, now() { return t; }, async submit(N, k) { log.push("S" + N + ":" + k); t += msOf(N); return { s: s++, k, N }; }, async collect(tk) { log.push("C" + tk.k); return [tk.k]; }, async flush(tk) { log.push("F" + (tk ? tk.k : "-")); return null; },
        async raw(N, k) { const key = N + ":" + k; drawn[key] = (drawn[key] || 0) + 1; log.push("R" + key); return Float32Array.from(wordsOf(N, k, drawn[key])); }, async count(N) { log.push("N" + N); return { ...MT.MANY_CLAIM }; } };
};
{
    const hp = fakeHandle(), b = await MT.pipeBlock(hp, 4, { reps: 3, warmup: 1 });
    ok("pipeBlock: submit frame i mod F, collect the one before; the warm-up dropped; the last flushed", eq(hp.log, ["S4:0", "S4:1", "C0", "S4:2", "C1", "S4:0", "C2", "F0"]) && b.length === 3);
    const hl = fakeHandle({ msOf: () => 2 }), l = await MT.loneSteps(hl, 1, 4);
    ok("loneSteps: each step submits frame i mod F and collects it before the next; each step's ms", eq(hl.log, ["S1:0", "C0", "S1:1", "C1", "S1:2", "C2", "S1:0", "C0"]) && eq(l, [2, 2, 2, 2]));
    const h = fakeHandle({ msOf: (N) => (N === 1 ? 1 : 3) }), r = await MT.runMany(h, { rounds: 2, reps: 2, warmup: 1, lone: 1 });
    const blocks = h.log.filter((x) => x[0] === "S").map((x) => x.slice(1, x.indexOf(":"))).filter((x, i, a) => i === 0 || x !== a[i - 1]);
    ok("runMany: every N counted; every N's frames drawn TWICE in order; then ROUNDS that alternate the ladder ascending, a pipelined block then the lone steps at each N (two rounds here)",
        h.log.slice(0, 2).join() === "N1,N4" && h.log.slice(2, 14).join() === "R1:0,R1:0,R1:1,R1:1,R1:2,R1:2,R4:0,R4:0,R4:1,R4:1,R4:2,R4:2" && eq(blocks, ["1", "4", "1", "4"]) &&
        h.log.slice(14, 14 + 9).join() === "S1:0,S1:1,C0,S1:2,C1,F2,S1:0,C0,S4:0");
    ok("per N: the pipelined steps POOLED (2 rounds x 2 = 4) and the lone (2 x 1 = 2), a median per round; N 4's at 3 ms, N 1's at 1", r.ladder.every((N) => r.pipe[N].n === 4 && r.alone[N].n === 2 && r.perRound[N].length === 2) && r.pipe[4].median === 3 && r.pipe[1].median === 1 && r.alone[4].median === 3 && eq(r.counted, { 1: MT.MANY_CLAIM, 4: MT.MANY_CLAIM }));
    ok("repeat per N and frame: all true here; seen (the top N against the bottom, per frame): all false when their words agree", eq(r.repeat, { 1: [true, true, true], 4: [true, true, true] }) && eq(r.seen, [false, false, false]));
    const r2 = await MT.runMany(fakeHandle({ wordsOf: (N, k, i) => [N === 4 && k === 1 ? 9 : k, N === 1 && k === 2 && i === 2 ? 7 : 0] }), { rounds: 1, reps: 1, warmup: 0, lone: 1 });
    ok("seen marks only the frame whose words differ (N 4, frame 1); repeat marks only the frame drawn differently the second time (N 1, frame 2)", eq(r2.seen, [false, true, false]) && eq(r2.repeat, { 1: [true, true, false], 4: [true, true, true] }));
    ok("refusals by name: rounds 0, reps 0, warmup -1, lone 0", await rejectsWith(() => MT.runMany(fakeHandle(), { rounds: 0 }), /runMany: rounds 0/) && await rejectsWith(() => MT.runMany(fakeHandle(), { reps: 0 }), /runMany: reps 0/) && await rejectsWith(() => MT.runMany(fakeHandle(), { warmup: -1 }), /runMany: warmup -1/) && await rejectsWith(() => MT.runMany(fakeHandle(), { lone: 0 }), /runMany: lone 0/));
}

// ============================================================================================================================================
sec("5. THE FORECASTS AND THE REPORT");
const LAD = [1, 16, 128, 1024];
const S_ = (median, o = {}) => ({ n: 30, median, p90: median * 1.2, min: median / 2, max: median * 3, ...o });
const mkR = (o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, ladder: LAD, rounds: 3, reps: 10, warmup: 2, lone: 4, frames: 6, counted: Object.fromEntries(LAD.map((N) => [N, { calls: 1, cbs: 2 }])), repeat: Object.fromEntries(LAD.map((N) => [N, Array(6).fill(true)])), seen: Array(6).fill(true),
    pipe: { 1: S_(1.0), 16: S_(1.0), 128: S_(1.2), 1024: S_(2.5) }, alone: { 1: S_(3.5), 16: S_(3.5), 128: S_(3.6), 1024: S_(5.0) }, perRound: Object.fromEntries(LAD.map((N) => [N, [1, 1, 1]])), ...o });
const P = (o) => ({ ...mkR().pipe, ...o }), A = (o) => ({ ...mkR().alone, ...o });
const row = (r, id) => MT.forecastRows(r).find((x) => x.id === id);
{
    ok("eight rows M1 to M8, graded on this hardware fixture (all held at the point estimates); on software (or no flag) M4 to M8 NOT READ", eq(MT.forecastRows(mkR()).map((x) => x.id), ["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8"]) && MT.forecastRows(mkR()).every((x) => x.held === true) && [true, undefined].every((sw) => MT.forecastRows(mkR({ software: sw })).filter((x) => x.held === null).map((x) => x.id).join() === "M4,M5,M6,M7,M8"));
    ok("M1: 1/2 at every N holds; one N at 1/3 misses; an N not counted misses", row(mkR({ counted: { ...mkR().counted, 128: { calls: 1, cbs: 3 } } }), "M1").held === false && row(mkR({ counted: { 1: { calls: 1, cbs: 2 } } }), "M1").held === false);
    ok("M2: one frame of one N not repeating misses; an N with no frames misses", row(mkR({ repeat: { ...mkR().repeat, 16: [true, true, false, true, true, true] } }), "M2").held === false && row(mkR({ repeat: { ...mkR().repeat, 1024: [] } }), "M2").held === false);
    ok("M3: one frame the same misses; none misses", row(mkR({ seen: [true, true, true, false, true, true] }), "M3").held === false && row(mkR({ seen: [] }), "M3").held === false);
    ok("M4 at its edges: 0.8 and 1.4 hold; a double outside either misses", [0.8, 1.4].every((m) => row(mkR({ pipe: P({ 1: S_(m), 16: S_(m) }) }), "M4").held === true) && [nextDown(0.8), nextUp(1.4)].every((m) => row(mkR({ pipe: P({ 1: S_(m) }) }), "M4").held === false));
    ok("M5 at its edge: N 16 at N 1's + 0.2 holds, a double above misses", row(mkR({ pipe: P({ 1: S_(1), 16: S_(1 + 0.2) }) }), "M5").held === true && row(mkR({ pipe: P({ 1: S_(1), 16: S_(nextUp(1 + 0.2)) }) }), "M5").held === false);
    ok("M6 at its edge: N 1024 at 1.5 x N 1's holds, a double below misses", row(mkR({ pipe: P({ 1: S_(1), 1024: S_(1.5) }) }), "M6").held === true && row(mkR({ pipe: P({ 1: S_(1), 1024: S_(nextDown(1.5)) }) }), "M6").held === false);
    ok("M7 at its edge: lone N 1024 at lone N 1 + 1.0 holds, a double below misses", row(mkR({ alone: A({ 1: S_(3.5), 1024: S_(4.5) }) }), "M7").held === true && row(mkR({ alone: A({ 1: S_(3.5), 1024: S_(nextDown(4.5)) }) }), "M7").held === false);
    ok("M8 at its edge: N 1024's p90 at 2 x its median holds, a double above misses", row(mkR({ pipe: P({ 1024: S_(2.5, { p90: 5 }) }) }), "M8").held === true && row(mkR({ pipe: P({ 1024: S_(2.5, { p90: nextUp(5) }) }) }), "M8").held === false);
    const L = MT.formatReport(mkR());
    ok("the report: `----` lines; the adapter, the ladder and the rounds; the counts; each N's pipelined and lone summaries and round medians; the words; the eight forecasts last",
        L.every((l) => l.startsWith("  ----  ")) && /N = 1, 16, 128, 1024 bodies, ALTERNATED in 3 rounds: 2 warm-up and 10 pipelined steps, then 4 lone, per N/.test(L[0]) && /N 1 1\/2; N 16 1\/2; N 128 1\/2; N 1024 1\/2/.test(L[1]) &&
        /^  ----  N 1024: pipelined median 2.50, p90 3.00, max 7.50 \(min 1.25\) ms of 30; lone median 5.00, p90 6.00, max 15.0 ms of 30; round medians 1.00, 1.00, 1.00$/.test(L[5]) && /N 1024 6 of 6; N 1024 against N 1: frame 0 differs/.test(L[6]) && eq(L.slice(-8).map((l) => (l.match(/FORECAST (M\d)/) || [])[1]), ["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8"]));
}

// ============================================================================================================================================
sec("6. THE COMMAND, through a scripted page runner, and a small real run");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen) => async (o) => { seen.push(o); const r = mkR(); delete r.adapter; delete r.software; return { ok: true, adapter: { vendor: "google", architecture: "swiftshader" }, software: true, pageErrors: [], result: { r, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run exits 0, prints the report then one MANY_JSON line, writes --out as the same object; the page gets the options, rounds, ladder, advance, ring and axes, and the hardware launch arguments", (await X.main(["--size", "64", "--lone", "3", "--hardware", "--out", "o"], a.io)) === 0 && /^MANY_JSON /.test(a.o.out.at(-1)) && a.o.out.slice(0, -1).every((l) => l.startsWith("  ----  ")) && eq(JSON.parse(a.o.out.at(-1).slice(10)), JSON.parse(a.o.file[1])) && eq(seen[0].args, { size: 64, reps: 10, warmup: 2, frames: 6, lone: 3, rounds: 3, ladder: [1, 16, 128, 1024], advance: 1.5, ring: 2, axes: [1] }) && eq(seen[0].launchArgs, ["--hw"]) && seen[0].script === X.PAGE_SCRIPT);
    const swOf = async (sw) => { const c = io({ runPage: async () => { const r = await good([])({}); if (sw === undefined) delete r.software; else r.software = sw; return r; }, axes: () => [] }); await X.main(["--json"], c.io); return JSON.parse(c.o.out[0].slice(10)).software; };
    ok("software: true when the harness says true or nothing, false only when it says false; --json prints the MANY_JSON line alone", (await swOf(true)) === true && (await swOf(undefined)) === true && (await swOf(false)) === false);
    const cases = [[async () => ({ skipped: true, reason: "none" }), /no WebGPU page here: none/], [async () => ({ ok: false, error: "boom" }), /the many-object run did not run: boom/], [async () => ({ ok: true, result: { r: {}, errs: ["lost"] } }), /the device reported errors: lost/]];
    const res = []; for (const [rp, re] of cases) { const c = io({ runPage: rp, axes: () => [] }); res.push((await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0); }
    ok("exit 3 on no browser, a failed page, a device error; exit 2 on a bad option; exit 1 on a failed --out write after the MANY_JSON line", res.every(Boolean) && (await X.main(["--frames", "1"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2 && await (async () => { const c = io({ runPage: good([]), axes: () => [] }); c.io.writeFile = () => { throw new Error("disk"); }; return (await X.main(["--out", "x"], c.io)) === 1 && /^MANY_JSON /.test(c.o.out.at(-1)) && c.o.err.some((l) => /could not write --out x: disk/.test(l)); })());
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real page and section 7 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "1", "--warmup", "1", "--lone", "1", "--frames", "2", "--json"]), jc = JSON.parse((rc.stdout.match(/^MANY_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real page (size 32, a flight of 2) exits 0 with a MANY_JSON line, no page error", rc.status === 0 && !!jc && jc.pageErrors.length === 0, rc.stderr.slice(0, 200));
        if (jc) {
            ok("in that page THE DEVICE'S OWN QUEUE counted 1 call and 2 buffers at every N", LAD.every((N) => eq(jc.counted[N], MT.MANY_CLAIM)), JSON.stringify(jc.counted));
            ok("in that page every N's two frames repeat word for word, and the 1024-body words differ from the 1-body words in both", LAD.every((N) => eq(jc.repeat[N], [true, true])) && eq(jc.seen, [true, true]));
            ok("three rounds ran; every N pooled 3 pipelined and 3 lone steps, every median finite", jc.rounds === 3 && LAD.every((N) => jc.pipe[N].n === 3 && jc.alone[N].n === 3 && Number.isFinite(jc.pipe[N].median) && Number.isFinite(jc.alone[N].median) && jc.perRound[N].length === 3) && jc.size === 32);
        }
    }
}

// ============================================================================================================================================
sec("7. THE REGISTERED EXPERIMENT (size 256; the atlas frame at 1, 16, 128, 1024 bodies, alternated in 3 rounds; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runManyFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runManyFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran in a page and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean", `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 1515 axes, the ladder 1, 16, 128, 1024, 3 rounds, each N 30 pipelined and 12 lone steps, every N's 6 frames drawn twice", r.size === 256 && r.n === 1515 && eq(r.ladder, LAD) && r.rounds === 3 && LAD.every((N) => r.pipe[N].n === 30 && r.alone[N].n === 12 && r.repeat[N].length === 6) && r.seen.length === 6);
    ok("every summary finite, min <= median <= p90 <= max; no page error", LAD.every((N) => [r.pipe[N], r.alone[N]].every((t) => [t.min, t.median, t.p90, t.max].every(Number.isFinite) && t.min <= t.median && t.median <= t.p90 && t.p90 <= t.max)) && r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 34 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of MT.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", MT.forecastRows(r).every((x) => (r.software && /^M[4-8]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("8. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast M9: ${secs <= 180 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 180 s (the section 8 line is the last the gate prints before its verdict)`);
    ok("M9 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, and the command's and the timing module's headers name the same section and commit",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\*\\*" + id + "\\*\\*").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && ["tools/ship/flyMany.mjs", "brain/flyManyTiming.mjs"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").split("\n")[0].includes(`section ${R.section} (committed at ${R.registeredAt}`))); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
