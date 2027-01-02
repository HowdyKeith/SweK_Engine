#!/usr/bin/env node
// WebGLEngine/tools/ship/pinballLanes-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE LIT LANES (brain/PINBALL_LANES_WIP.md): the table and its lights (brain/pinball/pinballLanes.mjs), the hand players, the round (tools/ship/pinballLanes.mjs) and, once it has been run, its records.
// Run: node tools/ship/pinballLanes-selfcheck.mjs
"use strict";
import fs from "node:fs"; import path from "node:path"; import { spawnSync } from "node:child_process"; import { fileURLToPath } from "node:url";
import * as L from "../../brain/pinball/pinballLanes.mjs"; import * as P from "./pinballLanes.mjs"; import { HOME, playBallV, scriptedOn } from "../../brain/pinball/pinballVariant.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), J = JSON.stringify, BALLS = Array.from({ length: 12 }, (_, i) => 5000001 + i), sum = (v) => v.reduce((a, b) => a + b, 0);
let bad = 0; const ok = (n, c, d = "") => { if (!c) bad++; console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d === "" ? "" : "   " + String(d).slice(0, 400)}`); }, guard = (n, f) => { try { f(); } catch (e) { ok(n, false, e.message); } };
const game = (opts = {}) => { const g = new L.LaneGame({ seed: 5000001, ...opts }); return g; }, set = (g, x, y, vx, vy) => { Object.assign(g.sim, { x, y, vx, vy }); return g; }, mid = (i) => (L.POSTS[i] + L.POSTS[i + 1]) / 2;

console.log("1. the table");
guard("the table", () => {
    const flips = scriptedOn(HOME), home = BALLS.map((s) => playBallV(HOME, s, L.STRENGTH, flips)), off = BALLS.map((s) => L.playLanes(s, L.hands(), { lanes: false }));
    ok("!! *** WITH THE LANES OFF THE TABLE, EVERY BALL IS ROUND 4'S TO THE BIT, AND NO LIGHT IS EVER LIT ***", home.every((h, i) => h.seconds === off[i].seconds && h.points === off[i].points && h.end === off[i].end && h.launches === off[i].launches) && off.every((b) => !b.lights && !b.through && !b.rows), sum(home.map((h) => h.seconds)).toFixed(3));
    ok("the lanes are four posts more and nothing else, and the committed table is not changed", L.LANES.walls.length === HOME.walls.length + 4 && HOME.walls.every((w, i) => L.LANES.walls[i] === w) && L.LANES.g === HOME.g && L.LANES.bumpers === HOME.bumpers && L.LANES.flippers === HOME.flippers && Object.isFrozen(L.LANES.walls));
    const w = L.POSTS.slice(1).map((x, i) => x - L.POSTS[i]); ok("a ball goes between any two posts, and between the outer ones and the guides", w.every((v) => v > 2 && Math.abs(v - w[0]) < 1e-9) && L.LINE > L.POST_LOW && L.LINE < L.POST_HIGH, J(w));
    const line = BALLS.map((s) => { const g = new L.LaneGame({ seed: s }), c = L.hands(), a = []; while (!g.done) { g.tick(...c(g)); a.push(g.sim.x, g.sim.y); } return a; }), other = BALLS.map((s) => { const g = new L.LaneGame({ seed: s, moves: false }), c = L.hands(), a = []; while (!g.done) { g.tick(...c(g)); g.lit = [true, false, false]; a.push(g.sim.x, g.sim.y); } return a; });
    ok("!! *** THE LIGHTS NEVER TOUCH THE BALL ***", J(line) === J(other), line.map((a) => a.length).join(" "));
});

console.log("2. the lights");
guard("the lights", () => {
    const one = [0, 1, 2].map((i) => { const g = set(game(), mid(i), L.LINE - 0.05, 0, 20); const e = g.tick(false, false); return [J(g.lit), e.lights, g.through]; }), down = set(game(), mid(1), L.LINE + 0.05, 0, -20); down.tick(false, false);
    ok("!! *** A BALL THROUGH A LANE, UP OR DOWN, LIGHTS THAT LANE ***", J(one) === J([["[true,false,false]", 1, 1], ["[false,true,false]", 1, 1], ["[false,false,true]", 1, 1]]) && J(down.lit) === "[false,true,false]", J(one));
    const beside = set(game(), 3, L.LINE - 0.05, 0, 20), near = set(game(), mid(1), L.LINE - 3, 0, 5); beside.tick(false, false); near.tick(false, false); ok("beside the posts, or short of the line, it lights none", !beside.through && !near.through && !beside.lights);
    const lit = (v) => { const g = set(game(), mid(1), L.LINE - 0.05, 0, 20); g.lit = v; const p = g.points, e = g.tick(false, false); return [e, J(g.lit), g.rows, g.points - p]; };
    ok("!! *** ALL THREE LIT IS ONE ROW: COUNTED, 1,000 POINTS, AND THE LIGHTS GO OUT ***", J(lit([true, false, true])) === J([{ lights: 1, rows: 1 }, "[false,false,false]", 1, 1000]), J(lit([true, false, true]))); ok("a lane that is lit already stays lit and counts as nothing new", J(lit([true, true, false])) === J([{ lights: 0, rows: 0 }, "[true,true,false]", 0, 0]), J(lit([true, true, false])));
    const press = (seq, v = [true, false, false], o = {}) => { const g = game(o); g.lit = v; return seq.map(([l, r]) => { g.tick(l, r); return g.lit.map(Number).join(""); }).join(" "); };
    ok("!! *** A BUTTON GOING DOWN MOVES THE PATTERN ONE LANE ITS OWN WAY, ROUND THE END, AND HOLDING IT DOES NOTHING MORE ***", press([[0, 1], [0, 1], [0, 0], [0, 1], [0, 0], [0, 1]].map((v) => v.map(Boolean))) === "010 010 010 001 001 100" && press([[1, 0], [1, 0], [0, 0], [1, 0]].map((v) => v.map(Boolean))) === "001 001 001 010" && press([[true, true]], [true, true, false]) === "110", press([[false, true], [false, true], [false, false], [false, true]]));
    ok("a table whose lights do not move keeps them", press([[true, false], [false, false], [false, true]], [true, false, false], { moves: false }) === "100 100 100");
    const g = set(game(), mid(0), L.LINE - 0.05, 0, 20); g.lit = [true, false, false]; const e = g.tick(false, true); ok("!! a press and a pass in the same sixtieth: the pattern moves first, then the ball lights what is there", e.lights === 1 && J(g.lit) === "[true,true,false]", J(g.lit));
    const o = game(); o.lit = [false, true, false]; ok("a brain is told the six numbers and which lanes are lit", J(o.observe()) === J([...o.sim.observe(), -1, 1, -1]) && o.observe().length === L.OBS && L.OBS === 9);
});

console.log("3. the players");
guard("the players", () => {
    const b = Object.fromEntries(P.HANDS.map((w) => [w, P.handBalls(w, BALLS)])), rows = (w) => sum(b[w].map((v) => v.rows)), plain = P.HANDS.map((w) => { const [m, o] = P.handsOf(w); return BALLS.map((s) => L.playLanes(s, m(), o)); });
    ok("!! *** AIMED COMPLETES MORE ROWS THAN COME BY THEMSELVES, WITH NOT A SECOND'S DIFFERENCE IN PLAY ***", rows("AIMED") > rows("STILL") && b.AIMED.every((v, i) => v.rows >= b.STILL[i].rows) && b.AIMED.every((v, i) => v.seconds === b.STILL[i].seconds && v.through === b.STILL[i].through), `${rows("AIMED")} against ${rows("STILL")} on ${BALLS.length} balls`);
    ok("nearly every pass of AIMED lights a new light", sum(b.AIMED.map((v) => v.lights)) >= 0.95 * sum(b.AIMED.map((v) => v.through)) && sum(b.STILL.map((v) => v.lights)) < 0.85 * sum(b.STILL.map((v) => v.through)), P.HANDS.map((w) => `${sum(b[w].map((v) => v.lights))}/${sum(b[w].map((v) => v.through))}`).join(" ")); ok("FLIPS and STILL play the same balls, and only the lights tell them apart", b.FLIPS.every((v, i) => v.seconds === b.STILL[i].seconds && v.through === b.STILL[i].through) && b.FLIPS.some((v, i) => v.lights !== b.STILL[i].lights));
    ok("!! the quick simulator gives the same balls to the bit", J(plain) === J(P.HANDS.map((w) => b[w])));
    const up = game(), at = [[mid(1), L.LINE - 1, 0, 12], [mid(1), L.LINE + 1, 0, 0], [mid(1), L.LINE - 5, 0, 8], [mid(0), L.LINE + 0.5, 8, 0], [mid(1), L.LINE - 1, 0, -3]].map((v) => L.laneSoon(set(up, ...v).sim)); ok("which lane the ball comes to next, by the law of falling: up, down, not at all, sideways, never again", J(at) === "[1,1,-1,1,-1]", J(at));
});

console.log("4. the trainer");
guard("the trainer", () => {
    const e = new L.LaneEnv(P.PAID), o = e.reset(5000003), act = P.actOf(Array.from({ length: 483 }, (_, i) => Math.sin(i * 12.9898) * 0.8)); let s = { obs: o }, back = 0; do { s = e.step(act(s.obs)); back += s.reward; } while (!s.done); const b = P.play(5000003, L.brainHands(act));
    ok("!! *** A BALL IN TRAINING IS THE BALL THAT IS COUNTED, AND IT IS PAID ITS SECONDS, 5 A LIGHT AND 20 A ROW ***", Math.abs(back - P.paid(b)) < 1e-4 && Math.abs(P.paid({ seconds: 10, rows: 2, lights: 7 }) - 85) < 1e-12 && Math.abs(s.info.seconds - b.seconds) < 1e-6 && s.info.rows === b.rows && s.info.dist === -e.ret && P.PAID.row === 20 && P.PAID.light === 5, `${back.toFixed(4)} ${P.paid(b)}`);
    ok("it starts from the ball at rest with no light, and sees nine numbers", J(o) === J(L.RESTING) && o.length === 9 && e.obsDim === 9 && e.actDim === 3);
    const seen = []; P.play(5000002, L.brainHands((v) => { seen.push(v.slice(6)); return [Math.sin(seen.length) > 0 ? 1 : -1, -1, 0]; }, { untold: true })); const told = []; P.play(5000002, L.brainHands((v) => { told.push(v.slice(6)); return [Math.sin(told.length) > 0 ? 1 : -1, -1, 0]; })); ok("!! untold, it is shown every light as out, and the ball is the same", seen.length === told.length && seen.every((v) => v.every((x) => x === -1)) && told.some((v) => v.some((x) => x === 1)));
    const r = { ...P.RECIPE, iters: 2, pop: 8, trainEps: 2, batteryEps: 2, maxSteps: 400 }, a = P.trainBrain(7, r, BALLS.slice(0, 2)), c = P.trainBrain(7, r, BALLS.slice(0, 2)); ok("a training is the same again to the bit", a.weightsHash === c.weightsHash && a.weights.length === 483 && P.trainBrain(8, r, BALLS.slice(0, 2)).weightsHash !== a.weightsHash, a.weightsHash.slice(0, 16));
    ok("!! the recipe and the balls are the registered ones", J([P.RECIPE.iters, P.RECIPE.pop, P.RECIPE.sigma, P.RECIPE.lr, P.RECIPE.trainEps, P.RECIPE.batteryEps, P.RECIPE.batteryBase, P.RECIPE.hidden, P.BRAIN_SEEDS, P.ALPHA, P.FLIPS, P.FLIP_SEED, P.AUDIT[0], P.AUDIT.at(-1), P.AUDIT.length, P.VALID[0], P.VALID.at(-1), P.VALID.length]) === J([300, 48, 0.1, 0.05, 8, 24, 750000, [16, 16], [1, 2, 3, 4, 5, 6, 7, 8], 0.01, 100000, 20270102, 1030001, 1031200, 1200, 890001, 890200, 200]));
});

console.log("5. the reading");
guard("the reading", () => {
    const six = P.flipTest([1, 1, 1, 1, 1, 1, 0], [0, 0, 0, 0, 0, 0, 0], { flips: 20000 }), even = P.flipTest([1, 0, 1, 0], [0, 1, 0, 1], { flips: 2000 });
    ok("!! *** THE TEST SAYS WHAT CAN BE WORKED OUT BY HAND ***: six balls, all one way, 2 of 64", Math.abs(six.p - 2 / 64) < 0.004 && six.above === 6 && six.below === 0 && six.equal === 1 && Math.abs(six.mean - 6 / 7) < 1e-12 && even.p === 1, J(six));
    const hash = P.simHash(), ball = (s, rows) => ({ s, seconds: 30, rows, lights: 3 * rows, through: 3 * rows + 1, points: 0, end: "drain", launches: 1 }), list = (balls, f) => balls.map((s, i) => ball(s, f(i))), w = (k) => Array.from({ length: 483 }, (_, i) => k + i / 483);
    const brain = (seed, rows, kind = "brain") => { const v = list(P.VALID, () => rows); return { kind, seed, recipe: P.RECIPE, paid: P.PAID, simHash: hash, weights: w(seed), weightsHash: P.hashWeights(w(seed)), history: Array(300).fill(1), minutes: 2, valid: v, validPaid: sum(v.map(P.paid)) / v.length }; };
    const make = (b, u, still, aimed) => [[...P.BRAIN_SEEDS.map((s) => brain(s, s === 3 || s === 5 ? 2 : 1)), brain(1, 1, "recheck"), { kind: "audit", seed: 3, weightsHash: P.hashWeights(w(3)), simHash: hash, BRAIN: list(P.AUDIT, b), UNTOLD: list(P.AUDIT, u) }], { kind: "baseline", simHash: hash, STILL: list(P.AUDIT, still), FLIPS: list(P.AUDIT, still), AIMED: list(P.AUDIT, aimed) }];
    const two = (i) => (i % 2 ? 2 : 1), a = P.reading(...make(two, () => 1, () => 1, () => 3)), z = P.reading(...make(() => 1, two, two, two)), e = P.reading(...make(() => 1, () => 1, () => 1, () => 0)), words = (r) => ["Q1", "Q2", "Q3"].map((q) => P.WORDS[q].indexOf(r[q].word)).join("");
    ok("!! *** EACH QUESTION SAYS MORE, FEWER OR CANNOT TELL, AND EACH AGAINST ITS OWN PLAYER ***", a.checks.length === 0 && words(a) === "010" && words(z) === "111" && words(e) === "202", J([words(a), words(z), words(e), a.checks]));
    ok("the champion is the one paid most, a tie to the lower seed, and brain 1 is held against itself", a.champion === 3 && a.same === true && P.readingLines(a).length === 22 && /^champion: brain 3;/.test(P.readingLines(a)[0]), P.readingLines(a)[0]);
    const spoil = (f) => { const [l, b] = make(two, () => 1, () => 1, () => 3); f(l, b); return P.reading(l, b).checks.length > 0; }, bads = [(l) => l.pop(), (l) => l.shift(), (l) => l.splice(8, 1), (l) => l.push(l[0]), (l) => { l[2].weights[0] += 1; }, (l) => { l[2].recipe = { ...P.RECIPE, iters: 100 }; }, (l) => { l[9].seed = 5; }, (l) => { l[9].BRAIN[7].rows = 9; }, (l) => { l[9].UNTOLD.pop(); }, (l) => { l[4].validPaid += 1; }, (l, b) => { b.simHash = "x"; }, (l, b) => { b.AIMED[3].s = 4; }, (l) => l.push({ kind: "note" })].map(spoil); ok("!! records that are missing, doubled, changed or of another table are not read", bads.every(Boolean), J(bads));
});

console.log("6. the command and the records");
guard("the records", () => {
    const run = (...a) => spawnSync(process.execPath, [path.join(HERE, "takePinballLanes.mjs"), ...a], { encoding: "utf8" }).status; ok("the command refuses what it does not know", [[], ["run", "--jobs", "0"], ["brain", "9"], ["read", "x"], ["fly"]].every((a) => run(...a) === 2));
    const base = path.join(ENG, P.BASELINE), file = path.join(ENG, P.RESULTS); ok("the hand players are recorded", fs.existsSync(base)); const b = JSON.parse(fs.readFileSync(base, "utf8")), at = [0, 599, 1199]; ok("!! and their record is what they play", b.simHash === P.simHash() && P.HANDS.every((w) => J(P.handBalls(w, at.map((i) => P.AUDIT[i]))) === J(at.map((i) => b[w][i]))));
    if (!fs.existsSync(file)) { console.log("  ....  the round has not been run yet"); return; } const l = fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map((v) => JSON.parse(v)); if (!l.some((r) => r.kind === "audit")) { console.log("  ....  the round is not finished"); return; }
    const r = P.reading(l, b), a = l.find((v) => v.kind === "audit"), ch = l.find((v) => v.kind === "brain" && v.seed === a.seed), some = at.map((i) => P.AUDIT[i]); ok("!! *** THE RECORDS ARE WHOLE ***", r.checks.length === 0, J(r.checks)); ok("!! and the champion plays them again to the bit, told and untold", J(P.brainBalls(ch.weights, some)) === J(at.map((i) => a.BRAIN[i])) && J(P.brainBalls(ch.weights, some, true)) === J(at.map((i) => a.UNTOLD[i])));
});
console.log(bad ? `\n${bad} FAIL` : "\nall checks pass"); process.exitCode = bad ? 1 : 0;
