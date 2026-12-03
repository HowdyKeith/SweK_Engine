// WebGLEngine/tools/ship/flyGainWhichLives.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ON WHICH LIVES THE CORRECTED TALLY GAINS, AS ARITHMETIC (registered in brain/FLY_GAIN_WHICH_LIVES_WIP.md before this file existed). No flight: the many-lives round's committed
// per-life records (brain/flyGainManyLivesRound.jsonl). The split: the even draws give a life's gain (corr less own), the odd draws its own home, so own is never on both sides.
//   Q1  on each set the least-squares slope of gain on own home: t and a 99% bootstrap of the lives (pairs kept), both; FALLS / RISES WITH OWN HOME only if both sets agree
//   Q2  each life's own home over all units; set 2's mean less set 1's: Welch's t and a 99% bootstrap (each set resampled on its own), both
//   Q3  gain on own home and a set-2 indicator over 2,400 lives: the adjusted gap against the unadjusted; ACCOUNTS FOR THE GAP if at most half (a description with a word)
// One stream, mulberry32 seed 20261203: Q1 C26/1, C26/2, C2/1, C2/2, then Q2 C26, C2. The command is tools/ship/takeFlyGainWhichLives.mjs.
//
//   SEED, B, ALPHA, RESULTS, MANY_SHA256, READINGS, WORDS_Q1, WORDS_Q2, WORDS_Q3
//   split(lines, name, k)            { gain, own, gainSwap, ownSwap, ownAll }   per life, 1,200 each
//   ols(x, y)                        { n, b, a, se, t, df, p, r }              the slope's t, its p from the incomplete beta
//   bootSlope(x, y, rng), welch(y1, y2), bootDiff(y1, y2, rng), fit3(x, s, y), q1WordOf(sets), q3WordOf(q3)
//   measure(manyLines), checkRecords(lines, manyFile, manyBad), reading(lines, manyFile, manyBad), readingLines(R), parseArgs(argv)
"use strict";
import * as M from "./flyLifeUnitMean.mjs";
import { regIncBeta } from "./flyLivesCarry.mjs";

export const SEED = 20261203, B = M.B, ALPHA = M.ALPHA, RESULTS = "brain/flyGainWhichLivesRound.jsonl";
export const MANY = "brain/flyGainManyLivesRound.jsonl", MANY_SHA256 = "6d8a17a645849994bfa40d348dbb16c8a2a34228665851d928c2d255484170ac";
export const READINGS = Object.freeze(["C26", "C2"]), N_LIVES = 1200;
export const WORDS_Q1 = Object.freeze(["RISES WITH OWN HOME", "FALLS WITH OWN HOME", "CANNOT BE TOLD"]);
export const WORDS_Q2 = Object.freeze(["SET 2 HIGHER", "SET 2 LOWER", "CANNOT BE TOLD"]);
export const WORDS_Q3 = Object.freeze(["ACCOUNTS FOR THE GAP", "DOES NOT ACCOUNT FOR IT"]);
export const fileOf = M.fileOf, mulberry32 = M.mulberry32;
const meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const tP = (t, df) => Math.min(1, regIncBeta(df / (df + t * t), df / 2, 0.5));

