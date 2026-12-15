// WebGLEngine/tools/ship/flyGap-selfcheck.mjs -- THE GATE OF brain/flyGapTiming.mjs and tools/ship/flyGap.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 30, committed at 6e9850f74 before either
// existed).
//
//   node tools/ship/flyGap-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text); the five rungs on scripted pieces (which scene and how many faces are drawn, where the deferred buffers go, which submit carries the
// prelude, the hearing switch); the measurement against a fake handle (hearing left off at the end, even after a throw); the forecasts U1 to U7 at their edges; the report; the command through a scripted page
// runner; and, where a browser with WebGPU exists, a small real page (counts and booleans only: THE DEVICE'S OWN calls and command buffers per rung) and THE REGISTERED EXPERIMENT, printed. U8 is this gate's clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command at --size 32 --reps 2 --warmup 1 --frames 3 --json
// and printed only: software true; the rungs counted 1/1, 1/1, 1/2, 1/7, 2/7 calls and command buffers; every rung's words the same with hearing on and off in all three frames; asks on >= 1 and off 0 for every
// rung; each way timed twice and every median finite. No time.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 17 one-spot mutants (flyGapTiming L1-L16, flyGap X1), each gate run stopped where section 6 begins: 15 red by name -- L1 1, L2 1, L3 3, L4 3, L5 3,
// L6 1, L7 3, L9 2, L10 2, L11 1, L12 2, L13 1, L14 1, L15 1, X1 2 -- and TWO GREEN, each a finding, fixed and re-run:
//   - L8 (the trip's clock read AFTER the rung's submit): the scripted submit took no time. A submit that takes 5 ms of the clock now. Re-run: red.
//   - L16 (countRung returning RUNG_CLAIMS): every scripted rung counts what it claims. A gather whose submit carries two extra buffers now. Re-run: red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyGap.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyGap.mjs");
const GT = await import("../../brain/flyGapTiming.mjs");
const MF = await import("../../brain/flyMovingField.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyGap-selfcheck.mjs"), secRows = []; let secName = "(setup)";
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
ok("register 30's configuration: size 256, 30 timed and 3 warm-up frames a way, 2m's moving flight of 6 and a ring of 2", eq(GT.GAP_REGISTERED, { size: 256, reps: 30, warmup: 3, frames: 6, advance: 1.5, ring: 2 }) && Object.isFrozen(GT.GAP_REGISTERED));
ok("register 30's thresholds 1.2 ms (U3), 0.3 ms (U4), 0.8 ms (U5), 0.5 ms (U6), 2.5 ms (U7); the rungs T, TL, D1, D6, V2 claiming 1/1, 1/1, 1/2, 1/7 and 2/7 calls and command buffers", eq(GT.GAP_THRESHOLDS, { turnOnMs: 1.2, lumaSlackMs: 0.3, drawStepMs: 0.8, callStepMs: 0.5, offFloorMs: 2.5 }) && eq(GT.RUNGS, ["T", "TL", "D1", "D6", "V2"]) && eq(GT.RUNG_CLAIMS, { T: { calls: 1, cbs: 1 }, TL: { calls: 1, cbs: 1 }, D1: { calls: 1, cbs: 2 }, D6: { calls: 1, cbs: 7 }, V2: { calls: 2, cbs: 7 } }) && Object.isFrozen(GT.RUNG_CLAIMS.V2));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration; refusals by name: size 7, reps 0, frames 1", eq(R({}).opts, { size: 256, reps: 30, warmup: 3, frames: 6, hardware: false, json: false, out: null }) && [[{ "--size": "7" }, /--size 7/], [{ "--reps": "0" }, /--reps 0/], [{ "--frames": "1" }, /--frames 1/]].every(([v, re]) => R(v).ok === false && re.test(R(v).message)));
    ok("gapArgs: the registered advance and ring, the rest handed through", eq(X.gapArgs({ size: 1, reps: 2, warmup: 3, frames: 4, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, advance: 1.5, ring: 2, axes: [9] }));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyGapTiming.mjs")', 'import("/gfx/hearSooner.mjs")', "let buffers = 0; q.submit = (x) => { submitted++; buffers += x.length; return realSubmit(x); };", "MF.buildMovingFields(dev, flight[0].scene, 6)",
        "PG.createPageGather({ gpu: dev.gpu, lumaBuffer: batch.buffer, size: a.size, axes, P: flight[0].P, ring: a.ring })", "const yieldTask = HS.channelYield();", "GT.makeGapHandle({ gpu: dev.gpu, fields, batch, gather, flight, targets,", "counts: () => ({ calls: submitted, cbs: buffers })", "GT.runGap(gh, { reps: a.reps, warmup: a.warmup })", "yieldTask.close();", "fields.destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): 2m's six scenes, batch and gather, the device's own submit counter, the engine's channel yield, the ladder handle and its run, everything destroyed; 2m's handle not built", needs.every((x) => S.includes(x)) && !S.includes("OT.makeOneHandle"), needs.filter((x) => !S.includes(x)).join(" | "));
    const { parseArgs } = await import("./cliArgs.mjs"), sp = X.GAP_SPEC, p = parseArgs(["--sise", "64"], sp), g = parseArgs(["--size", "64", "--json"], sp);
    ok("GAP_SPEC: exactly the options --frames --out --reps --size --warmup and the flags --hardware and --json, frozen; parseArgs reads --size 64 (as a number) and --json through it, and refuses a misspelt option",
        Object.isFrozen(sp) && eq(Object.keys(sp.values).sort(), ["--frames", "--out", "--reps", "--size", "--warmup"]) && eq([...sp.flags].sort(), ["--hardware", "--json"]) && g.errors.length === 0 && g.values["--size"] === 64 && g.flags.has("--json") && p.errors.some((e) => /unknown option --sise -- did you mean --size\?/.test(e)));
}

