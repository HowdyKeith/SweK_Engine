// WebGLEngine/tools/ship/flyEscapeOn-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeOn-selfcheck.mjs      (under a minute; IT NEVER RUNS THE ROUND -- before the verdict it trains no fly by a registered recipe and reads no record of the round)
//
// THE GATE OF ESCAPE ROUND 36 (registered in brain/FLY_ESCAPE_ON_WIP.md before tools/ship/flyEscapeOn.mjs and tools/ship/takeFlyEscapeOn.mjs existed).
//
//   1  THE ROUND'S NUMBERS   the 64 flies, the two recipes, the fresh lives, the words; the registration says the same
//   2  TRAINING ON           the series' own trainer to the bit; from the committed weights; the fly itself kept when nothing new beats it on the trainer's lives, whatever the scoring lives say
//   3  THE RECORDS           made here: every word each way, ties left out, broken sets refused
//   4  THE COMMAND           it is this round's
//   5  THE VERDICT           the reading from the committed file, and what the note and the backlog say of it
//
// SABOTAGED 2026-12-24 before the run, 47 ways in a private copy of the tree, every one red (rows red in brackets): E1 the lost draws kept in (5); E2 the first try whatever its return (3); E3 the
// START arm's flies (6); E4 LONGER at half the step (1); E5 FINER at the old rate (1); E6 FINER chosen on 200 lives (1); E7 scored on the audit's lives (1); E8 400 scoring lives (3); E9 the try's
// own seed again (3); E10 the lives not fresh each iteration (3); E11 another report (1); E12 without the take-off (6); E13 the walk's best always handed back (3); E14 the fly itself always
// handed back (1); E15 chosen on the scoring lives (2); E16 a tie goes to the new point (2); E17 its own return on another count of lives (2); E18 from the untrained fly (4); E19 before is after
// (1); E20 the committed audit copied and not flown (1); E21 another model fly (1); E22 ties counted in (2); E23 alpha 0.05 (2); E24 the words turned (2); E25 Q2 reads LONGER (1); E26 Q3 against
// the reflex's floor (1); E27 round 35's file unchecked (1); E28 round 35's checks not run (1); E29 the start unchecked (1); E30 the audit unchecked (1); E31 the recipe unchecked (1); E32 the
// hash unchecked (1); E33 the choice unchecked (1); E34 unchanged weights unchecked (1); E35 the two befores unchecked (1); E36 the recheck compared by weights only (1); E37 the model not asked
// for (1); E38 any count of lives (1); E39 the gap closed from the median (1); E40 unchanged flies counted the other way (3); E41 the command on one arm (1); E42 the recheck of another draw (1);
// E43 an expectation moved (1); E44 the pilot said to close it (1); E45 the repeated lives unsaid (1); E46 a rounding wins (3); E48 the walk's last point's flight under the fly's weights (2). E37
// goes red by the section throwing. THE FIRST TIME EIGHT STAYED GREEN: E11, E15, E16, E19, E20, E25, E32 and E45. The gate met no fly on which the scoring lives and the trainer's disagree, no
// unequal before and after, no other committed score, no set where the two arms get different words, a broken hash only on a fly another check refuses, and did not read the note's sentence on the
// repeated lives. The seven flies, the tampered score, the FINER-alone set and that sentence are the repair. Looking for those flies found draw 2 winning by a rounding on an equal return; equal
// to 1e-9 is equal now (E46).
// SABOTAGED AGAIN 2026-12-24, the verdict section, after the reading, 24 ways the same way, every one red the first time: V1 a record's score changed (10); V2 Q1's word turned in the note (1); V3
// a count moved (1); V4 the table's FINER mean moved (1); V5 the gap closed moved (1); V6 the model's distance moved (1); V7 the miss called met (1); V8 the pilot not owned (1); V9 the gap said
// closed (1); V10 the ticks moved (1); V11 the guess said proved (1); V12 the easy side unsaid (1); V13 the circuit said to carry it (1); V14 the walk said to climb (1); V15 the medians moved
// (1); V16 r moved (1); V17 the line's end unhedged (1); V18 the two arms said to have been asked (1); V19 seen-after called tested (3); V20 the row still taken (1); V21 a share moved in the row
// (1); V22 the page note not updated (1); V23 the run's commit wrong (1); V24 ties counted in after all (8).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as O from "./flyEscapeOn.mjs";
import { flightOf } from "./flyEscapeModelJump.mjs";
import { gfFly } from "./flyEscapeGfModel.mjs";
import { hashWeights, packWeights, unpackWeights } from "./paintingFly.mjs";
import { trainDockES, evaluate } from "../../brain/rl/dockPolicy.js";
import { EscapeEnv } from "../../brain/rl/escapeEnv.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), near = (a, b, e = 1e-9) => Math.abs(a - b) < e, throws = (f) => { try { f(); return false; } catch { return true; } };
const C35 = O.C35, R35 = C35.ROUND, files = O.filesOf((p) => fs.readFileSync(path.join(ENG, p)), (b) => createHash("sha256").update(b).digest("hex")), flyRec = (s) => files.r35.find((r) => r.kind === "draw" && r.arm === "NOSTART" && r.s === s);
const actOf = (s, w) => { const p = R35.policyOf("NOSTART", s); p.setParams(w); return (o) => p.act(o); };

