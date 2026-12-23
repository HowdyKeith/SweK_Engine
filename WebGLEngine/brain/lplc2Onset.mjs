// WebGLEngine/brain/lplc2Onset.mjs -- UNNUMBERED (the version is chosen at ship time); GATED by brain/lplc2Onset-selfcheck.mjs; the round is brain/FLY_RETINOTOPY_RF_WIP.md, Part 151 (registered first)
//
// A RESPONSE TO THINGS THAT APPEAR, for the per-cell LPLC2 population (brain/lplc2Population.mjs), which reads motion and so gives nothing to a disc that pops on and holds.
// Layer 1's flicker map q (flyEmdLplc2Gf, `keepFlicker`: what a half-detector would give if both its inputs saw one pixel) enters in one of two forms, each with one free constant g:
//   edge   the motion maps get g (q here - q at the next pixel) before the cell reads them: excitation from one place less inhibition from the next, as T4 and T5 answer a bar flashed in place
//          (Gruntman et al. 2018, 2019). Nothing else in the cell changes.
//   area   each of the cell's four sub-fields gets g times q summed over it, with no inhibition: a plain response to darkening or brightening anywhere in the sub-field.
// g is fitted to Klapoetke et al. 2017's Extended Data Figure 4h (brain/klapoetke2017FigED4.json): calcium in single LPLC2 axons while a disc that has just appeared is held, as a per cent of the
// same cell's answer to a growing disc. Ache et al. 2019's Figure S3B is the held-out test.
//
// THE CELLS ARE THE POPULATION'S OWN, EVALUATED FASTER. lplc2Subunits.cellFromMaps walks every pixel of a cell's window with several square roots each; here a frame's per-pixel terms are computed once
// and every cell only adds up the pixels it owns, in cellFromMaps' order, so the sums are the same numbers bit for bit (gated on made-up maps, and on a committed run before anything is written).
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as FE from "./flyEmdLplc2Gf.mjs";
import * as P from "./lplc2Population.mjs";
import * as GF from "./flyGfLoomModel.mjs";

const N = P.POP.window, W2 = (N - 1) / 2, RADIUS = Float64Array.from({ length: N * N }, (_, i) => Math.hypot((i % N) - W2, Math.floor(i / N) - W2)), ARMS = ["+x", "-x", "+y", "-y"], mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;

/** The registered round: the circles' sizes, the timing of each stimulus, the calcium's constants and their band, the readings' lines. */
export const ONSET151 = Object.freeze({
    forms: Object.freeze(["edge", "area"]), sizes: Object.freeze([5, 20, 40, 60]), holdS: 2, afterS: 1, edgeSpeed: 10,
    band: Object.freeze([
        Object.freeze({ name: "as registered", tau: 1.87, rise: 0, floor: false }), Object.freeze({ name: "decay 1.323 s", tau: 1.323, rise: 0, floor: false }), Object.freeze({ name: "decay 2.234 s", tau: 2.234, rise: 0, floor: false }),
        Object.freeze({ name: "rise 0.2 s", tau: 1.87, rise: 0.2, floor: false }), Object.freeze({ name: "the 60 degree circle taken off all four", tau: 1.87, rise: 0, floor: true })]),
    tol: 1e-4, rounds: 50, fits: 1, big: Object.freeze([20, 30, 60, 90]), low: 0.5, high: 1.5, miss: 0.5, bar: 7.5, timingS: 0.001,
});
/** Klapoetke's stimuli on a 50 % background, dark 0, bright 1: the growing disc every percentage is of, the four whose first size is a circle of panel h, and the five no cell answered (their names in the figure's file). */
export const STIMULI151 = Object.freeze({
    grow: { from: 5, to: 60, lum: 0 }, "5 to 20": { from: 5, to: 20, lum: 0 }, "20 to 40": { from: 20, to: 40, lum: 0 }, "40 to 60": { from: 40, to: 60, lum: 0 }, "60 to 80": { from: 60, to: 80, lum: 0 },
    b: { from: 60, to: 5, lum: 0, fly: "b contracting dark disc" }, d: { from: 60, to: 5, lum: 1, fly: "d contracting bright disc" }, e: { from: 5, to: 60, matched: 60, fly: "e darkening disc" },
    g: { from: 60, to: 5, lum: 0, ring: 5, fly: "g contracting dark ring" }, i: { from: 60, to: 5, lum: 1, ring: 5, fly: "i contracting bright ring" },
});
export const STEPS151 = Object.freeze(["5 to 20", "20 to 40", "40 to 60", "60 to 80"]);
export const SILENT151 = Object.freeze(["b", "d", "e", "g", "i"]);

