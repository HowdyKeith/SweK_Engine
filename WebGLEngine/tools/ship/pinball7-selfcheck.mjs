// WebGLEngine/tools/ship/pinball7-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE GATE OF PINBALL ROUND 7 (brain/PINBALL7_WIP.md): can a brain play from a picture of the table? It checks the round's numbers and balls, the
// picture (brain/pinball/pinballImage.mjs: the fast drawing against the plain one, known cells, the two frames), the environment (round 5's TIME
// environment to the bit for the same actions), the baseline, a training of a few iterations, the tests on records it plants itself, and the
// command. It trains nothing at the round's recipe and reads no record of the round's above the verdict's marker.
//
// SABOTAGES (each run, then restored by hash; reds in brackets):
//   Z1 the grid 10 by 10 [10] | Z2 4 x 4 points a cell [2] | Z3 the flippers not drawn in the fast drawing [2] | Z4 the ball's radius doubled in the fast drawing [2] | Z5 one
//   picture, the previous one zero [1] | Z6 the first observation's second half empty [1] | Z7 the return pays for points [3] | Z8 the plunger at 0.7 [3] | Z9 round 5's battery [2] |
//   Z10 round 6's balls as the audit [5] | Z11 Q2 against SCRIPTED [1] | Z12 alpha 0.05 [2] | Z13 the champion the last best on a tie [1] | Z14 the baseline's TIME not checked
//   against round 5's brain [1] | Z15 the picture left out of the hash [0 at first: the check only compared the hash with round 5's, which it still differs from; a check that
//   another picture file is another hash added; 1] | Z16 the command trains without the baseline [1] | Z17 an expectation moved [1] | Z18 the gate reads the baseline before the
//   marker [1]. All 18 red, one after an added check.
//   THE VERDICT (section 7, after the read): V1 the results file's sha changed [1] | V2 a pinned reading line changed [1] | V3 Q1's word taken as SHORTER [1] |
//   V4 Q2's counts said 212 to 281 [1] | V5 the ties-dropped Q2 p said 1.9e-2 [1] | V6 the balls played again by brain 1 [1] | V7 a ball played again against the
//   next ball's record [1] | V8 an expectation moved in the result [1] | V9 the run said to have restarted [1] | V10 the row still says TAKEN [1] | V11 the gate
//   trains after the marker [1]. All 11 red. A worker restart killed the first run during V5 and left that sabotage in place; it was put back by hand, the gate
//   passed again, and V5 to V11 were run afresh.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import * as C from "./pinball7.mjs";
import * as P1 from "./pinball.mjs";
import * as P2 from "./pinball2.mjs";
import * as P3 from "./pinball3.mjs";
import * as P4 from "./pinball4.mjs";
import * as P5 from "./pinball5.mjs";
import * as P6 from "./pinball6.mjs";
import * as I from "../../brain/pinball/pinballImage.mjs";
import { FlightPolicy } from "../../brain/rl/dockPolicy.js";
import { PinballSim3, playBall3 } from "../../brain/pinball/pinballTable3.mjs";
import { scripted } from "../../brain/pinball/pinballPlayers.mjs";
import { R as BALL_R, FLIP_REST } from "../../brain/pinball/pinballSim.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const TINY = Object.freeze({ ...C.RECIPE, iters: 2, pop: 4, trainEps: 1, batteryEps: 2 });
const TIME5 = C.timeBrainOf(src(P5.RESULTS).split("\n").filter(Boolean).map((l) => JSON.parse(l)));
const NWEIGHTS = new FlightPolicy({ hidden: [16, 16], obsDim: 400, actDim: 3 }).getParams().length;
console.log("pinball7-selfcheck -- pinball round 7 (a brain that sees the table): the numbers, the picture, the environment, a training, the tests, the command\n");

