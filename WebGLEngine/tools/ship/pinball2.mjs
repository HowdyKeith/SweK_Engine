// WebGLEngine/tools/ship/pinball2.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE LIBRARY OF PINBALL ROUND 2 (brain/PINBALL2_WIP.md, registered before this file existed): round 1's library (tools/ship/pinball.mjs) on the
// table with the shooter-lane loophole closed (brain/pinball/pinballTable2.mjs: a fall-back relaunched at full strength, seconds alive counted on
// the playfield only). The command is tools/ship/takePinball2.mjs; the gate tools/ship/pinball2-selfcheck.mjs. Fresh validation, audit and battery balls.
//
//   * SCRIPTED, the bar: a flipper is held while the ball is within its reach and falling; the plunger at 0.5. Recorded on the audit
//     balls BEFORE any training (brain/pinball2Baseline.json, written by `takePinball2.mjs baseline`), with NONE and RANDOM as floors;
//   * BRAIN: FlightPolicy (brain/rl/dockPolicy.js, 6 -> 16 -> 16 -> 3) trained by trainDockES on PinballEnv2 with RECIPE; eight brains,
//     trainer seeds 1 to 8; the champion is the best mean return on the validation balls; it flies the audit balls once;
//   * Q1 seconds alive and Q2 points, CHAMPION against SCRIPTED, exact two-sided sign test paired by ball, alpha 0.01 each, a tie against
//     the claim, no correction across the two.
"use strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { TIME_LIMIT, SUB, ACT_EVERY } from "../../brain/pinball/pinballSim.mjs";
import { PinballEnv2, playBall2, LANE_GRACE } from "../../brain/pinball/pinballTable2.mjs";
import { scripted, none, randomPlayer, SCRIPT_STRENGTH, REACH_MARGIN, REACH_ABOVE, FALLING, RANDOM_SEED } from "../../brain/pinball/pinballPlayers.mjs";
import { FlightPolicy, trainDockES } from "../../brain/rl/dockPolicy.js";
import { signTest } from "./voxelHome.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const SIM_FILE = "brain/pinball/pinballSim.mjs", TABLE_FILE = "brain/pinball/pinballTable2.mjs", PLAYERS_FILE = "brain/pinball/pinballPlayers.mjs", BASELINE = "brain/pinball2Baseline.json", RESULTS = "brain/pinball2Round.jsonl";
export const RECIPE = Object.freeze({ iters: 100, pop: 48, sigma: 0.1, lr: 0.05, trainEps: 8, freshEpisodes: true, batteryEps: 24, batteryBase: 710000, hidden: [16, 16], maxSteps: (TIME_LIMIT + LANE_GRACE) * SUB / ACT_EVERY });
export const BRAIN_SEEDS = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8]);
export const VALID = Object.freeze(Array.from({ length: 100 }, (_, k) => 810001 + k)), AUDIT = Object.freeze(Array.from({ length: 200 }, (_, k) => 910001 + k));
export { scripted, none, randomPlayer, SCRIPT_STRENGTH, REACH_MARGIN, REACH_ABOVE, FALLING, RANDOM_SEED };
export const ALPHA = 0.01;
export const WORDS = Object.freeze({
    Q1: Object.freeze(["THE TRAINED BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT", "THE TRAINED BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT", "THE TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME"]),
    Q2: Object.freeze(["THE TRAINED BRAIN SCORES MORE THAN THE SCRIPT", "THE TRAINED BRAIN SCORES LESS THAN THE SCRIPT", "THE TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON POINTS"]),
});
export const NO_CORRECTION = "two tests at alpha 0.01 each, no correction across them";
const J = JSON.stringify;

/** Round 1's sim, the new table and the hand-written players, hashed together: the baseline is recorded on one, and every brain must be trained on the same. */
export const simHash = (read = (f) => fs.readFileSync(path.join(ENG, f))) => createHash("sha256").update(read(SIM_FILE)).update(read(TABLE_FILE)).update(read(PLAYERS_FILE)).digest("hex");
export const hashWeights = (w) => createHash("sha256").update(Buffer.from(Float32Array.from(w).buffer)).digest("hex");

/** The baseline record: SCRIPTED, NONE and RANDOM on every audit ball. */
export function baseline() {
    const play = (name, mk) => AUDIT.map((s) => ({ s, ...playBall2(s, SCRIPT_STRENGTH, mk(s)) }));
    return { kind: "baseline", simHash: simHash(), strength: SCRIPT_STRENGTH, audit: [AUDIT[0], AUDIT.at(-1)], players: { SCRIPTED: play("SCRIPTED", () => scripted), NONE: play("NONE", () => none), RANDOM: play("RANDOM", randomPlayer) } };
}

