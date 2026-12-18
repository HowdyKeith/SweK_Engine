// WebGLEngine/brain/flyEyeToFrame.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: brain/flyEyeToFrame-selfcheck.mjs. Registered first: brain/FLY_ENGINE_VIEW_WIP.md section 11.
//
// THE BRIDGE FROM THE FLY'S EYE TO THE CONNECTOME FLY. brain/flyEmdLplc2Gf.mjs (the EMD array, the LPLC2 units at the measured lattice positions, the Giant Fiber) is fed PIXEL FRAMES: a planar screen of
// 200 x 150 square pixels spanning 118 degrees across, luminance 0 to 1, one frame per 10 ms. The engine's fly eye (brain/flyEyeView.mjs) gives ONE NUMBER PER OMMATIDIUM. This module is the two steps between:
//   1  a pixel's direction. The screen is the planar screen loomSidePx uses (a pixel is 2 tan(fov/2) / w across), centred on the EYE'S AXIS, the image's +x toward the fly's FRONT (the convention
//      latticeUnits states: so for a right eye, whose axis is to the right of the front, +x is toward DEcreasing azimuth) and +y down. That the lattice's mean position looks along the eye's axis is an
//      ASSUMPTION (Part 47 and 48's calibrated positions would replace it); it is not measured here.
//   2  a pixel's value from the cells, in two ways, both registered: MOSAIC (the nearest cell's value, a cell being one number over its patch; a pixel further than `mosaicMaxDeg` from every cell is mid-grey)
//      and SMOOTH (the cells' Gaussian-weighted mean, the eye's own acceptance function, FWHM `fwhmDeg`, cells within `cutDeg`; a pixel with no cell in reach is mid-grey; a uniform field returns exactly its value).
// And the stimuli of the registered experiment, as geometry: a ball of radius r at a distance d(t) on the eye's axis direction (LOOM), the same in reverse (RECEDE), and a ball at a constant distance crossing
// the screen sideways (PASS).
//
// No DOM, no clock, no file, no Math.random. A map handed in from OUTSIDE the repository goes through F.latticeFromDirections and the same code; no value of Zhao's eye map is in this file (Keith 2026-11-30).
"use strict";
import { tangentBasis, azelOf, dot3 } from "./flyEyeView.mjs";
import * as V from "./flyEngineView.mjs";

const DEG = Math.PI / 180;
export const FRAME = Object.freeze({ w: 200, h: 150, fovDeg: 118, mosaicMaxDeg: 6, fwhmDeg: 5, cutDeg: 10, grey: 0.5 });
/** The registered stimuli: radius 1.5 cm, 30 cm/s (so r/v is 50 ms), on the generic eye's axis (fly azimuth 60, elevation 0), the ball's angular size 3.5 to 80 degrees, a frame every 10 ms; PASS: 30 degrees across, 45 degrees either side of the axis. */
export const STIM = Object.freeze({ r: 1.5, speed: 30, az: 60, el: 0, thetaStartDeg: 3.5, thetaEndDeg: 80, step: 0.01, passThetaDeg: 30, passHalfSpanDeg: 45 });

// ---- 1: the pixels' directions ----------------------------------------------------------------------------------------------------------------------------------

/** The unit direction (fly frame) of every pixel's centre, flat [x, y, z, ...] in row-major order, row 0 at the top. */
export function pixelDirections(axis, { w = FRAME.w, h = FRAME.h, fovDeg = FRAME.fovDeg } = {}) {
    const n = Math.hypot(axis[0], axis[1], axis[2]);
    if (!(n > 1e-12)) throw new Error("pixelDirections: the axis has no direction");
    const a = [axis[0] / n, axis[1] / n, axis[2] / n], { az, el } = azelOf(a), { tu, tv } = tangentBasis(az, el), s = (2 * Math.tan((fovDeg / 2) * DEG)) / w, front = az >= 0 ? -1 : 1, out = new Float64Array(3 * w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const u = front * (x - (w - 1) / 2) * s, v = ((h - 1) / 2 - y) * s, d = [a[0] + u * tu[0] + v * tv[0], a[1] + u * tu[1] + v * tv[1], a[2] + u * tu[2] + v * tv[2]], l = Math.hypot(d[0], d[1], d[2]), o = 3 * (y * w + x);
        out[o] = d[0] / l; out[o + 1] = d[1] / l; out[o + 2] = d[2] / l;
    }
    return out;
}

