// WebGLEngine/tools/ship/flyTallyTrained.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// TRAINED WITH THE CORRECTED TALLY IN THE LOOP, AS ARITHMETIC (registered in brain/FLY_TALLY_TRAINED_WIP.md before this file existed). HOMEC: HOMEP's fly and recipe trained in the 26-type
// scene's training life with brain/rl/correctingTally.mjs at g 2, tau 175 in the loop (brain/rl/correctingTrainTally.mjs), 12 draws, each its own seed and battery. On each of two held sets
// (HELD-A 200 lives at 170000001 + 7919 k, HELD-B 200 at 180000001 + 7919 k) each draw is flown four ways in the 26-type scene: HOMEC with the correction and with today's tally, HOMET (the
// scene-trained round's committed fly, the same draw) with the correction and with today's tally. Readings on each set, sign tests over the 12 draws: C1 (HOMEC corrected less HOMET corrected)
// and C2 (HOMEC corrected less HOMET with today's tally); a reading is a result only when both sets give the same word. The command is tools/ship/takeFlyTallyTrained.mjs.
//
//   SEEDS, ALPHA, RECIPE, AT, HELD_A, HELD_B, RESULTS, TRAINED_SHA256, FILES, WORDS, NOT_REPRODUCED
//   trainOne(s, F, recipe, battery, at, sets)   { kind: "draw", arm: "HOMEC", s, recipe, battery, at, weightCount, weights, weightsHash, hometHash, keptAt, A, B, history }
//   auditOne(s, wC, wT, lives, at)              { cCorr, cOwn, tCorr, tOwn } on one set of lives
//   fileOf, parseArgs, checkRecords, reading, readingLines
// NOT HERE: the 12 trainings and the second audit (the command runs them; the gate never does).
"use strict";
import { createHash } from "node:crypto";
import { trainDockES } from "../../brain/rl/dockPolicy.js";
import { quickly } from "../../brain/rl/quickLives.mjs";   // the same training, sooner (2027-01-01)
import { NR } from "../../brain/rl/compassEnv.mjs";
import { TypedHomeTrainEnv } from "../../brain/rl/typedHomeTrainEnv.mjs";
import { CorrectingTally } from "../../brain/rl/correctingTally.mjs";
import { CorrectingTrainTally } from "../../brain/rl/correctingTrainTally.mjs";
import { hashWeights, packWeights, unpackWeights } from "./paintingFly.mjs";
import { signTest } from "./voxelHome.mjs";
import * as S from "./flySceneTypes.mjs";
import * as P from "./flySceneTrained.mjs";
import * as G from "./flyTallyCorrect.mjs";
import * as T from "./flyTrainedHome.mjs";

export const SEEDS = T.SEEDS, ALPHA = 0.01, RECIPE = T.RECIPE, AT = Object.freeze({ g: 2, tau: 175 });
export const HELD_A = Object.freeze(Array.from({ length: 200 }, (_, k) => 170000001 + 7919 * k));
export const HELD_B = Object.freeze(Array.from({ length: 200 }, (_, k) => 180000001 + 7919 * k));
export const RESULTS = "brain/flyTallyTrainedRound.jsonl", TRAINED_SHA256 = "116ab243838357674e7f33f7fdaf695ede878cbf34b3a93c291b3b344a59429d";
export const FILES = Object.freeze({ ...P.FILES, scene: P.RESULTS });
const words = (a, b, c) => Object.freeze([a, b, c]);
export const WORDS = Object.freeze({
    C1: words("TRAINED WITH THE CORRECTION THE FLY FINDS HOME BETTER THAN WITH IT ADDED AFTER", "TRAINED WITH THE CORRECTION THE FLY FINDS HOME WORSE THAN WITH IT ADDED AFTER", "TRAINED WITH THE CORRECTION THE FLY CANNOT BE TOLD APART FROM IT ADDED AFTER"),
    C2: words("TRAINED WITH THE CORRECTION THE FLY FINDS HOME BETTER THAN THE FLY TRAINED WITHOUT", "TRAINED WITH THE CORRECTION THE FLY FINDS HOME WORSE THAN THE FLY TRAINED WITHOUT", "TRAINED WITH THE CORRECTION THE FLY CANNOT BE TOLD APART FROM THE FLY TRAINED WITHOUT"),
});
export const NOT_REPRODUCED = "NOT REPRODUCED";