// ============================================================================================================================================
sec("2. THE FIVE RUNGS, on scripted pieces (the page's clock moves 1 ms per reading)");
const scripted = () => {
    const log = []; let t = 0, serial = 0, calls = 0, cbs = 0, hearOn = null, asks = 0;
    const scenes = [0, 1, 2, 3, 4, 5].map((i) => ({ frame(o) { log.push(["draw", i, o.target, o.eye, o.viewProj[2], o.defer ? "deferred" : "direct"]); if (o.defer) o.defer.push("cb" + i); else { calls++; cbs++; } } }));
    const fields = { scenes, setScene(s) { log.push(["scene", s]); } };
    const batch = { encode(e) { log.push(["batchEncode", e]); } };
    const gather = { ring: 2, setPose(P) { log.push(["pose", P]); }, setHear(h) { hearOn = h; log.push(["hear", h ? "on" : "off"]); }, asks: () => asks,
        async submit(o = {}) { log.push(["submit", o.prelude ? "prelude" : "none", o.before ? o.before.slice() : null]); if (o.prelude) o.prelude("ENC"); calls++; cbs += 1 + (o.before ? o.before.length : 0); return { serial: serial++ }; },
        async collect(tk) { log.push(["collect", tk.serial]); if (hearOn) asks += 4; return Float32Array.from([tk.serial]); } };
    const gpu = { queue: { submit(x) { log.push(["queueSubmit", x.slice()]); calls++; cbs += x.length; } } };
    const fl = MF.motionFlight({ frames: 3 }), targets = ["T0", "T1", "T2", "T3", "T4", "T5"];
    const env = { gpu, fields, batch, gather, flight: fl, targets, near: 1, far: 2, background: [0, 0, 0, 1], faceViewProj: (eye, f) => ["vp", eye, f], yieldTask: async () => {}, counts: () => ({ calls, cbs }), now: () => t++ };
    return { log, env, fl, targets, kinds: () => log.map((e) => e[0]).join(",") };
};
{
    const s = scripted();
    ok("makeGapHandle refuses: an empty flight, not six targets, not six scenes, a gather without ring >= 2 or setHear/asks, no yieldTask, no counter", throwsWith(() => GT.makeGapHandle({ ...s.env, flight: [] }), /at least one frame/) && throwsWith(() => GT.makeGapHandle({ ...s.env, targets: ["a"] }), /six targets/) && throwsWith(() => GT.makeGapHandle({ ...s.env, fields: { scenes: [1] } }), /six scenes/) && throwsWith(() => GT.makeGapHandle({ ...s.env, gather: { ...s.env.gather, ring: 1 } }), /ring >= 2, setHear and asks/) && throwsWith(() => GT.makeGapHandle({ ...s.env, gather: { ring: 2, setHear() {} } }), /setHear and asks/) && throwsWith(() => GT.makeGapHandle({ ...s.env, yieldTask: null }), /yieldTask/) && throwsWith(() => GT.makeGapHandle({ ...s.env, counts: null }), /counts\(\)/));
    const h = GT.makeGapHandle(s.env), at = (k) => s.fl[k];
    s.log.length = 0; await h.submitRung("T", 1);
    ok("(T): pose k; the gather's submit with NO prelude and nothing before; no scene written, nothing drawn", s.kinds() === "pose,submit" && s.log[0][1] === at(1).P && s.log[1][1] === "none" && s.log[1][2] === null);
    s.log.length = 0; await h.submitRung("TL", 2);
    ok("(TL): pose k; the gather's submit WITH the luminance batch as its prelude, nothing before; nothing drawn", s.kinds() === "pose,submit,batchEncode" && s.log[1][1] === "prelude" && s.log[1][2] === null);
    s.log.length = 0; await h.submitRung("D1", 1);
    const d1 = s.log.filter((e) => e[0] === "draw");
    ok("(D1): frame k's scene; ONE draw -- face 0 by scene 0 into target 0 from eye k -- deferred; pose k; the gather's submit with the prelude and that ONE buffer before it", s.kinds() === "scene,draw,pose,submit,batchEncode" && s.log[0][1] === at(1).scene && d1.length === 1 && eq(d1[0].slice(0, 2), ["draw", 0]) && d1[0][2] === "T0" && d1[0][3] === at(1).eye && d1[0][4] === 0 && d1[0][5] === "deferred" && eq(s.log.find((e) => e[0] === "submit")[2], ["cb0"]));
    s.log.length = 0; await h.submitRung("D6", 0);
    const d6 = s.log.filter((e) => e[0] === "draw");
    ok("(D6): the scene; SIX draws, face f by scene f into target f, deferred; pose; the gather's ONE submit carrying all six before its own (2m's V1)", s.kinds() === "scene," + "draw,".repeat(6) + "pose,submit,batchEncode" && d6.every((e, f) => e[1] === f && e[2] === s.targets[f] && e[4] === f && e[5] === "deferred") && eq(s.log.find((e) => e[0] === "submit")[2], ["cb0", "cb1", "cb2", "cb3", "cb4", "cb5"]) && !s.log.some((e) => e[0] === "queueSubmit"));
    s.log.length = 0; await h.submitRung("V2", 2);
    ok("(V2): the scene; six deferred draws; THEM submitted in their own queue call; then pose and the gather's submit with the prelude and nothing before (2m's V2)", s.kinds() === "scene," + "draw,".repeat(6) + "queueSubmit,pose,submit,batchEncode" && eq(s.log.find((e) => e[0] === "queueSubmit")[1], ["cb0", "cb1", "cb2", "cb3", "cb4", "cb5"]) && s.log.find((e) => e[0] === "submit")[2] === null);
    const cs = scripted(), ch = GT.makeGapHandle(cs.env), counted = {}; for (const r of GT.RUNGS) counted[r] = await ch.countRung(r, 0);
    ok("countRung reads the counter: T 1/1, TL 1/1, D1 1/2, D6 1/7, V2 2/7 -- each what RUNG_CLAIMS says", eq(counted, GT.RUNG_CLAIMS));
    const ts = scripted(), th = GT.makeGapHandle(ts.env); th.hearing(true); const tr = await th.trip("TL", 1); th.hearing(false); const tr0 = await th.trip("TL", 1);
    ok("hearing(on) is the gather's setHear with { yieldTask }, hearing(false) with null; trip(rung, k): the rung's submit and the collect, ms from before the first call (1 here), the asks across it (4 on, 0 off), the words", eq(ts.log.filter((e) => e[0] === "hear").map((e) => e[1]), ["on", "off"]) && tr.ms === 1 && tr.asks === 4 && tr0.asks === 0 && tr.raw.length === 1);
    // ADDED AFTER THE SWEEP (L8: the clock read AFTER the rung's submit was green -- the scripted submit took no time; L16: counts taken from RUNG_CLAIMS was green -- every scripted rung counts what it claims).
    { const sc = scripted(); let tt = 0; const env = { ...sc.env, now: () => tt++ }; const g0 = env.gather, slow = { ...g0, async submit(o) { tt += 5; return g0.submit(o); } };
      const hh = GT.makeGapHandle({ ...env, gather: slow }); const x = await hh.trip("T", 0);
      ok("trip's clock starts BEFORE the rung's submit: a submit that takes 5 ms of the page's clock is in the trip's ms (6 here, not 1)", x.ms === 6); }
    { const sc = scripted(), g0 = sc.env.gather;
      let extra = 0; const counts = () => { const c = sc.env.counts(); return { calls: c.calls, cbs: c.cbs + extra }; }; const more2 = { ...g0, async submit(o) { const t = await g0.submit(o); extra += 2; return t; } };
      const hh = GT.makeGapHandle({ ...sc.env, gather: more2, counts });
      ok("countRung reads the device's counter, not RUNG_CLAIMS: a gather submit carrying two extra buffers makes TL count 1 call and 3 buffers", eq(await hh.countRung("TL"), { calls: 1, cbs: 3 })); }
    ok("an unknown rung, and a frame outside the flight, are refused by name before anything is submitted", await (async () => { const sc = scripted(), hh = GT.makeGapHandle(sc.env); const a = await rejectsWith(() => hh.trip("D2", 0), /rung D2 -- one of T, TL, D1, D6, V2/); const b = await rejectsWith(() => hh.trip("T", 3), /frame 3 -- 0 to 2/); return a && b && !sc.log.some((e) => e[0] === "submit" || e[0] === "queueSubmit"); })());
}

