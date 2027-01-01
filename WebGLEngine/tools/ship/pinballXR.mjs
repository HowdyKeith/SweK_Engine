#!/usr/bin/env node
// WebGLEngine/tools/ship/pinballXR.mjs -- UNNUMBERED (the version is chosen at ship time). Round X's simulator half (brain/VPX_LOOP_X_WIP.md, registered at 505995052 before this code).
//
//   node tools/ship/pinballXR.mjs players            X, SCRIPTED and NONE on the audit, one record appended to brain/pinballXRRound.jsonl. PRINTS NO SCORE: the file is committed before it is read.
//   node tools/ship/pinballXR.mjs read-sp            row SP and the stop (read ONCE, before the training). Nothing else of that record is printed.
//   node tools/ship/pinballXR.mjs run [--jobs N]     every training job not yet there: brains 1 to 8, brain 1 again, then the champion's audit. PRINTS NO SCORE. It will not start without the
//                                                    players' record, nor when the stop applies (X caught on under 0.10 of the balls). A killed run is resumed by running it again.
//   node tools/ship/pinballXR.mjs read               the checks and rows SP, SR, SA and SB (read ONCE, into the register's section 6)
//   node tools/ship/pinballXR.mjs brain S | recheck | audit | players-record    one job, its record on stdout (run and players use these)
//
// The recipe is Round V's (tools/ship/pinballX.mjs RECIPE, imported) with each ball on VX table makeVariantX(its own seed) in PinballSimXR. The champion XR is the brain with the highest
// validation mean (tables 381 to 390, balls 900001 to 900100, ball i on table 381 + (i mod 10)), a tie to the lower seed. The audit: tables 521 to 532, 100 balls each, seeds 1030001 to
// 1031200, ball j on table 521 + floor(j / 100), players XR, X (Round V's champion, by its sha), SCRIPTED (told each table's own flippers) and NONE.
//   SP: X is caught on 0.28 to 0.58 of the audit's balls.   SR: brain 1 trained twice is the same to the bit.
//   SA: XR against SCRIPTED, seconds, two-sided Mann-Whitney at alpha 0.01, three words.   SB: XR longer than X, the same test.   Minimum 1,200 balls each.
// Nothing of rounds 6 to W is edited: this file imports them.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { trainDockES, FlightPolicy } from "../../brain/rl/dockPolicy.js";
import { quickly } from "../../brain/rl/quickLives.mjs";   // the same training, sooner (2027-01-01)
import { makeVariantX } from "../../brain/pinball/pinballVariantX.mjs";
import { PinballSimXR } from "../../brain/pinball/pinballVariantXR.mjs";
import { scriptedOn } from "../../brain/pinball/pinballVariant.mjs";
import { none } from "../../brain/pinball/pinballPlayers.mjs";
import { SUB, ACT_EVERY } from "../../brain/pinball/pinballSim.mjs";
import { LANE_GRACE } from "../../brain/pinball/pinballTable2.mjs";
import { mannWhitney, median, ALPHA } from "../../brain/vpxLoop.mjs";
import { X_BRAIN } from "../../brain/vpxLoopV.mjs";
import * as PX from "./pinballX.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const RESULTS = "brain/pinballXRRound.jsonl", VXR_FILE = "brain/pinball/pinballVariantXR.mjs", TAG = "[pinballXR]";
export const LIMIT = PX.LIMIT, STRENGTH = PX.STRENGTH, BRAIN_SEEDS = PX.BRAIN_SEEDS, RECIPE = PX.RECIPE;
export const VALID = Object.freeze(Array.from({ length: 100 }, (_, i) => 900001 + i)), validTable = (i) => 381 + (i % 10);
export const AUDIT_TABLES = Object.freeze(Array.from({ length: 12 }, (_, i) => 521 + i)), AUDIT = Object.freeze(Array.from({ length: 1200 }, (_, j) => 1030001 + j)), auditTable = (j) => 521 + Math.floor(j / 100);
export const PLAYERS_XR = Object.freeze(["X", "SCRIPTED", "NONE"]), MIN_BALLS = 1200, SP_BAND = Object.freeze([0.28, 0.58]), STOP_UNDER = 0.10;
export const STOP_WORDS = "THE OLD BRAIN IS NOT CAUGHT IN THE NEW SIMULATOR; NOTHING WAS TRAINED";
const J = JSON.stringify, sha256 = (b) => createHash("sha256").update(b).digest("hex");
export const hashWeights = PX.hashWeights, champion = PX.champion;
/** Round V's simulation hash (VX and what it stands on) with the VXR file. */
export const simHash = (read = (f) => fs.readFileSync(path.join(ENG, f))) => createHash("sha256").update(PX.simHash(read)).update(read(VXR_FILE)).digest("hex");

