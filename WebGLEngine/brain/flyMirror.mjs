// WebGLEngine/brain/flyMirror.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyMirror-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 19.
//
// SECTION 19'S FLIGHTS: does the birch's image in the pond (world/pondMirror.mjs) startle the fly, or hide a predator from it? The fly stands where that image is largest to it, at the water's edge facing the birch, or walks its own way as on the page. Every flight is drawn twice from the same garden, WITH the image and
// WITHOUT it, and read by the page's rule. tools/ship/flyRoamRun.mjs --round 19 runs them. Pure: no node import, no DOM.
"use strict";
import * as V from "./flyEngineView.mjs";
import * as Y from "./flyRain.mjs";
import * as R from "../world/rainGarden.mjs";
import { orderParts } from "../world/swayTree.mjs";
import { shoreAt } from "../world/pondWater.mjs";
import { makeGrove } from "../world/pondMirror.mjs";
import { withTree, spikeFrames } from "./flySway.mjs";
import { readHush } from "./flyHush.mjs";
import { STIM } from "./flyEyeToFrame.mjs";
import { ROAM_RUNS, gardenOf, filmOf, stretchScene, readRoam, firstOf, howOf } from "./flyRoamRuns.mjs";

const from = (a, n) => Object.freeze(Array.from({ length: n }, (_, i) => a + i));
/** Section 19.3's choices. */
export const MIRROR_RUNS = Object.freeze({
    start: 20, cover: 0.7, rays: ROAM_RUNS.rays, gap: 1, settle: 50,   // s into the garden's weather; the page's clouds; looks a lens; cm from the water; frames that do not count, with a tree in view (as in 16.3)
    winds: Object.freeze([4, 10]), rain: 25, ways: Object.freeze([0, 30, -30, 60, -60, 90]), els: Object.freeze([0, 30]),   // m/s; mm/h, the page's own and at the first of the winds; where a predator comes from, degrees to the right of the birch and up
    still: Object.freeze([from(1013, 6), from(1019, 6)]), wet: from(1025, 4), leave: Object.freeze([from(1029, 5), from(1034, 5)]), come: Object.freeze([from(1039, 6), from(1045, 6)]), wetCome: from(1051, 4), roam: from(1055, 6), roamCome: from(1061, 8),   // the gardens, for each wind its own
    seen: 0.5 / 255, mark: 120,   // a lens is changed when it is by more than half a grey level; the frame whose mean goes into the record
});
/** The fly's place at the water's edge: from home straight toward the birch until `gap` cm from the water, facing the birch. */
export function shorePose(home, G, gap = MIRROR_RUNS.gap) {
    const to = [G.tree.at[0] - home.eye[0], G.tree.at[1] - home.eye[2]], l = Math.hypot(...to), f = to.map((x) => x / l), at = (s) => [home.eye[0] + s * f[0], home.eye[2] + s * f[1]]; let s = 0; while (shoreAt(...at(s + gap)) < 0) s += 0.1; const [x, z] = at(s); return V.makePose({ eye: [x, home.eye[1], z], forward: [f[0], 0, f[1]] });
}
/** Every registered flight. */
export function mirrorJobs(q = MIRROR_RUNS) {
    const each = (lists, f) => lists.flatMap((seeds, w) => seeds.flatMap((seed, i) => f({ seed, wind: q.winds[w] }, i))), come = (i, m = 0) => ({ kind: "loom", az: q.ways[i % q.ways.length], el: q.els[(i + m) % 2] }), wet = { wind: q.winds[0], rate: q.rain };
    return [...each(q.still, (g) => ({ set: "STILL", ...g, kind: "alone" })), ...q.wet.map((seed) => ({ set: "STILL RAIN", seed, ...wet, kind: "alone" })), ...each(q.leave, (g) => ["recede", "vanish"].map((kind) => ({ set: "LEAVE", ...g, kind, az: 0, el: 0 }))),
        ...each(q.come, (g, i) => ({ set: "COME", ...g, ...come(i) })), ...q.wetCome.map((seed, i) => ({ set: "COME RAIN", seed, ...wet, ...come(i, 1) })), ...q.roam.map((seed, i) => ({ set: "ROAM", seed, at: 200 + 300 * i, rate: i % 2 ? q.rain : 0 })),
        ...q.roamCome.map((seed, i) => ({ set: "ROAM COME", seed, at: 620 + 170 * i, rate: i % 2 ? q.rain : 0, az: ROAM_RUNS.ways[i + 2], el: q.els[i >> 1 & 1] }))];
}
/** A flight's scene, as stretchScene gives one: { rows, rain, water, at, turns, modes, from (the frame its spikes count from) }. */
export function mirrorScene(kit, job, q = MIRROR_RUNS) {
    if (job.at !== undefined) return { ...stretchScene(kit, job, { ...ROAM_RUNS, steady: true }), from: ROAM_RUNS.settle };
    const G = gardenOf(kit.home, job.seed, { cover: q.cover, wind: job.wind }), P = shorePose(kit.home, G, q.gap), rows = Y.flightRows(job.kind).map((r) => r && { ...r, az: job.az, el: job.el });
    return { ...filmOf(G, { rows, poseAt: () => P, time: (k) => q.start + k * STIM.step, wind: job.wind, rate: job.rate }), turns: rows.map(() => 0), modes: rows.map(() => "stands"), from: q.settle };
}
/** What both eyes see of a scene, with the image and without it: { WITH, WITHOUT: the lenses' values frame by frame }. All that the two share is drawn once; each comes out as brain/flyWide.mjs's sceneValues gives it, treeInPond told or not. only: just these frames, in order. */
export function pairValues(E, A, { only = null } = {}) {
    const out = { WITH: [], WITHOUT: [] }; let grove = null;
    for (const k of only || A.rows.keys()) {
        const { t, P, ball, sky, shade, leaves, rings, pond, parts } = A.at(k), lit = sky.light, W = { water: A.water, rings: rings && R.ringAges(rings, t), ball: null, mirrored: ball, sky, pond, shade, leaves }, bare = Y.backdrop(E, W, P, t), L = Float64Array.from(bare.L), values = Float64Array.from(bare.values), order = orderParts(parts, P.eye), n = E.rays; grove = makeGrove(parts, grove); const both = { ...W, grove };
        for (let c = 0; c < E.n; c++) {
            let changed = false; for (let i = c * n; i < (c + 1) * n; i++) { const d = [bare.rays[3 * i], bare.rays[3 * i + 1], bare.rays[3 * i + 2]]; if (!(d[1] < 0)) continue; const s = Math.min(R.GARDEN.farthest, -P.eye[1] / d[1]); if (pond.at(P.eye[0] + s * d[0], P.eye[2] + s * d[2], (s * E.ang) / Math.sqrt(Math.max(1e-3, -d[1]))).water <= 0) continue; const x = R.lumaOf(R.look(both, P.eye, d, E.ang, t)); if (x !== L[i]) { L[i] = x; changed = true; } }
            if (changed) { let v = 0; for (let i = 0; i < n; i++) v += E.wt[i] * L[c * n + i]; values[c] = v; }
        }
        for (const [name, bd] of [["WITHOUT", bare], ["WITH", { ...bare, L, values }]]) { const s = withTree(E, bd, order, { ball, lit }); out[name].push(A.rain ? Y.withRain(E, P, A.rain, t, s.values, { ball, lit, through: s.through }) : s.values); }
    } return out;
}
/** The rule the page's fly goes by: standing still HUSH, walking AFRESH (the same, its looming cells started afresh when it turns fast). Beside it the record keeps SURE, which startles more easily, or HUSH for the walking fly. */
export const pageRule = (job) => (job.at === undefined ? "HUSH" : "AFRESH");
/** The mean grey of all lenses in one frame, to a millionth: a mark by which a flight in the record can be told again without flying it all. */
export const markOf = (values) => Math.round((1e6 * values.reduce((s, x) => s + x, 0)) / values.length) / 1e6;
/**
 * A drawn flight's line in the record, from its scene (mirrorScene) and lenses (pairValues): { ...job, n, from, image: { lenses (changed by more than half a grey level, the mean over its frames), most (grey levels, in any lens and frame) }, mark: { WITH, WITHOUT } (markOf frame q.mark),
 * eyes: { WITH, WITHOUT: { RIGHT, LEFT: { rule: [[frame of a spike, the predator's width then]] } } } }.
 */
