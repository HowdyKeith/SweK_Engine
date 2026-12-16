// WebGLEngine/tools/ship/pinball3.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE LIBRARY OF PINBALL ROUND 3 (brain/PINBALL3_WIP.md, registered before this file existed): where do round 2's champion's points come from, its
// flipping or its launch? Nothing is trained. Round 2's table (brain/pinball/pinballTable2.mjs) and brain 7's weights (brain/pinball2Round.jsonl),
// unchanged. Four players on fresh balls 920001-920200, each one way of flipping and one plunger strength:
//   BB  brain 7's flipping and launch (round 2's champion, played as round 2's env plays it)   SS  SCRIPTED's flipping and launch (0.5)
//   BS  brain 7's flipping, SCRIPTED's launch                                                 SB  SCRIPTED's flipping, brain 7's launch
// Brain 7's launch is the plunger its first action sets from the resting observation PinballEnv2.reset gives every ball: one fixed strength.
// Q1 points BS against SS; Q2 points SB against SS; exact two-sided sign test paired by ball, alpha 0.01 each, a tie against the claim, no
// correction across the two. The command is tools/ship/takePinball3.mjs; the gate tools/ship/pinball3-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PinballEnv2, PinballSim2, playBall2 } from "../../brain/pinball/pinballTable2.mjs";
import { scripted, SCRIPT_STRENGTH } from "../../brain/pinball/pinballPlayers.mjs";
import { FlightPolicy } from "../../brain/rl/dockPolicy.js";
import * as P2 from "./pinball2.mjs";
import { signTest } from "./voxelHome.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const RESULTS = "brain/pinball3Round.jsonl", ROUND2 = P2.RESULTS, CHAMP_SEED = 7;
export const BALLS = Object.freeze(Array.from({ length: 200 }, (_, k) => 920001 + k));
export const PLAYERS = Object.freeze(["BB", "SS", "BS", "SB"]);
export const ALPHA = 0.01, NO_CORRECTION = "two tests at alpha 0.01 each, no correction across them";
export const WORDS = Object.freeze({
    Q1: Object.freeze(["THE BRAIN'S FLIPPING SCORES MORE THAN THE SCRIPT'S", "THE BRAIN'S FLIPPING SCORES LESS THAN THE SCRIPT'S", "THE BRAIN'S FLIPPING CANNOT BE TOLD APART FROM THE SCRIPT'S ON POINTS"]),
    Q2: Object.freeze(["THE BRAIN'S LAUNCH SCORES MORE THAN THE SCRIPT'S", "THE BRAIN'S LAUNCH SCORES LESS THAN THE SCRIPT'S", "THE BRAIN'S LAUNCH CANNOT BE TOLD APART FROM THE SCRIPT'S ON POINTS"]),
});
const J = JSON.stringify;
const clamp01 = (a) => (Math.max(-1, Math.min(1, a ?? 0)) + 1) / 2;

/** Brain 7's record from round 2's results file (read for its weights only; round 2's verdict is already in). */
export function champOf(lines2 = fs.readFileSync(path.join(ENG, ROUND2), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l))) {
    const c = lines2.find((r) => r.kind === "brain" && r.seed === CHAMP_SEED); if (!c) throw new Error(`pinball3: brain ${CHAMP_SEED} is not in ${ROUND2}`); return c;
}
export const policyOf = (weights) => { const p = new FlightPolicy({ hidden: P2.RECIPE.hidden, obsDim: 6, actDim: 3 }); p.setParams(Float32Array.from(weights)); return p; };
/** The plunger a brain sets: its first action, taken from the resting observation every ball starts from. */
export function brainStrength(weights) { return clamp01(policyOf(weights).act(new PinballEnv2().reset(BALLS[0]))[2]); }

/** One ball: flip "B" (the brain, acting as PinballEnv2 lets it: its first action from the resting observation, then from what the sim shows) or
 *  "S" (SCRIPTED), with the plunger at `strength`. Returns { s, seconds (of play, to 6 places), points, end, launches }. */
export function playMix(seed, flip, strength, weights) {
    if (flip === "S") return { s: seed, ...playBall2(seed, strength, scripted) };
    if (flip !== "B") throw new Error(`pinball3.playMix: no flipping ${flip}`);
    const p = policyOf(weights), sim = new PinballSim2({ seed, strength });
    let a = p.act(new PinballEnv2().reset(seed));
    while (!sim.done) { sim.tick(a[0] > 0, a[1] > 0); if (sim.done) break; a = p.act(sim.observe()); }
    return { s: seed, seconds: Number(sim.play.toFixed(6)), points: sim.points, end: sim.end, launches: sim.launches };
}
/** The strength and flipping each player uses. */
export function playersOf(weights) { const b = brainStrength(weights); return { BB: ["B", b], SS: ["S", SCRIPT_STRENGTH], BS: ["B", SCRIPT_STRENGTH], SB: ["S", b] }; }
/** The round: a header, then each player's 200 balls. */
export function runRound(champ = champOf()) {
    const pl = playersOf(champ.weights), out = [{ kind: "header", simHash: P2.simHash(), weightsHash: champ.weightsHash, brainStrength: pl.BB[1], scriptStrength: SCRIPT_STRENGTH }];
    for (const name of PLAYERS) { const [flip, strength] = pl[name]; out.push({ kind: "player", player: name, flip, strength, balls: BALLS.map((s) => playMix(s, flip, strength, champ.weights)) }); }
    return out;
}

