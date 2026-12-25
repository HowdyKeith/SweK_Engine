// WebGLEngine/tools/ship/pinball12-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE GATE OF PINBALL ROUND 12 (brain/PINBALL12_WIP.md): trained with the limit at 600 seconds, does the brain keep the ball alive longer? It checks the
// round's numbers, balls and tables (none an earlier round's, none a training ball's table), the recipe (round 8's with the environment's limit at 600
// and the step limit with it, nothing else changed), that the new environment is round 8's to the bit at limit 60 (R0) and plays the audit's own ball at 600,
// a training of a few iterations, the tests and the ties-dropped reading on records it plants itself, the checks that refuse a tampered record, and the
// command. It trains nothing at the round's recipe and reads no record of the round's above the verdict's marker.
//
// SABOTAGES (2026-12-19; each broke one thing in tools/ship/pinball12.mjs, takePinball12.mjs or the registration, ran this gate, was restored and md5-checked; the first
// run of 40 is in the scratchpad's sab.log, the re-run of four after the rows below was added in sab2.log). Every one went red BY NAME except where said:
//   S01 first validation ball 880002 (2 red: the numbers row, the disjoint-from-rounds row); S02 step limit without the lane grace (6 red: recipe, R0, limit, rolled balls, ...);
//   S03 recipe iterations 50 (3 red: recipe); S04 audit tables from 401 (2 red); S05 home balls from 1011301 (3 red: overlaps round 11); S06 environment ignores its limit (3 red);
//   S07 reward one a tick (2 red: return is seconds); S08 environment plunger 0.7 (3 red: rolled balls differ from brainBallAt);
//   S09 environment's first observation 20 -> 21: FIRST RUN 0 RED (a different first observation did not change the policy's first action over R0's three iterations or the rolled balls,
//       so no row saw it); the row comparing the first observation to round 8's environment and to the lane's resting one was added and the re-run was 1 red;
//   S10 trainer's environment at limit 60: FIRST RUN 1 RED, by the source-regex row only (the half-second training's validation is a separate ball player); the history's average
//       returns (0.5 an iteration at the half-second limit, above 1 at 600) were added to the behavioural row and the re-run was 2 red;
//   S11 validation ignores the limit (2 red); S12 validation tables mod 9 (1 red); S13 audit seed not checked (1 red); S14 audit weights hash not checked (1 red; the row for the
//       hash alone was added after seeing that all planted brains share one hash, so the seed row and the hash row each need their own refusal);
//   S15 brain's limit not checked (1 red); S16 a ball above 600 seconds allowed (1 red); S17 ball strength not checked (1 red); S18 ball end not checked (1 red);
//   S19 words read from the ties-dropped test (1 red: the tie rule); S20 longer side at alpha 0.05 (1 red: the alpha edge); S21 shorter side at 0.05 (1 red: the other edge);
//   S22 Q2 against MANY (2 red); S23 Q1 against NONE (5 red); S25 alive counted with greater-than (1 red); S26 still counts the time end (1 red);
//   S24 home balls sliced from 1100: 1 red, by a THROW (the lengths no longer match), not by the home-balls row; S41 sliced from 1250 (no throw): I predicted 0 red under the
//       rows as they were and did NOT run it then; it ran once the home count rows were added (n = 100 on both home tests) and was 1 red, by the home-balls row;
//   S27 baseline swaps LONG and MANY (1 red); S28 baseline ignores its limit (1 red); S29 baseline's validation table off by one (1 red); S30 audit plays every ball on table 0 (1 red);
//   S31 baseline's limit not checked (1 red); S32 R0 may be false (1 red); S33 the repeat need not be brain 1 (1 red); S34 home balls on table 501 (1 red: the 1,300 balls);
//   S35 the command trains without a baseline (1 red); S36 brain seed 9 accepted (1 red); S37 the repeat dropped from the run (1 red); S38 a registered probability changed (1 red);
//   S39 a word typed wrong (2 red); S40 R0's new environment at limit 600 (I expected 0 red, a random brain's first iterations ending early; it was 1 red: R0's hash moved,
//       so R0 does see the limit).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as C from "./pinball12.mjs";
import * as P5 from "./pinball5.mjs";
import * as P6 from "./pinball6.mjs";
import * as P7 from "./pinball7.mjs";
import * as P8 from "./pinball8.mjs";
import * as P9 from "./pinball9.mjs";
import * as P10 from "./pinball10.mjs";
import * as P11 from "./pinball11.mjs";
import * as V from "../../brain/pinball/pinballVariant.mjs";
import { LANE_X, W, R } from "../../brain/pinball/pinballSim.mjs";
import { FlightPolicy } from "../../brain/rl/dockPolicy.js";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const TINY = Object.freeze({ ...C.RECIPE, iters: 3, pop: 4, trainEps: 1, batteryEps: 2 });
/** Every ball seed the trainer plays at the round's recipe: its fresh balls (5000 + 104729 (it + 1) + 17 k) and its battery (750000 + 17 k). */
const TRAIN_SEEDS = [...Array.from({ length: C.RECIPE.iters * C.RECIPE.trainEps }, (_, i) => 5000 + 104729 * (Math.floor(i / C.RECIPE.trainEps) + 1) + 17 * (i % C.RECIPE.trainEps)),
    ...Array.from({ length: C.RECIPE.batteryEps }, (_, k) => C.RECIPE.batteryBase + 17 * k)];