export function mirrorLine(screens, job, A, v, q = MIRROR_RUNS) {
    const n = A.rows.length, width = (k) => { const r = A.rows[Math.min(k, n - 1)]; return r ? Math.round(10 * r.theta) / 10 : null; }; let lenses = 0, most = 0; v.WITH.forEach((a, k) => a.forEach((x, c) => { const d = Math.abs(x - v.WITHOUT[k][c]); if (d > q.seen) lenses++; most = Math.max(most, d); }));
    const read = (screen, values) => (pageRule(job) === "HUSH" ? Object.fromEntries(Object.entries(readHush(screen, values)).map(([rule, x]) => [rule, spikeFrames(x.spikes)])) : Object.fromEntries(Object.entries(readRoam(screen, values, A.turns)).map(([rule, x]) => [rule, x.spikes])));
    return { ...job, n, from: A.from, image: { lenses: Math.round(lenses / n), most: Math.round(2550 * most) / 10 }, mark: { WITH: markOf(v.WITH[q.mark]), WITHOUT: markOf(v.WITHOUT[q.mark]) }, eyes: Object.fromEntries(Object.entries(v).map(([name, values]) => [name, Object.fromEntries(Object.entries(screens).map(([side, screen]) => [side, Object.fromEntries(Object.entries(read(screen, values)).map(([rule, at]) => [rule, at.map((k) => [k, width(k)])]))]))])) };
}
/** One flight, drawn and read. */
export function runMirror(kit, job, q = MIRROR_RUNS) { const A = mirrorScene(kit, job, q); return mirrorLine(kit.screens, job, A, pairValues(kit.E, A), q); }

