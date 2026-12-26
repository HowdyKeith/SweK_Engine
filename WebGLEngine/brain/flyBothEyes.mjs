// WebGLEngine/brain/flyBothEyes.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyBothEyes-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 15 (committed at 225254d9f, before this file existed).
//
// A SURER RULE, AND A LEFT EYE. CALM (brain/flyCalm.mjs) gets used to the predator itself: its level climbs as fast as the signal it is held against. SURE holds a signal against what the eye was used to 50 ms ago, and lets one cell alone count only at three times that.
// And the fly gets its other eye: the right one's lenses mirrored, the left side's own measured LPLC2 cells, a level of its own, and the Giant Fiber of its own side, as the male CNS wiring has it (no LPLC2 cell reaches the one across). An escape is a spike in either.
// Then the flights that ask if this mends the misses in the birch's shade and sees what comes from the left. Pure: no node import, no DOM.
"use strict";
import * as M from "./flyEmdLplc2Gf.mjs";
import * as B from "./flyEyeToFrame.mjs";
import * as F from "./flyEyeView.mjs";
import * as W from "./flyWide.mjs";
import { evenJobs, measuredCells, makeEvenScreen, BROAD, EVEN_RUNS } from "./flyEven.mjs";
import { pageEye } from "./flyTallEye.mjs";
import { netScene } from "./flyTreeShade.mjs";
import { createArmModel, createLevel, paleValues, RULES, CALM_RUNS } from "./flyCalm.mjs";
import { stormValues, STORMS } from "./flyStorm.mjs";
import { spikeFrames } from "./flySway.mjs";

/** The rules of section 15.1, CALM and what is added to it: `late`, how many frames old the level is that a signal is held against, and `alone`, how many times the level one cell alone must pass. */
export const SURE_RULES = Object.freeze({ CALM: RULES.CALM, LATE: Object.freeze({ ...RULES.CALM, late: 5 }), SURE: Object.freeze({ ...RULES.CALM, late: 5, alone: 3 }) });

/** flyCalm's level as it was a little while ago: at() is the level `late` frames back (1: createLevel's own; before there are that many, the resting level); saw(top) takes this frame's strongest weakest-arm. */
export function createLateLevel({ late = 1, alone, ...rule }, dt = M.PARAMS.step) {
    if (!Number.isInteger(late) || late < 1) throw new Error(`createLateLevel: late ${late} -- a whole number of frames, at least 1`); const now = createLevel(rule, dt), was = Array(late).fill(now.at());
    return { at: () => was[0], saw(top) { now.saw(top); was.push(now.at()); was.shift(); } };
}
/** How many cells count at a level: those past it, but none if there is only one and it does not pass `alone` times the level. { n, top (the strongest, 0 at least) }; `active`, if given, gets each cell's 0 or 1. */
export function countSure(weakest, at, alone = 1, active = null) {
    let n = 0, top = 0; for (const x of weakest) { if (x > top) top = x; if (x > at) n++; } if (n === 1 && !(top > alone * at)) n = 0; if (active) for (let k = 0; k < active.length; k++) active[k] = n && weakest[k] > at ? 1 : 0; return { n, top };
}
/** The looming model under such a rule, in createCalmModel's shape: step(frame) -> { nAct, active, level }. `level`: a createLateLevel to go on with. */
export function createSureModel({ w = B.FRAME.w, h = B.FRAME.h, units, rule = SURE_RULES.SURE, level = createLateLevel(rule) }) {
    const m = createArmModel({ w, h, units }), active = new Uint8Array(m.units.length); return { units: m.units, step(frame) { const { weakest } = m.step(frame), at = level.at(), { n, top } = countSure(weakest, at, rule.alone, active); level.saw(top); return { nAct: n, active, level: at }; } };
}

