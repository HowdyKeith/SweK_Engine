// WebGLEngine/brain/flyDayEscape.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyDayEscape-selfcheck.mjs (pure) and tools/ship/flyDayRun-selfcheck.mjs (the page).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 18 (committed at 84fdf0ec3, before this file existed).
//
// A DAY IN THE LIFE, STAGE 10: THE DAY'S THREAT ACT WITH BOTH EYES AND THE CIRCUIT'S DIRECTION.
//   * THE CONSTANTS (ESCAPE): 18.2's choices, 18.3's rows and bounds, 18.4's forecasts.
//   * THE DAY'S SIDE (daySide): day k's LOOM on the right when floor(k / 10) is even, mirrored to the left when it is odd. Its path (pathFor) is stage 9's: DAY's on the right, LEFT's (every azimuth
//     negated, the hidden ball's too) on the left.
//   * THE READ-OUT (placeAbout, lc4Units, createLc4Layer, weightsOf, driveOf): stage 7's (brain/flyDayDirection.mjs), COPIED here line for line so that the page can load them (flyDayDirection imports
//     node:crypto); the gate holds every copy to stage 7's, bit for bit, on both sides. readoutOf(side, retino, circuit): one side's LC4 units, their layer, and their synapses onto that side's DNp02 and
//     DNp11.
//   * ONE FLIGHT (runThreat3): flyDayBinocular.runThreat2's frame loop, with each side's LC4 layer read off its own model's tables after the model's step (it writes nothing the chain reads). At the
//     takeoff frame: each side's drives over the frames from the lead's end to it, inclusive (driveOf); the call over the sides whose fiber spiked on it (callOfSides); and the jump, "circuit" (jumpOf: along
//     the body's axis, backward, forward or straight up, at takeoffVelocity's speed and climb) or "true" (takeoffVelocity's, as stage 9's). Per side and frame: N_act, the units' 0/1, the pixels that differ
//     from the side's sky frame, the spike frames.
//   * THE DAY'S THREAT (dayThreat2): the day's LOOM on its side with both eyes and the circuit's jump, as a record flyDayWhole.dayInNode takes (threat2) and the reader reads.
//   * THE ROWS' HELPERS (18.3): callRow, escapeRow, threatSameRow, sameThreat, verdictOf.
// Pure: no node import, no DOM, no Math.random.
"use strict";
import * as D from "./flyDay.mjs";
import * as B from "./flyEyeToFrame.mjs";
import * as V from "./flyEngineView.mjs";
import * as M from "./flyEmdLplc2Gf.mjs";
import * as CD from "./flyDayCpuDay.mjs";
import * as Wh from "./flyDayWhole.mjs";
import * as BI from "./flyDayBinocular.mjs";
import { createFastModel, boxCorners, boxAt } from "./flyModelFast.mjs";

const range = (a, n) => Object.freeze(Array.from({ length: n }, (_, i) => a + i));
const pos = (x) => (x > 0 ? x : 0);

