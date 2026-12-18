// WebGLEngine/tools/ship/pinball7.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// PINBALL ROUND 7 (brain/PINBALL7_WIP.md): can a brain play round 4's table from a picture of it instead of the ball's coordinates? IMG brains,
// FlightPolicy 400 -> 16 -> 16 -> 3, trained by trainDockES with round 2's recipe (battery 740000) on PinballEnvImg (brain/pinball/pinballImage.mjs:
// two 10 x 20 pictures, round 5's "time" return, the plunger at 0.5). Eight brains, brain 1 twice; the champion by validation (840001 to 840100).
// The baseline, committed before any training: TIME (round 5's champion, brain 1, from its committed records), SCRIPTED and NONE on the audit
// balls 970001 to 970600.
//   Q1: seconds of play, IMG against SCRIPTED; Q2: IMG against TIME. Exact sign tests paired by ball, ties counted against the claim, alpha 0.01
//   each, no correction across them. The command is tools/ship/takePinball7.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { trainDockES, FlightPolicy } from "../../brain/rl/dockPolicy.js";
import { PinballEnvImg, OBS_DIM_IMG, STRENGTH } from "../../brain/pinball/pinballImage.mjs";
import { playBall3 } from "../../brain/pinball/pinballTable3.mjs";
import { scripted, none } from "../../brain/pinball/pinballPlayers.mjs";
import { signTest } from "./voxelHome.mjs";
import * as P2 from "./pinball2.mjs";
import * as P5 from "./pinball5.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const BASELINE = "brain/pinball7Baseline.json", RESULTS = "brain/pinball7Round.jsonl", IMAGE_FILE = "brain/pinball/pinballImage.mjs";
export const PRIOR = P5.RESULTS, PRIOR_SHA = "ebfc69d5e1325c7aa5473ac946cf5dd5e187d03ce5e09247e59348667ef9e13a";
export const BRAIN_SEEDS = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8]), RECIPE = Object.freeze({ ...P2.RECIPE, batteryBase: 740000 });
export const VALID = Object.freeze(Array.from({ length: 100 }, (_, k) => 840001 + k)), AUDIT = Object.freeze(Array.from({ length: 600 }, (_, k) => 970001 + k));
export const ALPHA = 0.01, NO_CORRECTION = "two tests at alpha 0.01 each, no correction across them", BASE_PLAYERS = Object.freeze(["TIME", "SCRIPTED", "NONE"]);
export { STRENGTH };
export const WORDS = Object.freeze({
    Q1: Object.freeze(["THE BRAIN THAT SEES THE TABLE KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT", "THE BRAIN THAT SEES THE TABLE KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT", "THE BRAIN THAT SEES THE TABLE CANNOT BE TOLD APART FROM THE SCRIPT ON TIME"]),
    Q2: Object.freeze(["SEEING THE TABLE KEEPS THE BALL ALIVE LONGER THAN BEING TOLD THE BALL'S POSITION", "SEEING THE TABLE KEEPS THE BALL ALIVE SHORTER THAN BEING TOLD THE BALL'S POSITION",
        "SEEING THE TABLE CANNOT BE TOLD APART FROM BEING TOLD THE BALL'S POSITION ON TIME"]),
});
const J = JSON.stringify;
/** Round 4's table and round 5's environment (P5.simHash) with this round's picture. */
export const simHash = (read = (f) => fs.readFileSync(path.join(ENG, f))) => createHash("sha256").update(P5.simHash(read)).update(read(IMAGE_FILE)).digest("hex");
export const hashWeights = P2.hashWeights;
export const makeEnv = (o = {}) => new PinballEnvImg(o);

