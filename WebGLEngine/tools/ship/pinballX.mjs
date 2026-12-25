#!/usr/bin/env node
// WebGLEngine/tools/ship/pinballX.mjs -- UNNUMBERED (the version is chosen at ship time). Round V's simulator half (brain/VPX_LOOP_V_WIP.md, registered at 9e9425ea9 before this code).
//
//   node tools/ship/pinballX.mjs run [--jobs N]   every job not yet in brain/pinballXRound.jsonl: the players' record (SCRIPTED, NONE and L600 on the VX audit), brains 1 to 8,
//                                                 brain 1 again, then the champion's audit. PRINTS NO SCORE: the file is committed before it is read. A killed run is resumed
//                                                 by running it again.
//   node tools/ship/pinballX.mjs read             the checks and rows VR and VA (read ONCE, into the register's section 6)
//   node tools/ship/pinballX.mjs brain S | recheck | players | audit    one job, its record on stdout (run uses these)
//
// The recipe is round 8's (tools/ship/pinball8.mjs RECIPE: 100 iterations, population 48, sigma 0.1, learning rate 0.05, 8 fresh training balls an iteration, hidden 16 and 16,
// limit 60 s, plunger 0.5) with each ball on VX table makeVariantX(its own seed) in PinballSimX. The champion X is the brain with the highest validation mean (VX tables 341 to 350,
// balls 880001 to 880100, ball i on table 341 + (i mod 10)), a tie to the lower seed (round 8's champion()). The audit: VX tables 501 to 512, 100 balls each, seeds 1020001 to
// 1021200, ball j on table 501 + floor(j / 100), players X, SCRIPTED (told each table's own flippers), NONE and L600 (round 12's champion, by its sha; described only).
//   VR: brain 1 trained twice is the same to the bit (weights hash and validation mean).
//   VA: X against SCRIPTED on the audit, seconds, two-sided Mann-Whitney (brain/vpxLoop.mjs mannWhitney) at alpha 0.01: LONGER, SHORTER or CANNOT. Minimum 1,200 balls each.
// Nothing of rounds 6 to 12 is edited: this file imports them.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { trainDockES, FlightPolicy } from "../../brain/rl/dockPolicy.js";
import { makeVariantX, PinballSimX } from "../../brain/pinball/pinballVariantX.mjs";
import { scriptedOn } from "../../brain/pinball/pinballVariant.mjs";
import { none } from "../../brain/pinball/pinballPlayers.mjs";
import { SUB, ACT_EVERY, LANE_X, W, R } from "../../brain/pinball/pinballSim.mjs";
import { LANE_GRACE } from "../../brain/pinball/pinballTable2.mjs";
import { L600, mannWhitney, median, ALPHA } from "../../brain/vpxLoop.mjs";
import * as P8 from "./pinball8.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const RESULTS = "brain/pinballXRound.jsonl", VX_FILE = "brain/pinball/pinballVariantX.mjs", TAG = "[pinballX]";
export const LIMIT = 60, STRENGTH = 0.5, BRAIN_SEEDS = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8]);
export const RECIPE = Object.freeze({ ...P8.RECIPE, maxSteps: (LIMIT + LANE_GRACE) * SUB / ACT_EVERY });
export const VALID = Object.freeze(Array.from({ length: 100 }, (_, i) => 880001 + i)), validTable = (i) => 341 + (i % 10);
export const AUDIT_TABLES = Object.freeze(Array.from({ length: 12 }, (_, i) => 501 + i)), AUDIT = Object.freeze(Array.from({ length: 1200 }, (_, j) => 1020001 + j)), auditTable = (j) => 501 + Math.floor(j / 100);
export const PLAYERS_X = Object.freeze(["SCRIPTED", "NONE", "L600"]), MIN_VA = 1200;
export const VA_WORDS = Object.freeze({
    LONGER: "IN THE VPX-SHAPED SIMULATOR THE BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT ON NEW TABLES",
    SHORTER: "IN THE VPX-SHAPED SIMULATOR THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT ON NEW TABLES",
    CANNOT: "IN THE VPX-SHAPED SIMULATOR THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES",
});
const J = JSON.stringify, sha256 = (b) => createHash("sha256").update(b).digest("hex");
export const hashWeights = P8.hashWeights, champion = P8.champion;
/** Round 8's simulation hash (round 5's simulator and round 6's variants) with the VX file. */
export const simHash = (read = (f) => fs.readFileSync(path.join(ENG, f))) => createHash("sha256").update(P8.simHash(read)).update(read(VX_FILE)).digest("hex");