const TABLES = new Map();
/** VX table k, drawn once per process. */
export const tableX = (k) => { if (!TABLES.has(k)) TABLES.set(k, makeVariantX(k)); return TABLES.get(k); };
export const LANE_OBS = PX.LANE_OBS;

/** Round V's environment on VXR: the first observation the lane's resting one, the sim built at the first step on tableOf(its seed) at the plunger's 0.5, the reward the tick's
 *  seconds of play. */
export class PinballEnvXR {
    constructor(opts = {}) { this.maxSteps = opts.maxSteps || RECIPE.maxSteps; this.tableOf = opts.tableOf || makeVariantX; this.obsDim = 6; this.actDim = 3; this.sim = null; this.ret = 0; }
    reset(seed) { this.seed = seed; this.sim = null; this.ret = 0; return [...LANE_OBS]; }
    step(a) {
        if (!this.sim) this.sim = new PinballSimXR({ table: this.tableOf(this.seed), seed: this.seed, strength: STRENGTH, timeLimit: LIMIT });
        const s = this.sim, p0 = s.play; s.tick(a[0] > 0, a[1] > 0); const reward = s.play - p0;
        this.ret += reward;
        return { obs: s.observe(), reward, done: s.done, info: { docked: false, dist: -this.ret, crashed: false, seconds: s.play, points: s.points, end: s.end, launches: s.launches } };
    }
}
export const makeEnvXR = (o = {}) => new PinballEnvXR(o);

const policyOf = (weights) => { const p = new FlightPolicy({ hidden: RECIPE.hidden, obsDim: 6, actDim: 3 }); p.setParams(Float32Array.from(weights)); return p; };
/** A brain's ball on a table exactly as the environment plays it. */
export function brainBallXR(weights, table, seed, limit = LIMIT, policy = null) {
    const p = policy || policyOf(weights), maxSteps = (limit + LANE_GRACE) * SUB / ACT_EVERY;
    let obs = [...LANE_OBS], s = null;
    for (let t = 0; t < maxSteps; t++) { if (!s) s = new PinballSimXR({ table, seed, strength: STRENGTH, timeLimit: limit }); const a = p.act(obs); s.tick(a[0] > 0, a[1] > 0); obs = s.observe(); if (s.done) break; }
    return { s: seed, seconds: Number(s.play.toFixed(6)), points: s.points, end: s.end, launches: s.launches };
}
/** One ball by SCRIPTED (the table's own flippers) or NONE. */
export function ruleBallXR(player, table, seed, limit = LIMIT) {
    const ctl = player === "SCRIPTED" ? scriptedOn(table) : player === "NONE" ? none : null;
    if (!ctl) throw new Error(`${TAG} no rule player ${player}`);
    const s = new PinballSimXR({ table, seed, strength: STRENGTH, timeLimit: limit });
    while (!s.done) { const [l, r] = ctl(s.observe(), s); s.tick(l, r); }
    return { s: seed, seconds: Number(s.play.toFixed(6)), points: s.points, end: s.end, launches: s.launches };
}
/** Round V's champion, brain X, by its registered sha. */
export function loadX(read = (f) => fs.readFileSync(path.join(ENG, f), "utf8")) {
    const b = read(X_BRAIN.file).trim().split("\n").map((l) => JSON.parse(l)).find((r) => r && r.kind === "brain" && r.seed === X_BRAIN.seed);
    if (!b || hashWeights(b.weights) !== X_BRAIN.weightsHash) throw new Error(`${TAG} brain X is not there by its registered sha`);
    return { seed: b.seed, weights: b.weights, weightsHash: X_BRAIN.weightsHash };
}

