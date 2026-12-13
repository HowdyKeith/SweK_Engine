// WebGLEngine/brain/lplc2Population.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is Part 42 of brain/FLY_RETINOTOPY_RF_WIP.md, the gate is brain/lplc2Population-selfcheck.mjs)
//
// THE LPLC2 POPULATION: Part 41's SUPPORTED cell (brain/lplc2Subunits.mjs cellFromMaps -- cos^2 arms, Part 19's inward term at w = 1, Part 24's tangential term at w3 = 1 on the centre pairing), placed at each
// right-side LPLC2's lobula-plate centroid (vendor/male-cns/giant-fiber-visual-retinotopy.json), 5 degrees a lattice column (UNVERIFIED: backlog fly-lattice-calibration), the lattice turned 45 degrees so the
// measured sub-field axes (Part 1: along the lattice's diagonals) lie along the frame's axes. Every cell uses the population's MEAN axes. Each cell reads the 90 x 90 window of one large frame's motion maps
// centred on it -- exactly the single cell's frame -- so the cell is the single cell, unchanged. The stimulus is Ache et al. 2019's looming disc at a given r/v, on a flat 1 degree a pixel frame, through
// brain/flyEmdLplc2Gf.mjs's layer 1 at 1 ms a frame (its filters are in seconds; only the sampling changes). The population's response is the sum of its cells' R.
// Pure apart from the frames it draws: no DOM, no clock, no Math.random, no file (the caller hands it the data).
"use strict";
import * as FE from "./flyEmdLplc2Gf.mjs";
import * as L from "./lplc2Subunits.mjs";
import * as GF from "./flyGfLoomModel.mjs";

export const POP = Object.freeze({ degPerCol: 5, reach: 75, frame: 240, step: 0.001, preS: 0.02, postS: 0.15, theta0: 10, theta1: 90, rvs: Object.freeze([0.01, 0.02, 0.04, 0.08]), window: 90 });
export const READING = Object.freeze({ r2: 0.95, r2Not: 0.8, band: Object.freeze([30, 60]) });
const DEG = Math.PI / 180, W2 = (POP.window - 1) / 2;

/** The right-side LPLC2 cells of the retinotopy file, in degrees from the population's mean position, the lattice turned 45 degrees: [{ bodyId, x, y (whole degrees), d (degrees, unrounded), counted }]. */
export function placeCells(data, { side = "R", degPerCol = POP.degPerCol, reach = POP.reach } = {}) {
    const cs = data.cells.filter((c) => c.type === "LPLC2" && c.side === side && c.lop);
    if (!cs.length) throw new Error(`lplc2Population.placeCells: no ${side} LPLC2 cell with a lobula-plate centroid`);
    const mx = cs.reduce((a, c) => a + c.lop.x, 0) / cs.length, my = cs.reduce((a, c) => a + c.lop.y, 0) / cs.length;
    return cs.map((c) => {
        const dx = c.lop.x - mx, dy = c.lop.y - my, X = ((dx + dy) / Math.SQRT2) * degPerCol, Y = ((dy - dx) / Math.SQRT2) * degPerCol, d = Math.hypot(X, Y);
        return { bodyId: c.bodyId, x: Math.round(X), y: Math.round(Y), d, counted: d <= reach };
    });
}

/** PART 50 (registered first): the right LPLC2 cells of Part 48's calibration run (brain/flyLatticeCalibration48Run.json, `cal`) at their lobula-plate centroids' azimuth and elevation, on the
 *  azimuthal equidistant frame about the population's centre direction (cal.population.centre): a cell rho degrees from the centre at bearing beta (from the local east, increasing azimuth, toward the
 *  local north, increasing elevation) is at (rho cos beta, rho sin beta), rounded to whole degrees; counted within `reach` degrees (unrounded). Cells outside the map are not placed.
 *  Returns { cells: [{ bodyId, x, y, d, counted }], outside: [bodyId] }, `cells` in runLoom's shape.
 *  PART 52 (registered first): `side` "L" places the left cells (their mirrored angles), about a `centre` that must be given ({ az, el, inside }: Part 48's run records only the right one). */
export function placeCellsCalibrated(cal, { reach = POP.reach, side = "R", centre = null } = {}) {
    if (side !== "R" && side !== "L") throw new Error(`lplc2Population.placeCellsCalibrated: side is R or L, got ${JSON.stringify(side)}`);
    if (side === "L" && !centre) throw new Error("lplc2Population.placeCellsCalibrated: the left side needs its centre given (Part 48's run records only the right one)");
    const c0 = centre || (cal && cal.population && cal.population.centre);
    if (!c0 || !c0.inside) throw new Error("lplc2Population.placeCellsCalibrated: the calibration's population centre is missing or outside the map");
    const v = (o) => [Math.cos(o.el * DEG) * Math.cos(o.az * DEG), Math.cos(o.el * DEG) * Math.sin(o.az * DEG), Math.sin(o.el * DEG)], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const c = v(c0), az = c0.az * DEG, el = c0.el * DEG, east = [-Math.sin(az), Math.cos(az), 0], north = [-Math.sin(el) * Math.cos(az), -Math.sin(el) * Math.sin(az), Math.cos(el)];
    const cells = [], outside = [];
    for (const x of cal.cells.filter((q) => q.type === "LPLC2" && q.side === side && q.at === "lop")) {
        if (!x.inside) { outside.push(x.bodyId); continue; }
        const u = v(x), rho = Math.acos(Math.max(-1, Math.min(1, dot(u, c)))) / DEG, beta = Math.atan2(dot(u, north), dot(u, east));
        cells.push({ bodyId: x.bodyId, x: Math.round(rho * Math.cos(beta)), y: Math.round(rho * Math.sin(beta)), d: rho, counted: rho <= reach });
    }
    if (!cells.length) throw new Error(`lplc2Population.placeCellsCalibrated: no ${side === "R" ? "right" : "left"} LPLC2 cell inside the map`);
    return { cells, outside };
}

/** PART 50's second reading: theta* against Part 43's 38.2 degrees, within 5 degrees. */
export const SIZE50 = Object.freeze({ part43: 38.2, tol: 5 });
export function readSize50(fit) {
    if (!(fit.a < 0) || fit.thetaStar === null) return "NOT READ (a >= 0: no theta*)";
    return Math.abs(fit.thetaStar - SIZE50.part43) <= SIZE50.tol + 1e-12 ? "THE SIZE HELD" : "THE SIZE MOVED";
}

/** PART 55 (registered first): the loom at Ache et al. 2019's position (Part 54): azimuth 50 (the fly's right) and elevation 11 in Zhao's frame, and 20 degrees either side in elevation for the
 *  unstated pitch; theta* read against the centred loom's 38.5 (Part 51). */
export const ACHE55 = Object.freeze({ az: 50, el: 11, pitch: 20, elevations: Object.freeze([-9, 11, 31]), centred: 38.5, tol: 5 });
export function readSize55(fit) {
    if (!(fit.a < 0) || fit.thetaStar === null) return "NOT READ (a >= 0: no theta*)";
    return Math.abs(fit.thetaStar - ACHE55.centred) <= ACHE55.tol + 1e-12 ? "THE SIZE HELD OFF-CENTRE" : "THE SIZE MOVED OFF-CENTRE";
}
/** Across the three elevations (their fitPeaks results, in ACHE55.elevations' order): ROBUST iff all three are A SIZE ENCODER and their theta* span at most 5 degrees. */
export function readPitch55(fits) {
    if (!Array.isArray(fits) || fits.length !== ACHE55.elevations.length) throw new Error("lplc2Population.readPitch55: one fit per elevation (" + ACHE55.elevations.join(", ") + ")");
    const all = fits.every((f) => readPopulation(f) === "A SIZE ENCODER"), ts = fits.map((f) => f.thetaStar);
    return all && Math.max(...ts) - Math.min(...ts) <= ACHE55.tol + 1e-12 ? "ROBUST TO THE PITCH" : "PITCH-SENSITIVE";
}

/** The loom's timeline at r/v `rv` (seconds): { n frames, theta(k) (diameter, degrees), t(k) (seconds from contact; null in the holds) }. Held POP.preS at theta0, then 2 atan(rv / |t|) every POP.step until theta1, then held POP.postS. */
export function loomTimeline(rv, { step = POP.step, preS = POP.preS, postS = POP.postS, theta0 = POP.theta0, theta1 = POP.theta1 } = {}) {
    if (!(rv > 0)) throw new Error(`lplc2Population.loomTimeline: r/v is a positive number of seconds, got ${JSON.stringify(rv)}`);
    const tStart = -rv / Math.tan((theta0 / 2) * DEG), tEnd = -rv / Math.tan((theta1 / 2) * DEG), pre = Math.round(preS / step), move = Math.floor((tEnd - tStart) / step + 1e-9), post = Math.round(postS / step);
    const th = [], ts = [];
    for (let k = 0; k < pre; k++) { th.push(theta0); ts.push(null); }
    for (let k = 1; k <= move; k++) { const t = tStart + k * step; th.push((2 * Math.atan(rv / -t)) / DEG); ts.push(t); }
    for (let k = 0; k < post; k++) { th.push(theta1); ts.push(null); }
    return { n: th.length, theta: (k) => th[k], t: (k) => ts[k], tStart, tEnd, pre, move, post };
}

/** A dark disc of diameter `theta` degrees centred on a W x W frame (1 degree a pixel; pixel px's centre at px - (W - 1) / 2), with Part 5's 4 x 4 coverage. Returns the FE frame. */
export function discFrame(theta, W = POP.frame) {
    const f = FE.blank(W, W, 0.5), r = theta / 2, c = (W - 1) / 2, SS = 4;
    for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) {
        const x = px - c, y = py - c, d = Math.hypot(x, y);
        if (d - Math.SQRT1_2 > r) continue;
        if (d + Math.SQRT1_2 <= r) { f.data[py * W + px] = 0; continue; }
        let n = 0; for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) { const xx = x - 0.5 + (sx + 0.5) / SS, yy = y - 0.5 + (sy + 0.5) / SS; if (xx * xx + yy * yy <= r * r) n++; }
        if (n) f.data[py * W + px] = 0.5 * (1 - n / (SS * SS));
    }
    return f;
}

/** A cell's 90 x 90 window of the frame's maps, centred on (cx, cy) whole degrees: the window's pixel (44.5, 44.5) corner is the cell's centre, as in the single cell's frame. Returns { dh, dv }. */
export function windowOf(dh, dv, cx, cy, W = POP.frame) {
    const n = POP.window, px0 = cx + (W - 1) / 2 - W2, py0 = cy + (W - 1) / 2 - W2;
    if (!Number.isInteger(px0) || !Number.isInteger(py0) || px0 < 0 || py0 < 0 || px0 + n > W || py0 + n > W) throw new Error(`lplc2Population.windowOf: the window at (${cx}, ${cy}) is not inside the ${W} frame on whole pixels`);
    const wh = new Float64Array(n * n), wv = new Float64Array(n * n);
    for (let y = 0; y < n; y++) { const s = (py0 + y) * W + px0, o = y * n; for (let x = 0; x < n; x++) { wh[o + x] = dh[s + x]; wv[o + x] = dv[s + x]; } }
    return { dh: wh, dv: wv };
}

/** The cell every population member is: Part 41's form. */
export function cellOptions() {
    const M = L.masks(), territories = L.lpiTerritories(M);
    return { M, opts: { tuning: "cos2", lpi: { weight: L.TANGENTIAL.lpiWeight, territories }, tangential: { weight: L.TANGENTIAL.weight, territories, pairing: "centre" } } };
}

/** One loom through layer 1 and the population: { trace (P per frame), theta (per frame), t (per frame), counted (cells) }. `model` and `frameOf` only for the gate. */
export function runLoom(rv, cells, { W = POP.frame, model = null, frameOf = null, timeline = null, cell = null, layer1 = null, cellOf = null } = {}) {   // PART 76: `cellOf` (a counted cell -> its { M, opts }) gives each cell its own; not with `cell`   // PART 63: `cell` ({ M, opts }) and `layer1` (layer 1's parameters) for the knobs check; none is Part 42's
    const tl = timeline || loomTimeline(rv), m = model || FE.createModel({ w: W, h: W, units: [{ x: W / 2, y: W / 2 }], params: { step: POP.step, ...(layer1 || {}) }, keepMaps: true });
    if (cellOf && cell) throw new Error("lplc2Population.runLoom: `cell` and `cellOf` together");
    const { M, opts } = cell || cellOptions(), use = cells.filter((c) => c.counted), trace = [], theta = [], t = [];
    const own = cellOf ? use.map((c) => { const o = cellOf(c); if (!o || !o.M || !o.opts) throw new Error(`lplc2Population.runLoom: no cell for counted cell ${c.bodyId}`); return o; }) : null;
    for (let k = 0; k < tl.n; k++) {
        const r = m.step(frameOf ? frameOf(k) : discFrame(tl.theta(k), W));
        let P = 0;
        if (r.maps) for (let i = 0; i < use.length; i++) { const c = use[i], w = windowOf(r.maps.dh, r.maps.dv, c.x, c.y, W), o = own ? own[i] : null; P += L.cellFromMaps(w.dh, w.dv, o ? o.M : M, o ? o.opts : opts).R; }
        trace.push(P); theta.push(tl.theta(k)); t.push(tl.t(k));
    }
    return { trace, theta, t, counted: use.length };
}

/** A frame's time from contact (seconds): the first hold's frames up to tStart (its last frame shows the disc at tStart), a moving frame at tStart + its number, a frame in the last hold timed on from the loom's last moving frame, one step a frame. */
export const frameTime = (tl, k) => (k < tl.pre ? tl.tStart - (tl.pre - 1 - k) * POP.step : tl.tStart + (k - tl.pre + 1) * POP.step);   // CORRECTED 2026-11-30 (Part 44's code): the first hold's last frame shows the disc at tStart (it was timed tStart - 1 ms, leaving a 2 ms gap; Part 43's four peaks were all in motion, so none moved)
/** The peak: the frame of P's largest value, its time from contact (a frame in the post-hold is timed from the loom's last moving frame on, one step a frame), the disc's size then, the height. */
export function peakOf(run, rv, tl = loomTimeline(rv)) {
    let k = 0; for (let i = 1; i < run.trace.length; i++) if (run.trace[i] > run.trace[k]) k = i;
    const time = frameTime(tl, k);
    return { k, tPeak: time, theta: run.theta[k], height: run.trace[k], inMotion: k >= tl.pre && k < tl.pre + tl.move };
}

/** The fit t_peak = a (r/v) + b by least squares over [{ rv, tPeak }]: { a, b, r2, thetaStar (2 atan(-1 / a), degrees; null if a >= 0), delay (b: a population that peaks `delay` AFTER the disc reaches theta* has t_peak = -(r/v) / tan(theta* / 2) + delay) }.
 *  CORRECTED 2026-11-30 at Part 43's read: Part 42 wrote the delay as -b, the wrong sign (no reading uses it). */
export function fitPeaks(points) {
    const n = points.length, mx = points.reduce((s, p) => s + p.rv, 0) / n, my = points.reduce((s, p) => s + p.tPeak, 0) / n;
    let sxx = 0, sxy = 0, syy = 0; for (const p of points) { sxx += (p.rv - mx) ** 2; sxy += (p.rv - mx) * (p.tPeak - my); syy += (p.tPeak - my) ** 2; }
    const a = sxy / sxx, b = my - a * mx, r2 = syy > 0 ? (sxy * sxy) / (sxx * syy) : 1;
    return { a, b, r2, thetaStar: a < 0 ? (2 * Math.atan(-1 / a)) / DEG : null, delay: b };
}

/** PART 42'S READING over the fit. */
export function readPopulation(fit) {
    const size = fit.r2 >= READING.r2 && fit.a < 0 && fit.thetaStar >= READING.band[0] && fit.thetaStar <= READING.band[1], not = fit.r2 < READING.r2Not || fit.a >= 0;
    return size ? "A SIZE ENCODER" : not ? "NOT A SIZE ENCODER" : "IN PART";
}

/** PART 44 (registered first): the population in place of Ache et al. 2019's V_LPLC2. `trace` the population's P per frame of loomTimeline(rv) (Part 43's committed traces), `scale` s (mV per unit of P). On the
 *  population's own 1 ms grid: V_GF = W_LPLC2 s P + W_LC4 V_LC4 + W_i1 V_i1 + W_i2 V_i2, Ache's components and weights (brain/flyGfLoomModel.mjs), smoothed by that module's rule. `lplc2Of(t)` (only for the gate) replaces
 *  s P at each grid time. Returns { t, v, ache (Ache's own model, gfResponse on the same grid), peak { t, v }, achePeak { t, v } }. */
export function gfWithPopulation(rv, trace, scale, { lplc2Of = null, K = GF.CONSTANTS, delay = 0, lc4Of = null } = {}) {   // PART 77: `lc4Of(t)` (mV before its weight) in place of Ache's V_LC4   // PART 59: `delay` (seconds) delays the population's term; the first frames take the trace's first value
    const tl = loomTimeline(rv); if (trace.length !== tl.n) throw new Error(`lplc2Population.gfWithPopulation: the trace has ${trace.length} frames, the r/v ${rv} timeline ${tl.n}`);
    if (!(delay >= 0)) throw new Error(`lplc2Population.gfWithPopulation: the delay is seconds >= 0, got ${delay}`);
    const stim = GF.loomStimulus(rv, { theta0: POP.theta0, theta1: POP.theta1 }), t = [], raw = [], dk = Math.round(delay / POP.step);
    for (let k = 0; k < tl.n; k++) {
        const tk = frameTime(tl, k), c = GF.components(stim, tk, K), lp = lplc2Of ? lplc2Of(tk) : scale * trace[Math.max(0, k - dk)], l4 = lc4Of ? lc4Of(tk) : c.lc4;
        t.push(tk); raw.push(K.W_LPLC2 * lp + K.W_LC4 * l4 + K.W_i1 * c.i1 + K.W_i2 * c.i2);
    }
    const n = t.length, half = Math.max(0, Math.round(K.smoothSeconds / POP.step / 2)), v = raw.map((_, i) => { let s = 0, c = 0; for (let j = Math.max(0, i - half); j <= Math.min(n - 1, i + half); j++) { s += raw[j]; c++; } return s / c; });
    const ache = GF.gfResponse(stim, { t0: t[0], t1: t[n - 1] + 1e-9, dt: POP.step, K });
    return { t, v, ache, peak: GF.peak({ t, v }), achePeak: GF.peak(ache) };
}
/** PART 44's scale: the population's peak at r/v 40 ms made Ache's C2. */
export const gfScale = (peak40, K = GF.CONSTANTS) => K.C2 / peak40;
/** PART 44's margin at a peak time of Ache's model: the larger of 5 ms and a fifth of it. */
export const GF_READING = Object.freeze({ floor: 0.005, share: 0.2 });
export const gfMargin = (tAche) => Math.max(GF_READING.floor, GF_READING.share * Math.abs(tAche));
/** PART 44's READING over [{ rv, tPop, tAche }]: AS ACHE'S MODEL (every r/v within its margin), NOT (two or more outside twice it), else IN PART. */
export function readGf(rows) {
    const within = rows.every((r) => Math.abs(r.tPop - r.tAche) <= gfMargin(r.tAche)), farOut = rows.filter((r) => Math.abs(r.tPop - r.tAche) > 2 * gfMargin(r.tAche)).length;
    return within ? "AS ACHE'S MODEL" : farOut >= 2 ? "NOT AS ACHE'S MODEL" : "IN PART";
}

/** PART 57 (registered first): the coupled Giant Fiber's peak times against the fly's (Ache et al. 2019's Figure 4B controls, brain/ache2019Fig4b.json). rows: [{ rv, tGF, tAche, tFly }] in seconds;
 *  eRead the figure's read error in seconds. The margin: the larger of 5 ms and a fifth of |t_fly|, plus eRead. */
