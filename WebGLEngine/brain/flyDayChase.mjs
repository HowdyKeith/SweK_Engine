// WebGLEngine/brain/flyDayChase.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyDayChase-selfcheck.mjs (pure) and tools/ship/flyDayRun-selfcheck.mjs (the page).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 11 (committed before this file existed).
//
// A DAY IN THE LIFE, STAGE 4a: THE CHASE. A second fly crosses, and the fly's target-tracking circuit (brain/flyTracking.mjs: the 275 LC10a cells of the two eyes onto AOTU019 and AOTU025, onto the
// steering neurons DNa02, with the connectome's signed weights) turns the day's fly after it:
//   * THE WORLD (11.2). The chaser starts at the door (0, 0) facing theta = pi/2. The passer is a path: from the life's stream (brain/rl/odorEnv.mjs's `stream`) it draws a = 2 pi r and
//     d = (2 r - 1) pi/4, starts at (3 cos a, 3 sin a) and heads phi = a + pi + d. Each tick, in this order: the bearing e_t = wrap(atan2(py - y, px - x) - theta) and the distance r_t; the circuit sees
//     e_{t-3} (30 ms; nothing before tick 3: command 0); theta += (2 pi/100) tanh(g S(e_{t-3})), g = -3; the chaser steps 0.02 cm along its new heading if r_t > 0.3, else stands; the passer turns by
//     0.2 (2 r - 1), one draw, and steps 0.02 cm. 800 ticks; the score counts ticks 200..799.
//   * THE CIRCUIT. wiringOf(name) is a pure reader of flyTracking.mjs's circuit from the same baked data (lc10Topology, lc10Synapses, lc10Places), written operation for operation as flyTracking writes
//     it, because the page cannot cheaply import flyTracking.mjs (its gunner's imports pull in the ships' and the race's modules). The gate holds it to flyTracking.wiringOf, bit for bit, for every arm;
//     row S1 holds it there on every bearing the registered run's circuits see. "none" (no command) is added; flyTracking has no such wiring.
// The walk-or-stand rule and the passer's path are plain rules, a stand-in and not a fly circuit. Pure: no node import, no device, no DOM, no Math.random. The page half is brain/flyDayChasePage.mjs.
"use strict";
import * as LC from "./lc10Topology.mjs";
import * as SY from "./lc10Synapses.mjs";
import * as PL from "./lc10Places.mjs";
import { stream } from "./rl/odorEnv.mjs";

const SEEDS12 = Object.freeze(Array.from({ length: 12 }, (_, k) => k + 1));
/** The 29 arms (11.2), in the order the runner and the reader keep. */
export const WIRINGS = Object.freeze(["fly:medial", "fly:lateral", "flat", "sine", ...SEEDS12.map((s) => `scrambled:${s}`), ...SEEDS12.map((s) => `shuffled:${s}`), "none"]);
/** Section 11.2's fixed choices and 11.3's bounds. */
export const DAY_CHASE = Object.freeze({
    note: "brain/FLY_DAY_DEMO_WIP.md", section: 11,
    tickMs: 10, ticks: 800, scoredFrom: 200,
    startHeading: Math.PI / 2, passerStart: 3, passerSpread: Math.PI / 4,
    stepCm: 0.02, passerStepCm: 0.02, stopCm: 0.3, meander: 0.2,
    turnPerTick: 2 * Math.PI / 100, gain: -3, delay: 3, delays: Object.freeze([0, 1, 2, 3, 4, 5]),
    overlap: 15 * Math.PI / 180,
    wirings: WIRINGS, seeds: SEEDS12,
    lives: Object.freeze(Array.from({ length: 200 }, (_, k) => 540000001 + 7919 * k)),
    tryout: Object.freeze(Array.from({ length: 20 }, (_, k) => 640000001 + 7919 * k)),
    bounds: Object.freeze({ chase: 0.85, null: 0.05, flat: 0.03, sine: 0.02, scr: 0, ori: 0.01, shufAt: 0.5, shufCount: 5, delayGap: 0.1, acq: 1, c1Tol: 1e-9 }),   // c1Tol: 11.7's amended C1
    card: Object.freeze({ lives: Object.freeze([0, 1]), wiring: "fly:medial", delay: 3 }),
});
export const REGISTRATION = Object.freeze({ note: DAY_CHASE.note, section: 11, amended: "11.7", rows: Object.freeze(["S1", "CHASE", "NULL", "C1'", "C1", "FLAT", "SINE", "SCR", "ORI", "SHUF", "DELAY", "ACQ"]) });

