// WebGLEngine/tools/ship/flyLifeSetsFresh.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// DO FRESH LIFE SETS' OWN HOMES VARY MORE THAN SAMPLING ALLOWS, AS ARITHMETIC (registered in brain/FLY_LIFE_SETS_FRESH_WIP.md before this file existed). Draw 1 of each arm (HOMEP, COURSE64,
// HOME16, H16BYC), its committed weights, its own home in the 26-type scene a life at a time, on 8 fresh sets of 1,200 built as the rounds build theirs. A life's own home is the 4 flies'
// mean. One-way F over the 8 sets (life the unit) and a permutation test (10,000 shuffles, mulberry32 seed 20261204), both at 0.01. SET_1 and SET_2 (the many-lives round's committed own
// homes of the same 4 flies) placed among them, described only. The command is tools/ship/takeFlyLifeSetsFresh.mjs.
//
//   FRESH, FLIES, SEED, P, ALPHA, RESULTS, MANY_SHA256, TIE, RECHECK, WORDS
//   flyOwn(arm, k, F, lives)          { kind: "own", arm, s: 1, set: k, weightsHash, own }     k 1..8 a fresh set; the tie and the recheck are this on other lives
//   anova(groups), permute(groups, rng)   { F, df1, df2, p, msb, msw }; the permutation p
//   checkRecords(lines, ALL, manyFile, manyBad), lifeMeans(lines, k), manyMeans(manyLines, k), reading(...), readingLines(R), parseArgs(argv)
"use strict";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as PG from "./flyGainManyLives.mjs";
import * as S from "./flySceneTypes.mjs";
import * as T from "./flyTrainedHome.mjs";
import { regIncBeta } from "./flyLivesCarry.mjs";

export const FRESH = Object.freeze(Array.from({ length: 8 }, (_, j) => Object.freeze(Array.from({ length: 1200 }, (_, k) => 220000001 + 10000000 * j + 7919 * k))));
export const FLIES = Object.freeze(PG.ARMS.map((arm) => Object.freeze([arm, 1])));
export const SEED = 20261204, P = 10000, ALPHA = 0.01, RESULTS = "brain/flyLifeSetsFreshRound.jsonl", MANY = PG.RESULTS, MANY_SHA256 = "6d8a17a645849994bfa40d348dbb16c8a2a34228665851d928c2d255484170ac";
export const TIE = 3, RECHECK = 50, WORDS = Object.freeze(["THE SETS VARY", "CANNOT BE TOLD"]);
export const fileOf = M.fileOf;
const meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length, J = JSON.stringify;

/** A fly's own home in the 26-type scene a life at a time. k is the fresh set's number (1..8), "tie", or "recheck". */
export function flyOwn(arm, k, F, lives = FRESH[k - 1]) {
    const c = N.committedOf(arm, 1, F), own = lives.map((L) => S.homeIn(T.flyOf("HOMEP", 1, c.weights), [L], "type"));
    return { kind: typeof k === "number" ? "own" : k, arm, s: 1, set: typeof k === "number" ? k : null, weightsHash: c.weightsHash, own };
}
/** One-way analysis of variance; p = I_{df2/(df2 + df1 F)}(df2/2, df1/2). */
export function anova(groups) {
    const n = groups.reduce((a, g) => a + g.length, 0), k = groups.length, grand = groups.reduce((a, g) => a + g.reduce((x, y) => x + y, 0), 0) / n;
    let ssb = 0, ssw = 0; for (const g of groups) { const m = meanOf(g); ssb += g.length * (m - grand) ** 2; for (const x of g) ssw += (x - m) ** 2; }
    const df1 = k - 1, df2 = n - k, msb = ssb / df1, msw = ssw / df2, F = msb / msw;
    return { F, df1, df2, msb, msw, p: Math.min(1, regIncBeta(df2 / (df2 + df1 * F), df2 / 2, df1 / 2)) };
}
/** The permutation p: the pooled lives shuffled (Fisher-Yates from rng) into groups of the same sizes, P times. */
export function permute(groups, rng) {
    const all = groups.flat(), sizes = groups.map((g) => g.length), F0 = anova(groups).F; let ge = 0;
    for (let t = 0; t < P; t++) { for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const x = all[i]; all[i] = all[j]; all[j] = x; }
        let o = 0; const gs = sizes.map((m) => { const g = all.slice(o, o + m); o += m; return g; }); if (anova(gs).F >= F0) ge++; }
    return (1 + ge) / (P + 1);
}

