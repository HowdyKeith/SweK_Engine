// WebGLEngine/brain/flyDaySong.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDaySong-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 22
// (committed at 3ee2b6e0b, before this file existed).
//
// A DAY IN THE LIFE, STAGE 12b: THE SONG IN THE DAY, THROUGH THE EAR'S CIRCUIT. The chase's passer sings Batchelor and Wilson's pips (225 Hz, one every 34 ms, all through the chase); the day's fly
// hears them with two stand-in antennae (figures of eight, their axes 45 degrees either side of straight ahead) under a near-field law, whose drives set the Poisson rates of the male CNS's JO-A and
// JO-B cells; the ear's circuit (vendor/male-cns/ear-circuit.json, 12a's: 865 cells, 10483 edges) runs spike by spike under Shiu et al.'s rule (brain/lifShiuWgsl.mjs's CPU reference, stepCpu, with
// Brian2's rule). The song moves nothing: the chase's turns and walk are its own, and the ear's Giant Fiber is recorded and drawn, with no takeoff. Pure: no node import (the page runs it as node does).
//   SONG                    section 22's fixed choices, the registration, the forecasts and the bounds
//   ENV, WAVE, TIMING       the pip's envelope at each 0.1 ms step of an interval and its waveform in audio units (float32 tables), and the integer timing they rest on
//   loudnessOf, gainsOf, drivesOf   the near field, the two antennae, each side's drive (float32, saturating at 1)
//   groupOf, sideOf, signOf, modelOf   12a's groups and sides (brain/flyEar.mjs's rules; that module imports node:crypto, so the page cannot load it), 22.2's sign rule, the model's network
//   Ear                     one chase's (or one grid case's) ear and model, a tick at a time: the drives, the 100 model steps, the spikes, the samples
//   lifSeedOf, runSongChase, gridCases, runGridCase   node's loops (the page drives Ear from its own chase loop, brain/flyDayChasePage.mjs)
//   dayFactsOf, rowsOf, claimsOf, brierOf, ROWS   22.3's rows from the records, the two claims, 22.4's Brier score
// FLOAT32 (a build choice, 22.7): each side's drive and the two tables are rounded to float32, the LIF model's own precision. The page's chase differs from node's in its last bits (11.7: the browser's
// sin, cos, atan2, tanh and exp are not node's), so a double drive would differ on every tick that is not saturated, and PAGE asks for every tick's drive and the samples' sha256 exactly.
"use strict";
import * as LIF from "./lifShiuWgsl.mjs";
import * as C from "./flyDayChase.mjs";