console.log("pinball12-selfcheck -- pinball round 12 (trained with the limit at 600 seconds): the numbers, the recipe, the environment, a training, the tests, the checks, the command\n");

console.log("1. THE ROUND'S NUMBERS, BALLS AND TABLES");
section(() => {
    ok("!! validation balls 880001-880100 on tables 341-350 in turn; audit balls 1020001-1021200, 100 on each of tables 501-512 in order; home balls 1021301-1021400; the plunger 0.5, alpha 0.01, limit 600",
        J(C.VALID) === J(Array.from({ length: 100 }, (_, i) => 880001 + i)) && C.validTable(0) === 341 && C.validTable(9) === 350 && C.validTable(10) === 341 &&
        J(C.AUDIT) === J(Array.from({ length: 1200 }, (_, j) => 1020001 + j)) && J(C.AUDIT_TABLES) === J(Array.from({ length: 12 }, (_, i) => 501 + i)) && C.auditTable(0) === 501 && C.auditTable(99) === 501 && C.auditTable(100) === 502 && C.auditTable(1199) === 512 &&
        J(C.HOME_BALLS) === J(Array.from({ length: 100 }, (_, j) => 1021301 + j)) && C.STRENGTH === 0.5 && C.ALPHA === 0.01 && C.LIMIT === 600 && J(C.BASE_PLAYERS) === J(["LONG", "MANY", "SCRIPTED", "NONE"]));
    ok("!! ROUND 8'S RECIPE WITH THE STEP LIMIT AT 600 SECONDS AND NOTHING ELSE CHANGED (100 iterations, battery 750000); eight brains; 36,600 steps", J({ ...C.RECIPE, maxSteps: P8.RECIPE.maxSteps }) === J(P8.RECIPE) &&
        J(C.RECIPE) === J({ iters: 100, pop: 48, sigma: 0.1, lr: 0.05, trainEps: 8, freshEpisodes: true, batteryEps: 24, batteryBase: 750000, hidden: [16, 16], maxSteps: 36600 }) && C.stepsFor(600) === 36600 && C.stepsFor(60) === 4200 && J(C.BRAIN_SEEDS) === J([1, 2, 3, 4, 5, 6, 7, 8]));
    const mine = [...C.VALID, ...C.AUDIT, ...C.HOME_BALLS], earlier = new Set([...P5.VALID, ...P5.AUDIT, ...P7.VALID, ...P7.AUDIT, ...[...P6.TABLE_KS, 0].flatMap((k) => P6.ballsOf(k)), ...P8.VALID, ...P8.AUDIT, ...P8.HOME_BALLS,
        ...P9.VALID, ...P9.AUDIT, ...P9.HOME_BALLS, ...P10.VALID, ...P10.AUDIT, ...P10.HOME_BALLS, ...P11.AUDIT, ...P11.HOME_BALLS]);
    ok("!! NO BALL OF THIS ROUND WAS PLAYED BY ROUNDS 5 TO 11, and all lie above round 11's 1011400 or in 880001-880100", mine.every((s) => !earlier.has(s)) && mine.every((s) => s > 1011400 || (s >= 880001 && s <= 880100)) && earlier.has(1011400) && earlier.has(870100));
    const tables = new Set([0, ...C.AUDIT_TABLES, ...Array.from({ length: 10 }, (_, i) => 341 + i)]), balls = new Set(mine);
    ok("!! THE TRAINER'S BALLS (800 fresh, 24 battery), each on the table of its own seed: none of them a validation, audit or home table or ball", TRAIN_SEEDS.length === 824 && new Set(TRAIN_SEEDS).size === 824 &&
        TRAIN_SEEDS.every((s) => !tables.has(s) && !balls.has(s)), String(Math.min(...TRAIN_SEEDS)));
    const A = C.AUDIT_TABLES.map((k) => C.tableHash(V.makeVariant(k))), OLD = [...[...P6.TABLE_KS, 0].map((k) => C.tableHash(P6.tableOf(k))), ...P8.AUDIT_TABLES.map((k) => C.tableHash(V.makeVariant(k))), ...P9.AUDIT_TABLES.map((k) => C.tableHash(V.makeVariant(k))),
        ...P10.AUDIT_TABLES.map((k) => C.tableHash(V.makeVariant(k))), ...P11.AUDIT_TABLES.map((k) => C.tableHash(V.makeVariant(k))), ...Array.from({ length: 30 }, (_, i) => C.tableHash(V.makeVariant(301 + i)))];
    ok("!! the twelve audit tables are all different, none is round 6's, 8's, 9's, 10's or 11's (audit 201-236, 401-412; validation 301-330) or round 4's, none is a validation table", new Set(A).size === 12 && A.every((h) => !OLD.includes(h)) &&
        Array.from({ length: 10 }, (_, i) => C.tableHash(V.makeVariant(341 + i))).every((h) => !A.includes(h) && !OLD.includes(h)));
    ok("!! the prior records are read by their sha (round 8's, round 10's, round 10's baseline), round 11's context gives round 10's champion and round 8's champion (brain 5), and this round names the same files",
        C.ctxFrom === P11.ctxFrom && createHash("sha256").update(fs.readFileSync(path.join(ENG, P11.PRIOR8))).digest("hex") === P11.PRIOR8_SHA && createHash("sha256").update(fs.readFileSync(path.join(ENG, P11.PRIOR10))).digest("hex") === P11.PRIOR10_SHA &&
        createHash("sha256").update(fs.readFileSync(path.join(ENG, P11.BASE10))).digest("hex") === P11.BASE10_SHA && (() => { const x = C.ctxFrom((f) => fs.readFileSync(path.join(ENG, f))); return x.bad.length === 0 && x.many.seed === 5 && x.long.seed >= 1 && x.long.seed <= 8; })());
    ok("!! the words", Object.keys(C.WORDS).length === 2 && J(C.WORDS.Q1) === J(["TRAINED WITH THE LIMIT AT 600 SECONDS THE BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT ON NEW TABLES", "TRAINED WITH THE LIMIT AT 600 SECONDS THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT ON NEW TABLES",
        "TRAINED WITH THE LIMIT AT 600 SECONDS THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES"]) && J(C.WORDS.Q2) === J(["TRAINING WITH THE LIMIT AT 600 SECONDS KEEPS THE BALL ALIVE LONGER THAN TRAINING WITH IT AT 60 ON NEW TABLES",
        "TRAINING WITH THE LIMIT AT 600 SECONDS KEEPS THE BALL ALIVE SHORTER THAN TRAINING WITH IT AT 60 ON NEW TABLES", "TRAINING WITH THE LIMIT AT 600 SECONDS CANNOT BE TOLD APART FROM TRAINING WITH IT AT 60 ON NEW TABLES"]));
    const bs = C.ballSets();
    ok("!! the 1,300 balls are the twelve audit tables' hundred balls each in order on tables 501 to 512 and then the hundred home balls on table 0 (round 4's)", bs.length === 1300 && bs.slice(0, 1200).every(([s, k], j) => s === C.AUDIT[j] && k === C.auditTable(j)) && bs.slice(1200).every(([s, k], j) => s === C.HOME_BALLS[j] && k === 0) && J(C.groupBalls(12)) === J(bs.slice(1200)) && J(C.groupBalls(0)) === J(bs.slice(0, 100)));
    const note = src("brain/PINBALL12_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the limit, the recipe, the tables, the balls, the repeat, the players, both questions, the expectations, the files",
        /The limit is 600 seconds of play everywhere in this round/.test(note) && /Eight brains, trainer seeds 1 to 8\*\*, and brain 1 trained a second time/.test(note) && /ten fresh tables k = 341 to 350, balls 880001 to 880100/.test(note) &&
        /twelve fresh tables, k = 501 to 512\*\*, 100 balls each, seeds \*\*1020001 to 1021200\*\*/.test(note) && /balls 1021301 to 1021400/.test(note) && /round 10's champion LONG/.test(note) &&
        [...C.WORDS.Q1, C.WORDS.Q2[0], C.WORDS.Q2[2]].every((w) => note.includes(w)) && note.includes("... KEEPS THE BALL ALIVE SHORTER THAN ...") && /Q1 \| word: LONGER 35, CANNOT 40, SHORTER 25/.test(note) && /Q2 \| word: LONGER 55, CANNOT 35, SHORTER 10/.test(note) &&
        /R0 \| .* \| 95/.test(note) && /alpha 0\.01 each, two-sided/.test(note) && note.includes(C.RESULTS) && /takePinball12\.mjs baseline/.test(note));
});

