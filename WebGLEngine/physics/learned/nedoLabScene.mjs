// WebGLEngine/physics/learned/nedoLabScene.mjs -- H98
// ---------------------------------------------------------------------------------------------------------------
// H96'S THREE SHEETS AS A PHYSICS LAB SCENE, WITH A SWITCH BETWEEN XPBD AND NEDO.
//
// The sheets are H96's (tools/ship/headToHead96.mjs: 21x21 at 0.025 m, NeDO's material, dt 1/300 s; HANG from two
// corners, DRAPE onto a sphere, TWIST between two turning columns). XPBD is H96's matched-compliance arm; NeDO is
// H97's solver (physics/learned/nedoSolver.mjs) with NeDO's released weights. The network runs on WebGPU when the
// page has it (physics/learned/nedoWgsl.mjs) and on H97's float64 JavaScript port when it does not; the scene says
// which. The energy gradient is on the CPU either way (H98 section 2).
//
// 2026-12-10 -- FOLD (H107's sheet: the far edge carried over the top and held 7 mm above the near half) and a
// self-contact switch. With it on, NeDO detects the cloth's own vertex-triangle and edge-edge pairs and DAT keeps
// each move short of them (physics/xpbd/clothSelfContact.mjs, H106/H107); off, it is H98's solver and FOLD passes
// through itself from about step 188. XPBD has no floor and no self-contact, so FOLD runs NeDO only: the sheet
// waits, and says so, until NeDO has loaded.
//
// Switching the solver mid-run carries the sheet's positions and velocities over (NeDO starts a fresh history);
// switching the iteration count keeps everything; switching the scene starts it again from rest.
//
// makeCloth() is the simulation and nothing else, so a gate runs it headless; labSceneDef() wraps it in the shape
// physics-lab.html's SCENES entries have (build / step / status, sliders as params).
// ---------------------------------------------------------------------------------------------------------------

import * as X96 from "../../tools/ship/headToHead96.mjs";
import { foldScene, selfContactOf } from "../../tools/ship/headToHead107.mjs";
import { meshGraph } from "./nedoNet.mjs";
import { createState, step, stepAsync } from "./nedoSolver.mjs";
import { planeRuleOf } from "./nedoResidentChain.mjs";
import { makeBestForward } from "./nedoNetSimd.mjs";   // H129: SIMD where available, else nedoNetFast (bit-identical)
// H128 (Keith's call, 2026-12-15): the lab's NeDO is fed the exact gradient on both paths; with no contact it is NeDO's own.
export const LAB_GRADIENT = "exact";

