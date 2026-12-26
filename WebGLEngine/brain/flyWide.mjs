// WebGLEngine/brain/flyWide.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyWide-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 9 (committed at ea47611fc, before this file existed).
//
// A WIDER SCREEN FOR THE LOOMING CELLS. The fly chat's model looks at a flat 200 x 150 screen and its cells sit up to the rim, so a cell there has part of its cross cut off and never sees a loom. WIDE is the same screen carried on for half a cross on
// every side: pixel for pixel the old one in the middle, every cell where it was, none cut off. Their files are used as they are. Then the flights that ask whether it sees a steep dive, and at what price in false alarms.
// Pure: no node import, no DOM.
"use strict";
import * as B from "./flyEyeToFrame.mjs";
import * as M from "./flyEmdLplc2Gf.mjs";
import * as V from "./flyEngineView.mjs";
import * as Y from "./flyRain.mjs";
import * as R from "../world/rainGarden.mjs";
import { orderParts } from "../world/swayTree.mjs";
import { makeGrove } from "../world/pondMirror.mjs";
import { withTree, spikeFrames } from "./flySway.mjs";
import { stormValues, STORMS } from "./flyStorm.mjs";
import { cloudScene } from "./flyClouds.mjs";
import { pondScene } from "./flyPond.mjs";
import { shadowScene } from "./flyShadow.mjs";
import { createArmModel, createLevel, fires, RULES, CALM_RUNS } from "./flyCalm.mjs";

export const WIDE = Object.freeze({ pad: M.PARAMS.rfSide / 2 });
/** A screen `pad` pixels wider on every side than the model's own (0: its own), for an eye and the model's units: { map (cells to pixels), units (moved with the middle), w, h }. The looming models take w, h and units; flyEyeToFrame's eyeFrame takes the map. */
export function makeScreen(eye, units, pad = WIDE.pad) {
    if (!Number.isInteger(pad) || pad < 0) throw new Error(`makeScreen: pad ${pad} -- a whole number of pixels, at least 0`); const w = B.FRAME.w + 2 * pad, h = B.FRAME.h + 2 * pad, fovDeg = pad ? (Math.atan((Math.tan((B.FRAME.fovDeg * Math.PI) / 360) * w) / B.FRAME.w) * 360) / Math.PI : B.FRAME.fovDeg;
    return { map: B.makeFrameMap(eye, "mosaic", { w, h, fovDeg }), units: pad ? units.map((u) => ({ ...u, x: u.x + pad, y: u.y + pad })) : units, w, h };
}
/** A flight's cell values read on a screen by both rules: { name: { nAct, spikes (s) } }. Each cell counts for the Giant Fiber as it does on the model's own screen, whatever the size of this one. */
export function readScreen(screen, values, rules = { "AS IT IS": RULES["AS IT IS"], CALM: RULES.CALM }) {
    const m = createArmModel(screen), names = Object.keys(rules), L = names.map((n) => createLevel(rules[n])), nAct = names.map(() => []), scale = (B.FRAME.w * B.FRAME.h) / screen.units.length;
    for (const v of values) { const { weakest } = m.step(B.eyeFrame(screen.map, v)); let top = 0; for (const x of weakest) if (x > top) top = x; L.forEach((l, i) => { const at = l.at(); let n = 0; for (const x of weakest) if (x > at) n++; nAct[i].push(n); l.saw(top); }); }
    return Object.fromEntries(names.map((n, i) => [n, { nAct: nAct[i], spikes: M.gfSimulate(nAct[i].map((x) => x * scale)).spikes }]));
}

// ---- the flights ------------------------------------------------------------------------------------------------------------------------------------------------

export const WIDE_RUNS = Object.freeze({ seeds: Object.freeze([801, 802, 803, 804, 805, 806, 807, 808, 809, 810]), rays: 64, branchRays: 128, dives: Object.freeze([0, 30, 45, 60]), up: 45, below: -30, sides: Object.freeze([10, 110]) });
export const WIDE_BOUNDS = Object.freeze({ from: 10, to: 70, oldAtMost: 2, steepAtLeast: 8, steeperAtLeast: 5, plainAtLeast: 18, moved: 5, quietMore: 3, leaveMore: 2, upAtMost: 6, perchAtLeast: 9 });