/** Section 18.2's fixed choices, 18.3's rows and bounds, 18.4's forecasts. */
export const ESCAPE = Object.freeze({
    note: "brain/FLY_DAY_DEMO_WIP.md", section: 18, registeredAt: "84fdf0ec3",
    rows: Object.freeze(["ACTS-SAME", "THREAT-SAME", "CALL-R", "CALL-L", "ESCAPE", "PAGE", "D3-BOTH"]), integrity: Object.freeze(["ACTS-SAME", "THREAT-SAME"]),
    verdictRows: Object.freeze(["CALL-R", "CALL-L", "ESCAPE", "PAGE", "D3-BOTH"]),
    arm: "plain", kind: "loom", lead: "sky", takeoff: true, sides: Object.freeze(["R", "L"]), block: 10,
    daySeeds: CD.CPU_DAY.threat.seeds, nodeDays: Wh.DAY_WHOLE.days, fullDays: CD.CPU_DAY.fullDays, pageDays: range(0, 20), tryoutSeeds: Object.freeze([21, 22]),
    calls: Object.freeze(["BACKWARD", "FORWARD", "NONE"]), callMin: 9, jumps: Object.freeze(["circuit", "true"]),
    jump: Object.freeze({ speed: D.DAY_THREAT.takeoff.speed, climbDeg: D.DAY_THREAT.takeoff.climbDeg }),
    bounds: Object.freeze({ frameMedian: CD.CPU_DAY.bounds.frameMedian, frameP95: CD.CPU_DAY.bounds.frameP95 }),
    forecasts: Object.freeze({ "ACTS-SAME": 0.97, "THREAT-SAME": 0.98, "CALL-R": 0.85, "CALL-L": 0.70, ESCAPE: 0.93, PAGE: 0.95, "D3-BOTH": 0.85, SUPPORTED: 0.42 }),
    files: Object.freeze({ node: "brain/flyDay-stage10.node.json", page: "brain/flyDay-stage10-page.json", stage8: CD.CPU_DAY.files.node,
        retinotopy: "vendor/male-cns/giant-fiber-visual-retinotopy.json", circuit: "vendor/male-cns/lc4-direction-circuit.json" }),
    strip: "The jump's fore-aft direction is the call of LC4's synapses onto DNp02 (backward) and DNp11 (forward), read through stand-in units on the side whose Giant Fiber fired (stages 7 and 10); the jump has no sideways part, as no lateral DN is modelled.",
});
export const REGISTRATION = Object.freeze({ note: ESCAPE.note, section: ESCAPE.section, registeredAt: ESCAPE.registeredAt, rows: ESCAPE.rows });
if (CD.CPU_DAY.threat.arm !== ESCAPE.arm || CD.CPU_DAY.threat.lead !== ESCAPE.lead || CD.CPU_DAY.threat.kind !== ESCAPE.kind)
    throw new Error("flyDayEscape: the day's threat (flyDayCpuDay.CPU_DAY.threat) is not 18.2's PLAIN LOOM with the sky lead");

/** Day k's side: "R" when floor(k / 10) is even, "L" when it is odd. */
export function daySide(k) {
    if (!Number.isInteger(k) || k < 0) throw new Error(`flyDayEscape.daySide: day ${k} -- a whole number, at least 0`);
    return Math.floor(k / ESCAPE.block) % 2 === 0 ? "R" : "L";
}
/** The day LOOM's path on a side (stage 9's): R, DAY's; L, LEFT's mirrored path. */
export function pathFor(side, seed, P0 = V.makePose()) {
    if (side === "R") return BI.pathOf("DAY", ESCAPE.kind, seed, P0);
    if (side === "L") return BI.pathOf("LEFT", ESCAPE.kind, seed, P0);
    throw new Error(`flyDayEscape.pathFor: side ${side} -- R or L`);
}

// ---- the read-out: stage 7's (brain/flyDayDirection.mjs), copied line for line (the gate holds each to it) ---------------------------------------------------------------

