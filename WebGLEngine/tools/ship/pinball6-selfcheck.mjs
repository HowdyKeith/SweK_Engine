// WebGLEngine/tools/ship/pinball6-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE GATE OF PINBALL ROUND 6 (brain/PINBALL6_WIP.md): does round 5's TIME brain carry over to variant tables? It checks the round's numbers and
// balls, the variant simulation (round 4's table played to the bit through it, by the script and by round 5's brain), the drawing rule, the
// log-space sign test against voxelHome's, the tests on records it plants itself, and the command. It plays no ball of the round's and reads no
// record of the round's above the verdict's marker.
//
// SABOTAGES (each run, then restored by hash; reds in brackets):
//   X1 the slope left at 25 in the variant simulation [1] | X2 the variant's bumpers ignored, round 4's played [0 at first: no check hit a variant's own bumper; one placed under a
//   falling ball added; 1] | X3 the flippers not moved by the gap [1] | X4 the inlanes not moved with the flippers [1] | X5 the bumper gap not kept [1] | X6 the slope drawn from
//   [20, 40] [1] | X7 the script told round 4's flippers on every table [0 at first: the gate's test point gave the same answer for either flipper set; moved; 1] | X8 the brain's
//   first observation the sim's own [0 at first, and 0 again with a policy that read only its first step: flipping in the lane changes nothing; a policy that chooses its whole
//   play from its first observation added; 1] | X9 the sign test counts a tie as above [5] | X10 the sign test one-sided [5] | X11 Q1 against NONE [4] | X12 the home balls
//   weighed in Q1 [5] | X13 alpha 0.05 [2] | X14 the table hash not checked on a play [2] | X15 the balls of table k shifted by one [3] | X16 round 5's sha unchecked in the
//   command [1] | X17 an expectation moved [1] | X18 the gate reads the round's file before the marker [1]. All 18 red, three after added checks.
//   THE VERDICT (section 6, after the read): V1 the results file's sha changed [1] | V2 a pinned reading line changed [1] | V3 Q1's word taken as SHORTER [1] | V4 Q2's counts said
//   wrongly [1] | V5 the replay on table 10 for table 11 [1] | V6 the tie rule's caveat dropped from the note [1] | V7 the ties-dropped p said wrongly in the note [1] | V8 an
//   expectation said wrongly [1] | V9 the row left TAKEN [1] | V10 a round run after the marker [1] | V11 the steep-table split said wrongly in the note [1]. All 11 red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as C from "./pinball6.mjs";
import * as P5 from "./pinball5.mjs";
import * as V from "../../brain/pinball/pinballVariant.mjs";
import { signTest as signTestOld } from "./voxelHome.mjs";
import { FlightPolicy } from "../../brain/rl/dockPolicy.js";
import { playBall3, PinballSim3, WALLS3 } from "../../brain/pinball/pinballTable3.mjs";
import { scripted } from "../../brain/pinball/pinballPlayers.mjs";
import { TABLE, MAX_SPEED } from "../../brain/pinball/pinballSim.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const lines5 = src(P5.RESULTS).split("\n").filter(Boolean).map((l) => JSON.parse(l)), BRAIN5 = C.brainOf(lines5);
console.log("pinball6-selfcheck -- pinball round 6 (the TIME brain on variant tables): the numbers, the tables, the sign test, the tests, the command\n");

