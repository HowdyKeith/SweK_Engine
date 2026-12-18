// WebGLEngine/tools/ship/pinball5.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE LIBRARY OF PINBALL ROUND 5 (brain/PINBALL5_WIP.md, registered before this file existed): can a brain trained for time alone keep the ball alive longer than the script?
// Round 4's table (brain/pinball/pinballTable3.mjs), unchanged; THE PLUNGER IS FIXED AT SCRIPTED's 0.5 for every player and ball (a brain's third output is ignored).
//   * SCRIPTED, the bar, with NONE and RANDOM as floors, recorded on the audit balls BEFORE any training (brain/pinball5Baseline.json, `takePinball5.mjs baseline`);
//   * TIME: FlightPolicy 6 -> 16 -> 16 -> 3 trained by trainDockES with round 2's recipe (battery from 730000), return = seconds of play only; trainer seeds 1 to 8;
//   * MIX: the same with round 2's return, seconds of play + points / 500; trainer seeds 1 to 8;
//   * each group's champion: the best mean return of its own on validation balls 830001-830100; it plays audit balls 950001-950600 once.
// Q1 seconds TIME against SCRIPTED; Q2 seconds TIME against MIX: exact two-sided sign test paired by ball, alpha 0.01 each, a tie against the claim, no correction.
// The command is tools/ship/takePinball5.mjs; the gate tools/ship/pinball5-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { PinballSim3, PinballEnv3, playBall3 } from "../../brain/pinball/pinballTable3.mjs";
import { scripted, none, randomPlayer, SCRIPT_STRENGTH } from "../../brain/pinball/pinballPlayers.mjs";
import { FlightPolicy, trainDockES } from "../../brain/rl/dockPolicy.js";
import * as P2 from "./pinball2.mjs";
import * as P4 from "./pinball4.mjs";
import { signTest } from "./voxelHome.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const BASELINE = "brain/pinball5Baseline.json", RESULTS = "brain/pinball5Round.jsonl";
export const GROUPS = Object.freeze(["TIME", "MIX"]), BRAIN_SEEDS = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8]);
export const RECIPE = Object.freeze({ ...P2.RECIPE, batteryBase: 730000 });
export const VALID = Object.freeze(Array.from({ length: 100 }, (_, k) => 830001 + k)), AUDIT = Object.freeze(Array.from({ length: 600 }, (_, k) => 950001 + k));
export const STRENGTH = SCRIPT_STRENGTH, ALPHA = 0.01, NO_CORRECTION = "two tests at alpha 0.01 each, no correction across them";
export const WORDS = Object.freeze({
    Q1: Object.freeze(["THE TIME-TRAINED BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT", "THE TIME-TRAINED BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT", "THE TIME-TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME"]),
    Q2: Object.freeze(["TRAINING FOR TIME ALONE KEEPS THE BALL ALIVE LONGER THAN TRAINING FOR TIME AND POINTS", "TRAINING FOR TIME ALONE KEEPS THE BALL ALIVE SHORTER THAN TRAINING FOR TIME AND POINTS",
        "TRAINING FOR TIME ALONE CANNOT BE TOLD APART FROM TRAINING FOR TIME AND POINTS ON TIME"]),
});
const J = JSON.stringify;

/** Round 4's hash (round 1's sim, round 2's and round 4's tables, the players): the baseline and every brain are bound to it. */
export const simHash = P4.simHash;
export const hashWeights = P2.hashWeights;

/** Round 4's table with the plunger fixed at 0.5. reward "time": a tick's seconds of play; "mix": plus its points / 500 (round 2's). */
export class PinballEnv5 {
    constructor(opts = {}) {
        if (opts.reward !== "time" && opts.reward !== "mix") throw new Error(`pinball5.PinballEnv5: the reward is "time" or "mix" (got ${opts.reward})`);
        this.reward = opts.reward; this.inner = new PinballEnv3(opts); this.maxSteps = this.inner.maxSteps; this.obsDim = this.inner.obsDim; this.actDim = this.inner.actDim; this.sim = null; this.ret = 0;
    }
    reset(seed) { this.seed = seed; this.sim = null; this.ret = 0; return this.inner.reset(seed); }
    step(a) {
        if (!this.sim) { this.sim = new PinballSim3({ seed: this.seed, strength: STRENGTH, timeLimit: this.inner.playLimit }); this.firstStrength = this.sim.strength; }
        const s = this.sim, p0 = s.play, p = s.tick(a[0] > 0, a[1] > 0), reward = (s.play - p0) + (this.reward === "mix" ? p / 500 : 0);
        this.ret += reward;
        return { obs: s.observe(), reward, done: s.done, info: { docked: false, dist: -this.ret, crashed: false, seconds: s.play, points: s.points, end: s.end, launches: s.launches } };
    }
}
export const rewardOf = (group) => { if (!GROUPS.includes(group)) throw new Error(`pinball5: no group ${group}`); return group === "TIME" ? "time" : "mix"; };
export const makeEnv = (group) => { const reward = rewardOf(group); return (o = {}) => new PinballEnv5({ ...o, reward }); };

