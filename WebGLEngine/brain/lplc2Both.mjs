// WebGLEngine/brain/lplc2Both.mjs -- UNNUMBERED (the version is chosen at ship time); GATED by brain/lplc2Both-selfcheck.mjs; the round is brain/FLY_RETINOTOPY_RF_WIP.md, Part 181 (registered first)
//
// BOTH EXPERIMENTS AT ONCE. Part 179's output, one curve of size f times one number a speed g, fitted to the fly's three speed curves and its four partial growths together through one decay; HELD gives a growth that begins at 20, 40
// or 60 degrees a number of its own. Then the walked model's own f and g, power by power, beside the fly's.
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as D from "./lplc2Decay.mjs";
import * as G from "./lplc2Growth.mjs";
import * as L from "./lplc2Linger.mjs";
import * as P from "./lplc2Population.mjs";
import * as S from "./lplc2Speeds.mjs";
import * as U from "./lplc2Output.mjs";
import * as X from "./lplc2Release.mjs";
import * as Z from "./lplc2BySpeed.mjs";

const R = Z.SPEED179;
/** The registered round: the arms in the order they are preferred, what an extra has to earn, the bars, the detectors and the powers. */
export const BOTH181 = Object.freeze({
    arms: Object.freeze(["LEAK", "BEND", "LEAK HELD", "BEND HELD"]), near: 0.5, holds: 5, whole: 7.5, fast: 10, size: 10, speed: 1.5, speeds: X.RELEASE171.speeds, expos: D.DECAY155.expos,
    detectors: Object.freeze(["SHARP", "TM9 RAW", "TM9 MIXED", "THREE RAW", "THREE MIXED"]), startsAt: Object.freeze([20, 40, 60]),
});
const known = (name) => { if (!BOTH181.arms.includes(name)) throw new Error(`lplc2Both: the arms are ${BOTH181.arms.join(", ")}, got ${JSON.stringify(name)}`); return name; }, held = (name) => known(name).endsWith(" HELD");
/** An arm's settings in the registered order: { name, arm (LEAK or BEND), tau, lag, K? }. */
export const settings181 = (name) => { known(name); return Z.settings179(name.replace(" HELD", "")).map((s) => ({ name, ...s })); };
const TIMES = Array.from({ length: Math.round(D.DECAY155.upToS / D.DECAY155.everyS) + 1 }, (_, i) => i * D.DECAY155.everyS), run = (B, x, from = 0) => B.map((row) => { let s = 0; for (let j = 0; j < row.length; j++) s += row[j] * x[from + j]; return s; });
/** Everything linear at one decay and rise: the speed curves' bases, the growth from 5 to 60 (for its peak, and at the times read), the partial growths' (their times moved by shiftS). */
export function bases181(tau, lag, shiftS = 0) {
    const T = Z.dwell179(R.ref), n = R.whole, end = n * T, fine = [...Array.from({ length: 20 * n + 1 }, (_, i) => (i * T) / 20), ...Array.from({ length: 200 }, (_, i) => end + (i + 1) / 100)], at = TIMES.map((t) => t + shiftS);
    return { curves: Z.bases179(tau, lag), top: Z.basis179(fine, n, T, tau, lag), whole: Z.basis179(TIMES, n, T, tau, lag), parts: R.parts.map(([lo, hi]) => Z.basis179(at, hi - lo, T, tau, lag)) };
}
const bent = (x, c) => (x.arm === "BEND" ? U.bend165(c, x.K) : c), topOf = (x, b) => { let m = 0; for (const c of run(b.top, x.f)) if (c > m) m = c; return m; };
/** The partial growths' four traces of a setting x { arm, K?, f, g, a? }: per cent of the peak to a growth from 5 to 60, a growth from 20, 40 or 60 times its own number. */
export function partials181(x, b) { const top = topOf(x, b), a = [1, ...(x.a ?? [1, 1, 1])]; return R.parts.map(([lo], i) => run(b.parts[i], x.f, lo).map((c) => bent(x, (100 * a[i] * c) / top))); }
/** The growth from 5 to 60 itself, at the same times. */
export function whole181(x, b) { const top = topOf(x, b); return run(b.whole, x.f).map((c) => bent(x, (100 * c) / top)); }
/** The two misses and the joint one of a setting: { speeds, partials, each, joint }. data: { curves, traces }. */
export function misses181(x, data, b) { const speeds = Z.miss179(Z.curves179(x, b.curves), data.curves), p = D.miss155(partials181(x, b), data.traces); return { speeds, partials: p.miss, each: p.each, joint: S.joint173(p.miss, speeds) }; }
/** Solve A x = b for a small symmetric positive matrix (Gauss, largest pivot); null if it cannot. */
function solve(A, b) { const n = b.length, M = A.map((row, i) => [...row, b[i]]); for (let c = 0; c < n; c++) { let k = c; for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[k][c])) k = i; if (!(Math.abs(M[k][c]) > 1e-300)) return null; [M[c], M[k]] = [M[k], M[c]]; for (let i = c + 1; i < n; i++) { const q = M[i][c] / M[c][c]; if (q !== 0) for (let j = c; j <= n; j++) M[i][j] -= q * M[c][j]; } } const x = new Array(n); for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; } return x; }
/** f, g (and HELD's a) at one setting by Levenberg and Marquardt's steps on roots and logarithms, from two starts, the two sets of data counting alike (`only` the speed curves: Part 179's fit). Returns the setting with f, g, a? and its misses. */
export function fit181(set, data, b = bases181(set.tau, set.lag), { only = false } = {}) {
    const isHeld = held(set.name), free = R.speeds.filter((v) => v !== R.ref), nS = R.speeds.length * R.bins, wS = 1 / Math.sqrt(nS), wP = only ? 0 : 1 / Math.sqrt(R.parts.length * TIMES.length), ys = R.speeds.flatMap((v) => data.curves[v]), yp = data.traces.flat();
    const back = (p) => ({ ...set, f: p.slice(0, R.bins).map((s) => s * s), g: Object.fromEntries(R.speeds.map((v) => [v, v === R.ref ? 1 : Math.exp(p[R.bins + free.indexOf(v)])])), ...(isHeld ? { a: p.slice(R.bins + free.length).map((s) => s * s) } : {}) });
    const off = (p) => { const x = back(p), c = Z.curves179(x, b.curves); let i = 0, out = []; for (const v of R.speeds) for (const q of c[v]) out.push(wS * (q - ys[i++])); if (wP) { i = 0; for (const t of partials181(x, b)) for (const q of t) out.push(wP * (q - yp[i++])); } return out; }, cost = (m) => m.reduce((s, x) => s + x * x, 0);
    const u = Z.pooled179(data.curves[R.ref], Z.dwell179(R.ref), set.tau).u, mean = u.reduce((x, y) => x + y, 0) / R.bins, more = isHeld ? [1, 1, 1] : [], starts = [[...u.map((x) => Math.sqrt(Math.max(x, 0.05 * mean))), ...free.map((v) => 0.5 * Math.log(v / R.ref)), ...more], [...u.map(() => Math.sqrt(mean)), ...free.map(() => 0), ...more]]; let best = null;
    for (const start of starts) {
        let p = start, m = off(p), e = cost(m), damp = 1e-2;
        for (let it = 0; it < 200; it++) {
            const J = p.map((x, j) => { const h = 1e-6 * Math.max(1, Math.abs(x)), q = p.slice(); q[j] += h; return off(q).map((v, i) => (v - m[i]) / h); }), A = J.map((x) => J.map((y) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * y[i]; return s; })), c = J.map((x) => -x.reduce((s, v, i) => s + v * m[i], 0)); let gain = 0;
            const most = Math.max(...A.map((row, i) => row[i])); for (let k = 0; k < 12; k++) { const d = solve(A.map((row, i) => row.map((v, j) => (i === j ? v + damp * (v + 1e-6 * most) : v))), c); if (d) { const q = p.map((x, i) => x + d[i]), mq = off(q), eq = cost(mq); if (eq < e) { gain = e - eq; p = q; m = mq; e = eq; damp = Math.max(1e-9, damp / 5); break; } } damp *= 4; }
            if (!(gain > 1e-8 * (1e-6 + e))) break;
        }
        if (!best || e < best.e) best = { e, p };
    }
    const x = back(best.p); return { ...x, ...misses181(x, data, b) };
}
/** The chosen arm: the first in the registered order within `near` of the least joint miss. arms: { NAME: { joint } }. */
export const choose181 = (arms) => { const least = Math.min(...BOTH181.arms.map((k) => arms[k].joint)); return BOTH181.arms.find((k) => arms[k].joint <= least + BOTH181.near); };
/** An arm's best setting read: its misses with the figure as it is, a pixel later and earlier (fitted again), and the two readings held out. data: { curves, traces, pixelS, whole, peaks: { speed: pct } }. */
export function read181(x, data) {
    const b = bases181(x.tau, x.lag), set = Object.fromEntries(["name", "arm", "tau", "lag", "K"].filter((k) => k in x).map((k) => [k, x[k]])), moved = [data.pixelS, -data.pixelS].map((s) => fit181(set, data, bases181(x.tau, x.lag, s))), line = Z.line179(x.g), fast = R.fast.map((v) => Z.fastPeak179(x, v, line.at(v))), whole = whole181(x, b);
    return { x, speeds: [x, ...moved].map((q) => q.speeds), partials: [x, ...moved].map((q) => q.partials), whole, wholeMiss: L.rms167(whole, data.whole), slope: line.slope, fast, fastMiss: L.rms167(fast, R.fast.map((v) => data.peaks[v])), need: Object.fromEntries(R.fast.map((v) => [v, Z.need179(x, v, data.peaks[v])])), traces: partials181(x, b) };
}
const holds = (ms) => { const w = ms.map((m) => (m <= BOTH181.holds ? "HOLD" : "FAIL")); return w.every((q) => q === w[0]) ? w[0] : "NOT SETTLED"; };
export const words181 = (a) => ({ speeds: holds(a.speeds), partials: holds(a.partials), whole: a.wholeMiss <= BOTH181.whole ? "FORETOLD" : "NOT FORETOLD", fast: a.fastMiss <= BOTH181.fast ? "FORETOLD" : "NOT FORETOLD" });
export const stands181 = (a) => { const w = words181(a); return w.speeds === "HOLD" && w.partials === "HOLD" && w.whole === "FORETOLD" && w.fast === "FORETOLD"; };
/** The fly's f and g as the chosen arm has them: g at the fast speeds is what each peak needs, null where none does. */
export const target181 = (a) => ({ f: a.x.f, g: { ...a.x.g, ...a.need } });