export const FLY57 = Object.freeze({ floor: 0.005, share: 0.2 });
export const flyMargin = (tFly, eRead) => Math.max(FLY57.floor, FLY57.share * Math.abs(tFly)) + eRead;
export function readFly57(rows, eRead) {
    if (!(eRead >= 0)) throw new Error("lplc2Population.readFly57: the read error is a number of seconds >= 0");
    const within = rows.every((r) => Math.abs(r.tGF - r.tFly) <= flyMargin(r.tFly, eRead)), farOut = rows.filter((r) => Math.abs(r.tGF - r.tFly) > 2 * flyMargin(r.tFly, eRead)).length;
    return within ? "AS THE FLY" : farOut >= 2 ? "NOT AS THE FLY" : "IN PART";
}
export function readCloser57(rows) {
    const mean = (k) => rows.reduce((s, r) => s + Math.abs(r[k] - r.tFly), 0) / rows.length;
    return mean("tGF") < mean("tAche") ? "CLOSER TO THE FLY THAN ACHE'S MODEL" : "NOT CLOSER";
}

/** PART 59 (registered first): the population's term delayed by Ache's MEASURED visual latency d1 (19 ms: disk appearance to the GF transient, LPLC2 silenced), not fitted. */
export const DELAY59 = GF.CONSTANTS.d1;

// ==== PART 61 (registered first): the two excitatory weights refitted to the fly's peak times, judged on held-out r/v (leave one out) ====
export const REFIT61 = Object.freeze({ steps: 80, step: 0.05, ache: Object.freeze([1.45, 1.62]) });   // each weight 0, 0.05, ..., 4 (81 values)
const smoothOn = (raw, K) => { const n = raw.length, half = Math.max(0, Math.round(K.smoothSeconds / POP.step / 2)); return raw.map((_, i) => { let s = 0, c = 0; for (let j = Math.max(0, i - half); j <= Math.min(n - 1, i + half); j++) { s += raw[j]; c++; } return s / c; }); };
/** The coupling's parts on the population's grid, each smoothed alone: L (the size term: s P delayed for "population", Ache's Gaussian V_LPLC2 for "ache"), C (V_LC4), R (W_i1 V_i1 + W_i2 V_i2). V_GF = wL L + wC C + R. */
export function gfParts(rv, trace, scale, { delay = 0, K = GF.CONSTANTS, source = "population" } = {}) {
    if (source !== "population" && source !== "ache") throw new Error(`lplc2Population.gfParts: the source is population or ache, got ${JSON.stringify(source)}`);
    const tl = loomTimeline(rv); if (trace.length !== tl.n) throw new Error(`lplc2Population.gfParts: the trace has ${trace.length} frames, the r/v ${rv} timeline ${tl.n}`);
    const stim = GF.loomStimulus(rv, { theta0: POP.theta0, theta1: POP.theta1 }), dk = Math.round(delay / POP.step), t = [], L = [], C = [], R = [];
    for (let k = 0; k < tl.n; k++) {
        const tk = frameTime(tl, k), c = GF.components(stim, tk, K);
        t.push(tk); L.push(source === "ache" ? c.lplc2 : scale * trace[Math.max(0, k - dk)]); C.push(c.lc4); R.push(K.W_i1 * c.i1 + K.W_i2 * c.i2);
    }
    return { t, L: smoothOn(L, K), C: smoothOn(C, K), R: smoothOn(R, K) };
}
/** The peak (GF.peak's rule: the first largest) of wL L + wC C + R. */
export function peakOfWeights(parts, wL, wC) {
    const { t, L, C, R } = parts; let k = 0, best = -Infinity;
    for (let i = 0; i < t.length; i++) { const v = wL * L[i] + wC * C[i] + R[i]; if (v > best) { best = v; k = i; } }
    return { t: t[k], v: best };
}
/** The peak time of every grid pair, per r/v: table[r][i][j] for wL = i * step, wC = j * step. */
export function peakTable(partsList, g = REFIT61) {
    return partsList.map((parts) => { const rows = []; for (let i = 0; i <= g.steps; i++) { const row = new Float64Array(g.steps + 1); for (let j = 0; j <= g.steps; j++) row[j] = peakOfWeights(parts, i * g.step, j * g.step).t; rows.push(row); } return rows; });
}
/** The fit on the r/v indices `use`: the least sum of squared peak-time errors against `tFly` (seconds, by index); ties to the pair nearest Ache's, then the smaller wL, then the smaller wC. */
export function fitWeights(table, tFly, use, g = REFIT61) {
    let best = null;
    for (let i = 0; i <= g.steps; i++) for (let j = 0; j <= g.steps; j++) {
        let sse = 0; for (const r of use) sse += (table[r][i][j] - tFly[r]) ** 2;
        const wL = i * g.step, wC = j * g.step, d = Math.hypot(wL - g.ache[0], wC - g.ache[1]);
        if (!best || sse < best.sse - 1e-15 || (Math.abs(sse - best.sse) <= 1e-15 && d < best.d - 1e-12)) best = { i, j, wL, wC, sse, d };
    }
    return best;
}
/** Leave one out over every r/v, and the fit on all: { folds: [{ held, wL, wC, tHeld, err }], all: { wL, wC, sse, peaks } }. */
export function looRefit(table, tFly, g = REFIT61) {
    const n = tFly.length, idx = [...Array(n).keys()];
    const folds = idx.map((h) => { const f = fitWeights(table, tFly, idx.filter((r) => r !== h), g); const tHeld = table[h][f.i][f.j]; return { held: h, wL: f.wL, wC: f.wC, tHeld, err: tHeld - tFly[h] }; });
    const a = fitWeights(table, tFly, idx, g);
    return { folds, all: { wL: a.wL, wC: a.wC, sse: a.sse, peaks: idx.map((r) => table[r][a.i][a.j]) } };
}
/** Part 61's readings on the held-out errors. */
export function readRefit61(folds, tFly, eRead) {
    const r = readFly57(folds.map((f) => ({ tGF: f.tHeld, tFly: tFly[f.held] })), eRead);
    return r === "AS THE FLY" ? "PREDICTS THE FLY" : r === "NOT AS THE FLY" ? "DOES NOT PREDICT THE FLY" : "IN PART";
}
export function readCloserHeldOut(popFolds, acheFolds) {
    const m = (F) => F.reduce((s, f) => s + Math.abs(f.err), 0) / F.length;
    return m(popFolds) < m(acheFolds) ? "CLOSER HELD OUT" : "NOT CLOSER HELD OUT";
}

// ==== PART 63 (registered first): the knobs check -- seven parameters, each at 0.75 and 1.25 of its value, one at a time ====
export const KNOBS63 = Object.freeze({ factors: Object.freeze([0.75, 1.25]), fly: 46.3, near: 5,
    knobs: Object.freeze({ offset: L.SUBUNITS.offset, radius: L.SUBUNITS.radius, field: L.LPI.field, lpiWeight: L.TANGENTIAL.lpiWeight, tangentialWeight: L.TANGENTIAL.weight, tauLP: FE.PARAMS.tauLP, tauHP: FE.PARAMS.tauHP }),
    cellKnobs: Object.freeze(["offset", "radius", "field", "lpiWeight", "tangentialWeight"]), layer1Knobs: Object.freeze(["tauLP", "tauHP"]) });
/** The cell's options from knob values (an absent knob keeps its value): with none, Part 41's cell exactly (cellOptions). */
export function cellOptionsWith(k = {}) {   // PART 70: `arms` ({ "+x": { offset, radius }, ... }) gives each sub-field its own disc, by masks' own rule arm by arm
    const v = (n) => (k[n] === undefined ? KNOBS63.knobs[n] : k[n]);
    const armMask = (a) => (k.arms[a].x !== undefined ? discAt(k.arms[a].x, k.arms[a].y, k.arms[a].radius) : L.masks({ offset: k.arms[a].offset, radius: k.arms[a].radius })[a]);   // PART 76: an arm at a measured (x, y)
    const M = k.arms ? Object.fromEntries(["+x", "-x", "+y", "-y"].map((a) => [a, armMask(a)])) : L.masks({ offset: v("offset"), radius: v("radius") }), territories = L.lpiTerritories(M, { field: v("field") });
    return { M, opts: { tuning: "cos2", lpi: { weight: v("lpiWeight"), territories }, tangential: { weight: v("tangentialWeight"), territories, pairing: "centre" } } };
}
/** A knob's elasticity: ln(theta*(1.25) / theta*(0.75)) / ln(1.25 / 0.75); null when either has no theta*. */
export function knobsElasticity(thLo, thHi, f = KNOBS63.factors) { return thLo == null || thHi == null ? null : Math.log(thHi / thLo) / Math.log(f[1] / f[0]); }
/** Part 63's reading over { knob: e or null }. */
export function readKnobs63(es) {
    const ranked = Object.entries(es).filter(([, e]) => e !== null).map(([knob, e]) => ({ knob, e })).sort((a, b) => Math.abs(b.e) - Math.abs(a.e));
    if (!ranked.length) return "NO SINGLE KNOB SETS IT";
    const [top, second] = ranked;
    return Math.abs(top.e) >= 0.5 && (!second || Math.abs(top.e) >= 2 * Math.abs(second.e)) ? `THE SIZE IS SET BY ${top.knob}` : "NO SINGLE KNOB SETS IT";
}

// ==== PART 65 (registered first): the cell's sub-field geometry from the connectome, in calibrated degrees ====
export const GEOM65 = Object.freeze({ minSites: 30, radiusRule: Math.SQRT2, window: 44.5, fly: 46.3, near: 5 });
const unit3 = (v) => { const n = Math.hypot(v[0], v[1], v[2]); return [v[0] / n, v[1] / n, v[2] / n]; };
const angDeg = (u, v) => Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]))) / DEG;
const wmean = (items) => { const v = [0, 0, 0]; let w = 0; for (const { dir, n } of items) { v[0] += n * dir[0]; v[1] += n * dir[1]; v[2] += n * dir[2]; w += n; } return unit3(v); };
/** One cell's sub-fields in degrees. counts: [[layer, x, y, n]]; dirOf(x, y) -> { dir (a unit vector, Zhao's stored frame: +y LEFT), inside }. The centre is the count-weighted mean direction of all sites;
 *  per layer with at least minSites sites, its centre the same over its sites, its offset the angle from the cell's centre, its RMS radius the count-weighted RMS angle from its own centre,
 *  and the offset's components along the local azimuth (east) and elevation (north) at the cell's centre. */
export function subfieldGeometry(counts, dirOf, g = GEOM65) {
    const sites = counts.map(([layer, x, y, n]) => { const d = dirOf(x, y); return { layer, n, dir: d.dir, inside: d.inside }; });
    if (!sites.length) throw new Error("lplc2Population.subfieldGeometry: a cell with no sites");
    const centre = wmean(sites), c = [centre[0], -centre[1], centre[2]], az = Math.atan2(c[1], c[0]), el = Math.asin(Math.max(-1, Math.min(1, c[2])));
    const east = [-Math.sin(az), Math.cos(az), 0], north = [-Math.sin(el) * Math.cos(az), -Math.sin(el) * Math.sin(az), Math.cos(el)], layers = {};
    for (const L of [1, 2, 3, 4]) {
        const mine = sites.filter((q) => q.layer === L), nL = mine.reduce((a, q) => a + q.n, 0);
        if (nL < g.minSites) { layers[L] = { sites: nL, used: false }; continue; }
        const lc = wmean(mine), off = angDeg(centre, lc), d = [lc[0] - centre[0], -(lc[1] - centre[1]), lc[2] - centre[2]];
        const rms = Math.sqrt(mine.reduce((a, q) => a + q.n * angDeg(q.dir, lc) ** 2, 0) / nL);
        layers[L] = { sites: nL, used: true, offset: off, rms, east: (d[0] * east[0] + d[1] * east[1] + d[2] * east[2]) / DEG, north: (d[0] * north[0] + d[1] * north[1] + d[2] * north[2]) / DEG };
    }
    return { sites: sites.reduce((a, q) => a + q.n, 0), outsideSites: sites.filter((q) => !q.inside).reduce((a, q) => a + q.n, 0), layers };
}
const med = (xs) => { const v = xs.slice().sort((a, b) => a - b), n = v.length; return n ? (n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2) : null; };
/** The model's two numbers from every cell's used layers: offset the median offset, radius sqrt(2) x the median RMS (and the RMS-rule variant); per-layer medians reported. */
export function modelGeometry(cells, g = GEOM65) {
    const used = cells.flatMap((c) => Object.entries(c.layers).filter(([, l]) => l.used).map(([L, l]) => ({ L: +L, ...l })));
    if (!used.length) throw new Error("lplc2Population.modelGeometry: no layer with enough sites");
    const offset = med(used.map((l) => l.offset)), rms = med(used.map((l) => l.rms)), radius = g.radiusRule * rms;
    const perLayer = {}; for (const L of [1, 2, 3, 4]) { const u = used.filter((l) => l.L === L); perLayer[L] = u.length ? { n: u.length, offset: med(u.map((l) => l.offset)), rms: med(u.map((l) => l.rms)), east: med(u.map((l) => l.east)), north: med(u.map((l) => l.north)) } : null; }
    return { offset, rms, radius, radiusRms: rms, layersUsed: used.length, cutByWindow: offset + radius > g.window, cutByWindowRms: offset + rms > g.window, perLayer };
}
/** Part 65's reading against the fly: theta* within `near` of the fly's effective 46.3. */
export function readGeometry65(fit, g = GEOM65) {
    if (!(fit.a < 0) || fit.thetaStar === null) return "IT DOES NOT (no theta*)";
    return Math.abs(fit.thetaStar - g.fly) <= g.near + 1e-12 ? "THE GEOMETRY GIVES THE FLY'S SIZE" : "IT DOES NOT";
}

// ==== PART 67 (registered first): the inhibitory territory from the connectome, in calibrated degrees ====
export const TERR67 = Object.freeze({ opposing: Object.freeze(["LPi12", "LPi21", "LPi34", "LPi43"]), fieldRule: Math.SQRT2, window: 44.5, fly: 46.3, near: 5 });
/** One LPLC2 cell's field: its centre the mean direction of its own sites (ownCounts [[layer, x, y, n]]); each partner { lpi, type, w } of `types` (null: all) contributes its sites (lpiById[lpi].counts),
 *  each weighted w / N (N the partner's site total); field = sqrt(2) x the weighted RMS angle from the centre. null when no partner qualifies. */
export function territoryField(ownCounts, partners, lpiById, dirOf, types = null, g = TERR67) {
    const own = ownCounts.map(([, x, y, n]) => ({ dir: dirOf(x, y).dir, n }));
    if (!own.length) throw new Error("lplc2Population.territoryField: a cell with no sites of its own");
    const centre = wmean(own), use = partners.filter((p) => (types === null || types.includes(p.type)) && lpiById[p.lpi] && lpiById[p.lpi].counts.length);
    if (!use.length) return null;
    let s2 = 0, sw = 0, outside = 0; const byType = {};
    for (const p of use) {
        const cs = lpiById[p.lpi].counts, N = cs.reduce((a, q) => a + q[3], 0);
        byType[p.type] = (byType[p.type] || 0) + p.w;
        for (const [, x, y, n] of cs) { const d = dirOf(x, y), wt = (p.w * n) / N; s2 += wt * angDeg(d.dir, centre) ** 2; sw += wt; if (!d.inside) outside += n; }
    }
    const rms = Math.sqrt(s2 / sw);
    return { field: g.fieldRule * rms, rms, partners: use.length, weight: sw, byType, outsideSites: outside };
}
/** The model's field: the median over cells' fields (nulls left out and counted); the 10th and 90th percentiles; whether the window cuts it. */
export function modelTerritory(fields, g = TERR67) {
    const v = fields.filter((f) => f !== null).map((f) => f.field).sort((a, b) => a - b);
    if (!v.length) throw new Error("lplc2Population.modelTerritory: no cell with a field");
    const q = (p) => v[Math.min(v.length - 1, Math.floor(p * (v.length - 1) + 0.5))];
    const field = med(v);
    return { field, cells: v.length, left: fields.length - v.length, p10: q(0.1), p90: q(0.9), cut: field > g.window };
}
/** Part 67's reading against the fly. */
export function readTerritory67(fit, g = TERR67) {
    if (!(fit.a < 0) || fit.thetaStar === null) return "IT DOES NOT (no theta*)";
    return Math.abs(fit.thetaStar - g.fly) <= g.near + 1e-12 ? "THE TERRITORY GIVES THE FLY'S SIZE" : "IT DOES NOT";
}

// ==== PART 69 (registered first): the connectome-built cell (Part 66's sub-fields, Part 68's radially opposing field), read from the committed runs ====
export function builtCellValues(geometryRun, territoryRun) {
    const g = geometryRun && geometryRun.model, t = territoryRun && territoryRun.variants && territoryRun.variants.find((v) => v.name === "opposing");
    if (!g || !(g.offset > 0) || !(g.radius > 0)) throw new Error("lplc2Population.builtCellValues: Part 66's run has no measured offset and radius");
    if (!t || !(t.model && t.model.field > 0)) throw new Error("lplc2Population.builtCellValues: Part 68's run has no radially opposing field");
    return { offset: g.offset, radius: g.radius, field: t.model.field };
}

// ==== PART 70 (registered first): the measured lopsidedness -- each sub-field its own layer's offset and radius ====
export const LOPS70 = Object.freeze({ radiusRule: Math.SQRT2, moves: 2, fly: 46.3, near: 5 });
/** Each layer to the arm its median offset points along (the larger component decides the axis, its sign the side); each arm a disc at the layer's median offset, radius sqrt(2) x its median RMS. */
export function armsFromLayers(perLayer, g = LOPS70) {
    const arms = {};
    for (const L0 of [1, 2, 3, 4]) {
        const q = perLayer[L0]; if (!q) throw new Error(`lplc2Population.armsFromLayers: layer ${L0} has no geometry`);
        const axis = Math.abs(q.east) >= Math.abs(q.north) ? "x" : "y", comp = axis === "x" ? q.east : q.north, arm = (comp >= 0 ? "+" : "-") + axis;
        if (arms[arm]) throw new Error(`lplc2Population.armsFromLayers: layers ${arms[arm].layer} and ${L0} both point to ${arm}`);
        arms[arm] = { layer: L0, offset: q.offset, radius: g.radiusRule * q.rms };
    }
    return arms;
}
/** The reported variant: each pair (x, y) at the mean of its two arms' offsets and radii. */
export function pairAveraged(arms) {
    const m = (a, b, k) => (arms[a][k] + arms[b][k]) / 2, x = { offset: m("+x", "-x", "offset"), radius: m("+x", "-x", "radius") }, y = { offset: m("+y", "-y", "offset"), radius: m("+y", "-y", "radius") };
    return { "+x": { ...x }, "-x": { ...x }, "+y": { ...y }, "-y": { ...y } };
}
export function readLopsided70(fit, isoTheta, g = LOPS70) {
    if (!(fit.a < 0) || fit.thetaStar === null) return "IT DOES NOT MOVE IT (no theta*)";
    return Math.abs(fit.thetaStar - isoTheta) > g.moves ? "THE LOPSIDEDNESS MOVES THE SIZE" : "IT DOES NOT MOVE IT";
}
export function readLopsidedFly70(fit, g = LOPS70) {
    if (!(fit.a < 0) || fit.thetaStar === null) return "IT DOES NOT (no theta*)";
    return Math.abs(fit.thetaStar - g.fly) <= g.near + 1e-12 ? "THE LOPSIDED CELL GIVES THE FLY'S SIZE" : "IT DOES NOT";
}

// ==== PART 73 (registered first): Part 70's per-arm cell through the Giant Fiber at Ache's position ====
/** Part 70's per-arm cell from the committed runs: the arms by armsFromLayers on Part 66's per-layer medians, the field Part 68's radially opposing one. */
export function lopsidedCell(geometryRun, territoryRun) {
    const g = geometryRun && geometryRun.model;
    if (!g || !g.perLayer) throw new Error("lplc2Population.lopsidedCell: Part 66's run has no per-layer medians");
    return { arms: armsFromLayers(g.perLayer), field: builtCellValues(geometryRun, territoryRun).field };
}