console.log("1. THE ROUND'S NUMBERS AND BALLS");
section(() => {
    ok("!! trainer seeds 1 to 8; round 2's recipe with its battery from 740000; a 400 -> 16 -> 16 -> 3 network of 6,739 weights", J(C.BRAIN_SEEDS) === J([1, 2, 3, 4, 5, 6, 7, 8]) && J({ ...C.RECIPE, batteryBase: P2.RECIPE.batteryBase }) === J(P2.RECIPE) && C.RECIPE.batteryBase === 740000 &&
        C.RECIPE.iters === 100 && C.RECIPE.pop === 48 && I.OBS_DIM_IMG === 400 && NWEIGHTS === 400 * 16 + 16 + 16 * 16 + 16 + 16 * 3 + 3);
    ok("!! validation balls 840001-840100, audit balls 970001-970600, the plunger 0.5, alpha 0.01, the files, round 5's records by their sha", J(C.VALID) === J(Array.from({ length: 100 }, (_, k) => 840001 + k)) && J(C.AUDIT) === J(Array.from({ length: 600 }, (_, k) => 970001 + k)) &&
        C.STRENGTH === 0.5 && C.ALPHA === 0.01 && C.BASELINE === "brain/pinball7Baseline.json" && C.RESULTS === "brain/pinball7Round.jsonl" && C.PRIOR_SHA === P6.PRIOR_SHA && TIME5 && TIME5.seed === 1);
    const train = []; for (let it = 0; it < C.RECIPE.iters; it++) for (let k = 0; k < C.RECIPE.trainEps; k++) train.push(5000 + 104729 * (it + 1) + 17 * k);
    const battery = Array.from({ length: C.RECIPE.batteryEps }, (_, k) => C.RECIPE.batteryBase + 17 * k);
    const earlier = new Set([...P1.VALID, ...P1.AUDIT, ...P2.VALID, ...P2.AUDIT, ...P3.BALLS, ...P4.BALLS, ...P5.VALID, ...P5.AUDIT, ...P6.TABLE_KS.flatMap((k) => P6.ballsOf(k)), ...P6.ballsOf(0),
        ...[P1.RECIPE.batteryBase, P2.RECIPE.batteryBase, P5.RECIPE.batteryBase].flatMap((b) => Array.from({ length: 24 }, (_, k) => b + 17 * k))]);
    const own = new Set([...train, ...battery, ...C.VALID]);
    ok("!! NO AUDIT BALL IS A TRAINING, BATTERY OR VALIDATION BALL OF THIS ROUND, NOR ANY BALL OF ROUNDS 1 TO 6; no validation ball is a training or battery ball", C.AUDIT.every((s) => !own.has(s) && !earlier.has(s)) &&
        C.VALID.every((s) => !train.includes(s) && !battery.includes(s) && !earlier.has(s)) && battery.every((s) => !earlier.has(s)) && earlier.size >= 3400, `${earlier.size} earlier balls`);
    ok("!! the words, two questions", J(C.WORDS.Q1) === J(["THE BRAIN THAT SEES THE TABLE KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT", "THE BRAIN THAT SEES THE TABLE KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT", "THE BRAIN THAT SEES THE TABLE CANNOT BE TOLD APART FROM THE SCRIPT ON TIME"]) &&
        J(C.WORDS.Q2) === J(["SEEING THE TABLE KEEPS THE BALL ALIVE LONGER THAN BEING TOLD THE BALL'S POSITION", "SEEING THE TABLE KEEPS THE BALL ALIVE SHORTER THAN BEING TOLD THE BALL'S POSITION", "SEEING THE TABLE CANNOT BE TOLD APART FROM BEING TOLD THE BALL'S POSITION ON TIME"]));
    const note = src("brain/PINBALL7_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the grid, the samples, the two pictures, the seeds, both tests, the expectations, the files", /\*\*10 columns by 20 rows\*\* \(cells 2 x 2 units\)/.test(note) && /6 x 6 evenly spaced sample points/.test(note) && /\*\*400 numbers, and nothing else\*\*/.test(note) &&
        /battery seed \*\*740000\*\*/.test(note) && /seeds \*\*840001 to 840100\*\*/.test(note) && /seeds \*\*970001 to 970600\*\* \(600\)/.test(note) && /Q1: SHORTER 60, CANNOT 37, LONGER 3\./.test(note) && /Q2: SHORTER 55, CANNOT 42, LONGER 3\./.test(note) &&
        C.WORDS.Q1.concat(C.WORDS.Q2).every((w) => note.includes("`" + w + "`")) && note.includes(C.RESULTS));
});