/** One speed's walk at one power: each cell's mean output in each 5 degrees, and all it puts out from the growth's start to the walk's end: { bins, totals }. */
export function speed181(c, v, expo) {
    const step = P.POP.step, from = c.hold[1] - 1, edge = Array.from({ length: R.bins + 1 }, (_, j) => from + Math.round((j * Z.dwell179(v)) / step)), bins = [], totals = [];
    for (let i = 0; i < c.s.length; i++) { let t = 0; const q = new Array(R.bins).fill(0); for (let j = 0; j < R.bins; j++) { let n = 0; for (let k = edge[j] + 1; k <= edge[j + 1]; k++) if (c.has[k]) { q[j] += G.out153(c.s[i][k], expo); n++; } t += q[j]; if (n) q[j] /= n; } for (let k = edge[R.bins] + 1; k < c.n; k++) if (c.has[k]) t += G.out153(c.s[i][k], expo); bins.push(q); totals.push(t * step); }
    return { bins, totals };
}
/** The model's own f and g at one power from its six speeds { speed: speed181 }: each cell in units of its own total at the reference speed. { expo, f (per cent of its largest), g, apart }. */
export function join181(all, expo) {
    const unit = all[R.ref].totals; if (!unit.every((t) => t > 0)) throw new Error("lplc2Both.own181: a cell with no answer at the reference speed");
    const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length, prof = Object.fromEntries(R.speeds.map((v) => [v, Array.from({ length: R.bins }, (_, j) => mean(all[v].bins.map((q, i) => q[j] / unit[i])))])), shape = Array.from({ length: R.bins }, (_, j) => mean(R.speeds.map((v) => prof[v][j] / mean(prof[v])))), g = Object.fromEntries(BOTH181.speeds.map((v) => [v, mean(all[v].totals.map((t, i) => t / unit[i])) * (v / R.ref)]));
    const at = mean(prof[R.ref]), top = Math.max(...R.speeds.flatMap((v) => prof[v])); return { expo, f: percent181(shape), g, apart: (100 * L.rms167(R.speeds.flatMap((v) => prof[v]), R.speeds.flatMap((v) => shape.map((s) => s * at * g[v])))) / top };
}
/** Both at once, from the cells' sums { speed: course }. */
export const own181 = (courses, expo) => join181(Object.fromEntries(BOTH181.speeds.map((v) => [v, speed181(courses[v], v, expo)])), expo);
/** Numbers in per cent of the largest. */
export const percent181 = (xs) => { const m = Math.max(...xs); return xs.map((x) => (100 * x) / m); };
/** One own f and g beside the target: { size: rms over the sizes in per cent of the largest, speed: the largest over the smallest ratio of the two g, left: the speeds no output gives }. */
export function beside181(own, target) { const at = BOTH181.speeds.filter((v) => target.g[v] !== null), q = at.map((v) => own.g[v] / target.g[v]); return { expo: own.expo, size: L.rms167(own.f, percent181(target.f)), speed: Math.max(...q) / Math.min(...q), left: BOTH181.speeds.filter((v) => target.g[v] === null) }; }
/** A detector's readings over the powers: { bySize, bySpeed, both: [powers with both right] }. */
export function model181(owns, target) { const rows = owns.map((o) => beside181(o, target)), least = (k) => rows.reduce((a, b) => (b[k] < a[k] ? b : a)); return { bySize: least("size"), bySpeed: least("speed"), both: rows.filter((q) => q.size <= BOTH181.size && q.speed <= BOTH181.speed).map((q) => q.expo) }; }

