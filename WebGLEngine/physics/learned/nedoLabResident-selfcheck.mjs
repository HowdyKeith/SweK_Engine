// WebGLEngine/physics/learned/nedoLabResident-selfcheck.mjs -- 2026-12-16 (item 1, after v4949)
//
// THE LAB'S CLOTH ON THE RESIDENT WGSL STEP (physics/learned/nedoResident.mjs: the whole NeDO step on the device, H125; the exact
// gradient, H131; checked on a GTX 1080 by H132). physics/learned/nedoLabScene.mjs uses it only where self-contact cannot act --
// residentEligible(scene, selfContact): HANG and TWIST always (no pair formed in 300 steps with contact on, and their contact-on and
// contact-off runs were bit-identical, probe 2026-12-16), DRAPE only with self-contact off (it forms up to 1,025 pairs from step 44 and
// contact moves it up to 5.2 cm), FOLD never. A contact-on resident sheet is checked for pairs every RESIDENT_CHECK_EVERY steps and the
// first pair hands the state back to stepAsync, after reading its snapshot and history back from the device.
//
// 2026-12-22 (H179): the page runs none of that any more. With self-contact on every sheet takes THE DEVICE STEP (makeCloth's deviceStep: the
// resident step finding its own pairs, tiled network), held by rows 3 and 9-11; rows 1, 2 and 4-8 hold the older route for H133 and H140.
// SABOTAGED 2026-12-22 in a scratch worktree, 18 ways, 17 red by name: contact off sent to the device, bound without device pairs, NeDO's lagged gradient,
// loaded every step, leaving without a sync, a frame not counted (9, 11); no FOLD on the device, a fresh state not loaded, not reloaded after a sync,
// bound without a network, the older route taken first (9; the last crashed the gate until row 9 caught it); the pair count read off the state (9, 10,
// 11); release keeping its buffers (9, 10); a replaced sheet not released, a failed set keeping its device, the step never handed over, the status
// calling it the CPU (10). EQUIVALENT: the failure handler not clearing the cloth's device step, since the next tick hands it the failed set's null.
//
// 2026-12-23 (H181, H182): with self-contact off every sheet takes it too, on a second binding with no pairs and direct dispatch, and the page builds it with the
// edge form of H182. SABOTAGED the same day in a scratch worktree, 35 ways, rows 3, 9 and 10 alone (the GPU rows left out), every one red by name:
//   which sheet goes where: contact off or on left on the per-iteration path, no FOLD, bound without a network, the older route taken first (9)
//   what it is bound with: indirect dispatch, no device pairs, pairs with contact off, NeDO's lagged gradient, one binding for both, bound anew every step (9, 10)
//   the state: switched without a sync, the switch ignored, synced or loaded every step, never loaded, its holder not kept or misread, a frame lost, left without
//     reading back, read back from a lost network, kept when it cannot be read back (9)
//   the rest: another device step not bound anew, or bound anew each time it is handed in, release freeing one or keeping both, the pair count off the state, the
//     status, a replaced sheet not released, the step never handed over (9, 10); the page on the old form, off the tiled network, or not returning it (3)
// Two went 0 red at first. One was dead code, a mark cleared that nothing read, now gone. The other, leaving the older step without reading its state back, only the
// GPU rows could see: row 9 has a case for it now.
//
// 2026-12-23 (H186): the binding with self-contact takes the boxed search and commands written ahead. SABOTAGED the same day: either option left off, or
// writing ahead turned on without contact, where it was not measured: all red (9; the GPU rows left out).
//
// 2026-12-23 (H190): rows 12-14 hold real time -- several steps in one call where the round measured it, the rate slider, what the clock asks for, and the
// status's ms a step and per cent. SABOTAGED the same day in scratch worktrees, 30 ways and then 15 more. 22 of the first 30 red by name: five at once turned
// to one or ten; the steps taken one at a time, or chained where they were not measured; the plane rule dropped, or made the floor's, or planesAt not the
// scene's; all five in one submission; every step given the first step's pins; the planes handed into the step as well; the holder never handed back; one
// binding for both; only the last step counted; the first real step owed to the next frame; no cap on a frame's steps; slow motion keeping the real-time
// clock; real time pinned to one step; the per cent never said, or read off the clock; the chain bound with the lagged gradient or without device pairs;
// the many binding not freed.
// *** EIGHT GOT THROUGH, WHICH IS A FINDING ABOUT THESE ROWS AND NOT A PASS. *** Row 13 drove the slider's values by hand and never the slider the page draws,
// never read s.ms, never asked a fresh sheet for real time as its first frame, and had no sheet without a network. Row 14 was written for exactly those, row 13
// gained the stalled-batch total, and all eight were re-broken: 18, 21, 22, 27, 28 and 29 red at row 14, 20 at row 13. TWO ARE EQUIVALENT, logged rather than
// chased: the max moved out of its `if` cannot change a thing, because K === 0 means t - s.at < STEP_MS <= most * STEP_MS and Math.max then always picks s.at;
// and trimming the pace window by its oldest entry while keeping two is a variant of the same rule that nothing the round claims tells apart.
// The pace window itself was a DEFECT found on the real page after the run: trimmed to the last second alone, a machine finishing fewer than two steps a second
// left one entry in it and the per cent went silent -- exactly where it is worth reading (measured here at 3.0-3.4 s a batch: nothing said before, 0-1% of real
// time after). It is now the last second but never fewer than the last two completions, and seven breaks of it and of speedOf (trimmed to one again, never
// trimmed, keeping three, no least window, the step length forgotten, the pace read off one frame's own ms) are red by name.
//
// Rows 1-3, 9 and 10 run anywhere; rows 4-8 and 11 need a headless WebGPU device (SwiftShader here) and say so when there is none.
// NOT checked here: the frame time on a real card (H125 measured the resident step 39% cheaper per step at 21x21 and 20 iterations on a
// GTX 1080; this gate times nothing), and the resident step on FOLD's floor, which it is never given.
//
// SABOTAGED in a scratch worktree (2026-12-16), every one red by name:
//   L1 residentEligible true for every lab sheet (DRAPE with contact on goes resident) -> rows 1 and 5
//   L2 leaving the resident path without reading the state back (a fresh state instead) -> row 6
//   L3 the safety net never fires -> row 7
//   L4 the page stops returning the resident step -> row 3
//   L5 the resident step bound with NeDO's lagged gradient, not the lab's exact one -> row 3 (no HANG/TWIST step can tell; said at the row)
//   L6 a fresh state not loaded onto the device -> row 8, added for it: the first draft went 0 red, because step() loads a never-loaded
//      state by itself and only a state REPLACED on a bound sheet (the solver switched away and back) reaches the refusal
//   L7 the resident path never taken -> rows 4, 5, 6 and 7
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as LS from "./nedoLabScene.mjs";
import * as X96 from "../../tools/ship/headToHead96.mjs";
import { foldScene } from "../../tools/ship/headToHead107.mjs";
import { loadWeights } from "./nedoNet.mjs";
import { makeNedoResident } from "./nedoResident.mjs";
import { makeNedoGpuWide } from "./nedoWgslWide.mjs";
import { makeNedoGpuTiled } from "./nedoWgslTiled.mjs";
import { makeDatGpu } from "./datWgsl.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "../../tools/ship/headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), weights = loadWeights(manifest, bytes);
const maxDiff = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) d = Math.max(d, Math.abs(a[i] - b[i])); return d; };
// three steps of float32 device arithmetic against float64: H132 measured one step within 9.2e-7 m on a GTX 1080; here (SwiftShader) 4.5e-8 m
const TOL = 1e-6;
console.log("nedoLabResident-selfcheck -- the lab's cloth on the resident and the device WGSL steps\n");

