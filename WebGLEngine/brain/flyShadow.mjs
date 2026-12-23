// WebGLEngine/brain/flyShadow.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyShadow-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 8 (committed at 402b222a2, before this file existed).
//
// THE FLY AND THE PREDATOR'S SHADOW. world/ballShadow.mjs in the garden under section 6's sun, seen by the generic eye: a shadow that runs over the fly with its predator drawn or not, and section 1's predators with and without one.
// The flights, their lines in the record and the forecasts' scoring; tools/ship/flyShadowRun.mjs runs them. Pure: no node import, no DOM.
"use strict";
import * as B from "./flyEyeToFrame.mjs";
import * as V from "./flyEngineView.mjs";
import * as Y from "./flyRain.mjs";
import { makeSky, skyAtTime } from "../world/cloudSky.mjs";
import { shadeOf } from "../world/ballShadow.mjs";
import { dirOf } from "./flyEyeView.mjs";
import { windToward } from "./flySway.mjs";
import { cloudLine } from "./flyClouds.mjs";
import { fires, cleanEscape } from "./flyCalm.mjs";

export const SHADOW_RUNS = Object.freeze({ seeds: Object.freeze([701, 702, 703, 704, 705, 706, 707, 708, 709, 710]), rays: 64, az: 60, highEl: 45, slantEl: 30,
    sizes: Object.freeze({ SMALL: Object.freeze({ r: 1.5, up: 20, speed: 30, from: 55, beyond: 10, off: 12 }), BIG: Object.freeze({ r: 10, up: 150, speed: 300, from: 350, beyond: 50, off: 40 }) }) });
export const SHADOW_BOUNDS = Object.freeze({ smallAtLeast: 3, bigAtLeast: 8, calmBigAtLeast: 5, pastAtMost: 2, greyAtMost: 0, cleanAtLeast: 18, slantAtLeast: 8, moved: 3, pairs: 8, leaveAtMost: 3, bodyAtMost: 2, mean: 1, most: 8, frames: 3 });
const STEP = B.STIM.step;

/** Where a flyer's shadow is on the ground ([x, z], its middle) in each frame: OVER comes straight at the fly and over it, PAST goes by from front to back. */
export function shadowPath(P0, set, size, q = SHADOW_RUNS) {
    const Z = q.sizes[size]; if (!Z || (set !== "OVER" && set !== "PAST")) throw new Error(`shadowPath: ${set} ${size} -- OVER or PAST, SMALL or BIG`);
    const u = V.toWorld(P0, dirOf(q.az, 0)), w = V.toWorld(P0, dirOf(q.az + 90, 0)), long = set === "OVER" ? Z.from + Z.beyond : 2 * Z.from, n = Math.round(long / (Z.speed * STEP)) + 1;
    return Array.from({ length: n }, (_, k) => { const s = Z.speed * STEP * k, [a, b] = set === "OVER" ? [Z.from - s, 0] : [Z.off, s - Z.from]; return [P0.eye[0] + a * u[0] + b * w[0], P0.eye[2] + a * u[2] + b * w[2]]; });
}
/** Everything one flight is made of, in the shape of brain/flyClouds.mjs's cloudScene, so the card's cardScene draws it too: at(k) -> { t, P, parts, ball (as the eye sees it, or null), sky, shade (what the ball does to the ground, or null) }. */
export function shadowScene(P0, job, q = SHADOW_RUNS) {
    const sky = makeSky({ cover: job.cover, speed: 0, toward: windToward(job.seed), seed: job.seed }), t0 = Y.RAIN_RUNS.start; let rows, bodies;
    if (job.size) { const Z = q.sizes[job.size], D = sky.sunDir; bodies = shadowPath(P0, job.set === "PAST" ? "PAST" : "OVER", job.size, q).map(([x, z]) => ({ c: [x + (Z.up * D[0]) / D[1], Z.up, z + (Z.up * D[2]) / D[1]], r: Z.r, kind: "ball" })); rows = bodies.map((b) => { if (job.show === "SHADOW") return null; const dist = Math.hypot(...b.c.map((x, i) => x - P0.eye[i])); return { dist, theta: B.ballAngleDeg(b.r, dist) }; }); }
    else { rows = Y.flightRows(job.kind).map((r) => r && { ...r, az: job.az ?? r.az, el: job.el }); bodies = rows.map((r) => (r ? V.bodyAt(P0, r.az, r.el, r.dist, B.STIM.r) : null)); }
    return { rows, t0, rain: null, water: null, sky, rest: P0, at(k) { const t = t0 + k * STEP, now = skyAtTime(sky, t); return { t, P: P0, parts: null, ball: rows[k] ? bodies[k] : null, sky: now, shade: job.show === "BODY" ? null : shadeOf(bodies[k], now) }; } };
}
/** One flight's cell values from the answer key: { rows, values, lights }. `only`: just these frames. */
export function shadowValues(kit, job, { only = null } = {}) {
    const A = shadowScene(kit.P, job), values = [], lights = []; for (const k of only || A.rows.keys()) { const { t, P, ball, sky, shade } = A.at(k); values.push(Y.withBall(kit.E, Y.backdrop(kit.E, { water: null, rings: null, ball: null, sky, shade }, P, t), ball, sky.light)); lights.push(sky.light); } return { rows: A.rows, values, lights };
}
/** A flight, run and read by both rules: brain/flyClouds.mjs's line. */
export const runShadow = (kit, job) => cloudLine(kit, job, shadowValues(kit, job));

