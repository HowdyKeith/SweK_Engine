// WebGLEngine/brain/t5Voltage.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: brain/t5Voltage-selfcheck.mjs. Command: tools/ship/takeT5Voltage.mjs.
//
// A MOTION DETECTOR SETTLED ON T5's OWN RECORDINGS (brain/FLY_RETINOTOPY_RF_WIP.md Part 193, registered before this was written). Bars of three widths that flash and pass, at three speeds, both ways (Gruntman et al. 2019). The detector is a
// membrane: two excitations and one inhibition from measured input cells at three places, V = (a X + m Y - r i Z) / (1 + a X + m Y + i Z). Fifteen numbers are fitted, twelve are held out.
"use strict";
import * as A from "./lplc2Appearance.mjs";
import * as F from "./lplc2FlashOnset.mjs";
import * as L from "./lplc2Flash.mjs";
import * as N from "./lplc2Inputs.mjs";

const cond = (list) => Object.freeze(list.split(", "));
/** The registered numbers. apart: degrees from the middle to each side; every: ms between samples, the recordings' own; the bars else are FLASH191's. */
export const VOLT193 = Object.freeze({
    W: 61, apart: 5, every: 5, pixel: 2.25, widths: Object.freeze([1, 2, 4]), ref: "PD 4 160",
    fit: cond("PD 1 40, PD 1 160, PD 4 40, ND 1 40, ND 1 160, ND 4 40, ND 4 160, FLASH 1 40, FLASH 1 160, FLASH 4 40, FLASH 4 160, AREA 4 40, AREA 4 160, POOL 4 40, POOL 4 160"),
    held: cond("PD 2 40, PD 2 80, PD 2 160, ND 2 40, ND 2 80, ND 2 160, FLASH 2 40, FLASH 2 160, PD 1 80, ND 1 80, PD 4 80, ND 4 80"),
    X: Object.freeze(["Tm1", "Tm9"]), Y: Object.freeze(["Tm1", "Tm2", "Tm4"]), Z: Object.freeze(["Tm1", "Tm9"]), states: Object.freeze(["control", "raw", "mixed"]), cells: Object.freeze(["Tm1", "Tm2", "Tm4", "Tm9"]),
    weights: Object.freeze([0, 0.1, 0.3, 1, 3, 10, 30]), rs: Object.freeze([0, 0.1, 0.25, 0.5, 1]), factor: 1.25, step: 0.05, starts: 3, halvings: 5, most: 300, fits: 1, inside: 10, edges: 10, tie: 1.1,
});
const key = (c) => { const [kind, w, ms] = c.split(" "); return { kind, w: +w, ms: +ms }; };
/** Every walk the numbers need: "PASS w ms" and "FLASH w ms". */
export const WALKS193 = Object.freeze([...new Set([VOLT193.ref, ...VOLT193.fit, ...VOLT193.held].flatMap((c) => { const k = key(c); return k.kind === "PD" || k.kind === "ND" ? [`PASS ${k.w} ${k.ms}`] : k.kind === "FLASH" ? [`FLASH ${k.w} ${k.ms}`] : [`PASS ${k.w} ${k.ms}`, `FLASH ${k.w} ${k.ms}`]; }))]);
const bars = (w) => ({ ...L.FLASH191, barW: w * VOLT193.pixel });
/** The dark signals of the four input cells along the middle row while a bar flashes or steps right, every 5 ms from its appearance: { cell: [row, ...] }. */
export function signals193(walk, filters, r = VOLT193) {
    const { kind, w, ms } = key(walk), b = bars(w), W = r.W, mid = (W - 1) / 2, eyes = N.inputs175({ w: W, filters, r: { ...N.INPUTS175, cells: r.cells } }), out = Object.fromEntries(r.cells.map((c) => [c, []])); let last, frame = null;
    L.bars191(kind === "PASS", ms, b).forEach((x, k) => { if (!frame || x !== last) { frame = F.barFrame(x, { barW: b.barW, barH: b.barH, W }); last = x; } const s = eyes.step(frame); if (k >= b.blankMs && (k - b.blankMs) % r.every === 0) for (const c of r.cells) out[c].push(s ? Float64Array.from(s[c].off.subarray(mid * W, mid * W + W)) : new Float64Array(W)); });
    return out;
}
/** Every walk under both sets of filters: { control: { walk: signals }, raw }. */
export const walks193 = (table, r = VOLT193) => Object.fromEntries(["control", "raw"].map((s) => [s, Object.fromEntries((r.walks ?? WALKS193).map((w) => [w, signals193(w, table[s], r)]))]));
/** One arrangement's three inputs laid out flat: for a pass the middle cell's (and, read the other way round, a null pass), for a flash every place's. */
export function laid193(walks, { X, Y, Z, state }, r = VOLT193) {
    const W = r.W, mid = (W - 1) / 2, d = r.apart, of = (cell, walk) => walks[state === "raw" || (state === "mixed" && cell === "Tm9") ? "raw" : "control"][walk][cell], out = {};
    for (const walk of r.walks ?? WALKS193) {
        const x = of(X, walk), y = of(Y, walk), z = of(Z, walk), n = x.length, col = (rows, i) => Float64Array.from(rows, (q) => q[i]);
        if (walk.startsWith("PASS")) { out[walk.replace("PASS", "PD")] = { n, places: 1, x: col(x, mid - d), y: col(y, mid), z: col(z, mid + d) }; out[walk.replace("PASS", "ND")] = { n, places: 1, x: col(x, mid + d), y: col(y, mid), z: col(z, mid - d) }; }
        else { const places = W - 2 * d, a = new Float64Array(n * places), b = new Float64Array(n * places), c = new Float64Array(n * places); for (let j = 0; j < places; j++) for (let k = 0; k < n; k++) { a[j * n + k] = x[k][j]; b[j * n + k] = y[k][j + d]; c[j * n + k] = z[k][j + 2 * d]; } out[walk] = { n, places, x: a, y: b, z: c }; }
    }
    return out;
}
/** The membrane on one laid-out condition: { n, places, v }. */
export function volts193(q, p) { const v = new Float64Array(q.x.length), { a, m, i, r } = p; for (let k = 0; k < v.length; k++) { const e = a * q.x[k] + m * q.y[k], g = i * q.z[k]; v[k] = (e - r * g) / (1 + e + g); } return { n: q.n, places: q.places, v }; }
const top = (q, from = 0, to = q.v.length) => { let t = 0; for (let k = from; k < to; k++) if (q.v[k] > t) t = q.v[k]; return t; }, under = (q, from, to, floor) => { let s = 0; for (let k = from; k < to; k++) if (q.v[k] > floor) s += q.v[k]; return s; };
/** The named numbers of a detector from a way of getting its voltage on a condition; null when it does not answer the reference or a pass that a number stands over. Part 191's rule for AREA and POOL; places are a degree apart. */
export function numbers193(volts, names, r = VOLT193) {
    const got = new Map(), of = (c) => { if (!got.has(c)) got.set(c, volts(c)); return got.get(c); }, ref = top(of(r.ref)); if (!(ref > 0)) return null; const out = [];
    for (const c of names) {
        const { kind, w, ms } = key(c); if (kind === "PD" || kind === "ND" || kind === "FLASH") { out.push(top(of(c)) / ref); continue; }
        if (kind === "HOLD") { const q = of(`FLASH ${w} ${ms}`); let t = 0, at = 0; for (let j = 0; j < q.places; j++) { const x = top(q, j * q.n, (j + 1) * q.n); if (x > t) { t = x; at = j; } } if (!(t > 0)) return null; let s = 0; const last = ms / r.every, m = 20 / r.every; for (let k = last - m + 1; k <= last; k++) s += q.v[at * q.n + k]; out.push(s / m / t); continue; }   // Part 197's, over the last 20 ms
        const pass = of(`PD ${w} ${ms}`), f = of(`FLASH ${w} ${ms}`), peak = top(pass), floor = L.FLASH191.floor * peak, whole = under(pass, 0, pass.n, floor); if (!(peak > 0)) return null;
        let best = 0, most = -1, sum = 0; for (let j = 0; j < f.places; j++) { const t = top(f, j * f.n, (j + 1) * f.n); if (t > most) { most = t; best = j; } sum += under(f, j * f.n, (j + 1) * f.n, floor); }
        out.push(kind === "AREA" ? under(f, best * f.n, (best + 1) * f.n, floor) / whole : sum / whole);
    }
    return out;
}
/** The fly's side of each number: { mid, sd, lo, hi, n } over the cells that have it. */
export function fly193(passing, flash, names, r = VOLT193) {
    const cells = passing.cells.map((c) => c.cell);
    return names.map((c) => {
        const { kind, ms } = key(c), v = (kind === "AREA" || kind === "POOL" ? flash.times[ms].filter((x) => cells.includes(x.cell)).map((x) => (kind === "AREA" ? x.area : x.pool && x.pool[1])) : passing.cells.map((x) => x.over[c] ?? null)).filter((x) => x !== null), n = v.length;
        if (n < 5 || !v.every(Number.isFinite)) throw new Error(`t5Voltage.fly193: too few cells for ${c}`); const s = [...v].sort((p, q) => p - q), mean = v.reduce((p, q) => p + q, 0) / n;
        return { mid: n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2, sd: Math.sqrt(v.reduce((p, q) => p + (q - mean) ** 2, 0) / (n - 1)), lo: s[0], hi: s[n - 1], n };
    });
}
/** The score: the rms of (model less middle cell) over the spread. No numbers, no fit. */
export const score193 = (nums, fly) => (nums === null ? Infinity : Math.sqrt(nums.reduce((s, x, i) => s + ((x - fly[i].mid) / fly[i].sd) ** 2, 0) / nums.length));
export const inside193 = (nums, fly) => nums.map((x, i) => x >= fly[i].lo && x <= fly[i].hi);
export const ARRANGEMENTS193 = Object.freeze(VOLT193.states.flatMap((state) => VOLT193.X.flatMap((X) => VOLT193.Y.flatMap((Y) => VOLT193.Z.map((Z) => Object.freeze({ X, Y, Z, state }))))));
/** One step of every number of a setting, up and down (a weight of nought stays; r not below 0). */
export const steps193 = (p, r = VOLT193) => [...["a", "m", "i"].flatMap((k) => (p[k] > 0 ? [{ ...p, [k]: p[k] * r.factor }, { ...p, [k]: p[k] / r.factor }] : [])), { ...p, r: p.r + r.step }, ...(p.r > 0 ? [{ ...p, r: Math.max(0, p.r - r.step) }] : [])];
/** The least score of one arrangement: the grid; then from its three best, one or two numbers at a time until nothing gets better, the step halved each time, five times over. `off`: a part ("a", "m" or "i") held at nought. */
export function search193(laid, fly, { off = null, r = VOLT193 } = {}) {
    const at = (p) => score193(numbers193((c) => volts193(laid[c], p), r.fit), fly), W = (k) => (k === off ? [0] : r.weights), grid = [];
    for (const a of W("a")) for (const m of W("m")) for (const i of W("i")) for (const q of i === 0 ? [0] : r.rs) { if (a + m === 0) continue; const p = { a, m, i, r: q }; grid.push({ p, score: at(p) }); }
    let best = null; for (const start of grid.sort((x, y) => x.score - y.score).slice(0, r.starts)) {
        let here = { ...start, settled: true }; for (let h = 0; h <= r.halvings; h++) { const f = { factor: r.factor ** (0.5 ** h), step: r.step * 0.5 ** h }, one = (p) => steps193(p, f); let k = 0;
            for (; k < 400; k++) { let next = here; for (const p of [...one(here.p), ...one(here.p).flatMap(one)]) { const score = at(p); if (score < next.score - 1e-9) next = { ...here, p, score }; } if (next === here) break; here = next; } if (k === 400) here.settled = false; }
        if (!best || here.score < best.score) best = here;
    }
    return best;
}
/** The membrane as Part 175's edge test wants a detector: step(frame) -> { maps: { dh } }, the positive part to `power`. */
export function layer193(table, arr, p, w, h = 1, power = 1, r = VOLT193) {
    const eyes = ["control", "raw"].map((s) => N.inputs175({ w, h, filters: table[s], r: { ...N.INPUTS175, cells: r.cells } })), pick = (c) => (arr.state === "raw" || (arr.state === "mixed" && c === "Tm9") ? 1 : 0), d = r.apart;
    return { step(frame) { const s = eyes.map((e) => e.step(frame)); if (!s[0]) return { maps: null }; const x = s[pick(arr.X)][arr.X].off, y = s[pick(arr.Y)][arr.Y].off, z = s[pick(arr.Z)][arr.Z].off, dh = new Float64Array(w * h); for (let j = 0; j < h; j++) for (let i = d; i + d < w; i++) { const k = j * w + i, e = p.a * x[k - d] + p.m * y[k], g = p.i * z[k + d]; dh[k] = Math.max(0, (e - p.r * g) / (1 + e + g)) ** power; } return { maps: { dh } }; } };
}
/** An older detector (Part 191's names, `cut` as there) on the same conditions: a way of getting its voltage. Its map takes the opposite detector off, so a null pass is its negative. */
export function old193(name, table, cut = null, r = VOLT193) {
    const W = r.W, mid = (W - 1) / 2, kept = new Map(), rows = (walk) => { if (!kept.has(walk)) { const { kind, w, ms } = key(walk), b = bars(w); kept.set(walk, L.rows191(L.unit191(name, table, W, cut), L.bars191(kind === "PASS", ms, b), { r: b }).filter((_, k) => k % r.every === 0)); } return kept.get(walk); };
    return (c) => { const { kind, w, ms } = key(c), q = rows(`${kind === "FLASH" ? "FLASH" : "PASS"} ${w} ${ms}`), n = q.length; if (kind !== "FLASH") return { n, places: 1, v: Float64Array.from(q, (x) => (kind === "PD" ? x[mid] : -x[mid])) }; const v = new Float64Array(n * W); for (let j = 0; j < W; j++) for (let k = 0; k < n; k++) v[j * n + k] = q[k][j]; return { n, places: W, v }; };
}
export const OLD193 = Object.freeze([...L.NAMES191.map((name) => ({ name, cut: null })), ...L.NAMES191.filter((n) => A.detector189(n).detector === "THREE").map((name) => ({ name, cut: "NO GATE" }))]);
const say = (x) => `${x.X}, ${x.Y}, ${x.Z}, ${x.state}`, n3 = (x) => String(Number(x.toPrecision(3))), f2 = (x) => (Number.isFinite(x) ? (x >= 1e4 ? x.toExponential(1) : x.toFixed(2)) : "no answer"), num = (p) => `a ${n3(p.a)}, m ${n3(p.m)}, i ${n3(p.i)}, r ${n3(p.r)}`;
/** The readings off a run: the winner, what it fits and predicts, its edges, and who ties with it. */
export function read193(run, passing, flash, edges, r = VOLT193) {
    const ranked = [...run.found].sort((p, q) => p.score - q.score), win = ranked[0], ff = fly193(passing, flash, r.fit), fh = fly193(passing, flash, r.held), score = score193(win.fit, ff), held = inside193(win.held, fh), k = held.filter(Boolean).length, miss = N.missEdges175(run.edges, edges.control);
    const ties = ranked.filter((x) => x !== win && x.score <= r.tie * win.score), unsettled = ties.some((x) => ["X", "Y", "Z"].some((c) => x.arr[c] !== win.arr[c])), fits = score <= r.fits, predicts = k >= r.inside, as = miss <= r.edges;
    return { ranked, win, ff, fh, score, held, inside: k, miss, miss2: N.missEdges175(run.edges2, edges.control), fits, predicts, as, ties, unsettled, far: ["a", "m", "i"].filter((c) => win.p[c] > r.most), word: fits && predicts && as ? "T5'S OWN DETECTOR" : fits && predicts ? "T5'S VOLTAGE ONLY" : "NOT T5'S" };
}
export function report193(run, passing, flash, edges, r = VOLT193) {
    const q = read193(run, passing, flash, edges, r), w = q.win, line = (c, x, f, ok) => `  ${c}: ${f2(x)}, T5 ${f2(f.mid)} (${f2(f.lo)} to ${f2(f.hi)}, spread ${f2(f.sd)}, ${f.n} cells)${ok === undefined ? ` ${f2((x - f.mid) / f.sd)}` : ok ? " in" : " OUT"}`;
    return [`T5: ${q.word}; ${say(w.arr)}; ${num(w.p)}; ${q.fits ? "FITS" : "DOES NOT FIT"} ${f2(q.score)}; ${q.predicts ? "PREDICTS" : "DOES NOT PREDICT"} ${q.inside} of ${r.held.length}; EDGES ${q.as ? "AS MEASURED" : "NOT AS MEASURED"} ${f2(q.miss)} (squared ${f2(q.miss2)}); CELLS ${q.unsettled ? "NOT SETTLED" : "SETTLED"}, ${q.ties.length} within a tenth${q.far.length ? `; FAR OUT: ${q.far.join(", ")}` : ""}${w.settled ? "" : "; THE SEARCH DID NOT END"}`,
        "fitted", ...r.fit.map((c, i) => line(c, w.fit[i], q.ff[i])), "held out", ...r.held.map((c, i) => line(c, w.held[i], q.fh[i], q.held[i])), `edges, per cent of the largest: ${N.pct175(run.edges).map((x) => x.toFixed(0)).join(", ")}; squared ${N.pct175(run.edges2).map((x) => x.toFixed(0)).join(", ")}; T5 ${N.pct175(edges.control).map((x) => x.toFixed(0)).join(", ")}`,
        "a part taken off, the rest fitted again", ...run.without.map((x) => `  ${x.off}: ${f2(x.score)}, ${num(x.p)}`), "one step of one number", ...run.near.map((x) => `  ${num(x.p)}: ${f2(x.score)}`), "the arrangements", ...q.ranked.map((x) => `  ${say(x.arr)}: ${f2(x.score)}; ${num(x.p)}; ${inside193(x.held, q.fh).filter(Boolean).length} held out in`),
        "the older detectors as they stand", ...run.old.map((x) => `  ${x.name}${x.cut ? ` ${x.cut}` : ""}: ${x.fit === null ? "no answer" : `${f2(score193(x.fit, q.ff))}; ${inside193(x.held, q.fh).filter(Boolean).length} held out in`}`)];
}
