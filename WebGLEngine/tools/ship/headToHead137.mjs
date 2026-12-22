// WebGLEngine/tools/ship/headToHead137.mjs -- H137: why DRAPE passes through itself (brain/HEAD_TO_HEAD.md)
// ---------------------------------------------------------------------------------------------------------------
// The lab's CPU path on DRAPE (nedoSolver with the SIMD network, DAT in float64), watched at every projection through
// the solver's onProject hook and DAT's onPair hook, neither of which changes a number. Each crossing that STARTS in a
// projection (an onset) is traced back along the projection's straight-line motion to its first contact, and the
// closest of its 5 witnesses there is its route; the route's fate in that projection names the cause.
// ---------------------------------------------------------------------------------------------------------------

import * as H35 from "./headToHead135.mjs";
import { SEEDS, startFor, median } from "./headToHead136.mjs";
import { createState, step, stepAsync, datRadius } from "../../physics/learned/nedoSolver.mjs";
import { datFractions, segmentHitsTriangle, triangleClosest, edgeEdgeClosest, SELF_CONTACT } from "../../physics/xpbd/clothSelfContact.mjs";
import { LAB_GRADIENT } from "../../physics/learned/nedoLabScene.mjs";

export { SEEDS };
export const SCENE = "DRAPE";
export const STEPS = 150;
export const ROUTE_TOL = 1e-6;
export const STATUSES = Object.freeze(["FILTERED", "MISSED", "NO SEPARATOR", "CUT"]);
export const VERDICT_OF = Object.freeze({ FILTERED: "FILTERED ROUTE", MISSED: "MISSED PAIR", "NO SEPARATOR": "NO SEPARATOR", CUT: "CUT NOT ENOUGH" });

const P3 = (x, i) => [x[3 * i], x[3 * i + 1], x[3 * i + 2]];

// Topology the classifier needs: edge index by its two vertices, the faces on each edge, each face's three edges.
export function topology(faces, edges) {
    const nf = faces.length / 3, ne = edges.length / 2, key = (a, b) => (a < b ? a + "," + b : b + "," + a);
    const edgeOf = new Map(), facesOn = new Map(), faceEdges = [];
    for (let e = 0; e < ne; e++) edgeOf.set(key(edges[2 * e], edges[2 * e + 1]), e);
    for (let f = 0; f < nf; f++) {
        const t = [faces[3 * f], faces[3 * f + 1], faces[3 * f + 2]], fe = [key(t[0], t[1]), key(t[1], t[2]), key(t[2], t[0])].map((k) => edgeOf.get(k));
        faceEdges.push(fe);
        for (const e of fe) { let l = facesOn.get(e); if (!l) facesOn.set(e, (l = [])); l.push(f); }
    }
    // faces sharing an edge with f
    const neighbours = faceEdges.map((fe, f) => [...new Set(fe.flatMap((e) => facesOn.get(e) || []))].filter((g) => g !== f));
    return { nf, ne, faceEdges, neighbours };
}

// The crossings at x as a list (H107's measure, clothSelfContact.intersections, kept per pair): { e, f, inScope }.
export function crossingList(x, faces, edges, filter) {
    const nf = faces.length / 3, ne = edges.length / 2, cell = 0.03, grid = new Map(), key = (i, j, k) => `${i},${j},${k}`;
    for (let f = 0; f < nf; f++) {
        const P = [0, 1, 2].map((k) => P3(x, faces[3 * f + k])), lo = [0, 1, 2].map((q) => Math.min(...P.map((p) => p[q]))), hi = [0, 1, 2].map((q) => Math.max(...P.map((p) => p[q])));
        for (let i = Math.floor(lo[0] / cell); i <= Math.floor(hi[0] / cell); i++) for (let j = Math.floor(lo[1] / cell); j <= Math.floor(hi[1] / cell); j++)
            for (let k = Math.floor(lo[2] / cell); k <= Math.floor(hi[2] / cell); k++) { const kk = key(i, j, k); let l = grid.get(kk); if (!l) grid.set(kk, (l = [])); l.push(f); }
    }
    const out = [];
    for (let e = 0; e < ne; e++) {
        const a = edges[2 * e], b = edges[2 * e + 1], A = P3(x, a), B = P3(x, b), seen = new Set();
        const lo = [0, 1, 2].map((q) => Math.min(A[q], B[q])), hi = [0, 1, 2].map((q) => Math.max(A[q], B[q]));
        for (let i = Math.floor(lo[0] / cell); i <= Math.floor(hi[0] / cell); i++) for (let j = Math.floor(lo[1] / cell); j <= Math.floor(hi[1] / cell); j++)
            for (let k = Math.floor(lo[2] / cell); k <= Math.floor(hi[2] / cell); k++) for (const f of grid.get(key(i, j, k)) || []) {
                if (seen.has(f)) continue; seen.add(f);
                const t = [faces[3 * f], faces[3 * f + 1], faces[3 * f + 2]];
                if (t.includes(a) || t.includes(b)) continue;
                if (segmentHitsTriangle(A, B, P3(x, t[0]), P3(x, t[1]), P3(x, t[2])))
                    out.push({ e, f, inScope: !filter || !(filter.vt.has(a * nf + f) && filter.vt.has(b * nf + f)) });
            }
    }
    return out;
}