const okArr = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && x >= 0 && x <= 1);
/** [] when every record is there once, as committed, and the tie and the recheck agree. ALL is the audit library's loadFiles; manyFile { sha256, lines }, manyBad its round's checks. */
export function checkRecords(lines, ALL, manyFile, manyBad) {
    if (!manyFile || manyFile.sha256 !== MANY_SHA256) return [`the many-lives round's file is not the one committed (sha256 ${MANY_SHA256.slice(0, 16)}...)`];
    if (manyBad.length) return [`the many-lives round's file fails its own checks: ${manyBad[0]}`];
    const F = A.flightF(ALL), bad = [], own = lines.filter((r) => r && r.kind === "own");
    for (const [arm] of FLIES) for (let k = 1; k <= 8; k++) { const c = own.filter((r) => r.arm === arm && r.set === k).length; if (c !== 1) bad.push(`${arm} draw 1 on F${k} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["own", "tie", "recheck"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        const fly = FLIES.find(([a]) => a === r.arm), id = `${r.arm} ${r.kind}${r.set ? " on F" + r.set : ""}`;
        if (!fly || r.s !== 1 || (r.kind === "own" && !(r.set >= 1 && r.set <= 8))) { bad.push(`${id} is not a registered fly and set`); continue; }
        if (r.weightsHash !== N.committedOf(r.arm, 1, F).weightsHash) bad.push(`${id} is not its arm's committed weights`);
        if (!okArr(r.own, r.kind === "own" ? 1200 : r.kind === "tie" ? TIE : RECHECK)) bad.push(`${id} does not hold an own home in [0, 1] for every life`);
    }
    for (const [arm] of FLIES) { const t = lines.filter((r) => r && r.kind === "tie" && r.arm === arm), m = manyFile.lines.find((r) => r.kind === "fly" && r.arm === arm && r.s === 1 && r.set === 1);
        if (t.length !== 1 || !m || J(t[0].own) !== J(m.own.slice(0, TIE))) bad.push(`${arm} draw 1 on SET_1's first ${TIE} lives is not the many-lives round's committed own homes to the bit (NOT THE SAME FLIGHT)`); }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = own.find((r) => r.arm === "HOMEP" && r.set === 1);
    if (re.length !== 1 || re[0].arm !== "HOMEP" || !first || J(re[0].own) !== J(first.own.slice(0, RECHECK))) bad.push(`HOMEP draw 1 flown a second time on F1's first ${RECHECK} lives is not there once with the same homes`);
    return bad;
}
/** A life's own home on fresh set k: the 4 flies' mean. */
export function lifeMeans(lines, k) { const u = lines.filter((r) => r && r.kind === "own" && r.set === k); return Array.from({ length: 1200 }, (_, l) => u.reduce((s, r) => s + r.own[l], 0) / u.length); }
/** The same 4 flies' own homes on the many-lives round's set k (1 or 2), from its committed records. */
export function manyMeans(manyLines, k) { const u = manyLines.filter((r) => r.kind === "fly" && r.s === 1 && r.set === k && FLIES.some(([a]) => a === r.arm)); return Array.from({ length: 1200 }, (_, l) => u.reduce((s, r) => s + r.own[l], 0) / u.length); }

/** THE SETS VARY (0) only if both p are at or under alpha. */
export function wordOf(pF, pPerm) { return pF <= ALPHA && pPerm <= ALPHA ? 0 : 1; }
/** See the header. A failed check leaves the word null. */
export function reading(lines, ALL, manyFile, manyBad) {
    const checks = checkRecords(lines, ALL, manyFile, manyBad), out = { checks, word: null };
    if (checks.length) return out;
    const groups = Array.from({ length: 8 }, (_, j) => lifeMeans(lines, j + 1)), a = anova(groups), pPerm = permute(groups, M.mulberry32(SEED)), word = wordOf(a.p, pPerm);
    const sds = groups.map((g) => { const m = meanOf(g); return Math.sqrt(g.reduce((s, x) => s + (x - m) ** 2, 0) / (g.length - 1)); }), means = groups.map(meanOf);
    const perFly = FLIES.map(([arm]) => ({ arm, ...anova(Array.from({ length: 8 }, (_, j) => lines.find((r) => r.kind === "own" && r.arm === arm && r.set === j + 1).own)) }));
    const fm = meanOf(means), se = Math.sqrt(a.msw / 1200), place = [1, 2].map((k) => { const m = meanOf(manyMeans(manyFile.lines, k)); return { set: k, mean: m, rank: 1 + means.filter((x) => x < m).length, z: (m - fm) / se }; });
    return { ...out, ...a, pPerm, word, means, sds, between: Math.sqrt(Math.max(0, (a.msb - a.msw) / 1200)), perFly, place };
}
export function readingLines(R) {
    const out = [], e = (x) => x.toExponential(3);
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: the many-lives file as committed and passing its round's checks; 4 flies on 8 fresh sets once each, their committed weights, an own home in [0, 1] for every life; the tie lives the many-lives round's committed own homes to the bit; HOMEP the same twice");
    out.push("", "the fresh sets (a life's own home, the 4 flies' mean): " + R.means.map((m, j) => `F${j + 1} ${m.toFixed(4)} (sd ${R.sds[j].toFixed(4)})`).join(", "));
    out.push(`F ${R.F.toFixed(3)} (df ${R.df1}, ${R.df2}), p ${e(R.p)}; permutation p ${e(R.pPerm)}; between-set sd ${R.between.toFixed(4)}`);
    out.push("each fly alone: " + R.perFly.map((f) => `${f.arm} F ${f.F.toFixed(2)} p ${e(f.p)}`).join(", "));
    out.push("SET_1 and SET_2 among them (described): " + R.place.map((x) => `SET_${x.set} ${x.mean.toFixed(4)}, ${x.rank === 1 ? "below all 8" : x.rank === 9 ? "above all 8" : "above " + (x.rank - 1) + " of 8"}, z ${x.z.toFixed(2)}`).join("; "));
    out.push(`-> ${WORDS[R.word]}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if ((cmd === "read" || cmd === "recheck") && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "job" && rest.length === 2 && FLIES.some(([a]) => a === rest[0]) && n(rest[1]) && n(rest[1]) <= 8) return { cmd, arm: rest[0], k: n(rest[1]) };
    if (cmd === "tie" && rest.length === 1 && FLIES.some(([a]) => a === rest[0])) return { cmd, arm: rest[0] };
    return null;
}