const range = (a, n) => Object.freeze(Array.from({ length: n }, (_, k) => a + k));
/** Section 22's fixed choices (22.2), the registration (22.3), the forecasts (22.4) and the files (22.5). */
export const SONG = Object.freeze({
    registration: Object.freeze({ note: "brain/FLY_DAY_DEMO_WIP.md", section: 22, registeredAt: "3ee2b6e0b",
        integrity: Object.freeze(["NET", "CHASE-SAME"]), weighed: Object.freeze(["HEARS", "SAFE", "PAGE", "D3-SONG"]),
        predicted: Object.freeze(["GF-LEFT", "GF-FIRST", "RIGHT-QUIET", "VPN1", "PC1-QUIET", "DNA02-QUIET", "A1-QUIET"]),
        claims: Object.freeze({ HEARD: Object.freeze(["HEARS", "PAGE", "D3-SONG"]), SAFE: Object.freeze(["SAFE"]) }) }),
    forecasts: Object.freeze({ NET: 0.97, "CHASE-SAME": 0.97, HEARS: 0.80, SAFE: 0.03, PAGE: 0.93, "D3-SONG": 0.85, "GF-LEFT": 0.95, "GF-FIRST": 0.90, "RIGHT-QUIET": 0.85, VPN1: 0.15,
        "PC1-QUIET": 0.90, "DNA02-QUIET": 0.95, "A1-QUIET": 0.80, HEARD: 0.65 }),
    pip: Object.freeze({ hz: 225, intervalMs: 34, cycles: 2 }),            // Batchelor and Wilson's pips; two cycles under a Hann window (chosen); the first pip starts at the chase's tick 0
    loudness: Object.freeze({ atCm: 1, power: 3 }),                          // s0(r) = (1 cm / r)^3: the near field of a dipole, 1 at 1 cm (chosen)
    axisDeg: 45,                                                              // G_L(e) = |cos(e + 45 deg)|, G_R(e) = |cos(e - 45 deg)|, e positive to the left
    joHz: 150,                                                                // every JO-A and JO-B cell on a side: Poisson at 150 Hz x s_side x the envelope
    dtMs: 0.1, stepsPerTick: 100, tickMs: 10, audioHz: 44100, audioGain: 0.5,
    seeds: Object.freeze({ day: 1200000001, grid: 1400000001, tryoutLife: 1300000001, tryoutGrid: 1500000001, stride: 7919 }),
    grid: Object.freeze({ distancesCm: Object.freeze([0.3, 0.5, 0.75, 1, 1.25, 1.5, 2, 3]), bearingsDeg: Object.freeze([0, 45, -45, 90, -90, 135, -135, 180]), ticks: 100 }),   // the distances outer
    days: 100, fullDays: 20, pageDays: range(0, 20), stage10Full: 10,
    chase: Object.freeze({ wiring: "fly:medial", delay: 3 }),
    circuit: Object.freeze({ file: "vendor/male-cns/ear-circuit.json", sha256: "ef3fe6370ebad6dab4c2f99a059f6f710331a5b2b79e0cc6c369efd5c2128e76", cells: 865, edges: 10483,
        fetch: "brain/flyDay-stage12a.fetch.json" }),
    driven: Object.freeze({ L: Object.freeze({ joA: 18, joB: 59 }), R: Object.freeze({ joA: 32, joB: 29 }) }),   // 22.2's counts, by rootSide
    recorded: Object.freeze(["relay", "gf", "a1", "vpn1", "pc1", "dna02"]),
    sizes: Object.freeze({ relay: 24, gf: 2, a1: 6, vpn1: 11, pc1: 148, dna02: 2 }),
    bounds: Object.freeze({ hears: 95, safe: 95, vpn1: 50, pc1Quiet: 95, dna02Quiet: 95, a1Quiet: 95, tickMedianMs: 10, tickP95Ms: 20, pageDays: 20 }),
    ear: Object.freeze({ jo: "JO-", joA: "JO-A", joB: "JO-B", pc1: "pC1_", relay: Object.freeze(["CB1078", "CB1542", "SAD051_a", "SAD051_b"]), gf: "DNp01", a1: "AMMC-A1",
        vpn1: Object.freeze(["AVLP761m", "AVLP762m", "AVLP763m"]), dna02: "DNa02" }),     // brain/flyEar.mjs's EAR (the gate checks them equal)
    files: Object.freeze({ node: "brain/flyDay-stage12b.node.json", page: "brain/flyDay-stage12b-page.json", stage10Node: "brain/flyDay-stage10.node.json", stage10Page: "brain/flyDay-stage10-page.json" }),
    gfMark: "the ear's Giant Fiber: no takeoff (12b)",
    strip: "the passer sings Batchelor and Wilson's synthetic pips (225 Hz, one every 34 ms). The ear is a stand-in: two figure-of-eight antennae, a near-field law and Poisson rates. "
        + "The ear's circuit is the male CNS's (12a), run by Shiu et al.'s rule. Its Giant Fiber is drawn and not wired to the takeoff.",
});
/** 22.3's thirteen rows, in the note's order (the Brier score's terms, with HEARD). */
export const ROWS = Object.freeze(["NET", "CHASE-SAME", "HEARS", "SAFE", "PAGE", "D3-SONG", "GF-LEFT", "GF-FIRST", "RIGHT-QUIET", "VPN1", "PC1-QUIET", "DNA02-QUIET", "A1-QUIET"]);
export const SIDES = Object.freeze(["L", "R"]);

