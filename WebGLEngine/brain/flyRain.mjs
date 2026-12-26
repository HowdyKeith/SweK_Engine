// WebGLEngine/brain/flyRain.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRain-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 1 (committed at 9a5958710, before this file existed).
//
// THE FLY IN THE RAIN. world/rainGarden.mjs seen by the generic eye's 757 cells, from the answer key and with no renderer: each cell averages 64 rays over its 5-degree cone, and every falling drop adds its own share,
// averaged over the 10 ms frame. Those values go through the fly chat's own chain unchanged (flyEyeToFrame's mosaic map, the looming model, the Giant Fiber). The registered flights, their readings and the forecasts' scoring
// are here; tools/ship/flyRainRun.mjs runs them. Pure: no node import, no DOM; the 57 LPLC2 units are handed in.
"use strict";
import * as F from "./flyEyeView.mjs";
import * as V from "./flyEngineView.mjs";
import * as B from "./flyEyeToFrame.mjs";
import * as M from "./flyEmdLplc2Gf.mjs";
import { createFastModel } from "./flyModelFast.mjs";
import * as R from "../world/rainGarden.mjs";

const DEG = Math.PI / 180, STEP = B.STIM.step;
/** The registered choices of section 1.4. */
export const RAIN_RUNS = Object.freeze({
    seeds: Object.freeze([101, 102, 103, 104, 105, 106, 107, 108, 109, 110]), strongSeeds: Object.freeze([101, 102, 103, 104, 105]), rates: Object.freeze([2, 10, 25, 50]), pair: Object.freeze([10, 50]), heavy: 50, gains: Object.freeze([3, 10, 30]),
    lead: 50, aloneFrames: 300, ringFrames: 150, walkFrames: 100, vanishAfter: 107, walkSpeed: 2, rays: 64, start: 5,   // start: the time, s, at which a flight begins
});

// ---- the eye ----------------------------------------------------------------------------------------------------------------------------------------------------

/** The eye as `rays` directions a cell with their weights: a sunflower spread over 7.5 degrees about the cell's axis, weighted by its 5-degree acceptance. Also, for every 5-degree patch of directions, the cells it can reach. */
export function makeConeEye(eye = F.makeEye(), rays = RAIN_RUNS.rays) {
    if (!Number.isInteger(rays) || rays < 4) throw new Error(`makeConeEye: rays ${rays} -- a whole number, at least 4`);
    const n = eye.n, fw = F.EYE.fwhmDeg * DEG, reach = 1.5 * fw, k4 = (4 * Math.LN2) / (fw * fw), dirs = new Float64Array(3 * n * rays), wt = new Float64Array(rays), off = []; let sum = 0;
    for (let i = 0; i < rays; i++) { const r = reach * Math.sqrt((i + 0.5) / rays), a = i * Math.PI * (3 - Math.sqrt(5)); off.push([r * Math.cos(a), r * Math.sin(a), r]); wt[i] = Math.exp(-k4 * r * r); sum += wt[i]; }
    for (let i = 0; i < rays; i++) wt[i] /= sum;
    for (let c = 0; c < n; c++) {
        const a = [eye.dirs[3 * c], eye.dirs[3 * c + 1], eye.dirs[3 * c + 2]], { az, el } = F.azelOf(a), { tu, tv } = F.tangentBasis(az, el);
        for (let i = 0; i < rays; i++) { const [p, q, r] = off[i], k = Math.tan(r) / r, d = [0, 1, 2].map((j) => a[j] + k * (p * tu[j] + q * tv[j])), l = Math.hypot(d[0], d[1], d[2]), o = 3 * (c * rays + i); dirs[o] = d[0] / l; dirs[o + 1] = d[1] / l; dirs[o + 2] = d[2] / l; }
    }
    const cut = 2 * fw, near = Math.cos(cut + 3.6 * DEG), patches = Array.from({ length: 72 * 36 }, () => []);
    for (let j = 0; j < 36; j++) for (let i = 0; i < 72; i++) { const d = F.dirOf(-180 + (i + 0.5) * 5, -90 + (j + 0.5) * 5); for (let c = 0; c < n; c++) if (d[0] * eye.dirs[3 * c] + d[1] * eye.dirs[3 * c + 1] + d[2] * eye.dirs[3 * c + 2] >= near) patches[j * 72 + i].push(c); }
    return { eye, n, rays, dirs, wt, k4, cutCos: Math.cos(cut), coneArea: (Math.PI * fw * fw) / (4 * Math.LN2), ang: (2 * reach) / Math.sqrt(rays), patches };
}
export const patchOf = (f) => Math.min(35, Math.floor((Math.asin(f[2] > 1 ? 1 : f[2] < -1 ? -1 : f[2]) / DEG + 90) / 5)) * 72 + Math.min(71, Math.floor((Math.atan2(-f[1], f[0]) / DEG + 180) / 5));

