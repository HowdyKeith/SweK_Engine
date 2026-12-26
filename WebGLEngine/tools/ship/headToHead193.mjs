// WebGLEngine/tools/ship/headToHead193.mjs -- Round H193 (brain/HEAD_TO_HEAD.md): a soft block, NeDO's whole step on the card against L-BFGS on the
// CPU given at least the same milliseconds -- H188's question with its faults mended. The library its command (headToHead193Cmd.mjs) and gate share.
// Opens no device and starts no thread: the device step, the weights and the clock are handed in.
//
// H188's and unchanged: the blocks, the device and CPU runs, how a step is timed, the agreement test. This round's own: H116's reference (H178 takes
// one by name since this round; its default is what it was), a cost curve that starts at ONE iteration, an equal-time arm that is given the count
// costing AT LEAST NeDO's step and never less, and three ways asked of the tetrahedron H188 saw turn inside out.
"use strict";
import * as H188 from "./headToHead188.mjs";
import * as X from "./headToHead178.mjs";
import * as B from "../../physics/learned/nedoSoftBody.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";

export const STEPS = H188.STEPS, ITERS = H188.ITERS, REPEATS = H188.REPEATS, CELLS = H188.CELLS, modelOf = H188.modelOf;
export const AGREE_ON = H188.AGREE_ON, AGREE_AT = H188.AGREE_AT, AGREE = H188.AGREE, CONVERGED = H188.CONVERGED, NEGATIVE = H188.NEGATIVE, REAL_MS = H188.REAL_MS;
/** L-BFGS's counts, from ONE: H188's curve started at five, which on the two big blocks already cost more than NeDO's whole step. */
export const CURVE = Object.freeze([1, 2, 3, 4, 5, 7, 10, 14, 20, 28, 40, 56, 80, 112, 160]);
export const REFERENCE = "h116", INVERT_ON = "SOFT12", BASE = "NEDO-10";
/** What is asked of INVERT_ON's inverted tetrahedron: more iterations, more again, or two steps of half the length for each one. */
export const MENDS = Object.freeze([["IT-20", 20, 1], ["IT-40", 40, 1], ["HALF", 10, 2]].map(([id, iterations, per]) => Object.freeze({ id, iterations, per })));
export const ARMS = Object.freeze(ITERS.flatMap((k) => [`NEDO-${k}`, `OVER-${k}`]));

/** The counts either side of ms on a measured curve [[count, ms], ..]: over is the cheapest costing AT LEAST ms, under the dearest costing less. */
export function around(raw, ms) {
    const curve = H188.settled(raw), at = (p) => (p ? { count: p[0], ms: p[1] } : null);
    return { over: at(curve.find((p) => p[1] >= ms)), under: at(curve.findLast((p) => p[1] < ms)) };
}
/** Times L-BFGS at each count until one costs twice `most` or the counts run out. cost(count) -> ms. */
export function curveOf(cost, most) { const out = []; for (const k of CURVE) { out.push([k, cost(k)]); if (out.at(-1)[1] >= 2 * most) break; } return out; }

/** How near a run came to turning a tetrahedron inside out. trace: the pose at the start and after every step (per of them to one of the scene's).
 *  { least, step (the scene step of the least), tet (its index), first (the first scene step with any determinant below zero, or null) } */
