// WebGLEngine/brain/lplc2Sudden.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is brain/FLY_LPLC2_SUDDEN_2026-12-23.md, the gate brain/lplc2Sudden-selfcheck.mjs)
//
// A TERM FOR A SUDDEN DARKENING THAT LEVELS OFF WITH SIZE, OFF UNLESS ASKED FOR. The strongest optic-lobe input to LC4 and LPLC2 is T2, a cell that answers a small flash without motion; the model has nothing
// for it. Here each pixel's darkening, as the model's own 0.25 s high-pass filter holds it, counts above a threshold, and the area that counts is levelled off: in each cell (CELL) or over the whole field (POOL).
// Fitted to the Giant Fiber's own figure (S3B), so it can show that such a term is possible and not that the fly has it. Nothing here changes the shared model, its pages or the population.
// Pure: no file, no clock, no random number.
"use strict";
import * as FE from "./flyEmdLplc2Gf.mjs";
import * as GF from "./flyGfLoomModel.mjs";
import * as P from "./lplc2Population.mjs";

/** The registered numbers. field: a cell's radius (degrees); threshold: the share of a full step that must be held; near and sizesNear, silent, moves: the readings' lines; speed, from, to: the slow loom (degrees of edge a second, degrees). */
export const SUDDEN = Object.freeze({ field: 30, threshold: 0.25, full: 0.5, near: 0.5, sizesNear: 5, silent: 0.1, moves: 0.005, speed: 10, from: 5, to: 60, rvs: Object.freeze([0.01, 0.02, 0.04, 0.08]), scaleRv: 0.04, forms: Object.freeze(["cell", "pool"]), nMin: 1, nMax: 6, kMax: 80 });

/** step(frame) -> q, a value 0 to 1 at each pixel: how far the held darkening (the shared model's high-pass filter, as a share of a step from background to black) is over the threshold. 0 on the first frame. */
export function createSuddenLayer({ w, h, step = P.POP.step, tauHP = FE.PARAMS.tauHP, threshold = SUDDEN.threshold } = {}) {
    const n = w * h, a = tauHP / (tauHP + step), hp = new Float64Array(n), prev = new Float64Array(n), q = new Float64Array(n); let started = false;
    return { step(frame) {
        if (frame.w !== w || frame.h !== h) throw new Error(`lplc2Sudden.step: the frame is ${frame.w} x ${frame.h}, the layer ${w} x ${h}`);
        if (!started) { prev.set(frame.data); started = true; return q; }
        for (let i = 0; i < n; i++) { const x = frame.data[i]; hp[i] = a * (hp[i] + x - prev[i]); prev[i] = x; const p = -hp[i] / SUDDEN.full - threshold; q[i] = p > 0 ? p / (1 - threshold) : 0; }
        return q;
    } };
}
/** The pixels within `field` degrees of each counted cell, and of any of them: { cells: [Int32Array], pool: Int32Array } on a W x W frame. A field that leaves the frame is refused. */
export function fieldsOf(cells, { W = P.POP.frame, field = SUDDEN.field } = {}) {
    const c0 = (W - 1) / 2, any = new Set(), out = [];
    for (const c of cells.filter((q) => q.counted)) {
        const cx = c.x + c0, cy = c.y + c0, own = []; if (cx - field < 0 || cy - field < 0 || cx + field > W - 1 || cy + field > W - 1) throw new Error(`lplc2Sudden.fieldsOf: the field of cell ${c.bodyId} leaves the frame`);
        for (let y = Math.ceil(cy - field); y <= cy + field; y++) for (let x = Math.ceil(cx - field); x <= cx + field; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= field * field) { own.push(y * W + x); any.add(y * W + x); }
        out.push(Int32Array.from(own));
    }
    if (!out.length) throw new Error("lplc2Sudden.fieldsOf: no counted cell");
    return { cells: out, pool: Int32Array.from([...any].sort((a, b) => a - b)) };
}
/** Frames -> the area of q (square degrees) in each cell's field and in the whole one: [{ cells: [..], pool }], one a frame. */
export function areasOf(n, frameOf, fields, { W = P.POP.frame } = {}) {
    const layer = createSuddenLayer({ w: W, h: W }), sum = (q, idx) => { let s = 0; for (const i of idx) s += q[i]; return s; }, out = [];
    for (let k = 0; k < n; k++) { const q = layer.step(frameOf(k)), pool = sum(q, fields.pool); out.push({ pool, cells: fields.cells.map((f) => (pool > 0 ? sum(q, f) : 0)) }); }
    return out;
}
/** H: how far the response has levelled off for an area, taken as the diameter of a disc of that area. */
export const level = (area, K, n) => { if (!(area > 0)) return 0; const d = 2 * Math.sqrt(area / Math.PI); return 1 / (1 + (K / d) ** n); };
/** The term N, a value 0 to 1 a frame. */
export function termOf(areas, form, K, n) {
    if (!SUDDEN.forms.includes(form)) throw new Error(`lplc2Sudden.termOf: the form is cell or pool, got ${JSON.stringify(form)}`);
    if (!(K > 0 && n > 0)) throw new Error(`lplc2Sudden.termOf: K and n are above 0, got ${K} and ${n}`);
    return areas.map((a) => (form === "pool" ? level(a.pool, K, n) : a.cells.reduce((s, x) => s + level(x, K, n), 0) / a.cells.length));
}
/** The s at which max(s M + A N) is C2 (Part 44's rule on the sum), or null when A N alone is there already. */
export function scaleFor(M, N, A, C2 = GF.CONSTANTS.C2) {
    const top = (s) => M.reduce((m, x, k) => Math.max(m, s * x + A * N[k]), 0); if (!(top(0) < C2)) return null;
    let lo = 0, hi = C2 / Math.max(...M); for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (top(mid) < C2) lo = mid; else hi = mid; }
    return hi;
}
/** L = s M + A N, frame by frame. */
export const sumOf = (M, N, s, A) => { if (M.length !== N.length) throw new Error(`lplc2Sudden.sumOf: ${M.length} frames of M, ${N.length} of N`); return M.map((x, k) => s * x + A * N[k]); };

