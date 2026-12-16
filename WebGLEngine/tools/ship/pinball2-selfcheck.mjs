// WebGLEngine/tools/ship/pinball2-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/pinball2-selfcheck.mjs      (seconds; IT NEVER RUNS THE ROUND -- before the verdict it trains only with a recipe of two
//      iterations on balls of five seconds, flies no audit or validation ball with a brain, and reads no record of the round's)
//
// THE GATE OF PINBALL ROUND 2 (registered in brain/PINBALL2_WIP.md before brain/pinball/pinballTable2.mjs, tools/ship/pinball2.mjs and its command existed).
// Round 1's table, sim file and gate are left as they are (tools/ship/pinball-selfcheck.mjs holds the walls, energy, tunnelling, flippers and bumpers);
// this gate holds what round 2 changes and proves the rest is round 1's.
//   1  THE ROUND'S NUMBERS   the seeds (fresh: none of round 1's validation or audit balls; validation, audit, battery and training balls disjoint), the recipe, the words
//   2  THE FIX               every plunger strength out of the lane by its second launch; a full-strength launch clears it; lane time adds nothing; the limit is
//                            sixty seconds of play; the backstop; ELSE ROUND 1'S TABLE: a ball that clears the lane moves exactly as on round 1's sim
//   3  THE PLAYERS AND THE ENV  PinballEnv2's reward (seconds of play + points / 500) and launches; a brain's ball the trainer's own rollout; trainDockES deterministic;
//                            the hash covers round 1's sim, the new table and the players; the baseline (once recorded) on that hash; round 1's records still bound
//   4  THE RECORDS           made here: whole records pass and each broken set is refused; Q1 and Q2 longer, shorter and not told; a tie against the claim; the
//                            described line (balls at the limit with 0 points, launches a ball)
//   5  THE COMMAND AND THE PAGE  the command's words; the bar before the training; no score printed; the page plays the new table and keeps round 1's
// SABOTAGE LOG (2026-12-15, before the baseline was recorded and before any training; byte-safe runner, this gate alone), rows red: X1 a fall-back relaunched at
//   the player's strength 2 | X2 lane time counted 3 | X3 no backstop 1 | X4 the limit on the clock 2 | X5 the env's reward on the clock 1 | X6 the table otherwise
//   changed (a launch 0.001 faster) 1 | X7 round 1's audit balls 3 | X8 round 1's battery 2 | X9 the hash leaves out the table 1 | X10 every ball at the limit
//   counted as 0 points 0 FIRST (the planted set had no ball at the limit WITH points), 1 after six were planted beside the seven | X11 an expectation moved 1 |
//   X12 the command on round 1's library 1 | X13 the page opens on round 1's table 1 | X14 the gate reads the results before the marker 1 | X15 round 1's sim
//   file touched 1 | X16 balls of 60 s of clock 1. Restored, sha256 all identical.
// VERDICT SABOTAGE LOG (2026-12-16, after the reading; byte-safe runner, this gate alone), rows red: W1 the champion is brain 8 2 | W2 the reading's Q2 line
//   expected 137 above 1 | W3 Q2's word read as CANNOT 1 (first SKIPPED: its text occurred twice; re-run on a unique match) | W4 a flown-again ball off the audit
//   (909999) 1 | W5 SCRIPTED flown on round 1's table 1 | W6 the results file one byte off 1 | W7 the champion file brain 8 1 | W8 the note's Q2 MORE marked did not
//   come 1 | W9 the row's round 2 commit wrong 1 | W10 the relaunch counts 63/14/2 1 | W11 a training call after the marker 1. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as P from "./pinball2.mjs";
import * as P1 from "./pinball.mjs";
import * as S from "../../brain/pinball/pinballSim.mjs";
import * as T from "../../brain/pinball/pinballTable2.mjs";
import { FlightPolicy, trainDockES, rollout } from "../../brain/rl/dockPolicy.js";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
console.log("pinball2-selfcheck -- round 2: round 1's table with the shooter-lane loophole closed, SCRIPTED as the bar, a trained SweK brain against it\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    const train = []; for (let it = 0; it < P.RECIPE.iters; it++) for (let k = 0; k < P.RECIPE.trainEps; k++) train.push(5000 + 104729 * (it + 1) + 17 * k);
    const battery = Array.from({ length: P.RECIPE.batteryEps }, (_, k) => P.RECIPE.batteryBase + 17 * k), sets = { train, battery, valid: P.VALID, audit: P.AUDIT };
    ok("!! the validation balls are 810001 to 810100 and the audit balls 910001 to 910200, each once", P.VALID.length === 100 && P.VALID[0] === 810001 && P.VALID.at(-1) === 810100 && P.AUDIT.length === 200 && P.AUDIT[0] === 910001 && P.AUDIT.at(-1) === 910200 && new Set([...P.VALID, ...P.AUDIT]).size === 300);
    const names = Object.keys(sets), clash = names.flatMap((a, i) => names.slice(i + 1).filter((b) => sets[a].some((x) => sets[b].includes(x))).map((b) => `${a}/${b}`));
    ok("!! NO BALL IS IN TWO SETS: the trainer's fresh balls, its battery, the validation balls and the audit balls", clash.length === 0, J(clash));
    ok("!! FRESH BALLS: none of round 1's validation, audit or battery balls is a validation, audit or battery ball here", ![...P.VALID, ...P.AUDIT, ...battery].some((x) => P1.VALID.includes(x) || P1.AUDIT.includes(x) || (x >= P1.RECIPE.batteryBase && x < P1.RECIPE.batteryBase + 17 * P1.RECIPE.batteryEps)));
    ok("!! the recipe is round 1's but for the battery (710000) and the steps a ball may take (70 s: 60 of play and the lane's backstop)", J(P.RECIPE) === J({ ...P1.RECIPE, batteryBase: 710000, maxSteps: 4200 }) && T.LANE_GRACE === 10);
    ok("!! eight brains, trainer seeds 1 to 8; alpha 0.01; the plunger of SCRIPTED 0.5; the same words as round 1", J(P.BRAIN_SEEDS) === J([1, 2, 3, 4, 5, 6, 7, 8]) && P.ALPHA === 0.01 && P.SCRIPT_STRENGTH === 0.5 && J(P.WORDS) === J(P1.WORDS));
    const note = src("brain/PINBALL2_WIP.md"), flat = note.replace(/\s+/g, " ");
    ok("!! the registration carries both questions' words, the seeds, the fix and the expectations", [...P.WORDS.Q1, ...P.WORDS.Q2].every((w) => flat.includes("`" + w + "`")) && /810001 to 810100/.test(flat) && /910001 to 910200/.test(flat) && /seed \*\*710000\*\*/.test(flat) &&
        /relaunched at full strength/.test(flat) && /Seconds alive count only time on the playfield/.test(flat) && /\* Q1: LONGER 25, CANNOT 50, SHORTER 25\./.test(flat) && /\* Q2: MORE 50, CANNOT 40, LESS 10\./.test(flat) && /no ball at the limit with 0 points \(described\): 80/.test(flat));
});