const cover = (theta, W) => P.discFrame(theta, W).data.map((v) => 1 - 2 * v);   // how much of each pixel the disc covers, 0 to 1, by the population's own drawing
/**
 * One stimulus centred on a W x W frame: frame 0 uniform, then the shape held 2 s, then its edge moving at 10 degrees/s, then 1 s more. `matched`: a disc of that size that stays and darkens as much as the
 * growing disc does (Klapoetke's luminance-matched control). `ring`: a ring that wide, its outer edge the size given (a disc once the inside has closed); the paper gives no width, and its drawing of the ring measures 4.9 degrees against the 60 degree circle beside it. Returns { n, hold, move (each [first, past the last]), last (the motion's last frame), size, frame }.
 */
export function stimulus151(name, { W = N, step = P.POP.step, holdS = ONSET151.holdS, afterS = ONSET151.afterS } = {}) {
    const s = STIMULI151[name]; if (!s) throw new Error(`lplc2Onset.stimulus151: no stimulus named ${JSON.stringify(name)} (${Object.keys(STIMULI151).join(", ")})`);
    const rate = 2 * ONSET151.edgeSpeed, hold = Math.round(holdS / step), move = Math.round(Math.abs(s.to - s.from) / rate / step), after = Math.round(afterS / step), dir = Math.sign(s.to - s.from);
    const size = (k) => { const j = k - hold; return k < 1 ? 0 : j <= 0 ? s.from : j >= move ? s.to : s.from + dir * rate * j * step; };
    const still = s.matched ? cover(s.matched, W) : null; let at = null, kept = null;
    const frame = (k) => {
        const d = size(k); if (d === at) return kept;
        const f = FE.blank(W, W, 0.5); at = d; kept = f; if (d === 0) return f;
        const c = still || cover(d, W), hole = s.ring && d > 2 * s.ring ? cover(d - 2 * s.ring, W) : null, lum = s.matched ? 0.5 * (1 - (d * d) / (s.matched * s.matched)) : s.lum;
        for (let i = 0; i < c.length; i++) { const v = hole ? c[i] - hole[i] : c[i]; if (v) f.data[i] = 0.5 + (lum - 0.5) * v; }
        return f;
    };
    return { name, n: 1 + hold + move + after, hold: [1, 1 + hold], move: [1 + hold, 1 + hold + move + after], last: hold + move, size, frame };
}

/** Layer 1 as the population runs it, with the flicker map. */
export const layer151 = (W) => FE.createModel({ w: W, h: W, units: [{ x: W / 2, y: W / 2 }], params: { step: P.POP.step }, keepMaps: true, keepFlicker: true });

