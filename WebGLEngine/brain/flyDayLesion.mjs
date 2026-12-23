// WebGLEngine/brain/flyDayLesion.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyDayWhole-selfcheck.mjs (pure) and tools/ship/flyDayRun-selfcheck.mjs (the page).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 12 (committed before this file existed).
//
// A DAY IN THE LIFE, STAGE 4b: THE LESION SWITCHES. brain/lesion.mjs's method, on two of the day's circuits: silence a NAMED class and run the same fly beside it with a matched RANDOM set of the same size
// silenced, on the same lives; p = (1 + draws costing at least as much as the class) / (1 + draws), so 19 draws can never read below 0.05.
//   * THE CHASE (12.2). flyDayChase's circuit (the 281 cells: the LC10a of both eyes onto AOTU019 and AOTU025, onto the DNa02), written here operation for operation as flyDayChase writes fly:medial, with
//     silenced cells: a silenced cell's activity is 0 at the input and after each of the three steps, before the next step reads it. THE READ-OUT STAGE IS THE INTACT FLY'S AND IS NOT RECALIBRATED after a
//     lesion: S(e) = (odd(e) + raw_les(e) - raw(e)) / A on the 1,441 bearings pi k / 720 (k = -720..720), linear between them, with odd, raw and A stage 4a's fly:medial (its odd table, its raw read-out and
//     its peak). With nothing silenced it is stage 4a's S bit for bit (the gate holds it there). Re-making the lesioned read-out odd and dividing by its own peak would hide a one-eye lesion (12.1).
//   * FORAGE (12.2). A silenced dopamine neuron's synapses leave the numerators of its output neurons' teacher shares; each share's denominator stays the intact total of that neuron's dopamine synapses:
//     a silenced teacher teaches nothing and the others teach as before. With nothing silenced it is flyDayForage.teachOf bit for bit.
//   * THE DRAWS. A matched set has the class's size and the class's role: the eyes, FRONT and BACK draw from the 275 LC10a of both eyes; PPL1 and PAM from the 340 dopamine neurons. A draw is a
//     Fisher-Yates shuffle of the pool (ascending) by mulberry(seed), the first n taken, kept ascending; the seeds are 12.2's (4100 + j for the left eye ... 4600 + j for PAM, j = 1..19).
// Pure: no node import, no device, no DOM, no Math.random. Both halves of the day (node's and the page's) use it as it is.
"use strict";
import * as LC from "./lc10Topology.mjs";
import * as SY from "./lc10Synapses.mjs";
import * as C from "./flyDayChase.mjs";

/** Section 12.2's fixed choices for the lesion rows, and 12.3's bounds. */
export const DAY_LESION = Object.freeze({
    note: "brain/FLY_DAY_DEMO_WIP.md", section: 12,
    lives: Object.freeze(Array.from({ length: 200 }, (_, k) => 550000001 + 7919 * k)),
    tryout: Object.freeze(Array.from({ length: 20 }, (_, k) => 650000001 + 7919 * k)),
    draws: 19, front: 2 / 3, back: 1 / 3, grid: 720,
    drawSeeds: Object.freeze({ "left eye": 4100, "right eye": 4200, FRONT: 4300, BACK: 4400, PPL1: 4500, PAM: 4600 }),
    chase: Object.freeze({ wiring: "fly:medial", delay: 3 }), forage: Object.freeze({ arm: "RECOV", order: "alt" }),
    bounds: Object.freeze({ p: 0.05, aotu: 0.2, dna: 0.2 }),
});