/** The scene of a job, in the shape all of sections 6 to 8 share. job.scene: "shadow", "pond" or "below" (a predator from under a fly on the branch, in still air). */
export function wideScene(P0, job, q = WIDE_RUNS) {
    if (job.scene === "shadow") return shadowScene(P0, job); if (job.scene === "pond") return pondScene(P0, job); if (job.scene !== "below") throw new Error(`wideScene: ${job.scene} -- shadow, pond or below`);
    const A = cloudScene(P0, job); return { ...A, at(k) { const a = A.at(k), r = A.rows[k]; return { ...a, ball: r ? V.bodyAt({ ...A.rest, eye: a.P.eye }, r.az, q.below, r.dist, B.STIM.r) : null }; } };
}
/** Any such scene's cell values from the answer key: ground, pond and shadow behind, then the tree, the predator and the drops. A frame that says `treeInPond` has the tree in its pond too. `only`: just these frames, in order. */
export function sceneValues(kit, A, { only = null } = {}) {
    const { E } = kit, out = []; let grove = null; for (const k of only || A.rows.keys()) {
        const { t, P, parts, ball, sky, pond = null, rings = null, shade = null, leaves = null, treeInPond = false } = A.at(k), lit = sky.light; grove = treeInPond && pond && parts ? makeGrove(parts, grove) : null; const bd = Y.backdrop(E, { water: A.water, rings: rings && R.ringAges(rings, t), ball: null, mirrored: ball, sky, pond, shade, leaves, grove }, P, t);
        const s = parts ? withTree(E, bd, orderParts(parts, P.eye), { ball, lit }) : { values: Y.withBall(E, bd, ball, lit), through: null }; out.push(A.rain ? Y.withRain(E, P, A.rain, t, s.values, { ball, lit, through: s.through }) : s.values);
    } return out;
}
/** A flight's line in a record, from its rows and cell values: { ...job, n, from, screens }; spikes count from frame `from`. */
export function lineOf(job, rows, values, screens, from = 0) {
    const width = (k) => { const r = rows[Math.min(k, rows.length - 1)]; return r ? Math.round(10 * r.theta) / 10 : null; };
    return { ...job, n: rows.length, from, screens: Object.fromEntries(Object.entries(screens).map(([name, s]) => [name, Object.fromEntries(Object.entries(readScreen(s, values)).map(([rule, x]) => { const at = spikeFrames(x.spikes); return [rule, { at, wide: at.map(width) }]; }))])) };
}
/** One flight read on both screens: { ...job, n, from, screens: { OLD, WIDE: { rule: { at (frames with a spike), wide (the predator's width in each) } } } }. `screens`: { OLD, WIDE } from makeScreen. */
export function runWide(kit, screens, job) {
    let rows, values; if (job.scene === "dusk") ({ rows, values } = stormValues(kit, { kind: "alone", R: 0, seed: job.seed, storm: STORMS.dusk })); else { const A = wideScene(kit.P, job); rows = A.rows; values = sceneValues(kit, A); }
    return lineOf(job, rows, values, screens, job.on === "branch" ? CALM_RUNS.settle : 0);
}
/** The registered flights of section 9.2, in order. */
export function wideJobs(q = WIDE_RUNS) {
    const sun = { scene: "shadow", on: "ground", cover: 0, show: "BOTH" }, pond = { scene: "pond", cover: 0.5 }, sets = [...q.dives.map((el) => ["DIVE", { ...sun, kind: "loom", el }]), ...["recede", "vanish", "pass"].map((kind) => ["UP", { ...sun, kind, el: q.up }]), ["UP", { ...sun, kind: "over", size: "BIG" }],
        ["QUIET", { ...pond, on: "ground", kind: "alone", U: 10 }], ["QUIET", { ...pond, on: "ground", kind: "alone", U: 4, R: 25 }], ...[5, 10].map((U) => ["QUIET", { ...pond, on: "branch", U }]), ["QUIET", { scene: "dusk", on: "ground" }], ...["recede", "vanish"].map((kind) => ["LEAVE", { ...pond, on: "ground", kind, U: 10 }]), ["PERCH LOOM", { ...pond, on: "branch", U: 5, speed: 30 }],
        ...q.sides.map((az) => ["SIDE", { ...sun, kind: "loom", el: 0, az }]), ["SIDE", { scene: "below", cover: 0.5, on: "branch", U: 0, speed: 30 }]];
    return sets.flatMap(([set, job]) => q.seeds.map((seed) => ({ set, ...job, seed })));
}
/** The frame of a flight's first spike, or null; and whether it came with the predator 10 to 70 degrees wide. */
export function firstSpike(r, screen, rule = "CALM", b = WIDE_BOUNDS) { const x = r.screens[screen][rule], i = x.at.findIndex((k) => k >= r.from); return i < 0 ? { at: null, inTime: false } : { at: x.at[i], inTime: x.wide[i] !== null && x.wide[i] >= b.from && x.wide[i] <= b.to }; }
/** Section 9.3, D1 to D10: { id: { held (null when a set is not whole), said } }. */
export function scoreWide(rows, q = WIDE_RUNS, b = WIDE_BOUNDS) {
    const n = q.seeds.length, of = (set, f = () => true) => rows.filter((r) => r.set === set && f(r)), timely = (a, s) => a.filter((r) => firstSpike(r, s).inTime).length, bad = (a, s) => a.filter((r) => fires({ from: r.from, rules: r.screens[s] }, "CALM")).length, out = {}, put = (id, a, full, f) => { out[id] = a.length === full ? f(a) : { held: null, said: "NOT READ" }; };
    const dive = (...els) => of("DIVE", (r) => els.includes(r.el)), both = (a, f) => `OLD ${f(a, "OLD")}, WIDE ${f(a, "WIDE")} of ${a.length}`;
    put("D1", dive(45), n, (a) => ({ held: timely(a, "OLD") <= b.oldAtMost, said: `from 45 up, in time: OLD ${timely(a, "OLD")} of ${n}` })); put("D2", dive(45), n, (a) => ({ held: timely(a, "WIDE") >= b.steepAtLeast, said: `from 45 up, in time: WIDE ${timely(a, "WIDE")} of ${n}` })); put("D3", dive(60), n, (a) => ({ held: timely(a, "WIDE") >= b.steeperAtLeast, said: `from 60 up, in time: ${both(a, timely)}` })); put("D4", dive(0, 30), 2 * n, (a) => ({ held: timely(a, "WIDE") >= b.plainAtLeast, said: `level and from 30 up, in time: ${both(a, timely)}` }));
    put("D5", dive(0, 30), 2 * n, (a) => { const d = a.map((r) => [firstSpike(r, "WIDE").at, firstSpike(r, "OLD").at]).filter((p) => !p.includes(null)).map(([x, y]) => x - y), m = d.reduce((x, y) => x + y, 0) / d.length; return { held: d.length > 0 && Math.abs(m) <= b.moved, said: `${d.length} pairs, WIDE's first spike ${d.length ? m.toFixed(1) : "-"} frames after OLD's on average` }; });
    put("D6", of("QUIET"), 5 * n, (a) => ({ held: bad(a, "WIDE") - bad(a, "OLD") <= b.quietMore, said: `false: ${both(a, bad)}` })); put("D7", of("LEAVE"), 2 * n, (a) => ({ held: bad(a, "WIDE") - bad(a, "OLD") <= b.leaveMore, said: `false: ${both(a, bad)}` })); put("D8", of("UP"), 4 * n, (a) => ({ held: bad(a, "WIDE") <= b.upAtMost, said: `false: ${both(a, bad)}` }));
    put("D9", of("PERCH LOOM"), n, (a) => ({ held: timely(a, "WIDE") >= b.perchAtLeast, said: `in time: ${both(a, timely)}` })); put("D10", of("SIDE"), 3 * n, (a) => ({ held: timely(a, "WIDE") >= timely(a, "OLD"), said: `in time: ${both(a, timely)}` })); return out;
}
