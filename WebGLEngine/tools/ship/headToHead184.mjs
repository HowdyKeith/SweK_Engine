// WebGLEngine/tools/ship/headToHead184.mjs -- Round H184 (brain/HEAD_TO_HEAD.md), the library its command and gate share.
//
// H183 was NOT WEIGHED because the same binding read 26-49% faster than H181 and H179 timed it. Four things differed at once: the arms
// beside it, the number of steps, the card's heat, and H182's edge form. Six mixes change them one at a time, with the arm under test
// always the same binding from rest: self-contact on, pairs on the device, capacity 2,048, the tiled network, 300 steps, stamped.
//
// Timing is read two ways. Wall clock around the step's awaited map includes waiting behind whatever else was submitted; the GPU's own
// clock (nedoResident's stampSteps, H184) does not. Where the two disagree the step was waiting, not running slower.
"use strict";
import * as H35 from "./headToHead135.mjs";
import { median, stepper as armOf } from "./headToHead177.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";
import { createState } from "../../physics/learned/nedoSolver.mjs";
import { LAB_GRADIENT } from "../../physics/learned/nedoLabScene.mjs";

export const STEPS = 300, HALF = 150, LOAD_S = 180, LOAD_STEPS = 1000;
export const SPREAD = 1.3, REPRO = 0.3, LATER = 1.2, HEAT = 1.2, GPU_FLAT = 1.15, FORM_FREE = 0.1, STAMP_FREE = 0.1, MOST = 3;
// The arm under test, in every mix: H183's arm B, which is H181's and H179's GT arm.
export const UNDER_TEST = Object.freeze({ contact: true, bind: Object.freeze({ devicePairs: true }) });
// Each mix: which module the arm under test is bound through ("cross" is H182's form and the lab's, "gram" is H181's), and which other
// arms run beside it, one step each in turn. "LT" is the lab's per-iteration path (H177's arm), the partner H181 and H179 timed against.
export const MIXES = Object.freeze({
    ALONE: Object.freeze({ form: "cross", beside: Object.freeze([]) }),
    GRAM: Object.freeze({ form: "gram", beside: Object.freeze([]) }),
    PAIR: Object.freeze({ form: "cross", beside: Object.freeze([Object.freeze({ contact: false, bind: Object.freeze({ dispatch: "direct" }) })]) }),
    QUAD: Object.freeze({ form: "cross", beside: Object.freeze([Object.freeze({ contact: false, bind: Object.freeze({ dispatch: "direct" }) }),
                                                               Object.freeze({ contact: true, bind: Object.freeze({ devicePairs: true, searchOnce: true }) }),
                                                               Object.freeze({ contact: true, bind: Object.freeze({ devicePairs: true, pairCapacity: 16 }) })]) }),
    LAB: Object.freeze({ form: "gram", beside: Object.freeze(["LT"]) }),
    LATE: Object.freeze({ form: "cross", beside: Object.freeze([]), afterLoad: true }),
});
export const MIX_IDS = Object.freeze(["ALONE", "GRAM", "PAIR", "QUAD", "LAB", "LATE"]);
export const COMPARED = Object.freeze(["ALONE", "PAIR", "QUAD", "LAB"]);   // the four whose spread answers MIX MOVES IT
export const CELLS = Object.freeze(["HANG 5", "HANG 20", "TWIST 5", "TWIST 20"].map((key) => {
    const [sheet, it] = key.split(" ");
    return Object.freeze({ key, sheet, iterations: Number(it) });
}));
// What each cell is being compared against, with the configuration it was measured in. Read out of the two records on 2026-12-23.
export const REF = Object.freeze({
    "HANG 5": Object.freeze({ lab: 12.453, quad: 6.332, from: "H181", partner: 34.82 }),
    "HANG 20": Object.freeze({ lab: 23.679, quad: 13.038, from: "H181", partner: 63.27 }),
    "TWIST 5": Object.freeze({ lab: 4.826, quad: 2.884, from: "H181", partner: 6.32 }),
    "TWIST 20": Object.freeze({ lab: 17.313, quad: 10.063, from: "H179", partner: 30.66 }),
});

