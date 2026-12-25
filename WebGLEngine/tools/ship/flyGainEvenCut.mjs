// WebGLEngine/tools/ship/flyGainEvenCut.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WAS THE OVERLAP IN THE CORRECTION, OR IN HOW THE LIVES WERE CUT (registered in brain/FLY_GAIN_EVEN_CUT_WIP.md before this file existed). The overlap round's 48 flies (tools/ship/flyGainLenDirOverlap.mjs)
// on all 1,200 lives of two fresh mixed sets, K9 = mixedLives(850000000, 1200) and K10 = mixedLives(860000000, 1200), each life flown four ways as there: OWN, BEFORE, LEN and DIR. A cut puts a life LOW
// when its score is under the 601st of the set's 1,200 sorted scores, else HIGH (a tie HIGH); a signed value is the value on a LOW life, minus it on a HIGH life. X = LEN + DIR - BEFORE - OWN,
// G = BEFORE - OWN, every home a life's mean over the 48 flies.
//   Q1  X signed by the cut on the mean of all four ways       (in which OWN's chance part does not lean X either way)
//   Q2  G signed by the cut on the mean of OWN and BEFORE      (Bland and Altman: a difference against the mean of the two, not against one of them)
//   Q3  X signed by the cut on OWN                             (the overlap round over again)
// Each on the many-lives rule (Student's t and a 99% percentile bootstrap, 100,000 resamples, mulberry32 seed 20261223, one stream Q1 K9, Q1 K10, Q2 K9, ... Q3 K10); a word needs both sets. The command
// is tools/ship/takeFlyGainEvenCut.mjs; the gate tools/ship/flyGainEvenCut-selfcheck.mjs.
//
//   BASES, K9, K10, SETS, NAMES, N_LIVES, RESULTS, SEED, TIE, RECHECK, WAYS, KEYS, WORDS, ARMS, SEEDS, SOM_SHA256, STM_SHA256
//   flyOne(arm, s, k, F, lives?, tie?)   one fly on a set's lives four ways (on K9 with the tie)
//   cutOn(score), signedBy(v, lo), scoresOf(W)   the cut, the sign, and the scores the lives are cut on
//   checkRecords(lines, ALL, somFile, stmFile), reading(...same), readingLines(R), parseArgs(argv), fileOf(bytes)
"use strict";
import * as LD from "./flyGainLenDirOverlap.mjs";
import * as SO from "./flyGainSetOff.mjs";
import * as SOM from "./flyGainSetOffMixed.mjs";
import * as ST from "./flyGainShortTally.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import { TurnTally } from "../../brain/rl/turnTally.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";

export const BASES = Object.freeze({ 9: 850000000, 10: 860000000 });
export const K9 = mixedLives(BASES[9], 1200), K10 = mixedLives(BASES[10], 1200), SETS = Object.freeze({ 9: K9, 10: K10 }), NAMES = Object.freeze([9, 10]);
export const N_LIVES = 1200, RESULTS = "brain/flyGainEvenCutRound.jsonl", SEED = 20261223, TIE = 3, RECHECK = 50;
export const { WAYS, KEYS, ARMS, SEEDS, SOM_SHA256, STM_SHA256, fileOf } = LD;
export const WORDS = Object.freeze({
    Q1: Object.freeze(["CUT EVENLY, THE TWO PARTS OF THE CORRECTION ADD TO MORE THAN THE WHOLE", "CUT EVENLY, THE TWO PARTS OF THE CORRECTION ADD TO LESS THAN THE WHOLE", "CUT EVENLY, THE TWO PARTS OF THE CORRECTION CANNOT BE TOLD APART FROM THE WHOLE"]),
    Q2: Object.freeze(["CUT EVENLY, THE CORRECTION HELPS THE POORLY HOMED LIVES MORE THAN THE WELL HOMED", "CUT EVENLY, THE CORRECTION HELPS THE POORLY HOMED LIVES LESS THAN THE WELL HOMED", "CUT EVENLY, THE CORRECTION CANNOT BE TOLD TO HELP EITHER HALF MORE"]),
    Q3: Object.freeze(["CUT ON THE FLY'S OWN HOMES, THE OVERLAP COMES AGAIN", "CUT ON THE FLY'S OWN HOMES, THE OVERLAP COMES THE OTHER WAY ROUND", "CUT ON THE FLY'S OWN HOMES, THE OVERLAP CANNOT BE TOLD"]),
});
const J = JSON.stringify, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length, setName = (k) => `K${k}`;

