// WebGLEngine/tools/ship/flyEscapeFishMemory.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE FLY ESCAPES, ROUND 12, AS ARITHMETIC (registered in brain/FLY_ESCAPE_FISH_MEMORY_WIP.md before this file existed): the fish's circuit with memory, asked properly. Round 3's trainer
// and start (tools/ship/flyEscapeFresh.mjs's ROUND3) on draws 301 to 332, three trainings a draw: FISH with memory (round 4's, brain/rl/carryCircuit.mjs), FISH without, FLY with memory.
// Each is tools/ship/flyEscape.mjs's makeEscapeRound: WITH = round 3's cfg and memory, WITHOUT = round 3's cfg, both on these draws.
//   F1   FISH with memory against FISH without, the same draw: the exact sign test over the 32 pairs
//   F2   FISH with memory against FLY with memory: the exact rank-sum, 32 against 32
// The command is tools/ship/takeFlyEscapeFishMemory.mjs.
//
//   DRAWS, JOBS, RESULTS, ALPHA, FLOORS, RECIPE, WEIGHTS, FAIL_BELOW, WORDS, WITH, WITHOUT
//   trainJob(arm, mem, s, recipe?)      { ...the factory's trainOne record, mem }
//   floorsOf(mem)                       { ...the factory's floors, mem }
//   checkRecords(lines), reading(lines), readingLines(R), parseArgs(argv)
"use strict";
import { makeEscapeRound } from "./flyEscape.mjs";
import { ROUND3 } from "./flyEscapeFresh.mjs";
import { signTest } from "./voxelHome.mjs";
import { rankSum, hashWeights, unpackWeights, hashEdges } from "./paintingFly.mjs";

export const DRAWS = Object.freeze(Array.from({ length: 32 }, (_, k) => 301 + k)), RESULTS = "brain/flyEscapeFishMemoryRound.jsonl", FAIL_BELOW = 0.72;
export const WITH = makeEscapeRound({ ...ROUND3, memory: true, seeds: DRAWS, results: RESULTS }), WITHOUT = makeEscapeRound({ ...ROUND3, seeds: DRAWS, results: RESULTS });
export const { ALPHA, FLOORS, RECIPE, WEIGHTS } = WITH;
/** The three trainings of a draw: [arm, with memory]. */
export const JOBS = Object.freeze([Object.freeze(["FISH", true]), Object.freeze(["FISH", false]), Object.freeze(["FLY", true])]);
export const WORDS = Object.freeze({
    F1: Object.freeze(["MEMORY HELPS THE FISH'S CIRCUIT ESCAPE", "MEMORY HURTS THE FISH'S CIRCUIT", "MEMORY CANNOT BE TOLD APART FROM NONE FOR THE FISH'S CIRCUIT"]),
    F2: Object.freeze(["WITH MEMORY THE FISH'S CIRCUIT ESCAPES BETTER THAN THE FLY'S", "WITH MEMORY THE FISH'S CIRCUIT ESCAPES WORSE THAN THE FLY'S", "WITH MEMORY THE FISH'S CIRCUIT CANNOT BE TOLD APART FROM THE FLY'S"]),
});
const R = (mem) => (mem ? WITH : WITHOUT), J = JSON.stringify, key = (arm, mem) => `${arm}${mem ? "+mem" : ""}`;

/** One training: the factory's (with or without memory) on draw s, tagged. */
export function trainJob(arm, mem, s, recipe = RECIPE) { return { ...R(mem).trainOne(arm, s, recipe), mem }; }
/** The floors and the untrained flies, with or without memory. */
export function floorsOf(mem) { return { ...R(mem).floors(), mem }; }

/** See the header: [] when every training is there once and whole, the recheck the same, both floors the registration's and the start the reflex. */
export function checkRecords(lines) {
    const bad = [], draws = lines.filter((r) => r && r.kind === "draw");
    for (const [arm, mem] of JOBS) for (const s of DRAWS) { const c = draws.filter((r) => r.arm === arm && r.mem === mem && r.s === s).length; if (c !== 1) bad.push(`${key(arm, mem)} draw ${s} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["draw", "recheck", "floors"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind !== "draw") continue;
        const id = `${key(r.arm, r.mem)} draw ${r.s}`;
        if (!JOBS.some(([a, m]) => a === r.arm && m === r.mem) || !DRAWS.includes(r.s)) { bad.push(`${id} is not a registered training`); continue; }
        if (J(r.recipe) !== J(RECIPE)) bad.push(`${id} was trained with another recipe`);
        if (r.weightCount !== WEIGHTS[r.arm]) bad.push(`${id} has ${r.weightCount} weights (its arm has ${WEIGHTS[r.arm]})`);
        let w = null; try { w = unpackWeights(r.weights); } catch { /* said below */ }
        if (!w || w.length !== r.weightCount || hashWeights(w) !== r.weightsHash || !w.every(Number.isFinite)) bad.push(`${id}'s weights are not ${r.weightCount} finite numbers with its hash`);
        if (!Number.isFinite(r.score) || r.score < 0 || r.score > 1) bad.push(`${id} has no score that is a share`);
        if (!(Array.isArray(r.history) && r.history.length >= 2 && r.history[0].it === 0 && r.history.at(-1).it === RECIPE.iters - 1)) bad.push(`${id} has no history from iteration 0 to ${RECIPE.iters - 1}`);
        const c = R(r.mem).circuitOf(r.arm, r.s);
        if (r.edgesHash !== hashEdges(c.edges) || r.edges !== c.edges.length || r.units !== c.units) bad.push(`${id}'s wiring is not its arm's`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = draws.find((r) => r.arm === "FISH" && r.mem === true && r.s === DRAWS[0]);
    if (re.length !== 1 || !first || re[0].arm !== "FISH" || re[0].mem !== true || re[0].s !== DRAWS[0] || re[0].weightsHash !== first.weightsHash || re[0].score !== first.score) bad.push(`FISH+mem draw ${DRAWS[0]} trained a second time is not there once with the same weights`);
    for (const mem of [true, false]) {
        const fl = lines.filter((r) => r && r.kind === "floors" && r.mem === mem);
        if (fl.length !== 1 || !Object.keys(FLOORS).every((k) => fl[0][k] && Number.isFinite(fl[0][k].score) && Math.abs(fl[0][k].score - FLOORS[k]) < 5e-5)) bad.push(`the floors ${mem ? "with" : "without"} memory are not there once with the registration's five numbers`);
        else for (const a of ["FISH", "FLY"]) if (!(fl[0].untrained && fl[0].untrained[a] === fl[0].reflex.score)) bad.push(`the untrained ${key(a, mem)} fly does not score the reflex's number: the start is not the reflex`);
    }
    return bad;
}
const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b), mean = v.reduce((a, b) => a + b, 0) / n;
    return { n, mean, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2, sd: Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / n), min: s[0], max: s[n - 1] }; };
