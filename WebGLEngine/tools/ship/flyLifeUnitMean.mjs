// WebGLEngine/tools/ship/flyLifeUnitMean.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE FEW-HUNDREDTHS GAINS ON THE MEAN WITH THE LIFE AS THE UNIT, AS ARITHMETIC (registered in brain/FLY_LIFE_UNIT_MEAN_WIP.md before this file existed). No flight: the life-unit
// audit's committed per-life records (brain/flyAuditLifeUnitRound.jsonl), each reading's per-life means as the audit's library computes them, twelve sets of lives (the eleven readings,
// C2 on HELD-A and HELD-B). On each set two tests of the mean over lives: Student's one-sample t (two-sided, alpha 0.01, its p from the lives-carry round's incomplete beta), and a
// percentile 99% bootstrap interval (100,000 resamples, mulberry32 seed 20261201, one stream over the sets in the registration's order). A set's word is a direction only if both tests
// give it; a reading's MEAN HOLDS if its word is the round's committed word (C2 on both sets). The command is tools/ship/takeFlyLifeUnitMean.mjs.
//
//   SEED, B, ALPHA, RESULTS, AUDIT_SHA256, SETS, WORDS_OUT
//   mulberry32(seed)                 the stream: a function giving [0, 1)
//   tTest(d)                         { n, mean, sd, t, df, p }            p from the incomplete beta
//   tPNumeric(t, df)                 the same two-sided p by Simpson's rule over the t density (the check)
//   bootstrap(d, rng)                { lo, hi }                           the 500th and 99,501st of the B sorted resampled means
//   describe(d)                      { median, skew, carry }              carry: the fewest lives, largest first in the mean's direction, whose sum reaches the whole sum
//   measure(auditLines)              the round's records: one "source" and one "set" record per set, in order
//   checkRecords(lines, auditLines, auditBad)    [] when the records are the audit file's, as this library computes them, to the bit
//   wordOf(r)                        { wt, wb, word }                     the t's direction, the interval's, and the set's (a direction only if both give it)
//   reading(lines, auditLines, auditBad), readingLines(R), parseArgs(argv)
"use strict";
import { createHash } from "node:crypto";
import * as A from "./flyAuditLifeUnit.mjs";
import { lnGamma, regIncBeta } from "./flyLivesCarry.mjs";

export const SEED = 20261201, B = 100000, ALPHA = 0.01, RESULTS = "brain/flyLifeUnitMeanRound.jsonl";
export const AUDIT_SHA256 = "681fb5e115c760f810aee1fdec75df09bb9b5aa9de070a1aac17b6bae5ec486c";
/** The twelve sets in the registration's order: each reading once, C2 on A then B. */
export const SETS = Object.freeze(A.READINGS.flatMap((R) => (R.units === "tdraws" ? ["A", "B"].map((k) => ({ name: R.name, set: k })) : [{ name: R.name, set: null }])).map(Object.freeze));
export const VERDICTS = Object.freeze(["MEAN HOLDS", "MEAN DOES NOT HOLD"]);

