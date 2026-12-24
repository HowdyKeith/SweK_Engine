// WebGLEngine/tools/ship/flyGainWhereToCorrect.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// CORRECT ONLY ON THE WAY HOME, OR ALL THE WAY (registered in brain/FLY_GAIN_WHERE_TO_CORRECT_WIP.md before this file existed). The 48 committed flies on all 1,500 lives of two fresh mixed sets,
// K13 = mixedLives(930000000, 1500) and K14 = mixedLives(940000000, 1500), in the scene whose gusts have a stream of their own (brain/rl/gustDrawEnv.mjs). Two flights a fly and life in the same gusts:
// CORR and AFTER (brain/rl/splitTally.mjs's (2, 2) and (0, 2), tau 175). The fly at place i of the 48 flies in gust draw i + 1.
//   Q1  a life's AFTER - CORR, the mean over the 48 flies
//   Q2  the same, signed + on an easy life and - on a hard one: the even flies' difference on the odd flies' sorting and the odd flies' on the even ones', the mean of the two
// Each on the many-lives rule (Student's t and a 99% percentile bootstrap, 100,000 resamples, mulberry32 seed 20261225, one stream Q1 K13, Q1 K14, Q2 K13, Q2 K14); a word needs both sets. The command
// is tools/ship/takeFlyGainWhereToCorrect.mjs; the gate tools/ship/flyGainWhereToCorrect-selfcheck.mjs.
//
//   BASES, K13, K14, SETS, NAMES, N_LIVES, RESULTS, SEED, TIE, RECHECK, WAYS, KEYS, WORDS, ARMS, SEEDS, HL_SHA256
//   drawOf(arm, s), halfOf(arm, s)       a fly's gust draw (1 to 48) and its half (0 even, 1 odd)
//   flyOne(arm, s, k, F, lives?, tie?), livesOf(records), crossed(D, S), checkRecords(lines, ALL, hlFile), reading(...same), readingLines(R), parseArgs(argv), fileOf(bytes)
"use strict";
import * as H from "./flyGainHardLives.mjs";
import * as EC from "./flyGainEvenCut.mjs";
import * as SO from "./flyGainSetOff.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import { SplitTally } from "../../brain/rl/splitTally.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";

export const BASES = Object.freeze({ 13: 930000000, 14: 940000000 }), N_LIVES = 1500;
export const K13 = mixedLives(BASES[13], N_LIVES), K14 = mixedLives(BASES[14], N_LIVES), SETS = Object.freeze({ 13: K13, 14: K14 }), NAMES = Object.freeze([13, 14]);
export const RESULTS = "brain/flyGainWhereToCorrectRound.jsonl", SEED = 20261225, TIE = 3, RECHECK = 50, HL_SHA256 = "72d1c61927a20fe97943d3bc0bc89013fa431b8de421d44193db3273cbbb96ae";
export const { ARMS, SEEDS, fileOf } = H, TAU = H.TAU, WAYS = Object.freeze({ corr: SO.WAYS.corr, after: SO.WAYS.after }), KEYS = Object.freeze(Object.keys(WAYS));
const O = "CORRECTING ONLY ON THE WAY HOME", L = `THE LEAD OF ${O}`;
export const WORDS = Object.freeze({
    Q1: Object.freeze([`${O} FINDS HOME BETTER THAN CORRECTING ALL THE WAY`, `${O} FINDS HOME WORSE THAN CORRECTING ALL THE WAY`, `${O} CANNOT BE TOLD FROM CORRECTING ALL THE WAY`]),
    Q2: Object.freeze([`${L} IS LARGER ON THE EASY LIVES THAN ON THE HARD ONES`, `${L} IS SMALLER ON THE EASY LIVES THAN ON THE HARD ONES`, `${L} CANNOT BE TOLD TO DIFFER BETWEEN THE EASY LIVES AND THE HARD ONES`]),
});
const J = JSON.stringify, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length, setName = (k) => `K${k}`;

