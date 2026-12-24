// WebGLEngine/tools/ship/pinball4.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE LIBRARY OF PINBALL ROUND 4 (brain/PINBALL4_WIP.md, registered before this file existed): round 3's second table flaw closed (brain/pinball/pinballTable3.mjs:
// round 2's table with the shooter lane's inner wall carried down below the drain), then round 3's flipping question again on fresh balls. Nothing is trained.
// Round 3's four players with brain 7's weights (brain/pinball2Round.jsonl) on balls 940001-940600:
//   BB  brain 7's flipping and launch      SS  SCRIPTED's flipping and launch (0.5)      BS  brain 7's flipping, SCRIPTED's launch      SB  SCRIPTED's flipping, brain 7's launch
// Q1 points BS against SS: exact two-sided sign test paired by ball, alpha 0.01, a tie against the claim. One test. The command is tools/ship/takePinball4.mjs; the gate
// tools/ship/pinball4-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { PinballEnv3, PinballSim3, playBall3 } from "../../brain/pinball/pinballTable3.mjs";
import { scripted, SCRIPT_STRENGTH } from "../../brain/pinball/pinballPlayers.mjs";
import * as P2 from "./pinball2.mjs";
import * as P3 from "./pinball3.mjs";
import { signTest } from "./voxelHome.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const RESULTS = "brain/pinball4Round.jsonl";
const TABLE3_FILE = "brain/pinball/pinballTable3.mjs";
export const BALLS = Object.freeze(Array.from({ length: 600 }, (_, k) => 940001 + k));
export const PLAYERS = P3.PLAYERS, ALPHA = 0.01, RELAUNCH_MARK = 20;
export const WORDS = Object.freeze({ Q1: P3.WORDS.Q1 });
const J = JSON.stringify;

/** Round 2's hash (round 1's sim, round 2's table, the players) with round 4's table: the records are bound to this. */
export const simHash = (read = (f) => fs.readFileSync(path.join(ENG, f))) => createHash("sha256").update(P2.simHash(read)).update(read(TABLE3_FILE)).digest("hex");
export const champOf = P3.champOf, policyOf = P3.policyOf, brainStrength = P3.brainStrength;

/** One ball on round 4's table: flip "B" (brain 7 acting as the env lets it: its first action from the resting observation, then from what the sim shows) or "S"
 *  (SCRIPTED), the plunger at `strength`. Returns { s, seconds (of play, to 6 places), points, end, launches, underFoot }. */
export function playMix(seed, flip, strength, weights) {
    if (flip === "S") return { s: seed, ...playBall3(seed, strength, scripted) };
    if (flip !== "B") throw new Error(`pinball4.playMix: no flipping ${flip}`);
    const p = policyOf(weights), sim = new PinballSim3({ seed, strength });
    let a = p.act(new PinballEnv3().reset(seed));
    while (!sim.done) { sim.tick(a[0] > 0, a[1] > 0); if (sim.done) break; a = p.act(sim.observe()); }
    return { s: seed, seconds: Number(sim.play.toFixed(6)), points: sim.points, end: sim.end, launches: sim.launches, underFoot: sim.underFoot };
}
export function playersOf(weights) { return P3.playersOf(weights); }
export function runRound(champ = champOf()) {
    const pl = playersOf(champ.weights), out = [{ kind: "header", simHash: simHash(), weightsHash: champ.weightsHash, brainStrength: pl.BB[1], scriptStrength: SCRIPT_STRENGTH }];
    for (const name of PLAYERS) { const [flip, strength] = pl[name]; out.push({ kind: "player", player: name, flip, strength, balls: BALLS.map((s) => playMix(s, flip, strength, champ.weights)) }); }
    return out;
}

/** [] when the records are whole: the header on round 4's table and brain 7's weights, every ball once for every player with its registered flipping and strength, no ball under the lane's foot. */
export function checkRecords(lines, champ, hash = simHash()) {
    const bad = [], hd = lines.filter((r) => r && r.kind === "header");
    if (hd.length !== 1) bad.push("the header is not there once");
    else { if (hd[0].simHash !== hash) bad.push("the records were not played on round 4's table"); if (!champ || hd[0].weightsHash !== champ.weightsHash) bad.push("the brain is not round 2's brain 7");
        if (champ && hd[0].brainStrength !== brainStrength(champ.weights)) bad.push("the brain's launch is not the one its weights set"); if (hd[0].scriptStrength !== SCRIPT_STRENGTH) bad.push("the script's launch is not 0.5"); }
    const want = champ ? playersOf(champ.weights) : null;
    for (const name of PLAYERS) { const r = lines.filter((x) => x && x.kind === "player" && x.player === name);
        if (r.length !== 1) { bad.push(`${name} is there ${r.length} times (once is registered)`); continue; }
        if (want && (r[0].flip !== want[name][0] || r[0].strength !== want[name][1])) bad.push(`${name} is not its registered flipping and launch`);
        if (!Array.isArray(r[0].balls) || J(r[0].balls.map((b) => b.s)) !== J(BALLS)) { bad.push(`${name} did not play every ball once`); continue; }
        if (!r[0].balls.every((b) => b.underFoot === 0)) bad.push(`${name} had a ball under the lane's foot: the gap is not closed`); }
    for (const r of lines) if (!r || !["header", "player"].includes(r.kind) || (r.kind === "player" && !PLAYERS.includes(r.player))) bad.push("a record of no registered kind");
    return bad;
}

