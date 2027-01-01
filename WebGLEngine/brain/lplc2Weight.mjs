// WebGLEngine/brain/lplc2Weight.mjs -- UNNUMBERED (the version is chosen at ship time); GATED by brain/lplc2Weight-selfcheck.mjs; the round is brain/FLY_RETINOTOPY_RF_WIP.md, Part 161 (registered first)
//
// HOW AN LPLC2 CELL WEIGHS ITS FIELD. Its four sub-fields were discs, every pixel in or out. Here a pixel's motion counts by a weight: MEASURED, the cell's own input synapses in that lobula-plate layer,
// spread by a Gaussian; or the discs falling with the distance from the cell's centre, exp(-r / d). A sub-field's weights always add up to its disc's pixels, and the two inhibitions are left alone. The
// cells, stimuli, calcium and score are Parts 151's to 159's. Pure: no DOM, no clock, no Math.random, no file; the eye map comes in as `dirOf` and no angle of it goes out.
"use strict";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as D from "./lplc2Decay.mjs";
import * as C from "./lplc2Calcium.mjs";
import * as L from "./lplc2Limit.mjs";

const N = P.POP.window, W2 = (N - 1) / 2, ARMS = ["+x", "-x", "+y", "-y"], RADIUS = Float64Array.from({ length: N * N }, (_, i) => Math.hypot((i % N) - W2, Math.floor(i / N) - W2)), DEG = Math.PI / 180;
/** The registered round: the kernel, the distances, the exponents, the decays, the strengths of a response, and when a weight is more central than the synapses. */
export const WEIGHT161 = Object.freeze({
    spread: 2.4, ds: Object.freeze(Array.from({ length: 11 }, (_, j) => 80 * 2 ** (-j / 2))), between: 3, expos: L.LIMIT159.expos, taus: D.DECAY155.taus, middle: 10, moreCentral: 1.5, rings: Object.freeze([5, 10, 15, 20, 25, 30, 35, 40, 45]),
    gs: L.LIMIT159.gs, passes: L.LIMIT159.passes, bandPasses: L.LIMIT159.bandPasses, bandTaus: L.LIMIT159.bandTaus,
});
/** A cell's input sites about its own centre, by layer: [{ e, n, count }] in degrees east and north (the angle from the centre, along its direction there). counts: [[layer, x, y, count]]; dirOf as subfieldGeometry's. */
export function sites161(counts, dirOf) {
    const at = counts.map(([layer, x, y, count]) => ({ layer, count, dir: dirOf(x, y).dir })), c = [0, 0, 0]; if (!at.length) throw new Error("lplc2Weight.sites161: a cell with no sites");
    for (const s of at) for (let j = 0; j < 3; j++) c[j] += s.count * s.dir[j]; const len = Math.hypot(...c), m = [c[0] / len, -c[1] / len, c[2] / len];   // the stored frame has +y to the left
    const az = Math.atan2(m[1], m[0]), el = Math.asin(Math.max(-1, Math.min(1, m[2]))), east = [-Math.sin(az), Math.cos(az), 0], north = [-Math.sin(el) * Math.cos(az), -Math.sin(el) * Math.sin(az), Math.cos(el)], out = { 1: [], 2: [], 3: [], 4: [] };
    for (const s of at) {
        const v = [s.dir[0], -s.dir[1], s.dir[2]], dot = (a) => v[0] * a[0] + v[1] * a[1] + v[2] * a[2], e = dot(east), n = dot(north), r = Math.hypot(e, n), k = r > 0 ? Math.atan2(r, dot(m)) / DEG / r : 0;
        out[s.layer].push({ e: e * k, n: n * k, count: s.count });
    }
    return out;
}
/** Weights made to add up to `pixels`. */
function scaled(w, pixels, what) { let sum = 0; for (const x of w) sum += x; if (!(sum > 0 && pixels > 0)) throw new Error(`lplc2Weight: ${what} has no weight in the window`); const k = pixels / sum; for (let i = 0; i < w.length; i++) w[i] *= k; return w; }
/** One sub-field from its sites: each column's count a Gaussian of `spread` degrees, over the window, adding up to `pixels`. */
export function measured161(sites, pixels, spread = WEIGHT161.spread) {
    const w = new Float64Array(N * N), gx = new Float64Array(N), gy = new Float64Array(N), g = (x) => Math.exp(-(x * x) / (2 * spread * spread));
    for (const s of sites) { for (let i = 0; i < N; i++) { gx[i] = g(i - W2 - s.e); gy[i] = g(i - W2 - s.n); } for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) w[y * N + x] += s.count * gy[y] * gx[x]; }
    return scaled(w, pixels, "a measured sub-field");
}
/** A compiled cell's four discs as weights of 1, in ARMS' order. */
export const flat161 = (cell) => ARMS.map((_, b) => Float64Array.from(cell.own, (k) => (k >> b) & 1));
/** Flat weights falling as exp(-r / d) from the cell's centre, each sub-field adding up to what it did. */
export function falling161(flat, d) {
    if (!(d > 0)) throw new Error(`lplc2Weight.falling161: a distance above 0, got ${d}`);
    return flat.map((f) => { let pixels = 0; for (const x of f) pixels += x; return scaled(f.map((x, i) => x * Math.exp(-RADIUS[i] / d)), pixels, "a falling sub-field"); });
}
/** A cell's measured weights: each arm its layer's sites, or its disc when the layer was not used (`layerOf` { arm: layer }, `used` { layer: true | false }). */
export const cellWeights161 = (flat, sites, layerOf, used) => flat.map((f, b) => { const l = layerOf[ARMS[b]]; if (!used[l]) return f; let pixels = 0; for (const x of f) pixels += x; return measured161(sites[l], pixels); });
/** A compiled cell with these weights: the inhibitions' bits as they were, the drive's where there is a weight. */
export function weighted161(cell, w) { const own = Uint8Array.from(cell.own, (k, i) => (k & 240) | (w[0][i] > 0 ? 1 : 0) | (w[1][i] > 0 ? 2 : 0) | (w[2][i] > 0 ? 4 : 0) | (w[3][i] > 0 ? 8 : 0)); return { ...cell, own, w }; }
/** sum151 with the drive weighted (weights of 1 give its bits). */
export function sum161(c, m, W) {
    const { own, px0, py0 } = c, [w0, w1, w2, w3] = c.w, { dh, dv, ax, ay, th, tv, mt, q } = m, d = [0, 0, 0, 0], inh = [0, 0, 0, 0], tan = [0, 0, 0, 0]; let Q = 0;
    for (let wy = 0; wy < N; wy++) {
        const gy = py0 + wy, from = Math.max(m.lo[gy], px0), to = Math.min(m.hi[gy], px0 + N - 1), row = gy * W, back = wy * N - px0, y = wy - W2;
        for (let gx = from; gx <= to; gx++) {
            const p = back + gx, k = own[p]; if (k === 0) continue;
            const i = row + gx, vx = ax[i], vy = ay[i];
            if (k & 1) d[0] += w0[p] * vx; if (k & 2) d[1] += w1[p] * vx; if (k & 4) d[2] += w2[p] * vy; if (k & 8) d[3] += w3[p] * vy;
            if (q !== null && k & 15) Q += q[i] * (w0[p] + w1[p] + w2[p] + w3[p]);
            if (k < 16) continue;
            if (k & 16 && vx < 0) inh[0] -= vx; if (k & 32 && vx > 0) inh[1] += vx; if (k & 64 && vy < 0) inh[2] -= vy; if (k & 128 && vy > 0) inh[3] += vy;
            const wx = gx - px0; let u = th[i], v = tv[i], s = mt[i];
            if (wx === 0 || wy === 0) { if (wx === 0) u = dh[i] / 2; if (wy === 0) v = dv[i] / 2; s = Math.hypot(u, v); }
            if (s > 0) { const x = wx - W2, ct = (v * x - u * y) / RADIUS[p], t = (ct * ct) / s; if (k & 16) tan[0] += t; if (k & 32) tan[1] += t; if (k & 64) tan[2] += t; if (k & 128) tan[3] += t; }
        }
    }
    const I = c.lpi, T = c.tan, s = d[0] + -d[1] + d[2] + -d[3] - (I * inh[0] + I * inh[1] + I * inh[2] + I * inh[3]) - (T * tan[0] + T * tan[1] + T * tan[2] + T * tan[3]);
    return q !== null ? s + m.g * Q : s;
}
/** course153 over weighted cells. */
export function course161(stim, cells, { W = P.POP.window, model = O.layer151(W), form = null, g = 0, frameOf = null, upTo = null } = {}) {
    const n = upTo === "hold" ? stim.hold[1] : stim.n, s = cells.map(() => new Float64Array(n)), has = new Uint8Array(n); let room = null, at = null, f = null;
    for (let t = 0; t < n; t++) {
        if (frameOf) { const th = stim.theta(t); if (th !== at) { at = th; f = frameOf(t); } } else f = stim.frame(t);
        const r = model.step(f); if (!r.maps) continue;
        has[t] = 1; room = O.prepare151(r.maps, W, { form, g }, room); for (let i = 0; i < cells.length; i++) s[i][t] = sum161(cells[i], room, W);
    }
    return { n, has, s, hold: stim.hold, last: stim.last };
}
/** One weight's misses at every exponent and decay; `miss` is null at a weight that leaves a cell with no answer to the growing disc (not admissible). d null is MEASURED. */
export function scan161(grow, growths, fly, d, r = WEIGHT161) {
    if (!C.tops157(grow).every((t) => t > 0)) return r.expos.flatMap((expo) => r.taus.map((tau) => ({ d, expo, tau, miss: null })));
    return r.expos.flatMap((expo) => D.scan155(grow, growths, fly, expo, { d: { ...D.DECAY155, taus: r.taus, rises: [0] } }).map(({ rise, ...x }) => ({ d, ...x })));
}
/** The three arms' best rows, among admissible ones; the first of a tie from the largest distance down. MEASURED's output is its square. */
export function arms161(rows) {
    const good = rows.filter((x) => Number.isFinite(x.miss)), down = good.filter((x) => x.d !== null).sort((a, b) => b.d - a.d);
    return { measured: C.best157(good.filter((x) => x.d === null && x.expo === 2)), weight: C.best157(down.filter((x) => x.expo === 2)), exponent: C.best157(down) };
}
/** The distances to try next, between an arm's best and its neighbours. */
export const next161 = (rows, best, r = WEIGHT161) => C.next157([...new Set(rows.filter((x) => x.d !== null).map((x) => x.d))].map((d) => ({ g: d, miss: d === best.d ? 0 : 1 })), r.between);
/** An arm's constants at an end of their grid. */
export function edges161(row, r = WEIGHT161) { const end = (x, xs) => x === xs[0] || x === xs[xs.length - 1]; return [...(row.d !== null && end(row.d, r.ds) ? ["d"] : []), ...(row.expo === r.expos[0] ? ["exponent"] : []), ...(end(row.tau, r.taus) ? ["decay"] : [])]; }
/** Over a population's weights (one [w0..w3] a cell): the mean over cells of the share of the drive's weight within `middle` degrees of the centre, and by ring. */
export function shares161(cells, r = WEIGHT161) {
    const rings = r.rings.map(() => 0); let middle = 0;
    for (const w of cells) { let all = 0, mid = 0; const ring = r.rings.map(() => 0); for (const f of w) for (let i = 0; i < f.length; i++) { all += f[i]; if (RADIUS[i] <= r.middle) mid += f[i]; const j = r.rings.findIndex((x) => RADIUS[i] <= x); if (j >= 0) ring[j] += f[i]; } middle += mid / all; ring.forEach((x, j) => { rings[j] += x / all; }); }
    return { middle: middle / cells.length, rings: rings.map((x) => x / cells.length) };
}
export const isMoreCentral161 = (share, measured, r = WEIGHT161) => share > r.moreCentral * measured + 1e-12;
const num = (x) => String(Number(x.toPrecision(3))), KEYS = ["measured", "weight", "exponent"], NAMES = { measured: "MEASURED", weight: "ONE WEIGHT", exponent: "WITH AN EXPONENT" };
/** The verdict, in the registration's words. An arm is Part 159's ({ d, expo, tau, misses, silence, timing, form, forms, with }) and its `middle`. */
export function verdict161(run) {
    const fit = (k) => { const x = run[k], e = edges161(x); return `${NAMES[k]} ${k === "measured" ? "" : `d ${num(x.d)}, `}${k === "exponent" ? `p ${x.expo}, ` : ""}decay ${x.tau} s ${D.word155(x.misses)} (miss ${x.misses[0].toFixed(2)})${e.length ? `, AT THE EDGE: ${e.join(" and ")}` : ""}${k !== "measured" && isMoreCentral161(x.middle, run.measured.middle) ? ", MORE CENTRAL THAN THE SYNAPSES" : ""}`; };
    const ring = (x) => { const q = x.forms[x.form]; return `${x.form.toUpperCase()} g ${num(q.g)}${q.edge ? " (AT THE EDGE)" : ""} ${C.circlesWord157(q.misses)} (miss ${q.misses[0].toFixed(2)})`; }, three = (f) => KEYS.map((k) => f(run[k])).join(" | ");
    return `WEIGHT: ${KEYS.map(fit).join("; ")}; SILENCE ${three((x) => x.silence)}; TIMING ${three((x) => x.timing)}; CIRCLES ${three(ring)}; WITH THE RESPONSE: SILENCE ${three((x) => x.with.silence)}; GROWTHS ${three((x) => x.with.growths)}; TIMING ${three((x) => x.with.timing)}; SHARE ${three((x) => x.with.share)}`;
}
/** A run (brain/lplc2WeightRun.json) in lines. */
export function report161(run, fly) {
    const out = [], f = (x, d = 2) => x.toFixed(d), list = (xs, d = 2) => xs.map((x) => f(x, d)).join(", "), quiet = (s) => O.SILENT151.map((x) => `${x} ${f(s[x])}`).join(", "), ms = (h) => `looms ${list(h.times.map((t) => 1000 * t), 1)} ms, miss ${f(1000 * h.timingMiss)} against ${f(1000 * h.timingWithout)}`, pct = (xs) => list(xs.map((x) => 100 * x), 1);
    out.push(`PART 161: ${run.counted} cells, ${run.rows.length} settings; ${run.checked}; ${run.discsKept} sub-fields kept their disc`);
    out.push(`THE DRIVE'S WEIGHT BY RING of 5 degrees from the centre, %: the discs ${pct(run.flat.rings)}; ${KEYS.map((k) => `${NAMES[k]} ${pct(run[k].rings)}`).join("; ")}`);
    out.push(`WITHIN ${WEIGHT161.middle} DEGREES, %: the discs ${f(100 * run.flat.middle, 1)}; ${KEYS.map((k) => `${NAMES[k]} ${f(100 * run[k].middle, 1)}`).join("; ")}`);
    const ds = [...new Set(run.rows.map((r) => r.d).filter((d) => d !== null))].sort((a, b) => b - a), at = (d) => { const q = run.rows.filter((r) => r.d === d && Number.isFinite(r.miss)); return q.length ? `${f(C.best157(q.filter((r) => r.expo === 2)).miss)} | ${f(C.best157(q).miss)}` : "a cell with no answer"; };
    out.push(`THE BEST MISS AT EACH DISTANCE (its square | any exponent): measured: ${at(null)}; ${ds.map((d) => `${num(d)}: ${at(d)}`).join("; ")}`);
    for (const k of KEYS) {
        const x = run[k], h = x.with; out.push(`${NAMES[k]}:${x.d === null ? "" : ` d ${num(x.d)},`} p ${x.expo}, decay ${x.tau} s, miss ${f(x.misses[0])} (a pixel earlier ${f(x.misses[1])}, later ${f(x.misses[2])}; by growth ${list(x.each)}); ends ${list(x.ends)} %`);
        out.push(`  silent ${quiet(x.silent)} (${x.silence}); ${ms(x)} (${x.timing})`);
        for (const form of O.ONSET151.forms) { const q = x.forms[form]; out.push(`  ${form.toUpperCase()}${form === x.form ? " (the better form)" : ""}: g ${num(q.g)}${q.edge ? " AT THE EDGE" : ""}${q.silenced ? ` (${q.silenced} strengths left a cell with no answer)` : ""}, circles ${list(q.circles)} (the fly ${list(fly.staticPct)}), miss ${f(q.misses[0])} (band ${list(q.misses.slice(1))}): ${C.circlesWord157(q.misses)}`); }
        out.push(`  with it: silent ${quiet(h.silent)} (${h.silence}); growths' miss ${f(h.growthsMiss)} (${h.growths}); ${ms(h)} (${h.timing}); shares ${list(h.shares)} mV (${h.share})`);
    }
    out.push(`VERDICT: ${verdict161(run)}`);
    return out;
}