// ---- the circuit (brain/flyTracking.mjs's, read without its gunner) ------------------------------------------------------------------------------------
/** flyTracking's constants (the gate checks them against flyTracking's exports). */
export const SIGMA = 0.15, OVERLAP = 15 * Math.PI / 180, BASELINE = 0.5, STEPS = 3, GRID = 720;
const N = LC.NEURON_ORDER.length, TYPES = LC.NEURON_TYPES, SOMA = SY.NEURON_SOMA;
const signOf = (nt) => (nt === "acetylcholine" ? 1 : -1);
const EYE_L = [], EYE_R = []; TYPES.forEach((t, i) => { if (t === "LC10a") (SOMA[i] === "L" ? EYE_L : EYE_R).push(i); });
const DNA02_L = TYPES.findIndex((t, i) => t === "DNa02" && SOMA[i] === "L"), DNA02_R = TYPES.findIndex((t, i) => t === "DNa02" && SOMA[i] === "R");
/** The cells by role, for the pictures: each eye's LC10a cells (left eye L, right eye R), the AOTU cells, the two DNa02 [left, right], and each cell's place across its sheet (flyTracking's PL.ACROSS). */
export const CELLS = Object.freeze({ n: N, L: Object.freeze(EYE_L.slice()), R: Object.freeze(EYE_R.slice()),
    AOTU019: Object.freeze(TYPES.map((t, i) => (t === "AOTU019" ? i : -1)).filter((i) => i >= 0)), AOTU025: Object.freeze(TYPES.map((t, i) => (t === "AOTU025" ? i : -1)).filter((i) => i >= 0)),
    DNa02: Object.freeze([DNA02_L, DNA02_R]), soma: SOMA, places: PL.ACROSS, edges: LC.EDGES.length });
const mulberry = (a) => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

