// WebGLEngine/tools/ship/flyGainHardLives.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// DOES THE CORRECTION HELP THE HARD LIVES MORE, WHEN HARDNESS IS READ IN OTHER GUSTS (registered in brain/FLY_GAIN_HARD_LIVES_WIP.md before this file existed). The 48 committed flies on all 1,200 lives
// of two fresh mixed sets, K11 = mixedLives(870000000, 1200) and K12 = mixedLives(880000000, 1200), in the scene whose gusts have a stream of their own (brain/rl/gustDrawEnv.mjs). Four flights a fly
// and life: SORT, its own tally in the fly's sorting gusts; OWN, CORR and AFTER (brain/rl/splitTally.mjs's (0, 0), (2, 2) and (0, 2), tau 175) all three in its measuring gusts. The fly at place i sorts in
// draw 2i + 1 and measures in 2i + 2. A life's home is its mean over the 48 flies; it is LOW (hard) when its SORT home is under the 601st of the set's 1,200 sorted, else HIGH (easy).
//   Q1  CORR - OWN on a LOW life, minus it on a HIGH one
//   Q2  CORR - OWN on the HIGH lives alone
//   Q3  AFTER - OWN, signed as Q1
// Each on the many-lives rule (Student's t and a 99% percentile bootstrap, 100,000 resamples, mulberry32 seed 20261224, one stream Q1 K11, Q1 K12, Q2 K11, ... Q3 K12); a word needs both sets. The
// command is tools/ship/takeFlyGainHardLives.mjs; the gate tools/ship/flyGainHardLives-selfcheck.mjs.
//
//   BASES, K11, K12, SETS, NAMES, N_LIVES, RESULTS, SEED, TIE, RECHECK, WAYS, KEYS, WORDS, ARMS, SEEDS, SOM_SHA256
//   placeOf(arm, s), drawsOf(arm, s)     a fly's place of the 48 and its two gust draws { sort, measure }
//   lifeIn(fly, seed, draw), flyOne(arm, s, k, F, lives?, tie?)
//   checkRecords(lines, ALL, somFile), reading(...same), readingLines(R), parseArgs(argv), fileOf(bytes)
"use strict";
import * as EC from "./flyGainEvenCut.mjs";
import * as SO from "./flyGainSetOff.mjs";
import * as SOM from "./flyGainSetOffMixed.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import { SplitTally } from "../../brain/rl/splitTally.mjs";
import { GustDrawHomeEnv } from "../../brain/rl/gustDrawEnv.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";

const BASES = Object.freeze({ 11: 870000000, 12: 880000000 });
export const K11 = mixedLives(BASES[11], 1200), K12 = mixedLives(BASES[12], 1200), SETS = Object.freeze({ 11: K11, 12: K12 }), NAMES = Object.freeze([11, 12]);
export const N_LIVES = 1200, RESULTS = "brain/flyGainHardLivesRound.jsonl", SEED = 20261224, TIE = 3, RECHECK = 50;
export const { ARMS, SEEDS, SOM_SHA256, fileOf } = EC, TAU = SO.TAU;
export const WAYS = Object.freeze({ own: SO.WAYS.own, corr: SO.WAYS.corr, after: SO.WAYS.after });
const MEASURED = Object.freeze(Object.keys(WAYS));
export const KEYS = Object.freeze(["sort", ...MEASURED]);
const S = "SORTED BY HOMES FLOWN IN OTHER GUSTS,", H = "ON THE EASY LIVES THE FULL CORRECTION";
const three = (what) => Object.freeze([`${S} ${what} HELPS THE HARD LIVES MORE THAN THE EASY ONES`, `${S} ${what} HELPS THE HARD LIVES LESS THAN THE EASY ONES`, `${S} ${what} CANNOT BE TOLD TO HELP EITHER MORE`]);
export const WORDS = Object.freeze({
    Q1: three("THE FULL CORRECTION"),
    Q2: Object.freeze([`${H} FINDS HOME BETTER THAN THE FLY'S OWN TALLY`, `${H} FINDS HOME WORSE THAN THE FLY'S OWN TALLY`, `${H} CANNOT BE TOLD FROM THE FLY'S OWN TALLY`]),
    Q3: three("CORRECTING ONLY ON THE WAY HOME"),
});
const J = JSON.stringify, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length, setName = (k) => `K${k}`;