console.log("\n2. THE ENVIRONMENT (R0) AND THE BALL THE AUDIT PLAYS");
section(() => {
    const r0 = C.sameAsRound8(1, 3);
    ok("!! R0: THE ENVIRONMENT AT LIMIT 60 IS ROUND 8'S, TO THE BIT, over three iterations of trainer seed 1 (the registered count) (history and parameters)", r0.kind === "r0" && r0.same === true && r0.round8Hash === r0.newHash && r0.historyLength === 3, r0.newHash.slice(0, 12));
    const e6 = C.makeEnvAt(600)(), e60 = C.makeEnvAt(60)();
    e6.reset(901); e6.step([0, 0, 0]); e60.reset(901); e60.step([0, 0, 0]);
    ok("!! the environment's limit is its argument: the sim of a 600-second environment has a play limit 600 and 36,600 steps, a 60-second one 60 and 4,200 (the variant's own clock is the play clock; its timeLimit field is Infinity)", e6.sim.playLimit === 600 && e6.maxSteps === 36600 && e60.sim.playLimit === 60 && e60.maxSteps === 4200 && e6.limit === 600 && e60.limit === 60);
    const rest = [(LANE_X + W) / 20 - 1, (1.5 + R + 0.01) / 20 - 1, 0, 0, 0, 0];
    ok("!! the first observation is the lane's resting one, round 8's environment's to the bit, whatever the limit and the seed", [600, 60].every((lim) => [1, 901, 1020001].every((s) => J(C.makeEnvAt(lim)().reset(s)) === J(P8.makeEnv().reset(s)) && J(C.makeEnvAt(lim)().reset(s)) === J(rest))));
    const ctx = C.ctxFrom((f) => { try { return fs.readFileSync(path.join(ENG, f)); } catch { return null; } });
    ok("round 10's champion (LONG) is there to roll: the prior records are the committed files", ctx.bad.length === 0 && ctx.long.weights.length > 0, J(ctx.bad));
    const wts = ctx.long.weights, p = new FlightPolicy({ hidden: [16, 16], obsDim: 6, actDim: 3 }); p.setParams(Float32Array.from(wts));
    const roll = (limit, seed) => { const env = C.makeEnvAt(limit)(); let obs = env.reset(seed), info = null; for (let t = 0; t < C.stepsFor(limit); t++) { const o = env.step(p.act(obs)); obs = o.obs; info = o.info; if (o.done) break; } return { env, info }; };
    const seeds = []; for (let s = 1020001; seeds.length < 3 && s < 1020061; s++) if (C.brainBallAt(wts, V.makeVariant(s), s, 600).seconds > 62) seeds.push(s);
    ok("LONG has balls on the audit's own seeds that last past 62 seconds (so a limit of 60 and a limit of 600 differ on them)", seeds.length === 3, J(seeds));
    const long6 = seeds.map((s) => ({ s, ...roll(600, s) })), ref6 = seeds.map((s) => C.brainBallAt(wts, V.makeVariant(s), s, 600)), long60 = seeds.map((s) => ({ s, ...roll(60, s) })), ref60 = seeds.map((s) => C.brainBallAt(wts, V.makeVariant(s), s, 60));
    ok("!! the environment rolled with LONG's policy gives the seconds, points and end of the audit's own ball player (brainBallAt, to its six decimals) at limit 600 AND at limit 60, on three balls that pass 62 seconds",
        long6.every((r, i) => Math.abs(r.info.seconds - ref6[i].seconds) < 1e-5 && r.info.points === ref6[i].points && r.info.end === ref6[i].end) && long60.every((r, i) => Math.abs(r.info.seconds - ref60[i].seconds) < 1e-5 && r.info.points === ref60[i].points && r.info.end === ref60[i].end),
        J(long6.map((r) => r.info.seconds.toFixed(1))) + " " + J(long60.map((r) => r.info.seconds.toFixed(1) + r.info.end)));
    ok("!! at limit 60 the same balls end at 60 by the clock and at 600 they go on past it", long60.every((r) => r.info.end === "time" && r.info.seconds >= 60 - 1e-6 && r.info.seconds < 61) && long6.every((r) => r.info.seconds > 62));
    ok("!! the return of a rolled ball is its seconds of play (the reward is the tick's seconds), at limit 60 and 600", [...long6, ...long60].every((r) => Math.abs(r.env.ret - r.info.seconds) < 1e-9));
    // The baseline and the audit on seven of the 1,300 balls (audit tables first, middle and last, and home) at limit 30: the full ones are minutes of play.
    const all = C.ballSets(), pick = [0, 99, 100, 450, 1199, 1200, 1299].map((i) => all[i]), L = 30, b = C.baseline(ctx, L, pick), brainOf = (pl) => (pl === "LONG" ? ctx.long : ctx.many);
    ok("!! the baseline's record names the simulation, the limit, the plunger, the priors by sha, the committed brains, the thirteen tables by the hash round 6's rule draws, and a player each of LONG, MANY, SCRIPTED and NONE",
        b.kind === "baseline" && b.simHash === C.simHash() && b.limit === L && b.strength === 0.5 && b.prior8Sha === P11.PRIOR8_SHA && b.prior10Sha === P11.PRIOR10_SHA && b.base10Sha === P11.BASE10_SHA && b.longSeed === ctx.long.seed && b.longHash === ctx.long.weightsHash && b.manyHash === ctx.many.weightsHash &&
        J(b.tables) === J([...C.AUDIT_TABLES, 0].map((k) => ({ k, hash: C.tableHash(C.tableOfK(k)) }))) && J(Object.keys(b.players)) === J(["LONG", "MANY", "SCRIPTED", "NONE"]));
    const direct = (pl, [s, k]) => ({ k, ...C.ballAt(pl, brainOf(pl), C.tableOfK(k), s, L) });
    ok("!! every player's ball in the baseline is that player's ball on its own table and seed at the limit given (LONG with round 10's brain, MANY with round 8's, SCRIPTED, NONE), tagged with its table", C.BASE_PLAYERS.every((pl) => J(b.players[pl]) === J(pick.map((x) => direct(pl, x)))));
    ok("!! LONG and MANY are two players (their balls differ somewhere), and SCRIPTED and NONE are two players", J(b.players.LONG) !== J(b.players.MANY) && J(b.players.SCRIPTED) !== J(b.players.NONE), J(C.BASE_PLAYERS.map((pl) => b.players[pl].map((x) => x.seconds.toFixed(1)).join("/"))));
    ok("!! LONG's validation balls are LONG's on the validation tables at the limit given, in the validation order (100 of them)", b.validLong.length === 100 && [0, 1, 13, 99].every((i) => { const v = b.validLong[i], x = C.brainBallAt(ctx.long.weights, V.makeVariant(C.validTable(i)), C.VALID[i], L); return v.s === C.VALID[i] && v.k === C.validTable(i) && v.seconds === x.seconds && v.points === x.points; }));
    const a = C.auditOf({ seed: ctx.long.seed, weights: ctx.long.weights, weightsHash: ctx.long.weightsHash }, L, pick);
    ok("!! the audit's record names its player and its weights and holds each ball on its own table and seed at the limit given", a.kind === "audit" && a.seed === ctx.long.seed && a.weightsHash === ctx.long.weightsHash && J(a.balls) === J(pick.map(([s, k]) => ({ k, ...C.brainBallAt(ctx.long.weights, C.tableOfK(k), s, L) }))));
    ok("!! with no ball list the baseline and the audit play the 1,300 (the defaults are the round's)", /balls = ballSets\(\)\) \{ return \{ kind: "audit"/.test(C.auditOf.toString()) && /limit = LIMIT, balls = ballSets\(\)\) \{/.test(C.baseline.toString()));
});

console.log("\n3. A TRAINING OF A FEW ITERATIONS");
section(() => {
    const a = C.trainBrain(1, TINY), b = C.trainBrain(1, TINY), c = C.trainBrain(2, TINY);
    ok("!! a training is the same twice and another seed is another brain; its record has the validation balls on their tables, its return their mean seconds at limit 600; six inputs",
        a.weightsHash === b.weightsHash && a.validReturn === b.validReturn && c.weightsHash !== a.weightsHash && a.limit === 600 && J(a.valid.map((v) => [v.s, v.k])) === J(C.VALID.map((s, i) => [s, C.validTable(i)])) &&
        Math.abs(a.validReturn - a.valid.reduce((x, v) => x + v.seconds, 0) / 100) < 1e-9 && a.simHash === C.simHash() && a.weights.length === new FlightPolicy({ hidden: [16, 16], obsDim: 6, actDim: 3 }).getParams().length && a.history.length === 3);
    const cut = C.trainBrain(1, TINY, 0.5);
    ok("!! the limit given reaches the trainer's environment AND the validation: a training at a half-second limit has no ball on the validation and none in its own history longer than that: every iteration's average return is 0.5 (a limit that did not arrive would give seconds), while the 600-second training's are above 1", cut.limit === 0.5 && cut.validReturn > 0 && cut.validReturn <= 0.51 && cut.valid.every((v) => v.seconds <= 0.51) && a.validReturn > cut.validReturn && cut.history.length === 3 && cut.history.every((h) => Math.abs(h.avgReturn - 0.5) < 1e-6) && a.history.every((h) => h.avgReturn > 1), `${cut.validReturn.toFixed(3)} against ${a.validReturn.toFixed(3)}`);
    ok("!! the training's environment is the limit's (envFactory makeEnvAt(limit)) and its validation the limit's (validOf(w, limit))", /envFactory: makeEnvAt\(limit\)/.test(C.trainBrain.toString()) && /\.\.\.validOf\(w, limit\)/.test(C.trainBrain.toString()));
    const fromP8 = P8.trainBrain(1, { ...TINY, maxSteps: 4200 });
    ok("!! the lifted limit is what differs: a training at the round's recipe and a training at round 8's are not the same brain when a ball can last past 60 seconds is NOT asserted here (three iterations of a random brain end early); the module's default recipe is the registered one",
        J(C.RECIPE) === J(Object.freeze({ ...P8.RECIPE, maxSteps: 36600 })) && /recipe = RECIPE, limit = LIMIT/.test(C.trainBrain.toString()) && typeof fromP8.weightsHash === "string");
});

console.log("\n4. THE TESTS AND THE CHECKS, ON RECORDS THIS GATE PLANTS");
const HASH = "h".repeat(64), NW = new FlightPolicy({ hidden: [16, 16], obsDim: 6, actDim: 3 }).getParams().length, wts = Array.from({ length: NW }, (_, i) => (i % 5) / 10);
const CTX = { bad: [], long: { seed: 8, weights: wts, weightsHash: "l".repeat(16) }, many: { seed: 5, weights: wts, weightsHash: "m".repeat(16) } };
const ball = ([s, k], seconds, points = 100) => ({ k, s, seconds, points, end: seconds >= 600 ? "time" : "drain", launches: 1, strength: 0.5 });
const sets = C.ballSets(), tabs = [...C.AUDIT_TABLES, 0].map((k) => ({ k, hash: C.tableHash(C.tableOfK(k)) }));
const baseWith = (scr, lng = () => 30) => ({ kind: "baseline", simHash: HASH, limit: 600, strength: 0.5, prior8Sha: P11.PRIOR8_SHA, prior10Sha: P11.PRIOR10_SHA, base10Sha: P11.BASE10_SHA, longSeed: 8, longHash: CTX.long.weightsHash, manyHash: CTX.many.weightsHash,
    tables: tabs, players: { LONG: sets.map((x) => ball(x, lng(x[0]))), MANY: sets.map((x) => ball(x, 30)), SCRIPTED: sets.map((x) => ball(x, scr(x[0]))), NONE: sets.map((x) => ball(x, 5)) }, validLong: C.VALID.map((s, i) => ({ s, k: C.validTable(i), seconds: 30, points: 0 })) });
function planted(x, champ = 1) {
    const out = C.BRAIN_SEEDS.map((s) => ({ kind: "brain", seed: s, recipe: C.RECIPE, limit: 600, simHash: HASH, weights: wts, weightsHash: C.hashWeights(wts), validReturn: s === champ ? 50 : 40 - s, valid: C.VALID.map((v, i) => ({ s: v, k: C.validTable(i), seconds: s === champ ? 50 : 40 - s, points: 0 })), history: [{ it: 0 }, { it: 1 }] }));
    out.push({ ...out[0], kind: "recheck" }, { kind: "r0", seed: 1, iters: 3, same: true }, { kind: "audit", seed: champ, weightsHash: C.hashWeights(wts), balls: sets.map((b) => ball(b, x(b[0]))) });
    return out;
}
section(() => {
    const base = baseWith(() => 40), good = planted(() => 40);
    ok("!! planted whole records pass every check", C.checkRecords(good, base, CTX, HASH).length === 0, J(C.checkRecords(good, base, CTX, HASH)));
    const bad = (m, mut) => { const l = good.map((r) => ({ ...r })); const out = mut(l, { ...base, players: { ...base.players } }) || [l, base]; return C.checkRecords(out[0], out[1], CTX, HASH); };
    ok("!! a brain trained at another limit, with another recipe, or whose weights do not match their hash is refused", bad(0, (l) => { l[0].limit = 60; }).length > 0 && bad(0, (l) => { l[1].recipe = { ...C.RECIPE, iters: 99 }; }).length > 0 && bad(0, (l) => { l[2].weightsHash = "x"; }).length > 0);
    ok("!! a missing or doubled brain, a repeat that is not brain 1 to the bit, a missing or false R0, and a second audit are refused", bad(0, (l) => [l.filter((r) => !(r.kind === "brain" && r.seed === 3)), base]).length > 0 && bad(0, (l) => { l.push({ ...l[4] }); }).length > 0 &&
        bad(0, (l) => { l[8].weightsHash = "z"; }).length > 0 && bad(0, (l) => [l.filter((r) => r.kind !== "r0"), base]).length > 0 && bad(0, (l) => { l[9].same = false; }).length > 0 && bad(0, (l) => { l.push({ ...l[10] }); }).length > 0);
    ok("!! an audit whose weights are not the champion's (the same seed, another hash) is refused", bad(0, (l) => { l[10].weightsHash = "z"; }).length > 0);
    ok("!! an audit by a brain that is not the champion, a ball on another table, a ball above 600 seconds, an end the simulation does not have, or a launch at another strength is refused", bad(0, (l) => { l[10].seed = 2; }).length > 0 &&
        bad(0, (l) => { l[10].balls = l[10].balls.map((b, i) => (i === 7 ? { ...b, k: 502 } : b)); }).length > 0 && bad(0, (l) => { l[10].balls = l[10].balls.map((b, i) => (i === 7 ? { ...b, seconds: 601 } : b)); }).length > 0 &&
        bad(0, (l) => { l[10].balls = l[10].balls.map((b, i) => (i === 7 ? { ...b, end: "lost" } : b)); }).length > 0 && bad(0, (l) => { l[10].balls = l[10].balls.map((b, i) => (i === 7 ? { ...b, strength: 0.7 } : b)); }).length > 0);
    ok("!! a baseline of another simulation, another limit, another prior, or with a player's ball on the wrong table is refused", bad(0, (l, b) => [l, { ...b, simHash: "q" }]).length > 0 && bad(0, (l, b) => [l, { ...b, limit: 60 }]).length > 0 && bad(0, (l, b) => [l, { ...b, prior10Sha: "0" }]).length > 0 &&
        bad(0, (l, b) => [l, { ...b, players: { ...b.players, NONE: b.players.NONE.map((x, i) => (i === 3 ? { ...x, k: 0 } : x)) } }]).length > 0 && bad(0, (l, b) => [l, { ...b, tables: b.tables.slice(1) }]).length > 0 && bad(0, (l, b) => [l, { ...b, validLong: b.validLong.slice(1) }]).length > 0);
    ok("!! a prior record that is not the committed file is refused before anything is weighed", C.checkRecords(good, base, { bad: ["x"] }, HASH).length > 0 && C.checkRecords(good, base, null, HASH).length > 0);
    const word = (ex, scr, lng) => { const R = C.reading(planted(ex), baseWith(scr, lng), CTX, HASH); return R.tests ? [R.tests.Q1.word, R.tests.Q2.word] : R.checks; };
    const W = C.WORDS, hi = () => 80, lo = () => 20;
    ok("!! Q1 reads LONGER when L600 is higher on every ball, SHORTER when lower, CANNOT when equal; Q2 the same against LONG", J(word(hi, lo, lo)) === J([W.Q1[0], W.Q2[0]]) && J(word(lo, hi, hi)) === J([W.Q1[1], W.Q2[1]]) && J(word(hi, hi, hi)) === J([W.Q1[2], W.Q2[2]]));
    const mixed = (j) => (j % 2 === 0 ? 80 : 40);
    ok("!! A TIE COUNTS AGAINST THE CLAIM: 600 balls above and 600 equal is CANNOT with the ties-dropped reading beside it saying LONGER", (() => { const R = C.reading(planted(mixed), baseWith(() => 40), CTX, HASH); return R.tests.Q1.word === W.Q1[2] && R.tests.Q1.dropped.word === W.Q1[0] && R.tests.Q1.ties === 600 && R.tests.Q1.dropped.n === 600; })());
    ok("!! the home balls are described and not weighed, and the baseline's LONG on validation is read for expectation V", (() => { const x = (j) => (j >= 1020001 + 1200 ? 10 : 80); const R = C.reading(planted((j) => (j > 1021200 ? 5 : 80)), baseWith(() => 40, () => 20), CTX, HASH); return R.tests.Q1.word === W.Q1[0] && R.described.homeL600 === 5 && R.described.homeVsS.n === 100 && R.described.homeVsL.n === 100 && R.validLong === 30 && R.champValid === 50 && x(1) === 80; })());
    ok("!! Q2 is against LONG and Q1 against SCRIPTED, and MANY is described only: L600 50 s, SCRIPTED 50, LONG 20, MANY 80 reads Q1 CANNOT and Q2 LONGER, and a ball a hundred seconds above MANY is described, not weighed", (() => {
        const mk = (lng, mny, scr) => { const base = baseWith(() => scr, () => lng); base.players.MANY = sets.map((x) => ball(x, mny)); return C.reading(planted(() => 50), base, CTX, HASH); };
        const R = mk(20, 80, 50), R2 = mk(80, 20, 20); return R.tests.Q1.word === W.Q1[2] && R.tests.Q2.word === W.Q2[0] && R.described.vsMany.below === 1200 && R2.tests.Q1.word === W.Q1[0] && R2.tests.Q2.word === W.Q2[1] && R2.described.vsMany.above === 1200;
    })());
    const edge = (() => { for (let a = 600; a <= 700; a++) { const n = 1200, s = Array.from({ length: n }, (_, i) => (i < a ? 1 : -1)); if (C.signTest(s, 0).p <= 0.01) return a; } return -1; })();
    const atEdge = (hiCount) => { const R = C.reading(planted((j) => ((j - 1020001) % 1200 < hiCount ? 80 : 20)), baseWith(() => 50), CTX, HASH); return R.tests ? R.tests.Q1 : null; };
    ok("!! alpha 0.01 and no other: the smallest count of balls above out of 1,200 whose exact two-sided p is 0.01 or less reads LONGER and one fewer reads CANNOT (the p of the one fewer is above 0.01 and below 0.05)", edge > 600 && atEdge(edge) && atEdge(edge).word === W.Q1[0] && atEdge(edge - 1).word === W.Q1[2] && atEdge(edge - 1).p > 0.01 && atEdge(edge - 1).p < 0.05, String(edge));
    const atLow = (hiCount) => { const R = C.reading(planted((j) => ((j - 1020001) % 1200 < hiCount ? 80 : 20)), baseWith(() => 50), CTX, HASH); return R.tests ? R.tests.Q1 : null; };
    ok("!! the same edge on the other side: 1,200 minus the edge balls above reads SHORTER (the edge below) and one more above reads CANNOT", atLow(1200 - edge) && atLow(1200 - edge).word === W.Q1[1] && atLow(1200 - edge + 1).word === W.Q1[2] && atLow(1200 - edge + 1).p > 0.01 && atLow(1200 - edge + 1).p < 0.05);
    ok("!! balls alive at 60, 120, 300 and 600 seconds are counted with 'at least' (a ball that reached 600 is alive at 600): 300 balls of 600 s and 900 of 100 s read [1200, 300, 300, 300]; the share ending still is counted",
        (() => { const R = C.reading(planted((j) => ((j - 1020001) % 4 === 0 ? 600 : 100)), baseWith(() => 40), CTX, HASH); return J(R.desc.L600.alive) === J([1200, 300, 300, 300]) && R.desc.L600.still === 0 && J(R.desc.SCRIPTED.alive) === J([0, 0, 0, 0]); })());
    ok("the per-table lines are the twelve tables in order, each a hundred balls: planted 80 s on every ball, the same on every table, and the table's own slope and gap from makeVariant", (() => { const R = C.reading(planted(() => 80), baseWith(() => 40), CTX, HASH); return R.perTable.length === 12 && R.perTable.every((x, i) => x.k === 501 + i && x.l600 === 80 && x.scripted === 40 && x.vsS.above === 100 && x.g === V.makeVariant(501 + i).g && x.gap === V.makeVariant(501 + i).gap); })());
    const lines = C.readingLines(C.reading(planted(hi), baseWith(lo, lo), CTX, HASH)).join("\n");
    ok("the reading's lines name both words, the ties-dropped readings, the per-table lines, the alive counts and the champion", lines.includes(W.Q1[0]) && lines.includes(W.Q2[0]) && /ties-dropped reading/.test(lines) && /table  slope/.test(lines) && /alive at 60/.test(lines) && /the champion is brain 1/.test(lines));
    ok("a failed check leaves the tests null and the lines say so", (() => { const R = C.reading(good.slice(0, 5), base, CTX, HASH); return R.tests === null && C.readingLines(R)[0].startsWith("A CHECK FAILED"); })());
});

console.log("\n5. THE COMMAND");
section(() => {
    const t = src("tools/ship/takePinball12.mjs");
    ok("!! the command parses baseline, run [--jobs N], read, brain S (1 to 8), recheck, audit and r0, and refuses the rest", J(C.parseArgs(["baseline"])) === J({ cmd: "baseline" }) && J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(C.parseArgs(["run", "--jobs", "2"])) === J({ cmd: "run", jobs: 2 }) &&
        J(C.parseArgs(["brain", "3"])) === J({ cmd: "brain", seed: 3 }) && C.parseArgs(["brain", "9"]) === null && C.parseArgs(["brain", "0"]) === null && C.parseArgs(["run", "--jobs", "0"]) === null && C.parseArgs(["frobnicate"]) === null && C.parseArgs(null) === null &&
        ["read", "recheck", "audit", "r0"].every((c) => J(C.parseArgs([c])) === J({ cmd: c })));
    ok("!! the command trains nothing without the committed baseline (run checks that the baseline file is there before it spawns a job) and writes the baseline only once", /if \(!fs\.existsSync\(BASE\)\) \{ console\.error\(`\$\{P\.BASELINE\} is not there/.test(t) && /if \(fs\.existsSync\(BASE\)\) \{ console\.error\(`\$\{P\.BASELINE\} is there already/.test(t));
    ok("the command runs R0, every brain not yet in the file, brain 1 again, then the audit, prints no score, and its read uses the committed priors", /todo\.push\(\["r0"\]\)/.test(t) && /todo\.push\(\["brain", String\(s\)\]\)/.test(t) && /todo\.push\(\["recheck"\]\)/.test(t) && /jobOnce\(\["audit"\]\)/.test(t) && /no score is printed/.test(t) && /P\.reading\(linesOf\(\), JSON\.parse\(fs\.readFileSync\(BASE, "utf8"\)\), ctxOfFiles\(\)\)/.test(t));
    ok("the round edits nothing of rounds 8, 10 or 11: pinball12.mjs imports them", /import \* as P8 from "\.\/pinball8\.mjs"/.test(src("tools/ship/pinball12.mjs")) && /import \* as P11 from "\.\/pinball11\.mjs"/.test(src("tools/ship/pinball12.mjs")));
});

console.log(fails ? `\n${fails} FAILED` : "\nall checks pass");
process.exitCode = fails ? 1 : 0;