/** An eye and its mirror image as one, for one drawing of the world: the first eye's lenses, then the other side's in the same order. */
export function bothEyes(eye) {
    const dirs = new Float64Array(6 * eye.n); dirs.set(eye.dirs); for (let c = 0; c < eye.n; c++) { const { az, el } = F.azelOf(eye.dirs.subarray(3 * c, 3 * c + 3)); dirs.set(F.dirOf(-az, el), 3 * (eye.n + c)); } return { ...eye, n: 2 * eye.n, dirs };
}
/** The left LPLC2 cells of the calibration as a right eye would have them: their measured places with left and right swapped. */
export const mirroredCells = (cal) => measuredCells({ cells: ((cal && cal.cells) || []).filter((c) => c.side === "L").map((c) => ({ ...c, side: "R", az: -c.az })) });
/** The screens of the two eyes, both reading the values of bothEyes(eye): { RIGHT (flyTallEye's TALL), LEFT }. LEFT is drawn in the mirror, the fly's front on the same side as RIGHT's. */
export function eyeScreens(eye, cal) {
    const one = (cells, off) => { const s = makeEvenScreen(eye, cells, BROAD.degPerPixel); return { ...s, map: { ...s.map, n: 2 * eye.n, idx: s.map.idx.map((c) => (c < 0 ? -1 : c + off)) } }; }; return { RIGHT: one(measuredCells(cal), 0), LEFT: one(mirroredCells(cal), eye.n) };
}
/** What rain-garden.html needs: { eye (both, for one drawing), map (the model's own flat screen for the right eye), wide (RIGHT), left (LEFT) }. */
export function pageEyes(cal) { const { eye, map } = pageEye(cal), { RIGHT, LEFT } = eyeScreens(eye, cal); return { eye: bothEyes(eye), map, wide: RIGHT, left: LEFT }; }

// ---- the flights ------------------------------------------------------------------------------------------------------------------------------------------------

