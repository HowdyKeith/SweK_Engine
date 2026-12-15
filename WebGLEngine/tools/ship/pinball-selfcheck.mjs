// WebGLEngine/tools/ship/pinball-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/pinball-selfcheck.mjs      (about a minute; IT NEVER RUNS THE ROUND -- before the verdict it trains only with a recipe of two
//      iterations on balls of five seconds, flies no audit or validation ball with a brain, and reads no record of the round's)
//
// THE GATE OF THE PINBALL ROUND, STAGE 1 (registered in brain/PINBALL_WIP.md before brain/pinball/, tools/ship/pinball.mjs and its command existed).
//   1  THE ROUND'S NUMBERS   the seeds (validation, audit, the battery and every training ball disjoint), the recipe, the brains, the words; the note says the same
//   2  THE TABLE             determinism by seed; ENERGY (flippers resting, bumpers off: never above what the plunger gave); NO TUNNELLING (720 shots at the capped speed
//                            into each flipper, resting and swinging); the speed cap; the coil timeout; a bumper's kick and points; the three ends; the relaunch; the view
//   3  THE PLAYERS AND THE ENV  SCRIPTED's rule on planted balls; RANDOM seeded; PinballEnv's reward, plunger and battery score; a brain's ball the trainer's own rollout;
//                            trainDockES on PinballEnv deterministic; the baseline (once recorded) on this sim
//   4  THE RECORDS           made here: whole records pass and each broken set is refused; the champion; Q1 and Q2 longer, shorter and not told; a tie against the claim
//   5  THE COMMAND AND THE PAGE  the command's words, the bar before the training, no score printed; the page plays this sim and these players
// SABOTAGE LOG (2026-12-15, before the baseline was recorded and before any training; byte-safe runner, this gate alone), rows red: S1 walls of restitution 1.1 1 | S2 120 substeps
//   a second 3 | S3 no speed cap 1 | S4 the flipper's surface speed ignored 0 FIRST, 1 after the row A FLIPPER HITS | S5 no coil timeout 1 | S6 a bumper scores 10 1 | S7 a still
//   ball never ends 1 | S8 no relaunch from the lane 1 | S9 the seed draws no jitter 2 | S10 SCRIPTED flips rising balls 1 | S11 points weigh 1/100 1 | S12 the plunger ignores the
//   brain 1 | S13 the audit overlaps the validation 2 | S14 99 iterations 2 | S15 the champion the worst 2 | S16 a tie dropped 1 | S17 the recheck unchecked 1 | S18 alpha 0.05 1 |
//   S19 the command trains before the bar 1 | S20 the page plays another sim 1 | S21 the gate reads the results before the marker 1 | S22 the hash leaves out the players 0 FIRST, 1
//   after the row that changes each file | S23 an expectation moved 1. FIRST PASS (baseline): the reading's lines row counted eleven lines for twelve. A screenshot of the page
//   showed a gap at the top between the top wall (at 40) and the corner guides (ending at 39); the top wall was moved to 39 before the baseline. Restored, sha256 all identical.
// VERDICT SABOTAGE LOG (2026-12-15, after the reading; byte-safe runner, this gate alone), rows red: V1 the champion is brain 7 2 | V2 the reading's Q1 line expected 88
//   above 1 | V3 an expectation reported wrong 1 | V4 the flaw left out of the note 1 | V5 the row left OPEN 1 | V6 the champion file names brain 7 1 | V7 the launch made
//   stronger 4 | V8 a training call after the marker 1 | V9 the results file's hash pinned wrong 1 | V10 the flown-again row made to return true 0 -- it weakens the row
//   itself and nothing checks a row's own body, as with the earlier verdicts; V1 and V7 break what that row guards and both go red. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as P from "./pinball.mjs";
import * as S from "../../brain/pinball/pinballSim.mjs";
import { FlightPolicy, trainDockES, rollout } from "../../brain/rl/dockPolicy.js";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
console.log("pinball-selfcheck -- an original table, SCRIPTED as the bar, a trained SweK brain against it: the numbers, the table, the players, the records, the command and the page\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    const train = []; for (let it = 0; it < P.RECIPE.iters; it++) for (let k = 0; k < P.RECIPE.trainEps; k++) train.push(5000 + 104729 * (it + 1) + 17 * k);
    const battery = Array.from({ length: P.RECIPE.batteryEps }, (_, k) => P.RECIPE.batteryBase + 17 * k), sets = { train, battery, valid: P.VALID, audit: P.AUDIT };
    ok("!! the validation balls are 800001 to 800100 and the audit balls 900001 to 900200, each once", P.VALID.length === 100 && P.VALID[0] === 800001 && P.VALID.at(-1) === 800100 && P.AUDIT.length === 200 && P.AUDIT[0] === 900001 && P.AUDIT.at(-1) === 900200 && new Set([...P.VALID, ...P.AUDIT]).size === 300);
    const names = Object.keys(sets), clash = names.flatMap((a, i) => names.slice(i + 1).filter((b) => sets[a].some((x) => sets[b].includes(x))).map((b) => `${a}/${b}`));
    ok("!! NO BALL IS IN TWO SETS: the trainer's fresh balls, its battery, the validation balls and the audit balls", clash.length === 0, J(clash));
    ok("!! the recipe is the registered one: 100 iterations, population 48, sigma 0.1, rate 0.05, 8 fresh balls, a battery of 24 from 700000, 6 -> 16 -> 16 -> 3, 60 s balls", J(P.RECIPE) === J({ iters: 100, pop: 48, sigma: 0.1, lr: 0.05, trainEps: 8, freshEpisodes: true, batteryEps: 24, batteryBase: 700000, hidden: [16, 16], maxSteps: 3600 }));
    ok("!! eight brains, trainer seeds 1 to 8; alpha 0.01; the plunger of SCRIPTED 0.5", J(P.BRAIN_SEEDS) === J([1, 2, 3, 4, 5, 6, 7, 8]) && P.ALPHA === 0.01 && P.SCRIPT_STRENGTH === 0.5);
    const note = src("brain/PINBALL_WIP.md"), flat = note.replace(/\s+/g, " ");
    ok("!! the registration carries both questions' words, the seeds, the recipe and the expectations", [...P.WORDS.Q1, ...P.WORDS.Q2].every((w) => flat.includes("`" + w + "`")) && /800001 to 800100/.test(flat) && /900001 to 900200/.test(flat) &&
        /100 iterations, population 48, sigma 0\.1, learning rate 0\.05, 8 fresh balls/.test(flat) && /\* Q1: LONGER 35, CANNOT 25, SHORTER 40\./.test(flat) && /\* Q2: MORE 40, CANNOT 25, LESS 35\./.test(flat) && /beats NONE on mean seconds alive \(described\): 90/.test(flat));
});