const fly = (s, w) => T.flyOf("HOMEP", s, w);
const hometOf = (F, s) => F.scene.lines.find((r) => r && r.kind === "draw" && r.s === s) || null;
/** See the header: HOMEC with the correction and with today's tally, HOMET likewise, on one set of lives, all in the 26-type scene. */
export function auditOne(s, wC, wT, lives, at = AT) {
    return { cCorr: G.homeOf(() => new CorrectingTally(fly(s, wC), at.g, at.tau), lives, "type"), cOwn: S.homeIn(fly(s, wC), lives, "type"),
        tCorr: G.homeOf(() => new CorrectingTally(fly(s, wT), at.g, at.tau), lives, "type"), tOwn: S.homeIn(fly(s, wT), lives, "type") };
}
/** See the header: a HOMEC training with the corrected tally in the loop, and its audits on both held sets (the sets are given only by the gate, on lives of its own). */
export function trainOne(s, F, recipe = RECIPE, battery = T.batteryOf(s), at = AT, sets = { A: HELD_A, B: HELD_B }) {
    let keptAt = -1, prev = -Infinity;
    const res = trainDockES(quickly({ envFactory: () => new TypedHomeTrainEnv("type"), obsDim: NR + 2, actDim: 1, maxSteps: 1500, iters: recipe.iters, pop: recipe.pop, sigma: recipe.sigma, lr: recipe.lr, trainEps: recipe.trainEps, seed: s,
        policyFactory: () => new CorrectingTrainTally(fly(s), at.g, at.tau), ...(recipe.fresh === true ? { freshEpisodes: true } : {}), batteryEps: battery.eps, batteryBase: battery.base,
        onIter: ({ it, bestScore }) => { if (bestScore > prev) { keptAt = it; prev = bestScore; } } }));
    const ht = hometOf(F, s), wT = unpackWeights(ht.weights);
    return { kind: "draw", arm: "HOMEC", s, recipe: { ...recipe }, battery: { ...battery }, at: { ...at }, weightCount: res.params.length, weights: packWeights(res.params), weightsHash: hashWeights(res.params),
        hometHash: ht.weightsHash, keptAt, A: auditOne(s, res.params, wT, sets.A, at), B: auditOne(s, res.params, wT, sets.B, at), history: res.history.map((h) => ({ it: h.it, ret: h.avgReturn })) };
}
/** See the header. */
export function fileOf(bytes) { return { sha256: createHash("sha256").update(bytes).digest("hex"), lines: bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) }; }
/** See the header: job HOMEC S trains a draw; job RECHECK 1 audits draw 1's weights again on both sets. */
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv;
    if (cmd === "job" && rest.length === 2 && rest[0] === "HOMEC" && /^[1-9]\d*$/.test(rest[1]) && SEEDS.includes(Number(rest[1]))) return { cmd, arm: rest[0], s: Number(rest[1]) };
    if (cmd === "job" && rest.length === 2 && rest[0] === "RECHECK" && rest[1] === String(SEEDS[0])) return { cmd, arm: rest[0], s: SEEDS[0] };
    if (cmd === "read" && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && /^[1-9]\d*$/.test(rest[1])) return { cmd, jobs: Number(rest[1]) };
    return null;
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), unit = (v) => Number.isFinite(v) && v >= 0 && v <= 1, KEYS = ["cCorr", "cOwn", "tCorr", "tOwn"];
const okSet = (x) => x && KEYS.every((k) => unit(x[k]));
/** See the header. */
export function checkRecords(lines, F) {
    if (!F || !F.scene || F.scene.sha256 !== TRAINED_SHA256) return [`the scene-trained round's file is not the one committed (sha256 ${TRAINED_SHA256.slice(0, 16)}...)`];
    const tb = P.checkRecords(F.scene.lines, F); if (tb.length) return [`the scene-trained round's file fails its own checks: ${tb[0]}`];
    const bad = [], draws = lines.filter((r) => r && r.kind === "draw"), seen = new Map();
    for (const r of draws) seen.set(r.s, (seen.get(r.s) || 0) + 1);
    for (const s of SEEDS) { const c = seen.get(s) || 0; if (c !== 1) bad.push(`HOMEC draw ${s} is there ${c} times (once is registered)`); }
    if (draws.length !== SEEDS.length) bad.push(`${draws.length} draws (registered: ${SEEDS.length})`);
    for (const r of draws) {
        const id = `HOMEC draw ${r.s}`, ht = hometOf(F, r.s);
        if (r.arm !== "HOMEC" || !SEEDS.includes(r.s) || !ht) { bad.push(`${id} is not a registered draw`); continue; }
        if (!same(r.recipe, RECIPE)) bad.push(`${id} is not HOMEP's recipe`);
        if (!same(r.battery, T.batteryOf(r.s))) bad.push(`${id} is not on its own battery`);
        if (!same(r.at, AT)) bad.push(`${id} was not trained at g ${AT.g}, tau ${AT.tau}`);
        let w = null; try { w = unpackWeights(r.weights); } catch { w = null; }
        if (!w || w.length !== r.weightCount || r.weightCount !== 3 || hashWeights(w) !== r.weightsHash) bad.push(`${id}'s weights are not the ones it names`);
        if (r.hometHash !== ht.weightsHash) bad.push(`${id} was not compared with HOMET's committed draw ${r.s}`);
        if (!okSet(r.A) || !okSet(r.B)) bad.push(`${id} does not hold its four homes on each held set`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = draws.find((r) => r.s === SEEDS[0]);
    if (re.length !== 1 || !first || re[0].s !== SEEDS[0] || re[0].weightsHash !== first.weightsHash || !same(re[0].A, first.A) || !same(re[0].B, first.B)) bad.push(`HOMEC draw ${SEEDS[0]} audited a second time is not there once with the same eight numbers`);
    return bad;
}
const pick = (w, t) => (t.p <= ALPHA && t.above > t.below ? w[0] : t.p <= ALPHA && t.below > t.above ? w[1] : w[2]);
/** See the header. A failed check leaves every reading null. */
export function reading(lines, F) {
    const checks = checkRecords(lines, F), out = { checks, sets: {}, C1: null, C2: null };
    if (checks.length) return out;
    const d = SEEDS.map((s) => lines.find((r) => r.kind === "draw" && r.s === s)), mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, t = (w, x) => { const r = signTest(x, 0); return { ...r, word: w ? pick(w, r) : null }; };
    for (const set of ["A", "B"]) {
        const v = d.map((r) => r[set]);
        out.sets[set] = { C1: t(WORDS.C1, v.map((x) => x.cCorr - x.tCorr)), C2: t(WORDS.C2, v.map((x) => x.cCorr - x.tOwn)), trained: t(null, v.map((x) => x.cOwn - x.tOwn)), helpsHomet: t(null, v.map((x) => x.tCorr - x.tOwn)),
            means: Object.fromEntries(KEYS.map((k) => [k, mean(v.map((x) => x[k]))])) };
    }
    const both = (k) => (out.sets.A[k].word === out.sets.B[k].word ? out.sets.A[k].word : NOT_REPRODUCED);
    const weights = d.map((r) => Array.from(unpackWeights(r.weights))), wmean = [0, 1, 2].map((i) => mean(weights.map((w) => w[i])));
    return { ...out, C1: both("C1"), C2: both("C2"), weights: wmean };
}
/** See the header. */
export function readingLines(R) {
    const out = [], f = (x) => x.toFixed(4), tl = (k, x) => `  ${k}: above ${x.above}, below ${x.below}, ties ${x.ties} (p ${x.p.toExponential(3)})${x.word ? ": " + x.word : ""}`;
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: the scene-trained round's file as committed and passing its own checks; ${SEEDS.length} HOMEC draws, each once, HOMEP's recipe on its own battery at g ${AT.g}, tau ${AT.tau}, compared with HOMET's committed draw; draw ${SEEDS[0]} audited the same twice`);
    for (const set of ["A", "B"]) { const s = R.sets[set];
        out.push("", `HELD-${set}: HOMEC corrected ${f(s.means.cCorr)} | HOMEC today's ${f(s.means.cOwn)} | HOMET corrected ${f(s.means.tCorr)} | HOMET today's ${f(s.means.tOwn)}`,
            tl("C1", s.C1), tl("C2", s.C2), tl("described, HOMEC less HOMET, each with today's tally", s.trained), tl("described, HOMET corrected less HOMET today's", s.helpsHomet)); }
    out.push("", `C1 on both sets: ${R.C1}`, `C2 on both sets: ${R.C2}`, `described: HOMEC's mean weights p_a, p_b, p_c ${R.weights.map(f).join(", ")}`);
    return out;
}