console.log("\n2. THE PICTURE");
section(() => {
    ok("!! a grid of 10 columns by 20 rows of 2-unit cells, 6 x 6 points a cell", I.COLS === 10 && I.ROWS === 20 && I.CELL === 2 && I.SAMPLES === 6 && I.PIXELS === 200);
    let cells = 0, diff = 0, maxv = 0;
    for (const s of [1, 2]) { const sim = new PinballSim3({ seed: s, strength: 0.5 }); let k = 0; while (!sim.done) { sim.tick(...scripted(sim.observe(), sim)); if (k++ % 11 === 0) { const a = I.drawTable(sim), b = I.drawTablePlain(sim); for (let i = 0; i < 200; i++) { cells++; if (a[i] !== b[i]) diff++; maxv = Math.max(maxv, a[i]); } } } }
    ok("!! THE FAST DRAWING IS THE PLAIN ONE: every cell of every 11th frame of two scripted balls, exactly, every value in [0, 1]", diff === 0 && cells > 20000 && maxv <= 1, `${cells} cells`);
    const at = (x, y) => { const sim = new PinballSim3({ seed: 1, strength: 0.5 }); sim.x = x; sim.y = y; return I.drawTable(sim); };
    const flipOnly = at(-50, -50), ball = at(9, 21), sub = (a, b) => a.map((v, i) => v - b[i]);
    const onlyBall = sub(ball, flipOnly), inside = (x, y) => { let n = 0; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if (Math.hypot((4 * 2 + (i + 0.5) / 3) - x, (10 * 2 + (j + 0.5) / 3) - y) < BALL_R) n++; return n / 36; };
    ok("!! a ball at the centre of cell (4, 10) lights that cell alone, by the share of its points inside the ball", Math.abs(onlyBall[10 * 10 + 4] - inside(9, 21)) < 1e-12 && onlyBall[10 * 10 + 4] > 0 && onlyBall.filter((v) => v !== 0).length === 1, J(onlyBall[104]));
    const edge = sub(at(10, 21), flipOnly);
    ok("!! a ball on the line between two cells lights both, the same", edge[104] > 0 && Math.abs(edge[104] - edge[105]) < 1e-12 && edge.filter((v) => v !== 0).length === 2);
    const sim = new PinballSim3({ seed: 1, strength: 0.5 }); sim.x = -50; sim.y = -50; const rest = I.drawTable(sim); sim.flip[0].ang = 0.4; const up = I.drawTable(sim);
    ok("!! the flippers are drawn where they are: at rest in the bottom rows, and a raised left flipper changes the picture", flipOnly.slice(0, 40).some((v) => v > 0) && flipOnly.slice(60).every((v) => v === 0) && J(rest) !== J(up) && sim.flip[1].ang === FLIP_REST);
    const noBumpers = (() => { const s = new PinballSim3({ seed: 1, strength: 0.5 }); s.x = 6; s.y = 26; return I.drawTable(s); })();
    const onB = sub(noBumpers, flipOnly), off = sub(at(8, 24), flipOnly), lit = onB.filter((v) => v > 0).length;   // (8, 24) is one cell right and one down of (6, 26), on no bumper
    ok("!! the walls and bumpers are not drawn: a ball on a bumper's centre (a corner of four cells) lights those four alone, as the same ball one cell away on bare table does", lit === 4 && J(onB.filter((v) => v > 0)) === J(off.filter((v) => v > 0)) &&
        onB.every((v, i) => v === 0 || off[i - 10 + 1] === v), J([lit, onB.reduce((x, y) => x + y, 0).toFixed(3)]));
});