const pick = (three, more, less) => three[more ? 0 : less ? 1 : 2];
/** See the header. A failed check leaves the tests null. */
export function reading(lines) {
    const checks = checkRecords(lines), draws = lines.filter((r) => r && r.kind === "draw"), of = (arm, mem) => draws.filter((r) => r.arm === arm && r.mem === mem).sort((a, b) => a.s - b.s);
    const reflex = FLOORS.reflex, groups = {};
    for (const [arm, mem] of JOBS) { const v = of(arm, mem); if (!v.length) continue; const m = (k) => v.reduce((n, r) => n + (r[k] || 0), 0) / v.length;
        groups[key(arm, mem)] = { ...stats(v.map((r) => r.score)), belowReflex: v.filter((r) => r.score < reflex).length, failed: v.filter((r) => r.score < FAIL_BELOW).length, alive: m("alive"), fed: m("fed"),
            caught: v.reduce((n, r) => n + (r.caught || 0), 0) / Math.max(1, v.reduce((n, r) => n + (r.strikes || 0), 0)) }; }
    if (checks.length) return { checks, groups, F1: null, F2: null };
    const fm = of("FISH", true), fn = of("FISH", false), fly = of("FLY", true);
    const s = signTest(fm.map((r, i) => r.score - fn[i].score), 0), F1 = { ...s, word: pick(WORDS.F1, s.p <= ALPHA && s.above > s.below, s.p <= ALPHA && s.below > s.above) };
    const t = rankSum(fm.map((r) => r.score), fly.map((r) => r.score)), F2 = { ...t, word: pick(WORDS.F2, t.p <= ALPHA && t.pHigher < t.pLower, t.p <= ALPHA && t.pLower < t.pHigher) };
    return { checks, groups, F1, F2 };
}
export function readingLines(R1) {
    const out = [], f = (x) => x.toFixed(4);
    if (R1.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R1.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: ${JOBS.length * DRAWS.length} trainings, each once and whole, round 3's recipe, each arm's weight count and wiring; FISH+mem draw ${DRAWS[0]} the same twice; the floors with and without memory the registration's, every untrained fly the reflex`);
    out.push("group      n   mean    median  sd      least   most    below the reflex  below 0.72  lives   feeds   caught by a strike");
    for (const [g, x] of Object.entries(R1.groups)) out.push(`${g.padEnd(9)} ${String(x.n).padStart(2)}  ${f(x.mean)}  ${f(x.median)}  ${f(x.sd)}  ${f(x.min)}  ${f(x.max)}  ${String(x.belowReflex).padStart(2)}                ${String(x.failed).padStart(2)}          ${x.alive.toFixed(1)}   ${x.fed.toFixed(3)}   ${x.caught.toFixed(3)}`);
    out.push(`F1 (FISH+mem against FISH, the same draw): ${R1.F1.above} above, ${R1.F1.below} below, ${R1.F1.ties} equal; exact two-sided p ${R1.F1.p.toExponential(3)}`, `  ${R1.F1.word}`);
    out.push(`F2 (FISH+mem against FLY+mem): FISH's ranks sum to ${R1.F2.sumA} (the middle is ${R1.F2.n * (R1.F2.n + R1.F2.m + 1) / 2}), ties ${R1.F2.ties}; exact two-sided p ${R1.F2.p.toExponential(3)}`, `  ${R1.F2.word}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if ((cmd === "read" || cmd === "recheck" || cmd === "floors") && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "job" && rest.length === 3 && ["FISH", "FLY"].includes(rest[0]) && ["mem", "none"].includes(rest[1]) && DRAWS.includes(n(rest[2])) && JOBS.some(([a, m]) => a === rest[0] && m === (rest[1] === "mem"))) return { cmd, arm: rest[0], mem: rest[1] === "mem", s: n(rest[2]) };
    return null;
}