/** The gust draw a fly flies in: no two of the 48 are the same. */
export const drawOf = (arm, s) => H.placeOf(arm, s) + 1;
/** The half of the flies it is in: 0 at an even place, 1 at an odd one. */
export const halfOf = (arm, s) => H.placeOf(arm, s) % 2;
/** One fly on a set's lives, both ways in its own gusts; on K13 the tie, K11's first TIE lives in its measuring gusts of the hard-lives round. */
export function flyOne(arm, s, k, F, lives = SETS[k], tie = k === 13 ? H.K11.slice(0, TIE) : null) {
    if (!NAMES.includes(k)) throw new Error(`flyGainWhereToCorrect.flyOne: the set is 13 or 14, got ${k}`);
    const c = N.committedOf(arm, s, F), mk = (w) => new SplitTally(T.flyOf("HOMEP", s, c.weights), WAYS[w][0], WAYS[w][1], TAU), out = { kind: "fly", arm, s, set: k, weightsHash: c.weightsHash };
    for (const w of KEYS) out[w] = lives.map((x) => H.lifeIn(mk(w), x, drawOf(arm, s)));
    if (tie) out.tie = Object.fromEntries(KEYS.map((w) => [w, tie.map((x) => H.lifeIn(mk(w), x, H.drawsOf(arm, s).measure))]));
    return out;
}