/** [] when the records are whole: the header on round 2's table and weights, every ball once for every player with its registered flipping and strength. */
export function checkRecords(lines, champ, simHash = P2.simHash()) {
    const bad = [], hd = lines.filter((r) => r && r.kind === "header");
    if (hd.length !== 1) bad.push("the header is not there once");
    else { if (hd[0].simHash !== simHash) bad.push("the records were not played on round 2's table"); if (!champ || hd[0].weightsHash !== champ.weightsHash) bad.push("the brain is not round 2's brain 7");
        if (champ && hd[0].brainStrength !== brainStrength(champ.weights)) bad.push("the brain's launch is not the one its weights set"); if (hd[0].scriptStrength !== SCRIPT_STRENGTH) bad.push("the script's launch is not 0.5"); }
    const want = champ ? playersOf(champ.weights) : null;
    for (const name of PLAYERS) { const r = lines.filter((x) => x && x.kind === "player" && x.player === name);
        if (r.length !== 1) { bad.push(`${name} is there ${r.length} times (once is registered)`); continue; }
        if (want && (r[0].flip !== want[name][0] || r[0].strength !== want[name][1])) bad.push(`${name} is not its registered flipping and launch`);
        if (!Array.isArray(r[0].balls) || J(r[0].balls.map((b) => b.s)) !== J(BALLS)) bad.push(`${name} did not play every ball once`); }
    for (const r of lines) if (!r || !["header", "player"].includes(r.kind) || (r.kind === "player" && !PLAYERS.includes(r.player))) bad.push("a record of no registered kind");
    return bad;
}

const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b); return { n, mean: v.reduce((a, b) => a + b, 0) / n, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2 }; };
const pick = (w, more, less) => w[more ? 0 : less ? 1 : 2];
/** See the header. A failed check leaves the tests null. */
export function reading(lines, champ, simHash) {
    const checks = checkRecords(lines, champ, simHash); if (checks.length) return { checks, tests: null };
    const b = Object.fromEntries(PLAYERS.map((n) => [n, lines.find((r) => r.kind === "player" && r.player === n).balls]));
    const pair = (x, y, key) => signTest(b[x].map((v, i) => v[key] - b[y][i][key]), 0);
    const test = (x, y, W) => { const t = pair(x, y, "points"); return { ...t, x, y, word: pick(W, t.p <= ALPHA && t.above > t.below, t.p <= ALPHA && t.below > t.above) }; };
    const desc = Object.fromEntries(PLAYERS.map((n) => [n, { seconds: stats(b[n].map((v) => v.seconds)), points: stats(b[n].map((v) => v.points)), alive: b[n].filter((v) => v.end === "time").length, zeroAtLimit: b[n].filter((v) => v.end === "time" && v.points === 0).length, launches: b[n].reduce((a, v) => a + v.launches, 0) / b[n].length }]));
    const strength = lines.find((r) => r.kind === "header").brainStrength;
    return { checks, strength, desc, tests: { Q1: test("BS", "SS", WORDS.Q1), Q2: test("SB", "SS", WORDS.Q2) },
        described: { bbSsPoints: pair("BB", "SS", "points"), bbSsSeconds: pair("BB", "SS", "seconds"), bbBsPoints: pair("BB", "BS", "points"), bbSbPoints: pair("BB", "SB", "points") } };
}
export function readingLines(R) {
    const out = [], f2 = (x) => x.toFixed(2), e = (x) => x.toExponential(3), s3 = (t) => `${t.above} above, ${t.below} below, ${t.ties} equal, p ${e(t.p)}`;
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: round 2's table and brain 7, every ball once for each of the four players; the brain's launch ${R.strength.toFixed(3)}, the script's 0.5`);
    out.push("player  mean s  median s  mean pts  median pts  alive at 60 s  0 pts at limit  launches");
    for (const [g, d] of Object.entries(R.desc)) out.push(`${g.padEnd(6)}  ${f2(d.seconds.mean).padStart(6)}  ${f2(d.seconds.median).padStart(8)}  ${d.points.mean.toFixed(0).padStart(8)}  ${String(d.points.median).padStart(10)}  ${String(d.alive).padStart(13)}  ${String(d.zeroAtLimit).padStart(14)}  ${d.launches.toFixed(3).padStart(8)}`);
    for (const [q, name] of [["Q1", "the flipping"], ["Q2", "the launch"]]) { const t = R.tests[q];
        out.push(`${q} (${name}: points, ${t.x} against ${t.y}, the same ball): ${t.above} above, ${t.below} below, ${t.ties} equal; exact two-sided p ${e(t.p)}`); out.push(`  ${t.word}`); }
    out.push(`  (${NO_CORRECTION})`);
    const d = R.described;
    out.push(`described: BB against SS on points ${s3(d.bbSsPoints)}; on seconds ${s3(d.bbSsSeconds)}; BB against BS on points ${s3(d.bbBsPoints)}; BB against SB on points ${s3(d.bbSbPoints)}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    if ((argv[0] === "run" || argv[0] === "read") && argv.length === 1) return { cmd: argv[0] };
    return null;
}
