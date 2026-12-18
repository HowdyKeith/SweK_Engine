// WebGLEngine/tools/ship/flyEyeFrame-selfcheck.mjs -- THE GATE OF brain/flyEyeFrame.mjs (the engine's fly-eye frame, hearing on by default), brain/flyEyeFrameTiming.mjs and tools/ship/flyEyeFrame.mjs (registered
// first: brain/FLY_ENGINE_VIEW_WIP.md section 43, committed at 18bca97ba before any of them existed).
//
//   node tools/ship/flyEyeFrame-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the module's defaults and refusals; the module on scripted pieces (what it builds, hearing on by default and off when asked, the frame it submits, what destroy releases, what a failed build
// releases); flyPageGather's own default left OFF; eyeHandle and runEyeLaunch against scripted modules; the forecasts E1 to E5 at their edges; the report; the command's launches through a scripted page runner;
// and, where a browser with WebGPU exists, a small real run (words compared, counts and asks) and THE REGISTERED EXPERIMENT, printed. E6 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command once at --size 32 --reps 2 --warmup 1 --frames 2
// --launches 2 with every time masked: the module's words equalled the hand-built A1 frame's in every frame (E1), the heard modules asked and M1off did not; E2 read MISSED there because two launches are not four.
//
// SABOTAGE LOG (2026-12-15, before the registered read). 20 one-spot mutants (flyEyeFrame F1-F13, flyEyeFrameTiming T1-T6, the command X1), each gate run stopped where section 6 begins: 19 red by name -- F1 2,
// F2 3, F3 2, F4 2, F5 2, F6 2, F7 2, F8 1, F9 2, F10 1, F11 1, F12 1, F13 1, T1 1, T2 1, T3 1, T4 1, T5 1, X1 2 -- and ONE GREEN, a finding, fixed and re-run: T6 (E1 reading only the 1-body words). Every E1
// row broke M1's list and none MF's; a row with one 1024-body frame differing now does. Re-run: red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyEyeFrame.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyEyeFrame.mjs");
const MT = await import("../../brain/flyManyTiming.mjs");
const EF = await import("../../brain/flyEyeFrame.mjs");
const ET = await import("../../brain/flyEyeFrameTiming.mjs");
const LT = await import("../../brain/flyLodTiming.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const MF = await import("../../brain/flyMovingField.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyEyeFrame-selfcheck.mjs"), secRows = []; let secName = "(setup)";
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
sec("1. THE MODULE'S DEFAULTS, AND THE GATHER'S OWN DEFAULT LEFT AS IT WAS");
ok("FLY_EYE_DEFAULTS: size 256, hearing ON, ring 2, no second level; frozen", eq(EF.FLY_EYE_DEFAULTS, { size: 256, hear: true, ring: 2, coarse: null }) && Object.isFrozen(EF.FLY_EYE_DEFAULTS));
{
    const gsrc = fs.readFileSync(path.join(ENG, "brain/flyPageGather.mjs"), "utf8");
    ok("brain/flyPageGather.mjs's own default is still OFF (hear = null), so every earlier measuring page measures what it registered", /createPageGather\(\{[^)]*\bhear = null\b/.test(gsrc));
    const msrc = fs.readFileSync(path.join(ENG, "brain/flyEyeFrame.mjs"), "utf8");
    ok("the module's header says to pass hear: false on a software adapter, and why (41.1)", /hear: false` on a SOFTWARE adapter: 41\.1/.test(msrc));
}

// ============================================================================================================================================
sec("2. THE MODULE, on scripted pieces");
const scriptedPieces = (o = {}) => {
    const log = [], made = []; let serial = 0;
    const tex = (w, h) => { const t = { w, h, gpu: "TEX" + made.length, view: {}, destroy() { log.push("destroy:" + this.gpu); } }; made.push(t); return t; };
    const device = { gpu: { queue: {} }, texture: ({ width, height }) => tex(width, height) };
    const fields = { scenes: [0, 1, 2, 3, 4, 5].map((i) => ({ i })), setScene(s) { log.push("scene:" + s.tag); }, destroy() { log.push("destroy:fields"); } };
    const pieces = {
        buildMovingFields(dev, scene, count, opts) { log.push("fields:" + count + ":" + JSON.stringify(opts)); return fields; },
        async createLumaBatch({ targets, size }) { log.push("batch:" + targets.length + ":" + size); if (o.batchThrows) throw new Error("no batch"); return { buffer: "LUMA", encode(enc) { log.push("encode"); }, destroy() { log.push("destroy:batch"); } }; },
        async createPageGather(a) { log.push("gather:ring" + a.ring + ":hear" + (a.hear ? "on" : "off")); return { n: 1515, setPose(P) { log.push("pose:" + P); }, async submit(x) { log.push("submit:before" + x.before.length); const enc = { copyTextureToTexture(s, d, sz) { log.push("copy:" + s.origin.x + ">" + d.texture); } }; x.prelude(enc); return { s: serial++ }; }, async collect(t) { log.push("collect:" + t.s); return [t.s]; }, asks: () => 7, destroy() { log.push("destroy:gather"); } }; },
        frameViews(dev, views, opts) { log.push("frameViews:" + views.length + ":" + views.map((v) => v.viewport.join("/")).join(",") + ":clear" + (opts.clear ? opts.clear.length : "none")); opts.defer.push("CB"); },
        faceViewProj: (eye, f) => ["vp", f],
        channelYield() { log.push("yield"); const y = () => Promise.resolve(); y.close = () => log.push("close:yield"); return y; },
    };
    return { log, device, pieces, made };
};
{
    const s = scriptedPieces(), sc = V.makeScene({ balls: [] });
    const m = await EF.createFlyEyeFrame({ device: s.device, scene: sc, axes: new Float64Array(3), P: "P0", size: 8, pieces: s.pieces });
    ok("built by default: the field's six scenes (no second level), six face targets and the 6S x S atlas, the batch over the six, a MessageChannel yield, and the gather with ring 2 and HEARING ON", s.log.slice(0, 4).join() === 'fields:6:{"coarse":null},batch:6:8,yield,gather:ring2:hearon' && s.made.length === 7 && s.made.slice(0, 6).every((t) => t.w === 8 && t.h === 8) && s.made[6].w === 48 && s.made[6].h === 8 && m.hearing === true && m.n === 1515 && m.asks() === 7);
    s.log.length = 0; const t = await m.submit({ eye: [0, 0, 0], P: "P1", scene: { tag: "k1" } });
    ok("submit(view) is 2v's A1 frame: the view's scene set, ONE frameViews of six views at viewports [f S, 0, S, S] cleared to the sky, the pose, the gather's one submit carrying the atlas frame before its own, its prelude six copies from the atlas at f S into target f THEN the batch",
        s.log.join() === "scene:k1,frameViews:6:0/0/8/8,8/0/8/8,16/0/8/8,24/0/8/8,32/0/8/8,40/0/8/8:clear4,pose:P1,submit:before1,copy:0>TEX0,copy:8>TEX1,copy:16>TEX2,copy:24>TEX3,copy:32>TEX4,copy:40>TEX5,encode" && t.s === 0);
    s.log.length = 0; const w = await m.frame({ eye: [0, 0, 0], P: "P2" });
    ok("frame(view) is submit then collect; a view with no scene keeps the field as it is", eq(w, [1]) && s.log[0].startsWith("frameViews") && s.log.at(-1) === "collect:1");
    ok("submit refuses a view without eye or P by name", throwsWith(() => m.submit({ eye: [0, 0, 0] }), /a view \{ eye, P, scene\? \}/));
    s.log.length = 0; m.destroy(); m.destroy();
    ok("destroy releases everything it made, once, the last made first (the gather, the yield, the batch, the atlas, the six targets, the fields); a second destroy is a no-op; submit after it is refused", s.log.join() === "destroy:gather,close:yield,destroy:batch,destroy:TEX6,destroy:TEX5,destroy:TEX4,destroy:TEX3,destroy:TEX2,destroy:TEX1,destroy:TEX0,destroy:fields" && throwsWith(() => m.submit({ eye: [0, 0, 0], P: "P" }), /destroyed/));
    const s2 = scriptedPieces(), m2 = await EF.createFlyEyeFrame({ device: s2.device, scene: sc, axes: new Float64Array(3), P: "P0", size: 8, hear: false, coarse: { subdiv: 2, threshold: 0.05 }, ring: 3, pieces: s2.pieces });
    ok("hear: false builds no yield and a gather with hearing OFF; coarse and ring are handed through", s2.log.slice(0, 3).join() === 'fields:6:{"coarse":{"subdiv":2,"threshold":0.05}},batch:6:8,gather:ring3:hearoff' && m2.hearing === false);
    const s3 = scriptedPieces({ batchThrows: true });
    ok("a build that fails part-way releases what it had made (the targets, the atlas, the fields) and throws the failure", await rejectsWith(() => EF.createFlyEyeFrame({ device: s3.device, scene: sc, axes: new Float64Array(3), P: "P0", size: 8, pieces: s3.pieces }), /no batch/) && s3.log.filter((x) => x.startsWith("destroy:")).length === 8);
    // ADDED 2026-12-15 (45.3, the preset): coarse: true asks for FLY_EYE_SECOND_LEVEL, subdiv 2 below r / d 0.03; an object of one's own passes through; anything else is refused by name
    ok("FLY_EYE_SECOND_LEVEL is 45.3's measured choice, subdiv 2 below r / d 0.03, frozen", eq(EF.FLY_EYE_SECOND_LEVEL, { subdiv: 2, threshold: 0.03 }) && Object.isFrozen(EF.FLY_EYE_SECOND_LEVEL));
    { const s4 = scriptedPieces(); await EF.createFlyEyeFrame({ device: s4.device, scene: sc, axes: new Float64Array(3), P: "P0", size: 8, coarse: true, pieces: s4.pieces });
      const s5 = scriptedPieces(); await EF.createFlyEyeFrame({ device: s5.device, scene: sc, axes: new Float64Array(3), P: "P0", size: 8, coarse: { subdiv: 1, threshold: 0.08 }, pieces: s5.pieces });
      ok("coarse: true builds the field with the preset (subdiv 2, threshold 0.03); an object of one's own passes through unchanged", s4.log[0] === 'fields:6:{"coarse":{"subdiv":2,"threshold":0.03}}' && s5.log[0] === 'fields:6:{"coarse":{"subdiv":1,"threshold":0.08}}'); }
    ok("coarse refused by name: false, a string, a number, a list", (await Promise.all([false, "yes", 2, [2, 0.03]].map((c) => rejectsWith(() => EF.createFlyEyeFrame({ device: s.device, scene: sc, coarse: c }), /coarse .* -- null \(one level\), true \(FLY_EYE_SECOND_LEVEL\) or \{ subdiv, threshold \}/)))).every(Boolean));
    ok("refusals by name: no device, no scene, hear not a boolean, ring 1, size 4", await rejectsWith(() => EF.createFlyEyeFrame({ scene: sc }), /device -- a gfx\/device\.js WebGPU device/) && await rejectsWith(() => EF.createFlyEyeFrame({ device: s.device }), /scene -- the field/) &&
        await rejectsWith(() => EF.createFlyEyeFrame({ device: s.device, scene: sc, hear: "yes" }), /hear yes -- true \(the default\) or false/) && await rejectsWith(() => EF.createFlyEyeFrame({ device: s.device, scene: sc, ring: 1 }), /ring 1 -- a whole number, at least 2/) && await rejectsWith(() => EF.createFlyEyeFrame({ device: s.device, scene: sc, size: 4 }), /size 4/));
}

// ============================================================================================================================================
sec("3. THE MEASUREMENT'S CONSTANTS, eyeHandle AND runEyeLaunch");
ok("register 43's configuration: size 256, 1024 bodies, 4 launches of 2 rounds, 2 warm-up and 10 pipelined steps, 2m's flight of 6, 35's second level; the ways M1, M1off, MF, MF2 with their bodies, hearing and second level",
    eq(ET.EYE_REGISTERED, { size: 256, bodies: 1024, launches: 4, rounds: 2, reps: 10, warmup: 2, frames: 6, advance: 1.5, coarse: { subdiv: 2, threshold: 0.05 } }) && eq(ET.EYE_WAYS, ["M1", "M1off", "MF", "MF2"]) &&
    eq(ET.EYE_OF, { M1: { bodies: 1, hear: true, coarse: null }, M1off: { bodies: 1, hear: false, coarse: null }, MF: { bodies: 1024, hear: true, coarse: null }, MF2: { bodies: 1024, hear: true, coarse: { subdiv: 2, threshold: 0.05 } } }) && eq(ET.EYE_THRESHOLDS, { mf: 2.0, light: 0.25, mf2: 1.4 }) && eq(ET.EYE_CLAIM, { calls: 1, cbs: 2 }));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration (4 launches); eyeArgs hands through the registered rounds, bodies and advance", eq(R({}).opts, { size: 256, reps: 10, warmup: 2, frames: 6, launches: 4, hardware: false, json: false, out: null }) && eq(X.eyeArgs({ size: 1, reps: 2, warmup: 3, frames: 4, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, rounds: 2, bodies: 1024, advance: 1.5, axes: [9] }));
    // ADDED AFTER THE READ (2026-12-15, at the next round's census: definitionGates counted EYE_SPEC as an export its own gate never named -- this row was dropped when the gate was derived)
    const sp = X.EYE_SPEC, { parseArgs } = await import("./cliArgs.mjs");
    ok("EYE_SPEC: exactly the options --frames --launches --out --reps --size --warmup and the flags --hardware and --json, frozen; a misspelt option refused", Object.isFrozen(sp) && eq(Object.keys(sp.values).sort(), ["--frames", "--launches", "--out", "--reps", "--size", "--warmup"]) && eq([...sp.flags].sort(), ["--hardware", "--json"]) && parseArgs(["--launch", "2"], sp).errors.some((e) => /did you mean --launches/.test(e)));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyEyeFrame.mjs")', "frames[w] = await EF.createFlyEyeFrame({ device: dev, scene: flights[w][0].scene, axes, P: flight[0].P, size: a.size, hear: d.hear, coarse: d.coarse });", "const gather = await PG.createPageGather({ gpu: dev.gpu, lumaBuffer: batch.buffer, size: a.size, axes, P: flight[0].P, ring: 2 });",
        "MT.makeManyHandle(", "same[w].push(m.length === h0.length && m.every((x, i) => Object.is(x, h0[i])));", "ET.runEyeLaunch(h, { asks: (w) => frames[w].asks(), rounds: a.rounds, reps: a.reps, warmup: a.warmup })", "frames[w].destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): the four modules from the engine, the hand-built A1 reference with hearing off on its own fields and gather, the words compared word for word, runEyeLaunch with each module's asks; everything destroyed", needs.every((x) => S.includes(x)), needs.filter((x) => !S.includes(x)).join(" | "));
}
const fakeModules = (o = {}) => {
    const log = [], asks = { M1: 0, M1off: 0, MF: 0, MF2: 0 }; let t = 0, calls = 0, cbs = 0;
    const mk = (w) => ({ async submit(view) { log.push("S" + w + view.k); calls++; cbs += 2; t += { M1: 1, M1off: 1, MF: 2, MF2: 1.25 }[w]; return { w, k: view.k }; }, async collect(tk) { if (ET.EYE_OF[w].hear) asks[w] += 5; return [tk.k]; } });
    const frames = Object.fromEntries(ET.EYE_WAYS.map((w) => [w, mk(w)])), flights = Object.fromEntries(ET.EYE_WAYS.map((w) => [w, [0, 1, 2].map((k) => ({ k }))]));
    return { log, frames, flights, asks, counts: () => ({ calls, cbs }), now: () => t };
};
{
    const fm = fakeModules(), h = ET.eyeHandle({ frames: fm.frames, flights: fm.flights, counts: fm.counts, now: fm.now });
    ok("eyeHandle: the ladder M1, M1off, MF, MF2, three frames; a ticket carries its module, so collect goes to the module that made it; count reads the counter (1 call, 2 buffers here)", eq(h.ladder, ET.EYE_WAYS) && h.F === 3 && eq(await h.collect(await h.submit("MF", 2)), [2]) && eq(await h.count("M1"), { calls: 1, cbs: 2 }));
    ok("eyeHandle refuses by name: a way without a module, a way without a flight, flights of different lengths, no counter; submit refuses a way not on the ladder and a frame outside the flight", throwsWith(() => ET.eyeHandle({ frames: { ...fm.frames, MF2: null }, flights: fm.flights, counts: fm.counts }), /way MF2 needs a fly-eye frame module/) && throwsWith(() => ET.eyeHandle({ frames: fm.frames, flights: { ...fm.flights, M1off: [] }, counts: fm.counts }), /way M1off needs a flight/) &&
        throwsWith(() => ET.eyeHandle({ frames: fm.frames, flights: { ...fm.flights, MF: [{ k: 0 }] }, counts: fm.counts }), /way MF's flight has 1 frames, M1's 3/) && throwsWith(() => ET.eyeHandle({ frames: fm.frames, flights: fm.flights }), /counts\(\)/) && await rejectsWith(() => h.submit("X", 0), /way X -- one of M1, M1off, MF, MF2/) && await rejectsWith(() => h.submit("M1", 3), /frame 3 -- 0 to 2/));
    const f2 = fakeModules(), h2 = ET.eyeHandle({ frames: f2.frames, flights: f2.flights, counts: f2.counts, now: f2.now }), r = await ET.runEyeLaunch(h2, { asks: (w) => f2.asks[w], rounds: 2, reps: 2, warmup: 1 });
    const blocks = f2.log.slice(4).map((x) => x.slice(1, -1)).filter((x, i, a) => i === 0 || x !== a[i - 1]);
    ok("runEyeLaunch: every way counted with one lone frame, then rounds M1, M1off, MF, MF2 and reversed (MF2 runs on across the round boundary); per way 4 pooled steps at its module's pace; the asks per block: heard 15 (3 collects of 5), M1off 0", f2.log.slice(0, 4).join() === "SM10,SM1off0,SMF0,SMF20" && eq(blocks, ["M1", "M1off", "MF", "MF2", "MF", "M1off", "M1"]) && r.pipe.MF.median === 2 && r.pipe.M1off.n === 4 && eq(r.asked, { M1: [15, 15], M1off: [0, 0], MF: [15, 15], MF2: [15, 15] }) && eq(r.counted.MF2, { calls: 1, cbs: 2 }));
    ok("runEyeLaunch refuses by name: rounds 0, reps 0, warmup -1, no ask counter, a ladder not M1, M1off, MF, MF2", await rejectsWith(() => ET.runEyeLaunch(h2, { asks: () => 0, rounds: 0 }), /rounds 0/) && await rejectsWith(() => ET.runEyeLaunch(h2, { asks: () => 0, reps: 0 }), /reps 0/) && await rejectsWith(() => ET.runEyeLaunch(h2, { asks: () => 0, warmup: -1 }), /warmup -1/) && await rejectsWith(() => ET.runEyeLaunch(h2, {}), /asks\(way\)/) && await rejectsWith(() => ET.runEyeLaunch({ ...h2, ladder: ["M1"] }, { asks: () => 0 }), /ladder must be M1, M1off, MF, MF2/));
}

// ============================================================================================================================================
sec("4. THE FORECASTS AND THE REPORT");
const S_ = (m) => ({ n: 20, median: m, p90: m * 1.2, min: m / 2, max: m * 2 });
const LN = (m, o = {}) => ({ rounds: 2, reps: 10, warmup: 2, counted: Object.fromEntries(ET.EYE_WAYS.map((w) => [w, { calls: 1, cbs: 2 }])), asked: { M1: [300, 310], M1off: [0, 0], MF: [600, 610], MF2: [400, 410] },
    pipe: { M1: S_(m[0]), M1off: S_(m[1]), MF: S_(m[2]), MF2: S_(m[3]) }, perRound: Object.fromEntries(ET.EYE_WAYS.map((w) => [w, [1, 1]])), same: { M1: Array(6).fill(true), MF: Array(6).fill(true) }, ...o });
const mkR = (launches = [0, 1, 2, 3].map(() => LN([1.25, 1.125, 1.75, 1.125])), o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, launches, ...o });
const row = (r, id) => ET.forecastRows(r).find((x) => x.id === id);
{
    ok("five rows E1 to E5, all held at the point estimates; on software (or no flag) E3 to E5 NOT READ, E1 and E2 graded", eq(ET.forecastRows(mkR()).map((x) => x.id), ["E1", "E2", "E3", "E4", "E5"]) && ET.forecastRows(mkR()).every((x) => x.held === true) && [true, undefined].every((sw) => ET.forecastRows(mkR(undefined, { software: sw })).filter((x) => x.held === null).map((x) => x.id).join() === "E3,E4,E5"));
    const one = (o) => mkR([LN([1.25, 1.125, 1.75, 1.125]), LN([1.25, 1.125, 1.75, 1.125], o), LN([1.25, 1.125, 1.75, 1.125]), LN([1.25, 1.125, 1.75, 1.125])]);
    ok("E1: one frame of one launch differing misses; a launch not compared misses; no frames misses", row(one({ same: { M1: [true, false, true, true, true, true], MF: Array(6).fill(true) } }), "E1").held === false && row(one({ same: null }), "E1").held === false && row(one({ same: { M1: [], MF: [true] } }), "E1").held === false);
    // ADDED AFTER THE SWEEP (T6, E1 reading only the 1-body words, was green: every E1 row above broke M1's list, never MF's). One 1024-body frame differing, the 1-body words all the same.
    ok("E1: one 1024-body frame differing misses, with every 1-body frame the same", row(one({ same: { M1: Array(6).fill(true), MF: [true, true, true, false, true, true] } }), "E1").held === false);
    ok("E2: three launches miss; a heard block that asked 0 misses; M1off asking misses; a way at 1 call and 3 buffers misses", row(mkR(mkR().launches.slice(0, 3)), "E2").held === false && row(one({ asked: { M1: [300, 0], M1off: [0, 0], MF: [600, 610], MF2: [400, 410] } }), "E2").held === false &&
        row(one({ asked: { M1: [300, 310], M1off: [0, 2], MF: [600, 610], MF2: [400, 410] } }), "E2").held === false && row(one({ counted: { ...LN([1, 1, 1, 1]).counted, MF2: { calls: 1, cbs: 3 } } }), "E2").held === false);
    ok("E3 ON its edge: MF at exactly 2.0 in every launch holds; one launch a double above misses", row(mkR([0, 1, 2, 3].map(() => LN([1.25, 1.125, 2.0, 1.125]))), "E3").held === true && row(mkR([0, 1, 2, 3].map((i) => LN([1.25, 1.125, i === 2 ? nextUp(2.0) : 2.0, 1.125]))), "E3").held === false);
    ok("E4 ON its edge: M1 - M1off of exactly 0.25 in every launch holds (1.375 against 1.125); 0.375 misses; M1 cheaper than M1off holds", row(mkR([0, 1, 2, 3].map(() => LN([1.375, 1.125, 1.75, 1.125]))), "E4").held === true && row(mkR([0, 1, 2, 3].map(() => LN([1.5, 1.125, 1.75, 1.125]))), "E4").held === false && row(mkR([0, 1, 2, 3].map(() => LN([1, 1.125, 1.75, 1.125]))), "E4").held === true);
    ok("E5 beside its edge (1.4 is not a binary fraction): MF2 at 1.375 in every launch holds; one at 1.4375 misses", row(mkR([0, 1, 2, 3].map(() => LN([1.25, 1.125, 1.75, 1.375]))), "E5").held === true && row(mkR([0, 1, 2, 3].map((i) => LN([1.25, 1.125, 1.75, i === 1 ? 1.4375 : 1.375]))), "E5").held === false);
    const L = ET.formatReport(mkR());
    ok("the report: `----` lines; the adapter and the run's own rounds and steps; a line per launch with each way's median, p90, round medians and asks, and the words against A1; the five forecasts last",
        L.every((l) => l.startsWith("  ----  ")) && /4 launches, each a fresh page of four modules: 2 rounds \(M1, M1off, MF, MF2 then reversed\), 2 warm-up and 10 pipelined steps a block/.test(L[0]) && /^  ----  launch 1: M1 median 1.25, p90 1.50 \(round medians 1.00, 1.00; asks 300\/310\); M1off .*; words against A1: M1 6 of 6, MF 6 of 6$/.test(L[1]) && eq(L.slice(-5).map((l) => (l.match(/FORECAST (E\d)/) || [])[1]), ["E1", "E2", "E3", "E4", "E5"]));
}

// ============================================================================================================================================
sec("5. THE COMMAND, through a scripted page runner, and a small real run");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen, adapter = () => ({ vendor: "nvidia", architecture: "pascal" })) => async (o) => { seen.push(o); return { ok: true, adapter: adapter(seen.length), software: false, pageErrors: [], result: { r: { ...LN([1.25, 1.125, 1.75, 1.125]), size: o.args.size, n: 1515 }, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run makes FOUR harness calls with the registered arguments and the hardware arguments; exits 0, prints the report then EYE_JSON, writes --out as the same object",
        (await X.main(["--size", "64", "--hardware", "--out", "o"], a.io)) === 0 && seen.length === 4 && seen.every((s) => s.script === X.PAGE_SCRIPT && eq(s.launchArgs, ["--hw"]) && eq(s.args, { size: 64, reps: 10, warmup: 2, frames: 6, rounds: 2, bodies: 1024, advance: 1.5, axes: [1] })) &&
        /^EYE_JSON /.test(a.o.out.at(-1)) && eq(JSON.parse(a.o.out.at(-1).slice(9)), JSON.parse(a.o.file[1])));
    const endsAt3 = async (rp, re) => { const c = io({ runPage: rp, axes: () => [] }); return (await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0; };
    const nth = (k, bad) => { const g = good([]); let i = 0; return async (o) => (++i === k ? bad : g(o)); };
    ok("a launch that is skipped, fails, or reports device errors ends the run with exit 3, naming the launch; an adapter that changes does too", await endsAt3(nth(1, { skipped: true, reason: "none" }), /no WebGPU page here: launch 1: none/) && await endsAt3(nth(3, { ok: false, error: "boom" }), /the frame module's run did not run: launch 3: boom/) && await endsAt3(nth(2, { ok: true, result: { r: {}, errs: ["lost"] } }), /launch 2: the device reported errors: lost/) && await endsAt3(good([], (k) => ({ vendor: "nvidia", architecture: k === 4 ? "ampere" : "pascal" })), /launch 4: the adapter changed/));
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real run and section 6 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "2", "--warmup", "1", "--frames", "2", "--launches", "2", "--json"]), jc = JSON.parse((rc.stdout.match(/^EYE_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real run (size 32, two launches) exits 0 with an EYE_JSON line, no page error", rc.status === 0 && !!jc && jc.pageErrors.length === 0 && jc.launches.length === 2, rc.stderr.slice(0, 200));
        if (jc) ok("in both launches the module's words equal the hand-built A1 frame's in both frames (1 body and 1024), every module's lone frame is 1 call and 2 buffers, the heard modules asked and M1off did not", jc.launches.every((x) => eq(x.same, { M1: [true, true], MF: [true, true] }) && ET.EYE_WAYS.every((w) => eq(x.counted[w], ET.EYE_CLAIM) && x.asked[w].every((n) => (ET.EYE_OF[w].hear ? n >= 1 : n === 0)))), JSON.stringify(jc.launches.map((x) => [x.same, x.counted])));
    }
}

// ============================================================================================================================================
sec("6. THE REGISTERED EXPERIMENT (size 256; four launches of the module, M1, M1off, MF, MF2; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runEyeFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runEyeFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran four pages and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean" && r.launches.length === 4, `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 1515 axes, each launch 2 rounds, every way 20 timed steps, the words compared in all 6 frames", r.size === 256 && r.n === 1515 && r.launches.every((x) => x.rounds === 2 && ET.EYE_WAYS.every((w) => x.pipe[w].n === 20) && x.same.M1.length === 6 && x.same.MF.length === 6));
    ok("no page error", r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 43 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of ET.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", ET.forecastRows(r).every((x) => (r.software && /^E[3-5]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("7. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast E6: ${secs <= 540 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 540 s (the section 7 line is the last the gate prints before its verdict)`);
    ok("E6 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, and the module's, the command's and the timing module's headers name the same section and commit",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\*\\*" + id + "\\*\\*").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && ["tools/ship/flyEyeFrame.mjs", "brain/flyEyeFrameTiming.mjs", "brain/flyEyeFrame.mjs"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").split("\n")[0].includes(`section ${R.section} (committed at ${R.registeredAt}`))); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