const TABLES = new Map();
/** VX table k, drawn once per process. */
export const tableX = (k) => { if (!TABLES.has(k)) TABLES.set(k, makeVariantX(k)); return TABLES.get(k); };
export const LANE_OBS = Object.freeze([(LANE_X + W) / 20 - 1, (1.5 + R + 0.01) / 20 - 1, 0, 0, 0, 0]);

/** Round 8's environment on VX: the first observation the lane's resting one, the sim built at the first step on tableOf(its seed) at the plunger's 0.5, the reward the tick's
 *  seconds of play. */
export class PinballEnvX {
    constructor(opts = {}) { this.maxSteps = opts.maxSteps || RECIPE.maxSteps; this.tableOf = opts.tableOf || makeVariantX; this.obsDim = 6; this.actDim = 3; this.sim = null; this.ret = 0; }
    reset(seed) { this.seed = seed; this.sim = null; this.ret = 0; return [...LANE_OBS]; }
    step(a) {
        if (!this.sim) this.sim = new PinballSimX({ table: this.tableOf(this.seed), seed: this.seed, strength: STRENGTH, timeLimit: LIMIT });
        const s = this.sim, p0 = s.play; s.tick(a[0] > 0, a[1] > 0); const reward = s.play - p0;
        this.ret += reward;
        return { obs: s.observe(), reward, done: s.done, info: { docked: false, dist: -this.ret, crashed: false, seconds: s.play, points: s.points, end: s.end, launches: s.launches } };
    }
}
export const makeEnvX = (o = {}) => new PinballEnvX(o);

const policyOf = (weights) => { const p = new FlightPolicy({ hidden: RECIPE.hidden, obsDim: 6, actDim: 3 }); p.setParams(Float32Array.from(weights)); return p; };
/** A brain's ball on a VX table exactly as the environment plays it. */
export function brainBallX(weights, table, seed, limit = LIMIT, policy = null) {
    const p = policy || policyOf(weights), maxSteps = (limit + LANE_GRACE) * SUB / ACT_EVERY;
    let obs = [...LANE_OBS], s = null;
    for (let t = 0; t < maxSteps; t++) { if (!s) s = new PinballSimX({ table, seed, strength: STRENGTH, timeLimit: limit }); const a = p.act(obs); s.tick(a[0] > 0, a[1] > 0); obs = s.observe(); if (s.done) break; }
    return { s: seed, seconds: Number(s.play.toFixed(6)), points: s.points, end: s.end, launches: s.launches };
}
/** One ball by SCRIPTED (the table's own flippers) or NONE on a VX table. */
export function ruleBallX(player, table, seed, limit = LIMIT) {
    const ctl = player === "SCRIPTED" ? scriptedOn(table) : player === "NONE" ? none : null;
    if (!ctl) throw new Error(`${TAG} no rule player ${player}`);
    const s = new PinballSimX({ table, seed, strength: STRENGTH, timeLimit: limit });
    while (!s.done) { const [l, r] = ctl(s.observe(), s); s.tick(l, r); }
    return { s: seed, seconds: Number(s.play.toFixed(6)), points: s.points, end: s.end, launches: s.launches };
}
/** Round 12's champion (L600) by its registered sha. */
export function loadL600(read = (f) => fs.readFileSync(path.join(ENG, f), "utf8")) {
    const b = read(L600.file).trim().split("\n").map((l) => JSON.parse(l)).find((r) => r && r.kind === "brain" && r.seed === L600.seed);
    if (!b || hashWeights(b.weights) !== L600.weightsHash) throw new Error(`${TAG} round 12's brain ${L600.seed} is not there by its registered sha`);
    return { seed: b.seed, weights: b.weights, weightsHash: L600.weightsHash };
}