/** A fly's place among the 48 (0 to 47), in the arms' and draws' order. */
export function placeOf(arm, s) { const a = ARMS.indexOf(arm), d = SEEDS.indexOf(s); if (a < 0 || d < 0) throw new Error(`flyGainHardLives.placeOf: ${arm} draw ${s} is not one of the 48`); return a * SEEDS.length + d; }
/** The gust draws a fly sorts in and measures in: no two of the 96 are the same. */
export function drawsOf(arm, s) { const i = placeOf(arm, s); return { sort: 2 * i + 1, measure: 2 * i + 2 }; }
/** One life in one gust draw, flown by a homing fly made fresh: its home. */
function lifeIn(fly, seed, draw) { const env = new GustDrawHomeEnv(draw); let o = env.reset(seed), done = false; while (!done) { const r = env.step(fly.act(o)); o = r.obs; done = r.done; } return env.score(); }
/** One fly on a set's lives, its four flights a life; on K11 the tie, K1's first TIE lives in the plain scene the three measured ways. */
export function flyOne(arm, s, k, F, lives = SETS[k], tie = k === 11 ? SOM.K1.slice(0, TIE) : null) {
    if (!NAMES.includes(k)) throw new Error(`flyGainHardLives.flyOne: the set is 11 or 12, got ${k}`);
    const c = N.committedOf(arm, s, F), d = drawsOf(arm, s), mk = (w) => new SplitTally(T.flyOf("HOMEP", s, c.weights), WAYS[w][0], WAYS[w][1], TAU), out = { kind: "fly", arm, s, set: k, weightsHash: c.weightsHash };
    out.sort = lives.map((L) => lifeIn(mk("own"), L, d.sort));
    for (const w of MEASURED) out[w] = lives.map((L) => lifeIn(mk(w), L, d.measure));
    if (tie) out.tie = Object.fromEntries(MEASURED.map((w) => [w, tie.map((L) => SO.lifeOf(mk(w), L).home)]));
    return out;
}