/** One ball played by a brain on its group's environment. */
export function brainBall(params, seed, group) {
    const p = new FlightPolicy({ hidden: RECIPE.hidden, obsDim: 6, actDim: 3 }); p.setParams(Float32Array.from(params));
    const env = makeEnv(group)({ maxSteps: RECIPE.maxSteps }); let obs = env.reset(seed), r = null;
    for (let t = 0; t < env.maxSteps; t++) { r = env.step(p.act(obs)); obs = r.obs; if (r.done) break; }
    return { s: seed, seconds: Number(r.info.seconds.toFixed(6)), points: r.info.points, end: r.info.end, launches: r.info.launches, strength: env.firstStrength, ret: env.ret };
}
/** The baseline: SCRIPTED, NONE and RANDOM on every audit ball, the plunger at 0.5. */
export function baseline() {
    const play = (mk) => AUDIT.map((s) => { const b = playBall3(s, STRENGTH, mk(s)); return { s, seconds: b.seconds, points: b.points, end: b.end, launches: b.launches }; });
    return { kind: "baseline", simHash: simHash(), strength: STRENGTH, audit: [AUDIT[0], AUDIT.at(-1)], players: { SCRIPTED: play(() => scripted), NONE: play(() => none), RANDOM: play(randomPlayer) } };
}
/** One brain of a group, trained from its trainer seed, then played on the validation balls. */
export function trainBrain(group, seed, recipe = RECIPE) {
    const out = trainDockES({ ...recipe, envFactory: makeEnv(group), seed, obsDim: 6, actDim: 3 }), w = Array.from(out.params);
    const valid = VALID.map((s) => brainBall(w, s, group)), validReturn = valid.reduce((a, b) => a + b.ret, 0) / valid.length;
    return { kind: "brain", group, seed, reward: rewardOf(group), recipe, simHash: simHash(), weights: w, weightsHash: hashWeights(w), history: out.history, validReturn, valid: valid.map(({ s, seconds, points }) => ({ s, seconds, points })) };
}
/** A group's champion: the highest mean validation return, a tie to the lower seed. */
export function champion(brains, group) { let best = null; for (const b of brains.filter((x) => x.group === group).sort((x, y) => x.seed - y.seed)) if (!best || b.validReturn > best.validReturn) best = b; return best; }
export function auditOf(brain) { return { kind: "audit", group: brain.group, seed: brain.seed, weightsHash: brain.weightsHash, balls: AUDIT.map((s) => brainBall(brain.weights, s, brain.group)).map(({ ret, ...b }) => b) }; }

/** [] when the records are whole. */
export function checkRecords(lines, base, hash = simHash()) {
    const bad = [], brains = lines.filter((r) => r && r.kind === "brain");
    if (!base || base.simHash !== hash || base.strength !== STRENGTH || !base.players || !["SCRIPTED", "NONE", "RANDOM"].every((p) => Array.isArray(base.players[p]) && J(base.players[p].map((b) => b.s)) === J(AUDIT))) bad.push("the baseline is not every audit ball once for each player on round 4's table at 0.5");
    for (const r of lines) if (!r || !["brain", "recheck", "audit"].includes(r.kind)) bad.push("a record of no registered kind");
    for (const g of GROUPS) {
        for (const s of BRAIN_SEEDS) { const c = brains.filter((b) => b.group === g && b.seed === s).length; if (c !== 1) bad.push(`${g} brain ${s} is there ${c} times (once is registered)`); }
        const re = lines.filter((r) => r && r.kind === "recheck" && r.group === g), first = brains.find((b) => b.group === g && b.seed === BRAIN_SEEDS[0]);
        if (re.length !== 1 || !first || re[0].weightsHash !== first.weightsHash || re[0].validReturn !== first.validReturn) bad.push(`${g} brain ${BRAIN_SEEDS[0]} trained a second time is not there once, the same`);
        const au = lines.filter((r) => r && r.kind === "audit" && r.group === g), ch = brains.filter((b) => b.group === g).length === BRAIN_SEEDS.length ? champion(brains, g) : null;
        if (au.length !== 1 || !ch || au[0].seed !== ch.seed || au[0].weightsHash !== ch.weightsHash) bad.push(`the ${g} audit was not played once by the champion the records choose`);
        else if (!Array.isArray(au[0].balls) || J(au[0].balls.map((b) => b.s)) !== J(AUDIT)) bad.push(`the ${g} champion did not play every audit ball once`);
        else if (!au[0].balls.every((b) => b.strength === STRENGTH)) bad.push(`a ${g} audit ball was not launched at ${STRENGTH}`);
    }
    for (const b of brains) {
        const id = `${b.group} brain ${b.seed}`;
        if (!GROUPS.includes(b.group) || !BRAIN_SEEDS.includes(b.seed)) { bad.push(`${id} is not a registered brain`); continue; }
        if (J(b.recipe) !== J(RECIPE) || b.reward !== rewardOf(b.group)) bad.push(`${id} was trained with another recipe or return`);
        if (b.simHash !== hash) bad.push(`${id} was not trained on round 4's table`);
        if (!Array.isArray(b.weights) || hashWeights(b.weights) !== b.weightsHash) bad.push(`${id}'s weights do not match their hash`);
        if (!Array.isArray(b.valid) || J(b.valid.map((v) => v.s)) !== J(VALID) || !Number.isFinite(b.validReturn)) bad.push(`${id} was not played on the validation balls`);
    }
    return bad;
}