const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
export const auditBalls = () => AUDIT.map((s, j) => [s, auditTable(j)]);
export function validOf(weights) {
    const p = policyOf(weights), v = VALID.map((s, i) => ({ k: validTable(i), ...brainBallXR(weights, tableX(validTable(i)), s, LIMIT, p) }));
    return { validReturn: mean(v.map((b) => b.seconds)), valid: v.map(({ s, k, seconds, points, end }) => ({ s, k, seconds, points, end })) };
}
export function trainBrain(seed, recipe = RECIPE) {
    const t0 = Date.now(), out = trainDockES(quickly({ ...recipe, envFactory: makeEnvXR, seed, obsDim: 6, actDim: 3 })), w = Array.from(out.params), trainMs = Date.now() - t0;
    return { kind: "brain", seed, recipe, limit: LIMIT, simHash: simHash(), weights: w, weightsHash: hashWeights(w), history: out.history, trainMs, ...validOf(w) };
}
export function auditOf(brain, balls = auditBalls()) {
    const p = policyOf(brain.weights);
    return { kind: "audit", seed: brain.seed, weightsHash: brain.weightsHash, simHash: simHash(), balls: balls.map(([s, k]) => ({ k, ...brainBallXR(brain.weights, tableX(k), s, LIMIT, p) })) };
}
export function playersOf(x = loadX(), balls = auditBalls()) {
    const p = policyOf(x.weights), players = {};
    for (const name of PLAYERS_XR) players[name] = balls.map(([s, k]) => ({ k, ...(name === "X" ? brainBallXR(x.weights, tableX(k), s, LIMIT, p) : ruleBallXR(name, tableX(k), s)) }));
    return { kind: "players", simHash: simHash(), xHash: x.weightsHash, tables: AUDIT_TABLES.map((k) => ({ k, g: tableX(k).g, hash: sha256(J(tableX(k))) })), players };
}

const fin = (x) => Number.isFinite(x), ENDS = ["drain", "time", "still", "rest"];
const sameBalls = (v) => Array.isArray(v) && v.length === AUDIT.length && J(v.map((b) => [b.s, b.k])) === J(auditBalls());
const ballsOk = (v) => v.every((b) => fin(b.seconds) && b.seconds >= 0 && b.seconds <= LIMIT + 1e-6 && fin(b.points) && ENDS.includes(b.end));
/** [] when the players' record is there once and whole. */
export function checkPlayers(lines, hash = simHash()) {
    const pl = lines.filter((r) => r && r.kind === "players");
    if (pl.length !== 1) return [`the players' record is there ${pl.length} times (once is registered)`];
    if (pl[0].simHash !== hash || pl[0].xHash !== X_BRAIN.weightsHash || !pl[0].players || !PLAYERS_XR.every((p) => sameBalls(pl[0].players[p]) && ballsOk(pl[0].players[p]))) return ["the players' record is not X, SCRIPTED and NONE on every audit ball, on this simulation"];
    return [];
}
/** SP and the stop: X's share of audit balls caught. Read before the training. */
export function readSP(lines, hash) {
    const checks = checkPlayers(lines, hash); if (checks.length) return { checks, SP: { status: "NOT READ" }, stop: null };
    const X = lines.find((r) => r.kind === "players").players.X, caught = X.filter((b) => b.end === "rest").length, share = caught / X.length;
    return { checks, SP: { status: X.length < MIN_BALLS ? "NOT READ" : share >= SP_BAND[0] && share <= SP_BAND[1] ? "HELD" : "MISSED", caught, n: X.length, share }, stop: share < STOP_UNDER };
}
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
    bad.push(...checkPlayers(lines, hash));
    const au = lines.filter((r) => r && r.kind === "audit"), ch = brains.length === BRAIN_SEEDS.length ? champion(brains) : null;
    if (au.length !== 1 || !ch || au[0].seed !== ch.seed || au[0].weightsHash !== ch.weightsHash) bad.push("the audit was not played once by the champion the records choose");
    else if (au[0].simHash !== hash || !sameBalls(au[0].balls) || !ballsOk(au[0].balls)) bad.push("the champion did not play every audit ball once on its own table");
    return [...new Set(bad)];
}