const okArr = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && x >= 0 && x <= 1);
/** See the header. somFile { sha256, lines } is the set-off mixed round's committed file, which the tie is held to. */
export function checkRecords(lines, ALL, somFile) {
    if (!somFile || somFile.sha256 !== SOM_SHA256) return [`the set-off mixed round's results file is not the one committed (sha256 ${SOM_SHA256.slice(0, 16)}...)`];
    const bad = [], F = A.flightF(ALL), fl = lines.filter((r) => r && r.kind === "fly");
    for (const arm of ARMS) for (const s of SEEDS) for (const k of NAMES) { const c = fl.filter((r) => r.arm === arm && r.s === s && r.set === k).length; if (c !== 1) bad.push(`${arm} draw ${s} on ${setName(k)} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["fly", "recheck"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind === "recheck") continue;
        const id = `${r.arm} draw ${r.s} on ${setName(r.set)}`; let c = null; try { c = N.committedOf(r.arm, r.s, F); } catch { c = null; }
        if (!c || !NAMES.includes(r.set)) { bad.push(`${id} is not a registered fly`); continue; }
        if (r.weightsHash !== c.weightsHash) bad.push(`${id} is not its arm's committed weights`);
        if (!KEYS.every((key) => okArr(r[key], N_LIVES))) bad.push(`${id} does not hold a home in [0, 1] for every life of all four flights`);
        if (r.set === 11) {
            const so = somFile.lines.find((x) => x.kind === "fly" && x.arm === r.arm && x.s === r.s && x.set === 1);
            if (!r.tie || !so || !MEASURED.every((w) => J(r.tie[w]) === J(so[w].slice(0, TIE)))) bad.push(`${id}: its tie lives are not the committed OWN, CORR and AFTER homes on K1 to the bit (NOT THE SAME FLIGHT)`);
        } else if (r.tie !== undefined) bad.push(`${id} carries a tie, which only K11 does`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = fl.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0] && r.set === 11);
    if (re.length !== 1 || !first || !KEYS.every((key) => first[key] && J(re[0][key]) === J(first[key].slice(0, RECHECK)))) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time on K11's first ${RECHECK} lives is not there once the same`);
    return bad;
}
const one = (d, rng) => { const t = M.tTest(d), b = M.bootstrap(d, rng); return { ...t, ...b, ...M.wordOf({ ...t, ...b }) }; };
const corrOf = (a, b) => { const p = meanOf(a), q = meanOf(b); let x = 0, y = 0, z = 0; a.forEach((v, i) => { x += (v - p) * (b[i] - q); y += (v - p) ** 2; z += (b[i] - q) ** 2; }); return x / Math.sqrt(y * z); };
/** See the header. A failed check leaves the reading null. */
export function reading(lines, ALL, somFile) {
    const checks = checkRecords(lines, ALL, somFile), out = { checks, Q: null };
    if (checks.length) return out;
    const rng = M.mulberry32(SEED), per = NAMES.map((k) => {
        const u = lines.filter((r) => r.kind === "fly" && r.set === k), W = Object.fromEntries(KEYS.map((key) => [key, Array.from({ length: N_LIVES }, (_, l) => meanOf(u.map((r) => r[key][l])))]));
        const less = (w, v) => W[w].map((x, l) => x - W[v][l]), D = { corr: less("corr", "own"), after: less("after", "own"), out: less("corr", "after") }, lo = EC.cutOn(W.sort), old = EC.cutOn(W.own), half = (v, cut, want) => meanOf(v.filter((_, l) => cut[l] === want));
        const order = W.sort.map((v, l) => [v, l]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), quarter = (v) => [0, 1, 2, 3].map((q) => meanOf(order.slice(q * N_LIVES / 4, (q + 1) * N_LIVES / 4).map((l) => v[l])));
        return { q: [EC.signedBy(D.corr, lo), D.corr.filter((_, l) => !lo[l]), EC.signedBy(D.after, lo)], low: lo.filter(Boolean).length, r: corrOf(W.sort, W.own), all: { corr: M.tTest(D.corr), after: M.tTest(D.after) }, mean: Object.fromEntries(KEYS.map((key) => [key, meanOf(W[key])])),
            clean: Object.fromEntries(Object.entries(D).map(([w, v]) => [w, { lo: half(v, lo, true), hi: half(v, lo, false) }])), old: Object.fromEntries(Object.entries(D).map(([w, v]) => [w, { lo: half(v, old, true), hi: half(v, old, false) }])), quarters: { corr: quarter(D.corr), after: quarter(D.after) } };
    });
    const Q = {}, word = {}; ["Q1", "Q2", "Q3"].forEach((q, i) => { Q[q] = per.map((p) => one(p.q[i], rng)); word[q] = SO.pairWord(Q[q][0], Q[q][1]); });
    return { ...out, Q, word, per: per.map(({ q, ...rest }) => rest) };
}
export function readingLines(R) {
    const out = [], f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), e = (x) => x.toExponential(3), w = ["ABOVE", "BELOW", "CANNOT"];
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: the set-off mixed file as committed; 48 flies on both sets once each, their committed weights, a home for every one of the 1,200 lives in all four flights; the tie lives the committed OWN, CORR and AFTER homes on K1 to the bit; HOMEP draw 1 the same twice");
    const what = { Q1: "CORR - OWN, signed by the sort (half the gap between the halves)", Q2: "CORR - OWN on the easy lives", Q3: "AFTER - OWN, signed by the sort (half the gap between the halves)" };
    for (const q of ["Q1", "Q2", "Q3"]) {
        out.push(`${q} ${what[q]}:`);
        R.Q[q].forEach((s, i) => out.push(`  ${setName(NAMES[i])}: ${s.n} lives, mean ${f(s.mean)}, sd ${s.sd.toFixed(4)}, t ${s.t.toFixed(2)}, p ${e(s.p)} ${w[s.wt]} | 99% [${f(s.lo)}, ${f(s.hi)}] ${w[s.wb]}: ${w[s.word]}`));
        out.push(`-> ${q}: ${WORDS[q][R.word[q]]}`);
    }
    R.per.forEach((p, i) => { const k = setName(NAMES[i]), h = (x) => `hard ${f(x.lo)} easy ${f(x.hi)}`, z = (v) => v.map(f).join(" ");
        out.push(`      described ${k}: SORT and OWN life means correlate ${p.r.toFixed(3)}; mean homes ${KEYS.map((key) => `${key} ${p.mean[key].toFixed(4)}`).join(", ")}; over all lives CORR ${f(p.all.corr.mean)} (t ${p.all.corr.t.toFixed(2)}), AFTER ${f(p.all.after.mean)} (t ${p.all.after.t.toFixed(2)})`);
        out.push(`      described ${k}: sorted in other gusts CORR ${h(p.clean.corr)}, AFTER ${h(p.clean.after)}, CORR - AFTER ${h(p.clean.out)}; the old way, in the same gusts, CORR ${h(p.old.corr)}, AFTER ${h(p.old.after)}`);
        out.push(`      described ${k}: by quarters of the sort, hardest first, CORR ${z(p.quarters.corr)}; AFTER ${z(p.quarters.after)}`); });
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
