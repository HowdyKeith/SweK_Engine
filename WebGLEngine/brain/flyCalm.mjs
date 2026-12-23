// WebGLEngine/brain/flyCalm.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyCalm-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 5 (committed at bd151ad10, before this file existed).
//
// A LOOMING EYE THAT GETS USED TO MOTION. A looming cell (brain/flyModelFast.mjs) is on when the weakest of its four arms passes a level. That level is 2 as it stands, and on a swaying branch it is passed all the time. Here the level can be fixed higher (FIRM), or follow
// what the eye has been seeing (CALM): it climbs in a fifth of a second and falls back in two. The detector and the Giant Fiber are not changed; the arms are read from the detector's own tables. Every rule reads the same drawn flight, so a difference between rules is the rule's.
// The idea is after Drews et al. 2020 (Current Biology 30:209-221), where fly motion vision turns itself down in busy surroundings; the place, the form and the four numbers are this repo's, chosen on practice flights. No claim about a real fly.
"use strict";
import * as M from "./flyEmdLplc2Gf.mjs";
import * as B from "./flyEyeToFrame.mjs";
import * as V from "./flyEngineView.mjs";
import * as Y from "./flyRain.mjs";
import { createFastModel, boxCorners, boxAt } from "./flyModelFast.mjs";
import { stormValues, STORMS } from "./flyStorm.mjs";
import { swayScene, withTree, spikeFrames, SWAY_RUNS } from "./flySway.mjs";
import { orderParts } from "../world/swayTree.mjs";

/** The four rules of section 5.1: a level to start from, and for CALM how many times the followed signal is added, and how fast (s) it is followed up and down. */
export const RULES = Object.freeze({ "AS IT IS": Object.freeze({ level: 2 }), FLOOR: Object.freeze({ level: 20 }), FIRM: Object.freeze({ level: 1000 }), CALM: Object.freeze({ level: 20, gain: 20, up: 0.2, down: 2 }) });
export const CALM_RUNS = Object.freeze({ seeds: Object.freeze([401, 402, 403, 404, 405, 406, 407, 408, 409, 410]), rays: 128, frames: 207, settle: 50, az: 60, winds: Object.freeze([2, 5, 10, 15]), pale: 0.1, palePerch: 0.2 });
export const CALM_BOUNDS = Object.freeze({ wideFrom: 30, noisyAtLeast: 9, falseAtMost: 2, floorAtLeast: 8, cleanAtLeast: 28, speedAtLeast: 18, rainAtMost: 1, groundAtMost: 5, onTime: 1, late: 2, paleAtLeast: 9, paleFirmAtMost: 1, palePerchAtMost: 5 });

