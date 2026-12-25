// WebGLEngine/tools/ship/flyEscapeOpenEye.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ESCAPE ROUND 38 OF THIS SERIES (registered in brain/FLY_ESCAPE_OPEN_EYE_WIP.md before any fly of it was trained). The scene holds the size of a mover and its looming rate to 1, so a fly is told nothing new from
// about 2.1 cells on. Here both go on growing (brain/rl/escapeEnv.mjs's `open`), and round 36's 64 draws are trained again from nothing in that scene: the start-again rule (round 35), then on in finer
// steps (round 36), the same seeds and the same recipes. Each draw has 8,000 lives of its own, on which eight ways are flown; five questions, exact sign tests over the 64 draws at alpha 0.01. The command
// is tools/ship/takeFlyEscapeOpenEye.mjs; the gate tools/ship/flyEscapeOpenEye-selfcheck.mjs.
//
//   EC (round 37's library), KS, WAYS, OPEN_WAYS, EYE, MODEL_OPEN, RULE_SIZE, TRIAL, LESSONS, LIVES_EACH, ROUND, RESULTS, ALPHA, WORDS, ASKED
//   livesOf(k, n?), lessons()                            a draw's own lives; what SHOWN is taught from
//   ruleFly(size)                                        the hand rule: jump when the size reads this much
//   triesOf(k, lines), openOf(k, lines)                  a draw's tries in order; the one the rule keeps, or null while the rule still asks for one
//   dueOf(lines)                                         the jobs the records do not hold yet and could be done now, in order
//   tryJob(k, t, recipe?), finerJob(k, lines, recipe?), drawJob(k, lines, files, o?)
//   checkRecords(lines, files), reading(lines, files), readingLines(R), parseArgs(argv)
"use strict";
import * as EC from "./flyEscapeCopy.mjs";
import * as C34 from "./flyEscapeLateJump.mjs";
import { makeEscapeRound } from "./flyEscape.mjs";
import { ROUND5 } from "./flyEscapeVision.mjs";
import { flightOf } from "./flyEscapeModelJump.mjs";
import { gfFly } from "./flyEscapeGfModel.mjs";
import { retAt } from "./flyEscapeW90Rescue.mjs";
import { hashWeights, packWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";

export { EC };
const ON = EC.ON, C35 = ON.C35, J = JSON.stringify, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length;
export const KS = ON.KS, ALPHA = 0.01, RESULTS = "brain/flyEscapeOpenEyeRound.jsonl", EYE = Object.freeze({ near: true, open: true }), HELD_EYE = Object.freeze({ near: true });
/** Chosen on TRIAL lives before the registration, by round 14's rule: the model's threshold and tick in the open eye, and the hand rule's size. */
export const TRIAL = Object.freeze({ base: 1700000000, lives: 4000 }), MODEL_OPEN = Object.freeze({ volts: 2.3, tick: 0.02 }), RULE_SIZE = 1.6;
export const LIVES_EACH = 8000, LIVES_BASE = 1600000000, LIVES_STEP = 10000, livesOf = (k, n = LIVES_EACH) => mixedLives(LIVES_BASE + LIVES_STEP * k, n);
export const LESSONS = Object.freeze({ base: 1750000000, lives: 1500 }), TEACH = EC.TEACH;
/** MODEL and the two HELD ways have the eye as it was; the other five have the open one. 1 is trained from nothing, 2 trained on from there in finer steps. */
export const WAYS = Object.freeze(["MODEL", "HELD1", "HELD2", "MODELOPEN", "OPEN1", "OPEN2", "SHOWN", "RULE"]), OPEN_WAYS = Object.freeze(WAYS.slice(3));
const EYES = "WITH AN EYE THAT DOES NOT STOP, ", three = (lead, better, worse, than, tail) => Object.freeze([`${lead} ${better} ${than}`, `${lead} ${worse} ${than}`, `${lead} ${tail}`]);
export const WORDS = Object.freeze({
    Q1: three(EYES + "THE TRAINED CIRCUIT", "ESCAPES BETTER", "ESCAPES WORSE", "THAN WITH ONE THAT DOES", "CANNOT BE TOLD APART FROM THE ONE TRAINED WITH AN EYE THAT DOES"),
    Q2: three(EYES + "THE TRAINED CIRCUIT", "ESCAPES BETTER", "ESCAPES WORSE", "THAN THE MODEL", "CANNOT BE TOLD APART FROM THE MODEL"),
    Q3: three(EYES + "THE TRAINED CIRCUIT", "JUMPS SOONER", "JUMPS LATER", "THAN WITH ONE THAT DOES", "CANNOT BE TOLD APART ON WHEN IT JUMPS"),
    Q4: three(EYES + "THE CIRCUIT SHOWN THE JUMP", "ESCAPES BETTER", "ESCAPES WORSE", "THAN THE MODEL", "CANNOT BE TOLD APART FROM THE MODEL"),
    Q5: three(EYES + "THE MODEL", "ESCAPES BETTER", "ESCAPES WORSE", "THAN WITH ONE THAT DOES", "CANNOT BE TOLD APART FROM ITSELF WITH ONE THAT DOES"),
});
/** What is weighed against what, and on what: the score, or the distance of a jump at a strike (more cells is sooner). */
export const ASKED = Object.freeze({ Q1: ["OPEN2", "HELD2", "score"], Q2: ["OPEN2", "MODELOPEN", "score"], Q3: ["OPEN2", "HELD2", "dist"], Q4: ["SHOWN", "MODELOPEN", "score"], Q5: ["MODELOPEN", "MODEL", "score"] });
const FIRSTS = C35.FIRSTS, TRIES = C35.TRIES, seedOf = C35.seedOf;
/** Round 35's two arms in the scene with the open eye; only NOSTART is trained. */
export const ROUND = makeEscapeRound({ ...ROUND5, start: undefined, takeoff: true, near: true, open: true, seeds: KS.flatMap((k) => FIRSTS.map((_, t) => seedOf(k, t))), results: RESULTS, lead: "NOSTART", versus: ["START"],
    arms: { NOSTART: C34.armOf({ near: false, start: false }), START: C34.armOf({ near: false, start: true }) } });
export const WEIGHT = ROUND.WEIGHTS.NOSTART;

export const ruleFly = (size) => (o) => [o[0] > 0 && o[EC.SIZE] >= size ? 1 : -1];
let told = null; export const lessons = () => (told ??= EC.lessonsOf(0, mixedLives(LESSONS.base, LESSONS.lives), { scene: EYE, model: MODEL_OPEN }));
let mark = null; const lessonsMark = () => (mark ??= J(EC.lessonMark(lessons())));
const own = new Map(), ownLives = (k) => { if (!own.has(k)) own.set(k, J(EC.lifeMark(livesOf(k)))); return own.get(k); };
const netOf = (s, w) => { const p = ROUND.policyOf("NOSTART", s); p.setParams(w); return p; }, plain = (s, w) => { const p = netOf(s, w); return (o) => p.act(o); };
const packed = (w) => ({ weightCount: w.length, weights: packWeights(w), weightsHash: hashWeights(w) });
const flown = (act, lives, scene) => { const f = flightOf(act, lives, scene); return { score: f.score, caught: f.caught, dist: f.dist, strikes: f.strikes, jumps: f.jumps, lives: f.lives }; };

/** See the header. */
export const triesOf = (k, lines) => FIRSTS.map((_, t) => lines.find((r) => r.kind === "try" && r.k === k && r.t === t)).filter(Boolean);
export function openOf(k, lines) { const v = triesOf(k, lines); return v.length === TRIES || v.some((r) => !C35.isLow(r)) ? C35.keptOf(v) : null; }
export function dueOf(lines) {
    const out = [], has = (kind, k) => lines.some((r) => r.kind === kind && r.k === k), first = KS[0];
    if (!has("retry", first)) out.push(["retry"]);
    for (const k of KS) {
        const v = triesOf(k, lines), kept = openOf(k, lines);
        if (!kept) { out.push(["try", String(k), String(v.length)]); continue; }
        if (!has("finer", k)) out.push(["finer", String(k)]); else if (!has("draw", k)) out.push(["draw", String(k)]);
        if (k === first) { if (!has("refiner", k)) out.push(["refiner"]); if (has("finer", k) && !has("redraw", k)) out.push(["redraw"]); }
    }
    return out;
}
/** One try of a draw, from nothing, with round 3's recipe in the scene with the open eye. */
export function tryJob(k, t, recipe = C35.RECIPE) { return { ...ROUND.trainOne("NOSTART", seedOf(k, t), recipe), kind: "try", k, t, takeoff: true, ...EYE }; }
/** The draw's kept try trained on in round 36's finer steps, in the same scene. */
export function finerJob(k, lines, recipe = ON.RECIPES.FINER) {
    const from = openOf(k, lines); if (!from) throw new Error(`flyEscapeOpenEye.finerJob: draw ${k} has no kept try yet`);
    const w = unpackWeights(from.weights), res = ON.carryOn(() => netOf(from.s, w), recipe, ON.SEED_ON + from.s, EYE), itself = !ON.isAbove(res.own.best, res.own.itself);
    return { kind: "finer", k, s: from.s, from: from.weightsHash, ...EYE, recipe: { ...recipe }, own: res.own, itself, ...packed(itself ? w : res.params), history: res.history };
}
const held2 = (k, files) => { const r = files.r36.find((x) => x.kind === "fly" && x.arm === "FINER" && x.k === k); if (!r) throw new Error(`flyEscapeOpenEye: round 36 has no FINER fly of draw ${k}`); return r; };
/** The draw's kept try shown the open-eyed model's jump, and the eight ways flown on the draw's lives. o = { teach, lives, lessons } is a gate's. */
export function drawJob(k, lines, files, { teach = TEACH, lives = livesOf(k), told: L = lessons() } = {}) {
    const from = openOf(k, lines), fine = lines.find((r) => r.kind === "finer" && r.k === k); if (!from || !fine) throw new Error(`flyEscapeOpenEye.drawJob: draw ${k} is not trained yet`);
    const h1 = ON.startOf(k, files.r35), h2 = held2(k, files), w = unpackWeights(from.weights), shown = EC.learn(netOf(from.s, w), L, teach.seed + from.s, teach);
    const acts = { MODEL: gfFly(ON.MODEL.volts, ON.MODEL.tick), HELD1: plain(h1.s, unpackWeights(h1.weights)), HELD2: plain(h2.s, unpackWeights(h2.weights)), MODELOPEN: gfFly(MODEL_OPEN.volts, MODEL_OPEN.tick), OPEN1: plain(from.s, w), OPEN2: plain(from.s, unpackWeights(fine.weights)), SHOWN: plain(from.s, shown), RULE: ruleFly(RULE_SIZE) };
    return { kind: "draw", k, s: from.s, held1: h1.weightsHash, held2: h2.weightsHash, open1: from.weightsHash, open2: fine.weightsHash, model: { ...MODEL_OPEN }, size: RULE_SIZE, teach: { ...teach }, lessons: EC.lessonMark(L), lives: EC.lifeMark(lives), shown: packed(shown), flights: Object.fromEntries(WAYS.map((way) => [way, flown(acts[way], lives, OPEN_WAYS.includes(way) ? EYE : HELD_EYE)])) };
}

const flightOk = (f) => !!f && Number.isFinite(f.score) && f.score >= 0 && f.score <= 1 && Number.isInteger(f.caught) && f.caught >= 0 && f.lives === LIVES_EACH && (f.dist === null || Number.isFinite(f.dist)) && Number.isFinite(f.jumps?.pass);
const weightsOk = (r) => { let w = null; try { w = unpackWeights(r.weights); } catch { /* false below */ } return !!w && w.length === WEIGHT && r.weightCount === WEIGHT && w.every(Number.isFinite) && hashWeights(w) === r.weightsHash; };
const whole = (r, last) => Array.isArray(r.history) && r.history.length >= 2 && r.history[0].it === 0 && r.history.at(-1).it === last, seeing = (r) => r.near === true && r.open === true;
/** [] when rounds 35's and 36's files are the ones registered, every draw has the tries the rule asks for and no other, its finer training, its teaching and its flights, each once and as registered, and draw 1
 *  done again is the same. */
export function checkRecords(lines, files) {
    if (!files || files.r35sha !== ON.C35_SHA256) return [`round 35's results file is not the one committed (sha256 ${ON.C35_SHA256.slice(0, 16)}...)`];
    if (files.r36sha !== EC.R36_SHA256) return [`round 36's results file is not the one committed (sha256 ${EC.R36_SHA256.slice(0, 16)}...)`];
    const bad = [], KINDS = ["try", "finer", "draw", "retry", "refiner", "redraw"], of = (kind) => lines.filter((r) => r && r.kind === kind), circ = ROUND.circuitOf("NOSTART", seedOf(KS[0], 0));
    for (const r of lines) if (!r || !KINDS.includes(r.kind)) bad.push("a record of no registered kind"); else if (!KS.includes(r.k)) bad.push(`${r.kind} ${r.k} is not a registered draw`);
    for (const r of of("try").filter((x) => KS.includes(x.k))) {
        const id = `draw ${r.k} try ${r.t}`; if (!Number.isInteger(r.t) || r.t < 0 || r.t >= TRIES || r.s !== seedOf(r.k, r.t) || r.arm !== "NOSTART") { bad.push(`${id} is not a registered training`); continue; }
        if (J(r.recipe) !== J(C35.RECIPE)) bad.push(`${id} was trained with another recipe`);
        if (r.takeoff !== true || !seeing(r)) bad.push(`${id} was not trained with the open eye`);
        if (!weightsOk(r)) bad.push(`${id}'s weights are not ${WEIGHT} finite numbers with their hash`);
        if (r.edgesHash !== hashEdges(circ.edges) || r.edges !== circ.edges.length || r.units !== circ.units) bad.push(`${id}'s wiring is not the real circuit's`);
        if (!whole(r, C35.RECIPE.iters - 1) || retAt(r, C35.RET_IT) === null) bad.push(`${id} has no history from iteration 0 to ${C35.RET_IT}`);
    }
    if (bad.length) return bad;
    for (const k of KS) {
        const v = of("try").filter((r) => r.k === k).sort((a, b) => a.t - b.t), kept = openOf(k, lines), id = `draw ${k}`;
        if (v.some((r, i) => r.t !== i)) { bad.push(`${id}'s tries are not there once each, in order`); continue; }
        if (!kept) { bad.push(`${id} is not done: the rule asks for try ${v.length}`); continue; }
        if (v.slice(0, -1).some((r) => !C35.isLow(r))) bad.push(`${id} has a try the rule does not ask for`);
        for (const kind of ["finer", "draw"]) { const c = of(kind).filter((r) => r.k === k).length; if (c !== 1) bad.push(`${kind} ${k} is there ${c} times (once is registered)`); }
        for (const r of of("finer").filter((x) => x.k === k)) {
            if (r.s !== kept.s || r.from !== kept.weightsHash) bad.push(`finer ${k} does not start from the try the rule keeps`);
            if (J(r.recipe) !== J(ON.RECIPES.FINER) || !seeing(r)) bad.push(`finer ${k} was trained another way`);
            if (!weightsOk(r)) bad.push(`finer ${k}'s weights are not ${WEIGHT} finite numbers with their hash`);
            if (!r.own || !Number.isFinite(r.own.itself) || !Number.isFinite(r.own.best) || r.itself !== !ON.isAbove(r.own.best, r.own.itself) || (r.itself && r.weightsHash !== r.from)) bad.push(`finer ${k} did not keep the fly its own returns choose`);
            if (!whole(r, ON.RECIPES.FINER.iters - 1)) bad.push(`finer ${k} has no history from iteration 0 to ${ON.RECIPES.FINER.iters - 1}`);
        }
        const fine = of("finer").find((r) => r.k === k);
        for (const r of of("draw").filter((x) => x.k === k)) {
            if (r.s !== kept.s || r.open1 !== kept.weightsHash || r.open2 !== fine?.weightsHash || r.held1 !== ON.startOf(k, files.r35).weightsHash || r.held2 !== held2(k, files).weightsHash) bad.push(`${id} is not of its own flies`);
            if (J(r.model) !== J(MODEL_OPEN) || r.size !== RULE_SIZE) bad.push(`${id} has another model or another hand rule`);
            if (J(r.teach) !== J(TEACH)) bad.push(`${id} was taught another way`);
            if (J(r.lessons) !== lessonsMark()) bad.push(`${id} had other lessons`);
            if (!r.shown || !weightsOk(r.shown)) bad.push(`${id}: SHOWN's weights are not ${WEIGHT} finite numbers with their hash`);
            if (J(r.lives) !== ownLives(k)) bad.push(`${id} is not flown on its own lives`);
            if (J(Object.keys(r.flights || {})) !== J(WAYS) || !WAYS.every((way) => flightOk(r.flights[way]))) bad.push(`${id} is not flown ${WAYS.length} ways on ${LIVES_EACH} lives`);
        }
    }
    for (const [again, kind] of [["retry", "try"], ["refiner", "finer"], ["redraw", "draw"]]) { const a = of(again), first = of(kind).find((r) => r.k === KS[0] && (kind !== "try" || r.t === 0)); if (a.length !== 1 || !first || J({ ...a[0], kind }) !== J(first)) bad.push(`${kind} ${KS[0]} done a second time is not there once, the same`); }
    return bad;
}
/** See the header. A failed check leaves the tests null. */
export function reading(lines, files) {
    const checks = checkRecords(lines, files); if (checks.length) return { checks, tests: null };
    const one = (kind, k) => lines.find((r) => r.kind === kind && r.k === k), F = Object.fromEntries(WAYS.map((way) => [way, KS.map((k) => one("draw", k).flights[way])])), S = Object.fromEntries(WAYS.map((way) => [way, F[way].map((f) => f.score)])), less = (a, b) => S[a].map((x, i) => x - S[b][i]);
    const tests = Object.fromEntries(Object.entries(ASKED).map(([q, [a, b, on]]) => {
        const v = on === "score" ? less(a, b) : F[a].map((f, i) => (f.dist === null || F[b][i].dist === null ? 0 : f.dist - F[b][i].dist)), t = ON.signOf(v, 0), i = t.p <= ALPHA && t.above > t.below ? 0 : t.p <= ALPHA && t.below > t.above ? 1 : 2; return [q, { ...t, i, word: WORDS[q][i] }]; }));
    const gap = meanOf(less("MODELOPEN", "HELD1")), ways = Object.fromEntries(WAYS.map((way) => { const d = less(way, "MODELOPEN"), m = meanOf(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), D = F[way].map((f) => f.dist).filter((x) => x !== null).sort((a, b) => a - b);
        return [way, { mean: meanOf(S[way]), less: m, lo: m - EC.T63 * se, hi: m + EC.T63 * se, closed: meanOf(less(way, "HELD1")) / gap, dist: D.length ? meanOf(D) : null, nearest: D[0] ?? null, farthest: D.at(-1) ?? null, caught: F[way].reduce((a, f) => a + f.caught, 0), pass: meanOf(F[way].map((f) => f.jumps.pass)) }]; }));
    const kept = KS.map((k) => openOf(k, lines)), tries = KS.map((k) => triesOf(k, lines));
    return { checks, tests, ways, gap, tries: FIRSTS.map((_, t) => tries.filter((v) => v.length > t).length), low: FIRSTS.map((_, t) => tries.filter((v) => v[t] && C35.isLow(v[t])).length), noneReached: kept.filter((r) => C35.isLow(r)).length, itself: KS.filter((k) => one("finer", k).itself).length };
}
export function readingLines(R) {
    if (R.checks.length) return ["A CHECK FAILED, AND THE READING IS NOT WEIGHED:", ...R.checks.map((c) => "  " + c)];
    const out = [`the checks hold: rounds 35's and 36's files as committed; ${KS.length} draws, each with the tries the rule asks for, trained on, shown the jump and flown ${WAYS.length} ways on ${LIVES_EACH} lives of its own; draw ${KS[0]} done twice the same`], g = (x) => (x >= 0 ? "+" : "") + x.toFixed(5), d = (x) => (x === null ? "none" : x.toFixed(2));
    for (const [q, [a, b, on]] of Object.entries(ASKED)) { const t = R.tests[q]; out.push(`${q}, ${a} against ${b} on ${on === "score" ? "the score" : "the distance of the jump"}: ${t.above} above, ${t.below} below, ${t.ties} equal; exact two-sided p ${t.p.toExponential(3)}`, `  ${t.word}`); }
    out.push("described: mean; less the open-eyed model with 99% over draws; the gap closed (HELD1 to MODELOPEN); jumps at how many cells (nearest and farthest fly); lives lost; jumps at passes a life");
    for (const way of WAYS) { const x = R.ways[way]; out.push(`  ${way.padEnd(9)} ${x.mean.toFixed(5)}; ${g(x.less)} [${g(x.lo)}, ${g(x.hi)}]; ${(100 * x.closed).toFixed(1)}%; ${d(x.dist)} (${d(x.nearest)} to ${d(x.farthest)}); ${x.caught}; ${x.pass.toFixed(4)}`); }
    out.push(`  tries begun ${R.tries.join(", ")}, of them low ${R.low.join(", ")}; ${R.noneReached} draws with no try at ${C35.CUT}; the finer steps gave back the same fly on ${R.itself} draws`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^(0|[1-9]\d*)$/.test(x) ? Number(x) : null);
    if (cmd === "read" && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "try" && rest.length === 2 && KS.includes(n(rest[0])) && n(rest[1]) !== null && n(rest[1]) < TRIES) return { cmd, k: n(rest[0]), t: n(rest[1]) };
    if ((cmd === "finer" || cmd === "draw") && rest.length === 1 && KS.includes(n(rest[0]))) return { cmd, k: n(rest[0]) };
    if (["retry", "refiner", "redraw"].includes(cmd) && rest.length === 0) return { cmd };
    return null;
}