const lerpAt = (from, to, t) => (i) => [0, 1, 2].map((q) => from[3 * i + q] + t * (to[3 * i + q] - from[3 * i + q]));
const vtDist = (pos, v, ids) => {
    const p = pos(v), [A, B, C] = ids.map(pos), [u, w1, w2] = triangleClosest(...p, ...A, ...B, ...C);
    return Math.hypot(...[0, 1, 2].map((q) => p[q] - u * A[q] - w1 * B[q] - w2 * C[q]));
};
const eeDist = (pos, i, j, k, l) => {
    const [P, Q, R, S] = [i, j, k, l].map(pos), [s, t] = edgeEdgeClosest(...P, ...Q, ...R, ...S);
    return Math.hypot(...[0, 1, 2].map((q) => P[q] + s * (Q[q] - P[q]) - R[q] - t * (S[q] - R[q])));
};

// The witnesses of crossing (e, f) at positions pos(i): the edge's two ends against the triangle, and the edge
// against each of the triangle's three edges. Returns [{ kind, key: [p, q] (as in a pair list), d }].
export function witnesses(pos, e, f, faces, edges, topo) {
    const a = edges[2 * e], b = edges[2 * e + 1], ids = [faces[3 * f], faces[3 * f + 1], faces[3 * f + 2]];
    const out = [{ kind: "vt", key: [a, f], d: vtDist(pos, a, ids) }, { kind: "vt", key: [b, f], d: vtDist(pos, b, ids) }];
    for (const g of topo.faceEdges[f]) out.push({ kind: "ee", key: [Math.min(e, g), Math.max(e, g)], d: eeDist(pos, a, b, edges[2 * g], edges[2 * g + 1]) });
    return out;
}

// First contact of crossing (e, f) along the straight motion from -> to: 64 samples, then 50 bisections. Returns
// { t, route } where route is the closest witness at t.
export function firstContact(from, to, e, f, faces, edges, topo) {
    const a = edges[2 * e], b = edges[2 * e + 1], ids = [faces[3 * f], faces[3 * f + 1], faces[3 * f + 2]];
    const hits = (t) => { const pos = lerpAt(from, to, t); return segmentHitsTriangle(pos(a), pos(b), pos(ids[0]), pos(ids[1]), pos(ids[2])); };
    let lo = 0, hi = 1;
    for (let k = 1; k <= 64; k++) if (hits(k / 64)) { lo = (k - 1) / 64; hi = k / 64; break; }
    for (let r = 0; r < 50; r++) { const m = 0.5 * (lo + hi); if (hits(m)) hi = m; else lo = m; }
    const ws = witnesses(lerpAt(from, to, hi), e, f, faces, edges, topo);
    let route = ws[0];
    for (const w of ws) if (w.d < route.d) route = w;
    return { t: hi, route };
}