console.log("\n3. THE ENVIRONMENT AND THE BASELINE");
section(() => {
    const readAlt = (f) => (f === C.IMAGE_FILE ? Buffer.from("another picture") : fs.readFileSync(path.join(ENG, f)));   // added after sabotage Z15 stayed green
    ok("!! the table and environment are round 5's with this round's picture (the records are bound to that hash: another picture file is another hash)", C.simHash() !== P5.simHash() && C.simHash(readAlt) !== C.simHash() && C.IMAGE_FILE === "brain/pinball/pinballImage.mjs" && C.makeEnv().obsDim === 400);
    const alt = (t) => [t % 7 < 3 ? 1 : -1, t % 5 < 2 ? 1 : -1, t % 3 - 1];
    const diff = [1, 2, 3].filter((s) => { const a = C.makeEnv(), b = P5.makeEnv("TIME")(); a.reset(s); b.reset(s); let ra, rb; for (let t = 0; t < 4200; t++) { ra = a.step(alt(t)); rb = b.step(alt(t)); if (ra.done || rb.done) break; } return J(ra.info) !== J(rb.info) || ra.done !== rb.done || Math.abs(a.ret - b.ret) > 1e-9; });
    ok("!! GIVEN THE SAME ACTIONS, THE PICTURE ENVIRONMENT PLAYS EVERY BALL AS ROUND 5'S TIME ENVIRONMENT DOES (seconds, points, end, launches, return), the plunger fixed at 0.5", diff.length === 0, J(diff));
    const e = C.makeEnv(); const o0 = e.reset(5), r1 = e.step([-1, -1, 0]), r2 = e.step([-1, -1, 0]);
    ok("!! the observation is this picture then the one before: the first shows the lane's ball twice; each next one's second half is the last one's first", o0.length === 400 && J(o0.slice(0, 200)) === J(o0.slice(200)) &&
        J(r1.obs.slice(200)) === J(o0.slice(0, 200)) && J(r2.obs.slice(200)) === J(r1.obs.slice(0, 200)) && J(r2.obs.slice(0, 200)) === J(Array.from(I.drawTable(e.sim))) && e.firstStrength === 0.5);
    const w = Array.from(new FlightPolicy({ hidden: [16, 16], obsDim: 400, actDim: 3, seed: 9 }).getParams()), b = C.brainBall(w, 12);
    ok("!! a brain's ball is its environment's: return = seconds of play, launched at 0.5", Math.abs(b.ret - b.seconds) < 1e-6 && b.strength === 0.5 && b.s === 12);
    const bl = C.baseline(TIME5), sc = playBall3(970001, 0.5, scripted), { ret, ...t5 } = P5.brainBall(TIME5.weights, 970002, "TIME");
    ok("!! the baseline is round 5's TIME brain, SCRIPTED and NONE on every audit ball at 0.5, bound to this table and picture", bl.simHash === C.simHash() && bl.strength === 0.5 && bl.priorSha === C.PRIOR_SHA && bl.timeHash === TIME5.weightsHash &&
        C.BASE_PLAYERS.every((p) => J(bl.players[p].map((x) => x.s)) === J(C.AUDIT)) && bl.players.SCRIPTED[0].seconds === sc.seconds && J(bl.players.TIME[1]) === J(t5) && C.checkRecords([], bl, TIME5).every((x) => !/baseline/.test(x)));
});

console.log("\n4. A TRAINING (a few iterations)");
section(() => {
    const a = C.trainBrain(1, TINY), b = C.trainBrain(1, TINY), c = C.trainBrain(2, TINY);
    ok("!! a training is the same twice, gives a 400-input network, and is played on the validation balls with the time return", a.weightsHash === b.weightsHash && a.validReturn === b.validReturn && a.weights.length === NWEIGHTS && J(a.valid.map((v) => v.s)) === J(C.VALID) &&
        Math.abs(a.validReturn - a.valid.reduce((x, v) => x + v.seconds, 0) / 100) < 1e-6 && a.simHash === C.simHash() && c.weightsHash !== a.weightsHash);
});

