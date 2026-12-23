// WebGLEngine/brain/flySway.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flySway-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 4 (committed at 408b068ec, before this file existed).
//
// DOES A SWAYING BRANCH FOOL THE FLY, FROM THE GROUND AND FROM THE BRANCH? world/swayTree.mjs's tree seen by the generic eye's cells from the answer key: every part of the tree counts in every look by the share of it that the
// part covers, far to near, and the rain falls between the parts. Those values go through the fly chat's own chain, as in brain/flyRain.mjs. The registered sets and the scoring of section 4.4 are here. Pure: no node import, no
// device; the 57 LPLC2 units are handed in.
"use strict";
import * as F from "./flyEyeView.mjs";
import * as V from "./flyEngineView.mjs";
import * as B from "./flyEyeToFrame.mjs";
import * as Y from "./flyRain.mjs";
import * as R from "../world/rainGarden.mjs";
import * as S from "../world/swayTree.mjs";

export const STEP = B.STIM.step;
/** The registered choices of section 4.3. */
export const SWAY_RUNS = Object.freeze({
    seeds: Object.freeze([301, 302, 303, 304, 305, 306, 307, 308, 309, 310]), rays: 128, frames: 200, perchFrames: 100, az: 60, near: 20, mid: 70, far: 110, loomUp: 25, light: 10, heavy: 50,
    card: Object.freeze({ seed: 301, rays: 256, frames: Object.freeze([0, 1, 2, 3, 4]) }),   // which fifths of a flight C1 looks at: the first frame, then every quarter of the way
});
export const SWAY_BOUNDS = Object.freeze({ within: 5, early: 20, earlyAtMost: 3, calmAtMost: 1, windyAtLeast: 9, breezeLow: 3, breezeHigh: 8, heldAtLeast: 8, stiffAtLeast: 8, bareShare: 0.1, offAtLeast: 5, wideFrom: 10, wideTo: 80, addR: 0.98, addSlopeLow: 0.95, addSlopeHigh: 1.05 });

/** The fly's kit with this round's looks a cell (thin leaves need more than stage 1's 64). */
export const makeSwayKit = (units, rays = SWAY_RUNS.rays) => Y.makeKit(units, { rays });
/** The way the wind blows for a seed, a unit [x, z]: any direction. */
export function windToward(seed) { const a = 2 * Math.PI * R.hash3(seed, 53, 90); return [Math.cos(a), Math.sin(a)]; }
/** A tree standing `dist` cm from the fly at P, `az` degrees to its right. */
export function treeBy(P, seed, dist, az = SWAY_RUNS.az) { const d = V.toWorld(P, F.dirOf(az, 0)); return S.growTree({ seed, at: [P.eye[0] + dist * d[0], P.eye[2] + dist * d[2]] }); }

/**
 * The backdrop's cells with the tree drawn over them (and the predator, which hides what is behind it and is hidden by what is before it). order: orderParts' for this eye. Returns { values, through }: through is what withRain needs so
 * that a leaf hides the drops behind it. `lit`: the light against the daylight.
 */
