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
export function runLoom(rv, cells, { W = POP.frame, model = null, frameOf = null, timeline = null } = {}) {
    const tl = timeline || loomTimeline(rv), m = model || FE.createModel({ w: W, h: W, units: [{ x: W / 2, y: W / 2 }], params: { step: POP.step }, keepMaps: true });
    const { M, opts } = cellOptions(), use = cells.filter((c) => c.counted), trace = [], theta = [], t = [];
    for (let k = 0; k < tl.n; k++) {
        const r = m.step(frameOf ? frameOf(k) : discFrame(tl.theta(k), W));
        let P = 0;
        if (r.maps) for (const c of use) { const w = windowOf(r.maps.dh, r.maps.dv, c.x, c.y, W); P += L.cellFromMaps(w.dh, w.dv, M, opts).R; }
        trace.push(P); theta.push(tl.theta(k)); t.push(tl.t(k));
    }
    return { trace, theta, t, counted: use.length };
}

/** The peak: the frame of P's largest value, its time from contact (a frame in the post-hold is timed from the loom's last moving frame on, one step a frame), the disc's size then, the height. */
export function peakOf(run, rv, tl = loomTimeline(rv)) {
    let k = 0; for (let i = 1; i < run.trace.length; i++) if (run.trace[i] > run.trace[k]) k = i;
    const time = k < tl.pre ? tl.tStart - (tl.pre - k) * POP.step : tl.tStart + (k - tl.pre + 1) * POP.step;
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