// ============================================================================================================================================
sec("3. THE MEASUREMENT, against a fake handle");
const fakeHandle = ({ F = 3, wordsOf = (r, k, on) => [k], boom = false } = {}) => {
    const log = []; let on = false;
    return { log, F, hearing(x) { on = x; log.push(x ? "ON" : "OFF"); }, async countRung(r) { log.push("N" + r); return GT.RUNG_CLAIMS[r]; },
        async trip(r, k) { log.push(r + k); if (boom) throw new Error("boom"); return { ms: on ? 1 : 3, asks: on ? 7 : 0, raw: Float32Array.from(wordsOf(r, k, on)) }; } };
};
{
    const h = fakeHandle(), r = await GT.runGap(h, { reps: 1, warmup: 1 });
    const lg = h.log.join();
    ok("runGap: hearing off and each rung counted; then per rung and frame the words OFF then ON; then per rung off then on, warmup + reps each; hearing OFF at the end", lg.startsWith("OFF,NT,NTL,ND1,ND6,NV2,OFF,T0,ON,T0,OFF,T1,ON,T1,OFF,T2,ON,T2,OFF,TL0,ON,TL0") && lg.endsWith("OFF,V20,V21,ON,V20,V21,OFF") && eq(r.counted, GT.RUNG_CLAIMS));
    ok("per: ten keys rung:off and rung:on, each the timed reps only (n 1) with the asks' median (7 on, 0 off)", eq(Object.keys(r.per), GT.RUNGS.flatMap((g) => [g + ":off", g + ":on"])) && Object.values(r.per).every((x) => x.ms.n === 1) && r.per["D1:on"].asks === 7 && r.per["D1:off"].asks === 0 && r.per["T:on"].ms.median === 1);
    ok("same: per rung, each frame on against off; a rung whose words differ with hearing on reads as different there only", GT.RUNGS.every((g) => eq(r.same[g], [true, true, true])) && eq((await GT.runGap(fakeHandle({ wordsOf: (rr, k, on) => [rr === "D6" && k === 2 && on ? 9 : k] }), { reps: 1, warmup: 0 })).same.D6, [true, true, false]));
    const hb = fakeHandle({ boom: true });
    ok("a measurement that throws still leaves hearing OFF", await rejectsWith(() => GT.runGap(hb, { reps: 1, warmup: 0 }), /boom/) && hb.log.at(-1) === "OFF");
    ok("refusals by name: reps 0; warmup -1", await rejectsWith(() => GT.runGap(fakeHandle(), { reps: 0 }), /runGap: reps 0/) && await rejectsWith(() => GT.runGap(fakeHandle(), { warmup: -1 }), /runGap: warmup -1/));
}