console.log("\n2. THE TABLE");
section(() => {
    const trace = (seed, ctl) => { const s = new S.PinballSim({ seed, strength: 0.7 }); const xs = []; while (!s.done) { const [l, r] = ctl(s.observe(), s); s.tick(l, r); xs.push(s.x, s.y, s.vx, s.vy); } return J(xs); };
    ok("!! DETERMINISM BY SEED: a ball flown twice is the same to the bit, and two seeds are two balls", trace(41, P.scripted) === trace(41, P.scripted) && trace(41, P.scripted) !== trace(42, P.scripted));
    let above = 0, steps = 0;
    for (let seed = 1; seed <= 40; seed++) { const s = new S.PinballSim({ seed, strength: (seed % 5) / 4, bumpers: false }); let e0 = null, L = s.launches;
        while (!s.done) { s.substep(false, false); steps++; const e = s.energy(); if (s.launches !== L || e0 === null) { L = s.launches; e0 = e; continue; } above = Math.max(above, e - e0); } }
    ok("!! ENERGY: with the flippers resting and the bumpers plain walls, no ball ever has more energy than the plunger gave it (40 balls)", above <= 1e-9 && steps > 10000, `most above the launch ${above}, over ${steps} substeps`);
    let through = 0, shots = 0;
    for (const [fi, f] of S.TABLE.flippers.entries()) for (const swing of [false, true]) for (let k = 0; k < 60; k++) for (const frac of [0.15, 0.5, 0.85]) {
        const s = new S.PinballSim({ seed: 1 }), [tx, ty] = S.flipperTip(f, S.FLIP_REST), px = f.x + (tx - f.x) * frac, py = f.y + (ty - f.y) * frac;
        let ux = -(ty - f.y), uy = tx - f.x; const nl = Math.hypot(ux, uy) * Math.sign(uy); ux /= nl; uy /= nl;
        const th = (k / 60 - 0.5) * 2.4, dx = -(ux * Math.cos(th) - uy * Math.sin(th)), dy = -(ux * Math.sin(th) + uy * Math.cos(th));
        s.x = px - dx * 2.5; s.y = py - dy * 2.5; s.vx = dx * S.MAX_SPEED; s.vy = dy * S.MAX_SPEED; s.t = 1;
        const geo = () => { const [a, b] = S.flipperTip(f, s.flip[fi].ang); return [Math.sign((s.x - f.x) * (b - f.y) - (s.y - f.y) * (a - f.x)), ((s.x - f.x) * (a - f.x) + (s.y - f.y) * (b - f.y)) / ((a - f.x) ** 2 + (b - f.y) ** 2)]; };
        let crossed = false;
        for (let i = 0; i < 200 && !s.done; i++) { const pr = [false, false]; if (swing) pr[fi] = true; const [sa, pa] = geo(); s.substep(pr[0], pr[1]); const [sb, pb] = geo(); if (sa !== sb && pa > 0 && pa < 1 && pb > 0 && pb < 1) crossed = true; }
        shots++; if (crossed) through++; }
    ok("!! NO TUNNELLING: 720 balls at the capped speed into each flipper, resting and swinging up, from 60 angles at three points along it -- none crosses the flipper in a substep", through === 0 && shots === 720, `${through} of ${shots}`);
    const c = new S.PinballSim({ seed: 1 }); c.x = 10; c.y = 20; c.vx = 300; c.vy = -400; c.t = 1; c.substep(false, false);
    ok("!! THE SPEED CAP: a ball given 500 units/s leaves the substep at the cap, and the cap moves it at most a quarter of its radius a substep", Math.abs(Math.hypot(c.vx, c.vy) - S.MAX_SPEED) < 1e-9 && S.MAX_SPEED * S.DT <= S.R / 4 + 1e-12);
    const h = new S.PinballSim({ seed: 1 }); let upAt = null, dropAt = null; for (let i = 0; i < S.SUB * 2; i++) { h.substep(true, false); if (upAt === null && h.flip[0].ang === S.FLIP_UP) upAt = h.t; if (upAt !== null && dropAt === null && h.flip[0].ang < S.FLIP_UP) dropAt = h.t; }
    const stillDown = h.flip[0].ang === S.FLIP_REST; h.substep(false, false); for (let i = 0; i < S.SUB / 4; i++) h.substep(true, false);
    ok("!! THE COIL TIMEOUT: a held flipper drops after 1.5 s held, stays down while still held, and lifts again once released", upAt !== null && dropAt !== null && Math.abs(dropAt - 1.5) < 0.01 && stillDown && h.flip[0].ang === S.FLIP_UP, `up ${upAt}, drop ${dropAt}`);
    const b = new S.PinballSim({ seed: 1 }), bu = S.TABLE.bumpers[0]; b.x = bu.x; b.y = bu.y + bu.r + S.R - 0.05; b.vx = 0; b.vy = -2; b.t = 1; const p = b.substep(false, false), q = new S.PinballSim({ seed: 1, bumpers: false }); q.x = b.x; q.y = bu.y + bu.r + S.R - 0.05; q.vx = 0; q.vy = -2; q.t = 1; q.substep(false, false);
    ok("!! A BUMPER kicks the ball away at 20 units/s and scores 100; with bumpers off it is a plain wall and scores nothing", p === 100 && b.points === 100 && b.vy >= S.BUMPER_KICK - G_DT() && q.points === 0 && q.vy < S.BUMPER_KICK / 2, `kicked to ${b.vy.toFixed(2)}, plain ${q.vy.toFixed(2)}`);
    const d = new S.PinballSim({ seed: 1 }); d.x = 9.3; d.y = 0; d.vx = 0; d.vy = -5; d.t = 1; while (!d.done) d.substep(false, false);
    const st = new S.PinballSim({ seed: 1 }); st.x = 9.3; st.y = 20; st.vx = 0; st.vy = 0; st.t = 1; for (let i = 0; i < S.SUB * 6 && !st.done; i++) { st.vx = 0; st.vy = 0; st.y = 20; st.substep(false, false); st.vx = 0; st.vy = 0; }
    const tl = new S.PinballSim({ seed: 1, timeLimit: 0.5 }); while (!tl.done) tl.tick(false, false);
    ok("!! THE THREE ENDS: the drain below the table, a ball still for 5 s outside the lane, and the time limit", d.end === "drain" && st.end === "still" && Math.abs(st.t - 1 - S.STILL_LIMIT) < 0.01 && tl.end === "time" && Math.abs(tl.t - 0.5) < 1e-9, `${d.end} ${st.end} ${st.t.toFixed(3)} ${tl.end}`);
    const lane = new S.PinballSim({ seed: 1, strength: 0 }); lane.x = 19.3; lane.y = 3; lane.vy = -5; lane.t = 1; let relaunched = false; for (let i = 0; i < 200; i++) { lane.substep(false, false); if (lane.launches === 2) relaunched = true; }
    ok("the plunger: the launch is 42 + 16 x strength plus the seed's jitter (within 1.5); a ball back at the foot of the lane is launched again", relaunched && [0, 0.5, 1].every((k) => { const s = new S.PinballSim({ seed: 9, strength: k }); return Math.abs(s.vy - (42 + 16 * k)) <= 1.5; }) && new S.PinballSim({ seed: 9 }).vy !== new S.PinballSim({ seed: 10 }).vy);
    const kick = (fi) => { const f = S.TABLE.flippers[fi], k = new S.PinballSim({ seed: 1 }), [tx, ty] = S.flipperTip(f, S.FLIP_REST), px = f.x + (tx - f.x) * 0.7, py = f.y + (ty - f.y) * 0.7, nl = Math.hypot(ty - f.y, tx - f.x);
        k.x = px - (ty - f.y) / nl * (S.R + S.FLIP_R) * f.dir; k.y = py + Math.abs(tx - f.x) / nl * (S.R + S.FLIP_R); k.vx = 0; k.vy = 0; k.t = 1; let top = 0; for (let i = 0; i < 60; i++) { k.substep(fi === 0, fi === 1); top = Math.max(top, k.vy); } return top; };
    ok("!! A FLIPPER HITS: a ball lying on a flipper's far half leaves upward at over 25 units/s when the flipper swings (its surface's speed, not only its push)", kick(0) > 25 && kick(1) > 25, `${kick(0).toFixed(1)} ${kick(1).toFixed(1)}`);
    const o = new S.PinballSim({ seed: 1 }), v0 = o.observe(); for (let i = 0; i < 30; i++) o.tick(true, false); const v1 = o.observe();
    ok("THE VIEW: six numbers; both flippers 0 at rest; the left 1 once raised and the right still 0", v0.length === 6 && v0[4] === 0 && v0[5] === 0 && Math.abs(v1[4] - 1) < 1e-9 && v1[5] === 0);
});
function G_DT() { return S.G * S.DT; }