// ==== PART 75 (registered first): where the lopsidedness acts -- a reported check along the great circle from the population's centre to Ache's position ====
export const WHERE75 = Object.freeze({ fractions: Object.freeze([0, 0.25, 0.5, 0.75, 1]), line: 2 });
const unitOf = (o) => [Math.cos(o.el * DEG) * Math.cos(o.az * DEG), Math.cos(o.el * DEG) * Math.sin(o.az * DEG), Math.sin(o.el * DEG)];
/** The direction a fraction f of the way from a to b along their great circle ({ az, el } degrees); the ends are a and b themselves. */
export function slerpDir(a, b, f) {
    if (!(f >= 0 && f <= 1)) throw new Error(`lplc2Population.slerpDir: the fraction is in 0-1, got ${f}`);
    if (f === 0) return { az: a.az, el: a.el, inside: true };
    if (f === 1) return { az: b.az, el: b.el, inside: true };
    const u = unitOf(a), w = unitOf(b), om = Math.acos(Math.max(-1, Math.min(1, u[0] * w[0] + u[1] * w[1] + u[2] * w[2])));
    if (!(om > 0)) throw new Error("lplc2Population.slerpDir: the two directions are the same");
    const s0 = Math.sin((1 - f) * om) / Math.sin(om), s1 = Math.sin(f * om) / Math.sin(om), q = [0, 1, 2].map((i) => s0 * u[i] + s1 * w[i]);
    return { az: Math.atan2(q[1], q[0]) / DEG, el: Math.asin(Math.max(-1, Math.min(1, q[2]))) / DEG, inside: true };
}
/** Two runs' peaks on the same frames: the same r/v, frame and time, r/v by r/v. */
export function sameFrames(a, b) {
    return a.length === b.length && a.every((p, i) => p.rv === b[i].rv && p.k === b[i].k && p.tPeak === b[i].tPeak);
}
/** THE READING over [{ f, delta }] in fraction order (delta = theta*(per-arm) - theta*(isotropic), degrees). */
export function readWhere75(rows, g = WHERE75) {
    const mid = rows.filter((r) => r.f > 0 && r.f < 1);
    if (mid.length !== 3 || rows.length !== 5 || rows.some((r) => !Number.isFinite(r.delta))) throw new Error("lplc2Population.readWhere75: five fractions with a delta each, three between the ends");
    if (mid.every((r) => r.delta <= g.line)) return "THE MOVE IS THE CENTRE'S ALONE";
    if (rows.every((r, i) => i === 0 || r.delta <= rows[i - 1].delta)) return "IT FADES WITH DISTANCE";
    return "IT VARIES WITH POSITION, NOT SMOOTHLY";
}

// ==== PART 76 (registered first): each cell its own measured sub-fields ====
export const PERCELL76 = Object.freeze({ line: 2, fly: 46.3, near: 5 });
/** A disc of the cell's 90 x 90 frame centred at (cx, cy), by masks' own rule (x = px - X0, y = py - Y0, inside iff within the radius). */
export function discAt(cx, cy, radius) {
    const { w, h } = L.FRAME, X0 = (w - 1) / 2, Y0 = (h - 1) / 2, idx = [];
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) { const x = px - X0, y = py - Y0; if ((x - cx) ** 2 + (y - cy) ** 2 <= radius * radius) idx.push(py * w + px); }
    return idx;
}
/** One cell's arms from its own per-layer values (Part 66's run, cells[].layers), each layer to the arm Part 70 gave it from the medians.
 *  "rule": on the arm's axis at the layer's offset magnitude; "measured": at the layer's own (east, north). A layer not used takes the median's (perLayer). Returns { arms, fromMedian: [layers] }. */
export function perCellArms(geoCell, perLayer, variant = "rule", g = LOPS70) {
    if (variant !== "rule" && variant !== "measured") throw new Error(`lplc2Population.perCellArms: the variant is rule or measured, got ${JSON.stringify(variant)}`);
    if (!geoCell || !geoCell.layers) throw new Error("lplc2Population.perCellArms: a cell without geometry");
    const med = armsFromLayers(perLayer, g), arms = {}, fromMedian = [];
    for (const [arm, m] of Object.entries(med)) {
        const own = geoCell.layers[String(m.layer)], q = own && own.used ? own : perLayer[m.layer];
        if (!(own && own.used)) fromMedian.push(m.layer);
        arms[arm] = variant === "rule" ? { layer: m.layer, offset: q.offset, radius: g.radiusRule * q.rms } : { layer: m.layer, x: q.east, y: q.north, radius: g.radiusRule * q.rms };
    }
    return { arms, fromMedian: fromMedian.sort() };
}
export function readPerCell76(fit, ref, g = PERCELL76) {
    if (!(fit.a < 0) || fit.thetaStar === null) return "IT DOES NOT (no theta*)";
    return Math.abs(fit.thetaStar - ref) > g.line ? "PER-CELL VARIATION MOVES THE SIZE" : "IT DOES NOT";
}
export function readPerCellAche76(fit, ref, g = PERCELL76) {
    if (!(fit.a < 0) || fit.thetaStar === null) return "IT DOES NOT (no theta*)";
    return Math.abs(fit.thetaStar - ref) > g.line ? "PER-CELL VARIATION MOVES IT AT ACHE'S POSITION" : "IT DOES NOT";
}
export function readPerCellFly76(fit, g = PERCELL76) {
    if (!(fit.a < 0) || fit.thetaStar === null) return "IT DOES NOT (no theta*)";
    return Math.abs(fit.thetaStar - g.fly) <= g.near + 1e-12 ? "THE PER-CELL POPULATION GIVES THE FLY'S SIZE" : "IT DOES NOT";
}

// ==== PART 77 (registered first): a connectome-placed LC4 population in place of Ache's LC4 term ====
export const LC4_77 = Object.freeze({ radiusRule: Math.SQRT2, fastRv: 0.01, profile: Object.freeze([10, 20, 30, 42, 60, 90]) });
/** The right LC4 cells inside the map at their calibrated lobula directions (Part 48's run), on the azimuthal equidistant frame about `centre`, UNROUNDED;
 *  each its receptive-field radius sqrt(2) x its lobula RMS (Part 1's lattice units, `data`) x its local degrees per column. Counted within the reach. */
export function placeLc4(cal, data, { centre, reach = POP.reach, g = LC4_77 } = {}) {
    if (!centre || !centre.inside) throw new Error("lplc2Population.placeLc4: a centre inside the map is needed");
    const lo = new Map(data.cells.filter((c) => c.type === "LC4" && c.side === "R").map((c) => [c.bodyId, c.lo]));
    const c = unitOf(centre), az = centre.az * DEG, el = centre.el * DEG, east = [-Math.sin(az), Math.cos(az), 0], north = [-Math.sin(el) * Math.cos(az), -Math.sin(el) * Math.sin(az), Math.cos(el)], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cells = [], outside = [];
    for (const x of cal.cells.filter((q) => q.type === "LC4" && q.side === "R" && q.at === "lo")) {
        if (!x.inside) { outside.push(x.bodyId); continue; }
        const f = lo.get(x.bodyId); if (!f || !(f.rms > 0)) throw new Error(`lplc2Population.placeLc4: LC4 ${x.bodyId} has no lobula footprint`);
        if (!(x.degPerCol > 0)) throw new Error(`lplc2Population.placeLc4: LC4 ${x.bodyId} has no local degrees per column`);
        const u = unitOf(x), rho = Math.acos(Math.max(-1, Math.min(1, dot(u, c)))) / DEG, beta = Math.atan2(dot(u, north), dot(u, east));
        cells.push({ bodyId: x.bodyId, x: rho * Math.cos(beta), y: rho * Math.sin(beta), d: rho, R: g.radiusRule * f.rms * x.degPerCol, counted: rho <= reach });
    }
    if (!cells.length) throw new Error("lplc2Population.placeLc4: no right LC4 cell inside the map");
    return { cells, outside };
}
/** The length of the circle of radius rho about the origin that lies inside the disc of radius R centred d from the origin. */
export function edgeInDisc(rho, d, R) {
    if (!(rho > 0) || !(R > 0) || !(d >= 0)) return 0;
    if (d + rho <= R) return 2 * Math.PI * rho;
    if (rho >= d + R || rho <= d - R) return 0;
    return 2 * rho * Math.acos(Math.max(-1, Math.min(1, (rho * rho + d * d - R * R) / (2 * rho * d))));
}
/** G(theta): the counted cells' edge length inside their fields, each over its field's diameter, for a disc of size theta about the loom's centre. */
export function lc4Gain(cells, theta) { let s = 0; for (const c of cells) if (c.counted) s += edgeInDisc(theta / 2, c.d, c.R) / (2 * c.R); return s; }
/** P4(t) = dtheta/dt(t) x G(theta(t)) on a stimulus (GF.loomStimulus). */
export function lc4Population(stim, cells) { return (t) => { const v = stim.thetaDot(t); return v > 0 ? v * lc4Gain(cells, stim.theta(t)) : 0; }; }
/** s4: the largest s4 P4 over the r/v 40 ms run's frames equals the largest C1 dtheta/dt there. */
export function lc4Scale(cells, K = GF.CONSTANTS) {
    const rv = 0.04, tl = loomTimeline(rv), stim = GF.loomStimulus(rv, { theta0: POP.theta0, theta1: POP.theta1 }), P4 = lc4Population(stim, cells);
    let mp = 0, mv = 0; for (let k = 0; k < tl.n; k++) { const t = frameTime(tl, k); mp = Math.max(mp, P4(t)); mv = Math.max(mv, stim.thetaDot(t)); }
    if (!(mp > 0)) throw new Error("lplc2Population.lc4Scale: the LC4 population never responds at r/v 40 ms");
    return (K.C1 * mv) / mp;
}
/** The LC4 term (mV, before W_LC4) at time t: s4 P4(t - d1), 0 until the stimulus has been on for d1 (as Ache's components). */
export function lc4Component(stim, cells, s4, K = GF.CONSTANTS) { const P4 = lc4Population(stim, cells); return (t) => (t - K.d1 >= stim.start ? s4 * P4(t - K.d1) : 0); }
export function readFastest77(rows, eRead, g = LC4_77) {
    const r = rows.find((q) => Math.abs(q.rv - g.fastRv) < 1e-12); if (!r) throw new Error("lplc2Population.readFastest77: no r/v 10 ms row");
    return Math.abs(r.tGF - r.tFly) <= flyMargin(r.tFly, eRead) + 1e-12 ? "THE FASTEST LOOM COMES WITHIN ITS MARGIN" : "IT DOES NOT";
}

// ==== PART 81 (written first): the detector lattice -- the disc at half a degree a pixel through four offset one-degree lattices ====
export const FINE81 = Object.freeze({ degPerPx: 0.5, offsets: Object.freeze([[0, 0], [1, 0], [0, 1], [1, 1]]), half: 0.5, notBelow: 0.8 });
/** Part 42's disc (16 subsamples a pixel) on a W x W frame at `degPerPx` degrees a pixel: discFrameAt(theta, W, 1) IS discFrame(theta, W). */
export function discFrameAt(theta, W, degPerPx) {
    const f = FE.blank(W, W, 0.5), r = theta / 2 / degPerPx, c = (W - 1) / 2, SS = 4;
    for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) {
        const x = px - c, y = py - c, d = Math.hypot(x, y);
        if (d - Math.SQRT1_2 > r) continue;
        if (d + Math.SQRT1_2 <= r) { f.data[py * W + px] = 0; continue; }
        let n = 0; for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) { const xx = x - 0.5 + (sx + 0.5) / SS, yy = y - 0.5 + (sy + 0.5) / SS; if (xx * xx + yy * yy <= r * r) n++; }
        if (n) f.data[py * W + px] = 0.5 * (1 - n / (SS * SS));
    }
    return f;
}
/** The one-degree lattice of a fine (2W x 2W) frame at offset (i, j): its pixel (a, b) is the fine pixel (2a + i, 2b + j). */
export function subLattice(fine, i, j) {
    const W = fine.w / 2; if (!Number.isInteger(W) || fine.h !== fine.w) throw new Error("lplc2Population.subLattice: a square frame of even side");
    const f = FE.blank(W, W, 0.5); for (let b = 0; b < W; b++) for (let a = 0; a < W; a++) f.data[b * W + a] = fine.data[(2 * b + j) * fine.w + (2 * a + i)];
    return f;
}
/** runLoom on the fine lattice: four motion-detector models, one per offset, their maps averaged onto the W x W map the cells read. `fineFrameOf(k)` gives the 2W x 2W frame (default: discFrameAt at half a degree). */
export function runLoomFine(rv, cells, { W = POP.frame, fineFrameOf = null, timeline = null, cell = null, cellOf = null, layer1 = null, g = FINE81 } = {}) {
    if (cellOf && cell) throw new Error("lplc2Population.runLoomFine: `cell` and `cellOf` together");
    const tl = timeline || loomTimeline(rv), models = g.offsets.map(() => FE.createModel({ w: W, h: W, units: [{ x: W / 2, y: W / 2 }], params: { step: POP.step, ...(layer1 || {}) }, keepMaps: true }));
    const { M, opts } = cell || cellOptions(), use = cells.filter((c) => c.counted), trace = [], theta = [], t = [], n = W * W;
    const own = cellOf ? use.map((c) => { const o = cellOf(c); if (!o || !o.M || !o.opts) throw new Error(`lplc2Population.runLoomFine: no cell for counted cell ${c.bodyId}`); return o; }) : null;
    for (let k = 0; k < tl.n; k++) {
        const fine = fineFrameOf ? fineFrameOf(k) : discFrameAt(tl.theta(k), 2 * W, g.degPerPx), rs = models.map((m, q) => m.step(subLattice(fine, g.offsets[q][0], g.offsets[q][1])));
        let P = 0;
        if (rs.every((r) => r.maps)) {
            const dh = new Float64Array(n), dv = new Float64Array(n);
            for (const r of rs) for (let i = 0; i < n; i++) { dh[i] += r.maps.dh[i]; dv[i] += r.maps.dv[i]; }
            for (let i = 0; i < n; i++) { dh[i] /= rs.length; dv[i] /= rs.length; }
            for (let q = 0; q < use.length; q++) { const c = use[q], w = windowOf(dh, dv, c.x, c.y, W), o = own ? own[q] : null; P += L.cellFromMaps(w.dh, w.dv, o ? o.M : M, o ? o.opts : opts).R; }
        }
        trace.push(P); theta.push(tl.theta(k)); t.push(tl.t(k));
    }
    return { trace, theta, t, counted: use.length };
}
export function readFine81(sFine, sCoarse, g = FINE81) {
    if (!(sFine >= 0) || !(sCoarse > 0)) throw new Error("lplc2Population.readFine81: two spreads, the coarse one above 0");
    if (sFine <= g.half * sCoarse + 1e-12) return "THE DETECTOR LATTICE SETS THE JITTER";
    if (sFine >= g.notBelow * sCoarse - 1e-12) return "IT DOES NOT";
    return "IN PART";
}

// ==== PART 82 (written first): how much of the per-cell variation is sampling -- a split-half check ====
export const SPLIT82 = Object.freeze({ seed: 82, real: 0.7, sampling: 0.3 });
/** mulberry32: a seeded generator of numbers in [0, 1). */
export function mulberry32(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Each [layer, x, y, n] count split k to A and n - k to B, k a binomial (n, 1/2) draw (n coin flips), in the counts' own order; zero counts left out. */
export function splitCounts(counts, rnd) {
    const a = [], b = [];
    for (const [l, x, y, n] of counts) { let k = 0; for (let i = 0; i < n; i++) if (rnd() < 0.5) k++; if (k) a.push([l, x, y, k]); if (n - k) b.push([l, x, y, n - k]); }
    return { a, b };
}
export function pearson(xs, ys) {
    const n = xs.length; if (n < 3 || ys.length !== n) throw new Error("lplc2Population.pearson: two lists of at least 3, the same length");
    const mx = xs.reduce((s, v) => s + v, 0) / n, my = ys.reduce((s, v) => s + v, 0) / n; let sxy = 0, sxx = 0, syy = 0;
    for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; }
    return sxy / Math.sqrt(sxx * syy);
}
export const spearmanBrown = (r) => (2 * r) / (1 + r);
/** Per layer and measure (offset, rms): over the cells with the layer used in both halves, r and R. halves: [{ a: geometry, b: geometry }] (subfieldGeometry's). */
export function reliability(halves) {
    const out = {};
    for (const L of [1, 2, 3, 4]) for (const m of ["offset", "rms"]) {
        const both = halves.filter((h) => h.a.layers[L] && h.a.layers[L].used && h.b.layers[L] && h.b.layers[L].used), r = pearson(both.map((h) => h.a.layers[L][m]), both.map((h) => h.b.layers[L][m]));
        out[`${L}/${m}`] = { n: both.length, r, R: spearmanBrown(r) };
    }
    return out;
}
export function readSplit82(rel, g = SPLIT82) {
    const Rs = Object.values(rel).map((q) => q.R); if (Rs.length !== 8 || Rs.some((x) => !Number.isFinite(x))) throw new Error("lplc2Population.readSplit82: eight reliabilities");
    if (Rs.every((x) => x >= g.real)) return "THE PER-CELL VARIATION IS MOSTLY REAL";
    if (Rs.every((x) => x <= g.sampling)) return "MOSTLY SAMPLING";
    return "MIXED";
}
export function readNoise82(fitA, fitB, full, jitter) {
    if (!(fitA.a < 0) || !(fitB.a < 0) || fitA.thetaStar === null || fitB.thetaStar === null) return "IT DOES NOT (no theta*)";
    return fitA.thetaStar - full > jitter && fitB.thetaStar - full > jitter ? "SAMPLING NOISE LIFTS THE SIZE" : "IT DOES NOT";
}

// ==== PART 85 (registered first): the per-cell population through the Giant Fiber at Part 75's five positions ====
export const GFPC85 = Object.freeze({ fly: 46.3, near: 5 });
export function readFlySize85(fit, g = GFPC85) {
    if (!(fit.a < 0) || fit.thetaStar === null) return "IT DOES NOT (no theta*)";
    return Math.abs(fit.thetaStar - g.fly) <= g.near + 1e-12 ? "THE PER-CELL GIANT FIBER BEHAVES AT THE FLY'S SIZE" : "IT DOES NOT";
}
export function readAcross85(fits, g = GFPC85) {
    if (fits.length !== 5) throw new Error("lplc2Population.readAcross85: five positions");
    return fits.every((f) => f.a < 0 && f.thetaStar !== null && Math.abs(f.thetaStar - g.fly) <= g.near + 1e-12) ? "IT HOLDS ACROSS POSITIONS" : "IT DOES NOT";
}

// ==== PART 87 (written first): the fastest loom -- the model's LPLC2 speed tuning against Klapoetke 2017's ====
export const SPEED87 = Object.freeze({ rvs: Object.freeze([0.01, 0.02, 0.04, 0.08, 0.16, 0.32]), flyCell: Object.freeze({ 0.01: 0.45, 0.04: 0.70, 0.08: 0.85, 0.16: 0.95, 0.32: 1 }), flyPop: 30 / 80, tol: 0.15 });
export function readSpeedCell87(f10, g = SPEED87) {
    if (!(f10 >= 0)) throw new Error("lplc2Population.readSpeedCell87: a fraction");
    const d = f10 - g.flyCell[0.01];
    return Math.abs(d) <= g.tol + 1e-12 ? "AS WEAK AS THE FLY'S CELL" : d < 0 ? "WEAKER THAN THE FLY'S" : "STRONGER THAN THE FLY'S";
}
export function readSpeedPop87(q, g = SPEED87) {
    if (!(q >= 0)) throw new Error("lplc2Population.readSpeedPop87: a ratio");
    const d = q - g.flyPop;
    return Math.abs(d) <= g.tol + 1e-12 ? "AS WEAK AS THE FLY'S POPULATION" : d < 0 ? "WEAKER" : "STRONGER";
}
export const median = (xs) => { const v = xs.slice().sort((a, b) => a - b), n = v.length; if (!n) throw new Error("lplc2Population.median: no values"); return n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2; };