/** The arm under test, bound through the module the mix names. stamp: how many steps to hold the GPU's clock around (0 = none). */
export function underTest(S, parts, form, stamp) {
    const sim = parts.residents[form].bind(S.model, S.graph, { gradient: LAB_GRADIENT, selfContact: S.contact, ...UNDER_TEST.bind, ...(stamp ? { stampSteps: stamp } : {}) });
    return { sim, step: (s, n) => sim.step(s, H35.ctxAt(S, s.positions, n), { iterations: S.iterations }) };
}
/** One other arm beside it: a spec of this round's own, or "LT", the lab's per-iteration path through H177's stepper. */
export function beside(S, parts, form, spec) {
    // "LT" is a host path: it reads parts.networks.tiled and no resident, so the mix's form does not reach it.
    if (spec === "LT") return armOf(S, "LT", parts, true);
    const sim = parts.residents[form].bind(S.model, S.graph, { gradient: LAB_GRADIENT, ...(spec.contact ? { selfContact: S.contact } : {}), ...spec.bind });
    return { sim, step: (s, n) => sim.step(s, H35.ctxAt(S, s.positions, n), { iterations: S.iterations }) };
}

/**
 * One cell in one mix: the arm under test from rest, with the mix's other arms interleaved one step each in turn, the first rotating as
 * every round since H177 does. Returns the arm's medians (all, first half, last half), its searches a step in each half, its GPU-side
 * medians where it was stamped, and the position it reached at every step of the first half, for check 3.
 */
export async function runMix(c, mixId, parts, { steps = STEPS, now = () => performance.now(), stamp = true, keep = HALF } = {}) {
    const m = MIXES[mixId], S = { ...H35.sceneFor(c.sheet), iterations: c.iterations }, n = S.model.n;
    const rest = () => createState(Float64Array.from(S.sc.rest), new Float64Array(3 * n));
    const under = { id: "UNDER", ...underTest(S, parts, m.form, stamp ? steps : 0), s: rest(), ms: [], xs: [], finite: true, pins: true, half: [] };
    const others = m.beside.map((spec, i) => ({ id: "BESIDE" + i, ...beside(S, parts, m.form, spec), s: rest(), ms: [], finite: true, pins: true }));
    const runs = [under, ...others];
    for (let k = 0; k < steps; k++) for (let j = 0; j < runs.length; j++) {
        const r = runs[(j + k) % runs.length], t = now();
        await r.step(r.s, k);
        r.ms.push(now() - t);
        r.finite = r.finite && r.s.positions.every(Number.isFinite);
        r.pins = r.pins && H35.pinsOn(S, r.s.positions, k);
        if (r === under) {
            if (k < keep) under.xs.push(Float64Array.from(r.s.positions));
            under.half.push(r.sim.stats.searches);
        }
    }
    const ns = stamp && under.sim.readStamps ? await under.sim.readStamps() : [];
    const h = Math.max(1, Math.min(HALF, Math.floor(under.ms.length / 2))), tail = under.ms.slice(under.ms.length - h);
    const good = ns.filter((x) => Number.isFinite(x) && x > 0);
    const out = {
        mix: mixId, form: m.form, besides: others.length, steps: under.ms.length, finite: runs.every((r) => r.finite), pins: runs.every((r) => r.pins),
        median: median(under.ms), first: median(under.ms.slice(0, h)), last: median(tail),
        searchesFirst: under.half[h - 1] / h, searchesLast: (under.half[under.half.length - 1] - under.half[h - 1]) / h,
        pairs: under.sim.stats.pairs, submissions: under.sim.stats.submissions, stamped: under.sim.stats.stamped || 0,
        gpuMs: good.length ? median(good) / 1e6 : null, gpuRead: good.length,
        beside: others.map((r) => median(r.ms)), xs: under.xs,
    };
    for (const r of runs) if (r.sim && r.sim.destroy) r.sim.destroy();
    return out;
}

