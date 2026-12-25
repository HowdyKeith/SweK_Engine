// WebGLEngine/tools/ship/flyEscapeEvery.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ESCAPE ROUND 40 OF THIS SERIES (registered in brain/FLY_ESCAPE_EVERY_WIP.md before any fly of it was trained). Two trainings on round 38's 64 draws. WIDE: from nothing and then in finer steps, by the same
// rule, recipes and seeds, with every mover's speed drawn from 0.15 to 1.2 cells a tick and not from 0.4 to 0.7. PRACTISED: round 38's flies that were shown the model's jump, trained on by trial and error in
// the finer steps at the old speeds. Nine ways are flown on 8,000 lives of a draw's own, in four parts: every speed, the old speeds, 0.15 alone and 1.2 alone. Ten questions, exact sign tests over the draws at
// alpha 0.01. The command is tools/ship/takeFlyEscapeEvery.mjs; the gate tools/ship/flyEscapeEvery-selfcheck.mjs.
//
//   SP, OE (rounds 39's and 38's libraries), KS, SPEEDS_WIDE, SCENES, PARTS, MIX, OLD, SLOW, FAST, MODEL_WIDE, RATE_WIDE, WAYS, ROUND, RESULTS, ALPHA, WORDS, ASKED
//   livesOf(k, i)                         a draw's own lives of the i-th part
//   rateRule(least)                       the hand rule: jump when the looming rate reads this much
//   triesOf(k, lines), wideOf(k, lines)   a draw's wide tries in order; the one the start-again rule keeps, or null while it still asks for one
//   dueOf(lines)                          the jobs the records do not hold yet and could be done now, in order
//   tryJob(k, t, recipe?), finerJob(k, lines, recipe?), practiceJob(k, files, recipe?), drawJob(k, lines, files, o?)
//   checkRecords(lines, files), reading(lines, files), readingLines(R), parseArgs(argv)
"use strict";
import * as SP from "./flyEscapeSpeeds.mjs";
import * as C34 from "./flyEscapeLateJump.mjs";
import { makeEscapeRound } from "./flyEscape.mjs";
import { ROUND5 } from "./flyEscapeVision.mjs";
import { flightOf } from "./flyEscapeModelJump.mjs";
import { gfFly } from "./flyEscapeGfModel.mjs";
import { retAt } from "./flyEscapeW90Rescue.mjs";
import { hashWeights, packWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";

export { SP };
export const OE = SP.OE;
const EC = OE.EC, ON = EC.ON, C35 = ON.C35, J = JSON.stringify, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length;
export const KS = OE.KS, ALPHA = 0.01, RESULTS = "brain/flyEscapeEveryRound.jsonl", SPEEDS_WIDE = Object.freeze([0.15, 1.2]), WIDE_EYE = Object.freeze({ ...OE.EYE, speeds: SPEEDS_WIDE });
/** The four parts of a draw's lives: the speeds a mover's is drawn from, and how many lives. */
export const PARTS = Object.freeze([[[0.15, 1.2], 3000], [[0.4, 0.7], 3000], [[0.15, 0.15], 1000], [[1.2, 1.2], 1000]].map(([speeds, lives]) => Object.freeze({ speeds: Object.freeze(speeds), lives }))), MIX = 0, OLD = 1, SLOW = 2, FAST = 3;
export const LIVES_BASE = 1950000000, LIVES_STEP = 10000, livesOf = (k, i) => mixedLives(LIVES_BASE + LIVES_STEP * k + PARTS.slice(0, i).reduce((a, p) => a + p.lives, 0), PARTS[i].lives);
/** Chosen on TRIAL lives at every speed before the registration, by round 14's rule. */
export const TRIAL = Object.freeze({ base: 1900000000, lives: 4000 }), MODEL_WIDE = Object.freeze({ volts: 1.5, tick: 0.04 }), RATE_WIDE = 2.5;
export const WAYS = Object.freeze(["HELD2", "MODELOPEN", "OPEN2", "SHOWN", "WIDE1", "WIDE2", "PRACTISED", "MODELWIDE", "RULEWIDE"]);
const three = (lead, better, worse, than, tail) => Object.freeze([`${lead} ${better} ${than}`, `${lead} ${worse} ${than}`, `${lead} CANNOT BE TOLD APART FROM ${tail}`]);
const score = (lead, than, tail = than) => three(lead, "ESCAPES BETTER", "ESCAPES WORSE", `THAN ${than}`, tail), lost = (lead, than, tail = than) => three(lead, "LOSES FEWER LIVES", "LOSES MORE LIVES", `THAN ${than}`, tail);
const W = "THE CIRCUIT TRAINED AT EVERY SPEED", P = "THE CIRCUIT THAT PRACTISED AFTER THE LESSON";
export const WORDS = Object.freeze({
    Q1: score(`AT EVERY SPEED ${W}`, "THE ONE TRAINED AT THE OLD ONES"),
    Q2: lost(`AT SLOW STRIKES ${W}`, "THE ONE TRAINED AT THE OLD ONES"),
    Q3: score(`AT THE OLD SPEEDS ${W}`, "THE ONE TRAINED AT THEM"),
    Q4: score(`AT EVERY SPEED ${W}`, "THE ONE WHOSE EYE STOPS"),
    Q5: score(`AT EVERY SPEED ${W}`, "THE MODEL SET FOR THEM"),
    P1: score(P, "BEFORE IT PRACTISED", "ITSELF BEFORE IT PRACTISED"),
    P2: score(P, "THE ONE THAT PRACTISED WITHOUT IT"),
    P3: score(P, "THE MODEL"),
    P4: lost(`AT SLOW STRIKES ${P}`, "BEFORE IT PRACTISED", "ITSELF BEFORE IT PRACTISED"),
    P5: Object.freeze([`${P} JUMPS SOONER THAN BEFORE`, `${P} JUMPS LATER THAN BEFORE`, `${P} CANNOT BE TOLD APART ON WHEN IT JUMPS`]),
});
/** What is weighed against what, on which part of the lives, and by what: the score, the lives lost, or the distance of a jump at a strike. */
export const ASKED = Object.freeze({
    Q1: ["WIDE2", "OPEN2", MIX, "score"], Q2: ["WIDE2", "OPEN2", SLOW, "lives"], Q3: ["WIDE2", "OPEN2", OLD, "score"], Q4: ["WIDE2", "HELD2", MIX, "score"], Q5: ["WIDE2", "MODELWIDE", MIX, "score"],
    P1: ["PRACTISED", "SHOWN", OLD, "score"], P2: ["PRACTISED", "OPEN2", OLD, "score"], P3: ["PRACTISED", "MODELOPEN", OLD, "score"], P4: ["PRACTISED", "SHOWN", SLOW, "lives"], P5: ["PRACTISED", "SHOWN", OLD, "dist"],
});
const FIRSTS = C35.FIRSTS, TRIES = C35.TRIES, seedOf = C35.seedOf;
/** Round 38's round with the wider speeds; only NOSTART is trained. */
export const ROUND = makeEscapeRound({ ...ROUND5, start: undefined, takeoff: true, near: true, open: true, speeds: SPEEDS_WIDE, seeds: KS.flatMap((k) => FIRSTS.map((_, t) => seedOf(k, t))), results: RESULTS, lead: "NOSTART", versus: ["START"],
    arms: { NOSTART: C34.armOf({ near: false, start: false }), START: C34.armOf({ near: false, start: true }) } });
export const WEIGHT = ROUND.WEIGHTS.NOSTART;

export const rateRule = (least) => (o) => [o[0] > 0 && o[EC.LOOM] >= least ? 1 : -1];
const netOf = (s, w) => { const p = ROUND.policyOf("NOSTART", s); p.setParams(w); return p; }, plain = (s, w) => { const p = netOf(s, w); return (o) => p.act(o); };
const packed = (w) => ({ weightCount: w.length, weights: packWeights(w), weightsHash: hashWeights(w) });
const flown = (act, lives, scene) => { const f = flightOf(act, lives, scene); return { lives: f.lives, met: Math.round(f.strikes * f.lives), caught: f.caught, dist: f.dist, score: f.score, pass: f.jumps.pass }; };
const notOurs = (files) => (!files || files.r35sha !== ON.C35_SHA256 ? "35" : files.r36sha !== EC.R36_SHA256 ? "36" : files.r38sha !== SP.R38_SHA256 ? "38" : null);
const ours = (files, who) => { const no = notOurs(files); if (no) throw new Error(`flyEscapeEvery.${who}: round ${no}'s results file is not the one committed`); };

/** See the header. */
export const triesOf = (k, lines) => FIRSTS.map((_, t) => lines.find((r) => r.kind === "try" && r.k === k && r.t === t)).filter(Boolean);
export function wideOf(k, lines) { const v = triesOf(k, lines); return v.length === TRIES || v.some((r) => !C35.isLow(r)) ? C35.keptOf(v) : null; }
export function dueOf(lines) {
    const out = [], has = (kind, k) => lines.some((r) => r.kind === kind && r.k === k), first = KS[0];
    if (!has("retry", first)) out.push(["retry"]);
    if (!has("repractice", first)) out.push(["repractice"]);
    for (const k of KS) {
        const v = triesOf(k, lines), kept = wideOf(k, lines);
        if (!has("practice", k)) out.push(["practice", String(k)]);
        if (!kept) { out.push(["try", String(k), String(v.length)]); continue; }
        if (!has("finer", k)) out.push(["finer", String(k)]); else if (has("practice", k) && !has("draw", k)) out.push(["draw", String(k)]);
        if (k === first) { if (!has("refiner", k)) out.push(["refiner"]); if (has("finer", k) && has("practice", k) && !has("redraw", k)) out.push(["redraw"]); }
    }
    return out;
}
/** One try of a draw, from nothing, with round 3's recipe, at every speed. */
export function tryJob(k, t, recipe = C35.RECIPE) { return { ...ROUND.trainOne("NOSTART", seedOf(k, t), recipe), kind: "try", k, t, takeoff: true, ...OE.EYE, speeds: [...SPEEDS_WIDE] }; }
function onward(kind, k, s, fromHash, w, recipe, scene) {
    const res = ON.carryOn(() => netOf(s, w), recipe, ON.SEED_ON + s, scene), itself = !ON.isAbove(res.own.best, res.own.itself);
    return { kind, k, s, from: fromHash, ...scene, recipe: { ...recipe }, own: res.own, itself, ...packed(itself ? w : res.params), history: res.history };
}
/** The draw's kept wide try trained on in round 36's finer steps, at every speed. */
export function finerJob(k, lines, recipe = ON.RECIPES.FINER) {
    const from = wideOf(k, lines); if (!from) throw new Error(`flyEscapeEvery.finerJob: draw ${k} has no kept try yet`);
    return onward("finer", k, from.s, from.weightsHash, unpackWeights(from.weights), recipe, WIDE_EYE);
}
/** Round 38's fly of the draw that was shown the jump, trained on in the same finer steps with the same seed as that round's OPEN2, at the old speeds. */
export function practiceJob(k, files, recipe = ON.RECIPES.FINER) {
    ours(files, "practiceJob"); const r = files.r38.find((x) => x.kind === "draw" && x.k === k); if (!KS.includes(k) || !r) throw new Error(`flyEscapeEvery.practiceJob: round 38 has no draw ${k}`);
    return onward("practice", k, r.s, r.shown.weightsHash, unpackWeights(r.shown.weights), recipe, OE.EYE);
}
/** The nine ways on the draw's own lives, a way made anew for each part. o = { lives: (i) => seeds } is a gate's. */
export function drawJob(k, lines, files, { lives = (i) => livesOf(k, i) } = {}) {
    ours(files, "drawJob"); const from = wideOf(k, lines), fine = lines.find((r) => r.kind === "finer" && r.k === k), prac = lines.find((r) => r.kind === "practice" && r.k === k); if (!from || !fine || !prac) throw new Error(`flyEscapeEvery.drawJob: draw ${k} is not trained yet`);
    const F = SP.fliesOf(k, files), L = PARTS.map((_, i) => lives(i)), net = (r) => () => plain(r.s, unpackWeights(r.weights));
    const acts = { HELD2: F.acts.HELD2, MODELOPEN: F.acts.MODELOPEN, OPEN2: F.acts.OPEN2, SHOWN: F.acts.SHOWN, WIDE1: net(from), WIDE2: net(fine), PRACTISED: net(prac), MODELWIDE: () => gfFly(MODEL_WIDE.volts, MODEL_WIDE.tick), RULEWIDE: () => rateRule(RATE_WIDE) };
    return { kind: "draw", k, flies: fliesHashes(k, files, from, fine, prac), modelWide: { ...MODEL_WIDE }, rate: RATE_WIDE, modelOpen: { ...OE.MODEL_OPEN }, lives: L.map(EC.lifeMark),
        flights: Object.fromEntries(WAYS.map((way) => [way, PARTS.map((p, i) => flown(acts[way](), L[i], { ...(way === "HELD2" ? OE.HELD_EYE : OE.EYE), speeds: [...p.speeds] }))])) };
}
const fliesHashes = (k, files, from, fine, prac) => { const h = SP.fliesOf(k, files).hashes; return { HELD2: h.HELD2, OPEN2: h.OPEN2, SHOWN: h.SHOWN, WIDE1: from.weightsHash, WIDE2: fine?.weightsHash, PRACTISED: prac?.weightsHash }; };

const own = new Map(), ownLives = (k) => { if (!own.has(k)) own.set(k, J(PARTS.map((_, i) => EC.lifeMark(livesOf(k, i))))); return own.get(k); };
const count = (n) => Number.isInteger(n) && n >= 0, flightOk = (f, i) => !!f && f.lives === PARTS[i].lives && count(f.met) && count(f.caught) && f.caught <= f.met && f.caught <= f.lives && Number.isFinite(f.score) && f.score >= 0 && f.score <= 1 && (f.dist === null || (Number.isFinite(f.dist) && f.dist > 0)) && Number.isFinite(f.pass) && f.pass >= 0;
const weightsOk = (r) => { let w = null; try { w = unpackWeights(r.weights); } catch { /* false below */ } return !!w && w.length === WEIGHT && r.weightCount === WEIGHT && w.every(Number.isFinite) && hashWeights(w) === r.weightsHash; };
const whole = (r, last) => Array.isArray(r.history) && r.history.length >= 2 && r.history[0].it === 0 && r.history.at(-1).it === last, seeing = (r, wide) => r.near === true && r.open === true && J(r.speeds) === (wide ? J(SPEEDS_WIDE) : undefined);
/** [] when the three files are the ones registered, every draw has the tries the rule asks for and no other, its finer training, its practice and its flights, each once and as registered, and draw 1 done again
 *  is the same. */
export function checkRecords(lines, files) {
    const no = notOurs(files); if (no) return [`round ${no}'s results file is not the one committed`];
    const bad = [], KINDS = ["try", "finer", "practice", "draw", "retry", "refiner", "repractice", "redraw"], of = (kind) => lines.filter((r) => r && r.kind === kind), circ = ROUND.circuitOf("NOSTART", seedOf(KS[0], 0));
    for (const r of lines) if (!r || !KINDS.includes(r.kind)) bad.push("a record of no registered kind"); else if (!KS.includes(r.k)) bad.push(`${r.kind} ${r.k} is not a registered draw`);
    for (const r of of("try").filter((x) => KS.includes(x.k))) {
        const id = `draw ${r.k} try ${r.t}`; if (!Number.isInteger(r.t) || r.t < 0 || r.t >= TRIES || r.s !== seedOf(r.k, r.t) || r.arm !== "NOSTART") { bad.push(`${id} is not a registered training`); continue; }
        if (J(r.recipe) !== J(C35.RECIPE)) bad.push(`${id} was trained with another recipe`);
        if (r.takeoff !== true || !seeing(r, true)) bad.push(`${id} was not trained at every speed with the open eye`);
        if (!weightsOk(r)) bad.push(`${id}'s weights are not ${WEIGHT} finite numbers with their hash`);
        if (r.edgesHash !== hashEdges(circ.edges) || r.edges !== circ.edges.length || r.units !== circ.units) bad.push(`${id}'s wiring is not the real circuit's`);
        if (!whole(r, C35.RECIPE.iters - 1) || retAt(r, C35.RET_IT) === null) bad.push(`${id} has no history from iteration 0 to ${C35.RET_IT}`);
    }
    if (bad.length) return bad;
    for (const k of KS) {
        const v = of("try").filter((r) => r.k === k).sort((a, b) => a.t - b.t), kept = wideOf(k, lines), id = `draw ${k}`, r38 = files.r38.find((x) => x.kind === "draw" && x.k === k);
        if (v.some((r, i) => r.t !== i)) { bad.push(`${id}'s tries are not there once each, in order`); continue; }
        if (!kept) { bad.push(`${id} is not done: the rule asks for try ${v.length}`); continue; }
        if (v.slice(0, -1).some((r) => !C35.isLow(r))) bad.push(`${id} has a try the rule does not ask for`);
        for (const kind of ["finer", "practice", "draw"]) { const c = of(kind).filter((r) => r.k === k).length; if (c !== 1) bad.push(`${kind} ${k} is there ${c} times (once is registered)`); }
        for (const [kind, s, from] of [["finer", kept.s, kept.weightsHash], ["practice", r38.s, r38.shown.weightsHash]]) for (const r of of(kind).filter((x) => x.k === k)) {
            if (r.s !== s || r.from !== from) bad.push(`${kind} ${k} does not start from its own fly`);
            if (J(r.recipe) !== J(ON.RECIPES.FINER) || !seeing(r, kind === "finer")) bad.push(`${kind} ${k} was trained another way`);
            if (!weightsOk(r)) bad.push(`${kind} ${k}'s weights are not ${WEIGHT} finite numbers with their hash`);
            if (!r.own || !Number.isFinite(r.own.itself) || !Number.isFinite(r.own.best) || r.itself !== !ON.isAbove(r.own.best, r.own.itself) || (r.itself && r.weightsHash !== r.from)) bad.push(`${kind} ${k} did not keep the fly its own returns choose`);
            if (!whole(r, ON.RECIPES.FINER.iters - 1)) bad.push(`${kind} ${k} has no history from iteration 0 to ${ON.RECIPES.FINER.iters - 1}`);
        }
        for (const r of of("draw").filter((x) => x.k === k)) {
            if (J(r.flies) !== J(fliesHashes(k, files, kept, of("finer").find((x) => x.k === k), of("practice").find((x) => x.k === k)))) bad.push(`${id} is not of its own flies`);
            if (J(r.modelWide) !== J(MODEL_WIDE) || J(r.modelOpen) !== J(OE.MODEL_OPEN) || r.rate !== RATE_WIDE) bad.push(`${id} has another model or another hand rule`);
            if (J(r.lives) !== ownLives(k)) bad.push(`${id} is not flown on its own lives`);
            if (J(Object.keys(r.flights || {})) !== J(WAYS) || !WAYS.every((way) => Array.isArray(r.flights[way]) && r.flights[way].length === PARTS.length && r.flights[way].every(flightOk))) bad.push(`${id} is not flown ${WAYS.length} ways on ${PARTS.length} parts`);
        }
    }
    for (const [again, kind] of [["retry", "try"], ["refiner", "finer"], ["repractice", "practice"], ["redraw", "draw"]]) { const a = of(again), first = of(kind).find((r) => r.k === KS[0] && (kind !== "try" || r.t === 0)); if (a.length !== 1 || !first || J({ ...a[0], kind }) !== J(first)) bad.push(`${kind} ${KS[0]} done a second time is not there once, the same`); }
    return bad;
}
/** See the header. A failed check leaves the tests null. A higher score, fewer lives lost, and a jump at more cells, are the first word. */
export function reading(lines, files) {
    const checks = checkRecords(lines, files); if (checks.length) return { checks, tests: null };
    const D = KS.map((k) => lines.find((r) => r.kind === "draw" && r.k === k)), fl = (way, i) => D.map((r) => r.flights[way][i]), sum = (v) => v.reduce((a, b) => a + b, 0);
    const tests = Object.fromEntries(Object.entries(ASKED).map(([q, [a, b, i, on]]) => {
        const A = fl(a, i), B = fl(b, i), v = A.map((f, n) => (on === "score" ? f.score - B[n].score : on === "lives" ? B[n].caught - f.caught : f.dist === null || B[n].dist === null ? 0 : f.dist - B[n].dist)), t = ON.signOf(v, 0), w = t.p <= ALPHA && t.above > t.below ? 0 : t.p <= ALPHA && t.below > t.above ? 1 : 2; return [q, { ...t, i: w, word: WORDS[q][w] }]; }));
    const ways = Object.fromEntries(WAYS.map((way) => [way, PARTS.map((_, i) => { const F = fl(way, i), far = F.map((f) => f.dist).filter((x) => x !== null), met = sum(F.map((f) => f.met)), caught = sum(F.map((f) => f.caught));
        return { score: meanOf(F.map((f) => f.score)), caught, met, share: met ? caught / met : 0, losing: F.filter((f) => f.caught > 0).length, dist: far.length ? meanOf(far) : null, jumping: far.length, pass: meanOf(F.map((f) => f.pass)) }; })]));
    const kept = KS.map((k) => wideOf(k, lines)), tries = KS.map((k) => triesOf(k, lines)), backs = (kind) => lines.filter((r) => r.kind === kind && r.itself).length;
    return { checks, tests, ways, tries: FIRSTS.map((_, t) => tries.filter((v) => v.length > t).length), low: FIRSTS.map((_, t) => tries.filter((v) => v[t] && C35.isLow(v[t])).length), noneReached: kept.filter((r) => C35.isLow(r)).length, itself: backs("finer"), practisedItself: backs("practice") };
}
const partName = (i) => (PARTS[i].speeds[0] === PARTS[i].speeds[1] ? String(PARTS[i].speeds[0]) : PARTS[i].speeds.join("-"));
export function readingLines(R) {
    if (R.checks.length) return ["A CHECK FAILED, AND THE READING IS NOT WEIGHED:", ...R.checks.map((c) => "  " + c)];
    const out = [`the checks hold: rounds 35's, 36's and 38's files as committed; ${KS.length} draws, each with the tries the rule asks for, trained on, practised and flown ${WAYS.length} ways on ${PARTS.length} parts of its own lives; draw ${KS[0]} done twice the same`];
    for (const [q, [a, b, i, on]] of Object.entries(ASKED)) { const t = R.tests[q], u = on === "score" ? ["the score", "above", "below"] : on === "lives" ? ["the lives lost", "fewer", "more"] : ["the distance of the jump", "sooner", "later"]; out.push(`${q}, ${a} against ${b} at ${partName(i)} on ${u[0]}: ${u[1]} on ${t.above}, ${u[2]} on ${t.below}, equal on ${t.ties}; exact two-sided p ${t.p.toExponential(3)}`, `  ${t.word}`); }
    out.push("described, on each part: the score; lives lost, of the strikes met (the share); draws that lost one; jumps at how many cells; jumps at passes a life");
    for (const way of WAYS) PARTS.forEach((_, i) => { const x = R.ways[way][i]; out.push(`  ${way.padEnd(9)} at ${partName(i).padEnd(8)} ${x.score.toFixed(5)}; ${x.caught} of ${x.met} (${(100 * x.share).toFixed(3)}%); ${x.losing}; ${x.dist === null ? "never" : x.dist.toFixed(2)}${x.jumping < KS.length && x.jumping > 0 ? ` (${x.jumping} draws)` : ""}; ${x.pass.toFixed(4)}`); });
    out.push(`  wide tries begun ${R.tries.join(", ")}, of them low ${R.low.join(", ")}; ${R.noneReached} draws with no try at ${C35.CUT}; the finer steps gave back the same fly on ${R.itself} draws, practice on ${R.practisedItself}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^(0|[1-9]\d*)$/.test(x) ? Number(x) : null);
    if (["read", "retry", "refiner", "repractice", "redraw"].includes(cmd) && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "try" && rest.length === 2 && KS.includes(n(rest[0])) && n(rest[1]) !== null && n(rest[1]) < TRIES) return { cmd, k: n(rest[0]), t: n(rest[1]) };
    if (["finer", "practice", "draw"].includes(cmd) && rest.length === 1 && KS.includes(n(rest[0]))) return { cmd, k: n(rest[0]) };
    return null;
}