/** Round 5's TIME champion from its committed records, or null if it is not brain 1. */
export function timeBrainOf(lines5) { const ch = P5.champion(lines5.filter((r) => r.kind === "brain"), "TIME"); return ch && ch.seed === 1 ? { seed: 1, weights: ch.weights, weightsHash: ch.weightsHash } : null; }
/** One ball played by an IMG brain. */
export function brainBall(params, seed) {
    const p = new FlightPolicy({ hidden: RECIPE.hidden, obsDim: OBS_DIM_IMG, actDim: 3 }); p.setParams(Float32Array.from(params));
    const env = makeEnv({ maxSteps: RECIPE.maxSteps }); let obs = env.reset(seed), r = null;
    for (let t = 0; t < env.maxSteps; t++) { r = env.step(p.act(obs)); obs = r.obs; if (r.done) break; }
    return { s: seed, seconds: Number(r.info.seconds.toFixed(6)), points: r.info.points, end: r.info.end, launches: r.info.launches, strength: env.firstStrength, ret: env.ret };
}
/** The baseline: round 5's TIME brain, SCRIPTED and NONE on every audit ball, the plunger at 0.5. */
export function baseline(time) {
    const play = (ctl) => AUDIT.map((s) => { const b = playBall3(s, STRENGTH, ctl); return { s, seconds: b.seconds, points: b.points, end: b.end, launches: b.launches }; });
    const T = AUDIT.map((s) => { const { ret, ...b } = P5.brainBall(time.weights, s, "TIME"); return b; });
    return { kind: "baseline", simHash: simHash(), strength: STRENGTH, prior: PRIOR, priorSha: PRIOR_SHA, timeHash: time.weightsHash, audit: [AUDIT[0], AUDIT.at(-1)], players: { TIME: T, SCRIPTED: play(scripted), NONE: play(none) } };
}
/** One IMG brain, trained from its trainer seed, then played on the validation balls. */
export function trainBrain(seed, recipe = RECIPE) {
    const out = trainDockES({ ...recipe, envFactory: makeEnv, seed, obsDim: OBS_DIM_IMG, actDim: 3 }), w = Array.from(out.params);
    const valid = VALID.map((s) => brainBall(w, s)), validReturn = valid.reduce((a, b) => a + b.ret, 0) / valid.length;
    return { kind: "brain", seed, recipe, simHash: simHash(), weights: w, weightsHash: hashWeights(w), history: out.history, validReturn, valid: valid.map(({ s, seconds, points }) => ({ s, seconds, points })) };
}
/** The champion: the highest mean validation return, a tie to the lower seed. */
export function champion(brains) { let best = null; for (const b of [...brains].sort((x, y) => x.seed - y.seed)) if (!best || b.validReturn > best.validReturn) best = b; return best; }
export function auditOf(brain) { return { kind: "audit", seed: brain.seed, weightsHash: brain.weightsHash, balls: AUDIT.map((s) => brainBall(brain.weights, s)).map(({ ret, ...b }) => b) }; }

/** [] when the records are whole. time: round 5's TIME champion from the committed file (null if not). */
export function checkRecords(lines, base, time, hash = simHash()) {
    const bad = [], brains = lines.filter((r) => r && r.kind === "brain");
    if (!time) bad.push("round 5's records are not the committed file, or its TIME champion is not brain 1");
    if (!base || base.kind !== "baseline" || base.simHash !== hash || base.strength !== STRENGTH || base.priorSha !== PRIOR_SHA || !time || base.timeHash !== time.weightsHash ||
        !base.players || !BASE_PLAYERS.every((p) => Array.isArray(base.players[p]) && J(base.players[p].map((b) => b.s)) === J(AUDIT))) bad.push("the baseline is not round 5's TIME brain, SCRIPTED and NONE on every audit ball, on this table and picture, at 0.5");
    else if (!base.players.TIME.every((b) => b.strength === STRENGTH)) bad.push("a baseline TIME ball was not launched at 0.5");
    for (const r of lines) if (!r || !["brain", "recheck", "audit"].includes(r.kind)) bad.push("a record of no registered kind");
    for (const s of BRAIN_SEEDS) { const c = brains.filter((b) => b.seed === s).length; if (c !== 1) bad.push(`IMG brain ${s} is there ${c} times (once is registered)`); }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = brains.find((b) => b.seed === BRAIN_SEEDS[0]);
    if (re.length !== 1 || !first || re[0].weightsHash !== first.weightsHash || re[0].validReturn !== first.validReturn) bad.push(`IMG brain ${BRAIN_SEEDS[0]} trained a second time is not there once, the same`);
    const au = lines.filter((r) => r && r.kind === "audit"), ch = brains.length === BRAIN_SEEDS.length ? champion(brains) : null;
    if (au.length !== 1 || !ch || au[0].seed !== ch.seed || au[0].weightsHash !== ch.weightsHash) bad.push("the audit was not played once by the champion the records choose");
    else if (!Array.isArray(au[0].balls) || J(au[0].balls.map((b) => b.s)) !== J(AUDIT)) bad.push("the champion did not play every audit ball once");
    else if (!au[0].balls.every((b) => b.strength === STRENGTH)) bad.push(`an audit ball was not launched at ${STRENGTH}`);
    for (const b of brains) {
        const id = `IMG brain ${b.seed}`;
        if (!BRAIN_SEEDS.includes(b.seed)) { bad.push(`${id} is not a registered brain`); continue; }
        if (J(b.recipe) !== J(RECIPE)) bad.push(`${id} was trained with another recipe`);
        if (b.simHash !== hash) bad.push(`${id} was not trained on round 4's table with this round's picture`);
        if (!Array.isArray(b.weights) || b.weights.length !== new FlightPolicy({ hidden: RECIPE.hidden, obsDim: OBS_DIM_IMG, actDim: 3 }).getParams().length || hashWeights(b.weights) !== b.weightsHash) bad.push(`${id}'s weights are not a 400-input network's, or do not match their hash`);
        if (!Array.isArray(b.valid) || J(b.valid.map((v) => v.s)) !== J(VALID) || !Number.isFinite(b.validReturn)) bad.push(`${id} was not played on the validation balls`);
    }
    return bad;
}