/** A cell ({ M, opts }, the population's cos^2 cell with Part 24's inhibitions paired at the centre) at whole degrees (cx, cy) of a W frame, as one byte a pixel of its window: bits 0 to 3 its sub-fields, 4 to 7 their territories. */
export function compile151({ M, opts }, cx, cy, W) {
    const px0 = cx + (W - 1) / 2 - W2, py0 = cy + (W - 1) / 2 - W2, own = new Uint8Array(N * N);
    if (!Number.isInteger(px0) || !Number.isInteger(py0) || px0 < 0 || py0 < 0 || px0 + N > W || py0 + N > W) throw new Error(`lplc2Onset.compile151: the window at (${cx}, ${cy}) is not inside the ${W} frame on whole pixels`);
    if (opts.tuning !== "cos2" || !opts.lpi || !opts.tangential || opts.tangential.pairing !== "centre" || opts.tangential.territories !== opts.lpi.territories || opts.surround || opts.offAxis) throw new Error("lplc2Onset.compile151: only the population's cell (cos2, lpi, tangential paired at the centre, one set of territories)");
    ARMS.forEach((a, b) => { for (const [list, bit] of [[M[a], 1 << b], [opts.lpi.territories[a], 16 << b]]) { let last = -1; for (const i of list) { if (i <= last) throw new Error("lplc2Onset.compile151: a pixel list out of order (the sums would not be cellFromMaps')"); last = i; own[i] |= bit; } } });
    return { px0, py0, own, lpi: opts.lpi.weight, tan: opts.tangential.weight };
}
/** The counted cells of a placement, compiled: where the population put them, or `centred` (each with the stimulus centred on itself). */
export const cellsOf151 = (cells, cellOf, W, { centred = false } = {}) => cells.filter((c) => c.counted).map((c) => compile151(cellOf(c), centred ? 0 : c.x, centred ? 0 : c.y, W));

/**
 * One frame's maps as every cell reads them: the motion maps with the form's part added, each pixel's cos^2 readings along x and y, and the maps paired at the pixel's centre with their size (Part 38). `lo`, `hi`: the
 * stretch of each row that holds anything. `room` is an earlier result whose arrays are used again.
 */