console.log("\n5. THE TESTS, ON RECORDS THIS GATE PLANTS");
const HASH = "h".repeat(64), TB = { seed: 1, weightsHash: "t".repeat(16) };
const ball = (s, seconds) => ({ s, seconds, points: 100, end: seconds >= 60 ? "time" : "drain", launches: 1, strength: 0.5 });
const baseWith = (scr, tim = () => 30) => ({ kind: "baseline", simHash: HASH, strength: 0.5, priorSha: C.PRIOR_SHA, timeHash: TB.weightsHash, players: { TIME: C.AUDIT.map((s) => ball(s, tim(s))), SCRIPTED: C.AUDIT.map((s) => ball(s, scr(s))), NONE: C.AUDIT.map((s) => ball(s, 5)) } });
const wts = Array.from({ length: NWEIGHTS }, (_, i) => (i % 7) / 10);
function planted(imgSec, valid = () => 1) {
    const out = C.BRAIN_SEEDS.map((s) => ({ kind: "brain", seed: s, recipe: C.RECIPE, simHash: HASH, weights: wts, weightsHash: C.hashWeights(wts), validReturn: valid(s), valid: C.VALID.map((v) => ({ s: v, seconds: 1, points: 0 })) }));
    out.push({ ...out[0], kind: "recheck" }); const ch = C.champion(out.filter((r) => r.kind === "brain"));
    out.push({ kind: "audit", seed: ch.seed, weightsHash: ch.weightsHash, balls: C.AUDIT.map((s) => ball(s, imgSec(s))) });
    return out;
}
const firstK = (n) => (s) => s < 970001 + n;
section(() => {
    const B = baseWith(() => 30);
    const at = (k) => C.reading(planted((s) => (firstK(k)(s) ? 31 : 29)), B, TB, HASH).tests.Q1, lo = (k) => C.reading(planted((s) => (firstK(k)(s) ? 29 : 31)), B, TB, HASH).tests.Q1;
    ok("!! Q1 at 0.01 both ways: 333 to 267 is told (LONGER, and SHORTER the other way); 332 to 268 is not", at(333).word === C.WORDS.Q1[0] && at(332).word === C.WORDS.Q1[2] && lo(333).word === C.WORDS.Q1[1] && lo(332).word === C.WORDS.Q1[2], J([at(333).p, at(332).p]));
    const q2 = C.reading(planted(() => 31), baseWith(() => 30, (s) => (firstK(400)(s) ? 32 : 31)), TB, HASH).tests.Q2;
    ok("!! Q2 is IMG against TIME, not against SCRIPTED: below TIME on 400, equal on 200 is SHORTER", q2.below === 400 && q2.ties === 200 && q2.above === 0 && q2.word === C.WORDS.Q2[1]);
    const tie = C.reading(planted(() => 30), B, TB, HASH).tests.Q1;
    ok("!! a tie is not a ball above: 600 equal is CANNOT, p 1", tie.ties === 600 && tie.p === 1 && tie.word === C.WORDS.Q1[2]);
    const ch = C.reading(planted(() => 31, (s) => (s === 3 || s === 6 ? 7 : 1)), B, TB, HASH);
    ok("!! the champion is the best validation return, the first on a tie", ch.champ === 3);
    const L = C.readingLines(C.reading(planted(() => 31), B, TB, HASH));
    ok("readingLines prints the checks, the validation, four players, both tests with their words, the no-correction line, the described line", L.length === 1 + 1 + 1 + 4 + 4 + 1 + 1 && /^Q1 \(seconds of play, IMG against SCRIPTED, the same ball\): 600 above, 0 below, 0 equal; /.test(L[7]) && L[11] === `  (${C.NO_CORRECTION})` && /^described: on seconds, IMG against NONE /.test(L[12]), J(L.slice(7, 13)));
    const G = () => planted(() => 31), X = (f) => { const x = G(); f(x); return x; };
    const broke = [
        ["a brain missing", X((x) => x.splice(2, 1))],
        ["a brain twice", X((x) => x.splice(3, 0, { ...x[3] }))],
        ["a brain with another recipe", X((x) => { x[3] = { ...x[3], recipe: P2.RECIPE }; })],
        ["a brain on another table or picture", X((x) => { x[4] = { ...x[4], simHash: "x" }; })],
        ["weights of a six-input network", X((x) => { const w6 = Array.from(new FlightPolicy({ hidden: [16, 16], obsDim: 6, actDim: 3 }).getParams()); x[5] = { ...x[5], weights: w6, weightsHash: C.hashWeights(w6) }; })],
        ["weights not matching their hash", X((x) => { x[6] = { ...x[6], weightsHash: "0" }; })],
        ["validation on other balls", X((x) => { x[7] = { ...x[7], valid: x[7].valid.slice(1) }; })],
        ["a recheck that differs", X((x) => { const i = x.findIndex((r) => r.kind === "recheck"); x[i] = { ...x[i], validReturn: 9 }; })],
        ["no recheck", X((x) => { x.splice(x.findIndex((r) => r.kind === "recheck"), 1); })],
        ["the audit by a brain that is not the champion", X((x) => { const i = x.findIndex((r) => r.kind === "audit"); x[i] = { ...x[i], seed: 2 }; })],
        ["an audit ball missing", X((x) => { const i = x.findIndex((r) => r.kind === "audit"); x[i] = { ...x[i], balls: x[i].balls.slice(1) }; })],
        ["an audit ball at full strength", X((x) => { const i = x.findIndex((r) => r.kind === "audit"); x[i] = { ...x[i], balls: x[i].balls.map((b, j) => (j === 4 ? { ...b, strength: 1 } : b)) }; })],
        ["a record of no registered kind", X((x) => x.push({ kind: "header" }))],
    ];
    ok("!! checkRecords: nothing on the planted good set; something on every broken one, on another baseline, on another TIME brain and without round 5's brain", C.checkRecords(G(), B, TB, HASH).length === 0 && broke.every(([, L2]) => C.checkRecords(L2, B, TB, HASH).length > 0) &&
        C.checkRecords(G(), { ...B, simHash: "y" }, TB, HASH).length > 0 && C.checkRecords(G(), { ...B, timeHash: "z" }, TB, HASH).length > 0 && C.checkRecords(G(), B, null, HASH).length > 0 &&
        C.checkRecords(G(), { ...B, players: { ...B.players, TIME: B.players.TIME.slice(1) } }, TB, HASH).length > 0, J(broke.filter(([, L2]) => !C.checkRecords(L2, B, TB, HASH).length).map(([n]) => n)));
    ok("!! a broken record set is refused by name and nothing is weighed", broke.every(([, L2]) => { const r = C.reading(L2, B, TB, HASH); return r.tests === null && C.readingLines(r)[0] === "A CHECK FAILED, AND THE READING IS NOT WEIGHED:"; }));
});