const okArr = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && x >= 0 && x <= 1);
/** See the header. hlFile { sha256, lines } is the hard-lives round's committed file, which the tie is held to. */
export function checkRecords(lines, ALL, hlFile) {
    if (!hlFile || hlFile.sha256 !== HL_SHA256) return [`the hard-lives round's results file is not the one committed (sha256 ${HL_SHA256.slice(0, 16)}...)`];
    const bad = [], F = A.flightF(ALL), fl = lines.filter((r) => r && r.kind === "fly");
    for (const arm of ARMS) for (const s of SEEDS) for (const k of NAMES) { const c = fl.filter((r) => r.arm === arm && r.s === s && r.set === k).length; if (c !== 1) bad.push(`${arm} draw ${s} on ${setName(k)} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["fly", "recheck"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind === "recheck") continue;
        const id = `${r.arm} draw ${r.s} on ${setName(r.set)}`; let c = null; try { c = N.committedOf(r.arm, r.s, F); } catch { c = null; }
        if (!c || !NAMES.includes(r.set)) { bad.push(`${id} is not a registered fly`); continue; }
        if (r.weightsHash !== c.weightsHash) bad.push(`${id} is not its arm's committed weights`);
        if (!KEYS.every((key) => okArr(r[key], N_LIVES))) bad.push(`${id} does not hold a home in [0, 1] for every life both ways`);
        if (r.set === 13) {
            const h = hlFile.lines.find((x) => x.kind === "fly" && x.arm === r.arm && x.s === r.s && x.set === 11);
            if (!r.tie || !h || !KEYS.every((w) => J(r.tie[w]) === J(h[w].slice(0, TIE)))) bad.push(`${id}: its tie lives are not the hard-lives round's CORR and AFTER homes on K11 to the bit (NOT THE SAME FLIGHT)`);
        } else if (r.tie !== undefined) bad.push(`${id} carries a tie, which only K13 does`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = fl.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0] && r.set === 13);
    if (re.length !== 1 || !first || !KEYS.every((key) => first[key] && J(re[0][key]) === J(first[key].slice(0, RECHECK)))) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time on K13's first ${RECHECK} lives is not there once the same`);
    return bad;
}
/** Over some flies' records: each life's mean AFTER - CORR and its mean home both ways. */
export function livesOf(u) { const n = u[0].corr.length, at = (f) => Array.from({ length: n }, (_, l) => meanOf(u.map((r) => f(r, l)))); return { d: at((r, l) => r.after[l] - r.corr[l]), score: at((r, l) => (r.after[l] + r.corr[l]) / 2) }; }
/** Two halves' differences D and scores S: each half's difference on the OTHER half's sorting. x is a life's signed number (+ easy), hard and easy the means of the two halves' differences there. */
export function crossed(D, S) {
    const lo = S.map(EC.cutOn), on = (want) => meanOf([0, 1].flatMap((h) => D[h].filter((_, l) => lo[1 - h][l] === want)));
    return { x: D[0].map((_, l) => ((lo[1][l] ? -D[0][l] : D[0][l]) + (lo[0][l] ? -D[1][l] : D[1][l])) / 2), hard: on(true), easy: on(false), agree: lo[0].filter((v, l) => v === lo[1][l]).length };
}
const one = (d, rng) => { const t = M.tTest(d), b = M.bootstrap(d, rng); return { ...t, ...b, ...M.wordOf({ ...t, ...b }) }; };
const corrOf = (a, b) => { const p = meanOf(a), q = meanOf(b); let x = 0, y = 0, z = 0; a.forEach((v, i) => { x += (v - p) * (b[i] - q); y += (v - p) ** 2; z += (b[i] - q) ** 2; }); return x / Math.sqrt(y * z); };
/** See the header. A failed check leaves the reading null. */
export function reading(lines, ALL, hlFile) {
    const checks = checkRecords(lines, ALL, hlFile), out = { checks, Q: null };
    if (checks.length) return out;
    const rng = M.mulberry32(SEED), per = NAMES.map((k) => {
        const u = lines.filter((r) => r.kind === "fly" && r.set === k), all = livesOf(u), h = [0, 1].map((z) => livesOf(u.filter((r) => halfOf(r.arm, r.s) === z))), c = crossed(h.map((v) => v.d), h.map((v) => v.score));
        const flyD = u.map((r) => ({ arm: r.arm, d: meanOf(r.after) - meanOf(r.corr) }));
        return { q: [all.d, c.x], hard: c.hard, easy: c.easy, agree: c.agree, r: corrOf(h[0].score, h[1].score), mean: Object.fromEntries(KEYS.map((key) => [key, meanOf(u.map((r) => meanOf(r[key])))])),
            arms: Object.fromEntries(ARMS.map((a) => [a, meanOf(flyD.filter((x) => x.arm === a).map((x) => x.d))])), ahead: flyD.filter((x) => x.d > 0).length };
    });
    const Q = {}, word = {}; ["Q1", "Q2"].forEach((q, i) => { Q[q] = per.map((p) => one(p.q[i], rng)); word[q] = SO.pairWord(Q[q][0], Q[q][1]); });
    return { ...out, Q, word, per: per.map(({ q, ...rest }) => rest) };
}
export function readingLines(R) {
    const out = [], f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), e = (x) => x.toExponential(3), w = ["ABOVE", "BELOW", "CANNOT"];
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: the hard-lives file as committed; 48 flies on both sets once each, their committed weights, a home for every one of the ${N_LIVES} lives both ways; the tie lives that round's CORR and AFTER homes on K11 to the bit; HOMEP draw 1 the same twice`);
    const what = { Q1: "AFTER - CORR over all lives", Q2: "AFTER - CORR, + on the easy lives and - on the hard ones, each half of the flies on the other's sorting (half the gap between them)" };
    for (const q of ["Q1", "Q2"]) {
        out.push(`${q} ${what[q]}:`);
        R.Q[q].forEach((s, i) => out.push(`  ${setName(NAMES[i])}: ${s.n} lives, mean ${f(s.mean)}, sd ${s.sd.toFixed(4)}, t ${s.t.toFixed(2)}, p ${e(s.p)} ${w[s.wt]} | 99% [${f(s.lo)}, ${f(s.hi)}] ${w[s.wb]}: ${w[s.word]}`));
        out.push(`-> ${q}: ${WORDS[q][R.word[q]]}`);
    }
    R.per.forEach((p, i) => { const k = setName(NAMES[i]);
        out.push(`      described ${k}: AFTER - CORR hard ${f(p.hard)} easy ${f(p.easy)}; the two halves' scores correlate ${p.r.toFixed(3)} and call ${p.agree} of ${N_LIVES} lives the same`);
        out.push(`      described ${k}: mean homes corr ${p.mean.corr.toFixed(4)}, after ${p.mean.after.toFixed(4)}; AFTER - CORR by arm ${ARMS.map((a) => `${a} ${f(p.arms[a])}`).join(", ")}; AFTER ahead on ${p.ahead} of the 48 flies`); });
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if ((cmd === "read" || cmd === "recheck") && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "job" && rest.length === 3 && ARMS.includes(rest[0]) && SEEDS.includes(n(rest[1])) && NAMES.includes(n(rest[2]))) return { cmd, arm: rest[0], s: n(rest[1]), k: n(rest[2]) };
    return null;
}