/** The reading's units on set k: C26 the fly records, C2 the tally-trained draw records. Even draws give the gain, odd draws the own home; the swap the other way; ownAll every unit. */
export function split(lines, name, k) {
    const u = lines.filter((r) => r && r.kind === (name === "C26" ? "fly" : "tdraw") && r.set === k), ev = u.filter((r) => r.s % 2 === 0), od = u.filter((r) => r.s % 2 === 1);
    const gainOf = (us) => Array.from({ length: N_LIVES }, (_, l) => us.reduce((s, r) => s + r.corr[l] - r.own[l], 0) / us.length);
    const ownOf = (us) => Array.from({ length: N_LIVES }, (_, l) => us.reduce((s, r) => s + r.own[l], 0) / us.length);
    return { units: [ev.length, od.length], gain: gainOf(ev), own: ownOf(od), gainSwap: gainOf(od), ownSwap: ownOf(ev), ownAll: ownOf(u) };
}
/** Least squares of y on x with an intercept; the slope's t against zero, df n - 2. */
export function ols(x, y) {
    const n = x.length, mx = meanOf(x), my = meanOf(y); let sxx = 0, sxy = 0, syy = 0;
    for (let i = 0; i < n; i++) { const dx = x[i] - mx, dy = y[i] - my; sxx += dx * dx; sxy += dx * dy; syy += dy * dy; }
    const b = sxy / sxx, a = my - b * mx, df = n - 2, ssr = Math.max(0, syy - b * sxy), se = Math.sqrt(ssr / df / sxx), t = b / se;
    return { n, b, a, se, t, df, p: tP(t, df), r: sxy / Math.sqrt(sxx * syy) };
}
/** The percentile 99% interval of the slope: B resamples of the lives, pairs kept. */
export function bootSlope(x, y, rng) {
    const n = x.length, out = new Float64Array(B);
    for (let b = 0; b < B; b++) { let sx = 0, sy = 0, sxx = 0, sxy = 0; for (let i = 0; i < n; i++) { const j = Math.floor(rng() * n), u = x[j], v = y[j]; sx += u; sy += v; sxx += u * u; sxy += u * v; }
        out[b] = (sxy - sx * sy / n) / (sxx - sx * sx / n); }
    out.sort();
    return { lo: out[499], hi: out[99500] };
}
/** Welch's t of mean(y2) - mean(y1), the Welch-Satterthwaite df. */
export function welch(y1, y2) {
    const v = (y) => { const m = meanOf(y); return y.reduce((s, x) => s + (x - m) ** 2, 0) / (y.length - 1); };
    const a = v(y1) / y1.length, c = v(y2) / y2.length, diff = meanOf(y2) - meanOf(y1), t = diff / Math.sqrt(a + c), df = (a + c) ** 2 / (a * a / (y1.length - 1) + c * c / (y2.length - 1));
    return { diff, t, df, p: tP(t, df), mean1: meanOf(y1), mean2: meanOf(y2), sd1: Math.sqrt(v(y1)), sd2: Math.sqrt(v(y2)) };
}
/** The percentile 99% interval of mean(y2) - mean(y1): each set resampled on its own, set 1 first. */
export function bootDiff(y1, y2, rng) {
    const out = new Float64Array(B), rs = (y) => { const n = y.length; let s = 0; for (let i = 0; i < n; i++) s += y[Math.floor(rng() * n)]; return s / n; };
    for (let b = 0; b < B; b++) { const m1 = rs(y1); out[b] = rs(y2) - m1; }
    out.sort();
    return { lo: out[499], hi: out[99500] };
}
/** Least squares of y on [1, x, s]: { a, bx, bs } by the normal equations (Gaussian elimination with partial pivoting). */
export function fit3(x, s, y) {
    const cols = [x.map(() => 1), x, s], A = cols.map((ci) => [...cols.map((cj) => ci.reduce((t, v, i) => t + v * cj[i], 0)), ci.reduce((t, v, i) => t + v * y[i], 0)]);
    for (let c = 0; c < 3; c++) { let p = c; for (let r = c + 1; r < 3; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]];
        for (let r = 0; r < 3; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let j = c; j < 4; j++) A[r][j] -= f * A[c][j]; } }
    return { a: A[0][3] / A[0][0], bx: A[1][3] / A[1][1], bs: A[2][3] / A[2][2] };
}

/** The round's records: a source, four Q1 sets, two Q2 readings, two Q3 readings, in that order. */
export function measure(manyLines) {
    const rng = mulberry32(SEED), out = [{ kind: "source", many: MANY, seed: SEED, B }], S = {};
    for (const name of READINGS) for (const k of [1, 2]) S[name + k] = split(manyLines, name, k);
    for (const name of READINGS) for (const k of [1, 2]) { const d = S[name + k], o = ols(d.own, d.gain), b = bootSlope(d.own, d.gain, rng), w = ols(d.ownSwap, d.gainSwap);
        out.push({ kind: "q1", name, set: k, units: d.units, ...o, pNumeric: M.tPNumeric(o.t, o.df), ...b, swapB: w.b, swapT: w.t, ownMean: meanOf(d.own), ownSd: Math.sqrt(d.own.reduce((s, v) => s + (v - meanOf(d.own)) ** 2, 0) / (N_LIVES - 1)) }); }
    for (const name of READINGS) { const y1 = S[name + 1].ownAll, y2 = S[name + 2].ownAll, w = welch(y1, y2), b = bootDiff(y1, y2, rng);
        out.push({ kind: "q2", name, ...w, pNumeric: M.tPNumeric(w.t, w.df), ...b }); }
    for (const name of READINGS) { const a = S[name + 1], c = S[name + 2], x = [...a.own, ...c.own], s = [...a.own.map(() => 0), ...c.own.map(() => 1)], y = [...a.gain, ...c.gain], f = fit3(x, s, y);
        out.push({ kind: "q3", name, adjusted: f.bs, slope: f.bx, unadjusted: meanOf(c.gain) - meanOf(a.gain) }); }
    return out;
}

