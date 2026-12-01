// WebGLEngine/tools/ship/flyLifeSetsExchangeable.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// DO THE FLY ROUNDS' LIFE SETS DIFFER BY WHERE THEIR SEEDS START, AS ARITHMETIC (registered in brain/FLY_LIFE_SETS_EXCHANGEABLE_WIP.md before this file existed). No flight. A life's stream is
// brain/rl/compassEnv.mjs's xorshift32 on the life's number unscrambled; its first five draws u1..u5 are the landmarks (azimuth, strength, twice) and the first gust's wait.
//   Q1  on each of the many-lives round's two sets, each draw against the uniform: one-sample Kolmogorov-Smirnov; NOT UNIFORM if any p <= 0.002, the reading only if both sets are
//   Q2  each draw, SET_1 against SET_2: two-sample KS; THE SETS DIFFER if any p <= 0.002
//   Q3  own home (the 48 C26 fly records' mean) on the draws (cos and sin of the azimuths, the strengths, the wait) and a set-2 indicator over 2,400 lives: ACCOUNT FOR THE GAP if the
//       adjusted gap is at most half the unadjusted; C2's own home the same, described
// The command is tools/ship/takeFlyLifeSetsExchangeable.mjs.
//
//   P_CUT, RESULTS, MANY, MANY_SHA256, WORDS_Q1, WORDS_Q2, WORDS_Q3
//   drawsOf(seed), saltedOf(seed)    the life's first five draws; the 26-type scene's salted stream's first four
//   ksP(lambda), ks1(u), ks2(a, b)   Stephens' asymptotic p; { n, D, p }
//   lsq(cols, y)                     { coef, r2 } least squares by the normal equations
//   measure(manyLines, sets), checkRecords(lines, manyFile, manyBad, sets), reading(lines, manyFile, manyBad, sets), readingLines(R), parseArgs(argv)
"use strict";
import { stream } from "../../brain/rl/compassEnv.mjs";
import { SCENE_SALT } from "../../brain/rl/typedSceneEnv.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as PG from "./flyGainManyLives.mjs";

export const P_CUT = 0.002, RESULTS = "brain/flyLifeSetsExchangeableRound.jsonl", MANY = PG.RESULTS, MANY_SHA256 = "6d8a17a645849994bfa40d348dbb16c8a2a34228665851d928c2d255484170ac";
export const WORDS_Q1 = Object.freeze(["NOT UNIFORM", "CANNOT BE TOLD"]), WORDS_Q2 = Object.freeze(["THE SETS DIFFER", "CANNOT BE TOLD"]), WORDS_Q3 = Object.freeze(["ACCOUNT FOR THE GAP", "DO NOT ACCOUNT FOR IT"]);
export const DRAWS = Object.freeze(["u1 azimuth 1", "u2 strength 1", "u3 azimuth 2", "u4 strength 2", "u5 first gust's wait"]);
export const fileOf = M.fileOf;
const TAU = 2 * Math.PI, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length;

/** The life's first five draws, as CompassEnv.reset takes them. */
export function drawsOf(seed) { const r = stream(seed); return [r(), r(), r(), r(), r()]; }
/** The 26-type scene's salted stream's first four (TypedHomeEnv's second class). */
export function saltedOf(seed) { const r = stream((seed ^ SCENE_SALT) >>> 0); return [r(), r(), r(), r()]; }