// ---- 2: the map from cells to pixels ----------------------------------------------------------------------------------------------------------------------------

/**
 * The map from an eye's cells to the frame's pixels, once for an eye and a kind. `eye` is a flyEyeView eye ({ n, dirs, axis }), `kind` "mosaic" or "smooth".
 * mosaic: { kind, w, h, n, idx: Int32Array (the nearest cell, or -1 beyond mosaicMaxDeg) }. smooth: { kind, w, h, n, start: Int32Array (w h + 1), cell: Int32Array, wt: Float32Array (weights normalised to sum 1 per pixel) }.
 */
export function makeFrameMap(eye, kind, { w = FRAME.w, h = FRAME.h, fovDeg = FRAME.fovDeg, mosaicMaxDeg = FRAME.mosaicMaxDeg, fwhmDeg = FRAME.fwhmDeg, cutDeg = FRAME.cutDeg } = {}) {
    if (kind !== "mosaic" && kind !== "smooth") throw new Error(`makeFrameMap: kind ${kind} -- mosaic or smooth`);
    const dirs = pixelDirections(eye.axis, { w, h, fovDeg }), P = w * h, n = eye.n, cd = eye.dirs, cosMax = Math.cos(mosaicMaxDeg * DEG), cosCut = Math.cos(cutDeg * DEG), k4 = 4 * Math.LN2;
    if (kind === "mosaic") {
        const idx = new Int32Array(P);
        for (let p = 0; p < P; p++) {
            const x = dirs[3 * p], y = dirs[3 * p + 1], z = dirs[3 * p + 2]; let best = -2, bi = -1;
            for (let c = 0; c < n; c++) { const d = x * cd[3 * c] + y * cd[3 * c + 1] + z * cd[3 * c + 2]; if (d > best) { best = d; bi = c; } }
            idx[p] = best >= cosMax ? bi : -1;
        }
        return { kind, w, h, n, idx };
    }
    const start = new Int32Array(P + 1), cell = [], wt = [];
    for (let p = 0; p < P; p++) {
        const x = dirs[3 * p], y = dirs[3 * p + 1], z = dirs[3 * p + 2], from = cell.length; let sum = 0;
        for (let c = 0; c < n; c++) {
            const d = x * cd[3 * c] + y * cd[3 * c + 1] + z * cd[3 * c + 2];
            if (d >= cosCut) { const th = Math.acos(d > 1 ? 1 : d) / DEG, q = Math.exp(-k4 * (th / fwhmDeg) ** 2); cell.push(c); wt.push(q); sum += q; }
        }
        for (let i = from; i < cell.length; i++) wt[i] /= sum;
        start[p + 1] = cell.length;
    }
    return { kind, w, h, n, start, cell: Int32Array.from(cell), wt: Float32Array.from(wt) };
}

/** One frame from one value per cell: { w, h, data: Float32Array } in 0..1 as the model wants it (the values are the engine's own luminance, 0 to 1; nothing is rescaled). */
export function eyeFrame(map, values, { grey = FRAME.grey } = {}) {
    if (!values || values.length < map.n) throw new Error(`eyeFrame: ${values ? values.length : "no"} values for a map of ${map.n} cells`);
    const P = map.w * map.h, data = new Float32Array(P);
    if (map.kind === "mosaic") { for (let p = 0; p < P; p++) data[p] = map.idx[p] >= 0 ? values[map.idx[p]] : grey; }
    else for (let p = 0; p < P; p++) {
        const a = map.start[p], b = map.start[p + 1];
        if (a === b) { data[p] = grey; continue; }
        let s = 0; for (let i = a; i < b; i++) s += map.wt[i] * values[map.cell[i]];
        data[p] = s;
    }
    return { w: map.w, h: map.h, data };
}