/** The registered flights of sections 8.2 and 8.4, in order. `show`: SHADOW (it casts and is not drawn), BODY (drawn, casts nothing) or BOTH. */
export function shadowJobs(q = SHADOW_RUNS) {
    const sizes = Object.keys(q.sizes), sets = [...sizes.flatMap((size) => ["SHADOW", "BODY", "BOTH"].map((show) => ["OVER", { size, show, cover: 0 }])), ...sizes.map((size) => ["PAST", { size, show: "SHADOW", cover: 0 }]), ["GREY", { size: "BIG", show: "SHADOW", cover: 1 }], ...[["LOOM", "loom", 0], ["HIGH", "loom", q.highEl], ["RECEDE", "recede", 0], ["VANISH", "vanish", 0], ["SLANT", "loom", q.slantEl]].flatMap(([set, kind, el]) => ["BOTH", "BODY"].map((show) => [set, { kind, el, show, cover: 0 }]))];
    return sets.flatMap(([set, job]) => q.seeds.map((seed) => ({ set, on: "ground", ...job, seed })));
}
/** Sections 8.3 and 8.4, S1 to S11: { id: { held (null when a set is not whole), said } }. */
export function scoreShadow(rows, q = SHADOW_RUNS, b = SHADOW_BOUNDS) {
    const n = q.seeds.length, A = "AS IT IS", C = "CALM", of = (sets, show, size) => rows.filter((r) => sets.includes(r.set) && r.show === show && (!size || r.size === size)), bad = (a, rule) => a.filter((r) => fires(r, rule)).length, out = {}, put = (id, a, full, f) => { out[id] = a.length === full ? f(a) : { held: null, said: "NOT READ" }; }, say = (a) => `as it is ${bad(a, A)} of ${a.length}, calm ${bad(a, C)}`;
    put("S1", of(["OVER"], "SHADOW", "SMALL"), n, (a) => ({ held: bad(a, A) >= b.smallAtLeast, said: say(a) })); put("S2", of(["OVER"], "SHADOW", "BIG"), n, (a) => ({ held: bad(a, A) >= b.bigAtLeast, said: say(a) })); put("S3", of(["OVER"], "SHADOW", "BIG"), n, (a) => ({ held: bad(a, C) >= b.calmBigAtLeast, said: say(a) }));
    put("S4", of(["PAST"], "SHADOW"), 2 * n, (a) => ({ held: bad(a, C) <= b.pastAtMost, said: say(a) })); put("S5", of(["GREY"], "SHADOW"), n, (a) => ({ held: bad(a, A) <= b.greyAtMost && bad(a, C) <= b.greyAtMost, said: say(a) }));
    put("S6", of(["LOOM", "HIGH"], "BOTH"), 2 * n, (a) => { const clean = (set) => a.filter((r) => r.set === set && cleanEscape(r, C)).length, x = [clean("LOOM"), clean("HIGH")]; return { held: x[0] + x[1] >= b.cleanAtLeast, said: `calm, clean: level ${x[0]} of ${n}, from above ${x[1]}` }; });
    for (const [id, set] of [["S7", "HIGH"], ["S11", "SLANT"]]) put(id, [...of([set], "BOTH"), ...of([set], "BODY")], 2 * n, (a) => { const at = (seed, show) => a.find((r) => r.seed === seed && r.show === show)?.rules[C].at[0], d = q.seeds.map((s) => [at(s, "BOTH"), at(s, "BODY")]).filter((p) => p.every((x) => x !== undefined)).map(([x, y]) => x - y), mean = d.reduce((x, y) => x + y, 0) / d.length; return { held: d.length >= b.pairs && Math.abs(mean) <= b.moved, said: `${d.length} pairs, the shadow moves the first spike by ${d.length ? mean.toFixed(1) : "-"} frames on average (${d.join(", ")})` }; });
    put("S8", of(["RECEDE", "VANISH"], "BOTH"), 2 * n, (a) => ({ held: bad(a, C) <= b.leaveAtMost, said: `${say(a)}; without the shadow ${say(of(["RECEDE", "VANISH"], "BODY"))}` })); put("S9", of(["OVER"], "BODY"), 2 * n, (a) => ({ held: bad(a, C) <= b.bodyAtMost, said: say(a) }));
    put("S10", of(["SLANT"], "BOTH"), n, (a) => { const c = a.filter((r) => cleanEscape(r, C)).length; return { held: c >= b.slantAtLeast, said: `calm, clean: ${c} of ${n}` }; }); return out;
}
/** C1 to C3 from the card's part: { still: [{ what, mean, most }], alone: { key, card }, high: { key, card }, slant: { key, card } }. */
export function scoreShadowCard(card, b = SHADOW_BOUNDS) {
    if (!card) return Object.fromEntries(["C1", "C2", "C3"].map((id) => [id, { held: null, said: "NOT READ" }])); const s = [card.alone.key, card.alone.card].map((l) => fires(l, "CALM")), near = (p) => { const [x, y] = [p.key, p.card].map((l) => l.rules.CALM.at[0] ?? null); return { held: x !== null && y !== null && Math.abs(x - y) <= b.frames, said: `key from frame ${x}, card ${y}` }; }, high = near(card.high), slant = near(card.slant);
    return { C1: { held: card.still.every((x) => x.mean <= b.mean && x.most <= b.most), said: card.still.map((x) => `${x.what}: mean ${x.mean}, most ${x.most} grey levels`).join("; ") }, C2: { held: s[0] === s[1] && high.held, said: `shadow alone: key ${s[0] ? "fires" : "silent"}, card ${s[1] ? "fires" : "silent"}; from 45 degrees up: ${high.said}` }, C3: { held: slant.held, said: `from 30 degrees up: ${slant.said}` } };
}