console.log("\n2. THE FIX");
section(() => {
    const trace = (seed, ctl) => { const s = new T.PinballSim2({ seed, strength: 0.3 }); const xs = []; while (!s.done) { const [l, r] = ctl(s.observe(), s); s.tick(l, r); xs.push(s.x, s.y, s.vx, s.vy); } return J(xs); };
    ok("!! DETERMINISM BY SEED on the new table: a ball flown twice is the same to the bit, and two seeds are two balls", trace(41, P.scripted) === trace(41, P.scripted) && trace(41, P.scripted) !== trace(42, P.scripted));
    let worst = 0, stuck = 0, fullAgain = 0, n = 0;
    for (let k = 0; k <= 20; k++) for (let seed = 1; seed <= 200; seed++) { const m = new T.PinballSim2({ seed, strength: k / 20 }); let i = 0; while (!m.done && m.inLane() && i < S.SUB * 30) { m.substep(false, false); i++; }
        n++; worst = Math.max(worst, m.launches); if (m.inLane()) stuck++; if (k === 20 && m.launches !== 1) fullAgain++; }
    ok("!! EVERY STRENGTH LEAVES THE LANE: 21 strengths from 0 to 1 on 200 seeds each, every ball out of the lane by its second launch, and a full-strength launch out by its first", worst <= 2 && stuck === 0 && fullAgain === 0 && n === 4200, `most launches ${worst}, stuck ${stuck}, full-strength relaunched ${fullAgain}`);
    const w = new T.PinballSim2({ seed: 3, strength: 0 }); let laneDt = 0; for (let i = 0; i < S.SUB * 8 && !w.done; i++) { w.substep(false, false); if (w.inLane()) laneDt += S.DT; }
    ok("!! THE RELAUNCH IS AT FULL STRENGTH and LANE TIME IS WORTH NOTHING: a weak launch's second launch is the full-strength speed, and seconds of play are the wall clock less the time in the lane", (() => { const a = new T.PinballSim2({ seed: 3, strength: 0 }); a.x = 19.3; a.y = 3; a.vy = -5; a.vx = 0; a.t = 1; while (a.launches < 2) a.substep(false, false); return Math.abs(a.vy - (S.LAUNCH_MIN + S.LAUNCH_SPAN + a.jitter)) < 1e-9 && a.strength === 0; })() &&
        laneDt > 0.5 && Math.abs(w.play + laneDt - w.t) < 1e-9, `lane ${laneDt.toFixed(3)} s, play ${w.play.toFixed(3)}, clock ${w.t.toFixed(3)}`);
    const tl = new T.PinballSim2({ seed: 5, strength: 1, timeLimit: 3 }); let lane2 = 0; while (!tl.done) { tl.substep(...P.scripted(tl.observe(), tl)); if (tl.inLane()) lane2 += S.DT; }
    ok("!! THE LIMIT IS SECONDS OF PLAY: a ball given 3 s ends at 3 s of play, its clock longer by its time in the lane, and seconds alive are those of play", tl.end === "time" && Math.abs(tl.play - 3) < 1e-6 && tl.t > tl.play && Math.abs(tl.t - tl.play - lane2) < 1e-9 && T.playBall2(5, 1, P.scripted, { timeLimit: 3 }).seconds === Number(tl.play.toFixed(6)));
    const bs = new T.PinballSim2({ seed: 1, strength: 0 }); while (!bs.done) { bs.substep(false, false); if (!bs.inLane()) { bs.x = 19.3; bs.y = 10; bs.vx = 0; bs.vy = 0; } }
    ok("THE BACKSTOP: a ball held in the lane by force ends at 70 s of clock, at the limit, with no seconds of play", bs.end === "time" && Math.abs(bs.t - 70) < 0.01 && bs.play < 1, `${bs.t.toFixed(3)} ${bs.play.toFixed(3)}`);
    let same = 0, cleared = 0, firstDiff = null;
    for (let seed = 1; seed <= 12; seed++) { const a = new S.PinballSim({ seed, strength: 0.6, timeLimit: 1e9 }), b = new T.PinballSim2({ seed, strength: 0.6, timeLimit: 1e9 }); let eq = true, steps = 0;
        while (!a.done && !b.done && a.launches === 1 && steps < S.SUB * 40) { const [l, r] = P.scripted(a.observe(), a); a.substep(l, r); b.substep(l, r); steps++; if (a.launches !== 1) break; if (a.x !== b.x || a.y !== b.y || a.vx !== b.vx || a.vy !== b.vy || a.points !== b.points) { eq = false; if (firstDiff === null) firstDiff = [seed, steps]; break; } }
        if (eq) same++; if (steps > S.SUB * 5) cleared++; }
    ok("!! ELSE ROUND 1'S TABLE: on 12 balls that clear the lane, the new table moves the ball exactly as round 1's sim, substep by substep, until the ball would come back down the lane", same === 12 && cleared >= 10, `${same} the same, ${cleared} long, first difference ${J(firstDiff)}`);
    ok("!! ROUND 1'S SIM FILE IS NOT TOUCHED: its hash with the players is still the one round 1's baseline was recorded on", JSON.parse(src(P1.BASELINE)).simHash === P1.simHash());
});