// ---- the chase circuit with silenced cells ----------------------------------------------------------------------------------------------------------
const N = C.CELLS.n, TYPES = LC.NEURON_TYPES, PLACES = C.CELLS.places, EYE_L = C.CELLS.L, EYE_R = C.CELLS.R, DNA02_L = C.CELLS.DNa02[0], DNA02_R = C.CELLS.DNa02[1];
const LC10A = Object.freeze([...EYE_L, ...EYE_R].sort((a, b) => a - b));
const signOf = (nt) => (nt === "acetylcholine" ? 1 : -1);
const mulberry = (a) => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
let MATRIX = null;
/** flyDayChase's matrix (no retarget): each cell's incoming signed counts over its total. */
function matrix() {
    if (MATRIX) return MATRIX;
    const rows = Array.from({ length: N }, () => new Map()), total = new Float64Array(N);
    LC.EDGES.forEach(([to, from], k) => { const c = SY.EDGE_COUNTS[k]; rows[to].set(from, (rows[to].get(from) || 0) + signOf(SY.NEURON_NT[from]) * c); total[to] += c; });
    const start = new Int32Array(N + 1), src = [], val = [];
    for (let i = 0; i < N; i++) { start[i] = src.length; for (const [j, v] of [...rows[i]].sort((a, b) => a[0] - b[0])) { src.push(j); val.push(v / total[i]); } }
    start[N] = src.length;
    return (MATRIX = { start, src: Int32Array.from(src), val: Float64Array.from(val) });
}
/** A cell list as a checked, ascending, duplicate-free array. */
function cellList(off) {
    const a = Array.from(off || []);
    for (const i of a) if (!Number.isInteger(i) || i < 0 || i >= N) throw new Error(`flyDayLesion: no chase cell ${i} (cells 0..${N - 1})`);
    const s = [...new Set(a)].sort((x, y) => x - y);
    if (s.length !== a.length) throw new Error("flyDayLesion: a cell is named twice");
    return s;
}
/** The fly:medial circuit with `off` silenced: cells(e) -> the 281 activities after the three steps; raw(e) -> DNa02 right less left. */
export function chaseCircuitOf(off = []) {
    const M = matrix(), dead = new Uint8Array(N), list = cellList(off); for (const i of list) dead[i] = 1;
    function cells(e) {
        let h = new Float64Array(N); const wl = Math.min(1, Math.max(0, 0.5 + e / (2 * C.OVERLAP))), wr = 1 - wl, ecc = Math.min(1, Math.abs(e) / Math.PI), p = 1 - ecc, g = (i) => Math.exp(-((PLACES[i] - p) ** 2) / (2 * C.SIGMA * C.SIGMA));
        if (wl > 0) for (const i of EYE_L) h[i] = wl * g(i);
        if (wr > 0) for (const i of EYE_R) h[i] = wr * g(i);
        for (const i of list) h[i] = 0;
        for (let s = 0; s < C.STEPS; s++) {
            const y = new Float64Array(N);
            for (let i = 0; i < N; i++) { if (dead[i]) continue; let a = h[i] + (i === DNA02_L || i === DNA02_R ? C.BASELINE : 0); for (let t = M.start[i], t1 = M.start[i + 1]; t < t1; t++) a += M.val[t] * h[M.src[t]]; y[i] = a > 0 ? a : 0; }
            h = y;
        }
        return h;
    }
    return { off: list, cells, raw: (e) => { const h = cells(e); return h[DNA02_R] - h[DNA02_L]; } };
}
let INTACT = null;
/** The intact fly's read-out stage: raw on the grid's bearings (both signs), the odd table (stage 4a's oddOf, operation for operation) and its peak. */
function intact() {
    if (INTACT) return INTACT;
    const G = DAY_LESION.grid, c = chaseCircuitOf([]), rawP = new Float64Array(G + 1), rawN = new Float64Array(G + 1), odd = new Float64Array(G + 1); let peak = 0;
    for (let k = 0; k <= G; k++) { const e = Math.PI * k / G; rawP[k] = c.raw(e); rawN[k] = c.raw(-e); odd[k] = (rawP[k] - rawN[k]) / 2; peak = Math.max(peak, Math.abs(odd[k])); }
    return (INTACT = { circuit: c, rawP, rawN, odd, A: peak || 1 });
}
const LIBS = new Map();
/** The chase read-out with `off` silenced (12.2): { name, off, S, amplitude (the intact fly's A), cells, tp, tn }; [] is stage 4a's fly:medial. Memoised by the cell list. */
export function chaseLibOf(off = [], name = null) {
    const list = cellList(off), key = list.join(",");
    if (LIBS.has(key)) return LIBS.get(key);
    const G = DAY_LESION.grid, I = intact(), c = list.length ? chaseCircuitOf(list) : I.circuit, tp = new Float64Array(G + 1), tn = new Float64Array(G + 1);
    for (let k = 0; k <= G; k++) {
        const e = Math.PI * k / G, dp = list.length ? c.raw(e) - I.rawP[k] : 0, dn = list.length ? c.raw(-e) - I.rawN[k] : 0;
        tp[k] = I.odd[k] + dp; tn[k] = -I.odd[k] + dn;
    }
    const A = I.A;
    function S(e) { const a = C.wrap(e), x = Math.abs(a) / Math.PI * G, k = Math.min(G - 1, Math.floor(x)), T = a < 0 ? tn : tp; return (T[k] + (T[k + 1] - T[k]) * (x - k)) / A; }
    const lib = Object.freeze({ name: name || (list.length ? `fly:medial, ${list.length} silenced` : "fly:medial"), off: Object.freeze(list), S, amplitude: A, cells: c.cells, tp, tn });
    LIBS.set(key, lib); return lib;
}

