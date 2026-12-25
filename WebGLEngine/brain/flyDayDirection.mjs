// WebGLEngine/brain/flyDayDirection.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayDirection-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 15
// (committed at dc6419fe3, before this file existed).
//
// A DAY IN THE LIFE, STAGE 7: THE ESCAPE'S DIRECTION, FORWARD OR BACKWARD, FROM LC4 ONTO DNp11 AND DNp02 (Dombrovski et al. 2023, PMC9849133: DNp11 drives forward takeoffs and DNp02 backward ones, and
// LC4's synapses onto them run in opposite gradients along the lobula's front-to-back axis). The Giant Fiber still says WHEN the fly jumps; this module reads WHICH WAY from the connectome. Node only.
//   lc4Units          the right LC4 cells placed in the 200 x 150 frame by flyEmdLplc2Gf.latticeUnits' rule (placeAbout) on their LOBULA centroids, about the right LPLC2 cells' lobula-plate centre (15.2)
//   createLc4Layer    each LC4 unit's activity a_i(t) = pos(Lr) + pos(Ll) + pos(Ld) + pos(Lu), read off the LPLC2 model's OWN summed-area tables (flyModelFast's tables()) with an LPLC2 unit's four arms at the
//                     LC4 cell's place: LPLC2's motion measure STANDING IN for LC4's (a labelled stand-in: LC4's own tuning is not modelled). It reads the tables and writes nothing.
//   weightsOf         w_k,i: unit i's synapses onto the cells of DN type k with a right soma (summed over them)
//   driveOf, callOf, readOut   D_k = sum_t sum_i w_k,i a_i(t) / sum_i w_k,i over the frames from the lead's end to the Giant Fiber's first spike, inclusive; BACKWARD if D_DNp02 > D_DNp11, FORWARD if
//                     D_DNp11 > D_DNp02, NONE if they are equal, if a DN's weights over the units sum to 0 (said in 15.7: the registration does not say), or if the Giant Fiber does not spike
//   ranks, spearman   Spearman's rho with average ranks for ties (null when a side does not vary)
//   directionSpec, flights7Of, directionFlight   the flights: each seed's LOOM (flyDay.threatSpec: its elevation and speed) at azimuth 20 (FRONT), 60 (SIDE) or 100 (REAR), the PLAIN arm, stage 6's sky lead,
//                     the takeoff on, the CPU eye; run with the layer (its activities recorded) or without it (GF-SAME)
//   gradientOf, fetchCheck, gfSameOf, rowsOf   the reader's arithmetic (tools/flyDayStage7Agg.mjs, committed before the run, prints it)
"use strict";
import { createHash } from "node:crypto";
import * as M from "./flyEmdLplc2Gf.mjs";
import * as B from "./flyEyeToFrame.mjs";
import * as D from "./flyDay.mjs";
import * as Cpu from "./flyDayCpuEye.mjs";
import { createFastModel, boxCorners, boxAt } from "./flyModelFast.mjs";

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const pos = (x) => (x > 0 ? x : 0);