/** The least of f on [lo, hi] by golden section: { x, y }. */
function least(f, lo, hi, steps = 40) {
    const g = (Math.sqrt(5) - 1) / 2; let a = lo, b = hi, c = b - g * (b - a), d = a + g * (b - a), fc = f(c), fd = f(d);
    for (let i = 0; i < steps; i++) if (fc < fd) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = f(c); } else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = f(d); }
    const x = (a + b) / 2; return { x, y: f(x) };
}
/**
 * K, n and A by least squares on the fly's shares: `shareOf(i, N, A)` the model's share (mV) at size i with the term N at A, `areas[i]` size i's areas. A grid over K (whole degrees) and n (halves), A by golden section
 * at each, then K and n refined about the best. Returns { K, n, A, rss, shares }.
 */
export function fitLevel(areas, fly, shareOf, form, g = SUDDEN) {
    const at = (K, n) => { const N = areas.map((a) => termOf(a, form, K, n)), r = least((A) => N.reduce((s, x, i) => s + (shareOf(i, x, A) - fly[i]) ** 2, 0), 0, 10, 24); return { K, n, A: r.x, rss: r.y }; };
    let best = null; const see = (K, n) => { if (K > 0 && K <= g.kMax && n >= g.nMin && n <= g.nMax) { const r = at(K, n); if (!best || r.rss < best.rss) best = r; } };
    for (let n = g.nMin; n <= g.nMax; n += 1) for (let K = 4; K <= g.kMax; K += 4) see(K, n);
    for (const [dk, dn] of [[2, 0.5], [1, 0.25], [0.5, 0.125], [0.25, 0.0625]]) for (let turn = 0; turn < 3; turn++) { const { K, n } = best; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) if (i || j) see(K + i * dk, n + j * dn); }
    return { ...best, shares: areas.map((a, i) => shareOf(i, termOf(a, form, best.K, best.n), best.A)) };
}

/** The slow loom: held POP.preS at `from`, then the edge at `speed` degrees a second to `to`, then held POP.postS. { n, theta(k), t(k) }, t null (no contact time). */
export function slowTimeline({ speed = SUDDEN.speed, from = SUDDEN.from, to = SUDDEN.to, step = P.POP.step } = {}) {
    const pre = Math.round(P.POP.preS / step), move = Math.round((to - from) / (2 * speed * step)), post = Math.round(P.POP.postS / step);
    return { n: pre + move + post, pre, move, post, theta: (k) => (k < pre ? from : Math.min(to, from + 2 * speed * step * (k - pre + 1))), t: () => null };
}

// ---- the readings ----
/** Reading 1's count: sizes whose share is within `near` mV of the fly's. */
export const sizesNear = (model, fly, g = SUDDEN) => { if (model.length !== fly.length || !model.every(Number.isFinite)) throw new Error("lplc2Sudden.sizesNear: one share (mV) a size"); return model.filter((x, i) => Math.abs(x - fly[i]) <= g.near + 1e-12).length; };
/** The round's answer for a form (section 2): `near` sizes near, the darkening's peak over the loom's, and the looms' moves (s). */
export function readForm({ near, ratio, moves }, g = SUDDEN) {
    if (!Number.isInteger(near) || !(ratio >= 0) || !Array.isArray(moves) || moves.length !== g.rvs.length || !moves.every(Number.isFinite)) throw new Error("lplc2Sudden.readForm: a count, a ratio and a move at every r/v");
    const size = near >= g.sizesNear, silent = ratio <= g.silent + 1e-12, hold = Math.max(...moves.map(Math.abs)) <= g.moves + 1e-9, failed = [size ? null : "the fit is not the fly's size curve", silent ? null : "it answers the slow darkening", hold ? null : "the looms move"].filter(Boolean);
    return { word: failed.length ? "NOT POSSIBLE" : "POSSIBLE", failed, size, silent, hold };
}