// The route's status in a projection: filter (filterKeys), pairs (the projection's list), fate (Map "vt:i" -> DAT's
// status), reference (the snapshot), datR (DAT's radius). MISSED carries why.
export function statusOf(route, { filter, pairs, fate, reference, faces, edges, topo, queryRadius = SELF_CONTACT.queryRadius, datR }) {
    const [p, q] = route.key;
    const filtered = route.kind === "vt" ? filter.vt.has(p * topo.nf + q) : filter.ee.has(p * topo.ne + q);
    if (filtered) return { status: "FILTERED" };
    const list = pairs ? pairs[route.kind] : [], i = list.findIndex(([u, w]) => u === p && w === q);
    if (i < 0) {
        const ref = (j) => P3(reference, j);
        const verts = route.kind === "vt" ? [p, faces[3 * q], faces[3 * q + 1], faces[3 * q + 2]] : [edges[2 * p], edges[2 * p + 1], edges[2 * q], edges[2 * q + 1]];
        const dRef = route.kind === "vt" ? vtDist(ref, p, verts.slice(1)) : eeDist(ref, ...verts);
        return { status: "MISSED", beyond: dRef >= queryRadius, dRef, datR };
    }
    const s = fate.get(route.kind + ":" + i);
    return s === "cut" ? { status: "CUT" } : { status: "NO SEPARATOR", why: s || "not asked" };
}

// One projection, from -> to: its onsets (crossings in reach that start here, slides excepted) with their routes and
// statuses, and its slide count. ctx: statusOf's, plus filter.
export function classifyProjection(from, to, ctx) {
    const { faces, edges, filter, topo } = ctx;
    const before = crossingList(from, faces, edges, filter), after = crossingList(to, faces, edges, filter);
    const had = new Set(before.map((c) => c.e + ":" + c.f)), byEdge = new Map(), onsets = [];
    for (const c of before) { let l = byEdge.get(c.e); if (!l) byEdge.set(c.e, (l = new Set())); l.add(c.f); }
    let slides = 0;
    for (const c of after) {
        if (!c.inScope || had.has(c.e + ":" + c.f)) continue;
        const old = byEdge.get(c.e);
        if (old && topo.neighbours[c.f].some((g) => old.has(g))) { slides++; continue; }
        const { t, route } = firstContact(from, to, c.e, c.f, faces, edges, topo);
        onsets.push({ e: c.e, f: c.f, t, kind: route.kind, key: route.key, d: route.d, ...statusOf(route, ctx) });
    }
    return { onsets, slides };
}

// One run from a seed. forward(input, pinned) is the network (the lab's SIMD one). Returns the run's reading.
export async function runSeed(seed, forward, { steps = STEPS, onStep = null } = {}) {
    const S = H35.sceneFor(SCENE), { faces, edges } = S.model, filter = S.contact.filter, topo = topology(faces, edges), datR = datRadius();
    const s = createState(startFor(S.sc.rest, seed), new Float64Array(3 * S.model.n));
    let fate = new Map();
    const onsets = [], ends = [];
    let slides = 0, unrouted = 0, projections = 0, n = 0;
    const onProject = (from, to, pairs, reference) => {
        projections++;
        const c = classifyProjection(from, to, { filter, pairs, fate, reference, faces, edges, topo, datR });
        slides += c.slides;
        for (const o of c.onsets) { if (!(o.d <= ROUTE_TOL)) unrouted++; onsets.push({ step: n, ...o }); }
        fate = new Map();
    };
    const dat = { fractions: (o, d, p, f, e, g) => datFractions(o, d, p, f, e, g, (kind, i, status) => fate.set(kind + ":" + i, status)) };
    let finite = true, pins = true, crossSteps = 0, clears = 0, prevEnd = new Set();
    for (n = 0; n < steps; n++) {
        await stepAsync(s, S.model, H35.ctxAt(S, s.positions, n), { iterations: S.iterations, graph: S.graph, network: async (i, p) => forward(i, p), gradient: LAB_GRADIENT, selfContact: S.contact, dat, onProject });
        const x = s.positions, end = crossingList(x, faces, edges, filter).filter((c) => c.inScope), keys = new Set(end.map((c) => c.e + ":" + c.f));
        crossSteps += end.length;
        for (const k of prevEnd) if (!keys.has(k)) clears++;
        prevEnd = keys;
        finite = finite && x.every(Number.isFinite); pins = pins && H35.pinsOn(S, x, n);
        ends.push(Float64Array.from(x));
        if (onStep) onStep({ step: n, crossings: end.length, onsets: onsets.length });
    }
    return { seed, steps, finite, pins, crossSteps, clears, slides, unrouted, projections, onsets, finals: ends };
}