// ==== PART 88 (written first): the cells off the whole-degree grid -- unrounded placement, windows read by bilinear interpolation ====
/** Part 50's (and Part 55's) right placement with each cell at its EXACT position: Math.round of x and y IS placeCellsCalibrated's. */
export function placeCellsUnrounded(cal, { reach = POP.reach, centre = null } = {}) {
    const c0 = centre || (cal && cal.population && cal.population.centre);
    if (!c0 || !c0.inside) throw new Error("lplc2Population.placeCellsUnrounded: the centre is missing or outside the map");
    const c = unitOf(c0), az = c0.az * DEG, el = c0.el * DEG, east = [-Math.sin(az), Math.cos(az), 0], north = [-Math.sin(el) * Math.cos(az), -Math.sin(el) * Math.sin(az), Math.cos(el)], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cells = [], outside = [];
    for (const x of cal.cells.filter((q) => q.type === "LPLC2" && q.side === "R" && q.at === "lop")) {
        if (!x.inside) { outside.push(x.bodyId); continue; }
        const u = unitOf(x), rho = Math.acos(Math.max(-1, Math.min(1, dot(u, c)))) / DEG, beta = Math.atan2(dot(u, north), dot(u, east));
        cells.push({ bodyId: x.bodyId, x: rho * Math.cos(beta), y: rho * Math.sin(beta), d: rho, counted: rho <= reach });
    }
    return { cells, outside };
}
/** A cell's window at an exact (cx, cy): the four whole-pixel windows around it, weighted bilinearly. At whole degrees it IS windowOf's. */
export function windowAt(dh, dv, cx, cy, W = POP.frame) {
    const x0 = Math.floor(cx), y0 = Math.floor(cy), fx = cx - x0, fy = cy - y0;
    if (fx === 0 && fy === 0) return windowOf(dh, dv, x0, y0, W);
    const n = POP.window * POP.window, oh = new Float64Array(n), ov = new Float64Array(n);
    for (const [ix, iy, w] of [[x0, y0, (1 - fx) * (1 - fy)], [x0 + 1, y0, fx * (1 - fy)], [x0, y0 + 1, (1 - fx) * fy], [x0 + 1, y0 + 1, fx * fy]]) {
        if (w === 0) continue;
        const q = windowOf(dh, dv, ix, iy, W); for (let i = 0; i < n; i++) { oh[i] += w * q.dh[i]; ov[i] += w * q.dv[i]; }
    }
    return { dh: oh, dv: ov };
}
/** runLoom with each cell's window read at its exact position (windowAt). */
export function runLoomAt(rv, cells, { W = POP.frame, timeline = null, cell = null, cellOf = null } = {}) {
    if (cellOf && cell) throw new Error("lplc2Population.runLoomAt: `cell` and `cellOf` together");
    const tl = timeline || loomTimeline(rv), m = FE.createModel({ w: W, h: W, units: [{ x: W / 2, y: W / 2 }], params: { step: POP.step }, keepMaps: true });
    const { M, opts } = cell || cellOptions(), use = cells.filter((c) => c.counted), trace = [], theta = [], t = [];
    const mine = cellOf ? use.map((c) => { const o = cellOf(c); if (!o || !o.M || !o.opts) throw new Error(`lplc2Population.runLoomAt: no cell for counted cell ${c.bodyId}`); return o; }) : null;
    for (let k = 0; k < tl.n; k++) {
        const r = m.step(discFrame(tl.theta(k), W));
        let P = 0;
        if (r.maps) for (let q = 0; q < use.length; q++) { const wq = windowAt(r.maps.dh, r.maps.dv, use[q].x, use[q].y, W), o = mine ? mine[q] : null; P += L.cellFromMaps(wq.dh, wq.dv, o ? o.M : M, o ? o.opts : opts).R; }
        trace.push(P); theta.push(tl.theta(k)); t.push(tl.t(k));
    }
    return { trace, theta, t, counted: use.length };
}
export const UNROUND88 = Object.freeze({ half: 0.5, notBelow: 0.8 });
export function readUnrounded88(sNew, sOld, g = UNROUND88) {
    if (!(sNew >= 0) || !(sOld > 0)) throw new Error("lplc2Population.readUnrounded88: two spreads, the rounded one above 0");
    if (sNew <= g.half * sOld + 1e-12) return "THE CELLS' GRID SETS THE JITTER";
    if (sNew >= g.notBelow * sOld - 1e-12) return "IT DOES NOT";
    return "IN PART";
}

// ==== PART 89 (registered first): the left side as a replication of Part 86 ====
export const LEFT89 = Object.freeze({ ache: Object.freeze({ az: -50, el: 11, inside: true }) });
/** A direction of Zhao's (right-eye) frame mirrored to the left eye as Part 52 mirrors (azimuth negated): +y is left in that frame, so y changes sign. */
export const mirrorDir = (d) => [d[0], -d[1], d[2]];
export function readLeft89(closer, size) {
    return closer === "CLOSER TO THE FLY THAN ACHE'S MODEL" && size === "THE PER-CELL GIANT FIBER BEHAVES AT THE FLY'S SIZE" ? "THE LEFT REPLICATES THE RIGHT" : "IT DOES NOT";
}

// ==== PART 93 (registered first): why the left differs -- its own field, and the runner-up calibration ====
export const LEFTWHY93 = Object.freeze({ part91: 39.3, moves: 5 });
/** A reading of whether a left change moves the coupled theta* at Ache's position mirrored: more than `moves` degrees from Part 91's (exact value passed). */
export function readMoves93(fit, ref, what, g = LEFTWHY93) {
    if (!(fit.a < 0) || fit.thetaStar === null) return "IT DOES NOT (no theta*)";
    return Math.abs(fit.thetaStar - ref) > g.moves ? what : "IT DOES NOT";
}
/** The left cells' calibrated directions recomputed under a side's fit (Part 48's rule: each lobula-plate centroid through cellAngles, mirrored), in Part 48's run's cell shape. */
export function leftCellsUnder(C, map, side, data) {
    return data.cells.filter((c) => c.type === "LPLC2" && c.side === "L" && c.lop).map((c) => ({ bodyId: c.bodyId, type: "LPLC2", side: "L", at: "lop", ...C.cellAngles(map, side, [c.lop.x, c.lop.y], true) }));
}

// ==== PART 94 (registered first): both sides' cells pooled by mirror symmetry ====
/** A left cell's arms mirrored into the right eye: +x and -x exchanged (Part 70's rule keeps each arm on its axis). */
export function mirrorArms(arms) {
    if (!arms["+x"] || !arms["-x"] || !arms["+y"] || !arms["-y"]) throw new Error("lplc2Population.mirrorArms: four arms");
    if (arms["+x"].x !== undefined) throw new Error("lplc2Population.mirrorArms: Part 70's rule (on-axis arms) only");
    return { "+x": { ...arms["-x"] }, "-x": { ...arms["+x"] }, "+y": { ...arms["+y"] }, "-y": { ...arms["-y"] } };
}
/** Part 48's run with the left lobula-plate cells mirrored into the right eye (azimuth negated, side "R"), beside the right's: one placement places both. */
export function poolCal(cal) {
    const R = cal.cells.filter((c) => c.type === "LPLC2" && c.side === "R" && c.at === "lop"), Lm = cal.cells.filter((c) => c.type === "LPLC2" && c.side === "L" && c.at === "lop").map((c) => ({ ...c, side: "R", az: -c.az, mirroredFrom: "L" }));
    const ids = new Set(R.map((c) => c.bodyId)); if (Lm.some((c) => ids.has(c.bodyId))) throw new Error("lplc2Population.poolCal: a body on both sides");
    return { ...cal, cells: [...R, ...Lm] };
}

// ==== PART 95 (registered first): the size threshold as a distribution over a grid of loom positions ====
export const GRID95 = Object.freeze({ az: Object.freeze([40, 45, 50, 55, 60]), el: Object.freeze([1, 6, 11, 16, 21]), fly: 46.3, near: 5, ache: 12.4, agree: 5 });
export const gridPositions95 = (side, g = GRID95) => g.el.flatMap((el) => g.az.map((az) => ({ az: side === "L" ? -az : az, el, inside: true })));
export function quantile(xs, q) { const v = xs.slice().sort((a, b) => a - b), i = (v.length - 1) * q, lo = Math.floor(i); if (!v.length) throw new Error("lplc2Population.quantile: no values"); return v[lo] + (v[Math.min(lo + 1, v.length - 1)] - v[lo]) * (i - lo); }
export function readGridSize95(medTheta, g = GRID95) { return Math.abs(medTheta - g.fly) <= g.near + 1e-12 ? "AT THE FLY'S SIZE AS A DISTRIBUTION" : "IT DOES NOT"; }
export function readGridCloser95(medErr, g = GRID95) { return medErr < g.ache ? "CLOSER AS A DISTRIBUTION" : "NOT CLOSER"; }
export function readSidesAgree95(mR, mL, g = GRID95) { return Math.abs(mR - mL) <= g.agree + 1e-12 ? "THE SIDES AGREE AS DISTRIBUTIONS" : "THEY DO NOT"; }

// ==== PART 96 (registered first): von Reyn 2017's saturating LC4 in place of Ache's linear term ====
/** Equation 7 of von Reyn 2017 with the constants read off Figure 7F (brain/vonReyn2017Fig7F.json's fit). */
export function sigmoid96(fit) {
    for (const k of ["C11", "C12", "C13", "C14"]) if (!Number.isFinite(fit[k])) throw new Error(`lplc2Population.sigmoid96: ${k} is missing`);
    return (v) => { const z = fit.C14 * (v - fit.C13); return fit.C11 + fit.C12 / (1 + Math.exp(Math.min(700, z))); };
}
/** s_v: the term's largest value over the r/v 40 ms run's frames equals Ache's C1 dtheta/dt there (Part 77's normalisation). */
export function sigmoidScale96(fit, K = GF.CONSTANTS) {
    const f = sigmoid96(fit), f0 = f(0), rv = 0.04, tl = loomTimeline(rv), stim = GF.loomStimulus(rv, { theta0: POP.theta0, theta1: POP.theta1 });
    let mt = 0, mv = 0; for (let k = 0; k < tl.n; k++) { const v = stim.thetaDot(frameTime(tl, k)); mt = Math.max(mt, f(v) - f0); mv = Math.max(mv, v); }
    if (!(mt > 0)) throw new Error("lplc2Population.sigmoidScale96: the sigmoid does not rise over the r/v 40 ms run");
    return (K.C1 * mv) / mt;
}
/** The LC4 term (mV, before W_LC4): s_v [sigmoid(dtheta/dt(t - d1)) - sigmoid(0)], 0 until the stimulus has been on for d1. */
export function sigmoidLc4Of96(stim, fit, s, K = GF.CONSTANTS) {
    const f = sigmoid96(fit), f0 = f(0);
    return (t) => (t - K.d1 >= stim.start ? s * (f(stim.thetaDot(t - K.d1)) - f0) : 0);
}

// ==== PART 102 (registered first): the grids with von Reyn's saturating LC4 ====
export const GRIDSIG102 = Object.freeze({ most: 13 });
export function readAsFlyMost102(count, g = GRIDSIG102) { if (!Number.isInteger(count) || count < 0) throw new Error("lplc2Population.readAsFlyMost102: a count"); return count >= g.most ? "AS THE FLY AT MOST POSITIONS" : "NOT AT MOST POSITIONS"; }

// ==== PART 103 (registered first): the sides' median shapes exchanged ====
export const SWAP103 = Object.freeze({ half: 0.5, quarter: 0.25 });
/** A cell's own arms with its side's medians replaced by another's, arm by arm: value - median(own side) + median(other), offset and radius each, a value under 0 taken as 0. Returns { arms, zeroed }. */
export function swapArms103(own, ownMed, otherMed) {
    const arms = {}; let zeroed = 0;
    for (const a of ["+x", "-x", "+y", "-y"]) {
        if (!own[a] || !ownMed[a] || !otherMed[a]) throw new Error(`lplc2Population.swapArms103: no ${a} arm`);
        const o = own[a].offset - ownMed[a].offset + otherMed[a].offset, r = own[a].radius - ownMed[a].radius + otherMed[a].radius;
        if (o < 0) zeroed++; if (r < 0) zeroed++;
        arms[a] = { layer: own[a].layer, offset: Math.max(0, o), radius: Math.max(0, r) };
    }
    return { arms, zeroed };
}
/** THE READING over the five-position medians: mR, mL the sides' own; mRL the right with the left's medians, mLR the left with the right's. */
export function readSwap103(mRL, mLR, mR, mL, g = SWAP103) {
    const gap = mR - mL; if (!(gap > 0)) throw new Error("lplc2Population.readSwap103: the right's median above the left's");
    const downR = mR - mRL, upL = mLR - mL;
    if (downR >= g.half * gap - 1e-12 && upL >= g.half * gap - 1e-12) return "THE MEDIAN SHAPES CARRY THE DIFFERENCE";
    if (downR < g.quarter * gap && upL < g.quarter * gap) return "THEY DO NOT";
    return "IN PART";
}

// ==== PART 104 (registered first): von Reyn's Table S1 -- the unit of its LC4 constants, and its LC4 delay ====
/** The eight stated units for equation 7's dtheta/dt, each as u = perDegS x (degrees/s): the full or the edge velocity (dtheta/dt / 2), in degrees or radians, per s or per ms. */
export const TABLES1_104 = Object.freeze({
    reconcile: 0.10,
    units: Object.freeze([["full, degrees/s", 1], ["full, degrees/ms", 1e-3], ["full, radians/s", Math.PI / 180], ["full, radians/ms", Math.PI / 180e3],
        ["edge, degrees/s", 0.5], ["edge, degrees/ms", 0.5e-3], ["edge, radians/s", Math.PI / 360], ["edge, radians/ms", Math.PI / 360e3]].map(([name, perDegS]) => Object.freeze({ name, perDegS }))),
});
/** Equation 7 as rendered, dtheta/dt given in degrees/s and taken in the unit u = k v: Vm = C11 + C12 / (1 + e^(-C14 (k v - C13))). */
export function eq7Published104(c, k) {
    for (const n of ["C11", "C12", "C13", "C14"]) if (!Number.isFinite(c[n])) throw new Error(`lplc2Population.eq7Published104: ${n} is missing`);
    if (!(k > 0)) throw new Error("lplc2Population.eq7Published104: a unit factor above 0");
    return (v) => { const z = -c.C14 * (k * v - c.C13); return c.C11 + c.C12 / (1 + Math.exp(Math.min(700, z))); };
}
/** The same curve in Part 96's form (degrees/s, e^(C14 (v - C13))): C13 / k and -C14 k. */
export const tableAsFit104 = (c, k) => ({ C11: c.C11, C12: c.C12, C13: c.C13 / k, C14: -c.C14 * k });
export function rms104(f, pts) { if (!pts.length) throw new Error("lplc2Population.rms104: no points"); let s = 0; for (const p of pts) s += (f(p.dthetaDegPerS) - p.mV) ** 2; return Math.sqrt(s / pts.length); }
/** (a): each stated unit's RMS residual against the drawn points, the best of them, and the free scale (degrees/s per unit; REPORTED, NOT USED). */
export function unitCheck104(c, pts, g = TABLES1_104) {
    const units = g.units.map((u) => ({ name: u.name, perDegS: u.perDegS, rmsMV: rms104(eq7Published104(c, u.perDegS), pts) }));
    const best = units.reduce((a, b) => (b.rmsMV < a.rmsMV ? b : a));
    const at = (e) => rms104(eq7Published104(c, 10 ** e), pts);
    let be = -7, br = Infinity; for (let i = 0; i <= 900; i++) { const e = -7 + i * 0.01, r = at(e); if (r < br) { br = r; be = e; } }
    let lo = be - 0.01, hi = be + 0.01; for (let i = 0; i < 60; i++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (at(m1) < at(m2)) hi = m2; else lo = m1; }
    const eF = (lo + hi) / 2;
    return { units, best: best.name, bestPerDegS: best.perDegS, bestRmsMV: best.rmsMV, free: { degPerSPerUnit: 10 ** -eF, rmsMV: at(eF) } };
}
export function readUnit104(bestRms, g = TABLES1_104) { return bestRms <= g.reconcile + 1e-12 ? "A STATED UNIT RECONCILES THE TABLE WITH THE FIGURE" : "NO STATED UNIT DOES"; }
/** Part 96's LC4 term with its delay d (seconds) given: s_v [f(dtheta/dt(t - d)) - f(0)], 0 until the stimulus has been on for d. */
export function sigmoidLc4Delayed104(stim, fit, s, d) {
    if (!(d > 0)) throw new Error("lplc2Population.sigmoidLc4Delayed104: a delay in seconds");
    const f = sigmoid96(fit), f0 = f(0);
    return (t) => (t - d >= stim.start ? s * (f(stim.thetaDot(t - d)) - f0) : 0);
}

// ==== PART 108 (registered first): the cells' variation removed -- every counted cell its side's median cell ====
export const MEDCELL108 = Object.freeze({ placement: 0.75, variation: 0.25 });
/** THE READING over the five-position medians: mRp, mLp the median-cell populations'; mR, mL the sides' own per-cell (Parts 86 and 91). */
export function readMedianCells108(mRp, mLp, mR, mL, g = MEDCELL108) {
    const gap = mR - mL; if (!(gap > 0)) throw new Error("lplc2Population.readMedianCells108: the right's own median above the left's");
    if (!Number.isFinite(mRp) || !Number.isFinite(mLp)) throw new Error("lplc2Population.readMedianCells108: both median-cell medians");
    const gp = mRp - mLp;
    if (gp >= g.placement * gap - 1e-12) return "THE PLACEMENT CARRIES THE GAP";
    if (gp <= g.variation * gap + 1e-12) return "THE VARIATION CARRIES THE GAP";
    return "BOTH CARRY IT";
}

// ==== PART 110 (registered first): PVLP011 -- a divisive, population-driven inhibition of LPLC2's output -- in place of Ache's W_i1 V_i1 ====
export const PVLP110 = Object.freeze({ budgetRv: 0.04, forms: Object.freeze(["base", "div", "sub", "none"]) });
/** The population's term L (s P delayed by `delay`) on the r/v's grid, unsmoothed. */
function popTerm110(rv, trace, scale, delay) {
    const tl = loomTimeline(rv); if (trace.length !== tl.n) throw new Error(`lplc2Population.gfWithPvlp011: the trace has ${trace.length} frames, the r/v ${rv} timeline ${tl.n}`);
    if (!(delay >= 0)) throw new Error(`lplc2Population.gfWithPvlp011: the delay is seconds >= 0, got ${delay}`);
    const dk = Math.round(delay / POP.step); return { tl, L: trace.map((_, k) => scale * trace[Math.max(0, k - dk)]) };
}
/**
 * PART 110's gain b, by the budget principle: on the r/v 40 ms run, at the population term's largest value L_pk, the divisive term removes the largest inhibition W_i1 V_i1 gives over that run, in the term's
 * units: D = max(-W_i1 V_i1) / W_LPLC2 and b = D / (L_pk (L_pk - D)). Also a, the subtractive form's gain at the same budget (D / L_pk). Returns { b, a, D, Lpk, budget }. Refuses L_pk <= D (no such b).
 */
export function pvlpGain110(trace40, scale, { delay = DELAY59, K = GF.CONSTANTS } = {}) {
    const { tl, L } = popTerm110(PVLP110.budgetRv, trace40, scale, delay), stim = GF.loomStimulus(PVLP110.budgetRv, { theta0: POP.theta0, theta1: POP.theta1 });
    let budget = -Infinity; for (let k = 0; k < tl.n; k++) budget = Math.max(budget, -K.W_i1 * GF.components(stim, frameTime(tl, k), K).i1);
    const Lpk = Math.max(...L), D = budget / K.W_LPLC2;
    if (!(budget > 0) || !(Lpk > D)) throw new Error(`lplc2Population.pvlpGain110: no divisive gain spends the budget (L_pk ${Lpk}, D ${D})`);
    return { b: D / (Lpk * (Lpk - D)), a: D / Lpk, D, Lpk, budget };
}
/**
 * PART 110's Giant Fiber: gfWithPopulation's coupling with the inhibition in one of four forms -- "base" (Ache's W_i1 V_i1, exactly gfWithPopulation), "div" (W_i1 V_i1 removed and the population's term divided:
 * L / (1 + b L)), "sub" (removed and L (1 - a) in its place), "none" (removed, nothing in its place). `lc4Of(t)` as gfWithPopulation's. Returns { t, v, peak }.
 */
