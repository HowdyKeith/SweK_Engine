// WebGLEngine/tools/ship/trainPlainMix-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/trainPlainMix-selfcheck.mjs      (about 75 s: the two real searches of section 5 are most of it)
//
// THE GATE OF tools/ship/trainPlainMix.mjs (+ trainPlainMixCmd.mjs): the training of round 13 (sixteen plain-net searches on a far-and-both mix, sixteen on a deep-and-plain mix, nothing else changed), registered in brain/PLAIN_MIX_WIP.md before it was written. Nothing here trains a search for real except two throwaway ones (section 5): the rest is a stub search and an in-memory file system.
//   1  THE CONSTANTS   the family, the runs, the first and last index, the training seeds, the two mixes with their kinds and ledgers (frozen), the recipe, the registration's words and numbers.
//   2  THE SETS        each mix's training set against a construction made here (16 dives, seeds 1 to 8 of its two kinds, in the survey task's order), the old sets left alone, smoke shrinks every set, an unknown mix refused by name.
//   3  THE SPECS       `all` is plain:4 to plain:19; lists and ranges; every refusal by name (not a plain search, below 4 or above 19, a name twice, past the recipe, an empty spec, a spec that does not read).
//   4  ONE SEARCH      on a stub search: it is handed the mix's sets (train replaced, held-out and pool the old ones), the recipe and smoke; the record is the stub's plus the mix, kinds, seeds and dives; the stub's record is not changed.
//   5  THE START       one REAL search a mix at a throwaway recipe on the full sets: the START is rule-low06's on the mix's train set (worked out here), on the four-kind held-out and pool (equal to the old plain ledger's start), 2,443 weights, the seed of the old family.
//   6  THE CHECKS      a good ledger passes; every failure by name (a search missing or twice, another family, a seed, a recipe, a START that disagrees, weights that do not fit, a record not marked as this mix, a smoke record, an unknown mix).
//   7  THE LEDGER      the checks line or CHECK FAILED first, the champion by the old rule, the gain of each search, NOT ELIGIBLE tags, no records.
//   8  THE COMMAND     parseArgs (refusals, defaults, every option), `run` appends one line a search, resumes, refuses a file of another mix, recipe or smoke records, uses workers through the spawner, reports a failed search with the resume hint, `--one`, `report`, a real file, the command line as a child process.
// NOT CHECKED, said plainly: that a full-recipe search finds anything (that is the experiment); that four processes at once give the same records as one (the seeds are per job and nothing is shared, but no row races them).
//
// SABOTAGE LOG (2026-12-10), tools/ship/trainPlainMix.mjs, module sha256 d590468240b78324a51cbc124283751d831a0840a02b3feee02a3b4d4d731166 -- 201 mutants: 184 mechanical (every comparison, sign, arithmetic operator, constant +-1 and boolean of every code line, one at a time) and 17 by hand (the mix's kinds, the training seeds, the held-out replaced, smoke shrinking, the mix mark, the stale check, the recipe comparison, resume, the seed check, the spec range, the child's arguments, the default runs).
//   FIRST PASS (58 rows, mechanical): 124 red, 54 crashed (the gate died by its own named failure or an exception: counted as caught), 4 timed out at 180 s, 2 went 0 red. HAND: 15 red, 1 crashed (the child that is not told the mix), 1 went 0 red.
//   THE FIVE SURVIVORS AND TIMEOUTS, and what each owed. (1) P0075, the sort of a ledger's records by index with its comparator turned into a sum: the gate never gave the checks a ledger out of order -> a row that feeds the checks and the report a ledger written backwards and one scrambled. (2) HAND, the resume check's recipe comparison without the prune budget: the stale-file row changed the iterations only -> a row that refuses a file as another recipe for each of runs, iterations, sigma, weights a child and prune budget alone. (3) P0170 and P0172 (`workers > 1` turned into `>= 1` and `> 0`) and P0110 (the default workers 2): a one-worker run was sent to the real child spawner, a full search nobody expects, and the gate hung until it was killed with nothing printed -> every command test now has a stub spawner that records its calls, and the first run row asserts that a one-worker run never touches it; the three now finish and go red by name (P0170 and P0172 on the two run rows, P0110 on the defaults row and both run rows). (4) P0169 (`io.spawner || ...` turned into `&&`) is red by name on the spawner row and then runs real children for the remaining command rows until the wall clock ends it (counted as caught by that name). (5) P0183, the slice offset of "RESULT " (7 turned into 6): ARGUED EQUIVALENT, the line then starts with one space and JSON.parse skips leading white space, so the parsed record is the same.
//   SECOND PASS (60 rows, the final gate): the five survivors and timeouts above re-run alone against it: all caught by name except P0183. The full first pass was NOT re-run against the final gate (the two rows added and the stub spawner only add checks; one existing row gained a conjunct and none was loosened), said plainly. Result: 200 of 201 caught, 1 argued equivalent.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as T from "../../brain/needsTask.mjs";
import * as U from "../../brain/tunedRule.mjs";
import * as SV from "../../brain/surveySeat.mjs";
import * as X from "./trainPlainMix.mjs";
import * as D from "./trainDecisionCircuit.mjs";
import { setsOf } from "./trainNeedsCircuit.mjs";
import { readRecords } from "./trainSubCircuits.mjs";