export function withTree(E, bd, order, { ball = null, lit = 1 } = {}) {
    const eye = bd.P.eye, N = E.n * E.rays, K = S.SLABS, p = order.words, L = bd.L, cover = new Float32Array(N * K), light = new Float32Array(N * K), stop = new Float64Array(N), seen = new Uint8Array(N), values = Float64Array.from(bd.values), d = [0, 0, 0], h = { s: 0, ny: 0 };
    if (!bd.axes) { bd.axes = new Float64Array(3 * E.n); for (let c = 0; c < E.n; c++) bd.axes.set(V.toWorld(bd.P, [E.eye.dirs[3 * c], E.eye.dirs[3 * c + 1], E.eye.dirs[3 * c + 2]]), 3 * c); }
    const X = bd.axes, rays = bd.rays, reach = Math.acos(Math.min(1, E.dirs[3 * (E.rays - 1)] * E.eye.dirs[0] + E.dirs[3 * (E.rays - 1) + 1] * E.eye.dirs[1] + E.dirs[3 * (E.rays - 1) + 2] * E.eye.dirs[2])) + 1e-3, back = ball ? Float64Array.from(L) : L;
    for (let i = 0; i < N; i++) { const dy = rays[3 * i + 1]; stop[i] = dy < 0 ? -eye[1] / dy : Infinity; }
    if (ball) for (let i = 0; i < N; i++) { const s = R.hitBall(ball, eye, [rays[3 * i], rays[3 * i + 1], rays[3 * i + 2]]); if (s > 0 && s < stop[i]) { stop[i] = s; back[i] = R.lumaOf(R.ballColour((eye[1] + s * rays[3 * i + 1] - ball.c[1]) / ball.r, lit)); values[(i / E.rays) | 0] += E.wt[i % E.rays] * (back[i] - L[i]); } }
    for (let slab = K - 1; slab >= 0; slab--) for (let i = order.first[slab], end = i + order.count[slab]; i < end; i++) {
        const o = S.PART * i, x = p[o] - eye[0], y = p[o + 1] - eye[1], z = p[o + 2] - eye[2], D = Math.sqrt(x * x + y * y + z * z), size = Math.hypot(p[o + 3] + S.TREE.lap * p[o + 7], p[o + 7] + Math.abs(p[o + 11])), wide = D > size ? Math.asin(size / D) + E.ang : Math.PI, forCell = Math.cos(Math.min(Math.PI, wide + reach)), forRay = Math.cos(Math.min(Math.PI, wide)), ux = x / D, uy = y / D, uz = z / D;
        for (let c = 0; c < E.n; c++) {
            if (X[3 * c] * ux + X[3 * c + 1] * uy + X[3 * c + 2] * uz < forCell) continue;
            for (let k = c * E.rays, last = k + E.rays; k < last; k++) {
                const w = 3 * k; if (rays[w] * ux + rays[w + 1] * uy + rays[w + 2] * uz < forRay) continue; d[0] = rays[w]; d[1] = rays[w + 1]; d[2] = rays[w + 2];
                const a = S.coverPart(p, o, eye, d, E.ang, h); if (!(a > 0) || h.s >= stop[k]) continue; const q = k * K + slab; cover[q] += a * (1 - cover[q]); light[q] += a * (R.lumaOf(S.partColour(p, o, h.ny, lit)) - light[q]); seen[k] = 1;
            }
        }
    }
    const clear = new Float64Array(E.n * K).fill(1), front = new Float64Array(E.n * K);
    for (let k = 0; k < N; k++) { if (!seen[k]) continue; const c = (k / E.rays) | 0, wt = E.wt[k % E.rays]; let open = 1, lightHere = 0; for (let s = 0; s < K; s++) { clear[c * K + s] += wt * (open - 1); front[c * K + s] += wt * lightHere; const q = k * K + s; lightHere += open * light[q]; open *= 1 - cover[q]; } values[c] += wt * (lightHere + open * back[k] - back[k]); }
    return { values, through: { slabOf: S.slabOf, slabs: K, clear, front } };
}

// ---- the flights ------------------------------------------------------------------------------------------------------------------------------------------------

/**
 * Everything one flight is made of, for the key and the card alike. job = { kind: "alone" | "loom", U (m/s), dist (cm), R (mm/h), seed, seat: "ground" | "ride" | "held", tree: false for none at all, bare: true to ride and draw no tree, flutter: false to
 * hold the leaves still, frames }. Returns { rows, t0, rain, water, at(k) -> { t, P, parts (or null), ball } }.
 */