console.log("1. THE ROUND'S NUMBERS AND BALLS");
section(() => {
    const all = C.TABLE_KS.flatMap((k) => C.ballsOf(k)), home = C.ballsOf(0);
    ok("!! twelve tables, 100 balls each: 960001 to 961200 in table order; the home balls 961201 to 961300", J(C.TABLE_KS) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) && J(all) === J(Array.from({ length: 1200 }, (_, i) => 960001 + i)) &&
        J(C.ballsOf(3).slice(0, 1)) === J([960201]) && J(home) === J(Array.from({ length: 100 }, (_, i) => 961201 + i)));
    const earlier = [...P5.AUDIT, ...P5.VALID, 900001, 910001, 920001, 940001, 950600];
    ok("!! no ball any earlier pinball round played (the highest was round 5's 950600), and none of the trainers' batteries", [...all, ...home].every((s) => s > 950600 && !earlier.includes(s)) && Math.max(...earlier) === 950600);
    ok("!! the words, alpha 0.01, the launch at 0.5, three players, brain 1 of round 5", C.ALPHA === 0.01 && C.STRENGTH === 0.5 && J(C.PLAYERS) === J(["BRAIN", "SCRIPTED", "NONE"]) && C.BRAIN_SEED === 1 &&
        C.WORDS.Q1[1] === "ON NEW TABLES THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT" && C.WORDS.Q2[0] === "ON NEW TABLES THE BRAIN KEEPS THE BALL ALIVE LONGER THAN NOT FLIPPING" && C.WORDS.Q2[2] === "ON NEW TABLES THE BRAIN CANNOT BE TOLD APART FROM NOT FLIPPING ON TIME");
    ok("!! round 5's records are read by the sha they were committed and read with, and its TIME champion is brain 1", C.PRIOR === "brain/pinball5Round.jsonl" && createHash("sha256").update(fs.readFileSync(path.join(ENG, C.PRIOR))).digest("hex") === C.PRIOR_SHA &&
        C.PRIOR_SHA === "ebfc69d5e1325c7aa5473ac946cf5dd5e187d03ce5e09247e59348667ef9e13a" && BRAIN5 && BRAIN5.seed === 1);
    const note = src("brain/PINBALL6_WIP.md");
    ok("the registration says the rule, the balls, both questions' words and the expectations", /mulberry32\(6000 \+ k\)/.test(note) && /\[20, 32\]/.test(note) && /\[-0\.4, 0\.4\]/.test(note) && /960001 to 961200/.test(note) && /961201 to 961300/.test(note) &&
        Object.values(C.WORDS).flat().every((w) => note.replace(/\s+/g, " ").includes(w)) && /Q1: SHORTER 55, CANNOT 40, LONGER 5/.test(note) && /Q2: LONGER 97, CANNOT 2, SHORTER 1/.test(note));
});