function matrixOf(retarget = null) {
    const rows = Array.from({ length: N }, () => new Map()), total = new Float64Array(N);
    LC.EDGES.forEach(([to0, from], k) => { const to = retarget ? retarget(TYPES[from], to0) : to0, c = SY.EDGE_COUNTS[k]; rows[to].set(from, (rows[to].get(from) || 0) + signOf(SY.NEURON_NT[from]) * c); total[to] += c; });
    const start = new Int32Array(N + 1), src = [], val = [];
    for (let i = 0; i < N; i++) { start[i] = src.length; for (const [j, v] of [...rows[i]].sort((a, b) => a[0] - b[0])) { src.push(j); val.push(v / total[i]); } }
    start[N] = src.length;
    return { start, src: Int32Array.from(src), val: Float64Array.from(val) };
}
function retargetOf(seed) {
    const rng = mulberry(seed), byType = {}, maps = new Map(); TYPES.forEach((t, i) => (byType[t] ||= []).push(i));
    return (sourceType, to) => { const key = sourceType + ">" + TYPES[to]; if (!maps.has(key)) { const cells = byType[TYPES[to]], p = cells.slice(); for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } maps.set(key, new Map(cells.map((v, k) => [v, p[k]]))); } return maps.get(key).get(to); };
}
function scrambledPlaces(seed) {
    const rng = mulberry(seed), out = Array.from(PL.ACROSS);
    for (const eye of [EYE_L, EYE_R]) { const v = eye.map((i) => PL.ACROSS[i]); for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } eye.forEach((c, k) => { out[c] = v[k]; }); }
    return out;
}
/** The circuit over a matrix: raw(e) -> DNa02 right less left for a target at bearing e; cells(e) -> the 281 activities after the three steps. */
function circuitOf(M, { front = 1, flat = false, baseline = BASELINE, places = PL.ACROSS } = {}) {
    function cells(e) {
        let h = new Float64Array(N); const wl = Math.min(1, Math.max(0, 0.5 + e / (2 * OVERLAP))), wr = 1 - wl, ecc = Math.min(1, Math.abs(e) / Math.PI), p = front > 0 ? 1 - ecc : ecc, g = (i) => (flat ? 1 : Math.exp(-((places[i] - p) ** 2) / (2 * SIGMA * SIGMA)));
        if (wl > 0) for (const i of EYE_L) h[i] = wl * g(i);
        if (wr > 0) for (const i of EYE_R) h[i] = wr * g(i);
        for (let s = 0; s < STEPS; s++) { const y = new Float64Array(N); for (let i = 0; i < N; i++) { let a = h[i] + (i === DNA02_L || i === DNA02_R ? baseline : 0); for (let t = M.start[i], t1 = M.start[i + 1]; t < t1; t++) a += M.val[t] * h[M.src[t]]; y[i] = a > 0 ? a : 0; } h = y; }
        return h;
    }
    const raw = (e) => { const h = cells(e); return h[DNA02_R] - h[DNA02_L]; };
    return { cells, raw };
}
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** The odd read-out of a raw read-out over its own peak, memoised on the 721 bearings 0..pi and linear between them: { S, amplitude, table }. */
function oddOf(raw) {
    const table = new Float64Array(GRID + 1); let peak = 0;
    for (let k = 0; k <= GRID; k++) { const e = Math.PI * k / GRID; table[k] = (raw(e) - raw(-e)) / 2; peak = Math.max(peak, Math.abs(table[k])); }
    const amplitude = peak || 1;
    function S(e) { const a = wrap(e), x = Math.abs(a) / Math.PI * GRID, k = Math.min(GRID - 1, Math.floor(x)), v = (table[k] + (table[k + 1] - table[k]) * (x - k)) / amplitude; return a < 0 ? -v : v; }
    return { S, amplitude, table };
}
const LIBS = new Map();
/** The wiring for a name (11.2's arms): "fly:medial", "fly:lateral", "flat", "sine", "scrambled:<seed>", "shuffled:<seed>" (flyTracking's, by its rules), or "none" (S = 0: no command).
 *  { name, S, amplitude, cells (null for sine and none) }. */
export function wiringOf(name = "fly:medial") {
    if (LIBS.has(name)) return LIBS.get(name);
    let c = null, rawFn = null; const sc = /^scrambled:(\d+)$/.exec(String(name)), sh = /^shuffled:(\d+)$/.exec(String(name));
    if (name === "fly:medial") c = circuitOf(matrixOf(), { front: 1 });
    else if (name === "fly:lateral") c = circuitOf(matrixOf(), { front: -1 });
    else if (name === "flat") c = circuitOf(matrixOf(), { flat: true });
    else if (name === "sine") rawFn = (e) => -Math.sin(Math.max(-Math.PI / 2, Math.min(Math.PI / 2, e)));
    else if (sh) c = circuitOf(matrixOf(retargetOf(Number(sh[1]))), { front: 1 });
    else if (sc) c = circuitOf(matrixOf(), { front: 1, places: scrambledPlaces(Number(sc[1])) });
    else if (name !== "none") throw new Error(`flyDayChase.wiringOf: a wiring is "fly:medial", "fly:lateral", "flat", "sine", "scrambled:<seed>", "shuffled:<seed>" or "none" (got ${name})`);
    const lib = name === "none" ? Object.freeze({ name, S: () => 0, amplitude: 1, cells: null })
        : (() => { const o = oddOf(c ? c.raw : rawFn); return Object.freeze({ name, S: o.S, amplitude: o.amplitude, cells: c ? c.cells : null }); })();
    LIBS.set(name, lib); return lib;
}

// ---- the life --------------------------------------------------------------------------------------------------------------------------------------------
/** One chase, a tick at a time (11.2). reset(seed) draws the passer's start; advance(S) runs one tick with the circuit's read-out S and returns the tick's record
 *  { t, e, seen (null before the delay), c (the command), th, walk, x, y, px, py, r } (the heading and positions after the tick's moves; e and r from before them). */
