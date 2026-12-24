// WebGLEngine/brain/lplc2FlashOnset.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is brain/FLY_LPLC2_ONSET_2026-12-22.md, the gate brain/lplc2FlashOnset-selfcheck.mjs)
//
// AN ONSET RESPONSE FOR LPLC2'S FRONT END, OFF UNLESS ASKED FOR. The model's motion detector (brain/flyEmdLplc2Gf.mjs, layer 1) subtracts two half-detectors at each pixel pair, and a disc that pops on
// drives both alike, so the LPLC2 population gives exactly 0 to it (Part 137), where the fly's does not. The fly's T5 cells answer a flash (Gruntman et al. 2019). This module keeps `g` times what the
// subtraction throws away, c = min(hr, hl), in the excitation of each LPLC2 arm; `g` is set by T5's own flash-to-motion ratio and by nothing LPLC2 or the Giant Fiber does. With g = 0 the cell is the
// population's own, number for number. Nothing here changes the shared model, its pages or the population: it is a layer 1 of its own (the same filters, checked against the shared one) and a cell that adds.
// Pure: no file, no clock, no random number.
"use strict";
import * as FE from "./flyEmdLplc2Gf.mjs";
import * as L from "./lplc2Subunits.mjs";
import * as P from "./lplc2Population.mjs";

/** The registered numbers (section 1). minCells: fewer T5 cells and the round stops; aperture, barW, barH: degrees; stepDeg and positions: the moving bar's steps; D: the darkening disc; the rest are the readings' lines. */
export const ONSET = Object.freeze({ minCells: 8, aperture: 15, barW: 9, barH: 20.25, stepDeg: 2.25, stepMs: 160, positions: 9, frame: 60, blankMs: 20, afterMs: 200, D: 60, rvs: Object.freeze([0.01, 0.02, 0.04, 0.08]), scaleRv: 0.04, near: 0.5, sizesNear: 5, answers: 0.3, silent: 0.1, moves: 0.005 });

const pos = (x) => (x > 0 ? x : 0), W2 = (POPW) => (POPW - 1) / 2;

/**
 * Layer 1 with its discarded part kept: step(frame) -> { dh, dv, ch, cv } (null on the first frame), dh and dv the shared model's maps to the bit, ch and cv the smaller of the two half-detectors at the same
 * pairs. `params` as the shared model's (step, tauHP, tauLP, cutOn, cutOff, lumScale, polarity, onGain).
 */
export function createOnsetLayer({ w, h, params = {} }) {
    const Q = { ...FE.PARAMS, ...params }, n = w * h, aHP = Q.tauHP / (Q.tauHP + Q.step), aLP = Q.step / (Q.tauLP + Q.step);
    if (!["both", "off", "on"].includes(Q.polarity)) throw new Error(`lplc2FlashOnset.createOnsetLayer: polarity is both, off or on, got ${JSON.stringify(Q.polarity)}`);
    const hp = new Float32Array(n), prev = new Float32Array(n), onLp = new Float32Array(n), offLp = new Float32Array(n), on = new Float32Array(n), off = new Float32Array(n);
    const dh = new Float64Array(n), dv = new Float64Array(n), ch = new Float64Array(n), cv = new Float64Array(n); let started = false;
    return { step(frame) {
        if (frame.w !== w || frame.h !== h) throw new Error(`lplc2FlashOnset.step: the frame is ${frame.w} x ${frame.h}, the layer ${w} x ${h}`);
        const x = Q.lumScale === 1 ? frame.data : frame.data.map((v) => v * Q.lumScale);
        if (!started) { prev.set(x); started = true; return null; }
        for (let i = 0; i < n; i++) {
            hp[i] = aHP * (hp[i] + x[i] - prev[i]); prev[i] = x[i];
            on[i] = Q.polarity === "off" ? 0 : Q.onGain * pos(hp[i] - Q.cutOn); off[i] = Q.polarity === "on" ? 0 : pos(-hp[i] - Q.cutOff);
        }
        dh.fill(0); dv.fill(0); ch.fill(0); cv.fill(0);
        for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {
            const i = y * w + xx;
            if (xx < w - 1) { const j = i + 1, a = onLp[i] * on[j] + offLp[i] * off[j], b = on[i] * onLp[j] + off[i] * offLp[j]; dh[i] = a - b; ch[i] = Math.min(a, b); }
            if (y < h - 1) { const j = i + w, a = onLp[i] * on[j] + offLp[i] * off[j], b = on[i] * onLp[j] + off[i] * offLp[j]; dv[i] = a - b; cv[i] = Math.min(a, b); }
        }
        for (let i = 0; i < n; i++) { onLp[i] += aLP * (on[i] - onLp[i]); offLp[i] += aLP * (off[i] - offLp[i]); }
        return { dh, dv, ch, cv };
    } };
}

