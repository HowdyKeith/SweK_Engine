// WebGLEngine/brain/flyDayBinocular.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayBinocular-selfcheck.mjs.
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 17 (committed at 2f819e461, before this file existed).
//
// A DAY IN THE LIFE, STAGE 9: BOTH EYES, BOTH GIANT FIBERS (node only).
//   * THE CONSTANTS (BINOCULAR): 17.2's choices, 17.3's rows, 17.4's forecasts and 17.1's geometry (the flights whose far frame sees part of the ball).
//   * THE FLIGHTS (flightsOf): 17.2's 150 in a fixed order, or the try-out's 15 (the day's try-out LOOM 21, and seed 123 for the rest).
//   * THE PATHS (pathOf): flyDay.threatPath's rows and centres from the fly's first pose. RIGHT and DAY as drawn; LEFT MIRRORED (every row's azimuth negated, the sky lead's hidden ball's too, the
//     centres placed again by flyEngineView.bodyAt); AHEAD the LOOM with its azimuth plus aheadShift (minus 60 degrees).
//   * A CHAIN (chainOf): one eye with stage 6's CPU eye and the bridge's mosaic map: "R" the generic right eye (flyEyeView.makeEye), "L" its mirror image (flyEyeView.mirrorEye). A SIDE (sideOf) is a
//     chain with its LPLC2 units and a label: "R" (the right's 57), "L" (the left's 58), "Lr" (the left eye carrying the right's 57, for MIRROR).
//   * ONE FLIGHT (runThreat2): flyDay.runThreat's frame loop with one side or two. Each side keeps runThreat's order (values, frame, model, fiber) on its own fast model and its own online Giant Fiber,
//     driven by N_act x w h / its own unit count; the sides run in the order given, on the same scene and pose. One takeoff, at the first frame on which either fiber spikes, with takeoffVelocity's velocity
//     (away from the predator's true direction); the run records which sides spiked on it. Per side and frame: N_act and the pixels that differ from the side's sky frame (its frame on the first frame).
//   * THE DAY'S ONE-EYED FLIGHT (dayThreatSeen): flyDayCpuDay.dayThreat as the day flies it, its CPU eye's values only watched (each frame's pixels against the first), in runThreat2's record.
//   * THE ROWS (daySameRow, mirrorRow, blindRow, leftRow, crossRow, aheadRow, verdictOf): 17.3's, over a run's flights.
// Pure: no node import, no DOM, no Math.random.
"use strict";
import * as D from "./flyDay.mjs";
import * as B from "./flyEyeToFrame.mjs";
import * as F from "./flyEyeView.mjs";
import * as V from "./flyEngineView.mjs";
import * as Cpu from "./flyDayCpuEye.mjs";
import * as CD from "./flyDayCpuDay.mjs";
import { createFastModel } from "./flyModelFast.mjs";

const range = (a, n) => Object.freeze(Array.from({ length: n }, (_, i) => a + i));

/** Section 17.2's fixed choices, 17.3's rows, 17.4's forecasts and 17.1's geometry. */
export const BINOCULAR = Object.freeze({
    note: "brain/FLY_DAY_DEMO_WIP.md", section: 17, registeredAt: "2f819e461",
    rows: Object.freeze(["DAY-SAME", "MIRROR", "BLIND", "LEFT", "CROSS", "AHEAD"]), integrity: Object.freeze(["DAY-SAME", "MIRROR", "BLIND"]), verdictRows: Object.freeze(["LEFT", "CROSS"]),
    arm: "plain", lead: "sky", takeoff: true, kinds: D.DAY_THREAT.kinds,
    daySeeds: CD.CPU_DAY.threat.seeds, seeds: range(111, 10), tryoutSeeds: range(121, 5), throwaways: range(106, 5), tryout: Object.freeze({ day: 21, seed: 123 }),
    aheadShift: -60, groups: Object.freeze(["DAY", "RIGHT", "LEFT", "AHEAD"]), labels: Object.freeze(["R", "L", "Lr"]),
    forecasts: Object.freeze({ "DAY-SAME": 0.97, MIRROR: 0.88, BLIND: 0.99, LEFT: 0.85, CROSS: 0.88, AHEAD: 0.40, SUPPORTED: 0.63 }),
    seen: Object.freeze({ pass: range(111, 10), recede: Object.freeze([115, 118]), recedeEdge: Object.freeze([111]) }),      // 17.1: the flights whose far frame sees part of the ball
    seenTryout: Object.freeze({ pass: range(121, 5), recede: Object.freeze([123]), recedeEdge: Object.freeze([]) }),        // 17.1's try-outs
    files: Object.freeze({ run: "brain/flyDay-stage9.json" }),
});
export const REGISTRATION = Object.freeze({ note: BINOCULAR.note, section: BINOCULAR.section, registeredAt: BINOCULAR.registeredAt, rows: BINOCULAR.rows });
if (CD.CPU_DAY.threat.arm !== BINOCULAR.arm || CD.CPU_DAY.threat.lead !== BINOCULAR.lead || CD.CPU_DAY.threat.kind !== "loom")
    throw new Error("flyDayBinocular: the day's threat (flyDayCpuDay.CPU_DAY.threat) is not 17.2's PLAIN LOOM with the sky lead");