let fails = 0, finished = false;
const died = (e) => { console.log("  FAIL  !! THE GATE THREW before it finished, which is a failure of whatever it was asking: " + String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)); process.exitCode = 1; };
process.on("uncaughtException", died); process.on("unhandledRejection", died);
process.on("exit", () => { if (!finished) { console.log("  FAIL  !! THE GATE ENDED BEFORE IT FINISHED"); process.exitCode = 1; } });
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const sec = (t) => console.log("\n" + t);
const J = JSON.stringify;
const throwsWith = (fn, re) => { try { fn(); return false; } catch (e) { return re.test(String(e.message)); } };
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
console.log("trainPlainMix-selfcheck -- the training of round 13\n");

const id = (s) => `${s.kind}:${s.seed}`;
const expectSet = (kinds) => ["plain", "deep", "far", "both"].filter((k) => kinds.includes(k)).flatMap((k) => [1, 2, 3, 4, 5, 6, 7, 8].map((s) => `${k}:${s}`));

sec("1. THE CONSTANTS");
{
    const reg = fs.readFileSync(path.join(ENG, "brain/PLAIN_MIX_WIP.md"), "utf8").split(/^## \d+\. RESULT/m)[0];   // the REGISTRATION only: a RESULT section appended later quotes the same words again
    ok("!! the family is plain, 20 runs, the searches 4 to 19, the training seeds 1 to 8", X.FAMILY === "plain" && X.RUNS === 20 && X.FIRST === 4 && X.LAST === 19 && J(X.TRAIN_SEEDS) === J({ from: 1, to: 8 }) && Object.isFrozen(X.TRAIN_SEEDS));
    ok("!! the two mixes, frozen, in this order: far-both (far and both, brain/plainMixFarBoth.jsonl) and deep-plain (plain and deep, brain/plainMixDeepPlain.jsonl)", J(Object.keys(X.MIXES)) === J(["far-both", "deep-plain"]) && J(X.MIXES["far-both"]) === J({ name: "far-both", kinds: ["far", "both"], out: "brain/plainMixFarBoth.jsonl" }) && J(X.MIXES["deep-plain"]) === J({ name: "deep-plain", kinds: ["plain", "deep"], out: "brain/plainMixDeepPlain.jsonl" }) && Object.isFrozen(X.MIXES) && Object.isFrozen(X.MIXES["far-both"]) && Object.isFrozen(X.MIXES["far-both"].kinds));
    ok("!! the recipe is the needs series' (300 children, sigma 0.3, up to 4 weights, prune budget 60), imported and not copied; the spec name is family:index", J(X.RECIPE) === J(D.RECIPE) && X.RECIPE === D.RECIPE && X.specName({ family: "plain", index: 7 }) === "plain:7");
    ok("!! the registration carries what this module implements: the two ledgers, the 16 dives, seeds 1 to 8, plain:4 to plain:19, the search seeds 96524 to 96539, the sixteen-a-arm design and the 600-seed blocks", ["brain/plainMixFarBoth.jsonl", "brain/plainMixDeepPlain.jsonl", "seeds 1 to 8 of far and of both, 16 dives", "seeds 1 to 8 of deep and of plain, 16 dives", "96524 to 96539", "`plain:4` to `plain:19`", "600 seeds of all four kinds (2,400 dives"].every((w) => reg.includes(w)));
}

sec("2. THE SETS");
{
    const fb = X.trainSetOf("far-both"), dp = X.trainSetOf("deep-plain");
    ok("!! far-both is seeds 1 to 8 of far then both: 16 dives, each the task's own scenario for that seed and kind, none of plain or deep", fb.length === 16 && J(fb.map(id)) === J(expectSet(["far", "both"])) && fb.every((s) => J(s) === J(T.scenario(s.seed, s.kind))) && fb.every((s) => s.kind === "far" || s.kind === "both"));
    ok("!! deep-plain is seeds 1 to 8 of plain then deep (the survey task's order, not the mix's): 16 dives, each the task's own scenario, none of far or both", dp.length === 16 && J(dp.map(id)) === J(expectSet(["plain", "deep"])) && dp.every((s) => J(s) === J(T.scenario(s.seed, s.kind))) && dp.every((s) => s.kind === "plain" || s.kind === "deep"));
    ok("!! the two sets share no dive, and neither is the old training set (seeds 1 to 4 of all four kinds), which has 16 dives too", fb.every((s) => !dp.some((t) => id(t) === id(s))) && T.TRAIN_SMALL_SET.length === 16 && J(fb.map(id)) !== J(T.TRAIN_SMALL_SET.map(id)) && J(dp.map(id)) !== J(T.TRAIN_SMALL_SET.map(id)));
    ok("!! the set is frozen and the same every time it is asked for", Object.isFrozen(fb) && J(X.trainSetOf("far-both")) === J(fb) && J(X.trainSetOf("deep-plain")) === J(dp));
    const old = setsOf(), s1 = X.setsOfMix("far-both"), s2 = X.setsOfMix("deep-plain");
    ok("!! setsOfMix replaces the train set and nothing else: the held-out (seeds 11 to 20 of four kinds, 40 dives), the pool (seeds 21 to 32, 48), the audits and the reserve are the old sets, the same dives", J(s1.train.map(id)) === J(fb.map(id)) && J(s2.train.map(id)) === J(dp.map(id)) && ["heldOut", "pool", "audit", "audit2", "reserve"].every((k) => J(s1[k]) === J(old[k]) && J(s2[k]) === J(old[k])) && s1.heldOut.length === 40 && s1.pool.length === 48);
    const sm = X.setsOfMix("far-both", { smoke: true }), smo = setsOf({ smoke: true });
    ok("!! smoke shrinks every set to every eighth dive: the train set to 2 dives (the first and the ninth), the others as setsOf does", sm.train.length === 2 && J(sm.train.map(id)) === J([fb[0], fb[8]].map(id)) && ["heldOut", "pool"].every((k) => J(sm[k]) === J(smo[k])));
    ok("!! an unknown mix is refused by name, with the known ones, by trainSetOf and by setsOfMix; a name that is on Object.prototype is not a mix", throwsWith(() => X.trainSetOf("both"), /unknown mix "both" \(known: far-both, deep-plain\)/) && throwsWith(() => X.setsOfMix("nope"), /unknown mix "nope"/) && throwsWith(() => X.trainSetOf("constructor"), /unknown mix "constructor"/) && throwsWith(() => X.trainSetOf("__proto__"), /unknown mix/));
}

sec("3. THE SPECS");
{
    const all = X.parseSpecs("all");
    ok("!! 'all' is plain:4 to plain:19, sixteen specs in order, each { family plain, index }", all.length === 16 && all.every((s, i) => s.family === "plain" && s.index === 4 + i) && J(all.map(X.specName)) === J(Array.from({ length: 16 }, (_, i) => `plain:${4 + i}`)));
    ok("!! a list and a range: plain:5, plain:8-10 -> plain:5, plain:8, plain:9, plain:10; whitespace allowed; both ends of the range are allowed (4 and 19)", J(X.parseSpecs(" plain:5 , plain:8-10 ").map(X.specName)) === J(["plain:5", "plain:8", "plain:9", "plain:10"]) && X.parseSpecs("plain:4").length === 1 && X.parseSpecs("plain:19").length === 1 && X.parseSpecs("plain:4-19").length === 16);
    ok("!! every refusal is by name: another family, below 4, above 19, a name twice (also inside a range), past the recipe's runs, an empty spec, a spec that does not read", throwsWith(() => X.parseSpecs("cx:5"), /cx:5 is not a plain search \(this round trains plain:4 to plain:19 only\)/) && throwsWith(() => X.parseSpecs("plain:3"), /plain:3 is outside plain:4 to plain:19 \(0 to 3 are the old family's seeds\)/) && throwsWith(() => X.parseSpecs("plain:0-5"), /plain:0 is outside/) && throwsWith(() => X.parseSpecs("plain:20"), /past the recipe/) && throwsWith(() => X.parseSpecs("plain:19", 19), /past the recipe/) && throwsWith(() => X.parseSpecs("plain:5,plain:4-6"), /plain:5 is named twice/) && throwsWith(() => X.parseSpecs("plain:5,,plain:6"), /empty spec/) && throwsWith(() => X.parseSpecs("plain"), /cannot read/) && throwsWith(() => X.parseSpecs("plain-priced:5"), /cannot read "plain-priced:5"/));
    ok("!! the search seed of spec k is the old plain family's, 96520 + k (so the nine eligible old searches and the new ones share their seeds)", D.seedOf({ family: "plain", index: 4 }) === 96524 && D.seedOf({ family: "plain", index: 19 }) === 96539 && all.every((s) => D.seedOf(s) === 96520 + s.index));
}

const rec = (k, mix = "far-both", over = {}) => ({ spec: `plain:${k}`, family: "plain", index: k, seed: 96520 + k, smoke: false, recipe: { ...X.RECIPE, runs: 20 }, weightCount: 3, trainScore: 0.9, improved: 1, neutral: 2, moved: 5, kept: 2, pruneEvals: 7, heldOut: 0.88, poolCrashed: 0, start: { train: 0.87, heldOut: 0.884, poolCrashed: 0 }, weights: [0.1, 0.2, 0.3], mix, trainKinds: [...X.MIXES[mix].kinds], trainSeeds: [1, 8], trainDives: 16, ...over });
const full = (mix = "far-both") => Array.from({ length: 16 }, (_, i) => rec(4 + i, mix));

sec("4. ONE SEARCH (a stub search)");
{
    const calls = [], stub = (spec, opts, log) => { calls.push({ spec, opts }); log("stub says hello"); return { spec: X.specName(spec), family: spec.family, index: spec.index, seed: 96520 + spec.index, smoke: !!opts.smoke, recipe: { ...X.RECIPE, ...(opts.recipe || {}) }, weightCount: 3, weights: [1, 2, 3], heldOut: 0.5 }; };
    const logs = [], r = X.runMixSearch({ family: "plain", index: 7 }, "far-both", { search: stub, recipe: { iters: 3, runs: 20 } }, (m) => logs.push(m)), c = calls[0];
    ok("!! the search is handed the spec, the recipe, smoke false and the mix's sets: the train set replaced (16 far and both dives), the held-out and pool the old ones", calls.length === 1 && c.spec.index === 7 && J(c.opts.recipe) === J({ iters: 3, runs: 20 }) && c.opts.smoke === false && J(c.opts.sets.train.map(id)) === J(expectSet(["far", "both"])) && J(c.opts.sets.heldOut) === J(setsOf().heldOut) && J(c.opts.sets.pool) === J(setsOf().pool) && !("search" in c.opts));
    ok("!! the record is the search's record, whole, plus mix, trainKinds, trainSeeds [1, 8] and trainDives 16; the log is passed through", r.spec === "plain:7" && r.heldOut === 0.5 && J(r.weights) === J([1, 2, 3]) && r.mix === "far-both" && J(r.trainKinds) === J(["far", "both"]) && J(r.trainSeeds) === J([1, 8]) && r.trainDives === 16 && J(logs) === J(["stub says hello"]));
    const dpr = X.runMixSearch({ family: "plain", index: 4 }, "deep-plain", { search: stub, smoke: true }, () => {});
    ok("!! the other mix hands the deep-plain set and marks the record deep-plain with its kinds in the mix's order; smoke goes through and shrinks the sets to every eighth dive", dpr.mix === "deep-plain" && J(dpr.trainKinds) === J(["plain", "deep"]) && dpr.trainDives === 2 && calls[1].opts.smoke === true && calls[1].opts.sets.train.length === 2 && calls[1].opts.sets.heldOut.length === setsOf({ smoke: true }).heldOut.length && dpr.smoke === true);
    const own = { train: [T.scenario(1, "far"), T.scenario(2, "far"), T.scenario(3, "far")], heldOut: [], pool: [] }, orr = X.runMixSearch({ family: "plain", index: 5 }, "far-both", { search: stub, sets: own }, () => {});
    ok("!! sets handed in are used as they are (the gate's seam) and trainDives counts the train set that was used", calls[2].opts.sets === own && orr.trainDives === 3);
    ok("!! an unknown mix is refused before any search is made", throwsWith(() => X.runMixSearch({ family: "plain", index: 4 }, "x", { search: stub }), /unknown mix "x"/) && calls.length === 3);
    ok("!! with no stub the search is trainDecisionCircuit's runSearch (the default seam), not a copy", X.runMixSearch.length >= 2 && (() => { let got = null; try { X.runMixSearch({ family: "plain", index: 4 }, "far-both", { recipe: { iters: 1, pruneBudget: 1 }, smoke: true, policy: { handWeights: () => { got = "hand"; throw new Error("stop"); } } }, () => {}); } catch (e) { return got === "hand" && /stop/.test(e.message); } return false; })());
}

sec("5. THE START (one real search a mix at a throwaway recipe on the full sets)");
{
    const rule = T.flyDecision(U.tunedSeat(SV.SURVEY_ROUND33, U.WIDE_BOUNDS)), gauge = { gauge: T.GAUGE };
    const sets = setsOf(), oldLedger = readRecords(fs.readFileSync(path.join(ENG, "brain/plainFamilyTrainingPlain.jsonl"), "utf8")), oldStart = oldLedger[0].start;
    const wantHeld = T.evaluate(rule, sets.heldOut, gauge).score, wantPool = T.evaluate(rule, sets.pool, gauge).crashed;
    for (const mix of Object.keys(X.MIXES)) {
        const r = X.runMixSearch({ family: "plain", index: 4 }, mix, { recipe: { iters: 1, pruneBudget: 1 } }, () => {}), want = T.evaluate(rule, X.trainSetOf(mix), gauge).score;
        ok(`!! ${mix}: the START is rule-low06 on the mix's train set (${want.toFixed(4)}), on the four-kind held-out (${wantHeld.toFixed(4)}) and pool (${wantPool} crushed), the held-out and pool numbers equal the old plain ledger's START; 2,443 weights; seed 96524; the mix marks`, r.start.train === want && r.start.heldOut === wantHeld && r.start.poolCrashed === wantPool && r.start.heldOut === oldStart.heldOut && r.start.poolCrashed === oldStart.poolCrashed && r.weightCount === 2443 && r.weights.length === 2443 && r.seed === 96524 && r.mix === mix && r.trainDives === 16 && r.smoke === false && J(r.recipe) === J({ ...X.RECIPE, iters: 1, pruneBudget: 1 }), `${r.start.train} vs ${want}; held ${r.start.heldOut} vs ${wantHeld} / old ${oldStart.heldOut}`);
    }
    const a = T.evaluate(rule, X.trainSetOf("far-both"), gauge).score, b = T.evaluate(rule, X.trainSetOf("deep-plain"), gauge).score, c0 = T.evaluate(rule, T.TRAIN_SMALL_SET, gauge).score;
    ok("!! the rule scores differently on the three training sets (so the fitness the search reaches for really differs): far-both, deep-plain and the old four-kind set", a !== b && a !== c0 && b !== c0 && Math.abs(c0 - oldStart.train) < 1e-12, `${a.toFixed(4)} ${b.toFixed(4)} ${c0.toFixed(4)} (old ledger start ${oldStart.train})`);
}

sec("6. THE CHECKS");
{
    const C = (r, mix = "far-both") => X.checksOf(r, mix);
    ok("!! sixteen searches, plain:4 to plain:19 once each, the registered recipe, one start, the weights fit, every record marked: no failure, for either mix", C(full()).length === 0 && C(full("deep-plain"), "deep-plain").length === 0);
    const rev = full().reverse(), shuf = full().sort((p, q) => ((p.index * 7) % 16) - ((q.index * 7) % 16));
    ok("!! the order of the lines does not matter: a ledger written backwards and one in a scrambled order pass every check (the searches are put in index order before they are read), and the report lists them in index order", rev[0].index === 19 && C(rev).length === 0 && shuf[0].index !== 4 && C(shuf).length === 0 && X.reportLines(rev, "far-both").filter((l) => /^      k \d+:/.test(l)).map((l) => Number(/^      k (\d+):/.exec(l)[1])).join() === Array.from({ length: 16 }, (_, i) => 4 + i).join());
    const miss = full().filter((r) => r.index !== 9), dup = [...full(), rec(5)];
    ok("!! a missing search is named (4 to 8 and 10 to 19), a search twice is named, an empty ledger reads 'none'", C(miss).some((x) => /^plain has the searches 4,5,6,7,8,10,11,12,13,14,15,16,17,18,19 \(it needs 4 to 19, once each\)$/.test(x)) && C(dup).some((x) => /plain has the searches 4,5,5,6/.test(x)) && C([]).some((x) => /plain has the searches none/.test(x)));
    ok("!! a record of another family is counted and named", C([...full(), { ...rec(3), family: "cx", spec: "cx:3" }]).some((x) => /^1 record\(s\) of a family other than plain$/.test(x)));
    ok("!! a seed that is not 96520 + the index is named", C(full().map((r) => (r.index === 6 ? { ...r, seed: 96527 } : r))).some((x) => /a search whose seed is not 96520 \+ its index/.test(x)));
    ok("!! a record of another recipe is named, for the iterations, the runs, the sigma, the weights a child and the prune budget each", [["iters", 299], ["runs", 4], ["sigma", 0.31], ["maxK", 3], ["pruneBudget", 61]].every(([k, v]) => C(full().map((r) => (r.index === 6 ? { ...r, recipe: { ...r.recipe, [k]: v } } : r))).some((x) => /a record whose recipe is not the registered one/.test(x))));
    ok("!! a ledger whose records disagree about the START is named, for the train score, the held-out score and the pool crushed count each; a record with no start is named too", ["train", "heldOut", "poolCrashed"].every((k) => C(full().map((r) => (r.index === 8 ? { ...r, start: { ...r.start, [k]: 0.5 } } : r))).some((x) => /records disagree about the START/.test(x))) && C(full().map((r) => (r.index === 8 ? { ...r, start: undefined } : r))).some((x) => /disagree about the START/.test(x)));
    ok("!! a record whose weights do not fit the count (two of three, or not an array) is named", C(full().map((r) => (r.index === 5 ? { ...r, weights: [1, 2] } : r))).some((x) => /a record whose weights do not fit its count/.test(x)) && C(full().map((r) => (r.index === 5 ? { ...r, weights: null } : r))).some((x) => /a record whose weights do not fit its count/.test(x)));
    const marks = (over) => C(full().map((r) => (r.index === 7 ? { ...r, ...over } : r)));
    ok("!! a record not marked as this mix is named, for the mix, the kinds, the seeds and the dive count each (a deep-plain ledger read as far-both fails on all sixteen)", [{ mix: "deep-plain" }, { trainKinds: ["far"] }, { trainKinds: ["both", "far"] }, { trainSeeds: [1, 4] }, { trainDives: 8 }].every((o) => marks(o).some((x) => /a record not marked as the far-both mix \(kinds far and both, seeds 1 to 8, 16 dives\)/.test(x))) && C(full("deep-plain")).some((x) => /not marked as the far-both mix/.test(x)));
    ok("!! a smoke record is named; an unknown mix is refused by name", C(full().map((r) => (r.index === 7 ? { ...r, smoke: true } : r))).some((x) => /plain has a smoke record/.test(x)) && throwsWith(() => X.checksOf(full(), "x"), /unknown mix "x"/));
}

sec("7. THE LEDGER");
{
    const good = X.reportLines(full(), "far-both");
    ok("!! a good file reads the checks line, then the arm line (weights, train kinds, start, eligible count, champion) and one line a search with its gain", /^checks: sixteen plain searches \(plain:4 to plain:19\), one recipe, one start, the far-both mix$/.test(good[0]) && good[1] === "  far-both   3 weights; train set far and both; start train 0.8700 held-out 0.8840 pool crushed 0; 16 of 16 searches eligible; champion k 4: train 0.9000, held-out 0.8800, pool crushed 0, 2 weights kept of 5 moved" && good.length === 18 && good[2] === "      k 4: train 0.9000 (gain 0.0300), held-out 0.8800, pool crushed 0, moved 5, kept 2" && /k 19: /.test(good[17]));
    const bad = X.reportLines(full().filter((r) => r.index !== 12), "far-both");
    ok("!! a failed check is the first line, 'CHECK FAILED -- ...', and the 'checks:' line is absent", /^CHECK FAILED -- plain has the searches 4,5,6,7,8,9,10,11,13/.test(bad[0]) && !bad.some((l) => /^checks:/.test(l)));
    const none = X.reportLines(full().map((r) => ({ ...r, poolCrashed: 2 })), "far-both");
    ok("!! no eligible champion reads 'NO ELIGIBLE CHAMPION: the family IS rule-low06', and every search is tagged NOT ELIGIBLE", /0 of 16 searches eligible; NO ELIGIBLE CHAMPION: the family IS rule-low06/.test(none[1]) && none.filter((l) => /NOT ELIGIBLE$/.test(l)).length === 16);
    const best = X.reportLines(full().map((r) => (r.index === 9 ? { ...r, heldOut: 0.95 } : r.index === 11 ? { ...r, heldOut: 0.99, poolCrashed: 1 } : r)), "far-both");
    ok("!! the champion is the best held-out of the ELIGIBLE (k 9 at 0.95; k 11 at 0.99 crushed a pool dive and is out and tagged)", /champion k 9: train 0.9000, held-out 0.9500/.test(best[1]) && best.filter((l) => /NOT ELIGIBLE$/.test(l)).length === 1 && /^      k 11: .*NOT ELIGIBLE$/.test(best[9]) && /15 of 16 searches eligible/.test(best[1]));
    ok("!! no records reads 'no records' after the checks, and the deep-plain arm names its train kinds", X.reportLines([], "deep-plain").some((l) => /^  deep-plain no records$/.test(l)) && /train set plain and deep/.test(X.reportLines(full("deep-plain"), "deep-plain")[1]));
    ok("!! an unknown mix is refused by name", throwsWith(() => X.reportLines(full(), "x"), /unknown mix "x"/));
}

sec("8. THE COMMAND");
{
    const run = (argv) => { try { return X.parseArgs(argv); } catch (e) { return e.message; } };
    ok("!! the first word must be run or report; options are checked by name and value", /must be run or report/.test(run([])) && /must be run or report/.test(run(["go"])) && /unknown option "--nope" \(known for run: --mix, --specs, --out, --workers, --runs, --iters, --sigma, --maxK, --prune-budget, --one, --smoke, --quiet\)/.test(run(["run", "--nope"])) && /unknown option "--workers" \(known for report: --in, --mix, --allow-smoke\)/.test(run(["report", "--workers", "2"])) && /unexpected argument "x"/.test(run(["run", "x"])) && /--specs needs a value/.test(run(["run", "--mix", "far-both", "--specs"])) && /--specs needs a value/.test(run(["run", "--mix", "far-both", "--specs", "--out", "f"])) && /needs a number/.test(run(["run", "--mix", "far-both", "--iters", "many"])));
    ok("!! --mix is needed and must be known; run needs --specs (or --one) and --out (not for --one); report needs --in", /run needs --mix <far-both \| deep-plain>/.test(run(["run", "--specs", "all", "--out", "f"])) && /report needs --mix/.test(run(["report", "--in", "f"])) && /unknown mix "x"/.test(run(["run", "--mix", "x", "--specs", "all", "--out", "f"])) && /run needs --specs/.test(run(["run", "--mix", "far-both", "--out", "f"])) && /run needs --out/.test(run(["run", "--mix", "far-both", "--specs", "all"])) && typeof run(["run", "--mix", "far-both", "--one", "plain:4"]) === "object" && /report needs --in/.test(run(["report", "--mix", "far-both"])) && run(["report", "--mix", "deep-plain", "--in", "f"]).in === "f" && run(["report", "--mix", "deep-plain", "--in", "f"]).mix === "deep-plain" && run(["report", "--mix", "far-both", "--in", "f", "--allow-smoke"]).allowSmoke === true && run(["report", "--mix", "far-both", "--in", "f"]).allowSmoke === false);
    const d = run(["run", "--mix", "far-both", "--specs", "all", "--out", "f"]);
    ok("!! the defaults are the registered recipe WITH 20 runs, one worker, not smoke, not quiet, no --one", d.mix === "far-both" && d.workers === 1 && d.smoke === false && d.quiet === false && J(d.recipe) === J({ runs: 20, iters: 300, sigma: 0.3, maxK: 4, pruneBudget: 60 }) && d.out === "f" && d.one === null && d.specs === "all");
    const e = run(["run", "--mix", "deep-plain", "--specs", "plain:4", "--out", "f", "--workers", "3", "--runs", "20", "--iters", "5", "--sigma", "0.1", "--maxK", "2", "--prune-budget", "0", "--smoke", "--quiet"]);
    ok("!! every option is read: workers 3, runs 20, iters 5, sigma 0.1, maxK 2, prune budget 0 (zero is allowed), smoke, quiet; --one is a spec and is the specs", e.workers === 3 && e.recipe.runs === 20 && e.recipe.iters === 5 && e.recipe.sigma === 0.1 && e.recipe.maxK === 2 && e.recipe.pruneBudget === 0 && e.smoke === true && e.quiet === true && run(["run", "--mix", "far-both", "--one", "plain:6"]).specs === "plain:6" && run(["run", "--mix", "far-both", "--one", "plain:6"]).one === "plain:6" && run(["run", "--mix", "far-both", "--one", "plain:6"]).out === null);
    const base = ["run", "--mix", "far-both", "--specs", "all", "--out", "f"];
    ok("!! the numbers are checked: workers, runs, iters and maxK whole and at least 1; sigma above 0; prune budget a whole number of 0 or more; specs past the recipe refused; --one takes one spec and a plain 4 to 19", /--workers must be a whole number of 1 or more, got 0/.test(run([...base, "--workers", "0"])) && /--runs must be a whole number/.test(run([...base, "--runs", "1.5"])) && /--iters must be a whole number/.test(run([...base, "--iters", "0"])) && /--maxK must be a whole number/.test(run([...base, "--maxK", "0"])) && /--sigma must be above 0, got 0/.test(run([...base, "--sigma", "0"])) && /--prune-budget must be a whole number of 0 or more, got -1/.test(run([...base, "--prune-budget", "-1"])) && /past the recipe/.test(run(["run", "--mix", "far-both", "--specs", "plain:19", "--out", "f", "--runs", "19"])) && /--one takes a single spec/.test(run(["run", "--mix", "far-both", "--one", "plain:4-5"])) && /outside plain:4 to plain:19/.test(run(["run", "--mix", "far-both", "--one", "plain:2"])));

    const mem = (files = {}) => { const fsx = { ...files }, o = { out: [], err: [], ran: [], spawned: [], files: fsx }; return Object.assign(o, { io: { out: (m) => o.out.push(m), err: (m) => o.err.push(m), readFile: (f) => { if (!(f in fsx)) throw new Error("ENOENT " + f); return fsx[f]; }, appendFile: (f, t) => { fsx[f] = (fsx[f] || "") + t; }, exists: (f) => f in fsx, spawner: async (s) => { o.spawned.push(`${s.family}:${s.index}`); return rec(s.index, "far-both"); }, runner: (s, opts, lg, mix) => { o.ran.push(`${mix}:${s.family}:${s.index}` + (opts.smoke ? "s" : "")); lg("runner log"); return rec(s.index, mix, { smoke: !!opts.smoke, recipe: { ...opts.recipe } }); } } }); };
    const lines = (m, f) => (m.files[f] || "").trim().split("\n").filter(Boolean);
    const m1 = mem(), code1 = await X.command(["run", "--mix", "far-both", "--specs", "plain:4-6", "--out", "o.jsonl"], m1.io);
    ok("!! `run` trains each spec once with its mix and APPENDS one JSON line a finished search; the ledger is printed at the end (exit 0); with one worker nothing goes to the spawner", code1 === 0 && J(m1.ran) === J(["far-both:plain:4", "far-both:plain:5", "far-both:plain:6"]) && lines(m1, "o.jsonl").map((l) => JSON.parse(l).spec).join() === "plain:4,plain:5,plain:6" && m1.out.some((l) => /^CHECK FAILED/.test(l)) && m1.out.some((l) => /^\[trainPlainMix\] far-both: 3 searches, 0 already in o\.jsonl, 3 to run; 1 worker\(s\); recipe 20 x 300$/.test(l)) && m1.out.filter((l) => /^\[trainPlainMix\] plain:\d+ done$/.test(l)).length === 3 && m1.out.includes("runner log") && m1.spawned.length === 0);
    const code2 = await X.command(["run", "--mix", "far-both", "--specs", "plain:4-7", "--out", "o.jsonl"], m1.io);
    ok("!! `run` RESUMES: the specs already in the file are not run again (only plain:7 is), and the file grows by that one line", code2 === 0 && J(m1.ran.slice(3)) === J(["far-both:plain:7"]) && lines(m1, "o.jsonl").length === 4 && m1.out.some((l) => /4 searches, 3 already in o\.jsonl, 1 to run/.test(l)));
    const refuse = async (files, argv, re) => { const m = mem(files), c = await X.command(argv, m.io); return c === 1 && m.ran.length === 0 && m.err.some((l) => re.test(l)) && lines(m, "o.jsonl").length === Object.keys(files).length; };
    const runArgs = ["run", "--mix", "far-both", "--specs", "plain:5", "--out", "o.jsonl"];
    ok("!! a file is NOT mixed with a run of another mix, another recipe or smoke records (refused, exit 1, nothing run, nothing appended), each by name", await refuse({ "o.jsonl": J(rec(4, "deep-plain")) + "\n" }, runArgs, /1 record\(s\) of another mix, another recipe or a smoke run \(plain:4\).*use another --out/) && await refuse({ "o.jsonl": J(rec(4, "far-both", { smoke: true })) + "\n" }, runArgs, /another mix, another recipe or a smoke run/) && await refuse({ "o.jsonl": J(rec(4, "far-both", { recipe: { ...X.RECIPE, runs: 20, iters: 100 } })) + "\n" }, runArgs, /another recipe/) && await refuse({ "o.jsonl": J(rec(4)) + "\n" }, [...runArgs, "--smoke"], /another recipe or a smoke run/));
    const diffs = [{ runs: 19 }, { iters: 100 }, { sigma: 0.5 }, { maxK: 3 }, { pruneBudget: 30 }], refused = [];
    for (const d of diffs) refused.push(await refuse({ "o.jsonl": J(rec(4, "far-both", { recipe: { ...X.RECIPE, runs: 20, ...d } })) + "\n" }, runArgs, /another recipe/));
    ok("!! a file is refused as another recipe for EACH of the five recipe fields alone: the runs (19), the iterations (100), the sigma (0.5), the weights a child (3) and the prune budget (30)", refused.length === 5 && refused.every(Boolean), J(refused));
    const m4 = mem({ "o.jsonl": "{not json\n" }), code4 = await X.command(runArgs, m4.io);
    ok("!! a results file that is not JSON stops the run with the module's name (exit 1, nothing run)", code4 === 1 && m4.ran.length === 0 && m4.err.some((l) => /^trainPlainMix: /.test(l)));
    const m5 = mem(), spawned = [], code5 = await X.command(["run", "--mix", "deep-plain", "--specs", "plain:4-9", "--out", "o.jsonl", "--workers", "3", "--smoke"], { ...m5.io, spawner: async (s) => { spawned.push(X.specName(s)); return rec(s.index, "deep-plain", { smoke: true, recipe: { ...X.RECIPE, runs: 20 } }); } });
    ok("!! with more than one worker each search goes to the spawner (the injected one) and none to the runner; the lines are appended whole", code5 === 0 && J(spawned.slice().sort()) === J(["plain:4", "plain:5", "plain:6", "plain:7", "plain:8", "plain:9"]) && m5.ran.length === 0 && lines(m5, "o.jsonl").length === 6);
    const m6 = mem(), code6 = await X.command(["run", "--mix", "far-both", "--specs", "plain:4-6", "--out", "o.jsonl", "--workers", "2"], { ...m6.io, spawner: async (s) => { if (s.index === 5) throw new Error("child died"); return rec(s.index, "far-both"); } });
    ok("!! a failed search stops the run with exit 1, says so with the resume hint, and the searches finished before it stay in the file", code6 === 1 && m6.err.some((l) => /^trainPlainMix: child died \(the records finished so far are in o\.jsonl; run the same command again to resume\)$/.test(l)) && lines(m6, "o.jsonl").length >= 1 && lines(m6, "o.jsonl").length <= 2);
    const m7 = mem(), code7 = await X.command(["run", "--mix", "far-both", "--one", "plain:11", "--quiet"], m7.io);
    ok("!! `--one` prints one RESULT line (JSON) and writes no file; --quiet silences the log", code7 === 0 && m7.out.length === 1 && m7.out[0].startsWith("RESULT ") && JSON.parse(m7.out[0].slice(7)).spec === "plain:11" && Object.keys(m7.files).length === 0 && m7.err.length === 0 && !m7.out.includes("runner log"));
    const m8 = mem({ "l.jsonl": full().map((r) => J(r)).join("\n") + "\n" }), code8 = await X.command(["report", "--mix", "far-both", "--in", "l.jsonl"], m8.io);
    ok("!! `report` prints the ledger of the file (exit 0) and runs nothing", code8 === 0 && m8.ran.length === 0 && /^checks: sixteen plain searches/.test(m8.out[0]) && m8.out.length === 18);
    const rep = async (files, argv) => { const m = mem(files), c = await X.command(argv, m.io); return { c, m }; };
    const r1 = await rep({}, ["report", "--mix", "far-both", "--in", "l.jsonl"]), r2 = await rep({ "l.jsonl": "" }, ["report", "--mix", "far-both", "--in", "l.jsonl"]), r3 = await rep({ "l.jsonl": J(rec(4, "far-both", { smoke: true })) + "\n" }, ["report", "--mix", "far-both", "--in", "l.jsonl"]), r4 = await rep({ "l.jsonl": J(rec(4, "far-both", { smoke: true })) + "\n" }, ["report", "--mix", "far-both", "--in", "l.jsonl", "--allow-smoke"]);
    ok("!! `report` refuses a missing file and an empty one (exit 1), refuses smoke records unless --allow-smoke, and a bad argument is exit 2 with the module's name", r1.c === 1 && /^trainPlainMix: ENOENT l\.jsonl$/.test(r1.m.err[0]) && r2.c === 1 && /has no records/.test(r2.m.err[0]) && r3.c === 1 && /holds smoke records.*--allow-smoke/.test(r3.m.err[0]) && r4.c === 0 && /smoke record/.test(r4.m.out.join("|")) && (await rep({}, ["go"])).c === 2 && /^trainPlainMix: the first word must be run or report/.test((await rep({}, ["go"])).m.err[0]));
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pmix-"));
    try {
        const f = path.join(tmp, "led.jsonl"); fs.writeFileSync(f, full("deep-plain").map((r) => J(r)).join("\n") + "\n");
        const lg = []; const c9 = await X.command(["report", "--mix", "deep-plain", "--in", f], { out: (m) => lg.push(m) });
        ok("!! the default file handling reads a real file by its path (and the defaults for output go to the console, here replaced)", c9 === 0 && /^checks: sixteen plain searches .*the deep-plain mix$/.test(lg[0]) && lg.length === 18);
        const child = spawnSync(process.execPath, [path.join(HERE, "trainPlainMixCmd.mjs"), "run", "--mix", "far-both", "--one", "plain:4", "--smoke", "--iters", "1", "--prune-budget", "1", "--quiet"], { cwd: ENG, encoding: "utf8", timeout: 120000 });
        const line = (child.stdout || "").split("\n").find((l) => l.startsWith("RESULT ")), got = line ? JSON.parse(line.slice(7)) : null;
        ok("!! the command line as a child process: `run --one` trains one smoke search and prints its RESULT with the mix marks (exit 0); a bad word exits 2 with the message on stderr", child.status === 0 && got && got.spec === "plain:4" && got.mix === "far-both" && got.smoke === true && got.trainDives === 2 && got.weights.length === 2443 && spawnSync(process.execPath, [path.join(HERE, "trainPlainMixCmd.mjs"), "fly"], { cwd: ENG, encoding: "utf8" }).status === 2, `status ${child.status}; ${String(child.stderr).slice(0, 120)}`);
        const rc = await X.runChild({ family: "plain", index: 4 }, { mix: "far-both", smoke: true, recipe: { runs: 20, iters: 1, sigma: 0.3, maxK: 4, pruneBudget: 1 } });
        ok("!! runChild runs the command with --one and the mix and returns the record (the same spec, seed and mix as the line above)", rc.spec === "plain:4" && rc.seed === 96524 && rc.mix === "far-both" && rc.smoke === true && J(rc.recipe) === J({ runs: 20, iters: 1, sigma: 0.3, maxK: 4, pruneBudget: 1 }));
        const noRes = path.join(tmp, "nores.mjs"), badRes = path.join(tmp, "badres.mjs"); fs.writeFileSync(noRes, "console.log('nothing');\n"); fs.writeFileSync(badRes, "console.log('RESULT {nope');\n");
        const o3 = { mix: "far-both", smoke: false, recipe: { runs: 20, iters: 1, sigma: 0.3, maxK: 4, pruneBudget: 1 } };
        const rej = async (script, re) => { try { await X.runChild({ family: "plain", index: 4 }, o3, script); return false; } catch (err) { return re.test(err.message); } };
        ok("!! runChild refuses a child that ends with no RESULT line and one whose RESULT is not JSON, each by name", await rej(noRes, /^child for plain:4 ended with 0 and no RESULT$/) && await rej(badRes, /^child for plain:4 printed a RESULT that is not JSON/));
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
    ok("!! importing the command runs nothing and sets no exit code", (() => { const s = spawnSync(process.execPath, ["--input-type=module", "-e", `const X = await import(${J("file://" + path.join(HERE, "trainPlainMix.mjs"))}); console.log(typeof X.command, process.exitCode === undefined)`], { cwd: ENG, encoding: "utf8" }); return s.status === 0 && s.stdout.trim() === "function true"; })());
}

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
finished = true;
process.exit(fails ? 1 : 0);