export function inversionOf(model, trace, per = 1) {
    let least = Infinity, at = 0, first = null;
    for (let k = 1; k < trace.length; k++) { const v = B.leastVolume(model, trace[k]); if (v < least) { least = v; at = k; } if (first === null && v < 0) first = Math.ceil(k / per); }
    let tet = -1;
    for (let t = 0; at && t < model.volume.length && tet < 0; t++) if (B.leastVolume({ ...model, volume: model.volume.slice(t, t + 1), tets: model.tets.slice(4 * t, 4 * t + 4), inv: model.inv.slice(9 * t, 9 * t + 9) }, trace[at]) === least) tet = t;
    return { least, step: Math.ceil(at / per), tet, first };
}
/** The block run once on the device one of the MENDS' ways. */
export async function mendRun(model, graph, resident, { iterations, per }, steps = STEPS) {
    const sim = resident.bind(model, graph, { gradient: "exact", dispatch: "direct", encodeAhead: true }), s = X.softStart(model), trace = [Float64Array.from(s.positions)];
    for (let k = 0; k < steps * per; k++) { const ctx = X.softContext(s.positions); await sim.step(s, { ...ctx, dt: ctx.dt / per, bodyStiffness: model.contactStiffness }, { iterations }); trace.push(Float64Array.from(s.positions)); }
    sim.destroy();
    return { ...inversionOf(model, trace, per), finite: s.positions.every(Number.isFinite) };
}
/** One arm graded against REFERENCE: the device's trace replayed, or L-BFGS at a count. `least` is over every step, graded or not. */
export function grade(c, weights, { trace = null, count = 0, steps = STEPS } = {}) {
    let k = 0, least = Infinity; const model = modelOf(c), id = trace ? "REPLAY-1" : `LBFGS-${count}`;
    const a = X.runScene(c.key, weights, { model, steps, stride: c.stride, arms: [id], reference: REFERENCE, replay: () => trace[++k], watch: () => (s) => { least = Math.min(least, B.leastVolume(model, s.positions)); } }).arms[id];
    return { median: X.medianGap(a), gaps: a.gaps, solves: a.solves, converged: a.converged, rescued: a.rescued || 0, lowest: Math.min(...a.gaps.filter((g) => g !== null)), finite: a.finite, least };
}

// ---------- the verdict ----------
// r: { adapter, smoke, agreement: { SOFT, STIFF }, mends: { "IT-20": { least, step, tet, first, finite }, .. }, inversion: the same of BASE's own run,
//      cells: { KEY: { n, tets, same, times: { "NEDO-5": ms, .. }, curve, around: { 5: { over, under }, .. }, arms: { "NEDO-5": grade(), "OVER-5": .. } } } }
const cell = (r, c) => (r.cells || {})[c.key], pos = (v) => Number.isFinite(v) && v > 0;
/** The arms a block has: every NeDO arm, and an equal-time one wherever some count cost at least as much. */
export const wanted = (d) => ITERS.flatMap((k) => [`NEDO-${k}`, ...(d.around[k].over ? [`OVER-${k}`] : [])]);
export const rateOf = (d) => { const a = wanted(d).map((id) => d.arms[id]); return a.reduce((n, q) => n + q.converged, 0) / a.reduce((n, q) => n + q.solves, 0); };
export function checks(r) {
    const every = (f) => CELLS.every((c) => { const d = cell(r, c); return !!d && wanted(d).every((id) => d.arms[id]) && f(d, c); }), arms = (d, f) => wanted(d).every((id) => f(d.arms[id]));
    const worst = AGREE_ON.map((k) => Math.max(...((r.agreement || {})[k] || [Infinity])));
    return [
        { id: 1, pass: adapterIsHardware(r.adapter), what: `adapter ${r.adapter}` },
        { id: 2, pass: every((d) => rateOf(d) >= CONVERGED), what: `the reference converges on ${100 * CONVERGED}% of each block's graded steps (${CELLS.map((c) => { const d = cell(r, c); return `${c.key} ${d && wanted(d).every((id) => d.arms[id]) ? (100 * rateOf(d)).toFixed(2) + "%" : "-"}`; }).join(", ")})` },
        { id: 3, pass: AGREE_ON.every((k, i) => ((r.agreement || {})[k] || []).length === AGREE_AT && worst[i] <= AGREE), what: `one device step ends within ${AGREE} m of the CPU's (${worst.map((v) => v.toExponential(1)).join(", ")})` },
        { id: 4, pass: every((d, c) => d.same && arms(d, (a) => a.finite && a.solves === Math.floor(STEPS / c.stride) && a.lowest >= NEGATIVE)) && MENDS.every((m) => r.mends && r.mends[m.id] && r.mends[m.id].finite && Number.isFinite(r.mends[m.id].least)), what: `every arm finite over ${STEPS} steps with no gap below ${NEGATIVE}, NeDO's repeats end bit for bit alike, and ${INVERT_ON} ran all ${MENDS.length} ways` },
        { id: 5, pass: every((d) => ITERS.every((k) => pos(d.times[`NEDO-${k}`]) && (d.around[k].over ? d.around[k].over.ms >= d.times[`NEDO-${k}`] : d.curve.at(-1)[0] === CURVE.at(-1)))), what: "every equal-time arm cost at least its NeDO arm, or no count up to the last did" },
        { id: 6, pass: every((d) => { const s = H188.settled(d.curve); return d.curve.every((p, i) => p[0] === CURVE[i] && pos(p[1])) && s.at(-1)[1] >= 2 * s[0][1]; }), what: `the cost curve was timed in this run from ${CURVE[0]} iteration up, and at least doubles from its first count to its last` },
    ];
}
export const PARTS = Object.freeze([...CELLS.map((c) => `NEDO AHEAD AT EQUAL TIME ON ${c.key}`), "REAL TIME", "SAFE", "THE INVERSION MENDS"]);
/** The registered counts at which a block's step fits in the time it simulates. */
export const fits = (d) => ITERS.filter((k) => d.times[`NEDO-${k}`] <= REAL_MS);
export function partsOf(r) {
    const all = (f) => CELLS.every((c) => { const d = cell(r, c); return !!d && f(d); }), nedo = (d, f) => ITERS.every((k) => f(d.arms[`NEDO-${k}`], d.arms[`OVER-${k}`]));
    const answers = [...CELLS.map((c) => { const d = cell(r, c); return !!d && nedo(d, (a, b) => !!a && !!b && a.median <= b.median); }),
        all((d) => fits(d).length === ITERS.length), all((d) => nedo(d, (a) => !!a && a.least >= NEGATIVE)),
        !!r.inversion && r.inversion.least < NEGATIVE && MENDS.some((m) => r.mends && r.mends[m.id] && r.mends[m.id].least >= NEGATIVE)];
    return Object.fromEntries(PARTS.map((p, i) => [p, answers[i]]));
}
export const verdictOf = (r) => { const bad = checks(r).filter((c) => !c.pass); return bad.length ? `NOT WEIGHED (check ${bad.map((c) => c.id).join(", ")})` : Object.entries(partsOf(r)).map(([p, a]) => (a ? p : "NOT " + p)).join("; "); };