/** A flight's name in the file: GROUP/kind/seed/eyes. */
export const keyOf = (f) => `${f.group}/${f.kind}/${f.seed}/${f.eyes}`;

/**
 * 17.2's flights: DAY (each day LOOM with one eye, then both), RIGHT (kind by kind, seed by seed: both eyes, then the right eye alone), LEFT (the same, mirrored: both eyes, then the left eye alone with the
 * right's units), AHEAD (both eyes). The try-out: the day's try-out LOOM 21, and seed 123 for the rest (15 flights; no row reads them).
 */
export function flightsOf(tryout = false) {
    const days = tryout ? [BINOCULAR.tryout.day] : BINOCULAR.daySeeds, seeds = tryout ? [BINOCULAR.tryout.seed] : BINOCULAR.seeds, out = [];
    for (const seed of days) for (const eyes of ["one", "both"]) out.push({ group: "DAY", kind: "loom", seed, eyes });
    for (const kind of BINOCULAR.kinds) for (const seed of seeds) for (const eyes of ["both", "right"]) out.push({ group: "RIGHT", kind, seed, eyes });
    for (const kind of BINOCULAR.kinds) for (const seed of seeds) for (const eyes of ["both", "mirror"]) out.push({ group: "LEFT", kind, seed, eyes });
    for (const seed of seeds) out.push({ group: "AHEAD", kind: "loom", seed, eyes: "both" });
    return Object.freeze(out.map((f) => Object.freeze(f)));
}

/** The flight's path from the fly's first pose P0: { spec, rows, centres, P0, leadFrames }. RIGHT and DAY: threatPath's. LEFT: every row's azimuth negated (the hidden ball's too), the centres placed again.
 *  AHEAD: a LOOM's azimuth plus aheadShift. */
export function pathOf(group, kind, seed, P0 = V.makePose()) {
    if (!BINOCULAR.groups.includes(group)) throw new Error(`flyDayBinocular.pathOf: group ${group} -- DAY, RIGHT, LEFT or AHEAD`);
    if ((group === "DAY" || group === "AHEAD") && kind !== "loom") throw new Error(`flyDayBinocular.pathOf: ${group} flies LOOMs only, not ${kind}`);
    const spec = D.threatSpec(kind, seed);
    if (group === "DAY" || group === "RIGHT") return { spec, ...D.threatPath(spec, P0, BINOCULAR.lead) };
    if (group === "AHEAD") { const s = Object.freeze({ ...spec, az: spec.az + BINOCULAR.aheadShift }); return { spec: s, ...D.threatPath(s, P0, BINOCULAR.lead) }; }
    const p = D.threatPath(spec, P0, BINOCULAR.lead), rows = p.rows.map((row) => ({ ...row, az: -row.az }));
    return { spec, rows, centres: rows.map((row) => V.bodyAt(P0, row.az, row.el, row.dist, D.DAY_THREAT.r).c), P0, leadFrames: p.leadFrames };
}

