// WebGLEngine/brain/flyPond.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyPond-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 7 (committed at b056c8506, before this file existed).
//
// THE FLY BY THE POND. world/pondWater.mjs in the garden of brain/flyClouds.mjs, seen by the generic eye: the clouds mirrored in moving ripples, a predator and its mirror image, rain's rings on the water. Both rules of section 5 read every flight.
// The flights, their lines in the record and the forecasts' scoring; tools/ship/flyPondRun.mjs runs them. Pure: no node import, no DOM.
"use strict";
import * as B from "./flyEyeToFrame.mjs";
import * as Y from "./flyRain.mjs";
import * as R from "../world/rainGarden.mjs";
import { orderParts } from "../world/swayTree.mjs";
import { makePond, pondAtTime } from "../world/pondWater.mjs";
import { windToward, withTree } from "./flySway.mjs";
import { cloudScene, cloudLine } from "./flyClouds.mjs";
import { fires, cleanEscape } from "./flyCalm.mjs";

export const POND_RUNS = Object.freeze({ seeds: Object.freeze([601, 602, 603, 604, 605, 606, 607, 608, 609, 610]), rays: 64, branchRays: 128, cover: 0.5, winds: Object.freeze([0, 4, 10, 15]), card: Object.freeze([0, 10, 15]), rain: 25 });
export const POND_BOUNDS = Object.freeze({ stillAtMost: 0, windAtLeast: 10, calmAtMost: 1, cleanAtLeast: 18, leaveAtMost: 2, rainAtLeast: 5, perchCleanAtLeast: 9, mean: 1.5, most: 8, frames: 3 });

/** The pond of a flight: its seed's ripples in its wind. */
export const pondFor = ({ seed, U = 4 }) => makePond({ seed, speed: U, toward: windToward(seed) });
/** Everything one flight is made of: brain/flyClouds.mjs's cloudScene with the pond, and in rain on the ground the rings: at(k) -> { t, P, parts, ball, sky, pond, rings (the landings so far, or null) }. In rain, ask for the frames in order. */
export function pondScene(P0, job) {
    const A = cloudScene(P0, job), pond = pondFor(job), L = R.GARDEN.ringLife, set = A.rain && job.on === "ground" ? R.stepRings(R.makeRings(), A.rain, A.t0 - L, A.t0) : null; let upTo = A.t0;
    return { ...A, pond, at(k) { const a = A.at(k); if (set) { if (a.t < upTo) throw new Error("pondScene: rings go forward in time"); R.stepRings(set, A.rain, upTo, a.t); upTo = a.t; } return { ...a, pond: pondAtTime(pond, a.t), rings: set }; } };
}
/** One flight's cell values from the answer key: { rows, values, lights }. `only`: just these frames, in order. */
export function pondValues(kit, job, { only = null } = {}) {
    const { E } = kit, A = pondScene(kit.P, job), values = [], lights = [];
    for (const k of only || A.rows.keys()) {
        const { t, P, parts, ball, sky, pond, rings } = A.at(k), lit = sky.light, bd = Y.backdrop(E, { water: A.water, rings: rings && R.ringAges(rings, t), ball: null, mirrored: ball, sky, pond }, P, t);
        const s = parts ? withTree(E, bd, orderParts(parts, P.eye), { ball, lit }) : { values: Y.withBall(E, bd, ball, lit), through: null }; values.push(A.rain ? Y.withRain(E, P, A.rain, t, s.values, { ball, lit, through: s.through }) : s.values); lights.push(lit);
    }
    return { rows: A.rows, values, lights };
}
/** A flight, run and read by both rules: brain/flyClouds.mjs's line. */
export const runPond = (kit, job) => cloudLine(kit, job, pondValues(kit, job));