// ---- the timing and the tables ----------------------------------------------------------------------------------------------------------------------------------------------------------------
const f32 = Math.fround, sq = (x) => x * x;
const whole = (x, what) => { const r = Math.round(x); if (Math.abs(x - r) > 1e-9) throw new Error(`flyDaySong: ${what} is not a whole number (${x})`); return r; };
/** The integer timing: model steps a second (10000), steps an interval (340), steps a tick (100); audio units a second (441000, ten a sample), an interval (14994), a pip (3920); samples a tick (441). */
export const TIMING = (() => {
    const P = SONG.pip, stepsPerS = whole(1000 / SONG.dtMs, "a second's steps"), au = SONG.audioHz * 10;
    if (whole(SONG.stepsPerTick * SONG.dtMs, "a tick's length") !== SONG.tickMs) throw new Error("flyDaySong: a tick is not stepsPerTick steps");
    return Object.freeze({ stepsPerS, stepInterval: whole(P.intervalMs / SONG.dtMs, "an interval's steps"), au, auPerSample: 10, auInterval: whole(au * P.intervalMs / 1000, "an interval's audio units"),
        auPip: whole(au * P.cycles / P.hz, "a pip's audio units"), samplesPerTick: whole(SONG.audioHz * SONG.tickMs / 1000, "a tick's samples") });
})();
/** The pip's envelope at each step's start within an interval (step q: q x 0.1 ms after the pip's start), Hann over the pip's two cycles, 0 after it; float32. */
export const ENV = (() => {
    const P = SONG.pip, T = TIMING, out = new Float32Array(T.stepInterval), den = P.cycles * T.stepsPerS;
    for (let q = 0; q < T.stepInterval; q++) out[q] = q * P.hz < den ? f32(sq(Math.sin(Math.PI * ((q * P.hz) / den)))) : 0;
    return out;
})();
/** The pip's waveform at each audio unit m of a pip (m / 441000 s after its start): the Hann window times a 225 Hz sine; float32. 0 after the pip. */
export const WAVE = (() => {
    const P = SONG.pip, T = TIMING, out = new Float32Array(T.auPip);
    for (let m = 0; m < T.auPip; m++) out[m] = f32(sq(Math.sin(Math.PI * (m / T.auPip))) * Math.sin(2 * Math.PI * ((m * P.hz) / T.au)));
    return out;
})();
/** The envelope at model step s (0 at the chase's tick 0). */
export const envAt = (s) => ENV[s % TIMING.stepInterval];
/** The waveform at sample i (0 at the chase's tick 0). */
export const waveAt = (i) => { const m = (TIMING.auPerSample * i) % TIMING.auInterval; return m < TIMING.auPip ? WAVE[m] : 0; };

// ---- the song at the chaser, and the two antennae ---------------------------------------------------------------------------------------------------------------------------------------------
/** s0(r) = (1 cm / r)^3, by multiplication only (r in cm; Infinity at r <= 0). */
export function loudnessOf(r) { if (!(r > 0)) return Infinity; const q = SONG.loudness.atCm / r; let s = 1; for (let k = 0; k < SONG.loudness.power; k++) s *= q; return s; }
const AXIS = SONG.axisDeg * Math.PI / 180;
/** The two antennae's gains at bearing e (rad, positive to the left): { L: |cos(e + 45 deg)|, R: |cos(e - 45 deg)| }. */
export const gainsOf = (e) => ({ L: Math.abs(Math.cos(e + AXIS)), R: Math.abs(Math.cos(e - AXIS)) });
/** Each side's drive at distance r and bearing e: min(1, s0(r) G_side(e)), as float32 (0 where the gain is 0). */
export function drivesOf(r, e) {
    const s0 = loudnessOf(r), G = gainsOf(e), d = (g) => (g > 0 ? f32(Math.min(1, s0 * g)) : 0);
    return { L: d(G.L), R: d(G.R) };
}