export const LAB_SCENES = Object.freeze(["HANG", "DRAPE", "TWIST"]);   // H98's three, which run either solver (H98's gate reads this)
export const NEDO_ONLY = Object.freeze(["FOLD"]);   // XPBD has no floor and no self-contact
export const ALL_SCENES = Object.freeze([...LAB_SCENES, ...NEDO_ONLY]);   // what the page's scene slider picks from
export const LAB_ITERS = Object.freeze([5, 10, 20]);
// 2026-12-16 (Keith: "the lab opens each sheet at the proposer's count"): the iterations slider's 0 is AUTO, each sheet at the count the
// cloth proposer accepts (physics/learned/nedoClothProposer.mjs on H104 and H124: HANG 10, DRAPE 10 against NeDO's own answer, TWIST 20).
// FOLD has no proposer count (its reference is NOT WEIGHED, H108), so it keeps the page's earlier 5. 1, 2, 3 are 5, 10, 20 by hand.
export const LAB_AUTO_ITERS = Object.freeze({ HANG: 10, DRAPE: 10, TWIST: 20, FOLD: 5 });
export const SOLVERS = Object.freeze(["XPBD", "NEDO"]);
// 2026-12-22 (Keith: "items 1 through 4"): A SECOND WEIGHT SET. Greener's GTX 1080 trained NeDO with NeDO's own trainer (H114, 500,000 steps,
// batch 4); H171 weighed it within 2x of the released weights on H101's reference, and H174 asked whether the cloth proposer picks the same
// counts with it. The weights slider is 0 released / 1 Greener's; a sheet restarts when it changes, so a run is one set from start to end.
// load(stem) is the page's; a load that ignores the stem (the gates') gets the same result for both.
export const WEIGHT_SETS = Object.freeze([
    Object.freeze({ id: "released", stem: "nedo-2026-12-08", label: "NeDO's released weights" }),
    Object.freeze({ id: "greener", stem: "nedo-h114-greener", label: "Greener's trained weights (H114)" }),
]);
// The AUTO count per weight set. H174 (weighed, SAME COUNTS): the proposer picks HANG 10, DRAPE 10, TWIST 20 with either set. FOLD's 5 has no proposer behind it.
export const LAB_AUTO_ITERS_BY_WEIGHTS = Object.freeze({ released: LAB_AUTO_ITERS, greener: LAB_AUTO_ITERS });
// 2026-12-16 (item 1, after v4949): THE RESIDENT WGSL STEP (physics/learned/nedoResident.mjs, H125/H131/H132) for the sheets it can run
// exactly as the lab runs them. It has no self-contact, so it is used only where self-contact cannot act: HANG and TWIST formed NO pair in
// 300 steps with contact on, and their contact-on and contact-off runs were bit-identical (probe 2026-12-16, CPU, 10 and 20 iterations);
// DRAPE formed up to 1,025 pairs from step 44 and contact moved it up to 5.2 cm, so DRAPE goes resident only with self-contact off. FOLD
// never does (it is the self-contact scene, and the resident step was never checked on its floor). A contact-on resident sheet is checked
// for pairs every RESIDENT_CHECK_EVERY steps (a detection costs about 20 ms, as much as the step it would save); the first pair hands the
// state back to stepAsync for the rest of the run.
// 2026-12-17 (H133, H139 on the GTX 1080; Keith: "do both"): physics-lab.html no longer hands a resident step in. On hardware it was 1.03-1.45x
// slower than the per-iteration path on HANG and TWIST, and 1.55x with self-contact. The routing below stays for the rounds that time it.
// 2026-12-22 (H179 on the GTX 1080): THE DEVICE STEP. The resident step with its contact pairs found on the GPU (nedoResidentPairs.mjs, H177) and the
// tiled network (H176) never stops for the host. With self-contact on it took 0.40x the per-iteration path's time on DRAPE and 0.56x on FOLD while in
// contact, 0.33x on HANG and 0.56x on TWIST, took the same step within 3.7e-6 m, and let nothing cross.
// 2026-12-23 (H181, H182, same card): so every sheet runs on it, at every count and with self-contact on or off. Off, it needs no pairs and is
// dispatched directly: 0.36x to 0.56x the per-iteration path's time. At 20 iterations DRAPE and FOLD are touchy: their steps can end up to 6.8e-5 m
// from the per-iteration path's, where nudging the sheet by a nanometre moves that path's own step about as far or further. The page builds it with
// edgeForm "cross", which keeps its digits on nearly parallel edges. With self-contact on it passes over far blocks in the search and writes the next step's
// commands while the card runs this one: the same steps bit for bit, 24% to 36% less time (H186). It is its own option (deviceStep), beside `resident`, because H133 and H140
// drive makeCloth with the older step and must reproduce.
// 2026-12-23 (H190, same card): REAL TIME. With self-contact on, up to five steps are sent without waiting for any of them, the card forming each next start itself:
// the same steps bit for bit, 0.73x to 0.86x the time of one awaited after another. Five in a sixtieth of a second is real time; HANG at 10 iterations and FOLD at 5
// fit in it (15.8 and 13.8 ms), DRAPE at 10 and TWIST at 20 do not (21.1 and 22.8), so one step a frame, slow motion, stays the default. c.steps() is that call;
// where it was not measured (self-contact off, the per-iteration path, the CPU, XPBD) it takes them one at a time.
export const MOST_AT_ONCE = 5;
export const NO_PAIR_SCENES = Object.freeze(["HANG", "TWIST"]);
export const RESIDENT_CHECK_EVERY = 30;
export function residentEligible(scene, selfContact) { return LAB_SCENES.includes(scene) && (!selfContact || NO_PAIR_SCENES.includes(scene)); }

