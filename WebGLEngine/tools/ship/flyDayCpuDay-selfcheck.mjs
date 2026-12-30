// WebGLEngine/tools/ship/flyDayCpuDay-selfcheck.mjs -- UNNUMBERED. The PURE gate of A Day in the Life, stage 8 (brain/FLY_DAY_DEMO_WIP.md section 16): brain/flyDayCpuDay.mjs (the day's threat on the
// CPU eye against stage 6's node flight; the CPU orient act against node's life on the answer key, bit for bit; the CPU day in node against flyDayWhole.dayInNode with the day's threat, intact and
// lesioned; their refusals), flyDayWhole.dayInNode's threat option and threatOk, flyDayCpuPage.cpuActOnPage's takeoff and onState, the node runner tools/flyDayCpuDayRun.mjs (its pure parts and its jobs on
// a try-out day), the reader tools/flyDayStage8Agg.mjs (scripted files: every row, every branch of the verdict, the files' checks), tools/ship/flyDay.mjs --stage 8 (a scripted page) and fly-day.html's
// stage-8 text. No browser: the page is tools/ship/flyDayRun-selfcheck.mjs's (1j, 1k, 2g, 2i, 2j).
// EVERY DAY AND FLIGHT RUN HERE IS A TRY-OUT: stage 4b's try-out lives (tools/flyDayWholeRun.TRYOUT) with the LOOM seeds 21 and 22. The days are asked for as day 100, which is no day (daySeeds refuses
// it), so a day that lost its try-out seeds would stop here rather than run a registered day.
// SABOTAGE LOG: tools/flyDayCpuDaySweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let n = 0, fails = 0, finished = false;
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const sec = (s) => console.log(`\n${s}`);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const throws = (fn, re) => { try { fn(); return false; } catch (e) { return re ? re.test(String(e.message)) : true; } };
const athrows = async (fn, re) => { try { await fn(); return false; } catch (e) { return re ? re.test(String(e.message)) : true; } };
const bitEq = (a, b) => !!a && !!b && a.length === b.length && Array.from(a).every((x, i) => Object.is(x, b[i]));
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const clone = (x) => JSON.parse(JSON.stringify(x));
const bump = (x) => (x === 0 ? Number.MIN_VALUE : x + Math.abs(x) * Number.EPSILON);   // the next float up, or the one after (never x itself)
const read = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8");
const secs = (t) => `${((performance.now() - t) / 1000).toFixed(1)} s`;