const f2 = (x) => x.toFixed(2), sig = (x) => (x === null ? "none" : String(Number(x.toPrecision(3)))), sizeWord = (q) => `${f2(q.size)} ${q.size <= BOTH181.size ? "RIGHT" : "WRONG"}`, speedWord = (q) => `${f2(q.speed)} ${q.speed <= BOTH181.speed ? "RIGHT" : "WRONG"}`;
const setting = (x) => `decay ${x.tau} s, rise ${x.lag} s${x.K ? `, K ${x.K}` : ""}; g at 2.5, 5: ${sig(x.g[2.5])}, ${sig(x.g[5])}${x.a ? `; a from 20, 40, 60: ${x.a.map(f2).join(", ")}` : ""}`;
/** The verdict, in the registration's words. run: { arms: { NAME: read181 }, own: { DETECTOR: [own181 a power] } }. */
export function verdict181(run) {
    const at = choose181(Object.fromEntries(Object.entries(run.arms).map(([k, a]) => [k, a.x]))), a = run.arms[at], w = words181(a), t = target181(a), left = BOTH181.speeds.filter((v) => t.g[v] === null), ms = Object.entries(run.own).map(([k, o]) => [k, model181(o, t)]), both = ms.filter(([, m]) => m.both.length).map(([k, m]) => `${k} at ${m.both.join(", ")}`);
    return `BOTH: ${Object.entries(run.arms).map(([k, q]) => `${k} ${f2(q.x.joint)}, ${f2(q.x.speeds)}, ${f2(q.x.partials)}`).join("; ")}; CHOSEN ${at} (${setting(a.x)}) SPEEDS ${f2(a.speeds[0])} ${w.speeds}, PARTIALS ${f2(a.partials[0])} ${w.partials}, WHOLE ${f2(a.wholeMiss)} ${w.whole}, FAST ${f2(a.fastMiss)} ${w.fast} ${stands181(a) ? "STANDS" : "DOES NOT STAND"}; `
        + `MODEL ${ms.map(([k, m]) => `${k} SIZE ${sizeWord(m.bySize)} at ${m.bySize.expo}, SPEED ${speedWord(m.bySize)} there; SPEED ${speedWord(m.bySpeed)} at ${m.bySpeed.expo}, SIZE ${sizeWord(m.bySpeed)} there`).join("; ")}; ONE POWER DOES BOTH ${both.length ? both.join("; ") : "none"}${left.length ? ` (no output gives the fly's peak at ${left.join(", ")})` : ""}`;
}
/** A run (brain/lplc2BothRun.json) in lines. */
export function report181(run, data) {
    const list = (xs, d = 0) => xs.map((x) => x.toFixed(d)).join(", "), gs = (g) => BOTH181.speeds.map((v) => sig(g[v])).join(", "), out = [`PART 181: ${run.settings} settings, ${run.counted} cells; ${run.checked}`, `THE FLY: from 5 to 60: ${list(data.whole)}`, ...data.traces.map((t, i) => `THE FLY, partial growth ${i + 1}: ${list(t)}`)];
    for (const [k, a] of Object.entries(run.arms)) {
        const w = words181(a); out.push(`${k}: ${setting(a.x)}: joint ${f2(a.x.joint)}; speeds ${list(a.speeds, 2)} ${w.speeds}; partials ${list(a.partials, 2)} ${w.partials} (each ${list(a.x.each, 1)}); whole ${f2(a.wholeMiss)} ${w.whole}; slope ${f2(a.slope)}; fast ${list(a.fast)} against ${list(R.fast.map((v) => data.peaks[v]))}, ${f2(a.fastMiss)} ${w.fast}; g the fast peaks need ${R.fast.map((v) => sig(a.need[v])).join(", ")}`);
        out.push(`  f ${list(a.x.f)}; whole ${list(a.whole)}`, ...a.traces.map((t, i) => `  partial growth ${i + 1}: ${list(t)}`));
    }
    const at = choose181(Object.fromEntries(Object.entries(run.arms).map(([k, a]) => [k, a.x]))), t = target181(run.arms[at]); out.push(`THE TARGET (${at}): f in per cent ${list(percent181(t.f))}; g at ${BOTH181.speeds.join(", ")}: ${gs(t.g)}`);
    for (const [k, owns] of Object.entries(run.own)) { const m = model181(owns, t); out.push(`${k}, by power (size, speed, apart): ${owns.map((o) => { const q = beside181(o, t); return `${o.expo}: ${list([q.size], 1)}, ${f2(q.speed)}, ${list([o.apart], 1)}`; }).join("; ")}`); for (const [w, q] of [["size", m.bySize], ["speed", m.bySpeed]]) { const o = owns.find((z) => z.expo === q.expo); out.push(`  least ${w} at ${q.expo}: f ${list(o.f)}; g ${gs(o.g)}`); } }
    out.push(`VERDICT: ${verdict181(run)}`); return out;
}
