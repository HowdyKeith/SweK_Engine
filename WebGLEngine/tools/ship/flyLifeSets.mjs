// WebGLEngine/tools/ship/flyLifeSets.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// HOW OFTEN DOES AN ARM COMPARISON TURN ROUND BETWEEN TWO SETS OF LIVES? AS ARITHMETIC (registered in brain/FLY_LIFE_SETS_WIP.md before this file existed). The compass-noise round's
// 48 committed flies with today's tally, each flown in the plain scene and the 26-type scene on 400 fresh lives (seeds 120000001 + 7919 k), EVERY LIFE'S HOME KEPT. 1000 splits of the 400
// into two halves of 200 (a Fisher-Yates shuffle per split from one xorshift32 stream, seed 20261128); on each half the course-lift round's reading (tools/ship/flyCourseLift.mjs: a fly's
// lift is its 26-type home less its plain home, over that half; 24 pair differences by draw against 0). F1 the share of splits whose halves disagree in sign; F2 whose halves give ABOVE and
// BELOW; F3 the share of significant half-readings the other half does not repeat. The rule: written if F3 > 0.10 or F2 > 0.01. The command is tools/ship/takeFlyLifeSets.mjs.
//
//   SEEDS, ARMS, PAIRS, ALPHA, LIVES, SPLITS, SPLIT_SEED, RESULTS, SCENE_TALLY_SHA256, FILES, RULE
//   perLife(arm, s, F, lives)     { kind: "fly", arm, s, weightsHash, plain: [home per life], type: [home per life] }
//   splits(n, size, seed)         n splits, each { a: [indices], b: [indices] }
//   halfReading(flies, idx)       the course-lift reading on the lives idx: { above, below, ties, p, mean, word }
//   fileOf, parseArgs, checkRecords, reading, readingLines
"use strict";
import { createHash } from "node:crypto";
import { signTest } from "./voxelHome.mjs";
import * as TS from "./flySceneTally.mjs";
import * as S from "./flySceneTypes.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import * as CL from "./flyCourseLift.mjs";

export const SEEDS = TS.SEEDS, ARMS = TS.ARMS, PAIRS = CL.PAIRS, ALPHA = 0.01, SPLITS = 1000, SPLIT_SEED = 20261128, RESULTS = "brain/flyLifeSetsRound.jsonl";
export const LIVES = Object.freeze(Array.from({ length: 400 }, (_, k) => 120000001 + 7919 * k));
export const SCENE_TALLY_SHA256 = "95ee36184538cbd69b74eb4dfbbb60347a5d984f31256211cec0cbb93f40909a";
export const FILES = Object.freeze({ ...TS.FILES, sceneTally: TS.RESULTS });
export const RULE = Object.freeze({ f3Above: 0.10, f2Above: 0.01 });
export const WORDS = CL.WORDS;

