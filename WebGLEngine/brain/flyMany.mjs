// WebGLEngine/brain/flyMany.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRoamMany-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 24 (committed at 08453cffc, before this file existed).
//
// MORE THAN ONE CELL. The Giant Fiber of the paper's model fires when one of 57 looming cells is active for one frame, and in the rain garden nearly every false alarm is that. Here the same flights are read asking for 1, 2, 4 or 6 cells at once, and by the
// page's own calm fly (brain/flyLasts.mjs), and three kinds of ring on the wet ground are held against each other: ones that spread, the same held still, and the same shrinking. tools/ship/flyRoamRun.mjs --round 24 runs them. Pure: no node import, no DOM.
"use strict";
import * as B from "./flyEyeToFrame.mjs";
import * as M from "./flyEmdLplc2Gf.mjs";
import * as V from "./flyEngineView.mjs";
import * as Y from "./flyRain.mjs";
import * as T from "./flyStorm.mjs";
import * as R from "../world/rainGarden.mjs";
import { createFastModel } from "./flyModelFast.mjs";
import { LASTS, createLastsModel } from "./flyLasts.mjs";
import { spikeFrames } from "./flySway.mjs";

const STEP = B.STIM.step, LEAD = Y.RAIN_RUNS.lead, seeds = (a, n) => Object.freeze(Array.from({ length: n }, (_, i) => a + i));
/** Section 24.3's choices. balls: [name, radius (cm), speed (cm/s)]. */
export const MANY_RUNS = Object.freeze({ seeds: seeds(1401, 10), storms: seeds(1411, 10), rate: 50, light: 10, needs: Object.freeze([1, 2, 4, 6]), pause: 25, rings: Object.freeze(["spread", "still", "shrink"]), ringFrames: 150, balls: Object.freeze([["usual", 1.5, 30], ["small", 0.75, 30], ["fast", 1.5, 60], ["slow", 1.5, 15], ["slower", 3, 15]]) });
/** The rules a flight is read by: so many cells at once, and the page's calm fly with its pause. */
export const RULES = Object.freeze([...MANY_RUNS.needs.map(String), "calm"]);

/** A predator's places, its lead-in first, as brain/flyRain.mjs's flightRows has them for the usual one: a comer `r` cm in radius at `speed` cm/s runs its lead along its own path. */
export function comingRows(r, speed) { const rows = B.stimulus("loom", { r, speed }); return [...Array.from({ length: LEAD }, (_, i) => { const dist = rows[0].dist + speed * STEP * (LEAD - i); return { ...rows[0], dist, theta: B.ballAngleDeg(r, dist) }; }), ...rows]; }
/**
 * The rings of a moment, as flyRain's ringAges gives them, drawn one of three ways. spread: as they are. shrink: the same pictures the other way round, so each ring runs inwards and grows stronger. still: each ring stays at an age of its own (drawn from its landing place)
 * for as long as it would have lived, so a moment's picture has rings of all ages as before, but none moves: it comes at once and goes at once.
 */