/** The load phase: the arm under test stepped until its time is up, so the card has been working before LATE is measured. */
export async function load(c, parts, { seconds = LOAD_S, now = () => Date.now() } = {}) {
    const S = { ...H35.sceneFor(c.sheet), iterations: c.iterations }, a = underTest(S, parts, "cross", 0);
    const s = createState(Float64Array.from(S.sc.rest), new Float64Array(3 * S.model.n)), t0 = now();
    let k = 0;
    while (now() - t0 < 1000 * seconds) { await a.step(s, k % STEPS); k++; }
    a.sim.destroy();
    return { seconds: (now() - t0) / 1000, steps: k, finite: s.positions.every(Number.isFinite) };
}

// reading: { adapter, cells: { KEY: { mixes: { ALONE: run, ... }, plainStamp: run } }, load }
const at = (r, c) => (r.cells || {})[c.key], pos = (v) => Number.isFinite(v) && v > 0;
const mixAt = (r, c, id) => { const a = at(r, c); return a && a.mixes ? a.mixes[id] : null; };
const msOf = (r, c, id, field = "median") => { const m = mixAt(r, c, id); return m ? m[field] : NaN; };
const within = (a, b, tol) => pos(a) && pos(b) && Math.abs(a - b) <= tol * b;
const sameSteps = (a, b) => a && b && a.xs && b.xs && a.xs.length === b.xs.length && a.xs.length > 0 && a.xs.every((x, i) => H35.maxDiff(x, b.xs[i]) === 0);

export function checks(r) {
    const ran = CELLS.filter((c) => { const a = at(r, c); return a && a.mixes && MIX_IDS.every((id) => { const m = a.mixes[id]; return m && m.steps === STEPS && m.finite && m.pins; }); });
    const exact = CELLS.filter((c) => { const a = at(r, c); return a && a.mixes && MIX_IDS.every((id) => sameSteps(a.mixes[id], a.mixes.ALONE)); });
    const instrument = CELLS.filter((c) => { const a = at(r, c); return a && a.plainStamp && sameSteps(a.plainStamp, a.mixes && a.mixes.ALONE) && within(a.plainStamp.median, msOf(r, c, "ALONE"), STAMP_FREE); });
    const L = r.load || {};
    return [
        { id: 1, pass: adapterIsHardware(r.adapter), what: `adapter ${r.adapter}` },
        { id: 2, pass: ran.length === CELLS.length, what: `${ran.length} of ${CELLS.length} cells ran all ${MIX_IDS.length} mixes to ${STEPS} steps, finite, on their pins` },
        { id: 3, pass: exact.length === CELLS.length, what: `${exact.length} of ${CELLS.length} cells: the arm under test ends every one of its first ${HALF} steps bit-for-bit where ALONE does, in every mix` },
        { id: 4, pass: instrument.length === CELLS.length, what: `${instrument.length} of ${CELLS.length} cells: stamping changed neither the trajectory nor the median by more than ${100 * STAMP_FREE}%` },
        { id: 5, pass: pos(L.seconds) && L.seconds >= LOAD_S && pos(L.steps) && L.steps >= LOAD_STEPS && L.finite === true, what: `the load phase ran ${Number(L.seconds || 0).toFixed(0)} s and ${L.steps || 0} steps (wanted ${LOAD_S} s, ${LOAD_STEPS})` },
    ];
}