/** A level that follows the eye: at() is the level now; saw(top) takes this frame's strongest weakest-arm, for the next frame's level. */
export function createLevel({ level, gain = 0, up = 1, down = 1 }, dt = M.PARAMS.step) {
    for (const [k, x] of Object.entries({ level, gain, up, down })) if (!(Number.isFinite(x) && x >= 0) || ((k === "up" || k === "down") && x < dt)) throw new Error(`createLevel: ${k} ${x} -- a number at least ${k === "up" || k === "down" ? dt : 0}`);
    let e = 0; return { at: () => level + gain * e, saw(top) { const x = Math.max(0, top); e += (dt / (x > e ? up : down)) * (x - e); } };
}
/** createFastModel that also says how strong each cell's weakest arm is: step(frame) -> { nAct (at the model's own level), weakest (one a cell, REUSED) }. */
export function createArmModel({ w = B.FRAME.w, h = B.FRAME.h, units }) {
    const m = createFastModel({ w, h, units }), c = boxCorners(w, h, m.units.map((u) => u.x), m.units.map((u) => u.y), m.params.rfSide), weakest = new Float64Array(m.units.length); let first = true;
    return { units: m.units, step(frame) {
        const r = m.step(frame), { Ih, Iv } = m.tables(); if (first) { first = false; weakest.fill(0); return { nAct: 0, weakest }; }
        for (let k = 0; k < weakest.length; k++) { const o = 16 * k; weakest[k] = Math.min(boxAt(Ih, c, o), -boxAt(Ih, c, o + 4), boxAt(Iv, c, o + 8), -boxAt(Iv, c, o + 12)); } return { nAct: r.nAct, weakest };
    } };
}
/** The looming model under a rule, in createFastModel's shape: step(frame) -> { nAct, active, level }. `level`: a createLevel to go on with, so that a model started afresh keeps what the eye has got used to. */
export function createCalmModel({ w = B.FRAME.w, h = B.FRAME.h, units, rule = RULES.CALM, level = createLevel(rule) }) {
    const m = createArmModel({ w, h, units }), active = new Uint8Array(m.units.length);
    return { units: m.units, step(frame) { const { weakest } = m.step(frame), at = level.at(); let n = 0, top = 0; for (let k = 0; k < active.length; k++) { const x = weakest[k]; if (x > top) top = x; n += active[k] = x > at ? 1 : 0; } level.saw(top); return { nAct: n, active, level: at }; } };
}
/** A flight's cell values read by every rule at once: { top (each frame's strongest weakest-arm), rules: { name: { nAct, spikes (s) } } }. */
export function readCalm(kit, values, rules = RULES) {
    const m = createArmModel({ units: kit.units }), names = Object.keys(rules), L = names.map((n) => createLevel(rules[n])), nAct = names.map(() => []), top = [], scale = (B.FRAME.w * B.FRAME.h) / kit.units.length;
    for (const v of values) { const { weakest } = m.step(B.eyeFrame(kit.map, v)); let t = 0; for (const x of weakest) if (x > t) t = x; L.forEach((l, i) => { const at = l.at(); let n = 0; for (const x of weakest) if (x > at) n++; nAct[i].push(n); l.saw(t); }); top.push(t); }
    return { top, rules: Object.fromEntries(names.map((n, i) => [n, { nAct: nAct[i], spikes: M.gfSimulate(nAct[i].map((x) => x * scale)).spikes }])) };
}

// ---- the flights ------------------------------------------------------------------------------------------------------------------------------------------------

/** A flight on the branch: swayScene's, with the predator (if `speed`, cm/s) flying at the eye where the eye is. job = { U, R, seed, speed }. Returns swayScene's shape; rows are null until it comes, then { az, el, dist, theta }. */
export function calmScene(P0, job, q = CALM_RUNS) {
    const { U, R = 0, seed, speed = 0 } = job, A = swayScene(P0, { kind: "alone", U, R, seed, seat: "ride", dist: SWAY_RUNS.mid, frames: q.frames }), come = speed ? B.stimulus("loom", { speed, az: q.az }) : null, rows = come ? [...Array(q.settle).fill(null), ...come] : A.rows;
    return { ...A, rows, at(k) { const a = A.at(k), r = rows[k]; return { ...a, ball: r ? V.bodyAt({ ...A.rest, eye: a.P.eye }, r.az, r.el, r.dist, B.STIM.r) : null }; } };
}
/** The cell values of a flight on the branch. `pale`: the share of the predator's contrast kept. `only`: just these frames. */
export function branchValues(kit, job, { only = null } = {}) {
    const { E } = kit, A = calmScene(kit.P, job), values = []; let bd = null;
    for (const k of only || A.rows.keys()) {
        const { t, P, parts, ball } = A.at(k); if (!bd || bd.P !== P) bd = Y.backdrop(E, { water: A.water, rings: null, ball: null }, P, A.t0); const order = orderParts(parts, P.eye), one = (b) => { const s = withTree(E, bd, order, { ball: b }); return A.rain ? Y.withRain(E, P, A.rain, t, s.values, { ball: b, through: s.through }) : s.values; };
        const v = one(ball); if (ball && job.pale) { const without = one(null); for (let c = 0; c < v.length; c++) v[c] = without[c] + job.pale * (v[c] - without[c]); } values.push(v);
    }
    return { rows: A.rows, values };
}
/** A pale predator coming at the fly on the ground, in rain. */
export function paleValues(kit, { R: rate, seed, pale }) {
    const { rows, values } = Y.flightValues(kit, { kind: "loom", R: rate, seed }), without = Y.flightValues(kit, { kind: "alone", R: rate, seed, frames: rows.length }).values;
    return { rows, values: values.map((v, k) => v.map((x, c) => without[k][c] + pale * (x - without[k][c]))) };
}
/** The cell values of any registered flight. */
export function calmValues(kit, job) {
    if (job.on === "branch") return branchValues(kit, job); const ground = { R: job.R, seed: job.seed };
    if (job.pale) return paleValues(kit, job); if (job.kind === "dusk") return stormValues(kit, { ...ground, kind: "alone", storm: STORMS.dusk }); if (job.kind === "rings") return Y.flightValues(kit, { ...ground, kind: "alone", rings: true });
    if (!["recede", "vanish", "loom"].includes(job.kind)) throw new Error(`calmValues: ${job.kind} -- a registered kind of flight`); return Y.flightValues(kit, { ...ground, kind: job.kind });
}
/** A flight's line in the record: under each rule the frames with a spike, the predator's width in each (null when none), and how strong the strongest cell got once settled. */
export function calmLine(kit, job, { rows, values }) {
    const r = readCalm(kit, values), from = job.on === "branch" ? CALM_RUNS.settle : 0, wide = (k) => { const q = rows[Math.min(k, rows.length - 1)]; return q ? Math.round(10 * q.theta) / 10 : null; };
    return { ...job, n: rows.length, from, top: Number(Math.max(...r.top.slice(from)).toPrecision(4)), rules: Object.fromEntries(Object.entries(r.rules).map(([n, x]) => { const at = spikeFrames(x.spikes); return [n, { at, wide: at.map(wide) }]; })) };
}
export const runCalm = (kit, job) => calmLine(kit, job, calmValues(kit, job));