console.log("flyEscapeOn-selfcheck -- the good flies trained on: the numbers, the training, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    const good = C35.KS.filter((k) => { const t = [0, 1, 2].map((i) => flyRec(C35.seedOf(k, i))).filter(Boolean); return t.some((r) => r.history.at(-1).ret >= 0.935); });
    ok("!! round 35's file is the committed one, and the round's flies are the first 64 draws with a try at 0.935 on its own return: 1 to 66 without 12 and 42", files.r35sha === O.C35_SHA256 && O.C35_SHA256.startsWith("e81feef9e3b05ea5") && files.r23sha === C35.C23_SHA256 && O.KS.length === 64 && J(O.KS) === J(good.slice(0, 64)) && O.KS.at(-1) === 66 && !O.KS.includes(12) && !O.KS.includes(42));
    const st = O.KS.map((k) => O.startOf(k, files.r35));
    ok("!! each starts from the draw's first try that is not low (48 first tries, 16 later), never the START arm's; another draw is refused", st.every((r, i) => r.arm === "NOSTART" && r.kind === "draw" && r.history.at(-1).it === 149 && r.history.at(-1).ret >= 0.935 && C35.placeOf(r.s).k === O.KS[i] && [0, 1, 2].slice(0, C35.placeOf(r.s).t).every((t) => flyRec(C35.seedOf(O.KS[i], t)).history.at(-1).ret < 0.935)) && st.filter((r) => C35.placeOf(r.s).t === 0).length === 48 && [12, 42, 67, 0].every((k) => throws(() => O.startOf(k, files.r35))));
    const base = { maxSteps: 160, iters: 150, pop: 96, trainEps: 8, fresh: true };
    ok("!! LONGER is the recipe the flies were trained by; FINER differs in the step, the rate and the lives its point is chosen on, and in nothing else", J(O.ARMS) === J(["LONGER", "FINER"]) && J(O.RECIPES.LONGER) === J(st[0].recipe) && J(O.RECIPES.LONGER) === J({ maxSteps: 160, iters: 150, pop: 96, sigma: 0.14, lr: 0.05, trainEps: 8, fresh: true, battery: 200 }) && Object.keys(base).every((x) => O.RECIPES.FINER[x] === base[x]) && O.RECIPES.FINER.sigma === 0.07 && O.RECIPES.FINER.lr === 0.0125 && O.RECIPES.FINER.battery === 1000 && Object.keys(O.RECIPES.FINER).length === 8);
    // every life the trainer or an audit of the series can meet: 5000 + 17 k, 5000 + 104729 (it + 1) + 17 k, the audit's 900001 + 7919 k, round 26's 3000001 + 7919 k, and the looks' two sets
    const old = new Set(); for (let k = 0; k < 1000; k++) old.add(5000 + 17 * k); for (let it = 0; it < 600; it++) for (let k = 0; k < 32; k++) old.add(5000 + 104729 * (it + 1) + 17 * k); for (let k = 0; k < 2000; k++) for (const b of [900001, 3000001, 60000001, 70000001, 70000003, 80000003]) old.add(b + 7919 * k);
    ok("!! 4,000 scoring lives, 95,000,003 + 7,919 k, that no training, audit or look of the series has met", O.LIVES.length === 4000 && O.LIVES[0] === 95000003 && O.LIVES[3999] === 95000003 + 7919 * 3999 && O.LIVES.every((x, k) => x === 95000003 + 7919 * k && !old.has(x)));
    const l = "TRAINED ON AS LONG AGAIN, THE GOOD FLIES", f = "TRAINED ON IN FINER STEPS, THE GOOD FLIES", m = "THE PUBLISHED GIANT FIBER MODEL", w = (a, x) => [`${a} ESCAPE BETTER THAN ${x}`, `${a} ESCAPE WORSE THAN ${x}`, `${a} CANNOT BE TOLD APART FROM ${x}`];
    ok("!! the words of the four questions: above, below, cannot; alpha 0.01; the seed 20,000 more; the model's settings", J(O.WORDS) === J({ Q1: w(l, "BEFORE"), Q2: w(f, "BEFORE"), Q3: w(l, m), Q4: w(f, m) }) && O.ALPHA === 0.01 && O.SEED_ON === 20000 && J(O.MODEL) === J({ volts: 1.2, tick: 0.01 }) && O.RESULTS === "brain/flyEscapeOnRound.jsonl");
    const note = src("brain/FLY_ESCAPE_ON_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the flies, both recipes, the fly itself kept, the lives, the ties, the words, the expectations", /k = 1 to 66 without 12 and 42\. 48 are first tries, 16 later ones/.test(note) && /step 0\.14, rate 0\.05, 96 variations on 8 lives each, the point chosen on the trainer's 200 lives/.test(note) && /half the step \(0\.07\), a quarter of the rate \(0\.0125, .*?first 1,000 lives/.test(note) && /when no new point's own return on those lives is above the fly's, the fly comes back unchanged/.test(note) && /The training lives of iteration i are the ones every training has at i, so the second 150 iterations meet the first ones' lives again/.test(note) && /4,000 fresh lives\*\*, 95,000,003 \+ 7,919 k/.test(note) && /ties left out/.test(note) &&
        [...O.WORDS.Q1, ...O.WORDS.Q2, O.WORDS.Q3[0]].every((x) => note.includes(x)) && /Q1 CANNOT 70, BETTER 22, WORSE 8\. Q2 BETTER 60, CANNOT 37, WORSE 3\. Q3 WORSE 97, CANNOT 2, BETTER 1\. Q4 WORSE 95, CANNOT 4, BETTER 1/.test(note) && /nothing in the pilot closes a third of it/.test(note) && /FINER differs from LONGER in its step, its rate and the lives its point is chosen on/.test(note));
});