const stats = (v) => { const n = v.length, s = [...v].sort((a, b) => a - b); return { n, mean: v.reduce((a, b) => a + b, 0) / n, median: (s[(n - 1) >> 1] + s[n >> 1]) / 2 }; };
/** See the header. A failed check leaves the test null. */
export function reading(lines, champ, hash) {
    const checks = checkRecords(lines, champ, hash); if (checks.length) return { checks, tests: null };
    const b = Object.fromEntries(PLAYERS.map((n) => [n, lines.find((r) => r.kind === "player" && r.player === n).balls]));
    const pair = (x, y, key) => signTest(b[x].map((v, i) => v[key] - b[y][i][key]), 0);
    const t = pair("BS", "SS", "points"), word = WORDS.Q1[t.p <= ALPHA && t.above > t.below ? 0 : t.p <= ALPHA && t.below > t.above ? 1 : 2];
    const desc = Object.fromEntries(PLAYERS.map((n) => [n, { seconds: stats(b[n].map((v) => v.seconds)), points: stats(b[n].map((v) => v.points)), alive: b[n].filter((v) => v.end === "time").length,
        launches: b[n].reduce((a, v) => a + v.launches, 0) / b[n].length, mostLaunches: Math.max(...b[n].map((v) => v.launches)) }]));
    return { checks, strength: lines.find((r) => r.kind === "header").brainStrength, desc, tests: { Q1: { ...t, x: "BS", y: "SS", word } },
        described: { sbSsPoints: pair("SB", "SS", "points"), bbSsPoints: pair("BB", "SS", "points"), bbSsSeconds: pair("BB", "SS", "seconds"), bbBsPoints: pair("BB", "BS", "points"), bbSbPoints: pair("BB", "SB", "points"),
            overMark: PLAYERS.reduce((a, n) => a + b[n].filter((v) => v.launches > RELAUNCH_MARK).length, 0) } };
}
export function readingLines(R) {
    const out = [], f2 = (x) => x.toFixed(2), e = (x) => x.toExponential(3), s3 = (t) => `${t.above} above, ${t.below} below, ${t.ties} equal, p ${e(t.p)}`;
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: round 4's table and brain 7, every ball once for each of the four players, no ball under the lane's foot; the brain's launch ${R.strength.toFixed(3)}, the script's 0.5`);
    out.push("player  mean s  median s  mean pts  median pts  alive at limit  launches  most launches");
    for (const [g, d] of Object.entries(R.desc)) out.push(`${g.padEnd(6)}  ${f2(d.seconds.mean).padStart(6)}  ${f2(d.seconds.median).padStart(8)}  ${d.points.mean.toFixed(0).padStart(8)}  ${String(d.points.median).padStart(10)}  ${String(d.alive).padStart(14)}  ${d.launches.toFixed(3).padStart(8)}  ${String(d.mostLaunches).padStart(13)}`);
    const t = R.tests.Q1;
    out.push(`Q1 (the flipping: points, BS against SS, the same ball): ${t.above} above, ${t.below} below, ${t.ties} equal; exact two-sided p ${e(t.p)}`, `  ${t.word}`, "  (one test at alpha 0.01)");
    const d = R.described;
    out.push(`described: SB against SS on points ${s3(d.sbSsPoints)}; BB against SS on points ${s3(d.bbSsPoints)}; on seconds ${s3(d.bbSsSeconds)}; BB against BS on points ${s3(d.bbBsPoints)}; BB against SB on points ${s3(d.bbSbPoints)}`);
    out.push(`described: balls relaunched more than ${RELAUNCH_MARK} times, over all four players: ${d.overMark}`);
    return out;
}
export function parseArgs(argv) { return P3.parseArgs(argv); }