const innerOf = (arm, s, F) => { const c = N.committedOf(arm, s, F); return { c, inner: () => T.flyOf("HOMEP", s, c.weights) }; };
/** See the header: each life flown alone through the rounds' own scorers, so a life's number is theirs on that life. */
export function perLife(arm, s, F, lives = LIVES) {
    const { c, inner } = innerOf(arm, s, F);
    return { kind: "fly", arm, s, weightsHash: c.weightsHash, plain: lives.map((x) => N.homeScore(inner(), [x], 0)), type: lives.map((x) => S.homeIn(inner(), [x], "type")) };
}
/** A deterministic xorshift32 stream. */
function xorshift(seed) { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
/** See the header. */
export function splits(n = SPLITS, size = LIVES.length, seed = SPLIT_SEED) {
    const r = xorshift(seed), out = [];
    for (let k = 0; k < n; k++) {
        const idx = Array.from({ length: size }, (_, i) => i);
        for (let i = size - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
        out.push({ a: idx.slice(0, size / 2).sort((p, q) => p - q), b: idx.slice(size / 2).sort((p, q) => p - q) });
    }
    return out;
}
const meanAt = (v, idx) => { let s = 0; for (const i of idx) s += v[i]; return s / idx.length; };
const wordOf = (t) => (t.p <= ALPHA && t.above > t.below ? WORDS[0] : t.p <= ALPHA && t.below > t.above ? WORDS[1] : WORDS[2]);
/** See the header. */
export function halfReading(flies, idx) {
    const at = (a, s) => flies.find((r) => r.arm === a && r.s === s), lift = (r) => meanAt(r.type, idx) - meanAt(r.plain, idx), d = [];
    for (const [h, c] of PAIRS) for (const s of SEEDS) d.push(lift(at(h, s)) - lift(at(c, s)));
    const t = signTest(d, 0);
    return { ...t, mean: d.reduce((a, b) => a + b, 0) / d.length, word: wordOf(t) };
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
        if (!Array.isArray(r.plain) || !Array.isArray(r.type) || r.plain.length !== LIVES.length || r.type.length !== LIVES.length || !r.plain.every(unit) || !r.type.every(unit)) bad.push(`${id} does not hold a home for each of the ${LIVES.length} lives in each scene`);
    }
    const whole = lines.filter((r) => r && r.kind === "whole");
    if (whole.length !== 1) bad.push(`the whole-set check is there ${whole.length} times (once is registered)`);
    else { const w = whole[0], f = flies.find((r) => r.arm === w.arm && r.s === w.s);
        if (!f || w.plainMean !== f.plain.reduce((a, b) => a + b, 0) / f.plain.length || w.typeMean !== f.type.reduce((a, b) => a + b, 0) / f.type.length) bad.push("the kept lives' mean is not the round's scorer over all 400 to the bit, in each scene (or the fly is not there)"); }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = flies.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0]);
    if (re.length !== 1 || !first || JSON.stringify(re[0].plain) !== JSON.stringify(first.plain) || JSON.stringify(re[0].type) !== JSON.stringify(first.type)) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time is not there once with the same 800 numbers`);
    return bad;
}
/** The registered rule: written when F3 is above RULE.f3Above OR F2 is above RULE.f2Above (an F3 of null -- no significant half -- is not above). */
export function ruleWritten(F2, F3) { return (F3 !== null && F3 > RULE.f3Above) || F2 > RULE.f2Above; }
/** See the header. A failed check leaves every reading null. */
export function reading(lines, F, n = SPLITS) {
    const checks = checkRecords(lines, F), out = { checks, F1: null, F2: null, F3: null, rule: null };
    if (checks.length) return out;
    const flies = lines.filter((r) => r.kind === "fly"), all = Array.from({ length: LIVES.length }, (_, i) => i);
    let f1 = 0, f2 = 0, sig = 0, notAgain = 0, bothA = 0, bothB = 0, bothC = 0;
    for (const sp of splits(n)) {
        const A = halfReading(flies, sp.a), B = halfReading(flies, sp.b);
        if ((A.mean > 0 && B.mean < 0) || (A.mean < 0 && B.mean > 0)) f1++;
        if ((A.word === WORDS[0] && B.word === WORDS[1]) || (A.word === WORDS[1] && B.word === WORDS[0])) f2++;
        for (const [x, y] of [[A, B], [B, A]]) if (x.word !== WORDS[2]) { sig++; if (y.word !== x.word) notAgain++; }
        if (A.word === WORDS[0] && B.word === WORDS[0]) bothA++; else if (A.word === WORDS[1] && B.word === WORDS[1]) bothB++; else if (A.word === WORDS[2] && B.word === WORDS[2]) bothC++;
    }
    const F1 = f1 / n, F2 = f2 / n, F3 = sig ? notAgain / sig : null;
    const written = ruleWritten(F2, F3);
    return { ...out, n, whole: halfReading(flies, all), F1, F2, F3, significantHalves: sig, both: { above: bothA / n, below: bothB / n, cannot: bothC / n }, rule: written };
}
/** See the header. */
export function readingLines(R) {
    const out = [], f = (x) => (x === null ? "n/a" : x.toFixed(4));
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: the scene-tally round's file as committed; 48 flies, each once, its arm's committed weights, a home for each of the ${LIVES.length} lives in each scene; the kept lives' mean is the scorer's to the bit; HOMEP draw ${SEEDS[0]} the same twice`);
    out.push("", `the whole ${LIVES.length} lives: above ${R.whole.above}, below ${R.whole.below} of 24 (p ${R.whole.p.toExponential(3)}): ${R.whole.word}`);
    out.push("", `over ${R.n} splits into two halves of ${LIVES.length / 2}:`, `  F1 the halves disagree in sign: ${f(R.F1)}`, `  F2 one half ABOVE and the other BELOW: ${f(R.F2)}`,
        `  F3 a significant half the other half does not repeat: ${f(R.F3)} (of ${R.significantHalves} significant halves)`,
        `  described: both ABOVE ${f(R.both.above)}, both BELOW ${f(R.both.below)}, both CANNOT ${f(R.both.cannot)}`);
    out.push("", R.rule ? `THE TWO-SETS RULE IS WRITTEN (F3 above ${RULE.f3Above} or F2 above ${RULE.f2Above})` : `THE TWO-SETS RULE IS NOT WRITTEN (F3 at most ${RULE.f3Above} and F2 at most ${RULE.f2Above})`);
    return out;
}
