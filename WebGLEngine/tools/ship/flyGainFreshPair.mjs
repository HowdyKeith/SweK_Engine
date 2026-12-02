// WebGLEngine/tools/ship/flyGainFreshPair.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE CORRECTED TALLY'S GAIN ON A FRESH PAIR, AS ARITHMETIC (registered in brain/FLY_GAIN_FRESH_PAIR_WIP.md before this file existed). C26 (the 48 committed flies, the corrected tally
// less the fly's own, 26-type scene) flown a life at a time on G1 and G2 (1,200 fresh lives each) exactly as the many-lives round flew them (PG.flySet); on G1 also the audit's tie lives.
// On each set each life's mean difference over the 48 flies; the many-lives round's rule (Student's t and a percentile 99% bootstrap, both; mulberry32 seed 20261205, G1 then G2);
// C26 HOLDS ON A FRESH PAIR if BETTER on both sets. The command is tools/ship/takeFlyGainFreshPair.mjs.
//
//   G1, G2, SETS, SEED, RESULTS, AUDIT_SHA256, FRESH_SHA256, TIE, RECHECK, WORDS
//   flyPair(arm, s, k, F)                  { kind: "fly", arm, s, set: k, weightsHash, corr, own, tie? }   the many-lives round's flight on G_k
//   checkRecords(lines, ALL, auditFile)    [] when every fly is there once on each set, as committed, every home in [0, 1], the tie the audit's, the recheck the same
//   lifeMeans(lines, k), wordOf(sets), reading(lines, ALL, auditFile, freshFile), readingLines(R), parseArgs(argv)
"use strict";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as PG from "./flyGainManyLives.mjs";
import * as W from "./flyGainWhichLives.mjs";
import * as LF from "./flyLifeSetsFresh.mjs";

export const G1 = Object.freeze(Array.from({ length: 1200 }, (_, k) => 300000001 + 7919 * k)), G2 = Object.freeze(Array.from({ length: 1200 }, (_, k) => 310000001 + 7919 * k));
export const SETS = Object.freeze({ 1: G1, 2: G2 }), SEED = 20261205, RESULTS = "brain/flyGainFreshPairRound.jsonl", AUDIT_SHA256 = PG.AUDIT_SHA256, TIE = 3, RECHECK = 50;
export const FRESH = LF.RESULTS, FRESH_SHA256 = "a90b385860953b1ff3193b590da6bdd32d00690eaeff27411c34e50c52c27ec7";
export const WORDS = Object.freeze(["HOLDS ON A FRESH PAIR", "WORSE ON A FRESH PAIR", "CANNOT BE TOLD"]);
export const ARMS = PG.ARMS, SEEDS = PG.SEEDS, fileOf = M.fileOf;
const J = JSON.stringify, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length;

/** One committed fly on G_k as the many-lives round flew its sets; on G1 also the audit's tie lives. */
export function flyPair(arm, s, k, F, lives = SETS[k], tie = k === 1 ? A.HELD_C.slice(0, TIE) : null) { return PG.flySet(arm, s, k, F, lives, tie); }