const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
export const auditBalls = () => AUDIT.map((s, j) => [s, auditTable(j)]);
export function validOf(weights) {
    const p = policyOf(weights), v = VALID.map((s, i) => ({ k: validTable(i), ...brainBallX(weights, tableX(validTable(i)), s, LIMIT, p) }));
    return { validReturn: mean(v.map((b) => b.seconds)), valid: v.map(({ s, k, seconds, points, end }) => ({ s, k, seconds, points, end })) };
}
export function trainBrain(seed, recipe = RECIPE) {
    const t0 = Date.now(), out = trainDockES({ ...recipe, envFactory: makeEnvX, seed, obsDim: 6, actDim: 3 }), w = Array.from(out.params), trainMs = Date.now() - t0;
    return { kind: "brain", seed, recipe, limit: LIMIT, simHash: simHash(), weights: w, weightsHash: hashWeights(w), history: out.history, trainMs, ...validOf(w) };
}
export function auditOf(brain, balls = auditBalls()) {
    const p = policyOf(brain.weights);
    return { kind: "audit", seed: brain.seed, weightsHash: brain.weightsHash, simHash: simHash(), balls: balls.map(([s, k]) => ({ k, ...brainBallX(brain.weights, tableX(k), s, LIMIT, p) })) };
}
export function playersOf(l600 = loadL600(), balls = auditBalls()) {
    const p = policyOf(l600.weights), players = {};
    for (const name of PLAYERS_X) players[name] = balls.map(([s, k]) => ({ k, ...(name === "L600" ? brainBallX(l600.weights, tableX(k), s, LIMIT, p) : ruleBallX(name, tableX(k), s)) }));
    return { kind: "players", simHash: simHash(), l600Hash: l600.weightsHash, tables: AUDIT_TABLES.map((k) => ({ k, g: tableX(k).g, hash: sha256(J(tableX(k))) })), players };
}