// One sheet. opts: { scene, solver, iterations, weights (Float64 tensors, for the CPU path), network (async, the GPU
// path, or null) }. step() advances one dt; for NEDO with a network it returns a promise.
export function makeCloth({ scene = "HANG", solver = "NEDO", iterations = 5, weights = null, network = null, selfContact = true, dat = null, resident = null, pairCheck = null, deviceStep = null } = {}) {
    // weights and network can be handed in later (setWeights / setNetwork): the page loads them after the scene starts
    if (!ALL_SCENES.includes(scene)) throw new Error("nedoLabScene: no scene " + scene);
    const sc = scene === "FOLD" ? foldScene() : X96.sceneOf(scene), model = X96.modelOf(sc), graph = meshGraph(model.n, model.edges);
    const contact = selfContactOf(model);
    // pairCheck(x) -> pair count, the resident path's safety net; replaceable only so its gate can make a pair appear on a sheet that forms none
    const pairsAt = pairCheck || ((x) => { const p = contact.detect(x); return p.vt.length + p.ee.length; });
    const edges = [];
    for (let e = 0; e < model.edges.length / 2; e++) edges.push([model.edges[2 * e], model.edges[2 * e + 1]]);
    const c = { scene, solver, iterations, n: model.n, edges, pinned: model.pinned, sphere: sc.sphere, x: Float64Array.from(sc.rest), v: new Float64Array(3 * model.n), frame: 0, path: null, nedo: null, xpbd: null, pinsOk: true, finite: true };
    const pinsAt = (x, n) => { const t = sc.pinTargets((n + 1) * X96.DT); return sc.pins.every((v, r) => x[3 * v] === t[3 * r] && x[3 * v + 1] === t[3 * r + 1] && x[3 * v + 2] === t[3 * r + 2]); };
    const after = (x, v) => {
        c.pinsOk = c.pinsOk && pinsAt(x, c.frame);
        c.finite = c.finite && x.every(Number.isFinite);
        c.x = Float64Array.from(x); c.v = Float64Array.from(v); c.frame++;
    };
    c.setWeights = (w) => { weights = w; };
    c.setNetwork = (net) => { if (net !== network) { network = net; } };
    // dat: { fractions } on the same GPU as the network (physics/learned/datWgsl.mjs, H109/H111); used only on the WebGPU path
    c.setDat = (d) => { dat = d || null; };
    // resident: makeNedoResident(gpu, ...) on the same device as the network, or null. Bound once per sheet, with the lab's gradient.
    c.setResident = (r) => { r = r || null; if (r !== resident) { resident = r; c.bound = null; c.boundState = null; } };
    c.bound = null; c.boundState = null; c.residentOff = false; c.residentFrames = 0;
    // deviceStep: makeNedoResident(gpu, { network: "tiled", ... }) on the same device as the network, or null. Bound once per sheet with self-contact ("on"),
    // once without ("off") and once for several steps at a time ("many"), when first needed. onDevice is the one that holds the sheet's snapshot and history,
    // deviceState the state they belong to.
    let steps = {};
    const touching = () => ({ gradient: LAB_GRADIENT, selfContact: contact, devicePairs: true, pairBoxes: true, encodeAhead: true });
    const HOW = { on: touching, off: () => ({ gradient: LAB_GRADIENT, dispatch: "direct" }), many: () => ({ ...touching(), chain: { steps: MOST_AT_ONCE, planes: planeRuleOf(sc), planesAt: sc.planesAt } }) };
    // the snapshot and history live with the step that ran last; before another takes over they are read back from it
    const holderOf = () => (!c.nedo.resident ? null : c.deviceState === c.nedo ? c.onDevice : c.boundState === c.nedo ? c.bound : null);
    const handBack = (holder, then) => { c.boundState = null; return holder.sync(c.nedo).then(then); };
    // the device step's binding k, holding the sheet's state: false while another holds it
    const takeOver = (k) => {
        if (!steps[k]) steps[k] = deviceStep.bind(model, graph, HOW[k]());
        const holder = holderOf(); if (holder && holder !== steps[k]) return false;
        c.path = "device"; c.datOnGpu = false;
        if (!holder) { c.onDevice = steps[k]; c.onDevice.load(c.nedo); c.deviceState = c.nedo; }
        return true;
    };
    const forget = () => { steps = {}; c.onDevice = null; c.deviceState = null; };
    c.setDeviceStep = (d) => { d = d || null; if (d !== deviceStep) { deviceStep = d; forget(); } };
    c.release = () => { for (const b of Object.values(steps)) b.destroy(); forget(); };   // the sheet is done with: its GPU buffers go
    forget();
    c.datOnGpu = false;
    c.selfContact = !!selfContact;
    c.setSelfContact = (on) => { c.selfContact = !!on; };   // the pairs are re-detected at the next step's snapshot either way
    c.pairCount = () => (c.path === "device" && c.onDevice ? c.onDevice.stats.pairs : c.nedo && c.nedo.pairs ? c.nedo.pairs.vt.length + c.nedo.pairs.ee.length : 0);
    c.setSolver = (s) => { if (!SOLVERS.includes(s)) throw new Error("nedoLabScene: no solver " + s); if (s === "XPBD" && NEDO_ONLY.includes(c.scene)) throw new Error("nedoLabScene: " + c.scene + " runs NeDO only"); if (s !== c.solver) { c.solver = s; c.nedo = null; c.xpbd = null; } };
    c.setIterations = (k) => { if (!LAB_ITERS.includes(k)) throw new Error("nedoLabScene: iterations are 5, 10 or 20"); if (k !== c.iterations) { c.iterations = k; c.xpbd = null; } };
    const ctxAt = (n) => ({ dt: X96.DT, gravity: sc.gravity, pinTargets: sc.pinTargets((n + 1) * X96.DT) });
    // K steps, at most MOST_AT_ONCE: sent together on the device step with self-contact, else one after another. A promise unless every one of them was synchronous.
    c.steps = (K) => {
        if (!(c.solver === "NEDO" && network && deviceStep && c.selfContact)) { let left = K; const go = () => { while (left-- > 0) { const r = c.step(); if (r && r.then) return r.then(go); } return null; }; return go(); }
        if (!c.nedo) c.nedo = createState(c.x, c.v);
        const holder = holderOf(); if (!takeOver("many")) return handBack(holder, () => c.steps(K));
        return c.onDevice.steps(c.nedo, Array.from({ length: K }, (_, i) => ctxAt(c.frame + i)), { iterations: c.iterations }).then(({ taken }) => { for (const t of taken) after(t.positions, t.velocity); });
    };
    c.step = () => {
        const n = c.frame;
        if (c.solver === "XPBD") {
            if (NEDO_ONLY.includes(c.scene)) throw new Error("nedoLabScene: " + c.scene + " runs NeDO only");
            if (!c.xpbd) c.xpbd = X96.xpbdArm("XPBD-MATCHED-" + c.iterations, X96.MATCHED, c.iterations).make(sc, model);
            c.path = "xpbd";
            const r = c.xpbd(c.x, c.v, n); after(r.x, r.v); return null;
        }
        if (!c.nedo) c.nedo = createState(c.x, c.v);
        // off: no pairs and no DAT fractions, so the step is H98's exactly (the solver's no-pairs path is bit-identical, H107 check 3)
        const sco = c.selfContact ? { selfContact: contact } : {};
        if (!c.selfContact) c.nedo.pairs = null;
        const ctx = { ...ctxAt(n), planes: sc.planesAt(c.x) }, holder = holderOf();
        if (network && deviceStep) {
            if (!takeOver(c.selfContact ? "on" : "off")) return handBack(holder, c.step);   // self-contact was switched, or real time
            return c.onDevice.step(c.nedo, ctx, { iterations: c.iterations }).then(() => { after(c.nedo.positions, c.nedo.velocity); });
        }
        if (network && resident && !c.residentOff && residentEligible(c.scene, c.selfContact)) {
            c.path = "resident"; c.datOnGpu = false;
            if (!c.bound) { c.bound = resident.bind(model, graph, { gradient: LAB_GRADIENT }); c.boundState = null; }
            if (c.boundState !== c.nedo) { c.bound.load(c.nedo); c.boundState = c.nedo; }
            return c.bound.step(c.nedo, ctx, { iterations: c.iterations }).then(() => {
                after(c.nedo.positions, c.nedo.velocity);
                c.residentFrames++;
                // the safety net: a contact-on sheet that forms a pair leaves the resident path for good
                if (c.selfContact && c.residentFrames % RESIDENT_CHECK_EVERY === 0 && pairsAt(c.x) > 0) c.residentOff = true;
            });
        }
        // leaving the device or resident path (self-contact switched on for DRAPE, a pair found, or the device lost): without a device to read the
        // snapshot and history back from, NeDO starts a fresh state where the sheet is
        if (c.nedo.resident) {
            if (network && holder) return handBack(holder, c.step);
            c.nedo = createState(c.x, c.v);
            if (c.selfContact) c.nedo.pairs = null;
        }
        if (network) {
            c.path = "webgpu";
            c.datOnGpu = !!(dat && c.selfContact);
            return stepAsync(c.nedo, model, ctx, { iterations: c.iterations, graph, network, gradient: LAB_GRADIENT, ...sco, ...(c.datOnGpu ? { dat } : {}) }).then(() => { after(c.nedo.positions, c.nedo.velocity); });
        }
        if (!weights) throw new Error("nedoLabScene: NeDO needs the weights or a network");
        c.path = "cpu"; c.datOnGpu = false;
        // H129: the SIMD network where available (else nedoNetFast), bit-identical to nedoNet.forward; rebuilt when the page hands in other weights
        if (!c.fast || c.fast.weights !== weights) c.fast = { weights, run: makeBestForward(weights, model.n, graph) };
        const fast = c.fast.run;
        step(c.nedo, model, ctx, { iterations: c.iterations, weights, graph, gradient: LAB_GRADIENT, forward: (i, p) => fast(i, p), ...sco });
        after(c.nedo.positions, c.nedo.velocity);
        return null;
    };
    return c;
}