// ---- the ear's cells and the model's network ----------------------------------------------------------------------------------------------------------------------------------------------------
const EA = SONG.ear;
/** Whether a type is a Johnston's organ type. */
export const isJo = (type) => typeof type === "string" && type.startsWith(EA.jo);
/** 12a's side (21.2): a JO body's rootSide, any other cell's somaSide; "L" or "R", else null. */
export function sideOf(cell) { const s = isJo(cell.type) ? cell.rootSide : cell.somaSide; return s === "L" || s === "R" ? s : null; }
/** 12a's group: joA, joB, joOther, relay, gf, a1, vpn1, pc1, dna02, or null. */
export function groupOf(type) {
    if (typeof type !== "string") return null;
    if (type.startsWith(EA.joA)) return "joA";
    if (type.startsWith(EA.joB)) return "joB";
    if (type.startsWith(EA.jo)) return "joOther";
    if (EA.relay.includes(type)) return "relay";
    if (type === EA.gf) return "gf";
    if (type === EA.a1) return "a1";
    if (EA.vpn1.includes(type)) return "vpn1";
    if (type.startsWith(EA.pc1)) return "pc1";
    if (type === EA.dna02) return "dna02";
    return null;
}
/** 22.2's sign rule: -1 when the source is predicted GABA or glutamate, +1 otherwise (acetylcholine, none, unclear or any other). */
export const signOf = (nt) => (nt === "gaba" || nt === "glutamate" ? -1 : 1);
const SIDE_KEYS = Object.freeze(["L", "R", "none"]), sideKey = (s) => (s === "L" || s === "R" ? s : "none");
/** The model from a circuit { neurons: [{ bodyId, type, rootSide, somaSide, nt }], edges: [[pre, post, synapses]] }: the cells in the circuit's order, each edge's signed count in the file's order
 *  (pre, post as indices), the network (lifShiuWgsl.buildNet), the driven cells (JO-A and JO-B with a side) and the recorded groups' cells. Throws on a doubled body, an edge to a body not in the
 *  circuit, or a synapse count that is not a positive whole number. */
export function modelOf(circuit) {
    if (!circuit || !Array.isArray(circuit.neurons) || !Array.isArray(circuit.edges)) throw new Error("flyDaySong.modelOf: a circuit { neurons, edges }");
    const N = circuit.neurons, n = N.length, index = new Map(), ids = new Array(n), group = new Array(n), side = new Array(n), sign = new Int8Array(n), role = new Int16Array(n);
    N.forEach((c, i) => {
        if (index.has(c.bodyId)) throw new Error(`flyDaySong.modelOf: body ${c.bodyId} is in the circuit twice`);
        index.set(c.bodyId, i); ids[i] = c.bodyId; group[i] = groupOf(c.type); side[i] = sideOf(c); sign[i] = signOf(c.nt);
    });
    const Es = circuit.edges, E = Es.length, pre = new Uint32Array(E), post = new Uint32Array(E), cnt = new Int32Array(E);
    for (let e = 0; e < E; e++) {
        const [a, b, w] = Es[e], i = index.get(a), j = index.get(b);
        if (i === undefined || j === undefined) throw new Error(`flyDaySong.modelOf: edge ${e} (${a} onto ${b}) names a body not in the circuit`);
        if (!(Number.isInteger(w) && w > 0)) throw new Error(`flyDaySong.modelOf: edge ${e} has ${w} synapses`);
        pre[e] = i; post[e] = j; cnt[e] = sign[i] * w;
    }
    const net = LIF.buildNet(n, pre, post, cnt);
    // a cell's role in the record: 1..4 a driven JO cell (L joA, L joB, R joA, R joB), 5..7 any other JO cell (L, R, none), 8 and 9 a JO-A or JO-B cell with no side (not driven), 16 + 3 g + s the
    // recorded group g on side s (L, R, none), 0 any other cell
    const driven = { L: { joA: [], joB: [] }, R: { joA: [], joB: [] } }, cells = Object.fromEntries(SONG.recorded.map((g) => [g, { L: [], R: [], none: [] }]));
    for (let i = 0; i < n; i++) {
        const g = group[i], s = side[i];
        if (g === "joA" || g === "joB") { if (s === null) role[i] = g === "joA" ? 8 : 9; else { driven[s][g].push(i); role[i] = 1 + (s === "R" ? 2 : 0) + (g === "joB" ? 1 : 0); } }
        else if (g === "joOther") role[i] = 5 + SIDE_KEYS.indexOf(sideKey(s));
        else if (SONG.recorded.includes(g)) { cells[g][sideKey(s)].push(i); role[i] = 16 + 3 * SONG.recorded.indexOf(g) + SIDE_KEYS.indexOf(sideKey(s)); }
    }
    const drivenL = Int32Array.from([...driven.L.joA, ...driven.L.joB]), drivenR = Int32Array.from([...driven.R.joA, ...driven.R.joB]);
    return Object.freeze({ n, E, ids, index, group, side, sign, role, pre, post, cnt, net, driven, drivenL, drivenR, cells, negatives: cnt.reduce((a, x) => a + (x < 0 ? 1 : 0), 0) });
}
/** The network as the record keeps it: { n, E, ids, pre, post, cnt } (indices into ids; cnt signed, in the circuit file's edge order). */
export const netRecordOf = (m) => ({ n: m.n, E: m.E, ids: m.ids.slice(), pre: Array.from(m.pre), post: Array.from(m.post), cnt: Array.from(m.cnt) });

