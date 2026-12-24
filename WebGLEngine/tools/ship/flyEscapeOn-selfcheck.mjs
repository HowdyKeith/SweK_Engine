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
    ok("the registration says the same: the flies, both recipes, the fly itself kept, the lives, the ties, the words, the expectations", /k = 1 to 66 without 12 and 42\. 48 are first tries, 16 later ones/.test(note) && /step 0\.14, rate 0\.05, 96 variations on 8 lives each, the point chosen on the trainer's 200 lives/.test(note) && /half the step \(0\.07\), a quarter of the rate \(0\.0125, .*?first 1,000 lives/.test(note) && /when no new point's own return on those lives is above the fly's, the fly comes back unchanged/.test(note) && /4,000 fresh lives\*\*, 95,000,003 \+ 7,919 k/.test(note) && /ties left out/.test(note) &&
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
    // a start that is not a good fly (the untrained one) shows the other side: something new wins and is handed back
    let won = null; for (const k of O.KS.slice(0, 12)) { const c = O.trainJob("FINER", k, files.r35, { recipe: calm, lives: FEW }); if (!c.itself) { won = c; break; } }
    ok("!! a new point whose own return is above the fly's is handed back, with its own weights and flight", won !== null && won.own.best > won.own.itself && won.weightsHash !== won.from && hashWeights(unpackWeights(won.weights)) === won.weightsHash && J(won.after) === J(pick(flightOf(actOf(won.s, unpackWeights(won.weights)), FEW, { near: true }))), won ? J([won.k, won.own]) : "none of twelve");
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
    const up = rd((a) => (a === "LONGER" ? 0.0005 : 0.004)), down = rd((a) => (a === "LONGER" ? -0.001 : -0.0002), 0.94), even = rd((a, i) => (i % 2 ? 0.001 : -0.001), 0.95563), still = rd(() => 0);
    ok("!! the planted good sets pass every check", [up, down, even, still].every((x) => x.checks.length === 0), J(up.checks.slice(0, 2)));
    ok("!! LONGER a little up and FINER past the model: BETTER, BETTER, WORSE, BETTER; both down with the model lower: WORSE, WORSE, BETTER, BETTER; half and half: CANNOT four times", wordsOf(up) === "0010" && wordsOf(down) === "1100" && wordsOf(even) === "2222", J([up, down, even].map(wordsOf)));
    ok("!! flies back unchanged are ties and are left out: all 64 is p 1 and CANNOT; 56 of them and 8 up is told (p 2 / 2^8), 57 and 7 is not", still.tests.Q1.p === 1 && still.tests.Q1.ties === 64 && wordsOf(still).startsWith("22") && (() => { const a = rd((x, i) => (i < 8 ? 0.001 : 0)), b = rd((x, i) => (i < 7 ? 0.001 : 0)); return a.tests.Q1.p === 2 / 256 && a.tests.Q1.above === 8 && a.tests.Q1.ties === 56 && wordsOf(a)[0] === "0" && b.tests.Q1.p === 2 / 128 && wordsOf(b)[0] === "2" && a.LONGER.unchanged === 56; })());
    ok("signOf by hand: three above, one below, two ties", J(O.signOf([2, 2, 2, 0, 1, 1], 1)) === J({ n: 4, above: 3, below: 1, ties: 2, p: 0.625 }));
    const M = up, meanB = 0.955 + 0.00002 * 31.5;
    ok("!! described: before and after, the share of the gap closed on the mean, how many come back unchanged and stand above the model, the jump's distance", near(M.before.mean, meanB) && near(M.before.median, meanB) && near(M.before.least, 0.955) && near(M.before.most, 0.95626) && near(M.LONGER.mean, meanB + 0.0005) && near(M.LONGER.closed, 0.0005 / (0.958 - meanB)) && near(M.FINER.closed, 0.004 / (0.958 - meanB)) && M.FINER.aboveModel === 64 && M.LONGER.aboveModel === 0 && M.before.aboveModel === 0 && M.before.dist === 3 && M.LONGER.dist === 2 && M.model.dist === 1.41 && M.LONGER.unchanged === 0 && M.LONGER.caught === 0);
    const good = planted((a, i) => (i % 3 ? 0.001 : 0)), on = (arm, k, f) => good.map((r) => (r.kind === "fly" && r.arm === arm && r.k === k ? f(r) : r)), first = O.KS[0];
    const broke = [["a fly missing", good.filter((r) => !(r.arm === "FINER" && r.k === 5))], ["a fly twice", [...good, good[4]]], ["a draw not registered", [...good, { ...good[4], k: 12 }]], ["another start", on("LONGER", 5, (r) => ({ ...r, from: "x" }))], ["another try", on("LONGER", 5, (r) => ({ ...r, s: 4205 }))], ["another audit", on("FINER", 6, (r) => ({ ...r, audit: r.audit + 1e-12 }))], ["another recipe", on("FINER", 6, (r) => ({ ...r, recipe: { ...r.recipe, sigma: 0.14 } }))],
        ["weights that do not hash", on("LONGER", 7, (r) => ({ ...r, weightsHash: "x" }))], ["a weight short", on("LONGER", 8, (r) => { const w = unpackWeights(r.weights).slice(1); return { ...r, weights: packWeights(w), weightCount: w.length, weightsHash: hashWeights(w) }; })], ["a fly kept against its own returns", on("LONGER", 5, (r) => ({ ...r, own: { itself: r.itself ? 0.94 : 0.96, best: 0.95 } }))], ["unchanged with other weights", on("LONGER", O.KS[3], (r) => { const w = unpackWeights(r.weights); w[1] += 1; return { ...r, weights: packWeights(w), weightsHash: hashWeights(w) }; })],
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
    const whole = src("tools/ship/flyEscapeOn-selfcheck.mjs"), me = whole.split("// ==" + "= THE VERDICT")[0].replace(/\/\/.*$/gm, ""), jobs = [...me.matchAll(/O\.trainJob\((?:"[A-Z]+"), (?:\d+|k), files\.r35([^)]*)\)/g)].map((m) => m[1]);
    ok("!! BEFORE THE VERDICT THIS GATE TRAINS NO FLY BY A REGISTERED RECIPE, SCORES NONE ON THE ROUND'S LIVES, READS NO RECORD OF THE ROUND, and starts no process", jobs.length === 4 && jobs.every((x) => /recipe: /.test(x) && /lives: FEW/.test(x)) && FEW.every((x) => !O.LIVES.includes(x)) && !/ENG, O\.RESULTS|flightOf\([^)]*O\.LIVES|modelJob\(\)/.test(me.replace(/\/print[^/]*\//g, "").replace(/FP\\\.modelJob\\\(\\\)/g, "")) && !/import[^;]*child_process/.test(whole), J(jobs));
});

console.log(`\nflyEscapeOn-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