export function mulberry32(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length;

/** Student's one-sample t of the mean against zero; two-sided p = I_{df/(df+t^2)}(df/2, 1/2). */
export function tTest(d) {
    const n = d.length, mean = meanOf(d), sd = Math.sqrt(d.reduce((s, x) => s + (x - mean) ** 2, 0) / (n - 1)), t = mean / (sd / Math.sqrt(n)), df = n - 1;
    return { n, mean, sd, t, df, p: Math.min(1, regIncBeta(df / (df + t * t), df / 2, 0.5)) };
}
/** The two-sided p by Simpson's rule over the t density from |t| to |t| + 200 (the check; nothing reads a word from it). */
export function tPNumeric(t, df) {
    const lc = lnGamma((df + 1) / 2) - lnGamma(df / 2) - 0.5 * Math.log(df * Math.PI), f = (x) => Math.exp(lc - ((df + 1) / 2) * Math.log1p(x * x / df));
    const a = Math.abs(t), m = 400000, h = 200 / m; let s = f(a) + f(a + 200);
    for (let i = 1; i < m; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
    return Math.min(1, 2 * s * h / 3);
}
/** The percentile 99% interval of the mean: B resamples of the lives with replacement from rng. */
export function bootstrap(d, rng) {
    const n = d.length, means = new Float64Array(B);
    for (let b = 0; b < B; b++) { let s = 0; for (let i = 0; i < n; i++) s += d[Math.floor(rng() * n)]; means[b] = s / n; }
    means.sort();
    return { lo: means[499], hi: means[99500] };
}
export function describe(d) {
    const n = d.length, s = [...d].sort((x, y) => x - y), median = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2, mean = meanOf(d);
    const m2 = d.reduce((a, x) => a + (x - mean) ** 2, 0) / n, m3 = d.reduce((a, x) => a + (x - mean) ** 3, 0) / n, sum = d.reduce((a, b) => a + b, 0);
    const ord = mean >= 0 ? [...d].sort((x, y) => y - x) : [...d].sort((x, y) => x - y);
    let carry = 0, c = 0; while (carry < n && (mean >= 0 ? c < sum : c > sum)) c += ord[carry++];
    return { median, skew: m3 / m2 ** 1.5, carry };
}
/** A set's word: 0 the first word (above), 1 the second (below), 2 CANNOT -- a direction only if the t (p at or under alpha) and the interval (clear of zero) both give it. */
export function wordOf(r) { const wt = r.p <= ALPHA ? (r.mean > 0 ? 0 : 1) : 2, wb = r.lo > 0 ? 0 : r.hi < 0 ? 1 : 2; return { wt, wb, word: wt === wb ? wt : 2 }; }

/** See the header. */
export function setLives(auditLines, S) { const R = A.READINGS.find((x) => x.name === S.name); return S.set ? A.lifeMeans(auditLines, R, S.set) : A.lifeMeans(auditLines, R); }
export function measure(auditLines) {
    const rng = mulberry32(SEED), out = [{ kind: "source", audit: A.RESULTS, seed: SEED, B }];
    for (const S of SETS) { const d = setLives(auditLines, S), t = tTest(d), b = bootstrap(d, rng), x = describe(d);
        out.push({ kind: "set", name: S.name, set: S.set, ...t, pNumeric: tPNumeric(t.t, t.df), ...b, ...x }); }
    return out;
}
export function fileOf(bytes) { return { sha256: createHash("sha256").update(bytes).digest("hex"), lines: bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) }; }

/** auditFile is { sha256, lines }; auditBad is the audit library's checkRecords on it (the caller loads the files it rests on). */
export function checkRecords(lines, auditFile, auditBad) {
    if (!auditFile || auditFile.sha256 !== AUDIT_SHA256) return [`the audit's results file is not the one committed (sha256 ${AUDIT_SHA256.slice(0, 16)}...)`];
    if (auditBad.length) return [`the audit's file fails the audit's own checks: ${auditBad[0]}`];
    const bad = [], want = measure(auditFile.lines);
    if (lines.length !== want.length) bad.push(`the records are ${lines.length}, not the ${want.length} registered (a source and twelve sets)`);
    want.forEach((w, i) => { const g = lines[i]; if (JSON.stringify(g) !== JSON.stringify(w)) bad.push(i === 0 ? "the source record is not the registered one" : `${w.name}${w.set ? " on " + w.set : ""}: not the audit file's lives as this library measures them, to the bit`); });
    for (const r of want.slice(1)) {
        if (r.n !== (r.name === "C26" ? A.HELD_C.length : 200)) bad.push(`${r.name}: its n is not its lives' count`);
        if (!(Math.abs(r.p - r.pNumeric) <= 1e-9 * Math.max(r.p, 1e-300))) bad.push(`${r.name}${r.set ? " on " + r.set : ""}: the t's p by the incomplete beta and by the density's integral disagree`);
    }
    return bad;
}
/** See the header. A failed check leaves every reading null. */
export function reading(lines, auditFile, auditBad) {
    const checks = checkRecords(lines, auditFile, auditBad), out = { checks, readings: null, held: null };
    if (checks.length) return out;
    const sets = lines.filter((r) => r.kind === "set").map((r) => ({ ...r, ...wordOf(r) }));
    const readings = A.READINGS.map((R) => { const ss = sets.filter((s) => s.name === R.name); return { name: R.name, committed: R.word, sets: ss, verdict: ss.every((s) => s.word === R.word) ? VERDICTS[0] : VERDICTS[1] }; });
    return { ...out, readings, held: readings.filter((r) => r.verdict === VERDICTS[0]).map((r) => r.name) };
}
export function readingLines(R) {
    const out = [], e = (x) => x.toExponential(3), f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), dir = (i) => ["BETTER/ABOVE", "WORSE/BELOW", "CANNOT"][i];
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: the audit's file as committed and passing the audit's checks; every record the audit file's lives as measured here, to the bit; each t's p the same by the incomplete beta and the density's integral");
    out.push("", "reading  committed     the mean with the life as the unit (t | bootstrap 99%)");
    for (const r of R.readings) {
        out.push(`  ${r.name.padEnd(5)} ${dir(r.committed).padEnd(13)} ` + r.sets.map((s) => `${s.set ? s.set + ": " : ""}mean ${f(s.mean)}, sd ${s.sd.toFixed(4)}, t ${s.t.toFixed(2)}, p ${e(s.p)} ${dir(s.wt)} | [${f(s.lo)}, ${f(s.hi)}] ${dir(s.wb)}; median ${f(s.median)}, skew ${s.skew.toFixed(2)}, ${s.carry} lives carry it: ${dir(s.word)}`).join(" || ") + `  -> ${r.verdict}`);
    }
    out.push("", `${R.held.length} of ${R.readings.length} hold: ${R.held.join(", ") || "none"}`);
    return out;
}
export function parseArgs(argv) { if (!Array.isArray(argv) || argv.length !== 1 || !["run", "read"].includes(argv[0])) return null; return { cmd: argv[0] }; }