const CD = await import("../../brain/flyDayCpuDay.mjs");
const Wh = await import("../../brain/flyDayWhole.mjs");
const W = await import("../../brain/flyDayCompass.mjs");
const Cpu = await import("../../brain/flyDayCpuEye.mjs");
const PC = await import("../../brain/flyDayCpuPage.mjs");
const D = await import("../../brain/flyDay.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const St = await import("../../brain/flyDayStealth.mjs");
const L = await import("../../brain/flyDayLesion.mjs");
const Fo = await import("../../brain/flyDayForage.mjs");
const Ch = await import("../../brain/flyDayChase.mjs");
const F = await import("../../brain/flyEyeView.mjs");
const B = await import("../../brain/flyEyeToFrame.mjs");
const RUN = await import("../flyDayCpuDayRun.mjs");
const RUN6 = await import("../flyDayCpuRun.mjs");
const AG = await import("../flyDayStage8Agg.mjs");
const A1 = await import("../flyDayStage1Agg.mjs");
const { cardRows } = await import("../flyDayStage3Agg.mjs");
const { cardNear } = await import("../flyDayStage4aAgg.mjs");
const { TRYOUT: TRY4B } = await import("../flyDayWholeRun.mjs");
const { committedWeights } = await import("../flyDayOrientRun.mjs");
const { committedKit } = await import("../flyDayForageRun.mjs");
const X = await import("./flyDay.mjs");
const { loadUnits } = await import("./flyEyeLattice.mjs");
const NOTE = read("brain/FLY_DAY_DEMO_WIP.md"), S16 = NOTE.slice(NOTE.indexOf("## 16. STAGE 8 REGISTRATION"), NOTE.indexOf("### 16.6"));
const U = CD.CPU_DAY, DW = Wh.DAY_WHOLE, SIX = AG.SIX, SEVEN = AG.SEVEN;
// the chain, built here (not by the runner's chainOf, which section 6 checks against it)
const EYE = F.makeEye(), MAP = B.makeFrameMap(EYE, "mosaic"), CPU = Cpu.makeCpuEye(EYE), UXY = loadUnits("R").map((u) => ({ x: u.x, y: u.y }));
const WEIGHTS = committedWeights().weights["PLASTIC-1"], KIT = committedKit().kit, ENV = { eye: EYE, units: UXY, map: MAP, cpu: CPU };
const T1 = TRY4B.days[0], T2 = TRY4B.days[1], KT = 100;   // the try-out lives; KT: the day number the try-out days are asked under (no day: daySeeds(100) throws)
const selfKey = (sc, P) => CPU.view(sc, P).values;   // a key that is the CPU eye itself (the real key at every frame is the node run's, and the page gate's 1j)
const clockOf = (ticks) => { let at = 0; return DW.acts.map((a, i) => { const s = Wh.spanOf(a, at, ticks[i], a === "threat" && ticks[i] === 0); at += ticks[i]; return s; }); };

sec("1. the registered constants (16.2 and 16.3) against the text, the days, the try-outs and the jobs");
{
    ok("the registration: section 16 of the note, committed at 5edbe0303, rows NODE-DAY, GF, EXACT-DAY, SAME-DAY, ORIENT, D3-DAY, the first two integrity", eq(CD.REGISTRATION, { note: "brain/FLY_DAY_DEMO_WIP.md", section: 16, registeredAt: "5edbe0303", rows: ["NODE-DAY", "GF", "EXACT-DAY", "SAME-DAY", "ORIENT", "D3-DAY"] })
        && eq(U.integrity, ["NODE-DAY", "GF"]) && ["| **NODE-DAY** (integrity, node) |", "| **GF** (integrity, the page) |", "| **EXACT-DAY** (node) |", "| **SAME-DAY** (the page against node) |", "| **ORIENT** (the page against node) |", "| **D3-DAY** (the page's time) |"].every((s) => S16.includes(s))
        && NOTE.includes("## 16. STAGE 8 REGISTRATION: the whole day without WebGPU"));
    ok("the days: node's 0 to 99 (stage 4b's), the page's 0 to 9, days 0 to 9 written in full", U.nodeDays === 100 && U.nodeDays === DW.days && eq(U.pageDays, range(0, 9)) && eq(U.fullDays, range(0, 9))
        && S16.includes("**Node:** days 0 to 99, all of stage 4b's.") && S16.includes("**The page:** days 0 to 9, which run each of the ten LOOM seeds once. No lesion.") && S16.includes("**Days 0 to 9 are written in full**"));
    ok("the day's threat: a PLAIN LOOM at seed 11 + (k mod 10) with stage 1b's sky lead; the page days run each of the ten seeds once", eq(U.threat, { arm: "plain", kind: "loom", lead: "sky", seeds: range(11, 20) })
        && range(0, 99).every((k) => Wh.daySeeds(k).threat === 11 + (k % 10)) && eq(U.pageDays.map((k) => Wh.daySeeds(k).threat), range(11, 20)) && S16.includes("It is a LOOM at seed 11 + (k mod 10), PLAIN, with stage 1b's sky lead."));
    ok("the bounds: 1e-9; ticks median 10 ms and p95 20; frames stage 1's D3, 16.7 and 33", eq(U.bounds, { tol: 1e-9, tickMedian: 10, tickP95: 20, frameMedian: 16.7, frameP95: 33 }) && U.bounds.frameMedian === A1.STAGE1.d3.median && U.bounds.frameP95 === A1.STAGE1.d3.p95
        && S16.includes("Equal within 1e-9, in each field's own unit (degrees for offset and wobble, radians for φ), on all 10 days") && S16.includes("Ticks: median ≤ 10 ms and p95 ≤ 20 ms. Frames: median ≤ 16.7 ms and p95 ≤ 33 ms."));
    ok("the files: the two run files 16.5 names, and the three read with them, which exist", eq(U.files, { node: "brain/flyDay-stage8.node.json", page: "brain/flyDay-stage8-page.json", key4b: "brain/flyDay-stage4b.key.json", sky: "brain/flyDay-stage1b-sky.swiftshader.json", card4b: "brain/flyDay-stage4b-card.swiftshader.json" })
        && NOTE.includes("`brain/flyDay-stage8.node.json` and `brain/flyDay-stage8-page.json`") && [U.files.key4b, U.files.sky, U.files.card4b].every((f) => fs.existsSync(path.join(ENG, f))));
    const regOrient = W.DAY_ORIENT.lives, regForage = Fo.DAY_FORAGE.lives, regChase = Ch.DAY_CHASE.lives, regLoom = [...D.DAY_THREAT.seeds, ...D.DAY_THREAT.seeds1b, ...St.STEALTH.seeds, ...Cpu.CPU_EYE.seeds, ...U.threat.seeds];
    ok("the try-out: stage 4b's two try-out days with the LOOM seeds 21 and 22, no life of them registered by any stage", eq(RUN.TRYOUT.days, TRY4B.days) && eq(RUN.TRYOUT.flights, [21, 22]) && TRY4B.days.length === 2
        && TRY4B.days.every((s) => !regOrient.includes(s.orient) && !regForage.includes(s.forage) && !regChase.includes(s.chase) && !regLoom.includes(s.threat)) && throws(() => Wh.daySeeds(KT), /a day is 0\.\.99/));
    const reg = RUN.jobsOf(false), tr = RUN.jobsOf(true);
    ok("the node jobs: the ten flights first (seeds 11 to 20), then the 100 days, days 0 to 9 in full", reg.length === 110 && eq(reg.slice(0, 10), range(11, 20).map((seed) => ({ kind: "flight", seed })))
        && reg.slice(10).every((j, k) => j.kind === "day" && j.k === k && j.seeds === null && j.full === (k < 10)));
    ok("the try-out jobs: the flights 21 and 22, then the two try-out days, in full", eq(tr, [{ kind: "flight", seed: 21 }, { kind: "flight", seed: 22 }, ...TRY4B.days.map((s, k) => ({ kind: "day", k, seeds: { ...s }, full: true }))]));
    ok("the page's days: the registered page days 0 to 9 whole, or the try-out days whole (flyDay.days8Of)", eq(X.days8Of(false), { days: range(0, 9), seeds: null, middleAt: 1000, ticks: null }) && eq(X.days8Of(true), { days: [0, 1], seeds: TRY4B.days, middleAt: 1000, ticks: null })
        && DW.homeAt === 1000 && (() => { const a = X.days8Of(false); a.days.push(99); return eq(U.pageDays, range(0, 9)); })());
    ok("the runner's modules exist, the CPU day's first; the day's threat is a flight the CPU eye flies", RUN.MODULES[0] === "brain/flyDayCpuDay.mjs" && RUN.MODULES.every((m) => fs.existsSync(path.join(ENG, m)))
        && ["brain/flyDayWhole.mjs", "brain/flyDayCpuEye.mjs", "brain/flyDayCompass.mjs", "brain/flyDayForage.mjs", "brain/flyDayChase.mjs", "brain/flyDayLesion.mjs", "vendor/male-cns/giant-fiber-visual-retinotopy.json"].every((m) => RUN.MODULES.includes(m))
        && U.threat.lead === Cpu.CPU_EYE.lead && Cpu.CPU_EYE.arms.includes(U.threat.arm) && Cpu.CPU_EYE.kinds.includes(U.threat.kind));
}

let TH21 = null;   // section 2's dayThreat on the try-out LOOM 21 (takeoff on), for the later sections
sec("2. the day's threat on the CPU eye (brain/flyDayCpuDay.dayThreat), flyDayWhole.threatOk, and cpuActOnPage's takeoff and onState (the try-out LOOMs 21 and 22)");
{
    const t0 = performance.now(), a = await CD.dayThreat(T1.threat, ENV), b = await RUN6.cpuFlight({ arm: "plain", kind: "loom", seed: T1.threat }, { ...ENV, keyOf: selfKey });
    TH21 = a;
    ok("dayThreat on LOOM 21 is stage 6's node flight (flyDayCpuRun.cpuFlight): the frames, the lead, N_act, the spikes, the first-spike and takeoff frames, D1", ["frames", "leadFrames", "nAct", "spikes", "firstSpikeFrame", "takeoffFrame", "d1"].every((f) => eq(a[f], b[f]))
        && a.seed === T1.threat && a.takeoff === true && !("exact" in a) && a.takeoffFrame !== null && a.spikes.length > 0, secs(t0));
    ok("its record: each frame's 57 units as 0/1, their count N_act; the frames the Giant Fiber spiked on, each once (the frames of its spike times)", a.active.length === a.frames && a.active.every((s, k) => s.length === 57 && /^[01]+$/.test(s) && s.split("").filter((c) => c === "1").length === a.nAct[k])
        && eq(a.spikeFrames, [...new Set(a.spikes.map((t) => Math.floor(t / D.DAY_THREAT.step + 1e-9)))]) && a.spikeFrames.length >= 1);
    const c = await CD.dayThreat(T2.threat, { ...ENV, takeoff: false }), path22 = D.threatPath(D.threatSpec("loom", T2.threat), V.makePose(), "sky");
    ok("with the Giant Fiber's output cut (takeoff false): no takeoff, the flight to its end, the Giant Fiber still spiking, D1 not met (a LOOM must jump)", c.takeoff === false && c.takeoffFrame === null && c.frames === path22.rows.length && c.spikes.length > 0 && c.active.length === c.frames
        && c.d1 === false && a.d1 === true);
    let k = 0;
    const y = await CD.dayThreat(T1.threat, { ...ENV, keyOf: (sc, P) => { const v = Float64Array.from(CPU.view(sc, P).values); if (k++ === 60) { v[7] = -1; v[8] = -2; } return v; } });
    ok("with keyOf, the key is compared at every frame: a key that differs at one frame is recorded there (its frame, cells and first cell)", y.exact.frames === y.frames && y.exact.differ.length === 1 && eq([y.exact.differ[0].k, y.exact.differ[0].cells, y.exact.differ[0].first], [60, 2, 7]) && eq(y.nAct, a.nAct));
    const z = await CD.dayThreat(T1.threat, { ...ENV, keyOf: selfKey });
    ok("a key equal at every frame: every frame compared, none differing", z.exact.frames === z.frames && z.exact.differ.length === 0);
    const dtRe = /^flyDayCpuDay\.dayThreat: \{ eye, units, map, cpu \}/;
    ok("its refusals: a seed not whole, a takeoff not true or false, no eye, units, map or CPU eye, a keyOf not a function", await athrows(() => CD.dayThreat(21.5, ENV), /^flyDayCpuDay\.dayThreat: seed 21\.5/) && await athrows(() => CD.dayThreat(21, { ...ENV, takeoff: "yes" }), /^flyDayCpuDay\.dayThreat: takeoff -- true or false/)
        && await athrows(() => CD.dayThreat(21, { ...ENV, cpu: null }), dtRe) && await athrows(() => CD.dayThreat(21, { ...ENV, units: [] }), dtRe) && await athrows(() => CD.dayThreat(21, { ...ENV, map: null }), dtRe) && await athrows(() => CD.dayThreat(21, { ...ENV, eye: null }), dtRe)
        && await athrows(() => CD.dayThreat(21, { ...ENV, cpu: {} }), dtRe) && await athrows(() => CD.dayThreat(21, { ...ENV, keyOf: 5 }), /^flyDayCpuDay\.dayThreat: keyOf -- a function/));
    const T = Wh.threatOk;
    ok("threatOk takes the record as dayThreat gives it, with its seed and its takeoff", T(a, 21, true) && T(c, 22, false) && T({ ...a, spikeFrames: [] }, 21, true));
    ok("threatOk refuses another seed, the other takeoff, a short or a broken units' list, spike frames out of order, doubled or out of the flight, no frames", !T(a, 22, true) && !T(a, 21, false) && !T(c, 22, true) && !T({ ...a, active: a.active.slice(1) }, 21, true)
        && !T({ ...a, active: [...a.active.slice(1), "012"] }, 21, true) && !T({ ...a, active: [...a.active.slice(1), 5] }, 21, true) && !T({ ...a, spikeFrames: [9, 5] }, 21, true) && !T({ ...a, spikeFrames: [5, 5] }, 21, true)
        && !T({ ...a, spikeFrames: [a.frames] }, 21, true) && !T({ ...a, spikeFrames: [-1] }, 21, true) && !T({ ...a, spikeFrames: [1.5] }, 21, true) && !T({ ...a, frames: 0, active: [], spikeFrames: [] }, 21, true) && !T({ ...a, frames: 2.5 }, 21, true) && !T(null, 21, true) && !T({ ...a, spikeFrames: null }, 21, true));
    // cpuActOnPage's two options (stage 8's), on the try-out LOOM 22
    const seen = [], p = await PC.cpuActOnPage({ units: UXY, flights: [{ arm: "plain", kind: "loom", seed: T2.threat }], takeoff: false, keepFrames: false, keyCheck: false, onState: (r, st) => { seen.push({ k: r.k, whole: r.ms.whole, units: CD.unitsString(st.active) }); } });
    const x = p.flights[0];
    ok("cpuActOnPage with takeoff false is dayThreat's flight with the output cut: no takeoff, its N_act and spikes", x.takeoffFrame === null && x.frames === c.frames && eq(x.nAct, c.nAct) && eq(x.spikes, c.spikes));
    ok("onState: once a frame, in order, after the frame's clock is read (its whole time set), with the frame's units (dayThreat's)", seen.length === x.frames && seen.every((s, i) => s.k === i && Number.isFinite(s.whole)) && eq(seen.map((s) => s.units), c.active));
    const q = await PC.cpuActOnPage({ units: UXY, flights: [{ arm: "plain", kind: "loom", seed: T2.threat }], keepFrames: false, keyCheck: false });
    const tf = q.flights[0].takeoffFrame;
    ok("without them, the act is stage 6's: the takeoff on (LOOM 22 jumps); up to the takeoff frame the cut flight's, after it not (the eye has moved), the flight as long", tf !== null && q.flights[0].frames === c.frames
        && eq(q.flights[0].nAct.slice(0, tf + 1), c.nAct.slice(0, tf + 1)) && !eq(q.flights[0].nAct, c.nAct));
    ok("cpuActOnPage refuses a takeoff not true or false and an onState not a function", await athrows(() => PC.cpuActOnPage({ units: UXY, flights: [{ arm: "plain", kind: "loom", seed: 22 }], takeoff: 1, keepFrames: false, keyCheck: false }), /^cpuActOnPage: takeoff -- true or false/)
        && await athrows(() => PC.cpuActOnPage({ units: UXY, flights: [{ arm: "plain", kind: "loom", seed: 22 }], onState: 5, keepFrames: false, keyCheck: false }), /^cpuActOnPage: onState -- a function/));
    const src = read("brain/flyDayCpuPage.mjs");
    ok("cpuActOnPage's defaults are stage 6's: the takeoff CPU_EYE's, no onState", src.includes("takeoff = Cpu.CPU_EYE.takeoff, onState = null }) {") && Cpu.CPU_EYE.takeoff === true && src.includes("spec, takeoff, lead, map, model:"));
}

sec("3. the CPU orient act (flyDayCpuDay.orientActOnCpu) against node's life on the answer key (flyDayCompass.runLife), bit for bit (the try-out lives)");
{
    const keyOf = (seed, arm) => W.keyView(W.landmarksOf(new W.OrientLife().reset(seed).marks, arm)), nodePhi = [];
    const t0 = performance.now(), key = keyOf(T1.orient, "far");
    const life = W.runLife({ seed: T1.orient, fly: W.flyOf("PLASTIC-1", WEIGHTS), view: (P) => key(P), told: false, onTick: (lf, h) => nodePhi.push(h.phi) });
    const steps = [], o = await CD.orientActOnCpu({ weights: WEIGHTS, fly: "PLASTIC-1", lives: [T1.orient], arm: "far", onStep: (lf, h) => steps.push(h.phi) }), x = o.lives[0];
    ok("the try-out life FAR on the CPU: the six fields and every tick's phi are node's on the key, bit for bit, over the 1,500 ticks", SIX.every((f) => Object.is(x[f], life[f])) && bitEq(steps, nodePhi) && steps.length === 1500 && x.ticks === 1500 && x.early === false, secs(t0));
    ok("its record: the act's and the life's eye cpu, the seed, the arm, the fly; a time a tick (ms, draw, and whole = ms + draw)", o.eye === "cpu" && o.arm === "far" && o.fly === "PLASTIC-1" && o.lives.length === 1 && x.eye === "cpu" && x.seed === T1.orient && x.arm === "far" && x.fly === "PLASTIC-1"
        && [x.ms, x.draw, x.whole].every((a) => a.length === 1500 && a.every(Number.isFinite)) && x.whole.every((w, i) => Object.is(w, x.ms[i] + x.draw[i])));
    let c = 0;
    const calls = { n: 0, lands: null }, kv = (lands) => { calls.lands = lands; const k = W.keyView(lands); return (P) => { calls.n++; return k(P); }; }, at = [], p30 = [];
    const o2 = await CD.orientActOnCpu({ weights: WEIGHTS, lives: [T1.orient], ticks: 30, now: () => c++, keyView: kv, onStep: (lf, h) => { at.push(lf.t); p30.push(h.phi); } }), y = o2.lives[0];
    ok("the clock: the ring view and the step timed together (ms), the drawing by itself (draw), read before the tick's pace or yield", eq(y.ms, new Array(30).fill(2)) && eq(y.draw, new Array(30).fill(1)) && eq(y.whole, new Array(30).fill(3)));
    ok("the ring view is keyView's on the life's own landmarks (the arm's), asked once a tick; onStep after each tick, the fly as it stands", eq(calls.lands, W.landmarksOf(new W.OrientLife().reset(T1.orient).marks, "far")) && calls.n === 30 && eq(at, range(1, 30)));
    ok("a cut (ticks 30) ends the life early at 30 ticks, its phi node's first 30", y.ticks === 30 && y.early === true && o2.lives[0].seed === T1.orient && bitEq(p30, nodePhi.slice(0, 30)));
    let m = 0;
    const o3 = await CD.orientActOnCpu({ weights: WEIGHTS, lives: [T1.orient], stop: () => m >= 25, onStep: () => { m++; } });
    ok("stop ends the life early (at 25 ticks here)", o3.lives[0].ticks === 25 && o3.lives[0].early === true);
    let paced = 0;
    const first = [], told = [], o4 = await CD.orientActOnCpu({ weights: WEIGHTS, lives: [T1.orient, T2.orient], ticks: 20, pace: async () => { paced++; }, onLife: (r) => { told.push(r.seed); }, onStep: (lf, h) => { if (lf.t === 1) first.push(h.phi); } });
    ok("two lives in order, each its own; pace once a tick; onLife once a life, after it", o4.lives.length === 2 && eq(o4.lives.map((r) => r.seed), [T1.orient, T2.orient]) && paced === 40 && eq(told, [T1.orient, T2.orient]) && o4.lives.every((r) => r.ticks === 20)
        && first.length === 2 && Object.is(first[0], nodePhi[0]));
    const nearKey = keyOf(T2.orient, "near"), nearPhi = [];
    W.runLife({ seed: T2.orient, fly: W.flyOf("PLASTIC-1", WEIGHTS), view: (P) => nearKey(P), told: false, onTick: (lf, h) => { if (nearPhi.length < 40) nearPhi.push(h.phi); } });
    const np = [], o5 = await CD.orientActOnCpu({ weights: WEIGHTS, lives: [T2.orient], arm: "near", ticks: 40, yieldEach: false, onStep: (lf, h) => np.push(h.phi) });
    ok("the landmarks NEAR (the second try-out life, 40 ticks): node's phi on NEAR's key, bit for bit", bitEq(np, nearPhi) && o5.arm === "near" && o5.lives[0].arm === "near");
    ok("its refusals: no lives, an arm not far or near", await athrows(() => CD.orientActOnCpu({ weights: WEIGHTS, lives: [] }), /^flyDayCpuDay\.orientActOnCpu: lives -- the orient lives' seeds/) && await athrows(() => CD.orientActOnCpu({ weights: WEIGHTS, lives: [T1.orient], arm: "mid" }), /^flyDayCpuDay\.orientActOnCpu: arm mid -- far or near/));
    const src = read("brain/flyDayCpuDay.mjs");
    ok("the ring view is the answer key itself by default (flyDayCompass.keyView), and the tick yields one turn of the event loop unless paced (read in its text)", src.includes("yieldEach = true, keyView = W.keyView } = {}) {") && src.includes("key = keyView(lands)")
        && src.includes("if (pace) await pace(life);") && src.includes("else if (yieldEach) await PC.yieldTurn();") && src.indexOf("ms.push(t.viewMs + t.stepMs)") < src.indexOf("if (pace) await pace(life);"));
}

let DC = null, ND = null, N0 = null;   // section 4's CPU day and node's day (with the threat), section 5's node day without it: the try-out day, for sections 5 to 7
sec("4. the CPU day (flyDayCpuDay.dayOnCpu, in node, no canvases) against node's day (flyDayWhole.dayInNode with the day's threat): the try-out day, intact and lesioned");
{
    const acts = [], t0 = performance.now();
    const dc = await CD.dayOnCpu({ units: UXY, weights: WEIGHTS, kit: KIT, k: KT, seeds: T1, keyCheck: true, onAct: (a) => acts.push(a) });
    const t1 = performance.now(), nd = Wh.dayInNode(KT, { weights: WEIGHTS, kit: KIT, record: true, seeds: T1, full: true, threat: TH21 });
    DC = dc; ND = nd;
    ok("the try-out day ran whole on the CPU: eye cpu, not early, the day's number and seeds, the middle at 1000, no cut, no lesion", dc.eye === "cpu" && dc.early === false && dc.k === KT && eq(dc.seeds, T1) && dc.middleAt === 1000 && dc.ticksCut === null && eq(dc.lesion, Wh.lesionOf({})),
        `the CPU day ${secs(t0)}, node's ${((performance.now() - t1) / 1000).toFixed(1)} s`);
    ok("the clock is node's: whole, the threat in its place with its frames", eq(dc.clock, nd.clock) && Wh.clockOk(dc.clock) && dc.clock[2].ticks === TH21.frames && !dc.clock[2].absent && dc.clock[4].to === 1500 + TH21.frames + dc.clock[1].ticks + dc.clock[3].ticks - 1);
    ok("the morning and the evening: the orient life's six fields and every tick's phi, node's bit for bit", SIX.every((f) => Object.is(dc.orient[f], nd.orient[f])) && bitEq(dc.record.morning.phi, nd.record.morning.phi) && bitEq(dc.record.evening.phi, nd.record.evening.phi)
        && dc.record.morning.phi.length === 1000 && dc.record.evening.phi.length === 500);
    const fo = cardRows({ card: { days: [nd.forage] } }, { lives: [dc.forage] });
    ok("forage: node's day (10.3's C1: every visit's fields bit for bit, the return), its ticks", fo.held && fo.extra.length === 0 && dc.forage.ticks === nd.forage.ticks && dc.forage.visits.length === Fo.DAY_FORAGE.visits);
    ok("the threat: dayThreat's flight (N_act, spikes, the first-spike and takeoff frames, the frames), and the record's (each frame's units, the spike frames)", ["frames", "leadFrames", "nAct", "spikes", "firstSpikeFrame", "takeoffFrame"].every((f) => eq(dc.threat[f], TH21[f]))
        && eq(dc.record.threat, nd.record.threat) && eq(dc.record.threat.active, TH21.active) && eq(dc.record.threat.spikeFrames, TH21.spikeFrames));
    ok("the chase: node's scores and every tick, bit for bit", eq(dc.chase.scores, nd.chase) && eq(dc.chase.trace, nd.chaseTrace) && cardNear({ card: { lives: [{ seed: T1.chase, scores: nd.chase, trace: nd.chaseTrace }] } }, { lives: [dc.chase] }).largest === 0);
    ok("the portrait's record of forage and the chase: node's (forage's smells, the chase's ticks, what it saw, the cells off)", eq(dc.record.forage, nd.record.forage) && eq(dc.record.chase, nd.record.chase) && dc.record.forage.events.length > 0);
    const P = Wh.portraitOf(nd.record);
    ok("the portrait: node's record's hash and segments, its time kept", dc.portrait.hash === P.hash && dc.portrait.segments === P.segments && dc.portrait.strokes === P.strokes.length && Number.isFinite(dc.portrait.ms) && !("picture" in dc));
    ok("the hooks in the day's order: morning, forage, threat, chase, evening, night", eq(acts, ["morning", "forage", "threat", "chase", "evening", "night"]));
    ok("each act's wall time: morning, forage, threat, chase, evening, portrait", eq(Object.keys(dc.actMs).sort(), ["chase", "evening", "forage", "morning", "portrait", "threat"]) && Object.values(dc.actMs).every((t) => Number.isFinite(t) && t >= 0) && dc.actMs.portrait === dc.portrait.ms);
    ok("the CPU eye's own numbers, and the page's key at the stored frames (stage 6's EXACT-PAGE): every stored frame (stage 5's rule) equal, bit for bit", dc.threatCpu.n === 757 && Object.is(dc.threatCpu.maxOff, CPU.maxOff) && dc.threatCpu.margin === 0.02
        && Number.isFinite(dc.threatCpu.setupMs) && Number.isFinite(dc.threatCpu.keySeconds) && eq(dc.threat.stored.map((s) => s.k), AG.storedFramesOf(dc.threat)) && dc.threat.stored.length >= 10 && dc.threat.stored.every((s) => s.key && s.key.equal === true));
    ok("the orient life's ticks are timed in the day as alone (ms, draw, whole a tick)", [dc.orient.ms, dc.orient.draw, dc.orient.whole].every((a) => a.length === 1500 && a.every(Number.isFinite)) && dc.threat.ms.length === dc.threat.frames && dc.threat.ms.every((m) => Number.isFinite(m.whole)));
    // the lesioned try-out day, its middle at tick 20 of an orient life cut at 40 (1k's day, in node)
    const les = { chase: L.CHASE_CLASSES["left eye"].slice(), forage: L.forageClassesOf(KIT.circuit).PPL1.slice(), gfCut: true }, la = [];
    const dl = await CD.dayOnCpu({ units: UXY, weights: WEIGHTS, kit: KIT, k: KT, seeds: T1, lesion: les, middleAt: 20, ticks: 40, keyCheck: false, onAct: (a) => la.push(a) });
    const thl = await CD.dayThreat(T1.threat, { ...ENV, takeoff: false }), nl = Wh.dayInNode(KT, { weights: WEIGHTS, kit: KIT, record: true, seeds: T1, lesion: les, middleAt: 20, full: true, threat: thl });
    ok("the lesioned day (the left eye's LC10a, PPL1, the Giant Fiber's output): the lesion as named; a cut is not a stop, so it is not early and has its portrait", eq(dl.lesion, Wh.lesionOf(les)) && eq(dl.record.lesion, Wh.lesionOf(les)) && dl.early === false && !!dl.portrait && dl.ticksCut === 40 && dl.middleAt === 20
        && eq(la, ["morning", "forage", "threat", "chase", "evening", "night"]));
    ok("its morning, forage, threat and chase on the clock are node's lesioned day's, the evening 20 ticks of the cut", eq(dl.clock.slice(0, 4), nl.clock.slice(0, 4)) && dl.clock[4].ticks === 20 && Wh.clockOk(dl.clock));
    ok("forage on PPL1's silenced teachers and the chase on the silenced left eye: node's, bit for bit, and so their records (the cells off among them)", cardRows({ card: { days: [nl.forage] } }, { lives: [dl.forage] }).held && eq(dl.chase.scores, nl.chase) && eq(dl.chase.trace, nl.chaseTrace)
        && eq(dl.record.forage, nl.record.forage) && eq(dl.record.chase, nl.record.chase) && dl.record.chase.off.length > 0);
    ok("the Giant Fiber's output cut: no takeoff, the flight to its end, its N_act and spikes node's", dl.threat.takeoffFrame === null && dl.threat.frames === thl.frames && eq(dl.threat.nAct, thl.nAct) && eq(dl.threat.spikes, thl.spikes) && dl.threat.spikes.length > 0 && eq(dl.record.threat, nl.record.threat));
    ok("the orient life: its 20 morning and 20 evening ticks' phi, node's bit for bit", bitEq(dl.record.morning.phi, nl.record.morning.phi) && bitEq(dl.record.evening.phi, nl.record.evening.phi.slice(0, 20)) && dl.record.evening.phi.length === 20);
    ok("the comparison can tell: the lesions move forage and the chase on this day", !eq(nl.chase, nd.chase) && !eq(nl.forage.visits, nd.forage.visits));
    const sa = [], ds = await CD.dayOnCpu({ units: UXY, weights: WEIGHTS, kit: KIT, k: KT, seeds: T1, stop: () => true, onAct: (a) => sa.push(a) });
    ok("a stop before the middle: early, no act run, no clock, no portrait", ds.early === true && ds.clock.length === 0 && !ds.portrait && eq(sa, ["evening"]) && !("forage" in ds) && eq(ds.actMs, {}));
    const M9 = await import("../../brain/flyMeal.mjs"), sugar = M9.circuitOf(JSON.parse(fs.readFileSync(new URL("../../" + M9.MEAL.file, import.meta.url), "utf8")));
    const sb = [], db = await CD.dayOnCpu({ units: UXY, weights: WEIGHTS, kit: { ...KIT, meal: sugar }, k: KT, seeds: T1, middleAt: 20, ticks: 40, keyCheck: false, stop: () => sb.includes("forage"), onAct: (a) => sb.push(a) });
    ok("with the sugar circuit (stage 19d) the day says what it ate, a landing at a time, and its forage act is the one without; a day without the circuit says nothing of a meal", !!db.meal && db.meal.ate > 0 && db.meal.meals.length === db.forage.visits.filter((v) => v.go && !v.bad).length && eq(db.forage.visits, dc.forage.visits) && !("meal" in dc), JSON.stringify(db.meal || null).slice(0, 160));
    ok("a stop asked after forage: the threat (which takes no stop) ends, then the day halts before the chase: early, no chase, no portrait", db.early === true && eq(sb, ["morning", "forage", "threat", "evening"]) && !("chase" in db) && !db.portrait && !!db.threat && db.clock.length === 4);
    // the middle's place in the morning: the orient act paces each tick before its hook (pace, then onStep), so the paces counted until the morning act ends are the morning's ticks
    let paced = 0, atMorning = null; const dp = await CD.dayOnCpu({ units: UXY, weights: WEIGHTS, kit: KIT, k: KT, seeds: T1, middleAt: 20, ticks: 40, keyCheck: false, pace: async () => { if (atMorning === null) paced++; }, onAct: (a) => { if (a === "morning") atMorning = paced; } });
    ok("the middle runs at the morning's last tick, as dayOnCard's: forage, the threat and the chase start after the orient life's tick 20, not before it or after tick 21", atMorning === 20 && dp.early === false && dp.clock.length === 5);
    ok("its refusals: no units, no kit or one without its circuit", await athrows(() => CD.dayOnCpu({ units: [], weights: WEIGHTS, kit: KIT, k: KT, seeds: T1 }), /^flyDayCpuDay\.dayOnCpu: units -- the LPLC2 units/)
        && await athrows(() => CD.dayOnCpu({ units: UXY, weights: WEIGHTS, kit: null, k: KT, seeds: T1 }), /^flyDayCpuDay\.dayOnCpu: kit -- flyDayForage's kit/) && await athrows(() => CD.dayOnCpu({ units: UXY, weights: WEIGHTS, kit: {}, k: KT, seeds: T1 }), /^flyDayCpuDay\.dayOnCpu: kit -- flyDayForage's kit/));
    ok("a day with no seeds given is daySeeds(k)'s: day 100 is refused before anything runs", await athrows(() => CD.dayOnCpu({ units: UXY, weights: WEIGHTS, kit: KIT, k: KT, keyCheck: false }), /a day is 0\.\.99/));
}

sec("5. flyDayWhole.dayInNode's threat option: absent, the day is stage 4b's; given, it is put in its place (the try-out day)");
{
    const t0 = performance.now(), n0 = Wh.dayInNode(KT, { weights: WEIGHTS, kit: KIT, record: true, seeds: T1, full: true });
    N0 = n0;
    ok("without the threat: the orient life, forage and the chase are the day's with it, bit for bit; the threat absent on the clock and in the record", SIX.every((f) => Object.is(n0.orient[f], ND.orient[f])) && eq(n0.forage, ND.forage) && eq(n0.chase, ND.chase) && eq(n0.chaseTrace, ND.chaseTrace)
        && bitEq(n0.record.morning.phi, ND.record.morning.phi) && bitEq(n0.record.evening.phi, ND.record.evening.phi) && n0.clock[2].absent === true && n0.clock[2].ticks === 0 && n0.record.threat === null && !("threat" in n0), secs(t0));
    ok("with it, the clock is 4b's with the threat's frames in the absent one's place and the chase and the evening moved by as many ticks (flyDayStage8Agg.clockWithThreat)", eq(AG.clockWithThreat(n0.clock, TH21.frames), ND.clock) && Wh.clockOk(ND.clock)
        && ND.clock[3].from === n0.clock[3].from + TH21.frames && ND.clock[4].from === n0.clock[4].from + TH21.frames && ND.threat === TH21);
    ok("the record keeps the threat's frames, units and spike frames (copies)", eq(ND.record.threat, { frames: TH21.frames, active: TH21.active, spikeFrames: TH21.spikeFrames }) && ND.record.threat.active !== TH21.active);
    ok("its refusals, before the life runs: a threat on another seed, with the other takeoff (the output cut asked)", throws(() => Wh.dayInNode(KT, { weights: WEIGHTS, kit: KIT, seeds: T1, threat: { ...TH21, seed: 99 } }), /threat is not its LOOM at seed 21 with the takeoff on/)
        && throws(() => Wh.dayInNode(KT, { weights: WEIGHTS, kit: KIT, seeds: T1, lesion: { gfCut: true }, threat: TH21 }), /with the takeoff cut/) && throws(() => Wh.dayInNode(KT, { weights: WEIGHTS, kit: KIT, seeds: T1, threat: { ...TH21, active: [] } }), /threat is not its LOOM/));
}

let FJ0 = null, DJ0 = null;   // section 6's flight and day jobs, for section 7's scripted node file
sec("6. the node runner (tools/flyDayCpuDayRun.mjs): its arguments, its jobs and its file (the try-out day and LOOM 21)");
{
    const A = RUN.argsOf;
    ok("its arguments: exactly one of --registered and --tryout, an --out, workers a whole number; nothing unknown", A(["--out", "x", "--tryout"]).ok && A(["--out", "x", "--tryout"]).tryout === true && A(["--out", "x", "--registered", "--workers", "2"]).workers === 2 && A(["--out", "x", "--registered"]).tryout === false
        && !A(["--out", "x"]).ok && !A(["--out", "x", "--tryout", "--registered"]).ok && !A(["--tryout"]).ok && !A(["--out", "--tryout"]).ok && !A(["--out", "x", "--tryout", "--workers", "0"]).ok && !A(["--out", "x", "--tryout", "--workers", "1.5"]).ok
        && !A(["--out", "x", "--tryout", "--fast"]).ok && A(["--out", "x", "--tryout"]).workers >= 1);
    const jobs = RUN.jobsOf(true), res = jobs.map((j) => (j.kind === "flight" ? { kind: "flight", seed: j.seed } : { kind: "day", k: j.k }));
    ok("assemble: the flights and the days in the jobs' order; a doubled, a missing or an extra result is refused", eq(RUN.assemble(jobs, [...res].reverse()), { flights: res.slice(0, 2), days: res.slice(2) }) && throws(() => RUN.assemble(jobs, [...res, res[3]]), /day\/1 came back twice/)
        && throws(() => RUN.assemble(jobs, res.slice(1)), /flight\/21 came back missing/) && throws(() => RUN.assemble(jobs.slice(1), res), /no job asked for/));
    ok("shaOf: each file's sha256", eq(RUN.shaOf(["a", "b"], (rel) => Buffer.from(rel === "a" ? "x" : "")), { a: createHash("sha256").update("x").digest("hex"), b: createHash("sha256").update("").digest("hex") }));
    const C = RUN.chainOf();
    ok("a worker's chain: the eye's 757 cells, the MOSAIC bridge, the CPU eye, the 57 right-side units, PLASTIC draw 1's weights and the forage kit", C.cpu.n === 757 && Object.is(C.cpu.maxOff, CPU.maxOff) && eq(C.units, UXY) && eq(Array.from(C.weights), Array.from(WEIGHTS)) && eq(C.map, MAP)
        && C.kit.circuit.nk === KIT.circuit.nk && eq(C.kit.teach, KIT.teach));
    const t0 = performance.now(), fj = await RUN.runFlightJob({ seed: T1.threat }, ENV, selfKey);
    FJ0 = fj;
    ok("a flight job: dayThreat's record with the key's count (the try-out LOOM 21)", fj.kind === "flight" && fj.seed === 21 && ["takeoff", "leadFrames", "frames", "spikes", "nAct", "firstSpikeFrame", "takeoffFrame", "d1", "active", "spikeFrames"].every((f) => eq(fj[f], TH21[f]))
        && eq(fj.exact, { frames: TH21.frames, differ: [] }), secs(t0));
    const t1 = performance.now(), dj = await RUN.runDayJob({ k: KT, seeds: T1, full: true }, ENV2());
    DJ0 = dj;
    ok("a day job (the try-out day, in full): node's day with its threat, as the file keeps it", dj.kind === "day" && dj.k === KT && eq(dj.seeds, T1) && eq(dj.clock, ND.clock) && eq(dj.orient, Object.fromEntries(SIX.map((f) => [f, ND.orient[f]])))
        && eq(dj.forage, { g: Fo.goOf(ND.forage), flowers: Fo.flowersOf(ND.forage), bad: ND.forage.bad, ret: ND.forage.ret, ticks: ND.forage.ticks }) && eq(dj.chase, Object.fromEntries(SEVEN.map((f) => [f, ND.chase[f]])))
        && eq(dj.portrait, { hash: Wh.portraitOf(ND.record).hash, segments: Wh.portraitOf(ND.record).segments }) && eq(dj.threat, Object.fromEntries(["seed", "takeoff", "leadFrames", "frames", "spikes", "nAct", "firstSpikeFrame", "takeoffFrame", "d1", "active", "spikeFrames"].map((f) => [f, TH21[f]]))), secs(t1));
    ok("its full acts: every tick's phi, the forage day, the chase's scores and every tick", !!dj.full && bitEq(dj.full.phi.morning, ND.record.morning.phi) && bitEq(dj.full.phi.evening, ND.record.evening.phi) && eq(dj.full.forage, ND.forage)
        && eq(dj.full.chase, { seed: T1.chase, scores: ND.chase, trace: ND.chaseTrace }));
    ok("the reader takes them as the node file's: a flight and a day as the files' checks want", AG.nodeIntegrity({ round: "fly-day-stage8", section: 16, path: "node", tryout: false, modules: RUN.shaOf(RUN.MODULES), key4b: { path: U.files.key4b, sha256: "ab".repeat(32) }, fullDays: range(0, 9), nUnits: 57,
        flights: range(11, 20).map((seed) => ({ ...clone(fj), seed })), days: range(0, 99).map((k) => { const d = clone(dj); d.k = k; d.seeds = Wh.daySeeds(k); d.threat.seed = d.seeds.threat; if (k >= 10) delete d.full; return d; }) }).ok);
    const src = read("tools/flyDayCpuDayRun.mjs");
    ok("without full, a day job carries no full acts (read in its text); the full days are 16.2's", src.includes("...(full ? { full: { phi: { morning: d.record.morning.phi.slice(), evening: d.record.evening.phi.slice() }, forage: d.forage, chase: { seed: d.seeds.chase, scores: d.chase, trace: d.chaseTrace } } } : {})")
        && src.includes("full: CD.CPU_DAY.fullDays.includes(k)"));
    ok("a day's threat is run with the takeoff on, without the key; a flight's with the key at every frame (keyValuesFor), read in its text", src.includes("th = await CD.dayThreat(s.threat, { takeoff: true, eye: C.eye, units: C.units, map: C.map, cpu: C.cpu });")
        && src.includes("keyOf = (scene, P) => Cpu.keyValuesFor(scene, P, C.eye)") && src.includes("const t = await CD.dayThreat(seed, { takeoff: true, eye: C.eye, units: C.units, map: C.map, cpu: C.cpu, keyOf });"));
    ok("the worker's last word counts its results, the parent waits for each worker's close and refuses a short count", src.includes('process.send({ kind: "done", w, n }, () => process.disconnect());') && src.includes('ch.on("close", (code) => (code === 0 && done && done.n === got.length ? resolve(got)'));
    ok("the file: stage 8's node round, section 16, its registration, the modules' and stage 4b's key file's sha256s, the full days (read in its text)", src.includes('round: "fly-day-stage8", section: CD.CPU_DAY.section, registration: CD.REGISTRATION, path: "node", tryout, modules, key4b,')
        && src.includes("key4b = { path: CD.CPU_DAY.files.key4b, sha256: shaOf([CD.CPU_DAY.files.key4b])[CD.CPU_DAY.files.key4b] }") && src.includes("fullDays: tryout ? [0, 1] : CD.CPU_DAY.fullDays"));
    const cli = spawnSync(process.execPath, [path.join(ENG, "tools/flyDayCpuDayRun.mjs"), "--tryout"], { cwd: ENG, encoding: "utf8", timeout: 60000 });
    ok("the command refuses a run with no --out (exit 2, the usage; asked as a try-out, so no refusal broken can start the registered run)", cli.status === 2 && /usage: node tools\/flyDayCpuDayRun\.mjs --out <json path> --registered \| --tryout/.test(cli.stderr));
    ok("the command's main refuses by argsOf before it builds anything", src.indexOf('if (!A.ok) { console.error("usage:') > src.indexOf("const A = argsOf(a);") && src.indexOf('if (!A.ok) { console.error("usage:') < src.indexOf("const { out, tryout, workers } = A"));
}
function ENV2() { return { ...ENV, weights: WEIGHTS, kit: KIT }; }

sec("7. the reader (tools/flyDayStage8Agg.mjs) on scripted files: every row, every branch of the verdict, the files' checks");
{
    // scripted files made of section 4's CPU day (the page's) and section 6's jobs (node's), relabelled as the registered days; the page's times scripted (4 ms a tick, 6 ms a frame)
    const FJ = clone(FJ0), DJ = clone(DJ0), DCC = clone(DC), CLOCK4B = clone(N0.clock), SHA = "ab".repeat(32);
    const timed = (d) => { d.orient.ms = new Array(1500).fill(3); d.orient.draw = new Array(1500).fill(1); d.orient.whole = new Array(1500).fill(4); d.threat.ms.forEach((m) => { m.whole = 6; }); return d; };
    const mkNode = () => ({ round: "fly-day-stage8", section: 16, registration: CD.REGISTRATION, path: "node", tryout: false, modules: RUN.shaOf(RUN.MODULES), key4b: { path: U.files.key4b, sha256: SHA }, files: {},
        weights: Array.from(WEIGHTS), nUnits: 57, fullDays: range(0, 9), flights: range(11, 20).map((seed) => ({ ...clone(FJ), seed })),
        days: range(0, 99).map((k) => { const d = clone(DJ); d.k = k; d.seeds = Wh.daySeeds(k); d.threat.seed = d.seeds.threat; if (k >= 10) delete d.full; return d; }), workers: 4, seconds: 12.5 });
    const mkPage = () => ({ round: "fly-day-stage8", section: 16, registration: CD.REGISTRATION, path: "page", tryout: false, device: null, browser: { userAgent: "UA-8", cores: 4, gpu: false },
        machine: { cores: 4, load: { before: [0.1, 0.2, 0.3], after: [0.9, 0.5, 0.4] } }, nUnits: 57, weights: Array.from(WEIGHTS), middleAt: 1000, ticksCut: null,
        days: range(0, 9).map((k) => { const d = timed(clone(DCC)); d.k = k; d.seeds = Wh.daySeeds(k); d.threat.seed = d.seeds.threat; return d; }), pageErrors: [] });
    const mkKey = () => ({ days: range(0, 99).map((k) => ({ kind: "day", k, seeds: Wh.daySeeds(k), clock: clone(CLOCK4B), orient: clone(DJ.orient), forage: clone(DJ.forage), chase: clone(DJ.chase) })) });
    const R = (fn = null, gn = null, o = {}) => { const a = mkNode(), b = mkPage(), k = mkKey(); if (fn) fn(a, k); if (gn) gn(b); return AG.readStage8({ node: a, page: b, key4b: k, key4bSha: o.sha || SHA, ...(o.extra || {}) }); };
    const line = (r, re) => r.lines.some((l) => re.test(l));
    const node = mkNode(), page = mkPage();
    ok("the scripted files pass the files' checks", AG.nodeIntegrity(node).ok && AG.pageIntegrity(page).ok, [...AG.nodeIntegrity(node).bad, ...AG.pageIntegrity(page).bad].slice(0, 2).join(" | "));
    const R0 = R();
    ok("on them every row holds, and the verdict is SUPPORTED", R0.verdict === "SUPPORTED" && ["nodeDay", "gf", "exact", "same", "orient", "d3"].every((r) => R0.rows[r].held), R0.lines.filter((l) => /MISSES|MISS /.test(l)).join(" | ").slice(0, 300));
    const L0 = R0.lines.join("\n");
    ok("the reading's lines: the files' checks, the six rows held, the verdict, then the reported lines", /^\[flyDayStage8Agg\] stage 8 \(section 16\)/.test(R0.lines[0]) && ["THE RUN FILES:", "NODE-DAY (integrity) HOLDS", "GF (integrity) HOLDS: node's re-run of the Giant Fiber on each page day's N_act gives its spikes on 10 of 10",
        "EXACT-DAY HOLDS", "SAME-DAY HOLDS", "on 10 of 10 days", "ORIENT HOLDS: on 10 of 10 days. out bit-equal on 10", "D3-DAY HOLDS: the morning's and evening's whole ticks: median 4.00 ms (bound 10), p95 4.00 ms (bound 20), over 15000 ticks;", "VERDICT: SUPPORTED", "REPORTED:"].every((s) => L0.includes(s))
        && R0.lines.filter((l) => /^ {2}day \d: the clock /.test(l)).length === 10 && L0.includes(`the CPU eye against the answer key at every frame of the ten flights: ${10 * FJ.frames} frames compared, 0 differ`)
        && /the page run's machine: 4 cores; the load average \[0\.1,0\.2,0\.3\] before and \[0\.9,0\.5,0\.4\] after; UA-8/.test(L0) && L0.includes("D1 on node's 100 threats: 100 true") && L0.includes("the node run 12.5 s on 4 workers")
        && L0.includes("each act's time (s) and share of the day's, summed over the 10 days: morning") && L0.includes("the same hash"));
    // the files' checks: each part named, the parts that do not refuse shown
    const nb = (fn) => { const x = mkNode(); fn(x); return AG.nodeIntegrity(x); }, pb = (fn) => { const x = mkPage(); fn(x); return AG.pageIntegrity(x); }, has = (r, re) => !r.ok && r.bad.some((s) => re.test(s));
    const parts = (name, list) => { const bad = list.filter(([, r]) => !r).map(([what]) => what); ok(name, bad.length === 0, bad.join(", ")); };
    parts("the node file refused: a try-out, another round or section, a module's hash missing, no key file recorded or another, other full days, other units", [
        ["a try-out", has(nb((x) => { x.tryout = true; }), /a TRYOUT node file/)], ["another round", has(nb((x) => { x.round = "fly-day-stage6"; }), /not stage 8's node run/)], ["another section", has(nb((x) => { x.section = 14; }), /not stage 8's node run/)],
        ["a module's hash", has(nb((x) => { delete x.modules[RUN.MODULES[2]]; }), /sha256s/)], ["no key file", has(nb((x) => { delete x.key4b; }), /stage 4b's key file/)], ["another key file", has(nb((x) => { x.key4b.path = "brain/x.json"; }), /stage 4b's key file/)],
        ["other full days", has(nb((x) => { x.fullDays = [0, 1]; }), /full days/)], ["other units", has(nb((x) => { x.nUnits = 56; }), /stage 1's 57/)]]);
    parts("the node file refused: the flights out of order or short, a flight without its key's count, with the takeoff cut, with an N_act out of range, without D1", [
        ["out of order", has(nb((x) => { [x.flights[0], x.flights[1]] = [x.flights[1], x.flights[0]]; }), /ten LOOMs/)], ["short", has(nb((x) => { x.flights.pop(); }), /ten LOOMs.*9 flights/)], ["no key count", has(nb((x) => { delete x.flights[4].exact; }), /ten LOOMs/)],
        ["takeoff cut", has(nb((x) => { x.flights[5].takeoff = false; }), /ten LOOMs/)], ["N_act 58", has(nb((x) => { x.flights[6].nAct[3] = 58; }), /ten LOOMs/)], ["no D1", has(nb((x) => { x.flights[7].d1 = null; }), /ten LOOMs/)], ["a short units' string", has(nb((x) => { x.flights[8].active[0] = "0"; }), /ten LOOMs/)]]);
    parts("the node file refused: a day short or out of order, its threat out of its place, a day 0 to 9 without its full acts, a later day with them, a threat on another seed, a units' string broken, no portrait, a short phi, a forage string short, a clock not whole, other seeds", [
        ["short", has(nb((x) => { x.days.pop(); }), /0 to 99.*99 days/)], ["out of order", has(nb((x) => { [x.days[3], x.days[4]] = [x.days[4], x.days[3]]; }), /0 to 99/)], ["threat absent", has(nb((x) => { x.days[5].clock[2].absent = true; }), /0 to 99/)],
        ["no full", has(nb((x) => { delete x.days[6].full; }), /0 to 99/)], ["full on day 12", has(nb((x) => { x.days[12].full = clone(x.days[0].full); }), /0 to 99/)], ["threat seed", has(nb((x) => { x.days[7].threat.seed = 99; }), /0 to 99/)],
        ["a short units' string", has(nb((x) => { x.days[8].threat.active[3] = "01"; }), /0 to 99/)], ["a units' string not 0/1", has(nb((x) => { x.days[8].threat.active[4] = "2".repeat(57); }), /0 to 99/)], ["no portrait", has(nb((x) => { delete x.days[9].portrait; }), /0 to 99/)], ["short phi", has(nb((x) => { x.days[2].full.phi.evening.pop(); }), /0 to 99/)],
        ["forage string", has(nb((x) => { x.days[1].forage.g = x.days[1].forage.g.slice(1); }), /0 to 99/)], ["the clock's threat not its frames", has(nb((x) => { const d = x.days[40]; d.clock = clockOf(d.clock.map((c, i) => c.ticks + (i === 2 ? 1 : i === 4 ? -1 : 0))); }), /0 to 99/)], ["a clock not whole", has(nb((x) => { x.days[43].clock[3].from += 1; }), /0 to 99/)], ["seeds", has(nb((x) => { x.days[41].seeds = Wh.daySeeds(42); }), /0 to 99/)]]);
    parts("the page file refused: a try-out, another round, a device asked for, page errors or none recorded, other units, another middle, a cut", [
        ["a try-out", has(pb((x) => { x.tryout = true; }), /a TRYOUT page file/)], ["another round", has(pb((x) => { x.round = "fly-day-stage6"; }), /not stage 8's page run/)], ["a device", has(pb((x) => { x.device = "webgpu"; }), /asked for a device/)],
        ["page errors", has(pb((x) => { x.pageErrors = ["boom"]; }), /reported errors/)], ["no errors list", has(pb((x) => { delete x.pageErrors; }), /reported errors/)], ["other units", has(pb((x) => { x.nUnits = 56; }), /units, middle or cut/)],
        ["another middle", has(pb((x) => { x.middleAt = 20; }), /units, middle or cut/)], ["a cut", has(pb((x) => { x.ticksCut = 40; }), /units, middle or cut/)]]);
    parts("the page file refused: a day short or out of order, on the card, stopped, lesioned, a tick's or a frame's time missing, a stored frame missing or with no key, the CPU eye's times missing, a short morning, the record's threat another, no portrait, the threat on another seed, other seeds", [
        ["short", has(pb((x) => { x.days.pop(); }), /page days 0 to 9.*9 days/)], ["out of order", has(pb((x) => { [x.days[0], x.days[1]] = [x.days[1], x.days[0]]; }), /page days/)], ["on the card", has(pb((x) => { x.days[2].eye = "card"; }), /page days/)],
        ["stopped", has(pb((x) => { x.days[3].early = true; }), /page days/)], ["output cut", has(pb((x) => { x.days[4].lesion.gfCut = true; }), /page days/)], ["chase lesion", has(pb((x) => { x.days[4].lesion.chase = [3]; }), /page days/)],
        ["forage lesion", has(pb((x) => { x.days[4].lesion.forage = [3]; }), /page days/)], ["a tick's time", has(pb((x) => { x.days[5].orient.whole.pop(); }), /page days/)], ["a frame's time", has(pb((x) => { x.days[5].threat.ms.pop(); }), /page days/)],
        ["a stored frame", has(pb((x) => { x.days[6].threat.stored.pop(); }), /page days/)], ["a stored frame's key", has(pb((x) => { delete x.days[6].threat.stored[0].key; }), /page days/)], ["the key's time", has(pb((x) => { x.days[7].threatCpu.keySeconds = null; }), /page days/)],
        ["a short morning", has(pb((x) => { x.days[8].record.morning.phi.pop(); }), /page days/)], ["the record's threat", has(pb((x) => { x.days[9].record.threat.frames -= 1; }), /page days/)], ["no portrait", has(pb((x) => { delete x.days[0].portrait; }), /page days/)],
        ["the threat's seed", has(pb((x) => { x.days[1].threat.seed = 99; }), /page days/)], ["other seeds", has(pb((x) => { x.days[2].seeds = Wh.daySeeds(3); }), /page days/)]]);
    { const r = AG.readStage8({ node: { ...mkNode(), tryout: true }, page: mkPage(), key4b: mkKey(), key4bSha: SHA });
        ok("a file that fails its checks: nothing is weighed, no row read", r.verdict === "NOT WEIGHED" && r.rows === null && line(r, /^ {2}MISS {3}a TRYOUT node file/) && line(r, /^VERDICT: NOT WEIGHED \(a run file is not the registered run\)$/) && !line(r, /^NODE-DAY/)); }
    // NODE-DAY (integrity)
    { const r = R(null, null, { sha: "cd".repeat(32) }); ok("NODE-DAY misses when stage 4b's key file is not the one the node run recorded (its sha256): nothing is weighed", r.verdict === "NOT WEIGHED" && !r.rows.nodeDay.held && r.rows.nodeDay.keyFile === false && line(r, /^NODE-DAY \(integrity\) MISSES: node's 100 days against stage 4b's key file, the threat in its place: stage 4b's key file is not the one the node run recorded \(cdcdcdcdcdcd against abababababab\)/) && line(r, /^VERDICT: NOT WEIGHED \(an integrity row missed\)$/)); }
    { const r = R((a) => { a.days[50].orient.home = bump(a.days[50].orient.home); }); ok("NODE-DAY misses on one ulp of one day's orient field (day 50's home), and on nothing else there", r.verdict === "NOT WEIGHED" && eq(r.rows.nodeDay.miss, ["day 50: the orient life's home"])); }
    { const r = R((a) => { a.days[60].forage.bad += 1; const g = a.days[61].forage.g; a.days[61].forage.g = (g[0] === "x" ? "y" : "x") + g.slice(1); a.days[70].chase.sumAbsE = bump(a.days[70].chase.sumAbsE); });
        ok("NODE-DAY misses on forage's bad flower, forage's decisions and the chase's sumAbsE, each where it is", r.verdict === "NOT WEIGHED" && eq(r.rows.nodeDay.miss, ["day 60: forage's bad", "day 61: forage's g", "day 70: the chase's sumAbsE"])); }
    { const r = R((a) => { const d = a.days[80]; d.clock = clockOf(d.clock.map((c, i) => c.ticks + (i === 3 ? 1 : i === 4 ? -1 : 0))); });
        ok("NODE-DAY misses on a clock that is not 4b's with the threat in its place", r.verdict === "NOT WEIGHED" && r.rows.nodeDay.miss.length === 1 && /^day 80: the clock is not 4b's with the threat's \d+ frames in its place$/.test(r.rows.nodeDay.miss[0])); }
    { const r = R((a) => { const t = a.days[90].threat, f = t.nAct.findIndex((v) => v < 57); t.nAct[f] += 1; }); ok("NODE-DAY misses on a day whose threat is not its seed's flight", r.verdict === "NOT WEIGHED" && eq(r.rows.nodeDay.miss, ["day 90: its threat is not its seed's flight (seed 11)"])); }
    { const r = R((a, k) => { k.days.pop(); k.days[33].seeds = Wh.daySeeds(34); }); ok("NODE-DAY misses on a day the key file lacks and on a day whose seeds are not the key's", r.verdict === "NOT WEIGHED" && eq(r.rows.nodeDay.miss, ["day 33: the seeds", "day 99: not in stage 4b's key file"])); }
    // GF (integrity)
    { const r = R(null, (b) => { b.days[4].threat.spikes = b.days[4].threat.spikes.slice(1); }); ok("GF misses when one page day's spikes are not node's re-run on its N_act: nothing is weighed", r.verdict === "NOT WEIGHED" && !r.rows.gf.held && eq(r.rows.gf.differ, [4]) && line(r, /^GF \(integrity\) MISSES: .* on 9 of 10 \(they differ on days 4\)$/)); }
    // GF's scale is the page's own unit count. An error of one unit cannot be seen: the re-run's spikes are the same with 56, 57 or 58 units on both try-out flights and on every single rise to 1 .. 57 units
    // (its input is the count times its rise, and its spike times fall on the same 0.5 ms sub-steps). An error of a factor can: flight 21 spikes 5 times with 57 units, once with 114, 20 times with 28
    ok("GF re-runs the Giant Fiber at the page's own unit count: on flight 21 it holds with 57 units and misses with 114 or with 28", AG.gfRow({ nUnits: 57, days: [{ k: 0, threat: FJ0 }] }).held
        && !AG.gfRow({ nUnits: 114, days: [{ k: 0, threat: FJ0 }] }).held && !AG.gfRow({ nUnits: 28, days: [{ k: 0, threat: FJ0 }] }).held);
    // EXACT-DAY
    { const r = R((a) => { a.flights[3].exact.differ.push({ k: 70, cells: 3, max: 1e-3, first: 5 }); }); ok("EXACT-DAY misses on one frame of one flight that differs from the key, and the verdict is NOT SUPPORTED", r.verdict === "NOT SUPPORTED" && !r.rows.exact.held && r.rows.exact.per[3].differ === 1 && line(r, /^EXACT-DAY MISSES: .*, 1 differ$/) && r.rows.same.held && r.rows.orient.held && r.rows.d3.held); }
    { const r = R((a) => { a.flights[7].exact.frames -= 1; }); ok("EXACT-DAY misses when a flight was not compared at every frame", r.verdict === "NOT SUPPORTED" && !r.rows.exact.held && r.rows.exact.per[7].whole === false && line(r, /a flight was not compared at every frame/)); }
    // SAME-DAY
    { const r = R(null, (b) => { b.days[3].forage.visits[2].tick += 1; }); ok("SAME-DAY misses on one forage visit's decision tick (10.3's C1), and the verdict is NOT SUPPORTED", r.verdict === "NOT SUPPORTED" && !r.rows.same.held && r.rows.same.days.filter((x) => !x.held).length === 1 && r.rows.same.days[3].forage === false && line(r, /^SAME-DAY MISSES: .*day 3 \(forage\)$/)); }
    { const r = R(null, (b) => { b.days[4].chase.trace.x[100] += 1e-6; }); ok("SAME-DAY misses on the chase beyond C1′'s 1e-9 (one tick's x by 1e-6)", r.verdict === "NOT SUPPORTED" && r.rows.same.days[4].chase === false && line(r, /day 4 \(the chase\)/) && r.rows.same.days[4].chaseLargest > 9e-7); }
    { const r = R(null, (b) => { b.days[4].chase.trace.x[100] += 5e-10; }); ok("the chase within C1′'s 1e-9 (one tick's x by 5e-10) holds, its largest difference reported", r.verdict === "SUPPORTED" && r.rows.same.days[4].chase === true && Math.abs(r.rows.same.days[4].chaseLargest - 5e-10) < 1e-12); }
    { const r = R(null, (b) => { const t = b.days[5].threat; t.nAct[0] += 1; t.spikes = X.rerunGf(t, 57).spikes; });
        ok("SAME-DAY misses on one frame's N_act (the Giant Fiber re-run still the page's), and the verdict is NOT SUPPORTED", r.rows.gf.held && r.verdict === "NOT SUPPORTED" && r.rows.same.days[5].threat === false && r.rows.same.days[5].threatMiss.includes("nAct") && line(r, /day 5 \(the threat's nAct/)); }
    { const r = R(null, (b) => { const d = b.days[6]; d.clock = clockOf(d.clock.map((c, i) => c.ticks + (i === 1 ? 1 : i === 4 ? -1 : 0))); });
        ok("SAME-DAY misses on a clock that is not node's (forage a tick longer, the evening a tick shorter)", r.verdict === "NOT SUPPORTED" && r.rows.same.days[6].clock === false && line(r, /day 6 \(the clock\)/)); }
    // ORIENT
    { const r = R(null, (b) => { b.days[2].orient.out = bump(b.days[2].orient.out); });
        ok("ORIENT misses when out differs by one ulp (read as written: bit for bit), though within 1e-9 by its difference; the verdict is NOT SUPPORTED", r.verdict === "NOT SUPPORTED" && !r.rows.orient.held && r.rows.orient.days[2].outEqual === false && r.rows.orient.days[2].outWithin === true
            && r.rows.orient.days[2].five && r.rows.orient.days[2].phiHeld && line(r, /^ORIENT MISSES: on 9 of 10 days\. out bit-equal on 9;/) && line(r, /out within 1e-9 by its difference on 10 of 10 days/)); }
    { const r = R(null, (b) => { b.days[7].record.evening.phi[100] += 2e-9; });
        ok("ORIENT misses on one tick's phi 2e-9 from node's: the first tick past 1e-9 (1,101) and the largest angle reported", r.verdict === "NOT SUPPORTED" && r.rows.orient.days[7].phiHeld === false && r.rows.orient.days[7].phi.over9 === 1101 && r.rows.orient.days[7].phi.over6 === null
            && Math.abs(r.rows.orient.days[7].phi.largest - 2e-9) < 1e-15 && r.rows.orient.days[7].phi.notBits === 1 && line(r, /day 7: .*first past 1e-9 at tick 1101 and past 1e-6 at none, 1 of 1500 ticks not bit-equal/)); }
    { const r = R(null, (b) => { b.days[7].record.morning.phi[10] += 5e-10; b.days[8].orient.offset += 360; b.days[9].orient.wobble += 5e-10; });
        ok("within 1e-9 holds: a phi 5e-10 off, an offset a whole turn off (the angle between, in degrees), a wobble 5e-10 off; the six not bit-equal is reported", r.verdict === "SUPPORTED" && r.rows.orient.held && r.rows.orient.days[8].sixBits === false && r.rows.orient.days[8].fields.offset < 1e-9 && r.rows.orient.days[7].phi.notBits === 1); }
    { const r = R(null, (b) => { b.days[6].record.morning.phi[200] += 2 * Math.PI; b.days[6].record.evening.phi[3] -= 2 * Math.PI; });
        ok("a phi a whole turn off is the same heading (the angle between): it holds, and is reported as not bit-equal", r.verdict === "SUPPORTED" && r.rows.orient.days[6].phiHeld && r.rows.orient.days[6].phi.notBits === 2 && r.rows.orient.days[6].phi.largest < 1e-12); }
    { const r = R(null, (b) => { b.days[9].orient.home += 2e-9; }); ok("ORIENT misses on a home 2e-9 off (compared by its difference)", r.verdict === "NOT SUPPORTED" && r.rows.orient.days[9].five === false && !r.rows.orient.held); }
    { const r = R(null, (b) => { b.days[1].orient.offset -= 2e-9; }); ok("ORIENT misses on an offset 2e-9 degrees off", r.verdict === "NOT SUPPORTED" && r.rows.orient.days[1].five === false); }
    // D3-DAY
    { const r = R(null, (b) => { b.days.forEach((d) => { d.orient.whole.fill(11); }); }); ok("D3-DAY misses at a tick median of 11 ms, and the verdict is NOT SUPPORTED", r.verdict === "NOT SUPPORTED" && !r.rows.d3.held && r.rows.d3.ticks.median === 11 && !r.rows.d3.ticks.held && r.rows.d3.frames.held); }
    { const r = R(null, (b) => { b.days.forEach((d) => d.threat.ms.forEach((m) => { m.whole = 17; })); }); ok("D3-DAY misses at a frame median of 17 ms", r.verdict === "NOT SUPPORTED" && !r.rows.d3.held && r.rows.d3.frames.median === 17 && r.rows.d3.ticks.held); }
    const pg = (ticks, frames) => ({ days: [{ orient: { whole: ticks }, threat: { ms: frames.map((w) => ({ whole: w })) } }] }), d3 = (t, f) => AG.d3DayRow(pg(t, f)).held;
    ok("D3-DAY at its bounds, by nearest rank: ticks 10 and 20 hold, 10.1 and 20.1 miss; frames 16.7 and 33 hold, 16.8 and 33.1 miss; one in 20 over is not the p95; none is not held",
        d3([10, 10, 10, 20], [16.7, 16.7, 16.7, 33]) && !d3([10.1, 10.1, 10.1, 1], [1]) && !d3([...Array(18).fill(1), 20.1, 20.1], [1]) && d3([...Array(19).fill(1), 99], [1]) && !d3([1], [16.8, 16.8, 16.8, 1]) && !d3([1], [...Array(18).fill(1), 33.1, 33.1])
        && d3([1], [...Array(19).fill(1), 99]) && !d3([], [1]) && !d3([1], []) && AG.d3DayRow(pg([1, 2, 3], [4])).ticks.n === 3);
    ok("the reader's lists are 16.3's: the orient life's six, the chase's seven, forage's five, the day's seeds, the threat's fields a day must share with its flight", eq(SIX, ["orient", "home", "out", "closest", "offset", "wobble"])
        && eq(SEVEN, ["inFront", "scored", "sumAbsE", "first", "never", "stood", "least"]) && eq(AG.FORAGE5, ["g", "flowers", "bad", "ret", "ticks"]) && eq(AG.SEEDS, ["orient", "forage", "threat", "chase"])
        && eq(AG.THREAT_SAME, ["frames", "spikes", "nAct", "firstSpikeFrame", "takeoffFrame", "leadFrames", "d1", "active", "spikeFrames"]) && eq(AG.STAGE8, { units: 57, morning: 1000, evening: 500, ticks: 1500, visits: Fo.DAY_FORAGE.visits, chaseTicks: Ch.DAY_CHASE.ticks }));
    // the verdict
    const T = { nodeDay: true, gf: true, exact: true, same: true, orient: true, d3: true };
    ok("the verdict: NODE-DAY or GF missed, NOT WEIGHED; else SUPPORTED iff EXACT-DAY, SAME-DAY, ORIENT and D3-DAY hold", AG.verdictOf(T) === "SUPPORTED" && AG.verdictOf({ ...T, nodeDay: false }) === "NOT WEIGHED" && AG.verdictOf({ ...T, gf: false }) === "NOT WEIGHED"
        && AG.verdictOf({ ...T, gf: false, exact: false }) === "NOT WEIGHED" && ["exact", "same", "orient", "d3"].every((k) => AG.verdictOf({ ...T, [k]: false }) === "NOT SUPPORTED"));
    // the reported lines with stage 1b's sky file and stage 4b's card file, and the modules
    const sky = { page: { runs: range(11, 20).map((s) => ({ kind: "loom", seed: s, spikes: [0.1, 0.2], takeoffFrame: 200, frames: 210 })) } };
    const card4b = { days: [0, 1].map((k) => ({ k, forage: clone(DJ.full.forage), chase: { scores: clone(DCC.chase.scores), trace: clone(DCC.chase.trace) }, orient: { home: 0.5 }, threat: { spikes: [1], takeoffFrame: null } })) };
    const R1 = R(null, null, { extra: { sky, card4b, modulesNow: ["brain/flyDay.mjs"] } });
    ok("with the sky file and the card file: the CPU threat against the card's on each seed; the CPU days 0 and 1 against stage 4b's card days; the modules not as now, named", R1.verdict === "SUPPORTED"
        && line(R1, new RegExp(`^ {2}the CPU threat against the card's \\(stage 1b's sky file, CPU/card\\): 11: spikes ${FJ.spikes.length}/2, takeoff ${FJ.takeoffFrame}/200, frames ${FJ.frames}/210; 12: `))
        && R1.lines.filter((l) => /^ {2}the CPU day [01] against stage 4b's card day: forage the same by C1; the chase bit-equal; the orient life's home .* against 0\.5; the threat's spikes \d+\/1 and takeoff \d+\/null$/.test(l)).length === 2
        && line(R1, /the node run's modules are the files as they are now: NO \(brain\/flyDay\.mjs\) \(reported, not checked\)/));
    ok("modulesChanged: none when the files are as the node run recorded them; a changed one named", eq(AG.modulesChanged(mkNode()), []) && eq(AG.modulesChanged(mkNode(), (rel) => (rel === RUN.MODULES[4] ? Buffer.from("x") : fs.readFileSync(path.join(ENG, rel)))), [RUN.MODULES[4]]));
    ok("angleDiff: the angle between two angles across the wrap, in radians or degrees", AG.angleDiff(359, -1, true) < 1e-12 && AG.angleDiff(Math.PI, -Math.PI) < 1e-12 && Math.abs(AG.angleDiff(0.1, 0.3) - 0.2) < 1e-15 && Math.abs(AG.angleDiff(10, 350, true) - 20) < 1e-12
        && Math.abs(AG.angleDiff(1, 2) - 1) < 1e-15 && Math.abs(AG.angleDiff(0, 3 * Math.PI) - Math.PI) < 1e-12);
    ok("storedFramesOf: stage 5's rule (every 10th frame from the end of the lead, and the takeoff frame), the page's stored frames", eq(AG.storedFramesOf({ frames: 30, leadFrames: 5, takeoffFrame: 17 }), [5, 15, 17, 25])
        && eq(AG.storedFramesOf({ frames: 26, leadFrames: 5, takeoffFrame: null }), [5, 15, 25]) && eq(AG.storedFramesOf(DC.threat), DC.threat.stored.map((s) => s.k)));
    const K4 = JSON.parse(read(U.files.key4b));
    ok("stage 4b's key file as it is has what NODE-DAY reads: the 100 days in order, their seeds, the six, forage's five, the chase's seven, the clock with the threat absent", Array.isArray(K4.days) && K4.days.length === 100
        && K4.days.every((d, k) => d.k === k && eq(d.seeds, Wh.daySeeds(k)) && SIX.every((f) => Number.isFinite(d.orient[f])) && AG.FORAGE5.every((f) => f in d.forage) && typeof d.forage.g === "string" && SEVEN.every((f) => f in d.chase) && Wh.clockOk(d.clock) && d.clock[2].absent === true));
    const src = read("tools/flyDayStage8Agg.mjs");
    ok("the reader's main reads stage 4b's key file by its bytes' sha256, the sky and card files, and the modules as now (read in its text)", src.includes("key4bSha: createHash(\"sha256\").update(keyText).digest(\"hex\")") && src.includes("sky: JSON.parse(rd(U.files.sky).toString(\"utf8\")), card4b: JSON.parse(rd(U.files.card4b).toString(\"utf8\")), modulesNow: modulesChanged(node)"));
    const cli = spawnSync(process.execPath, [path.join(ENG, "tools/flyDayStage8Agg.mjs")], { encoding: "utf8" });
    ok("the reader wants both files (exit 2, the usage)", cli.status === 2 && /usage: node tools\/flyDayStage8Agg\.mjs <node json> <page json>/.test(cli.stderr));
}

sec("8. the command: tools/ship/flyDay.mjs --stage 8 (a scripted page; every call a try-out, so no broken kit can start the registered run)");
{
    const ro = (v, f = []) => X.readOptions({ "--out": "x.json", ...v }, new Set(f));
    ok("stage 8 is a stage; --lead, --size and --hardware are refused (16.2); stage 7 is not, and the refusal names stage 8", ro({ "--stage": "8" }).ok && ro({ "--stage": "8" }).opts.stage === "8" && !ro({ "--stage": "8", "--lead": "sky" }).ok && /stage 8's threat has the day's lead-in, sky/.test(ro({ "--stage": "8", "--lead": "sky" }).message)
        && !ro({ "--stage": "8", "--size": "256" }).ok && /stage 8 renders no cube/.test(ro({ "--stage": "8", "--size": "256" }).message) && !ro({ "--stage": "8" }, ["--hardware"]).ok && /stage 8 asks for no device/.test(ro({ "--stage": "8" }, ["--hardware"]).message)
        && !ro({ "--stage": "7" }).ok && /6 \(section 14\) or 8 \(section 16\)/.test(ro({ "--stage": "7" }).message) && ro({ "--stage": "8" }, ["--tryout"]).ok && ro({ "--stage": "8" }, ["--tryout"]).opts.tryout === true);
    ok("the page script asks for no device and runs the CPU day on stage 1's canvases, each day's seeds and lesion as sent, the page's key at the stored frames", !/requestDevice|gfx\/device/.test(X.PAGE_SCRIPT_8) && X.PAGE_SCRIPT_8.includes('await import("/brain/flyDayCpuDay.mjs")')
        && X.PAGE_SCRIPT_8.includes("world: mk(480, 270), eye: mk(480, 270), gf: mk(480, 120)") && X.PAGE_SCRIPT_8.includes("P.dayOnCpu({ units: a.units, weights: a.weights, kit, k: a.days[i], seeds: a.seeds ? a.seeds[i] : null, lesion: a.lesions ? a.lesions[i] : {}, middleAt: a.middleAt, ticks: a.ticks,")
        && X.PAGE_SCRIPT_8.includes("canvases, keyCheck: true,") && X.PAGE_SCRIPT_8.includes("const kit = await P3.loadKit()") && X.PAGE_SCRIPT_8.includes("return { r: { days }, browser: { userAgent: navigator.userAgent, cores: navigator.hardwareConcurrency, gpu: !!navigator.gpu } };"));
    let asked = null, calls = 0;
    const fake = (a) => ({ days: a.days.map((k, i) => ({ k, seeds: a.seeds ? a.seeds[i] : null, eye: "cpu" })) });
    const kit = (extra = {}) => { let la = 0; return { units: () => loadUnits("R"), weights: () => ({ "PLASTIC-1": WEIGHTS }), loadavg: () => [0.5 + la++, 0.4, 0.3], cores: () => 4,
        runPage: async (o) => { asked = o; calls++; return { ok: true, result: { r: fake(o.args), browser: { userAgent: "UA", cores: 4, gpu: false } }, pageErrors: [] }; }, ...extra }; };
    const t = await X.runDay8({ tryout: true, kit: kit() });
    ok("runDay8 sends the try-out's days (stage 4b's two, whole), the 57 units, PLASTIC draw 1's weights, the page script, no launch arguments, the hour's time-out", !!asked && eq(asked.args.days, [0, 1]) && eq(asked.args.seeds, TRY4B.days) && asked.args.middleAt === 1000 && asked.args.ticks === null
        && !("lesions" in asked.args) && eq(asked.args.units, UXY) && eq(Array.from(asked.args.weights), Array.from(WEIGHTS)) && asked.script === X.PAGE_SCRIPT_8 && !("launchArgs" in asked) && asked.timeoutMs === X.DAY_PAGE_TIMEOUT_MS);
    ok("its file: stage 8's page round, section 16, its registration, a try-out, no device, the browser and the machine, the units, the weights, the middle, no cut, the page's days", !!t && t.round === "fly-day-stage8" && t.section === 16 && eq(t.registration, CD.REGISTRATION) && t.path === "page" && t.tryout === true
        && t.device === null && t.browser.userAgent === "UA" && eq(t.machine, { cores: 4, load: { before: [0.5, 0.4, 0.3], after: [1.5, 0.4, 0.3] } }) && t.nUnits === 57 && eq(t.weights, Array.from(WEIGHTS)) && t.middleAt === 1000 && t.ticksCut === null
        && eq(t.days, fake(X.days8Of(true)).days) && eq(t.pageErrors, []));
    const les = [{ chase: [1], forage: [], gfCut: true }], other = { days: [0], seeds: [T1], middleAt: 20, ticks: 40 };
    const t2 = await X.runDay8({ tryout: true, kit: kit(), lesions: les, days: other });
    ok("on a try-out, the page gate's lesions and other days are sent as given", eq(asked.args.lesions, les) && eq(asked.args.days, [0]) && asked.args.middleAt === 20 && asked.args.ticks === 40 && t2.middleAt === 20 && t2.ticksCut === 40);
    calls = 0;
    ok("lesions or other days on the registered run are refused before the page is asked", await athrows(() => X.runDay8({ tryout: false, kit: kit(), lesions: les }), /a try-out's only/) && await athrows(() => X.runDay8({ tryout: false, kit: kit(), days: other }), /a try-out's only/) && calls === 0);
    const src = read("tools/ship/flyDay.mjs"), body = src.slice(src.indexOf("export async function runDay8"), src.indexOf("/** The node re-run of a page run's Giant Fiber"));
    ok("without --tryout it asks for days8Of(false), the registered page days (read in its text: nothing registered is run here)", body.includes("d = days || days8Of(tryout)") && body.includes("tryout = false") && !body.includes("launchArgs") && body.includes("device: null"));
    ok("a skipped page and a failed page are said, not written", (await X.runDay8({ tryout: true, kit: kit({ runPage: async () => ({ skipped: true, reason: "none" }) }) })).skipped === true
        && (await X.runDay8({ tryout: true, kit: kit({ runPage: async () => ({ ok: false, reason: "bad" }) }) })).failed === true && (await X.runDay8({ tryout: true, kit: kit({ runPage: async () => ({ ok: true, result: {} }) }) })).failed === true);
    const lines = [], wrote = {}, code = await X.main(["--stage", "8", "--tryout", "--out", "y.json"], { out: (l) => lines.push(l), err: (l) => lines.push(l), kit: kit(), writeFile: (p, s) => { wrote[p] = s; } });
    ok("the command writes the file and prints no row", code === 0 && !!wrote["y.json"] && JSON.parse(wrote["y.json"]).round === "fly-day-stage8"
        && /wrote y\.json: 2 page days on the CPU \(TRYOUT: not the registered run\), stage 8, no device asked for; no row is printed here \(tools\/flyDayStage8Agg\.mjs reads it with the node file\)/.test(lines.join("\n")) && !/HOLDS|MISSES|VERDICT/.test(lines.join("\n")));
    const l2 = [], c2 = await X.main(["--stage", "8", "--tryout", "--out", "z.json"], { out: (l) => l2.push(l), err: (l) => l2.push(l), kit: kit({ runPage: async () => ({ skipped: true, reason: "no chromium" }) }), writeFile: () => { throw new Error("no write"); } });
    ok("no browser: exit 3, said as no browser page (not as no WebGPU)", c2 === 3 && /no browser page here: no chromium/.test(l2.join("\n")));
    const l3 = [], c3 = await X.main(["--stage", "8", "--tryout", "--hardware", "--out", "z.json"], { out: (l) => l3.push(l), err: (l) => l3.push(l), kit: kit() });
    ok("--hardware with stage 8: refused (exit 2)", c3 === 2 && /asks for no device/.test(l3.join("\n")));
    const l4 = [], c4 = await X.main(["--stage", "8", "--tryout", "--out", "w.json"], { out: (l) => l4.push(l), err: (l) => l4.push(l), kit: kit(), writeFile: () => { throw new Error("disk full"); } });
    ok("a file that cannot be written: exit 1, said", c4 === 1 && /could not write --out w\.json: disk full/.test(l4.join("\n")));
}

sec("9. fly-day.html's stage-8 text: the eye switch on the orient act and the day, the CPU's words, and every act on without WebGPU (the page itself is tools/ship/flyDayRun-selfcheck.mjs's 2g, 2i and 2j)");
{
    const html = read("fly-day.html"), script = html.slice(html.indexOf('<script type="module">'));
    const sw = '<span id="eyeControls"><label>eye <select id="eyeKind"><option value="card">the card (WebGPU)</option><option value="cpu">the CPU (no WebGPU)</option></select></label></span>';
    ok("the eye switch is its own control, after the act and before the threat's controls, once", html.split(sw).length === 2 && html.indexOf('<select id="act">') < html.indexOf(sw) && html.indexOf(sw) < html.indexOf('<span id="threatControls">'));
    ok("it shows on the threat, the orient act and the day; forage and the chase have none", script.includes('el("eyeControls").style.display = a === "threat" || a === "orient" || a === "day" ? "" : "none";'));
    ok("the CPU's words for the orient act and the day, and their measurements' labels", html.includes('<p id="cpuDayText" style="display:none">On the CPU (stage 8), nothing is rendered on the GPU.') && script.includes('const cpuDay = (a === "orient" || a === "day") && el("eyeKind").value === "cpu";')
        && script.includes('el("cpuDayText").style.display = cpuDay ? "" : "none";') && script.includes('if (cpuDay) el("measure").textContent = a === "orient" ? "Measure the 2 card lives on the CPU" : "Measure the 10 days on the CPU";'));
    ok("the orient act on the CPU is flyDayCpuDay.orientActOnCpu on the chosen life, fly and landmarks, stopped by Stop", script.includes('import * as CD from "/brain/flyDayCpuDay.mjs";') && script.includes('if (el("eyeKind").value === "cpu") {   // stage 8: the answer key\'s own ring view, no card')
        && script.includes("const r = await CD.orientActOnCpu({ weights: weights[fly] || null, fly, lives: [seed], arm, canvases, pace, stop: () => stopped });"));
    ok("the day on the CPU is flyDayCpuDay.dayOnCpu with the chosen day and lesions, stopped by Stop, without the page's key", script.includes('const onCpu = el("eyeKind").value === "cpu"')
        && script.includes("const r = onCpu ? await CD.dayOnCpu({ units, weights: weights[\"PLASTIC-1\"], kit, k, lesion, canvases, pace, stop: () => stopped, picture: true, keyCheck: false, onAct })"));
    ok("Measure on the CPU: the orient act's two card lives, the day's ten page days (16.2's), each printing its clock", script.includes("CD.orientActOnCpu({ weights: weights[\"PLASTIC-1\"], canvases, onLife:") && script.includes("for (const k of CD.CPU_DAY.pageDays) {")
        && script.includes('await (el("eyeKind").value === "cpu" ? measureOrientCpu() : measureOrient())') && script.includes('await (el("eyeKind").value === "cpu" ? measureDayCpu() : measureDay())'));
    ok("with no device, the CPU is chosen and the card's option off, and no act is disabled; the page says every act runs on the CPU", /function noCard\(\) \{\n  el\("eyeKind"\)\.value = "cpu"; el\("eyeKind"\)\.querySelector\('option\[value="card"\]'\)\.disabled = true;\n  showStealth\(\);\n\}/.test(script)
        && !/\bo\.disabled = true/.test(script) && script.includes("so every act runs on the CPU: the threat on the CPU eye (stage 6), the orient act, alone and in the day, on the answer key's own ring view (stage 8).") && script.includes("if (!device) noCard();"));
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    ok("every id is the page's once", ids.length === new Set(ids).size && ids.includes("eyeControls") && ids.includes("cpuDayText"));
    ok("the page's header says what stage 8 adds", html.includes("switch on the orient act and the day (section 16, stage 8; brain/flyDayCpuDay.orientActOnCpu and dayOnCpu, the same code tools/ship/flyDay.mjs --stage 8 runs"));
}

finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