/** One fly on a set's lives four ways; on K9 the tie, K1's first TIE lives four ways. */
export function flyOne(arm, s, k, F, lives = SETS[k], tie = k === 9 ? SOM.K1.slice(0, TIE) : null) {
    if (!NAMES.includes(k)) throw new Error(`flyGainEvenCut.flyOne: the set is 9 or 10, got ${k}`);
    const c = N.committedOf(arm, s, F), mk = (how) => new TurnTally(T.flyOf("HOMEP", s, c.weights), how, ST.G, ST.TAU), out = { kind: "fly", arm, s, set: k, weightsHash: c.weightsHash };
    WAYS.forEach((w, i) => { out[KEYS[i]] = lives.map((L) => ST.lifeOf(mk(w), L)); });
    if (tie) out.tie = Object.fromEntries(WAYS.map((w, i) => [KEYS[i], tie.map((L) => ST.lifeOf(mk(w), L))]));
    return out;
}

const okArr = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && x >= 0 && x <= 1);
/** See the header. somFile and stmFile { sha256, lines } are the two committed files the tie is held to. */
export function checkRecords(lines, ALL, somFile, stmFile) {
    if (!somFile || somFile.sha256 !== SOM_SHA256) return [`the set-off mixed round's results file is not the one committed (sha256 ${SOM_SHA256.slice(0, 16)}...)`];
    if (!stmFile || stmFile.sha256 !== STM_SHA256) return [`the short-tally mixed round's results file is not the one committed (sha256 ${STM_SHA256.slice(0, 16)}...)`];
    const bad = [], F = A.flightF(ALL), fl = lines.filter((r) => r && r.kind === "fly");
    for (const arm of ARMS) for (const s of SEEDS) for (const k of NAMES) { const c = fl.filter((r) => r.arm === arm && r.s === s && r.set === k).length; if (c !== 1) bad.push(`${arm} draw ${s} on ${setName(k)} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["fly", "recheck"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind === "recheck") continue;
        const id = `${r.arm} draw ${r.s} on ${setName(r.set)}`; let c = null; try { c = N.committedOf(r.arm, r.s, F); } catch { c = null; }
        if (!c || !NAMES.includes(r.set)) { bad.push(`${id} is not a registered fly`); continue; }
        if (r.weightsHash !== c.weightsHash) bad.push(`${id} is not its arm's committed weights`);
        if (!KEYS.every((key) => okArr(r[key], N_LIVES))) bad.push(`${id} does not hold a home in [0, 1] for every life all four ways`);
        if (r.set === 9) {
            const of = (file) => file.lines.find((x) => x.kind === "fly" && x.arm === r.arm && x.s === r.s && x.set === 1), so = of(somFile), st = of(stmFile);
            if (!r.tie || !so || !st || J(r.tie.own) !== J(so.own.slice(0, TIE)) || J(r.tie.before) !== J(so.before.slice(0, TIE)) || J(r.tie.len) !== J(st.len.slice(0, TIE)) || J(r.tie.dir) !== J(st.dir.slice(0, TIE)))
                bad.push(`${id}: its tie lives are not the committed OWN, BEFORE, LEN and DIR homes on K1 to the bit (NOT THE SAME FLIGHT)`);
        } else if (r.tie !== undefined) bad.push(`${id} carries a tie, which only K9 does`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = fl.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0] && r.set === 9);
    if (re.length !== 1 || !first || !KEYS.every((key) => J(re[0][key]) === J(first[key].slice(0, RECHECK)))) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time on K9's first ${RECHECK} lives is not there once the same`);
    return bad;
}
/** Which lives are LOW: a score under the upper middle of the sorted scores (the 601st of 1,200), a tie HIGH. */
export function cutOn(score) { const cut = [...score].sort((a, b) => a - b)[score.length / 2]; return score.map((v) => v < cut); }
/** A value on a LOW life, minus it on a HIGH one. */
export const signedBy = (v, lo) => v.map((x, i) => (lo[i] ? x : -x));
/** The scores the lives are cut on, from the four ways' life means. */
export function scoresOf(W) {
    return { ALL4: W.own.map((o, l) => (o + W.before[l] + W.len[l] + W.dir[l]) / 4), PAIR: W.own.map((o, l) => (o + W.before[l]) / 2), OWN: W.own, BEFORE: W.before, LEN: W.len, DIR: W.dir };
}
const one = (d, rng) => { const t = M.tTest(d), b = M.bootstrap(d, rng); return { ...t, ...b, ...M.wordOf({ ...t, ...b }) }; };
const corr = (a, b) => { const p = meanOf(a), q = meanOf(b); let x = 0, y = 0, z = 0; a.forEach((v, i) => { x += (v - p) * (b[i] - q); y += (v - p) ** 2; z += (b[i] - q) ** 2; }); return x / Math.sqrt(y * z); };
const sdOf = (v) => { const m = meanOf(v); return Math.sqrt(meanOf(v.map((x) => (x - m) ** 2))); };
/** See the header. A failed check leaves the reading null. */
export function reading(lines, ALL, somFile, stmFile) {
    const checks = checkRecords(lines, ALL, somFile, stmFile), out = { checks, Q: null };
    if (checks.length) return out;
    const rng = M.mulberry32(SEED), per = NAMES.map((k) => {
        const u = lines.filter((r) => r.kind === "fly" && r.set === k), W = Object.fromEntries(KEYS.map((key) => [key, Array.from({ length: N_LIVES }, (_, l) => meanOf(u.map((r) => r[key][l])))]));
        const X = W.own.map((o, l) => W.len[l] + W.dir[l] - W.before[l] - o), G = W.before.map((b, l) => b - W.own[l]), C = scoresOf(W), lo = Object.fromEntries(Object.entries(C).map(([n, v]) => [n, cutOn(v)]));
        const half = (v, n, want) => meanOf(v.filter((_, l) => lo[n][l] === want));
        return { q: [signedBy(X, lo.ALL4), signedBy(G, lo.PAIR), signedBy(X, lo.OWN)], S: Object.fromEntries(["ALL4", "OWN", "BEFORE", "LEN", "DIR"].map((n) => [n, M.tTest(signedBy(X, lo[n]))])),
            G: Object.fromEntries(["OWN", "BEFORE", "PAIR"].map((n) => [n, { lo: half(G, n, true), hi: half(G, n, false) }])), X: { lo: half(X, "OWN", true), hi: half(X, "OWN", false), all: M.tTest(X) }, gain: M.tTest(G), r: corr(W.own, W.before), sd: [sdOf(W.own), sdOf(W.before)] };
    });
    const Q = {}, word = {}; ["Q1", "Q2", "Q3"].forEach((q, i) => { Q[q] = per.map((p) => one(p.q[i], rng)); word[q] = SO.pairWord(Q[q][0], Q[q][1]); });
    return { ...out, Q, word, per: per.map(({ q, ...rest }) => rest) };
}
export function readingLines(R) {
    const out = [], f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), e = (x) => x.toExponential(3), w = ["ABOVE", "BELOW", "CANNOT"];
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: both committed files as committed; 48 flies on both sets once each, their committed weights, a home for every one of the 1,200 lives all four ways; the tie lives the committed OWN, BEFORE, LEN and DIR homes on K1 to the bit; HOMEP draw 1 the same twice");
    const what = { Q1: "the overlap X, cut on the mean of all four ways", Q2: "the gain BEFORE - OWN, cut on the mean of OWN and BEFORE", Q3: "the overlap X, cut on OWN" };
    for (const q of ["Q1", "Q2", "Q3"]) {
        out.push(`${q} ${what[q]}, signed (1,200 lives a set):`);
        R.Q[q].forEach((s, i) => out.push(`  ${setName(NAMES[i])}: mean ${f(s.mean)}, sd ${s.sd.toFixed(4)}, t ${s.t.toFixed(2)}, p ${e(s.p)} ${w[s.wt]} | 99% [${f(s.lo)}, ${f(s.hi)}] ${w[s.wb]}: ${w[s.word]}`));
        out.push(`-> ${q}: ${WORDS[q][R.word[q]]}`);
    }
    R.per.forEach((p, i) => { const k = setName(NAMES[i]);
        out.push(`      described ${k}: signed X cut on BEFORE ${f(p.S.BEFORE.mean)} (t ${p.S.BEFORE.t.toFixed(2)}), LEN ${f(p.S.LEN.mean)} (${p.S.LEN.t.toFixed(2)}), DIR ${f(p.S.DIR.mean)} (${p.S.DIR.t.toFixed(2)}); X over all lives ${f(p.X.all.mean)} (${p.X.all.t.toFixed(2)}), cut on OWN LOW ${f(p.X.lo)} HIGH ${f(p.X.hi)}`);
        out.push(`      described ${k}: the gain BEFORE - OWN over all lives ${f(p.gain.mean)} (t ${p.gain.t.toFixed(2)}); cut on OWN LOW ${f(p.G.OWN.lo)} HIGH ${f(p.G.OWN.hi)}; cut on BEFORE LOW ${f(p.G.BEFORE.lo)} HIGH ${f(p.G.BEFORE.hi)}; cut on their mean LOW ${f(p.G.PAIR.lo)} HIGH ${f(p.G.PAIR.hi)}; OWN and BEFORE correlate ${p.r.toFixed(3)}, sds ${p.sd[0].toFixed(3)} and ${p.sd[1].toFixed(3)}`); });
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