const stats = (v) => ({ n: v.length, mean: mean(v), median: median(v) });
/** A word from a Mann-Whitney result (A = XR). */
export const wordOf = (t) => (t.p < ALPHA ? (t.direction === "A" ? "LONGER" : "SHORTER") : "CANNOT");
/** The rows. A failed check leaves them NOT READ. */
export function reading(lines, hash) {
    const checks = checkRecords(lines, hash), NR = { status: "NOT READ" };
    if (checks.length) return { checks, SP: NR, SR: NR, SA: NR, SB: NR };
    const brains = lines.filter((r) => r.kind === "brain"), re = lines.find((r) => r.kind === "recheck"), first = brains.find((b) => b.seed === 1), ch = champion(brains);
    const SR = re.simHash === first.simHash ? { status: re.weightsHash === first.weightsHash && re.validReturn === first.validReturn ? "HELD" : "MISSED", first: first.weightsHash, again: re.weightsHash } : NR;
    const au = lines.find((r) => r.kind === "audit"), pl = lines.find((r) => r.kind === "players").players, sec = (v) => v.map((b) => b.seconds), all = { XR: au.balls, ...pl };
    const enough = Object.values(all).every((v) => v.length >= MIN_BALLS), a = mannWhitney(sec(au.balls), sec(pl.SCRIPTED)), b = mannWhitney(sec(au.balls), sec(pl.X));
    const SA = enough ? { status: "READ", word: wordOf(a), test: a } : NR, SB = enough ? { status: wordOf(b) === "LONGER" ? "HELD" : "MISSED", word: wordOf(b), test: b } : NR;
    const c = (v, e) => v.filter((q) => q.end === e).length, desc = Object.fromEntries(Object.entries(all).map(([p, v]) => [p, { ...stats(sec(v)), drains: c(v, "drain"), rest: c(v, "rest"), still: c(v, "still"), time: c(v, "time") }]));
    const perTable = AUDIT_TABLES.map((k, g) => { const m = (v) => mean(sec(v.slice(100 * g, 100 * g + 100))); return { k, g: tableX(k).g, ...Object.fromEntries(Object.entries(all).map(([p, v]) => [p, m(v)])) }; });
    return { checks, champSeed: ch.seed, champHash: ch.weightsHash, champValid: ch.validReturn, valid: BRAIN_SEEDS.map((s) => { const q = brains.find((x) => x.seed === s); return { seed: s, v: q.validReturn, min: q.trainMs / 60000 }; }), SP: readSP(lines, hash).SP, SR, SA, SB, desc, perTable,
        described: { xrVsNone: mannWhitney(sec(au.balls), sec(pl.NONE)), xVsScripted: mannWhitney(sec(pl.X), sec(pl.SCRIPTED)) } };
}
export const spLine = (r) => `SP (X caught on ${SP_BAND[0]} to ${SP_BAND[1]} of the audit's balls): ${r.SP.status} (${r.SP.caught} of ${r.SP.n}, ${r.SP.share.toFixed(3)})`;
export function spLines(r) {
    if (r.checks.length) return ["A CHECK FAILED, AND SP IS NOT READ:", ...r.checks.map((c) => "  " + c)];
    return [spLine(r), r.stop ? `THE STOP APPLIES (under ${STOP_UNDER}): ${STOP_WORDS}` : `the stop does not apply (${STOP_UNDER} or more); the training may start`];
}
export function readingLines(Rd) {
    const out = [], f2 = (x) => x.toFixed(2), e = (x) => x.toExponential(2);
    if (Rd.checks.length) { out.push("A CHECK FAILED, AND THE ROWS ARE NOT READ:"); for (const c of Rd.checks) out.push("  " + c); return out; }
    out.push("the checks hold: eight brains and the repeat on this simulation with the registered recipe, the players' record and the champion's audit on every audit ball");
    out.push(`validation mean seconds by brain (training minutes): ${Rd.valid.map((b) => `${b.seed} ${f2(b.v)} (${b.min.toFixed(1)})`).join(", ")}; the champion XR is brain ${Rd.champSeed} (${f2(Rd.champValid)}), weights ${Rd.champHash}`);
    out.push(spLine(Rd), `SR (brain 1 trained twice, the same to the bit): ${Rd.SR.status} (${Rd.SR.first.slice(0, 16)}... and ${Rd.SR.again.slice(0, 16)}...)`);
    const t = (x, a, b) => `U ${x.U}, p ${e(x.p)} (${x.method}), higher ranks ${x.direction === "A" ? a : x.direction === "B" ? b : "neither"}`;
    out.push(`SA (XR against SCRIPTED, seconds, two-sided Mann-Whitney at alpha 0.01): ${Rd.SA.word}; ${t(Rd.SA.test, "XR", "SCRIPTED")}`, `SB (XR longer than X, the same test): ${Rd.SB.status} (${Rd.SB.word}); ${t(Rd.SB.test, "XR", "X")}`);
    out.push("player     mean s  median s  drain  rest  still  time   (the 1,200 audit balls)");
    for (const [p, d] of Object.entries(Rd.desc)) out.push(`${p.padEnd(9)}  ${f2(d.mean).padStart(6)}  ${f2(d.median).padStart(8)}  ${String(d.drains).padStart(5)}  ${String(d.rest).padStart(4)}  ${String(d.still).padStart(5)}  ${String(d.time).padStart(4)}`);
    out.push("table  gravity  XR s    X s     SCRIPTED s  NONE s");
    for (const r of Rd.perTable) out.push(`${String(r.k).padStart(5)}  ${f2(r.g).padStart(7)}  ${f2(r.XR).padStart(5)}  ${f2(r.X).padStart(6)}  ${f2(r.SCRIPTED).padStart(10)}  ${f2(r.NONE).padStart(6)}`);
    out.push(`described: XR against NONE ${t(Rd.described.xrVsNone, "XR", "NONE")}; X against SCRIPTED ${t(Rd.described.xVsScripted, "X", "SCRIPTED")}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv;
    if (["read", "read-sp", "recheck", "audit", "players", "players-record"].includes(cmd) && rest.length === 0) return { cmd };
    if (cmd === "brain" && rest.length === 1 && /^[1-8]$/.test(rest[0])) return { cmd, seed: Number(rest[0]) };
    if (cmd === "run" && (rest.length === 0 || (rest.length === 2 && rest[0] === "--jobs" && /^[1-9]$/.test(rest[1])))) return { cmd, jobs: rest.length === 2 ? Number(rest[1]) : 3 };
    return null;
}
/** Why the training may not start, or null. */
export function mayNotTrain(lines, hash) {
    const r = readSP(lines, hash);
    if (r.checks.length) return `the players' record comes first (${r.checks.join("; ")})`;
    return r.stop ? STOP_WORDS : null;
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
    if (!args) { console.error("usage: node tools/ship/pinballXR.mjs players | read-sp | run [--jobs N] | read | brain S | recheck | audit | players-record"); return 2; }
    if (args.cmd === "brain") { process.stdout.write(J(trainBrain(args.seed)) + "\n"); return 0; }
    if (args.cmd === "recheck") { process.stdout.write(J({ ...trainBrain(BRAIN_SEEDS[0]), kind: "recheck" }) + "\n"); return 0; }
    if (args.cmd === "players-record") { process.stdout.write(J(playersOf()) + "\n"); return 0; }
    if (args.cmd === "players") {
        if (linesOf().some((r) => r.kind === "players")) { console.error(`${TAG} the players' record is there already`); return 1; }
        fs.appendFileSync(FILE, J(await jobOnce(["players-record"])) + "\n"); console.log(`the players' record is in ${RESULTS}. Commit it before reading SP (node tools/ship/pinballXR.mjs read-sp).`); return 0;
    }
    if (args.cmd === "read-sp") { const r = readSP(linesOf()); for (const l of spLines(r)) console.log(l); return r.checks.length ? 1 : 0; }
    if (args.cmd === "audit") {
        const brains = linesOf().filter((r) => r.kind === "brain");
        if (brains.length !== BRAIN_SEEDS.length) { console.error(`${TAG} the audit is played only once every brain is in`); return 1; }
        process.stdout.write(J(auditOf(champion(brains))) + "\n"); return 0;
    }
    if (args.cmd === "read") {
        if (!fs.existsSync(FILE)) { console.error(`${TAG} the round has not been run`); return 1; }
        const Rd = reading(linesOf()); for (const l of readingLines(Rd)) console.log(l); return Rd.checks.length ? 1 : 0;
    }
    const t0 = Date.now(), have = linesOf(), todo = [], no = mayNotTrain(have);
    if (no) { console.error(`${TAG} the training does not start: ${no}`); return 1; }
    for (const s of BRAIN_SEEDS) if (!have.some((r) => r.kind === "brain" && r.seed === s)) todo.push(["brain", String(s)]);
    if (!have.some((r) => r.kind === "recheck")) todo.push(["recheck"]);
    console.log(`${todo.length} jobs to run, ${args.jobs} at a time, then the audit; no score is printed`);
    let next = 0, failed = null;
    const worker = async () => { while (next < todo.length && !failed) { const j = todo[next++], t = Date.now(); try { const rec = await jobOnce(j); fs.appendFileSync(FILE, J(rec) + "\n"); console.log(`  ${j.join(" ")} done (${((Date.now() - t) / 60000).toFixed(1)} min)`); } catch (e) { failed = e; } } };
    await Promise.all(Array.from({ length: Math.min(args.jobs, Math.max(1, todo.length)) }, worker));
    if (failed) { console.error(`${TAG} stopped: ${failed.message}; run again to go on`); return 1; }
    if (!linesOf().some((r) => r.kind === "audit")) { const rec = await jobOnce(["audit"]); fs.appendFileSync(FILE, J(rec) + "\n"); console.log("  audit done"); }
    console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${RESULTS}. Commit it before reading it (node tools/ship/pinballXR.mjs read).`);
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = await main(parseArgs(process.argv.slice(2)));