export function swayScene(P0, job) {
    const { kind = "alone", U = 0, dist = SWAY_RUNS.mid, R: rate = 0, seed, seat = "ground", tree: standing = true, bare = false, flutter = true } = job; if (!["alone", "loom"].includes(kind)) throw new Error(`swayScene: ${kind} -- alone or loom`); if (!["ground", "ride", "held"].includes(seat)) throw new Error(`swayScene: seat ${seat} -- ground, ride or held`); if (!standing && seat !== "ground") throw new Error("swayScene: a perch needs a tree");
    const toward = windToward(seed), tree = standing ? treeBy(P0, seed, dist) : null, wind = tree ? S.windOn(tree, { speed: U, toward, flutter: flutter ? 1 : 0 }) : null, perch = seat === "ground" ? -1 : S.perchOf(tree), rest = perch < 0 ? P0 : V.makePose(S.perchFrame(S.windOn(tree, { speed: 0, toward }), 0, perch)), t0 = Y.RAIN_RUNS.start;
    const rows = kind === "loom" ? Y.flightRows("loom").map((r) => (seat === "ground" ? { ...r, el: SWAY_RUNS.loomUp } : r)) : Y.flightRows("alone", { frames: job.frames || (seat === "ground" ? SWAY_RUNS.frames : SWAY_RUNS.perchFrames) });
    const rain = rate > 0 ? R.makeRain(rate, seed, [100 * U * toward[0], 100 * U * toward[1]]) : null, water = rate > 0 ? R.makeWater(R.steadyFilm(rate)) : null;
    return { rows, t0, rain, water, tree, wind, perch, rest, at(k) {
        const t = t0 + k * STEP, row = rows[k]; let P = rest; if (perch >= 0 && U > 0) { const f = S.perchFrame(wind, t, perch); P = seat === "ride" ? V.makePose(f) : V.makePose({ eye: f.eye, forward: rest.f, up: rest.u }); }
        return { t, P, parts: tree && !bare ? S.poseTree(wind, t) : null, ball: row ? V.bodyAt(rest, row.az, row.el, row.dist, B.STIM.r) : null };
    } };
}
/** One flight's cell values from the answer key: { rows, values, step (the most any cell changed from one frame to the next, 0 to 1, in a flight with no predator) }. `only`: just these frames. */
export function swayValues(kit, job, { only = null } = {}) {
    const { E } = kit, A = swayScene(kit.P, job), values = []; let bd = null, step = 0;
    for (const k of only || A.rows.keys()) {
        const { t, P, parts, ball } = A.at(k); if (!bd || bd.P !== P) { const key = job.R || 0; if (P === kit.P) { if (!kit.still.has(key)) kit.still.set(key, Y.backdrop(E, { water: A.water, rings: null, ball: null }, P, A.t0)); bd = kit.still.get(key); } else bd = Y.backdrop(E, { water: A.water, rings: null, ball: null }, P, A.t0); }
        const seen = parts ? withTree(E, bd, S.orderParts(parts, P.eye), { ball }) : { values: Y.withBall(E, bd, ball), through: null }, v = A.rain ? Y.withRain(E, P, A.rain, t, seen.values, { ball, through: seen.through }) : seen.values;
        const last = values[values.length - 1]; if (last && !A.rows[k]) for (let c = 0; c < v.length; c++) step = Math.max(step, Math.abs(v[c] - last[c])); values.push(v);
    }
    return { rows: A.rows, values, step };
}
export const spikeFrames = (spikes) => [...new Set(spikes.map((s) => Math.floor(s / STEP + 1e-9)))];
/** A flight's line in the record, from its rows, its values and its reading. `at`: the frames with a spike in them; `wide`: how wide the predator was in each. */
export function swayLine(kit, job, { rows, values, step = 0 }) {
    const r = Y.readFlight(kit, values, job.offOnly ? { polarity: "off" } : {}), at = spikeFrames(r.spikes);
    return { ...job, n: rows.length, spikes: r.spikes.length, at, wide: job.kind === "loom" ? at.map((k) => Math.round(10 * rows[Math.min(k, rows.length - 1)].theta) / 10) : null, peak: Math.max(...r.nAct), active: r.nAct.filter((x) => x > 0).length, step: Math.round(2550 * step) / 10 };
}
export const runSway = (kit, job) => swayLine(kit, job, swayValues(kit, job));

/** The registered sets of section 4.3, in order. */
export function swayJobs(q = SWAY_RUNS) {
    const ride = { seat: "ride", dist: q.mid }, sets = [
        ...[2, 5, 10].map((U) => ["SWAY", { U, dist: q.mid }]), ["CLOSE", { U: 10, dist: q.near }], ["GALE", { U: 20, dist: q.mid }], ...[5, 10].map((U) => ["RAIN", { U, dist: q.mid, R: q.light }]), ...[q.light, q.heavy].map((R) => ["SLANT", { U: 10, R, tree: false }]),
        ...[0, 5, 10].map((U) => ["LOOM", { kind: "loom", U, dist: q.far }]), ["LOOM RAIN", { kind: "loom", U: 5, dist: q.far, R: q.light }], ...[1, 2, 5, 10].map((U) => ["PERCH", { U, ...ride }]), ["HELD", { U: 5, ...ride, seat: "held" }], ["STIFF LEAVES", { U: 5, ...ride, flutter: false }],
        ["BARE", { U: 5, ...ride, bare: true }], ["OFF", { U: 5, ...ride, offOnly: true }], ["PERCH LOOM", { kind: "loom", U: 0, ...ride }]];
    return sets.flatMap(([set, job]) => q.seeds.map((seed) => ({ set, kind: "alone", R: 0, ...job, seed })));
}

// ---- the forecasts ----------------------------------------------------------------------------------------------------------------------------------------------