/** latticeUnits' arithmetic for one lattice position about a centre: { x, y (frame pixels), azimuth, elevation (degrees) }. (flyDayDirection.placeAbout) */
export function placeAbout(center, p, { degPerColumn = 5, degPerPixel = 118 / 200, frameW = 200, frameH = 150 } = {}) {
    const r2 = Math.SQRT1_2, dx = p.x - center.x0, dy = p.y - center.y0, az = (dx - dy) * r2 * degPerColumn, el = (dx + dy) * r2 * degPerColumn;
    return { x: (frameW - 1) / 2 + az / degPerPixel, y: (frameH - 1) / 2 - el / degPerPixel, azimuth: az, elevation: el };
}
/** One side's LC4 units inside the frame: { units: [{ x, y, bodyId, azimuth, elevation }], center, cells, dropped }. (flyDayDirection.lc4Units, with the side required) */
export function lc4Units(retino, { side, degPerColumn = 5, degPerPixel = 118 / 200, frameW = 200, frameH = 150 } = {}) {
    if (!ESCAPE.sides.includes(side)) throw new Error(`flyDayEscape.lc4Units: side ${side} -- R or L`);
    const opts = { degPerColumn, degPerPixel, frameW, frameH }, { center } = M.latticeUnits(retino, { side, ...opts });
    const cells = retino.cells.filter((c) => c.type === "LC4" && c.side === side && c.lo && Number.isFinite(c.lo.x) && Number.isFinite(c.lo.y));
    if (!cells.length) throw new Error(`flyDayEscape.lc4Units: no LC4 cells with a lobula position on side ${side}`);
    const units = []; let dropped = 0;
    for (const c of cells) {
        const p = placeAbout(center, c.lo, opts);
        if (p.x < 0 || p.x > frameW - 1 || p.y < 0 || p.y > frameH - 1) { dropped++; continue; }
        units.push({ x: p.x, y: p.y, bodyId: c.bodyId, azimuth: p.azimuth, elevation: p.elevation });
    }
    return { units, center, cells: cells.length, dropped };
}
/** The LC4 layer: read(tables) -> each unit's a_i (a Float64Array, the units' order) from the LPLC2 model's tables { Ih, Iv }. (flyDayDirection.createLc4Layer's read) */
export function createLc4Layer({ units, w = B.FRAME.w, h = B.FRAME.h, rfSide = M.PARAMS.rfSide } = {}) {
    if (!Array.isArray(units) || !units.length) throw new Error("flyDayEscape.createLc4Layer: units -- a list of { x, y }");
    const n = units.length, cr = boxCorners(w, h, units.map((u) => u.x), units.map((u) => u.y), rfSide), W = w + 1, size = W * (h + 1);
    const check = (t) => { if (!t || !t.Ih || !t.Iv || t.Ih.length !== size || t.Iv.length !== size) throw new Error(`flyDayEscape.createLc4Layer: tables { Ih, Iv } of (${w} + 1) x (${h} + 1)`); };
    return {
        n, rfSide,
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
/** w_k,i for the bodies `ids` (in order): each one's synapses onto the cells of `type` whose somaSide is `side`, summed over them. A Float64Array. (flyDayDirection.weightsOf, with the side required) */
export function weightsOf(circuit, ids, type, { side } = {}) {
    if (!circuit || !Array.isArray(circuit.neurons) || !Array.isArray(circuit.edges)) throw new Error("flyDayEscape.weightsOf: a circuit { neurons, edges }");
    if (!ESCAPE.sides.includes(side)) throw new Error(`flyDayEscape.weightsOf: side ${side} -- R or L`);
    const post = new Set(circuit.neurons.filter((x) => x.type === type && x.somaSide === side).map((x) => x.bodyId)), at = new Map(ids.map((b, i) => [b, i])), w = new Float64Array(ids.length);
    if (at.size !== ids.length) throw new Error("flyDayEscape.weightsOf: the bodies are not distinct");
    for (const [pre, to, n] of circuit.edges) if (post.has(to) && at.has(pre)) w[at.get(pre)] += n;
    return w;
}
/** D = sum_{t = from..to} sum_i w_i a_i(t) / sum_i w_i (acts: one list per frame, the units' order), or null when the weights sum to 0 or the window is empty. (flyDayDirection.driveOf) */
export function driveOf(acts, w, from, to) {
    let sw = 0; for (let i = 0; i < w.length; i++) sw += w[i];
    if (!(sw > 0) || !(Number.isInteger(from) && Number.isInteger(to)) || to < from) return null;
    if (from < 0 || to >= acts.length) throw new Error(`flyDayEscape.driveOf: frames ${from} to ${to} -- the flight has ${acts.length}`);
    let s = 0;
    for (let t = from; t <= to; t++) { const a = acts[t]; if (a.length !== w.length) throw new Error(`flyDayEscape.driveOf: frame ${t} has ${a.length} units, the weights ${w.length}`); for (let i = 0; i < w.length; i++) s += w[i] * a[i]; }
    return s / sw;
}
/** One side's read-out: { side, units (its LC4 units in its frame), layer, weights: { DNp02, DNp11 } (onto that side's DNs) }. */
export function readoutOf(side, retino, circuit) {
    if (!ESCAPE.sides.includes(side)) throw new Error(`flyDayEscape.readoutOf: side ${side} -- R or L`);
    const u = lc4Units(retino, { side }), ids = u.units.map((x) => x.bodyId);
    return Object.freeze({ side, units: u.units, layer: createLc4Layer({ units: u.units }),
        weights: Object.freeze({ DNp02: weightsOf(circuit, ids, "DNp02", { side }), DNp11: weightsOf(circuit, ids, "DNp11", { side }) }) });
}

// ---- the call and the jump ---------------------------------------------------------------------------------------------------------------------------------------------

/** 18.2's call over the sides that spiked: D02 = the sum of their D_DNp02, D11 of their D_DNp11; BACKWARD if D02 > D11, FORWARD if D11 > D02, NONE if they are equal. As stage 7's callOf, NONE also
 *  when a drive is null (a DN's weights over a side's units sum to 0, or the takeoff came in the lead: 18.2 does not say; neither arises on the registered flights, whose four weight sums are over 800). */
export function callOfSides(by, spiked) {
    if (!Array.isArray(spiked) || !spiked.length) return "NONE";
    let d02 = 0, d11 = 0;
    for (const label of spiked) { const d = by[label]; if (!d || d.DNp02 === null || d.DNp11 === null) return "NONE"; d02 += d.DNp02; d11 += d.DNp11; }
    return d02 > d11 ? "BACKWARD" : d11 > d02 ? "FORWARD" : "NONE";
}
/** The jump (cm/s, world) for a call, along the pose's body axis P.f at takeoffVelocity's speed and climb: BACKWARD -f, FORWARD +f, each climbing; NONE straight up (P.u). No sideways part. */
export function jumpOf(call, P = V.makePose(), { speed = ESCAPE.jump.speed, climbDeg = ESCAPE.jump.climbDeg } = {}) {
    const sign = call === "BACKWARD" ? -1 : call === "FORWARD" ? 1 : call === "NONE" ? 0 : null;
    if (sign === null) throw new Error(`flyDayEscape.jumpOf: call ${call} -- BACKWARD, FORWARD or NONE`);
    if (sign === 0) return [speed * P.u[0], speed * P.u[1], speed * P.u[2]];
    const c = Math.cos(climbDeg * Math.PI / 180), s = Math.sin(climbDeg * Math.PI / 180);
    return [speed * (sign * c * P.f[0] + s * P.u[0]), speed * (sign * c * P.f[1] + s * P.u[1]), speed * (sign * c * P.f[2] + s * P.u[2])];
}

const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len3 = (a) => Math.hypot(a[0], a[1], a[2]);

/**
 * One flight with each side's LC4 layer (18.2): runThreat2's loop, and at the takeoff frame the drives, the call and the jump.
 * Returns { frames, leadFrames, takeoffFrame, takeoffBy, theta, thetaLoom, jump, call: null | { call, from, to, by: { R: { DNp02, DNp11 }, L: ... } }, vel,
 *           sides: [{ label, nAct, changed, active, spikeFrames, spikes, firstSpikeFrame }] }.
 * path: pathFor's (or flyDayBinocular.pathOf's); sides: flyDayBinocular.sideOf's (R and/or L); readouts: { R, L } (readoutOf's, by the side's chain); jump: "circuit" or "true"; keepActs: each side's
 * LC4 activities a frame are returned too (sides[i].acts: the gate recomputes the drives from them).
 * onFrame(k, { P, scene, values, imgs, V, nAct, spiked, takeoffFrame, call, ms }) sees each frame before the fly moves (values, imgs, V and nAct a side, in the sides' order; spiked: the labels whose
 * fiber spiked on it); ms.frame is the frame's work on `now` (every side's values, frame, model, layer and fiber, and the takeoff's call).
 */
export async function runThreat3({ path, sides, readouts, jump = "circuit", takeoff = ESCAPE.takeoff, onFrame = null, now = () => 0, keepActs = false, w = B.FRAME.w, h = B.FRAME.h } = {}) {
    if (!path || !Array.isArray(path.rows) || !Array.isArray(path.centres) || path.rows.length !== path.centres.length || !path.P0) throw new Error("flyDayEscape.runThreat3: path -- pathFor's");
    if (!Array.isArray(sides) || sides.length < 1 || sides.length > 2) throw new Error("flyDayEscape.runThreat3: sides -- one or two of flyDayBinocular.sideOf's");
    if (sides.length === 2 && (sides[0].chain === sides[1].chain || sides[0].label === sides[1].label)) throw new Error("flyDayEscape.runThreat3: two sides on one chain or one label");
    if (!readouts || sides.some((s) => !readouts[s.chain.name] || readouts[s.chain.name].side !== s.chain.name)) throw new Error("flyDayEscape.runThreat3: readouts -- readoutOf's for each side's eye, { R, L }");
    if (!ESCAPE.jumps.includes(jump)) throw new Error(`flyDayEscape.runThreat3: jump ${jump} -- circuit or true`);
    if (typeof takeoff !== "boolean") throw new Error("flyDayEscape.runThreat3: takeoff -- true or false");
    const r = D.DAY_THREAT.r, dtS = D.DAY_THREAT.step;
    const S = sides.map((s) => ({ s, ro: readouts[s.chain.name], scale: (w * h) / s.nUnits, model: createFastModel({ w, h, units: s.units }), gf: D.createGfOnline(), sky: null,
        nAct: [], changed: [], active: [], spikeFrames: [], acts: [], firstSpikeFrame: null }));
    let P = path.P0, vel = null, takeoffFrame = null, takeoffBy = null, call = null;
    const theta = [];
    for (let k = 0; k < path.rows.length; k++) {
        const t0 = now(), c = path.centres[k], scene = D.worldScene(c), spiked = [], vals = [], imgs = [], Vs = [], ns = [];
        for (const x of S) {
            const v = x.s.chain.cpu.view(scene, P).values, img = B.eyeFrame(x.s.chain.map, v), st = x.model.step(img);
            x.acts.push(Array.from(x.ro.layer.read(x.model.tables())));   // stage 7's stand-in, off the tables after the step: it writes nothing the chain reads
            const g = x.gf.step(st.nAct * x.scale);
            if (k === 0) x.sky = Float32Array.from(img.data);
            x.nAct.push(st.nAct); x.changed.push(BI.changedOf(img.data, x.sky)); x.active.push(CD.unitsString(st.active)); vals.push(v); imgs.push(img); Vs.push(g.V); ns.push(st.nAct);
            if (g.spiked) { spiked.push(x.s.label); x.spikeFrames.push(k); if (x.firstSpikeFrame === null) x.firstSpikeFrame = k; }
        }
        theta.push(B.ballAngleDeg(r, len3(sub3(c, P.eye))));
        if (takeoff && spiked.length && takeoffFrame === null) {
            takeoffFrame = k; takeoffBy = spiked;
            const by = Object.fromEntries(S.map((x) => [x.s.label, { DNp02: driveOf(x.acts, x.ro.weights.DNp02, path.leadFrames, k), DNp11: driveOf(x.acts, x.ro.weights.DNp11, path.leadFrames, k) }]));
            call = { call: callOfSides(by, spiked), from: path.leadFrames, to: k, by };
            vel = jump === "circuit" ? jumpOf(call.call, P) : D.takeoffVelocity(P.eye, c);
        }
        const ms = { frame: now() - t0 };
        if (onFrame) await onFrame(k, { P, scene, values: vals, imgs, V: Vs, nAct: ns, spiked, takeoffFrame, call, ms });
        if (vel) P = V.makePose({ eye: [P.eye[0] + vel[0] * dtS, P.eye[1] + vel[1] * dtS, P.eye[2] + vel[2] * dtS] });
    }
    return { frames: path.rows.length, leadFrames: path.leadFrames, takeoffFrame, takeoffBy, theta, thetaLoom: path.rows.map((row) => row.theta), jump, call, vel,
        sides: S.map((x) => ({ label: x.s.label, nAct: x.nAct, changed: x.changed, active: x.active, spikeFrames: x.spikeFrames, spikes: x.gf.spikes.slice(), firstSpikeFrame: x.firstSpikeFrame, ...(keepActs ? { acts: x.acts } : {}) })) };
}

/** D4 (section 6, flyDay.d4Of) on a runThreat3 flight. */
export const d4Of3 = (run) => D.d4Of({ takeoffFrame: run.takeoffFrame, records: run.theta.map((theta) => ({ theta })), thetaLoom: run.thetaLoom });

/** A day's two eyes: { chains: { R, L } (flyDayBinocular.chainOf), sides (R on the right's 57 LPLC2 units, L on the left's 58), readouts: { R, L } (readoutOf's; built from retino and circuit unless
 *  given) }. */
export function eyesOf({ unitsR, unitsL, retino = null, circuit = null, readouts = null, chainOf = BI.chainOf }) {
    const ro = readouts || { R: readoutOf("R", retino, circuit), L: readoutOf("L", retino, circuit) };
    if (!ro.R || ro.R.side !== "R" || !ro.L || ro.L.side !== "L") throw new Error("flyDayEscape.eyesOf: readouts -- { R, L }, readoutOf's");
    const chains = { R: chainOf("R"), L: chainOf("L") };
    return Object.freeze({ chains, sides: [BI.sideOf("R", chains.R, unitsR), BI.sideOf("L", chains.L, unitsL)], readouts: ro });
}

/**
 * The day's threat with both eyes (18.2): the LOOM at `seed` on `side`, its jump ("circuit", the day's; "true", stage 9's, for THREAT-SAME).
 * Returns the record dayInNode takes (flyDayWhole.threatOk2): { eyes: "both", seed, side, takeoff, jump, frames, leadFrames, takeoffFrame, takeoffBy, call, sides (R, L), theta, thetaLoom, d4 }.
 */
export async function dayThreat2(seed, side, { eyes, takeoff = ESCAPE.takeoff, jump = "circuit", onFrame = null, now = () => 0 } = {}) {
    if (!Number.isInteger(seed)) throw new Error(`flyDayEscape.dayThreat2: seed ${seed} -- the LOOM's seed, a whole number`);
    if (!eyes || !Array.isArray(eyes.sides) || eyes.sides.length !== 2 || eyes.sides[0].label !== "R" || eyes.sides[1].label !== "L") throw new Error("flyDayEscape.dayThreat2: eyes -- eyesOf's");
    const path = pathFor(side, seed), run = await runThreat3({ path, sides: eyes.sides, readouts: eyes.readouts, jump, takeoff, onFrame, now });
    return { eyes: "both", seed, side, takeoff, jump, frames: run.frames, leadFrames: run.leadFrames, takeoffFrame: run.takeoffFrame, takeoffBy: run.takeoffBy, call: run.call, vel: run.vel,
        sides: run.sides, theta: run.theta, thetaLoom: run.thetaLoom, d4: d4Of3(run) };
}

// ---- the rows (18.3) ------------------------------------------------------------------------------------------------------------------------------------------------------

const J = (x) => JSON.stringify(x);
const sideIn = (f, label) => (f && Array.isArray(f.sides) ? f.sides.find((s) => s.label === label) || null : null);
/** THREAT-SAME on one flight (18.3): the circuit's jump against stage 9's on the same path, up to and including the takeoff frame K (the whole flight if there is none): each side's N_act and spikes,
 *  its first-spike frame if it is at most K (18.7: after K the two jumps differ, so a later first spike is reported, not compared), the takeoff frame and its fibers. A spike in frame k comes at a time in
 *  (k, k + 1] GF steps (flyDay.createGfOnline), so the spikes up to K are those before K + 1 steps and half a sub-step. { held, nAct, spikes, first, takeoff, firstWhole }. */
export function sameUntilTakeoff(a, b) {
    if (!a || !b || a.frames !== b.frames) return { held: false, nAct: false, spikes: false, first: false, takeoff: false, firstWhole: false };
    const K = a.takeoffFrame === null ? a.frames - 1 : a.takeoffFrame, until = (K + 1) * M.PARAMS.step + M.PARAMS.rkStep / 2;
    const takeoff = a.takeoffFrame === b.takeoffFrame && J(a.takeoffBy) === J(b.takeoffBy);
    let nAct = true, spikes = true, first = true, firstWhole = true;
    for (const label of ESCAPE.sides) {
        const x = sideIn(a, label), y = sideIn(b, label);
        if (!x || !y) { nAct = spikes = first = firstWhole = false; continue; }
        if (x.firstSpikeFrame !== y.firstSpikeFrame) firstWhole = false;
        if (J(x.nAct.slice(0, K + 1)) !== J(y.nAct.slice(0, K + 1))) nAct = false;
        if (J(x.spikes.filter((t) => t <= until)) !== J(y.spikes.filter((t) => t <= until))) spikes = false;
        const fx = x.firstSpikeFrame !== null && x.firstSpikeFrame <= K ? x.firstSpikeFrame : null, fy = y.firstSpikeFrame !== null && y.firstSpikeFrame <= K ? y.firstSpikeFrame : null;
        if (fx !== fy) first = false;
    }
    return { held: nAct && spikes && first && takeoff, nAct, spikes, first, takeoff, firstWhole };
}
/** CALL-R or CALL-L: the calls on a side's day flights (the circuit's jump). { held, backward, of, per: [{ seed, call }] }. */
export function callRow(flights, side, seeds = ESCAPE.daySeeds) {
    const per = seeds.map((seed) => { const f = flights.find((x) => x.side === side && x.seed === seed && x.jump === "circuit"); return { seed, call: f && f.call ? f.call.call : null }; });
    const backward = per.filter((x) => x.call === "BACKWARD").length;
    return { held: per.length === seeds.length && backward >= ESCAPE.callMin, backward, of: per.length, per };
}
/** ESCAPE: D4 on every day flight with the circuit's jump. { held, of, per: [{ side, seed, held, frame }] }. */
export function escapeRow(flights, seeds = ESCAPE.daySeeds) {
    const per = [];
    for (const side of ESCAPE.sides) for (const seed of seeds) { const f = flights.find((x) => x.side === side && x.seed === seed && x.jump === "circuit"); per.push({ side, seed, held: !!f && !!f.d4 && f.d4.held, frame: f && f.d4 ? f.d4.frame : null }); }
    return { held: per.length === 2 * seeds.length && per.every((x) => x.held), of: per.length, per };
}
/** THREAT-SAME: each day flight with the circuit's jump against the same with stage 9's. { held, per: [{ side, seed, ...sameUntilTakeoff }] }. */
export function threatSameRow(flights, seeds = ESCAPE.daySeeds) {
    const per = [];
    for (const side of ESCAPE.sides) for (const seed of seeds) {
        const a = flights.find((x) => x.side === side && x.seed === seed && x.jump === "circuit"), b = flights.find((x) => x.side === side && x.seed === seed && x.jump === "true");
        per.push({ side, seed, ...sameUntilTakeoff(a, b) });
    }
    return { held: per.length === 2 * seeds.length && per.every((x) => x.held), per };
}
/** PAGE on one day: the page's threat record against node's (the side, frames, both sides' units at every frame and spike frames, the call with its window and drives) and the takeoff frame. */
export function sameThreat(page, node) {
    const keep = (t) => (t ? { side: t.side, frames: t.frames, call: t.call, sides: (t.sides || []).map((s) => ({ label: s.label, active: s.active, spikeFrames: s.spikeFrames })) } : null);
    return !!page && !!node && J(keep(page.record)) === J(keep(node.record)) && page.takeoffFrame === node.takeoffFrame;
}
/** 18.3's verdict: an integrity row missed: NOT WEIGHED; else SUPPORTED iff CALL-R, CALL-L, ESCAPE, PAGE and D3-BOTH all hold. */
export function verdictOf({ actsSame, threatSame, callR, callL, escape, page, d3 }) {
    if (!actsSame || !threatSame) return "NOT WEIGHED";
    return callR && callL && escape && page && d3 ? "SUPPORTED" : "NOT SUPPORTED";
}