console.log("\n3. THE PLAYERS AND THE ENV");
section(() => {
    const env = P.makeEnv({ maxSteps: 600 }); let o = env.reset(77), sum = 0, last = null, first = null; for (let t = 0; t < 600; t++) { const r = env.step([t % 7 < 3 ? 1 : -1, t % 5 < 2 ? 1 : -1, -0.9]); if (!first) first = env.sim.strength; sum += r.reward; last = r; o = r.obs; if (r.done) break; }
    ok("!! PinballEnv2: a tick's reward is its seconds of play plus its points / 500; info.dist is minus the return; the plunger the first step's third number; info carries the launches",
        Math.abs(sum - (last.info.seconds + last.info.points / 500)) < 1e-9 && last.info.seconds === env.sim.play && last.info.dist === -env.ret && Math.abs(first - 0.05) < 1e-12 && env.obsDim === 6 && env.actDim === 3 && o.length === 6 && last.info.launches === env.sim.launches);
    const pol = new FlightPolicy({ hidden: [16, 16], obsDim: 6, actDim: 3, seed: 11 }), w = Array.from(pol.getParams());
    const mine = P.brainBall(w, 910123), theirs = rollout(pol, P.makeEnv({ maxSteps: P.RECIPE.maxSteps }), 910123);
    ok("!! A BRAIN'S BALL is the trainer's own rollout on the new table: the same return to the bit, with its launches", Math.abs(mine.ret - theirs.total) === 0 && Number.isInteger(mine.launches) && mine.launches >= 1, `${mine.ret} ${theirs.total}`);
    const tiny = { ...P.RECIPE, iters: 2, pop: 4, trainEps: 1, batteryEps: 2, maxSteps: 300, envFactory: P.makeEnv, seed: 3, obsDim: 6, actDim: 3 }, a = trainDockES(tiny), c = trainDockES(tiny);
    ok("!! trainDockES trains on PinballEnv2 (two iterations, five-second balls) and the same seed gives the same weights to the bit", P.hashWeights(a.params) === P.hashWeights(c.params) && a.params.length === pol.paramCount());
    const real = (f) => fs.readFileSync(path.join(ENG, f)), bump = (g) => (f) => (f === g ? Buffer.concat([real(f), Buffer.from(" ")]) : real(f));
    ok("!! the hash the baseline and every brain carry covers round 1's sim, the new table AND the players: changing any of the three changes it", P.simHash(real) === P.simHash() && [P.SIM_FILE, P.TABLE_FILE, P.PLAYERS_FILE].every((f) => P.simHash(bump(f)) !== P.simHash()) && P.TABLE_FILE === "brain/pinball/pinballTable2.mjs");
    const bp = path.join(ENG, P.BASELINE);
    ok("!! the baseline, once recorded, was recorded on this table and these players (their hash), and is a file of its own", !fs.existsSync(bp) || JSON.parse(fs.readFileSync(bp, "utf8")).simHash === P.simHash() && P.BASELINE !== P1.BASELINE && P.RESULTS !== P1.RESULTS);
});