/** Section 4.4, S1 to S13, from the record's lines: { id: { held (true, false or null when a set is not whole), said } }. */
export function scoreSway(rows, q = SWAY_RUNS, b = SWAY_BOUNDS) {
    const n = q.seeds.length, of = (set, f = () => true) => rows.filter((r) => r.set === set && f(r)), at = (U) => (r) => r.U === U, fired = (a) => a.filter((r) => r.spikes > 0).length, sum = (a) => a.reduce((s, r) => s + r.at.length, 0), out = {}, put = (id, full, held, said) => { out[id] = full ? { held: !!held, said } : { held: null, said: "NOT READ" }; };
    const sway = of("SWAY"), near = of("CLOSE"), gale = of("GALE"), rain = of("RAIN"), slant = of("SLANT"), loom = of("LOOM"), wet = of("LOOM RAIN"), perch = of("PERCH"), first = (seed) => { const r = loom.find((x) => x.seed === seed && x.U === 0); return r && r.at.length ? r.at[0] : NaN; };
    put("S1", sway.length === 3 * n, fired(sway) === 0, `${[2, 5, 10].map((U) => `${U} m/s: ${fired(of("SWAY", at(U)))}`).join(", ")} of ${n} each`); put("S2", near.length === n && gale.length === n, fired(near) + fired(gale) === 0, `at 20 cm ${fired(near)}, at 20 m/s ${fired(gale)}, of ${n} each`);
    put("S3", rain.length === 2 * n, fired(rain) === 0, `tree and rain: ${fired(rain)} of ${2 * n}`); put("S4", slant.length === 2 * n, fired(slant) === 0, `blown rain, no tree: ${[q.light, q.heavy].map((R) => `${fired(of("SLANT", (r) => r.R === R))} at ${R} mm/h`).join(", ")}, of ${n} each`);
    const kept = (a) => a.filter((r) => r.at.some((k) => Math.abs(k - first(r.seed)) <= b.within)).length, early = (a) => a.filter((r) => r.at.some((k) => k < first(r.seed) - b.early)).length;
    put("S5", loom.length === 3 * n && wet.length === n, kept(loom) === 3 * n && kept(wet) === n, `kept in ${kept(loom)} of ${3 * n} dry and ${kept(wet)} of ${n} in rain`); put("S6", loom.length === 3 * n, early(loom) <= b.earlyAtMost, `early in ${early(loom)} of ${3 * n} dry (and ${early(wet)} in rain)`);
    const p = (U) => fired(of("PERCH", at(U))), five = of("PERCH", at(5)); put("S7", perch.length === 4 * n, p(1) <= b.calmAtMost && p(5) >= b.windyAtLeast && p(10) === n, `${p(1)} at 1 m/s, ${p(5)} at 5, ${p(10)} at 10, of ${n} each`); put("S8", of("PERCH", at(2)).length === n, p(2) >= b.breezeLow && p(2) <= b.breezeHigh, `${p(2)} of ${n} at 2 m/s`);
    for (const [id, set, least] of [["S9", "HELD", b.heldAtLeast], ["S10", "STIFF LEAVES", b.stiffAtLeast], ["S12", "OFF", b.offAtLeast]]) put(id, of(set).length === n, fired(of(set)) >= least, `${set.toLowerCase()}: ${fired(of(set))} of ${n}, ${sum(of(set))} frames with a spike`);
    put("S11", of("BARE").length === n && five.length === n, sum(of("BARE")) < b.bareShare * sum(five), `${sum(of("BARE"))} frames with a spike and no tree drawn, ${sum(five)} with it`);
    const seenIn = of("PERCH LOOM").filter((r) => r.wide.some((w) => w >= b.wideFrom && w <= b.wideTo)).length; put("S13", of("PERCH LOOM").length === n, seenIn === n, `from the perch, in still air: ${seenIn} of ${n}`); return out;
}
/** C1 and C2 from the card's part of the record ({ add: { r, slope }, flights: [{ key, card }] }), or not read without one. */
export function scoreSwayCard(card, b = SWAY_BOUNDS) {
    if (!card) return { C1: { held: null, said: "NOT READ" }, C2: { held: null, said: "NOT READ" } }; const { add, flights } = card;
    return { C1: { held: add.r >= b.addR && add.slope >= b.addSlopeLow && add.slope <= b.addSlopeHigh, said: `r ${add.r}, slope ${add.slope}` }, C2: { held: flights.length === 3 && flights.every((f) => f.key.spikes > 0 === f.card.spikes > 0), said: flights.map((f) => `${f.key.set}: key ${f.key.spikes} spikes, card ${f.card.spikes}`).join("; ") } };
}
