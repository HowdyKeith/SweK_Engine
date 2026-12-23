// WebGLEngine/brain/flyClouds.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyClouds-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 6 (committed at b8e337d60, before this file existed).
//
// THE FLY UNDER THE CLOUDS. world/cloudSky.mjs over the rain garden, seen by the generic eye: drifting cloud, the edge of a cloud's shadow going over, a predator before cloud, and the light alone falling. The looming model reads every flight twice, as it is and with the habit of
// brain/flyCalm.mjs. The flights, their lines in the record and the forecasts' scoring are here; tools/ship/flyCloudsRun.mjs runs them. Pure: no node import, no DOM.
"use strict";
import * as V from "./flyEngineView.mjs";
import * as B from "./flyEyeToFrame.mjs";
import * as Y from "./flyRain.mjs";
import * as R from "../world/rainGarden.mjs";
import { orderParts } from "../world/swayTree.mjs";
import { makeSky, skyAtTime, sunSeen, placesAt, lowAt, CLOUDS } from "../world/cloudSky.mjs";
import { windToward, withTree, spikeFrames } from "./flySway.mjs";
import { calmScene, readCalm, fires, cleanEscape, RULES, CALM_RUNS } from "./flyCalm.mjs";

const STEP = B.STIM.step;
export const READ = Object.freeze({ "AS IT IS": RULES["AS IT IS"], CALM: RULES.CALM });
export const CLOUD_RUNS = Object.freeze({ seeds: Object.freeze([501, 502, 503, 504, 505, 506, 507, 508, 509, 510]), rays: 64, branchRays: 128, frames: 200, wind: 4, high: 10, search: 1500, middle: 100, loomEdge: 157, snapAt: 50, snapFrames: 150, snaps: Object.freeze([100, 10, 1]), line: 200, covers: Object.freeze([0.5, 0.85, 1]) });
export const CLOUD_BOUNDS = Object.freeze({ driftAtMost: 1, edgeAtMost: 1, wideLow: 43, wideHigh: 63, leaveAtLeast: 5, calmAtMost: 1, slowAtMost: 1, snapAtLeast: 5, rainAtMost: 1, perchAtMost: 1, cleanAtLeast: 9, lengthLow: 200, lengthHigh: 450, softLow: 65, softHigh: 150, mean: 1.5, most: 8, frames: 3 });