// 1. the rule
const table = [["HANG", true, true], ["HANG", false, true], ["TWIST", true, true], ["TWIST", false, true], ["DRAPE", true, false], ["DRAPE", false, true], ["FOLD", true, false], ["FOLD", false, false], ["NOPE", false, false]];
const bad = table.filter(([s, c, want]) => LS.residentEligible(s, c) !== want);
ok("1 residentEligible: HANG and TWIST always, DRAPE only with self-contact off, FOLD never", bad.length === 0 && LS.NO_PAIR_SCENES.join() === "HANG,TWIST" && LS.RESIDENT_CHECK_EVERY === 30,
   bad.length ? "wrong for " + bad.map(([s, c]) => `${s} contact ${c ? "on" : "off"}`).join(", ") : "9 cases, check every 30 steps");

// 2. no device, no change: a resident handed in without a network leaves the CPU path bit for bit as it was
{
    const fake = { bind() { throw new Error("bound without a network"); } };
    const a = LS.makeCloth({ scene: "HANG", iterations: 5, weights }), b = LS.makeCloth({ scene: "HANG", iterations: 5, weights, resident: fake });
    for (let k = 0; k < 2; k++) { a.step(); b.step(); }
    ok("2 a resident with no network is never bound: the CPU path is unchanged bit for bit", b.path === "cpu" && maxDiff(a.x, b.x) === 0, `path ${b.path}, diff ${maxDiff(a.x, b.x)}`);
}