console.log("\n4. THE RECORDS (made here)");
section(() => {
    const nW = new FlightPolicy({ hidden: [16, 16], obsDim: 6, actDim: 3 }).paramCount(), wOf = (s) => Array.from({ length: nW }, (_, i) => Math.fround(Math.sin(s * 31 + i)));
    const brain = (s, v) => { const w = wOf(s); return { kind: "brain", seed: s, recipe: P.RECIPE, simHash: "h", weights: w, weightsHash: P.hashWeights(w), history: [], validReturn: v, valid: P.VALID.map((x) => ({ s: x, seconds: 1, points: 0 })) }; };
    const ball = (s, sec, pts, L = 1) => ({ s, seconds: sec, points: pts, end: sec >= 60 ? "time" : "drain", launches: L, strength: 0.4 });
    const make = (fC, fS) => { const brains = P.BRAIN_SEEDS.map((s) => brain(s, s === 3 ? 50 : 10 + s)), ch = brains[2];
        const lines = [...brains, { ...brains[0], kind: "recheck" }, { kind: "audit", seed: 3, weightsHash: ch.weightsHash, balls: P.AUDIT.map((s, i) => ball(s, ...fC(i))) }];
        const base = { kind: "baseline", simHash: "h", players: { SCRIPTED: P.AUDIT.map((s, i) => ball(s, ...fS(i))), NONE: P.AUDIT.map((s) => ball(s, 5, 0)), RANDOM: P.AUDIT.map((s) => ball(s, 8, 100)) } }; return { lines, base }; };
    const { lines, base } = make((i) => [30 + (i % 3), 600, i % 4 === 0 ? 2 : 1], (i) => [20 + (i % 3), 400]);
    ok("!! whole planted records pass the checks, and the champion is the best validation return (brain 3)", P.checkRecords(lines, base).length === 0 && P.champion(lines.filter((r) => r.kind === "brain")).seed === 3, J(P.checkRecords(lines, base)));
    const broken = {
        "a brain missing": [lines.filter((r) => !(r.kind === "brain" && r.seed === 8)), base], "a brain twice": [[lines[0], ...lines], base],
        "another recipe (round 1's)": [lines.map((r) => (r.kind === "brain" && r.seed === 2 ? { ...r, recipe: P1.RECIPE } : r)), base],
        "weights not their hash": [lines.map((r) => (r.kind === "brain" && r.seed === 4 ? { ...r, weights: r.weights.map((x, i) => (i === 0 ? x + 1 : x)) } : r)), base],
        "the recheck differs": [lines.map((r) => (r.kind === "recheck" ? { ...r, validReturn: 11.5 } : r)), base],
        "the audit by another brain": [lines.map((r) => (r.kind === "audit" ? { ...r, seed: 2, weightsHash: lines[1].weightsHash } : r)), base],
        "an audit ball missing": [lines.map((r) => (r.kind === "audit" ? { ...r, balls: r.balls.slice(1) } : r)), base],
        "the baseline on another table": [lines, { ...base, simHash: "g" }], "the baseline short": [lines, { ...base, players: { ...base.players, RANDOM: base.players.RANDOM.slice(2) } }],
        "a brain off the validation balls": [lines.map((r) => (r.kind === "brain" && r.seed === 5 ? { ...r, valid: r.valid.slice(1) } : r)), base],
        "round 1's audit balls": [lines.map((r) => (r.kind === "audit" ? { ...r, balls: P1.AUDIT.map((s) => ball(s, 30, 600)) } : r)), base] };
    const caught = Object.entries(broken).filter(([, [l, b]]) => P.checkRecords(l, b).length > 0).map(([k]) => k);
    ok("!! EACH BROKEN SET IS REFUSED: " + Object.keys(broken).join("; "), caught.length === Object.keys(broken).length, J(Object.keys(broken).filter((k) => !caught.includes(k))));
    const R = P.reading(lines, base);
    ok("!! a champion longer and higher on every ball reads LONGER and MORE", R.tests.Q1.word === P.WORDS.Q1[0] && R.tests.Q2.word === P.WORDS.Q2[0] && R.champ === 3);
    const w2 = make(() => [10, 100], (i) => [20 + (i % 3), 400]), R2 = P.reading(w2.lines, w2.base);
    ok("!! a champion shorter and lower on every ball reads SHORTER and LESS", R2.tests.Q1.word === P.WORDS.Q1[1] && R2.tests.Q2.word === P.WORDS.Q2[1]);
    const w3 = make((i) => [i % 2 ? 25 : 15, i % 2 ? 500 : 300], () => [20, 400]), R3 = P.reading(w3.lines, w3.base);
    ok("!! a champion half above and half below reads CANNOT BE TOLD on both", R3.tests.Q1.word === P.WORDS.Q1[2] && R3.tests.Q2.word === P.WORDS.Q2[2]);
    const w4 = make((i) => [i < 10 ? 61 : 60, i < 10 ? 500 : 400], () => [60, 400]), R4 = P.reading(w4.lines, w4.base);
    ok("!! A TIE COUNTS AGAINST THE CLAIM: 10 balls above and 190 equal reads CANNOT BE TOLD", R4.tests.Q1.word === P.WORDS.Q1[2] && R4.tests.Q1.above === 10 && R4.tests.Q1.ties === 190 && R4.tests.Q2.word === P.WORDS.Q2[2]);
    const w5 = make((i) => (i < 7 ? [60, 0] : i < 13 ? [60, 300] : [30, 600]), () => [20, 400]), R5 = P.reading(w5.lines, w5.base), L = P.readingLines(R);
    ok("!! THE DESCRIBED LINE counts each player's balls at the limit with 0 points and its launches a ball (7 such balls planted beside 6 at the limit with points read 7; a quarter relaunched reads 1.250)",
        R5.desc.CHAMPION.zeroAtLimit === 7 && R5.desc.SCRIPTED.zeroAtLimit === 0 && R.desc.CHAMPION.launches === 1.25 && /^described: balls at the limit with 0 points CHAMPION 0, SCRIPTED 0, NONE 0, RANDOM 0; mean launches a ball CHAMPION 1\.250, SCRIPTED 1\.000/.test(L[12]), L[12]);
    ok("the reading's lines: the checks, the validation and champion, four players, both questions with their words, the correction said, and the described line", L.length === 13 && /^the checks hold/.test(L[0]) && /the champion is brain 3, its plunger 0\.400/.test(L[1]) && /^CHAMPION/.test(L[3]) && L[8] === "  " + P.WORDS.Q1[0] && L[11] === "  (" + P.NO_CORRECTION + ")", J(L.slice(7)));
    const bad = P.reading(broken["a brain missing"][0], base);
    ok("a failed check is the first line and nothing is weighed", bad.tests === null && P.readingLines(bad)[0] === "A CHECK FAILED, AND THE READING IS NOT WEIGHED:");
});

