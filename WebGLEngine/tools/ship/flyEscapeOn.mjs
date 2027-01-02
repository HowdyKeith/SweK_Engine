// WebGLEngine/tools/ship/flyEscapeOn.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ESCAPE ROUND 36 OF THIS SERIES (registered in brain/FLY_ESCAPE_ON_WIP.md before this file existed). Round 35's kept NOSTART flies on 64 draws, each trained on for 150 iterations from its committed
// weights: LONGER with the recipe it was trained by, FINER with half the step, a quarter of the rate and the point chosen on 1,000 of the trainer's lives and not 200. The fly itself comes back when no
// new point's own return is above its own. Before, after and the published Giant Fiber model are scored on 4,000 fresh lives; four exact sign tests at alpha 0.01: each arm against the same flies
// before, and against the model. The command is tools/ship/takeFlyEscapeOn.mjs; the gate tools/ship/flyEscapeOn-selfcheck.mjs.
//
//   C35 (round 35's library), C35_SHA256, KS, ARMS, RECIPES, LIVES, SEED_ON, RESULTS, ALPHA, WORDS, MODEL, EPS, isAbove(a, b)
//   filesOf(read, sha)                   { r35, r35sha, r23, r23sha }: the two committed files, by a reader and a hash of bytes
//   startOf(k, r35lines)                 round 35's kept NOSTART record of draw k
//   carryOn(start, recipe, seed)         { params, history, own: { itself, best } }: `start` makes the fly training goes on from
//   trainJob(arm, k, r35lines, o?)       a fly's record; o = { recipe, lives } is a gate's
//   signOf(values, ref)                  the exact sign test with the ties left out
//   modelJob(lives?), checkRecords(lines, files), reading(lines, files), readingLines(R), parseArgs(argv)
"use strict";
import * as C35 from "./flyEscapeAgain.mjs";
import { flightOf } from "./flyEscapeModelJump.mjs";
import { gfFly } from "./flyEscapeGfModel.mjs";
import { signTest } from "./voxelHome.mjs";
import { hashWeights, packWeights, unpackWeights } from "./paintingFly.mjs";
import { trainDockES, evaluate } from "../../brain/rl/dockPolicy.js";
import { evaluateEight } from "../../brain/rl/circuitBatch.mjs";
import { EscapeEnv, ACT_DIM } from "../../brain/rl/escapeEnv.mjs";

export { C35 };
export const C35_SHA256 = "e81feef9e3b05ea59c9b72b2999b14202c1b1e3764012cf2704b38e663f32228", RESULTS = "brain/flyEscapeOnRound.jsonl", ALPHA = 0.01, SEED_ON = 20000, N_FLIES = 64;
/** The first 64 draws whose kept fly is not low: 1 to 66 without 12 and 42. */
export const KS = Object.freeze(Array.from({ length: 66 }, (_, i) => i + 1).filter((k) => k !== 12 && k !== 42));
export const ARMS = Object.freeze(["LONGER", "FINER"]), MODEL = C35.C23.MODEL;
export const RECIPES = Object.freeze({ LONGER: C35.RECIPE, FINER: Object.freeze({ ...C35.RECIPE, sigma: 0.07, lr: 0.0125, battery: 1000 }) });
export const LIVES = Object.freeze(Array.from({ length: 4000 }, (_, k) => 95000003 + 7919 * k));
/** Above, and not by a rounding: returns move in whole feeding ticks, 1 / (320 x lives), never under 7e-7. */
export const EPS = 1e-9, isAbove = (a, b) => a > b + EPS;
const lead = { LONGER: "TRAINED ON AS LONG AGAIN, THE GOOD FLIES", FINER: "TRAINED ON IN FINER STEPS, THE GOOD FLIES" };
const three = (a, tail, than) => Object.freeze([`${lead[a]} ESCAPE BETTER THAN ${than}`, `${lead[a]} ESCAPE WORSE THAN ${than}`, `${lead[a]} CANNOT BE TOLD APART FROM ${tail}`]);
const GF = "THE PUBLISHED GIANT FIBER MODEL";
export const WORDS = Object.freeze({ Q1: three("LONGER", "BEFORE", "BEFORE"), Q2: three("FINER", "BEFORE", "BEFORE"), Q3: three("LONGER", GF, GF), Q4: three("FINER", GF, GF) });
const J = JSON.stringify, ROUND = C35.ROUND, WEIGHT = C35.WEIGHT, SCENE = Object.freeze({ near: true }), meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length;