console.log("\n3. THE PLAYERS AND THE ENV");
section(() => {
    const at = (x, y, vx, vy) => { const s = new S.PinballSim({ seed: 1 }); s.x = x; s.y = y; s.vx = vx; s.vy = vy; return P.scripted(s.observe(), s); };
    ok("!! SCRIPTED: a ball falling over the left flipper lifts the left; over the right lifts the right; rising, or far up the table, or barely falling, lifts nothing",
        J(at(6.5, 5, 0, -5)) === J([true, false]) && J(at(12, 5, 0, -5)) === J([false, true]) && J(at(6.5, 5, 0, 5)) === J([false, false]) && J(at(6.5, 20, 0, -5)) === J([false, false]) && J(at(6.5, 5, 0, -0.5)) === J([false, false]));
    const r1 = P.randomPlayer(5), r2 = P.randomPlayer(5), r3 = P.randomPlayer(6), seq = (r) => J(Array.from({ length: 40 }, () => r()));
    ok("RANDOM is seeded by the ball: the same ball the same presses, another ball others; NONE never flips", seq(r1) === seq(r2) && seq(P.randomPlayer(5)) !== seq(r3) && J(P.none()) === J([false, false]));
    const env = P.makeEnv({ maxSteps: 600 }); let o = env.reset(77), sum = 0, last = null, first = null; for (let t = 0; t < 600; t++) { const r = env.step([t % 7 < 3 ? 1 : -1, t % 5 < 2 ? 1 : -1, 0.2]); if (!first) first = env.sim.strength; sum += r.reward; last = r; o = r.obs; if (r.done) break; }
    ok("!! PinballEnv: a tick's reward is its seconds plus its points / 500; info.dist is minus the ball's return, so the trainer's battery score is the mean return; the plunger the first step's third number",
        Math.abs(sum - (last.info.seconds + last.info.points / 500)) < 1e-9 && last.info.dist === -env.ret && Math.abs(first - 0.6) < 1e-12 && env.obsDim === 6 && env.actDim === 3 && o.length === 6);
    const pol = new FlightPolicy({ hidden: [16, 16], obsDim: 6, actDim: 3, seed: 11 }), w = Array.from(pol.getParams());
    const mine = P.brainBall(w, 900123), theirs = rollout(pol, P.makeEnv({ maxSteps: P.RECIPE.maxSteps }), 900123);
    ok("!! A BRAIN'S BALL is the trainer's own rollout: the same return to the bit", Math.abs(mine.ret - theirs.total) === 0, `${mine.ret} ${theirs.total}`);
    const tiny = { ...P.RECIPE, iters: 2, pop: 4, trainEps: 1, batteryEps: 2, maxSteps: 300, envFactory: P.makeEnv, seed: 3, obsDim: 6, actDim: 3 }, a = trainDockES(tiny), c = trainDockES(tiny);
    ok("!! trainDockES trains on PinballEnv (two iterations, five-second balls) and the same seed gives the same weights to the bit", P.hashWeights(a.params) === P.hashWeights(c.params) && a.params.length === pol.paramCount());
    const real = (f) => fs.readFileSync(path.join(ENG, f)), other = (f) => (f === P.PLAYERS_FILE ? Buffer.concat([real(f), Buffer.from(" ")]) : real(f));
    ok("!! the hash the baseline and every brain carry covers the sim AND the hand-written players: changing either file changes it", P.simHash(real) === P.simHash() && P.simHash(other) !== P.simHash() && P.simHash((f) => (f === P.SIM_FILE ? Buffer.concat([real(f), Buffer.from(" ")]) : real(f))) !== P.simHash());
    const bp = path.join(ENG, P.BASELINE);
    ok("!! the baseline, once recorded, was recorded on this sim and these players (their hash)", !fs.existsSync(bp) || JSON.parse(fs.readFileSync(bp, "utf8")).simHash === P.simHash());
});