/** When (s) the sun's light on the garden falls (way -1) or rises (way 1) fastest between 1 s and `search`, and how fast (share of the sun a second). */
export function fastestEdge(sky, way, search = CLOUD_RUNS.search) { const dt = 0.25, n = Math.round(search / dt), a = Array.from({ length: n + 5 }, (_, i) => sunSeen(sky, i * dt)); let best = -Infinity, at = 0; for (let i = 4; i <= n; i++) { const g = way * (a[i + 2] - a[i - 2]); if (g > best) { best = g; at = i * dt; } } return { at, rate: best }; }
/** The sky of a flight: its seed's wind, clouds and sun. */
export const skyFor = ({ seed, cover = 0.5, U = CLOUD_RUNS.wind }) => makeSky({ cover, speed: U, toward: windToward(seed), seed });
/** Everything one flight is made of, in flySway.swayScene's shape with the sky added: at(k) -> { t, P, parts, ball, sky }. job = { on: "ground" | "branch", kind, seed, cover, U, R, edge: "fall" | "rise", snap (frames), speed, frames }. */
export function cloudScene(P0, job, q = CLOUD_RUNS) {
    const sky = skyFor(job); if (job.on === "branch") { const A = calmScene(P0, { U: job.U, seed: job.seed, speed: job.speed || 0 }); return { ...A, sky, at(k) { const a = A.at(k); return { ...a, sky: skyAtTime(sky, a.t) }; } }; }
    if (!Y.FLIGHTS.includes(job.kind)) throw new Error(`cloudScene: ${job.kind} -- ${Y.FLIGHTS.join(", ")}`);
    const rows = Y.flightRows(job.kind, { frames: job.snap ? q.snapFrames : job.frames || q.frames }), toward = windToward(job.seed), blow = 100 * (job.U ?? q.wind), rain = job.R > 0 ? R.makeRain(job.R, job.seed, [blow * toward[0], blow * toward[1]]) : null, water = job.R > 0 ? R.makeWater(R.steadyFilm(job.R)) : null;
    const t0 = job.edge ? fastestEdge(sky, job.edge === "fall" ? -1 : 1).at - (job.kind === "alone" ? q.middle : q.loomEdge) * STEP : Y.RAIN_RUNS.start, still = job.snap ? skyAtTime(sky, t0) : null;
    return { rows, t0, rain, water, sky, rest: P0, at(k) { const t = t0 + k * STEP, r = rows[k], lit = job.snap ? sky.open + sky.sun * (1 - Math.min(1, Math.max(0, (k - q.snapAt + 1) / job.snap))) : null; return { t, P: P0, parts: null, ball: r ? V.bodyAt(P0, r.az, r.el, r.dist, B.STIM.r) : null, sky: job.snap ? { ...still, light: lit } : skyAtTime(sky, t) }; } };
}
/** One flight's cell values from the answer key: { rows, values, lights (on the ground, each frame) }. `only`: just these frames. */
export function cloudValues(kit, job, { only = null } = {}) {
    const { E } = kit, A = cloudScene(kit.P, job), values = [], lights = []; let last = null;
    for (const k of only || A.rows.keys()) {
        const { t, P, parts, ball, sky } = A.at(k), lit = sky.light; let bd; if (job.snap && last && last.lit === lit) bd = last.bd; else bd = Y.backdrop(E, { water: A.water, rings: null, ball: null, sky }, P, t); last = { lit, bd };
        const s = parts ? withTree(E, bd, orderParts(parts, P.eye), { ball, lit }) : { values: Y.withBall(E, bd, ball, lit), through: null }; values.push(A.rain ? Y.withRain(E, P, A.rain, t, s.values, { ball, lit, through: s.through }) : s.values); lights.push(lit);
    }
    return { rows: A.rows, values, lights };
}
/** A flight's line in the record: under each rule the frames with a spike and the predator's width in each; the light at the start and the end; the most any cell changed in a frame, grey levels, in a flight with no predator. */
export function cloudLine(kit, job, { rows, values, lights = [] }) {
    const r = readCalm(kit, values, READ), wide = (k) => { const q = rows[Math.min(k, rows.length - 1)]; return q ? Math.round(10 * q.theta) / 10 : null; }; let step = 0; if (rows.every((x) => !x)) for (let k = 1; k < values.length; k++) for (let c = 0; c < values[k].length; c++) step = Math.max(step, Math.abs(values[k][c] - values[k - 1][c]));
    return { ...job, n: rows.length, from: job.on === "branch" ? CALM_RUNS.settle : 0, light: [lights[0], lights[lights.length - 1]].map((x) => Math.round(1000 * x) / 1000), step: Math.round(25500 * step) / 100, rules: Object.fromEntries(Object.entries(r.rules).map(([n, x]) => { const at = spikeFrames(x.spikes); return [n, { at, wide: at.map(wide) }]; })) };
}
export const runCloud = (kit, job) => cloudLine(kit, job, cloudValues(kit, job));