// ---- the ear and the model, a tick at a time ---------------------------------------------------------------------------------------------------------------------------------------------------
const JO_KEYS = Object.freeze(["joA", "joB", "joOther"]);
/** One chase's (or grid case's) ear: tick(r, e) takes a tick's distance and true bearing, sets the two sides' drives, runs the model's 100 steps (the driven cells' Poisson thresholds set at each
 *  step from 150 Hz x s_side x the envelope at the step's start; lifShiuWgsl.stepCpu one step at a time, Brian2's rule, the counter hash at `seed`) and fills the tick's samples. The driven cells are
 *  the model's activated neurons for the whole run, so they have no refractory period (lifShiuWgsl.inputsOf's rule, kept on steps where their rate is 0). State starts at rest at tick 0. */
export class Ear {
    constructor(model, { seed, ticks, samples = true, joTicks = false, p = LIF.LIF_PARAMS } = {}) {
        if (!model || !model.net) throw new Error("flyDaySong.Ear: a model (modelOf)");
        if (!(Number.isInteger(seed) && seed >= 0 && seed <= 0xFFFFFFFF)) throw new Error(`flyDaySong.Ear: the seed is a u32 (got ${seed})`);
        if (!(Number.isInteger(ticks) && ticks > 0)) throw new Error(`flyDaySong.Ear: ticks, a whole number above 0 (got ${ticks})`);
        if (p.dt_ms !== SONG.dtMs) throw new Error(`flyDaySong.Ear: the tables are built for steps of ${SONG.dtMs} ms (got ${p.dt_ms})`);
        const n = model.n, k = LIF.constantsOf(p), rate = new Float64Array(n);
        for (const i of model.drivenL) rate[i] = SONG.joHz;
        for (const i of model.drivenR) rate[i] = SONG.joHz;
        this.m = model; this.seed = seed; this.p = p; this.ticks = ticks; this.t = 0;
        this.st = LIF.makeState(n, k.L + 1, p); this.inp = LIF.inputsOf(n, { rate }, p); this.inp.thr.fill(0);
        this.sL = new Float32Array(ticks); this.sR = new Float32Array(ticks);
        this.jo = Object.fromEntries(SIDE_KEYS.map((s) => [s, { joA: 0, joB: 0, joOther: 0 }]));
        this.joTicks = joTicks ? Object.fromEntries(SIDES.map((s) => [s, { joA: new Uint16Array(ticks), joB: new Uint16Array(ticks) }])) : null;
        this.spikes = Object.fromEntries(SONG.recorded.map((g) => [g, { L: [], R: [], none: [] }]));
        this.first = Object.fromEntries(SONG.recorded.map((g) => [g, { L: null, R: null, none: null }]));
        this.audio = samples ? { L: new Float32Array(ticks * TIMING.samplesPerTick), R: new Float32Array(ticks * TIMING.samplesPerTick) } : null;
        this.last = null;
    }
    tick(r, e) {
        const t = this.t;
        if (t >= this.ticks) throw new Error(`flyDaySong.Ear: the run has ${this.ticks} ticks`);
        const d = drivesOf(r, e), m = this.m, inp = this.inp, st = this.st, thr = inp.thr, hz = SONG.joHz, p = this.p;
        this.sL[t] = d.L; this.sR[t] = d.R;
        for (let j = 0; j < SONG.stepsPerTick; j++) {
            const env = envAt(st.t), tL = env > 0 && d.L > 0 ? LIF.thresholdOf(hz * d.L * env, p) : 0, tR = env > 0 && d.R > 0 ? LIF.thresholdOf(hz * d.R * env, p) : 0;
            for (let x = 0; x < m.drivenL.length; x++) thr[m.drivenL[x]] = tL;
            for (let x = 0; x < m.drivenR.length; x++) thr[m.drivenR[x]] = tR;
            LIF.stepCpu(m.net, inp, st, 1, { seed: this.seed, p, rules: "brian2" });
        }
        const now = this.tally(r, e);
        if (this.audio) {
            const A = TIMING.samplesPerTick, L = this.audio.L, R = this.audio.R, gain = SONG.audioGain;
            for (let u = 0; u < A; u++) { const i = t * A + u, w = waveAt(i); L[i] = gain * d.L * w; R[i] = gain * d.R * w; }
        }
        this.t = t + 1;
        return (this.last = { t, sL: d.L, sR: d.R, joL: now.L, joR: now.R, spikes: now.spikes });
    }
    /** The tick's spikes into the record, by role, and out of the model's list: { L, R (the driven cells' spikes), spikes }. */
    tally(r, e) {
        const m = this.m, st = this.st, t = this.t;
        // the tick's spikes, by role
        const now = { L: 0, R: 0, spikes: [] };
        for (const [step, i] of st.spikes) {
            const ro = m.role[i];
            if (ro >= 1 && ro <= 4) {
                const s = ro <= 2 ? "L" : "R", g = ro % 2 === 1 ? "joA" : "joB";
                this.jo[s][g]++; now[s]++; if (this.joTicks) this.joTicks[s][g][t]++;
            } else if (ro >= 5 && ro <= 7) this.jo[SIDE_KEYS[ro - 5]].joOther++;
            else if (ro === 8 || ro === 9) this.jo.none[ro === 8 ? "joA" : "joB"]++;   // a JO-A or JO-B cell with no side: not driven, counted apart
            else if (ro >= 16) {
                const g = SONG.recorded[(ro - 16) / 3 | 0], s = SIDE_KEYS[(ro - 16) % 3], id = m.ids[i];
                this.spikes[g][s].push([id, step]); now.spikes.push([g, s, step]);
                if (this.first[g][s] === null) this.first[g][s] = { step, tick: t, cell: id, r, e };
            }
        }
        st.spikes.length = 0;
        return now;
    }
    /** The record (22.2): every tick's s_L and s_R, the JO counts, every recorded spike (cell, step) by group and side, each group's first spike on each side with its tick's distance and bearing. */
    record() {
        const n = this.t, jt = this.joTicks;
        return { ticks: n, sL: Array.from(this.sL.subarray(0, n)), sR: Array.from(this.sR.subarray(0, n)), jo: JSON.parse(JSON.stringify(this.jo)),
            joTicks: jt ? Object.fromEntries(SIDES.map((s) => [s, { joA: Array.from(jt[s].joA.subarray(0, n)), joB: Array.from(jt[s].joB.subarray(0, n)) }])) : null,
            spikes: JSON.parse(JSON.stringify(this.spikes)), first: JSON.parse(JSON.stringify(this.first)) };
    }
    /** The samples so far, as the bytes the sha256 is taken over: the left channel's float32s, then the right's. */
    audioBytes() {
        if (!this.audio) return null;
        const n = this.t * TIMING.samplesPerTick;
        return [new Uint8Array(this.audio.L.buffer, 0, 4 * n), new Uint8Array(this.audio.R.buffer, 0, 4 * n)];
    }
}