console.log("\n2. TRAINING ON (short recipes; no registered one is run)");
const TINY = { maxSteps: 160, iters: 3, pop: 6, sigma: 0.14, lr: 0.05, trainEps: 2, fresh: true, battery: 12 }, FEW = O.LIVES.slice(0, 0).concat(Array.from({ length: 30 }, (_, k) => 80000003 + 7919 * k));   // a look's lives, not the round's
section(() => {
    const a = R35.trainOne("NOSTART", 4001, TINY), b = O.carryOn(() => R35.policyOf("NOSTART", 4001), TINY, 4001);
    ok("!! *** IT IS THE SERIES' OWN TRAINER ***: from the untrained fly with the try's own seed it gives trainOne's weights to the bit, and its history", hashWeights(b.params) === a.weightsHash && J(b.history) === J(a.history.map((h) => ({ it: h.it, ret: h.ret }))));
    const from = O.startOf(3, files.r35), w = unpackWeights(from.weights), mk = (o = {}) => new EscapeEnv({ maxSteps: 160, report: "return", takeoff: true, near: true, ...o }), fly = () => { const p = R35.policyOf("NOSTART", from.s); p.setParams(w); return p; }, dims = { obsDim: R35.OBS_DIM, actDim: 1, maxSteps: 160, policyFactory: fly };
    const ownOf = (u, n) => evaluate(u, { envFactory: mk, ...dims, episodes: n }).avgReturn, wild = { ...TINY, sigma: 0.5, lr: 2 }, calm = { ...TINY, sigma: 0.03, lr: 0.002, iters: 4, pop: 8 };
    const by = (rec) => trainDockES({ envFactory: mk, ...dims, iters: rec.iters, pop: rec.pop, sigma: rec.sigma, lr: rec.lr, trainEps: rec.trainEps, seed: 20000 + from.s, freshEpisodes: true, batteryEps: rec.battery });
    const x = O.trainJob("LONGER", 3, files.r35, { recipe: wild, lives: FEW }), hand = by(wild);
    ok("!! *** A FLY THAT TRAINING HARMS COMES BACK UNCHANGED ***: its own weights, its own flight, said so; its own return and the walk's best are the ones worked out here", x.itself === true && x.weightsHash === from.weightsHash && x.from === from.weightsHash && x.s === from.s && x.own.best < x.own.itself && x.own.itself === ownOf(w, 12) && x.own.best === ownOf(hand.params, 12) && J(x.before) === J(x.after), J(x.own));
    const some = [2, 3, 6, 7, 8, 11, 17].map((k) => { const c = O.trainJob("FINER", k, files.r35, { recipe: calm, lives: FEW }), f = O.startOf(k, files.r35), v = unpackWeights(f.weights), mine = () => { const p = R35.policyOf("NOSTART", f.s); p.setParams(v); return p; };
        const walk = trainDockES({ envFactory: mk, ...dims, policyFactory: mine, iters: calm.iters, pop: calm.pop, sigma: calm.sigma, lr: calm.lr, trainEps: calm.trainEps, seed: 20000 + f.s, freshEpisodes: true, batteryEps: calm.battery }), own = evaluate(v, { envFactory: mk, ...dims, policyFactory: mine, episodes: calm.battery }).avgReturn, wins = walk.best.avgReturn > own + 1e-9;
        const flight = (u) => pick(flightOf(actOf(f.s, u), FEW, { near: true })), b = flight(v), n = flight(walk.params); return { k, c, wins, right: c.itself === !wins && c.own.itself === own && c.own.best === walk.best.avgReturn && c.weightsHash === (wins ? hashWeights(walk.params) : f.weightsHash) && J(c.before) === J(b) && J(c.after) === J(wins ? n : b), against: wins !== n.score > b.score, tie: near(own, walk.best.avgReturn), close: !wins && own - walk.best.avgReturn < 0.01 }; });
    ok("!! *** THE TRAINER'S LIVES CHOOSE AND THE SCORING LIVES DO NOT ***: seven flies worked out here a second way, winners and losers, some of them where the scoring lives would have chosen the other; before is the committed fly's flight and after the chosen one's", some.every((x) => x.right) && some.some((x) => x.wins) && some.some((x) => !x.wins) && some.filter((x) => x.against).length >= 2, J(some.map((x) => [x.k, x.wins ? "new" : "itself", x.against ? "against the scoring lives" : ""].join(" ").trim())));
    ok("!! a new point that only equals the fly's return, or falls short by little, does not win: draw 2 ties to the rounding, and the fly comes back", some[0].k === 2 && some[0].tie && some[0].c.itself === true && some.some((x) => x.close && !x.tie && x.c.itself) && !O.isAbove(0.95, 0.95) && !O.isAbove(0.95 + 1e-12, 0.95) && O.isAbove(0.9500007, 0.95) && O.EPS === 1e-9, J(some[0].c.own));
    const other = files.r35.map((r) => (r === from ? { ...r, score: 0.5 } : r));
    ok("!! the audit in a record is flown and not copied: with another committed score it still is the flight's", O.trainJob("LONGER", 3, other, { recipe: { ...TINY, iters: 1 }, lives: FEW }).audit === from.score);
    ok("the trainer is asked for the best return, as every round since the second (report)", R35.REPORT === "return" && /report: ROUND\.REPORT, takeoff: true/.test(src("tools/ship/flyEscapeOn.mjs")));
    const y = O.trainJob("LONGER", 3, files.r35, { recipe: { ...TINY, iters: 2 }, lives: FEW }), hand2 = by({ ...TINY, iters: 2 });
    ok("!! it goes on from the committed weights with the variations of seed 20,000 + the try's", (y.itself ? y.own.best === ownOf(hand2.params, 12) : y.weightsHash === hashWeights(hand2.params)) && y.history[0].ret === hand2.history[0].avgReturn && y.history[0].ret !== a.history[0].ret, J([y.itself, y.own]));
    ok("!! the committed audit is flown again in the job and is the committed score to the bit; before is the committed fly's flight", x.audit === from.score && y.audit === from.score && J(x.before) === J(pick(flightOf(actOf(from.s, w), FEW, { near: true }))) && x.before.lives === 30);
    const mdl = O.modelJob(FEW), C23 = C35.C23, fl = files.r23.find((r) => r.kind === "floors");
    ok("!! the model's record is the published model's flight in this scene, the fly whose committed floor on the audit is 0.9587", mdl.kind === "model" && J({ ...mdl, kind: undefined }) === J({ kind: undefined, ...pick(flightOf(gfFly(1.2, 0.01), FEW, { near: true })) }) && O.modelJob(C23.ROUND.AUDIT).score === fl.model.score, J([mdl.score, fl.model.score]));
    ok("an arm that is not one is refused", throws(() => O.trainJob("NOSTART", 3, files.r35, { recipe: TINY, lives: FEW })));
});
function pick(f) { return { score: f.score, caught: f.caught, dist: f.dist, strikes: f.strikes, jumps: f.jumps, lives: f.lives }; }