export function gfWithPvlp011(rv, trace, scale, { form = "div", b = 0, a = 0, delay = DELAY59, lc4Of = null, K = GF.CONSTANTS } = {}) {
    if (!PVLP110.forms.includes(form)) throw new Error(`lplc2Population.gfWithPvlp011: the form is one of ${PVLP110.forms.join(", ")}, got ${JSON.stringify(form)}`);
    const { tl, L } = popTerm110(rv, trace, scale, delay), stim = GF.loomStimulus(rv, { theta0: POP.theta0, theta1: POP.theta1 }), t = [], raw = [];
    for (let k = 0; k < tl.n; k++) {
        const tk = frameTime(tl, k), c = GF.components(stim, tk, K), l4 = lc4Of ? lc4Of(tk) : c.lc4;
        const lp = form === "div" ? L[k] / (1 + b * L[k]) : form === "sub" ? L[k] * (1 - a) : L[k], i1 = form === "base" ? K.W_i1 * c.i1 : 0;
        t.push(tk); raw.push(K.W_LPLC2 * lp + K.W_LC4 * l4 + i1 + K.W_i2 * c.i2);
    }
    const v = smoothOn(raw, K);
    return { t, v, peak: GF.peak({ t, v }) };
}

// ==== PART 110 (registered first): the two sides' placements about the loom compared -- a reported check, no loom run ====
export const PLACE110 = Object.freeze({ bands: Object.freeze([15, 30, 45, 60, 75]), edge: 45, ratio: 0.10, ks: 0.20, most: 3 });
/** (a) Each counted cell's distance to its nearest counted neighbour, in the loom's plane as placed (the whole-degree x and y the runs see). */
export function nearestSpacing110(cells) {
    const c = cells.filter((q) => q.counted); if (c.length < 2) throw new Error("lplc2Population.nearestSpacing110: at least two counted cells");
    return c.map((a, i) => { let m = Infinity; for (let j = 0; j < c.length; j++) if (j !== i) m = Math.min(m, Math.hypot(a.x - c[j].x, a.y - c[j].y)); return m; });
}
/** The counted cells by angular distance from the loom's centre (the placement's own d): [0, 15], (15, 30], ... (60, 75]; each band's density per 1000 square degrees of the loom's plane. */
export function bandsOf110(cells, g = PLACE110) {
    const d = cells.filter((q) => q.counted).map((q) => q.d);
    if (d.some((x) => x > g.bands[g.bands.length - 1] + 1e-9)) throw new Error("lplc2Population.bandsOf110: a counted cell beyond the last band");
    return g.bands.map((hi, i) => { const lo = i ? g.bands[i - 1] : 0, n = d.filter((x) => (i ? x > lo : x >= 0) && x <= hi).length; return { lo, hi, n, per1000: (1000 * n) / (Math.PI * (hi * hi - lo * lo)) }; });
}
/** The two-sample Kolmogorov-Smirnov statistic: the largest gap between the two empirical distribution functions. */
export function ksD110(a, b) {
    if (!a.length || !b.length) throw new Error("lplc2Population.ksD110: two non-empty samples");
    const A = a.slice().sort((x, y) => x - y), B = b.slice().sort((x, y) => x - y);
    let i = 0, j = 0, D = 0;
    while (i < A.length && j < B.length) { const t = Math.min(A[i], B[j]); while (i < A.length && A[i] <= t) i++; while (j < B.length && B[j] <= t) j++; D = Math.max(D, Math.abs(i / A.length - j / B.length)); }
    return D;
}
/** One position's density or column-spacing comparison: LOWER iff the left's value is at most (1 - ratio) of the right's, HIGHER iff at least (1 + ratio), else ALIKE. */
export function ratioOf110(l, r, g = PLACE110) {
    if (!(l > 0) || !(r > 0)) throw new Error("lplc2Population.ratioOf110: two positive values");
    if (l <= (1 - g.ratio) * r + 1e-12) return "LOWER";
    if (l >= (1 + g.ratio) * r - 1e-12) return "HIGHER";
    return "ALIKE";
}
/** One position's comparison about the loom: NEARER iff D >= ks and the left's median distance is the smaller, FARTHER iff D >= ks and it is the larger, else ALIKE. */
export function loomOf110(dL, dR, g = PLACE110) {
    const D = ksD110(dL, dR), mL = quantile(dL, 0.5), mR = quantile(dR, 0.5);
    return { D, mL, mR, word: D >= g.ks - 1e-12 && mL !== mR ? (mL < mR ? "NEARER" : "FARTHER") : "ALIKE" };
}
/** A reading over the five positions: words[0] iff at least `most` positions read low (LOWER or NEARER), words[1] iff at least `most` read high, else words[2]. */
export function readMost110(per, words, g = PLACE110) {
    if (per.length !== WHERE75.fractions.length) throw new Error(`lplc2Population.readMost110: one word per position (${WHERE75.fractions.length})`);
    const low = per.filter((w) => w === "LOWER" || w === "NEARER").length, high = per.filter((w) => w === "HIGHER" || w === "FARTHER").length;
    return low >= g.most ? words[0] : high >= g.most ? words[1] : words[2];
}
export const WORDS110 = Object.freeze({
    density: Object.freeze(["THE LEFT IS DENSER", "THE LEFT IS SPARSER", "ALIKE IN DENSITY"]),
    loom: Object.freeze(["THE LEFT SITS NEARER THE LOOM", "THE LEFT SITS FARTHER FROM THE LOOM", "ALIKE ABOUT THE LOOM"]),
    columns: Object.freeze(["THE LEFT'S COLUMNS ARE FINER", "THE LEFT'S COLUMNS ARE COARSER", "ALIKE IN COLUMN SPACING"]),
});
/** The least-total-cost assignment of every row to a distinct column (rows <= columns): the Hungarian method with potentials. Returns each row's column. */
export function hungarian110(a) {
    const n = a.length, m = n ? a[0].length : 0;
    if (!n || n > m || a.some((r) => r.length !== m || r.some((x) => !Number.isFinite(x)))) throw new Error("lplc2Population.hungarian110: a finite n x m cost with 0 < n <= m");
    const u = new Array(n + 1).fill(0), v = new Array(m + 1).fill(0), p = new Array(m + 1).fill(0), way = new Array(m + 1).fill(0);
    for (let i = 1; i <= n; i++) {
        p[0] = i; let j0 = 0; const minv = new Array(m + 1).fill(Infinity), used = new Array(m + 1).fill(false);
        do {
            used[j0] = true; const i0 = p[j0]; let delta = Infinity, j1 = 0;
            for (let j = 1; j <= m; j++) if (!used[j]) { const cur = a[i0 - 1][j - 1] - u[i0] - v[j]; if (cur < minv[j]) { minv[j] = cur; way[j] = j0; } if (minv[j] < delta) { delta = minv[j]; j1 = j; } }
            for (let j = 0; j <= m; j++) if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta;
            j0 = j1;
        } while (p[j0] !== 0);
        do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
    }
    const col = new Array(n).fill(-1); for (let j = 1; j <= m; j++) if (p[j]) col[p[j] - 1] = j - 1;
    return col;
}
/** The great-circle angle between two directions, in degrees. */
export function angleBetween110(a, b) { const u = unitOf(a), w = unitOf(b); return Math.acos(Math.max(-1, Math.min(1, u[0] * w[0] + u[1] * w[1] + u[2] * w[2]))) / DEG; }
/** Part 48's right and left lobula-plate LPLC2 cells inside the map, the left mirrored into the right eye (azimuth negated, as Part 94), paired one to one by least total great-circle
 *  distance; the larger side's cells left over are listed. */
export function pairMirrored110(cal) {
    const R = cal.cells.filter((c) => c.type === "LPLC2" && c.side === "R" && c.at === "lop" && c.inside), Lm = cal.cells.filter((c) => c.type === "LPLC2" && c.side === "L" && c.at === "lop" && c.inside).map((c) => ({ ...c, az: -c.az }));
    const rowsR = R.length <= Lm.length, rows = rowsR ? R : Lm, cols = rowsR ? Lm : R;
    const col = hungarian110(rows.map((a) => cols.map((b) => angleBetween110(a, b))));
    const pairs = rows.map((a, i) => { const b = cols[col[i]]; return rowsR ? { right: a.bodyId, left: b.bodyId, deg: angleBetween110(a, b) } : { right: b.bodyId, left: a.bodyId, deg: angleBetween110(a, b) }; });
    const usedC = new Set(col), leftover = cols.filter((_, j) => !usedC.has(j)).map((c) => ({ side: rowsR ? "L" : "R", bodyId: c.bodyId, az: c.az, el: c.el }));
    return { nRight: R.length, nLeft: Lm.length, pairs, leftover };
}

// ==== PART 112 (registered first): the placements exchanged (I), and the median cells crossed (II) ====
// (Renumbered Parts 114 and 115 in brain/FLY_RETINOTOPY_RF_WIP.md at the merge of 2026-12-06, where the other chat's Parts 112 and 113 came first. The code and its run files keep the number it was registered under.)
export const EXCH112 = Object.freeze({ half: 0.5, quarter: 0.25, placement: 0.75, shape: 0.25 });
/** (I)'s plan on Part 48's run, from Part 110's pairing: each right slot's paired left cell; each left slot's paired right cell, and each unpaired left slot the right cell nearest it (mirrored). */
export function exchangePlan112(cal) {
    const pr = pairMirrored110(cal);
    if (pr.leftover.some((c) => c.side !== "L")) throw new Error("lplc2Population.exchangePlan112: the plan is for a left with more cells than the right (Part 110)");
    const R = cal.cells.filter((c) => c.type === "LPLC2" && c.side === "R" && c.at === "lop" && c.inside);
    const leftOfRight = new Map(pr.pairs.map((q) => [q.right, q.left])), rightOfLeft = new Map(pr.pairs.map((q) => [q.left, q.right])), fill = [];
    for (const c of pr.leftover) {   // c is mirrored already (pairMirrored110)
        let best = null, bd = Infinity;
        for (const r of R) { const d = angleBetween110(c, r); if (d < bd) { bd = d; best = r.bodyId; } }
        rightOfLeft.set(c.bodyId, best); fill.push({ left: c.bodyId, right: best, deg: bd });
    }
    return { leftOfRight, rightOfLeft, fill, leftover: pr.leftover.map((c) => c.bodyId) };
}
/** (I)'S READING over the five-position medians: mB the right's cells at the left's placement, mA the left's cells at the right's; mR, mL the sides' own (Parts 86 and 91). Part 103's lines. */
export function readExchange112(mB, mA, mR, mL, g = EXCH112) {
    const gap = mR - mL; if (!(gap > 0)) throw new Error("lplc2Population.readExchange112: the right's own median above the left's");
    if (!Number.isFinite(mA) || !Number.isFinite(mB)) throw new Error("lplc2Population.readExchange112: both exchanged medians");
    const downR = mR - mB, upL = mA - mL;
    if (downR >= g.half * gap - 1e-12 && upL >= g.half * gap - 1e-12) return "THE PLACEMENT CARRIES THE DIFFERENCE";
    if (downR < g.quarter * gap && upL < g.quarter * gap) return "IT DOES NOT";
    return "IN PART";
}
/** (II)'s two-by-two, theta(placement, median cell): rr = theta(R, R), ll = theta(L, L) (Part 108), rl = theta(R, L) (C), lr = theta(L, R) (D). The two effects sum to the gap. */
export function crossedEffects112(rr, ll, rl, lr) {
    if (![rr, ll, rl, lr].every(Number.isFinite)) throw new Error("lplc2Population.crossedEffects112: four medians");
    return { gap: rr - ll, placement: (rr - lr + (rl - ll)) / 2, shape: (rr - rl + (lr - ll)) / 2, interaction: rr - rl - lr + ll };
}
/** (II)'S READING: the placement's effect against the gap', Part 108's lines. */
export function readCrossed112(rr, ll, rl, lr, g = EXCH112) {
    const e = crossedEffects112(rr, ll, rl, lr); if (!(e.gap > 0)) throw new Error("lplc2Population.readCrossed112: theta(R, R) above theta(L, L)");
    if (e.placement >= g.placement * e.gap - 1e-12) return "IN THE MEDIAN CELLS, THE PLACEMENT CARRIES THE GAP";
    if (e.placement <= g.shape * e.gap + 1e-12) return "IN THE MEDIAN CELLS, THE SHAPE CARRIES THE GAP";
    return "BOTH CARRY IT";
}

// ==== PART 116 (registered first): the right eye under R0 -- do its layers point as the fly's? A reported check, no loom ====
export const ORIENT116 = Object.freeze({ r0: Object.freeze({ g: "R0", t: Object.freeze([-18, -22]) }), fly: Object.freeze({ 1: "+x", 2: "-x", 3: "+y", 4: "-y" }), tol: 1e-9 });
/** Part 70's rule for one layer's offset { east, north }: the larger component picks the axis (a tie goes to x), its sign the side (zero is +). Unlike armsFromLayers, two layers may share an arm. */
export function armOf116(q) {
    if (!q || !Number.isFinite(q.east) || !Number.isFinite(q.north)) throw new Error("lplc2Population.armOf116: a layer with a finite east and north");
    const axis = Math.abs(q.east) >= Math.abs(q.north) ? "x" : "y", comp = axis === "x" ? q.east : q.north;
    return (comp >= 0 ? "+" : "-") + axis;
}
/** Part 116's reading of the four median layers' arms against the fly's (layer 1 to the back, +x on the right eye; 2 the front; 3 up; 4 down). */
export function readLayers116(perLayer, g = ORIENT116) {
    const arms = {};
    for (const L of [1, 2, 3, 4]) { if (!perLayer || !perLayer[L]) throw new Error(`lplc2Population.readLayers116: layer ${L} is missing`); arms[L] = armOf116(perLayer[L]); }
    if ([1, 2, 3, 4].every((L) => arms[L] === g.fly[L])) return "THE LAYERS POINT AS THE FLY'S";
    const ax = (L) => arms[L][1];
    if (ax(1) === "y" && ax(2) === "y" && ax(3) === "x" && ax(4) === "x") return "THE LAYERS ARE TURNED";
    if ([1, 2, 3, 4].every((L) => ax(L) === g.fly[L][1])) return "THE LAYERS ARE MIRRORED";
    return "THE LAYERS ARE SCATTERED";
}
/** The angle in degrees, 0 to 180, between a layer's offset direction (east, north) and an arm's direction. */
export function angleOff116(q, arm) {
    const u = { "+x": [1, 0], "-x": [-1, 0], "+y": [0, 1], "-y": [0, -1] }[arm];
    if (!u) throw new Error(`lplc2Population.angleOff116: no arm ${JSON.stringify(arm)}`);
    const n = Math.hypot(q.east, q.north);
    if (!(n > 0)) throw new Error("lplc2Population.angleOff116: a zero offset has no direction");
    return Math.acos(Math.max(-1, Math.min(1, (q.east * u[0] + q.north * u[1]) / n))) / DEG;
}
/** Per layer, how many cells use it, and how many of those take the fly's arm with their own offset. cells: [{ layers: { L: { used, east, north } } }]. */
export function shareAsFly116(cells, g = ORIENT116) {
    const out = {};
    for (const L of [1, 2, 3, 4]) { const used = cells.filter((c) => c.layers[L] && c.layers[L].used); out[L] = { n: used.length, asFly: used.filter((c) => armOf116(c.layers[L]) === g.fly[L]).length }; }
    return out;
}
/** Do recomputed cells reproduce committed ones (Part 66's), cell for cell and layer for layer, to tol degrees? */
export function sameGeometry116(a, b, g = ORIENT116) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    return a.every((c, i) => {
        const d = b[i];
        if (c.bodyId !== d.bodyId || c.sites !== d.sites || c.outsideSites !== d.outsideSites) return false;
        return [1, 2, 3, 4].every((L) => {
            const p = c.layers[L], q = d.layers[L];
            if (!p || !q || p.used !== q.used || p.sites !== q.sites) return false;
            return !p.used || ["offset", "rms", "east", "north"].every((k) => Math.abs(p[k] - q[k]) <= g.tol);
        });
    });
}
/** The right LPLC2 cells (their lobula plate centroids) under an orientation `side` (Part 48's form: { asGiven, T }), as leftCellsUnder for the left, not mirrored. */
export function rightCellsUnder116(C, map, side, data) {
    return data.cells.filter((c) => c.type === "LPLC2" && c.side === "R" && c.lop).map((c) => ({ bodyId: c.bodyId, type: "LPLC2", side: "R", at: "lop", ...C.cellAngles(map, side, [c.lop.x, c.lop.y], false) }));
}
/** By Part 48's count, under an orientation: the male-cns DRA columns landing on Zhao's DRA, their mean plane distance to it, and how many of Zhao's columns male-cns's columns cover. */
export function draOf116(C, map, side, M, MD) {
    if (!M.length || !MD.length || !map.FD.length) throw new Error("lplc2Population.draOf116: an empty set");
    const at = (p) => C.mapPoint(side.T, C.conv(side, p)), FDset = new Set(map.FD.map((p) => C.key(p[0], p[1]))), tMD = MD.map(at);
    const on = tMD.filter((p) => FDset.has(C.key(p[0], p[1]))).length, meanDist = tMD.reduce((s, p) => s + Math.min(...map.FD.map((q) => C.planeDist(p, q))), 0) / tMD.length;
    const cover = new Set(M.map(at).map((p) => C.key(p[0], p[1])).filter((k) => map.byKey.has(k))).size;
    return { on, of: MD.length, meanDist, cover, zhao: map.F.length };
}