/** One eye's chain: { name, eye, cpu, map }. "R": the generic right eye; "L": its mirror image. */
export function chainOf(name) {
    const eye = name === "R" ? F.makeEye() : name === "L" ? F.mirrorEye(F.makeEye()) : null;
    if (!eye) throw new Error(`flyDayBinocular.chainOf: ${name} -- R or L`);
    return Object.freeze({ name, eye, cpu: Cpu.makeCpuEye(eye), map: B.makeFrameMap(eye, "mosaic") });
}
/** A side: a chain, its units ({ x, y } in its frame) and a label (R, L or Lr). */
export function sideOf(label, chain, units) {
    if (!BINOCULAR.labels.includes(label)) throw new Error(`flyDayBinocular.sideOf: label ${label} -- R, L or Lr`);
    if (!chain || !chain.cpu || typeof chain.cpu.view !== "function" || !chain.map) throw new Error("flyDayBinocular.sideOf: chain -- chainOf's");
    if (!Array.isArray(units) || !units.length) throw new Error("flyDayBinocular.sideOf: units -- the LPLC2 units' { x, y }, at least one");
    const want = label === "R" ? "R" : "L";   // R on the right eye; L and Lr (the right's units, for MIRROR) on the left
    if (chain.name !== want) throw new Error(`flyDayBinocular.sideOf: label ${label} goes on the ${want} eye, not the ${chain.name}`);
    return Object.freeze({ label, chain, units: units.map((u) => ({ x: u.x, y: u.y })), nUnits: units.length });
}

/** The pixels of a frame's data that differ from the sky frame's (NaN equal to NaN). */
export function changedOf(data, sky) {
    let n = 0;
    for (let p = 0; p < data.length; p++) { const a = data[p], b = sky[p]; if (a !== b && !(a !== a && b !== b)) n++; }
    return n;
}

const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len3 = (a) => Math.hypot(a[0], a[1], a[2]);

/**
 * One flight with one side or two (17.2): { frames, leadFrames, takeoffFrame, takeoffBy, theta, sides: [{ label, nAct, changed, spikes, firstSpikeFrame }] }.
 * path: pathOf's. sides: sideOf's, run in that order on each frame. onFrame(k, { P, scene, values: [one Float64Array a side] }) sees each frame before the fly moves.
 */
export async function runThreat2({ path, sides, takeoff = BINOCULAR.takeoff, onFrame = null, w = B.FRAME.w, h = B.FRAME.h } = {}) {
    if (!path || !Array.isArray(path.rows) || !Array.isArray(path.centres) || path.rows.length !== path.centres.length || !path.P0) throw new Error("flyDayBinocular.runThreat2: path -- pathOf's");
    if (!Array.isArray(sides) || sides.length < 1 || sides.length > 2) throw new Error("flyDayBinocular.runThreat2: sides -- one or two of sideOf's");
    if (sides.length === 2 && (sides[0].chain === sides[1].chain || sides[0].label === sides[1].label)) throw new Error("flyDayBinocular.runThreat2: two sides on one chain or one label");
    if (typeof takeoff !== "boolean") throw new Error("flyDayBinocular.runThreat2: takeoff -- true or false");
    const r = D.DAY_THREAT.r, dtS = D.DAY_THREAT.step;
    const S = sides.map((s) => ({ s, scale: (w * h) / s.nUnits, model: createFastModel({ w, h, units: s.units }), gf: D.createGfOnline(), sky: null, nAct: [], changed: [], firstSpikeFrame: null }));
    let P = path.P0, vel = null, takeoffFrame = null, takeoffBy = null;
    const theta = [];
    for (let k = 0; k < path.rows.length; k++) {
        const c = path.centres[k], scene = D.worldScene(c), spiked = [], vals = [];
        for (const x of S) {
            const v = x.s.chain.cpu.view(scene, P).values, img = B.eyeFrame(x.s.chain.map, v), st = x.model.step(img), g = x.gf.step(st.nAct * x.scale);
            if (k === 0) x.sky = Float32Array.from(img.data);
            x.nAct.push(st.nAct); x.changed.push(changedOf(img.data, x.sky)); vals.push(v);
            if (g.spiked) { spiked.push(x.s.label); if (x.firstSpikeFrame === null) x.firstSpikeFrame = k; }
        }
        theta.push(B.ballAngleDeg(r, len3(sub3(c, P.eye))));
        if (takeoff && spiked.length && takeoffFrame === null) { takeoffFrame = k; takeoffBy = spiked; vel = D.takeoffVelocity(P.eye, c); }
        if (onFrame) await onFrame(k, { P, scene, values: vals });
        if (vel) P = V.makePose({ eye: [P.eye[0] + vel[0] * dtS, P.eye[1] + vel[1] * dtS, P.eye[2] + vel[2] * dtS] });
    }
    return { frames: path.rows.length, leadFrames: path.leadFrames, takeoffFrame, takeoffBy, theta,
        sides: S.map((x) => ({ label: x.s.label, nAct: x.nAct, changed: x.changed, spikes: x.gf.spikes.slice(), firstSpikeFrame: x.firstSpikeFrame })) };
}