export function prepare151({ dh, dv, q }, W, { form = null, g = 0 } = {}, room = null) {
    if (form !== null && !ONSET151.forms.includes(form)) throw new Error(`lplc2Onset.prepare151: the form is ${ONSET151.forms.join(", ")} or null, got ${JSON.stringify(form)}`);
    if (!(Number.isFinite(g) && g >= 0)) throw new Error(`lplc2Onset.prepare151: g is a finite number at least 0, got ${g}`);
    const n = W * W, m = room || { dh: new Float64Array(n), dv: new Float64Array(n), ax: new Float64Array(n), ay: new Float64Array(n), th: new Float64Array(n), tv: new Float64Array(n), mt: new Float64Array(n), lo: new Int32Array(W), hi: new Int32Array(W) };
    const lo = new Int32Array(W).fill(W), hi = new Int32Array(W).fill(-1), edge = form === "edge" && g > 0, area = form === "area" && g > 0;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x; let a = dh[i], b = dv[i];
        if (edge) { if (x < W - 1) a += g * (q[i] - q[i + 1]); if (y < W - 1) b += g * (q[i] - q[i + W]); }
        m.dh[i] = a; m.dv[i] = b;
        if (a !== 0 || b !== 0 || (area && q[i] !== 0)) { if (x < lo[y]) lo[y] = x; hi[y] = x; }
    }
    for (let y = 0; y < W; y++) {   // the centre pairing reaches one pixel to the right of and one row below anything
        const l = Math.min(lo[y], y ? lo[y - 1] : W), h = Math.max(hi[y] < 0 ? -1 : Math.min(W - 1, hi[y] + 1), y ? hi[y - 1] : -1); m.lo[y] = l; m.hi[y] = h;
        for (let x = l; x <= h; x++) {
            const i = y * W + x, a = m.dh[i], b = m.dv[i];
            if (a !== 0 || b !== 0) { m.ax[i] = (a * Math.abs(a)) / Math.hypot(a, b); m.ay[i] = (b * Math.abs(b)) / Math.hypot(b, a); } else { m.ax[i] = 0; m.ay[i] = 0; }
            const u = ((x > 0 ? m.dh[i - 1] : 0) + a) / 2, v = ((y > 0 ? m.dv[i - W] : 0) + b) / 2; m.th[i] = u; m.tv[i] = v; m.mt[i] = u !== 0 || v !== 0 ? Math.hypot(u, v) : 0;
        }
    }
    m.q = area ? q : null; m.g = g; return m;
}
/** A compiled cell's sum on a prepared frame, before it is rectified and squared: cellFromMaps' `s` (its own order of addition), plus the area form's g times q over the four sub-fields. */
export function sum151(c, m, W) {
    const { own, px0, py0 } = c, { dh, dv, ax, ay, th, tv, mt, q } = m, d = [0, 0, 0, 0], inh = [0, 0, 0, 0], tan = [0, 0, 0, 0]; let Q = 0;
    for (let wy = 0; wy < N; wy++) {
        const gy = py0 + wy, from = Math.max(m.lo[gy], px0), to = Math.min(m.hi[gy], px0 + N - 1), row = gy * W, back = wy * N - px0, y = wy - W2;
        for (let gx = from; gx <= to; gx++) {
            const k = own[back + gx]; if (k === 0) continue;
            const i = row + gx, vx = ax[i], vy = ay[i];
            if (k & 1) d[0] += vx; if (k & 2) d[1] += vx; if (k & 4) d[2] += vy; if (k & 8) d[3] += vy;
            if (q !== null && k & 15) Q += q[i] * ((k & 1) + ((k >> 1) & 1) + ((k >> 2) & 1) + ((k >> 3) & 1));
            if (k < 16) continue;
            if (k & 16 && vx < 0) inh[0] -= vx; if (k & 32 && vx > 0) inh[1] += vx; if (k & 64 && vy < 0) inh[2] -= vy; if (k & 128 && vy > 0) inh[3] += vy;
            const wx = gx - px0; let u = th[i], v = tv[i], s = mt[i];
            if (wx === 0 || wy === 0) { if (wx === 0) u = dh[i] / 2; if (wy === 0) v = dv[i] / 2; s = Math.hypot(u, v); }   // the cell's window ends here: nothing before its first column or row, as in the single cell's frame
            if (s > 0) { const x = wx - W2, ct = (v * x - u * y) / RADIUS[wy * N + wx], t = (ct * ct) / s; if (k & 16) tan[0] += t; if (k & 32) tan[1] += t; if (k & 64) tan[2] += t; if (k & 128) tan[3] += t; }
        }
    }
    const L = c.lpi, T = c.tan, s = d[0] + -d[1] + d[2] + -d[3] - (L * inh[0] + L * inh[1] + L * inh[2] + L * inh[3]) - (T * tan[0] + T * tan[1] + T * tan[2] + T * tan[3]);
    return q !== null ? s + m.g * Q : s;
}
const out151 = (s) => (s > 0 ? s * s : 0);

/** A disc's course over the population (a timeline as runLoom's: n, theta(k)): for each variant ({ form, g }) the cells' outputs added up, per frame. With { form: null } this is runLoom's trace. */
export function population151(tl, cells, variants, { W = P.POP.frame, model = layer151(W), frameOf = (k) => P.discFrame(tl.theta(k), W) } = {}) {
    const traces = variants.map(() => []), room = variants.map(() => null); let at = null, f = null;
    for (let k = 0; k < tl.n; k++) {
        const th = tl.theta(k); if (th !== at) { at = th; f = frameOf(k); }
        const r = model.step(f);
        variants.forEach((v, j) => { let sum = 0; if (r.maps) { const m = room[j] = prepare151(r.maps, W, v, room[j]); for (const c of cells) sum += out151(sum151(c, m, W)); } traces[j].push(sum); });
    }
    return traces;
}

/** One frame of the calcium: the output (after an optional rise) added, the rest decayed. `st` { y, c }. */
export function calcium151(st, r, { tau, rise }, dt = P.POP.step) { st.y = rise > 0 ? st.y + (r - st.y) * (1 - Math.exp(-dt / rise)) : r; st.c = st.c * Math.exp(-dt / tau) + st.y * dt; return st.c; }
/**
 * One centred stimulus: for each variant ({ form, g, calcium: [members of the band] }) and each of its members, every cell's largest calcium while the shape is held, its largest from the motion's start on, and
 * its calcium at the motion's last frame. `upTo` "hold" stops at the end of the hold (the other two are then 0). Returns [variant][member] { hold, move, end }.
 */