/** Kolmogorov's Q(lambda) = 2 sum (-1)^(k-1) exp(-2 k^2 lambda^2), 100 terms; 1 below lambda 0.2, where the series has not converged and Q is 1 to nine places. */
export function ksP(lambda) { if (!(lambda >= 0.2)) return 1; let s = 0; for (let k = 1; k <= 100; k++) s += (k % 2 ? 1 : -1) * Math.exp(-2 * k * k * lambda * lambda); return Math.min(1, Math.max(0, 2 * s)); }
const stephens = (ne, D) => ksP((Math.sqrt(ne) + 0.12 + 0.11 / Math.sqrt(ne)) * D);
/** One sample against the uniform on [0, 1). */
export function ks1(u) {
    const x = [...u].sort((a, b) => a - b), n = x.length; let D = 0;
    for (let i = 0; i < n; i++) D = Math.max(D, (i + 1) / n - x[i], x[i] - i / n);
    return { n, D, p: stephens(n, D) };
}
/** Two samples: the largest gap between their empirical distributions. */
export function ks2(a, b) {
    const x = [...a].sort((p, q) => p - q), y = [...b].sort((p, q) => p - q), n = x.length, m = y.length; let i = 0, j = 0, D = 0;
    while (i < n && j < m) { const v = Math.min(x[i], y[j]); while (i < n && x[i] <= v) i++; while (j < m && y[j] <= v) j++; D = Math.max(D, Math.abs(i / n - j / m)); }
    return { n: [n, m], D, p: stephens(n * m / (n + m), D) };
}
/** Least squares of y on the columns (an intercept is one of them if wanted): Gauss-Jordan on the normal equations with partial pivoting. */
export function lsq(cols, y) {
    const c = cols.length, A = cols.map((ci) => [...cols.map((cj) => ci.reduce((t, v, i) => t + v * cj[i], 0)), ci.reduce((t, v, i) => t + v * y[i], 0)]);
    for (let k = 0; k < c; k++) { let p = k; for (let r = k + 1; r < c; r++) if (Math.abs(A[r][k]) > Math.abs(A[p][k])) p = r; [A[k], A[p]] = [A[p], A[k]];
        for (let r = 0; r < c; r++) if (r !== k) { const f = A[r][k] / A[k][k]; for (let j = k; j <= c; j++) A[r][j] -= f * A[k][j]; } }
    const coef = A.map((row, k) => row[c] / row[k]), my = meanOf(y); let ssr = 0, sst = 0;
    for (let i = 0; i < y.length; i++) { let f = 0; for (let k = 0; k < c; k++) f += coef[k] * cols[k][i]; ssr += (y[i] - f) ** 2; sst += (y[i] - my) ** 2; }
    return { coef, r2: 1 - ssr / sst };
}
/** Each life's own home on set k: the mean of own over the reading's records (C26 the fly records, C2 the tally-trained draws). */
export function ownOf(lines, name, k, n = 1200) { const u = lines.filter((r) => r && r.kind === (name === "C26" ? "fly" : "tdraw") && r.set === k); return Array.from({ length: n }, (_, l) => u.reduce((s, r) => s + r.own[l], 0) / u.length); }

