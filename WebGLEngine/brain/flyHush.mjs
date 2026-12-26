// WebGLEngine/brain/flyHush.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyHush-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 16 (committed at b4c320f3b, before this file existed).
//
// A LOOMING CELL THAT HOLDS BACK WHERE THINGS HAVE JUST BRIGHTENED. When a dark predator goes, the patch it covered brightens, and for a quarter of a second the detector counts every ripple, drop or leaf in that patch for many times what it should: the fly
// startles at a predator that is leaving. HUSH is brain/flyBothEyes.mjs's SURE with a bar of its own for each cell, one thousandth of how much has just brightened in its four arms. It only takes cells away, and what comes dark is not touched by it.
// The real cells answer dark looming strongly, bright looming slightly and a dark thing that leaves not at all (Klapoetke et al. 2017, doi 10.1038/nature24626). That they do it like this is not known: the device and its number are this repo's, chosen on practice flights.
// Then the flights that ask if it works, and what it costs. Pure: no node import, no DOM.
"use strict";
import * as M from "./flyEmdLplc2Gf.mjs";
import * as B from "./flyEyeToFrame.mjs";
import * as V from "./flyEngineView.mjs";
import * as W from "./flyWide.mjs";
import { boxCorners, boxAt } from "./flyModelFast.mjs";
import { flightRows } from "./flyRain.mjs";
import { cloudScene, CLOUD_RUNS } from "./flyClouds.mjs";
import { createArmModel, CALM_RUNS } from "./flyCalm.mjs";
import { spikeFrames } from "./flySway.mjs";
import { SURE_RULES, EYES_RUNS, createLateLevel, eyesScene, eyesValues, settled, firstOfBoth } from "./flyBothEyes.mjs";

/** The rules of section 16.1: SURE, and SURE with `hush`, the share of a cell's own brightening that its signal must pass. */
export const HUSH_RULES = Object.freeze({ SURE: SURE_RULES.SURE, HUSH: Object.freeze({ ...SURE_RULES.SURE, hush: 0.001 }) });

/**
 * How much has just brightened in front of each looming cell: step(frame) -> one number a cell (REUSED). Of what the detector's first filter holds at a pixel (its high-pass, PARAMS.tauHP), the part above zero, squared, added up over the pixels of the cell's four arms:
 * grey levels squared, as the arms' own signals are, which are sums of products of two such numbers. The first frame gives 0, as in the detector.
 */
export function createBright({ w = B.FRAME.w, h = B.FRAME.h, units }) {
    const P = M.PARAMS, keep = P.tauHP / (P.tauHP + P.step), W1 = w + 1, c = boxCorners(w, h, units.map((u) => u.x), units.map((u) => u.y), P.rfSide), held = new Float64Array(w * h), was = new Float64Array(w * h), sum = new Float64Array(W1 * (h + 1)), out = new Float64Array(units.length); let seen = false;
    return { units, step(frame) {
        const d = frame.data; if (frame.w !== w || frame.h !== h) throw new Error(`createBright: the frame is ${frame.w} x ${frame.h}, the cells' ${w} x ${h}`);
        for (let y = 0, i = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++, i++) { const v = d[i] * P.lumScale; if (seen) held[i] = keep * (held[i] + v - was[i]); was[i] = v; if (held[i] > 0) row += held[i] * held[i]; const j = (y + 1) * W1 + x + 1; sum[j] = sum[j - W1] + row; } }
        seen = true; for (let k = 0; k < out.length; k++) { let s = 0; for (let a = 0; a < 16; a += 4) s += boxAt(sum, c, 16 * k + a); out[k] = s; } return out;
    } };
}
/** flyBothEyes's countSure with each cell's own bar: a cell counts past the level and past `hush` times its brightening, one cell alone only past `alone` times both. { n, top (the strongest signal, hushed or not) }; `active`, if given, gets each cell's 0 or 1. */
export function countHushed(weakest, bright, at, { alone = 1, hush = 0 } = {}, active = null) {
    let n = 0, top = 0, sure = false; for (let k = 0; k < weakest.length; k++) { const x = weakest[k], bar = Math.max(at, hush * bright[k]), on = x > bar; if (x > top) top = x; if (on) { n++; sure = x > alone * bar; } if (active) active[k] = on ? 1 : 0; }
    if (n === 1 && !sure) { n = 0; if (active) active.fill(0); } return { n, top };
}
/** The looming model under HUSH, in createSureModel's shape: step(frame) -> { nAct, active, level }. `level`: a createLateLevel to go on with; it follows the strongest signal, hushed or not, so it is SURE's own. */
export function createHushModel({ w = B.FRAME.w, h = B.FRAME.h, units, rule = HUSH_RULES.HUSH, level = createLateLevel(rule) }) {
    const m = createArmModel({ w, h, units }), b = createBright({ w, h, units: m.units }), active = new Uint8Array(m.units.length); return { units: m.units, step(frame) { const { weakest } = m.step(frame), at = level.at(), { n, top } = countHushed(weakest, b.step(frame), at, rule, active); level.saw(top); return { nAct: n, active, level: at }; } };
}