console.log("\n3. THE RECORDS (made here, on the committed flies)");
/** Good records: before is base(i), an arm's after moves by f(arm, i); 0 is a fly back unchanged. The model at `model`. */
function planted(f, model = 0.958, base = (i) => 0.955 + 0.00002 * i) {
    const fl = (score, d = 3) => ({ score, caught: 0, dist: d, strikes: 1.9, jumps: { strike: 1.8, pass: 0, none: 0 }, lives: 4000 }), out = [{ kind: "model", ...fl(model, 1.41) }];
    for (const arm of O.ARMS) O.KS.forEach((k, i) => {
        const r = O.startOf(k, files.r35), g = f(arm, i), w = unpackWeights(r.weights); if (g !== 0) w[0] += 0.5;
        out.push({ kind: "fly", arm, k, s: r.s, from: r.weightsHash, recipe: { ...O.RECIPES[arm] }, audit: r.score, own: { itself: 0.95, best: g === 0 ? 0.949 : 0.951 }, itself: g === 0, weightCount: w.length, weights: packWeights(w), weightsHash: hashWeights(w), before: fl(base(i)), after: g === 0 ? fl(base(i)) : fl(base(i) + g, 2), history: [{ it: 0, ret: 0.95 }, { it: 149, ret: 0.95 }] });
    });
    for (const arm of O.ARMS) out.push({ ...out.find((r) => r.arm === arm && r.k === 1), kind: "recheck" });
    return out;
}
section(() => {
    const rd = (f, m, b) => O.reading(planted(f, m, b), files), wordsOf = (R) => ["Q1", "Q2", "Q3", "Q4"].map((q) => O.WORDS[q].indexOf(R.tests[q].word)).join("");
    const up = rd((a) => (a === "LONGER" ? 0.0005 : 0.004)), down = rd((a) => (a === "LONGER" ? -0.001 : -0.0002), 0.94), even = rd((a, i) => (i % 2 ? 0.001 : -0.001), 0.95563), still = rd(() => 0), fine = rd((a) => (a === "LONGER" ? 0 : 0.0005));
    ok("!! the planted good sets pass every check", [up, down, even, still, fine].every((x) => x.checks.length === 0), J(up.checks.slice(0, 2)));
    ok("!! LONGER a little up and FINER past the model: BETTER, BETTER, WORSE, BETTER; both down with the model lower: WORSE, WORSE, BETTER, BETTER; half and half: CANNOT four times; FINER alone up: CANNOT, BETTER, WORSE, WORSE", wordsOf(up) === "0010" && wordsOf(down) === "1100" && wordsOf(even) === "2222" && wordsOf(fine) === "2011" && J(fine.tests.Q2) !== J(fine.tests.Q1), J([up, down, even, fine].map(wordsOf)));
    ok("!! flies back unchanged are ties and are left out: all 64 is p 1 and CANNOT; 56 of them and 8 up is told (p 2 / 2^8), 57 and 7 is not", still.tests.Q1.p === 1 && still.tests.Q1.ties === 64 && wordsOf(still).startsWith("22") && (() => { const a = rd((x, i) => (i < 8 ? 0.001 : 0)), b = rd((x, i) => (i < 7 ? 0.001 : 0)); return a.tests.Q1.p === 2 / 256 && a.tests.Q1.above === 8 && a.tests.Q1.ties === 56 && wordsOf(a)[0] === "0" && b.tests.Q1.p === 2 / 128 && wordsOf(b)[0] === "2" && a.LONGER.unchanged === 56; })());
    ok("signOf by hand: three above, one below, two ties", J(O.signOf([2, 2, 2, 0, 1, 1 + 1e-13], 1)) === J({ n: 4, above: 3, below: 1, ties: 2, p: 0.625 }));
    const M = up, meanB = 0.955 + 0.00002 * 31.5;
    ok("!! described: before and after, the share of the gap closed on the mean, how many come back unchanged and stand above the model, the jump's distance", near(M.before.mean, meanB) && near(M.before.median, meanB) && near(M.before.least, 0.955) && near(M.before.most, 0.95626) && near(M.LONGER.mean, meanB + 0.0005) && near(M.LONGER.closed, 0.0005 / (0.958 - meanB)) && near(M.FINER.closed, 0.004 / (0.958 - meanB)) && M.FINER.aboveModel === 64 && M.LONGER.aboveModel === 0 && M.before.aboveModel === 0 && M.before.dist === 3 && M.LONGER.dist === 2 && M.model.dist === 1.41 && M.LONGER.unchanged === 0 && M.LONGER.caught === 0);
    const good = planted((a, i) => (i % 3 ? 0.001 : 0)), on = (arm, k, f) => good.map((r) => (r.kind === "fly" && r.arm === arm && r.k === k ? f(r) : r)), first = O.KS[0];
    const broke = [["a fly missing", good.filter((r) => !(r.arm === "FINER" && r.k === 5))], ["a fly twice", [...good, good[4]]], ["a draw not registered", [...good, { ...good[4], k: 12 }]], ["another start", on("LONGER", 5, (r) => ({ ...r, from: "x" }))], ["another try", on("LONGER", 5, (r) => ({ ...r, s: 4205 }))], ["another audit", on("FINER", 6, (r) => ({ ...r, audit: r.audit + 1e-12 }))], ["another recipe", on("FINER", 6, (r) => ({ ...r, recipe: { ...r.recipe, sigma: 0.14 } }))],
        ["weights that do not hash", on("LONGER", 5, (r) => ({ ...r, weightsHash: "x" }))], ["a weight short", on("LONGER", 8, (r) => { const w = unpackWeights(r.weights).slice(1); return { ...r, weights: packWeights(w), weightCount: w.length, weightsHash: hashWeights(w) }; })], ["a fly kept against its own returns", on("LONGER", 5, (r) => ({ ...r, own: { itself: r.itself ? 0.94 : 0.96, best: 0.95 } }))], ["unchanged with other weights", on("LONGER", O.KS[3], (r) => { const w = unpackWeights(r.weights); w[1] += 1; return { ...r, weights: packWeights(w), weightsHash: hashWeights(w) }; })],
        ["unchanged and flying differently", on("LONGER", O.KS[3], (r) => ({ ...r, after: { ...r.after, score: 0.9 } }))], ["before different in the two arms", on("FINER", 5, (r) => ({ ...r, before: { ...r.before, score: 0.9551111 } }))], ["scored on 200 lives", on("LONGER", 5, (r) => ({ ...r, after: { ...r.after, lives: 200 } }))], ["no score", on("LONGER", 5, (r) => ({ ...r, after: { ...r.after, score: null } }))], ["a history cut short", on("LONGER", 5, (r) => ({ ...r, history: r.history.slice(0, 1) }))],
        ["no model", good.filter((r) => r.kind !== "model")], ["the model twice", [...good, good[0]]], ["a recheck another", good.map((r) => (r.kind === "recheck" && r.arm === "FINER" ? { ...r, own: { itself: 0.95, best: 0.9500001 } } : r))], ["a recheck missing", good.filter((r) => !(r.kind === "recheck" && r.arm === "LONGER"))], ["a recheck of another draw", good.map((r) => (r.kind === "recheck" && r.arm === "LONGER" ? { ...good.find((x) => x.arm === "LONGER" && x.k === 2), kind: "recheck" } : r))], ["a record of no kind", [...good, { kind: "x" }]]];
    const bad = broke.filter(([, L]) => { const x = O.reading(L, files); return !(x.checks.length > 0 && x.tests === null); }).map(([n]) => n);
    ok(`!! checkRecords passes the planted good set, and each of ${broke.length} broken sets is refused with nothing weighed`, O.checkRecords(good, files).length === 0 && bad.length === 0 && first === 1, bad.join("; "));
    ok("!! another round 35 file, none at all, or one with a record gone is refused", O.reading(good, { ...files, r35sha: "0" }).checks.length === 1 && O.reading(good, null).checks.length === 1 && O.reading(good, { ...files, r35: files.r35.filter((r) => !(r.kind === "draw" && r.s === 4100)) }).checks.length > 0);
    const L = O.readingLines(up);
    ok("readingLines prints the checks, each question and its word, then before, both arms and the model; a failed check is the first line", L.length === 14 && ["Q1", "Q2", "Q3", "Q4"].every((q, i) => L[1 + 2 * i].startsWith(q) && L[2 + 2 * i].trim() === up.tests[q].word) && /^ {2}before /.test(L[10]) && /^ {2}LONGER .*0 flies back unchanged/.test(L[11]) && /^ {2}FINER .*of the gap closed/.test(L[12]) && /^ {2}model /.test(L[13]) && /^A CHECK FAILED/.test(O.readingLines(O.reading(broke[0][1], files))[0]), J(L.slice(9, 12)));
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, model, job ARM K, recheck ARM -- and others are not words", J(O.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(O.parseArgs(["run", "--jobs", "2"])) === J({ cmd: "run", jobs: 2 }) && J(O.parseArgs(["job", "FINER", "66"])) === J({ cmd: "job", arm: "FINER", k: 66 }) && J(O.parseArgs(["recheck", "LONGER"])) === J({ cmd: "recheck", arm: "LONGER" }) && J(O.parseArgs(["model"])) === J({ cmd: "model" }) && J(O.parseArgs(["read"])) === J({ cmd: "read" }) &&
        [["job", "FINER", "12"], ["job", "FINER", "67"], ["job", "NOSTART", "1"], ["recheck"], ["bogus"], [], ["read", "x"], ["run", "--jobs", "0"], ["model", "1"]].every((a) => O.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeOn.mjs");
    ok("!! the command is this round's: the model, both rechecks of the first draw, every draw in both arms, round 35's file as committed, no score or return printed", /import \* as FP from "\.\/flyEscapeOn\.mjs"/.test(c) && /print\(FP\.trainJob\(args\.arm, args\.k, files\(\)\.r35\)\)/.test(c) && /print\(\{ \.\.\.FP\.trainJob\(args\.arm, FP\.KS\[0\], files\(\)\.r35\), kind: "recheck" \}\)/.test(c) && /print\(FP\.modelJob\(\)\)/.test(c) && /for \(const k of FP\.KS\) for \(const arm of FP\.ARMS\)/.test(c) && /if \(f\.r35sha !== FP\.C35_SHA256\) throw/.test(c) && /FP\.reading\(linesOf\(\), files\(\)\)/.test(c) && /no score or return is printed/.test(c));
    const whole = src("tools/ship/flyEscapeOn-selfcheck.mjs"), me = whole.split("// ==" + "= THE VERDICT")[0].replace(/\/\/.*$/gm, ""), jobs = [...me.matchAll(/O\.trainJob\((?:"[A-Z]+"), (?:\d+|k), (?:files\.r35|other)([^)]*)\)/g)].map((m) => m[1]);
    ok("!! BEFORE THE VERDICT THIS GATE TRAINS NO FLY BY A REGISTERED RECIPE, SCORES NONE ON THE ROUND'S LIVES, READS NO RECORD OF THE ROUND, and starts no process", jobs.length === 5 && jobs.every((x) => /recipe: /.test(x) && /lives: FEW/.test(x)) && FEW.every((x) => !O.LIVES.includes(x)) && !/ENG, O\.RESULTS|flightOf\([^)]*O\.LIVES|modelJob\(\)/.test(me.replace(/\/print[^/]*\//g, "").replace(/FP\\\.modelJob\\\(\\\)/g, "")) && !/import[^;]*child_process/.test(whole), J(jobs));
});

// === THE VERDICT (brain/FLY_ESCAPE_ON_WIP.md section 7): the only reads of the round's records are below this line
console.log("\n5. THE VERDICT (the whole results file was committed at df28ab321 before it was read, and is read here from the file; six flights and the model's flown again)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, O.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = O.reading(lines, files), of = (a) => O.KS.map((k) => lines.find((r) => r.kind === "fly" && r.arm === a && r.k === k)), L = of("LONGER"), F = of("FINER"), mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, f5 = (x) => x.toFixed(5);
    ok("!! the results file is the one the run wrote: 131 records (the model, 128 flies, two rechecks), sha256 ae38b3337844...", lines.length === 131 && createHash("sha256").update(bytes).digest("hex") === "ae38b3337844e13eb8b102d8705d249e13b80921d3e87d01ef5ab4bba5836185");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(O.readingLines(R)) === J([
        "the checks hold: round 35's file as committed and passing its checks; 64 flies in both arms once each from their committed weights, their committed audit flown again to the bit; draw 1 of each arm the same twice",
        "Q1, LONGER against the same flies before: 31 above, 7 below, 26 equal; exact two-sided p 1.162e-4",
        "  TRAINED ON AS LONG AGAIN, THE GOOD FLIES ESCAPE BETTER THAN BEFORE",
        "Q2, FINER against the same flies before: 51 above, 8 below, 5 equal; exact two-sided p 9.052e-9",
        "  TRAINED ON IN FINER STEPS, THE GOOD FLIES ESCAPE BETTER THAN BEFORE",
        "Q3, LONGER against the model's 0.95748: 0 above, 64 below, 0 equal; exact two-sided p 1.084e-19",
        "  TRAINED ON AS LONG AGAIN, THE GOOD FLIES ESCAPE WORSE THAN THE PUBLISHED GIANT FIBER MODEL",
        "Q4, FINER against the model's 0.95748: 0 above, 64 below, 0 equal; exact two-sided p 1.084e-19",
        "  TRAINED ON IN FINER STEPS, THE GOOD FLIES ESCAPE WORSE THAN THE PUBLISHED GIANT FIBER MODEL",
        "described: mean, median, least, most on 4000 lives; above the model; a strike jump at how many cells; lives lost",
        "  before 0.95547 0.95519 0.95495 0.95658; 0; 2.95; 0",
        "  LONGER 0.95572 0.95572 0.95498 0.95658; 0; 2.81; 0; 12.4% of the gap closed on the mean, 26 flies back unchanged",
        "  FINER  0.95614 0.95626 0.95510 0.95688; 0; 2.56; 0; 33.2% of the gap closed on the mean, 5 flies back unchanged",
        "  model  0.95748; 1.42; 0"
    ]), J(O.readingLines(R).filter((l) => l.startsWith("  TRAINED"))));
    ok("!! *** Q1 AND Q2 BETTER THAN BEFORE, Q3 AND Q4 WORSE THAN THE MODEL ***: training on helps and does not close the gap", J(["Q1", "Q2", "Q3", "Q4"].map((q) => O.WORDS[q].indexOf(R.tests[q].word))) === J([0, 0, 1, 1]));
    // the counts a second way, from the scores alone
    const cnt = (v, g) => [v.filter((r) => g(r) > 1e-9).length, v.filter((r) => g(r) < -1e-9).length, v.filter((r) => Math.abs(g(r)) <= 1e-9).length], up = (r) => r.after.score - r.before.score, model = lines.find((r) => r.kind === "model");
    ok("!! ... counted a second way from the scores alone, every tie a fly that came back itself", J([cnt(L, up), cnt(F, up)]) === J([[31, 7, 26], [51, 8, 5]]) && [...L, ...F].every((r) => (Math.abs(up(r)) <= 1e-9) === r.itself) && [...L, ...F].every((r) => r.after.score < model.score && r.before.score < model.score));
    const again = [], act = (r, w) => { const p = R35.policyOf("NOSTART", r.s); p.setParams(unpackWeights(w)); return (o) => p.act(o); };
    for (const v of [L, F]) for (const i of [0, 32, 63]) { const r = v[i], x = flightOf(act(r, r.weights), O.LIVES, { near: true }); again.push(x.score === r.after.score && x.dist === r.after.dist && x.caught === r.after.caught); }
    const m = flightOf(gfFly(O.MODEL.volts, O.MODEL.tick), O.LIVES, { near: true });
    ok("!! FLOWN AGAIN AFTER THE READING (chosen by place, not by score: the first, 33rd and last fly of each arm, and the model): the committed weights give the committed scores and distances on all 4,000 lives, to the bit", again.length === 6 && again.every(Boolean) && m.score === model.score && m.dist === model.dist, J(again));
    const flat = src("brain/FLY_ESCAPE_ON_WIP.md").replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result")), T = R.tests, p1 = (x) => x.toExponential(1);
    ok("the note's SECTION 7 carries the four words with their counts, the commit and the one unbroken run", /as committed unread at df28ab321; sha256 ae38b3337844/.test(res) && /in one piece: 131 records in 171\.1 minutes/.test(res) && Object.values(T).every((t) => res.includes(`\`${t.word}\``)) && ["Q1", "Q2"].every((q) => res.includes(`${T[q].above} above, ${T[q].below} below, ${T[q].ties} equal`)) && res.includes(`exact two-sided p ${p1(T.Q1.p)}`) && res.includes(`p ${p1(T.Q2.p)}.`) && ["Q3", "Q4"].every((q) => T[q].above === 0 && T[q].below === 64) && (res.match(/0 above, 64 below; p 1\.1e-19/g) || []).length === 2 && p1(T.Q3.p) === "1.1e-19");
    const row = (n, x, more) => `| ${n} | ${[x.mean, x.median, x.least, x.most].map(f5).join(" | ")} | ${x.dist.toFixed(2)} |${more}`, arm = (x) => ` ${(100 * x.closed).toFixed(1)}% | ${x.unchanged} |`;
    ok("!! ITS TABLE IS THE RECORDS', all four rows, and no life lost by any", res.includes(row("before", R.before, " | |")) && res.includes(row("LONGER", R.LONGER, arm(R.LONGER))) && res.includes(row("FINER", R.FINER, arm(R.FINER))) && res.includes(`| the model | ${f5(R.model.score)} | | | | ${R.model.dist.toFixed(2)} | | |`) && [R.before, R.LONGER, R.FINER, R.model].every((x) => x.caught === 0) && /no fly and not the model lost a life/.test(res));
    const came = (b) => (b ? "**came**" : "**did not come**");
    ok("!! EVERY EXPECTATION AGAINST WHAT CAME, the miss and where it came from", res.includes(`Q1 CANNOT (70): ${came(T.Q1.word === O.WORDS.Q1[2])}; BETTER, given 22, did.`) && res.includes(`Q2 BETTER (60): ${came(T.Q2.word === O.WORDS.Q2[0])}.`) && res.includes(`Q3 WORSE (97): ${came(T.Q3.word === O.WORDS.Q3[1])}.`) && res.includes(`Q4 WORSE (95): ${came(T.Q4.word === O.WORDS.Q4[1])}.`) && res.includes(`on the mean (92): ${came(R.LONGER.closed < 0.5 && R.FINER.closed < 0.5)}.`) &&
        res.includes(`than LONGER (75): ${came(R.FINER.closed > R.LONGER.closed)}.`) && res.includes(`every fly before (90): ${came(R.before.aboveModel === 0)}.`) && /The miss is the pilot's: three flies/.test(res));
    const ticks = (x) => ((R.model.score - x) * 320).toFixed(2);
    ok("!! ... what it says: helps and does not close; the gap in feeding ticks; the guess fits and is not proved; better was the easy side; what the circuit can carry still not known", /\*\*Training on helps, and does not close the gap\.\*\*/.test(res) && res.includes(`${ticks(R.before.mean)} of a feeding tick a life, out of 160. It is ${ticks(R.LONGER.mean)} after LONGER and ${ticks(R.FINER.mean)} after FINER`) && /It does not prove it: FINER differs in its step, its rate and the lives its point is chosen on/.test(res) && /Better than before was the easy side to land on/.test(res) && /7 and 8 flies did/.test(res) && /is still not known\. Showing it that jump would ask it/.test(res));
    // read after seeing
    const last = (v) => v.map((r) => r.history.at(-1).ret - r.own.itself), med = (v) => { const s = [...v].sort((a, b) => a - b); return (s[31] + s[32]) / 2; }, dn = (v) => v.filter((x) => x < -1e-9).length, seen = res.slice(res.indexOf("**Read after seeing the scores, and not tested:**"), res.indexOf("**Added 2026-12-24, after round 37 was read**"));
    ok("!! READ AFTER SEEING, AND SAID TO BE: neither walk climbs -- the last point against the fly it began from, on the trainer's own lives", seen.length < 2500 && dn(last(L)) === 64 && dn(last(F)) === 58 && seen.includes(`on all 64 flies in LONGER (median ${f5(med(last(L)))}) and on 58 of 64 in FINER (median ${f5(med(last(F)))})`) && /more points to pick from, and not a way up/.test(seen), J([dn(last(L)), dn(last(F))]));
    const X = [...L.map((r) => r.before), ...L.map((r) => r.after), ...F.map((r) => r.after)], x = X.map((r) => r.dist), y = X.map((r) => r.score), mx = mean(x), my = mean(y), sxy = mean(x.map((v, i) => (v - mx) * (y[i] - my))), sx = mean(x.map((v) => (v - mx) ** 2)), sy = mean(y.map((v) => (v - my) ** 2)), slope = sxy / sx, r = sxy / Math.sqrt(sx * sy);
    ok("!! ... the score is the jump's distance: r, the slope, the line carried on to the model's distance, and that no fly is there", X.length === 192 && seen.includes(`at r ${r.toFixed(3)}`) && seen.includes(`a cell later scores ${(-slope).toFixed(4)} more`) && seen.includes(`gives ${(my + slope * (model.dist - mx)).toFixed(4)}`) && seen.includes(`the latest jumps at ${Math.min(...x).toFixed(2)}`) && /No fly is there to check it/.test(seen), `${r.toFixed(4)} ${slope.toFixed(5)}`);
    const t = O.signOf(F.map((q, i) => q.after.score - L[i].after.score), 0), half = (v) => v.filter((q) => up(q) > (model.score - q.before.score) / 2).length, top = [...L, ...F].reduce((a, q) => (q.after.score > a.after.score ? q : a));
    ok("... the two arms beside each other, not asked; the flies past half their own gap; the best fly", seen.includes(`on ${t.above} flies, below on ${t.below} and equal on ${t.ties} (p ${t.p.toFixed(4)}). The two were not asked against each other`) && seen.includes(`on ${half(F)} of the 64, LONGER on ${half(L)}`) && seen.includes(`${top.arm}'s draw ${top.k}, at ${f5(top.after.score)}`), J([t, half(F), half(L), top.arm, top.k]));
    ok("the row is DONE and carries the four words, the commit and the two shares; the page note says read", (() => { const q = src("tools/ship/nextRounds.mjs").split('id: "fly-escape-on"')[1].split("\n    },")[0]; return /blocker: "DONE -- read 2026-12-24/.test(q) && q.includes("results df28ab321") && Object.values(T).every((w) => q.includes(w.word)) && [R.LONGER, R.FINER].every((a) => q.includes(`${(100 * a.closed).toFixed(1)}%`)) && /"brain\/FLY_ESCAPE_ON_WIP\.md": "[^"]*as registered and then read/.test(src("page-notes.json")); })());
    const post = src("tools/ship/flyEscapeOn-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing: it flies from committed weights and starts no process", !/O\.(?:trainJob|carryOn)\(/.test(post) && !new RegExp("child" + "_process|spa" + "wn\\(").test(post));
});

console.log(`\nflyEscapeOn-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