// ---- node's loops --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** A chase's LIF seed (22.2): day k's chase (DAY_CHASE.lives[k]) 1200000001 + 7919 k; the chase's try-out life k (DAY_CHASE.tryout[k]) 1300000001 + 7919 k. Any other life: a throw. */
export function lifSeedOf(chaseSeed) {
    const k = C.DAY_CHASE.lives.indexOf(chaseSeed);
    if (k >= 0) return SONG.seeds.day + SONG.seeds.stride * k;
    const j = C.DAY_CHASE.tryout.indexOf(chaseSeed);
    if (j >= 0) return SONG.seeds.tryoutLife + SONG.seeds.stride * j;
    throw new Error(`flyDaySong.lifSeedOf: ${chaseSeed} is neither a day's chase nor a try-out life`);
}
/** One chase with the song (node's loop): the chase (flyDayChase.ChaseLife on the read-out S at the delay) a tick at a time, the ear hearing each tick's distance and true bearing. The song writes
 *  nothing the chase reads. Returns { scores, trace (columns, with `trace`), song (Ear.record), ear }. */
export function runSongChase(model, { seed, lifSeed, S, delay = SONG.chase.delay, trace = false, joTicks = false, samples = true, onTick = null }) {
    if (typeof S !== "function") throw new Error("flyDaySong.runSongChase: S, the chase's read-out");
    const life = new C.ChaseLife({ delay }).reset(seed), ear = new Ear(model, { seed: lifSeed, ticks: C.DAY_CHASE.ticks, samples, joTicks }), tr = trace ? [] : null;
    while (!life.done) { const k = life.advance(S), x = ear.tick(k.r, k.e); if (tr) tr.push(k); if (onTick) onTick(k, x); }
    return { scores: C.scoresOf(life), trace: tr ? C.columnsOf(tr) : null, song: ear.record(), ear };
}
/** The grid's 64 cases (22.2), the distances outer: { j, r, bearingDeg, seed } with seed 1400000001 + 7919 j (the try-out's 1500000001 + 7919 j). */
export function gridCases(tryout = false) {
    const G = SONG.grid, s0 = tryout ? SONG.seeds.tryoutGrid : SONG.seeds.grid, out = [];
    G.distancesCm.forEach((r, a) => G.bearingsDeg.forEach((b, c) => { const j = a * G.bearingsDeg.length + c; out.push({ j, r, bearingDeg: b, seed: s0 + SONG.seeds.stride * j }); }));
    return out;
}
const countsOf = (sp) => Object.fromEntries(SONG.recorded.map((g) => [g, Object.fromEntries(SIDE_KEYS.map((s) => [s, sp[g][s].length]))]));
const firstStepsOf = (fi) => Object.fromEntries(SONG.recorded.map((g) => [g, Object.fromEntries(SIDE_KEYS.map((s) => [s, fi[g][s] ? fi[g][s].step : null]))]));
/** One grid case: the singer held still at r cm and bearingDeg for 1 s (100 ticks) from a fresh state at rest. { j, r, bearingDeg, seed, sL, sR, counts, first (steps), jo }. */
export function runGridCase(model, { j, r, bearingDeg, seed, ticks = SONG.grid.ticks }) {
    const ear = new Ear(model, { seed, ticks, samples: false }), e = bearingDeg * Math.PI / 180;
    for (let t = 0; t < ticks; t++) ear.tick(r, e);
    const d = drivesOf(r, e);
    return { j, r, bearingDeg, seed, sL: d.L, sR: d.R, counts: countsOf(ear.spikes), first: firstStepsOf(ear.first), jo: JSON.parse(JSON.stringify(ear.jo)) };
}