// ---- the flights ------------------------------------------------------------------------------------------------------------------------------------------------

const from = (a, n) => Object.freeze(Array.from({ length: n }, (_, i) => a + i));
export const HUSH_RUNS = Object.freeze({ ...EYES_RUNS, seeds: from(901, 10), many: from(901, 20), few: from(901, 5), two: from(901, 2), ways: Object.freeze(EYES_RUNS.ways.filter((az) => az !== 180)), rain: 50, rainWind: 4, gaps: Object.freeze([25, 40]), sunAt: 190, light: 0.5 });
export const HUSH_BOUNDS = Object.freeze({ sureAtLeast: 6, leaveAtMost: 1, stillAtMost: 1, comeAtLeast: 88, comeFewer: 1, sameAtLeast: 0.9, late: 2, againAtLeast: 8, sunAtLeast: 5, lightLeast: 2, lightMost: 10 });
/** The registered flights of section 16.3, in order: 239. */
export function hushJobs(q = HUSH_RUNS) {
    const [low, high] = q.winds, each = (set, job, seeds = q.seeds) => seeds.map((seed) => ({ set, ...job, seed })), gone = (set, job, seeds) => ["recede", "vanish"].flatMap((kind) => each(set, { ...job, kind }, seeds));
    const tree = { scene: "tree", on: "ground", net: true }, come = { ...tree, kind: "loom", el: 0 }, water = { scene: "pond", cover: 0.5, on: "ground" }, perch = { ...water, on: "branch", U: low }, sun = { scene: "shadow", on: "ground", cover: 0, show: "BOTH", kind: "loom" }, round = (set, job) => q.ways.flatMap((az) => each(set, { ...sun, el: 0, az, ...job }, q.two));
    return [...gone("LEAVE", { ...water, U: high }, q.many), ...gone("LEAVE LEFT", { ...water, U: high, az: q.left }, q.few), ...gone("LEAVE RAIN", { ...water, U: q.rainWind, R: q.rain }, q.few), ...gone("LEAVE SHADE", { ...tree, U: low, el: 0 }), ...gone("LEAVE PERCH", perch),
        ...["ground", "branch"].flatMap((on) => each("STILL", { ...tree, on, kind: "alone", U: high }, q.few)), ...each("SHADE", { ...come, U: low }), ...each("SHADE LEFT", { ...come, U: low, az: q.left }), ...each("SHADE GUSTY", { ...come, U: high }), ...q.dives.flatMap((el) => each("DIVE", { ...sun, el }, q.few)),
        ...["PERCH LOOM", "FAST"].flatMap((set, i) => each(set, { ...perch, speed: q.speeds[i] }, q.few)), ...each("BELOW", { scene: "below", cover: 0.5, on: "branch", U: 0, speed: q.speeds[0] }, q.few), ...each("PALE", { scene: "pale", on: "ground", R: 10, pale: q.pale }), ...round("AROUND", {}),
        ...q.gaps.flatMap((gap) => each("AGAIN", { ...water, U: high, kind: "vanish", gap }, q.few)), ...each("SUN OUT", { scene: "cloud", on: "ground", cover: 0.5, U: high, kind: "loom", edge: "rise" }, q.few), ...round("LIGHT", { light: q.light })];
}
/** The sets in which the predator goes, and those in which a dark one comes. */
export const GOING = Object.freeze(["LEAVE", "LEAVE LEFT", "LEAVE RAIN", "LEAVE SHADE", "LEAVE PERCH"]), COMING = Object.freeze(["SHADE", "SHADE LEFT", "SHADE GUSTY", "DIVE", "PERCH LOOM", "FAST", "BELOW", "PALE", "AROUND"]);
/** A scene as it is, with a predator on other rows: seen from where the eye is, so on the branch it goes with the seat. The world goes on for as long as the rows do. */
const withRows = (A, rows) => ({ ...A, rows, at(k) { const a = A.at(k), r = rows[k]; return { ...a, ball: r ? V.bodyAt({ ...A.rest, eye: a.P.eye }, r.az, r.el, r.dist, B.STIM.r) : null }; } });
/** A flight's scene where it has one, in the shape flyWide's sceneValues takes. */
export function hushScene(P0, job, q = HUSH_RUNS) {
    if (job.set === "SUN OUT") return cloudScene(P0, job, { ...CLOUD_RUNS, loomEdge: q.sunAt }); const A = eyesScene(P0, job); if (job.scene !== "pond" || job.speed) return A;
    const rows = flightRows(job.kind).map((r) => r && { ...r, az: job.az ?? r.az }); return withRows(A, job.gap ? [...rows.slice(0, CALM_RUNS.settle), ...flightRows("loom").slice(-job.gap)] : rows);
}
/** A flight through both eyes: { rows, values }. A light predator is the dark one turned over: what it takes from a lens at a moment, `light` times that is added then. */
export function hushValues(kit, job) {
    if (job.scene === "pale") return eyesValues(kit, job); const A = hushScene(kit.P, job), values = W.sceneValues(kit, A); if (!job.light) return { rows: A.rows, values };
    const bare = W.sceneValues(kit, { ...A, at: (k) => ({ ...A.at(k), ball: null, shade: null }) }); return { rows: A.rows, values: values.map((v, k) => v.map((x, c) => Math.min(1, Math.max(0, bare[k][c] + job.light * (bare[k][c] - x))))) };
}
/** Cell values read on one screen by each rule: flyBothEyes's readSure, each cell with its own bar. */
export function readHush(screen, values, rules = HUSH_RULES) {
    const m = createArmModel(screen), b = createBright(screen), names = Object.keys(rules), L = names.map((n) => createLateLevel(rules[n])), nAct = names.map(() => []), scale = (B.FRAME.w * B.FRAME.h) / screen.units.length;
    for (const v of values) { const f = B.eyeFrame(screen.map, v), { weakest } = m.step(f), bright = b.step(f); L.forEach((l, i) => { const { n, top } = countHushed(weakest, bright, l.at(), rules[names[i]]); nAct[i].push(n); l.saw(top); }); } return Object.fromEntries(names.map((n, i) => [n, { nAct: nAct[i], spikes: M.gfSimulate(nAct[i].map((x) => x * scale)).spikes }]));
}
/** The frame a spike counts from: where the second predator starts, else as in section 15.3. */
export const countsFrom = (job) => (job.gap ? CALM_RUNS.settle : settled(job));
/** A flight's line in the record, in flyBothEyes's shape: { ...job, n, from, screens: { RIGHT, LEFT: { SURE, HUSH: { at, wide } } } }. */
export function runHush(kit, screens, job) {
    const { rows, values } = hushValues(kit, job), width = (k) => { const r = rows[Math.min(k, rows.length - 1)]; return r ? Math.round(10 * r.theta) / 10 : null; }, line = (s) => Object.fromEntries(Object.entries(readHush(s, values)).map(([rule, x]) => { const at = spikeFrames(x.spikes); return [rule, { at, wide: at.map(width) }]; }));
    return { ...job, n: rows.length, from: countsFrom(job), screens: Object.fromEntries(Object.entries(screens).map(([name, s]) => [name, line(s)])) };
}
/** Section 16.4, H1 to H11: { id: { held (null when a set is not whole), said } }. */
export function scoreHush(rows, q = HUSH_RUNS, b = HUSH_BOUNDS) {
    const all = hushJobs(q), out = {}, of = (...sets) => rows.filter((r) => sets.includes(r.set)), whole = (...sets) => all.filter((j) => sets.includes(j.set)).length, bad = (a, rule) => a.filter((r) => firstOfBoth(r, rule).at !== null).length, timely = (a, rule) => a.filter((r) => firstOfBoth(r, rule).inTime).length;
    const put = (id, sets, f, held, what) => { const a = of(...sets), s = f(a, "SURE"), h = f(a, "HUSH"); out[id] = a.length === whole(...sets) ? { held: held(h, s), said: `${what}: SURE ${s}, HUSH ${h} of ${a.length}` } : { held: null, said: "NOT READ" }; }, few = (h) => h <= b.leaveAtMost;
    put("H1", ["LEAVE"], bad, (h, s) => s >= b.sureAtLeast, "leaving or gone over the pond, SURE's false alarms"); put("H2", ["LEAVE"], bad, few, "leaving or gone over the pond, false"); put("H3", ["LEAVE SHADE"], bad, few, "the same in the birch's shade, false"); put("H4", ["LEAVE PERCH"], bad, few, "the same beside the perched fly, false"); put("H5", ["LEAVE LEFT", "LEAVE RAIN"], bad, few, "the same from the left and in heavy rain, false");
    put("H6", ["STILL"], bad, (h, s) => h <= s && h <= b.stillAtMost, "nothing comes, false"); put("H7", COMING, timely, (h, s) => h >= b.comeAtLeast && s - h <= b.comeFewer, "a dark one comes, in time");
    const pairs = of(...COMING).map((r) => ["SURE", "HUSH"].map((rule) => firstOfBoth(r, rule))).filter((p) => p.every((x) => x.inTime)).map(([s, h]) => h.at - s.at), same = pairs.filter((d) => d === 0).length, most = Math.max(...pairs);
    out.H8 = of(...COMING).length === whole(...COMING) ? { held: pairs.length > 0 && same >= b.sameAtLeast * pairs.length && most <= b.late, said: `a dark one comes, ${pairs.length} pairs: HUSH's first spike in the same frame in ${same}, ${most} later at most` } : { held: null, said: "NOT READ" };
    put("H9", ["AGAIN"], timely, (h) => h >= b.againAtLeast, "a second one as the first vanishes, in time"); put("H10", ["SUN OUT"], timely, (h) => h >= b.sunAtLeast, "one comes as the sun comes out, in time"); put("H11", ["LIGHT"], timely, (h, s) => s - h >= b.lightLeast && s - h <= b.lightMost, "a light one comes, in time"); return out;
}