const f = (v) => (!Number.isFinite(v) ? "-" : Math.abs(v) >= 0.001 ? v.toFixed(4) : v.toExponential(1));
const turned = (q) => (q ? `least determinant ${f(q.least)} at step ${q.step} in tetrahedron ${q.tet}, ${q.first === null ? "none below zero" : `first below zero at step ${q.first}`}` : "not run");
export function report(r) {
    if (r.notRun) return ["NOT RUN: " + r.notRun];
    const soft = !adapterIsHardware(r.adapter);
    if (soft && !r.smoke) return [`adapter ${r.adapter}: software, measuring nothing (H103's rule)`];
    const out = soft ? [`adapter ${r.adapter}: software -- a rehearsal, the times mean nothing`] : [`adapter ${r.adapter}`, ...checks(r).map((c) => `check ${c.id} ${c.pass ? "ok" : "FAILED"}: ${c.what}`)];
    for (const c of CELLS) {
        const d = cell(r, c); if (!d) continue;
        const rescued = wanted(d).reduce((n, id) => n + ((d.arms[id] || {}).rescued || 0), 0);
        out.push(`${c.key}: ${d.n} vertices, ${d.tets} tetrahedra; inside its ${REAL_MS.toFixed(2)} ms at ${fits(d).join(", ") || "none of its"} iterations; the reference's fallback rescued ${rescued} steps; L-BFGS costs ${d.curve.map(([k, t]) => `${t.toFixed(2)} ms at ${k}`).join(", ")}`);
        for (const k of ITERS) {
            const a = d.arms[`NEDO-${k}`], b = d.arms[`OVER-${k}`], { over, under } = d.around[k];
            out.push(`  NeDO ${k}: ${f(d.times[`NEDO-${k}`])} ms, gap ${f(a && a.median)}, least determinant ${f(a && a.least)} | L-BFGS ${over ? `${over.count}: ${f(over.ms)} ms, gap ${f(b && b.median)}, least determinant ${f(b && b.least)}` : "never costs as much"}`
                     + `${under ? ` (the count below, ${under.count}, costs ${f(under.ms)} ms)` : ""}${a && b ? ` -- L-BFGS's gap is ${(b.median / a.median).toFixed(1)}x NeDO's` : ""}`);
        }
    }
    if (r.inversion || r.mends) out.push(`${INVERT_ON} at ${BASE.split("-")[1]} iterations: ${turned(r.inversion)}`, ...MENDS.map((m) => `  ${m.id}: ${turned(r.mends && r.mends[m.id])}`));
    return [...out, soft ? "VERDICT: none (a rehearsal)" : "VERDICT: " + verdictOf(r)];
}