/** One cell's readings, as the bars take them. */
export function sharesOf(r, c) {
    const all = COMPARED.map((id) => msOf(r, c, id)), ref = REF[c.key] || {};
    const fine = all.filter(pos), spread = fine.length === COMPARED.length ? Math.max(...fine) / Math.min(...fine) : NaN;
    const gpu = COMPARED.map((id) => msOf(r, c, id, "gpuMs")).filter(pos);
    const gpuSpread = gpu.length === COMPARED.length ? Math.max(...gpu) / Math.min(...gpu) : NaN;
    const alone = msOf(r, c, "ALONE"), late = msOf(r, c, "LATE");
    return {
        spread, gpuSpread, alone, late,
        mixMoves: pos(spread) && spread >= SPREAD,
        labIsH181: within(msOf(r, c, "LAB"), ref.lab, REPRO),
        quadIsH183: within(msOf(r, c, "QUAD", "first"), ref.quad, REPRO),
        laterCosts: pos(msOf(r, c, "ALONE", "last")) && pos(msOf(r, c, "ALONE", "first")) && msOf(r, c, "ALONE", "last") / msOf(r, c, "ALONE", "first") >= LATER,
        heatMoves: pos(alone) && pos(late) && Math.max(late / alone, alone / late) >= HEAT,
        waiting: pos(gpuSpread) && pos(spread) && gpuSpread <= GPU_FLAT && spread >= SPREAD,
        formFree: within(msOf(r, c, "GRAM"), alone, FORM_FREE),
        aloneIsH183: within(alone, ref.quad, REPRO),
    };
}
const PARTS = Object.freeze(["mixMoves", "labIsH181", "quadIsH183", "laterCosts", "heatMoves", "waiting", "formFree"]);
export const PART_NAMES = Object.freeze({ mixMoves: "MIX MOVES IT", labIsH181: "LAB IS H181's", quadIsH183: "QUAD IS H183's", laterCosts: "LATER COSTS MORE", heatMoves: "HEAT MOVES IT", waiting: "WAITING, NOT SLOWER", formFree: "THE FORM IS FREE" });
export function partsOf(r) {
    const per = CELLS.map((c) => sharesOf(r, c)), out = {};
    for (const k of PARTS) out[k] = per.filter((s) => s[k]).length;
    out.cells = CELLS.length;
    out.stamped = CELLS.every((c) => pos(msOf(r, c, "ALONE", "gpuMs")));
    out.aloneIsH183 = per.filter((s) => s.aloneIsH183).length;
    return out;
}
export function verdictOf(r) {
    if (checks(r).some((c) => !c.pass)) return "NOT WEIGHED";
    const p = partsOf(r), says = (k) => (p[k] >= MOST ? "" : "NOT ");
    return PARTS.map((k) => (k === "waiting" && !p.stamped ? "WAITING: NOT RUN (no timestamp-query)" : `${says(k)}${PART_NAMES[k]}`)).join("; ");
}
export function report(r) {
    if (r.notRun) return ["NOT RUN: " + r.notRun];
    const soft = !adapterIsHardware(r.adapter);
    if (soft && !r.smoke) return [`adapter ${r.adapter}: software, measuring nothing (H103's rule)`];
    const f = (v) => (Number.isFinite(v) && v !== null ? v.toFixed(2) : "-");
    const out = soft ? [`adapter ${r.adapter}: software -- a rehearsal, so the rows below are plumbing only and the times mean nothing`]
        : [`adapter ${r.adapter}`, ...checks(r).map((c) => `check ${c.id} ${c.pass ? "ok" : "FAILED"}: ${c.what}`)];
    if (r.load) out.push(`load phase: ${f(r.load.seconds)} s, ${r.load.steps} steps, finite ${r.load.finite}`);
    for (const c of CELLS) {
        const a = at(r, c); if (!a || !a.mixes) continue;
        for (const id of MIX_IDS) {
            const m = a.mixes[id]; if (!m) continue;
            out.push(`${c.key} ${id}: ${f(m.median)} ms (first ${f(m.first)}, last ${f(m.last)})  gpu ${f(m.gpuMs)} ms of ${m.gpuRead}  | ${m.form}, beside ${m.besides ? m.beside.map(f).join("/") : "nothing"}  | searches a step ${f(m.searchesFirst)} then ${f(m.searchesLast)}, pairs ${m.pairs}`);
        }
        if (a.plainStamp) out.push(`${c.key} ALONE unstamped: ${f(a.plainStamp.median)} ms`);
        const s = sharesOf(r, c);
        out.push(`${c.key}: spread ${f(s.spread)}x, gpu spread ${f(s.gpuSpread)}x | ${PARTS.filter((k) => s[k]).map((k) => PART_NAMES[k]).join(", ") || "nothing"}`);
    }
    if (soft) return out;
    const p = partsOf(r);
    out.push(PARTS.map((k) => `${PART_NAMES[k]} ${p[k]}/${p.cells}`).join("; ") + `; ALONE is H183's ${p.aloneIsH183}/${p.cells}`);
    out.push(`VERDICT: ${verdictOf(r)}`);
    return out;
}