console.log("\n2. THE TABLES");
section(() => {
    const seeds = Array.from({ length: 20 }, (_, i) => i + 1);
    const diffS = seeds.filter((s) => { const { underFoot, ...b } = playBall3(s, 0.5, scripted); return J(V.playBallV(V.HOME, s, 0.5, V.scriptedOn(V.HOME))) !== J(b); });
    ok("!! ROUND 4'S TABLE THROUGH THE VARIANT SIMULATION: the script on HOME plays 20 balls as round 4's PinballSim3 does, to the bit", diffS.length === 0, J(diffS));
    const p = new FlightPolicy({ hidden: P5.RECIPE.hidden, obsDim: 6, actDim: 3 }); p.setParams(Float32Array.from(BRAIN5.weights));
    const diffB = [1, 2, 3, 4, 5].filter((s) => { const { ret, strength, s: _s, ...b } = P5.brainBall(BRAIN5.weights, s, "TIME"); return J(V.brainBallV(V.HOME, s, 0.5, (o) => p.act(o), P5.RECIPE.maxSteps)) !== J(b); });
    ok("!! ...and round 5's brain on HOME plays 5 balls as round 5's own environment does, to the bit", diffB.length === 0, J(diffB));
    ok("!! HOME is round 4's: its walls, flippers, bumpers and slope 25", J(V.HOME.walls) === J(WALLS3) && J(V.HOME.flippers) === J(TABLE.flippers) && J(V.HOME.bumpers) === J(TABLE.bumpers) && V.HOME.g === 25);
    const T = C.TABLE_KS.map((k) => V.makeVariant(k));
    ok("!! each variant is drawn the same twice, and the twelve are all different", C.TABLE_KS.every((k) => J(V.makeVariant(k)) === J(T[k - 1])) && new Set(T.map((t) => C.tableHash(t))).size === 12 && !T.some((t) => C.tableHash(t) === C.tableHash(V.HOME)));
    const inR = (x, [a, b]) => x >= a && x <= b;
    ok("!! every variant within the rule: slope in [20, 32], gap in [-0.4, 0.4], 2 to 5 bumpers of radius 0.9 to 1.5 inside x [2.5, 16.5], y [14, 31], every two 1.5 apart",
        T.every((t) => inR(t.g, [20, 32]) && inR(t.gap, [-0.4, 0.4]) && inR(t.bumpers.length, [2, 5]) && t.bumpers.every((b) => inR(b.r, [0.9, 1.5]) && b.x - b.r >= 2.5 && b.x + b.r <= 16.5 && b.y - b.r >= 14 && b.y + b.r <= 31) &&
            t.bumpers.every((a, i) => t.bumpers.every((b, j) => j <= i || Math.hypot(a.x - b.x, a.y - b.y) >= a.r + b.r + 1.5))), J(T.map((t) => [t.g.toFixed(2), t.gap.toFixed(3), t.bumpers.length])));
    ok("!! the gap moves the flippers and the inlanes' lower ends together, and nothing else in the walls", T.every((t) => t.flippers[0].x === 4.9 - t.gap && t.flippers[1].x === 13.7 + t.gap && t.flippers.every((f, i) => f.y === TABLE.flippers[i].y && f.dir === TABLE.flippers[i].dir) &&
        t.walls.length === WALLS3.length && t.walls.every((w, i) => J(WALLS3[i]) === J(V.LEFT_INLANE) ? J(w) === J([0, 8.5, 4.6 - t.gap, 4.6]) : J(WALLS3[i]) === J(V.RIGHT_INLANE) ? J(w) === J([V.RIGHT_INLANE[0], 8.5, 14.0 + t.gap, 4.6]) : J(w) === J(WALLS3[i]))));
    const counts = [0, 0, 0, 0, 0, 0]; for (let k = 1; k <= 400; k++) counts[V.makeVariant(k).bumpers.length]++;
    ok("the bumper count is drawn from 2 to 5, each reached (400 draws of the rule, none of them the round's balls)", counts[2] > 0 && counts[3] > 0 && counts[4] > 0 && counts[5] > 0 && counts[0] + counts[1] === 0, J(counts.slice(2)));
    let threw = 0; for (const k of [0, -1, 1.5]) { try { V.makeVariant(k); } catch { threw++; } }
    ok("a variant number that is not an integer of 1 or more is refused", threw === 3);
    // the table is played: the script on variant 1 and on HOME part on the same ball; a ball never goes faster than round 4's cap; the slope is the table's
    const a = V.playBallV(T[0], 7, 0.5, V.scriptedOn(T[0])), b = V.playBallV(V.HOME, 7, 0.5, V.scriptedOn(V.HOME));
    const steep = new V.PinballSimV({ table: { ...V.HOME, g: 40 }, seed: 3, strength: 0.5 }), flat = new V.PinballSimV({ table: V.HOME, seed: 3, strength: 0.5 }); steep.tick(false, false); flat.tick(false, false);
    ok("!! the table is the one played: variant 1 and HOME part on the same ball, and a steeper slope slows the launched ball more", J(a) !== J(b) && steep.vy < flat.vy, J([a.seconds, b.seconds]));
    let top = 0, relaunch = 0; for (const t of T) for (const s of [1, 2, 3]) { const sim = new V.PinballSimV({ table: t, seed: s, strength: 0.5 }); const ctl = V.scriptedOn(t); while (!sim.done) { const [l, r] = ctl(sim.observe(), sim); sim.tick(l, r); top = Math.max(top, Math.hypot(sim.vx, sim.vy)); } relaunch = Math.max(relaunch, sim.launches); }
    ok("every variant plays: 3 balls each (seeds 1 to 3, not the round's) end, at no speed above round 4's cap, relaunched at most 20 times", top <= MAX_SPEED + 1e-9 && relaunch <= 20, J([top.toFixed(2), relaunch]));
    ok("!! the script told a table's flippers is round 1's rule on HOME, and follows the flippers on a variant", (() => { const s = new PinballSim3({ seed: 5, strength: 0.5 }); for (let i = 0; i < 300 && !s.done; i++) { const x = J(scripted(s.observe(), s)), y = J(V.scriptedOn(V.HOME)(s.observe(), s)); if (x !== y) return false; s.tick(...scripted(s.observe(), s)); } return true; })() &&
        J(V.scriptedOn({ flippers: [{ x: 0.5, y: 4.2 }, { x: 18, y: 4.2 }] })(null, { x: 18.2, y: 4.5, vy: -5 })) === J([false, true]));
    // added after sabotages X2, X7 and X8 stayed green: a table's own bumper is the one hit; a policy that reads the first observation is played as round 5's environment plays it
    const hit = (bumpers) => { const sim = new V.PinballSimV({ table: { ...V.HOME, bumpers }, seed: 3, strength: 0.5 }); sim.x = 9.5; sim.y = 12; sim.vx = 0; sim.vy = -10; for (let i = 0; i < 30 && !sim.done; i++) sim.tick(false, false); return sim.bumperHits; };
    ok("!! a table's own bumpers are the ones the ball hits: one placed under a falling ball is hit, and round 4's (high on the table) are not", hit([{ x: 9.5, y: 9, r: 1.2 }]) > 0 && hit(TABLE.bumpers) === 0);
    const readsOf = () => { let mode = null, k = 0; return (o) => { if (mode === null) mode = o[3] > 0.5; k++; return mode ? [-1, -1, 0] : [k % 24 < 12 ? 1 : -1, k % 30 < 15 ? 1 : -1, 0]; }; };   // from its first observation, never flips or flips both on a beat
    const env = P5.makeEnv("TIME")({ maxSteps: P5.RECIPE.maxSteps }); const reads5 = readsOf(); let o5 = env.reset(4), r5 = null; for (let t = 0; t < P5.RECIPE.maxSteps; t++) { r5 = env.step(reads5(o5)); o5 = r5.obs; if (r5.done) break; }
    ok("!! a policy that reads the ball's speed from its first observation plays a ball as round 5's environment does (the first observation is the lane's resting one)", J(V.brainBallV(V.HOME, 4, 0.5, readsOf(), P5.RECIPE.maxSteps)) === J({ seconds: Number(r5.info.seconds.toFixed(6)), points: r5.info.points, end: r5.info.end, launches: r5.info.launches }));
});

