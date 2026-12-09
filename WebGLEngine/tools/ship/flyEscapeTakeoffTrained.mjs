// WebGLEngine/tools/ship/flyEscapeTakeoffTrained.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ESCAPE ROUND 23 (registered in brain/FLY_ESCAPE_TAKEOFF_TRAINED_WIP.md before this file existed): round 5's real escape circuit (tools/ship/flyEscapeVision.mjs's GF arm) trained in the take-off
// scene (makeEscapeRound's cfg.takeoff) with round 3's recipe, started at the reflex, on draws 1001 to 1048. T1 is the sign test of the 48 audit scores against the reflex's, T2 against round 19's model
// fly (round 14's gfFly at 1.2 mV and 10 ms) on the same audit lives. The command is tools/ship/takeFlyEscapeTakeoffTrained.mjs.
//
//   DRAWS, RESULTS, ROUND, RECIPE, ALPHA, WEIGHT, MODEL, WORDS
//   trainJob(s, recipe), floorsOf(), checkRecords(lines, { deep }), reading(lines, opts), readingLines(R), parseArgs(argv)
"use strict";
import { makeEscapeRound } from "./flyEscape.mjs";
import { ROUND5 } from "./flyEscapeVision.mjs";
import { gfFly } from "./flyEscapeGfModel.mjs";
import { RULES } from "../../brain/rl/escapeEnv.mjs";
import { signTest } from "./voxelHome.mjs";
import { hashWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";

export const DRAWS = Object.freeze(Array.from({ length: 48 }, (_, k) => 1001 + k)), RESULTS = "brain/flyEscapeTakeoffTrainedRound.jsonl";
export const ROUND = makeEscapeRound({ ...ROUND5, takeoff: true, seeds: DRAWS, results: RESULTS });
export const { ALPHA, RECIPE } = ROUND, WEIGHT = ROUND.WEIGHTS.GF, MODEL = Object.freeze({ volts: 1.2, tick: 0.01 });
export const WORDS = Object.freeze({
    T1: Object.freeze(["TRAINED IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT ESCAPES BETTER THAN THE REFLEX", "TRAINED IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT ESCAPES WORSE THAN THE REFLEX", "TRAINED IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT CANNOT BE TOLD APART FROM THE REFLEX"]),
    T2: Object.freeze(["TRAINED IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT ESCAPES BETTER THAN THE PUBLISHED GIANT FIBER MODEL", "TRAINED IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL", "TRAINED IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT CANNOT BE TOLD APART FROM THE PUBLISHED GIANT FIBER MODEL"]),
});
const J = JSON.stringify;

/** One training of the real circuit in the take-off scene on draw s (round 3's recipe unless a gate hands in its own). */
export function trainJob(s, recipe = RECIPE) { return { ...ROUND.trainOne("GF", s, recipe), takeoff: true }; }
/** The take-off scene's floors on the audit lives: the rules, the told fly, the untrained circuit, and round 19's model fly. */
export function floorsOf() { return { ...ROUND.floors(), model: ROUND.auditScore(gfFly(MODEL.volts, MODEL.tick)), takeoff: true }; }

/** See the header: [] when every training is there once and whole, the recheck the same, the floors once with the untrained circuit the reflex; `deep` recomputes the reflex's and the model's scores. */
export function checkRecords(lines, { deep = true } = {}) {
    const bad = [], draws = lines.filter((r) => r && r.kind === "draw"), circ = ROUND.circuitOf("GF", DRAWS[0]);
    for (const s of DRAWS) { const c = draws.filter((r) => r.s === s).length; if (c !== 1) bad.push(`draw ${s} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["draw", "recheck", "floors"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind !== "draw") continue;
        const id = `draw ${r.s}`;
        if (!DRAWS.includes(r.s) || r.arm !== "GF" || r.takeoff !== true) { bad.push(`${id} is not a registered training`); continue; }
        if (J(r.recipe) !== J(RECIPE)) bad.push(`${id} was trained with another recipe`);
        if (r.weightCount !== WEIGHT) bad.push(`${id} has ${r.weightCount} weights (the circuit has ${WEIGHT})`);
        let w = null; try { w = unpackWeights(r.weights); } catch { /* said below */ }
        if (!w || w.length !== r.weightCount || hashWeights(w) !== r.weightsHash || !w.every(Number.isFinite)) bad.push(`${id}'s weights are not ${r.weightCount} finite numbers with its hash`);
        if (!Number.isFinite(r.score) || r.score < 0 || r.score > 1) bad.push(`${id} has no score that is a share`);
        if (!(Array.isArray(r.history) && r.history.length >= 2 && r.history[0].it === 0 && r.history.at(-1).it === RECIPE.iters - 1)) bad.push(`${id} has no history from iteration 0 to ${RECIPE.iters - 1}`);
        if (r.edgesHash !== hashEdges(circ.edges) || r.edges !== circ.edges.length || r.units !== circ.units) bad.push(`${id}'s wiring is not the real circuit's`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = draws.find((r) => r.s === DRAWS[0]);
    if (re.length !== 1 || !first || re[0].s !== DRAWS[0] || re[0].weightsHash !== first.weightsHash || re[0].score !== first.score) bad.push(`draw ${DRAWS[0]} trained a second time is not there once, the same`);
    const fl = lines.filter((r) => r && r.kind === "floors");
    if (fl.length !== 1 || fl[0].takeoff !== true || !["freeze", "hide", "fleeAll", "reflex", "told", "model"].every((k) => fl[0][k] && Number.isFinite(fl[0][k].score))) bad.push("the take-off floors are not there once, whole");
    else {
        if (!(fl[0].untrained && fl[0].untrained.GF === fl[0].reflex.score)) bad.push("the untrained circuit does not score the reflex's number: the start is not the reflex");
        if (deep && (ROUND.auditScore(RULES.reflex).score !== fl[0].reflex.score || ROUND.auditScore(gfFly(MODEL.volts, MODEL.tick)).score !== fl[0].model.score)) bad.push("the floors' reflex or model fly is not that fly's flight in the take-off scene");
    }
    return bad;
}
const pick = (three, more, less) => three[more ? 0 : less ? 1 : 2];
/** See the header. A failed check leaves the tests null. */
export function reading(lines, opts = {}) {
    const checks = checkRecords(lines, opts);
    if (checks.length) return { checks, T1: null, T2: null };
    const d = lines.filter((r) => r.kind === "draw").sort((a, b) => a.s - b.s), fl = lines.find((r) => r.kind === "floors"), v = d.map((r) => r.score);
    const test = (ref, W) => { const t = signTest(v, ref); return { ...t, ref, word: pick(W, t.p <= ALPHA && t.above > t.below, t.p <= ALPHA && t.below > t.above) }; };
    const s = [...v].sort((a, b) => a - b), m = (k) => d.reduce((a, r) => a + r[k], 0) / d.length;
    return { checks, T1: test(fl.reflex.score, WORDS.T1), T2: test(fl.model.score, WORDS.T2), floors: fl, trained: { n: v.length, mean: v.reduce((a, b) => a + b, 0) / v.length, median: (s[23] + s[24]) / 2, min: s[0], max: s[47], caught: m("caught"), strikes: m("strikes"), fledPass: m("fledPass"), passes: m("passes"), fed: m("fed") } };
}
export function readingLines(R) {
    const out = [], f = (x) => x.toFixed(4);
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    const fl = R.floors, t = R.trained;
    out.push(`the checks hold: ${DRAWS.length} trainings in the take-off scene, each once and whole, the real circuit's ${WEIGHT} weights and wiring; draw ${DRAWS[0]} the same twice; the floors once, the untrained circuit the reflex, the reflex and the model fly flown again`);
    out.push(`floors (take-off scene, 200 audit lives): freeze ${f(fl.freeze.score)} hide ${f(fl.hide.score)} fleeAll ${f(fl.fleeAll.score)} reflex ${f(fl.reflex.score)} model ${f(fl.model.score)} told ${f(fl.told.score)}`);
    out.push(`trained (48): mean ${f(t.mean)} median ${f(t.median)} least ${f(t.min)} most ${f(t.max)}; a fly's mean caught ${t.caught.toFixed(2)} of ${t.strikes.toFixed(1)} strikes, fled ${t.fledPass.toFixed(1)} of ${t.passes.toFixed(1)} passes, fed ${f(t.fed)}`);
    out.push(`T1 (against the reflex's ${f(R.T1.ref)}): ${R.T1.above} above, ${R.T1.below} below, ${R.T1.ties} equal; exact two-sided p ${R.T1.p.toExponential(3)}`, `  ${R.T1.word}`);
    out.push(`T2 (against the model fly's ${f(R.T2.ref)}): ${R.T2.above} above, ${R.T2.below} below, ${R.T2.ties} equal; exact two-sided p ${R.T2.p.toExponential(3)}`, `  ${R.T2.word}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if ((cmd === "read" || cmd === "recheck" || cmd === "floors") && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "job" && rest.length === 1 && DRAWS.includes(n(rest[0]))) return { cmd, s: n(rest[0]) };
    return null;
}