const from = (a, n) => Object.freeze(Array.from({ length: n }, (_, i) => a + i));
export const EYES_RUNS = Object.freeze({ ...EVEN_RUNS, seeds: from(881, 10), shadeSeeds: from(881, 20), roundSeeds: from(881, 3), dives: Object.freeze([45, 75, 90]), ways: Object.freeze(Array.from({ length: 12 }, (_, i) => 30 * i - 150)), left: -60, winds: Object.freeze([5, 10, 15]), speeds: Object.freeze([30, 60]), pale: 0.1, stills: Object.freeze([["NET", 120], ["PERCH LOOM", 190]]) });
export const EYES_BOUNDS = Object.freeze({ shadeAtLeast: 18, shadeMore: 3, leftAtLeast: 18, gustyAtLeast: 7, underAtMost: 3, quietAtMost: 2, leaveFewer: 1, passAtMost: 3, steepAtLeast: 18, topAtLeast: 8, roundAtLeast: 30, perchAtLeast: 18, paleAtLeast: 9, late: 2, mean: 1, most: 8 });
/** The registered flights of section 15.3, in order: 286. */
export function eyesJobs(q = EYES_RUNS) {
    const [low, high] = q.winds, tree = { scene: "tree", on: "ground", net: true }, sun = { scene: "shadow", on: "ground", cover: 0, show: "BOTH" }, pond = { scene: "pond", cover: 0.5, on: "branch", U: low }, each = (set, job, seeds = q.seeds) => seeds.map((seed) => ({ set, ...job, seed })), was = evenJobs(q), come = { ...tree, kind: "loom", el: 0 };
    return [...each("SHADE", { ...come, U: low }, q.shadeSeeds), ...each("SHADE LEFT", { ...come, U: low, az: q.left }, q.shadeSeeds), ...each("SHADE GUSTY", { ...come, U: high }), ...each("NET", { ...tree, kind: "alone", U: high }), ...q.winds.flatMap((U) => each("PERCH", { ...tree, on: "branch", U })),
        ...was.filter((j) => (j.set === "QUIET" && j.on !== "branch") || ["LEAVE", "PASS", "UP", "DIVE"].includes(j.set)), ...["PERCH LOOM", "FAST"].flatMap((set, i) => each(set, { ...pond, speed: q.speeds[i] })), ...each("PALE", { scene: "pale", on: "ground", R: 10, pale: q.pale }), ...q.ways.flatMap((az) => each("AROUND", { ...sun, kind: "loom", el: 0, az }, q.roundSeeds))];
}
/** A flight's scene where it has one: the tree's (section 11's, every shadow drawn) or flyWide's. */
export const eyesScene = (P0, job) => (job.scene === "tree" ? netScene(P0, job) : W.wideScene(P0, job));
/** A flight through both eyes: { rows, values }. */
export function eyesValues(kit, job) {
    if (job.scene === "pale") return paleValues(kit, job); if (job.scene === "dusk") return stormValues(kit, { kind: "alone", R: 0, seed: job.seed, storm: STORMS.dusk }); const A = eyesScene(kit.P, job); return { rows: A.rows, values: W.sceneValues(kit, A) };
}
/** Cell values read on one screen by each rule: { name: { nAct, spikes (s) } }. A cell counts for its Giant Fiber as in flyWide's readScreen. */
export function readSure(screen, values, rules = SURE_RULES) {
    const m = createArmModel(screen), names = Object.keys(rules), L = names.map((n) => createLateLevel(rules[n])), nAct = names.map(() => []), scale = (B.FRAME.w * B.FRAME.h) / screen.units.length;
    for (const v of values) { const { weakest } = m.step(B.eyeFrame(screen.map, v)); L.forEach((l, i) => { const { n, top } = countSure(weakest, l.at(), rules[names[i]].alone); nAct[i].push(n); l.saw(top); }); } return Object.fromEntries(names.map((n, i) => [n, { nAct: nAct[i], spikes: M.gfSimulate(nAct[i].map((x) => x * scale)).spikes }]));
}
/** The frame a spike counts from: the first half second does not where there is a tree. */
export const settled = (job) => (job.scene === "tree" || job.on === "branch" ? CALM_RUNS.settle : 0);
/** A flight's line in the record, in flyWide's lineOf's shape: { ...job, n, from, screens: { RIGHT, LEFT: { rule: { at, wide } } } }. */
export function runEyes(kit, screens, job) {
    const { rows, values } = eyesValues(kit, job), width = (k) => { const r = rows[Math.min(k, rows.length - 1)]; return r ? Math.round(10 * r.theta) / 10 : null; }, read = (s) => Object.fromEntries(Object.entries(readSure(s, values)).map(([rule, x]) => { const at = spikeFrames(x.spikes); return [rule, { at, wide: at.map(width) }]; }));
    return { ...job, n: rows.length, from: settled(job), screens: Object.fromEntries(Object.entries(screens).map(([name, s]) => [name, read(s)])) };
}
/** The first counted spike of a flight in either Giant Fiber: { at (null: none), inTime, eye }. */
export function firstOfBoth(r, rule = "SURE") { const all = Object.keys(r.screens).map((eye) => ({ ...W.firstSpike(r, eye, rule), eye })).filter((x) => x.at !== null).sort((a, b) => a.at - b.at); return all[0] || { at: null, inTime: false, eye: null }; }
/** Section 15.4, A1 to A16: { id: { held (null when a set is not whole), said } }. `extra`: { card: { still: [{ what, mean, most }] } } or null. */
export function scoreEyes(rows, extra = null, q = EYES_RUNS, b = EYES_BOUNDS) {
    const n = q.seeds.length, m = q.shadeSeeds.length, of = (...sets) => rows.filter((r) => sets.includes(r.set)), out = {}, unread = { held: null, said: "NOT READ" }, eyes = { RIGHT: (r, rule) => W.firstSpike(r, "RIGHT", rule), LEFT: (r, rule) => W.firstSpike(r, "LEFT", rule), BOTH: firstOfBoth };
    const timely = (a, eye, rule = "SURE") => a.filter((r) => eyes[eye](r, rule).inTime).length, any = (a, eye, rule = "SURE") => a.filter((r) => eyes[eye](r, rule).at !== null).length, by = (f, a, eye) => Object.keys(SURE_RULES).map((rule) => `${rule} ${f(a, eye, rule)}`).join(", ");
    const put = (id, a, full, eye, f, held, what) => { out[id] = a.length === full ? { held: held(f(a, eye), f(a, eye, "CALM")), said: `${what}: ${by(f, a, eye)} of ${full}` } : unread; };
    put("A1", of("SHADE"), m, "RIGHT", timely, (x) => x >= b.shadeAtLeast, "level under the birch, the right eye, in time"); put("A2", of("SHADE"), m, "RIGHT", timely, (x, c) => x - c >= b.shadeMore, "the same against CALM"); put("A3", of("SHADE LEFT"), m, "LEFT", timely, (x) => x >= b.leftAtLeast, "from the left under the birch, the left eye, in time"); put("A4", of("SHADE GUSTY"), n, "BOTH", timely, (x) => x >= b.gustyAtLeast, "under the birch at 10 m/s, in time");
    put("A5", of("NET", "PERCH"), 4 * n, "BOTH", any, (x) => x <= b.underAtMost, "nothing comes, with the birch's shade, false"); put("A6", of("QUIET"), 3 * n, "BOTH", any, (x) => x <= b.quietAtMost, "nothing comes, false"); put("A7", of("LEAVE"), 2 * n, "BOTH", any, (x, c) => c - x >= b.leaveFewer, "leaving or gone over water, false"); put("A8", of("PASS", "UP"), 5 * n, "BOTH", any, (x) => x <= b.passAtMost, "passing, or leaving or gone 60 up, false");
    put("A9", of("DIVE").filter((r) => r.el < 90), 2 * n, "BOTH", timely, (x) => x >= b.steepAtLeast, "from 45 and 75 up, in time"); put("A10", of("DIVE").filter((r) => r.el === 90), n, "BOTH", timely, (x) => x >= b.topAtLeast, "from 90 up, in time"); const round = of("AROUND"), k = q.roundSeeds.length;
    put("A11", round.filter((r) => r.az !== 180), (q.ways.length - 1) * k, "BOTH", timely, (x) => x >= b.roundAtLeast, "from every way but straight behind, in time"); put("A12", round.filter((r) => r.az === 180), k, "BOTH", any, (x) => x === 0, "from straight behind, any spike"); put("A13", of("PERCH LOOM", "FAST"), 2 * n, "BOTH", timely, (x) => x >= b.perchAtLeast, "at the perched fly, in time"); put("A14", of("PALE"), n, "BOTH", timely, (x) => x >= b.paleAtLeast, "a pale one in rain, in time");
    const come = of("DIVE", "AROUND", "PERCH LOOM", "FAST", "PALE"), d = come.flatMap((r) => ["RIGHT", "LEFT"].map((eye) => [eyes[eye](r, "CALM"), eyes[eye](r, "SURE")])).filter((p) => p.every((x) => x.inTime)).map(([c, s]) => s.at - c.at), mean = d.reduce((x, y) => x + y, 0) / d.length; out.A15 = come.length === 6 * n + q.ways.length * k ? { held: d.length > 0 && mean <= b.late, said: `${d.length} pairs, SURE's first spike ${d.length ? mean.toFixed(1) : "-"} frames after CALM's on average, ${Math.max(...d)} at most` } : unread;
    const card = extra && extra.card; out.A16 = card ? { held: card.still.every((x) => x.mean <= b.mean && x.most <= b.most), said: card.still.map((x) => `${x.what}: mean ${x.mean}, most ${x.most} grey levels`).join("; ") } : unread; return out;
}