export class ChaseLife {
    constructor({ delay = DAY_CHASE.delay } = {}) { if (!Number.isInteger(delay) || delay < 0) throw new Error(`flyDayChase.ChaseLife: the delay is a whole number of ticks (got ${delay})`); this.delay = delay; }
    reset(seed) {
        const D = DAY_CHASE, r = stream(seed), a = 2 * Math.PI * r(), d = (2 * r() - 1) * D.passerSpread;
        Object.assign(this, { seed, rng: r, a, d, x: 0, y: 0, th: D.startHeading, px: D.passerStart * Math.cos(a), py: D.passerStart * Math.sin(a), ph: a + Math.PI + d,
            tick: 0, hist: [], inFront: 0, scored: 0, sumAbsE: 0, first: -1, stood: 0, least: Infinity, done: false, last: null });
        return this;
    }
    advance(S) {
        if (this.done) throw new Error("flyDayChase.ChaseLife: the chase is over");
        const D = DAY_CHASE, t = this.tick, dx = this.px - this.x, dy = this.py - this.y, r = Math.sqrt(dx * dx + dy * dy), e = wrap(Math.atan2(dy, dx) - this.th), ae = Math.abs(e);
        this.hist.push(e);
        if (this.first < 0 && ae <= D.overlap) this.first = t;
        if (t >= D.scoredFrom) { this.scored++; if (ae <= D.overlap) this.inFront++; this.sumAbsE += ae; if (r < this.least) this.least = r; }
        const seen = t >= this.delay ? this.hist[t - this.delay] : null, c = seen === null ? 0 : Math.tanh(D.gain * S(seen));
        this.th += D.turnPerTick * c;
        const walk = r > D.stopCm;
        if (walk) { this.x += D.stepCm * Math.cos(this.th); this.y += D.stepCm * Math.sin(this.th); } else this.stood++;
        this.ph += D.meander * (2 * this.rng() - 1); this.px += D.passerStepCm * Math.cos(this.ph); this.py += D.passerStepCm * Math.sin(this.ph);
        this.tick = t + 1; if (this.tick >= D.ticks) this.done = true;
        return (this.last = { t, e, seen, c, th: this.th, walk, x: this.x, y: this.y, px: this.px, py: this.py, r });
    }
}
/** A life's scores (11.3): in-front ticks, scored ticks, the share, the sum of |e| over the scored ticks (radians), the first in-front tick (800 if none), ticks standing, the least distance
 *  over the scored ticks. */
export function scoresOf(life) {
    return { seed: life.seed, inFront: life.inFront, scored: life.scored, share: life.scored ? life.inFront / life.scored : null, sumAbsE: life.sumAbsE,
        first: life.first < 0 ? DAY_CHASE.ticks : life.first, never: life.first < 0, stood: life.stood, least: life.least };
}
/** The node loop: one whole chase with read-out S at a delay; with `trace`, every tick's record. */
export function runChase(seed, S, { delay = DAY_CHASE.delay, trace = false } = {}) {
    const life = new ChaseLife({ delay }).reset(seed), tr = trace ? [] : null;
    while (!life.done) { const k = life.advance(S); if (tr) tr.push(k); }
    return { ...scoresOf(life), trace: tr };
}
/** The fields C1 compares, a tick: the bearing, the seen bearing, the command, the heading, walk or stand, both positions. */
export const TRACE_FIELDS = Object.freeze(["e", "seen", "c", "th", "walk", "x", "y", "px", "py"]);
/** A trace as columns (what the files keep): { e: [...], seen: [...], ... }. */
export const columnsOf = (trace) => Object.fromEntries(TRACE_FIELDS.map((f) => [f, trace.map((k) => k[f])]));
/** IN FRONT over lives' scores: pooled in-front ticks over pooled scored ticks. */
export const inFrontOf = (scores) => { let a = 0, b = 0; for (const s of scores) { a += s.inFront; b += s.scored; } return b ? a / b : null; };
/** The registered card lives (11.2): lives k 0 and 1. */
export const cardLives = () => DAY_CHASE.card.lives.map((k) => DAY_CHASE.lives[k]);