console.log("\n6. THE COMMAND");
section(() => {
    ok("!! the command's words: baseline, run (with --jobs N), read, brain S, recheck, audit -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(C.parseArgs(["brain", "8"])) === J({ cmd: "brain", seed: 8 }) &&
        J(C.parseArgs(["run", "--jobs", "3"])) === J({ cmd: "run", jobs: 3 }) && [["brain", "9"], ["brain", "01"], ["brain"], ["audit", "x"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takePinball7.mjs");
    ok("!! the command is this round's: the baseline once and before training, round 5's records by their sha, every brain once, brain 1 again, the champion's audit after, no score printed",
        /import \* as P from "\.\/pinball7\.mjs"/.test(c) && /is there already: the bar is recorded once/.test(c) && /if \(!fs\.existsSync\(BASE\)\) \{ console\.error\(`\$\{P\.BASELINE\} is not there: the bar is recorded and committed before any training/.test(c) &&
        /=== P\.PRIOR_SHA \? P\.timeBrainOf\(/.test(c) && /for \(const s of P\.BRAIN_SEEDS\) if \(!have\.some/.test(c) && /\{ \.\.\.P\.trainBrain\(P\.BRAIN_SEEDS\[0\]\), kind: "recheck" \}/.test(c) &&
        /P\.auditOf\(P\.champion\(brains\)\)/.test(c) && /no score is printed/.test(c) && !/pinball[1-6]\.mjs/.test(c));
    const me = src("tools/ship/pinball7-selfcheck.mjs").split("// ==" + "= THE VERDICT")[0];
    const calls = [...me.matchAll(/C\.trainBrain\(([^)]*)\)/g)].map((m) => m[1]);
    ok("!! THIS GATE TRAINS ONLY WITH A RECIPE OF A FEW ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", calls.length === 3 && calls.every((x) => /, TINY$/.test(x)) && !/path\.join\(ENG, C\.(RESULTS|BASELINE)\)|src\(C\.(RESULTS|BASELINE)\)/.test(me) && !new RegExp("child" + "_process").test(me), J(calls));
});

// === THE VERDICT (brain/PINBALL7_WIP.md section 8): the only reads of the round's records are below this line
console.log("\n7. THE VERDICT (the whole results file was committed at 0b407e1f5 before it was read, and is read here from the file; three of the champion's audit balls played again)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
    const R = C.reading(lines, JSON.parse(src(C.BASELINE)), TIME5);
    ok("!! the results file is the one the run wrote: 10 records (8 brains, the recheck, the audit), sha256 90d75eb5c5988fd8...", lines.length === 10 && createHash("sha256").update(bytes).digest("hex") === "90d75eb5c5988fd841ddee48a33b5e6d49c4eaac957c8d44fa1bc9d31617d212");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(C.readingLines(R)) === J([
        "the checks hold: 8 IMG brains once with the recipe on round 4's table and the picture, brain 1 the same twice, the champion the one the records choose, the baseline round 5's TIME brain 1, SCRIPTED and NONE, every audit ball once for every player, every launch at 0.5",
        "IMG validation mean return by brain: 1 40.92, 2 41.66, 3 38.86, 4 34.55, 5 39.46, 6 40.24, 7 36.06, 8 38.94; the champion is brain 2",
        "player     mean s  median s  mean pts  median pts  alive at 60 s",
        "IMG         38.02     39.09      1494        1500            204",
        "TIME        41.52     50.26      1679        1800            269",
        "SCRIPTED    41.99     53.57      1029         900            267",
        "NONE         6.45      5.83       197         100              0",
        "Q1 (seconds of play, IMG against SCRIPTED, the same ball): 234 above, 281 below, 85 equal; exact two-sided p 1.000e+0",
        "  THE BRAIN THAT SEES THE TABLE CANNOT BE TOLD APART FROM THE SCRIPT ON TIME",
        "Q2 (seconds of play, IMG against TIME, the same ball): 212 above, 282 below, 106 equal; exact two-sided p 1.000e+0",
        "  SEEING THE TABLE CANNOT BE TOLD APART FROM BEING TOLD THE BALL'S POSITION ON TIME",
        "  (two tests at alpha 0.01 each, no correction across them)",
        "described: on seconds, IMG against NONE 571 above, 23 below, 6 equal; on points, IMG against SCRIPTED 371 above, 203 below, 26 equal"]), J(C.readingLines(R).slice(7, 11)));
    ok("!! *** Q1 THE BRAIN THAT SEES THE TABLE CANNOT BE TOLD APART FROM THE SCRIPT ON TIME (234 to 281, 85 equal) ***", R.tests.Q1.word === C.WORDS.Q1[2] && R.tests.Q1.above === 234 && R.tests.Q1.below === 281 && R.tests.Q1.ties === 85);
    ok("!! *** Q2 SEEING THE TABLE CANNOT BE TOLD APART FROM BEING TOLD THE BALL'S POSITION ON TIME (212 to 282, 106 equal) ***", R.tests.Q2.word === C.WORDS.Q2[2] && R.tests.Q2.above === 212 && R.tests.Q2.below === 282 && R.tests.Q2.ties === 106);
    const d1 = P6.signTest([...Array(234).fill(1), ...Array(281).fill(-1)], 0).p, d2 = P6.signTest([...Array(212).fill(1), ...Array(282).fill(-1)], 0).p;
    ok("!! the note's ties-dropped readings are the arithmetic: 234 to 281 alone is p 4.3e-2, 212 to 282 alone p 1.9e-3", d1 > 4.25e-2 && d1 < 4.35e-2 && d2 > 1.85e-3 && d2 < 1.95e-3, `${d1.toExponential(3)} ${d2.toExponential(3)}`);
    const champ = lines.find((r) => r.kind === "brain" && r.seed === 2), audit = lines.find((r) => r.kind === "audit"), diff = [];
    for (const i of [0, 299, 599]) { const { ret, ...again } = C.brainBall(champ.weights, C.AUDIT[i]); if (J(again) !== J(audit.balls[i])) diff.push(C.AUDIT[i]); }
    ok("!! PLAYED AGAIN AFTER THE READING (chosen before it: the first, middle and last audit balls): the champion's balls 970001, 970300 and 970600 give their records to the bit", audit.seed === 2 && audit.weightsHash === champ.weightsHash && diff.length === 0, J(diff));
    const note = src("brain/PINBALL7_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 8. The result"));
    ok("the registration's RESULT SECTION (section 8) carries both words, the commit, the run, the tie rule said plainly, the after-seeing part, every expectation against what came",
        /## 8\. The result/.test(note) && res.includes(`\`${R.tests.Q1.word}\``) && res.includes(`\`${R.tests.Q2.word}\``) && /0b407e1f5/.test(res) && /in one run of 157\.7 minutes, with no restart/.test(res) &&
        /\*\*Said plainly, both CANNOTs are partly the tie rule's\.\*\*/.test(res) && /Q2 is 212 to 282, p 1\.9e-3, and the word would be SHORTER/.test(res) && /\*\*Read after seeing the scores, and not tested:\*\*/.test(res) &&
        /Q1 SHORTER \(60\): \*\*did not come\*\*/.test(res) && /Q1 CANNOT \(37\): \*\*came\*\*/.test(res) && /Q1 LONGER \(3\): \*\*did not come\*\*/.test(res) &&
        /Q2 SHORTER \(55\): \*\*did not come\*\*/.test(res) && /Q2 CANNOT \(42\): \*\*came\*\*/.test(res) && /Q2 LONGER \(3\): \*\*did not come\*\*/.test(res) && /The champion is brain 2/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "swek-brains-play-pinball"')[1].split("},")[0];
    ok("the backlog row says round 7 is DONE, names section 8, both words and the tie rule", /ROUND 7 DONE -- read 2026-12-17 \(brain\/PINBALL7_WIP\.md section 8, results 0b407e1f5\): THE BRAIN THAT SEES THE TABLE CANNOT BE TOLD APART FROM THE SCRIPT ON TIME .*SEEING THE TABLE CANNOT BE TOLD APART FROM BEING TOLD THE BALL'S POSITION ON TIME .*Q2 p 1\.9e-3, which would read SHORTER/.test(row) && /round 7 was TAKEN 2026-12-16/.test(row) && !/ROUND 7 TAKEN/.test(row));
    const post = src("tools/ship/pinball7-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing, runs no audit and starts no process: it plays three balls again", !/C\.(trainBrain|auditOf)\(/.test(post) && (post.match(/C\.brainBall\(/g) || []).length === 1 && !new RegExp("child" + "_process|spa" + "wn\\(").test(post));
});
console.log(`\npinball7-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