// ============================================================================================================================================
sec("4. THE FORECASTS AND THE REPORT");
const S_ = (median, p90 = median, min = median, max = p90) => ({ n: 30, median, p90, min, max });
const PER = (o = {}) => { const on = { T: 0.9, TL: 1.0, D1: 2.2, D6: 2.4, V2: 3.0, ...(o.on || {}) }, off = { T: 3, TL: 3, D1: 3.5, D6: 3.8, V2: 4.1, ...(o.off || {}) }, out = {}; for (const g of GT.RUNGS) { out[g + ":off"] = { ms: S_(off[g]), asks: (o.asksOff || {})[g] ?? 0 }; out[g + ":on"] = { ms: S_(on[g]), asks: (o.asksOn || {})[g] ?? 40 }; } return out; };
const sameAll = () => Object.fromEntries(GT.RUNGS.map((g) => [g, Array(6).fill(true)]));
const mkR = (o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, reps: 30, warmup: 3, frames: 6, counted: { ...GT.RUNG_CLAIMS }, same: sameAll(), per: PER(), ...o });
const row = (r, id) => GT.forecastRows(r).find((x) => x.id === id);
{
    ok("seven rows U1 to U7, graded on this hardware fixture; on software (or no flag) U3 to U7 NOT READ", eq(GT.forecastRows(mkR()).map((x) => x.id), ["U1", "U2", "U3", "U4", "U5", "U6", "U7"]) && GT.forecastRows(mkR()).every((x) => typeof x.held === "boolean") && [true, undefined].every((sw) => GT.forecastRows(mkR({ software: sw })).filter((x) => x.held === null).map((x) => x.id).join() === "U3,U4,U5,U6,U7"));
    ok("U1: all the same holds; one frame of one rung differing misses; a rung missing misses", row(mkR(), "U1").held === true && row(mkR({ same: { ...sameAll(), TL: [true, true, true, false, true, true] } }), "U1").held === false && row(mkR({ same: (({ V2, ...rest }) => rest)(sameAll()) }), "U1").held === false);
    ok("U2: every rung asking >= 1 on and 0 off holds; one rung's on at 0.99, or one rung's off above 0, misses", row(mkR(), "U2").held === true && row(mkR({ per: PER({ asksOn: { D1: 1 } }) }), "U2").held === true && row(mkR({ per: PER({ asksOn: { D6: 0.99 } }) }), "U2").held === false && row(mkR({ per: PER({ asksOff: { V2: 0.5 } }) }), "U2").held === false);
    ok("U3 at its edge: (T) on 1.2 ms holds, a double above misses", row(mkR({ per: PER({ on: { T: 1.2 } }) }), "U3").held === true && row(mkR({ per: PER({ on: { T: nextUp(1.2) } }) }), "U3").held === false);
    ok("U4 at its edge: (TL) on exactly (T) on + 0.3 holds, a double above misses", row(mkR({ per: PER({ on: { T: 1, TL: 1.3 } }) }), "U4").held === true && row(mkR({ per: PER({ on: { T: 1, TL: nextUp(1.3) } }) }), "U4").held === false);
    ok("U5 at its edge: (D1) on exactly (TL) on + 0.8 holds, a double below misses", row(mkR({ per: PER({ on: { TL: 1, D1: 1.8 } }) }), "U5").held === true && row(mkR({ per: PER({ on: { TL: 1, D1: nextDown(1.8) } }) }), "U5").held === false);
    ok("U6 at its edge: (V2) on exactly (D6) on + 0.5 holds, a double below misses", row(mkR({ per: PER({ on: { D6: 2, V2: 2.5 } }) }), "U6").held === true && row(mkR({ per: PER({ on: { D6: 2, V2: nextDown(2.5) } }) }), "U6").held === false);
    ok("U7 at its edge: every rung off at 2.5 ms holds; one rung a double below misses; it reads the OFF medians", row(mkR({ per: PER({ off: { T: 2.5, TL: 2.5, D1: 2.5, D6: 2.5, V2: 2.5 }, on: { T: 9 } }) }), "U7").held === true && row(mkR({ per: PER({ off: { TL: nextDown(2.5) } }) }), "U7").held === false);
    const L = GT.formatReport(mkR());
    ok("the report: `----` lines; the adapter; one line per rung with its calls and buffers, off and ON, and the asks; the words; the seven forecasts last", L.every((l) => l.startsWith("  ----  ")) && /a ladder of lone frames/.test(L[0]) && /^  ----  \(T\) 1 call\(s\), 1 command buffer\(s\): off 3.00 .*ON 0.90/.test(L[1]) && /^  ----  \(V2\) 2 call\(s\), 7 command buffer\(s\): off 4.10 .*ON 3.00 .*asks a frame on 40.0/.test(L[5]) && /V2 the same in all 6/.test(L[6]) && eq(L.slice(-7).map((l) => (l.match(/FORECAST (U\d)/) || [])[1]), ["U1", "U2", "U3", "U4", "U5", "U6", "U7"]));
}