console.log("\n3. THE SIGN TEST");
section(() => {
    let worst = 0, n = 0;
    for (const m of [1, 2, 7, 50, 199, 600, 1000]) for (let a = 0; a <= m; a += Math.max(1, m >> 5)) for (const t of [0, Math.floor((m - a) / 3)]) {
        const v = [...Array(a).fill(1), ...Array(m - a - t).fill(-1), ...Array(t).fill(0)], x = C.signTest(v, 0).p, y = signTestOld(v, 0).p; n++; worst = Math.max(worst, Math.abs(x - y) / Math.max(y, 1e-300));
    }
    ok("!! the log-space sign test is voxelHome's wherever voxelHome's is finite (n up to 1000, ties included): within 1e-9", worst < 1e-9, `${n} cases, worst relative ${worst.toExponential(1)}`);
    const big = (a, m) => C.signTest([...Array(a).fill(1), ...Array(m - a).fill(-1)], 0);
    ok("!! at 1,200 balls it is finite and right where voxelHome's is not: 646 to 554 is told at 0.01, 645 to 555 is not, 600 to 600 is 1", big(646, 1200).p <= 0.01 && big(645, 1200).p > 0.01 && Number.isFinite(big(645, 1200).p) && big(600, 1200).p === 1 &&
        !Number.isFinite(signTestOld([...Array(646).fill(1), ...Array(554).fill(-1)], 0).p), J([big(646, 1200).p, big(645, 1200).p]));
    const tie = C.signTest([1, 1, 0, 0, -1], 0);
    ok("a tie is kept in n and counted against the claim, as voxelHome's", tie.n === 5 && tie.ties === 2 && tie.above === 2 && tie.below === 1 && Math.abs(tie.p - signTestOld([1, 1, 0, 0, -1], 0).p) < 1e-12);
});