export function ringsLike(way, set, t, out = R.ringAges(set, t)) {
    const life = R.GARDEN.ringLife; if (!MANY_RUNS.rings.includes(way)) throw new Error(`ringsLike: ${way} -- ${MANY_RUNS.rings.join(", ")}`); if (way === "spread") return out;
    for (let i = 0; i < out.length; i += 4) { const age = out[i + 2]; if (age >= 0 && age < life) out[i + 2] = way === "shrink" ? life - age : life * R.hash3(Math.floor(set.cells[i] * 1000), Math.floor(set.cells[i + 1] * 1000), Math.floor(set.cells[i + 2] * 1000)); } return out;
}
/** A flight's cell values: { rows, values }. job = { set, kind, R, seed, ball?, way?, storm? }. */
export function manyValues(kit, job, q = MANY_RUNS) {
    if (job.storm) return T.stormValues(kit, { ...job, storm: T.STORMS.dusk }); if (!job.ball && !job.way) return Y.flightValues(kit, job);
    const { E, P } = kit, t0 = Y.RAIN_RUNS.start, rain = job.R > 0 ? R.makeRain(job.R, job.seed) : null, water = rain ? R.makeWater(R.steadyFilm(job.R)) : null; if (!kit.still.has(job.R)) kit.still.set(job.R, Y.backdrop(E, { water, rings: null, ball: null }, P, t0)); const bd = kit.still.get(job.R);
    if (job.way) { const near = Y.ringRays(E, bd), set = R.stepRings(R.makeRings(), rain, t0 - R.GARDEN.ringLife, t0), rows = Array(q.ringFrames).fill(null); return { rows, values: rows.map((_, k) => { const t = t0 + k * STEP; if (k) R.stepRings(set, rain, t - STEP, t); return Y.withRain(E, P, rain, t, Y.withRings(E, bd, { water, rings: ringsLike(job.way, set, t), ball: null }, near)); }) }; }
    const [, r, speed] = q.balls.find((b) => b[0] === job.ball), rows = comingRows(r, speed); return { rows, values: rows.map((row, k) => { const ball = V.bodyAt(P, row.az, row.el, row.dist, r), v = Y.withBall(E, bd, ball); return rain ? Y.withRain(E, P, rain, t0 + k * STEP, v, { ball }) : v; }) };
}
/** Cell values read by every rule: { cells (how many were active, frame by frame, in the paper's model), at: { rule: the frames of its Giant Fiber's spikes } }. Asked for `need` cells at once, a frame with fewer counts as none. */
export function readMany(kit, values, q = MANY_RUNS) {
    const { w, h } = B.FRAME, plain = createFastModel({ w, h, units: kit.units }), calm = createLastsModel({ units: kit.units, rule: LASTS }), cells = [], late = []; for (const v of values) { const f = B.eyeFrame(kit.map, v); cells.push(plain.step(f).nAct); late.push(calm.step(f).nAct); }
    const fire = (n) => spikeFrames(M.gfSimulate(n.map((x) => (x * w * h) / kit.units.length)).spikes); return { cells, at: { ...Object.fromEntries(q.needs.map((need) => [need, fire(cells.map((n) => (n >= need ? n : 0)))])), calm: fire(late.map((n, k) => (k < q.pause ? 0 : n))) } };
}
/** One flight's line: { ...job, n, most (the most cells at once), at (each rule's spike frames), widths (how wide the predator was at each of them, degrees; empty where none comes) }. */
export function runMany(kit, job, q = MANY_RUNS) { const { rows, values } = manyValues(kit, job, q), { cells, at } = readMany(kit, values, q); return { ...job, n: rows.length, most: Math.max(...cells), at, widths: Object.fromEntries(RULES.map((r) => [r, job.kind === "loom" ? at[r].map((k) => Math.round(10 * rows[Math.min(k, rows.length - 1)].theta) / 10) : []])) }; }
/** Every registered flight. */
export function manyJobs(q = MANY_RUNS) {
    const each = (set, job, s = q.seeds) => s.map((seed) => ({ set, kind: "alone", R: q.rate, ...job, seed }));
    return [...each("ALONE", {}), ...each("PASS", { kind: "pass" }), ...each("RECEDE", { kind: "recede" }), ...each("RECEDE LIGHT", { kind: "recede", R: q.light }), ...each("VANISH", { kind: "vanish" }), ...q.rings.flatMap((way) => each("RINGS", { way })), ...q.balls.flatMap(([ball]) => [{ set: "DRY", kind: "loom", R: 0, ball, seed: 0 }, ...each("LOOM", { kind: "loom", ball })]),
        ...each("DUSK", { storm: "dusk" }, q.storms), ...each("DUSK LOOM", { kind: "loom", storm: "dusk" }, q.storms)];
}