// ============================================================================================================================================
sec("5. THE COMMAND, through a scripted page runner, and as a child process");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen) => async (o) => { seen.push(o); const r = mkR(); delete r.adapter; delete r.software; return { ok: true, adapter: { vendor: "google", architecture: "swiftshader" }, software: true, pageErrors: [], result: { r, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run exits 0, prints the report then one GAP_JSON line, writes --out as the same object; the page gets the options, advance, ring and axes, and the hardware launch arguments", (await X.main(["--size", "64", "--hardware", "--out", "o"], a.io)) === 0 && /^GAP_JSON /.test(a.o.out.at(-1)) && a.o.out.slice(0, -1).every((l) => l.startsWith("  ----  ")) && eq(JSON.parse(a.o.out.at(-1).slice(9)), JSON.parse(a.o.file[1])) && eq(seen[0].args, { size: 64, reps: 30, warmup: 3, frames: 6, advance: 1.5, ring: 2, axes: [1] }) && eq(seen[0].launchArgs, ["--hw"]) && seen[0].script === X.PAGE_SCRIPT);
    const swOf = async (sw) => { const c = io({ runPage: async () => { const r = await good([])({}); if (sw === undefined) delete r.software; else r.software = sw; return r; }, axes: () => [] }); await X.main(["--json"], c.io); return JSON.parse(c.o.out[0].slice(9)).software; };
    ok("software: true when the harness says true or nothing, false only when it says false; --json prints the GAP_JSON line alone", (await swOf(true)) === true && (await swOf(undefined)) === true && (await swOf(false)) === false);
    const cases = [[async () => ({ skipped: true, reason: "none" }), /no WebGPU page here: none/], [async () => ({ ok: false, error: "boom" }), /the ladder did not run: boom/], [async () => ({ ok: true, result: { r: {}, errs: ["lost"] } }), /the device reported errors: lost/]];
    const res = []; for (const [rp, re] of cases) { const c = io({ runPage: rp, axes: () => [] }); res.push((await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0); }
    ok("exit 3 on no browser, a failed page, a device error; exit 2 on a bad option; exit 1 on a failed --out write after the GAP_JSON line", res.every(Boolean) && (await X.main(["--frames", "1"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2 && await (async () => { const c = io({ runPage: good([]), axes: () => [] }); c.io.writeFile = () => { throw new Error("disk"); }; return (await X.main(["--out", "x"], c.io)) === 1 && /^GAP_JSON /.test(c.o.out.at(-1)) && c.o.err.some((l) => /could not write --out x: disk/.test(l)); })());
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real page and section 6 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "2", "--warmup", "1", "--frames", "3", "--json"]), jc = JSON.parse((rc.stdout.match(/^GAP_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real page (size 32, a flight of 3) exits 0 with a GAP_JSON line, no page error", rc.status === 0 && !!jc && jc.pageErrors.length === 0, rc.stderr.slice(0, 200));
        if (jc) {
            ok("in that page THE DEVICE'S OWN QUEUE counted each rung as it claims: T 1/1, TL 1/1, D1 1/2, D6 1/7, V2 2/7 calls and command buffers", eq(jc.counted, GT.RUNG_CLAIMS), JSON.stringify(jc.counted));
            ok("in that page every rung's words with hearing on equal them off, in all three frames", GT.RUNGS.every((g) => eq(jc.same[g], [true, true, true])));
            ok("in that page every rung asked at least once a frame with hearing on and never with it off; every way timed twice, every median finite", GT.RUNGS.every((g) => jc.per[g + ":on"].asks >= 1 && jc.per[g + ":off"].asks === 0) && Object.values(jc.per).every((x) => x.ms.n === 2 && Number.isFinite(x.ms.median)) && jc.size === 32);
        }
    }
}

// ============================================================================================================================================
sec("6. THE REGISTERED EXPERIMENT (size 256; the ladder of lone frames, hearing off and on; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runGapFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runGapFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran in a page and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean", `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 1515 axes, all ten ways 30 timed frames, the words checked in all 6 frames, the rungs counted as claimed", r.size === 256 && r.n === 1515 && Object.keys(r.per).length === 10 && Object.values(r.per).every((x) => x.ms.n === 30) && GT.RUNGS.every((g) => r.same[g].length === 6) && eq(r.counted, GT.RUNG_CLAIMS));
    ok("every time finite, min <= median <= p90 <= max; no page error", Object.values(r.per).every((x) => { const t = x.ms; return [t.min, t.median, t.p90, t.max].every(Number.isFinite) && t.min <= t.median && t.median <= t.p90 && t.p90 <= t.max; }) && r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 30 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of GT.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", GT.forecastRows(r).every((x) => (r.software && /^U[3-7]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("7. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast U8: ${secs <= 120 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 120 s (the section 7 line is the last the gate prints before its verdict)`);
    ok("U8 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, and the command's and the timing module's headers name the same section and commit",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\*\\*" + id + "\\*\\*").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && ["tools/ship/flyGap.mjs", "brain/flyGapTiming.mjs"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").split("\n")[0].includes(`section ${R.section} (committed at ${R.registeredAt}`))); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