// ==== PART 118 (registered first): what in the cells differs -- the two sides' per-cell geometry, a reported check, no loom ====
export const GEOM118 = Object.freeze({ ratio: 0.10, ks: 0.20, most: 3, lo: 0.10, hi: 0.90 });
/** One cell as the model builds it (Part 70's rule, cell by cell), by layer: offset, radius, reach (offset plus radius); its mean reach over the four layers; its lopsidedness (layer 1's offset minus 2's, 3's minus 4's); the layers it takes from the median. */
export function cellMeasures118(geoCell, perLayer) {
    const { arms, fromMedian } = perCellArms(geoCell, perLayer, "rule"), byLayer = {};
    for (const a of Object.values(arms)) byLayer[a.layer] = { offset: a.offset, radius: a.radius, reach: a.offset + a.radius };
    return { bodyId: geoCell.bodyId, byLayer, meanReach: (byLayer[1].reach + byLayer[2].reach + byLayer[3].reach + byLayer[4].reach) / 4, lopAz: byLayer[1].offset - byLayer[2].offset, lopEl: byLayer[3].offset - byLayer[4].offset, fromMedian };
}
/** A sample's median, its 10th and 90th percentiles (interpolated, as quantile) and the width between them. */
export function spread118(xs, g = GEOM118) {
    if (!Array.isArray(xs) || !xs.length) throw new Error("lplc2Population.spread118: a non-empty sample");
    const p10 = quantile(xs, g.lo), p90 = quantile(xs, g.hi);
    return { n: xs.length, median: median(xs), p10, p90, width: p90 - p10 };
}
/** The left against the right on one positive measure: each side's spread, the medians' and the widths' words by the 10 % line (Part 110's), and KS D (at least 0.20: the distributions differ). */
export function compare118(l, r, g = GEOM118) {
    const left = spread118(l, g), right = spread118(r, g), D = ksD110(l, r);
    return { left, right, median: ratioOf110(left.median, right.median, g), width: ratioOf110(left.width, right.width, g), D, differ: D >= g.ks - 1e-12 };
}
export const WORDS118 = Object.freeze({
    size: Object.freeze(["THE LEFT CELLS ARE SMALLER", "THE LEFT CELLS ARE LARGER", "ALIKE IN SIZE"]),
    variation: Object.freeze(["THE LEFT CELLS VARY LESS", "THE LEFT CELLS VARY MORE", "ALIKE IN VARIATION"]),
    reach: Object.freeze(["IN MOST LAYERS THE LEFT REACHES LESS", "IN MOST LAYERS THE LEFT REACHES FARTHER", "NOT IN MOST LAYERS"]),
    varies: Object.freeze(["IN MOST LAYERS THE LEFT VARIES LESS", "IN MOST LAYERS THE LEFT VARIES MORE", "NOT IN MOST LAYERS"]),
});
/** A ratio word (LOWER, HIGHER, ALIKE) as one of a reading's three words. */
export function wordOf118(w, words) {
    const i = ["LOWER", "HIGHER", "ALIKE"].indexOf(w);
    if (i < 0) throw new Error(`lplc2Population.wordOf118: not a ratio word ${JSON.stringify(w)}`);
    return words[i];
}
/** (c): at least 3 of the 4 layers LOWER -> words[0]; at least 3 HIGHER -> words[1]; else words[2]. */
export function readMostLayers118(per, words, g = GEOM118) {
    if (!Array.isArray(per) || per.length !== 4) throw new Error("lplc2Population.readMostLayers118: one word per layer (4)");
    const low = per.filter((w) => w === "LOWER").length, high = per.filter((w) => w === "HIGHER").length;
    if (low >= g.most) return words[0];
    return high >= g.most ? words[1] : words[2];
}
/** Part 118's comparison of two sides' cell measures (from cellMeasures118): per layer offset, radius and reach; the mean reach; the lopsidedness (spreads and D only: it can be negative); the borrowed layers; and the four readings. */
export function compareSides118(L, R, g = GEOM118) {
    if (!L.length || !R.length) throw new Error("lplc2Population.compareSides118: two non-empty sides");
    const col = (cells, f) => cells.map(f), layers = {};
    for (const Ly of [1, 2, 3, 4]) { layers[Ly] = {}; for (const k of ["offset", "radius", "reach"]) layers[Ly][k] = compare118(col(L, (c) => c.byLayer[Ly][k]), col(R, (c) => c.byLayer[Ly][k]), g); }
    const meanReach = compare118(col(L, (c) => c.meanReach), col(R, (c) => c.meanReach), g), lop = {};
    for (const k of ["lopAz", "lopEl"]) { const l = col(L, (c) => c[k]), r = col(R, (c) => c[k]); lop[k] = { left: spread118(l, g), right: spread118(r, g), D: ksD110(l, r) }; }
    const borrowed = { left: L.reduce((a, c) => a + c.fromMedian.length, 0), right: R.reduce((a, c) => a + c.fromMedian.length, 0), leftOf: 4 * L.length, rightOf: 4 * R.length };
    const readings = { size: wordOf118(meanReach.median, WORDS118.size), variation: wordOf118(meanReach.width, WORDS118.variation),
        reach: readMostLayers118([1, 2, 3, 4].map((Ly) => layers[Ly].reach.median), WORDS118.reach, g), varies: readMostLayers118([1, 2, 3, 4].map((Ly) => layers[Ly].reach.width), WORDS118.varies, g) };
    return { n: { left: L.length, right: R.length }, layers, meanReach, lop, borrowed, readings };
}
// ==== PART 123 (registered first): each side's cells shuffled among its own slots at Ache's position ====
export const SHUF123 = Object.freeze({ seeds: Object.freeze([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), half: 0.5, quarter: 0.25, stays: 0.75, near: 30 });
/** Part 123's shuffle of a side's counted cells: the slots (body ids) sorted ascending; the same list shuffled by Fisher-Yates with mulberry32(seed) (for i from n - 1 down to 1, j = floor(u (i + 1)), the two exchanged).
 *  Returns { slots, cells }: slot slots[i] holds cell cells[i]. */
export function shuffle123(ids, seed) {
    if (!Array.isArray(ids) || ids.length < 2 || !ids.every((x) => Number.isInteger(x)) || new Set(ids).size !== ids.length) throw new Error("lplc2Population.shuffle123: at least two distinct whole-number body ids");
    if (!Number.isInteger(seed)) throw new Error("lplc2Population.shuffle123: a whole-number seed");
    const slots = ids.slice().sort((a, b) => a - b), cells = slots.slice(), u = mulberry32(seed);
    for (let i = cells.length - 1; i >= 1; i--) { const j = Math.floor(u() * (i + 1)), t = cells[i]; cells[i] = cells[j]; cells[j] = t; }
    return { slots, cells };
}
/** Whether { slots, cells } is an arrangement of exactly `ids`: the slots ARE the ids sorted ascending, and every id is a cell exactly once. */
export function isArrangement123(slots, cells, ids) {
    if (!Array.isArray(slots) || !Array.isArray(cells) || !Array.isArray(ids) || slots.length !== ids.length || cells.length !== ids.length) return false;
    const sorted = ids.slice().sort((a, b) => a - b);
    if (!slots.every((x, i) => x === sorted[i])) return false;
    const want = new Set(ids), seen = new Set();
    for (const c of cells) { if (!want.has(c) || seen.has(c)) return false; seen.add(c); }
    return seen.size === want.size;
}
/** (I): "WHICH CELLS SIT WHERE MATTERS" iff on either side the seeds' range is at least half the gap at Ache's position; "IT HARDLY MATTERS" iff on both it is under a quarter; else "IT MATTERS A LITTLE". */
export function readArrangement123(rR, rL, G, g = SHUF123) {
    if (![rR, rL, G].every(Number.isFinite) || rR < 0 || rL < 0) throw new Error("lplc2Population.readArrangement123: two ranges (not negative) and the gap");
    if (!(G > 0)) throw new Error("lplc2Population.readArrangement123: the right's own theta* above the left's (a positive gap)");
    if (rR >= g.half * G || rL >= g.half * G) return "WHICH CELLS SIT WHERE MATTERS";
    if (rR < g.quarter * G && rL < g.quarter * G) return "IT HARDLY MATTERS";
    return "IT MATTERS A LITTLE";
}
/** (II): G' = mR - mL, the seeds' medians. "THE SHUFFLE CLOSES THE GAP" iff G' <= G / 4 (a reversed gap included); "THE GAP STAYS" iff G' >= 3 G / 4 (a wider gap included); else "THE SHUFFLE NARROWS THE GAP". */
export function readGap123(mR, mL, G, g = SHUF123) {
    if (![mR, mL, G].every(Number.isFinite)) throw new Error("lplc2Population.readGap123: the two seeds' medians and the gap");
    if (!(G > 0)) throw new Error("lplc2Population.readGap123: the right's own theta* above the left's (a positive gap)");
    const Gp = mR - mL;
    if (Gp <= g.quarter * G) return "THE SHUFFLE CLOSES THE GAP";
    if (Gp >= g.stays * G) return "THE GAP STAYS";
    return "THE SHUFFLE NARROWS THE GAP";
}
/** A side's seeds: their median, their range (largest less smallest), and how many lie above and below the side's own theta*. */
export function seedSummary123(th, own) {
    if (!Array.isArray(th) || !th.length || !th.every(Number.isFinite) || !Number.isFinite(own)) throw new Error("lplc2Population.seedSummary123: the seeds' theta* and the side's own");
    return { median: quantile(th, 0.5), range: Math.max(...th) - Math.min(...th), above: th.filter((x) => x > own).length, below: th.filter((x) => x < own).length };
}
/** Of the pairs of a right seed and a left seed, how many have the right's theta* at or below the left's. */
export function overlap123(thR, thL) {
    if (!Array.isArray(thR) || !Array.isArray(thL) || !thR.length || !thL.length) throw new Error("lplc2Population.overlap123: two non-empty lists");
    let n = 0; for (const r of thR) for (const l of thL) if (r <= l) n++;
    return { n, of: thR.length * thL.length };
}
/** Ranks from 1, ties given their average rank. */
export function ranks123(xs) {
    const o = xs.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]), r = new Array(xs.length);
    for (let i = 0; i < o.length;) { let j = i; while (j + 1 < o.length && o[j + 1][0] === o[i][0]) j++; for (let k = i; k <= j; k++) r[o[k][1]] = (i + j) / 2 + 1; i = j + 1; }
    return r;
}
/** Spearman's rho: Pearson's r on the ranks (ties averaged). */
export function spearman123(xs, ys) {
    if (!Array.isArray(xs) || !Array.isArray(ys) || xs.length !== ys.length || xs.length < 3 || !xs.every(Number.isFinite) || !ys.every(Number.isFinite)) throw new Error("lplc2Population.spearman123: two lists of at least 3 numbers, the same length");
    return pearson(ranks123(xs), ranks123(ys));
}
/** The near cells' reach: over the slots within `near` degrees of the loom (the placement's own d), the median of the mean reach (Part 118's) of the cell each slot holds. */
export function nearReach123(slots, cellAt, meanReachOf, g = SHUF123) {
    const v = [];
    for (const s of slots) if (s.d <= g.near) { const c = cellAt(s.bodyId), m = meanReachOf(c); if (!Number.isFinite(m)) throw new Error(`lplc2Population.nearReach123: no mean reach for cell ${c} (slot ${s.bodyId})`); v.push(m); }
    if (!v.length) throw new Error("lplc2Population.nearReach123: no slot within the near line");
    return { median: quantile(v, 0.5), n: v.length };
}

// ==== PART 125 (registered first): the deviations exchanged, offsets apart from radii ====
// Each cell keeps its own side's per-arm medians (Part 103's) and takes its partner's deviation from the partner's side's medians (Part 114's pairing), the partner's arms and medians already
// mirrored into the cell's frame: (O) the offsets, (R) the radii, (B) both. The readings are Part 103's lines on the five-position gap, and (IV) which part by each variant's mean move.
export const DEV125 = Object.freeze({ half: 0.5, quarter: 0.25, most: 0.75, least: 0.25, variants: Object.freeze(["O", "R", "B"]) });
/** A cell's arms under variant v ("O", "R" or "B"): own medians + the partner's deviations, the cell's own layer on each arm; a value under 0 taken as 0 and counted. */
export function exchangeDeviations125(own, ownMed, partner, partnerMed, v) {
    if (!DEV125.variants.includes(v)) throw new Error(`lplc2Population.exchangeDeviations125: a variant O, R or B, not ${v}`);
    const arms = {}; let zeroed = 0;
    for (const a of ["+x", "-x", "+y", "-y"]) {
        if (!own || !ownMed || !partner || !partnerMed || !own[a] || !ownMed[a] || !partner[a] || !partnerMed[a]) throw new Error(`lplc2Population.exchangeDeviations125: no ${a} arm`);
        const o = v === "R" ? own[a].offset : ownMed[a].offset + (partner[a].offset - partnerMed[a].offset), r = v === "O" ? own[a].radius : ownMed[a].radius + (partner[a].radius - partnerMed[a].radius);
        if (!Number.isFinite(o) || !Number.isFinite(r)) throw new Error(`lplc2Population.exchangeDeviations125: the ${a} arm is not a number`);
        if (o < 0) zeroed++; if (r < 0) zeroed++;
        arms[a] = { layer: own[a].layer, offset: Math.max(0, o), radius: Math.max(0, r) };
    }
    return { arms, zeroed };
}
/** Part 103's lines for one variant: down the right's fall, up the left's rise, G the five-position gap; `what` names the variant's part ("THE DEVIATIONS", "THE OFFSETS' DEVIATIONS", "THE RADII'S DEVIATIONS"). */
export function readDeviations125(down, up, G, what, g = DEV125) {
    if (!(G > 0)) throw new Error("lplc2Population.readDeviations125: a positive gap");
    if (!Number.isFinite(down) || !Number.isFinite(up)) throw new Error("lplc2Population.readDeviations125: both moves");
    if (down >= g.half * G - 1e-12 && up >= g.half * G - 1e-12) return `${what} CARRY THE DIFFERENCE`;
    if (down < g.quarter * G && up < g.quarter * G) return "THEY DO NOT";
    return "IN PART";
}
/** (IV) WHICH PART: readB is (I)'s reading; sO, sR, sB each variant's mean move toward the other side ((down + up) / 2). */
export function readWhichPart125(readB, sO, sR, sB, g = DEV125) {
    if (![sO, sR, sB].every(Number.isFinite)) throw new Error("lplc2Population.readWhichPart125: three mean moves");
    if (readB === "THEY DO NOT") return "NO PART: THE DEVIATIONS DO NOT CARRY IT";
    if (sO >= g.most * sB - 1e-12 && sR <= g.least * sB + 1e-12) return "THE OFFSETS";
    if (sR >= g.most * sB - 1e-12 && sO <= g.least * sB + 1e-12) return "THE RADII";
    return "BOTH PARTS";
}
/* ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
 * PART 127 (registered first, brain/FLY_RETINOTOPY_RF_WIP.md; round 5, fly-left-reconstruction-check): IS THE LEFT'S DIFFERENCE THE RECONSTRUCTION? A reported check, no loom.
 * The lines: the handoff's 15 % on the left/right medians (0.85, 1.15), 10 percentage points on each statusLabel's share, Spearman's rho 0.4 and 0.2.
 * ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- */
export const REC127 = Object.freeze({ fewer: 0.85, more: 1.15, points: 10, track: 0.4, none: 0.2, lo: 0.10, hi: 0.90, types: Object.freeze(["T4a", "T4b", "T4c", "T4d", "T5a", "T5b", "T5c", "T5d"]) });
/** A left/right ratio of medians in three words: "FEWER" iff r <= 0.85, "MORE" iff r >= 1.15, else "ALIKE". */
function ratioWord127(r, g = REC127) {   // module-private (v4942: no gate named it, and nothing outside this file uses it)
    if (!(Number.isFinite(r) && r >= 0)) throw new Error("lplc2Population.ratioWord127: a ratio of 0 or more");
    return r <= g.fewer + 1e-12 ? "FEWER" : r >= g.more - 1e-12 ? "MORE" : "ALIKE";
}
/** (I): LPLC2's lobula-plate inputs. */
export const readInputs127 = (r, g = REC127) => ({ FEWER: "THE LEFT CELLS HAVE FEWER LOBULA-PLATE INPUTS", MORE: "THE LEFT CELLS HAVE MORE LOBULA-PLATE INPUTS", ALIKE: "ALIKE IN LOBULA-PLATE INPUTS" })[ratioWord127(r, g)];
/** (II): the T4 and T5 control. */
export const readControl127 = (r, g = REC127) => ({ FEWER: "THE CONTROL HAS FEWER TOO", MORE: "THE CONTROL HAS MORE", ALIKE: "THE CONTROL IS ALIKE" })[ratioWord127(r, g)];
/** Each label's share of a side's cells, in percentage points ({ label: points }); a missing label is "(none)". */
function shares127(labels) {   // module-private (v4942: no gate named it, and nothing outside this file uses it)
    if (!Array.isArray(labels) || !labels.length) throw new Error("lplc2Population.shares127: no cells");
    const out = {};
    for (const l of labels) { const k = l === null || l === undefined || l === "" ? "(none)" : String(l); out[k] = (out[k] || 0) + 100 / labels.length; }
    return out;
}
/** (III): "PROOFREAD ALIKE" iff every label's shares differ by less than 10 points; else "PROOFREAD DIFFERENTLY", with the label of the largest difference and its size. */
export function readStatus127(labelsR, labelsL, g = REC127) {
    const sR = shares127(labelsR), sL = shares127(labelsL), keys = [...new Set([...Object.keys(sR), ...Object.keys(sL)])].sort();
    let worst = null, d = -1;
    for (const k of keys) { const x = Math.abs((sL[k] || 0) - (sR[k] || 0)); if (x > d + 1e-12) { d = x; worst = k; } }
    return { reading: d < g.points - 1e-12 ? "PROOFREAD ALIKE" : "PROOFREAD DIFFERENTLY", label: worst, points: d, sharesR: sR, sharesL: sL };
}
/** (IV): Spearman's rho in words. 0.4 and -0.4 are inclusive; 0.2 is WEAKLY. */
export function readRho127(rho, g = REC127) {
    if (!Number.isFinite(rho) || Math.abs(rho) > 1 + 1e-12) throw new Error("lplc2Population.readRho127: a rho in [-1, 1]");
    return rho >= g.track - 1e-12 ? "THE RADII TRACK THE INPUTS" : rho <= -g.track + 1e-12 ? "THE RADII TRACK THEM INVERSELY" : Math.abs(rho) < g.none - 1e-12 ? "THEY DO NOT" : "WEAKLY";
}
/** (V): the answer from (I), (II) and (IV) on the left. */
export function answer127(readI, readII, readIVleft) {
    if (readI === "THE LEFT CELLS HAVE MORE LOBULA-PLATE INPUTS") return "THE LEFT HAS MORE INPUTS";
    if (readI === "ALIKE IN LOBULA-PLATE INPUTS") return "NOT THE INPUT COUNTS";
    if (readI !== "THE LEFT CELLS HAVE FEWER LOBULA-PLATE INPUTS") throw new Error("lplc2Population.answer127: (I) is not one of its three readings");
    if (readII === "THE CONTROL HAS FEWER TOO") return readIVleft === "THE RADII TRACK THE INPUTS" ? "A WHOLE-SIDE DEFICIT THAT REACHES THE RADII" : "A WHOLE-SIDE DEFICIT; THE RADII DO NOT TRACK IT";
    if (readII !== "THE CONTROL IS ALIKE" && readII !== "THE CONTROL HAS MORE") throw new Error("lplc2Population.answer127: (II) is not one of its three readings");
    return "LPLC2'S OWN DEFICIT";
}
/** A control cell's side: the lobula plate where it has MORE post synapses; none (null) for a tie, both zero included. */
export const sideOf127 = (lopR, lopL) => (lopR > lopL ? "R" : lopL > lopR ? "L" : null);
const spread127 = (xs, g) => ({ median: quantile(xs, 0.5), p10: quantile(xs, g.lo), p90: quantile(xs, g.hi), n: xs.length });
/**
 * The whole read, from the fetched file (`rec`), Part 118's per-cell geometry (`geom`, brain/lplc2PopulationCellGeometry.json) and the two committed sub-field files (`sub`: { R, L }).
 * Refuses unless each side's cells are the same set in all three (the right's 91, the left's 94), and unless every cell has its own side's LOP input.
 */