// ---- the stimuli, as geometry -----------------------------------------------------------------------------------------------------------------------------------

/** The ball's angular size, degrees, for a sphere of radius r at distance d (the cone it fills: 2 asin(r / d)). */
export const ballAngleDeg = (r, d) => 2 * Math.asin(Math.min(1, r / d)) / DEG;

/** LOOM: the distances, one per frame, from the angular size thetaStartDeg to the first frame that reaches thetaEndDeg, at `speed` cm/s and a frame every `step` seconds. */
export function loomDistances({ r = STIM.r, speed = STIM.speed, thetaStartDeg = STIM.thetaStartDeg, thetaEndDeg = STIM.thetaEndDeg, step = STIM.step } = {}) {
    if (!(r > 0 && speed > 0 && step > 0 && thetaStartDeg > 0 && thetaEndDeg > thetaStartDeg && thetaEndDeg < 180)) throw new Error("loomDistances: r, speed and step are positive and 0 < thetaStart < thetaEnd < 180");
    const d0 = r / Math.sin((thetaStartDeg / 2) * DEG), dEnd = r / Math.sin((thetaEndDeg / 2) * DEG), k = Math.ceil((d0 - dEnd) / (speed * step) - 1e-9);
    return Array.from({ length: k + 1 }, (_, i) => d0 - speed * step * i);
}

/** The three registered flights as the ball's place in the fly's frame, frame by frame: { az, el, dist, theta }. */
export function stimulus(kind, opts = {}) {
    const o = { ...STIM, ...opts };
    if (kind === "loom" || kind === "recede") {
        const d = loomDistances(o), rows = d.map((dist) => ({ az: o.az, el: o.el, dist, theta: ballAngleDeg(o.r, dist) }));
        return kind === "loom" ? rows : rows.reverse();
    }
    if (kind === "pass") {
        const n = loomDistances(o).length, dist = o.r / Math.sin((o.passThetaDeg / 2) * DEG);
        return Array.from({ length: n }, (_, i) => ({ az: o.az - o.passHalfSpanDeg + (2 * o.passHalfSpanDeg * i) / (n - 1), el: o.el, dist, theta: ballAngleDeg(o.r, dist) }));
    }
    throw new Error(`stimulus: ${kind} -- loom, recede or pass`);
}

/** The scene of one frame: the ground off (a flat sky), the one ball where the row puts it, seen from the pose `P0`. */
export const sceneOf = (P0, row, r = STIM.r) => V.makeScene({ ground: false, balls: [V.bodyAt(P0, row.az, row.el, row.dist, r)] });

// ---- reading a run ----------------------------------------------------------------------------------------------------------------------------------------------

/** What the registered forecasts read from one run of the model: spikes, the first spike's time and the ball's angular size at that frame (the index loomAnalysis uses, floor(t / step)), N_act's peak and its frame. `run` = { spikes (seconds), nAct }, `theta` the ball's angle per frame. */
export function readRun(run, theta, step = STIM.step) {
    const sp = run.spikes || [], first = sp.length ? sp[0] : null;
    let peak = -Infinity, peakFrame = -1; run.nAct.forEach((v, i) => { if (v > peak) { peak = v; peakFrame = i; } });
    const fi = first === null ? null : Math.min(theta.length - 1, Math.floor(first / step + 1e-9));
    return { spikes: sp.length, firstT: first, firstFrame: fi, firstTheta: fi === null ? null : theta[fi], nActMax: peak, nActMaxFrame: peakFrame, frames: run.nAct.length };
}
