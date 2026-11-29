// WebGLEngine/tools/ship/flyLivesCarry.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// DO THE LIVES CARRY A COMPARISON? AS ARITHMETIC (registered in brain/FLY_LIVES_CARRY_WIP.md before this file existed). The compass-noise round's 48 committed flies in the 26-type scene, each
// on 800 fresh lives (seeds 190000001 + 7919 k) alone, three ways: brain/rl/correctingTally.mjs at g 2, tau 100 and at g 2, tau 175, and today's tally; every life's home kept. For V (tau 100
// less tau 175) and W (tau 100 less today's) the two-way analysis of variance without replication, flies by lives: the life, fly and interaction components; L, the F test of the life part;
// S(L), the share of an L-life set's mean the lives carry. The lives rule is written if L carries V and S(200) for V is above 0.5. The command is tools/ship/takeFlyLivesCarry.mjs.
//
//   SEEDS, ARMS, ALPHA, LIVES, RESULTS, SCENE_TALLY_SHA256, FILES, WAYS, RULE, WORDS
//   perLife(arm, s, F, lives)        { kind: "fly", arm, s, weightsHash, t100: [home per life], t175: [...], own: [...] }
//   anova(table)                     table[f][l]: { msLife, msFly, msInt, dfLife, dfFly, dfInt, s2Life, s2Fly, s2Int, F, p, share(L) }
//   lnGamma(x), regIncBeta(x, a, b), fUpper(F, d1, d2)   the round's own, held by the gate to exact forms
//   fileOf, parseArgs, checkRecords, reading, readingLines
"use strict";
import { createHash } from "node:crypto";
import { CorrectingTally } from "../../brain/rl/correctingTally.mjs";
import * as TS from "./flySceneTally.mjs";
import * as S from "./flySceneTypes.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import * as G from "./flyTallyCorrect.mjs";

export const SEEDS = TS.SEEDS, ARMS = TS.ARMS, ALPHA = 0.01, RESULTS = "brain/flyLivesCarryRound.jsonl";
export const LIVES = Object.freeze(Array.from({ length: 800 }, (_, k) => 190000001 + 7919 * k));
export const SCENE_TALLY_SHA256 = G.SCENE_TALLY_SHA256, FILES = G.FILES;
export const WAYS = Object.freeze(["t100", "t175", "own"]);
export const RULE = Object.freeze({ shareAbove: 0.5, at: 200 });
export const WORDS = Object.freeze(["THE LIVES CARRY IT", "THE LIVES CANNOT BE TOLD TO CARRY IT"]);

const innerOf = (arm, s, F) => { const c = N.committedOf(arm, s, F); return { c, inner: () => T.flyOf("HOMEP", s, c.weights) }; };
/** See the header: each life flown alone through the rounds' own scorers, so a life's number is theirs on that life. */
export function perLife(arm, s, F, lives = LIVES) {
    const { c, inner } = innerOf(arm, s, F);
    return { kind: "fly", arm, s, weightsHash: c.weightsHash, t100: lives.map((x) => G.homeOf(() => new CorrectingTally(inner(), 2, 100), [x], "type")),
        t175: lives.map((x) => G.homeOf(() => new CorrectingTally(inner(), 2, 175), [x], "type")), own: lives.map((x) => S.homeIn(inner(), [x], "type")) };
}

/** log Gamma(x) for x > 0, Lanczos (g 7, 9 terms), with the reflection for x < 0.5. */
export function lnGamma(x) {
    const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lnGamma(1 - x);
    x -= 1; let a = c[0]; const t = x + 7.5;
    for (let i = 1; i < 9; i++) a += c[i] / (x + i);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}
