// WebGLEngine/tools/ship/flyEscapeWary.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ESCAPE ROUND 43 OF THIS SERIES (registered in brain/FLY_ESCAPE_WARY_WIP.md before any fly of it was trained). Round 42 found that no trained fly of the series stands against a hand that creeps close and then
// dashes, and that the published model set for every speed does. Here the circuit learns with such hands: by round 40's rule, recipes, seeds and eye, in the scene where half the strikes stalk. WARY1 is the try the
// start-again rule keeps, WARY2 the same fly after the finer steps. Seven ways are flown on lives of a draw's own: that scene, straight strikes at every speed, and round 42's thirteen strikes. Seven questions,
// exact sign tests over the 64 draws at alpha 0.01, and a rule, set beforehand, for whether the new fly goes on catch-the-fly.html. The command is tools/ship/takeFlyEscapeWary.mjs; the gate
// tools/ship/flyEscapeWary-selfcheck.mjs.
//
//   ST (round 42's library), KS, STALK, SCENE, ROUND, WEIGHT, RESULTS, ALPHA, RULE_SIZE, WAYS, PARTS, MIX, EVERY, STRIKE0, WORDS, ASKED, PAGE, TRIAL
//   livesOf(k, i)                         a draw's own lives of the i-th part
//   sizeRule(least)                       the hand rule: jump when the size reads this much
//   triesOf(k, lines), waryOf(k, lines)   a draw's tries in order; the one the start-again rule keeps, or null while it still asks for one
//   dueOf(lines)                          the jobs the records do not hold yet and could be done now, in order
//   tryJob(k, t, recipe?), finerJob(k, lines, recipe?), drawJob(k, lines, files, o?)
//   checkRecords(lines, files), reading(lines, files), readingLines(R), parseArgs(argv)
"use strict";
import * as ST from "./flyEscapeStalk.mjs";
import * as C34 from "./flyEscapeLateJump.mjs";
import { makeEscapeRound } from "./flyEscape.mjs";
import { ROUND5 } from "./flyEscapeVision.mjs";
import { retAt } from "./flyEscapeW90Rescue.mjs";
import { hashWeights, packWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";

export { ST };
const EV = ST.EV, PO = ST.PO, OE = EV.OE, EC = OE.EC, ON = EC.ON, C35 = ON.C35, J = JSON.stringify, sum = (v) => v.reduce((a, b) => a + b, 0), meanOf = (v) => sum(v) / v.length;
export const KS = EV.KS, ALPHA = 0.01, RESULTS = "brain/flyEscapeWaryRound.jsonl";
/** Half the strikes begin 3 to 6 cells off, creep at 0.05 to 0.3, stop anywhere from 3.5 cells to the fly itself, stand up to ten ticks and dash at a hand's full speed. The other half come straight in. */
export const STALK = Object.freeze({ share: 0.5, from: Object.freeze([3, 6]), creep: Object.freeze([0.05, 0.3]), at: Object.freeze([0.5, 3.5]), wait: Object.freeze([0, 10]), dash: PO.DASH });
export const SCENE = Object.freeze({ ...EV.WIDE_EYE, stalk: STALK });
/** Chosen on TRIAL lives of that scene before the registration. */
export const TRIAL = Object.freeze({ base: 2100000000, lives: 4000 }), RULE_SIZE = 1.2;
export const WAYS = Object.freeze(["HELD2", "OPEN2", "WIDE2", "WARY1", "WARY2", "MODELWIDE", "RULESIZE"]);
/** The fifteen parts of a draw's lives: the scene it learned in, straight strikes at every speed, and round 42's thirteen strikes. */
export const MIX = 0, EVERY = 1, STRIKE0 = 2, PARTS = Object.freeze([{ name: "the scene it learned in", lives: 2000, scene: { speeds: EV.SPEEDS_WIDE, stalk: STALK } }, { name: "straight in at every speed", lives: 2000, scene: { speeds: EV.SPEEDS_WIDE } },
    ...ST.STRIKES.map((s) => ({ name: ST.nameOf(s), lives: 250, scene: ST.sceneOf("WIDE2", s) }))].map(Object.freeze));
export const LIVES_BASE = 2110000000, LIVES_STEP = 10000, livesOf = (k, i) => mixedLives(LIVES_BASE + LIVES_STEP * k + sum(PARTS.slice(0, i).map((p) => p.lives)), PARTS[i].lives);
const W = "THE CIRCUIT THAT LEARNED WITH STALKING HANDS", three = (lead, better, worse, than, tail = than) => Object.freeze([`${lead} ${W} ${better} THAN ${than}`, `${lead} ${W} ${worse} THAN ${than}`, `${lead} ${W} CANNOT BE TOLD APART FROM ${tail}`]);
const score = (lead, than) => three(lead, "ESCAPES BETTER", "ESCAPES WORSE", than), lost = (lead, than) => three(lead, "LOSES FEWER LIVES", "LOSES MORE LIVES", than);
const SCENED = "WITH STALKING HANDS ABOUT", NEAR = "AT A POUNCE WITH NO LOOK", CRAWL = "AT A VERY SLOW CREEP AND A DASH", PLAIN = "THE ONE THAT LEARNED WITHOUT THEM", MODEL = "THE MODEL SET FOR EVERY SPEED";
export const WORDS = Object.freeze({ Q1: score(SCENED, PLAIN), Q2: lost(NEAR, PLAIN), Q3: lost(NEAR, MODEL), Q4: score(SCENED, MODEL), Q5: score("AT STRAIGHT STRIKES", PLAIN), Q6: lost(CRAWL, "THE ONE WHOSE EYE STOPS"), Q7: score(SCENED, "THE HAND RULE THAT GOES BY SIZE") });
/** What is weighed against what, on which part, and by what: the score, or the lives lost. */
export const ASKED = Object.freeze({ Q1: ["WARY2", "WIDE2", MIX, "score"], Q2: ["WARY2", "WIDE2", STRIKE0 + ST.CLOSE, "lives"], Q3: ["WARY2", "MODELWIDE", STRIKE0 + ST.CLOSE, "lives"], Q4: ["WARY2", "MODELWIDE", MIX, "score"], Q5: ["WARY2", "WIDE2", EVERY, "score"],
    Q6: ["WARY2", "HELD2", STRIKE0 + ST.SLOWDASH, "lives"], Q7: ["WARY2", "RULESIZE", MIX, "score"] });
/** The page's rule: the new fly goes on if, all draws together, it loses fewer than one in a hundred of the strikes met at every one of the thirteen. */
export const PAGE = Object.freeze({ share: 0.01, holds: "THE WARY FLY HOLDS UP AND GOES ON THE PAGE", not: "THE WARY FLY DOES NOT HOLD UP AND STAYS OFF THE PAGE" });

const FIRSTS = C35.FIRSTS, TRIES = C35.TRIES, seedOf = C35.seedOf;
/** Round 40's round with the stalking strikes; only NOSTART is trained. */
export const ROUND = makeEscapeRound({ ...ROUND5, start: undefined, takeoff: true, near: true, open: true, speeds: EV.SPEEDS_WIDE, stalk: STALK, seeds: KS.flatMap((k) => FIRSTS.map((_, t) => seedOf(k, t))), results: RESULTS, lead: "NOSTART", versus: ["START"],
    arms: { NOSTART: C34.armOf({ near: false, start: false }), START: C34.armOf({ near: false, start: true }) } });
export const WEIGHT = ROUND.WEIGHTS.NOSTART;

export const sizeRule = (least) => (o) => [o[0] > 0 && o[1] >= least ? 1 : -1];
const netOf = (s, w) => { const p = ROUND.policyOf("NOSTART", s); p.setParams(w); return p; }, packed = (w) => ({ weightCount: w.length, weights: packWeights(w), weightsHash: hashWeights(w) });
export const triesOf = EV.triesOf, waryOf = EV.wideOf;
export function dueOf(lines) {
    const out = [], has = (kind, k) => lines.some((r) => r.kind === kind && r.k === k), first = KS[0];
    if (!has("retry", first)) out.push(["retry"]);
    for (const k of KS) {
        if (!waryOf(k, lines)) { out.push(["try", String(k), String(triesOf(k, lines).length)]); continue; }
        if (!has("finer", k)) out.push(["finer", String(k)]); else if (!has("draw", k)) out.push(["draw", String(k)]);
    }
    if (has("finer", first) && !has("refiner", first)) out.push(["refiner"]);
    if (has("draw", first) && !has("redraw", first)) out.push(["redraw"]);
    return out;
}
/** One try, from nothing, by round 35's recipe in SCENE. */
export function tryJob(k, t, recipe = C35.RECIPE) { return { ...ROUND.trainOne("NOSTART", seedOf(k, t), recipe), kind: "try", k, t, takeoff: true, ...SCENE }; }
/** The draw's kept try trained on in round 36's finer steps, in the same scene. */
export function finerJob(k, lines, recipe = ON.RECIPES.FINER) {
    const from = waryOf(k, lines); if (!from) throw new Error(`flyEscapeWary.finerJob: draw ${k} has no kept try yet`);
    const w = unpackWeights(from.weights), res = ON.carryOn(() => netOf(from.s, w), recipe, ON.SEED_ON + from.s, SCENE), itself = !ON.isAbove(res.own.best, res.own.itself);
    return { kind: "finer", k, s: from.s, from: from.weightsHash, ...SCENE, recipe: { ...recipe }, own: res.own, itself, ...packed(itself ? w : res.params), history: res.history };
}
const hashesOf = (k, files, from, fine) => { const h = ST.fliesOf(k, files).hashes; return { HELD2: h.HELD2, OPEN2: h.OPEN2, WIDE2: h.WIDE2, WARY1: from.weightsHash, WARY2: fine?.weightsHash }; };
const settings = () => ({ modelWide: { ...EV.MODEL_WIDE }, size: RULE_SIZE, stalk: STALK });
/** The seven ways on the draw's own lives, a way made anew for each part. o = { lives: (i) => seeds } is a gate's. */
export function drawJob(k, lines, files, { lives = (i) => livesOf(k, i) } = {}) {
    const from = waryOf(k, lines), fine = lines.find((r) => r.kind === "finer" && r.k === k); if (!from || !fine) throw new Error(`flyEscapeWary.drawJob: draw ${k} is not trained yet`);
    const no = ST.notOurs(files); if (no) throw new Error(`flyEscapeWary.drawJob: ${no}`);
    const F = ST.fliesOf(k, files), L = PARTS.map((_, i) => lives(i)), net = (r) => () => { const p = netOf(r.s, unpackWeights(r.weights)); return (o) => p.act(o); };
    const acts = { HELD2: F.acts.HELD2, OPEN2: F.acts.OPEN2, WIDE2: F.acts.WIDE2, WARY1: net(from), WARY2: net(fine), MODELWIDE: F.acts.MODELWIDE, RULESIZE: () => sizeRule(RULE_SIZE) };
    return { kind: "draw", k, flies: hashesOf(k, files, from, fine), ...settings(), lives: L.map(EC.lifeMark),
        flights: Object.fromEntries(WAYS.map((way) => [way, PARTS.map((p, i) => { const { near, open, ...rest } = p.scene; return PO.flown(acts[way](), L[i], { ...(way === "HELD2" ? OE.HELD_EYE : OE.EYE), ...rest }); })])) };
}

const own = new Map(), ownLives = (k) => { if (!own.has(k)) own.set(k, J(PARTS.map((_, i) => EC.lifeMark(livesOf(k, i))))); return own.get(k); };
const weightsOk = (r) => { let w = null; try { w = unpackWeights(r.weights); } catch { /* false below */ } return !!w && w.length === WEIGHT && r.weightCount === WEIGHT && w.every(Number.isFinite) && hashWeights(w) === r.weightsHash; };
const historyOk = (r, last) => Array.isArray(r.history) && r.history.length >= 2 && r.history[0].it === 0 && r.history.at(-1).it === last, sceneOk = (r) => Object.keys(SCENE).every((x) => J(r[x]) === J(SCENE[x]));
/** [] when the four files are the ones registered, every draw has the tries the rule asks for and no other, its finer training and its flights, each once and as registered, and draw 1 done again is the same. */
export function checkRecords(lines, files) {
    const no = ST.notOurs(files); if (no) return [no];
    const bad = [], KINDS = ["try", "finer", "draw", "retry", "refiner", "redraw"], of = (kind) => lines.filter((r) => r && r.kind === kind), circ = ROUND.circuitOf("NOSTART", seedOf(KS[0], 0));
    for (const r of lines) if (!r || !KINDS.includes(r.kind)) bad.push("a record of no registered kind"); else if (!KS.includes(r.k)) bad.push(`${r.kind} ${r.k} is not a registered draw`);
    for (const r of of("try").filter((x) => KS.includes(x.k))) {
        const id = `draw ${r.k} try ${r.t}`; if (!Number.isInteger(r.t) || r.t < 0 || r.t >= TRIES || r.s !== seedOf(r.k, r.t) || r.arm !== "NOSTART") { bad.push(`${id} is not a registered training`); continue; }
        if (J(r.recipe) !== J(C35.RECIPE)) bad.push(`${id} was trained with another recipe`);
        if (r.takeoff !== true || !sceneOk(r)) bad.push(`${id} was not trained in the registered scene`);
        if (!weightsOk(r)) bad.push(`${id}'s weights are not ${WEIGHT} finite numbers with their hash`);
        if (r.edgesHash !== hashEdges(circ.edges) || r.edges !== circ.edges.length || r.units !== circ.units) bad.push(`${id}'s wiring is not the real circuit's`);
        if (!historyOk(r, C35.RECIPE.iters - 1) || retAt(r, C35.RET_IT) === null) bad.push(`${id} has no history from iteration 0 to ${C35.RET_IT}`);
    }
    if (bad.length) return bad;
    for (const k of KS) {
        const v = of("try").filter((r) => r.k === k).sort((a, b) => a.t - b.t), kept = waryOf(k, lines), id = `draw ${k}`;
        if (v.some((r, i) => r.t !== i)) { bad.push(`${id}'s tries are not there once each, in order`); continue; }
        if (!kept) { bad.push(`${id} is not done: the rule asks for try ${v.length}`); continue; }
        if (v.slice(0, -1).some((r) => !C35.isLow(r))) bad.push(`${id} has a try the rule does not ask for`);
        for (const kind of ["finer", "draw"]) { const c = of(kind).filter((r) => r.k === k).length; if (c !== 1) bad.push(`${kind} ${k} is there ${c} times (once is registered)`); }
        for (const r of of("finer").filter((x) => x.k === k)) {
            if (r.s !== kept.s || r.from !== kept.weightsHash) bad.push(`finer ${k} does not start from its own fly`);
            if (J(r.recipe) !== J(ON.RECIPES.FINER) || !sceneOk(r)) bad.push(`finer ${k} was trained another way`);
            if (!weightsOk(r)) bad.push(`finer ${k}'s weights are not ${WEIGHT} finite numbers with their hash`);
            if (!r.own || !Number.isFinite(r.own.itself) || !Number.isFinite(r.own.best) || r.itself !== !ON.isAbove(r.own.best, r.own.itself) || (r.itself && r.weightsHash !== r.from)) bad.push(`finer ${k} did not keep the fly its own returns choose`);
            if (!historyOk(r, ON.RECIPES.FINER.iters - 1)) bad.push(`finer ${k} has no history from iteration 0 to ${ON.RECIPES.FINER.iters - 1}`);
        }
        const set = settings();
        for (const r of of("draw").filter((x) => x.k === k)) {
            if (J(r.flies) !== J(hashesOf(k, files, kept, of("finer").find((x) => x.k === k)))) bad.push(`${id} is not of its own flies`);
            if (!Object.keys(set).every((x) => J(r[x]) === J(set[x]))) bad.push(`${id} has another model, hand rule or scene`);
            if (J(r.lives) !== ownLives(k)) bad.push(`${id} is not flown on its own lives`);
            if (J(Object.keys(r.flights || {})) !== J(WAYS) || !WAYS.every((way) => Array.isArray(r.flights[way]) && r.flights[way].length === PARTS.length && r.flights[way].every((f, i) => ST.flightOk(f, PARTS[i].lives)))) bad.push(`${id} is not flown ${WAYS.length} ways on ${PARTS.length} parts, every strike accounted for`);
        }
    }
    for (const [again, kind] of [["retry", "try"], ["refiner", "finer"], ["redraw", "draw"]]) { const a = of(again), first = of(kind).find((r) => r.k === KS[0] && (kind !== "try" || r.t === 0)); if (a.length !== 1 || !first || J({ ...a[0], kind }) !== J(first)) bad.push(`${kind} ${KS[0]} done a second time is not there once, the same`); }
    return bad;
}
/** See the header. A failed check leaves the tests null. A higher score, or fewer lives lost, is the first word. */
export function reading(lines, files) {
    const checks = checkRecords(lines, files); if (checks.length) return { checks, tests: null };
    const D = KS.map((k) => lines.find((r) => r.kind === "draw" && r.k === k)), fl = (way, i) => D.map((r) => r.flights[way][i]);
    const tests = Object.fromEntries(Object.entries(ASKED).map(([q, [a, b, i, on]]) => { const A = fl(a, i), B = fl(b, i), t = ON.signOf(A.map((f, n) => (on === "score" ? f.score - B[n].score : B[n].lost - f.lost)), 0), w = t.p <= ALPHA && t.above > t.below ? 0 : t.p <= ALPHA && t.below > t.above ? 1 : 2; return [q, { ...t, i: w, word: WORDS[q][w] }]; }));
    const ways = Object.fromEntries(WAYS.map((way) => [way, PARTS.map((_, i) => { const F = fl(way, i), far = F.map((f) => f.dist).filter((x) => x !== null), met = sum(F.map((f) => f.met)), gone = sum(F.map((f) => f.lost)); return { score: meanOf(F.map((f) => f.score)), lost: gone, met, share: met ? gone / met : 0, losing: F.filter((f) => f.lost > 0).length, dist: far.length ? meanOf(far) : null }; })]));
    const tries = KS.map((k) => triesOf(k, lines)), holds = ways.WARY2.slice(STRIKE0).every((x) => x.share < PAGE.share);
    return { checks, tests, ways, tries: FIRSTS.map((_, t) => tries.filter((v) => v.length > t).length), low: FIRSTS.map((_, t) => tries.filter((v) => v[t] && C35.isLow(v[t])).length), noneReached: KS.filter((k) => C35.isLow(waryOf(k, lines))).length, itself: lines.filter((r) => r.kind === "finer" && r.itself).length, holds, page: holds ? PAGE.holds : PAGE.not };
}
export function readingLines(R) {
    if (R.checks.length) return ["A CHECK FAILED, AND THE READING IS NOT WEIGHED:", ...R.checks.map((c) => "  " + c)];
    const out = [`the checks hold: rounds 35's, 36's, 38's and 40's files as committed; ${KS.length} draws, each with the tries the rule asks for, trained on and flown ${WAYS.length} ways on ${PARTS.length} parts of its own lives; draw ${KS[0]} done twice the same`];
    for (const [q, [a, b, i, on]] of Object.entries(ASKED)) { const t = R.tests[q], u = on === "score" ? ["the score", "above", "below"] : ["the lives lost", "fewer", "more"]; out.push(`${q}, ${a} against ${b}, ${PARTS[i].name}, ${u[0]}: ${u[1]} on ${t.above}, ${u[2]} on ${t.below}, equal on ${t.ties}; exact two-sided p ${t.p.toExponential(3)}`, `  ${t.word}`); }
    out.push(`the page's rule: ${R.page}`, "described, on each part: the score; lives lost, of the strikes met (the share); draws that lost one; jumps at how many cells");
    for (const way of WAYS) PARTS.forEach((p, i) => { const x = R.ways[way][i]; out.push(`  ${way.padEnd(9)} ${p.name.padEnd(26)} ${x.score.toFixed(5)}; ${x.lost} of ${x.met} (${(100 * x.share).toFixed(3)}%); ${x.losing}; ${x.dist === null ? "never" : x.dist.toFixed(2)}`); });
    out.push(`  tries begun ${R.tries.join(", ")}, of them low ${R.low.join(", ")}; ${R.noneReached} draws with no try at ${C35.CUT}; the finer steps gave back the same fly on ${R.itself} draws`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^(0|[1-9]\d*)$/.test(x) ? Number(x) : null);
    if (["read", "retry", "refiner", "redraw"].includes(cmd) && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "try" && rest.length === 2 && KS.includes(n(rest[0])) && n(rest[1]) !== null && n(rest[1]) < TRIES) return { cmd, k: n(rest[0]), t: n(rest[1]) };
    if (["finer", "draw"].includes(cmd) && rest.length === 1 && KS.includes(n(rest[0]))) return { cmd, k: n(rest[0]) };
    return null;
}