/** The garden without its drops, from pose P at time t: every ray's direction in the world and its luminance, and each cell's value. Kept, so a flight redraws only what changes. */
export function backdrop(E, W, P, t) {
    const N = E.n * E.rays, rays = new Float64Array(3 * N), L = new Float64Array(N), values = new Float64Array(E.n);
    for (let i = 0; i < N; i++) { const d = V.toWorld(P, [E.dirs[3 * i], E.dirs[3 * i + 1], E.dirs[3 * i + 2]]); rays[3 * i] = d[0]; rays[3 * i + 1] = d[1]; rays[3 * i + 2] = d[2]; L[i] = R.lumaOf(R.look(W, P.eye, d, E.ang, t)); values[(i / E.rays) | 0] += E.wt[i % E.rays] * L[i]; }
    return { P, t, rays, L, values };
}
/** The backdrop's cells with the predator put in: only the rays that meet the ball change. `lit`: the light on it against the daylight (1 without a flash). */
export function withBall(E, bd, ball, lit = 1) {
    const v = Float64Array.from(bd.values), eye = bd.P.eye; if (!ball) return v;
    for (let i = 0; i < bd.L.length; i++) { const d = [bd.rays[3 * i], bd.rays[3 * i + 1], bd.rays[3 * i + 2]], s = R.hitBall(ball, eye, d); if (s > 0 && !(d[1] < 0 && -eye[1] / d[1] <= s)) v[(i / E.rays) | 0] += E.wt[i % E.rays] * (R.lumaOf(R.ballColour((eye[1] + s * d[1] - ball.c[1]) / ball.r, lit)) - bd.L[i]); }
    return v;
}
/** The rays that look at ground near enough to show rings, found once a backdrop. */
export function ringRays(E, bd) { const out = [], eye = bd.P.eye; for (let i = 0; i < bd.L.length; i++) { const dy = bd.rays[3 * i + 1]; if (dy < 0) { const s = -eye[1] / dy; if (R.survives(R.GARDEN.ringWave, (s * E.ang) / Math.sqrt(-dy)) > 0) out.push(i); } } return out; }
/** Cells with the rings of this moment drawn on the wet ground (a scene with no predator). */
export function withRings(E, bd, W, near) { const v = Float64Array.from(bd.values); for (const i of near) v[(i / E.rays) | 0] += E.wt[i % E.rays] * (R.lumaOf(R.look(W, bd.P.eye, [bd.rays[3 * i], bd.rays[3 * i + 1], bd.rays[3 * i + 2]], E.ang, bd.t)) - bd.L[i]); return v; }

/** How finely a drop's fall in one frame is cut, so no step is wider than 1.5 degrees (64 at most). */
export const fallSteps = (len, flat) => Math.max(1, Math.min(64, Math.ceil(len / Math.sqrt(flat * flat + 0.25) / (1.5 * DEG))));
/**
 * The drops of the frame that starts at time t, laid over cell values: each drop covers its own solid angle for its share of the frame and shows `dropGrey`. A drop behind the predator (`ball`) is hidden. `gain` multiplies every
 * drop's effect (set STRONGER; 1 is the rain as it is). `through` (brain/flySway.mjs): what stands before the drops, { slabOf, slabs, clear, front }: for each cell and slab, the share of the view still open in front of it and the light of what is in front.
 * Returns new values.
 */