export function centred151(stim, cells, variants, { W = N, upTo = null, model = layer151(W) } = {}) {
    const out = variants.map((v) => v.calcium.map(() => ({ hold: new Float64Array(cells.length), move: new Float64Array(cells.length), end: new Float64Array(cells.length) }))), room = variants.map(() => null);
    const st = variants.map((v) => v.calcium.map(() => cells.map(() => ({ y: 0, c: 0 })))), n = upTo === "hold" ? stim.hold[1] : stim.n;
    for (let k = 0; k < n; k++) {
        const r = model.step(stim.frame(k)); if (!r.maps) continue;
        variants.forEach((v, j) => {
            const m = room[j] = prepare151(r.maps, W, v, room[j]);
            cells.forEach((c, i) => { const x = out151(sum151(c, m, W)); v.calcium.forEach((b, q) => { const ca = calcium151(st[j][q][i], x, b), o = out[j][q], w = k < stim.hold[1] ? o.hold : o.move; if (ca > w[i]) w[i] = ca; if (k === stim.last) o.end[i] = ca; }); });
        });
    }
    return out;
}
/** Each cell's peak as a per cent of its own peak to the growing disc, averaged over the cells; a cell that does not answer the growing disc at all has no percentage and is left out. */
export function percent151(peaks, grow) {
    let s = 0, n = 0; for (let i = 0; i < grow.length; i++) if (grow[i] > 0) { s += (100 * peaks[i]) / grow[i]; n++; }
    if (!n) throw new Error("lplc2Onset.percent151: no cell answers the growing disc"); return s / n;
}
/** The circles a member of the band is fitted to: the figure's, less the 60 degree one where the member takes it off. */
export const circles151 = (fly, b) => { if (fly.sizesDeg.join() !== ONSET151.sizes.join()) throw new Error("lplc2Onset.circles151: the figure's sizes are not the registered ones"); return fly.staticPct.map((x) => x - (b.floor ? fly.staticPct[3] : 0)); };
/** With the static peaks `m` (per cent, at g = 1) and the circles `f`: the g whose g^2 m is nearest f by least squares (0 when none helps). */
export function gain151(m, f) { const a = m.reduce((s, x, i) => s + x * f[i], 0), b = m.reduce((s, x) => s + x * x, 0); return a > 0 && b > 0 ? Math.sqrt(a / b) : 0; }
/**
 * THE FIT, for every member of the band given: the held discs at g = 1 (their peaks go as g^2), then the growing disc at each member's g and g again from it, until g moves by less than 1 part in 10,000.
 * (A held disc's rim leaves a motion of at most 0.7 beside a flicker of 7,700, so g^2 is not quite exact: the readings take the circles from a run at the fitted g, cells151, never from `model`.)
 * Returns [{ name, g, rounds, model (the four circles by the closed form), circles }].
 */