const okArr = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && x >= 0 && x <= 1);
/** See the header. ALL is the audit library's loadFiles; auditFile { sha256, lines } its committed results file. */
export function checkRecords(lines, ALL, auditFile) {
    if (!auditFile || auditFile.sha256 !== AUDIT_SHA256) return [`the audit's results file is not the one committed (sha256 ${AUDIT_SHA256.slice(0, 16)}...)`];
    const pre = A.checkRecords([], ALL).filter((m) => !/is there 0 times|not there once/.test(m));
    if (pre.length) return [`a committed file the flights rest on does not pass: ${pre[0]}`];
    const bad = [], F = A.flightF(ALL), fl = lines.filter((r) => r && r.kind === "fly");
    for (const arm of ARMS) for (const s of SEEDS) for (const k of [1, 2]) { const c = fl.filter((r) => r.arm === arm && r.s === s && r.set === k).length; if (c !== 1) bad.push(`${arm} draw ${s} on G${k} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["fly", "recheck"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind === "recheck") continue;
        const id = `${r.arm} draw ${r.s} on G${r.set}`; let c = null; try { c = N.committedOf(r.arm, r.s, F); } catch { c = null; }
        if (!c || ![1, 2].includes(r.set)) { bad.push(`${id} is not a registered fly`); continue; }
        if (r.weightsHash !== c.weightsHash) bad.push(`${id} is not its arm's committed weights`);
        if (!okArr(r.corr, 1200) || !okArr(r.own, 1200)) bad.push(`${id} does not hold a home in [0, 1] for every life in both ways`);
        if (r.set === 1) { const a = auditFile.lines.find((x) => x.kind === "fly" && x.arm === r.arm && x.s === r.s);
            if (!r.tie || !a || J(r.tie.corr) !== J(a.held.corrType.slice(0, TIE)) || J(r.tie.own) !== J(a.held.ownType.slice(0, TIE))) bad.push(`${id}: its tie lives are not the audit's committed homes to the bit (NOT THE SAME FLIGHT)`); }
        else if (r.tie !== undefined) bad.push(`${id} carries a tie, which only G1 does`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = fl.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0] && r.set === 1);
    if (re.length !== 1 || !first || J(re[0].corr) !== J(first.corr.slice(0, RECHECK)) || J(re[0].own) !== J(first.own.slice(0, RECHECK))) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time on G1's first ${RECHECK} lives is not there once with the same homes`);
    return bad;
}
/** Each life's mean difference (corrected less own) over the 48 flies on G_k. */
export function lifeMeans(lines, k) { const u = lines.filter((r) => r && r.kind === "fly" && r.set === k); return Array.from({ length: 1200 }, (_, l) => u.reduce((s, r) => s + r.corr[l] - r.own[l], 0) / u.length); }
/** The pair's word from its two sets' words: HOLDS (0) only if BETTER on both, WORSE (1) only if WORSE on both. */
export function wordOf(sets) { return sets.length === 2 && sets.every((s) => s.word === 0) ? 0 : sets.length === 2 && sets.every((s) => s.word === 1) ? 1 : 2; }

/** See the header. freshFile is the fresh-sets round's committed file (for the described place of own home). A failed check leaves the reading null. */
export function reading(lines, ALL, auditFile, freshFile) {
    const checks = checkRecords(lines, ALL, auditFile);
    if (!checks.length && (!freshFile || freshFile.sha256 !== FRESH_SHA256)) checks.push(`the fresh-sets round's file is not the one committed (sha256 ${FRESH_SHA256.slice(0, 16)}...)`);
    const out = { checks, sets: null };
    if (checks.length) return out;
    const rng = M.mulberry32(SEED), fresh = Array.from({ length: 8 }, (_, j) => LF.lifeMeans(freshFile.lines, j + 1)), fa = LF.anova(fresh), fm = meanOf(fresh.map(meanOf)), se = Math.sqrt(fa.msw / 1200);
    const sets = [1, 2].map((k) => {
        const d = lifeMeans(lines, k), t = M.tTest(d), b = M.bootstrap(d, rng), x = M.describe(d), sg = PG.signTest(d, 0), sp = W.split(lines, "C26", k), sl = W.ols(sp.own, sp.gain);
        const own48 = meanOf(sp.ownAll), u4 = lines.filter((r) => r.kind === "fly" && r.set === k && r.s === 1), own4 = meanOf(Array.from({ length: 1200 }, (_, l) => u4.reduce((s, r) => s + r.own[l], 0) / u4.length));
        return { set: k, ...t, ...b, median: x.median, sign: sg, ...M.wordOf({ ...t, ...b }), own48, own4, z: (own4 - fm) / se, slope: sl.b, slopeT: sl.t };
    });
    const both = [...lifeMeans(lines, 1), ...lifeMeans(lines, 2)];
    return { ...out, sets, word: wordOf(sets), pooled: M.tTest(both) };
}
export function readingLines(R) {
    const out = [], e = (x) => x.toExponential(3), f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), dir = (i) => ["BETTER", "WORSE", "CANNOT"][i];
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: every committed file as committed and passing its round's checks; 48 flies on both sets once each, their committed weights, a home in [0, 1] for every life; the tie lives the audit's committed homes to the bit; HOMEP draw 1 the same twice");
    for (const s of R.sets) {
        out.push(`  G${s.set}: mean ${f(s.mean)}, sd ${s.sd.toFixed(4)}, t ${s.t.toFixed(2)}, p ${e(s.p)} ${dir(s.wt)} | 99% [${f(s.lo)}, ${f(s.hi)}] ${dir(s.wb)}; median ${f(s.median)}, sign ${s.sign.above}/${s.sign.below}/${s.sign.ties} p ${e(s.sign.p)}: ${dir(s.word)}`);
        out.push(`      described: own home ${s.own48.toFixed(4)} (48 flies); the 4 draw-1 flies' ${s.own4.toFixed(4)}, z ${s.z.toFixed(2)} against the fresh sets; gain on own home slope ${f(s.slope)} (t ${s.slopeT.toFixed(2)})`);
    }
    out.push(`  both sets' 2,400 lives (described): mean ${f(R.pooled.mean)}, t ${R.pooled.t.toFixed(2)}`);
    out.push(`-> ${WORDS[R.word]}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if ((cmd === "read" || cmd === "recheck") && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "job" && rest.length === 3 && ARMS.includes(rest[0]) && SEEDS.includes(n(rest[1])) && [1, 2].includes(n(rest[2]))) return { cmd, arm: rest[0], s: n(rest[1]), k: n(rest[2]) };
    return null;
}