// ---- what the note forecasts --------------------------------------------------------------------------------------------------------------------------------------

/** One reading of a flight, as flyRoamRuns's firstOf and howOf take a stretch. */
const seenBy = (row, name) => ({ from: row.from, eyes: row.eyes[name] });
/** A flight's first counted startle by the page's rule, WITH or WITHOUT the image: { at, wide, side } or null. */
export const startle = (row, name, rule = pageRule(row)) => firstOf(seenBy(row, name), rule);
/** How a flight with a predator that comes ended: "in time", "early", "late" or "missed". */
export const ended = (row, name, rule = pageRule(row)) => howOf(seenBy(row, name), rule);
/** Section 19.4's lines. */
export const MIRROR_BOUNDS = Object.freeze({ lenses: 90, walking: 30, quiet: 1, left: 1, added: 1, seen: 21, fewer: 1, same: 0.7, late: 5, sure: 2 });
const EDGE = Object.freeze(["STILL", "STILL RAIN", "LEAVE", "COME", "COME RAIN"]), QUIET = Object.freeze(["STILL", "STILL RAIN", "ROAM"]), COMING = Object.freeze(["COME", "COME RAIN", "ROAM COME"]), middle = (a) => { const b = [...a].sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };
/** Section 19.4: { id: { held (null when a set is not whole), said } }. */
export function scoreMirror(rows, q = MIRROR_RUNS, b = MIRROR_BOUNDS) {
    const all = mirrorJobs(q), out = {}, of = (sets) => rows.filter((r) => sets.includes(r.set)), put = (id, sets, f) => { const a = of(sets), whole = a.length === all.filter((j) => sets.includes(j.set)).length, r = whole ? f(a) : null; out[id] = r ? { held: r[0], said: r[1] } : { held: null, said: "NOT READ" }; };
    const bad = (a, name, rule) => a.filter((r) => startle(r, name, rule)).length, timely = (a, name) => a.filter((r) => ended(r, name) === "in time").length, falsely = (id, sets, most, what) => put(id, sets, (a) => { const n = bad(a, "WITH"); return [n <= most, `${what}, false with the image ${n}, without it ${bad(a, "WITHOUT")}, of ${a.length}`]; });
    put("M1", EDGE, (a) => { const l = a.map((r) => r.image.lenses); return [Math.min(...l) >= b.lenses, `at the water's edge the image changes ${Math.min(...l)} to ${Math.max(...l)} lenses, ${middle(l)} in the middle one of ${a.length} flights`]; });
    put("M2", ["ROAM", "ROAM COME"], (a) => { const m = a.reduce((s, r) => s + r.image.lenses, 0) / a.length; return [m < b.walking, `for the walking fly ${m.toFixed(1)}, the mean of ${a.length} flights`]; });
    falsely("Q1", QUIET, b.quiet, "nothing comes"); falsely("Q2", ["LEAVE"], b.left, "it leaves or is gone");
    put("Q3", [...QUIET, "LEAVE"], (a) => { const more = a.filter((r) => startle(r, "WITH") && !startle(r, "WITHOUT")).length, less = a.filter((r) => !startle(r, "WITH") && startle(r, "WITHOUT")).length; return [more <= b.added, `false with the image and not without it ${more}, the other way round ${less}, of ${a.length}`]; });
    const said = (a) => `it comes, in time with the image ${timely(a, "WITH")}, without it ${timely(a, "WITHOUT")}, of ${a.length}`; put("C1", COMING, (a) => [timely(a, "WITH") >= b.seen, said(a)]); put("C2", COMING, (a) => [timely(a, "WITHOUT") - timely(a, "WITH") <= b.fewer, said(a)]);
    const pairs = (a) => a.filter((r) => ["WITH", "WITHOUT"].every((name) => ended(r, name) === "in time")).map((r) => startle(r, "WITH").at - startle(r, "WITHOUT").at), spread = (d) => `${d.length} in time both ways: the first startle in the same frame in ${d.filter((x) => x === 0).length}, with the image from ${-Math.min(0, ...d)} frames earlier to ${Math.max(0, ...d)} later`;
    put("C3", COMING, (a) => { const d = pairs(a); return [d.length > 0 && d.filter((x) => x === 0).length >= b.same * d.length, spread(d)]; }); put("C4", COMING, (a) => { const d = pairs(a); return [d.length > 0 && Math.max(...d) <= b.late, spread(d)]; });
    put("S1", ["LEAVE"], (a) => { const [x, y] = ["WITH", "WITHOUT"].map((name) => bad(a, name, "SURE")); return [Math.abs(x - y) <= b.sure, `by SURE, it leaves or is gone, false with the image ${x}, without it ${y}, of ${a.length}`]; }); return out;
}
/** Section 19.4's rule for the page: does its pond mirror the birch from the start? Null when the flights are not whole. */
export function mirrorsBirch(rows, q = MIRROR_RUNS, b = MIRROR_BOUNDS) { const { Q3, C2 } = scoreMirror(rows, q, b); return Q3.held === null || C2.held === null ? null : Q3.held && C2.held; }