/** The regularized incomplete beta I_x(a, b): Lentz's continued fraction with the symmetry swap; log-space front, so large a and b do not overflow. */
export function regIncBeta(x, a, b) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    if (x > (a + 1) / (a + b + 2)) return 1 - regIncBeta(1 - x, b, a);
    const front = Math.exp(a * Math.log(x) + b * Math.log1p(-x) - (lnGamma(a) + lnGamma(b) - lnGamma(a + b)));
    let f = 1, c = 1, d = 0;
    for (let i = 0; i <= 20000; i++) {
        const m = Math.floor(i / 2);
        const num = i === 0 ? 1 : i % 2 === 0 ? (m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m)) : -((a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 2 * m + 1));
        d = 1 + num * d; if (Math.abs(d) < 1e-300) d = 1e-300; d = 1 / d;
        c = 1 + num / c; if (Math.abs(c) < 1e-300) c = 1e-300;
        const cd = c * d; f *= cd;
        if (Math.abs(1 - cd) < 1e-15) return front * (f - 1) / a;
    }
    throw new Error("flyLivesCarry.regIncBeta: the continued fraction did not converge");
}
/** P(F > f) for an F distribution on (d1, d2) degrees of freedom. */
export function fUpper(f, d1, d2) { return f <= 0 ? 1 : regIncBeta(d2 / (d2 + d1 * f), d2 / 2, d1 / 2); }

/** See the header: table[f][l], one difference a cell. */
export function anova(table) {
    const nf = table.length, nl = table[0].length, rowM = new Float64Array(nf), colM = new Float64Array(nl);
    let grand = 0;
    for (let f = 0; f < nf; f++) for (let l = 0; l < nl; l++) { const v = table[f][l]; rowM[f] += v; colM[l] += v; grand += v; }
    for (let f = 0; f < nf; f++) rowM[f] /= nl;
    for (let l = 0; l < nl; l++) colM[l] /= nf;
    grand /= nf * nl;
    let ssF = 0, ssL = 0, ssI = 0;
    for (let f = 0; f < nf; f++) ssF += (rowM[f] - grand) ** 2;
    for (let l = 0; l < nl; l++) ssL += (colM[l] - grand) ** 2;
    for (let f = 0; f < nf; f++) for (let l = 0; l < nl; l++) ssI += (table[f][l] - rowM[f] - colM[l] + grand) ** 2;
    const dfFly = nf - 1, dfLife = nl - 1, dfInt = dfFly * dfLife, msFly = nl * ssF / dfFly, msLife = nf * ssL / dfLife, msInt = ssI / dfInt;
    const s2Life = (msLife - msInt) / nf, s2Fly = (msFly - msInt) / nl, s2Int = msInt, Fs = msLife / msInt;
    const share = (L) => { const lv = Math.max(s2Life, 0) / L, tot = lv + Math.max(s2Fly, 0) / nf + s2Int / (nf * L); return tot > 0 ? lv / tot : 0; };
    return { nf, nl, grand, msLife, msFly, msInt, dfLife, dfFly, dfInt, s2Life, s2Fly, s2Int, F: Fs, p: fUpper(Fs, dfLife, dfInt), share,
        setSd: (L) => Math.sqrt(Math.max(s2Life, 0) / L + Math.max(s2Fly, 0) / nf + s2Int / (nf * L)) };
}
/** See the header. */
export function fileOf(bytes) { return { sha256: createHash("sha256").update(bytes).digest("hex"), lines: bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) }; }
/** See the header. */
export function parseArgs(argv) { return TS.parseArgs(argv); }