/** The registered flights of section 5.3, in order. */
export function calmJobs(q = CALM_RUNS) {
    const on = "branch", sets = [...q.winds.map((U) => ["PERCH", { on, U, R: 0 }]), ["PERCH RAIN", { on, U: 5, R: 25 }], ...[2, 5, 10].map((U) => ["PERCH LOOM", { on, U, R: 0, speed: 30 }]), ...[15, 60].map((speed) => ["PERCH SPEED", { on, U: 5, R: 0, speed }]), ["PALE PERCH", { on, U: 5, R: 0, speed: 30, pale: q.palePerch }],
        ...["recede", "vanish", "rings", "dusk"].map((kind) => [kind.toUpperCase(), { on: "ground", kind, R: 50 }]), ["LOOM", { on: "ground", kind: "loom", R: 25 }], ["PALE", { on: "ground", kind: "loom", R: 10, pale: q.pale }]];
    return sets.flatMap(([set, job]) => q.seeds.map((seed) => ({ set, ...job, seed })));
}

// ---- the forecasts ----------------------------------------------------------------------------------------------------------------------------------------------

/** Did the rule fire at all once settled? */
export const fires = (line, rule) => line.rules[rule].at.some((k) => k >= line.from);
/** A clean escape: the first spike once settled comes with the predator at least 30 degrees wide, before the last frame. */
export function cleanEscape(line, rule, b = CALM_BOUNDS) { const { at, wide } = line.rules[rule], i = at.findIndex((k) => k >= line.from); return i >= 0 && wide[i] !== null && wide[i] >= b.wideFrom && at[i] < line.n - 1; }
/** Section 5.4, K1 to K13: { id: { held (null when a set is not whole), said } }. */
export function scoreCalm(rows, q = CALM_RUNS, b = CALM_BOUNDS) {
    const n = q.seeds.length, of = (set, f = () => true) => rows.filter((r) => r.set === set && f(r)), wind = (U) => (r) => r.U === U, bad = (a, rule) => a.filter((r) => fires(r, rule)).length, clean = (a, rule) => a.filter((r) => cleanEscape(r, rule)).length, out = {}, put = (id, full, f) => { out[id] = full ? f() : { held: null, said: "NOT READ" }; };
    const P = of("PERCH"), whole = P.length === 4 * n, by = (rule) => q.winds.map((U) => `${bad(of("PERCH", wind(U)), rule)} at ${U} m/s`).join(", "), L = of("PERCH LOOM"), S = of("PERCH SPEED"), W = of("PERCH RAIN"), G = ["RECEDE", "VANISH", "RINGS", "DUSK"].map((s) => of(s)), F = of("LOOM"), pale = of("PALE"), pp = of("PALE PERCH");
    put("K1", whole, () => ({ held: bad(of("PERCH", wind(5)), "AS IT IS") >= b.noisyAtLeast && bad(of("PERCH", wind(10)), "AS IT IS") >= b.noisyAtLeast, said: `as it is: ${by("AS IT IS")}` })); for (const [id, rule] of [["K2", "CALM"], ["K3", "FIRM"]]) put(id, whole, () => ({ held: bad(P, rule) <= b.falseAtMost, said: `${rule.toLowerCase()}: ${by(rule)}` }));
    put("K4", whole, () => ({ held: bad(of("PERCH", wind(10)), "FLOOR") >= b.floorAtLeast, said: `floor: ${by("FLOOR")}` })); for (const [id, rule] of [["K5", "CALM"], ["K6", "FIRM"]]) put(id, L.length === 3 * n, () => ({ held: clean(L, rule) >= b.cleanAtLeast, said: `${rule.toLowerCase()}: ${[2, 5, 10].map((U) => `${clean(of("PERCH LOOM", wind(U)), rule)} at ${U} m/s`).join(", ")} clean` }));
    put("K7", S.length === 2 * n, () => ({ held: clean(S, "CALM") >= b.speedAtLeast, said: `calm: ${[15, 60].map((v) => `${clean(S.filter((r) => r.speed === v), "CALM")} at ${v} cm/s`).join(", ")} clean` })); put("K8", W.length === n, () => ({ held: bad(W, "CALM") <= b.rainAtMost, said: `calm in rain: ${bad(W, "CALM")} of ${n}` }));
    put("K9", G.every((g) => g.length === n), () => ({ held: bad(G.flat(), "CALM") <= b.groundAtMost, said: `calm: leaving ${bad(G[0], "CALM")}, vanishing ${bad(G[1], "CALM")}, rings ${bad(G[2], "CALM")}, lightning ${bad(G[3], "CALM")}` }));
    const first = (r, rule, from = b.wideFrom) => { const x = r.rules[rule], i = x.wide.findIndex((w) => w !== null && w >= from); return i < 0 ? Infinity : x.at[i]; }, gap = (rule) => F.map((r) => first(r, rule, 0) - first(r, "AS IT IS")), say = (rule) => `${rule.toLowerCase()} later by ${gap(rule).join(", ")} frames`;
    put("K10", F.length === n, () => ({ held: gap("CALM").every((g) => g <= b.onTime), said: say("CALM") })); put("K11", F.length === n, () => ({ held: gap("FIRM").every((g) => g >= b.late), said: say("FIRM") }));
    const got = (rule) => pale.filter((r) => first(r, rule) < Infinity).length; put("K12", pale.length === n, () => ({ held: got("CALM") >= b.paleAtLeast && got("FIRM") <= b.paleFirmAtMost, said: `pale: calm ${got("CALM")}, firm ${got("FIRM")} of ${n}` })); put("K13", pp.length === n, () => ({ held: clean(pp, "CALM") <= b.palePerchAtMost, said: `pale from the branch: calm ${clean(pp, "CALM")} of ${n} clean` })); return out;
}
/** C1, from the card's part: [{ key, card }] for PERCH and PERCH LOOM. */
export function scoreCalmCard(card) { if (!card) return { C1: { held: null, said: "NOT READ" } }; const [a, c] = card, x = [a.key, a.card].map((l) => fires(l, "CALM")), y = [c.key, c.card].map((l) => cleanEscape(l, "CALM")); return { C1: { held: !x[0] && !x[1] && y[0] && y[1], said: `no predator: key ${x[0] ? "fires" : "silent"}, card ${x[1] ? "fires" : "silent"}; predator: key ${y[0] ? "clean" : "not clean"}, card ${y[1] ? "clean" : "not clean"}` } }; }
