// WebGLEngine/tools/ship/headToHead197.mjs -- Round H197 (brain/HEAD_TO_HEAD.md): NeDO's rigid step on the card against L-BFGS given no more time, times
// and gaps from one run, every gap from a reference that took H178's finishing pass. H194's cells, timing and grading; the reference and the opponent
// are this round's. The gate is headToHead197-selfcheck.mjs, the command headToHead197Cmd.mjs.
"use strict";
import * as H from "./headToHead194.mjs";
import { finish } from "./headToHead196.mjs";
import { settled } from "./headToHead188.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";

export const ACCEPT = 1e-8;
/** H194's reference, then the finishing pass from its answer: what grades the arms and advances the world. */
export const finishedReference = (world, problem) => { const r = finish(world, problem, H.referenceOf(world, problem).pose); return { ...r, converged: r.gmax <= ACCEPT }; };

/** The opponents: { "UNDER-5": count, .. }, each L-BFGS at the largest count on the curve that cost no more than NeDO's k did; a k with none is left out. */
export function opponents(curve, times) {
    const cost = settled(curve), out = {};
    for (const k of H.ITERS) { const l = cost.filter((p) => p[1] <= times[`NEDO-${k}`]); if (l.length) out[`UNDER-${k}`] = l.at(-1)[0]; }
    return out;
}
export const armsOf = (counts) => H.ITERS.flatMap((k) => [`NEDO-${k}`, ...(counts[`UNDER-${k}`] ? [`UNDER-${k}`] : [])]);
/** What a count cost, by the curve. */
export const costOf = (curve, count) => { const p = settled(curve).find((q) => q[0] === count); return p ? p[1] : null; };
/** Every arm on the same 240 steps: H194's sameProblems with the finished reference. */
export const gradeCell = (world, net, W, counts, opts = {}) => H.sameProblems(world, net, W, armsOf(counts), counts, { ...opts, reference: finishedReference });

// r: { adapter, smoke, agreement: { CELL: [differenceOf()] }, cells: { CELL: { bodies, finite, times, curve, counts, solves, converged, arms: { ARM: { median, gaps, finite } } } } }
const cell = (r, c) => (r.cells || {})[c.key], pos = (v) => Number.isFinite(v) && v > 0;
export function checks(r) {
    const every = (f) => H.CELLS.every((c) => { const d = cell(r, c); return !!d && armsOf(d.counts).every((id) => d.arms[id]) && f(d); });
    const share = (d) => d.converged / d.solves, wide = H.CELLS.map((c) => { const l = (r.agreement || {})[c.key] || []; return l.length === H.AGREE_AT ? Math.max(...l.flatMap((q) => [q.direction, q.scale])) : Infinity; });
    return [
        { id: 1, pass: adapterIsHardware(r.adapter), what: `adapter ${r.adapter}` },
        { id: 2, pass: every((d) => share(d) >= H.CONVERGED), what: `the finished reference is at or under ${ACCEPT} on ${100 * H.CONVERGED}% of each cell's graded steps (${H.CELLS.map((c) => { const d = cell(r, c); return `${c.key} ${d ? (100 * share(d)).toFixed(2) + "%" : "-"}`; }).join(", ")})` },
        { id: 3, pass: every((d) => d.finite && d.solves === H.STEPS / H.STRIDE && armsOf(d.counts).every((id) => d.arms[id].finite && d.arms[id].gaps.length === d.solves && d.arms[id].gaps.every((g) => g === null || g >= H.NEGATIVE))), what: `every arm finite, ${H.STEPS / H.STRIDE} graded steps a cell, no gap under ${H.NEGATIVE}` },
        { id: 4, pass: every((d) => d.curve.length > 0 && d.curve.every((p) => pos(p[1])) && H.ITERS.every((k) => { const t = d.times[`NEDO-${k}`], c = d.counts[`UNDER-${k}`]; return pos(t) && !!c && costOf(d.curve, c) !== null && costOf(d.curve, c) <= t; })), what: "every UNDER arm cost no more than its NeDO arm, by times above zero" },
        { id: 5, pass: wide.every((w) => w <= H.AGREE), what: `the device network is within ${H.AGREE} of the float64 port at ${H.AGREE_AT} poses of every cell (${wide.map((w) => w.toExponential(1)).join(", ")})` },
    ].map((c) => ({ ...c, pass: !!c.pass }));
}
/** Is L-BFGS's median lower at all three counts? A missing median is not a win. */
export const ahead = (d) => H.ITERS.every((k) => { const a = d.arms[`UNDER-${k}`], b = d.arms[`NEDO-${k}`]; return !!a && !!b && Number.isFinite(a.median) && Number.isFinite(b.median) && a.median < b.median; });
const show = (v) => (Number.isFinite(v) ? v.toExponential(2) : "none");
export const partsOf = (r) => H.CELLS.map((c) => {
    const d = cell(r, c); return { name: `L-BFGS AHEAD AT EQUAL TIME on ${c.key}`, yes: !!d && ahead(d), detail: !d ? "not run" : H.ITERS.map((k) => `NeDO's ${k} in ${d.times[`NEDO-${k}`].toFixed(2)} ms at ${show(d.arms[`NEDO-${k}`].median)}, L-BFGS's ${d.counts[`UNDER-${k}`] ?? "none"} in ${(costOf(d.curve, d.counts[`UNDER-${k}`]) ?? NaN).toFixed(2)} ms at ${show((d.arms[`UNDER-${k}`] || {}).median)}`).join("; ") };
});
export function verdictOf(r) {
    const bad = checks(r).find((c) => !c.pass);
    return bad ? `NOT WEIGHED (check ${bad.id}: ${bad.what})` : partsOf(r).map((p) => (p.yes ? "" : "NOT: ") + p.name).join("; ");
}
export function report(r) {
    const out = [`adapter ${r.adapter}${r.smoke ? " (rehearsal)" : ""}${r.notRun ? ", NOT RUN: " + r.notRun : ""}`];
    if (!r.smoke && r.cells) for (const c of checks(r)) out.push(`${c.pass ? "check" : "CHECK FAILED"} ${c.id}: ${c.what}`);
    if (r.cells) for (const p of partsOf(r)) if (p.detail !== "not run") out.push(`${p.yes ? "YES" : "NO "} ${p.name} -- ${p.detail}`);
    if (!r.smoke && r.cells) out.push("VERDICT: " + verdictOf(r));
    return out;
}