console.log("\n4. THE RECORDS (made here)");
section(() => {
    const nW = new FlightPolicy({ hidden: [16, 16], obsDim: 6, actDim: 3 }).paramCount(), wOf = (s) => Array.from({ length: nW }, (_, i) => Math.fround(Math.sin(s * 31 + i)));
    const brain = (s, v) => { const w = wOf(s); return { kind: "brain", seed: s, recipe: P.RECIPE, simHash: "h", weights: w, weightsHash: P.hashWeights(w), history: [], validReturn: v, valid: P.VALID.map((x) => ({ s: x, seconds: 1, points: 0 })) }; };
    const ball = (s, sec, pts) => ({ s, seconds: sec, points: pts, end: sec >= 60 ? "time" : "drain", strength: 0.4 });
    const make = (fC, fS) => { const brains = P.BRAIN_SEEDS.map((s) => brain(s, s === 3 ? 50 : 10 + s)), ch = brains[2];
        const lines = [...brains, { ...brains[0], kind: "recheck" }, { kind: "audit", seed: 3, weightsHash: ch.weightsHash, balls: P.AUDIT.map((s, i) => ball(s, ...fC(i))) }];
        const base = { kind: "baseline", simHash: "h", players: { SCRIPTED: P.AUDIT.map((s, i) => ball(s, ...fS(i))), NONE: P.AUDIT.map((s) => ball(s, 5, 0)), RANDOM: P.AUDIT.map((s) => ball(s, 8, 100)) } }; return { lines, base }; };
    const { lines, base } = make((i) => [30 + (i % 3), 600], (i) => [20 + (i % 3), 400]);
    ok("!! whole planted records pass the checks, and the champion is the best validation return (brain 3)", P.checkRecords(lines, base).length === 0 && P.champion(lines.filter((r) => r.kind === "brain")).seed === 3, J(P.checkRecords(lines, base)));
    const broken = {
        "a brain missing": [lines.filter((r) => !(r.kind === "brain" && r.seed === 8)), base], "a brain twice": [[lines[0], ...lines], base],
        "another recipe": [lines.map((r) => (r.kind === "brain" && r.seed === 2 ? { ...r, recipe: { ...r.recipe, iters: 99 } } : r)), base],
        "weights not their hash": [lines.map((r) => (r.kind === "brain" && r.seed === 4 ? { ...r, weights: r.weights.map((x, i) => (i === 0 ? x + 1 : x)) } : r)), base],
        "the recheck differs": [lines.map((r) => (r.kind === "recheck" ? { ...r, validReturn: 11.5 } : r)), base],
        "the audit by another brain": [lines.map((r) => (r.kind === "audit" ? { ...r, seed: 2, weightsHash: lines[1].weightsHash } : r)), base],
        "an audit ball missing": [lines.map((r) => (r.kind === "audit" ? { ...r, balls: r.balls.slice(1) } : r)), base],
        "the baseline on another sim": [lines, { ...base, simHash: "g" }], "the baseline short": [lines, { ...base, players: { ...base.players, RANDOM: base.players.RANDOM.slice(2) } }],
        "a brain off the validation balls": [lines.map((r) => (r.kind === "brain" && r.seed === 5 ? { ...r, valid: r.valid.slice(1) } : r)), base] };
    const caught = Object.entries(broken).filter(([, [l, b]]) => P.checkRecords(l, b).length > 0).map(([k]) => k);
    ok("!! EACH BROKEN SET IS REFUSED: " + Object.keys(broken).join("; "), caught.length === Object.keys(broken).length, J(Object.keys(broken).filter((k) => !caught.includes(k))));
    const R = P.reading(lines, base);
    ok("!! a champion longer and higher on every ball reads LONGER and MORE", R.tests.Q1.word === P.WORDS.Q1[0] && R.tests.Q2.word === P.WORDS.Q2[0] && R.champ === 3);
    const w2 = make((i) => [10, 100], (i) => [20 + (i % 3), 400]), R2 = P.reading(w2.lines, w2.base);
    ok("!! a champion shorter and lower on every ball reads SHORTER and LESS", R2.tests.Q1.word === P.WORDS.Q1[1] && R2.tests.Q2.word === P.WORDS.Q2[1]);
    const w3 = make((i) => [i % 2 ? 25 : 15, i % 2 ? 500 : 300], () => [20, 400]), R3 = P.reading(w3.lines, w3.base);
    ok("!! a champion half above and half below reads CANNOT BE TOLD on both", R3.tests.Q1.word === P.WORDS.Q1[2] && R3.tests.Q2.word === P.WORDS.Q2[2]);
    const w4 = make((i) => [i < 10 ? 61 : 60, i < 10 ? 500 : 400], () => [60, 400]), R4 = P.reading(w4.lines, w4.base);
    ok("!! A TIE COUNTS AGAINST THE CLAIM: 10 balls above and 190 equal reads CANNOT BE TOLD", R4.tests.Q1.word === P.WORDS.Q1[2] && R4.tests.Q1.above === 10 && R4.tests.Q1.ties === 190 && R4.tests.Q2.word === P.WORDS.Q2[2]);
    const tie = P.champion([brain(5, 20), brain(2, 20), brain(7, 19)]);
    ok("a validation tie goes to the lower seed", tie.seed === 2);
    const L = P.readingLines(R);
    ok("the reading's lines: the checks, the validation and champion, four players, both questions with their words, and the correction said", L.length === 12 && /^the checks hold/.test(L[0]) && /the champion is brain 3, its plunger 0\.400/.test(L[1]) && /^CHAMPION/.test(L[3]) && L[8] === "  " + P.WORDS.Q1[0] && L[11] === "  (" + P.NO_CORRECTION + ")", J(L.slice(7)));
    const bad = P.reading(broken["a brain missing"][0], base);
    ok("a failed check is the first line and nothing is weighed", bad.tests === null && P.readingLines(bad)[0] === "A CHECK FAILED, AND THE READING IS NOT WEIGHED:");
});