// ---- T5's two stimuli on the model's own grid, and g ----
/** A dark bar (0 on 0.5) `barW` by `barH` degrees, its centre `x` degrees right of the frame's, on a W x W frame at 1 degree a pixel; each pixel by the share of it the bar covers. x null: the blank frame. */
export function barFrame(x, { barW = ONSET.barW, barH = ONSET.barH, W = ONSET.frame } = {}) {
    const f = FE.blank(W, W, 0.5); if (x === null) return f;
    const c = W2(W), over = (p, a, b) => pos(Math.min(p - c + 0.5, b) - Math.max(p - c - 0.5, a));
    for (let py = 0; py < W; py++) { const cy = over(py, -barH / 2, barH / 2); if (cy > 0) for (let px = 0; px < W; px++) { const cx = over(px, x - barW / 2, x + barW / 2); if (cx > 0) f.data[py * W + px] = 0.5 * (1 - cx * cy); } }
    return f;
}
/** Where the bar is on each 1 ms frame: a flash at the unit's centre, or `positions` steps in the preferred direction (+x) centred on it, `stepMs` each; blank before and after (null). */
export function barTimeline(moving, { stepMs = ONSET.stepMs, positions = ONSET.positions, stepDeg = ONSET.stepDeg, blankMs = ONSET.blankMs, afterMs = ONSET.afterMs } = {}) {
    const at = moving ? Array.from({ length: positions }, (_, i) => (i - (positions - 1) / 2) * stepDeg) : [0];
    return [...Array(blankMs).fill(null), ...at.flatMap((x) => Array(stepMs).fill(x)), ...Array(afterMs).fill(null)];
}
/** A T5 unit (preferring +x, the darkening path only) on a bar timeline: { m, c }, the motion part and the discarded part summed over its square of `aperture` degrees, a value a frame. */
export function t5Traces(xs, { aperture = ONSET.aperture, barW = ONSET.barW, W = ONSET.frame } = {}) {
    const layer = createOnsetLayer({ w: W, h: W, params: { step: P.POP.step, polarity: "off" } }), c0 = W2(W), half = aperture / 2, share = (mid) => pos(Math.min(mid + 0.5, half) - Math.max(mid - 0.5, -half)), px = [];
    for (let y = 0; y < W; y++) for (let x = 0; x < W - 1; x++) { const s = share(x + 0.5 - c0) * share(y - c0); if (s > 0) px.push([y * W + x, s]); }
    const m = [], c = []; let last, frame;
    for (const x of xs) { if (x !== last || !frame) { frame = barFrame(x, { barW, W }); last = x; } const r = layer.step(frame); let a = 0, b = 0; if (r) for (const [i, s] of px) { a += s * r.dh[i]; b += s * r.ch[i]; } m.push(a); c.push(b); }
    return { m, c };
}
/** The unit's peak response with the onset term at `g`. */
export const t5Peak = ({ m, c }, g) => m.reduce((best, x, k) => Math.max(best, x + g * c[k]), 0);
/** The g in [0, 1] at which the flash's peak is `rho` times the moving bar's (the ratio rises with g), or null when no g in [0, 1] gives it. */
export function fitG(flash, moving, rho) {
    if (!(rho > 0)) throw new Error(`lplc2FlashOnset.fitG: rho is a number above 0, got ${rho}`);
    const ratio = (g) => t5Peak(flash, g) / t5Peak(moving, g); if (!(ratio(1) >= rho)) return null;
    let lo = 0, hi = 1; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (ratio(mid) < rho) lo = mid; else hi = mid; }
    return hi;
}