const unit = (v) => Number.isFinite(v) && v >= 0 && v <= 1;
const typedOf = (F, arm, s) => F.types.lines.find((r) => r && r.kind === "fly" && r.arm === arm && r.s === s) || null;
/** See the header. */
export function checkRecords(lines, F) {
    if (!F || !F.sceneTally || F.sceneTally.sha256 !== SCENE_TALLY_SHA256) return [`the scene-tally round's file is not the one committed (sha256 ${SCENE_TALLY_SHA256.slice(0, 16)}...)`];
    const eb = TS.checkRecords(F.sceneTally.lines, F); if (eb.length) return [`the scene-tally round's file fails its own checks: ${eb[0]}`];
    const bad = [], flies = lines.filter((r) => r && r.kind === "fly"), seen = new Map();
    for (const r of flies) { const k = r.arm + "/" + r.s; seen.set(k, (seen.get(k) || 0) + 1); }
    for (const arm of ARMS) for (const s of SEEDS) { const c = seen.get(arm + "/" + s) || 0; if (c !== 1) bad.push(`${arm} draw ${s} is there ${c} times (once is registered)`); }
    for (const r of flies) {
        const id = `${r.arm} draw ${r.s}`, ty = typedOf(F, r.arm, r.s);
        if (!ty) { bad.push(`${id} is not a registered fly`); continue; }
        if (r.weightsHash !== ty.weightsHash) bad.push(`${id} is not its arm's committed weights`);
        if (!WAYS.every((w) => Array.isArray(r[w]) && r[w].length === LIVES.length && r[w].every(unit))) bad.push(`${id} does not hold a home for each of the ${LIVES.length} lives in each of the three ways`);
    }
    const whole = lines.filter((r) => r && r.kind === "whole"), mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
    if (whole.length !== 1) bad.push(`the whole-set check is there ${whole.length} times (once is registered)`);
    else { const w = whole[0], f = flies.find((r) => r.arm === w.arm && r.s === w.s);
        if (!f || !WAYS.every((k) => w[k] === mean(f[k]))) bad.push(`the kept lives' mean is not each way's own scorer over all ${LIVES.length} to the bit (or the fly is not there)`); }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = flies.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0]);
    if (re.length !== 1 || !first || !WAYS.every((k) => JSON.stringify(re[0][k]) === JSON.stringify(first[k]))) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time is not there once with the same ${3 * LIVES.length} numbers`);
    return bad;
}
/** The registered rule: written when the lives carry V (p <= ALPHA) and S(200) for V is above 0.5. */
export function ruleWritten(V) { return V.p <= ALPHA && V.share(RULE.at) > RULE.shareAbove; }
/** See the header. A failed check leaves every reading null. */
export function reading(lines, F) {
    const checks = checkRecords(lines, F), out = { checks, V: null, W: null, rule: null };
    if (checks.length) return out;
    const flies = ARMS.flatMap((a) => SEEDS.map((s) => lines.find((r) => r.kind === "fly" && r.arm === a && r.s === s)));
    const tab = (x, y) => flies.map((r) => r[x].map((v, l) => v - r[y][l])), sum = (A) => ({ ...A, word: A.p <= ALPHA ? WORDS[0] : WORDS[1], S100: A.share(100), S200: A.share(200), S400: A.share(400), S800: A.share(800), sd200: A.setSd(200) });
    const V = sum(anova(tab("t100", "t175"))), W = sum(anova(tab("t100", "own")));
    return { ...out, V, W, rule: ruleWritten(V) };
}
/** See the header. */
export function readingLines(R) {
    const out = [], f = (x) => x.toFixed(4), e = (x) => x.toExponential(3);
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: the scene-tally round's file as committed; 48 flies, each once, its arm's committed weights, a home for each of the ${LIVES.length} lives in each of the three ways; the kept lives' mean is each way's scorer to the bit; HOMEP draw ${SEEDS[0]} the same twice`);
    for (const [k, A] of [["V (g 2 tau 100 less g 2 tau 175)", R.V], ["W (g 2 tau 100 less today's tally)", R.W]])
        out.push("", `${k}: mean ${e(A.grand)}`, `  components: life ${e(A.s2Life)}, fly ${e(A.s2Fly)}, interaction ${e(A.s2Int)}`,
            `  L: F ${f(A.F)} on (${A.dfLife}, ${A.dfInt}), p ${e(A.p)}: ${A.word}`, `  S(100) ${f(A.S100)}, S(200) ${f(A.S200)}, S(400) ${f(A.S400)}, S(800) ${f(A.S800)}; a 200-life set's mean has sd ${e(A.sd200)}`);
    out.push("", R.rule ? `THE LIVES RULE IS WRITTEN (the lives carry V and S(200) is above ${RULE.shareAbove})` : `THE LIVES RULE IS NOT WRITTEN`);
    return out;
}