console.log("\n5. THE COMMAND AND THE PAGE");
section(() => {
    ok("!! the command's words: baseline, run (with --jobs N), read, brain S for the eight brains only, recheck, audit -- and others are not words", J(P.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(P.parseArgs(["run", "--jobs", "3"])) === J({ cmd: "run", jobs: 3 }) &&
        J(P.parseArgs(["brain", "8"])) === J({ cmd: "brain", seed: 8 }) && P.parseArgs(["baseline"]).cmd === "baseline" && [["brain", "9"], ["brain", "0"], ["brain", "08"], ["run", "x"], [], ["read", "x"], ["bogus"]].every((a) => P.parseArgs(a) === null));
    const c = src("tools/ship/takePinball.mjs");
    ok("!! the command records the bar once, refuses to train before it is there, trains every brain and brain 1 again, flies the audit after every brain, prints no score",
        /is there already: the bar is recorded once/.test(c) && /is not there: the bar is recorded and committed before any training/.test(c) && /for \(const s of P\.BRAIN_SEEDS\)/.test(c) && /P\.trainBrain\(P\.BRAIN_SEEDS\[0\]\), kind: "recheck"/.test(c) &&
        /the audit is flown only once every brain is in/.test(c) && /P\.auditOf\(P\.champion\(brains\)\)/.test(c) && /no score is printed/.test(c));
    const page = src("pinball-brain.html");
    ok("!! THE PAGE plays this sim and these players: it imports pinballSim.mjs, pinballPlayers.mjs and the trainer's FlightPolicy, the Shift keys flip and Space launches, and it watches SCRIPTED or the champion",
        /from "\.\/brain\/pinball\/pinballSim\.mjs"/.test(page) && /from "\.\/brain\/pinball\/pinballPlayers\.mjs"/.test(page) && /from "\.\/brain\/rl\/dockPolicy\.js"/.test(page) && /ShiftLeft/.test(page) && /ShiftRight/.test(page) && /Space/.test(page) &&
        /SCRIPTED/.test(page) && /brain\/pinballChampion\.json/.test(page) && !/vpinball|Visual Pinball X table/i.test(page.replace(/<!--[\s\S]*?-->/g, "")));
    const me = src("tools/ship/pinball-selfcheck.mjs").split("// ==" + "= THE VERDICT")[0];
    ok("!! BEFORE THE VERDICT THIS GATE TRAINS NO BRAIN OF THE ROUND, FLIES NO VALIDATION OR AUDIT BALL WITH A BRAIN, RECORDS NO BASELINE, and reads no record of the round's",
        !/P\.(trainBrain|auditOf|baseline)\(/.test(me) && !/path\.join\(ENG, P\.RESULTS\)/.test(me) && !/P\.brainBall\([^)]*P\.(VALID|AUDIT)/.test(me) && !/import[^;]*child_process/.test(me));
});

// === THE VERDICT (brain/PINBALL_WIP.md section 8): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at 592271c86 before it was read, and is read here from the file; balls flown again, seconds)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, P.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), base = JSON.parse(src(P.BASELINE));
    const R = P.reading(lines, base), champ = lines.find((r) => r.kind === "brain" && r.seed === 8), audit = lines.find((r) => r.kind === "audit");
    ok("!! the results file is the one the run wrote: 10 records, sha256 2c88a628f26f4189...", lines.length === 10 && createHash("sha256").update(bytes).digest("hex") === "2c88a628f26f4189918ecfaa994a4f949623ef42977f45591b19709163ae426c");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(P.readingLines(R)) === J([
        "the checks hold: 8 brains once each with the recipe on the baseline's sim, brain 1 the same twice, the champion the records choose, every audit ball once for every player",
        "validation mean return by brain: 1 47.56, 2 49.77, 3 47.21, 4 47.76, 5 45.64, 6 48.93, 7 48.92, 8 49.91; the champion is brain 8, its plunger 0.000",
        "player     mean s  median s  mean pts  median pts  alive at 60 s",
        "CHAMPION    46.65     60.00      1216        1200            114",
        "SCRIPTED    42.80     56.71      1044        1050             95",
        "NONE         7.27      6.71       192         200              0",
        "RANDOM      27.43     20.44       987         800             28",
        "Q1 (seconds alive, CHAMPION against SCRIPTED, the same ball): 87 above, 65 below, 48 equal; exact two-sided p 1.000e+0",
        "  THE TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME",
        "Q2 (points, CHAMPION against SCRIPTED, the same ball): 100 above, 93 below, 7 equal; exact two-sided p 1.000e+0",
        "  THE TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON POINTS",
        "  (two tests at alpha 0.01 each, no correction across them)"]), J(P.readingLines(R).slice(7, 9)));
    ok("!! *** Q1 THE TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME (87 to 65); Q2 ... ON POINTS (100 to 93) ***", R.tests.Q1.word === P.WORDS.Q1[2] && R.tests.Q1.above === 87 && R.tests.Q1.below === 65 &&
        R.tests.Q2.word === P.WORDS.Q2[2] && R.tests.Q2.above === 100 && R.tests.Q2.below === 93);
    const balls = [900001, 900100, 900200];
    ok("!! FLOWN AGAIN AFTER THE READING (balls chosen before it): the champion on 900001, 900100 and 900200 gives its record's seconds, points and end to the bit",
        balls.every((s) => { const a = P.brainBall(champ.weights, s), r = audit.balls.find((b) => b.s === s); return a.seconds === r.seconds && a.points === r.points && a.end === r.end; }));
    ok("!! SCRIPTED flown again on 900001 and 900200 gives the baseline's seconds and points to the bit", [900001, 900200].every((s) => { const a = S.playBall(s, P.SCRIPT_STRENGTH, P.scripted), r = base.players.SCRIPTED.find((b) => b.s === s);
        return Number(a.seconds.toFixed(6)) === r.seconds && a.points === r.points; }));
    const lane = audit.balls.filter((b) => b.end === "time" && b.points === 0).map((b) => b.s);
    ok("THE TABLE'S FLAW, AS THE NOTE SAYS IT: 44 of the champion's audit balls end at the limit with 0 points and SCRIPTED has none; ball 900002, flown again, never leaves the shooter lane",
        lane.length === 44 && base.players.SCRIPTED.filter((b) => b.end === "time" && b.points === 0).length === 0 && (() => { const env = P.makeEnv({ maxSteps: P.RECIPE.maxSteps }), p = new FlightPolicy({ hidden: P.RECIPE.hidden, obsDim: 6, actDim: 3 });
            p.setParams(Float32Array.from(champ.weights)); let o = env.reset(900002), out = 0, r = null; for (let t = 0; t < env.maxSteps; t++) { r = env.step(p.act(o)); o = r.obs; if (env.sim && !env.sim.inLane()) out++; if (r.done) break; } return out === 0 && r.info.end === "time"; })());
    const champFile = JSON.parse(src("brain/pinballChampion.json"));
    ok("the page's champion file is brain 8's weights, hash and all", champFile.seed === 8 && J(champFile.hidden) === J(P.RECIPE.hidden) && champFile.weightsHash === champ.weightsHash && J(champFile.weights) === J(champ.weights));
    const note = src("brain/PINBALL_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 8. The result"));
    ok("the registration's RESULT SECTION (section 8) carries the two words, the commit, the flaw, the shape said as read after seeing, every expectation against what came",
        /## 8\. The result/.test(note) && ["Q1", "Q2"].every((q) => res.includes(`\`${R.tests[q].word}\``)) && /592271c86/.test(res) && /A FLAW IN THE TABLE, FOUND AFTER THE READING/.test(res) && /44 of the 200 audit balls/.test(res) &&
        /\*\*Read after seeing the scores, and not tested:\*\*/.test(res) && /Q1 LONGER \(35\): \*\*did not come\*\*/.test(res) && /Q1 CANNOT \(25\): \*\*came\*\*/.test(res) && /Q1 SHORTER \(40\): \*\*did not come\*\*/.test(res) &&
        /Q2 MORE \(40\): \*\*did not come\*\*/.test(res) && /Q2 CANNOT \(25\): \*\*came\*\*/.test(res) && /Q2 LESS \(35\): \*\*did not come\*\*/.test(res) && /beats NONE on mean seconds alive \(90, described\): \*\*came\*\*/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "swek-brains-play-pinball"')[1].split("},")[0];
    ok("the backlog row's stage 1 is DONE, names section 8, the two words and the flaw, and stage 2 is still HARDWARE", /blocker: "HARDWARE -- stage 1 DONE -- read 2026-12-15 \(brain\/PINBALL_WIP\.md section 8[^"]*THE TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME[^"]*THE TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON POINTS[^"]*FLAW IN THE TABLE[^"]*stage 2 below still needs the rig/.test(row));
    const post = src("tools/ship/pinball-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing and starts no process: it flies balls from recorded weights", !new RegExp("train" + "Brain\\(|train" + "DockES\\(|audit" + "Of\\(|base" + "line\\(\\)").test(post) && !post.includes("child" + "_process"));
});
console.log(`\npinball-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
