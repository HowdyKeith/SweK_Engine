// WebGLEngine/brain/flyStorm.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyStorm-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 3 (committed at 22af56b31, before this file existed).
//
// DOES LIGHTNING FOOL THE FLY? Stage 1's flights (brain/flyRain.mjs: the cone eye, the drops, the fly chat's looming model and Giant Fiber) with a flash of world/stormLight.mjs in them, the registered sets, and the scoring of
// section 3.4. A frame with light in it is drawn again whole; the others are stage 1's own. Pure: no node import, no device.
"use strict";
import * as F from "./flyEyeView.mjs";
import * as V from "./flyEngineView.mjs";
import * as B from "./flyEyeToFrame.mjs";
import * as Y from "./flyRain.mjs";
import * as R from "../world/rainGarden.mjs";
import * as S from "../world/stormLight.mjs";

export const STEP = B.STIM.step;
export const STORM_RUNS = Object.freeze({
    seeds: Object.freeze([201, 202, 203, 204, 205, 206, 207, 208, 209, 210]), rays: 64, frames: 130, strike: 60, loomLead: 30, near: 100, far: 1000, azLeast: 20, azMost: 100, heavy: 50, light: 10,
    card: Object.freeze({ seed: 201, rays: 256 }),
});
export const STORM_BOUNDS = Object.freeze({ afternoonAtMost: 1, duskAtLeast: 7, farAtMost: 1, offAtMost: 1, loomWithin: 5, addR: 0.95, addSlopeLow: 0.9, addSlopeHigh: 1.1 });

/** The strike's direction for a seed, degrees to the fly's right of straight ahead. */
export const strikeAz = (seed) => STORM_RUNS.azLeast + (STORM_RUNS.azMost - STORM_RUNS.azLeast) * R.hash3(seed, 5, 90);
/** A registered flash: storm = { metres, lux, going }, its first stroke half a millisecond into frame `strike` of a flight that starts at t0. */
export function flashFor(P, seed, storm, strike, t0 = Y.RAIN_RUNS.start) { const d = V.toWorld(P, F.dirOf(strikeAz(seed), 0)); return S.makeFlash({ seed, ...storm, toward: [d[0], d[2]], start: t0 + strike * STEP + 0.0005, foot: [P.eye[0], P.eye[2]] }); }

/** Cells with the channel drawn over them: a white strip of its width, cut into even steps of at most a degree, each covering its share of every lens; nothing below the horizon and nothing behind the predator. */
export function withBolt(E, P, values, flash, L, ball = null) {
    const cover = new Float64Array(E.n), cd = E.eye.dirs, s = flash.segs, out = Float64Array.from(values);
    for (let i = 0; i < s.length; i += 8) {
        const white = s[i + 7] > 0.5 ? L.line : L.branches; if (!(white > 0)) continue; const a = [0, 1, 2].map((k) => s[i + k] - P.eye[k]), b = [0, 1, 2].map((k) => s[i + 4 + k] - P.eye[k]), la = Math.hypot(...a), lb = Math.hypot(...b);
        const ang = Math.acos(Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (la * lb))), m = Math.max(1, Math.ceil((ang * 180) / Math.PI)), omega = (2 * s[i + 3] * ang) / m;
        for (let j = 0; j < m; j++) {
            const u = (j + 0.5) / m, p = Math.sin((1 - u) * ang) / (la * Math.sin(ang)), q = Math.sin(u * ang) / (lb * Math.sin(ang)), w = a.map((x, k) => p * x + q * b[k]); if (w[1] <= 0 || (ball && R.hitBall(ball, P.eye, w) > 0)) continue;
            const f = V.toFly(P, w); for (const c of E.patches[Y.patchOf(f)]) { const g = f[0] * cd[3 * c] + f[1] * cd[3 * c + 1] + f[2] * cd[3 * c + 2]; if (g < E.cutCos) continue; const th = Math.acos(g > 1 ? 1 : g); cover[c] += (white * omega * Math.exp(-E.k4 * th * th)) / E.coneArea; }
        }
    }
    for (let c = 0; c < E.n; c++) out[c] += Math.min(1, cover[c]) * (1 - out[c]); return out;
}
/** Which frame a predator that comes first sets the fiber off in the dry (counted from the flight's own start). Flown once a kit. */
export function dryFirst(kit) { if (kit.dryFirst === undefined) { const r = Y.runFlight(kit, { kind: "loom", R: 0, seed: 0 }); kit.dryFirst = r.first + Y.RAIN_RUNS.lead; } return kit.dryFirst; }