// ---- the cell and the population ----
/** The cell's response with the onset term: L.cellFromMaps' own sum, plus g times c over each arm's disc (ch for the left and right arms, cv for the up and down ones), then rectified and squared as the cell's is. Returns { R, R0 } (R0: g = 0, cellFromMaps' own R). */
export function cellWithOnset(w, M, opts, g) {
    if (opts.surround || opts.offAxis) throw new Error("lplc2FlashOnset.cellWithOnset: the population's cell has no surround and no off-axis term");
    const r = L.cellFromMaps(w.dh, w.dv, M, opts), a4 = (o) => o["+x"] + o["-x"] + o["+y"] + o["-y"], sum = (m, idx) => { let s = 0; for (const i of idx) s += m[i]; return s; };
    const s = r.D - a4(r.inhib) - a4(r.tanInhib), o = sum(w.ch, M["+x"]) + sum(w.ch, M["-x"]) + sum(w.cv, M["+y"]) + sum(w.cv, M["-y"]), t = s + g * o;
    return { R: t > 0 ? t * t : 0, R0: r.R };
}
/** Frames through the layer and the counted cells: { trace, trace0 (g = 0), counted }. `frameOf(k)` is a W x W frame, `cellOf` each cell's { M, opts }. */
export function runOnset(n, frameOf, cells, { g, cellOf, W = P.POP.frame } = {}) {
    if (!(Number.isFinite(g) && g >= 0)) throw new Error(`lplc2FlashOnset.runOnset: g is a finite number at least 0, got ${g}`);
    const layer = createOnsetLayer({ w: W, h: W, params: { step: P.POP.step } }), use = cells.filter((c) => c.counted), own = use.map((c) => cellOf(c)), trace = [], trace0 = [];
    for (let k = 0; k < n; k++) {
        const r = layer.step(frameOf(k)); let A = 0, B = 0;
        if (r) for (let i = 0; i < use.length; i++) { const c = use[i], a = P.windowOf(r.dh, r.dv, c.x, c.y, W), b = P.windowOf(r.ch, r.cv, c.x, c.y, W), q = cellWithOnset({ dh: a.dh, dv: a.dv, ch: b.dh, cv: b.dv }, own[i].M, own[i].opts, g); A += q.R; B += q.R0; }
        trace.push(A); trace0.push(B);
    }
    return { trace, trace0, counted: use.length };
}
/** Klapoetke et al. 2017's luminance-matched darkening: a still disc of D degrees at ((D^2 - d^2) Ibg + d^2 Ifg) / D^2 with Ibg 0.5 and Ifg 0, for the loom's diameter d (at most D). */
export function darkeningFrame(d, { D = ONSET.D, W = P.POP.frame } = {}) {
    if (!(d >= 0)) throw new Error(`lplc2FlashOnset.darkeningFrame: a diameter in degrees, got ${d}`);
    const f = P.discFrame(D, W), q = Math.min(d, D), dim = (q * q) / (D * D); for (let i = 0; i < f.data.length; i++) f.data[i] = 0.5 - (0.5 - f.data[i]) * dim;
    return f;
}

// ---- the readings ----
const six = (xs, who) => { if (!Array.isArray(xs) || xs.length !== P.POPON122.sizes.length || !xs.every(Number.isFinite)) throw new Error(`lplc2FlashOnset.${who}: one share (mV) at each of S3B's sizes`); return xs; };
/** Reading 1: the shares against the fly's, size by size. */
export function readS3b(model, fly, g = ONSET) {
    const m = six(model, "readS3b"), f = six(fly, "readS3b"), near = m.filter((x, i) => Math.abs(x - f[i]) <= g.near + 1e-12).length, most = Math.max(...m);
    return { word: near >= g.sizesNear ? "AS THE FLY'S" : most >= g.answers - 1e-12 ? "IT ANSWERS, BUT NOT AS THE FLY'S" : "STILL BLIND", near, most };
}
const ratios = (rows, who) => { if (!Array.isArray(rows) || rows.length !== ONSET.rvs.length || !rows.every((r) => r.loom > 0 && r.other >= 0)) throw new Error(`lplc2FlashOnset.${who}: { loom, other }, L's two peaks, at every r/v`); return rows.map((r) => r.other / r.loom); };
/** Reading 2: L's peak on the darkening over its peak on the same loom, at every r/v. */
export function readDarkening(rows, g = ONSET) { const q = ratios(rows, "readDarkening"), worst = Math.max(...q); return { word: worst <= g.silent + 1e-12 ? "SILENT" : "IT ANSWERS A DARKENING THE FLY'S LPLC2 DOES NOT", worst, ratios: q }; }
/** Reading 3: how far each loom's Giant Fiber peak time moves (s). */
export function readLooms(withG, without, g = ONSET) {
    if (![withG, without].every((t) => Array.isArray(t) && t.length === g.rvs.length && t.every(Number.isFinite))) throw new Error("lplc2FlashOnset.readLooms: a peak time at every r/v, twice");
    const by = withG.map((t, i) => t - without[i]), worst = Math.max(...by.map(Math.abs)); return { word: worst <= g.moves + 1e-9 ? "THEY HOLD" : "THEY MOVE", worst, by };
}
/** SUPPORTED only on the three together. */
export const verdict = (a, b, c) => (a === "AS THE FLY'S" && b === "SILENT" && c === "THEY HOLD" ? "SUPPORTED" : "NOT SUPPORTED");