export function fit151(form, cells, fly, { band = ONSET151.band, run = centred151, stimulus = stimulus151 } = {}) {
    const unit = STEPS151.map((s) => run(stimulus(s), cells, [{ form, g: 1, calcium: band }], { upTo: "hold" })[0].map((o) => o.hold)), res = band.map((b) => ({ name: b.name, g: 0, rounds: 0, done: false, circles: circles151(fly, b) }));
    for (let r = 0; r < ONSET151.rounds && res.some((x) => !x.done); r++) {
        const live = res.map((x, j) => [x, j]).filter(([x]) => !x.done), grow = run(stimulus("grow"), cells, live.map(([x, j]) => ({ form, g: x.g, calcium: [band[j]] })));
        live.forEach(([x, j], q) => { const at1 = unit.map((u) => percent151(u[j], grow[q][0].move)), g = gain151(at1, x.circles); x.rounds++; x.done = Math.abs(g - x.g) <= ONSET151.tol * g; x.g = g; x.model = at1.map((v) => g * g * v); });
    }
    if (res.some((x) => !x.done)) throw new Error(`lplc2Onset.fit151: ${form} did not settle in ${ONSET151.rounds} rounds`);
    return res.map(({ done, ...x }) => x);
}
/** Everything Klapoetke's cells were asked, at one g: the circles, the four expansions' ends and the five silent stimuli, each a per cent of the growing disc (run with the same g). */
export function cells151(form, g, cells, b, { run = centred151, stimulus = stimulus151 } = {}) {
    const v = [{ form, g, calcium: [b] }], one = (name) => run(stimulus(name), cells, v)[0][0], grow = one("grow").move, steps = STEPS151.map(one);
    return { grow: Array.from(grow), noAnswer: grow.filter((x) => !(x > 0)).length, circles: steps.map((o) => percent151(o.hold, grow)), ends: steps.map((o) => percent151(o.end, grow)), silent: Object.fromEntries(SILENT151.map((s) => [s, percent151(one(s).move, grow)])) };
}

/** The Giant Fiber's LPLC2 shares on Part 122's popped discs, in every form of the coupling, with the scale (Part 44's rule) and Part 121's gains set on this population's own r/v 40 ms loom. */
export function shares151(popped, trace40, { fit, sv, delay = P.DELAY59 }) {
    const scale = P.gfScale(Math.max(...trace40)), gain = P.pvlpGain110(trace40, scale);
    return { scale, gain: { b: gain.b, a: gain.a }, rows: P.POPON122.sizes.map((deg, i) => P.popOnShares122(deg, popped[i], scale, { b: gain.b, a: gain.a, lc4Of: P.sigmoidLc4Of96(P.popOnStimulus(deg), fit, sv), delay })) };
}
/** The default coupling's shares alone (mV). */
export const base151 = (s) => s.rows.map((r) => r.base.share);
/** The Giant Fiber's peak times (s) on the four looms through the default coupling (Part 97's). */
export function times151(looms, { fit, sv, delay = P.DELAY59 }) {
    const scale = P.gfScale(Math.max(...looms[P.POP.rvs.indexOf(0.04)]));
    return P.POP.rvs.map((rv, i) => P.gfWithPopulation(rv, looms[i], scale, { delay, lc4Of: P.sigmoidLc4Of96(GF.loomStimulus(rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 }), fit, sv) }).peak.t);
}
const rms = (a, b) => Math.sqrt(mean(a.map((x, i) => (x - b[i]) ** 2)));
/**
 * READING 4's g: the one whose six BASE shares are nearest the fly's by least squares, searched on three nested grids of 25 about `near` (32 times below to 32 above, then between the best one's neighbours, twice).
 * `trace40At(gs)` gives (or promises) the r/v 40 ms trace at each g; the popped discs' traces go as g^2 from `unit` (theirs at g = 1). Returns { g, miss (mV, root-mean-square), shares, trace40 }.
 */
export async function ask151(near, unit, trace40At, flyShares, K) {
    if (!(near > 0)) throw new Error("lplc2Onset.ask151: a g above 0 to search about");
    let lo = near / 32, hi = near * 32, best = null;
    for (let pass = 0; pass < 3; pass++) {
        const gs = Array.from({ length: 25 }, (_, i) => lo * (hi / lo) ** (i / 24)), t40 = await trace40At(gs);
        const rows = gs.map((g, i) => { const shares = base151(shares151(unit.map((t) => t.map((x) => g * g * x)), t40[i], K)); return { g, shares, miss: rms(shares, flyShares), trace40: t40[i] }; });
        let k = 0; rows.forEach((r, i) => { if (r.miss < rows[k].miss) k = i; }); best = rows[k]; lo = gs[Math.max(0, k - 1)]; hi = gs[Math.min(24, k + 1)];
    }
    return best;
}

