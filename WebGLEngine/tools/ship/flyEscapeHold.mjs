// WebGLEngine/tools/ship/flyEscapeHold.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ESCAPE ROUND 33 OF THIS SERIES (registered in brain/FLY_ESCAPE_HOLD_WIP.md before this file existed): round 23's real escape circuit in the take-off scene (tools/ship/flyEscapeTakeoffTrained.mjs),
// round 3's recipe, on draws 3401 to 3448, with THE HOLD: the fly's answer is taken only on a tick when the size (obs[1]) reads at least HOLD = 0.9, and is "do not jump" otherwise. The hold is outside
// the reflex start, in training and audit alike. The floors are round 23's committed ones. H1 is the sign test against the model fly's floor, H2 the exact rank-sum against round 23's 48 flies.
// The command is tools/ship/takeFlyEscapeHold.mjs.
//
//   C23 (round 23's library), C23_SHA256, DRAWS, HOLD, RECIPE, RESULTS, ROUND, WORDS
//   Held(inner, c), roundOf(c)          the hold, and a round whose one arm HELD is round 23's GF arm through a hold at c
//   trainJob(s, recipe), checkRecords(lines, r23lines, r23sha), reading(lines, r23lines, r23sha), readingLines(R), parseArgs(argv)
"use strict";
import * as C23 from "./flyEscapeTakeoffTrained.mjs";
import * as MJ from "./flyEscapeModelJump.mjs";
import { makeEscapeRound } from "./flyEscape.mjs";
import { ROUND5 } from "./flyEscapeVision.mjs";
import { RULES } from "../../brain/rl/escapeEnv.mjs";
import { ReflexStart } from "../../brain/rl/reflexStart.mjs";
import { signTest } from "./voxelHome.mjs";
import { rankSum, hashWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";

export { C23 };
export const C23_SHA256 = "a329675b56bf8c21bfcc26ab8bd89c296d0f03a23d308e726fb18bde5240cec6", DRAWS = Object.freeze(Array.from({ length: 48 }, (_, k) => 3401 + k)), RESULTS = "brain/flyEscapeHoldRound.jsonl";
export const HOLD = 0.9, SIZE = 1;
export const WORDS = Object.freeze({
    H1: Object.freeze(["HELD UNTIL A STRIKE IS NEAR, THE TRAINED ESCAPE CIRCUIT ESCAPES BETTER THAN THE PUBLISHED GIANT FIBER MODEL", "HELD UNTIL A STRIKE IS NEAR, THE TRAINED ESCAPE CIRCUIT ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL",
        "HELD UNTIL A STRIKE IS NEAR, THE TRAINED ESCAPE CIRCUIT CANNOT BE TOLD APART FROM THE PUBLISHED GIANT FIBER MODEL"]),
    H2: Object.freeze(["HOLDING THE JUMP UNTIL A STRIKE IS NEAR TRAINS A BETTER TAKE-OFF FLY THAN ROUND 23'S", "HOLDING THE JUMP UNTIL A STRIKE IS NEAR TRAINS A WORSE TAKE-OFF FLY THAN ROUND 23'S",
        "HOLDING THE JUMP UNTIL A STRIKE IS NEAR CANNOT BE TOLD APART FROM ROUND 23'S"]),
});
const J = JSON.stringify;

/** The hold: the inner fly answers every tick (so anything it carries moves as it would), and its answer is let through only when the size reads at least c. */
export class Held {
    constructor(inner, c) { if (!inner || typeof inner.act !== "function" || !(c >= 0 && c <= 1)) throw new Error("flyEscapeHold.Held: an inner fly and a hold in [0, 1]"); this.inner = inner; this.c = c; }
    paramCount() { return this.inner.getParams().length; }
    getParams() { return this.inner.getParams(); }
    setParams(flat) { this.inner.setParams(flat); return this; }
    act(obs) { const a = this.inner.act(obs); return obs[SIZE] >= this.c ? a : [-1]; }
}
/** Round 23's GF arm through a hold at c: round 23's own `started` (the reflex start, tail under + 1) done inside the arm, so the hold is outside it, and the round itself has no start. */
const GF = ROUND5.arms.GF;
export function roundOf(c, results = RESULTS, seeds = DRAWS) {
    const HELD = { ...GF, make: (s) => (dims) => new Held(new ReflexStart(GF.make(s)(dims), { rule: RULES.reflex, tail: GF.under + 1 }), c) };
    return makeEscapeRound({ ...ROUND5, start: undefined, takeoff: true, seeds, results, arms: { HELD, GF }, lead: "HELD", versus: ["GF"] });
}
export const ROUND = roundOf(HOLD), RECIPE = C23.ROUND.RECIPE, WEIGHT = ROUND.WEIGHTS.HELD, ALPHA = ROUND.ALPHA;

/** One training of the real circuit through the hold in the take-off scene on draw s with round 3's recipe (or a gate's). */
export function trainJob(s, recipe = RECIPE) { return { ...ROUND.trainOne("HELD", s, recipe), takeoff: true, hold: HOLD }; }

/** [] when round 23's file is the committed one and passes its checks, and every draw is there once and whole with round 3's recipe and the hold, the recheck the same. */
export function checkRecords(lines, r23lines, r23sha) {
    if (r23sha !== C23_SHA256) return [`round 23's results file is not the one committed (sha256 ${C23_SHA256.slice(0, 16)}...)`];
    const bad = [], draws = lines.filter((r) => r && r.kind === "draw"), circ = ROUND.circuitOf("HELD", DRAWS[0]);
    if (C23.checkRecords(r23lines, { deep: false }).length) bad.push("round 23's records do not pass round 23's checks");
    for (const s of DRAWS) { const c = draws.filter((r) => r.s === s).length; if (c !== 1) bad.push(`draw ${s} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["draw", "recheck"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind !== "draw") continue;
        const id = `draw ${r.s}`;
        if (!DRAWS.includes(r.s) || r.arm !== "HELD" || r.takeoff !== true || r.hold !== HOLD) { bad.push(`${id} is not a registered training`); continue; }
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
    return bad;
}
/** A committed held fly, through its hold, as act(obs). */
export function heldFly(rec) { const p = ROUND.policyOf("HELD", rec.s); p.setParams(unpackWeights(rec.weights)); return (o) => p.act(o); }
const pick = (three, more, less) => three[more ? 0 : less ? 1 : 2];
/** See the header. A failed check leaves the tests null. `jumps` (default true) flies each held fly again on the audit lives through round 26's counting loop, for the description. */
export function reading(lines, r23lines, r23sha, jumps = true) {
    const checks = checkRecords(lines, r23lines, r23sha);
    if (checks.length) return { checks, H1: null, H2: null };
    const fl = r23lines.find((r) => r.kind === "floors"), d = lines.filter((r) => r.kind === "draw").sort((a, b) => a.s - b.s), v = d.map((r) => r.score), old = r23lines.filter((r) => r.kind === "draw").map((r) => r.score);
    const t1 = signTest(v, fl.model.score), H1 = { ...t1, ref: fl.model.score, word: pick(WORDS.H1, t1.p <= ALPHA && t1.above > t1.below, t1.p <= ALPHA && t1.below > t1.above) };
    const t2 = rankSum(v, old), H2 = { ...t2, word: pick(WORDS.H2, t2.p <= ALPHA && t2.pHigher < t2.pLower, t2.p <= ALPHA && t2.pLower < t2.pHigher) };
    const s = [...v].sort((a, b) => a - b), m = (k) => d.reduce((a, r) => a + r[k], 0) / d.length;
    let flown = null;
    if (jumps) { const f = d.map((r) => MJ.flightOf(heldFly(r), ROUND.AUDIT)), ds = f.map((x) => x.dist).filter((x) => x !== null);
        flown = { dist: ds.length ? ds.reduce((a, b) => a + b, 0) / ds.length : null, withDist: ds.length, jumps: f.reduce((a, x) => a + x.jumps.strike + x.jumps.pass + x.jumps.none, 0) / f.length, score: f.reduce((a, x) => a + x.score, 0) / f.length }; }
    return { checks, H1, H2, floors: fl, flown, trained: { mean: v.reduce((a, b) => a + b, 0) / v.length, median: (s[23] + s[24]) / 2, min: s[0], max: s[47], aboveReflex: v.filter((x) => x > fl.reflex.score).length, aboveModel: v.filter((x) => x > fl.model.score).length,
        caught: m("caught"), fledPass: m("fledPass"), passes: m("passes"), fed: m("fed") }, oldMean: old.reduce((a, b) => a + b, 0) / old.length };
}
export function readingLines(R) {
    const out = [], f = (x) => x.toFixed(4);
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    const t = R.trained;
    out.push(`the checks hold: round 23's file as committed and passing its checks; ${DRAWS.length} trainings through the hold at ${HOLD} in the take-off scene, each once and whole; draw ${DRAWS[0]} the same twice`);
    out.push(`held (48): mean ${f(t.mean)} median ${f(t.median)} least ${f(t.min)} most ${f(t.max)}; above the reflex ${t.aboveReflex}, above the model ${t.aboveModel}; a fly's mean caught ${t.caught.toFixed(2)}, fled ${t.fledPass.toFixed(1)} of ${t.passes.toFixed(1)} passes, fed ${f(t.fed)}; round 23's mean ${f(R.oldMean)}`);
    if (R.flown) out.push(`      described, flown again on the 200 audit lives: a strike jump at ${R.flown.dist === null ? "none" : R.flown.dist.toFixed(2)} cells (the mean of ${R.flown.withDist} flies that made one), ${R.flown.jumps.toFixed(2)} jumps a life; the score again ${f(R.flown.score)}`);
    out.push(`H1 (against the model fly's ${f(R.H1.ref)}): ${R.H1.above} above, ${R.H1.below} below, ${R.H1.ties} equal; exact two-sided p ${R.H1.p.toExponential(3)}`, `  ${R.H1.word}`);
    out.push(`H2 (against round 23's 48): ranks sum to ${R.H2.sumA} (the middle is ${R.H2.n * (R.H2.n + R.H2.m + 1) / 2}), ties ${R.H2.ties}; exact two-sided p ${R.H2.p.toExponential(3)}`, `  ${R.H2.word}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if ((cmd === "read" || cmd === "recheck") && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "job" && rest.length === 1 && DRAWS.includes(n(rest[0]))) return { cmd, s: n(rest[0]) };
    return null;
}