/** Section 15's fixed choices. */
export const DIRECTION = Object.freeze({
    registration: Object.freeze({ note: "brain/FLY_DAY_DEMO_WIP.md", section: 15, registeredAt: "dc6419fe3", rows: Object.freeze(["FETCH", "GF-SAME", "GRADIENT", "FRONT", "REAR"]), predicted: Object.freeze(["FLAT"]) }),
    types: Object.freeze(["LC4", "DNp01", "DNp02", "DNp04", "DNp11"]),     // the fetch's types, in the extract's order (DNp01 is the Giant Fiber's type in the release)
    dns: Object.freeze(["DNp01", "DNp02", "DNp04", "DNp11"]),
    backward: "DNp02", forward: "DNp11", flat: Object.freeze(["DNp01", "DNp04"]),
    side: "R",
    arms: Object.freeze(["front", "side", "rear"]),
    az: Object.freeze({ front: 20, side: 60, rear: 100 }),                 // degrees, flyEyeView's azimuth (positive to the fly's right); 40 either side of the frame's centre
    kind: "loom", lead: Cpu.CPU_EYE.lead, takeoff: Cpu.CPU_EYE.takeoff,
    seeds: Object.freeze(range(91, 100)), tryoutSeeds: Object.freeze(range(101, 105)), throwaway: Object.freeze(range(86, 90)),
    bounds: Object.freeze({ rho02Max: -0.3, rho11Min: 0.3, flatAbs: 0.3, frontMin: 9, rearMin: 9, of: 10 }),
    frame: Object.freeze({ w: B.FRAME.w, h: B.FRAME.h }),
    tables: Object.freeze({                                                // the release's flat tables, as vendor/male-cns/PROVENANCE.md records them
        url: "https://storage.googleapis.com/flyem-male-cns/v1.0/connectome-data/flat-connectome/",
        annotations: Object.freeze({ file: "body-annotations-male-cns-v1.0-minconf-0.5.feather", sha256: "2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b2" }),
        weights: Object.freeze({ file: "connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather", sha256: "5c536423a62a688e59e7b441f9c04d6272c9a1f017e35814cf561f8c275d9e9e", rows: 25568639 }),
    }),
    files: Object.freeze({
        circuit: "vendor/male-cns/lc4-direction-circuit.json", fetch: "brain/flyDay-stage7.fetch.json", run: "brain/flyDay-stage7.json",
        loomCircuit: "vendor/male-cns/lc4-loom-circuit.json", retinotopy: "vendor/male-cns/giant-fiber-visual-retinotopy.json", part48: "brain/flyLatticeCalibration48Run.json",
    }),
    name: "escape direction: LC4 onto the Giant Fiber (DNp01), DNp02, DNp04 and DNp11 (fly day stage 7)",
});

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// The LC4 units

/** latticeUnits' arithmetic for one lattice position about a centre: { x, y (frame pixels), azimuth, elevation (degrees) }, in latticeUnits' own order of operations. */
export function placeAbout(center, p, { degPerColumn = 5, degPerPixel = 118 / 200, frameW = 200, frameH = 150 } = {}) {
    const r2 = Math.SQRT1_2, dx = p.x - center.x0, dy = p.y - center.y0, az = (dx - dy) * r2 * degPerColumn, el = (dx + dy) * r2 * degPerColumn;
    return { x: (frameW - 1) / 2 + az / degPerPixel, y: (frameH - 1) / 2 - el / degPerPixel, azimuth: az, elevation: el };
}

/** The LC4 units of one side: its LC4 cells by their lobula centroid (lo), placed about that side's LPLC2 lobula-plate centre (latticeUnits' center), those inside the frame. { units: [{ x, y, bodyId, azimuth, elevation }], center, cells, dropped }. */
export function lc4Units(retino, { side = DIRECTION.side, degPerColumn = 5, degPerPixel = 118 / 200, frameW = 200, frameH = 150 } = {}) {
    const opts = { degPerColumn, degPerPixel, frameW, frameH }, { center } = M.latticeUnits(retino, { side, ...opts });
    const cells = retino.cells.filter((c) => c.type === "LC4" && c.side === side && c.lo && Number.isFinite(c.lo.x) && Number.isFinite(c.lo.y));
    if (!cells.length) throw new Error(`flyDayDirection.lc4Units: no LC4 cells with a lobula position on side ${side}`);
    const units = []; let dropped = 0;
    for (const c of cells) {
        const p = placeAbout(center, c.lo, opts);
        if (p.x < 0 || p.x > frameW - 1 || p.y < 0 || p.y > frameH - 1) { dropped++; continue; }
        units.push({ x: p.x, y: p.y, bodyId: c.bodyId, azimuth: p.azimuth, elevation: p.elevation });
    }
    return { units, center, cells: cells.length, dropped };
}