const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b); return { n, mean: v.reduce((a, b) => a + b, 0) / n, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2 }; };
const word = (W, t) => W[t.p <= ALPHA && t.above > t.below ? 0 : t.p <= ALPHA && t.below > t.above ? 1 : 2];
const vs = (a, b, key) => signTest(a.map((x, i) => x[key] - b[i][key]), 0);
/** See the header. A failed check leaves the tests null. */
export function reading(lines, base, time, hash) {
    const checks = checkRecords(lines, base, time, hash); if (checks.length) return { checks, tests: null };
    const brains = lines.filter((r) => r.kind === "brain"), I = lines.find((r) => r.kind === "audit").balls, { TIME: T, SCRIPTED: S, NONE: N } = base.players;
    const q1 = vs(I, S, "seconds"), q2 = vs(I, T, "seconds");
    const desc = Object.fromEntries(Object.entries({ IMG: I, TIME: T, SCRIPTED: S, NONE: N }).map(([g, v]) => [g, { seconds: stats(v.map((b) => b.seconds)), points: stats(v.map((b) => b.points)), alive: v.filter((b) => b.end === "time").length }]));
    return { checks, champ: champion(brains).seed, valid: BRAIN_SEEDS.map((s) => brains.find((b) => b.seed === s).validReturn), desc,
        tests: { Q1: { ...q1, word: word(WORDS.Q1, q1) }, Q2: { ...q2, word: word(WORDS.Q2, q2) } }, described: { vsNone: vs(I, N, "seconds"), points: vs(I, S, "points") } };
}
export function readingLines(R) {
    const out = [], f2 = (x) => x.toFixed(2), e = (x) => x.toExponential(3), t3 = (t) => `${t.above} above, ${t.below} below, ${t.ties} equal`;
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: 8 IMG brains once with the recipe on round 4's table and the picture, brain 1 the same twice, the champion the one the records choose, the baseline round 5's TIME brain 1, SCRIPTED and NONE, every audit ball once for every player, every launch at 0.5");
    out.push(`IMG validation mean return by brain: ${R.valid.map((v, i) => `${BRAIN_SEEDS[i]} ${f2(v)}`).join(", ")}; the champion is brain ${R.champ}`);
    out.push("player     mean s  median s  mean pts  median pts  alive at 60 s");
    for (const [g, d] of Object.entries(R.desc)) out.push(`${g.padEnd(9)}  ${f2(d.seconds.mean).padStart(6)}  ${f2(d.seconds.median).padStart(8)}  ${d.points.mean.toFixed(0).padStart(8)}  ${String(d.points.median).padStart(10)}  ${String(d.alive).padStart(13)}`);
    const a = R.tests.Q1, b = R.tests.Q2;
    out.push(`Q1 (seconds of play, IMG against SCRIPTED, the same ball): ${t3(a)}; exact two-sided p ${e(a.p)}`, `  ${a.word}`);
    out.push(`Q2 (seconds of play, IMG against TIME, the same ball): ${t3(b)}; exact two-sided p ${e(b.p)}`, `  ${b.word}`);
    out.push(`  (${NO_CORRECTION})`);
    out.push(`described: on seconds, IMG against NONE ${t3(R.described.vsNone)}; on points, IMG against SCRIPTED ${t3(R.described.points)}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv;
    if (["baseline", "read", "recheck", "audit"].includes(cmd) && rest.length === 0) return { cmd };
    if (cmd === "brain" && rest.length === 1 && BRAIN_SEEDS.includes(Number(rest[0])) && String(Number(rest[0])) === rest[0]) return { cmd, seed: Number(rest[0]) };
    if (cmd === "run" && (rest.length === 0 || (rest.length === 2 && rest[0] === "--jobs" && /^[1-9]$/.test(rest[1])))) return { cmd, jobs: rest.length === 2 ? Number(rest[1]) : 4 };
    return null;
}