export const makeEnv = (o = {}) => new PinballEnv2(o);
/** One ball flown by a trained brain on the very environment it was trained on. */
export function brainBall(params, seed) {
    const p = new FlightPolicy({ hidden: RECIPE.hidden, obsDim: 6, actDim: 3 }); p.setParams(Float32Array.from(params));
    const env = makeEnv({ maxSteps: RECIPE.maxSteps }); let obs = env.reset(seed), r = null, strength = null;
    for (let t = 0; t < env.maxSteps; t++) { const a = p.act(obs); if (strength === null) strength = (Math.max(-1, Math.min(1, a[2])) + 1) / 2; r = env.step(a); obs = r.obs; if (r.done) break; }
    return { s: seed, seconds: Number(r.info.seconds.toFixed(6)), points: r.info.points, end: r.info.end, launches: r.info.launches, strength, ret: env.ret };
}

/** One brain: trained with RECIPE from its trainer seed, then flown on the validation balls. */
export function trainBrain(seed) {
    const out = trainDockES({ ...RECIPE, envFactory: makeEnv, seed, obsDim: 6, actDim: 3 }), w = Array.from(out.params);
    const valid = VALID.map((s) => brainBall(w, s)), validReturn = valid.reduce((a, b) => a + b.ret, 0) / valid.length;
    return { kind: "brain", seed, recipe: RECIPE, simHash: simHash(), weights: w, weightsHash: hashWeights(w), history: out.history, validReturn, valid: valid.map(({ s, seconds, points }) => ({ s, seconds, points })) };
}
/** The champion: the highest mean validation return, a tie to the lower seed. */
export function champion(brains) { let best = null; for (const b of [...brains].sort((x, y) => x.seed - y.seed)) if (!best || b.validReturn > best.validReturn) best = b; return best; }
export function auditOf(brain) { return { kind: "audit", seed: brain.seed, weightsHash: brain.weightsHash, balls: AUDIT.map((s) => brainBall(brain.weights, s)).map(({ s, seconds, points, end, launches, strength }) => ({ s, seconds, points, end, launches, strength })) }; }

/** [] when the records are whole: every brain once with the recipe and the sim's hash, the recheck the same, the champion's choice the one the
 *  records give, every audit ball once, and the baseline recorded on the same sim. */
export function checkRecords(lines, base) {
    const bad = [], brains = lines.filter((r) => r && r.kind === "brain");
    for (const s of BRAIN_SEEDS) { const c = brains.filter((b) => b.seed === s).length; if (c !== 1) bad.push(`brain ${s} is there ${c} times (once is registered)`); }
    for (const b of brains) { if (!BRAIN_SEEDS.includes(b.seed)) bad.push(`brain ${b.seed} is not a registered brain`); if (J(b.recipe) !== J(RECIPE)) bad.push(`brain ${b.seed} was trained with another recipe`);
        if (!Array.isArray(b.weights) || hashWeights(b.weights) !== b.weightsHash) bad.push(`brain ${b.seed}'s weights do not match their hash`);
        if (!Array.isArray(b.valid) || J(b.valid.map((v) => v.s)) !== J(VALID)) bad.push(`brain ${b.seed} was not flown on the validation balls`); }
    const sims = new Set([...brains.map((b) => b.simHash), base && base.simHash]); if (sims.size !== 1 || !base) bad.push("the brains and the baseline were not run on one sim");
    const re = lines.filter((r) => r && r.kind === "recheck"), first = brains.find((b) => b.seed === BRAIN_SEEDS[0]);
    if (re.length !== 1 || !first || re[0].weightsHash !== first.weightsHash || re[0].validReturn !== first.validReturn) bad.push(`brain ${BRAIN_SEEDS[0]} trained a second time is not there once, the same`);
    const au = lines.filter((r) => r && r.kind === "audit"), champ = brains.length === BRAIN_SEEDS.length ? champion(brains) : null;
    if (au.length !== 1 || !champ || au[0].seed !== champ.seed || au[0].weightsHash !== champ.weightsHash) bad.push("the audit was not flown once by the champion the records choose");
    else if (J(au[0].balls.map((b) => b.s)) !== J(AUDIT)) bad.push("the champion did not fly every audit ball once");
    if (!base || !base.players || !["SCRIPTED", "NONE", "RANDOM"].every((p) => Array.isArray(base.players[p]) && J(base.players[p].map((b) => b.s)) === J(AUDIT))) bad.push("the baseline does not hold every audit ball once for each player");
    return bad;
}

