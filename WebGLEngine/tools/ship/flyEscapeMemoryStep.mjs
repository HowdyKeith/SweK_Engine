// WebGLEngine/tools/ship/flyEscapeMemoryStep.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE FLY ESCAPES, ROUND 13, AS ARITHMETIC (registered in brain/FLY_ESCAPE_MEMORY_STEP_WIP.md before this file existed): why the fly's circuit with memory fails a third of its trainings.
// Round 12's fly (tools/ship/flyEscape.mjs's makeEscapeRound with round 3's cfg and round 4's memory) on draws 401 to 448, three recipes a draw:
//   BASE   round 3's recipe            SMALL  lr 0.025 and sigma 0.07 (both halved)            LONG   iters 300
// A training FAILS if its audit score is below 0.72 (round 6's mark).
//   S1   SMALL against BASE, the same draw: the exact sign test over the 48 pairs of scores
//   S2   SMALL against BASE over the draws where exactly one of the two fails: the exact sign test (McNemar's)
//   L1   LONG against BASE, the same way
// alpha 0.01, two-sided, exact, a tie counted against the claim. The command is tools/ship/takeFlyEscapeMemoryStep.mjs.
//
//   DRAWS, WAYS, RECIPES, RESULTS, ALPHA, FLOORS, WEIGHT, FAIL_BELOW, WORDS, ROUND, SHARED_ITS
//   trainJob(way, s, recipe?)           { ...the factory's trainOne record for the fly's circuit with memory, way }
//   floorsOf()                          the factory's floors (with memory)
//   checkRecords(lines), reading(lines), readingLines(R), parseArgs(argv)
"use strict";
import { makeEscapeRound } from "./flyEscape.mjs";
import { ROUND3 } from "./flyEscapeFresh.mjs";
import { signTest } from "./voxelHome.mjs";
import { hashWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";

export const DRAWS = Object.freeze(Array.from({ length: 48 }, (_, k) => 401 + k)), RESULTS = "brain/flyEscapeMemoryStepRound.jsonl", FAIL_BELOW = 0.72;
export const ROUND = makeEscapeRound({ ...ROUND3, memory: true, seeds: DRAWS, results: RESULTS });
export const { ALPHA, FLOORS } = ROUND, WEIGHT = ROUND.WEIGHTS.FLY;
export const WAYS = Object.freeze(["BASE", "SMALL", "LONG"]);
export const RECIPES = Object.freeze({ BASE: Object.freeze({ ...ROUND.RECIPE }), SMALL: Object.freeze({ ...ROUND.RECIPE, lr: 0.025, sigma: 0.07 }), LONG: Object.freeze({ ...ROUND.RECIPE, iters: 300 }) });
/** The iterations both BASE's history and LONG's hold (the trainer samples a history about six times a run). */
export const SHARED_ITS = Object.freeze([0, 50, 100]);
export const WORDS = Object.freeze({
    S1: Object.freeze(["A SMALLER STEP TRAINS THE FLY'S CIRCUIT WITH MEMORY TO A BETTER ESCAPE", "A SMALLER STEP TRAINS THE FLY'S CIRCUIT WITH MEMORY TO A WORSE ESCAPE", "A SMALLER STEP CANNOT BE TOLD APART FROM ROUND 3'S FOR THE FLY'S CIRCUIT WITH MEMORY"]),
    S2: Object.freeze(["A SMALLER STEP FAILS FEWER TRAININGS", "A SMALLER STEP FAILS MORE TRAININGS", "A SMALLER STEP'S FAILURES CANNOT BE TOLD APART FROM ROUND 3'S"]),
    L1: Object.freeze(["300 ITERATIONS FAIL FEWER TRAININGS THAN 150", "300 ITERATIONS FAIL MORE TRAININGS THAN 150", "300 ITERATIONS' FAILURES CANNOT BE TOLD APART FROM 150'S"]),
});
const J = JSON.stringify;

/** One training of the fly's circuit with memory: the way's recipe (or a gate's own) on draw s, tagged with the way. */
export function trainJob(way, s, recipe = RECIPES[way]) {
    if (!WAYS.includes(way)) throw new Error(`flyEscapeMemoryStep.trainJob: no way ${way} (the ways are ${WAYS.join(", ")})`);
    return { ...ROUND.trainOne("FLY", s, recipe), mem: true, way };
}
/** The floors and the untrained flies, with memory. */
export function floorsOf() { return { ...ROUND.floors(), mem: true }; }

/** See the header: [] when every training is there once and whole, the recheck the same, the floors the registration's, the start the reflex, and LONG's walk BASE's where both say. */
export function checkRecords(lines) {
    const bad = [], draws = lines.filter((r) => r && r.kind === "draw");
    for (const w of WAYS) for (const s of DRAWS) { const c = draws.filter((r) => r.way === w && r.s === s).length; if (c !== 1) bad.push(`${w} draw ${s} is there ${c} times (once is registered)`); }
    const circ = ROUND.circuitOf("FLY", DRAWS[0]);
    for (const r of lines) {
        if (!r || !["draw", "recheck", "floors"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind !== "draw") continue;
        const id = `${r.way} draw ${r.s}`;
        if (!WAYS.includes(r.way) || !DRAWS.includes(r.s) || r.arm !== "FLY" || r.mem !== true) { bad.push(`${id} is not a registered training`); continue; }
        if (J(r.recipe) !== J(RECIPES[r.way])) bad.push(`${id} was trained with another recipe`);
        if (r.weightCount !== WEIGHT) bad.push(`${id} has ${r.weightCount} weights (the fly's circuit has ${WEIGHT})`);
        let w = null; try { w = unpackWeights(r.weights); } catch { /* said below */ }
        if (!w || w.length !== r.weightCount || hashWeights(w) !== r.weightsHash || !w.every(Number.isFinite)) bad.push(`${id}'s weights are not ${r.weightCount} finite numbers with its hash`);
        if (!Number.isFinite(r.score) || r.score < 0 || r.score > 1) bad.push(`${id} has no score that is a share`);
        if (!(Array.isArray(r.history) && r.history.length >= 2 && r.history[0].it === 0 && r.history.at(-1).it === RECIPES[r.way].iters - 1)) bad.push(`${id} has no history from iteration 0 to ${RECIPES[r.way].iters - 1}`);
        if (r.edgesHash !== hashEdges(circ.edges) || r.edges !== circ.edges.length || r.units !== circ.units) bad.push(`${id}'s wiring is not the fly's circuit's`);
    }
    for (const s of DRAWS) {
        const b = draws.find((r) => r.way === "BASE" && r.s === s), l = draws.find((r) => r.way === "LONG" && r.s === s);
        if (!b || !l || !Array.isArray(b.history) || !Array.isArray(l.history)) continue;
        const at = (r, it) => { const h = r.history.find((x) => x.it === it); return h ? J(h) : null; };
        if (!SHARED_ITS.every((it) => at(b, it) !== null && at(b, it) === at(l, it))) bad.push(`LONG draw ${s}'s walk is not BASE's at iterations ${SHARED_ITS.join(", ")}`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = draws.find((r) => r.way === "SMALL" && r.s === DRAWS[0]);
    if (re.length !== 1 || !first || re[0].way !== "SMALL" || re[0].s !== DRAWS[0] || re[0].weightsHash !== first.weightsHash || re[0].score !== first.score) bad.push(`SMALL draw ${DRAWS[0]} trained a second time is not there once, the same`);
    const fl = lines.filter((r) => r && r.kind === "floors");
    if (fl.length !== 1 || fl[0].mem !== true || !Object.keys(FLOORS).every((k) => fl[0][k] && Number.isFinite(fl[0][k].score) && Math.abs(fl[0][k].score - FLOORS[k]) < 5e-5)) bad.push("the floors with memory are not there once with the registration's numbers");
    else if (!(fl[0].untrained && fl[0].untrained.FLY === fl[0].reflex.score)) bad.push("the untrained fly does not score the reflex's number: the start is not the reflex");
    return bad;
}

const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b), mean = v.reduce((a, b) => a + b, 0) / n;
    return { n, mean, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2, sd: Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / n), min: s[0], max: s[n - 1] }; };
const pick = (three, more, less) => three[more ? 0 : less ? 1 : 2];
const meanOf = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN);
/** McNemar's exact test as a sign test over the discordant draws: +1 where `a` passes and `b` fails, -1 the other way. */
export function failTest(a, b) {
    const v = []; for (let i = 0; i < a.length; i++) { const fa = a[i].score < FAIL_BELOW, fb = b[i].score < FAIL_BELOW; if (fa !== fb) v.push(fa ? -1 : 1); }
    const t = v.length ? signTest(v, 0) : { n: 0, above: 0, below: 0, ties: 0, p: 1 };
    return { ...t, failsA: a.filter((r) => r.score < FAIL_BELOW).length, failsB: b.filter((r) => r.score < FAIL_BELOW).length };
}
/** See the header. A failed check leaves the tests null. */
export function reading(lines) {
    const checks = checkRecords(lines), draws = lines.filter((r) => r && r.kind === "draw"), of = (w) => draws.filter((r) => r.way === w).sort((a, b) => a.s - b.s), groups = {};
    for (const w of WAYS) { const v = of(w); if (!v.length) continue; const ok = v.filter((r) => r.score >= FAIL_BELOW), no = v.filter((r) => r.score < FAIL_BELOW), it0 = (x) => meanOf(x.map((r) => r.history[0].ret));
        groups[w] = { ...stats(v.map((r) => r.score)), belowReflex: v.filter((r) => r.score < FLOORS.reflex).length, failed: no.length, it0: it0(v), it0Failed: it0(no), it0Passed: it0(ok) }; }
    if (checks.length) return { checks, groups, S1: null, S2: null, L1: null };
    const b = of("BASE"), sm = of("SMALL"), lo = of("LONG");
    const s = signTest(sm.map((r, i) => r.score - b[i].score), 0), S1 = { ...s, word: pick(WORDS.S1, s.p <= ALPHA && s.above > s.below, s.p <= ALPHA && s.below > s.above) };
    const t2 = failTest(sm, b), S2 = { ...t2, word: pick(WORDS.S2, t2.p <= ALPHA && t2.above > t2.below, t2.p <= ALPHA && t2.below > t2.above) };
    const t3 = failTest(lo, b), L1 = { ...t3, word: pick(WORDS.L1, t3.p <= ALPHA && t3.above > t3.below, t3.p <= ALPHA && t3.below > t3.above) };
    const baseFailed = b.filter((r) => r.score < FAIL_BELOW).map((r) => r.s), passIn = (v) => baseFailed.filter((s0) => v.find((r) => r.s === s0).score >= FAIL_BELOW);
    return { checks, groups, S1, S2, L1, baseFailed, rescued: { SMALL: passIn(sm), LONG: passIn(lo) }, broken: { SMALL: sm.filter((r, i) => r.score < FAIL_BELOW && b[i].score >= FAIL_BELOW).map((r) => r.s), LONG: lo.filter((r, i) => r.score < FAIL_BELOW && b[i].score >= FAIL_BELOW).map((r) => r.s) } };
}
export function readingLines(R1) {
    const out = [], f = (x) => x.toFixed(4);
    if (R1.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R1.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: ${WAYS.length * DRAWS.length} trainings, each once and whole with its recipe, the fly's ${WEIGHT} weights and wiring; LONG's walk BASE's at iterations ${SHARED_ITS.join(", ")}; SMALL draw ${DRAWS[0]} the same twice; the floors the registration's, the untrained fly the reflex`);
    out.push("way     n   mean    median  sd      least   most    below the reflex  below 0.72  battery at iteration 0 (all, failed, passed)");
    for (const [g, x] of Object.entries(R1.groups)) out.push(`${g.padEnd(6)} ${String(x.n).padStart(2)}  ${f(x.mean)}  ${f(x.median)}  ${f(x.sd)}  ${f(x.min)}  ${f(x.max)}  ${String(x.belowReflex).padStart(2)}                ${String(x.failed).padStart(2)}          ${f(x.it0)}, ${x.failed ? f(x.it0Failed) : "-"}, ${x.failed < x.n ? f(x.it0Passed) : "-"}`);
    out.push(`S1 (SMALL against BASE, the same draw): ${R1.S1.above} above, ${R1.S1.below} below, ${R1.S1.ties} equal; exact two-sided p ${R1.S1.p.toExponential(3)}`, `  ${R1.S1.word}`);
    out.push(`S2 (failures, SMALL against BASE): SMALL fails ${R1.S2.failsA}, BASE ${R1.S2.failsB}; of ${R1.S2.n} draws where one fails, SMALL passes on ${R1.S2.above} and BASE on ${R1.S2.below}; exact two-sided p ${R1.S2.p.toExponential(3)}`, `  ${R1.S2.word}`);
    out.push(`L1 (failures, LONG against BASE): LONG fails ${R1.L1.failsA}, BASE ${R1.L1.failsB}; of ${R1.L1.n} draws where one fails, LONG passes on ${R1.L1.above} and BASE on ${R1.L1.below}; exact two-sided p ${R1.L1.p.toExponential(3)}`, `  ${R1.L1.word}`);
    out.push(`described: BASE fails draws ${R1.baseFailed.join(", ") || "none"}; SMALL passes ${R1.rescued.SMALL.length} of them (${R1.rescued.SMALL.join(", ") || "none"}) and fails ${R1.broken.SMALL.length} BASE passes (${R1.broken.SMALL.join(", ") || "none"}); LONG passes ${R1.rescued.LONG.length} of them (${R1.rescued.LONG.join(", ") || "none"}) and fails ${R1.broken.LONG.length} BASE passes (${R1.broken.LONG.join(", ") || "none"})`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if ((cmd === "read" || cmd === "recheck" || cmd === "floors") && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "job" && rest.length === 2 && WAYS.includes(rest[0]) && DRAWS.includes(n(rest[1]))) return { cmd, way: rest[0], s: n(rest[1]) };
    return null;
}