/** The two committed files the round stands on. read(path) gives bytes, sha(bytes) their sha256. */
export function filesOf(read, sha) { const f = (p) => { const b = read(p); return [b.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), sha(b)]; }, [r35, r35sha] = f(C35.RESULTS), [r23, r23sha] = f(C35.C23.RESULTS); return { r35, r35sha, r23, r23sha }; }
/** Round 35's kept NOSTART record of draw k. */
export function startOf(k, r35lines) {
    if (!KS.includes(k)) throw new Error(`flyEscapeOn.startOf: draw ${k} is not one of the round's 64`);
    return C35.keptOf(C35.FIRSTS.map((_, t) => r35lines.find((r) => r.kind === "draw" && r.arm === "NOSTART" && r.s === C35.seedOf(k, t))).filter(Boolean));
}
/** The series' trainer in the round's scene, from the fly start() makes, its variations drawn from `seed`. */
export function carryOn(start, recipe, seed, scene = SCENE) {   // 2026-12-25 (escape round 38): another scene; without it nothing changes
    const mk = (o = {}) => new EscapeEnv({ maxSteps: recipe.maxSteps, report: ROUND.REPORT, takeoff: true, ...scene, ...o }), dims = { obsDim: ROUND.OBS_DIM, actDim: ACT_DIM };
    const eight = evaluateEight({ envFactory: mk, policy: start() }), walk = eight ? { evaluateWith: eight } : {};   // 2027-01-01: eight lives at once (brain/rl/circuitBatch.mjs), the same weights to the bit
    const res = trainDockES({ envFactory: mk, ...walk, ...dims, maxSteps: recipe.maxSteps, iters: recipe.iters, pop: recipe.pop, sigma: recipe.sigma, lr: recipe.lr, trainEps: recipe.trainEps, seed, policyFactory: start, freshEpisodes: true, batteryEps: recipe.battery });
    const itself = evaluate(start().getParams(), { envFactory: mk, ...walk, ...dims, maxSteps: recipe.maxSteps, policyFactory: start, episodes: recipe.battery }).avgReturn;
    return { params: res.params, history: res.history.map((h) => ({ it: h.it, ret: h.avgReturn })), own: { itself, best: res.best.avgReturn } };
}
const actOf = (s, w) => { const p = ROUND.policyOf("NOSTART", s); p.setParams(w); return (o) => p.act(o); };
const flown = (act, lives) => { const f = flightOf(act, lives, SCENE); return { score: f.score, caught: f.caught, dist: f.dist, strikes: f.strikes, jumps: f.jumps, lives: f.lives }; };
/** One fly trained on in one arm. The scoring lives are flown after the training and choose nothing. */
export function trainJob(arm, k, r35lines, { recipe = RECIPES[arm], lives = LIVES } = {}) {
    if (!ARMS.includes(arm)) throw new Error(`flyEscapeOn.trainJob: no arm ${arm}`);
    const r = startOf(k, r35lines), w = unpackWeights(r.weights), res = carryOn(() => { const p = ROUND.policyOf("NOSTART", r.s); p.setParams(w); return p; }, recipe, SEED_ON + r.s);
    const itself = !isAbove(res.own.best, res.own.itself), u = itself ? w : res.params;
    return { kind: "fly", arm, k, s: r.s, from: r.weightsHash, recipe: { ...recipe }, audit: ROUND.auditScore(actOf(r.s, w)).score, own: res.own, itself, weightCount: u.length, weights: packWeights(u), weightsHash: hashWeights(u), before: flown(actOf(r.s, w), lives), after: flown(actOf(r.s, u), lives), history: res.history };
}
export function modelJob(lives = LIVES) { return { kind: "model", ...flown(gfFly(MODEL.volts, MODEL.tick), lives) }; }