/** The day's one-eyed flight (17.2's DAY, one eye): flyDayCpuDay.dayThreat on the right chain, its CPU eye's values only watched, in runThreat2's record (theta is not kept: null). */
export async function dayThreatSeen(seed, side) {
    if (!side || side.label !== "R") throw new Error("flyDayBinocular.dayThreatSeen: side -- the R side");
    const { cpu, map, eye } = side.chain, changed = [];
    let sky = null;
    const watched = { view: (scene, P) => { const out = cpu.view(scene, P), d = B.eyeFrame(map, out.values).data; if (sky === null) sky = Float32Array.from(d); changed.push(changedOf(d, sky)); return out; } };
    const t = await CD.dayThreat(seed, { takeoff: BINOCULAR.takeoff, eye, units: side.units, map, cpu: watched });
    return { frames: t.frames, leadFrames: t.leadFrames, takeoffFrame: t.takeoffFrame, takeoffBy: t.takeoffFrame === null ? null : ["R"], theta: null,
        sides: [{ label: "R", nAct: t.nAct.slice(), changed, spikes: t.spikes.slice(), firstSpikeFrame: t.firstSpikeFrame }] };
}

// ---- the rows (17.3) ----------------------------------------------------------------------------------------------------------------------------------

const sideIn = (f, label) => (f && Array.isArray(f.sides) ? f.sides.find((s) => s.label === label) || null : null);
const sameList = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => Object.is(x, b[i]));
/** A finder over a run's flights: find(group, kind, seed, eyes) -> the flight or null. */
export function finderOf(flights) {
    const m = new Map(); for (const f of flights) m.set(keyOf(f), f);
    return (group, kind, seed, eyes) => m.get(keyOf({ group, kind, seed, eyes })) || null;
}
/** DAY-SAME: on each day LOOM, both eyes' R side against one eye's (N_act at every frame, the spikes, the takeoff frame), and the L fiber silent. { held, per: [{ seed, held, nAct, spikes, takeoff, leftSilent }] }. */
export function daySameRow(flights, seeds = BINOCULAR.daySeeds) {
    const find = finderOf(flights), per = seeds.map((seed) => {
        const one = find("DAY", "loom", seed, "one"), both = find("DAY", "loom", seed, "both"), a = sideIn(one, "R"), b = sideIn(both, "R"), l = sideIn(both, "L");
        const nAct = !!(a && b) && sameList(a.nAct, b.nAct), spikes = !!(a && b) && sameList(a.spikes, b.spikes), takeoff = !!(one && both) && one.takeoffFrame === both.takeoffFrame, leftSilent = !!l && l.spikes.length === 0;
        return { seed, held: nAct && spikes && takeoff && leftSilent, nAct, spikes, takeoff, leftSilent };
    });
    return { held: per.length > 0 && per.every((x) => x.held), per };
}
/** MIRROR: the left eye alone with the right's units on each LEFT flight against the right eye alone on its RIGHT flight. { held, per: [{ kind, seed, held, nAct, spikes, takeoff }] }. */
export function mirrorRow(flights, seeds = BINOCULAR.seeds) {
    const find = finderOf(flights), per = [];
    for (const kind of BINOCULAR.kinds) for (const seed of seeds) {
        const r = find("RIGHT", kind, seed, "right"), m = find("LEFT", kind, seed, "mirror"), a = sideIn(r, "R"), b = sideIn(m, "Lr");
        const nAct = !!(a && b) && sameList(a.nAct, b.nAct), spikes = !!(a && b) && sameList(a.spikes, b.spikes), takeoff = !!(r && m) && r.takeoffFrame === m.takeoffFrame;
        per.push({ kind, seed, held: nAct && spikes && takeoff, nAct, spikes, takeoff });
    }
    return { held: per.length > 0 && per.every((x) => x.held), per };
}
/** BLIND: every side of every flight whose frame equals its sky frame on every frame has N_act 0 on every frame and no spike. { held, sides (how many were blind), miss: [names] }. */
export function blindRow(flights) {
    let sides = 0; const miss = [];
    for (const f of flights) for (const s of f.sides || []) {
        if (!Array.isArray(s.changed) || s.changed.length !== f.frames || !s.changed.every((c) => c === 0)) continue;
        sides++;
        if (!(s.nAct.every((n) => n === 0) && s.spikes.length === 0)) miss.push(`${keyOf(f)}:${s.label}`);
    }
    return { held: miss.length === 0, sides, miss };
}
/** LEFT: each LEFT LOOM with both eyes takes off, on a frame on which the L fiber spiked. { held, per: [{ seed, held, takeoffFrame, takeoffBy, beforeLast }] }. */
export function leftRow(flights, seeds = BINOCULAR.seeds) {
    const find = finderOf(flights), per = seeds.map((seed) => {
        const f = find("LEFT", "loom", seed, "both"), off = !!f && f.takeoffFrame !== null, byL = off && Array.isArray(f.takeoffBy) && f.takeoffBy.includes("L");
        return { seed, held: off && byL, takeoffFrame: f ? f.takeoffFrame : null, takeoffBy: f ? f.takeoffBy : null, beforeLast: off && f.takeoffFrame < f.frames - 1 };
    });
    return { held: per.length > 0 && per.every((x) => x.held), per };
}
/** CROSS: the far fiber silent on the other side's flights with both eyes (L on RIGHT, R on LEFT). { held, per: [{ group, kind, seed, held, spikes, seenFrames, nActSeen }] }. */
export function crossRow(flights, seeds = BINOCULAR.seeds) {
    const find = finderOf(flights), per = [];
    for (const [group, far] of [["RIGHT", "L"], ["LEFT", "R"]]) for (const kind of BINOCULAR.kinds) for (const seed of seeds) {
        const f = find(group, kind, seed, "both"), s = sideIn(f, far), seen = s ? s.changed.map((c, k) => (c > 0 ? k : -1)).filter((k) => k >= 0) : [];
        per.push({ group, kind, seed, held: !!s && s.spikes.length === 0, spikes: s ? s.spikes.length : null, seenFrames: seen, nActSeen: s ? Math.max(0, ...seen.map((k) => s.nAct[k])) : null });
    }
    return { held: per.length > 0 && per.every((x) => x.held), per };
}
/** AHEAD: each AHEAD LOOM with both eyes takes off. { held, per: [{ seed, held, takeoffFrame, takeoffBy, first: { R, L } }] }. */
export function aheadRow(flights, seeds = BINOCULAR.seeds) {
    const find = finderOf(flights), per = seeds.map((seed) => {
        const f = find("AHEAD", "loom", seed, "both"), r = sideIn(f, "R"), l = sideIn(f, "L");
        return { seed, held: !!f && f.takeoffFrame !== null, takeoffFrame: f ? f.takeoffFrame : null, takeoffBy: f ? f.takeoffBy : null, first: { R: r ? r.firstSpikeFrame : null, L: l ? l.firstSpikeFrame : null } };
    });
    return { held: per.length > 0 && per.every((x) => x.held), per };
}
/** 17.3's verdict: an integrity row missed: NOT WEIGHED; else SUPPORTED iff LEFT and CROSS hold. AHEAD is scored on its own. */
export function verdictOf({ daySame, mirror, blind, left, cross }) {
    if (!daySame || !mirror || !blind) return "NOT WEIGHED";
    return left && cross ? "SUPPORTED" : "NOT SUPPORTED";
}