// ---- the readings, in the registration's words
/** Reading 1: a form's miss over the four circles, and its word. */
export function readFit151(model, circles) { const miss = rms(model, circles); return { miss, word: miss <= ONSET151.fits + 1e-12 ? "FITS" : "DOES NOT FIT" }; }
/** The form carried forward: the smaller miss (edge if they tie). */
export const better151 = (misses) => (misses.edge <= misses.area ? "edge" : "area");
/** Reading 2: the silent stimuli above the fly's highest cell; one that is above it with no response at all (`without`) is set aside. */
export function readSilence151(silent, without, fly) {
    const top = (s) => { const c = fly.peakOfTenCells[STIMULI151[s].fly]; if (!c) throw new Error(`lplc2Onset.readSilence151: the figure has no ${STIMULI151[s].fly}`); return c.highestPct; };
    const aside = SILENT151.filter((s) => without[s] > top(s)), lost = SILENT151.filter((s) => !aside.includes(s) && silent[s] > top(s));
    return { word: lost.length ? "SILENCE LOST" : "SILENCE KEPT", lost, aside };
}
const big = (shares) => mean(ONSET151.big.map((d) => shares[P.POPON122.sizes.indexOf(d)]));
/** Reading 3: the mean share over 20, 30, 60 and 90 degrees against the fly's. */
export function readShare151(shares, flyShares) { const ratio = big(shares) / big(flyShares); return { ratio, word: ratio < ONSET151.low ? "TOO SMALL" : ratio > ONSET151.high ? "TOO LARGE" : "THE FLY'S SIZE" }; }
/** Reading 4: what is left of S3B at its own best g, else how far above the fly's circles that g puts the cells. */
export function readAsk151(miss, implied, circles) {
    const above = Math.max(...implied.map((x, i) => x - circles[i]));
    return { above, word: miss > ONSET151.miss ? "NO SIZE OF IT MAKES S3B'S SHARES" : above > ONSET151.bar ? "THE TWO MEASUREMENTS CANNOT BOTH HOLD" : "THEY CAN BOTH HOLD" };
}
/** Reading 5: the four peak times' mean miss against the fly's, with the response and without. */
export function readTiming151(times, without, flyTimes) { const e = (t) => mean(t.map((x, i) => Math.abs(x - flyTimes[i]))), w = e(times), o = e(without); return { miss: w, without: o, word: w <= o + ONSET151.timingS + 1e-12 ? "KEPT" : "LOST" }; }
/** A reading over the band: the registered fit's word if all five agree, else NOT SETTLED and who differs. */
export function settle151(words, band = ONSET151.band) { const odd = band.map((b, i) => [b.name, words[i]]).filter(([, w]) => w !== words[0]); return { word: odd.length ? "NOT SETTLED" : words[0], odd: odd.map(([n, w]) => `${n}: ${w}`) }; }