export function withRain(E, P, rain, t, values, { gain = 1, exposure = R.GARDEN.exposure, ball = null, lit = 1, through = null } = {}) {
    const out = Float64Array.from(values), cd = E.eye.dirs, p = {}, wx = rain.wind ? rain.wind[0] * exposure : 0, wz = rain.wind ? rain.wind[1] * exposure : 0;
    for (let i = 0; i < rain.n; i++) {
        R.dropAt(rain, i, t, p); const r = rain.D[i] / 20, len = rain.v[i] * exposure; let dx = p.x - P.eye[0], dz = p.z - P.eye[2], flat = Math.sqrt(dx * dx + dz * dz); const x0 = dx, z0 = dz, m = rain.wind ? fallSteps(Math.sqrt(len * len + wx * wx + wz * wz), flat) : fallSteps(len, flat);
        for (let s = 0; s < m; s++) {
            const y = p.y - (len * (s + 0.5)) / m; if (y < 0) break; if (rain.wind) { dx = x0 + (wx * (s + 0.5)) / m; dz = z0 + (wz * (s + 0.5)) / m; flat = Math.sqrt(dx * dx + dz * dz); }
            const dy = y - P.eye[1], d = Math.sqrt(flat * flat + dy * dy), w = [dx / d, dy / d, dz / d]; if (ball) { const h = R.hitBall(ball, P.eye, w); if (h > 0 && h < d) continue; }
            const f = V.toFly(P, w), omega = (gain * 2 * Math.PI * (1 - Math.cos(Math.asin(Math.min(1, r / d))))) / m, grey = R.dropGrey(w[1], lit), slab = through ? through.slabOf(d) : 0;
            for (const c of E.patches[patchOf(f)]) { const q = f[0] * cd[3 * c] + f[1] * cd[3 * c + 1] + f[2] * cd[3 * c + 2]; if (q < E.cutCos) continue; const th = Math.acos(q > 1 ? 1 : q), o = c * (through ? through.slabs : 0) + slab; out[c] += ((omega * Math.exp(-E.k4 * th * th)) / E.coneArea) * (through ? through.clear[o] * grey - (values[c] - through.front[o]) : grey - values[c]); }
        }
    }
    return out;
}

// ---- the flights ------------------------------------------------------------------------------------------------------------------------------------------------

export const FLIGHTS = Object.freeze(["alone", "loom", "recede", "pass", "vanish"]);
/** The predator's place, frame by frame ({ az, el, dist, theta } or null for none), lead-in first (section 1.4). */
export function flightRows(kind, { lead = RAIN_RUNS.lead, frames = RAIN_RUNS.aloneFrames, after = RAIN_RUNS.vanishAfter } = {}) {
    if (!FLIGHTS.includes(kind)) throw new Error(`flightRows: ${kind} -- ${FLIGHTS.join(", ")}`);
    if (kind === "alone") return Array.from({ length: frames }, () => null);
    const held = (row) => Array.from({ length: lead }, () => ({ ...row }));
    if (kind === "vanish") return [...held(B.stimulus("recede")[0]), ...Array.from({ length: after }, () => null)];
    const rows = B.stimulus(kind);
    if (kind === "recede") return [...held(rows[0]), ...rows];
    const back = Array.from({ length: lead }, (_, i) => lead - i);
    if (kind === "loom") return [...back.map((j) => { const dist = rows[0].dist + B.STIM.speed * STEP * j; return { ...rows[0], dist, theta: B.ballAngleDeg(B.STIM.r, dist) }; }), ...rows];
    return [...back.map((j) => ({ ...rows[0], az: rows[0].az - (2 * B.STIM.passHalfSpanDeg * j) / (rows.length - 1) })), ...rows];
}