/** The registered bounds (section 24.4), in the forecasts' order. */
export const MANY_BOUNDS = Object.freeze({ leaves: [8, 1], vanishes: [7, 1], quiet: 2, quick: 2, comes: 48, calmQuiet: 2, calmComes: 48, rings: [5, 1, 3], ringsTwo: 2, dusk: [9, 2, 1], duskComes: 9, wet: 6 });
const COME = Object.freeze(["LOOM", "DUSK LOOM"]), isQuiet = (r) => r.set !== "DRY" && !COME.includes(r.set);
/** False: any spike where nobody comes. In time: a spike while the predator is 20 to 70 degrees wide. */
export const isFalse = (row, rule) => isQuiet(row) && row.at[rule].length > 0, inTime = (row, rule) => row.kind === "loom" && row.widths[rule].some((w) => w >= 20 && w <= 70);
/** { id: { held (null when flights are missing), said } } for M1 to M11. */
export function scoreMany(rows, q = MANY_RUNS, b = MANY_BOUNDS) {
    const all = rows.filter(Boolean), out = {}, wrong = (l, rule) => l.filter((r) => isFalse(r, rule)).length, right = (l, rule) => l.filter((r) => inTime(r, rule)).length, is = (set, f = () => true) => all.filter((r) => r.set === set && f(r)), N = q.seeds.length, mid = (l) => { const s = [...l].sort((x, y) => x - y); return (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2; };
    const put = (id, l, n, f) => { const [held, said] = f(l); out[id] = { held: l.length === n ? held : null, said: `${said} (${l.length} flights)` }; }, count = (l, how, rules = RULES) => rules.map((r) => `${r}: ${how(l, r)}`).join(", ");
    put("M1", is("RECEDE"), N, (l) => [wrong(l, "1") >= b.leaves[0] && wrong(l, "2") <= b.leaves[1], `leaving, false: ${count(l, wrong)}`]);
    put("M2", is("VANISH"), N, (l) => [wrong(l, "2") >= b.vanishes[0] && wrong(l, "4") <= b.vanishes[1], `vanishing, false: ${count(l, wrong)}`]);
    const quiet = all.filter(isQuiet), come = is("LOOM"), Q = 9 * N; put("M3", quiet, Q, (l) => [wrong(l, "4") <= b.quiet, `nobody comes, false: ${count(l, wrong)}`]);
    put("M4", is("LOOM", (r) => r.ball === "small" || r.ball === "fast"), 2 * N, (l) => [right(l, "4") <= b.quick, `small and fast ones, in time: ${count(l, right)}`]);
    put("M5", come, q.balls.length * N, (l) => [right(l, "1") >= b.comes && right(l, "2") >= b.comes, `coming in rain, in time: ${count(l, right)}`]);
    put("M6", [...quiet, ...come], Q + q.balls.length * N, (l) => [wrong(l, "calm") <= b.calmQuiet && right(l, "calm") >= b.calmComes, `the calm fly: ${wrong(l, "calm")} false, ${right(l, "calm")} in time`]);
    put("M7", is("RINGS"), 3 * N, (l) => { const x = q.rings.map((way) => wrong(l.filter((r) => r.way === way), "1")); return [x[0] >= b.rings[0] && x[1] <= b.rings[1] && x[2] <= b.rings[2], `rings, one cell, false: ${q.rings.map((way, i) => `${way} ${x[i]}`).join(", ")}`]; });
    put("M8", is("RINGS", (r) => r.way === "spread"), N, (l) => [wrong(l, "2") <= b.ringsTwo, `spreading rings, false: ${count(l, wrong)}`]);
    put("M9", is("DUSK"), N, (l) => [wrong(l, "1") >= b.dusk[0] && wrong(l, "2") >= b.dusk[1] && wrong(l, "4") <= b.dusk[2], `lightning, false: ${count(l, wrong)}`]);
    put("M10", is("DUSK LOOM"), N, (l) => [right(l, "calm") >= b.duskComes && right(l, "4") < right(l, "calm"), `lightning and a predator, in time: ${count(l, right)}`]);
    put("M11", [...is("DRY"), ...come], q.balls.length * (N + 1), (l) => { const x = q.balls.map(([ball]) => { const of = l.filter((r) => r.ball === ball), wet = of.filter((r) => r.set === "LOOM").map((r) => r.widths.calm[0] ?? Infinity), dry = of.find((r) => r.set === "DRY"); return [ball, wet.length ? mid(wet) : NaN, dry ? dry.widths.calm[0] ?? Infinity : NaN]; }); return [x.every(([, wet, dry]) => Math.abs(wet - dry) <= b.wet), `the calm fly's first spike, in rain and dry: ${x.map(([n, wet, dry]) => `${n} ${wet} and ${dry}`).join(", ")} degrees`]; });
    return out;
}
/** Section 24.5: the numbers of cells that beat the calm fly (fewer false where nobody comes, no fewer in time where one does), or none. */
export function beatsCalm(rows, q = MANY_RUNS) { const f = (rule) => rows.filter((r) => isFalse(r, rule)).length, t = (rule) => rows.filter((r) => COME.includes(r.set) && inTime(r, rule)).length; return q.needs.filter((n) => f(String(n)) < f("calm") && t(String(n)) >= t("calm")); }
