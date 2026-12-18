// WebGLEngine/tools/ship/flyModelStep-selfcheck.mjs -- UNNUMBERED. The gate of brain/flyModelFast.mjs (the fast model, the phased copy, the measurement, the rows of register 48) and of tools/ship/flyModelStep.mjs (the command).
// Registered first: brain/FLY_ENGINE_VIEW_WIP.md section 48 (committed at 14b3ee690, before any of the code). Nothing here asserts on time.
//
// WHAT IT CHECKS (sections): 1 the registration, the constants and the bounds against the register's own table; 2 the fast model BIT FOR BIT against the reference (createModel) over random frames, the three data types, the
// configurations, the unit sets, the first frame, reset, two models side by side; 3 every refusal, by name; 4 the units' box corners against the reference's boxSum; 5 the needed share; 6 the phased copy and its clock; 7 sameStep; 8 measureStep on scripted
// models and a virtual clock (equality, alternation, the clocks, the phases, every refusal); 9 the forecast rows at their edges; 10 the report; 11 the command's options, page script and run on a scripted page runner; 12 the
// command's main; 13 a SMALL REAL RUN (12 frames, 1 repetition) whose equality is graded and whose TIMING IS NOT PRINTED (the registered reading is the command's own run, committed unread); 13b the registered measurement
// itself, printed, once the committed local reading exists (so the rig's gate prints it and this box's does not before that); 14 the gate's own cost.
//
// SABOTAGE LOG (2026-12-18). Three lists of mutants, each one a single edit of the file named, run in three scratch copies with the gate stopped at its FIRST red row (a mutant is red BY NAME of that row):
//   brain/flyModelFast.mjs part 1 (171): the constants and their freezing, whole(), pos(), every refusal of checkModel and checkFrame, unitsOf, boxCorners (each rounding, each clip, each corner, the arm order and strides, the -1 marker),
//     boxAt (term order, sign, the empty test), neededShare (each guard, each reading of a corner, the denominator), the fast step (both coefficients, each float32 rounding, each term of the high-pass, the rectifiers, both
//     half-detectors, the raster edges, the table fills, the low-pass, the first frame, reset, the four arms, the thresholds, the flag, the count, tables(), the units returned);
//   brain/flyModelFast.mjs part 2 (193): the phased copy (its clock, each stamp merged into its neighbour, each arithmetic term), sameStep, readEnv and every refusal and default of measureStep, the equality pass (counts, series,
//     first difference), the timing passes (order, alternation, sinks, repetitions), the phases (samples, medians, shares, total), every forecast row at its edge, gateRow, the report's lines, REGISTRATION;
//   tools/ship/flyModelStep.mjs (128): the spec, readOptions (each edge, each default), the page script, stepArgs, rowsOf, runStep (each kit part, each note), main (the --eyemap refusal, every exit code, every message).
// FIRST PASS: 492 mutants, 59 of them 0 RED (12 percent). The holes, and what closed each (rows added to this gate, each then re-run red BY NAME):
//   a frame whose height is wrong with the right length (FR4); units = [] meaning every pixel (U1); a reset right after a step with units active, the reused flag buffer not cleared (FM42); L0 and L1 never told apart because the
//   arms are huge (FM53 FM56: thresholds of 5000 and 9000 now); cutoffs that never mattered (cutoffs of 20 and 30 now); the order of boxAt's four terms (BX1 BX3 BX5: the bit-for-bit comparison on 20000 sets of values of widely different
//   size, which random integral images do NOT show, the subtractions being exact); an arm empty in y alone (BC11); the inner arrays of FAST_REGISTERED not frozen (K12); sameStep with a shorter or longer list (SS3); a flight or
//   units that are a string (RE5 RE7); the defaults of phaseReps and warmReps (RE16 RE17: the counts of models made); the factories' arguments and the clock handed to the phased copy (MS1 MS2 MS30); the needed share read with
//   the environment's own side and units (MS42 MS43); each model's own series (MS4 MS5 MS16); the FIRST of several differences (MS7); the phased copy held against the reference and not the fast model (MS12); every phase sample
//   and not the first, the median and not the p90 (MS31 MS35); a phase total of 0 (MS34); a stamp merged into its neighbour on a real run (PH8: every phase of 300 units on 200 x 150 above 1 microsecond); the default clock (PH25); the
//   page's series (FC4 FC9 FC10); an infinite ratio (FC34); M11 at the exact bound (FC45); the forecast line's detail (RP18); gateRow on a value that is not a number (GR2); the command's defaults (R16 RS1 RS2), each kind's own
//   frames (RS14), the engine root (RS26), a page that says ok: false with a result (RS29), no agent (RS37), the cut of a long write error (MA30), and the try-out's page on a machine that has one (PS14: the page ran or the gate is red).
// SECOND PASS, the same 492 against the gate as it stands: 480 red by name, 12 still 0 RED, all 12 DECLARED UNOBSERVABLE, each for a reason:
//   P1 (pos at 0 returns -0: no flag reads the sign of a zero), NS4 and NS5 (a corner offset is never 0 and an empty one is -1, which the maxima ignore), FM65 (the first frame writes xprev), FM9 (the high-pass sum of float32 values is
//   exact in double in either order), PH3 (a scale of 1 maps a value to itself), PH28 (the half-detector arrays are never written on the last column and row, so they are zero for ever), MS19 (an else branch that touches nothing),
//   MS41 (a guard for a flight with no steps, which readEnv refuses), FC49 (Number.isFinite of null is false already), MA4 (the option's name is cut at the = and equals the literal), MA39 (an import nobody reads).
// Not mutated: this gate's own helpers (battery, frames, bytesEqual, the scripted models): they are held only through the 480 reds above.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyModelStep.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
// BEFORE the command is imported: it must run only as the entry point (a command that ran on import would start a real measurement and a page from inside this gate).
{
    const cmdText = fs.readFileSync(CMD, "utf8");
    if (!/\nconst isMain = process\.argv\[1\] && import\.meta\.url === pathToFileURL\(process\.argv\[1\]\)\.href;\nif \(isMain\) exitCleanly\(await main\(process\.argv\.slice\(2\), \{ out: \(l\) => console\.log\(l\), err: \(l\) => console\.error\(l\) \}\)\);/.test(cmdText)) {
        finished = true; console.log("  FAIL  the command runs only as the entry point: `const isMain = ...` and `if (isMain) exitCleanly(await main(process.argv.slice(2), { out, err }))` are what the command ends with"); process.exit(1);
    }
}
const X = await import("./flyModelStep.mjs");
const FM = await import("../../brain/flyModelFast.mjs");
const M = await import("../../brain/flyEmdLplc2Gf.mjs");
const B = await import("../../brain/flyEyeToFrame.mjs");
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const throwsWith = (f, re) => { try { f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const rejectsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const read = (p) => fs.readFileSync(path.join(ENG, p), "utf8");
let seed = 20261218; const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const frames = (w, h, k, T, big = 0.1) => { const out = []; let base = Float32Array.from({ length: w * h }, () => rnd()); for (let i = 0; i < k; i++) { const d = new T(w * h); for (let p = 0; p < w * h; p++) d[p] = Math.min(1, Math.max(0, base[p] + (rnd() - 0.5) * (i % 5 === 0 ? 6 * big : big))); out.push({ w, h, data: T === Array ? Array.from(d) : d }); base = Float32Array.from(d); } return out; };
const ARRAY = Array;

// ============================================================================================================================================
sec("1. THE REGISTRATION, THE CONSTANTS AND THE BOUNDS, against the register's own table");
{
    const R = FM.REGISTRATION, note = read(R.note), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
    const rowOf = (id) => { const m = body.match(new RegExp("^\\| " + id + " \\|.*$", "m")); return m ? m[0] : ""; };
    ok("REGISTRATION names section 48 of the register, committed at 14b3ee690, with the 12 forecasts M1 to M12; frozen; the command re-exports the same", Object.isFrozen(R) && Object.isFrozen(R.forecasts) && R.section === 48 && R.registeredAt === "14b3ee690" && R.forecasts.length === 12 && R.forecasts.every((id, i) => id === "M" + (i + 1)) && X.REGISTRATION === R);
    ok("the register has section 48 and a table row for every one of the 12 forecasts", head >= 0 && R.forecasts.every((id) => rowOf(id) !== ""));
    const T = FM.FAST_THRESHOLDS, rows = Object.fromEntries(R.forecasts.map((id) => [id, rowOf(id)]));
    ok("the bounds in the code are the register's: 1.2 x, 2.0 x, 3.0 x; 1.0 ms; 30 percent; 1.5 x of the median", T.ratioLow === 1.2 && T.ratioMid === 2.0 && T.ratioHigh === 3.0 && T.fastMs === 1.0 && T.pageWithin === 0.30 && T.p90Over === 1.5 && /at least 1\.2 x faster/.test(rows.M6) && /at least 2\.0 x faster/.test(rows.M7) && /at least 3\.0 x faster/.test(rows.M8) && /<= 1\.0 ms in node/.test(rows.M9) && /within 30%/.test(rows.M10) && /<= 1\.5 x its own median/.test(rows.M11));
    ok("the shares and the footprint (5 percent, 10 percent, 90 percent) and the rig's (1.0 ms, 1.5 x, 120 s) are the register's", T.unitsShare === 0.05 && T.scaleShare === 0.10 && T.needed === 0.9 && T.rigMs === 1.0 && T.rigRatio === 1.5 && T.gateSeconds === 120 && /under 5% of the reference's step, and the scaling \(the allocation\) under 10%/.test(rows.M4) && /at least 90% of the frame's pixels/.test(rows.M5) && /<= 1\.0 ms and at least 1\.5 x faster/.test(rows.M12) && /120 s or less/.test(rows.M12));
    ok("the configuration is the registered one: 7 repetitions after 1 warm-up, 3 phase repetitions, LOOM RECEDE PASS, mosaic then smooth, 200 x 150; all frozen, and the six phases in the register's order", Object.isFrozen(T) && Object.isFrozen(FM.FAST_REGISTERED) && Object.isFrozen(FM.PHASES) && Object.isFrozen(FM.FAST_REGISTERED.stimuli) && Object.isFrozen(FM.FAST_REGISTERED.variants) && FM.FAST_REGISTERED.reps === 7 && FM.FAST_REGISTERED.warmReps === 1 && FM.FAST_REGISTERED.phaseReps === 3 && eq(FM.FAST_REGISTERED.stimuli, ["loom", "recede", "pass"]) && eq(FM.FAST_REGISTERED.variants, ["mosaic", "smooth"]) && FM.FAST_REGISTERED.w === 200 && FM.FAST_REGISTERED.h === 150 && eq(FM.PHASES, ["scale", "filters", "halves", "lowpass", "integrals", "units"]));
    const src = read("brain/flyModelFast.mjs");
    ok("the module imports nothing of node's, so a page can load it (no `node:` import, no `process`, no `fs`)", !/from "node:/.test(src) && !/\bprocess\./.test(src) && !/\brequire\(/.test(src));
    ok("the module's header says the reference is not touched, the answer is bit for bit, and nothing is asserted on time", /createModel is the REFERENCE and is not touched/.test(src) && /bit for bit/.test(src) && /NOTHING IS ASSERTED ON TIME/.test(src));
}

// ============================================================================================================================================
sec("2. THE FAST MODEL AGAINST THE REFERENCE, BIT FOR BIT");
const bytesEqual = (a, b) => a.length === b.length && Buffer.compare(Buffer.from(a.buffer, a.byteOffset, a.byteLength), Buffer.from(b.buffer, b.byteOffset, b.byteLength)) === 0;
const battery = (opts) => {
    const { w, h, units = null, params = {}, T = Float32Array, k = 30, big = 0.1, resetAt = -1 } = opts, fr = frames(w, h, k, T, big);
    const ref = M.createModel({ w, h, units, params }), mapped = M.createModel({ w, h, units, params, keepMaps: true }), fast = FM.createFastModel({ w, h, units, params }), ph = FM.createPhasedModel({ w, h, units, params });
    let bad = 0, live = 0, steps = 0, nzAct = 0, tabBad = 0, tabSteps = 0, mixed = 0;
    fr.forEach((f, i) => {
        if (i === resetAt) { ref.reset(); mapped.reset(); fast.reset(); ph.reset(); }
        const a = ref.step(f), m = mapped.step(f), b = fast.step(f), c = ph.step(f); steps++; if (a.nAct > 0) live++; nzAct += a.nAct;
        if (a.nAct > 0 && a.nAct < a.active.length) mixed++;
        if (!FM.sameStep(a, b) || !FM.sameStep(a, c) || !FM.sameStep(a, m)) bad++;
        if (m.maps) { tabSteps++; const t = fast.tables(); if (!bytesEqual(M.integral(m.maps.dh, w, h), t.Ih) || !bytesEqual(M.integral(m.maps.dv, w, h), t.Iv)) tabBad++; }
    });
    return { steps, bad, live, nzAct, tabBad, tabSteps, mixed };
};
{
    const units = [{ x: 30, y: 40 }, { x: 100, y: 75 }, { x: 150, y: 20 }];
    const cases = [["Float32Array", Float32Array], ["Float64Array", Float64Array], ["plain array", ARRAY]];
    for (const [name, T] of cases) {
        const r = battery({ w: 48, h: 36, units: [{ x: 10, y: 12 }, { x: 24, y: 18 }, { x: 38, y: 9 }, { x: 5, y: 30 }], T, k: 40, big: 0.5, params: { rfSide: 24, L0: -10000, L1: -10000 } });
        ok(`${name} frames: the fast model and the phased copy equal the reference on every step (nAct and every unit's flag), the fast model's two summed-area tables equal the reference's half-detector maps' tables BYTE for byte, and the comparison is LIVE (some steps with SOME units active, some with all or none)`, r.bad === 0 && r.tabBad === 0 && r.steps === 40 && r.tabSteps === 39 && r.mixed >= 8, `${r.steps} steps, ${r.mixed} with some units active, ${r.bad} differ, ${r.tabBad} of ${r.tabSteps} tables differ`);
    }
    const group = (name, list, extra) => {
        let steps = 0, bad = 0, live = 0, tabBad = 0, tabSteps = 0;
        for (const params of list) { const r = battery({ w: 48, h: 36, units: [{ x: 10, y: 12 }, { x: 24, y: 18 }, { x: 38, y: 9 }, { x: 5, y: 30 }, { x: 24, y: 2 }], k: 36, big: 0.5, params: { rfSide: 24, L0: -10000, L1: -10000, ...params }, ...extra }); steps += r.steps; bad += r.bad; live += r.live; tabBad += r.tabBad; tabSteps += r.tabSteps; }
        ok(name, bad === 0 && tabBad === 0 && steps === 36 * list.length && tabSteps === 35 * list.length && live >= 4 * list.length, `${steps} steps, ${live} live, ${bad} differ, ${tabBad} of ${tabSteps} tables differ`);
    };
    group("the polarities (both, off, on) and the ON gain (0, 0.5, 2) equal the reference", [{ polarity: "both" }, { polarity: "off" }, { polarity: "on" }, { onGain: 0 }, { onGain: 0.5 }, { onGain: 2 }]);
    group("the integration (multiplicative, additive) and L0 and L1 (positive, zero, negative) equal the reference", [{ integration: "multiplicative" }, { integration: "additive" }, { L1: -2, L0: 0.5 }, { L0: 0, L1: 0 }, { integration: "additive", L1: -1 }, { L0: -5000, L1: 9000 }, { L0: 9000, L1: -5000 }, { integration: "additive", L0: -5000, L1: 9000 }, { integration: "additive", L0: 9000, L1: -5000 }]);
    group("the cutoffs, the time constants, the step and the luminance scale equal the reference", [{ cutOn: 0.01, cutOff: 0.1 }, { cutOn: 20, cutOff: 30 }, { cutOn: 30, cutOff: 20 }, { tauHP: 0.1, tauLP: 0.02 }, { step: 0.02 }, { lumScale: 1 }, { lumScale: 255 }, { lumScale: 3.7 }]);
    group("the receptive field's side (12, 24, 33, 40, 100: boxes clipped by the frame, empty boxes) equals the reference", [{ rfSide: 12 }, { rfSide: 24 }, { rfSide: 33 }, { rfSide: 40 }, { rfSide: 100 }]);
    const edge = battery({ w: 32, h: 24, units: [{ x: 0, y: 0 }, { x: 31, y: 23 }, { x: -5, y: 12 }, { x: 40, y: 12 }, { x: 16.5, y: 11.25 }, { x: 16, y: -9 }, { x: 16, y: 30 }], k: 40, big: 0.5, params: { rfSide: 20, L0: -10000, L1: -10000 } });
    ok("units on the frame's corners, outside it, and at fractional places (boxes clipped, rounded, empty) equal the reference", edge.bad === 0 && edge.tabBad === 0 && edge.steps === 40 && edge.live >= 4, `${edge.live} live, ${edge.bad} differ, ${edge.tabBad} tables differ`);
    const every = battery({ w: 14, h: 10, units: null, k: 30, big: 0.5, params: { rfSide: 6, L0: -10000, L1: -10000 } });
    ok("units = null (a unit at every pixel) equals the reference", every.bad === 0 && every.tabBad === 0 && every.live >= 6, `${every.live} live, ${every.bad} differ, ${every.tabBad} tables differ`);
    const one = battery({ w: 30, h: 20, units: [{ x: 15, y: 10 }], k: 40, big: 0.5, params: { rfSide: 12, L0: -10000, L1: -10000 } });
    ok("one unit equals the reference", one.bad === 0 && one.tabBad === 0 && one.live >= 3, `${one.live} live, ${one.tabBad} tables differ`);
    const real = battery({ w: 200, h: 150, units, k: 14, big: 0.5, params: { L0: -10000, L1: -10000 } });
    ok("the registered frame size, 200 x 150, with the default parameters but a low threshold, equals the reference", real.bad === 0 && real.tabBad === 0 && real.steps === 14 && real.live >= 3, `${real.live} live, ${real.tabBad} tables differ`);
    const def = battery({ w: 200, h: 150, units, k: 12, big: 0.5 });
    ok("...and with the default parameters (L0 = L1 = 2) it equals the reference", def.bad === 0 && def.steps === 12);
    const rs = battery({ w: 48, h: 36, units: [{ x: 10, y: 12 }, { x: 24, y: 18 }], k: 30, big: 0.5, resetAt: 12, params: { rfSide: 24, L0: -10000, L1: -10000 } });
    ok("reset() mid-sequence: the three models restart together and equal the reference", rs.bad === 0 && rs.steps === 30 && rs.live >= 3);
    // two models side by side, interleaved, and the first frame
    const u2 = [{ x: 10, y: 12 }, { x: 24, y: 18 }, { x: 38, y: 9 }], fa = frames(48, 36, 20, Float32Array, 0.5), fb = frames(48, 36, 20, Float32Array, 0.5), pp = { rfSide: 24, L0: -10000, L1: -10000 };
    const ra = M.createModel({ w: 48, h: 36, units: u2, params: pp }), rb = M.createModel({ w: 48, h: 36, units: u2, params: pp }), xa = FM.createFastModel({ w: 48, h: 36, units: u2, params: pp }), xb = FM.createFastModel({ w: 48, h: 36, units: u2, params: pp });
    let badAB = 0, firstOk = true;
    for (let i = 0; i < 20; i++) { const a1 = ra.step(fa[i]), a2 = xa.step(fa[i]), b1 = rb.step(fb[i]), b2 = xb.step(fb[i]); if (!FM.sameStep(a1, a2) || !FM.sameStep(b1, b2)) badAB++; if (i === 0) firstOk = a2.nAct === 0 && b2.nAct === 0 && Array.from(a2.active).every((x) => x === 0) && a2.active.length === 3; }
    ok("two fast models stepped alternately share nothing: each equals its own reference", badAB === 0);
    ok("the first frame gives nAct 0 and every flag 0 (the reference's), and the second uses the first as the previous frame", firstOk);
    const m1 = FM.createFastModel({ w: 48, h: 36, units: u2, params: pp }), s1 = m1.step(fa[0]), s2 = m1.step(fa[1]);
    ok("`active` is the model's own buffer, reused by the next step (documented); `L` and `maps` are null; the units and the params are returned", s1.active === s2.active && s1.L === null && s1.maps === null && s2.L === null && s2.maps === null && eq(m1.units, u2) && m1.params.rfSide === 24 && m1.params.lumScale === 255);
    const mm = FM.createFastModel({ w: 48, h: 36, units: u2, params: pp }), mr = M.createModel({ w: 48, h: 36, units: u2, params: pp }); mm.step(fa[0]); mr.step(fa[0]);
    const snap = Uint8Array.from(mm.step(fa[1]).active), want = mr.step(fa[1]).active;
    ok("the flags read right after the step are the reference's (the buffer holds the step's own result)", eq(Array.from(snap), Array.from(want)));
    const nu = battery({ w: 48, h: 36, units: [], k: 6, big: 0.5, params: { rfSide: 24 } }), nm = FM.createFastModel({ w: 8, h: 6, units: [] }), nz = { w: 8, h: 6, data: new Float32Array(48) };
    ok("an EMPTY list of units is a model with no units (as the reference's), not one unit at every pixel: nAct 0, no flags, the three models equal", nu.bad === 0 && nu.steps === 6 && nm.units.length === 0 && nm.step(nz).active.length === 0 && nm.step(nz).nAct === 0);
    {
        const ru = [{ x: 10, y: 12 }, { x: 24, y: 18 }, { x: 38, y: 9 }], pq = { rfSide: 24, L0: -10000, L1: -10000 }, fz = frames(48, 36, 14, Float32Array, 0.5);
        const r1 = M.createModel({ w: 48, h: 36, units: ru, params: pq }), f1 = FM.createFastModel({ w: 48, h: 36, units: ru, params: pq }), p1 = FM.createPhasedModel({ w: 48, h: 36, units: ru, params: pq });
        let before = -1, i = 0;
        for (; i < fz.length; i++) { r1.step(fz[i]); const q = f1.step(fz[i]); p1.step(fz[i]); if (q.nAct > 0) { before = q.nAct; break; } }
        r1.reset(); f1.reset(); p1.reset();
        const a = r1.step(fz[(i + 1) % fz.length]), b = f1.step(fz[(i + 1) % fz.length]), c = p1.step(fz[(i + 1) % fz.length]);
        ok("reset() right after a step with units active: the next (first) frame has nAct 0 and EVERY flag cleared, in the fast model and the phased copy, as the reference's (the reused buffer is cleared)", before > 0 && a.nAct === 0 && FM.sameStep(a, b) && FM.sameStep(a, c) && Array.from(b.active).every((x) => x === 0), `${before} units were active before the reset`);
    }
}

// ============================================================================================================================================
sec("3. THE REFUSALS, by name");
{
    const mk = (o) => () => FM.createFastModel({ w: 48, h: 36, units: [{ x: 10, y: 10 }], ...o }), mp = (o) => () => FM.createPhasedModel({ w: 48, h: 36, units: [{ x: 10, y: 10 }], ...o });
    ok("keepMaps is refused by name, by both models", throwsWith(mk({ keepMaps: true }), /flyModelFast\.createFastModel: keepMaps is not taken/) && throwsWith(mp({ keepMaps: true }), /flyModelFast\.createPhasedModel: keepMaps is not taken/));
    ok("downGain (any number) is refused by name, by both models", throwsWith(mk({ params: { downGain: 1 } }), /createFastModel: downGain is not taken/) && throwsWith(mk({ params: { downGain: 0 } }), /createFastModel: downGain is not taken/) && throwsWith(mp({ params: { downGain: 1 } }), /createPhasedModel: downGain is not taken/));
    ok("surroundKappa (any number) is refused by name, by both models", throwsWith(mk({ params: { surroundKappa: 1 } }), /createFastModel: surroundKappa is not taken/) && throwsWith(mk({ params: { surroundKappa: 0 } }), /createFastModel: surroundKappa is not taken/) && throwsWith(mp({ params: { surroundKappa: 2 } }), /createPhasedModel: surroundKappa is not taken/));
    ok("a frame under 4 x 4 is refused, and the check is `at least 4` (4 x 4 is taken)", throwsWith(() => FM.createFastModel({ w: 3, h: 10 }), /at least 4 x 4, got 3 x 10/) && throwsWith(() => FM.createFastModel({ w: 10, h: 3 }), /at least 4 x 4, got 10 x 3/) && throwsWith(() => FM.createPhasedModel({ w: 3, h: 10 }), /at least 4 x 4/) && !throwsWith(() => FM.createFastModel({ w: 4, h: 4, units: [{ x: 1, y: 1 }] }), /./));
    ok("a negative ON gain, a polarity and an integration that are not named are refused by name; 0 is taken", throwsWith(mk({ params: { onGain: -1 } }), /onGain is a number at least 0, got -1/) && throwsWith(mk({ params: { polarity: "left" } }), /polarity is both, off or on, got "left"/) && throwsWith(mk({ params: { integration: "max" } }), /integration is multiplicative or additive, got "max"/) && !throwsWith(mk({ params: { onGain: 0 } }), /./) && throwsWith(mp({ params: { polarity: "x" } }), /polarity is both, off or on/) && throwsWith(mp({ params: { integration: "x" } }), /integration is multiplicative or additive/) && throwsWith(mp({ params: { onGain: -1 } }), /onGain is a number at least 0/));
    ok("the phased copy wants a clock", throwsWith(mp({ now: 5 }), /createPhasedModel: now -- a clock/));
    const m = FM.createFastModel({ w: 8, h: 6, units: [{ x: 3, y: 3 }] }), good = { w: 8, h: 6, data: new Float32Array(48) };
    ok("a frame of the wrong size, no frame, no data, the wrong data type and the wrong length are refused by name", throwsWith(() => m.step({ w: 9, h: 6, data: new Float32Array(54) }), /step: the frame is 9 x 6, the model 8 x 6/) && throwsWith(() => m.step(null), /step: a frame \{ w, h, data \}/) && throwsWith(() => m.step({ w: 8, h: 6 }), /a frame \{ w, h, data \}/) && throwsWith(() => m.step({ w: 8, h: 6, data: new Uint8Array(48) }), /data is a Float32Array, a Float64Array or an array/) && throwsWith(() => m.step({ w: 8, h: 6, data: new Float32Array(47) }), /data has 47 values for 8 x 6 pixels/) && !throwsWith(() => m.step(good), /./));
    const pm = FM.createPhasedModel({ w: 8, h: 6, units: [{ x: 3, y: 3 }] });
    ok("the phased copy refuses the same frames, by name", throwsWith(() => pm.step({ w: 9, h: 6, data: new Float32Array(54) }), /step: the frame is 9 x 6/) && throwsWith(() => pm.step({ w: 8, h: 6, data: new Uint8Array(48) }), /Float32Array, a Float64Array or an array/));
    ok("a frame whose height (or width) is wrong but whose data has the model's length is refused by name: the sizes are checked apart from the length, by both models", throwsWith(() => m.step({ w: 8, h: 5, data: new Float32Array(48) }), /the frame is 8 x 5, the model 8 x 6/) && throwsWith(() => m.step({ w: 6, h: 8, data: new Float32Array(48) }), /the frame is 6 x 8, the model 8 x 6/) && throwsWith(() => pm.step({ w: 8, h: 5, data: new Float32Array(48) }), /the frame is 8 x 5/) && throwsWith(() => pm.step({ w: 6, h: 8, data: new Float32Array(48) }), /the frame is 6 x 8/));
}

// ============================================================================================================================================
sec("4. THE UNITS' BOX CORNERS, against the reference's boxSum");
{
    const w = 40, h = 30, W = w + 1, m = Float64Array.from({ length: w * h }, () => rnd() * 3 - 1), I = M.integral(m, w, h);
    const sums = (ux, uy, side) => { const cr = FM.boxCorners(w, h, ux, uy, side); return ux.map((cx, k) => ["r", "l", "d", "u"].map((nm, a) => { const o = 16 * k + 4 * a; return FM.boxAt(I, cr, o); })); };
    const xs = [], ys = []; for (let i = 0; i < 60; i++) { xs.push(rnd() * 60 - 10); ys.push(rnd() * 46 - 8); }
    xs.push(0, 40, 20, 20.5, -30, 70, 13.37); ys.push(0, 30, -50, 15.5, 15, 15, 99);
    for (const side of [10, 24, 33, 100]) {
        const got = sums(xs, ys, side); let bad = 0, empty = 0;
        xs.forEach((cx, k) => { const a = M.crossArms(cx, ys[k], side); ["r", "l", "d", "u"].forEach((nm, q) => { const want = M.boxSum(I, w, h, ...a[nm]); if (want === 0) empty++; if (!Object.is(want, got[k][q])) bad++; }); });
        ok(`side ${side}: every arm's corners sum to the reference's boxSum bit for bit (empty boxes give 0), over ${xs.length} units`, bad === 0 && (side !== 100 || empty > 0), `${empty} empty boxes, ${bad} differ`);
    }
    ok("boxAt is the reference's four-term sum IN THE REFERENCE'S ORDER, bit for bit, on 20000 sets of four values of widely different size (a reordering of the terms changes bits here), reads at the offset it is given, and gives 0 for an empty box (a first corner of -1; a first corner of 0 is a corner)", (() => { let bad = 0; const I = new Float64Array(4), c4 = Int32Array.from([0, 1, 2, 3]); for (let i = 0; i < 20000; i++) { for (let q = 0; q < 4; q++) I[q] = (rnd() - 0.5) * Math.pow(10, rnd() * 8 - 4); if (!Object.is(I[0] - I[1] - I[2] + I[3], FM.boxAt(I, c4, 0))) bad++; } return bad === 0; })() && FM.boxAt(Float64Array.from([5, 1, 2, 3]), Int32Array.from([-1, 1, 2, 3, 0, 1, 2, 3]), 0) === 0 && FM.boxAt(Float64Array.from([5, 1, 2, 3]), Int32Array.from([-1, 1, 2, 3, 0, 1, 2, 3]), 4) === 5 - 1 - 2 + 3 && FM.boxAt(Float64Array.from([9, 1, 2, 3]), Int32Array.from([0, 1, 2, 3]), 0) === 9 - 1 - 2 + 3);
    ok("a unit wholly above, below or to the right of the frame has all its corners -1 as well (an arm empty in y alone is empty: strictly the reference's boxSum)", FM.boxCorners(8, 6, [3], [-30], 6).every((x) => x === -1) && FM.boxCorners(8, 6, [3], [60], 6).every((x) => x === -1) && FM.boxCorners(8, 6, [60], [3], 6).every((x) => x === -1));
    const cr = FM.boxCorners(8, 6, [3], [3], 6);
    ok("a unit wholly outside the frame has all sixteen corners -1 (every arm empty); a unit inside has its first arm's four offsets in a table of 9 columns: far corner (by 4, bx 6) 42, then 24, 40, 22", FM.boxCorners(8, 6, [-30], [3], 6).every((x) => x === -1) && eq(Array.from(FM.boxCorners(8, 6, [3], [3], 6).slice(0, 4)), [42, 24, 40, 22]));
    ok("a unit's corners are 16 integers: four arms of four, in the order r, l, d, u, and the offsets index a table of w + 1 columns", FM.boxCorners(8, 6, [4, 2], [3, 3], 6).length === 32 && FM.boxCorners(8, 6, [4], [3], 6) instanceof Int32Array);
}

// ============================================================================================================================================
sec("5. THE NEEDED SHARE");
{
    const a = FM.neededShare(200, 150, [{ x: 100, y: 75 }], 100);
    ok("one unit at the centre of 200 x 150 with side 100 needs 151 x 126 pixels: the top-left rectangle up to its far corner, plus one pixel for the half-detectors", a.needW === 151 && a.needH === 126 && a.share === (151 * 126) / (200 * 150));
    ok("units that reach the frame's far edges need all of it (share 1)", FM.neededShare(200, 150, [{ x: 190, y: 140 }], 100).share === 1 && FM.neededShare(20, 10, null, 6).share === 1);
    const b = FM.neededShare(200, 150, [{ x: 20, y: 20 }], 40);
    ok("a unit near the top-left corner with a small side needs a small rectangle; units in the bottom-right need more than those in the top-left", b.share < 0.2 && FM.neededShare(200, 150, [{ x: 150, y: 100 }], 40).share > b.share && FM.neededShare(200, 150, [{ x: 20, y: 20 }, { x: 150, y: 100 }], 40).share === FM.neededShare(200, 150, [{ x: 150, y: 100 }], 40).share);
    ok("the default side is the model's (100): the same share with and without it", FM.neededShare(200, 150, [{ x: 100, y: 75 }]).share === a.share);
    ok("a unit wholly outside the frame needs one pixel (its arms are empty, the half-detector's neighbour is one more); no units reaching anywhere needs the rectangle 1 x 1", (() => { const z = FM.neededShare(200, 150, [{ x: -500, y: -500 }], 100); return z.needW === 1 && z.needH === 1 && z.share === 1 / 30000; })());
    ok("the sizes are refused by name", throwsWith(() => FM.neededShare(0, 10, null), /neededShare: w 0 -- a whole number, at least 1/) && throwsWith(() => FM.neededShare(10, 1.5, null), /neededShare: h 1\.5 -- a whole number, at least 1/));
}

// ============================================================================================================================================
sec("6. THE PHASED COPY, ON A SCRIPTED CLOCK");
{
    let calls = 0; const inc = [0, 1, 4, 6, 1, 2, 1]; let t = 0;
    const now = () => { const c = calls++; if (c === 0) return t; t += inc[(c - 1) % 7]; return t; };
    const m = FM.createPhasedModel({ w: 12, h: 8, units: [{ x: 6, y: 4 }], now, params: { rfSide: 6 } }), fr = frames(12, 8, 5, Float32Array);
    fr.forEach((f) => m.step(f));
    ok("six phases, in the register's order, each one entry per step except the first frame's (it does none of them)", eq(Object.keys(m.phases), FM.PHASES) && FM.PHASES.every((p) => m.phases[p].length === 4));
    ok("each phase is the clock's interval between its two stamps: scale 1, filters 4, halves 6, lowpass 1, integrals 2, units 1 (a clock that moves by different amounts between the stamps tells them apart)", eq(m.phases.scale, [1, 1, 1, 1]) && eq(m.phases.filters, [4, 4, 4, 4]) && eq(m.phases.halves, [6, 6, 6, 6]) && eq(m.phases.lowpass, [1, 1, 1, 1]) && eq(m.phases.integrals, [2, 2, 2, 2]) && eq(m.phases.units, [1, 1, 1, 1]));
    ok("the first frame's step takes ONE stamp (the others are not read), and a step after it takes seven", calls === 1 + 4 * 7);
    const m2 = FM.createPhasedModel({ w: 12, h: 8, units: [{ x: 6, y: 4 }], params: { rfSide: 6, L0: -10000, L1: -10000 } });
    ok("with the real clock the phases are numbers that are not negative; the model's own `phases` is the one it returns", (() => { frames(12, 8, 4, Float32Array).forEach((f) => m2.step(f)); return FM.PHASES.every((p) => m2.phases[p].length === 3 && m2.phases[p].every((x) => Number.isFinite(x) && x >= 0)); })());
    {
        const grid = []; for (let y = 0; y < 15; y++) for (let x = 0; x < 20; x++) grid.push({ x: x * 10 + 5, y: y * 10 + 5 });
        const m4 = FM.createPhasedModel({ w: 200, h: 150, units: grid, params: { L0: -10000, L1: -10000 } });
        frames(200, 150, 7, Float32Array, 0.5).forEach((f) => m4.step(f));
        const med = (a) => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
        ok("with NO clock given the phased copy reads performance.now, and on a real 200 x 150 run with 300 units EVERY phase takes time (each median over 6 steps above 1 microsecond: a stamp taken twice in a row, or a phase merged into its neighbour, gives zero or a few nanoseconds)", FM.PHASES.every((p) => m4.phases[p].length === 6 && med(m4.phases[p]) > 0.001), FM.PHASES.map((p) => `${p} ${med(m4.phases[p]) > 0.001 ? "ok" : "ZERO"}`).join(" "));
    }
    ok("reset() starts a new sequence: the next step is a first frame again (no phase added)", (() => { const m3 = FM.createPhasedModel({ w: 12, h: 8, units: [{ x: 6, y: 4 }], params: { rfSide: 6 } }); const f = frames(12, 8, 3, Float32Array); m3.step(f[0]); m3.step(f[1]); m3.reset(); m3.step(f[2]); return m3.phases.scale.length === 1; })());
}

// ============================================================================================================================================
sec("7. sameStep");
{
    const a = { nAct: 2, active: Uint8Array.from([1, 0, 1]) };
    ok("equal steps agree; a different count, a different flag, a different length, nothing and a step without flags do not", FM.sameStep(a, { nAct: 2, active: Uint8Array.from([1, 0, 1]) }) && !FM.sameStep(a, { nAct: 3, active: Uint8Array.from([1, 0, 1]) }) && !FM.sameStep(a, { nAct: 2, active: Uint8Array.from([1, 1, 0]) }) && !FM.sameStep(a, { nAct: 2, active: Uint8Array.from([1, 0]) }) && !FM.sameStep(a, null) && !FM.sameStep(null, a) && !FM.sameStep(a, { nAct: 2 }) && !FM.sameStep({ nAct: 2 }, a));
    ok("a shorter list of flags and a longer one, with every flag shared equal, are different steps (both ways)", !FM.sameStep({ nAct: 0, active: Uint8Array.from([0]) }, { nAct: 0, active: Uint8Array.from([0, 0]) }) && !FM.sameStep({ nAct: 0, active: Uint8Array.from([0, 0]) }, { nAct: 0, active: Uint8Array.from([0]) }));
    ok("the flag that differs is the LAST one, and the first one, each found", !FM.sameStep(a, { nAct: 2, active: Uint8Array.from([1, 0, 0]) }) && !FM.sameStep(a, { nAct: 2, active: Uint8Array.from([0, 0, 1]) }));
}

// ============================================================================================================================================
sec("8. measureStep, ON SCRIPTED MODELS AND A VIRTUAL CLOCK");
const scripted = (o = {}) => {
    const clk = { t: 0 }, log = [], st = { fastMade: 0 }, args = [];
    const out = (i) => ({ nAct: i % 5, active: Uint8Array.from([i % 2, 1, 0]) });
    const diffs = o.diffs || (o.diff ? [o.diff] : []);
    const mk = (kind, ms) => (a) => { log.push("make:" + kind); args.push([kind, a]); const id = kind === "fast" ? ++st.fastMade : 0; let i = 0; return { step() { clk.t += ms; const r = out(i); if (kind === "fast" && diffs.some((d) => id === d.made && i === d.step)) r.nAct += 1; i++; return r; } }; };
    const phasedFactory = (a) => { log.push("make:phased"); args.push(["phased", a]); let i = 0; const phases = { scale: [], filters: [], halves: [], lowpass: [], integrals: [], units: [] }; return { phases, step() { const r = out(i); if (o.phasedBad && i === 1) r.nAct += 1; if (o.phasedAt !== undefined && i === o.phasedAt) r.nAct += 1; if (i > 0) [1, 4, 6, 1, 2, 1].forEach((v, q) => phases[FM.PHASES[q]].push(v * (o.phaseMul ? o.phaseMul(i) : 1))); i++; return r; } }; };
    return { clk, log, args, env: { frames: { a: [{ id: 0 }, { id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }], b: [{ id: 0 }, { id: 1 }, { id: 2 }, { id: 3 }] }, units: [{ x: 20, y: 15 }], w: 40, h: 30, now: () => clk.t, reps: 2, warmReps: 1, phaseReps: 2, ref: mk("ref", 3), fast: mk("fast", 1), phased: phasedFactory, ...(o.env || {}) } };
};
{
    const s = scripted(), r = FM.measureStep(s.env);
    ok("equal models: 9 steps compared, none differ, the phased copy equal, no first difference", r.equal.steps === 9 && r.equal.bad === 0 && r.equal.phasedBad === 0 && r.equal.first === null && r.flights === 2 && r.steps === 9 && r.reps === 2);
    ok("the clocks: the reference's per-step ms are 3 on every step of every repetition (2 x 9), the fast model's 1; the ratio is 3; warm-up passes are not timed", r.ref.n === 18 && r.ref.median === 3 && r.ref.min === 3 && r.ref.max === 3 && r.fast.n === 18 && r.fast.median === 1 && r.ratio === 3);
    ok("the equality pass makes one reference, one fast and one phased model a flight; then warm-up (ref, ref, fast, fast), repetition 0 (ref, ref, fast, fast), repetition 1 REVERSED (fast, fast, ref, ref)", s.log.slice(0, 6).join(",") === "make:ref,make:fast,make:phased,make:ref,make:fast,make:phased" && s.log.slice(6, 18).join(",") === "make:ref,make:ref,make:fast,make:fast,make:ref,make:ref,make:fast,make:fast,make:fast,make:fast,make:ref,make:ref");
    ok("then the phased copy: phaseReps (2) x flights (2) models, and nothing after", s.log.slice(18).join(",") === "make:phased,make:phased,make:phased,make:phased" && s.log.length === 22);
    ok("the phases: medians 1, 4, 6, 1, 2, 1 ms, shares of the total 15 ms: 1/15, 4/15, 6/15, 1/15, 2/15, 1/15, and the phases sum to 15 ms a step", FM.PHASES.every((p, q) => r.phases[p].median === [1, 4, 6, 1, 2, 1][q] && Math.abs(r.phases[p].share - [1, 4, 6, 1, 2, 1][q] / 15) < 1e-12) && r.phaseTotalMs === 15);
    ok("the series are the models' own N_act, flight by flight: 0 1 2 3 4 on a, 0 1 2 3 on b, reference and fast", eq(r.series, { a: { ref: [0, 1, 2, 3, 4], fast: [0, 1, 2, 3, 4] }, b: { ref: [0, 1, 2, 3], fast: [0, 1, 2, 3] } }));
    const nd = FM.neededShare(40, 30, [{ x: 20, y: 15 }], 100);
    ok("the needed share is the units' on this frame size", eq(r.needed, nd));
    const d = scripted({ diff: { made: 2, step: 3 } }), rd = FM.measureStep(d.env);
    ok("a fast model that differs on the second flight's fourth step is counted once and NAMED: flight b, step 3, nAct, the reference's value and the fast model's", rd.equal.bad === 1 && rd.equal.first && rd.equal.first.flight === "b" && rd.equal.first.step === 3 && rd.equal.first.what === "nAct" && rd.equal.first.ref === 3 && rd.equal.first.fast === 4);
    const d2 = scripted({ diff: { made: 1, step: 0 } }), r2 = FM.measureStep(d2.env);
    ok("...a difference on the very first step is found, and the FIRST difference is kept when there are several", r2.equal.bad === 1 && r2.equal.first.flight === "a" && r2.equal.first.step === 0);
    ok("the series are each model's OWN N_act: a fast model that differs on the second flight's fourth step has 4 where the reference has 3, and nothing else differs", eq(rd.series, { a: { ref: [0, 1, 2, 3, 4], fast: [0, 1, 2, 3, 4] }, b: { ref: [0, 1, 2, 3], fast: [0, 1, 2, 4] } }));
    const dd2 = scripted({ diffs: [{ made: 1, step: 2 }, { made: 2, step: 3 }] }), rd2 = FM.measureStep(dd2.env);
    ok("with two differences (flight a step 2, flight b step 3) both are counted and the FIRST is the one kept", rd2.equal.bad === 2 && rd2.equal.first.flight === "a" && rd2.equal.first.step === 2 && rd2.equal.first.ref === 2 && rd2.equal.first.fast === 3);
    const mul = scripted({ phaseMul: (i) => [1, 2, 3, 10][i % 4], env: { params: { rfSide: 8 } } }), rm = FM.measureStep(mul.env);
    const want = {}; FM.PHASES.forEach((p, q) => { want[p] = []; for (let rep = 0; rep < 2; rep++) for (const len of [5, 4]) for (let i = 1; i < len; i++) want[p].push([1, 4, 6, 1, 2, 1][q] * [1, 2, 3, 10][i % 4]); });
    const wtot = FM.PHASES.reduce((a, p) => a + want[p].reduce((x, y) => x + y, 0), 0), stat = (a) => { const b = [...a].sort((x, y) => x - y); return { med: (b[(b.length - 1) >> 1] + b[b.length >> 1]) / 2, p90: b[Math.min(b.length - 1, Math.ceil(0.9 * b.length) - 1)] }; };
    ok("the phases use EVERY sample (steps whose phases differ: x1, x2, x3, x10): the median is the sample median, not the first sample and not the p90, and the share is the phase's sum over the grand total", FM.PHASES.every((p) => Math.abs(rm.phases[p].median - stat(want[p]).med) < 1e-9 && Math.abs(rm.phases[p].share - want[p].reduce((x, y) => x + y, 0) / wtot) < 1e-12) && FM.PHASES.some((p) => stat(want[p]).med !== stat(want[p]).p90) && Math.abs(rm.phaseTotalMs - wtot / want.scale.length) < 1e-9, `${want.halves.length} samples a phase`);
    const zph = scripted({ phaseMul: () => 0 }), rzph = FM.measureStep(zph.env);
    ok("phases that take no time have share 0 and median 0 (not NaN from 0 / 0), and the total is 0", FM.PHASES.every((p) => rzph.phases[p].share === 0 && rzph.phases[p].median === 0) && rzph.phaseTotalMs === 0);
    const u0 = mul.env.units;
    ok("the models are made with { w, h, units, params } exactly as the environment holds them (22 makes: reference, fast model and phased copy alike); the phased copies of the timing pass (4) get the environment's clock, no other model gets one; the needed share is read with the environment's own side (8), not the default 100 and not every pixel", mul.args.length === 22 && mul.args.every(([k, a]) => a.w === 40 && a.h === 30 && a.units === u0 && a.params && a.params.rfSide === 8) && mul.args.filter(([k, a]) => k !== "phased").every(([k, a]) => a.now === undefined) && mul.args.filter(([k, a]) => k === "phased" && a.now !== undefined).length === 4 && mul.args.filter(([k, a]) => k === "phased" && a.now === mul.env.now).length === 4 && eq(rm.needed, FM.neededShare(40, 30, u0, 8)) && rm.needed.share < 1 && rm.needed.share !== FM.neededShare(40, 30, null, 8).share, `needs ${rm.needed.needW} x ${rm.needed.needH}`);
    const f2 = scripted({ env: { fast: (() => { let id = 0; return () => { id++; let i = 0; return { step() { const r = { nAct: i % 5, active: Uint8Array.from([i % 2, 1, 1]) }; i++; return r; } }; }; })() } });
    const rf = FM.measureStep(f2.env);
    ok("a fast model whose FLAGS differ with the same count is a difference, named `active`", rf.equal.bad === 9 && rf.equal.first.what === "active");
    const pb = scripted({ phasedBad: true }), rp = FM.measureStep(pb.env);
    ok("a phased copy that differs is counted apart (phasedBad), and the fast model's equality stays clean", rp.equal.phasedBad === 2 && rp.equal.bad === 0);
    const pf = scripted({ diff: { made: 1, step: 2 }, phasedAt: 2 }), rpf = FM.measureStep(pf.env);
    ok("the phased copy is held against the REFERENCE, not against the fast model: a fast model that differs at flight a step 2 and a phased copy that differs at step 2 of both flights give 1 fast difference and 2 phased differences (the phased copy agrees with the fast model on the first and not on the second)", rpf.equal.bad === 1 && rpf.equal.phasedBad === 2);
    const defaults = { ...scripted().env }; delete defaults.reps; delete defaults.warmReps; delete defaults.phaseReps; delete defaults.now;
    ok("the defaults are the registered ones (7 repetitions, 1 warm-up, 3 phase repetitions) and the clock is performance.now: a real run of scripted models finishes with 7 x 9 timed steps", (() => { const r3 = FM.measureStep(defaults); return r3.reps === 7 && r3.ref.n === 63 && r3.fast.n === 63 && Number.isFinite(r3.ref.median); })());
    const alt = scripted({ env: { reps: 1, warmReps: 0, phaseReps: 1 } }), ra = FM.measureStep(alt.env);
    ok("warmReps 0 is taken, reps 1 times each model once and the ratio is read", ra.reps === 1 && ra.ref.n === 9 && ra.ratio === 3 && alt.log.slice(6).join(",") === "make:ref,make:ref,make:fast,make:fast,make:phased,make:phased" && alt.log.length === 12);
    const zero = scripted({ env: { ref: () => ({ step() { return { nAct: 0, active: Uint8Array.from([0, 0, 0]) }; } }), fast: () => ({ step() { return { nAct: 0, active: Uint8Array.from([0, 0, 0]) }; } }) } }), rz = FM.measureStep(zero.env);
    ok("a fast model whose median is 0 gives no ratio (null), not Infinity", rz.ratio === null && rz.ref.median === 0);
    const e = scripted().env, bad = (over, re) => throwsWith(() => FM.measureStep({ ...e, ...over }), re);
    ok("every part of the environment is checked by name: none, frames (missing, empty, a flight of one frame), units, reps, warmReps, phaseReps, the clock, each factory", throwsWith(() => FM.measureStep(null), /measureStep: an environment \{ frames, units \}/) && bad({ frames: undefined }, /measureStep: frames -- \{ name: \[frame, \.\.\.\] \}, at least one flight/) && bad({ frames: {} }, /at least one flight/) && bad({ frames: { a: [{}] } }, /flight a -- at least two frames/) && bad({ units: [] }, /units -- the model's units, at least one/) && bad({ units: null }, /units -- the model's units/) && bad({ reps: 0 }, /reps 0 -- a whole number, at least 1/) && bad({ warmReps: -1 }, /warmReps -1 -- a whole number, at least 0/) && bad({ phaseReps: 0 }, /phaseReps 0 -- a whole number, at least 1/) && bad({ reps: 1.5 }, /reps 1\.5/) && bad({ now: 3 }, /now -- a clock/) && bad({ ref: 3 }, /ref -- a model factory/) && bad({ fast: "x" }, /fast -- a model factory/) && bad({ phased: {} }, /phased -- a model factory/));
    ok("a flight that is a string or a typed array (a length, but not an array of frames) and units that are a string (a length, but not a list) are refused by name", bad({ frames: { a: "ab" } }, /flight a -- at least two frames/) && bad({ frames: { a: new Float32Array(3) } }, /flight a -- at least two frames/) && bad({ units: "ab" }, /units -- the model's units, at least one/) && bad({ units: { length: 2 } }, /units -- the model's units/));
    const sd = scripted(), dd = { ...sd.env }; delete dd.reps; delete dd.warmReps; delete dd.phaseReps; delete dd.now; FM.measureStep(dd);
    const cnt = (k) => sd.log.filter((x) => x === "make:" + k).length;
    ok("the defaults are used one by one: 7 timed repetitions + 1 warm-up + the equality pass = 9 reference and 9 fast models a flight (18 each over 2 flights), and 3 phase repetitions + the equality pass = 4 phased copies a flight (8)", cnt("ref") === 18 && cnt("fast") === 18 && cnt("phased") === 8, `${cnt("ref")} ${cnt("fast")} ${cnt("phased")}`);
    ok("the real models run through measureStep (with the real clock): a tiny flight, equal, and the phases are numbers", (() => { const fr = frames(30, 20, 8, Float32Array, 0.5), u = [{ x: 10, y: 8 }, { x: 20, y: 12 }], r4 = FM.measureStep({ frames: { t: fr }, units: u, w: 30, h: 20, reps: 2, warmReps: 1, phaseReps: 1, params: { rfSide: 12, L0: -10000, L1: -10000 } }); return r4.equal.bad === 0 && r4.equal.phasedBad === 0 && r4.equal.steps === 8 && Number.isFinite(r4.ratio) && FM.PHASES.every((p) => Number.isFinite(r4.phases[p].median) && r4.phases[p].share >= 0) && Math.abs(FM.PHASES.reduce((s, p) => s + r4.phases[p].share, 0) - 1) < 1e-9; })());
}

// ============================================================================================================================================
sec("9. THE FORECASTS, every row at its edges");
const shareOf = (o = {}) => Object.fromEntries(FM.PHASES.map((p) => [p, { median: 0.1, share: o[p] ?? 0.1 }]));
const meas = (o = {}) => ({ flights: 6, steps: 157, reps: 7, equal: { steps: 942, bad: 0, phasedBad: 0, first: null }, ref: { n: 6594, median: 2.0, p90: 2.4, max: 5.0, min: 0.5 }, fast: { n: 6594, median: 0.8, p90: 1.0, max: 2.0, min: 0.4 }, ratio: 2.5, phases: { scale: { median: 0.1, share: 0.05 }, filters: { median: 0.3, share: 0.2 }, halves: { median: 0.6, share: 0.4 }, lowpass: { median: 0.1, share: 0.05 }, integrals: { median: 0.4, share: 0.26 }, units: { median: 0.02, share: 0.04 } }, phaseTotalMs: 1.5, needed: { share: 0.95, needW: 200, needH: 142 }, series: { a: { ref: [0, 1], fast: [0, 1] } }, ...o });
const rec = (o = {}, po) => ({ platform: "linux", nodeVersion: "v22", agent: "HeadlessChrome/158", node: meas(o), page: po === null ? null : meas(po || {}) });
const edit = (fn) => { const r = rec(); fn(r); return r; };
const rowOf = (r, id) => FM.forecastRows(r).find((x) => x.id === id);
const heldOf = (r, id) => rowOf(r, id).held;
{
    const rows = FM.forecastRows(rec());
    ok("twelve rows, M1 to M12 in order, each with a text and a detail; the model record (a ratio of 2.5) holds M1 to M7 and M9 to M11, misses M8 (3.0 x), and M12 is NOT READ off the rig", rows.length === 12 && rows.every((x, i) => x.id === "M" + (i + 1) && x.text.length > 10 && typeof x.detail === "string") && eq(rows.filter((x) => x.held === true).map((x) => x.id), ["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M9", "M10", "M11"]) && eq(rows.filter((x) => x.held === false).map((x) => x.id), ["M8"]) && rows[11].held === null);
    ok("M1: bit-equal in node holds only with 0 differences and 0 in the phased copy and at least one step; a difference or a phased difference or no steps misses, and the first difference is printed", heldOf(rec(), "M1") === true && heldOf(edit((r) => { r.node.equal.bad = 1; r.node.equal.first = { flight: "b", step: 3, what: "nAct", ref: 3, fast: 4 }; }), "M1") === false && /b step 3 \(nAct: reference 3, fast 4\)/.test(rowOf(edit((r) => { r.node.equal.bad = 1; r.node.equal.first = { flight: "b", step: 3, what: "nAct", ref: 3, fast: 4 }; }), "M1").detail) && heldOf(edit((r) => { r.node.equal.phasedBad = 2; }), "M1") === false && /phased copy differs on 2/.test(rowOf(edit((r) => { r.node.equal.phasedBad = 2; }), "M1").detail) && heldOf(edit((r) => { r.node.equal.steps = 0; }), "M1") === false && /equal on all 942 steps/.test(rowOf(rec(), "M1").detail));
    ok("M2: the page's equality AND its series equal to node's; either one failing misses; no page is NOT READ", heldOf(rec(), "M2") === true && heldOf(edit((r) => { r.page.equal.bad = 1; }), "M2") === false && heldOf(edit((r) => { r.page.equal.phasedBad = 1; }), "M2") === false && heldOf(edit((r) => { r.page.equal.steps = 0; }), "M2") === false && heldOf(edit((r) => { r.page.series = { a: { ref: [0, 2], fast: [0, 1] } }; }), "M2") === false && heldOf(edit((r) => { r.page.series = { a: { ref: [0, 1], fast: [0, 2] } }; }), "M2") === false && heldOf(edit((r) => { r.page.series = { a: { ref: [0, 1] , fast: [0, 1] }, b: { ref: [0], fast: [0] } }; }), "M2") === false && heldOf(edit((r) => { r.page.series = { b: { ref: [0, 1], fast: [0, 1] } }; }), "M2") === false && heldOf(rec({}, null), "M2") === null && /no page measurement/.test(rowOf(rec({}, null), "M2").detail) && /DIFFER from node's/.test(rowOf(edit((r) => { r.page.series = { a: { ref: [9], fast: [9] } }; }), "M2").detail) && /equal to node's/.test(rowOf(rec(), "M2").detail));
    ok("M3: holds when `halves` has the largest share (a tie holds); another phase larger misses (each of the other five), and the detail names the largest and every share", heldOf(rec(), "M3") === true && FM.PHASES.filter((p) => p !== "halves").every((p) => heldOf(edit((r) => { r.node.phases[p].share = 0.4; }), "M3") === true) && FM.PHASES.filter((p) => p !== "halves").every((p) => heldOf(edit((r) => { r.node.phases[p].share = 0.5; }), "M3") === false) && /largest halves 40\.0%/.test(rowOf(rec(), "M3").detail) && /scale 5\.0%/.test(rowOf(rec(), "M3").detail) && /units 4\.0%/.test(rowOf(rec(), "M3").detail));
    ok("M4: the units under 5 percent AND the scale under 10 percent; each at its edge (5 percent and 10 percent exactly miss; a hair under hold)", heldOf(rec(), "M4") === true && heldOf(edit((r) => { r.node.phases.units.share = 0.05; }), "M4") === false && heldOf(edit((r) => { r.node.phases.units.share = 0.0499; }), "M4") === true && heldOf(edit((r) => { r.node.phases.scale.share = 0.10; }), "M4") === false && heldOf(edit((r) => { r.node.phases.scale.share = 0.0999; }), "M4") === true && /units 4\.0%, scale 5\.0%/.test(rowOf(rec(), "M4").detail));
    ok("M5: the share needed is at least 90 percent: exactly 90 holds, a hair under misses; the detail names the rectangle", heldOf(edit((r) => { r.node.needed.share = 0.9; }), "M5") === true && heldOf(edit((r) => { r.node.needed.share = 0.8999; }), "M5") === false && /95\.0% \(200 x 142 of 200 x 150\)/.test(rowOf(rec(), "M5").detail));
    ok("M6, M7 and M8: ratios of 1.2, 2.0 and 3.0 hold their rows at exactly the bound and miss a hair under; no ratio misses all three", [["M6", 1.2], ["M7", 2.0], ["M8", 3.0]].every(([id, b]) => heldOf(edit((r) => { r.node.ratio = b; }), id) === true && heldOf(edit((r) => { r.node.ratio = b - 0.001; }), id) === false && heldOf(edit((r) => { r.node.ratio = null; }), id) === false && heldOf(edit((r) => { r.node.ratio = NaN; }), id) === false) && heldOf(edit((r) => { r.node.ratio = 2.5; }), "M8") === false && heldOf(edit((r) => { r.node.ratio = 2.5; }), "M7") === true && /2\.50 x \(reference median 2\.000 ms, fast 0\.800 ms\)/.test(rowOf(rec(), "M7").detail));
    ok("M9: the fast median <= 1.0 ms in node (exactly 1.0 holds, a hair over misses)", heldOf(edit((r) => { r.node.fast.median = 1.0; }), "M9") === true && heldOf(edit((r) => { r.node.fast.median = 1.0001; }), "M9") === false && /0\.800 ms \(the reference's 2\.000\)/.test(rowOf(rec(), "M9").detail));
    ok("M10: the page's ratio within 30 percent of node's: 30 percent either way holds, a hair beyond misses; no page, or no ratio on either side is NOT READ", heldOf(edit((r) => { r.page.ratio = 2.5 * 1.3; }), "M10") === true && heldOf(edit((r) => { r.page.ratio = 2.5 * 0.7; }), "M10") === true && heldOf(edit((r) => { r.page.ratio = 2.5 * 1.31; }), "M10") === false && heldOf(edit((r) => { r.page.ratio = 2.5 * 0.69; }), "M10") === false && heldOf(rec({}, null), "M10") === null && heldOf(edit((r) => { r.page.ratio = null; }), "M10") === null && heldOf(edit((r) => { r.node.ratio = null; }), "M10") === null && /page 2\.50 x against node's 2\.50 x \(page: reference 2\.000 ms, fast 0\.800 ms\)/.test(rowOf(rec(), "M10").detail));
    ok("M11: p90 <= 1.5 x the median in node: exactly 1.5 holds, a hair over misses; the detail names the ratio and the max", heldOf(edit((r) => { r.node.fast.p90 = 1.2; }), "M11") === true && heldOf(edit((r) => { r.node.fast.p90 = 1.2001; }), "M11") === false && /p90 1\.000 against median 0\.800 ms \(1\.25 x\), max 2\.000/.test(rowOf(rec(), "M11").detail));
    ok("M12: read on win32 with a page only: the fast median <= 1.0 ms AND the ratio >= 1.5 in the page, each at its edge; off win32 and without a page it is NOT READ, and says why", heldOf(edit((r) => { r.platform = "win32"; }), "M12") === true && heldOf(edit((r) => { r.platform = "win32"; r.page.fast.median = 1.0; }), "M12") === true && heldOf(edit((r) => { r.platform = "win32"; r.page.fast.median = 1.001; }), "M12") === false && heldOf(edit((r) => { r.platform = "win32"; r.page.ratio = 1.5; }), "M12") === true && heldOf(edit((r) => { r.platform = "win32"; r.page.ratio = 1.4999; }), "M12") === false && heldOf(edit((r) => { r.platform = "win32"; r.page = null; }), "M12") === null && /no page measurement/.test(rowOf(edit((r) => { r.platform = "win32"; r.page = null; }), "M12").detail) && heldOf(edit((r) => { r.platform = "win32"; r.page.ratio = null; }), "M12") === null && heldOf(rec(), "M12") === null && /platform linux: the rig is win32/.test(rowOf(rec(), "M12").detail) && /platform unknown/.test(rowOf(edit((r) => { delete r.platform; }), "M12").detail) && /fast 0\.800 ms, reference 2\.000 ms, 2\.50 x/.test(rowOf(edit((r) => { r.platform = "win32"; }), "M12").detail));
    ok("forecastRows wants the node's measurement, by name", throwsWith(() => FM.forecastRows({}), /forecastRows: r\.node -- the node's measurement/) && throwsWith(() => FM.forecastRows(null), /forecastRows: r\.node/));
    ok("M2 with the page's series: the same arrays hold; a series one step longer misses; series that are not arrays (strings) miss even when equal; no series on the page misses without an exception", heldOf(edit((r) => { r.page.series = { a: { ref: [0, 1], fast: [0, 1] } }; }), "M2") === true && heldOf(edit((r) => { r.page.series = { a: { ref: [0, 1, 2], fast: [0, 1, 2] } }; }), "M2") === false && heldOf(edit((r) => { r.node.series = { a: { ref: "01", fast: "01" } }; r.page.series = { a: { ref: "01", fast: "01" } }; }), "M2") === false && heldOf(edit((r) => { r.page.series = undefined; }), "M2") === false && heldOf(edit((r) => { r.page.series = { a: { ref: [0, 1], fast: [0, 2] } }; }), "M2") === false && heldOf(edit((r) => { r.page.series = { a: { ref: [0, 1], fast: [0, 1] }, b: { ref: [], fast: [] } }; }), "M2") === false && heldOf(edit((r) => { r.page.series = { z: { ref: [0, 1], fast: [0, 1] } }; }), "M2") === false);
    ok("an infinite ratio is no ratio: M6, M7 and M8 miss it", ["M6", "M7", "M8"].every((id) => heldOf(edit((r) => { r.node.ratio = Infinity; }), id) === false) && ["M6", "M7", "M8"].every((id) => heldOf(edit((r) => { r.node.ratio = null; }), id) === false));
    ok("M11 exactly at the bound: a p90 of 1.5 on a median of 1.0 holds, a hair over misses", heldOf(edit((r) => { r.node.fast.median = 1.0; r.node.fast.p90 = 1.5; }), "M11") === true && heldOf(edit((r) => { r.node.fast.median = 1.0; r.node.fast.p90 = 1.5000001; }), "M11") === false);
    ok("the gate's clock is graded on a number only: null, undefined, a string and an infinity miss, whatever they would compare as", [null, undefined, "5", NaN, Infinity, {}].every((v) => FM.gateRow(v).held === false) && FM.gateRow(0).held === true && /no clock/.test(FM.gateRow(null).detail) && /^54\.3 s$/.test(FM.gateRow(54.321).detail) && FM.gateRow(54.321).id === "M12g");
    const g = FM.gateRow(120), g2 = FM.gateRow(120.001);
    ok("the gate's clock (M12's other half): 120 s holds, a hair over misses, a number that is not one misses; its text names the bound", g.held === true && g2.held === false && FM.gateRow(NaN).held === false && FM.gateRow(undefined).held === false && FM.gateRow(5).held === true && /120 s or less/.test(g.text) && g.id === "M12g" && /120\.0 s/.test(g.detail) && /no clock/.test(FM.gateRow(NaN).detail));
}

// ============================================================================================================================================
sec("10. THE REPORT");
{
    const r = rec({}, {}), L = FM.formatReport({ ...r, page: { ...r.page, ratio: 2.1 } });
    ok("the report is `  ----  ` lines: the machine, the footprint, both measurements (node and page) with their equality, the reference and the fast model, the phases, then the twelve forecasts", L.every((l) => l.startsWith("  ----  ")) && /node v22 on linux; page: HeadlessChrome\/158/.test(L[0]) && /the units' boxes need 95\.0% of the frame's pixels \(200 x 142 of 200 x 150\)/.test(L[1]) && L.filter((l) => /FORECAST M\d+:/.test(l)).length === 12 && L.filter((l) => /NODE equality/.test(l)).length === 1 && L.filter((l) => /PAGE equality/.test(l)).length === 1);
    ok("a measurement's lines name the flights, the steps, the repetitions and the frame size; the equality line says equal or DIFFERS with the first difference; the reference's and the fast model's medians, p90 and max, and the ratio; every phase with its share and its median", /NODE: 6 flights, 157 steps each, 7 repetitions alternating the reference and the fast model; frames 200 x 150/.test(L.join("\n")) && /NODE equality: the fast model equals the reference on 942 steps; the phased copy equals the reference/.test(L.join("\n")) && /NODE REFERENCE, ms: step median 2\.000 \(min 0\.500, p90 2\.400, max 5\.000\) over 6594 steps/.test(L.join("\n")) && /NODE FAST, ms: step median 0\.800 \(min 0\.400, p90 1\.000, max 2\.000\) over 6594 steps; ratio 2\.50 x/.test(L.join("\n")) && /scale 5\.0% \(0\.100\), filters 20\.0% \(0\.300\), halves 40\.0% \(0\.600\), lowpass 5\.0% \(0\.100\), integrals 26\.0% \(0\.400\), units 4\.0% \(0\.020\); the phases sum to 1\.500 ms a step/.test(L.join("\n")));
    const bd = FM.formatReport(edit((q) => { q.node.equal = { steps: 942, bad: 3, phasedBad: 1, first: { flight: "mosaic-loom", step: 7, what: "active", ref: 2, fast: 2 } }; q.agent = undefined; q.page = null; }));
    ok("a difference is printed as DIFFERS with the count, the flight, the step and what; a phased difference too; no page says so in the first line and prints no page lines", bd.some((l) => /NODE equality: the fast model DIFFERS on 3 of 942 steps; first at mosaic-loom step 7 \(active: reference 2, fast 2\); the phased copy DIFFERS on 1/.test(l)) && /no page measurement/.test(bd[0]) && !bd.some((l) => /PAGE /.test(l)) && bd.some((l) => /FORECAST M2: NOT READ/.test(l)));
    ok("a held row reads HELD, a missed row MISSED, an unread row NOT READ", L.some((l) => /FORECAST M1: HELD/.test(l)) && L.some((l) => /FORECAST M12: NOT READ/.test(l)) && FM.formatReport(edit((q) => { q.node.ratio = 1.0; })).some((l) => /FORECAST M6: MISSED/.test(l)));
    ok("each forecast line carries its text and its detail: M1's `equal on all 942 steps`, M5's rectangle, M6's reference and fast medians", L.some((l) => /FORECAST M1: HELD -- the fast model's nAct and active flags equal the reference's, bit for bit, on every step, in node   equal on all 942 steps/.test(l)) && L.some((l) => /FORECAST M5: HELD -- .*   95\.0% \(200 x 142 of 200 x 150\)/.test(l)) && L.some((l) => /FORECAST M6: HELD -- .*   2\.50 x \(reference median 2\.000 ms, fast 0\.800 ms\)/.test(l)) && L.filter((l) => /FORECAST/.test(l)).length === 12);
    ok("the report with no ratio says `none`, and the machine line says ? for what it was not told", FM.formatReport(edit((q) => { q.node.ratio = null; q.nodeVersion = undefined; q.platform = undefined; })).some((l) => /ratio none/.test(l)) && /node \? on \?/.test(FM.formatReport(edit((q) => { q.nodeVersion = undefined; q.platform = undefined; }))[0]));
}

// ============================================================================================================================================
sec("11. THE COMMAND: its options, its page script, its run on a scripted page runner");
const world = (k = 5) => {
    const w0 = 30, h0 = 20, calls = { key: [], page: [] }, nn = 6;
    const eye = { n: nn }, units = [{ x: 10, y: 8, extra: 1 }, { x: 20, y: 12 }];
    const maps = { mosaic: { kind: "mosaic", w: w0, h: h0, n: nn, idx: Int32Array.from({ length: w0 * h0 }, (_, i) => i % nn) }, smooth: { kind: "mosaic", w: w0, h: h0, n: nn, idx: Int32Array.from({ length: w0 * h0 }, (_, i) => (i * 5 + 1) % nn) } };
    const kit = {
        units: () => units, eye: () => eye, maps: () => maps, platform: "win32", nodeVersion: "v99",
        keyValues: (e, rows) => { calls.key.push(rows.length); return rows.map((row, i) => Float32Array.from({ length: nn }, (_, c) => 0.25 + 0.05 * ((i + c + Math.round(row.theta * 10)) % 7))); },
        measure: (env) => { calls.measure = env; return { scripted: true, flights: Object.keys(env.frames).length, reps: env.reps, equal: { steps: 1, bad: 0, phasedBad: 0, first: null }, ref: { n: 1, median: 2, p90: 2, max: 2, min: 2 }, fast: { n: 1, median: 1, p90: 1, max: 1, min: 1 }, ratio: 2, phases: shareOf(), phaseTotalMs: 1, needed: { share: 0.9, needW: 1, needH: 1 }, series: {}, steps: 1 }; },
        runPage: async (req) => { calls.page.push(req); return { ok: true, adapter: null, software: true, pageErrors: [], result: { r: { scripted: "page", flights: 6, steps: 1, reps: req.args.reps, equal: { steps: 1, bad: 0, phasedBad: 0, first: null }, ref: { n: 1, median: 2, p90: 2, max: 2, min: 2 }, fast: { n: 1, median: 1, p90: 1, max: 1, min: 1 }, ratio: 2, phases: shareOf(), phaseTotalMs: 1, needed: { share: 0.9, needW: 1, needH: 1 }, series: {} }, agent: "Chrome/1" } }; },
    };
    return { kit, calls, units, k };
};
{
    const R = X.readOptions({}), D = FM.FAST_REGISTERED;
    ok("readOptions: the defaults are the registered ones (157 frames, 7 repetitions, the page on, no JSON, no file)", R.ok && eq(R.opts, { frames: 157, reps: D.reps, page: true, json: false, out: null }));
    ok("readOptions with no values at all (undefined, nothing) is the defaults", X.readOptions(undefined, new Set()).ok && X.readOptions().ok && eq(X.readOptions().opts, R.opts));
    ok("readOptions: --frames, --reps and --out are taken; --no-page and --json are flags", (() => { const q = X.readOptions({ "--frames": "12", "--reps": "3", "--out": "x.json" }, new Set(["--no-page", "--json"])); return q.ok && eq(q.opts, { frames: 12, reps: 3, page: false, json: true, out: "x.json" }); })());
    ok("readOptions: --frames is a whole number from 2 to 157 and --reps from 1 to 99, refused by name at each edge", [["--frames", "1"], ["--frames", "158"], ["--frames", "2.5"], ["--frames", "abc"], ["--reps", "0"], ["--reps", "100"], ["--reps", "1.5"]].every(([k, v]) => { const q = X.readOptions({ [k]: v }); return !q.ok && q.message.startsWith(`${k} ${v} -- a whole number from `); }) && X.readOptions({ "--frames": "2" }).ok && X.readOptions({ "--frames": "157" }).ok && X.readOptions({ "--reps": "1" }).ok && X.readOptions({ "--reps": "99" }).ok);
    ok("the spec: three valued options (number, number, path) and two flags; frozen; the frame count is the registered 157; the page's allowance is 15 minutes", eq(X.STEP_SPEC.values, { "--frames": "number", "--reps": "number", "--out": "path" }) && eq(X.STEP_SPEC.flags, ["--json", "--no-page"]) && Object.isFrozen(X.STEP_SPEC) && X.FLIGHT_FRAMES === 157 && X.STEP_PAGE_TIMEOUT_MS === 900000);
    const ps = X.PAGE_SCRIPT;
    ok("the page script is a source of an async function that loads the engine's own modules, builds both variants' maps and the bridge from the cell values handed in, measures, and returns the result with the agent", /^async \(a\) => \{/.test(ps) && /import\("\/brain\/flyEyeToFrame\.mjs"\)/.test(ps) && /import\("\/brain\/flyEyeView\.mjs"\)/.test(ps) && /import\("\/brain\/flyModelFast\.mjs"\)/.test(ps) && /B\.makeFrameMap\(eye, v\)/.test(ps) && /B\.eyeFrame\(map, vals\)/.test(ps) && /FM\.measureStep\(\{ frames, units: a\.units, reps: a\.reps, warmReps: a\.warmReps, phaseReps: a\.phaseReps \}\)/.test(ps) && /return \{ r, agent: navigator\.userAgent \}/.test(ps) && /v \+ "-" \+ k/.test(ps));
    ok("the page script builds the same flight names node does (variant-kind): the page's series are node's keys", /\["mosaic", "smooth"\]/.test(ps) && /\["loom", "recede", "pass"\]/.test(ps));
    ok("stepArgs: the values, the units as x and y only, the repetitions, and the registered warm-up and phase repetitions", (() => { const a = X.stepArgs({ values: { loom: [[1]] }, units: [{ x: 1, y: 2, extra: 9 }], reps: 4 }); return eq(a, { values: { loom: [[1]] }, units: [{ x: 1, y: 2 }], reps: 4, warmReps: 1, phaseReps: 3 }); })());
    ok("rowsOf: `frames` rows of the stimulus (157 by default), and the rows are stage 3's", X.rowsOf("loom").length === 157 && X.rowsOf("loom", 5).length === 5 && eq(X.rowsOf("pass", 7), B.stimulus("pass").slice(0, 7)) && eq(X.rowsOf("recede", 3), B.stimulus("recede").slice(0, 3)));
}
{
    const w = world(), r = await X.runStep({ frames: 4, reps: 3, kit: w.kit });
    ok("runStep: the key path is read for each of the three flights with `frames` rows; the six series of frames are built (mosaic and smooth of each) and handed to the measurement with the units as x and y, and the repetitions", eq(w.calls.key, [4, 4, 4]) && eq(Object.keys(w.calls.measure.frames), ["mosaic-loom", "mosaic-recede", "mosaic-pass", "smooth-loom", "smooth-recede", "smooth-pass"]) && Object.values(w.calls.measure.frames).every((fr) => fr.length === 4 && fr[0].w === 30 && fr[0].h === 20 && fr[0].data instanceof Float32Array) && eq(w.calls.measure.units, [{ x: 10, y: 8 }, { x: 20, y: 12 }]) && w.calls.measure.reps === 3);
    ok("...the frames are the bridge's: the mosaic and the smooth variants differ here because the scripted maps differ, and each flight's frames come from its own values", (() => { const f = w.calls.measure.frames; return !eq(Array.from(f["mosaic-loom"][0].data), Array.from(f["smooth-loom"][0].data)) && !eq(Array.from(f["mosaic-loom"][1].data), Array.from(f["mosaic-loom"][2].data)); })());
    ok("...and each KIND's frames come from that kind's own cell values: loom, recede and pass differ from one another within a variant", (() => { const f = w.calls.measure.frames, d = (a, b) => !eq(Array.from(f[a][3].data), Array.from(f[b][3].data)); return d("mosaic-loom", "mosaic-recede") && d("mosaic-loom", "mosaic-pass") && d("mosaic-recede", "mosaic-pass") && d("smooth-loom", "smooth-recede") && d("smooth-loom", "smooth-pass"); })());
    const wd = world(), rdef = await X.runStep({ kit: wd.kit });
    ok("runStep with no options is the registered run: 157 frames a flight, 7 repetitions, not shortened, the page wanted, and the measurement and the page get those repetitions", eq(wd.calls.key, [157, 157, 157]) && rdef.frames === 157 && rdef.reps === 7 && rdef.shortened === false && rdef.pageWanted === true && wd.calls.measure.reps === 7 && wd.calls.page[0].args.reps === 7 && Object.values(wd.calls.measure.frames).every((fr) => fr.length === 157));
    ok("the page is asked in the engine's own folder (the command's), or in the one it is given", wd.calls.page[0].engineRoot === ENG && (await (async () => { const wr = world(); await X.runStep({ frames: 4, reps: 1, kit: wr.kit, engineRoot: "/some/where" }); return wr.calls.page[0].engineRoot === "/some/where"; })()));
    ok("the record: skipped false, failed false, platform and node version from the kit, the frames and repetitions, shortened (4 < 157), node's measurement, the page's and its agent; one page request with the registered script and allowance", r.skipped === false && r.failed === false && r.platform === "win32" && r.nodeVersion === "v99" && r.frames === 4 && r.reps === 3 && r.shortened === true && r.node.scripted === true && r.page.scripted === "page" && r.agent === "Chrome/1" && r.pageWanted === true && r.pageNote === null && w.calls.page.length === 1 && w.calls.page[0].script === X.PAGE_SCRIPT && w.calls.page[0].timeoutMs === X.STEP_PAGE_TIMEOUT_MS && w.calls.page[0].args.reps === 3 && w.calls.page[0].args.values.loom.length === 4 && w.calls.page[0].args.values.loom[0].length === 6 && Array.isArray(w.calls.page[0].args.values.loom[0]) && eq(w.calls.page[0].args.units, [{ x: 10, y: 8 }, { x: 20, y: 12 }]) && typeof w.calls.page[0].engineRoot === "string");
    const w2 = world(), r2 = await X.runStep({ frames: 157, reps: 7, page: false, kit: w2.kit });
    ok("without the page: no page request, the page's fields null, pageWanted false; and 157 frames is not shortened", w2.calls.page.length === 0 && r2.page === null && r2.agent === null && r2.pageWanted === false && r2.shortened === false && eq(w2.calls.key, [157, 157, 157]));
    const w3 = world(); w3.kit.runPage = async () => ({ skipped: true, reason: "no browser" });
    const r3 = await X.runStep({ frames: 4, reps: 1, kit: w3.kit });
    ok("a page the harness skipped: the node half is kept, the page is null, and the note says why", r3.page === null && r3.node.scripted === true && r3.pageNote === "no page here: no browser" && r3.pageWanted === true);
    const w4 = world(); w4.kit.runPage = async () => ({ ok: false, reason: "page died", pageErrors: [] });
    const r4 = await X.runStep({ frames: 4, reps: 1, kit: w4.kit });
    const w5 = world(); w5.kit.runPage = async () => ({ ok: true, result: { r: null }, pageErrors: [] });
    const r5 = await X.runStep({ frames: 4, reps: 1, kit: w5.kit });
    const w6 = world(); w6.kit.runPage = async () => ({ ok: false, pageErrors: ["e1", "e2"] });
    const r6 = await X.runStep({ frames: 4, reps: 1, kit: w6.kit });
    ok("a page that failed, returned nothing, or died with errors: the note says so (the reason, else the page's errors, else `it returned nothing`)", r4.page === null && r4.pageNote === "the page did not run: page died" && r5.page === null && r5.pageNote === "the page did not run: it returned nothing" && r6.page === null && r6.pageNote === "the page did not run: e1 | e2");
    const w9 = world(); w9.kit.runPage = async () => ({ ok: false, result: { r: { scripted: "page" }, agent: "A" }, pageErrors: ["boom"] });
    const r9 = await X.runStep({ frames: 4, reps: 1, kit: w9.kit });
    ok("a page that says it did not run is not read, whatever result it carries: no page, the errors are the note", r9.page === null && r9.agent === null && r9.pageNote === "the page did not run: boom");
    const w10 = world(); w10.kit.runPage = async () => ({ ok: true, pageErrors: [], result: { r: { scripted: "page" } } });
    const r10 = await X.runStep({ frames: 4, reps: 1, kit: w10.kit });
    ok("a page without an agent string gives the empty string, not `undefined`", r10.page.scripted === "page" && r10.agent === "");
    const w7 = world(); w7.kit.runPage = async () => ({ skipped: true });
    ok("a skipped page without a reason says so", (await X.runStep({ frames: 4, reps: 1, kit: w7.kit })).pageNote === "no page here: no reason given");
    const long = world(); long.kit.runPage = async () => ({ ok: false, reason: "x".repeat(900) });
    ok("a long reason is cut to 400 characters", (await X.runStep({ frames: 4, reps: 1, kit: long.kit })).pageNote.length === "the page did not run: ".length + 400);
    const w8 = world(); w8.kit.runPage = async () => ({ ok: true, pageErrors: ["warn"], result: { r: { scripted: "page" }, agent: "A".repeat(500) } });
    const r8 = await X.runStep({ frames: 4, reps: 1, kit: w8.kit });
    ok("the page's agent is cut to 200 characters and its errors are kept in the record", r8.agent.length === 200 && eq(r8.pageErrors, ["warn"]));
}
{
    const outs = [], errs = [], w = world(), io = (kit, extra = {}) => ({ out: (l) => outs.push(l), err: (l) => errs.push(l), kit, ...extra });
    const code = await X.main(["--frames", "4", "--reps", "2"], io(w.kit));
    const text = outs.join("\n");
    ok("main: a good run exits 0 and prints the report, the forecast lines and ONE STEP_JSON line; the shortened try-out says so first", code === 0 && errs.length === 0 && /^  ----  SHORTENED: 4 frames a flight, not the registered 157; this is a try-out and not register 48's experiment/.test(outs[0]) && /FORECAST M1: /.test(text) && outs.filter((l) => l.startsWith("STEP_JSON ")).length === 1);
    ok("main: the run is the options': 4 frames, 2 repetitions; the page was asked once", eq(w.calls.key, [4, 4, 4]) && w.calls.measure.reps === 2 && w.calls.page.length === 1);
    const json = JSON.parse(outs.find((l) => l.startsWith("STEP_JSON ")).slice(10));
    ok("the JSON line is the record: node, page, agent, platform, node version, frames, repetitions", json.node.scripted === true && json.page.scripted === "page" && json.agent === "Chrome/1" && json.platform === "win32" && json.nodeVersion === "v99" && json.frames === 4 && json.reps === 2 && json.shortened === true);
    outs.length = 0; errs.length = 0; const w2 = world(); const c2 = await X.main(["--no-page", "--frames", "4"], io(w2.kit));
    ok("--no-page: exit 0, no page asked, the report says there is no page measurement", c2 === 0 && w2.calls.page.length === 0 && /no page measurement/.test(outs.join("\n")) && !outs.some((l) => /no page here/.test(l)));
    outs.length = 0; errs.length = 0; const w3 = world(); w3.kit.runPage = async () => ({ skipped: true, reason: "no browser" });
    const c3 = await X.main(["--frames", "4"], io(w3.kit));
    ok("a page that was wanted and skipped: the node half is still printed, the note is printed, the JSON line is printed, the exit is 3 and stderr names the command", c3 === 3 && outs.some((l) => /FORECAST M1: /.test(l)) && outs.includes("  ----  no page here: no browser") && outs.some((l) => l.startsWith("STEP_JSON ")) && errs.length === 1 && errs[0] === "[flyModelStep] no page here: no browser");
    outs.length = 0; errs.length = 0; const w4 = world(); const c4 = await X.main(["--frames", "4", "--json"], io(w4.kit));
    ok("--json: no report lines and no shortened line, only the STEP_JSON line; exit 0", c4 === 0 && outs.length === 1 && outs[0].startsWith("STEP_JSON "));
    outs.length = 0; errs.length = 0; const w5 = world(); const written = []; const c5 = await X.main(["--frames", "4", "--out", "r.json"], io(w5.kit, { writeFile: (p, t) => written.push([p, t]) }));
    ok("--out writes the record (indented, a final newline) to the path given; exit 0", c5 === 0 && written.length === 1 && written[0][0] === "r.json" && JSON.parse(written[0][1]).node.scripted === true && /\n$/.test(written[0][1]) && /\n {1}"node"/.test(written[0][1]));
    outs.length = 0; errs.length = 0; const w6 = world(); const c6 = await X.main(["--frames", "4", "--out", "nowhere/r.json"], io(w6.kit, { writeFile: () => { throw new Error("disk full"); } }));
    ok("an --out that cannot be written: the report is printed, stderr names the path and the reason, the exit is 1", c6 === 1 && outs.some((l) => /FORECAST M1/.test(l)) && errs.length === 1 && /\[flyModelStep\] could not write --out nowhere\/r\.json: disk full/.test(errs[0]));
    outs.length = 0; errs.length = 0; const w6b = world(); const c6b = await X.main(["--frames", "4", "--out", "nowhere/r.json"], io(w6b.kit, { writeFile: () => { throw new Error("y".repeat(900)); } }));
    ok("...and the reason is cut to 200 characters", c6b === 1 && errs.length === 1 && errs[0] === "[flyModelStep] could not write --out nowhere/r.json: " + "y".repeat(200));
    outs.length = 0; errs.length = 0; const c7 = await X.main(["--eyemap", "zhao.json"], io({}));
    ok("--eyemap is refused by name before anything runs; exit 2; nothing printed to stdout", c7 === 2 && outs.length === 0 && errs.length === 1 && /\[flyModelStep\] --eyemap is not taken in this round/.test(errs[0]) && /Zhao's values stay outside the repository/.test(errs[0]));
    errs.length = 0; const c8 = await X.main(["--eyemap=zhao.json"], io({}));
    ok("--eyemap=<file> is refused too, naming the option without its value", c8 === 2 && /--eyemap is not taken/.test(errs[0]) && !/zhao\.json/.test(errs[0]));
    errs.length = 0; const c9 = await X.main(["--bogus"], io({}));
    ok("an unknown option is refused through the shared parser; exit 2", c9 === 2 && errs.length > 0);
    errs.length = 0; const c10 = await X.main(["--frames", "1"], io({}));
    ok("a number out of range is refused with its range; exit 2", c10 === 2 && errs.some((l) => /--frames 1 -- a whole number from 2 to 157/.test(l)));
    errs.length = 0; const c11 = await X.main(["--reps", "x"], io({}));
    ok("a number that is not one is refused by the parser; exit 2", c11 === 2 && errs.length > 0);
    const src = fs.readFileSync(CMD, "utf8");
    ok("the command's header says nothing is asserted on time, that the node half is printed when the page is lost, that --eyemap is refused, and that --frames is a try-out", /NOTHING IS ASSERTED ON TIME/.test(src) && /the node half is still printed/.test(src) && /--eyemap is REFUSED by name/.test(src) && /--frames shortens the flights for a try-out/.test(src));
    ok("every message of the command is tagged [flyModelStep] (the three of its own) or goes through the shared refusal lines (the two `io.err(l)` loops)", !/io\.err\((?!`\$\{TAG\}|l\))/.test(src) && (src.match(/io\.err\(`\$\{TAG\}/g) || []).length === 3);
}

// ============================================================================================================================================
sec("13. A SMALL REAL RUN of the command (12 frames, 1 repetition): the equality is graded; NO TIMING IS PRINTED here (the registered read is the command's own run)");
{
    const t0 = performance.now(), tmp = path.join(ENG, "brain", ".flyModelStep-gate-tmp.json"), p = run(["--frames", "12", "--reps", "1", "--out", tmp]);
    let rec0 = null; try { rec0 = JSON.parse(fs.readFileSync(tmp, "utf8")); } catch (e) { /* reported below */ } try { fs.unlinkSync(tmp); } catch (e) { /* none */ }
    ok("the command ran: exit 0 (or 3 where this machine has no browser page), a record was written, stderr says nothing else", (p.status === 0 || p.status === 3) && rec0 !== null && (p.status === 0 ? p.stderr === "" : /\[flyModelStep\] (no page here|the page did not run)/.test(p.stderr)), `exit ${p.status}`);
    const { runInEngineOrigin } = await import("./webgpuHarness.mjs");
    const probe = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 180000, args: {}, script: "async () => 41 + 1" }).catch((e) => ({ ok: false, reason: String(e) }));
    const pageHere = !!probe && probe.ok === true && probe.result === 42;
    ok(pageHere ? "this machine runs a page (a trivial script came back with 42): so the try-out's page ran too, exit 0, with its measurement and agent in the record" : "this machine runs no page (the harness said: " + String((probe && (probe.reason || probe.error)) || "nothing").slice(0, 120) + "): the try-out's page may be absent, and the node half stands alone", pageHere ? (p.status === 0 && !!rec0 && !!rec0.page && typeof rec0.agent === "string" && rec0.agent.length > 0 && rec0.pageNote === null) : true);
    ok("the record is a try-out: shortened, 12 frames, 1 repetition, the platform and node version of this process", !!rec0 && rec0.shortened === true && rec0.frames === 12 && rec0.reps === 1 && rec0.platform === process.platform && rec0.nodeVersion === process.version && rec0.skipped === false && rec0.failed === false);
    const N = rec0 && rec0.node;
    ok("NODE: six flights of 12 frames = 72 steps; the fast model equals the reference on every one, and so does the phased copy", !!N && N.flights === 6 && N.equal.steps === 72 && N.equal.bad === 0 && N.equal.phasedBad === 0 && N.equal.first === null, N ? `${N.equal.steps} steps, ${N.equal.bad} differ` : "no record");
    ok("NODE: the six phases are numbers, their shares sum to 1, and the footprint is a share between 0 and 1", !!N && eq(Object.keys(N.phases), FM.PHASES) && Math.abs(FM.PHASES.reduce((s, q) => s + N.phases[q].share, 0) - 1) < 1e-9 && N.needed.share > 0 && N.needed.share <= 1);
    ok("NODE: the reference's and the fast model's per-step clocks are numbers over 72 steps (their values are not printed here)", !!N && N.ref.n === 72 && N.fast.n === 72 && Number.isFinite(N.ref.median) && Number.isFinite(N.fast.median) && Number.isFinite(N.ratio));
    if (rec0 && rec0.page) {
        const P = rec0.page;
        ok("PAGE (Chromium's V8): the same, in the browser: the fast model equals the reference on all 72 steps, and the page's N_act series equal node's for both models", P.equal.steps === 72 && P.equal.bad === 0 && P.equal.phasedBad === 0 && eq(P.series, N.series) && typeof rec0.agent === "string" && rec0.agent.length > 0, `${P.equal.steps} steps, ${P.equal.bad} differ; ${rec0.agent.slice(0, 60)}`);
        ok("PAGE: no page error; the page's clocks are numbers (their values are not printed here)", eq(rec0.pageErrors, []) && Number.isFinite(P.ref.median) && Number.isFinite(P.fast.median));
    } else say(`no page measurement here (${rec0 ? rec0.pageNote : "no record"}): the page half of the try-out is not read by this gate`);
    say(`the try-out's own cost: ${((performance.now() - t0) / 1000).toFixed(1)} s`);
}

// ============================================================================================================================================
sec("13b. THE REGISTERED MEASUREMENT (6 flights of 157 frames, 7 repetitions), printed once the committed local reading exists");
let regSecs = 0;
try {
    const readingFile = path.join(ENG, "brain", "flyModelStep.reading.json");
    if (!fs.existsSync(readingFile)) say("the committed local reading (brain/flyModelStep.reading.json) does not exist yet: the registered measurement is not made by this gate (the command's first full run is committed UNREAD and read once; this section prints it on every machine after that, the rig's included)");
    else {
        const t0 = performance.now(), r = await X.runStep({});
        regSecs = (performance.now() - t0) / 1000;
        ok("the registered run: 6 flights of 157 frames, 7 repetitions, not shortened, 942 steps equal-checked in node", r.skipped === false && r.failed === false && r.shortened === false && r.frames === 157 && r.reps === 7 && r.node.flights === 6 && r.node.equal.steps === 942 && eq(r.node.series && Object.keys(r.node.series), ["mosaic-loom", "mosaic-recede", "mosaic-pass", "smooth-loom", "smooth-recede", "smooth-pass"]), `${regSecs.toFixed(1)} s of this gate's clock; ${r.platform}`);
        say(`the registered measurement, ${regSecs.toFixed(1)} s of this gate's clock, and the forecasts of section 48 of brain/FLY_ENGINE_VIEW_WIP.md:`);
        for (const l of FM.formatReport(r)) console.log(l);
        if (r.pageNote) say(r.pageNote);
        ok("the registered forecasts were graded and printed (a verdict is not asserted)", FM.forecastRows(r).every((x) => x.held === null || typeof x.held === "boolean"));
        const slim = JSON.parse(JSON.stringify(r)); if (slim.node) delete slim.node.series; if (slim.page) delete slim.page.series;
        console.log("STEP_JSON " + JSON.stringify(slim));
    }
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("14. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000, row = FM.gateRow(secs);
    say(`forecast M12 (the clock half): ${row.held ? "HELD" : "MISSED"} -- ${row.text}   ${row.detail}${regSecs > 0 ? ` (of which the registered measurement of 13b: ${regSecs.toFixed(1)} s; graded on the whole clock, as registered)` : ""} (the section 14 line is the last the gate prints before its verdict)`);
    ok("M12's clock row is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