export function read127(rec, geom, sub, g = REC127) {
    const own = { R: { lop: "lopR", lo: "loR" }, L: { lop: "lopL", lo: "loL" } }, out = { sides: {}, control: {}, rois: {} };
    for (const S of ["R", "L"]) {
        const cells = rec.lplc2[S], ids = (xs) => J127(xs.map((c) => c.bodyId).sort((a, b) => a - b));
        if (!Array.isArray(cells) || !cells.length) throw new Error(`lplc2Population.read127: no ${S} cells in the fetched file`);
        if (ids(cells) !== ids(geom.cells[S]) || ids(cells) !== ids(sub[S].cells)) throw new Error(`lplc2Population.read127: NOT LIKE FOR LIKE: the ${S} cells differ between the fetched file, the geometry and the sub-field file`);
        for (const c of cells) if (!Number.isFinite(c[own[S].lop]) || c[own[S].lop] <= 0) throw new Error(`lplc2Population.read127: ${S} cell ${c.bodyId} has no ${own[S].lop}`);
        for (const c of geom.cells[S]) for (const k of [1, 2, 3, 4]) if (!(c.byLayer && c.byLayer[k] && Number.isFinite(c.byLayer[k].radius))) throw new Error(`lplc2Population.read127: ${S} cell ${c.bodyId} has no layer-${k} radius in the geometry`);
        const gOf = new Map(geom.cells[S].map((c) => [c.bodyId, c])), placedOf = new Map(sub[S].cells.map((c) => [c.bodyId, c.counts.reduce((s, q) => s + q[3], 0)]));
        const lop = cells.map((c) => c[own[S].lop]), radius = cells.map((c) => [1, 2, 3, 4].reduce((s, k) => s + gOf.get(c.bodyId).byLayer[k].radius, 0) / 4);
        const layerMed = [1, 2, 3, 4].map((k) => quantile(geom.cells[S].map((c) => c.byLayer[k].radius), 0.5));
        const absDev = cells.map((c) => [1, 2, 3, 4].reduce((s, k, i) => s + Math.abs(gOf.get(c.bodyId).byLayer[k].radius - layerMed[i]), 0) / 4), reach = cells.map((c) => gOf.get(c.bodyId).meanReach);
        const num = (k) => cells.map((c) => c[k]).filter(Number.isFinite);
        out.sides[S] = {
            n: cells.length, lop: spread127(lop, g), post: spread127(num("post"), g), pre: spread127(num("pre"), g), upstream: spread127(num("upstream"), g), size: spread127(num("size"), g), lo: spread127(num(own[S].lo), g),
            placedShare: quantile(cells.map((c) => placedOf.get(c.bodyId) / c[own[S].lop]), 0.5),
            rhoRadius: spearman123(lop, radius), rhoReach: spearman123(lop, reach), rhoAbsDev: spearman123(lop, absDev),
            labels: cells.map((c) => c.statusLabel), statuses: cells.map((c) => c.status),
        };
    }
    const types = rec.control.types, per = { R: types.map(() => []), L: types.map(() => []) }, all = { R: [], L: [] };
    if (J127(types) !== J127(g.types)) throw new Error("lplc2Population.read127: the control's types are not Part 127's");
    const outOf = types.map(() => 0);
    for (const [, t, r, l] of rec.control.cells) {
        if (!(Number.isInteger(t) && t >= 0 && t < types.length)) throw new Error(`lplc2Population.read127: a control cell's type index ${t} is not one of the eight`);
        const s = sideOf127(r, l); if (!s) { outOf[t]++; continue; } const v = s === "R" ? r : l; per[s][t].push(v); all[s].push(v);
    }
    if (!all.R.length || !all.L.length) throw new Error("lplc2Population.read127: the control has no cell on a side");
    out.control = { leftOut: outOf.reduce((a, b) => a + b, 0), R: spread127(all.R, g), L: spread127(all.L, g), types: types.map((t, i) => ({ type: t, R: per.R[i].length ? quantile(per.R[i], 0.5) : null, L: per.L[i].length ? quantile(per.L[i], 0.5) : null, nR: per.R[i].length, nL: per.L[i].length, leftOut: outOf[i] })) };
    for (const k of ["LOP", "LO"]) for (const w of ["post", "pre"]) out.rois[`${k} ${w}`] = rec.rois[`${k}(L)`][w] / rec.rois[`${k}(R)`][w];
    const rI = out.sides.L.lop.median / out.sides.R.lop.median, rC = out.control.L.median / out.control.R.median, st = readStatus127(out.sides.R.labels, out.sides.L.labels, g);
    const I = readInputs127(rI, g), II = readControl127(rC, g), IVR = readRho127(out.sides.R.rhoRadius, g), IVL = readRho127(out.sides.L.rhoRadius, g);
    out.readings = { rI, rC, I, II, III: st.reading, status: st, IVR, IVL, V: answer127(I, II, IVL) };
    return out;
}
const J127 = (x) => JSON.stringify(x);
/* ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
 * PART 129 (registered first, brain/FLY_RETINOTOPY_RF_WIP.md; fly-left-control-status-check): IS "PRELIM" LPLC2'S ALONE? The T4 and T5 cells' proofreading status. A reported check, no loom.
 * The lines: the left's preliminary share against 0.5 and 0.1; Part 127's 10 points; groups of 20; the 15 % lines on r_P.
 * ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- */
export const STAT129 = Object.freeze({ mostly: 0.5, not: 0.1, group: 20, fewer: 0.85, more: 1.15, prelim: "Prelim Roughly traced" });
/** (I): the left's preliminary share s in words. 0.5 and 0.1 are inclusive. */
export function readPrelim129(s, g = STAT129) {
    if (!(Number.isFinite(s) && s >= 0 && s <= 1)) throw new Error("lplc2Population.readPrelim129: a share in [0, 1]");
    return s >= g.mostly - 1e-12 ? "THE LEFT'S T4 AND T5 ARE MOSTLY PRELIM TOO" : s <= g.not + 1e-12 ? "THE LEFT'S T4 AND T5 ARE NOT PRELIM" : "SOME OF THE LEFT'S T4 AND T5 ARE PRELIM";
}
/** (III): r_P in words; null (no type on either side qualifies) is "NOT MEASURABLE". */
export function readPrelimCost129(r, g = STAT129) {
    if (r === null) return "NOT MEASURABLE";
    return ({ FEWER: "PRELIM CELLS HAVE FEWER INPUTS", MORE: "PRELIM CELLS HAVE MORE INPUTS", ALIKE: "PRELIM CELLS ARE ALIKE IN INPUTS" })[ratioWord127(r, { fewer: g.fewer, more: g.more })];
}
/** (IV): the answer from (I) and (III). */
export function answer129(readI, readIII) {
    if (readI === "THE LEFT'S T4 AND T5 ARE NOT PRELIM") return "THE PRELIMINARY STAGE IS LPLC2'S ON THE LEFT";
    if (readI === "THE LEFT'S T4 AND T5 ARE MOSTLY PRELIM TOO") return "THE STAGE IS SHARED, THE DEFICIT IS NOT";
    if (readI !== "SOME OF THE LEFT'S T4 AND T5 ARE PRELIM") throw new Error("lplc2Population.answer129: (I) is not one of its three readings");
    if (!["PRELIM CELLS HAVE FEWER INPUTS", "PRELIM CELLS HAVE MORE INPUTS", "PRELIM CELLS ARE ALIKE IN INPUTS", "NOT MEASURABLE"].includes(readIII)) throw new Error("lplc2Population.answer129: (III) is not one of its four readings");
    return readIII === "PRELIM CELLS HAVE FEWER INPUTS" ? "PARTLY SHARED, AND THE STAGE COSTS INPUTS" : "PARTLY SHARED, NO COST SEEN";
}
/**
 * The whole read, from Part 127's fetched file (`rec`, its control) and the status file (`stat`: { statuses, labels, cells: [[bodyId, statusIndex, labelIndex]] }).
 * Refuses NOT LIKE FOR LIKE unless the status file holds exactly the control's cells. A cell's side and input are Part 127's (sideOf127; a tie left out).
 */
export function read129(rec, stat, g = STAT129) {
    const types = rec.control.types, ctl = rec.control.cells, J = (xs) => JSON.stringify(xs.slice().sort((a, b) => a - b));
    if (J(ctl.map((c) => c[0])) !== J(stat.cells.map((c) => c[0]))) throw new Error("lplc2Population.read129: NOT LIKE FOR LIKE: the status file's cells are not the control's");
    const of = new Map(stat.cells.map(([b, s, l]) => { if (!(s in stat.statuses) || !(l in stat.labels)) throw new Error(`lplc2Population.read129: cell ${b}'s status or label index is outside the file's lists`); return [b, { status: stat.statuses[s], label: stat.labels[l] }]; }));
    const side = { R: [], L: [] }; let leftOut = 0;
    for (const [b, t, r, l] of ctl) {
        if (!(Number.isInteger(t) && t >= 0 && t < types.length)) throw new Error(`lplc2Population.read129: a control cell's type index ${t} is not one of the types`);
        const s = sideOf127(r, l); if (!s) { leftOut++; continue; }
        side[s].push({ bodyId: b, t, input: s === "R" ? r : l, ...of.get(b) });
    }
    if (!side.R.length || !side.L.length) throw new Error("lplc2Population.read129: the control has no cell on a side");
    const isP = (c) => c.label === g.prelim, share = (xs) => xs.filter(isP).length / xs.length, tally = (xs, k) => xs.reduce((m, c) => { const v = c[k] === null || c[k] === undefined || c[k] === "" ? "(none)" : String(c[k]); m[v] = (m[v] || 0) + 1; return m; }, {});
    const out = { leftOut, sides: {}, types: [], pairs: [] };
    for (const S of ["R", "L"]) out.sides[S] = { n: side[S].length, prelimShare: share(side[S]), labels: tally(side[S], "label"), statuses: tally(side[S], "status") };
    for (let t = 0; t < types.length; t++) {
        const row = { type: types[t] };
        for (const S of ["R", "L"]) {
            const xs = side[S].filter((c) => c.t === t), P = xs.filter(isP).map((c) => c.input), Q = xs.filter((c) => !isP(c)).map((c) => c.input);
            row[S] = { n: xs.length, prelimShare: xs.length ? P.length / xs.length : null, labels: tally(xs, "label") };
            if (P.length >= g.group && Q.length >= g.group) { const mP = quantile(P, 0.5), mQ = quantile(Q, 0.5); out.pairs.push({ type: types[t], side: S, nP: P.length, nQ: Q.length, medianP: mP, medianQ: mQ, ratio: mP / mQ }); }
        }
        out.types.push(row);
    }
    const rP = out.pairs.length ? quantile(out.pairs.map((p) => p.ratio), 0.5) : null, st = readStatus127(side.R.map((c) => c.label), side.L.map((c) => c.label), REC127);
    const I = readPrelim129(out.sides.L.prelimShare, g), III = readPrelimCost129(rP, g);
    out.readings = { sL: out.sides.L.prelimShare, sR: out.sides.R.prelimShare, I, II: st.reading, status: st, rP, III, IV: answer129(I, III) };
    return out;
}

// ==== PART 122 (registered first): discs that pop on (Ache 2019 Figure S3B), DIV against SUB on LPLC2's share ====
// The stimulus: a blank field for POP.preS, then a dark disc of the size appearing at once (t = 0) and held POPON122.holdS. Its angular velocity is the stimulus'
// own: 0 at every instant (a step has no finite derivative), so von Reyn's saturating LC4 -- a function of dtheta/dt -- is silent on a pop-on disc in this model.
// That is the model as registered (nothing refitted), and it is NOT the fly: Ache's LC4 x Kir abolishes the pop-on response almost completely. It touches the
// readings only through the peak's shape, since the share subtracts each form's own LPLC2-silenced peak.
export const POPON122 = Object.freeze({ sizes: Object.freeze([5, 10, 20, 30, 60, 90]), holdS: 0.2, part: 0.3, nearer: 0.2, half: 0.5, forms: Object.freeze(["div", "sub", "base", "none"]) });
/** The pop-on timeline: POP.preS blank frames (theta 0), then the disc held POPON122.holdS. Frame k's time is (k - pre) steps: the first disc frame is t = 0. */
export function popOnTimeline(size, { step = POP.step, preS = POP.preS, holdS = POPON122.holdS } = {}) {
    if (!(size > 0 && size < 180)) throw new Error(`lplc2Population.popOnTimeline: a disc size in (0, 180) degrees, got ${JSON.stringify(size)}`);
    const pre = Math.round(preS / step), hold = Math.round(holdS / step), n = pre + hold;
    return { n, pre, hold, move: 0, post: hold, tStart: 0, theta: (k) => (k < pre ? 0 : size), t: (k) => (k - pre) * step, time: (k) => (k - pre) * step };
}
/** The pop-on disc as a GF stimulus: theta 0 before t = 0 and `size` from it; thetaDot 0 throughout (see above). */
export function popOnStimulus(size) {
    if (!(size > 0 && size < 180)) throw new Error(`lplc2Population.popOnStimulus: a disc size in (0, 180) degrees, got ${JSON.stringify(size)}`);
    return { start: 0, stop: 0, theta: (t) => (t < 0 ? 0 : size), thetaDot: () => 0 };
}
/**
 * gfWithPvlp011's coupling on ANY timeline: `times[k]` each frame's time, `stim` the GF stimulus, `trace` the population's P per frame. `wLplc2` scales W_LPLC2 (0: LPLC2
 * silenced, as Ache's LPLC2 x Kir). The gate checks it equals gfWithPvlp011 on a loom, form by form, to the last digit. Returns { t, v, peak }.
 */
export function gfOnTimeline(times, stim, trace, scale, { form = "div", b = 0, a = 0, delay = DELAY59, lc4Of = null, wLplc2 = 1, K = GF.CONSTANTS } = {}) {
    if (!PVLP110.forms.includes(form)) throw new Error(`lplc2Population.gfOnTimeline: the form is one of ${PVLP110.forms.join(", ")}, got ${JSON.stringify(form)}`);
    if (trace.length !== times.length) throw new Error(`lplc2Population.gfOnTimeline: ${trace.length} trace frames against ${times.length} times`);
    if (!(delay >= 0)) throw new Error(`lplc2Population.gfOnTimeline: the delay is seconds >= 0, got ${delay}`);
    const dk = Math.round(delay / POP.step), t = [], raw = [];
    for (let k = 0; k < times.length; k++) {
        const tk = times[k], c = GF.components(stim, tk, K), l4 = lc4Of ? lc4Of(tk) : c.lc4, L = scale * trace[Math.max(0, k - dk)];
        const lp = form === "div" ? L / (1 + b * L) : form === "sub" ? L * (1 - a) : L, i1 = form === "base" ? K.W_i1 * c.i1 : 0;
        t.push(tk); raw.push(wLplc2 * K.W_LPLC2 * lp + K.W_LC4 * l4 + i1 + K.W_i2 * c.i2);
    }
    const v = smoothOn(raw, K);
    return { t, v, peak: GF.peak({ t, v }) };
}
/** A form's peak and its LPLC2 share on one run: the peak less the same form's peak with W_LPLC2 = 0. */
export function shareOf122(times, stim, trace, scale, o) {
    const on = gfOnTimeline(times, stim, trace, scale, o).peak, off = gfOnTimeline(times, stim, trace, scale, { ...o, wLplc2: 0 }).peak;
    return { peak: on.v, tPeak: on.t, silenced: off.v, share: on.v - off.v };
}
/** The size at which a share series first reaches half its largest value (an index into `sizes`), or null if the largest is not positive. */
export function halfIndex122(shares, g = POPON122) { const m = Math.max(...shares); if (!(m > 0)) return null; return shares.findIndex((x) => x >= g.half * m); }
/** READING 1: DO THE FORMS PART? PART if the shares differ by at least 0.3 mV at one size or more, or their half sizes differ by a size step or more. */
export function readPart122(div, sub, g = POPON122) {
    if (div.length !== g.sizes.length || sub.length !== g.sizes.length) throw new Error("lplc2Population.readPart122: one share a size");
    const big = div.some((x, i) => Math.abs(x - sub[i]) >= g.part), hd = halfIndex122(div, g), hs = halfIndex122(sub, g);
    return big || hd !== hs ? "PART" : "THEY DO NOT PART ON POP-ON DISCS";
}
export const meanAbs122 = (xs, fly) => xs.reduce((s, x, i) => s + Math.abs(x - fly[i]), 0) / xs.length;
/** READING 2 (only if PART): DIV NEARER / SUB NEARER if its mean |error| against the fly's share is lower by at least 0.2 mV; else NEITHER IS NEARER. */
export function readNearer122(div, sub, fly, g = POPON122) {
    const d = meanAbs122(div, fly), s = meanAbs122(sub, fly);
    return d + g.nearer <= s ? "DIV NEARER" : s + g.nearer <= d ? "SUB NEARER" : "NEITHER IS NEARER";
}

// ==== PART 132 (registered first): discs expanding at a constant angular velocity (Ache 2019 Figure S4A's stimulus), DIV against SUB on LPLC2's share ====
// The figures were read first (brain/ache2019FigS3dS4a.json): S4A labels 100, 500, 1000 and 2000 deg/s, S3D none, so no fly number is kept and reading 2 is not made.
// The label is the full angle's rate (column 1 measured 104.9 deg/s against 100): theta = v t from 0 to 90 degrees, flyGfLoomModel.constantVelocityStimulus.
export const EDGEVEL132 = Object.freeze({ velocities: Object.freeze([100, 500, 1000, 2000]), theta1: 90, floor: 0.1, ranges: 2, part: 0.3, half: 0.5, forms: Object.freeze(["div", "sub", "base", "none"]) });
/** The constant-velocity timeline: POP.preS blank frames, the growth from 0 to theta1 at `va` deg/s (theta exactly the GF stimulus' at each frame's time), then POP.postS held. Frame k's time is (k - pre) steps. */
export function edgeVelocityTimeline(va, { step = POP.step, preS = POP.preS, postS = POP.postS, theta1 = EDGEVEL132.theta1 } = {}) {
    if (!(Number.isFinite(va) && va > 0)) throw new Error(`lplc2Population.edgeVelocityTimeline: a positive angular velocity in deg/s, got ${JSON.stringify(va)}`);
    const stim = GF.constantVelocityStimulus(va, { theta1 }), pre = Math.round(preS / step), move = Math.ceil(stim.stop / step - 1e-9), post = Math.round(postS / step), n = pre + move + post, t = (k) => (k - pre) * step;
    return { n, pre, move, post, tStart: 0, stim, theta: (k) => stim.theta(t(k)), t, time: t };
}
/** READING 0: DOES L RANGE? Every velocity's peak L at least `floor` of L_pk, and the largest at least `ranges` times the smallest. */
export function readRange132(Lpeaks, Lpk, g = EDGEVEL132) {
    if (Lpeaks.length !== g.velocities.length) throw new Error("lplc2Population.readRange132: one peak L a velocity");
    if (!(Lpk > 0)) throw new Error(`lplc2Population.readRange132: L_pk is positive, got ${Lpk}`);
    const lo = Math.min(...Lpeaks), hi = Math.max(...Lpeaks);
    return lo >= g.floor * Lpk && hi >= g.ranges * lo ? "L RANGES" : "L DOES NOT RANGE: THIS TEST CANNOT PART THE FORMS";
}
/** READING 1: DO THE FORMS PART? Part 122's rule on velocities: shares 0.3 mV apart at one velocity or more, or a different half velocity. */
export function readPart132(div, sub, g = EDGEVEL132) {
    if (div.length !== g.velocities.length || sub.length !== g.velocities.length) throw new Error("lplc2Population.readPart132: one share a velocity");
    const big = div.some((x, i) => Math.abs(x - sub[i]) >= g.part), hd = halfIndex122(div, g), hs = halfIndex122(sub, g);
    return big || hd !== hs ? "PART" : "THEY DO NOT PART ON CONSTANT-VELOCITY DISCS";
}

// ==== PART 134 (registered first): can any stimulus put x = L / L_pk at 1.42 or more? A model-only instrument check, no fly number ====
export const REACH134 = Object.freeze({ threshold: 1.42, part: 0.3, rvs: Object.freeze([0.01, 0.02, 0.04, 0.08]), finals: Object.freeze([120, 150, 170]), brightBg: 1, offsets: Object.freeze([-30, 30]), twoRv: 0.04 });
/** discFrame generalised: background `bg` (discFrame's 0.5), the union of discs of size `theta` centred `offsets` px (= degrees) along the frame's horizontal axis. With bg 0.5 and offsets [0] it IS discFrame, pixel for pixel (the gate checks). */
export function reachFrame(theta, { bg = 0.5, offsets = [0] } = {}, W = POP.frame) {
    if (!(bg > 0 && bg <= 1)) throw new Error(`lplc2Population.reachFrame: a background in (0, 1], got ${JSON.stringify(bg)}`);
    if (!Array.isArray(offsets) || offsets.length < 1 || !offsets.every(Number.isFinite)) throw new Error("lplc2Population.reachFrame: one offset or more, in px");
    const f = FE.blank(W, W, bg), r = theta / 2, c = (W - 1) / 2, SS = 4;
    for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) {
        const y = py - c, xs = offsets.map((o) => px - c - o), ds = xs.map((x) => Math.hypot(x, y));
        if (ds.every((d) => d - Math.SQRT1_2 > r)) continue;
        if (ds.some((d) => d + Math.SQRT1_2 <= r)) { f.data[py * W + px] = 0; continue; }
        let n = 0; for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) { const yy = y - 0.5 + (sy + 0.5) / SS; if (xs.some((x) => { const xx = x - 0.5 + (sx + 0.5) / SS; return xx * xx + yy * yy <= r * r; })) n++; }
        if (n) f.data[py * W + px] = bg * (1 - n / (SS * SS));
    }
    return f;
}
/** READING I: does any run reach x >= 1.42? `runs` [{ id, x }]. Returns { word, reaching: [ids] }. */
export function readReach134(runs, g = REACH134) {
    if (!Array.isArray(runs) || runs.length === 0 || !runs.every((r) => typeof r.id === "string" && Number.isFinite(r.x))) throw new Error("lplc2Population.readReach134: runs of { id, x }");
    const reaching = runs.filter((r) => r.x >= g.threshold).map((r) => r.id);
    return { word: reaching.length ? "IT REACHES" : "NONE REACHES: NO STIMULUS TRIED CAN PART THE FORMS", reaching };
}
/** READING II: on the reaching runs that carry shares, [{ id, gap }] (gap = |DIV share - SUB share|), PART AT those with gap >= 0.3 mV, else THE SMOOTHING CLOSES THE GAP. */
export function readPartAt134(runs, g = REACH134) {
    if (!Array.isArray(runs) || runs.length === 0 || !runs.every((r) => typeof r.id === "string" && Number.isFinite(r.gap))) throw new Error("lplc2Population.readPartAt134: runs of { id, gap }");
    const at = runs.filter((r) => r.gap >= g.part).map((r) => r.id);
    return { word: at.length ? "PART AT" : "THE SMOOTHING CLOSES THE GAP", at };
}