console.log("\n4. THE TESTS, ON RECORDS THIS GATE PLANTS");
const PB = { seed: 1, weightsHash: "w".repeat(16), weights: [] };
const ballsOf = (k, sec) => C.ballsOf(k).map((s) => ({ s, seconds: sec(s, k), points: 100, end: sec(s, k) >= 60 ? "time" : "drain", launches: 1 }));
function planted(brainSec, scriptSec = () => 30, noneSec = () => 5) {
    const ks = [...C.TABLE_KS, 0], out = [{ kind: "tables", prior: C.PRIOR, priorSha: C.PRIOR_SHA, brainSeed: 1, brainHash: PB.weightsHash, tables: ks.map((k) => { const t = C.tableOf(k); return { k, g: t.g, gap: t.gap, bumpers: t.bumpers, hash: C.tableHash(t) }; }) }];
    for (const k of ks) for (const [p, f] of [["BRAIN", brainSec], ["SCRIPTED", scriptSec], ["NONE", noneSec]]) out.push({ kind: "play", k, player: p, tableHash: C.tableHash(C.tableOf(k)), strength: 0.5, balls: ballsOf(k, f) });
    return out;
}
const firstN = (n) => (s) => s < 960001 + n;
section(() => {
    const at = (n) => C.reading(planted((s) => (firstN(n)(s) ? 31 : 29)), PB).tests.Q1, lo = (n) => C.reading(planted((s) => (firstN(n)(s) ? 29 : 31)), PB).tests.Q1;
    ok("!! Q1 at 0.01 both ways over the 1,200 new-table balls: 646 to 554 is told (LONGER, and SHORTER the other way); 645 to 555 is not", at(646).word === C.WORDS.Q1[0] && at(645).word === C.WORDS.Q1[2] && lo(646).word === C.WORDS.Q1[1] && lo(645).word === C.WORDS.Q1[2] && at(646).n === 1200, J([at(646).p, at(645).p]));
    const home = C.reading(planted((s, k) => (k === 0 ? 50 : 29)), PB);
    ok("!! the home balls are not in Q1 or Q2: a brain far ahead at home only is SHORTER on the new tables, 0 to 1200", home.tests.Q1.above === 0 && home.tests.Q1.below === 1200 && home.tests.Q1.word === C.WORDS.Q1[1] && home.described.home.above === 100);
    const q2 = C.reading(planted(() => 4, () => 30, (s) => (firstN(700)(s) ? 5 : 3)), PB).tests.Q2;
    ok("!! Q2 is BRAIN against NONE, not against SCRIPTED: below NONE on 700, above on 500, is told SHORTER", q2.below === 700 && q2.above === 500 && q2.word === C.WORDS.Q2[1]);
    const tie = C.reading(planted(() => 30), PB).tests.Q1;
    ok("!! a tie is not a ball above: 1200 equal is CANNOT with p 1", tie.ties === 1200 && tie.p === 1 && tie.word === C.WORDS.Q1[2]);
    const R = C.reading(planted((s, k) => (k === 3 ? 40 : 30)), PB), L = C.readingLines(R);
    ok("the table-by-table split names each table's own balls", R.perTable.length === 13 && R.perTable[2].vsScript.above === 100 && R.perTable[3].vsScript.ties === 100 && R.perTable[12].k === 0);
    ok("readingLines prints the checks, the three players, the thirteen tables, both tests with their words, the no-correction line, the described line", L.length === 1 + 1 + 3 + 1 + 13 + 4 + 1 + 1 &&
        /^Q1 \(seconds of play, BRAIN against SCRIPTED, the same ball, the twelve new tables\): 100 above, 0 below, 1100 equal; /.test(L[19]) && L[23] === `  (${C.NO_CORRECTION})` && /^described: on points, /.test(L[24]), J(L.slice(19, 25)));
    const G = () => planted(() => 31), X = (f) => { const x = G(); f(x); return x; };
    const broke = [
        ["no tables record", X((x) => x.shift())],
        ["the tables record twice", X((x) => x.push({ ...x[0] }))],
        ["the tables record names another brain", X((x) => { x[0] = { ...x[0], brainHash: "x" }; })],
        ["the tables record names another prior", X((x) => { x[0] = { ...x[0], priorSha: "0" }; })],
        ["a table that is not the rule's", X((x) => { x[0] = { ...x[0], tables: x[0].tables.map((t, i) => (i === 4 ? { ...t, hash: "y" } : t)) }; })],
        ["a table missing from the record", X((x) => { x[0] = { ...x[0], tables: x[0].tables.slice(1) }; })],
        ["a player missing on a table", X((x) => x.splice(5, 1))],
        ["a player twice on a table", X((x) => x.splice(5, 0, { ...x[5] }))],
        ["a play on another table", X((x) => { x[7] = { ...x[7], tableHash: C.tableHash(C.tableOf(9)) }; })],
        ["a ball missing", X((x) => { x[8] = { ...x[8], balls: x[8].balls.slice(1) }; })],
        ["another table's balls", X((x) => { x[8] = { ...x[8], balls: ballsOf(8, () => 30) }; })],
        ["a launch at 1", X((x) => { x[9] = { ...x[9], strength: 1 }; })],
        ["a ball without its seconds", X((x) => { x[10] = { ...x[10], balls: x[10].balls.map((b, j) => (j === 3 ? { ...b, seconds: null } : b)) }; })],
        ["a record of no registered kind", X((x) => x.push({ kind: "audit" }))],
    ];
    ok("!! checkRecords: nothing on the planted good set, something on every broken one and without round 5's brain", C.checkRecords(G(), PB).length === 0 && broke.every(([, L2]) => C.checkRecords(L2, PB).length > 0) && C.checkRecords(G(), null).length > 0,
        J(broke.filter(([, L2]) => !C.checkRecords(L2, PB).length).map(([n]) => n)));
    ok("!! a broken record set is refused by name and nothing is weighed", broke.every(([, L2]) => { const r = C.reading(L2, PB); return r.tests === null && C.readingLines(r)[0] === "A CHECK FAILED, AND THE READING IS NOT WEIGHED:"; }));
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run and read, and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run" }) && J(C.parseArgs(["read"])) === J({ cmd: "read" }) && [[], ["run", "x"], ["bogus"], ["read", "--jobs", "2"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takePinball6.mjs");
    ok("!! the command is this round's: refuses a second run, reads round 5's records by their sha, plays the round once, prints no score", /import \* as P from "\.\/pinball6\.mjs"/.test(c) && /is there already: the round is played once/.test(c) &&
        /=== P\.PRIOR_SHA \? P\.brainOf\(/.test(c) && /P\.runRound\(brain\)/.test(c) && /no score is printed/.test(c) && /P\.reading\(.*brainOf\(\)\)/.test(c));
    const me = src("tools/ship/pinball6-selfcheck.mjs").split("// ==" + "= THE VERDICT")[0];
    ok("!! THIS GATE PLAYS NO BALL OF THE ROUND'S, RUNS NO ROUND, READS NO RECORD OF THE ROUND'S, and starts no process", !/runRound\(|playTable\(|path\.join\(ENG, C\.RESULTS\)|src\(C\.RESULTS\)/.test(me.replace(/\/runRound[^/]*\//g, "")) && !/\b96[01]\d{3}\b/.test(me.split(/960001|961200|961201|961300|960201/).join("")) && !new RegExp("child" + "_process").test(me));
});

// === THE VERDICT (brain/PINBALL6_WIP.md section 8): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at 32b648018 before it was read, and is read here from the file; 300 balls played again, seconds)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = C.reading(lines, BRAIN5);
    ok("!! the results file is the one the run wrote: 40 records, sha256 07016f5db169e46d...", lines.length === 40 && createHash("sha256").update(bytes).digest("hex") === "07016f5db169e46da1eb4493039e1f1b71ad48a700a1435805fb9817cdd3dc0d");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(C.readingLines(R)) === J([
        "the checks hold: round 5's committed TIME champion (brain 1); the twelve tables the rule draws and round 4's; every ball once for every player on its own table at 0.5",
        "player     mean s  median s  mean pts  median pts  alive at 60 s   (the twelve new tables, 1200 balls)",
        "BRAIN       35.87     37.08      1541        1200            434",
        "SCRIPTED    39.19     49.71      1035         800            532",
        "NONE         5.14      5.25       100           0              0",
        "table  slope  gap     bumpers  BRAIN s  SCRIPTED s  NONE s   BRAIN against SCRIPTED on seconds",
        "    1  26.56  -0.333        3    54.02       54.60    5.30   19 above, 21 below, 60 equal",
        "    2  23.43   0.292        4    30.46       31.55    7.38   44 above, 47 below, 9 equal",
        "    3  23.70  -0.135        4    44.43       45.91    5.65   29 above, 26 below, 45 equal",
        "    4  26.63  -0.139        2    40.37       45.66    4.51   23 above, 39 below, 38 equal",
        "    5  23.78  -0.059        2    43.74       40.56    5.76   43 above, 31 below, 26 equal",
        "    6  23.65   0.399        2    28.68       30.33    6.45   43 above, 56 below, 1 equal",
        "    7  26.13  -0.355        5    54.97       55.63    6.88   12 above, 17 below, 71 equal",
        "    8  27.31   0.003        2    28.07       33.65    3.42   35 above, 46 below, 19 equal",
        "    9  28.76   0.328        3    16.89       20.73    2.95   25 above, 36 below, 39 equal",
        "   10  27.45   0.006        3    27.61       36.18    3.51   27 above, 50 below, 23 equal",
        "   11  31.23   0.111        2    29.77       37.60    4.57   30 above, 57 below, 13 equal",
        "   12  24.97   0.203        2    31.47       37.84    5.32   36 above, 54 below, 10 equal",
        " home  25.00   0.000        3    40.10       42.51    6.15   33 above, 44 below, 23 equal",
        "Q1 (seconds of play, BRAIN against SCRIPTED, the same ball, the twelve new tables): 366 above, 480 below, 354 equal; exact two-sided p 1.000e+0",
        "  ON NEW TABLES THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME",
        "Q2 (seconds of play, BRAIN against NONE, the same ball, the twelve new tables): 1062 above, 55 below, 83 equal; exact two-sided p 4.493e-177",
        "  ON NEW TABLES THE BRAIN KEEPS THE BALL ALIVE LONGER THAN NOT FLIPPING",
        "  (two tests at alpha 0.01 each, no correction across them)",
        "described: on points, BRAIN against SCRIPTED on the new tables 719 above, 342 below, 139 equal; at home (round 4's table, balls 961201 to 961300) on seconds 33 above, 44 below, 23 equal"]), J(C.readingLines(R).slice(19, 22)));
    ok("!! *** Q1 ON NEW TABLES THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME (366 to 480, 354 equal) ***", R.tests.Q1.word === C.WORDS.Q1[2] && R.tests.Q1.above === 366 && R.tests.Q1.below === 480 && R.tests.Q1.ties === 354);
    ok("!! *** Q2 ON NEW TABLES THE BRAIN KEEPS THE BALL ALIVE LONGER THAN NOT FLIPPING (1062 to 55, 83 equal) ***", R.tests.Q2.word === C.WORDS.Q2[0] && R.tests.Q2.above === 1062 && R.tests.Q2.below === 55 && R.tests.Q2.ties === 83);
    const dropped = C.signTest([...Array(366).fill(1), ...Array(480).fill(-1)], 0).p;
    ok("!! the note's ties-dropped reading is the arithmetic: 366 to 480 alone is p 1.0e-4", dropped < 1.05e-4 && dropped > 0.95e-4, dropped.toExponential(3));
    const rec = (k, p) => lines.find((r) => r.kind === "play" && r.k === k && r.player === p).balls, diff = [];
    for (const [k, p] of [[11, "BRAIN"], [11, "SCRIPTED"], [1, "BRAIN"]]) { const again = C.playTable(k, p, BRAIN5); if (J(again) !== J(rec(k, p))) diff.push([k, p]); }
    ok("!! PLAYED AGAIN AFTER THE READING (chosen before it: the steepest table both ways and table 1's brain): table 11's BRAIN and SCRIPTED and table 1's BRAIN give their records to the bit", diff.length === 0, J(diff));
    const note = src("brain/PINBALL6_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 8. The result"));
    ok("the registration's RESULT SECTION (section 8) carries both words, the commit, the sign-test finding, the tie rule said plainly, the after-seeing part, every expectation against what came",
        /## 8\. The result/.test(note) && res.includes(`\`${R.tests.Q1.word}\``) && res.includes(`\`${R.tests.Q2.word}\``) && /32b648018/.test(res) && /in one run of 1\.6 minutes/.test(res) && /overflows from n of about 1,021 up/.test(res) &&
        /\*\*Said plainly, that CANNOT is the tie rule's, not a match:\*\*/.test(res) && /p 1\.0e-4, and the word would be SHORTER/.test(res) && /\*\*Read after seeing the scores, and not tested:\*\*/.test(res) &&
        /Q1 SHORTER \(55\): \*\*did not come\*\*/.test(res) && /Q1 CANNOT \(40\): \*\*came\*\*/.test(res) && /Q1 LONGER \(5\): \*\*did not come\*\*/.test(res) && /Q2 LONGER \(97\): \*\*came\*\*/.test(res) && /Q2 CANNOT \(2\) and SHORTER \(1\): \*\*did not come\*\*/.test(res) &&
        /split 117 to 189 against the brain/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "swek-brains-play-pinball"')[1].split("},")[0];
    ok("the backlog row says round 6 is DONE, names section 8, both words and the tie rule", /ROUND 6 DONE -- read 2026-12-16 \(brain\/PINBALL6_WIP\.md section 8, results 32b648018\): ON NEW TABLES THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME .*with ties dropped p 1\.0e-4.* and ON NEW TABLES THE BRAIN KEEPS THE BALL ALIVE LONGER THAN NOT FLIPPING/.test(row) && !/ROUND 6 TAKEN/.test(row));
    const post = src("tools/ship/pinball6-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate runs no round and starts no process: it plays three tables' balls again", !/runRound\(/.test(post) && (post.match(/C\.playTable\(/g) || []).length === 1 && !new RegExp("child" + "_process|spa" + "wn\\(").test(post));
});
console.log(`\npinball6-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