// 3. what the page and the scene entry hand over. 2026-12-17 to 2026-12-22 the page built no resident step (H133, H139: the older one was slower on
// the GTX 1080). Since H179 it builds the one that finds its own pairs, with the tiled network, and hands it in as `device`; the older route stays in
// makeCloth for H133 and H140, and nothing on the page can reach it.
{
    const page = fs.readFileSync(path.join(ENG, "physics/labBench.mjs"), "utf8") /* 2026-12-24: the lab's scenes and their loaders moved here from physics-lab.html, which imports them */, scn = fs.readFileSync(path.join(ENG, "physics/learned/nedoLabScene.mjs"), "utf8");
    const load = page.slice(page.indexOf("async function loadNedo"), page.indexOf("return { weights, network, dat, device }"));
    const wired = /import \{ makeNedoResident \} from "\.\/learned\/nedoResident\.mjs"/.test(page) && /let network = null, dat = null, device = null;/.test(load) && /return \{ weights, network, dat, device \}/.test(page) &&
                  /if \(eight\) try \{ device = makeNedoResident\(dev, \{ network: "tiled", edgeForm: "cross", manifest, bytes \}\); \} catch \(e\) \{ device = null; \}/.test(load) && !/resident:/.test(load);
    // bound with the lab's gradient (exact, H128/H131): on HANG and TWIST exact and nedo agree bit for bit, so no step below can tell
    const handed = !/setResident\(loaded/.test(scn) && /resident\.bind\(model, graph, \{ gradient: LAB_GRADIENT \}\)/.test(scn) && LS.LAB_GRADIENT === "exact";
    ok("3 physics-lab.html builds the device step with the tiled network (H179) and the edge form of H182 where the adapter has 8 storage buffers, and hands it in; the older resident step is reachable from makeCloth alone", wired && handed, `page ${wired}, scene entry ${handed}`);
}

// 9. the device route's rule, on stand-ins: who is bound, with what, who steps, and the ways out
try {
    const log = [], stand = (tag) => ({ bind(model, graph, o) { const e = { tag, o, loads: [], steps: [], gone: 0, syncs: 0 }; log.push(e); const stats = { pairs: 0 };
        return { stats, load: (st) => e.loads.push(st), destroy: () => { e.gone++; }, sync: async (st) => { e.syncs++; st.reference = Float64Array.from(st.positions); st.resident = false; return st; },
                 step: async (st, ctx, { iterations }) => { e.steps.push(iterations); if (o.devicePairs) stats.pairs = 7; st.previousVelocity = st.velocity; st.positions = Float64Array.from(st.positions); st.reference = null; st.history = null; st.resident = true; if (ctx.pinTargets) { let r = 0; model.pinned.forEach((p, i) => { if (p) { for (let q = 0; q < 3; q++) st.positions[3 * i + q] = ctx.pinTargets[3 * r + q]; r++; } }); } } }; } });
    let calls = 0; const still = async (i) => { calls++; return { update: new Float64Array(i.gradient.length), logScale: [-9, -9, -9] }; }, D = stand("device"), old = stand("resident");
    const c = LS.makeCloth({ scene: "DRAPE", iterations: 10, network: still, deviceStep: D, resident: old }), go = async (k) => { for (let i = 0; i < k; i++) { const r = c.step(); if (r && r.then) await r; } };
    await go(2); const o = log[0].o, a1 = c.path === "device" && log.length === 1 && log[0].tag === "device" && o.devicePairs === true && o.pairBoxes === true && o.encodeAhead === true && o.gradient === "exact" && o.selfContact && typeof o.selfContact.detect === "function" && log[0].loads.length === 1 && log[0].steps.join() === "10,10" && calls === 0 && c.pairCount() === 7 && !c.datOnGpu && c.frame === 2 && c.pinsOk;
    c.setIterations(5); await go(1); const a2 = log[0].steps.join() === "10,10,5" && log[0].loads.length === 1;
    // the switch: a second binding without pairs, dispatched directly; each hands its state back before the other loads it, and is kept
    const held = c.nedo; c.setDeviceStep(D); c.setResident(null); c.setSelfContact(false); await go(2); const f = log[1] && log[1].o, a3 = c.path === "device" && log.length === 2 && f.dispatch === "direct" && f.gradient === "exact" && !f.selfContact && !f.devicePairs && !f.pairBoxes && !f.encodeAhead && log[0].syncs === 1 && log[1].loads.length === 1 && log[1].loads[0] === held && c.nedo === held && log[1].steps.join() === "5,5" && c.pairCount() === 0 && calls === 0 && c.frame === 5;
    c.setSelfContact(true); await go(1); const a4 = c.path === "device" && log.length === 2 && log[1].syncs === 1 && log[0].loads.length === 2 && log[0].loads[1] === held && c.pairCount() === 7;
    c.setSolver("XPBD"); await go(1); c.setSolver("NEDO"); await go(1); const a5 = c.path === "device" && log[0].loads.length === 3 && log[0].loads[2] !== held && log[0].syncs === 1;
    c.release(); const a6 = log[0].gone === 1 && log[1].gone === 1 && c.onDevice === null; await go(1); const a7 = log.length === 3 && log[2].loads.length === 1 && log[0].syncs + log[1].syncs === 2;
    const n = LS.makeCloth({ scene: "HANG", iterations: 5, weights, deviceStep: D }); n.step(); const a8 = n.path === "cpu" && log.length === 3;
    // every sheet, either way; and a sheet that was on the older step hands its state over when the device step arrives, or starts from where it is if that step is gone
    const each = []; for (const x of LS.ALL_SCENES) for (const on of [true, false]) { const q = LS.makeCloth({ scene: x, iterations: 5, network: still, deviceStep: D, selfContact: on }); await q.step(); each.push(q.path === "device" && !!log.at(-1).o.devicePairs === on && q.pinsOk); }
    const w = LS.makeCloth({ scene: "HANG", iterations: 5, network: still, resident: old }); await w.step(); const was = log.at(-1); w.setDeviceStep(D); await w.step(); const a9 = was.tag === "resident" && was.syncs === 1 && log.at(-1).tag === "device" && log.at(-1).loads[0] === w.nedo;
    // back on the older step it is loaded there again; another device step handed in is bound anew; the network lost with the state on the device: the CPU, from where the sheet is
    w.setDeviceStep(null); await w.step(); const a11 = w.path === "resident" && was.loads.length === 2 && was.steps.length === 2; w.setDeviceStep(D); await w.step();
    const second = stand("second"), y = LS.makeCloth({ scene: "HANG", iterations: 5, weights, network: still, deviceStep: D }); await y.step(); const first = log.at(-1); y.setDeviceStep(second); await y.step(); const a12 = first.steps.length === 1 && log.at(-1).tag === "second" && log.at(-1).steps.length === 1 && log.at(-1).loads[0] === y.nedo;
    y.setNetwork(null); y.step(); const a13 = y.path === "cpu" && y.finite && y.frame === 3 && log.at(-1).syncs === 0 && !y.nedo.resident;
    const z = LS.makeCloth({ scene: "HANG", iterations: 5, network: still, resident: old }); await z.step(); const from = z.nedo; z.residentOff = true; await z.step(); const a14 = z.path === "webgpu" && log.at(-1).syncs === 1 && z.nedo === from && z.frame === 2;
    const syncs = was.syncs; w.release(); await w.step(); const a10 = w.path === "device" && was.syncs === syncs && log.at(-1).loads.length === 1;
    ok("9 every sheet takes the device step with self-contact on (its pairs found on the device) and off (no pairs, direct dispatch), bound once for each and loaded only when the state is not already there; switching carries the state across both ways, XPBD and back loads a fresh state, release frees both, a sheet on the older step hands over and can go back, another device step is bound anew, a lost network goes on with the CPU, and with no network it is never bound",
       [a1, a2, a3, a4, a5, a6, a7, a8, a9, a10, a11, a12, a13, a14, ...each].every(Boolean), JSON.stringify([a1, a2, a3, a4, a5, a6, a7, a8, a9, a10, a11, a12, a13, a14, each.every(Boolean)]));
    // 10. the scene entry: hands it over, says so, frees a replaced sheet, and falls to the CPU when the step fails
    const L10 = [], fails10 = { on: false }, dev10 = { bind: (m, g, o2) => { const inner = D.bind(m, g, o2), e = { gone: 0 }; L10.push(e); return { ...inner, stats: inner.stats, destroy: () => { e.gone++; }, step: async (...z) => { if (fails10.on) throw new Error("device lost"); return inner.step(...z); } }; } };
    const def = LS.labSceneDef(async () => ({ weights, network: still, dat: null, device: dev10 })), s = def.build(), P = { scene: 1, solver: 1, iters: 0, contact: 1, weights: 0 }, tick = async (p) => { def.step(s, p); for (let i = 0; i < 200 && s.busy; i++) await new Promise((r) => setTimeout(r, 1)); };
    await new Promise((r) => setTimeout(r, 0)); await tick(P); const said = def.status(s), b1 = s.cloth.path === "device" && /NeDO on WebGPU \(the whole step on the device\), 10 it \(auto\)/.test(said) && /self-contact on \(7 pairs found on the GPU\)/.test(said) && def.loaded().device === true;
    await tick({ ...P, contact: 0 }); const b4 = L10.length === 2 && L10[0].gone === 0 && s.cloth.path === "device" && /NeDO on WebGPU \(the whole step on the device\), 10 it \(auto\)  self-contact off/.test(def.status(s));
    await tick({ ...P, scene: 0 }); const b2 = L10.length === 3 && L10[0].gone === 1 && L10[1].gone === 1 && L10[2].gone === 0 && s.cloth.scene === "HANG";
    fails10.on = true; await tick({ ...P, scene: 0 }); fails10.on = false; await tick({ ...P, scene: 0 }); const after10 = def.status(s), b3 = s.cloth.path === "cpu" && s.cloth.finite && def.loaded().device === false && /WebGPU failed, on the CPU now: device lost/.test(after10);
    ok("10 the scene entry hands the device step over, with self-contact on or off, and the status says so; a replaced sheet's buffers are freed; a failed device step goes on with the CPU", b1 && b2 && b3 && b4, JSON.stringify([b1, b2, b3, b4]) + "  " + said);
} catch (e) { ok("9, 10 the device route ran to its end on stand-ins", false, String((e && e.message) || e)); }

// 12, 13. REAL TIME (H190, measured on a GTX 1080), on stand-ins: several steps in one call where it was measured, one at a time everywhere else,
// and how many steps the clock asks for.
try {
    const T = 1 / 300, log = [];
    const pinsOf = (model, st, t) => { let r = 0; model.pinned.forEach((p, i) => { if (p) { for (let q = 0; q < 3; q++) st.positions[3 * i + q] = t[3 * r + q]; r++; } }); };
    const D = { bind(model, graph, o) {
        const e = { o, calls: [], loads: [], syncs: 0, gone: 0, iterations: null }; log.push(e);
        const move = (st, ctx) => { st.previousVelocity = st.velocity; st.positions = Float64Array.from(st.positions, (v) => v + 1e-5); st.velocity = Float64Array.from(st.velocity); if (ctx.pinTargets) pinsOf(model, st, ctx.pinTargets); st.reference = null; st.history = null; st.resident = true; };
        return { stats: { pairs: 3 }, load: (st) => e.loads.push(st), destroy: () => { e.gone++; }, sync: async (st) => { e.syncs++; st.resident = false; return st; },
                 step: async (st, ctx, { iterations }) => { e.calls.push([ctx]); e.iterations = iterations; move(st, ctx); },
                 steps: async (st, ctxs, { iterations }) => { e.calls.push(ctxs); e.iterations = iterations; const taken = []; for (const ctx of ctxs) { move(st, ctx); taken.push({ positions: st.positions, velocity: st.velocity }); } return { taken }; } }; } };
    const still = async (i) => ({ update: new Float64Array(i.gradient.length), logScale: [-9, -9, -9] }), wait = async (r) => { if (r && r.then) await r; };
    const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
    const sheet = (scene, more = {}) => LS.makeCloth({ scene, iterations: 10, weights, network: still, deviceStep: D, ...more });

    // 12a. TWIST, self-contact on: one call of five, the lab's options plus the chain, each step's own pins, no planes handed over
    const c = sheet("TWIST"); await wait(c.steps(5));
    const m = log[0], o = m.o, sc = X96.sceneOf("TWIST");
    const agrees = (at, scene, x) => { const q = at(x), w = scene.planesAt(x); return q === null ? w === null : JSON.stringify(q) === JSON.stringify(w); };
    const a1 = LS.MOST_AT_ONCE === 5 && log.length === 1 && !!o.chain && o.chain.steps === 5 && o.chain.planes === null && agrees(o.chain.planesAt, sc, sc.rest) && !("together" in o.chain)
        && o.devicePairs === true && o.pairBoxes === true && o.encodeAhead === true && o.gradient === LS.LAB_GRADIENT && !!o.selfContact && typeof o.selfContact.detect === "function";
    const a2 = m.loads.length === 1 && m.calls.length === 1 && m.calls[0].length === 5 && m.iterations === 10 && c.frame === 5 && c.pinsOk && c.finite && c.path === "device" && c.pairCount() === 3
        && m.calls[0].every((x, i) => x.dt === T && x.gravity === sc.gravity && same(x.pinTargets, sc.pinTargets((i + 1) * T)) && !("planes" in x));
    // 12b. the sheets with planes hand their rule and the host's own planesAt over
    const f = sheet("FOLD"); await wait(f.steps(2)); const fc = log.at(-1).o.chain;
    const dr = sheet("DRAPE"); await wait(dr.steps(2)); const dc = log.at(-1).o.chain;
    const fs = foldScene(), ds = X96.sceneOf("DRAPE");
    const a3 = !!fc.planes && fc.planes.floor === true && !fc.planes.sphere && agrees(fc.planesAt, fs, fs.rest) && !!fs.planesAt(fs.rest) && X96.sceneOf("TWIST").planesAt(sc.rest) === null;
    const a3b = !!dc.planes && !!dc.planes.sphere && dc.planes.sphere.radius === ds.sphere.radius && agrees(dc.planesAt, ds, ds.rest) && f.frame === 2 && dr.frame === 2 && f.finite && dr.finite;
    // 12c. one binding for several steps and another for one: each hands the state back before the other takes it, and both are freed
    const held = c.nedo; await wait(c.step());
    const a4 = log.length === 4 && log[3].o.chain === undefined && log[0].syncs === 1 && log[3].loads[0] === held && c.nedo === held && c.frame === 6;
    await wait(c.steps(3)); const a5 = log.length === 4 && log[3].syncs === 1 && m.loads.length === 2 && m.loads[1] === held && m.calls[1].length === 3 && c.frame === 9;
    c.release(); const a6 = m.gone === 1 && log[3].gone === 1 && c.onDevice === null;
    // 12d. where it was not measured, the steps are taken one at a time: self-contact off, the per-iteration path, the CPU, XPBD
    const off = sheet("HANG", { selfContact: false }); await wait(off.steps(3));
    const a7 = off.frame === 3 && off.path === "device" && log.at(-1).o.chain === undefined && log.at(-1).calls.length === 3 && log.at(-1).calls.every((q) => q.length === 1);
    const per = LS.makeCloth({ scene: "HANG", iterations: 10, weights, network: still }); await wait(per.steps(3));
    const cpu = LS.makeCloth({ scene: "HANG", iterations: 10, weights }); const sync = cpu.steps(2);
    const xp = LS.makeCloth({ scene: "HANG", solver: "XPBD", iterations: 10, weights, network: still, deviceStep: D }); const sync2 = xp.steps(2);
    const a8 = per.frame === 3 && per.path === "webgpu" && cpu.frame === 2 && cpu.path === "cpu" && sync === null && xp.frame === 2 && xp.path === "xpbd" && sync2 === null;
    ok("12 the lab's cloth takes several steps in one call where H190 measured it (self-contact on, the device step, at most MOST_AT_ONCE, each step's own pins and the scene's plane rule) and one at a time everywhere else; the two bindings hand the state across and are both freed",
       [a1, a2, a3, a3b, a4, a5, a6, a7, a8].every(Boolean), JSON.stringify([a1, a2, a3, a3b, a4, a5, a6, a7, a8]));

    // 13. the scene entry: slow motion is one step a frame; real time asks the clock, five at most, and says how fast it runs
    let t = 1000; const clock = () => t;
    const def = LS.labSceneDef(async () => ({ weights, network: still, dat: null, device: D }), { clock });
    const s13 = def.build(), P = { scene: 2, solver: 1, iters: 0, contact: 1, weights: 0, rate: 0 };
    const tick = async (p, bump = 0) => { def.step(s13, p); t += bump; for (let i = 0; i < 200 && s13.busy; i++) await new Promise((r) => setTimeout(r, 1)); };
    const tickOn = async (d, s, p) => { d.step(s, p); for (let i = 0; i < 300 && s.busy; i++) await new Promise((r) => setTimeout(r, 1)); };
    await new Promise((r) => setTimeout(r, 0));
    await tick(P); const n0 = s13.cloth.frame; t += 1000; await tick(P);
    const b1 = n0 === 1 && s13.cloth.frame === 2 && /, 20 it \(auto\)/.test(def.status(s13)) && / 0% of real time/.test(def.status(s13));   // a step of 1/300 s a second: 0%
    // real time starts its clock when it is asked for: the hour the sheet spent in slow motion is not owed to it
    t += 10 * T * 1000; await tick({ ...P, rate: 1 }); const b2 = s13.cloth.frame === 3;
    t += 2 * T * 1000; await tick({ ...P, rate: 1 }); const b3 = s13.cloth.frame === 5;
    t += 0.4 * T * 1000; await tick({ ...P, rate: 1 }); const b4 = s13.cloth.frame === 5;   // less than a step due: none taken
    t += 600; await tick({ ...P, rate: 1 }); const b4b = s13.cloth.frame === 5 + LS.MOST_AT_ONCE;   // 180 steps' worth: five, the rest let go
    t += 5 * T * 1000; await tick({ ...P, rate: 1 }); const said = def.status(s13), b5 = /% of real time/.test(said) && s13.cloth.frame === 15;
    t += 5000; await tick({ ...P, rate: 0 }); const b6 = s13.cloth.frame === 16;   // slow motion again: one, however long it has been
    t += 5 * T * 1000; await tick({ ...P, rate: 1 }); const b7 = s13.cloth.frame === 17;   // and real time starts its clock afresh
    // what the machine could not keep up with is let go, all but one batch: a stalled 600 ms is paid as five and then the clock again, never as 180
    t += 600; await tick({ ...P, rate: 1 }); let took = s13.cloth.frame - 17;
    for (let i = 0; i < 3; i++) { t += 2; const was = s13.cloth.frame; await tick({ ...P, rate: 1 }); took += s13.cloth.frame - was; }
    const b8 = took === 2 * LS.MOST_AT_ONCE + 1 && s13.cloth.frame === 17 + took;   // the kept batch, then one, then none, then one: not 180 steps of debt
    ok("13 the scene entry's rate slider: 0 one step a frame, 1 as many as the clock asks for (at most MOST_AT_ONCE, none when under a step is due), what it could not keep up with let go, and the status says how fast the sheet runs",
       [b1, b2, b3, b4, b4b, b5, b6, b7, b8].every(Boolean), JSON.stringify([b1, b2, b3, b4, b4b, b5, b6, b7, b8]) + " took " + took + "  " + said);

    // 14. what the status reports, the slider the page draws, and the two paths that take one step a frame whatever the clock says
    const near = (x, y) => Math.abs(x - y) < 1e-6;
    t += 5000; await tick({ ...P, rate: 0 }, 50); const n14 = s13.cloth.frame;
    const c1 = near(s13.ms, 50) && n14 === 17 + took + 1;   // slow motion: one step, and the ms is that step's own
    t += 20 * T * 1000; await tick({ ...P, rate: 1 });   // real time afresh after slow motion: one
    t += 20 * T * 1000; await tick({ ...P, rate: 1 }, 50);
    const c2 = s13.cloth.frame === n14 + 1 + LS.MOST_AT_ONCE && near(s13.ms, 50 / LS.MOST_AT_ONCE);   // ms a step is the clock across the batch over the steps taken
    const rp = (def.params || []).filter((q) => q.name === "rate");
    const c3 = rp.length === 1 && rp[0].min === 0 && rp[0].max === 1 && rp[0].default === 0 && rp[0].step === 1 && /real time/i.test(rp[0].label);   // the page draws it, and slow motion is where it starts
    // a sheet asked for real time as its very first frame takes one step, however long the page has been open
    const defB = LS.labSceneDef(async () => ({ weights, network: still, dat: null, device: D }), { clock });
    const sB = defB.build(); await new Promise((r) => setTimeout(r, 0));
    t += 10000; await tickOn(defB, sB, { ...P, rate: 1 }); const c4 = sB.cloth.frame === 1 && sB.at !== null;
    // the JavaScript port is asked for one step a frame in real time too: a few hundred ms each, so a batch of five would stall the page
    const defC = LS.labSceneDef(async () => ({ weights, network: null, dat: null, device: null }), { clock });
    const sC = defC.build(); await new Promise((r) => setTimeout(r, 0));
    t += 10000; await tickOn(defC, sC, { ...P, rate: 1, iters: 1 });
    t += 10000; await tickOn(defC, sC, { ...P, rate: 1, iters: 1 });
    const c5 = sC.cloth.path === "cpu" && sC.cloth.frame === 2;
    // how fast it runs is read across the last two completions at least, so a gap between them reports a small per cent rather than nothing
    const defD = LS.labSceneDef(async () => ({ weights, network: still, dat: null, device: D }), { clock });
    const sD = defD.build(); await new Promise((r) => setTimeout(r, 0));
    t += 1000; await tickOn(defD, sD, { ...P, rate: 1 }); const q1 = defD.status(sD);
    t += 300; await tickOn(defD, sD, { ...P, rate: 1 }); const q2 = defD.status(sD);
    t += 5000; await tickOn(defD, sD, { ...P, rate: 1 }); const q3 = defD.status(sD);
    const c6 = !/% of real time/.test(q1) && / 6% of real time/.test(q2) && / 0% of real time/.test(q3) && sD.cloth.frame === 1 + 2 * LS.MOST_AT_ONCE;
    ok("14 the status's ms a step is the clock across the batch over the steps taken, the rate slider is the page's own (slow motion by default), a fresh sheet and the JavaScript port take one step a frame in real time, and how fast it runs survives a gap between frames",
       [c1, c2, c3, c4, c5, c6].every(Boolean), JSON.stringify([c1, c2, c3, c4, c5, c6]) + "  " + q2.slice(-40) + " | " + q3.slice(-40));
} catch (e) { ok("12, 13 real time ran to its end on stand-ins", false, String((e && e.message) || e)); }

const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  no headless GPU here (" + skip + "): rows 4-8 and 11 not run");
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__labResidentInstance = inst;
    const dev = await (await inst.requestAdapter()).requestDevice({ requiredLimits: { maxStorageBuffersPerShaderStage: 8 } });
    const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const R = makeNedoResident(dev, o), wide = makeNedoGpuWide(dev, o), network = (i, p, g) => wide.forward(i, p, g);
    const run = async (c, k) => { for (let i = 0; i < k; i++) { const r = c.step(); if (r && r.then) await r; } return c; };

    // 4. HANG on the resident step agrees with the CPU path
    {
        const gpu = await run(LS.makeCloth({ scene: "HANG", iterations: 10, weights, network, resident: R }), 3), cpu = await run(LS.makeCloth({ scene: "HANG", iterations: 10, weights }), 3);
        const d = maxDiff(gpu.x, cpu.x);
        ok(`4 HANG at 10 iterations runs on the resident step and stays within ${TOL} m of the CPU path over 3 steps, pins held`, gpu.path === "resident" && d <= TOL && gpu.pinsOk && gpu.finite && gpu.nedo.resident === true,
           `path ${gpu.path}, ${d.toExponential(2)} m`);
    }
    // 5. DRAPE: resident only with self-contact off
    {
        const on = await run(LS.makeCloth({ scene: "DRAPE", iterations: 10, weights, network, resident: R, selfContact: true }), 1);
        const off = await run(LS.makeCloth({ scene: "DRAPE", iterations: 10, weights, network, resident: R, selfContact: false }), 1);
        ok("5 DRAPE with self-contact on stays on the per-iteration path; with it off it goes resident", on.path === "webgpu" && off.path === "resident", `on: ${on.path}, off: ${off.path}`);
    }
    // 6. the hand-off: leaving the resident path reads the snapshot and history back, then carries on
    {
        const c = await run(LS.makeCloth({ scene: "HANG", iterations: 10, weights, network, resident: R }), 2);
        c.residentOff = true;
        await run(c, 1);
        const cpu = await run(LS.makeCloth({ scene: "HANG", iterations: 10, weights }), 3), d = maxDiff(c.x, cpu.x);
        ok(`6 a resident sheet that leaves reads its state back (snapshot and history) and carries on within ${TOL} m of the CPU path`,
           c.path === "webgpu" && c.nedo.resident === false && c.nedo.history && c.nedo.history.lastGradient.length === 3 * c.n && c.frame === 3 && c.finite && d <= TOL,
           `path ${c.path}, history ${!!c.nedo.history}, ${d.toExponential(2)} m`);
    }
    // 7. the safety net: a pair found at the check leaves the resident path; none found, it stays
    {
        const every = LS.RESIDENT_CHECK_EVERY;
        const seen = await run(LS.makeCloth({ scene: "HANG", iterations: 5, weights, network, resident: R, pairCheck: () => 1 }), every);
        const none = await run(LS.makeCloth({ scene: "HANG", iterations: 5, weights, network, resident: R, pairCheck: () => 0 }), every);
        const off = await run(LS.makeCloth({ scene: "HANG", iterations: 5, weights, network, resident: R, selfContact: false, pairCheck: () => 1 }), every);
        ok(`7 a pair at the step-${every} check leaves the resident path; no pair, or self-contact off, stays`, seen.residentOff === true && none.residentOff === false && off.residentOff === false,
           `pair: ${seen.residentOff}, none: ${none.residentOff}, contact off: ${off.residentOff}`);
    }
    // 8. a fresh state on the same bound sheet (the solver switched to XPBD and back) is loaded onto the device, not refused
    {
        const c = await run(LS.makeCloth({ scene: "HANG", iterations: 5, weights, network, resident: R }), 2);
        c.setSolver("XPBD"); await run(c, 1); c.setSolver("NEDO");
        let err = null; try { await run(c, 2); } catch (e) { err = String(e.message || e); }
        ok("8 switching XPBD and back hands the resident step a fresh state, which it loads and steps", !err && c.path === "resident" && c.frame === 5 && c.finite && c.pinsOk, err || `path ${c.path}, frame ${c.frame}`);
    }
    // 11. the real device step in contact, against the per-iteration path from the same folded sheet
    {
        const tiledNet = makeNedoGpuTiled(dev, o), net = (i, p, g) => tiledNet.forward(i, p, g), D = makeNedoResident(dev, { ...o, network: "tiled", edgeForm: "cross" }), dat = makeDatGpu(dev, { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode });
        // two halves of the DRAPE sheet 12 mm apart, so pairs abound
        const lay = (c) => { const x = Float64Array.from(c.x), u = [0, 2, 1].find((q) => { const w = Array.from({ length: c.n }, (_, i) => x[3 * i + q]); return Math.max(...w) - Math.min(...w) > 0.4; }), lo = Math.min(...Array.from({ length: c.n }, (_, i) => x[3 * i + u])); for (let i = 0; i < c.n; i++) { const a = x[3 * i + u] - lo; if (a > 0.26) { x[3 * i + u] = lo + 0.52 - a; x[3 * i + 1] += 0.012; } } c.x = x; return c; };
        const mk = (more) => lay(LS.makeCloth({ scene: "DRAPE", iterations: 5, weights, network: net, dat, ...more })), a = await run(mk({ deviceStep: D }), 2), b = await run(mk({}), 2), d = maxDiff(a.x, b.x);
        const pairs = [a.pairCount(), b.pairCount()];
        a.setSelfContact(false); b.setSelfContact(false); await run(a, 1); await run(b, 1); const off = maxDiff(a.x, b.x), offPath = a.path;
        a.setSelfContact(true); b.setSelfContact(true); await run(a, 1); await run(b, 1); const back = maxDiff(a.x, b.x);
        ok(`11 in contact the device step stays within 5e-6 m of the per-iteration path over 2 steps with as many pairs, and through self-contact switched off and on again`, a.path === "device" && b.path === "webgpu" && b.datOnGpu && offPath === "device" && pairs[0] === pairs[1] && pairs[0] > 200 && [d, off, back].every((q) => q <= 5e-6) && a.finite && a.frame === 4,
           `${pairs.join(" / ")} pairs; ${[d, off, back].map((q) => q.toExponential(1)).join(", ")} m`);
        a.release();
    }
}
console.log("nedoLabResident-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
exitCleanly(fails ? 1 : 0);