// ---- the rows, the claims, the score -------------------------------------------------------------------------------------------------------------------------------------------------------------
const any = (x) => x.L.length + x.R.length + x.none.length > 0;
/** One day's facts for the rows, from its song record: whether each group spiked (either side), the right relay, and the two GFs' first spikes. */
export function dayFactsOf(song) {
    const sp = song.spikes, f = song.first.gf, l = f.L ? f.L.step : null, r = f.R ? f.R.step : null;
    return { relay: any(sp.relay), relayR: sp.relay.R.length > 0, gf: any(sp.gf), gfLeftFirst: l !== null && (r === null || l < r), vpn1: any(sp.vpn1), pc1: any(sp.pc1), dna02: any(sp.dna02), a1: any(sp.a1) };
}
/** GF-FIRST on the grid's 0 degree cases: { held, gfAt (distances where the left GF spikes), farthest, relayBeyond (distances beyond it where a left relay cell spikes) }. */
export function gfFirstOf(grid) {
    const at0 = grid.filter((c) => c.bearingDeg === 0), gfAt = at0.filter((c) => c.counts.gf.L > 0).map((c) => c.r), farthest = gfAt.length ? Math.max(...gfAt) : null;
    const relayBeyond = farthest === null ? [] : at0.filter((c) => c.r > farthest && c.counts.relay.L > 0).map((c) => c.r);
    return { held: farthest !== null && relayBeyond.length === 0, gfAt, farthest, relayBeyond, cases: at0.length };
}
/** 22.3's thirteen rows from the reader's integrity and page results and node's days and grid: { rows, counts }. On a day with no GF spike GF-LEFT asks nothing, so with none at all it holds (22.7). */
export function rowsOf({ net, chaseSame, page, d3, days, grid }) {
    const B = SONG.bounds, f = days.map((d) => dayFactsOf(d.song)), cnt = (p) => f.filter(p).length;
    const gfDays = f.filter((x) => x.gf), g1 = gfFirstOf(grid);
    const counts = { days: f.length, hears: cnt((x) => x.relay), safe: cnt((x) => !x.gf), gfDays: gfDays.length, gfLeftFirst: gfDays.filter((x) => x.gfLeftFirst).length, relayR: cnt((x) => x.relayR),
        vpn1: cnt((x) => x.vpn1), pc1Quiet: cnt((x) => !x.pc1), dna02Quiet: cnt((x) => !x.dna02), a1Quiet: cnt((x) => !x.a1), gfFirst: g1 };
    const rows = { NET: net === true, "CHASE-SAME": chaseSame === true, HEARS: counts.hears >= B.hears, SAFE: counts.safe >= B.safe, PAGE: page === true, "D3-SONG": d3 === true,
        "GF-LEFT": counts.gfLeftFirst === counts.gfDays, "GF-FIRST": g1.held, "RIGHT-QUIET": counts.relayR === 0, VPN1: counts.vpn1 >= B.vpn1, "PC1-QUIET": counts.pc1Quiet >= B.pc1Quiet,
        "DNA02-QUIET": counts.dna02Quiet >= B.dna02Quiet, "A1-QUIET": counts.a1Quiet >= B.a1Quiet };
    return { rows, counts };
}
/** The two claims (22.3): NOT WEIGHED if NET or CHASE-SAME misses; else HEARD by HEARS, PAGE and D3-SONG, SAFE by its row. */
export function claimsOf(rows) {
    if (!(rows.NET === true && rows["CHASE-SAME"] === true)) return { weighed: false, HEARD: "NOT WEIGHED", SAFE: "NOT WEIGHED" };
    const C2 = SONG.registration.claims, held = (ks) => ks.every((k) => rows[k] === true);
    return { weighed: true, HEARD: held(C2.HEARD) ? "SUPPORTED" : "NOT SUPPORTED", SAFE: held(C2.SAFE) ? "SUPPORTED" : "NOT SUPPORTED" };
}
/** 22.4's Brier score: over the thirteen rows and HEARD (14 terms); if an integrity row misses, over NET and CHASE-SAME alone. { terms, score, each }. */
export function brierOf(rows, claims) {
    const F = SONG.forecasts, keys = claims.weighed ? [...ROWS, "HEARD"] : [...SONG.registration.integrity];
    const came = (k) => (k === "HEARD" ? claims.HEARD === "SUPPORTED" : rows[k] === true), each = Object.fromEntries(keys.map((k) => [k, sq(F[k] - (came(k) ? 1 : 0))]));
    return { terms: keys.length, score: keys.reduce((a, k) => a + each[k], 0) / keys.length, each };
}