/** What a flight needs that does not change: the eye, the map, the units, and the still backdrops already made (by film depth). */
export function makeKit(units, { rays = RAIN_RUNS.rays } = {}) { if (!Array.isArray(units) || !units.length) throw new Error("makeKit: units -- the model's LPLC2 units (flyEmdLplc2Gf.latticeUnits)"); const eye = F.makeEye(); return { E: makeConeEye(eye, rays), map: B.makeFrameMap(eye, "mosaic"), units, P: V.makePose(), still: new Map() }; }

/** The looming model and the Giant Fiber over a flight's cell values. { nAct, spikes (s), vPeak (mV) }: the count is scaled to the pixel array's as flyChain.readNAct does. */
export function readFlight(kit, values, params = {}) {
    const m = createFastModel({ w: B.FRAME.w, h: B.FRAME.h, units: kit.units, params }), nAct = values.map((v) => m.step(B.eyeFrame(kit.map, v)).nAct), g = M.gfSimulate(nAct.map((x) => (x * B.FRAME.w * B.FRAME.h) / kit.units.length), params);
    return { nAct, spikes: g.spikes, vPeak: Math.max(...g.V) };
}

/** One flight's cell values from the answer key. job = { kind, R, seed, gain?, rings?, walk?, frames? }. Returns { rows, values (one Float64Array a frame), most (the most rain changed any cell, 0 to 1) }. */
export function flightValues(kit, job) {
    const { kind, R: rate = 0, seed = 1, gain = 1, rings = false, walk = false } = job, { E } = kit, rows = flightRows(kind, job.frames ? { frames: job.frames } : {}), rain = rate > 0 ? R.makeRain(rate, seed) : null, t0 = RAIN_RUNS.start, film = R.steadyFilm(rate), water = rate > 0 ? R.makeWater(film) : null;
    if (rings && kind !== "alone") throw new Error("flightValues: rings are drawn in a flight with no predator");
    if (!walk && !kit.still.has(rate)) kit.still.set(rate, backdrop(E, { water, rings: null, ball: null }, kit.P, t0));
    let bd = walk ? null : kit.still.get(rate), most = 0; const near = rings ? ringRays(E, bd) : null, set = rings ? R.stepRings(R.makeRings(), rain, t0 - R.GARDEN.ringLife, t0) : null;
    const values = rows.map((row, k) => {
        const t = t0 + k * STEP, P = walk ? V.makePose({ eye: [kit.P.eye[0] + RAIN_RUNS.walkSpeed * STEP * k, kit.P.eye[1], kit.P.eye[2]] }) : kit.P, ball = row ? V.bodyAt(kit.P, row.az, row.el, row.dist, B.STIM.r) : null;
        if (walk) bd = backdrop(E, { water, rings: null, ball: null }, P, t);
        let v; if (rings) { if (k) R.stepRings(set, rain, t - STEP, t); v = withRings(E, bd, { water, rings: R.ringAges(set, t), ball: null }, near); } else v = withBall(E, bd, ball);
        if (!rain) return v;
        const w = withRain(E, P, rain, t, v, { gain, ball }); for (let c = 0; c < w.length; c++) most = Math.max(most, Math.abs(w[c] - v[c]));
        return w;
    });
    return { rows, values, most };
}
/** One flight, run and read: the job, its frames, spikes, the first spike's frame counted from the end of the lead, the predator's angle then, the model's peak, and the most the rain changed a cell (grey levels). */
export function runFlight(kit, job) {
    const { rows, values, most } = flightValues(kit, job), r = readFlight(kit, values, job.offOnly ? { polarity: "off" } : {}); return summarise(job, rows, r, most);
}
/** A flight's line in the record, from its rows and its reading. */
export function summarise(job, rows, r, most = 0) {
    const first = r.spikes.length ? Math.min(rows.length - 1, Math.floor(r.spikes[0] / STEP + 1e-9)) : null, lead = job.kind === "alone" ? 0 : RAIN_RUNS.lead, row = first === null ? null : rows[first];
    return { ...job, n: rows.length, spikes: r.spikes.length, first: first === null ? null : first - lead, theta: row ? Math.round(row.theta * 10) / 10 : null, peak: Math.max(...r.nAct), activeFrames: r.nAct.filter((x) => x > 0).length, vPeak: Math.round(r.vPeak * 100) / 100, most: Math.round(2550 * most) / 10 };
}