/** The LC4 layer: read(tables) -> each unit's a_i (a Float64Array, units' order) from the LPLC2 model's tables { Ih, Iv }; arms(tables) -> [Lr, Ll, Ld, Lu] per unit (4 n values), the fast model's own signs. */
export function createLc4Layer({ units, w = DIRECTION.frame.w, h = DIRECTION.frame.h, rfSide = M.PARAMS.rfSide } = {}) {
    if (!Array.isArray(units) || !units.length) throw new Error("flyDayDirection.createLc4Layer: units -- a list of { x, y }");
    const n = units.length, cr = boxCorners(w, h, units.map((u) => u.x), units.map((u) => u.y), rfSide), W = w + 1, size = W * (h + 1);
    const check = (t) => { if (!t || !t.Ih || !t.Iv || t.Ih.length !== size || t.Iv.length !== size) throw new Error(`flyDayDirection.createLc4Layer: tables { Ih, Iv } of (${w} + 1) x (${h} + 1)`); };
    return {
        n, rfSide,
        arms(t) {
            check(t); const out = new Float64Array(4 * n);
            for (let k = 0; k < n; k++) { const o = 16 * k; out[4 * k] = boxAt(t.Ih, cr, o); out[4 * k + 1] = -boxAt(t.Ih, cr, o + 4); out[4 * k + 2] = boxAt(t.Iv, cr, o + 8); out[4 * k + 3] = -boxAt(t.Iv, cr, o + 12); }
            return out;
        },
        read(t) {
            check(t); const a = new Float64Array(n);
            for (let k = 0; k < n; k++) {
                const o = 16 * k, Lr = boxAt(t.Ih, cr, o), Ll = -boxAt(t.Ih, cr, o + 4), Ld = boxAt(t.Iv, cr, o + 8), Lu = -boxAt(t.Iv, cr, o + 12);
                a[k] = pos(Lr) + pos(Ll) + pos(Ld) + pos(Lu);
            }
            return a;
        },
    };
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// The weights and the read-out

/** w_k,i for the bodies `ids` (in order): each one's synapses onto the cells of `type` whose somaSide is `side`, summed over them, from the circuit's [pre, post, weight] edges. A Float64Array. */
export function weightsOf(circuit, ids, type, { side = DIRECTION.side } = {}) {
    if (!circuit || !Array.isArray(circuit.neurons) || !Array.isArray(circuit.edges)) throw new Error("flyDayDirection.weightsOf: a circuit { neurons, edges }");
    const post = new Set(circuit.neurons.filter((x) => x.type === type && x.somaSide === side).map((x) => x.bodyId)), at = new Map(ids.map((b, i) => [b, i])), w = new Float64Array(ids.length);
    if (at.size !== ids.length) throw new Error("flyDayDirection.weightsOf: the bodies are not distinct");
    for (const [pre, to, n] of circuit.edges) if (post.has(to) && at.has(pre)) w[at.get(pre)] += n;
    return w;
}

/** D = sum_{t = from..to} sum_i w_i a_i(t) / sum_i w_i (acts: one list per frame, the units' order), or null when the weights sum to 0 or the window is empty. */
export function driveOf(acts, w, from, to) {
    let sw = 0; for (let i = 0; i < w.length; i++) sw += w[i];
    if (!(sw > 0) || !(Number.isInteger(from) && Number.isInteger(to)) || to < from) return null;
    if (from < 0 || to >= acts.length) throw new Error(`flyDayDirection.driveOf: frames ${from} to ${to} -- the flight has ${acts.length}`);
    let s = 0;
    for (let t = from; t <= to; t++) { const a = acts[t]; if (a.length !== w.length) throw new Error(`flyDayDirection.driveOf: frame ${t} has ${a.length} units, the weights ${w.length}`); for (let i = 0; i < w.length; i++) s += w[i] * a[i]; }
    return s / sw;
}

/** BACKWARD (D_DNp02 > D_DNp11), FORWARD (D_DNp11 > D_DNp02) or NONE. */
export const callOf = (d02, d11) => (d02 === null || d11 === null ? "NONE" : d02 > d11 ? "BACKWARD" : d11 > d02 ? "FORWARD" : "NONE");

/** One flight's read-out: { from, to, D: { DNp01, DNp02, DNp04, DNp11 }, call, why }. weights: { type: Float64Array over the flight's units }. NONE (why) when the Giant Fiber did not spike. */
export function readOut(flight, weights) {
    const { acts, leadFrames, firstSpikeFrame } = flight;
    if (!Array.isArray(acts)) throw new Error("flyDayDirection.readOut: the flight's acts -- run with the layer");
    const nulls = Object.fromEntries(DIRECTION.dns.map((t) => [t, null]));
    if (firstSpikeFrame === null) return { from: leadFrames, to: null, D: nulls, call: "NONE", why: "the Giant Fiber did not spike" };
    const from = leadFrames, to = firstSpikeFrame, Dk = Object.fromEntries(DIRECTION.dns.map((t) => [t, driveOf(acts, weights[t], from, to)]));
    const call = callOf(Dk[DIRECTION.backward], Dk[DIRECTION.forward]);
    const why = to < from ? "the first spike came in the lead" : Dk[DIRECTION.backward] === null || Dk[DIRECTION.forward] === null ? "a DN's weights over the units sum to 0" : call === "NONE" ? "the two drives are equal" : null;
    return { from, to, D: Dk, call, why };
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// Spearman's rho

/** Average ranks (1-based) of a list of finite numbers. */
export function ranks(v) {
    if (!v.every((x) => Number.isFinite(x))) throw new Error("flyDayDirection.ranks: finite numbers only");
    const idx = v.map((_, i) => i).sort((a, b) => v[a] - v[b] || a - b), r = new Array(v.length);
    for (let i = 0; i < idx.length;) {
        let j = i; while (j + 1 < idx.length && v[idx[j + 1]] === v[idx[i]]) j++;
        const avg = (i + j) / 2 + 1; for (let k = i; k <= j; k++) r[idx[k]] = avg;
        i = j + 1;
    }
    return r;
}
/** Pearson's r, or null when a side does not vary. */
export function pearson(a, b) {
    const n = a.length; let ma = 0, mb = 0; for (let i = 0; i < n; i++) { ma += a[i]; mb += b[i]; } ma /= n; mb /= n;
    let sab = 0, saa = 0, sbb = 0; for (let i = 0; i < n; i++) { const x = a[i] - ma, y = b[i] - mb; sab += x * y; saa += x * x; sbb += y * y; }
    return saa > 0 && sbb > 0 ? sab / Math.sqrt(saa * sbb) : null;
}
/** Spearman's rho with average ranks for ties: Pearson's r of the ranks. null when a side does not vary. */
export function spearman(x, y) {
    if (!Array.isArray(x) || !Array.isArray(y) || x.length !== y.length || x.length < 3) throw new Error("flyDayDirection.spearman: two lists of the same length, at least 3");
    return pearson(ranks(x), ranks(y));
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// The flights

/** One flight's geometry: the seed's LOOM (threatSpec: its elevation and speed) at the arm's azimuth. { kind, seed, az, el, speed }, frozen. */
export function directionSpec(seed, arm) {
    if (!DIRECTION.arms.includes(arm)) throw new Error(`flyDayDirection.directionSpec: arm ${arm} -- front, side or rear`);
    const g = D.threatSpec(DIRECTION.kind, seed);
    return Object.freeze({ kind: DIRECTION.kind, seed, az: DIRECTION.az[arm], el: g.el, speed: g.speed });
}

/** The flights, in order: FRONT, SIDE, REAR, each over the seeds (91 to 100; tryout: 101 to 105). */
export function flights7Of(tryout = false) {
    const seeds = tryout ? DIRECTION.tryoutSeeds : DIRECTION.seeds;
    return DIRECTION.arms.flatMap((arm) => seeds.map((seed) => ({ seed, arm })));
}

/**
 * One flight on stage 6's chain: the CPU eye's values, the MOSAIC bridge, the fast model on the LPLC2 `units`, the online Giant Fiber (flyDay.runThreat), the sky lead, the takeoff on, the PLAIN arm.
 * With `layer` (createLc4Layer's), the model is wrapped: after each step the layer reads the model's tables, and the activities are recorded (`acts`, one list a frame); the step's answer is passed on
 * unchanged. Without it, the model is the chain's own. Returns { seed, arm, az, el, speed, layer, leadFrames, frames, spikes, firstSpikeFrame, takeoffFrame, nAct, acts }.
 */
export async function directionFlight({ seed, arm }, { units, map, cpu, layer = null }) {
    const spec = directionSpec(seed, arm), model = createFastModel({ w: DIRECTION.frame.w, h: DIRECTION.frame.h, units }), acts = [];
    const stepper = layer ? { step(img) { const st = model.step(img); acts.push(Array.from(layer.read(model.tables()))); return st; } } : model;
    const run = await D.runThreat({ spec, takeoff: DIRECTION.takeoff, lead: DIRECTION.lead, map, model: stepper, nUnits: units.length, values: (view) => cpu.view(view.scene, view.P).values });
    return { seed, arm, az: spec.az, el: spec.el, speed: spec.speed, layer: !!layer, leadFrames: run.leadFrames, frames: run.frames, spikes: run.spikes, firstSpikeFrame: run.firstSpikeFrame,
        takeoffFrame: run.takeoffFrame, nAct: run.nAct, acts: layer ? acts : null };
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// The reader's arithmetic

/** The circuit's JSON text without its fetchedAt (the extract writes the time it ran): the form in which two runs of the extract are compared. */
export function canonicalCircuit(text) { const o = JSON.parse(text); delete o.fetchedAt; return JSON.stringify(o); }
export const sha256 = (s) => createHash("sha256").update(s).digest("hex");

/** LC4-onto-DNp04 edges of a circuit, as sorted "pre>post:weight" strings. */
export function lc4ToDnp04(circuit) {
    const lc4 = new Set(circuit.neurons.filter((x) => x.type === "LC4").map((x) => x.bodyId)), d4 = new Set(circuit.neurons.filter((x) => x.type === "DNp04").map((x) => x.bodyId));
    return circuit.edges.filter(([a, b]) => lc4.has(a) && d4.has(b)).map(([a, b, w]) => `${a}>${b}:${w}`).sort();
}

/**
 * FETCH (integrity): { held, checks: [{ name, held, detail }] }. circuitText: the committed circuit's text; record: the fetch's record (tools/flyDayDirectionFetch.mjs); loom: lc4-loom-circuit.json; retino: the retinotopy file.
 * The tables' sha256 (as the extract and the fetch hashed them) against PROVENANCE.md's; the extract run twice, the same text but for fetchedAt, and the committed circuit that text; its LC4-onto-DNp04 edges
 * against lc4-loom-circuit.json's; its types the five; and (said in 15.7, added before the fetch) its LC4 cells the retinotopy file's.
 */
export function fetchCheck({ circuitText, record, loom, retino }) {
    const T = DIRECTION.tables, c = JSON.parse(circuitText), checks = [], add = (name, held, detail = "") => checks.push({ name, held: !!held, detail });
    add("the circuit's annotations table is PROVENANCE.md's", c.sources && c.sources.annotations && c.sources.annotations.sha256 === T.annotations.sha256, c.sources && c.sources.annotations ? c.sources.annotations.sha256 : "none");
    add("the circuit's weights table is PROVENANCE.md's, all its rows read", c.sources && c.sources.weights && c.sources.weights.sha256 === T.weights.sha256 && c.sources.weights.rows === T.weights.rows,
        c.sources && c.sources.weights ? `${c.sources.weights.sha256} (${c.sources.weights.rows} rows)` : "none");
    const rt = (record && record.tables) || {};
    add("the fetch hashed the same two tables", rt.annotations && rt.weights && rt.annotations.sha256 === T.annotations.sha256 && rt.weights.sha256 === T.weights.sha256,
        rt.annotations && rt.weights ? `${rt.annotations.sha256.slice(0, 12)}..., ${rt.weights.sha256.slice(0, 12)}...` : "none");
    const ex = (record && Array.isArray(record.extracts)) ? record.extracts : [], mine = sha256(canonicalCircuit(circuitText));
    add("the extract ran twice and gave the same circuit but for fetchedAt", ex.length === 2 && ex[0].canonical === ex[1].canonical, ex.map((e) => String(e.canonical).slice(0, 12)).join(" | "));
    add("the committed circuit is that circuit", ex.length === 2 && ex[0].canonical === mine, mine.slice(0, 12));
    add("the circuit's types are the five", JSON.stringify(c.types) === JSON.stringify(DIRECTION.types), JSON.stringify(c.types));
    const a = lc4ToDnp04(c), b = lc4ToDnp04(loom);
    add("its LC4-onto-DNp04 edges are lc4-loom-circuit.json's", a.length === b.length && a.every((x, i) => x === b[i]), `${a.length} and ${b.length}`);
    const l1 = c.neurons.filter((x) => x.type === "LC4").map((x) => x.bodyId).sort((x, y) => x - y), l2 = retino.cells.filter((x) => x.type === "LC4").map((x) => x.bodyId).sort((x, y) => x - y);
    add("its LC4 cells are the retinotopy file's", l1.length === l2.length && l1.every((x, i) => x === l2[i]), `${l1.length} and ${l2.length}`);
    return { held: checks.every((x) => x.held), checks };
}

/** GF-SAME (integrity): each flight's spikes, first-spike and takeoff frames with the layer equal those without it. pairs: [{ with, without }]. { held, same, of }. */
export function gfSameOf(pairs) {
    const same = pairs.filter(({ with: a, without: b }) => a.seed === b.seed && a.arm === b.arm && a.spikes.length === b.spikes.length && a.spikes.every((s, i) => Object.is(s, b.spikes[i]))
        && a.firstSpikeFrame === b.firstSpikeFrame && a.takeoffFrame === b.takeoffFrame).length;
    return { held: pairs.length > 0 && same === pairs.length, same, of: pairs.length };
}

/** GRADIENT's and FLAT's rho: over one side's LC4 cells inside Part 48's map, each at its calibrated azimuth (the left side mirrored: -az), against its synapses onto each DN type of that side. */
export function gradientOf(circuit, part48, { side = DIRECTION.side } = {}) {
    const cells = part48.cells.filter((c) => c.type === "LC4" && c.side === side && c.inside === true), ids = cells.map((c) => c.bodyId), az = cells.map((c) => (side === "L" ? -c.az : c.az));
    const rho = {}, totals = {}, nonzero = {};
    for (const t of DIRECTION.dns) { const w = Array.from(weightsOf(circuit, ids, t, { side })); rho[t] = spearman(az, w); totals[t] = w.reduce((s, x) => s + x, 0); nonzero[t] = w.filter((x) => x > 0).length; }
    return { side, n: cells.length, rho, totals, nonzero };
}

/** The rows and the verdict (15.3). fetch, gfSame: their { held }; gradient: gradientOf's; calls: { front: [call x 10], rear: [...] }. */
export function rowsOf({ fetch, gfSame, gradient, calls }) {
    const b = DIRECTION.bounds, r = gradient.rho, n = (list, c) => list.filter((x) => x === c).length;
    const GRADIENT = r[DIRECTION.backward] !== null && r[DIRECTION.forward] !== null && r[DIRECTION.backward] <= b.rho02Max && r[DIRECTION.forward] >= b.rho11Min;
    const FRONT = calls.front.length === b.of && n(calls.front, "BACKWARD") >= b.frontMin, REAR = calls.rear.length === b.of && n(calls.rear, "FORWARD") >= b.rearMin;
    const FLAT = DIRECTION.flat.every((t) => r[t] !== null && Math.abs(r[t]) < b.flatAbs);
    const verdict = !(fetch.held && gfSame.held) ? "NOT WEIGHED" : GRADIENT && FRONT && REAR ? "SUPPORTED" : "NOT SUPPORTED";
    return { FETCH: !!fetch.held, "GF-SAME": !!gfSame.held, GRADIENT, FRONT, REAR, FLAT, backwardOnFront: n(calls.front, "BACKWARD"), forwardOnRear: n(calls.rear, "FORWARD"), verdict };
}