const flightOk = (f) => !!f && Number.isFinite(f.score) && f.score >= 0 && f.score <= 1 && Number.isInteger(f.caught) && f.caught >= 0 && f.lives === LIVES.length && (f.dist === null || Number.isFinite(f.dist));
/** [] when round 35's file is the committed one and passes its checks, every fly is there once in each arm from its committed weights, and the rechecks are the same. */
export function checkRecords(lines, files) {
    if (!files || files.r35sha !== C35_SHA256) return [`round 35's results file is not the one committed (sha256 ${C35_SHA256.slice(0, 16)}...)`];
    const bad = [], fl = lines.filter((r) => r && r.kind === "fly");
    if (C35.checkRecords(files.r35, files.r23, files.r23sha).length) bad.push("round 35's records do not pass round 35's checks");
    for (const r of lines) if (!r || !["fly", "model", "recheck"].includes(r.kind)) bad.push("a record of no registered kind");
    for (const arm of ARMS) for (const k of KS) { const c = fl.filter((r) => r.arm === arm && r.k === k).length; if (c !== 1) bad.push(`${arm} draw ${k} is there ${c} times (once is registered)`); }
    for (const r of fl) {
        const id = `${r.arm} draw ${r.k}`; if (!ARMS.includes(r.arm) || !KS.includes(r.k)) { bad.push(`${id} is not a registered fly`); continue; }
        const from = startOf(r.k, files.r35), twin = fl.find((x) => x.k === r.k && x.arm !== r.arm);
        if (C35.isLow(from)) bad.push(`draw ${r.k}'s kept fly is low`);
        if (r.s !== from.s || r.from !== from.weightsHash) bad.push(`${id} does not start from round 35's kept fly`);
        if (r.audit !== from.score) bad.push(`${id}: the fly it starts from does not fly round 35's audit as committed (NOT THE SAME FLIGHT)`);
        if (J(r.recipe) !== J(RECIPES[r.arm])) bad.push(`${id} was trained with another recipe`);
        let w = null; try { w = unpackWeights(r.weights); } catch { /* said below */ }
        if (!w || w.length !== WEIGHT || r.weightCount !== WEIGHT || hashWeights(w) !== r.weightsHash || !w.every(Number.isFinite)) bad.push(`${id}'s weights are not ${WEIGHT} finite numbers with its hash`);
        if (!r.own || !Number.isFinite(r.own.itself) || !Number.isFinite(r.own.best) || r.itself !== !isAbove(r.own.best, r.own.itself)) bad.push(`${id} did not keep the fly its own returns choose`);
        if (r.itself === true && r.weightsHash !== r.from) bad.push(`${id} is said to come back unchanged and does not have its own weights`);
        if (!flightOk(r.before) || !flightOk(r.after)) bad.push(`${id} is not scored before and after on ${LIVES.length} lives`);
        else { if (r.itself === true && J(r.before) !== J(r.after)) bad.push(`${id} comes back unchanged and flies differently`); if (twin && J(twin.before) !== J(r.before)) bad.push(`draw ${r.k} flies differently before in the two arms`); }
        if (!(Array.isArray(r.history) && r.history.length >= 2 && r.history[0].it === 0 && r.history.at(-1).it === RECIPES[r.arm].iters - 1)) bad.push(`${id} has no history from iteration 0 to ${RECIPES[r.arm].iters - 1}`);
    }
    const model = lines.filter((r) => r && r.kind === "model"), re = lines.filter((r) => r && r.kind === "recheck");
    if (model.length !== 1 || !flightOk(model[0])) bad.push("the model's record is not there once, whole");
    for (const arm of ARMS) { const a = re.filter((r) => r.arm === arm), first = fl.find((r) => r.arm === arm && r.k === KS[0]); if (a.length !== 1 || !first || J({ ...a[0], kind: "fly" }) !== J(first)) bad.push(`${arm} draw ${KS[0]} trained on a second time is not there once, the same`); }
    if (re.length !== ARMS.length) bad.push(`${re.length} rechecks (${ARMS.length} are registered)`);
    return bad;
}
/** The exact sign test with the ties left out, as registered (the series' signTest counts them in n); nothing but ties is p 1. */
export function signOf(v, ref) { const u = v.filter((x) => isAbove(x, ref) || isAbove(ref, x)), t = u.length ? signTest(u, ref) : { n: 0, above: 0, below: 0, p: 1 }; return { ...t, ties: v.length - u.length }; }
const weigh = (v, ref, W) => { const t = signOf(v, ref); return { ...t, ref, word: W[t.p <= ALPHA && t.above > t.below ? 0 : t.p <= ALPHA && t.below > t.above ? 1 : 2] }; };
const stats = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length / 2; return { mean: meanOf(v), median: s.length % 2 ? s[Math.floor(m)] : (s[m - 1] + s[m]) / 2, least: s[0], most: s.at(-1) }; };
/** See the header. A failed check leaves the tests null. */
export function reading(lines, files) {
    const checks = checkRecords(lines, files); if (checks.length) return { checks, tests: null };
    const model = lines.find((r) => r.kind === "model"), of = (arm) => KS.map((k) => lines.find((r) => r.kind === "fly" && r.arm === arm && r.k === k)), L = of("LONGER"), F = of("FINER"), gain = (v) => v.map((r) => r.after.score - r.before.score), after = (v) => v.map((r) => r.after.score);
    const before = L.map((r) => r.before.score), distOf = (v) => { const d = v.map((f) => f.dist).filter((x) => x !== null); return d.length ? meanOf(d) : null; }, gap = model.score - meanOf(before);
    const arm = (v) => ({ ...stats(after(v)), closed: meanOf(gain(v)) / gap, unchanged: v.filter((r) => r.itself).length, aboveModel: after(v).filter((x) => x > model.score).length, dist: distOf(v.map((r) => r.after)), caught: v.reduce((a, r) => a + r.after.caught, 0) });
    return { checks, model: { score: model.score, dist: model.dist, caught: model.caught }, before: { ...stats(before), aboveModel: before.filter((x) => x > model.score).length, dist: distOf(L.map((r) => r.before)), caught: L.reduce((a, r) => a + r.before.caught, 0) }, LONGER: arm(L), FINER: arm(F),
        tests: { Q1: weigh(gain(L), 0, WORDS.Q1), Q2: weigh(gain(F), 0, WORDS.Q2), Q3: weigh(after(L), model.score, WORDS.Q3), Q4: weigh(after(F), model.score, WORDS.Q4) } };
}
export function readingLines(R) {
    const out = [], f = (x) => x.toFixed(5), d = (x) => (x === null ? "none" : x.toFixed(2));
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: round 35's file as committed and passing its checks; ${KS.length} flies in both arms once each from their committed weights, their committed audit flown again to the bit; draw ${KS[0]} of each arm the same twice`);
    const T = { Q1: "LONGER against the same flies before", Q2: "FINER against the same flies before", Q3: `LONGER against the model's ${f(R.model.score)}`, Q4: `FINER against the model's ${f(R.model.score)}` };
    for (const q of Object.keys(T)) { const t = R.tests[q]; out.push(`${q}, ${T[q]}: ${t.above} above, ${t.below} below, ${t.ties} equal; exact two-sided p ${t.p.toExponential(3)}`, `  ${t.word}`); }
    out.push(`described: mean, median, least, most on ${LIVES.length} lives; above the model; a strike jump at how many cells; lives lost`);
    for (const [n, x] of [["before", R.before], ["LONGER", R.LONGER], ["FINER", R.FINER]]) out.push(`  ${n.padEnd(6)} ${f(x.mean)} ${f(x.median)} ${f(x.least)} ${f(x.most)}; ${x.aboveModel}; ${d(x.dist)}; ${x.caught}${n === "before" ? "" : `; ${(100 * x.closed).toFixed(1)}% of the gap closed on the mean, ${x.unchanged} flies back unchanged`}`);
    out.push(`  model  ${f(R.model.score)}; ${d(R.model.dist)}; ${R.model.caught}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if ((cmd === "read" || cmd === "model") && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "job" && rest.length === 2 && ARMS.includes(rest[0]) && KS.includes(n(rest[1]))) return { cmd, arm: rest[0], k: n(rest[1]) };
    if (cmd === "recheck" && rest.length === 1 && ARMS.includes(rest[0])) return { cmd, arm: rest[0] };
    return null;
}