/** Every registered flight, by set. */
export function registeredJobs(Q = RAIN_RUNS) {
    const jobs = [], each = (set, seeds, job) => { for (const seed of seeds) jobs.push({ set, ...job, seed }); }, dry = (set, job) => jobs.push({ set, ...job, R: 0, seed: 0 });
    for (const r of Q.rates) each("ALONE", Q.seeds, { kind: "alone", R: r });
    for (const [set, kind] of [["LOOM", "loom"], ["PASS", "pass"]]) { dry(set, { kind }); for (const r of Q.pair) each(set, Q.seeds, { kind, R: r }); }
    dry("RECEDE", { kind: "recede" }); for (const r of Q.rates) each("RECEDE", Q.seeds, { kind: "recede", R: r });
    dry("VANISH", { kind: "vanish" }); each("VANISH", Q.seeds, { kind: "vanish", R: Q.heavy });
    for (const kind of ["recede", "loom"]) each("ON-OFF", Q.seeds, { kind, R: Q.heavy, offOnly: true });
    each("RINGS", Q.seeds, { kind: "alone", R: Q.heavy, rings: true, frames: Q.ringFrames });
    dry("WALK", { kind: "alone", walk: true, frames: Q.walkFrames }); each("WALK", Q.seeds, { kind: "alone", R: Q.heavy, walk: true, frames: Q.walkFrames });
    for (const gain of Q.gains) each("STRONGER", Q.strongSeeds, { kind: "alone", R: Q.heavy, gain });
    return jobs;
}

// ---- the forecasts ----------------------------------------------------------------------------------------------------------------------------------------------