// The same run through the plain nedoSolver.step, for check 1. Returns each step's positions.
export function runPlain(seed, forward, { steps = STEPS } = {}) {
    const S = H35.sceneFor(SCENE), s = createState(startFor(S.sc.rest, seed), new Float64Array(3 * S.model.n)), out = [];
    for (let n = 0; n < steps; n++) {
        step(s, S.model, H35.ctxAt(S, s.positions, n), { iterations: S.iterations, graph: S.graph, forward: (i, p) => forward(i, p), gradient: LAB_GRADIENT, selfContact: S.contact });
        out.push(Float64Array.from(s.positions));
    }
    return out;
}

export const sameRun = (a, b) => a.length === b.length && a.every((x, k) => x.length === b[k].length && x.every((v, i) => Object.is(v, b[k][i])));

// reading: { steps, identical (check 1), runs: [{ seed, steps, finite, pins, crossSteps, clears, slides, unrouted, onsets }] }
export function tally(reading) {
    const all = reading.runs.flatMap((r) => r.onsets), counts = Object.fromEntries(STATUSES.map((k) => [k, all.filter((o) => o.status === k).length]));
    return { total: all.length, counts };
}
export function checks(reading) {
    const runs = reading.runs, full = runs.length === SEEDS.length && SEEDS.every((k) => runs.some((r) => r.seed === k));
    const unrouted = runs.reduce((a, r) => a + r.unrouted, 0);
    return [
        { id: 1, pass: reading.identical === true, what: `seed 0 instrumented vs plain: ${reading.identical === true ? "bit-identical" : "DIFFERENT"} over ${reading.steps} steps` },
        { id: 2, pass: unrouted === 0, what: `${unrouted} onset(s) without a route within ${ROUTE_TOL} m` },
        { id: 3, pass: full && runs.every((r) => r.steps === reading.steps && r.finite && r.pins), what: `${runs.length} runs; short ${runs.filter((r) => r.steps !== reading.steps).length}, non-finite ${runs.filter((r) => !r.finite).length}, pin misses ${runs.filter((r) => !r.pins).length}` },
    ];
}
export function verdictOf(reading) {
    if (checks(reading).some((c) => !c.pass)) return "NOT WEIGHED";
    const { total, counts } = tally(reading);
    if (!total) return "NO ONSETS";
    const top = STATUSES.find((k) => counts[k] * 2 > total);
    return top ? VERDICT_OF[top] : "MIXED";
}
export function report(reading) {
    const { total, counts } = tally(reading), lines = [`H137 -- why DRAPE passes through itself, ${reading.steps} steps, ${reading.runs.length} starts`];
    for (const r of reading.runs) {
        const c = Object.fromEntries(STATUSES.map((k) => [k, r.onsets.filter((o) => o.status === k).length]));
        lines.push(`  seed ${r.seed}: ${r.onsets.length} onsets (${STATUSES.map((k) => `${k} ${c[k]}`).join(", ")}); ${r.crossSteps} crossing-steps in reach, ${r.clears} cleared, ${r.slides} slides${r.finite ? "" : ", NON-FINITE"}${r.pins ? "" : ", PIN MISS"}`);
        for (const o of r.onsets) lines.push(`    step ${o.step} ${o.kind} ${o.status}${o.status === "MISSED" ? (o.beyond ? ` beyond the query radius (${o.dRef.toExponential(2)} m at the snapshot)` : ` within it (${o.dRef.toExponential(2)} m)`) : o.why ? ` (${o.why})` : ""}, contact at t=${o.t.toFixed(4)}, ${o.d.toExponential(1)} m`);
    }
    lines.push(`  all: ${total} onsets -- ${STATUSES.map((k) => `${k} ${counts[k]}`).join(", ")}; median per start ${median(reading.runs.map((r) => r.onsets.length))}`);
    for (const c of checks(reading)) lines.push(`  ${c.pass ? "PASS" : "FAIL"}  ${c.id}: ${c.what}`);
    lines.push("  verdict: " + verdictOf(reading));
    return lines;
}