// The lab page's scene entry. load() -> Promise<{ weights, network }> is the page's: it fetches the weights and asks
// for WebGPU (network null without it). Until it resolves, or if it fails, the scene runs XPBD and says why.
// clock() -> ms: what real time is told by, the page's own unless given (its gate hands one in).
export function labSceneDef(load, { clock = null } = {}) {
    // one load per weight set, started when that set is first asked for
    const sets = WEIGHT_SETS.map(() => ({ loaded: null, loadErr: null, started: false }));
    let loaded = null, loadErr = null;
    const now = clock || (() => (typeof performance !== "undefined" ? performance : Date).now());
    const begin = (w = 0) => { const t = sets[w]; if (t.started) return; t.started = true; Promise.resolve().then(() => load(WEIGHT_SETS[w].stem)).then((r) => { t.loaded = r; }, (e) => { t.loadErr = String((e && e.message) || e); }); };
    const use = (w) => { loaded = sets[w].loaded; loadErr = sets[w].loadErr; };
    const read = (p) => {
        const scene = ALL_SCENES[Math.round(p.scene ?? 0)] || "HANG", k = Math.round(p.iters ?? 0), auto = !(k >= 1 && k <= LAB_ITERS.length);
        const w = Math.round(p.weights ?? 0) === 1 ? 1 : 0, autoIters = LAB_AUTO_ITERS_BY_WEIGHTS[WEIGHT_SETS[w].id];
        return { scene, solver: SOLVERS[Math.round(p.solver ?? 1)] || "NEDO", iterations: auto ? autoIters[scene] : LAB_ITERS[k - 1], auto, selfContact: Math.round(p.contact ?? 1) === 1, weights: w, real: Math.round(p.rate ?? 0) === 1 };
    };
    // real time: how many steps the clock asks for since the last ones, `most` at most. What the machine cannot keep up with is let go, all but one batch of it.
    const STEP_MS = 1000 * X96.DT;
    const due = (s, t, most) => {
        // The first step after real time is asked for is due at once, and is given as one, not worked out from a clock set a step back:
        // t - (t - STEP_MS) is not exactly STEP_MS in float64, and at t = 2033.3333 ms it floors to no step at all, owed to the next frame.
        if (s.at === null) { s.at = t; return 1; }
        const K = Math.min(Math.floor((t - s.at) / STEP_MS), most);
        if (K > 0) s.at = Math.max(s.at + K * STEP_MS, t - most * STEP_MS);   // what a stalled machine could not keep up with is let go, all but one batch
        return K;
    };
    // how fast the sheet runs: cloth time over clock time, across the last second
    // the last second, but never fewer than the last two completions: on a machine slower than two frames a second the old trim left one entry
    // and the per cent went silent -- exactly where it is worth reading (measured 2026-12-23 on this box: 1.3 s a batch, no per cent shown).
    const pace = (s, t) => { s.pace.push([t, s.cloth.frame]); while (s.pace.length > 2 && t - s.pace[1][0] > 1000) s.pace.shift(); };
    const speedOf = (s) => { const a = s.pace[0], b = s.pace.at(-1); return a && b[0] - a[0] >= 250 ? ((b[1] - a[1]) * STEP_MS) / (b[0] - a[0]) : null; };
    const show = (s) => { const k = 4; for (let i = 0; i < 3 * s.n; i++) s.state.pos[i] = k * s.cloth.x[i]; };
    const fresh = (want) => {
        const cloth = makeCloth({ scene: want.scene, solver: NEDO_ONLY.includes(want.scene) ? "NEDO" : "XPBD", iterations: want.iterations, selfContact: want.selfContact });
        const invMass = new Float64Array(cloth.n).fill(1); for (let i = 0; i < cloth.n; i++) if (cloth.pinned[i]) invMass[i] = 0;
        const s = { cloth, n: cloth.n, edges: cloth.edges, state: { pos: new Float64Array(3 * cloth.n), vel: new Float64Array(3 * cloth.n), invMass }, busy: false, ms: 0, want, err: null, at: null, pace: [] };
        show(s); return s;
    };
    return {
        label: "Cloth: XPBD or NeDO  (H96's sheets, a learned optimiser)",
        desc: "H96's 21x21 sheet at NeDO's material, one step of 1/300 s a frame (slow motion), or in real time as many as the clock asks for, five at most at once (the status line says how fast it runs). Solver 0 is XPBD at the matched compliance; 1 is NeDO, a learned optimiser (Zhou et al., Apache-2.0) that minimises the same implicit-Euler energy H96 grades. Its network runs on WebGPU where the browser has it, else in JavaScript; the status line says which. Scene: 0 hang, 1 drape onto a sphere (not drawn), 2 twist, 3 fold (H107: the far edge is carried over the top and held 7 mm above the near half, on a floor; NeDO only). Self-contact (NeDO only): on, NeDO keeps the cloth off itself with the pairs and DAT ported from its code; off, the fold passes through itself from about step 188. Iterations: auto (the default) runs each sheet at the cloth proposer's count (HANG 10, DRAPE 10, TWIST 20; FOLD 5), or 5, 10 or 20 by hand.",
        params: [
            { name: "scene", label: "Hang / Drape / Twist / Fold", min: 0, max: 3, default: 0, step: 1 },
            { name: "solver", label: "XPBD 0 / NeDO 1", min: 0, max: 1, default: 1, step: 1 },
            { name: "iters", label: "Iterations auto / 5 / 10 / 20", min: 0, max: 3, default: 0, step: 1 },
            { name: "contact", label: "NeDO self-contact off 0 / on 1", min: 0, max: 1, default: 1, step: 1 },
            { name: "weights", label: "NeDO weights released 0 / Greener's 1", min: 0, max: 1, default: 0, step: 1 },
            { name: "rate", label: "Slow motion 0 / real time 1", min: 0, max: 1, default: 0, step: 1 },
        ],
        pointR: 1.6,
        build() { begin(0); return fresh(read({})); },
        step(s, p) {
            if (s.busy) return;
            // the page calls step twice a frame; a NeDO step on the CPU takes a few hundred ms, so one per 30 ms at most
            if (s.cloth.solver === "NEDO" && s.cloth.path === "cpu" && now() - (s.lastCpu || 0) < 30) return;
            const want = read(p), was = s.want;
            s.want = want;
            begin(want.weights); use(want.weights);
            if (want.scene !== s.cloth.scene || (was && was.weights !== want.weights)) { s.cloth.release(); Object.assign(s, fresh(want)); }
            const ready = loaded && (loaded.network || loaded.weights), only = NEDO_ONLY.includes(want.scene);
            if (only && !ready) { s.waiting = true; return; }   // FOLD has no XPBD to fall back on: hold the sheet until NeDO loads
            // Greener's set, asked for and still loading: hold the fresh sheet rather than start it on XPBD, so the run is that set's from step 0
            if (want.weights === 1 && want.solver === "NEDO" && !ready && !loadErr) { s.waiting = true; return; }
            s.waiting = false;
            const nedo = (only || want.solver === "NEDO") && ready;
            s.cloth.setSolver(nedo ? "NEDO" : "XPBD");
            s.cloth.setSelfContact(want.selfContact);
            s.cloth.setIterations(want.iterations);
            if (nedo) { s.cloth.setWeights(loaded.weights); s.cloth.setNetwork(loaded.network || null); s.cloth.setDat(loaded.network ? loaded.dat || null : null); s.cloth.setDeviceStep(loaded.network ? loaded.device || null : null); }
            // the JavaScript port takes a few hundred ms a step, so it is asked for one at a time either way
            const t0 = now(), K = want.real ? due(s, t0, nedo && !loaded.network ? 1 : MOST_AT_ONCE) : 1; if (!want.real) s.at = null;
            if (K < 1) return;
            const done = () => { const t = now(); s.ms = (t - t0) / K; pace(s, t); show(s); }, r = want.real ? s.cloth.steps(K) : s.cloth.step();
            if (r && r.then) {
                s.busy = true;
                r.then(() => { s.busy = false; done(); },
                       (e) => { s.busy = false; s.err = String((e && e.message) || e); loaded = sets[want.weights].loaded = { ...loaded, network: null, dat: null, device: null }; s.cloth.setNetwork(null); s.cloth.setDat(null); s.cloth.setDeviceStep(null); });
                return;
            }
            done(); s.lastCpu = now();
        },
        status(s) {
            const c = s.cloth, asked = s.want && (s.want.solver === "NEDO" || NEDO_ONLY.includes(c.scene));
            if (s.waiting && !NEDO_ONLY.includes(c.scene)) return `${c.scene}  loading ${WEIGHT_SETS[1].label}...`;
            if (s.waiting) return `${c.scene}  waiting for NeDO (XPBD has no floor and no self-contact, so this sheet runs NeDO only)${loadErr ? "  (NeDO unavailable: " + loadErr + ")" : ""}`;
            const contact = c.solver === "NEDO" ? (c.selfContact ? `  self-contact on (${c.pairCount()} pairs${c.path === "device" ? " found on the GPU" : c.datOnGpu ? ", DAT on WebGPU" : ""})` : "  self-contact off") : "";
            const why = c.solver === "XPBD" && asked ? (loadErr ? "  (NeDO unavailable: " + loadErr + ")" : "  (loading NeDO...)") : "";
            const path = c.solver === "XPBD" ? "XPBD matched" : "NeDO on " + (c.path === "device" ? "WebGPU (the whole step on the device)" : c.path === "webgpu" ? "WebGPU" : "the CPU (JavaScript port)");
            const wl = c.solver === "NEDO" && s.want && s.want.weights === 1 ? "  " + WEIGHT_SETS[1].label : "";
            return `${c.scene}  ${path}, ${c.iterations} it${s.want && s.want.auto ? " (auto)" : ""}${wl}${contact}  t ${(c.frame * X96.DT).toFixed(3)} s  ${s.ms.toFixed(0)} ms/step${speedOf(s) === null ? "" : `, ${(100 * speedOf(s)).toFixed(0)}% of real time`}${c.finite ? "" : "  NOT FINITE"}${why}${s.err ? "  (WebGPU failed, on the CPU now: " + s.err + ")" : ""}`;
        },
        weightSet: (s) => WEIGHT_SETS[(s && s.want && s.want.weights) || 0].id,
        loaded: () => ({ loaded: !!loaded, network: !!(loaded && loaded.network), dat: !!(loaded && loaded.dat), device: !!(loaded && loaded.device), loadErr }),
    };
}