const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b); return { n, mean: v.reduce((a, b) => a + b, 0) / n, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2 }; };
const pick = (w, more, less) => w[more ? 0 : less ? 1 : 2];
/** See the header. A failed check leaves the tests null. */
export function reading(lines, base) {
    const checks = checkRecords(lines, base); if (checks.length) return { checks, tests: null };
    const brains = lines.filter((r) => r.kind === "brain").sort((a, b) => a.seed - b.seed), champ = champion(brains), au = lines.find((r) => r.kind === "audit").balls, sc = base.players.SCRIPTED;
    const test = (key, W) => { const t = signTest(au.map((b, i) => b[key] - sc[i][key]), 0); return { ...t, word: pick(W, t.p <= ALPHA && t.above > t.below, t.p <= ALPHA && t.below > t.above) }; };
    const groups = { CHAMPION: au, SCRIPTED: sc, NONE: base.players.NONE, RANDOM: base.players.RANDOM };
    const desc = Object.fromEntries(Object.entries(groups).map(([g, v]) => [g, { seconds: stats(v.map((b) => b.seconds)), points: stats(v.map((b) => b.points)), alive: v.filter((b) => b.end === "time").length, zeroAtLimit: v.filter((b) => b.end === "time" && b.points === 0).length, launches: v.reduce((a, b) => a + b.launches, 0) / v.length }]));
    return { checks, champ: champ.seed, strength: au[0].strength, valid: brains.map((b) => [b.seed, b.validReturn]), desc, tests: { Q1: test("seconds", WORDS.Q1), Q2: test("points", WORDS.Q2) } };
}
export function readingLines(R) {
    const out = [], f2 = (x) => x.toFixed(2), e = (x) => x.toExponential(3);
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: 8 brains once each with the recipe on the baseline's sim, brain 1 the same twice, the champion the records choose, every audit ball once for every player");
    out.push(`validation mean return by brain: ${R.valid.map(([s, v]) => `${s} ${f2(v)}`).join(", ")}; the champion is brain ${R.champ}, its plunger ${R.strength.toFixed(3)}`);
    out.push("player     mean s  median s  mean pts  median pts  alive at 60 s");
    for (const [g, d] of Object.entries(R.desc)) out.push(`${g.padEnd(9)}  ${f2(d.seconds.mean).padStart(6)}  ${f2(d.seconds.median).padStart(8)}  ${d.points.mean.toFixed(0).padStart(8)}  ${String(d.points.median).padStart(10)}  ${String(d.alive).padStart(13)}`);
    for (const [q, name, key] of [["Q1", "seconds alive", "Q1"], ["Q2", "points", "Q2"]]) { const t = R.tests[key];
        out.push(`${q} (${name}, CHAMPION against SCRIPTED, the same ball): ${t.above} above, ${t.below} below, ${t.ties} equal; exact two-sided p ${e(t.p)}`); out.push(`  ${t.word}`); }
    out.push(`  (${NO_CORRECTION})`);
    out.push(`described: balls at the limit with 0 points ${Object.entries(R.desc).map(([g, d]) => `${g} ${d.zeroAtLimit}`).join(", ")}; mean launches a ball ${Object.entries(R.desc).map(([g, d]) => `${g} ${d.launches.toFixed(3)}`).join(", ")}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    if (argv[0] === "baseline" && argv.length === 1) return { cmd: "baseline" };
    if (argv[0] === "read" && argv.length === 1) return { cmd: "read" };
    if (argv[0] === "recheck" && argv.length === 1) return { cmd: "recheck" };
    if (argv[0] === "audit" && argv.length === 1) return { cmd: "audit" };
    if (argv[0] === "brain" && argv.length === 2 && BRAIN_SEEDS.includes(Number(argv[1])) && String(Number(argv[1])) === argv[1]) return { cmd: "brain", seed: Number(argv[1]) };
    if (argv[0] === "run" && (argv.length === 1 || (argv.length === 3 && argv[1] === "--jobs" && /^[1-9]$/.test(argv[2])))) return { cmd: "run", jobs: argv.length === 3 ? Number(argv[2]) : 4 };
    return null;
}