const MEMO = new WeakMap();   // the measurement of a many-lives file's lines, once (the bootstraps are seconds)
/** manyFile is { sha256, lines }; manyBad the many-lives round's checkRecords on it (the caller loads the files it rests on). */
export function checkRecords(lines, manyFile, manyBad) {
    if (!manyFile || manyFile.sha256 !== MANY_SHA256) return [`the many-lives round's file is not the one committed (sha256 ${MANY_SHA256.slice(0, 16)}...)`];
    if (manyBad.length) return [`the many-lives round's file fails its own checks: ${manyBad[0]}`];
    let want = MEMO.get(manyFile.lines); if (!want) { want = measure(manyFile.lines); MEMO.set(manyFile.lines, want); }
    const bad = [];
    if (lines.length !== want.length) bad.push(`the records are ${lines.length}, not the ${want.length} registered (a source, four Q1 sets, two Q2 and two Q3 readings)`);
    want.forEach((w, i) => { if (JSON.stringify(lines[i]) !== JSON.stringify(w)) bad.push(i === 0 ? "the source record is not the registered one" : `${w.kind} ${w.name}${w.set ? " on set " + w.set : ""}: not the many-lives file as this library measures it, to the bit`); });
    for (const r of want) {
        if (r.kind === "q1" && (r.n !== N_LIVES || r.units[0] !== r.units[1] || r.units[0] !== (r.name === "C26" ? 24 : 6))) bad.push(`q1 ${r.name} on set ${r.set}: not 1,200 lives and the registered halves`);
        if ((r.kind === "q1" || r.kind === "q2") && !(Math.abs(r.p - r.pNumeric) <= 1e-9 * Math.max(r.p, 1e-300))) bad.push(`${r.kind} ${r.name}${r.set ? " on set " + r.set : ""}: the t's p by the incomplete beta and by the density's integral disagree`);
    }
    return bad;
}
/** A reading's Q1 word from its two sets' words: a direction only if both sets give it. */
export function q1WordOf(sets) { return sets.length === 2 && sets.every((s) => s.word === 0) ? 0 : sets.length === 2 && sets.every((s) => s.word === 1) ? 1 : 2; }
/** Q3: ACCOUNTS (0) if the adjusted gap's size is at most half the unadjusted's. */
export function q3WordOf(q3) { return Math.abs(q3.adjusted) <= Math.abs(q3.unadjusted) / 2 ? 0 : 1; }
/** See the header. A failed check leaves every word null. */
export function reading(lines, manyFile, manyBad) {
    const checks = checkRecords(lines, manyFile, manyBad), out = { checks, readings: null };
    if (checks.length) return out;
    const readings = READINGS.map((name) => {
        const q1 = lines.filter((r) => r.kind === "q1" && r.name === name).map((r) => ({ ...r, ...M.wordOf({ p: r.p, mean: r.b, lo: r.lo, hi: r.hi }) }));
        const q1word = q1WordOf(q1);
        const q2r = lines.find((r) => r.kind === "q2" && r.name === name), q2 = { ...q2r, ...M.wordOf({ p: q2r.p, mean: q2r.diff, lo: q2r.lo, hi: q2r.hi }) };
        const q3 = lines.find((r) => r.kind === "q3" && r.name === name), q3word = q3WordOf(q3);
        return { name, q1, q1word, q2, q3, q3word };
    });
    return { ...out, readings };
}
export function readingLines(R) {
    const out = [], e = (x) => x.toExponential(3), f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), dir = (i) => ["ABOVE", "BELOW", "CANNOT"][i];
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: the many-lives file as committed and passing its round's checks; every record that file as measured here, to the bit; each t's p the same by the incomplete beta and the density's integral");
    for (const r of R.readings) {
        out.push("", r.name);
        for (const s of r.q1) out.push(`  Q1 set ${s.set}: slope ${f(s.b)} (se ${s.se.toFixed(4)}), t ${s.t.toFixed(2)}, p ${e(s.p)} ${dir(s.wt)} | 99% [${f(s.lo)}, ${f(s.hi)}] ${dir(s.wb)}: ${dir(s.word)}; r ${f(s.r)}, own home ${s.ownMean.toFixed(4)} sd ${s.ownSd.toFixed(4)}; halves swapped slope ${f(s.swapB)} t ${s.swapT.toFixed(2)}`);
        out.push(`  Q1 -> ${WORDS_Q1[r.q1word]}`);
        const q = r.q2;
        out.push(`  Q2 own home set 1 ${q.mean1.toFixed(4)} (sd ${q.sd1.toFixed(4)}), set 2 ${q.mean2.toFixed(4)} (sd ${q.sd2.toFixed(4)}): set 2 less set 1 ${f(q.diff)}, t ${q.t.toFixed(2)} (df ${q.df.toFixed(1)}), p ${e(q.p)} ${dir(q.wt)} | 99% [${f(q.lo)}, ${f(q.hi)}] ${dir(q.wb)}`);
        out.push(`  Q2 -> ${WORDS_Q2[q.word]}`);
        out.push(`  Q3 the gap (even draws' gain) unadjusted ${f(r.q3.unadjusted)}, adjusted for own home ${f(r.q3.adjusted)} (own home's slope ${f(r.q3.slope)})`);
        out.push(`  Q3 -> ${WORDS_Q3[r.q3word]}`);
    }
    return out;
}
export function parseArgs(argv) { if (!Array.isArray(argv) || argv.length !== 1 || !["run", "read"].includes(argv[0])) return null; return { cmd: argv[0] }; }