// ==== PART 136 (registered first): (a) light adaptation at the front end, an option and a check; (b) Part 121's gain matched on each other loom, a test ====
export const ADAPT136 = Object.freeze({ level: 0.5, matches: Object.freeze([0.01, 0.02, 0.04, 0.08]), nearer: 0.001 });
/** (a) Perfect, instantaneous Weber adaptation to the background: every frame times 0.5 / A, A = frame 0's corner pixel (the background), held for the run. On a background of 0.5 the factor is exactly 1. */
export function adaptedFrameOf(frameOf, { level = ADAPT136.level } = {}) {
    if (typeof frameOf !== "function") throw new Error("lplc2Population.adaptedFrameOf: a frame function");
    const A = frameOf(0).data[0];
    if (!(A > 0)) throw new Error(`lplc2Population.adaptedFrameOf: the background (frame 0's corner) is positive, got ${A}`);
    const g = level / A;
    return (k) => { const f = frameOf(k); if (g !== 1) for (let i = 0; i < f.data.length; i++) f.data[i] *= g; return f; };
}
/** (b) Part 120's budget principle on any loom `rv`: { b, a, D, Lpk, budget }; at rv 0.04 it IS pvlpGain110 (the gate checks). Throws "no divisive gain spends the budget" when L_pk is not above D. */
export function pvlpGainAt136(rv, trace, scale, { delay = DELAY59, K = GF.CONSTANTS } = {}) {
    const { tl, L } = popTerm110(rv, trace, scale, delay), stim = GF.loomStimulus(rv, { theta0: POP.theta0, theta1: POP.theta1 });
    let budget = -Infinity; for (let k = 0; k < tl.n; k++) budget = Math.max(budget, -K.W_i1 * GF.components(stim, frameTime(tl, k), K).i1);
    const Lpk = Math.max(...L), D = budget / K.W_LPLC2;
    if (!(budget > 0) || !(Lpk > D)) throw new Error(`lplc2Population.pvlpGainAt136: no divisive gain spends the budget on r/v ${rv} (L_pk ${Lpk}, D ${D})`);
    return { b: D / (Lpk * (Lpk - D)), a: D / Lpk, D, Lpk, budget };
}
/** READING 1 for one match: SUB NEARER / DIV NEARER if its mean |error| (seconds) is lower by at least 1 ms, else NEITHER IS NEARER. */
export function readMatch136(mDiv, mSub, g = ADAPT136) {
    if (!Number.isFinite(mDiv) || !Number.isFinite(mSub)) throw new Error("lplc2Population.readMatch136: two mean errors in seconds");
    return mSub + g.nearer <= mDiv + 1e-12 ? "SUB NEARER" : mDiv + g.nearer <= mSub + 1e-12 ? "DIV NEARER" : "NEITHER IS NEARER";
}
/** READING 2 over the matches that spend the budget ([{ rv, word }], word null where none spends it). */
export function readMatches136(matches) {
    const live = matches.filter((m) => m.word !== null);
    if (live.length < 2) return "TOO FEW MATCHES";
    return live.every((m) => m.word === "SUB NEARER") ? "SUB NEARER AT EVERY MATCH" : live.every((m) => m.word === "DIV NEARER") ? "DIV NEARER AT EVERY MATCH" : "IT DEPENDS ON WHERE THE GAIN IS MATCHED";
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
// PART 138 (brain/FLY_RETINOTOPY_RF_WIP.md, registered before this code): the fly's inhibition measured directly, Ache 2019 Figure S3C (the Giant Fibre's mean potential
// during a held disc, LPLC2 silenced; brain/ache2019FigS3C.json). (1) an inhibition LPLC2 does not drive? (2) the printed W_i1 V_i1 against it; (3) Part 136's matches with
// the budget scaled so the model's inhibition at 90 degrees is the fly's.
export const S3C138 = Object.freeze({ sizes: Object.freeze([5, 10, 20, 30, 60, 90]), sigmas: 2, matches: ADAPT136.matches });
/** The printed model's tonic inhibition on a held disc of `size` degrees, in mV: { v (V_i1, before its weight), w (W_i1 V_i1) }, through GF.components 0.5 s after onset. */
export function heldInhibition138(size, K = GF.CONSTANTS) {
    const s = popOnStimulus(size), v = GF.components(s, 0.5, K).i1;
    return { v, w: K.W_i1 * v };
}
/** READING 1: an inhibition LPLC2 does not drive, if the fly's mean at 90 degrees plus two SEM is below 0. `p90` is { meanMv, semMv }. */
export function readInhibition138(p90, g = S3C138) {
    if (!p90 || !Number.isFinite(p90.meanMv) || !(p90.semMv >= 0)) throw new Error("lplc2Population.readInhibition138: the fly's point at 90 degrees as { meanMv, semMv >= 0 }");
    return p90.meanMv + g.sigmas * p90.semMv < 0 ? "THE FLY HAS AN INHIBITION LPLC2 DOES NOT DRIVE" : "NO INHIBITION MEASURED WITHOUT LPLC2";
}
/** READING 2: the printed W_i1 V_i1(90) within the fly's mean +- 2 SEM at 90 degrees. */
export function readPrinted138(model90, p90, g = S3C138) {
    if (!Number.isFinite(model90) || !p90 || !Number.isFinite(p90.meanMv) || !(p90.semMv >= 0)) throw new Error("lplc2Population.readPrinted138: the model's mV at 90 and the fly's { meanMv, semMv >= 0 }");
    return Math.abs(model90 - p90.meanMv) <= g.sigmas * p90.semMv ? "THE PRINTED WEIGHT FITS" : "THE PRINTED WEIGHT DOES NOT FIT";
}
/** Reported: the one weight W* fitting V_i1's shape to the fly in least squares, sum V m / sum V^2 over the points ({ sizeDeg, meanMv }). */
export function weightFit138(points, K = GF.CONSTANTS) {
    if (!Array.isArray(points) || points.length < 1) throw new Error("lplc2Population.weightFit138: the fly's points");
    let num = 0, den = 0; for (const p of points) { const v = heldInhibition138(p.sizeDeg, K).v; num += v * p.meanMv; den += v * v; }
    return num / den;
}
/** (3) Part 136's gain with the budget scaled by `s` (the model's inhibition made the fly's at 90 degrees). At s = 1 it IS pvlpGainAt136 (the run checks against Part 136's committed gains). */
export function pvlpGainScaled138(rv, trace, scale, s, { delay = DELAY59, K = GF.CONSTANTS } = {}) {
    if (!(s > 0)) throw new Error(`lplc2Population.pvlpGainScaled138: a positive scale for the inhibition, got ${s}`);
    const { tl, L } = popTerm110(rv, trace, scale, delay), stim = GF.loomStimulus(rv, { theta0: POP.theta0, theta1: POP.theta1 });
    let budget = -Infinity; for (let k = 0; k < tl.n; k++) budget = Math.max(budget, -K.W_i1 * GF.components(stim, frameTime(tl, k), K).i1);
    budget = s * budget;
    const Lpk = Math.max(...L), D = budget / K.W_LPLC2;
    if (!(budget > 0) || !(Lpk > D)) throw new Error(`lplc2Population.pvlpGainScaled138: no divisive gain spends the budget on r/v ${rv} (L_pk ${Lpk}, D ${D})`);
    return { b: D / (Lpk * (Lpk - D)), a: D / Lpk, D, Lpk, budget };
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
// PART 140 (brain/FLY_RETINOTOPY_RF_WIP.md, registered before this code): Part 121's BASE with W_i1 at the fly's scale (W* from Part 138's run), no PVLP011, on Figure 4B.
export const FLYI1_140 = Object.freeze({ nearer: 0.001 });
/** READING 2: is anything left for PVLP011? `mBase` BASE-W*'s mean |error|, `mBest` the nearer PVLP011 form's on the fly's budget (seconds); 1 ms margin. */
export function readLeft140(mBase, mBest, g = FLYI1_140) {
    if (!Number.isFinite(mBase) || !Number.isFinite(mBest)) throw new Error("lplc2Population.readLeft140: two mean errors in seconds");
    return mBest + g.nearer <= mBase + 1e-12 ? "PVLP011 IN V_i1's PLACE IS NEARER" : mBase + g.nearer <= mBest + 1e-12 ? "THE FLY-SCALED V_i1 IS NEARER" : "NEITHER IS NEARER";
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
// PART 144 (brain/FLY_RETINOTOPY_RF_WIP.md, registered before this code; NOT BLIND, said there): Part 142's readings on Figure S4A's level in [ramp end + 50, + 100 ms),
// printed against fly-scaled V_i1. The fly's level from the committed trace arrays (brain/ache2019FigS4aTraces.json); the model's from Part 132's committed traces.
export const HELD144 = Object.freeze({ windowS: Object.freeze([0.05, 0.1]), minColumns: 2 });
const EDGE144 = 1e-9;   // frame times are k x 1 ms in floating point: a window edge is taken 1e-9 s early so a frame ON the edge is counted by its intended side
/** The fly's level: the mean of the trace's samples ([t ms, mV re baseline]) with t in [ramp + w0, ramp + w1); usable if the trace reaches ramp + w1. */
export function flyLevel144(trace, rampMs, g = HELD144) {
    if (!Array.isArray(trace) || trace.length < 2 || !(rampMs > 0)) throw new Error("lplc2Population.flyLevel144: a trace of [t ms, mV] samples and the ramp's length in ms");
    const lo = rampMs + 1000 * g.windowS[0], hi = rampMs + 1000 * g.windowS[1], w = trace.filter((s) => s[0] >= lo && s[0] < hi);
    return { usable: trace[trace.length - 1][0] >= hi && w.length > 0, n: w.length, F: w.length ? w.reduce((a, s) => a + s[1], 0) / w.length : null };
}
/** The model's level: the mean of v over frames with t in [rampEnd + w0, rampEnd + w1), less its mean over t < 0 (seconds). */
export function modelLevel144(t, v, rampEndS, g = HELD144) {
    if (!Array.isArray(t) || t.length !== v.length || !(rampEndS > 0)) throw new Error("lplc2Population.modelLevel144: times and values of one length and the ramp's end in seconds");
    const lo = rampEndS + g.windowS[0] - EDGE144, hi = rampEndS + g.windowS[1] - EDGE144, win = [], pre = [];
    for (let k = 0; k < t.length; k++) { if (t[k] >= lo && t[k] < hi) win.push(v[k]); if (t[k] < -EDGE144) pre.push(v[k]); }
    if (!win.length || !pre.length) throw new Error("lplc2Population.modelLevel144: the timeline does not cover the window and a stretch before t = 0");
    return win.reduce((a, x) => a + x, 0) / win.length - pre.reduce((a, x) => a + x, 0) / pre.length;
}
/** READINGS 0-2 (Part 142's, unchanged), from the usable columns' { F, sigma, P, W }. */
export function readHeld144(cols, g = HELD144) {
    if (!Array.isArray(cols) || cols.some((c) => ![c.F, c.sigma, c.P, c.W].every(Number.isFinite))) throw new Error("lplc2Population.readHeld144: usable columns as { F, sigma, P, W }");
    if (cols.length < g.minColumns) return { r0: "TOO FEW COLUMNS", r1: null, r2: null };
    const mean = (f) => cols.reduce((a, c) => a + f(c), 0) / cols.length, sig = mean((c) => c.sigma), half = mean((c) => Math.abs(c.P - c.W)) / 2;
    if (sig >= half) return { r0: null, r1: "THE TRACES ARE TOO NOISY TO TELL", r2: null, sig, half };
    const D = mean((c) => Math.abs(c.P - c.F) - Math.abs(c.W - c.F));
    return { r0: null, r1: "PRECISE ENOUGH", r2: D >= sig ? "THE FLY-SCALED V_i1 IS NEARER" : D <= -sig ? "THE PRINTED V_i1 IS NEARER" : "THE HELD LEVEL CANNOT TELL THEM APART", sig, half, D };
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
// PART 146 (brain/FLY_RETINOTOPY_RF_WIP.md, registered before this code; NOT BLIND, said there): an excitatory tail near the ramp on Figure S4A -- the late half of
// [ramp end + 50, + 100 ms) less the early half, the fly's against the model's. A change within one window, so the model's constant V_i1 term cancels.
export const TAIL146 = Object.freeze({ earlyS: Object.freeze([0.05, 0.075]), lateS: Object.freeze([0.075, 0.1]), minColumns: 2 });
/** The fly's half-difference from a trace of [t ms, mV re baseline]: mean over [ramp + 75, + 100) less mean over [ramp + 50, + 75); usable if the trace reaches ramp + 100 and both halves hold samples. */
export function flyHalfFall146(trace, rampMs, g = TAIL146) {
    if (!Array.isArray(trace) || trace.length < 2 || !(rampMs > 0)) throw new Error("lplc2Population.flyHalfFall146: a trace of [t ms, mV] samples and the ramp's length in ms");
    const half = (w) => trace.filter((s) => s[0] >= rampMs + 1000 * w[0] && s[0] < rampMs + 1000 * w[1]), E = half(g.earlyS), L = half(g.lateS), m = (a) => a.reduce((x, s) => x + s[1], 0) / a.length;
    const usable = trace[trace.length - 1][0] >= rampMs + 1000 * g.lateS[1] && E.length > 0 && L.length > 0;
    return { usable, nE: E.length, nL: L.length, d: usable ? m(L) - m(E) : null };
}
/** The model's half-difference (seconds): mean of v over the late half less over the early half, each edge 1e-9 s early as modelLevel144's. */
export function modelHalfFall146(t, v, rampEndS, g = TAIL146) {
    if (!Array.isArray(t) || t.length !== v.length || !(rampEndS > 0)) throw new Error("lplc2Population.modelHalfFall146: times and values of one length and the ramp's end in seconds");
    const half = (w) => { const lo = rampEndS + w[0] - EDGE144, hi = rampEndS + w[1] - EDGE144, a = []; for (let k = 0; k < t.length; k++) if (t[k] >= lo && t[k] < hi) a.push(v[k]); return a; };
    const E = half(g.earlyS), L = half(g.lateS);
    if (!E.length || !L.length) throw new Error("lplc2Population.modelHalfFall146: the timeline does not cover both halves");
    return L.reduce((a, x) => a + x, 0) / L.length - E.reduce((a, x) => a + x, 0) / E.length;
}
/** READINGS 0-2 as registered, from the usable columns' { dF, dW, sigma }. */
export function readTail146(cols, g = TAIL146) {
    if (!Array.isArray(cols) || cols.some((c) => ![c.dF, c.dW, c.sigma].every(Number.isFinite))) throw new Error("lplc2Population.readTail146: usable columns as { dF, dW, sigma }");
    if (cols.length < g.minColumns) return { r0: "TOO FEW COLUMNS", r1: null, r2: null };
    const mean = (f) => cols.reduce((a, c) => a + f(c), 0) / cols.length, sig = mean((c) => c.sigma), F = mean((c) => c.dF), T = mean((c) => c.dF - c.dW);
    const r1 = F <= -sig ? "THE FLY'S LEVEL FALLS" : F >= sig ? "THE FLY'S LEVEL RISES" : "THE FLY'S LEVEL IS FLAT WITHIN THE NOISE LINE";
    const r2 = T <= -sig ? "THE FLY FALLS AGAINST THE MODEL: A FADING COMPONENT THE MODEL LACKS" : T >= sig ? "THE FLY RISES AGAINST THE MODEL" : "NO TAIL THE MODEL LACKS IS SEEN IN THIS WINDOW";
    return { r0: null, r1, r2, sig, F, T };
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
// PART 148 (brain/FLY_RETINOTOPY_RF_WIP.md, registered before this code; NOT BLIND, said there): is Part 147's fading component excitatory? The early half
// [ramp end + 50, + 75 ms) of Figure S4A: the fly's level against its baseline (reading 1, a RECORD of printed numbers) and against the model's uninhibited level NONE (reading 2).
export const EARLY148 = Object.freeze({ windowS: Object.freeze([0.05, 0.075]), minColumns: 2 });
/** The fly's early level: the mean of the samples ([t ms, mV re baseline]) with t in [ramp + 50, ramp + 75) ms; usable if the half holds samples. */
export function flyEarly148(trace, rampMs, g = EARLY148) {
    if (!Array.isArray(trace) || trace.length < 2 || !(rampMs > 0)) throw new Error("lplc2Population.flyEarly148: a trace of [t ms, mV] samples and the ramp's length in ms");
    const w = trace.filter((s) => s[0] >= rampMs + 1000 * g.windowS[0] && s[0] < rampMs + 1000 * g.windowS[1]);
    return { usable: w.length > 0, n: w.length, F: w.length ? w.reduce((a, s) => a + s[1], 0) / w.length : null };
}
/** The model's early level (seconds): mean v over the half, each edge 1e-9 s early, less its own mean over t < 0. */
export function modelEarly148(t, v, rampEndS, g = EARLY148) {
    if (!Array.isArray(t) || t.length !== v.length || !(rampEndS > 0)) throw new Error("lplc2Population.modelEarly148: times and values of one length and the ramp's end in seconds");
    const lo = rampEndS + g.windowS[0] - EDGE144, hi = rampEndS + g.windowS[1] - EDGE144, win = [], pre = [];
    for (let k = 0; k < t.length; k++) { if (t[k] >= lo && t[k] < hi) win.push(v[k]); if (t[k] < -EDGE144) pre.push(v[k]); }
    if (!win.length || !pre.length) throw new Error("lplc2Population.modelEarly148: the timeline does not cover the half and a stretch before t = 0");
    return win.reduce((a, x) => a + x, 0) / win.length - pre.reduce((a, x) => a + x, 0) / pre.length;
}
/** READINGS 0-2 as registered, from the usable columns' { F, N, sigma }. */
export function readEarly148(cols, g = EARLY148) {
    if (!Array.isArray(cols) || cols.some((c) => ![c.F, c.N, c.sigma].every(Number.isFinite))) throw new Error("lplc2Population.readEarly148: usable columns as { F, N, sigma }");
    if (cols.length < g.minColumns) return { r0: "TOO FEW COLUMNS", r1: null, r2: null };
    const mean = (f) => cols.reduce((a, c) => a + f(c), 0) / cols.length, sig = mean((c) => c.sigma), F = mean((c) => c.F), X = mean((c) => c.F - c.N);
    const r1 = F >= sig ? "THE FLY'S EARLY HALF IS ABOVE BASELINE" : F <= -sig ? "BELOW BASELINE" : "AT BASELINE WITHIN THE NOISE LINE";
    const r2 = X >= sig ? "A DEPOLARISING DRIVE THE MODEL LACKS: THE FADING COMPONENT HAS AN EXCITATORY PART" : X <= -sig ? "THE FLY IS BELOW THE MODEL'S UNINHIBITED LEVEL" : "THE EARLY HALF CANNOT TELL AN EXCITATION FROM A SLOW INHIBITION";
    return { r0: null, r1, r2, sig, F, X };
}