/** The round's records: a source, Q1 on each set, Q2, Q3 for C26 then C2. sets is { 1: lives, 2: lives } -- the round's are PG.SETS, which only the command and the gate's verdict pass. */
export function measure(manyLines, sets) {
    if (!sets || !Array.isArray(sets[1]) || !Array.isArray(sets[2])) throw new Error("flyLifeSetsExchangeable.measure: the two sets of lives are named by the caller");
    const out = [{ kind: "source", many: MANY, pCut: P_CUT }], D = { 1: sets[1].map(drawsOf), 2: sets[2].map(drawsOf) }, Sd = { 1: sets[1].map(saltedOf), 2: sets[2].map(saltedOf) };
    const col = (rows, j) => rows.map((r) => r[j]);
    for (const k of [1, 2]) { const t = DRAWS.map((_, j) => ks1(col(D[k], j))), s = [0, 1, 2, 3].map((j) => ks1(col(Sd[k], j)));
        out.push({ kind: "q1", set: k, D: t.map((x) => x.D), p: t.map((x) => x.p), means: DRAWS.map((_, j) => meanOf(col(D[k], j))), saltD: s.map((x) => x.D), saltP: s.map((x) => x.p) }); }
    { const t = DRAWS.map((_, j) => ks2(col(D[1], j), col(D[2], j))), s = [0, 1, 2, 3].map((j) => ks2(col(Sd[1], j), col(Sd[2], j)));
        out.push({ kind: "q2", D: t.map((x) => x.D), p: t.map((x) => x.p), saltD: s.map((x) => x.D), saltP: s.map((x) => x.p) }); }
    const rows = [...D[1], ...D[2]], one = rows.map(() => 1), ind = rows.map((_, i) => (i < D[1].length ? 0 : 1));
    const feats = [one, rows.map((u) => Math.cos(TAU * u[0])), rows.map((u) => Math.sin(TAU * u[0])), rows.map((u) => u[1]), rows.map((u) => Math.cos(TAU * u[2])), rows.map((u) => Math.sin(TAU * u[2])), rows.map((u) => u[3]), rows.map((u) => u[4])];
    for (const name of ["C26", "C2"]) { const y1 = ownOf(manyLines, name, 1, sets[1].length), y2 = ownOf(manyLines, name, 2, sets[2].length), y = [...y1, ...y2], f = lsq([...feats, ind], y), g = lsq(feats, y);
        out.push({ kind: "q3", name, adjusted: f.coef[8], unadjusted: meanOf(y2) - meanOf(y1), r2: f.r2, r2NoSet: g.r2, coef: f.coef }); }
    return out;
}
const MEMO = new WeakMap();   // a many-lives file's measurement, once
/** manyFile is { sha256, lines }; manyBad the many-lives round's checkRecords on it (the caller loads what it rests on). */
export function checkRecords(lines, manyFile, manyBad, sets) {
    if (!manyFile || manyFile.sha256 !== MANY_SHA256) return [`the many-lives round's file is not the one committed (sha256 ${MANY_SHA256.slice(0, 16)}...)`];
    if (manyBad.length) return [`the many-lives round's file fails its own checks: ${manyBad[0]}`];
    let want = MEMO.get(manyFile.lines); if (!want || want.sets !== sets) { want = { sets, recs: measure(manyFile.lines, sets) }; MEMO.set(manyFile.lines, want); } want = want.recs;
    const bad = [];
    if (lines.length !== want.length) bad.push(`the records are ${lines.length}, not the ${want.length} registered (a source, Q1 on two sets, Q2, Q3 twice)`);
    want.forEach((w, i) => { if (JSON.stringify(lines[i]) !== JSON.stringify(w)) bad.push(i === 0 ? "the source record is not the registered one" : `${w.kind}${w.set ? " on set " + w.set : ""}${w.name ? " " + w.name : ""}: not the lives and the many-lives file as this library measures them, to the bit`); });
    return bad;
}
/** The words: a set NOT UNIFORM (0) if any p is at or under P_CUT; the reading only if both sets are; the sets DIFFER likewise; Q3 ACCOUNTS (0) if |adjusted| <= |unadjusted| / 2. */
export const anyBelow = (ps) => (ps.some((p) => p <= P_CUT) ? 0 : 1);
export function q1WordOf(sets) { return sets.length === 2 && sets.every((s) => anyBelow(s.p) === 0) ? 0 : 1; }
export function q3WordOf(q) { return Math.abs(q.adjusted) <= Math.abs(q.unadjusted) / 2 ? 0 : 1; }
/** See the header. A failed check leaves every word null. */
export function reading(lines, manyFile, manyBad, sets) {
    const checks = checkRecords(lines, manyFile, manyBad, sets), out = { checks, q1: null };
    if (checks.length) return out;
    const q1 = lines.filter((r) => r.kind === "q1").map((r) => ({ ...r, word: anyBelow(r.p), saltWord: anyBelow(r.saltP) })), q2 = lines.find((r) => r.kind === "q2"), q3 = lines.filter((r) => r.kind === "q3");
    return { ...out, q1, q1word: q1WordOf(q1), q2: { ...q2, word: anyBelow(q2.p), saltWord: anyBelow(q2.saltP) }, q3: q3.map((r) => ({ ...r, word: q3WordOf(r) })) };
}
export function readingLines(R) {
    const out = [], e = (x) => x.toExponential(2), f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4);
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: the many-lives file as committed and passing its round's checks; every record the lives and that file as measured here, to the bit");
    out.push("", "Q1 each set's first five draws against the uniform (KS D, p; mean)");
    for (const s of R.q1) { out.push(`  set ${s.set}: ` + DRAWS.map((d, j) => `${d.split(" ")[0]} D ${s.D[j].toFixed(4)} p ${e(s.p[j])} mean ${s.means[j].toFixed(3)}`).join(" | ") + ` -> ${WORDS_Q1[s.word]}`);
        out.push(`         the salted stream (described): ` + s.saltP.map((p, j) => `v${j + 1} D ${s.saltD[j].toFixed(4)} p ${e(p)}`).join(" | ") + ` -> ${WORDS_Q1[s.saltWord]}`); }
    out.push(`  Q1 -> ${WORDS_Q1[R.q1word]}`);
    out.push("", "Q2 SET_1 against SET_2, each draw (two-sample KS D, p)");
    out.push("  " + DRAWS.map((d, j) => `${d.split(" ")[0]} D ${R.q2.D[j].toFixed(4)} p ${e(R.q2.p[j])}`).join(" | "));
    out.push("  the salted stream (described): " + R.q2.saltP.map((p, j) => `v${j + 1} D ${R.q2.saltD[j].toFixed(4)} p ${e(p)}`).join(" | ") + ` -> ${WORDS_Q2[R.q2.saltWord]}`);
    out.push(`  Q2 -> ${WORDS_Q2[R.q2.word]}`);
    out.push("", "Q3 own home on the first draws and a set-2 indicator, 2,400 lives");
    for (const q of R.q3) out.push(`  ${q.name}${q.name === "C2" ? " (described)" : ""}: gap unadjusted ${f(q.unadjusted)}, adjusted ${f(q.adjusted)}; R squared ${q.r2.toFixed(4)} (without the indicator ${q.r2NoSet.toFixed(4)}) -> ${WORDS_Q3[q.word]}`);
    out.push(`  Q3 -> ${WORDS_Q3[R.q3[0].word]}`);
    return out;
}
export function parseArgs(argv) { if (!Array.isArray(argv) || argv.length !== 1 || !["run", "read"].includes(argv[0])) return null; return { cmd: argv[0] }; }