const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b); return { n, mean: v.reduce((a, b) => a + b, 0) / n, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2 }; };
const word = (W, t) => W[t.p <= ALPHA && t.above > t.below ? 0 : t.p <= ALPHA && t.below > t.above ? 1 : 2];
const vs = (a, b, key) => signTest(a.map((x, i) => x[key] - b[i][key]), 0);
/** See the header. A failed check leaves the tests null. */
export function reading(lines, base, hash) {
    const checks = checkRecords(lines, base, hash); if (checks.length) return { checks, tests: null };
    const brains = lines.filter((r) => r.kind === "brain"), au = (g) => lines.find((r) => r.kind === "audit" && r.group === g).balls;
    const T = au("TIME"), M = au("MIX"), S = base.players.SCRIPTED;
    const q1 = vs(T, S, "seconds"), q2 = vs(T, M, "seconds");
    const groups = { TIME: T, MIX: M, SCRIPTED: S, NONE: base.players.NONE, RANDOM: base.players.RANDOM };
    const desc = Object.fromEntries(Object.entries(groups).map(([g, v]) => [g, { seconds: stats(v.map((b) => b.seconds)), points: stats(v.map((b) => b.points)), alive: v.filter((b) => b.end === "time").length, launches: v.reduce((a, b) => a + b.launches, 0) / v.length }]));
    return { checks, champs: Object.fromEntries(GROUPS.map((g) => [g, champion(brains, g).seed])), valid: Object.fromEntries(GROUPS.map((g) => [g, BRAIN_SEEDS.map((s) => brains.find((b) => b.group === g && b.seed === s).validReturn)])), desc,
        tests: { Q1: { ...q1, word: word(WORDS.Q1, q1) }, Q2: { ...q2, word: word(WORDS.Q2, q2) } },
        described: { timePoints: vs(T, S, "points"), mixPoints: vs(M, S, "points"), mixSeconds: vs(M, S, "seconds"), timeVsMixPoints: vs(T, M, "points") } };
}
export function readingLines(R) {
    const out = [], f2 = (x) => x.toFixed(2), e = (x) => x.toExponential(3), t3 = (t) => `${t.above} above, ${t.below} below, ${t.ties} equal`;
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: 8 brains of each group once with the recipe and its return on round 4's table, brain 1 of each the same twice, each champion the one the records choose, every audit ball once for every player, every launch at 0.5");
    for (const g of GROUPS) out.push(`${g} validation mean return by brain: ${R.valid[g].map((v, i) => `${BRAIN_SEEDS[i]} ${f2(v)}`).join(", ")}; the champion is brain ${R.champs[g]}`);
    out.push("player     mean s  median s  mean pts  median pts  alive at 60 s  mean launches");
    for (const [g, d] of Object.entries(R.desc)) out.push(`${g.padEnd(9)}  ${f2(d.seconds.mean).padStart(6)}  ${f2(d.seconds.median).padStart(8)}  ${d.points.mean.toFixed(0).padStart(8)}  ${String(d.points.median).padStart(10)}  ${String(d.alive).padStart(13)}  ${d.launches.toFixed(3).padStart(13)}`);
    const a = R.tests.Q1, b = R.tests.Q2;
    out.push(`Q1 (seconds of play, TIME against SCRIPTED, the same ball): ${t3(a)}; exact two-sided p ${e(a.p)}`, `  ${a.word}`);
    out.push(`Q2 (seconds of play, TIME against MIX, the same ball): ${t3(b)}; exact two-sided p ${e(b.p)}`, `  ${b.word}`);
    out.push(`  (${NO_CORRECTION})`);
    const d = R.described;
    out.push(`described: on points, TIME against SCRIPTED ${t3(d.timePoints)}; MIX against SCRIPTED ${t3(d.mixPoints)}; TIME against MIX ${t3(d.timeVsMixPoints)}; on seconds, MIX against SCRIPTED ${t3(d.mixSeconds)}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv;
    if (["baseline", "read"].includes(cmd) && rest.length === 0) return { cmd };
    if (["recheck", "audit"].includes(cmd) && rest.length === 1 && GROUPS.includes(rest[0])) return { cmd, group: rest[0] };
    if (cmd === "brain" && rest.length === 2 && GROUPS.includes(rest[0]) && BRAIN_SEEDS.includes(Number(rest[1])) && String(Number(rest[1])) === rest[1]) return { cmd, group: rest[0], seed: Number(rest[1]) };
    if (cmd === "run" && (rest.length === 0 || (rest.length === 2 && rest[0] === "--jobs" && /^[1-9]$/.test(rest[1])))) return { cmd, jobs: rest.length === 2 ? Number(rest[1]) : 4 };
    return null;
}