/** The registered flights of section 7.2, in order. */
export function pondJobs(q = POND_RUNS) {
    const on = "ground", kind = "alone", cover = q.cover, sets = [...q.winds.map((U) => ["POND", { on, kind, cover, U }]), ...[4, 10].map((U) => ["LOOM", { on, kind: "loom", cover, U }]), ...["recede", "vanish"].map((k) => [k.toUpperCase(), { on, kind: k, cover, U: 10 }]), ["RAIN", { on, kind, cover, U: 4, R: q.rain }], ["PERCH", { on: "branch", cover, U: 5 }], ["PERCH LOOM", { on: "branch", cover, U: 5, speed: 30 }]];
    return sets.flatMap(([set, job]) => q.seeds.map((seed) => ({ set, ...job, seed })));
}
/** Section 7.3, Q1 to Q8: { id: { held (null when a set is not whole), said } }. */
export function scorePond(rows, q = POND_RUNS, b = POND_BOUNDS) {
    const n = q.seeds.length, A = "AS IT IS", C = "CALM", of = (set, f = () => true) => rows.filter((r) => r.set === set && f(r)), bad = (a, rule) => a.filter((r) => fires(r, rule)).length, clean = (a) => a.filter((r) => cleanEscape(r, C)).length, out = {}, put = (id, full, f) => { out[id] = full ? f() : { held: null, said: "NOT READ" }; };
    const D = of("POND"), by = q.winds.map((U) => of("POND", (r) => r.U === U)), whole = by.every((a) => a.length === n), f = by.map((a) => bad(a, A)), L = of("LOOM"), G = [...of("RECEDE"), ...of("VANISH")], W = of("RAIN"), P = of("PERCH"), PL = of("PERCH LOOM"), list = q.winds.map((U, i) => `${f[i]} at ${U}`).join(", ") + " m/s";
    put("Q1", by[0].length === n, () => ({ held: f[0] <= b.stillAtMost, said: `as it is ${f[0]} of ${n} in still air` })); put("Q2", whole, () => ({ held: f.slice(1).reduce((x, y) => x + y, 0) >= b.windAtLeast, said: `as it is ${list}` })); put("Q3", whole, () => ({ held: f[2] >= f[1] && f[3] >= f[2], said: `as it is ${list}` }));
    put("Q4", whole, () => ({ held: bad(D, C) <= b.calmAtMost, said: `calm ${by.map((a, i) => `${bad(a, C)} at ${q.winds[i]}`).join(", ")} m/s` })); put("Q5", L.length === 2 * n, () => ({ held: clean(L) >= b.cleanAtLeast, said: `calm: clean in ${clean(L)} of ${L.length}` })); put("Q6", G.length === 2 * n, () => ({ held: bad(G, C) <= b.leaveAtMost, said: `calm: leaving ${bad(of("RECEDE"), C)}, vanishing ${bad(of("VANISH"), C)} of ${n}; as it is ${bad(of("RECEDE"), A)} and ${bad(of("VANISH"), A)}` }));
    put("Q7", W.length === n, () => ({ held: bad(W, A) >= b.rainAtLeast && bad(W, C) <= b.calmAtMost, said: `as it is ${bad(W, A)} of ${n}, calm ${bad(W, C)}` })); put("Q8", P.length === n && PL.length === n, () => ({ held: bad(P, C) <= b.calmAtMost && clean(PL) >= b.perchCleanAtLeast, said: `calm: ${bad(P, C)} of ${n} false, ${clean(PL)} of ${n} clean` })); return out;
}
/** C1 and C2 from the card's part: { still: [{ U, mean, most }], alone: { key, card }, loom: { key, card } }. */
export function scorePondCard(card, b = POND_BOUNDS) {
    if (!card) return Object.fromEntries(["C1", "C2"].map((id) => [id, { held: null, said: "NOT READ" }])); const s = [card.alone.key, card.alone.card].map((l) => fires(l, "CALM")), f = [card.loom.key, card.loom.card].map((l) => l.rules.CALM.at[0] ?? null);
    return { C1: { held: card.still.every((x) => x.mean <= b.mean && x.most <= b.most), said: card.still.map((x) => `${x.U} m/s: mean ${x.mean}, most ${x.most} grey levels`).join("; ") }, C2: { held: s[0] === s[1] && f[0] !== null && f[1] !== null && Math.abs(f[0] - f[1]) <= b.frames, said: `no predator: key ${s[0] ? "fires" : "silent"}, card ${s[1] ? "fires" : "silent"}; predator: key from frame ${f[0]}, card ${f[1]}` } };
}