/** One flight's cell values. job = { kind: "alone" | "loom", R, seed, storm: { metres, lux, going } or null }. Returns { rows, values, flash, strike, lit: the frames with light in them }. */
export function stormValues(kit, job) {
    if (!["alone", "loom"].includes(job.kind)) throw new Error(`stormValues: ${job.kind} -- alone or loom`);
    const { E, P } = kit, q = STORM_RUNS, rows = Y.flightRows(job.kind, { frames: q.frames }), t0 = Y.RAIN_RUNS.start, rain = job.R > 0 ? R.makeRain(job.R, job.seed) : null, water = job.R > 0 ? R.makeWater(R.steadyFilm(job.R)) : null;
    const strike = job.storm ? (job.kind === "loom" ? dryFirst(kit) - q.loomLead : q.strike) : null, flash = job.storm ? flashFor(P, job.seed, job.storm, strike) : null, made = new Map(), lit = [];
    if (!kit.still.has(job.R)) kit.still.set(job.R, Y.backdrop(E, { water, rings: null, ball: null }, P, t0));
    const values = rows.map((row, k) => {
        const t = t0 + k * STEP, L = flash ? S.lightAt(flash, t, t + STEP) : null, ball = row ? V.bodyAt(P, row.az, row.el, row.dist, B.STIM.r) : null, gain = L ? 1 + L.ground : 1; let bd = kit.still.get(job.R);
        if (L) { lit.push(k); const key = L.ground.toPrecision(7); if (!made.has(key)) made.set(key, Y.backdrop(E, { water, rings: null, ball: null, flash: L }, P, t0)); bd = made.get(key); }
        let v = Y.withBall(E, bd, ball, gain); if (L) v = withBolt(E, P, v, flash, L, ball); return rain ? Y.withRain(E, P, rain, t, v, { ball, lit: gain }) : v;
    });
    return { rows, values, flash, strike, lit };
}
/** One flight, run and read: stage 1's line, with the frames its spikes came in, the frame of the strike and how many frames were lit. */
export function runStorm(kit, job) {
    const { rows, values, strike, lit } = stormValues(kit, job), r = Y.readFlight(kit, values, job.offOnly ? { polarity: "off" } : {}), { most, ...row } = Y.summarise(job, rows, r);
    return { ...row, strike, lit: lit.length, at: spikeFrames(r.spikes) };
}
export const spikeFrames = (spikes) => [...new Set(spikes.map((s) => Math.floor(s / STEP + 1e-9)))];

/** The four storms the sets use: how far off it strikes (m), the daylight (lux), whether a current goes on after the last stroke. */
export const STORMS = Object.freeze({ dusk: { metres: STORM_RUNS.near, lux: S.STORM.lux.dusk, going: true }, afternoon: { metres: STORM_RUNS.near, lux: S.STORM.lux.afternoon, going: true }, brief: { metres: STORM_RUNS.near, lux: S.STORM.lux.dusk, going: false }, far: { metres: STORM_RUNS.far, lux: S.STORM.lux.dusk, going: true } });
/** The registered sets of section 3.3, in order. */
export function stormJobs(q = STORM_RUNS) {
    const sets = [["CALM", { R: q.heavy, storm: null }], ["DRY", { R: 0, storm: STORMS.dusk }], ["AFTERNOON", { R: q.heavy, storm: STORMS.afternoon }], ["DUSK", { R: q.heavy, storm: STORMS.dusk }], ["BRIEF", { R: q.heavy, storm: STORMS.brief }],
        ["FAR", { R: q.heavy, storm: STORMS.far }], ["LIGHT RAIN", { R: q.light, storm: STORMS.dusk }], ["OFF", { R: q.heavy, storm: STORMS.dusk, offOnly: true }], ["LOOM", { kind: "loom", R: q.heavy, storm: STORMS.dusk }]];
    return sets.flatMap(([set, job]) => q.seeds.map((seed) => ({ set, kind: "alone", ...job, seed })));
}
/** Section 3.4, T1 to T9, from the record's lines and the frame the dry flight fires in: { id: { held (true, false or null when a set is not whole), said } }. */
export function scoreStorm(rows, dry, b = STORM_BOUNDS) {
    const n = STORM_RUNS.seeds.length, of = (set) => rows.filter((r) => r.set === set), fired = (set) => of(set).filter((r) => r.spikes > 0).length, whole = (...sets) => sets.every((s) => of(s).length === n), out = {}, put = (id, sets, held, said) => { out[id] = whole(...sets) ? { held, said } : { held: null, said: "NOT READ" }; };
    put("T1", ["CALM"], fired("CALM") === 0, `no flash: ${fired("CALM")} of ${n}`); put("T2", ["DRY"], fired("DRY") === 0, `dry: ${fired("DRY")} of ${n}`); put("T3", ["AFTERNOON"], fired("AFTERNOON") <= b.afternoonAtMost, `afternoon: ${fired("AFTERNOON")} of ${n}`);
    put("T4", ["DUSK"], fired("DUSK") >= b.duskAtLeast, `dusk: ${fired("DUSK")} of ${n}`); put("T5", ["BRIEF", "DUSK"], fired("BRIEF") < fired("DUSK"), `without the current that goes on: ${fired("BRIEF")}, with it ${fired("DUSK")}`); put("T6", ["FAR"], fired("FAR") <= b.farAtMost, `at 1 km: ${fired("FAR")} of ${n}`);
    put("T7", ["LIGHT RAIN", "DUSK"], fired("LIGHT RAIN") <= fired("DUSK"), `10 mm/h: ${fired("LIGHT RAIN")}, 50 mm/h: ${fired("DUSK")}`); put("T8", ["OFF"], fired("OFF") <= b.offAtMost, `brightening path off: ${fired("OFF")} of ${n}`);
    const kept = of("LOOM").filter((r) => r.at.some((k) => Math.abs(k - dry) <= b.loomWithin)).length, early = of("LOOM").filter((r) => r.at.some((k) => k < dry - b.loomWithin)).length; put("T9", ["LOOM"], Number.isFinite(dry) && kept === n, `the escape came in ${kept} of ${n}; ${early} also fired early`); return out;
}
/** C1 and C2, from the card's part of the record ({ add: { r, slope }, flight: { key, card } }), or not read without one. */
export function scoreStormCard(card, b = STORM_BOUNDS) {
    if (!card) return { C1: { held: null, said: "NOT READ" }, C2: { held: null, said: "NOT READ" } }; const { add, flight: f } = card;
    return { C1: { held: add.r >= b.addR && add.slope >= b.addSlopeLow && add.slope <= b.addSlopeHigh, said: `r ${add.r}, slope ${add.slope}` }, C2: { held: f.key.spikes > 0 === f.card.spikes > 0, said: `key ${f.key.spikes} spikes, card ${f.card.spikes}` } };
}