/** The bounds of section 1.5. Not moved after the record is read. */
export const BOUNDS = Object.freeze({ thetaWithin: 5, recedeAtLeast: 7, vanishAtLeast: 7, offAtMost: 1, stillMean: 1.5, stillMost: 8, corr: 0.9, slope: Object.freeze([0.8, 1.2]), cardFrames: 3 });
/** Scores F1 to F9 from the record's rows: { id: { held, said } }. A set that is not all there is "NOT READ". */
export function scoreFlights(rows, Q = RAIN_RUNS, b = BOUNDS) {
    const pick = (set, f = () => true) => rows.filter((r) => r.set === set && f(r)), fired = (a) => a.filter((r) => r.spikes > 0).length, out = {}, put = (id, full, held, said) => { out[id] = full ? { held: !!held, said } : { held: null, said: "NOT READ" }; }, S = Q.seeds.length;
    const al = pick("ALONE"); put("F1", al.length === S * Q.rates.length, fired(al) === 0, `${fired(al)} of ${al.length} flights fired`);
    const ld = pick("LOOM", (r) => r.R === 0), lr = pick("LOOM", (r) => r.R > 0), worst = ld.length && lr.length ? Math.max(...lr.map((r) => (r.theta === null ? Infinity : Math.abs(r.theta - ld[0].theta)))) : NaN;
    put("F2", ld.length === 1 && lr.length === S * Q.pair.length, fired(lr) === lr.length && worst <= b.thetaWithin && lr.every((r) => r.first >= 0), `${fired(lr)} of ${lr.length} fired; dry at ${ld.length ? ld[0].theta : "?"} degrees, in rain at most ${worst} degrees from it`);
    const pr = pick("PASS", (r) => r.R > 0); put("F3", pr.length === S * Q.pair.length, fired(pr) === 0, `${fired(pr)} of ${pr.length} fired`);
    const rd = pick("RECEDE", (r) => r.R === 0), by = Q.rates.map((q) => pick("RECEDE", (r) => r.R === q)), n = by.map(fired), full = rd.length === 1 && by.every((a) => a.length === S);
    put("F4a", full, n[n.length - 1] >= b.recedeAtLeast && fired(rd) === 0, `at ${Q.heavy} mm/h ${n[n.length - 1]} of ${S}; dry ${fired(rd)}`); put("F4b", full, n.every((x, i) => !i || x >= n[i - 1]), `${Q.rates.map((q, i) => `${q} mm/h: ${n[i]}`).join(", ")}`);
    const vd = pick("VANISH", (r) => r.R === 0), vr = pick("VANISH", (r) => r.R > 0); put("F5", vd.length === 1 && vr.length === S, fired(vd) === 0 && fired(vr) >= b.vanishAtLeast, `dry ${fired(vd)}; in rain ${fired(vr)} of ${vr.length}`);
    const or = pick("ON-OFF", (r) => r.kind === "recede"), ol = pick("ON-OFF", (r) => r.kind === "loom"); put("F6", or.length === S && ol.length === S, fired(or) <= b.offAtMost && fired(ol) === S, `leaving ${fired(or)} of ${or.length}; coming ${fired(ol)} of ${ol.length}`);
    const rg = pick("RINGS"); put("F7", rg.length === S, fired(rg) === 0, `${fired(rg)} of ${rg.length} fired`);
    const w = pick("WALK"); put("F8", w.length === S + 1, fired(w) === 0, `${fired(w)} of ${w.length} fired (dry one in it)`);
    const g = Q.gains.map((x) => fired(pick("STRONGER", (r) => r.gain === x))); put("F9", pick("STRONGER").length === Q.gains.length * Q.strongSeeds.length, g.slice(0, -1).every((x) => x === 0) && g[g.length - 1] > 0, Q.gains.map((x, i) => `x${x}: ${g[i]}`).join(", "));
    return out;
}
/** How well two lists of numbers agree: Pearson's r and the least-squares slope of b on a. */
export function agreement(a, b) { const n = a.length, ma = a.reduce((s, x) => s + x, 0) / n, mb = b.reduce((s, x) => s + x, 0) / n; let ab = 0, aa = 0, bb = 0; for (let i = 0; i < n; i++) { const p = a[i] - ma, q = b[i] - mb; ab += p * q; aa += p * p; bb += q * q; } return { r: ab / Math.sqrt(aa * bb), slope: ab / aa }; }
/** Scores G1 to G3 from the card's part of the record: { still: [{ name, mean, most }], rain: { r, slope }, flights: [{ name, key: row, card: row }] }. */
export function scoreCard(card, b = BOUNDS) {
    if (!card) return Object.fromEntries(["G1", "G2", "G3"].map((id) => [id, { held: null, said: "NOT READ" }]));
    const f = Object.fromEntries(card.flights.map((x) => [x.name, x])), same = (x) => (x.key.spikes > 0) === (x.card.spikes > 0), l = f.loomRain;
    return {
        G1: { held: card.still.every((s) => s.mean <= b.stillMean && s.most <= b.stillMost), said: card.still.map((s) => `${s.name}: mean ${s.mean}, most ${s.most} grey levels`).join("; ") },
        G2: { held: card.rain.r >= b.corr && card.rain.slope >= b.slope[0] && card.rain.slope <= b.slope[1], said: `r ${card.rain.r}, slope ${card.rain.slope}` },
        G3: { held: card.flights.every(same) && l.card.first !== null && Math.abs(l.card.first - l.key.first) <= b.cardFrames, said: card.flights.map((x) => `${x.name}: key ${x.key.spikes} spikes${x.key.first === null ? "" : ` from frame ${x.key.first}`}, card ${x.card.spikes}${x.card.first === null ? "" : ` from frame ${x.card.first}`}`).join("; ") },
    };
}
/** The registered experiment this module serves. */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_RAIN_WORLD_WIP.md", section: 1, registeredAt: "9a5958710", flights: Object.freeze(["F1", "F2", "F3", "F4a", "F4b", "F5", "F6", "F7", "F8", "F9"]), card: Object.freeze(["G1", "G2", "G3"]) });