console.log("\n5. THE COMMAND AND THE PAGE");
section(() => {
    ok("!! the command's words: baseline, run (with --jobs N), read, brain S for the eight brains only, recheck, audit -- and others are not words", J(P.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(P.parseArgs(["run", "--jobs", "3"])) === J({ cmd: "run", jobs: 3 }) &&
        J(P.parseArgs(["brain", "8"])) === J({ cmd: "brain", seed: 8 }) && P.parseArgs(["baseline"]).cmd === "baseline" && [["brain", "9"], ["brain", "0"], ["run", "x"], [], ["bogus"]].every((a) => P.parseArgs(a) === null));
    const c = src("tools/ship/takePinball2.mjs");
    ok("!! the command is round 2's (its library pinball2.mjs), records the bar once, refuses to train before it is there, trains every brain and brain 1 again, flies the audit after every brain, prints no score",
        /import \* as P from "\.\/pinball2\.mjs"/.test(c) && /is there already: the bar is recorded once/.test(c) && /is not there: the bar is recorded and committed before any training/.test(c) && /for \(const s of P\.BRAIN_SEEDS\)/.test(c) &&
        /P\.trainBrain\(P\.BRAIN_SEEDS\[0\]\), kind: "recheck"/.test(c) && /the audit is flown only once every brain is in/.test(c) && /P\.auditOf\(P\.champion\(brains\)\)/.test(c) && /no score is printed/.test(c));
    const page = src("pinball-brain.html");
    ok("!! THE PAGE plays the new table by default, with round 2's champion, and keeps round 1's table and champion as a choice; it shows seconds of play",
        /from "\.\/brain\/pinball\/pinballTable2\.mjs"/.test(page) && /<option value="2">Round 2[^<]*<\/option><option value="1">Round 1/.test(page) && /tbl\(\) === "2" \? new PinballSim2\(o\) : new PinballSim\(o\)/.test(page) &&
        /2: "brain\/pinball2Champion\.json"/.test(page) && /1: "brain\/pinballChampion\.json"/.test(page) && /sim\.play \?\? sim\.t/.test(page) && (page.match(/new PinballSim\(\{/g) || []).length === 0);
    const me = src("tools/ship/pinball2-selfcheck.mjs").split("// ==" + "= THE VERDICT")[0];
    ok("!! BEFORE THE VERDICT THIS GATE TRAINS NO BRAIN OF THE ROUND, FLIES NO VALIDATION OR AUDIT BALL WITH A BRAIN, RECORDS NO BASELINE, and reads no record of the round's",
        !/P\.(trainBrain|auditOf|baseline)\(/.test(me) && !/path\.join\(ENG, P\.RESULTS\)/.test(me) && !/P\.brainBall\([^)]*P\.(VALID|AUDIT)/.test(me) && !me.includes("child" + "_process"));
});

// === THE VERDICT (brain/PINBALL2_WIP.md section 8): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at 9a7a23e04 before it was read, and is read here from the file; balls flown again, seconds)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, P.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), base = JSON.parse(src(P.BASELINE));
    const R = P.reading(lines, base), champ = lines.find((r) => r.kind === "brain" && r.seed === 7), audit = lines.find((r) => r.kind === "audit");
    ok("!! the results file is the one the run wrote: 10 records, sha256 f52dd4dcd6446...", lines.length === 10 && createHash("sha256").update(bytes).digest("hex") === "f52dd4dcd644600fc6312e4bdcf77d6d3ae51d1af45ef06995ae291ab85294c2");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(P.readingLines(R)) === J([
        "the checks hold: 8 brains once each with the recipe on the baseline's sim, brain 1 the same twice, the champion the records choose, every audit ball once for every player",
        "validation mean return by brain: 1 43.20, 2 44.08, 3 46.05, 4 43.94, 5 43.75, 6 41.21, 7 46.15, 8 42.82; the champion is brain 7, its plunger 0.079",
        "player     mean s  median s  mean pts  median pts  alive at 60 s",
        "CHAMPION    41.19     48.17      1422        1400             87",
        "SCRIPTED    40.58     51.29       945         850             90",
        "NONE         6.16      5.73       166         100              0",
        "RANDOM      25.73     21.88       908         800             20",
        "Q1 (seconds alive, CHAMPION against SCRIPTED, the same ball): 80 above, 81 below, 39 equal; exact two-sided p 1.000e+0",
        "  THE TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME",
        "Q2 (points, CHAMPION against SCRIPTED, the same ball): 136 above, 60 below, 4 equal; exact two-sided p 3.904e-7",
        "  THE TRAINED BRAIN SCORES MORE THAN THE SCRIPT",
        "  (two tests at alpha 0.01 each, no correction across them)",
        "described: balls at the limit with 0 points CHAMPION 0, SCRIPTED 0, NONE 0, RANDOM 0; mean launches a ball CHAMPION 1.470, SCRIPTED 1.330, NONE 1.000, RANDOM 1.275"]), J(P.readingLines(R).slice(7, 11)));
    ok("!! *** Q1 THE TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME (80 to 81); Q2 THE TRAINED BRAIN SCORES MORE THAN THE SCRIPT (136 to 60) ***", R.tests.Q1.word === P.WORDS.Q1[2] && R.tests.Q1.above === 80 && R.tests.Q1.below === 81 &&
        R.tests.Q2.word === P.WORDS.Q2[0] && R.tests.Q2.above === 136 && R.tests.Q2.below === 60);
    ok("!! FLOWN AGAIN AFTER THE READING (balls chosen before it): the champion on 910001, 910100 and 910200 gives its record's seconds, points, end and launches to the bit",
        [910001, 910100, 910200].every((s) => { const a = P.brainBall(champ.weights, s), r = audit.balls.find((b) => b.s === s); return a.seconds === r.seconds && a.points === r.points && a.end === r.end && a.launches === r.launches; }));
    ok("!! SCRIPTED flown again on 910001 and 910200 gives the baseline's seconds, points, end and launches to the bit", [910001, 910200].every((s) => { const a = T.playBall2(s, P.SCRIPT_STRENGTH, P.scripted), r = base.players.SCRIPTED.find((b) => b.s === s);
        return a.seconds === r.seconds && a.points === r.points && a.end === r.end && a.launches === r.launches; }));
    ok("NO LANE LOOPHOLE, AS THE NOTE SAYS IT: none of the champion's audit balls ends at the limit with 0 points, none on the backstop, and 78 were relaunched (63 once, 14 twice, one three times)",
        audit.balls.filter((b) => b.end === "time" && b.points === 0).length === 0 && audit.balls.filter((b) => b.end === "time" && b.seconds < 60 - 1e-6).length === 0 &&
        J([2, 3, 4].map((n) => audit.balls.filter((b) => b.launches === n).length)) === J([63, 14, 1]));
    const champFile = JSON.parse(src("brain/pinball2Champion.json"));
    ok("the page's round 2 champion file is brain 7's weights, hash and all", champFile.seed === 7 && J(champFile.hidden) === J(P.RECIPE.hidden) && champFile.weightsHash === champ.weightsHash && J(champFile.weights) === J(champ.weights));
    const note = src("brain/PINBALL2_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 8. The result"));
    ok("the registration's RESULT SECTION (section 8) carries the two words, the commit, the described counts, the after-seeing part, every expectation against what came",
        /## 8\. The result/.test(note) && ["Q1", "Q2"].every((q) => res.includes(`\`${R.tests[q].word}\``)) && /9a7a23e04/.test(res) && /CHAMPION 0, SCRIPTED 0, NONE 0, RANDOM 0/.test(res) &&
        /\*\*Read after seeing the scores, and not tested:\*\*/.test(res) && /Q1 LONGER \(25\): \*\*did not come\*\*/.test(res) && /Q1 CANNOT \(50\): \*\*came\*\*/.test(res) && /Q1 SHORTER \(25\): \*\*did not come\*\*/.test(res) &&
        /Q2 MORE \(50\): \*\*came\*\*/.test(res) && /Q2 CANNOT \(40\): \*\*did not come\*\*/.test(res) && /Q2 LESS \(10\): \*\*did not come\*\*/.test(res) && /0 points \(80, described\): \*\*came\*\*, 0 of 200/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "swek-brains-play-pinball"')[1].split("},")[0];
    ok("the backlog row says round 2 is DONE, names section 8, the commit and the two words, and stage 2 is still HARDWARE", /blocker: "HARDWARE -- [^"]*ROUND 2 DONE -- read 2026-12-16 \(brain\/PINBALL2_WIP\.md section 8, results 9a7a23e04\)[^"]*THE TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME[^"]*THE TRAINED BRAIN SCORES MORE THAN THE SCRIPT[^"]*stage 2 below still needs the rig/.test(row));
    const post = src("tools/ship/pinball2-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing and starts no process: it flies balls from recorded weights", !new RegExp("train" + "Brain\\(|train" + "DockES\\(|audit" + "Of\\(|base" + "line\\(\\)").test(post) && !post.includes("child" + "_process"));
});
console.log(`\npinball2-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