/** The registered flights of section 6.3, in order. */
export function cloudJobs(q = CLOUD_RUNS) {
    const on = "ground", kind = "alone", U = q.wind, sets = [...[[0.5, 0], [0.5, 4], [0.5, 10], [0.5, 15], [0.3, 10], [0.85, 10]].map(([cover, U]) => ["DRIFT", { on, kind, cover, U }]), ["SHADE", { on, kind, cover: 0.5, U: q.high, edge: "fall" }], ["SUN", { on, kind, cover: 0.5, U: q.high, edge: "rise" }], ...[0.5, 0.85].map((cover) => ["LOOM", { on, kind: "loom", cover, U }]),
        ["LOOM SHADE", { on, kind: "loom", cover: 0.5, U, edge: "fall" }], ...["recede", "vanish"].map((k) => [k.toUpperCase(), { on, kind: k, cover: 0.85, U }]), ...q.snaps.map((snap) => ["SNAP", { on, kind, cover: 0.5, U, snap }]), ["RAIN", { on, kind, cover: 0.85, U, R: 25 }], ["PERCH", { on: "branch", cover: 0.5, U: 5 }], ["PERCH LOOM", { on: "branch", cover: 0.5, U: 5, speed: 30 }]];
    return sets.flatMap(([set, job]) => q.seeds.map((seed) => ({ set, ...job, seed })));
}
/** The low cloud's shadows along the wind for `km` kilometres of a seed's sky: each shadow's length (under 60 percent of the light a clear sun gives) and each falling edge's (from the last place with over 93 percent of the sun to the first under 9), metres. */
export function shadowLengths(seed, km = CLOUD_RUNS.line, cover = 0.5) {
    const sky = skyFor({ seed, cover }), p = placesAt(sky, 0).low, w = sky.toward, h = 0.004, lengths = [], edges = []; let from = -1, top = -1;
    for (let i = 0, n = Math.round(km / h); i < n; i++) { const s = Math.exp(-CLOUDS.sigma * lowAt(sky, p[0] - i * h * w[0], p[1] - i * h * w[1])), dark = (sky.open + sky.sun * s) / (sky.open + sky.sun) < 0.6; if (dark && from < 0) from = i; if (!dark && from >= 0) { lengths.push(1000 * h * (i - from)); from = -1; } if (s > 0.93) top = i; if (s < 0.09 && top >= 0) { edges.push(1000 * h * (i - top)); top = -1; } }
    return { lengths, edges };
}
const median = (a) => { const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
/** The shadows of every registered seed together, for the record. */
export function shadowSizes(q = CLOUD_RUNS) { const all = q.seeds.map((s) => shadowLengths(s)), L = all.flatMap((x) => x.lengths), S = all.flatMap((x) => x.edges), mean = (a) => a.reduce((x, y) => x + y, 0) / a.length; return { shadows: L.length, length: median(L), lengthMean: Math.round(mean(L)), edges: S.length, edge: median(S), edgeMean: Math.round(mean(S)) }; }

/** Section 6.4, N1 to N10 and W1: { id: { held (null when a set is not whole), said } }. */
export function scoreClouds(rows, shadows, q = CLOUD_RUNS, b = CLOUD_BOUNDS) {
    const n = q.seeds.length, of = (set, f = () => true) => rows.filter((r) => r.set === set && f(r)), bad = (a, rule) => a.filter((r) => fires(r, rule)).length, out = {}, put = (id, full, f) => { out[id] = full ? f() : { held: null, said: "NOT READ" }; }, first = (r, rule) => { const x = r.rules[rule]; return x.at.length ? x.wide[0] : null; }, good = (a, rule) => a.filter((r) => { const w = first(r, rule); return w !== null && w >= b.wideLow && w <= b.wideHigh; }).length, span = (a, rule) => { const w = a.map((r) => first(r, rule)).filter((x) => x !== null); return w.length ? `${Math.min(...w)} to ${Math.max(...w)} degrees` : "none"; };
    const D = of("DRIFT"), e = [...of("SHADE"), ...of("SUN")], L = of("LOOM"), LS = of("LOOM SHADE"), G = [...of("RECEDE"), ...of("VANISH")], S = q.snaps.map((s) => of("SNAP", (r) => r.snap === s)), W = of("RAIN"), P = of("PERCH"), PL = of("PERCH LOOM");
    put("N1", D.length === 6 * n, () => ({ held: bad(D, "AS IT IS") <= b.driftAtMost, said: `as it is ${bad(D, "AS IT IS")} of ${D.length} false, calm ${bad(D, "CALM")}; a cell changed by at most ${Math.max(...D.map((r) => r.step))} grey levels a frame` })); put("N2", e.length === 2 * n, () => ({ held: bad(e, "AS IT IS") <= b.edgeAtMost, said: `as it is: shade ${bad(of("SHADE"), "AS IT IS")}, sun ${bad(of("SUN"), "AS IT IS")} of ${n}; calm ${bad(e, "CALM")}` }));
    put("N3", L.length === 2 * n, () => ({ held: good(L, "AS IT IS") === L.length, said: `as it is: ${good(L, "AS IT IS")} of ${L.length}, ${span(L, "AS IT IS")}; calm ${span(L, "CALM")}` })); put("N4", LS.length === n, () => ({ held: ["AS IT IS", "CALM"].every((r) => good(LS, r) === n), said: ["AS IT IS", "CALM"].map((r) => `${r.toLowerCase()}: ${good(LS, r)} of ${n}, ${span(LS, r)}`).join("; ") }));
    put("N5", G.length === 2 * n, () => ({ held: bad(G, "AS IT IS") >= b.leaveAtLeast, said: `as it is: leaving ${bad(of("RECEDE"), "AS IT IS")}, vanishing ${bad(of("VANISH"), "AS IT IS")} of ${n}` })); put("N6", G.length === 2 * n, () => ({ held: bad(G, "CALM") <= b.calmAtMost, said: `calm: leaving ${bad(of("RECEDE"), "CALM")}, vanishing ${bad(of("VANISH"), "CALM")} of ${n}` }));
    const whole = S.every((s) => s.length === n), by = (rule) => q.snaps.map((s, i) => `${bad(S[i], rule)} in ${s / 100} s`).join(", "); put("N7", whole, () => ({ held: bad(S[0], "AS IT IS") <= b.slowAtMost && bad(S[S.length - 1], "AS IT IS") >= b.snapAtLeast, said: `as it is: ${by("AS IT IS")}` })); put("N8", whole, () => ({ held: bad(S.flat(), "CALM") <= b.calmAtMost, said: `calm: ${by("CALM")}` }));
    put("N9", W.length === n, () => ({ held: bad(W, "AS IT IS") <= b.rainAtMost, said: `as it is ${bad(W, "AS IT IS")} of ${n}, calm ${bad(W, "CALM")}` })); put("N10", P.length === n && PL.length === n, () => { const c = PL.filter((r) => cleanEscape(r, "CALM")).length; return { held: bad(P, "CALM") <= b.perchAtMost && c >= b.cleanAtLeast, said: `calm: ${bad(P, "CALM")} of ${n} false, ${c} of ${n} clean` }; });
    put("W1", !!shadows, () => ({ held: shadows.length >= b.lengthLow && shadows.length <= b.lengthHigh && shadows.edge >= b.softLow && shadows.edge <= b.softHigh, said: `${shadows.shadows} shadows, median ${Math.round(shadows.length)} m, mean ${shadows.lengthMean}; ${shadows.edges} edges, median ${Math.round(shadows.edge)} m, mean ${shadows.edgeMean}` })); return out;
}
/** C1 and C2 from the card's part: { still: [{ cover, mean, most }], shade: { key, card }, loom: { key, card } }. */
export function scoreCloudCard(card, b = CLOUD_BOUNDS) {
    if (!card) return Object.fromEntries(["C1", "C2"].map((id) => [id, { held: null, said: "NOT READ" }])); const s = [card.shade.key, card.shade.card].map((l) => fires(l, "AS IT IS")), f = [card.loom.key, card.loom.card].map((l) => l.rules["AS IT IS"].at[0] ?? null);
    return { C1: { held: card.still.every((x) => x.mean <= b.mean && x.most <= b.most), said: card.still.map((x) => `cover ${x.cover}: mean ${x.mean}, most ${x.most} grey levels`).join("; ") }, C2: { held: !s[0] && !s[1] && f[0] !== null && f[1] !== null && Math.abs(f[0] - f[1]) <= b.frames, said: `shade: key ${s[0] ? "fires" : "silent"}, card ${s[1] ? "fires" : "silent"}; loom: key from frame ${f[0]}, card ${f[1]}` } };
}