/** The chase classes (12.2), each its cells ascending. */
export const CHASE_CLASSES = Object.freeze({
    "left eye": Object.freeze(EYE_L.slice().sort((a, b) => a - b)), "right eye": Object.freeze(EYE_R.slice().sort((a, b) => a - b)),
    FRONT: Object.freeze(LC10A.filter((i) => PLACES[i] >= DAY_LESION.front)), BACK: Object.freeze(LC10A.filter((i) => PLACES[i] <= DAY_LESION.back)),
    AOTU019: Object.freeze(C.CELLS.AOTU019.slice()), AOTU025: Object.freeze(C.CELLS.AOTU025.slice()),
    "DNa02 left": Object.freeze([DNA02_L]), "DNa02 right": Object.freeze([DNA02_R]),
});
/** The chase classes that have matched random sets (drawn from the 275 LC10a), and the pool. */
export const CHASE_MATCHED = Object.freeze(["left eye", "right eye", "FRONT", "BACK"]);
export const LC10A_POOL = LC10A;

// ---- the forage teachers with silenced dopamine neurons ---------------------------------------------------------------------------------------------
/** The teacher shares with the dopamine neurons at positions `off` (0..nd-1) silenced (12.2); [] is flyDayForage.teachOf's. */
export function teachLesioned(circuit, off = []) {
    const nd = circuit.nd, dead = new Uint8Array(nd);
    for (const d of off) { if (!Number.isInteger(d) || d < 0 || d >= nd) throw new Error(`flyDayLesion.teachLesioned: no dopamine neuron ${d} (0..${nd - 1})`); if (dead[d]) throw new Error("flyDayLesion.teachLesioned: a neuron is named twice"); dead[d] = 1; }
    const all = Array.from({ length: circuit.nm }, () => [0, 0, 0]), live = Array.from({ length: circuit.nm }, () => [0, 0, 0]);
    for (const [dd, m, n] of circuit.dm) { all[m][circuit.fam[dd]] += n; if (!dead[dd]) live[m][circuit.fam[dd]] += n; }
    return Object.freeze(all.map((t, m) => { const s = t[0] + t[1] + t[2]; return Object.freeze(s ? [live[m][1] / s, live[m][2] / s] : [0, 0]); }));
}
/** The forage classes: the dopamine neurons' positions by family (1 PPL1, 2 PAM), ascending. */
export function forageClassesOf(circuit) {
    const of = (f) => Object.freeze(circuit.fam.map((x, d) => (x === f ? d : -1)).filter((d) => d >= 0));
    return Object.freeze({ PPL1: of(1), PAM: of(2) });
}
/** The pool the forage classes are matched in: all the dopamine neurons. */
export const dopaminePool = (circuit) => Object.freeze(Array.from({ length: circuit.nd }, (_, d) => d));

// ---- the draws and the reading ----------------------------------------------------------------------------------------------------------------------
/** n of pool by mulberry(seed): a Fisher-Yates shuffle of the pool as given, the first n, ascending. */
export function drawSet(pool, n, seed) {
    if (!Number.isInteger(n) || n < 1 || n > pool.length) throw new Error(`flyDayLesion.drawSet: n is 1..${pool.length} (got ${n})`);
    const r = mulberry(seed), p = Array.from(pool);
    for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    return p.slice(0, n).sort((a, b) => a - b);
}
/** A class's 19 matched draws: drawSet(pool, |class|, drawSeeds[name] + j) for j = 1..19. */
export function drawsOf(name, cls, pool) {
    const s0 = DAY_LESION.drawSeeds[name];
    if (!Number.isInteger(s0)) throw new Error(`flyDayLesion.drawsOf: ${name} has no draws (${Object.keys(DAY_LESION.drawSeeds).join(", ")})`);
    return Array.from({ length: DAY_LESION.draws }, (_, j) => drawSet(pool, cls.length, s0 + j + 1));
}
/** p = (1 + draws costing at least as much as the class) / (1 + draws). */
export function pOf(classCost, drawCosts) {
    if (!drawCosts.length || ![classCost, ...drawCosts].every(Number.isFinite)) throw new Error("flyDayLesion.pOf: the costs are finite numbers and there is at least one draw");
    return (1 + drawCosts.filter((c) => c >= classCost).length) / (1 + drawCosts.length);
}