/** Every reading of a run (brain/lplc2OnsetRun.json) against the three figures: { forms: { form: { fits (one per member of the band) } }, better, silence, share, ask, timing }, the last four the better form's. */
export function readings151(run, { cells: fly, s3b, looms }) {
    const flyShares = s3b.points.map((q) => q.lplc2ShareMv), flyTimes = P.POP.rvs.map((rv) => looms.points.find((q) => Math.abs(q.rv - rv) < 1e-12).tPeakMs / 1000), forms = {};
    for (const form of ONSET151.forms) {
        const { members, ask } = run.forms[form]; if (members.map((m) => m.name).join() !== ONSET151.band.map((b) => b.name).join()) throw new Error("lplc2Onset.readings151: the run's band is not the registered one");
        const shares = members.map((m) => readShare151(m.shares, flyShares)), asks = members.map((m, i) => readAsk151(ask.miss, m.implied, circles151(fly, ONSET151.band[i])));
        forms[form] = { fits: members.map((m, i) => readFit151(m.cells.circles, circles151(fly, ONSET151.band[i]))), silence: readSilence151(members[0].cells.silent, run.without.silent, fly), shares, share: settle151(shares.map((x) => x.word)), asks, ask: settle151(asks.map((x) => x.word)), timing: readTiming151(members[0].times, run.without.times, flyTimes) };
    }
    const better = better151({ edge: forms.edge.fits[0].miss, area: forms.area.fits[0].miss });
    return { forms, better, silence: forms[better].silence, share: forms[better].share, ask: forms[better].ask, timing: forms[better].timing };
}
/** The run and its readings in lines. */
export function report151(run, figs) {
    const r = readings151(run, figs), n = (x, d = 2) => x.toFixed(d), list = (xs, d) => xs.map((x) => n(x, d)).join(", "), fly = figs.cells, share = figs.s3b.points.map((q) => q.lplc2ShareMv), out = [], say = (x) => out.push(x);
    say(`PART 151: ${run.counted} cells; with no response to things that appear, the four looms and the six popped discs are the committed ones frame for frame, and the peak times are Part 97's (checked before anything was written)`);
    say(`THE FLY'S CELLS, a disc held after it appears at ${ONSET151.sizes.join(", ")} degrees: ${list(fly.staticPct)} % of the growing disc's peak`);
    for (const form of ONSET151.forms) {
        const f = run.forms[form], w = r.forms[form];
        say(`${form.toUpperCase()}${form === r.better ? " (the better form)" : ""}`);
        f.members.forEach((m, i) => say(`  ${m.name}: g ${m.g.toPrecision(4)}; the circles ${list(m.cells.circles)} %, miss ${n(w.fits[i].miss)} (${w.fits[i].word}); the share ${list(m.shares)} mV, ${n(100 * w.shares[i].ratio, 0)} % of the fly's (${w.shares[i].word}); peak times ${m.times.map((t) => n(1000 * t, 1)).join(", ")} ms`));
        const m = f.members[0];
        say(`  the expansions' ends ${list(m.cells.ends, 1)} % (the fly ${list(Object.values(fly.expansionEndPct), 1)}); the silent stimuli ${SILENT151.map((s) => `${STIMULI151[s].fly.slice(2)} ${n(m.cells.silent[s])} (without ${n(run.without.silent[s])}, the fly's highest cell ${n(fly.peakOfTenCells[STIMULI151[s].fly].highestPct)})`).join("; ")}: ${w.silence.word}${w.silence.lost.length ? " (" + w.silence.lost.join(", ") + ")" : ""}${w.silence.aside.length ? "; set aside " + w.silence.aside.join(", ") : ""}`);
        say(`  S3B at its own best g ${f.ask.g.toPrecision(4)}: ${list(f.ask.shares)} mV against ${list(share)}, miss ${n(f.ask.miss)} mV; the circles it implies ${list(m.implied, 1)} %, at most ${n(w.asks[0].above, 1)} above the fly's (${w.asks[0].word})`);
        say(`  the loom's peak times miss the fly's by ${n(1000 * w.timing.miss, 2)} ms on average (${n(1000 * w.timing.without, 2)} without): ${w.timing.word}`);
    }
    const odd = (x) => (x.odd.length ? ` (${run.forms[r.better].members[0].name}: ${(x === r.share ? r.forms[r.better].shares : r.forms[r.better].asks)[0].word}; ${x.odd.join("; ")})` : "");
    say(`READING 1 (does it fit the cells?): ${ONSET151.forms.map((f) => `${f.toUpperCase()} ${r.forms[f].fits[0].word} (${n(r.forms[f].fits[0].miss)})`).join(", ")}; the better form is ${r.better.toUpperCase()}`);
    say(`READING 2 (are the silent stimuli still silent?): ${r.silence.word}${r.silence.lost.length ? " (" + r.silence.lost.map((s) => STIMULI151[s].fly.slice(2)).join(", ") + ")" : ""}`);
    say(`READING 3 (does it make the Giant Fiber's share?): ${r.share.word}${odd(r.share)}`);
    say(`READING 4 (what would S3B ask of the cells?): ${r.ask.word}${odd(r.ask)}`);
    say(`READING 5 (is the loom's timing kept?): ${r.timing.word}`);
    return out;
}