const fin = (x) => Number.isFinite(x), ENDS = ["drain", "time", "still"];
const sameBalls = (v) => Array.isArray(v) && v.length === AUDIT.length && J(v.map((b) => [b.s, b.k])) === J(auditBalls());
const ballsOk = (v) => v.every((b) => fin(b.seconds) && b.seconds >= 0 && b.seconds <= LIMIT + 1e-6 && fin(b.points) && ENDS.includes(b.end));
/** [] when the records are whole. */
export function checkRecords(lines, hash = simHash()) {
    const bad = [];
    for (const r of lines) if (!r || !["brain", "recheck", "audit", "players"].includes(r.kind)) bad.push("a record of no registered kind");
    const brains = lines.filter((r) => r && r.kind === "brain");
    for (const s of BRAIN_SEEDS) { const c = brains.filter((b) => b.seed === s).length; if (c !== 1) bad.push(`brain ${s} is there ${c} times (once is registered)`); }
    for (const b of brains) {
        if (!BRAIN_SEEDS.includes(b.seed)) { bad.push(`brain ${b.seed} is not a registered brain`); continue; }
        if (J(b.recipe) !== J(RECIPE) || b.limit !== LIMIT || b.simHash !== hash || !Array.isArray(b.weights) || hashWeights(b.weights) !== b.weightsHash || !Array.isArray(b.valid)
            || J(b.valid.map((x) => [x.s, x.k])) !== J(VALID.map((s, i) => [s, validTable(i)])) || !fin(b.validReturn) || Math.abs(b.validReturn - mean(b.valid.map((x) => x.seconds))) > 1e-9)
            bad.push(`brain ${b.seed} was not trained with the registered recipe on this simulation, or its validation is not the registered balls`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck");
    if (re.length !== 1) bad.push(`brain 1 trained a second time is there ${re.length} times (once is registered)`);
    const pl = lines.filter((r) => r && r.kind === "players");
    if (pl.length !== 1) bad.push(`the players' record is there ${pl.length} times (once is registered)`);
    else if (pl[0].simHash !== hash || pl[0].l600Hash !== L600.weightsHash || !pl[0].players || !PLAYERS_X.every((p) => sameBalls(pl[0].players[p]) && ballsOk(pl[0].players[p])))
        bad.push("the players' record is not SCRIPTED, NONE and L600 on every audit ball, on this simulation");
    const au = lines.filter((r) => r && r.kind === "audit"), ch = brains.length === BRAIN_SEEDS.length ? champion(brains) : null;
    if (au.length !== 1 || !ch || au[0].seed !== ch.seed || au[0].weightsHash !== ch.weightsHash) bad.push("the audit was not played once by the champion the records choose");
    else if (au[0].simHash !== hash || !sameBalls(au[0].balls) || !ballsOk(au[0].balls)) bad.push("the champion did not play every audit ball once on its own table");
    return [...new Set(bad)];
}

const stats = (v) => ({ n: v.length, mean: mean(v), median: median(v) });
/** VA's word from a Mann-Whitney result (A = X). */
export const vaWord = (t) => (t.p < ALPHA ? (t.direction === "A" ? "LONGER" : "SHORTER") : "CANNOT");
/** The rows. A failed check leaves them NOT READ. */
export function reading(lines, hash) {
    const checks = checkRecords(lines, hash), brains = lines.filter((r) => r && r.kind === "brain"), re = lines.find((r) => r && r.kind === "recheck"), first = brains.find((b) => b.seed === 1);
    const VR = re && first && re.simHash === first.simHash ? { status: re.weightsHash === first.weightsHash && re.validReturn === first.validReturn ? "HELD" : "MISSED", first: first.weightsHash, again: re.weightsHash } : { status: "NOT READ" };
    if (checks.length) return { checks, VR: { status: "NOT READ" }, VA: { status: "NOT READ" } };
    const ch = champion(brains), au = lines.find((r) => r.kind === "audit"), pl = lines.find((r) => r.kind === "players").players;
    const X = au.balls.map((b) => b.seconds), S = pl.SCRIPTED.map((b) => b.seconds);
    const t = mannWhitney(X, S), VA = X.length >= MIN_VA && S.length >= MIN_VA ? { status: "READ", word: vaWord(t), test: t } : { status: "NOT READ" };
    const all = { X: au.balls, ...pl }, desc = Object.fromEntries(Object.entries(all).map(([p, v]) => [p, { ...stats(v.map((b) => b.seconds)), drains: v.filter((b) => b.end === "drain").length, still: v.filter((b) => b.end === "still").length, time: v.filter((b) => b.end === "time").length }]));
    const perTable = AUDIT_TABLES.map((k, g) => { const sl = (v) => v.slice(100 * g, 100 * g + 100).map((b) => b.seconds); return { k, g: tableX(k).g, X: mean(sl(au.balls)), SCRIPTED: mean(sl(pl.SCRIPTED)), NONE: mean(sl(pl.NONE)), L600: mean(sl(pl.L600)) }; });
    return { checks, champSeed: ch.seed, champValid: ch.validReturn, valid: BRAIN_SEEDS.map((s) => { const b = brains.find((x) => x.seed === s); return { seed: s, v: b.validReturn, min: b.trainMs / 60000 }; }), VR, VA, desc, perTable,
        described: { xVsNone: mannWhitney(X, pl.NONE.map((b) => b.seconds)), xVsL600: mannWhitney(X, pl.L600.map((b) => b.seconds)), scriptedVsNone: mannWhitney(S, pl.NONE.map((b) => b.seconds)) } };
}
export function readingLines(Rd) {
    const out = [], f2 = (x) => x.toFixed(2), e = (x) => x.toExponential(2);
    if (Rd.checks.length) { out.push("A CHECK FAILED, AND THE ROWS ARE NOT READ:"); for (const c of Rd.checks) out.push("  " + c); return out; }
    out.push("the checks hold: eight brains and the repeat on this simulation with the registered recipe, the players' record and the champion's audit on every audit ball");
    out.push(`validation mean seconds by brain (training minutes): ${Rd.valid.map((b) => `${b.seed} ${f2(b.v)} (${b.min.toFixed(1)})`).join(", ")}; the champion X is brain ${Rd.champSeed} (${f2(Rd.champValid)})`);
    out.push(`VR (brain 1 trained twice, the same to the bit): ${Rd.VR.status} (${Rd.VR.first.slice(0, 16)}... and ${Rd.VR.again.slice(0, 16)}...)`);
    const t = Rd.VA.test;
    out.push(`VA (X against SCRIPTED, seconds, the 1,200 audit balls, two-sided Mann-Whitney at alpha 0.01): U ${t.U}, p ${e(t.p)} (${t.method}), higher ranks ${t.direction === "A" ? "X" : t.direction === "B" ? "SCRIPTED" : "neither"}: ${Rd.VA.word}`, `  ${VA_WORDS[Rd.VA.word]}`);
    out.push("player     mean s  median s  drain  still  time   (the 1,200 audit balls)");
    for (const [p, d] of Object.entries(Rd.desc)) out.push(`${p.padEnd(9)}  ${f2(d.mean).padStart(6)}  ${f2(d.median).padStart(8)}  ${String(d.drains).padStart(5)}  ${String(d.still).padStart(5)}  ${String(d.time).padStart(4)}`);
    out.push("table  gravity  X s    SCRIPTED s  NONE s  L600 s");
    for (const r of Rd.perTable) out.push(`${String(r.k).padStart(5)}  ${f2(r.g).padStart(7)}  ${f2(r.X).padStart(5)}  ${f2(r.SCRIPTED).padStart(10)}  ${f2(r.NONE).padStart(6)}  ${f2(r.L600).padStart(6)}`);
    const d = Rd.described, w = (x) => `p ${e(x.p)}, higher ranks ${x.direction === "A" ? "the first" : x.direction === "B" ? "the second" : "neither"}`;
    out.push(`described: X against NONE ${w(d.xVsNone)}; X against L600 ${w(d.xVsL600)}; SCRIPTED against NONE ${w(d.scriptedVsNone)}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv;
    if (["read", "recheck", "audit", "players"].includes(cmd) && rest.length === 0) return { cmd };
    if (cmd === "brain" && rest.length === 1 && /^[1-8]$/.test(rest[0])) return { cmd, seed: Number(rest[0]) };
    if (cmd === "run" && (rest.length === 0 || (rest.length === 2 && rest[0] === "--jobs" && /^[1-9]$/.test(rest[1])))) return { cmd, jobs: rest.length === 2 ? Number(rest[1]) : 3 };
    return null;
}

const FILE = path.join(ENG, RESULTS);
const linesOf = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
function jobOnce(argv) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv], { stdio: ["ignore", "pipe", "inherit"] }); let out = "";
        c.stdout.on("data", (d) => { out += d; });
        c.on("error", reject);
        c.on("close", (code) => { if (code !== 0) return reject(new Error(`${argv.join(" ")} ended with ${code}`)); try { resolve(JSON.parse(out)); } catch (e) { reject(new Error(`${argv.join(" ")} printed no record (${e.message})`)); } });
    });
}
async function main(args) {
    if (!args) { console.error("usage: node tools/ship/pinballX.mjs run [--jobs N] | read | brain S | recheck | players | audit"); return 2; }
    if (args.cmd === "brain") { process.stdout.write(J(trainBrain(args.seed)) + "\n"); return 0; }
    if (args.cmd === "recheck") { process.stdout.write(J({ ...trainBrain(BRAIN_SEEDS[0]), kind: "recheck" }) + "\n"); return 0; }
    if (args.cmd === "players") { process.stdout.write(J(playersOf()) + "\n"); return 0; }
    if (args.cmd === "audit") {
        const brains = linesOf().filter((r) => r.kind === "brain");
        if (brains.length !== BRAIN_SEEDS.length) { console.error(`${TAG} the audit is played only once every brain is in`); return 1; }
        process.stdout.write(J(auditOf(champion(brains))) + "\n"); return 0;
    }
    if (args.cmd === "read") {
        if (!fs.existsSync(FILE)) { console.error(`${TAG} the round has not been run`); return 1; }
        const Rd = reading(linesOf()); for (const l of readingLines(Rd)) console.log(l); return Rd.checks.length ? 1 : 0;
    }
    const t0 = Date.now(), have = linesOf(), todo = [];
    if (!have.some((r) => r.kind === "players")) todo.push(["players"]);
    for (const s of BRAIN_SEEDS) if (!have.some((r) => r.kind === "brain" && r.seed === s)) todo.push(["brain", String(s)]);
    if (!have.some((r) => r.kind === "recheck")) todo.push(["recheck"]);
    console.log(`${todo.length} jobs to run, ${args.jobs} at a time, then the audit; no score is printed`);
    let next = 0, failed = null;
    const worker = async () => { while (next < todo.length && !failed) { const j = todo[next++], t = Date.now(); try { const rec = await jobOnce(j); fs.appendFileSync(FILE, J(rec) + "\n"); console.log(`  ${j.join(" ")} done (${((Date.now() - t) / 60000).toFixed(1)} min)`); } catch (e) { failed = e; } } };
    await Promise.all(Array.from({ length: Math.min(args.jobs, Math.max(1, todo.length)) }, worker));
    if (failed) { console.error(`${TAG} stopped: ${failed.message}; run again to go on`); return 1; }
    if (!linesOf().some((r) => r.kind === "audit")) { const rec = await jobOnce(["audit"]); fs.appendFileSync(FILE, J(rec) + "\n"); console.log("  audit done"); }
    console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${RESULTS}. Commit it before reading it (node tools/ship/pinballX.mjs read).`);
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = await main(parseArgs(process.argv.slice(2)));
